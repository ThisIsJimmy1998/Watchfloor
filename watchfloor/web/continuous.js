(()=>{var vu=0,Lh=1,bu=2;var Eo=1,fa=2,pa=3,os=0,wn=1,gn=2,zi=0,sr=1,ua=2,Dh=3,Nh=4,tc=5,Ss=100,yu=101,wu=102,_u=103,Mu=104,Su=200,Eu=201,Tu=202,Au=203,El=204,Tl=205,Ru=206,Cu=207,Iu=208,Pu=209,ku=210,Lu=211,Du=212,nc=213,ic=214,sc=0,rc=1,ac=2,rr=3,oc=4,lc=5,cc=6,dc=7,Oh=0,Nu=1,Ou=2,wi=0,Fh=1,Uh=2,zh=3,cs=4,Bh=5,Hh=6,Vh=7;var Gh=300,Is=301,pr=302,hc=303,fc=304,To=306,ti=1e3,ei=1001,Al=1002,un=1003,Fu=1004;var Ao=1005;var Yt=1006,pc=1007;var Bi=1008;var On=1009,$h=1010,Wh=1011,ma=1012,uc=1013,_i=1014,si=1015,Hi=1016,mc=1017,gc=1018,ga=1020,qh=35902,Xh=35899,Yh=1021,jh=1022,ri=1023,Ii=1026,Ps=1027,ks=1028,xc=1029,ur=1030,vc=1031;var bc=1033,Ro=33776,Co=33777,Io=33778,Po=33779,yc=35840,wc=35841,_c=35842,Mc=35843,Sc=36196,Ec=37492,Tc=37496,Ac=37488,Rc=37489,Cc=37490,Ic=37491,Pc=37808,kc=37809,Lc=37810,Dc=37811,Nc=37812,Oc=37813,Fc=37814,Uc=37815,zc=37816,Bc=37817,Hc=37818,Vc=37819,Gc=37820,$c=37821,Wc=36492,qc=36494,Xc=36495,Yc=36283,jc=36284,Zc=36285,Jc=36286;var ja=2300,Rl=2301,Ml=2302,yh=2400,wh=2401,_h=2402;var Uu=3200;var Zh=0,zu=1,ds="",Vt="srgb",ar="srgb-linear",Za="linear",Pt="srgb";var nr=7680;var Mh=519,Bu=512,Hu=513,Vu=514,Kc=515,Gu=516,$u=517,Qc=518,Wu=519,Sh=35044,Jh=35048;var Kh="300 es",gi=2e3,Ja=2001;function Qh(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Eg(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Kr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function qu(){let n=Kr("canvas");return n.style.display="block",n}var Bp={},Qr=null;function ef(...n){let e="THREE."+n.shift();Qr?Qr("log",e,...n):console.log(e,...n)}function at(...n){let e="THREE."+n.shift();Qr?Qr("warn",e,...n):console.warn(e,...n)}function ot(...n){let e="THREE."+n.shift();Qr?Qr("error",e,...n):console.error(e,...n)}function ea(...n){let e=n.join(" ");e in Bp||(Bp[e]=!0,at(...n))}function Xu(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var ls=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},_n=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Hp=1234567,Wa=Math.PI/180,ta=180/Math.PI;function mr(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(_n[n&255]+_n[n>>8&255]+_n[n>>16&255]+_n[n>>24&255]+"-"+_n[e&255]+_n[e>>8&255]+"-"+_n[e>>16&15|64]+_n[e>>24&255]+"-"+_n[t&63|128]+_n[t>>8&255]+"-"+_n[t>>16&255]+_n[t>>24&255]+_n[i&255]+_n[i>>8&255]+_n[i>>16&255]+_n[i>>24&255]).toLowerCase()}function bt(n,e,t){return Math.max(e,Math.min(t,n))}function tf(n,e){return(n%e+e)%e}function Tg(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Ag(n,e,t){return n!==e?(t-n)/(e-n):0}function qa(n,e,t){return(1-t)*n+t*e}function Rg(n,e,t,i){return qa(n,e,1-Math.exp(-t*i))}function Cg(n,e=1){return e-Math.abs(tf(n,e*2)-e)}function Ig(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Pg(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function kg(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Lg(n,e){return n+Math.random()*(e-n)}function Dg(n){return n*(.5-Math.random())}function Ng(n){n!==void 0&&(Hp=n);let e=Hp+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Og(n){return n*Wa}function Fg(n){return n*ta}function Ug(n){return(n&n-1)===0&&n!==0}function zg(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Bg(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Hg(n,e,t,i,s){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),d=a((e+i)/2),h=r((e-i)/2),f=a((e-i)/2),p=r((i-e)/2),m=a((i-e)/2);switch(s){case"XYX":n.set(o*d,l*h,l*f,o*c);break;case"YZY":n.set(l*f,o*d,l*h,o*c);break;case"ZXZ":n.set(l*h,l*f,o*d,o*c);break;case"XZX":n.set(o*d,l*m,l*p,o*c);break;case"YXY":n.set(l*p,o*d,l*m,o*c);break;case"ZYZ":n.set(l*m,l*p,o*d,o*c);break;default:at("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Zr(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function Rn(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}var ai={DEG2RAD:Wa,RAD2DEG:ta,generateUUID:mr,clamp:bt,euclideanModulo:tf,mapLinear:Tg,inverseLerp:Ag,lerp:qa,damp:Rg,pingpong:Cg,smoothstep:Ig,smootherstep:Pg,randInt:kg,randFloat:Lg,randFloatSpread:Dg,seededRandom:Ng,degToRad:Og,radToDeg:Fg,isPowerOfTwo:Ug,ceilPowerOfTwo:zg,floorPowerOfTwo:Bg,setQuaternionFromProperEuler:Hg,normalize:Rn,denormalize:Zr},Oe=class n{constructor(e=0,t=0){n.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(bt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(bt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*s+e.x,this.y=r*s+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ni=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,a,o){let l=i[s+0],c=i[s+1],d=i[s+2],h=i[s+3],f=r[a+0],p=r[a+1],m=r[a+2],v=r[a+3];if(o<=0){e[t+0]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h;return}if(o>=1){e[t+0]=f,e[t+1]=p,e[t+2]=m,e[t+3]=v;return}if(h!==v||l!==f||c!==p||d!==m){let g=l*f+c*p+d*m+h*v;g<0&&(f=-f,p=-p,m=-m,v=-v,g=-g);let u=1-o;if(g<.9995){let x=Math.acos(g),y=Math.sin(x);u=Math.sin(u*x)/y,o=Math.sin(o*x)/y,l=l*u+f*o,c=c*u+p*o,d=d*u+m*o,h=h*u+v*o}else{l=l*u+f*o,c=c*u+p*o,d=d*u+m*o,h=h*u+v*o;let x=1/Math.sqrt(l*l+c*c+d*d+h*h);l*=x,c*=x,d*=x,h*=x}}e[t]=l,e[t+1]=c,e[t+2]=d,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,s,r,a){let o=i[s],l=i[s+1],c=i[s+2],d=i[s+3],h=r[a],f=r[a+1],p=r[a+2],m=r[a+3];return e[t]=o*m+d*h+l*p-c*f,e[t+1]=l*m+d*f+c*h-o*p,e[t+2]=c*m+d*p+o*f-l*h,e[t+3]=d*m-o*h-l*f-c*p,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),d=o(s/2),h=o(r/2),f=l(i/2),p=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=f*d*h+c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h-f*p*m;break;case"YXZ":this._x=f*d*h+c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h+f*p*m;break;case"ZXY":this._x=f*d*h-c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h-f*p*m;break;case"ZYX":this._x=f*d*h-c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h+f*p*m;break;case"YZX":this._x=f*d*h+c*p*m,this._y=c*p*h+f*d*m,this._z=c*d*m-f*p*h,this._w=c*d*h-f*p*m;break;case"XZY":this._x=f*d*h-c*p*m,this._y=c*p*h-f*d*m,this._z=c*d*m+f*p*h,this._w=c*d*h+f*p*m;break;default:at("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],d=t[6],h=t[10],f=i+o+h;if(f>0){let p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(d-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(i>o&&i>h){let p=2*Math.sqrt(1+i-o-h);this._w=(d-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>h){let p=2*Math.sqrt(1+o-i-h);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+d)/p}else{let p=2*Math.sqrt(1+h-i-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(bt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,d=t._w;return this._x=i*d+a*o+s*c-r*l,this._y=s*d+a*l+r*o-i*c,this._z=r*d+a*c+i*l-s*o,this._w=a*d-i*o-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t<=0)return this;if(t>=1)return this.copy(e);let i=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(i=-i,s=-s,r=-r,a=-a,o=-o);let l=1-t;if(o<.9995){let c=Math.acos(o),d=Math.sin(c);l=Math.sin(l*c)/d,t=Math.sin(t*c)/d,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+a*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},W=class n{constructor(e=0,t=0,i=0){n.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Vp.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Vp.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*s-o*i),d=2*(o*t-r*s),h=2*(r*i-a*t);return this.x=t+l*c+a*h-o*d,this.y=i+l*d+o*c-r*h,this.z=s+l*h+r*d-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this.z=bt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this.z=bt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(bt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=s*l-r*o,this.y=r*a-i*l,this.z=i*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Yd.copy(this).projectOnVector(e),this.sub(Yd)}reflect(e){return this.sub(Yd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(bt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Yd=new W,Vp=new ni,mt=class n{constructor(e,t,i,s,r,a,o,l,c){n.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c)}set(e,t,i,s,r,a,o,l,c){let d=this.elements;return d[0]=e,d[1]=s,d[2]=o,d[3]=t,d[4]=r,d[5]=l,d[6]=i,d[7]=a,d[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],d=i[4],h=i[7],f=i[2],p=i[5],m=i[8],v=s[0],g=s[3],u=s[6],x=s[1],y=s[4],M=s[7],_=s[2],A=s[5],C=s[8];return r[0]=a*v+o*x+l*_,r[3]=a*g+o*y+l*A,r[6]=a*u+o*M+l*C,r[1]=c*v+d*x+h*_,r[4]=c*g+d*y+h*A,r[7]=c*u+d*M+h*C,r[2]=f*v+p*x+m*_,r[5]=f*g+p*y+m*A,r[8]=f*u+p*M+m*C,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8];return t*a*d-t*o*c-i*r*d+i*o*l+s*r*c-s*a*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=d*a-o*c,f=o*l-d*r,p=c*r-a*l,m=t*h+i*f+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return e[0]=h*v,e[1]=(s*c-d*i)*v,e[2]=(o*i-s*a)*v,e[3]=f*v,e[4]=(d*t-s*l)*v,e[5]=(s*r-o*t)*v,e[6]=p*v,e[7]=(i*l-c*t)*v,e[8]=(a*t-i*r)*v,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-s*c,s*l,-s*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(jd.makeScale(e,t)),this}rotate(e){return this.premultiply(jd.makeRotation(-e)),this}translate(e,t){return this.premultiply(jd.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},jd=new mt,Gp=new mt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$p=new mt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Vg(){let n={enabled:!0,workingColorSpace:ar,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Pt&&(s.r=as(s.r),s.g=as(s.g),s.b=as(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Pt&&(s.r=Jr(s.r),s.g=Jr(s.g),s.b=Jr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ds?Za:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return ea("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return ea("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[ar]:{primaries:e,whitePoint:i,transfer:Za,toXYZ:Gp,fromXYZ:$p,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Vt},outputColorSpaceConfig:{drawingBufferColorSpace:Vt}},[Vt]:{primaries:e,whitePoint:i,transfer:Pt,toXYZ:Gp,fromXYZ:$p,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Vt}}}),n}var Mt=Vg();function as(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Jr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Or,Cl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Or===void 0&&(Or=Kr("canvas")),Or.width=e.width,Or.height=e.height;let s=Or.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Or}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Kr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=as(r[a]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(as(t[i]/255)*255):t[i]=as(t[i]);return{data:t,width:e.width,height:e.height}}else return at("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Gg=0,na=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Gg++}),this.uuid=mr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Zd(s[a].image)):r.push(Zd(s[a]))}else r=Zd(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Zd(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Cl.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(at("Texture: Unable to serialize Texture."),{})}var $g=0,Jd=new W,Sn=class n extends ls{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=ei,s=ei,r=Yt,a=Bi,o=ri,l=On,c=n.DEFAULT_ANISOTROPY,d=ds){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$g++}),this.uuid=mr(),this.name="",this.source=new na(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Oe(0,0),this.repeat=new Oe(1,1),this.center=new Oe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new mt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Jd).x}get height(){return this.source.getSize(Jd).y}get depth(){return this.source.getSize(Jd).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){at(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){at(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Gh)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ti:e.x=e.x-Math.floor(e.x);break;case ei:e.x=e.x<0?0:1;break;case Al:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ti:e.y=e.y-Math.floor(e.y);break;case ei:e.y=e.y<0?0:1;break;case Al:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Sn.DEFAULT_IMAGE=null;Sn.DEFAULT_MAPPING=Gh;Sn.DEFAULT_ANISOTROPY=1;var qt=class n{constructor(e=0,t=0,i=0,s=1){n.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],d=l[4],h=l[8],f=l[1],p=l[5],m=l[9],v=l[2],g=l[6],u=l[10];if(Math.abs(d-f)<.01&&Math.abs(h-v)<.01&&Math.abs(m-g)<.01){if(Math.abs(d+f)<.1&&Math.abs(h+v)<.1&&Math.abs(m+g)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,M=(p+1)/2,_=(u+1)/2,A=(d+f)/4,C=(h+v)/4,I=(m+g)/4;return y>M&&y>_?y<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(y),s=A/i,r=C/i):M>_?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=A/s,r=I/s):_<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),i=C/r,s=I/r),this.set(i,s,r,t),this}let x=Math.sqrt((g-m)*(g-m)+(h-v)*(h-v)+(f-d)*(f-d));return Math.abs(x)<.001&&(x=1),this.x=(g-m)/x,this.y=(h-v)/x,this.z=(f-d)/x,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this.z=bt(this.z,e.z,t.z),this.w=bt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this.z=bt(this.z,e,t),this.w=bt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(bt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Il=class extends ls{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Yt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new qt(0,0,e,t),this.scissorTest=!1,this.viewport=new qt(0,0,e,t);let s={width:e,height:t,depth:i.depth},r=new Sn(s);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:Yt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new na(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vn=class extends Il{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Ka=class extends Sn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=un,this.minFilter=un,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Pl=class extends Sn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=un,this.minFilter=un,this.wrapR=ei,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ii=class{constructor(e=new W(1/0,1/0,1/0),t=new W(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(pi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(pi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=pi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,pi):pi.fromBufferAttribute(r,a),pi.applyMatrix4(e.matrixWorld),this.expandByPoint(pi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Jo.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Jo.copy(i.boundingBox)),Jo.applyMatrix4(e.matrixWorld),this.union(Jo)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,pi),pi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Fa),Ko.subVectors(this.max,Fa),Fr.subVectors(e.a,Fa),Ur.subVectors(e.b,Fa),zr.subVectors(e.c,Fa),xs.subVectors(Ur,Fr),vs.subVectors(zr,Ur),Ks.subVectors(Fr,zr);let t=[0,-xs.z,xs.y,0,-vs.z,vs.y,0,-Ks.z,Ks.y,xs.z,0,-xs.x,vs.z,0,-vs.x,Ks.z,0,-Ks.x,-xs.y,xs.x,0,-vs.y,vs.x,0,-Ks.y,Ks.x,0];return!Kd(t,Fr,Ur,zr,Ko)||(t=[1,0,0,0,1,0,0,0,1],!Kd(t,Fr,Ur,zr,Ko))?!1:(Qo.crossVectors(xs,vs),t=[Qo.x,Qo.y,Qo.z],Kd(t,Fr,Ur,zr,Ko))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,pi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(pi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ts[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ts[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ts[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ts[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ts[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ts[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ts[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ts[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ts),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ts=[new W,new W,new W,new W,new W,new W,new W,new W],pi=new W,Jo=new ii,Fr=new W,Ur=new W,zr=new W,xs=new W,vs=new W,Ks=new W,Fa=new W,Ko=new W,Qo=new W,Qs=new W;function Kd(n,e,t,i,s){for(let r=0,a=n.length-3;r<=a;r+=3){Qs.fromArray(n,r);let o=s.x*Math.abs(Qs.x)+s.y*Math.abs(Qs.y)+s.z*Math.abs(Qs.z),l=e.dot(Qs),c=t.dot(Qs),d=i.dot(Qs);if(Math.max(-Math.max(l,c,d),Math.min(l,c,d))>o)return!1}return!0}var Wg=new ii,Ua=new W,Qd=new W,Pi=class{constructor(e=new W,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):Wg.setFromPoints(e).getCenter(i);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ua.subVectors(e,this.center);let t=Ua.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Ua,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Qd.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ua.copy(e.center).add(Qd)),this.expandByPoint(Ua.copy(e.center).sub(Qd))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ns=new W,eh=new W,el=new W,bs=new W,th=new W,tl=new W,nh=new W,ia=class{constructor(e=new W,t=new W(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ns)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ns.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ns.copy(this.origin).addScaledVector(this.direction,t),ns.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){eh.copy(e).add(t).multiplyScalar(.5),el.copy(t).sub(e).normalize(),bs.copy(this.origin).sub(eh);let r=e.distanceTo(t)*.5,a=-this.direction.dot(el),o=bs.dot(this.direction),l=-bs.dot(el),c=bs.lengthSq(),d=Math.abs(1-a*a),h,f,p,m;if(d>0)if(h=a*l-o,f=a*o-l,m=r*d,h>=0)if(f>=-m)if(f<=m){let v=1/d;h*=v,f*=v,p=h*(h+a*f+2*o)+f*(a*h+f+2*l)+c}else f=r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f=-r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;else f<=-m?(h=Math.max(0,-(-a*r+o)),f=h>0?-r:Math.min(Math.max(-r,-l),r),p=-h*h+f*(f+2*l)+c):f<=m?(h=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(h=Math.max(0,-(a*r+o)),f=h>0?r:Math.min(Math.max(-r,-l),r),p=-h*h+f*(f+2*l)+c);else f=a>0?-r:r,h=Math.max(0,-(a*f+o)),p=-h*h+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(eh).addScaledVector(el,f),p}intersectSphere(e,t){ns.subVectors(e.center,this.origin);let i=ns.dot(this.direction),s=ns.dot(ns)-i*i,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,a,o,l,c=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,f=this.origin;return c>=0?(i=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(i=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),d>=0?(r=(e.min.y-f.y)*d,a=(e.max.y-f.y)*d):(r=(e.max.y-f.y)*d,a=(e.min.y-f.y)*d),i>a||r>s||((r>i||isNaN(i))&&(i=r),(a<s||isNaN(s))&&(s=a),h>=0?(o=(e.min.z-f.z)*h,l=(e.max.z-f.z)*h):(o=(e.max.z-f.z)*h,l=(e.min.z-f.z)*h),i>l||o>s)||((o>i||i!==i)&&(i=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,ns)!==null}intersectTriangle(e,t,i,s,r){th.subVectors(t,e),tl.subVectors(i,e),nh.crossVectors(th,tl);let a=this.direction.dot(nh),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;bs.subVectors(this.origin,e);let l=o*this.direction.dot(tl.crossVectors(bs,tl));if(l<0)return null;let c=o*this.direction.dot(th.cross(bs));if(c<0||l+c>a)return null;let d=-o*bs.dot(nh);return d<0?null:this.at(d/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_t=class n{constructor(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,g){n.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,g)}set(e,t,i,s,r,a,o,l,c,d,h,f,p,m,v,g){let u=this.elements;return u[0]=e,u[4]=t,u[8]=i,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=d,u[10]=h,u[14]=f,u[3]=p,u[7]=m,u[11]=v,u[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinant()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinant()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Br.setFromMatrixColumn(e,0).length(),r=1/Br.setFromMatrixColumn(e,1).length(),a=1/Br.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(s),c=Math.sin(s),d=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let f=a*d,p=a*h,m=o*d,v=o*h;t[0]=l*d,t[4]=-l*h,t[8]=c,t[1]=p+m*c,t[5]=f-v*c,t[9]=-o*l,t[2]=v-f*c,t[6]=m+p*c,t[10]=a*l}else if(e.order==="YXZ"){let f=l*d,p=l*h,m=c*d,v=c*h;t[0]=f+v*o,t[4]=m*o-p,t[8]=a*c,t[1]=a*h,t[5]=a*d,t[9]=-o,t[2]=p*o-m,t[6]=v+f*o,t[10]=a*l}else if(e.order==="ZXY"){let f=l*d,p=l*h,m=c*d,v=c*h;t[0]=f-v*o,t[4]=-a*h,t[8]=m+p*o,t[1]=p+m*o,t[5]=a*d,t[9]=v-f*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let f=a*d,p=a*h,m=o*d,v=o*h;t[0]=l*d,t[4]=m*c-p,t[8]=f*c+v,t[1]=l*h,t[5]=v*c+f,t[9]=p*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let f=a*l,p=a*c,m=o*l,v=o*c;t[0]=l*d,t[4]=v-f*h,t[8]=m*h+p,t[1]=h,t[5]=a*d,t[9]=-o*d,t[2]=-c*d,t[6]=p*h+m,t[10]=f-v*h}else if(e.order==="XZY"){let f=a*l,p=a*c,m=o*l,v=o*c;t[0]=l*d,t[4]=-h,t[8]=c*d,t[1]=f*h+v,t[5]=a*d,t[9]=p*h-m,t[2]=m*h-p,t[6]=o*d,t[10]=v*h+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(qg,e,Xg)}lookAt(e,t,i){let s=this.elements;return Bn.subVectors(e,t),Bn.lengthSq()===0&&(Bn.z=1),Bn.normalize(),ys.crossVectors(i,Bn),ys.lengthSq()===0&&(Math.abs(i.z)===1?Bn.x+=1e-4:Bn.z+=1e-4,Bn.normalize(),ys.crossVectors(i,Bn)),ys.normalize(),nl.crossVectors(Bn,ys),s[0]=ys.x,s[4]=nl.x,s[8]=Bn.x,s[1]=ys.y,s[5]=nl.y,s[9]=Bn.y,s[2]=ys.z,s[6]=nl.z,s[10]=Bn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],d=i[1],h=i[5],f=i[9],p=i[13],m=i[2],v=i[6],g=i[10],u=i[14],x=i[3],y=i[7],M=i[11],_=i[15],A=s[0],C=s[4],I=s[8],b=s[12],S=s[1],k=s[5],U=s[9],E=s[13],R=s[2],O=s[6],D=s[10],N=s[14],B=s[3],z=s[7],G=s[11],V=s[15];return r[0]=a*A+o*S+l*R+c*B,r[4]=a*C+o*k+l*O+c*z,r[8]=a*I+o*U+l*D+c*G,r[12]=a*b+o*E+l*N+c*V,r[1]=d*A+h*S+f*R+p*B,r[5]=d*C+h*k+f*O+p*z,r[9]=d*I+h*U+f*D+p*G,r[13]=d*b+h*E+f*N+p*V,r[2]=m*A+v*S+g*R+u*B,r[6]=m*C+v*k+g*O+u*z,r[10]=m*I+v*U+g*D+u*G,r[14]=m*b+v*E+g*N+u*V,r[3]=x*A+y*S+M*R+_*B,r[7]=x*C+y*k+M*O+_*z,r[11]=x*I+y*U+M*D+_*G,r[15]=x*b+y*E+M*N+_*V,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],d=e[2],h=e[6],f=e[10],p=e[14],m=e[3],v=e[7],g=e[11],u=e[15],x=l*p-c*f,y=o*p-c*h,M=o*f-l*h,_=a*p-c*d,A=a*f-l*d,C=a*h-o*d;return t*(v*x-g*y+u*M)-i*(m*x-g*_+u*A)+s*(m*y-v*_+u*C)-r*(m*M-v*A+g*C)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],d=e[8],h=e[9],f=e[10],p=e[11],m=e[12],v=e[13],g=e[14],u=e[15],x=h*g*c-v*f*c+v*l*p-o*g*p-h*l*u+o*f*u,y=m*f*c-d*g*c-m*l*p+a*g*p+d*l*u-a*f*u,M=d*v*c-m*h*c+m*o*p-a*v*p-d*o*u+a*h*u,_=m*h*l-d*v*l-m*o*f+a*v*f+d*o*g-a*h*g,A=t*x+i*y+s*M+r*_;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/A;return e[0]=x*C,e[1]=(v*f*r-h*g*r-v*s*p+i*g*p+h*s*u-i*f*u)*C,e[2]=(o*g*r-v*l*r+v*s*c-i*g*c-o*s*u+i*l*u)*C,e[3]=(h*l*r-o*f*r-h*s*c+i*f*c+o*s*p-i*l*p)*C,e[4]=y*C,e[5]=(d*g*r-m*f*r+m*s*p-t*g*p-d*s*u+t*f*u)*C,e[6]=(m*l*r-a*g*r-m*s*c+t*g*c+a*s*u-t*l*u)*C,e[7]=(a*f*r-d*l*r+d*s*c-t*f*c-a*s*p+t*l*p)*C,e[8]=M*C,e[9]=(m*h*r-d*v*r-m*i*p+t*v*p+d*i*u-t*h*u)*C,e[10]=(a*v*r-m*o*r+m*i*c-t*v*c-a*i*u+t*o*u)*C,e[11]=(d*o*r-a*h*r-d*i*c+t*h*c+a*i*p-t*o*p)*C,e[12]=_*C,e[13]=(d*v*s-m*h*s+m*i*f-t*v*f-d*i*g+t*h*g)*C,e[14]=(m*o*s-a*v*s-m*i*l+t*v*l+a*i*g-t*o*g)*C,e[15]=(a*h*s-d*o*s+d*i*l-t*h*l-a*i*f+t*o*f)*C,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,d=r*o;return this.set(c*a+i,c*o-s*l,c*l+s*o,0,c*o+s*l,d*o+i,d*l-s*a,0,c*l-s*o,d*l+s*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,a){return this.set(1,i,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,d=a+a,h=o+o,f=r*c,p=r*d,m=r*h,v=a*d,g=a*h,u=o*h,x=l*c,y=l*d,M=l*h,_=i.x,A=i.y,C=i.z;return s[0]=(1-(v+u))*_,s[1]=(p+M)*_,s[2]=(m-y)*_,s[3]=0,s[4]=(p-M)*A,s[5]=(1-(f+u))*A,s[6]=(g+x)*A,s[7]=0,s[8]=(m+y)*C,s[9]=(g-x)*C,s[10]=(1-(f+v))*C,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;if(e.x=s[12],e.y=s[13],e.z=s[14],this.determinant()===0)return i.set(1,1,1),t.identity(),this;let r=Br.set(s[0],s[1],s[2]).length(),a=Br.set(s[4],s[5],s[6]).length(),o=Br.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),ui.copy(this);let c=1/r,d=1/a,h=1/o;return ui.elements[0]*=c,ui.elements[1]*=c,ui.elements[2]*=c,ui.elements[4]*=d,ui.elements[5]*=d,ui.elements[6]*=d,ui.elements[8]*=h,ui.elements[9]*=h,ui.elements[10]*=h,t.setFromRotationMatrix(ui),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,s,r,a,o=gi,l=!1){let c=this.elements,d=2*r/(t-e),h=2*r/(i-s),f=(t+e)/(t-e),p=(i+s)/(i-s),m,v;if(l)m=r/(a-r),v=a*r/(a-r);else if(o===gi)m=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===Ja)m=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=h,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,a,o=gi,l=!1){let c=this.elements,d=2/(t-e),h=2/(i-s),f=-(t+e)/(t-e),p=-(i+s)/(i-s),m,v;if(l)m=1/(a-r),v=a/(a-r);else if(o===gi)m=-2/(a-r),v=-(a+r)/(a-r);else if(o===Ja)m=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=d,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=h,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Br=new W,ui=new _t,qg=new W(0,0,0),Xg=new W(1,1,1),ys=new W,nl=new W,Bn=new W,Wp=new _t,qp=new ni,xi=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],d=s[9],h=s[2],f=s[6],p=s[10];switch(t){case"XYZ":this._y=Math.asin(bt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-bt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(bt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-bt(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(bt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-d,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-bt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:at("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Wp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Wp,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return qp.setFromEuler(this),this.setFromQuaternion(qp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};xi.DEFAULT_ORDER="XYZ";var Qa=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Yg=0,Xp=new W,Hr=new ni,is=new _t,il=new W,za=new W,jg=new W,Zg=new ni,Yp=new W(1,0,0),jp=new W(0,1,0),Zp=new W(0,0,1),Jp={type:"added"},Jg={type:"removed"},Vr={type:"childadded",child:null},ih={type:"childremoved",child:null},mn=class n extends ls{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Yg++}),this.uuid=mr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new W,t=new xi,i=new ni,s=new W(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new _t},normalMatrix:{value:new mt}}),this.matrix=new _t,this.matrixWorld=new _t,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Qa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Hr.setFromAxisAngle(e,t),this.quaternion.multiply(Hr),this}rotateOnWorldAxis(e,t){return Hr.setFromAxisAngle(e,t),this.quaternion.premultiply(Hr),this}rotateX(e){return this.rotateOnAxis(Yp,e)}rotateY(e){return this.rotateOnAxis(jp,e)}rotateZ(e){return this.rotateOnAxis(Zp,e)}translateOnAxis(e,t){return Xp.copy(e).applyQuaternion(this.quaternion),this.position.add(Xp.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Yp,e)}translateY(e){return this.translateOnAxis(jp,e)}translateZ(e){return this.translateOnAxis(Zp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(is.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?il.copy(e):il.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),za.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?is.lookAt(za,il,this.up):is.lookAt(il,za,this.up),this.quaternion.setFromRotationMatrix(is),s&&(is.extractRotation(s.matrixWorld),Hr.setFromRotationMatrix(is),this.quaternion.premultiply(Hr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Jp),Vr.child=e,this.dispatchEvent(Vr),Vr.child=null):ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Jg),ih.child=e,this.dispatchEvent(ih),ih.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),is.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),is.multiply(e.parent.matrixWorld)),e.applyMatrix4(is),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Jp),Vr.child=e,this.dispatchEvent(Vr),Vr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(za,e,jg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(za,Zg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,d=l.length;c<d;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),d=a(e.images),h=a(e.shapes),f=a(e.skeletons),p=a(e.animations),m=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=s,i;function a(o){let l=[];for(let c in o){let d=o[c];delete d.metadata,l.push(d)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};mn.DEFAULT_UP=new W(0,1,0);mn.DEFAULT_MATRIX_AUTO_UPDATE=!0;mn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var mi=new W,ss=new W,sh=new W,rs=new W,Gr=new W,$r=new W,Kp=new W,rh=new W,ah=new W,oh=new W,lh=new qt,ch=new qt,dh=new qt,Ms=class n{constructor(e=new W,t=new W,i=new W){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),mi.subVectors(e,t),s.cross(mi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){mi.subVectors(s,t),ss.subVectors(i,t),sh.subVectors(e,t);let a=mi.dot(mi),o=mi.dot(ss),l=mi.dot(sh),c=ss.dot(ss),d=ss.dot(sh),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let f=1/h,p=(c*l-o*d)*f,m=(a*d-o*l)*f;return r.set(1-p-m,m,p)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,rs)===null?!1:rs.x>=0&&rs.y>=0&&rs.x+rs.y<=1}static getInterpolation(e,t,i,s,r,a,o,l){return this.getBarycoord(e,t,i,s,rs)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,rs.x),l.addScaledVector(a,rs.y),l.addScaledVector(o,rs.z),l)}static getInterpolatedAttribute(e,t,i,s,r,a){return lh.setScalar(0),ch.setScalar(0),dh.setScalar(0),lh.fromBufferAttribute(e,t),ch.fromBufferAttribute(e,i),dh.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(lh,r.x),a.addScaledVector(ch,r.y),a.addScaledVector(dh,r.z),a}static isFrontFacing(e,t,i,s){return mi.subVectors(i,t),ss.subVectors(e,t),mi.cross(ss).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return mi.subVectors(this.c,this.b),ss.subVectors(this.a,this.b),mi.cross(ss).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,a,o;Gr.subVectors(s,i),$r.subVectors(r,i),rh.subVectors(e,i);let l=Gr.dot(rh),c=$r.dot(rh);if(l<=0&&c<=0)return t.copy(i);ah.subVectors(e,s);let d=Gr.dot(ah),h=$r.dot(ah);if(d>=0&&h<=d)return t.copy(s);let f=l*h-d*c;if(f<=0&&l>=0&&d<=0)return a=l/(l-d),t.copy(i).addScaledVector(Gr,a);oh.subVectors(e,r);let p=Gr.dot(oh),m=$r.dot(oh);if(m>=0&&p<=m)return t.copy(r);let v=p*c-l*m;if(v<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(i).addScaledVector($r,o);let g=d*m-p*h;if(g<=0&&h-d>=0&&p-m>=0)return Kp.subVectors(r,s),o=(h-d)/(h-d+(p-m)),t.copy(s).addScaledVector(Kp,o);let u=1/(g+v+f);return a=v*u,o=f*u,t.copy(i).addScaledVector(Gr,a).addScaledVector($r,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Yu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ws={h:0,s:0,l:0},sl={h:0,s:0,l:0};function hh(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var pt=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Vt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Mt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=Mt.workingColorSpace){return this.r=e,this.g=t,this.b=i,Mt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=Mt.workingColorSpace){if(e=tf(e,1),t=bt(t,0,1),i=bt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=hh(a,r,e+1/3),this.g=hh(a,r,e),this.b=hh(a,r,e-1/3)}return Mt.colorSpaceToWorking(this,s),this}setStyle(e,t=Vt){function i(r){r!==void 0&&parseFloat(r)<1&&at("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:at("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);at("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Vt){let i=Yu[e.toLowerCase()];return i!==void 0?this.setHex(i,t):at("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=as(e.r),this.g=as(e.g),this.b=as(e.b),this}copyLinearToSRGB(e){return this.r=Jr(e.r),this.g=Jr(e.g),this.b=Jr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Vt){return Mt.workingToColorSpace(Mn.copy(this),e),Math.round(bt(Mn.r*255,0,255))*65536+Math.round(bt(Mn.g*255,0,255))*256+Math.round(bt(Mn.b*255,0,255))}getHexString(e=Vt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Mt.workingColorSpace){Mt.workingToColorSpace(Mn.copy(this),t);let i=Mn.r,s=Mn.g,r=Mn.b,a=Math.max(i,s,r),o=Math.min(i,s,r),l,c,d=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=d<=.5?h/(a+o):h/(2-a-o),a){case i:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-i)/h+2;break;case r:l=(i-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=d,e}getRGB(e,t=Mt.workingColorSpace){return Mt.workingToColorSpace(Mn.copy(this),t),e.r=Mn.r,e.g=Mn.g,e.b=Mn.b,e}getStyle(e=Vt){Mt.workingToColorSpace(Mn.copy(this),e);let t=Mn.r,i=Mn.g,s=Mn.b;return e!==Vt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(ws),this.setHSL(ws.h+e,ws.s+t,ws.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ws),e.getHSL(sl);let i=qa(ws.h,sl.h,t),s=qa(ws.s,sl.s,t),r=qa(ws.l,sl.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Mn=new pt;pt.NAMES=Yu;var Kg=0,ki=class extends ls{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Kg++}),this.uuid=mr(),this.name="",this.type="Material",this.blending=sr,this.side=os,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=El,this.blendDst=Tl,this.blendEquation=Ss,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new pt(0,0,0),this.blendAlpha=0,this.depthFunc=rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Mh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=nr,this.stencilZFail=nr,this.stencilZPass=nr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){at(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){at(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==sr&&(i.blending=this.blending),this.side!==os&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==El&&(i.blendSrc=this.blendSrc),this.blendDst!==Tl&&(i.blendDst=this.blendDst),this.blendEquation!==Ss&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==rr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Mh&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==nr&&(i.stencilFail=this.stencilFail),this.stencilZFail!==nr&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==nr&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Li=class extends ki{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new pt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xi,this.combine=Oh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var on=new W,rl=new Oe,Qg=0,yn=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Qg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Sh,this.updateRanges=[],this.gpuType=si,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)rl.fromBufferAttribute(this,t),rl.applyMatrix3(e),this.setXY(t,rl.x,rl.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)on.fromBufferAttribute(this,t),on.applyMatrix3(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)on.fromBufferAttribute(this,t),on.applyMatrix4(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)on.fromBufferAttribute(this,t),on.applyNormalMatrix(e),this.setXYZ(t,on.x,on.y,on.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)on.fromBufferAttribute(this,t),on.transformDirection(e),this.setXYZ(t,on.x,on.y,on.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Zr(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Rn(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Zr(t,this.array)),t}setX(e,t){return this.normalized&&(t=Rn(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Zr(t,this.array)),t}setY(e,t){return this.normalized&&(t=Rn(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Zr(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Rn(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Zr(t,this.array)),t}setW(e,t){return this.normalized&&(t=Rn(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Rn(t,this.array),i=Rn(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Rn(t,this.array),i=Rn(i,this.array),s=Rn(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Rn(t,this.array),i=Rn(i,this.array),s=Rn(s,this.array),r=Rn(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Sh&&(e.usage=this.usage),e}};var eo=class extends yn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var to=class extends yn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var ct=class extends yn{constructor(e,t,i){super(new Float32Array(e),t,i)}},ex=0,Qn=new _t,fh=new mn,Wr=new W,Hn=new ii,Ba=new ii,pn=new W,Et=class n extends ls{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ex++}),this.uuid=mr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Qh(e)?to:eo)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new mt().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Qn.makeRotationFromQuaternion(e),this.applyMatrix4(Qn),this}rotateX(e){return Qn.makeRotationX(e),this.applyMatrix4(Qn),this}rotateY(e){return Qn.makeRotationY(e),this.applyMatrix4(Qn),this}rotateZ(e){return Qn.makeRotationZ(e),this.applyMatrix4(Qn),this}translate(e,t,i){return Qn.makeTranslation(e,t,i),this.applyMatrix4(Qn),this}scale(e,t,i){return Qn.makeScale(e,t,i),this.applyMatrix4(Qn),this}lookAt(e){return fh.lookAt(e),fh.updateMatrix(),this.applyMatrix4(fh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Wr).negate(),this.translate(Wr.x,Wr.y,Wr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ct(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&at("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ii);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new W(-1/0,-1/0,-1/0),new W(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Hn.setFromBufferAttribute(r),this.morphTargetsRelative?(pn.addVectors(this.boundingBox.min,Hn.min),this.boundingBox.expandByPoint(pn),pn.addVectors(this.boundingBox.max,Hn.max),this.boundingBox.expandByPoint(pn)):(this.boundingBox.expandByPoint(Hn.min),this.boundingBox.expandByPoint(Hn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Pi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new W,1/0);return}if(e){let i=this.boundingSphere.center;if(Hn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Ba.setFromBufferAttribute(o),this.morphTargetsRelative?(pn.addVectors(Hn.min,Ba.min),Hn.expandByPoint(pn),pn.addVectors(Hn.max,Ba.max),Hn.expandByPoint(pn)):(Hn.expandByPoint(Ba.min),Hn.expandByPoint(Ba.max))}Hn.getCenter(i);let s=0;for(let r=0,a=e.count;r<a;r++)pn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(pn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,d=o.count;c<d;c++)pn.fromBufferAttribute(o,c),l&&(Wr.fromBufferAttribute(e,c),pn.add(Wr)),s=Math.max(s,i.distanceToSquared(pn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new yn(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let I=0;I<i.count;I++)o[I]=new W,l[I]=new W;let c=new W,d=new W,h=new W,f=new Oe,p=new Oe,m=new Oe,v=new W,g=new W;function u(I,b,S){c.fromBufferAttribute(i,I),d.fromBufferAttribute(i,b),h.fromBufferAttribute(i,S),f.fromBufferAttribute(r,I),p.fromBufferAttribute(r,b),m.fromBufferAttribute(r,S),d.sub(c),h.sub(c),p.sub(f),m.sub(f);let k=1/(p.x*m.y-m.x*p.y);isFinite(k)&&(v.copy(d).multiplyScalar(m.y).addScaledVector(h,-p.y).multiplyScalar(k),g.copy(h).multiplyScalar(p.x).addScaledVector(d,-m.x).multiplyScalar(k),o[I].add(v),o[b].add(v),o[S].add(v),l[I].add(g),l[b].add(g),l[S].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:e.count}]);for(let I=0,b=x.length;I<b;++I){let S=x[I],k=S.start,U=S.count;for(let E=k,R=k+U;E<R;E+=3)u(e.getX(E+0),e.getX(E+1),e.getX(E+2))}let y=new W,M=new W,_=new W,A=new W;function C(I){_.fromBufferAttribute(s,I),A.copy(_);let b=o[I];y.copy(b),y.sub(_.multiplyScalar(_.dot(b))).normalize(),M.crossVectors(A,b);let k=M.dot(l[I])<0?-1:1;a.setXYZW(I,y.x,y.y,y.z,k)}for(let I=0,b=x.length;I<b;++I){let S=x[I],k=S.start,U=S.count;for(let E=k,R=k+U;E<R;E+=3)C(e.getX(E+0)),C(e.getX(E+1)),C(e.getX(E+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new yn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);let s=new W,r=new W,a=new W,o=new W,l=new W,c=new W,d=new W,h=new W;if(e)for(let f=0,p=e.count;f<p;f+=3){let m=e.getX(f+0),v=e.getX(f+1),g=e.getX(f+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,v),a.fromBufferAttribute(t,g),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,g),o.add(d),l.add(d),c.add(d),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,p=t.count;f<p;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),a.fromBufferAttribute(t,f+2),d.subVectors(a,r),h.subVectors(s,r),d.cross(h),i.setXYZ(f+0,d.x,d.y,d.z),i.setXYZ(f+1,d.x,d.y,d.z),i.setXYZ(f+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)pn.fromBufferAttribute(e,t),pn.normalize(),e.setXYZ(t,pn.x,pn.y,pn.z)}toNonIndexed(){function e(o,l){let c=o.array,d=o.itemSize,h=o.normalized,f=new c.constructor(l.length*d),p=0,m=0;for(let v=0,g=l.length;v<g;v++){o.isInterleavedBufferAttribute?p=l[v]*o.data.stride+o.offset:p=l[v]*d;for(let u=0;u<d;u++)f[m++]=c[p++]}return new yn(f,d,h)}if(this.index===null)return at("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let d=0,h=c.length;d<h;d++){let f=c[d],p=e(f,i);l.push(p)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],d=[];for(let h=0,f=c.length;h<f;h++){let p=c[h];d.push(p.toJSON(e.data))}d.length>0&&(s[l]=d,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let d=s[c];this.setAttribute(c,d.clone(t))}let r=e.morphAttributes;for(let c in r){let d=[],h=r[c];for(let f=0,p=h.length;f<p;f++)d.push(h[f].clone(t));this.morphAttributes[c]=d}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,d=a.length;c<d;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Qp=new _t,er=new ia,al=new Pi,eu=new W,ol=new W,ll=new W,cl=new W,ph=new W,dl=new W,tu=new W,hl=new W,gt=class extends mn{constructor(e=new Et,t=new Li){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){dl.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let d=o[l],h=r[l];d!==0&&(ph.fromBufferAttribute(h,e),a?dl.addScaledVector(ph,d):dl.addScaledVector(ph.sub(t),d))}t.add(dl)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),al.copy(i.boundingSphere),al.applyMatrix4(r),er.copy(e.ray).recast(e.near),!(al.containsPoint(er.origin)===!1&&(er.intersectSphere(al,eu)===null||er.origin.distanceToSquared(eu)>(e.far-e.near)**2))&&(Qp.copy(r).invert(),er.copy(e.ray).applyMatrix4(Qp),!(i.boundingBox!==null&&er.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,er)))}_computeIntersections(e,t,i){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){let g=f[m],u=a[g.materialIndex],x=Math.max(g.start,p.start),y=Math.min(o.count,Math.min(g.start+g.count,p.start+p.count));for(let M=x,_=y;M<_;M+=3){let A=o.getX(M),C=o.getX(M+1),I=o.getX(M+2);s=fl(this,u,e,i,c,d,h,A,C,I),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),v=Math.min(o.count,p.start+p.count);for(let g=m,u=v;g<u;g+=3){let x=o.getX(g),y=o.getX(g+1),M=o.getX(g+2);s=fl(this,a,e,i,c,d,h,x,y,M),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,v=f.length;m<v;m++){let g=f[m],u=a[g.materialIndex],x=Math.max(g.start,p.start),y=Math.min(l.count,Math.min(g.start+g.count,p.start+p.count));for(let M=x,_=y;M<_;M+=3){let A=M,C=M+1,I=M+2;s=fl(this,u,e,i,c,d,h,A,C,I),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let m=Math.max(0,p.start),v=Math.min(l.count,p.start+p.count);for(let g=m,u=v;g<u;g+=3){let x=g,y=g+1,M=g+2;s=fl(this,a,e,i,c,d,h,x,y,M),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function tx(n,e,t,i,s,r,a,o){let l;if(e.side===wn?l=i.intersectTriangle(a,r,s,!0,o):l=i.intersectTriangle(s,r,a,e.side===os,o),l===null)return null;hl.copy(o),hl.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(hl);return c<t.near||c>t.far?null:{distance:c,point:hl.clone(),object:n}}function fl(n,e,t,i,s,r,a,o,l,c){n.getVertexPosition(o,ol),n.getVertexPosition(l,ll),n.getVertexPosition(c,cl);let d=tx(n,e,t,i,ol,ll,cl,tu);if(d){let h=new W;Ms.getBarycoord(tu,ol,ll,cl,h),s&&(d.uv=Ms.getInterpolatedAttribute(s,o,l,c,h,new Oe)),r&&(d.uv1=Ms.getInterpolatedAttribute(r,o,l,c,h,new Oe)),a&&(d.normal=Ms.getInterpolatedAttribute(a,o,l,c,h,new W),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new W,materialIndex:0};Ms.getNormal(ol,ll,cl,f.normal),d.face=f,d.barycoord=h}return d}var Di=class n extends Et{constructor(e=1,t=1,i=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],d=[],h=[],f=0,p=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,s,a,2),m("x","z","y",1,-1,e,i,-t,s,a,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new ct(c,3)),this.setAttribute("normal",new ct(d,3)),this.setAttribute("uv",new ct(h,2));function m(v,g,u,x,y,M,_,A,C,I,b){let S=M/C,k=_/I,U=M/2,E=_/2,R=A/2,O=C+1,D=I+1,N=0,B=0,z=new W;for(let G=0;G<D;G++){let V=G*k-E;for(let xe=0;xe<O;xe++){let ce=xe*S-U;z[v]=ce*x,z[g]=V*y,z[u]=R,c.push(z.x,z.y,z.z),z[v]=0,z[g]=0,z[u]=A>0?1:-1,d.push(z.x,z.y,z.z),h.push(xe/C),h.push(1-G/I),N+=1}}for(let G=0;G<I;G++)for(let V=0;V<C;V++){let xe=f+V+O*G,ce=f+V+O*(G+1),fe=f+(V+1)+O*(G+1),Fe=f+(V+1)+O*G;l.push(xe,ce,Fe),l.push(ce,fe,Fe),B+=6}o.addGroup(p,B,b),p+=B,f+=N}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function gr(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(at("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone():Array.isArray(s)?e[t][i]=s.slice():e[t][i]=s}}return e}function En(n){let e={};for(let t=0;t<n.length;t++){let i=gr(n[t]);for(let s in i)e[s]=i[s]}return e}function nx(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function nf(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Mt.workingColorSpace}var ju={clone:gr,merge:En},ix=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sx=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,jt=class extends ki{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ix,this.fragmentShader=sx,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=gr(e.uniforms),this.uniformsGroups=nx(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},no=class extends mn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new _t,this.projectionMatrix=new _t,this.projectionMatrixInverse=new _t,this.coordinateSystem=gi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},_s=new W,nu=new Oe,iu=new Oe,Xt=class extends no{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ta*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Wa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ta*2*Math.atan(Math.tan(Wa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){_s.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(_s.x,_s.y).multiplyScalar(-e/_s.z),_s.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(_s.x,_s.y).multiplyScalar(-e/_s.z)}getViewSize(e,t){return this.getViewBounds(e,nu,iu),t.subVectors(iu,nu)}setViewOffset(e,t,i,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Wa*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,t-=a.offsetY*i/c,s*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},qr=-90,Xr=1,kl=class extends mn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Xt(qr,Xr,e,t);s.layers=this.layers,this.add(s);let r=new Xt(qr,Xr,e,t);r.layers=this.layers,this.add(r);let a=new Xt(qr,Xr,e,t);a.layers=this.layers,this.add(a);let o=new Xt(qr,Xr,e,t);o.layers=this.layers,this.add(o);let l=new Xt(qr,Xr,e,t);l.layers=this.layers,this.add(l);let c=new Xt(qr,Xr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===gi)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Ja)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,d]=this.children,h=e.getRenderTarget(),f=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let v=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,s),e.render(t,r),e.setRenderTarget(i,1,s),e.render(t,a),e.setRenderTarget(i,2,s),e.render(t,o),e.setRenderTarget(i,3,s),e.render(t,l),e.setRenderTarget(i,4,s),e.render(t,c),i.texture.generateMipmaps=v,e.setRenderTarget(i,5,s),e.render(t,d),e.setRenderTarget(h,f,p),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},io=class extends Sn{constructor(e=[],t=Is,i,s,r,a,o,l,c,d){super(e,t,i,s,r,a,o,l,c,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},so=class extends Vn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new io(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Di(5,5,5),r=new jt({name:"CubemapFromEquirect",uniforms:gr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:wn,blending:zi});r.uniforms.tEquirect.value=t;let a=new gt(s,r),o=t.minFilter;return t.minFilter===Bi&&(t.minFilter=Yt),new kl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,s);e.setRenderTarget(r)}},St=class extends mn{constructor(){super(),this.isGroup=!0,this.type="Group"}},rx={type:"move"},sa=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new St,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new St,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new W,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new W),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new St,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new W,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new W),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let v of e.hand.values()){let g=t.getJointPose(v,i),u=this._getHandJoint(c,v);g!==null&&(u.matrix.fromArray(g.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=g.radius),u.visible=g!==null}let d=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],f=d.position.distanceTo(h.position),p=.02,m=.005;c.inputState.pinching&&f>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(rx)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new St;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var Ni=class extends mn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new xi,this.environmentIntensity=1,this.environmentRotation=new xi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}};var Oi=class extends Sn{constructor(e=null,t=1,i=1,s,r,a,o,l,c=un,d=un,h,f){super(null,a,o,l,c,d,s,r,h,f),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ro=class extends yn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Yr=new _t,su=new _t,pl=[],ru=new ii,ax=new _t,Ha=new gt,Va=new Pi,ao=class extends gt{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ro(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,ax)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ii),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Yr),ru.copy(e.boundingBox).applyMatrix4(Yr),this.boundingBox.union(ru)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Pi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Yr),Va.copy(e.boundingSphere).applyMatrix4(Yr),this.boundingSphere.union(Va)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=s[a+o]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Ha.geometry=this.geometry,Ha.material=this.material,Ha.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Va.copy(this.boundingSphere),Va.applyMatrix4(i),e.ray.intersectsSphere(Va)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Yr),su.multiplyMatrices(i,Yr),Ha.matrixWorld=su,Ha.raycast(e,pl);for(let a=0,o=pl.length;a<o;a++){let l=pl[a];l.instanceId=r,l.object=this,t.push(l)}pl.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new ro(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Oi(new Float32Array(s*this.count),s,this.count,ks,si));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},uh=new W,ox=new W,lx=new mt,Ci=class{constructor(e=new W(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=uh.subVectors(i,t).cross(ox.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(uh),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||lx.getNormalMatrix(e),s=this.coplanarPoint(uh).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},tr=new Pi,cx=new Oe(.5,.5),ul=new W,ra=class{constructor(e=new Ci,t=new Ci,i=new Ci,s=new Ci,r=new Ci,a=new Ci){this.planes=[e,t,i,s,r,a]}set(e,t,i,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=gi,i=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],d=r[4],h=r[5],f=r[6],p=r[7],m=r[8],v=r[9],g=r[10],u=r[11],x=r[12],y=r[13],M=r[14],_=r[15];if(s[0].setComponents(c-a,p-d,u-m,_-x).normalize(),s[1].setComponents(c+a,p+d,u+m,_+x).normalize(),s[2].setComponents(c+o,p+h,u+v,_+y).normalize(),s[3].setComponents(c-o,p-h,u-v,_-y).normalize(),i)s[4].setComponents(l,f,g,M).normalize(),s[5].setComponents(c-l,p-f,u-g,_-M).normalize();else if(s[4].setComponents(c-l,p-f,u-g,_-M).normalize(),t===gi)s[5].setComponents(c+l,p+f,u+g,_+M).normalize();else if(t===Ja)s[5].setComponents(l,f,g,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),tr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),tr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(tr)}intersectsSprite(e){tr.center.set(0,0,0);let t=cx.distanceTo(e.center);return tr.radius=.7071067811865476+t,tr.applyMatrix4(e.matrixWorld),this.intersectsSphere(tr)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(ul.x=s.normal.x>0?e.max.x:e.min.x,ul.y=s.normal.y>0?e.max.y:e.min.y,ul.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(ul)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Gn=class extends ki{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new pt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ll=new W,Dl=new W,au=new _t,Ga=new ia,ml=new Pi,mh=new W,ou=new W,Fi=class extends mn{constructor(e=new Et,t=new Gn){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let s=1,r=t.count;s<r;s++)Ll.fromBufferAttribute(t,s-1),Dl.fromBufferAttribute(t,s),i[s]=i[s-1],i[s]+=Ll.distanceTo(Dl);e.setAttribute("lineDistance",new ct(i,1))}else at("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ml.copy(i.boundingSphere),ml.applyMatrix4(s),ml.radius+=r,e.ray.intersectsSphere(ml)===!1)return;au.copy(s).invert(),Ga.copy(e.ray).applyMatrix4(au);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,d=i.index,f=i.attributes.position;if(d!==null){let p=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let v=p,g=m-1;v<g;v+=c){let u=d.getX(v),x=d.getX(v+1),y=gl(this,e,Ga,l,u,x,v);y&&t.push(y)}if(this.isLineLoop){let v=d.getX(m-1),g=d.getX(p),u=gl(this,e,Ga,l,v,g,m-1);u&&t.push(u)}}else{let p=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let v=p,g=m-1;v<g;v+=c){let u=gl(this,e,Ga,l,v,v+1,v);u&&t.push(u)}if(this.isLineLoop){let v=gl(this,e,Ga,l,m-1,p,m-1);v&&t.push(v)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function gl(n,e,t,i,s,r,a){let o=n.geometry.attributes.position;if(Ll.fromBufferAttribute(o,s),Dl.fromBufferAttribute(o,r),t.distanceSqToSegment(Ll,Dl,mh,ou)>i)return;mh.applyMatrix4(n.matrixWorld);let c=e.ray.origin.distanceTo(mh);if(!(c<e.near||c>e.far))return{distance:c,point:ou.clone().applyMatrix4(n.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:n}}var lu=new W,cu=new W,oo=class extends Fi{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let s=0,r=t.count;s<r;s+=2)lu.fromBufferAttribute(t,s),cu.fromBufferAttribute(t,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+lu.distanceTo(cu);e.setAttribute("lineDistance",new ct(i,1))}else at("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var aa=class extends ki{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new pt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},du=new _t,Eh=new ia,xl=new Pi,vl=new W,lo=class extends mn{constructor(e=new Et,t=new aa){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),xl.copy(i.boundingSphere),xl.applyMatrix4(s),xl.radius+=r,e.ray.intersectsSphere(xl)===!1)return;du.copy(s).invert(),Eh.copy(e.ray).applyMatrix4(du);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,h=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let m=f,v=p;m<v;m++){let g=c.getX(m);vl.fromBufferAttribute(h,g),hu(vl,g,l,s,e,t,this)}}else{let f=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let m=f,v=p;m<v;m++)vl.fromBufferAttribute(h,m),hu(vl,m,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function hu(n,e,t,i,s,r,a){let o=Eh.distanceSqToPoint(n);if(o<t){let l=new W;Eh.closestPointToPoint(n,l),l.applyMatrix4(i);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Cn=class extends Sn{constructor(e,t,i,s,r,a,o,l,c){super(e,t,i,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Es=class extends Sn{constructor(e,t,i=_i,s,r,a,o=un,l=un,c,d=Ii,h=1){if(d!==Ii&&d!==Ps)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:h};super(f,s,r,a,o,l,d,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new na(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Nl=class extends Es{constructor(e,t=_i,i=Is,s,r,a=un,o=un,l,c=Ii){let d={width:e,height:e,depth:1},h=[d,d,d,d,d,d];super(e,e,t,i,s,r,a,o,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},co=class extends Sn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ho=class n extends Et{constructor(e=1,t=1,i=4,s=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:e,height:t,capSegments:i,radialSegments:s,heightSegments:r},t=Math.max(0,t),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],d=t/2,h=Math.PI/2*e,f=t,p=2*h+f,m=i*2+r,v=s+1,g=new W,u=new W;for(let x=0;x<=m;x++){let y=0,M=0,_=0,A=0;if(x<=i){let b=x/i,S=b*Math.PI/2;M=-d-e*Math.cos(S),_=e*Math.sin(S),A=-e*Math.cos(S),y=b*h}else if(x<=i+r){let b=(x-i)/r;M=-d+b*t,_=e,A=0,y=h+b*f}else{let b=(x-i-r)/i,S=b*Math.PI/2;M=d+e*Math.sin(S),_=e*Math.cos(S),A=e*Math.sin(S),y=h+f+b*h}let C=Math.max(0,Math.min(1,y/p)),I=0;x===0?I=.5/s:x===m&&(I=-.5/s);for(let b=0;b<=s;b++){let S=b/s,k=S*Math.PI*2,U=Math.sin(k),E=Math.cos(k);u.x=-_*E,u.y=M,u.z=_*U,o.push(u.x,u.y,u.z),g.set(-_*E,A,_*U),g.normalize(),l.push(g.x,g.y,g.z),c.push(S+I,C)}if(x>0){let b=(x-1)*v;for(let S=0;S<s;S++){let k=b+S,U=b+S+1,E=x*v+S,R=x*v+S+1;a.push(k,U,E),a.push(U,R,E)}}}this.setIndex(a),this.setAttribute("position",new ct(o,3)),this.setAttribute("normal",new ct(l,3)),this.setAttribute("uv",new ct(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.height,e.capSegments,e.radialSegments,e.heightSegments)}},fo=class n extends Et{constructor(e=1,t=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:i,thetaLength:s},t=Math.max(3,t);let r=[],a=[],o=[],l=[],c=new W,d=new Oe;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let h=0,f=3;h<=t;h++,f+=3){let p=i+h/t*s;c.x=e*Math.cos(p),c.y=e*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),d.x=(a[f]/e+1)/2,d.y=(a[f+1]/e+1)/2,l.push(d.x,d.y)}for(let h=1;h<=t;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new ct(a,3)),this.setAttribute("normal",new ct(o,3)),this.setAttribute("uv",new ct(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Ts=class n extends Et{constructor(e=1,t=1,i=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let d=[],h=[],f=[],p=[],m=0,v=[],g=i/2,u=0;x(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(d),this.setAttribute("position",new ct(h,3)),this.setAttribute("normal",new ct(f,3)),this.setAttribute("uv",new ct(p,2));function x(){let M=new W,_=new W,A=0,C=(t-e)/i;for(let I=0;I<=r;I++){let b=[],S=I/r,k=S*(t-e)+e;for(let U=0;U<=s;U++){let E=U/s,R=E*l+o,O=Math.sin(R),D=Math.cos(R);_.x=k*O,_.y=-S*i+g,_.z=k*D,h.push(_.x,_.y,_.z),M.set(O,C,D).normalize(),f.push(M.x,M.y,M.z),p.push(E,1-S),b.push(m++)}v.push(b)}for(let I=0;I<s;I++)for(let b=0;b<r;b++){let S=v[b][I],k=v[b+1][I],U=v[b+1][I+1],E=v[b][I+1];(e>0||b!==0)&&(d.push(S,k,E),A+=3),(t>0||b!==r-1)&&(d.push(k,U,E),A+=3)}c.addGroup(u,A,0),u+=A}function y(M){let _=m,A=new Oe,C=new W,I=0,b=M===!0?e:t,S=M===!0?1:-1;for(let U=1;U<=s;U++)h.push(0,g*S,0),f.push(0,S,0),p.push(.5,.5),m++;let k=m;for(let U=0;U<=s;U++){let R=U/s*l+o,O=Math.cos(R),D=Math.sin(R);C.x=b*D,C.y=g*S,C.z=b*O,h.push(C.x,C.y,C.z),f.push(0,S,0),A.x=O*.5+.5,A.y=D*.5*S+.5,p.push(A.x,A.y),m++}for(let U=0;U<s;U++){let E=_+U,R=k+U;M===!0?d.push(R,R+1,E):d.push(R+1,R,E),I+=3}c.addGroup(u,I,M===!0?1:2),u+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},po=class n extends Ts{constructor(e=1,t=1,i=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,e,t,i,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(e){return new n(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var $n=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){at("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=i[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===a)return s/(r-1);let d=i[s],f=i[s+1]-d,p=(a-d)/f;return(s+p)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=t||(a.isVector2?new Oe:new W);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new W,s=[],r=[],a=[],o=new W,l=new _t;for(let p=0;p<=e;p++){let m=p/e;s[p]=this.getTangentAt(m,new W)}r[0]=new W,a[0]=new W;let c=Number.MAX_VALUE,d=Math.abs(s[0].x),h=Math.abs(s[0].y),f=Math.abs(s[0].z);d<=c&&(c=d,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=e;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(bt(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,m))}a[p].crossVectors(s[p],r[p])}if(t===!0){let p=Math.acos(bt(r[0].dot(r[e]),-1,1));p/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(p=-p);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],p*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},oa=class extends $n{constructor(e=0,t=0,i=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new Oe){let i=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let d=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*d-p*h+this.aX,c=f*h+p*d+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Ol=class extends oa{constructor(e,t,i,s,r,a){super(e,t,i,i,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function sf(){let n=0,e=0,t=0,i=0;function s(r,a,o,l){n=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,d,h){let f=(a-r)/c-(o-r)/(c+d)+(o-a)/d,p=(o-a)/d-(l-a)/(d+h)+(l-o)/h;f*=d,p*=d,s(a,o,f,p)},calc:function(r){let a=r*r,o=a*r;return n+e*r+t*a+i*o}}}var bl=new W,gh=new sf,xh=new sf,vh=new sf,Fl=class extends $n{constructor(e=[],t=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=s}getPoint(e,t=new W){let i=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,d;this.closed||o>0?c=s[(o-1)%r]:(bl.subVectors(s[0],s[1]).add(s[0]),c=bl);let h=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?d=s[(o+2)%r]:(bl.subVectors(s[r-1],s[r-2]).add(s[r-1]),d=bl),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(h),p),v=Math.pow(h.distanceToSquared(f),p),g=Math.pow(f.distanceToSquared(d),p);v<1e-4&&(v=1),m<1e-4&&(m=v),g<1e-4&&(g=v),gh.initNonuniformCatmullRom(c.x,h.x,f.x,d.x,m,v,g),xh.initNonuniformCatmullRom(c.y,h.y,f.y,d.y,m,v,g),vh.initNonuniformCatmullRom(c.z,h.z,f.z,d.z,m,v,g)}else this.curveType==="catmullrom"&&(gh.initCatmullRom(c.x,h.x,f.x,d.x,this.tension),xh.initCatmullRom(c.y,h.y,f.y,d.y,this.tension),vh.initCatmullRom(c.z,h.z,f.z,d.z,this.tension));return i.set(gh.calc(l),xh.calc(l),vh.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new W().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function fu(n,e,t,i,s){let r=(i-e)*.5,a=(s-t)*.5,o=n*n,l=n*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*n+t}function dx(n,e){let t=1-n;return t*t*e}function hx(n,e){return 2*(1-n)*n*e}function fx(n,e){return n*n*e}function Xa(n,e,t,i){return dx(n,e)+hx(n,t)+fx(n,i)}function px(n,e){let t=1-n;return t*t*t*e}function ux(n,e){let t=1-n;return 3*t*t*n*e}function mx(n,e){return 3*(1-n)*n*n*e}function gx(n,e){return n*n*n*e}function Ya(n,e,t,i,s){return px(n,e)+ux(n,t)+mx(n,i)+gx(n,s)}var uo=class extends $n{constructor(e=new Oe,t=new Oe,i=new Oe,s=new Oe){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new Oe){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Ya(e,s.x,r.x,a.x,o.x),Ya(e,s.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ul=class extends $n{constructor(e=new W,t=new W,i=new W,s=new W){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=s}getPoint(e,t=new W){let i=t,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(Ya(e,s.x,r.x,a.x,o.x),Ya(e,s.y,r.y,a.y,o.y),Ya(e,s.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},mo=class extends $n{constructor(e=new Oe,t=new Oe){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Oe){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Oe){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},zl=class extends $n{constructor(e=new W,t=new W){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new W){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new W){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},go=class extends $n{constructor(e=new Oe,t=new Oe,i=new Oe){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new Oe){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Xa(e,s.x,r.x,a.x),Xa(e,s.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Bl=class extends $n{constructor(e=new W,t=new W,i=new W){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new W){let i=t,s=this.v0,r=this.v1,a=this.v2;return i.set(Xa(e,s.x,r.x,a.x),Xa(e,s.y,r.y,a.y),Xa(e,s.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},xo=class extends $n{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Oe){let i=t,s=this.points,r=(s.length-1)*e,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],d=s[a>s.length-2?s.length-1:a+1],h=s[a>s.length-3?s.length-1:a+2];return i.set(fu(o,l.x,c.x,d.x,h.x),fu(o,l.y,c.y,d.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let s=e.points[t];this.points.push(new Oe().fromArray(s))}return this}},Th=Object.freeze({__proto__:null,ArcCurve:Ol,CatmullRomCurve3:Fl,CubicBezierCurve:uo,CubicBezierCurve3:Ul,EllipseCurve:oa,LineCurve:mo,LineCurve3:zl,QuadraticBezierCurve:go,QuadraticBezierCurve3:Bl,SplineCurve:xo}),Hl=class extends $n{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Th[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=i){let a=s[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,s=this.curves.length;i<s;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let d=l[c];i&&i.equals(d)||(t.push(d),i=d)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(s.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let s=this.curves[t];e.curves.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let s=e.curves[t];this.curves.push(new Th[s.type]().fromJSON(s))}return this}},vo=class extends Hl{constructor(e){super(),this.type="Path",this.currentPoint=new Oe,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new mo(this.currentPoint.clone(),new Oe(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,s){let r=new go(this.currentPoint.clone(),new Oe(e,t),new Oe(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(e,t,i,s,r,a){let o=new uo(this.currentPoint.clone(),new Oe(e,t),new Oe(i,s),new Oe(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new xo(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,s,r,a),this}absarc(e,t,i,s,r,a){return this.absellipse(e,t,i,i,s,r,a),this}ellipse(e,t,i,s,r,a,o,l){let c=this.currentPoint.x,d=this.currentPoint.y;return this.absellipse(e+c,t+d,i,s,r,a,o,l),this}absellipse(e,t,i,s,r,a,o,l){let c=new oa(e,t,i,s,r,a,o,l);if(this.curves.length>0){let h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);let d=c.getPoint(1);return this.currentPoint.copy(d),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},As=class extends vo{constructor(e){super(e),this.uuid=mr(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,s=this.holes.length;i<s;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let s=this.holes[t];e.holes.push(s.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let s=e.holes[t];this.holes.push(new vo().fromJSON(s))}return this}};function xx(n,e,t=2){let i=e&&e.length,s=i?e[0]*t:n.length,r=Zu(n,0,s,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=_x(n,e,r,t)),n.length>80*t){o=n[0],l=n[1];let d=o,h=l;for(let f=t;f<s;f+=t){let p=n[f],m=n[f+1];p<o&&(o=p),m<l&&(l=m),p>d&&(d=p),m>h&&(h=m)}c=Math.max(d-o,h-l),c=c!==0?32767/c:0}return bo(r,a,t,o,l,c,0),a}function Zu(n,e,t,i,s){let r;if(s===Lx(n,e,t,i)>0)for(let a=e;a<t;a+=i)r=pu(a/i|0,n[a],n[a+1],r);else for(let a=t-i;a>=e;a-=i)r=pu(a/i|0,n[a],n[a+1],r);return r&&la(r,r.next)&&(wo(r),r=r.next),r}function or(n,e){if(!n)return n;e||(e=n);let t=n,i;do if(i=!1,!t.steiner&&(la(t,t.next)||Wt(t.prev,t,t.next)===0)){if(wo(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function bo(n,e,t,i,s,r,a){if(!n)return;!a&&r&&Ax(n,i,s,r);let o=n;for(;n.prev!==n.next;){let l=n.prev,c=n.next;if(r?bx(n,i,s,r):vx(n)){e.push(l.i,n.i,c.i),wo(n),n=c.next,o=c.next;continue}if(n=c,n===o){a?a===1?(n=yx(or(n),e),bo(n,e,t,i,s,r,2)):a===2&&wx(n,e,t,i,s,r):bo(or(n),e,t,i,s,r,1);break}}}function vx(n){let e=n.prev,t=n,i=n.next;if(Wt(e,t,i)>=0)return!1;let s=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,d=Math.min(s,r,a),h=Math.min(o,l,c),f=Math.max(s,r,a),p=Math.max(o,l,c),m=i.next;for(;m!==e;){if(m.x>=d&&m.x<=f&&m.y>=h&&m.y<=p&&$a(s,o,r,l,a,c,m.x,m.y)&&Wt(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function bx(n,e,t,i){let s=n.prev,r=n,a=n.next;if(Wt(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,d=s.y,h=r.y,f=a.y,p=Math.min(o,l,c),m=Math.min(d,h,f),v=Math.max(o,l,c),g=Math.max(d,h,f),u=Ah(p,m,e,t,i),x=Ah(v,g,e,t,i),y=n.prevZ,M=n.nextZ;for(;y&&y.z>=u&&M&&M.z<=x;){if(y.x>=p&&y.x<=v&&y.y>=m&&y.y<=g&&y!==s&&y!==a&&$a(o,d,l,h,c,f,y.x,y.y)&&Wt(y.prev,y,y.next)>=0||(y=y.prevZ,M.x>=p&&M.x<=v&&M.y>=m&&M.y<=g&&M!==s&&M!==a&&$a(o,d,l,h,c,f,M.x,M.y)&&Wt(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;y&&y.z>=u;){if(y.x>=p&&y.x<=v&&y.y>=m&&y.y<=g&&y!==s&&y!==a&&$a(o,d,l,h,c,f,y.x,y.y)&&Wt(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;M&&M.z<=x;){if(M.x>=p&&M.x<=v&&M.y>=m&&M.y<=g&&M!==s&&M!==a&&$a(o,d,l,h,c,f,M.x,M.y)&&Wt(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function yx(n,e){let t=n;do{let i=t.prev,s=t.next.next;!la(i,s)&&Ku(i,t,t.next,s)&&yo(i,s)&&yo(s,i)&&(e.push(i.i,t.i,s.i),wo(t),wo(t.next),t=n=s),t=t.next}while(t!==n);return or(t)}function wx(n,e,t,i,s,r){let a=n;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Ix(a,o)){let l=Qu(a,o);a=or(a,a.next),l=or(l,l.next),bo(a,e,t,i,s,r,0),bo(l,e,t,i,s,r,0);return}o=o.next}a=a.next}while(a!==n)}function _x(n,e,t,i){let s=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:n.length,c=Zu(n,o,l,i,!1);c===c.next&&(c.steiner=!0),s.push(Cx(c))}s.sort(Mx);for(let r=0;r<s.length;r++)t=Sx(s[r],t);return t}function Mx(n,e){let t=n.x-e.x;if(t===0&&(t=n.y-e.y,t===0)){let i=(n.next.y-n.y)/(n.next.x-n.x),s=(e.next.y-e.y)/(e.next.x-e.x);t=i-s}return t}function Sx(n,e){let t=Ex(n,e);if(!t)return e;let i=Qu(t,n);return or(i,i.next),or(t,t.next)}function Ex(n,e){let t=e,i=n.x,s=n.y,r=-1/0,a;if(la(n,t))return t;do{if(la(n,t.next))return t.next;if(s<=t.y&&s>=t.next.y&&t.next.y!==t.y){let h=t.x+(s-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>r&&(r=h,a=t.x<t.next.x?t:t.next,h===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,d=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&Ju(s<c?i:r,s,l,c,s<c?r:i,s,t.x,t.y)){let h=Math.abs(s-t.y)/(i-t.x);yo(t,n)&&(h<d||h===d&&(t.x>a.x||t.x===a.x&&Tx(a,t)))&&(a=t,d=h)}t=t.next}while(t!==o);return a}function Tx(n,e){return Wt(n.prev,n,e.prev)<0&&Wt(e.next,n,n.next)<0}function Ax(n,e,t,i){let s=n;do s.z===0&&(s.z=Ah(s.x,s.y,e,t,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==n);s.prevZ.nextZ=null,s.prevZ=null,Rx(s)}function Rx(n){let e,t=1;do{let i=n,s;n=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(s=i,i=i.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:n=s,s.prevZ=r,r=s;i=a}r.nextZ=null,t*=2}while(e>1);return n}function Ah(n,e,t,i,s){return n=(n-t)*s|0,e=(e-i)*s|0,n=(n|n<<8)&16711935,n=(n|n<<4)&252645135,n=(n|n<<2)&858993459,n=(n|n<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,n|e<<1}function Cx(n){let e=n,t=n;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==n);return t}function Ju(n,e,t,i,s,r,a,o){return(s-a)*(e-o)>=(n-a)*(r-o)&&(n-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(s-a)*(i-o)}function $a(n,e,t,i,s,r,a,o){return!(n===a&&e===o)&&Ju(n,e,t,i,s,r,a,o)}function Ix(n,e){return n.next.i!==e.i&&n.prev.i!==e.i&&!Px(n,e)&&(yo(n,e)&&yo(e,n)&&kx(n,e)&&(Wt(n.prev,n,e.prev)||Wt(n,e.prev,e))||la(n,e)&&Wt(n.prev,n,n.next)>0&&Wt(e.prev,e,e.next)>0)}function Wt(n,e,t){return(e.y-n.y)*(t.x-e.x)-(e.x-n.x)*(t.y-e.y)}function la(n,e){return n.x===e.x&&n.y===e.y}function Ku(n,e,t,i){let s=wl(Wt(n,e,t)),r=wl(Wt(n,e,i)),a=wl(Wt(t,i,n)),o=wl(Wt(t,i,e));return!!(s!==r&&a!==o||s===0&&yl(n,t,e)||r===0&&yl(n,i,e)||a===0&&yl(t,n,i)||o===0&&yl(t,e,i))}function yl(n,e,t){return e.x<=Math.max(n.x,t.x)&&e.x>=Math.min(n.x,t.x)&&e.y<=Math.max(n.y,t.y)&&e.y>=Math.min(n.y,t.y)}function wl(n){return n>0?1:n<0?-1:0}function Px(n,e){let t=n;do{if(t.i!==n.i&&t.next.i!==n.i&&t.i!==e.i&&t.next.i!==e.i&&Ku(t,t.next,n,e))return!0;t=t.next}while(t!==n);return!1}function yo(n,e){return Wt(n.prev,n,n.next)<0?Wt(n,e,n.next)>=0&&Wt(n,n.prev,e)>=0:Wt(n,e,n.prev)<0||Wt(n,n.next,e)<0}function kx(n,e){let t=n,i=!1,s=(n.x+e.x)/2,r=(n.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&s<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==n);return i}function Qu(n,e){let t=Rh(n.i,n.x,n.y),i=Rh(e.i,e.x,e.y),s=n.next,r=e.prev;return n.next=e,e.prev=n,t.next=s,s.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function pu(n,e,t,i){let s=Rh(n,e,t);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function wo(n){n.next.prev=n.prev,n.prev.next=n.next,n.prevZ&&(n.prevZ.nextZ=n.nextZ),n.nextZ&&(n.nextZ.prevZ=n.prevZ)}function Rh(n,e,t){return{i:n,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Lx(n,e,t,i){let s=0;for(let r=e,a=t-i;r<t;r+=i)s+=(n[a]-n[r])*(n[r+1]+n[a+1]),a=r;return s}var Ch=class{static triangulate(e,t,i=2){return xx(e,t,i)}},ir=class n{static area(e){let t=e.length,i=0;for(let s=t-1,r=0;r<t;s=r++)i+=e[s].x*e[r].y-e[r].x*e[s].y;return i*.5}static isClockWise(e){return n.area(e)<0}static triangulateShape(e,t){let i=[],s=[],r=[];uu(e),mu(i,e);let a=e.length;t.forEach(uu);for(let l=0;l<t.length;l++)s.push(a),a+=t[l].length,mu(i,t[l]);let o=Ch.triangulate(i,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function uu(n){let e=n.length;e>2&&n[e-1].equals(n[0])&&n.pop()}function mu(n,e){for(let t=0;t<e.length;t++)n.push(e[t].x),n.push(e[t].y)}var lr=class n extends Et{constructor(e=new As([new Oe(.5,.5),new Oe(-.5,.5),new Oe(-.5,-.5),new Oe(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,s=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new ct(s,3)),this.setAttribute("uv",new ct(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,d=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,p=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:p-.1,v=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,u=t.extrudePath,x=t.UVGenerator!==void 0?t.UVGenerator:Dx,y,M=!1,_,A,C,I;if(u){y=u.getSpacedPoints(d),M=!0,f=!1;let K=u.isCatmullRomCurve3?u.closed:!1;_=u.computeFrenetFrames(d,K),A=new W,C=new W,I=new W}f||(g=0,p=0,m=0,v=0);let b=o.extractPoints(c),S=b.shape,k=b.holes;if(!ir.isClockWise(S)){S=S.reverse();for(let K=0,ve=k.length;K<ve;K++){let me=k[K];ir.isClockWise(me)&&(k[K]=me.reverse())}}function E(K){let me=10000000000000001e-36,Pe=K[0];for(let F=1;F<=K.length;F++){let We=F%K.length,Ne=K[We],J=Ne.x-Pe.x,ie=Ne.y-Pe.y,P=J*J+ie*ie,T=Math.max(Math.abs(Ne.x),Math.abs(Ne.y),Math.abs(Pe.x),Math.abs(Pe.y)),q=me*T*T;if(P<=q){K.splice(We,1),F--;continue}Pe=Ne}}E(S),k.forEach(E);let R=k.length,O=S;for(let K=0;K<R;K++){let ve=k[K];S=S.concat(ve)}function D(K,ve,me){return ve||ot("ExtrudeGeometry: vec does not exist"),K.clone().addScaledVector(ve,me)}let N=S.length;function B(K,ve,me){let Pe,F,We,Ne=K.x-ve.x,J=K.y-ve.y,ie=me.x-K.x,P=me.y-K.y,T=Ne*Ne+J*J,q=Ne*P-J*ie;if(Math.abs(q)>Number.EPSILON){let re=Math.sqrt(T),we=Math.sqrt(ie*ie+P*P),oe=ve.x-J/re,Ve=ve.y+Ne/re,De=me.x-P/we,Xe=me.y+ie/we,rt=((De-oe)*P-(Xe-Ve)*ie)/(Ne*P-J*ie);Pe=oe+Ne*rt-K.x,F=Ve+J*rt-K.y;let Ae=Pe*Pe+F*F;if(Ae<=2)return new Oe(Pe,F);We=Math.sqrt(Ae/2)}else{let re=!1;Ne>Number.EPSILON?ie>Number.EPSILON&&(re=!0):Ne<-Number.EPSILON?ie<-Number.EPSILON&&(re=!0):Math.sign(J)===Math.sign(P)&&(re=!0),re?(Pe=-J,F=Ne,We=Math.sqrt(T)):(Pe=Ne,F=J,We=Math.sqrt(T/2))}return new Oe(Pe/We,F/We)}let z=[];for(let K=0,ve=O.length,me=ve-1,Pe=K+1;K<ve;K++,me++,Pe++)me===ve&&(me=0),Pe===ve&&(Pe=0),z[K]=B(O[K],O[me],O[Pe]);let G=[],V,xe=z.concat();for(let K=0,ve=R;K<ve;K++){let me=k[K];V=[];for(let Pe=0,F=me.length,We=F-1,Ne=Pe+1;Pe<F;Pe++,We++,Ne++)We===F&&(We=0),Ne===F&&(Ne=0),V[Pe]=B(me[Pe],me[We],me[Ne]);G.push(V),xe=xe.concat(V)}let ce;if(g===0)ce=ir.triangulateShape(O,k);else{let K=[],ve=[];for(let me=0;me<g;me++){let Pe=me/g,F=p*Math.cos(Pe*Math.PI/2),We=m*Math.sin(Pe*Math.PI/2)+v;for(let Ne=0,J=O.length;Ne<J;Ne++){let ie=D(O[Ne],z[Ne],We);pe(ie.x,ie.y,-F),Pe===0&&K.push(ie)}for(let Ne=0,J=R;Ne<J;Ne++){let ie=k[Ne];V=G[Ne];let P=[];for(let T=0,q=ie.length;T<q;T++){let re=D(ie[T],V[T],We);pe(re.x,re.y,-F),Pe===0&&P.push(re)}Pe===0&&ve.push(P)}}ce=ir.triangulateShape(K,ve)}let fe=ce.length,Fe=m+v;for(let K=0;K<N;K++){let ve=f?D(S[K],xe[K],Fe):S[K];M?(C.copy(_.normals[0]).multiplyScalar(ve.x),A.copy(_.binormals[0]).multiplyScalar(ve.y),I.copy(y[0]).add(C).add(A),pe(I.x,I.y,I.z)):pe(ve.x,ve.y,0)}for(let K=1;K<=d;K++)for(let ve=0;ve<N;ve++){let me=f?D(S[ve],xe[ve],Fe):S[ve];M?(C.copy(_.normals[K]).multiplyScalar(me.x),A.copy(_.binormals[K]).multiplyScalar(me.y),I.copy(y[K]).add(C).add(A),pe(I.x,I.y,I.z)):pe(me.x,me.y,h/d*K)}for(let K=g-1;K>=0;K--){let ve=K/g,me=p*Math.cos(ve*Math.PI/2),Pe=m*Math.sin(ve*Math.PI/2)+v;for(let F=0,We=O.length;F<We;F++){let Ne=D(O[F],z[F],Pe);pe(Ne.x,Ne.y,h+me)}for(let F=0,We=k.length;F<We;F++){let Ne=k[F];V=G[F];for(let J=0,ie=Ne.length;J<ie;J++){let P=D(Ne[J],V[J],Pe);M?pe(P.x,P.y+y[d-1].y,y[d-1].x+me):pe(P.x,P.y,h+me)}}}ee(),ue();function ee(){let K=s.length/3;if(f){let ve=0,me=N*ve;for(let Pe=0;Pe<fe;Pe++){let F=ce[Pe];Me(F[2]+me,F[1]+me,F[0]+me)}ve=d+g*2,me=N*ve;for(let Pe=0;Pe<fe;Pe++){let F=ce[Pe];Me(F[0]+me,F[1]+me,F[2]+me)}}else{for(let ve=0;ve<fe;ve++){let me=ce[ve];Me(me[2],me[1],me[0])}for(let ve=0;ve<fe;ve++){let me=ce[ve];Me(me[0]+N*d,me[1]+N*d,me[2]+N*d)}}i.addGroup(K,s.length/3-K,0)}function ue(){let K=s.length/3,ve=0;Z(O,ve),ve+=O.length;for(let me=0,Pe=k.length;me<Pe;me++){let F=k[me];Z(F,ve),ve+=F.length}i.addGroup(K,s.length/3-K,1)}function Z(K,ve){let me=K.length;for(;--me>=0;){let Pe=me,F=me-1;F<0&&(F=K.length-1);for(let We=0,Ne=d+g*2;We<Ne;We++){let J=N*We,ie=N*(We+1),P=ve+Pe+J,T=ve+F+J,q=ve+F+ie,re=ve+Pe+ie;Le(P,T,q,re)}}}function pe(K,ve,me){l.push(K),l.push(ve),l.push(me)}function Me(K,ve,me){ye(K),ye(ve),ye(me);let Pe=s.length/3,F=x.generateTopUV(i,s,Pe-3,Pe-2,Pe-1);Te(F[0]),Te(F[1]),Te(F[2])}function Le(K,ve,me,Pe){ye(K),ye(ve),ye(Pe),ye(ve),ye(me),ye(Pe);let F=s.length/3,We=x.generateSideWallUV(i,s,F-6,F-3,F-2,F-1);Te(We[0]),Te(We[1]),Te(We[3]),Te(We[1]),Te(We[2]),Te(We[3])}function ye(K){s.push(l[K*3+0]),s.push(l[K*3+1]),s.push(l[K*3+2])}function Te(K){r.push(K.x),r.push(K.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return Nx(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];i.push(o)}let s=e.options.extrudePath;return s!==void 0&&(e.options.extrudePath=new Th[s.type]().fromJSON(s)),new n(i,e.options)}},Dx={generateTopUV:function(n,e,t,i,s){let r=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[s*3],d=e[s*3+1];return[new Oe(r,a),new Oe(o,l),new Oe(c,d)]},generateSideWallUV:function(n,e,t,i,s,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],d=e[i*3+1],h=e[i*3+2],f=e[s*3],p=e[s*3+1],m=e[s*3+2],v=e[r*3],g=e[r*3+1],u=e[r*3+2];return Math.abs(o-d)<Math.abs(a-c)?[new Oe(a,1-l),new Oe(c,1-h),new Oe(f,1-m),new Oe(v,1-u)]:[new Oe(o,1-l),new Oe(d,1-h),new Oe(p,1-m),new Oe(g,1-u)]}};function Nx(n,e,t){if(t.shapes=[],Array.isArray(n))for(let i=0,s=n.length;i<s;i++){let r=n[i];t.shapes.push(r.uuid)}else t.shapes.push(n.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var vi=class n extends Et{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(s),c=o+1,d=l+1,h=e/o,f=t/l,p=[],m=[],v=[],g=[];for(let u=0;u<d;u++){let x=u*f-a;for(let y=0;y<c;y++){let M=y*h-r;m.push(M,-x,0),v.push(0,0,1),g.push(y/o),g.push(1-u/l)}}for(let u=0;u<l;u++)for(let x=0;x<o;x++){let y=x+c*u,M=x+c*(u+1),_=x+1+c*(u+1),A=x+1+c*u;p.push(y,M,A),p.push(M,_,A)}this.setIndex(p),this.setAttribute("position",new ct(m,3)),this.setAttribute("normal",new ct(v,3)),this.setAttribute("uv",new ct(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},bi=class n extends Et{constructor(e=.5,t=1,i=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:a},i=Math.max(3,i),s=Math.max(1,s);let o=[],l=[],c=[],d=[],h=e,f=(t-e)/s,p=new W,m=new Oe;for(let v=0;v<=s;v++){for(let g=0;g<=i;g++){let u=r+g/i*a;p.x=h*Math.cos(u),p.y=h*Math.sin(u),l.push(p.x,p.y,p.z),c.push(0,0,1),m.x=(p.x/t+1)/2,m.y=(p.y/t+1)/2,d.push(m.x,m.y)}h+=f}for(let v=0;v<s;v++){let g=v*(i+1);for(let u=0;u<i;u++){let x=u+g,y=x,M=x+i+1,_=x+i+2,A=x+1;o.push(y,M,A),o.push(M,_,A)}}this.setIndex(o),this.setAttribute("position",new ct(l,3)),this.setAttribute("normal",new ct(c,3)),this.setAttribute("uv",new ct(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Wn=class n extends Et{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,d=[],h=new W,f=new W,p=[],m=[],v=[],g=[];for(let u=0;u<=i;u++){let x=[],y=u/i,M=0;u===0&&a===0?M=.5/t:u===i&&l===Math.PI&&(M=-.5/t);for(let _=0;_<=t;_++){let A=_/t;h.x=-e*Math.cos(s+A*r)*Math.sin(a+y*o),h.y=e*Math.cos(a+y*o),h.z=e*Math.sin(s+A*r)*Math.sin(a+y*o),m.push(h.x,h.y,h.z),f.copy(h).normalize(),v.push(f.x,f.y,f.z),g.push(A+M,1-y),x.push(c++)}d.push(x)}for(let u=0;u<i;u++)for(let x=0;x<t;x++){let y=d[u][x+1],M=d[u][x],_=d[u+1][x],A=d[u+1][x+1];(u!==0||a>0)&&p.push(y,M,A),(u!==i-1||l<Math.PI)&&p.push(M,_,A)}this.setIndex(p),this.setAttribute("position",new ct(m,3)),this.setAttribute("normal",new ct(v,3)),this.setAttribute("uv",new ct(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var cr=class n extends Et{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);let a=[],o=[],l=[],c=[],d=new W,h=new W,f=new W;for(let p=0;p<=i;p++)for(let m=0;m<=s;m++){let v=m/s*r,g=p/i*Math.PI*2;h.x=(e+t*Math.cos(g))*Math.cos(v),h.y=(e+t*Math.cos(g))*Math.sin(v),h.z=t*Math.sin(g),o.push(h.x,h.y,h.z),d.x=e*Math.cos(v),d.y=e*Math.sin(v),f.subVectors(h,d).normalize(),l.push(f.x,f.y,f.z),c.push(m/s),c.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=s;m++){let v=(s+1)*p+m-1,g=(s+1)*(p-1)+m-1,u=(s+1)*(p-1)+m,x=(s+1)*p+m;a.push(v,g,x),a.push(g,u,x)}this.setIndex(a),this.setAttribute("position",new ct(o,3)),this.setAttribute("normal",new ct(l,3)),this.setAttribute("uv",new ct(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}};var Vl=class extends jt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},yi=class extends ki{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new pt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new pt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zh,this.normalScale=new Oe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new xi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Gl=class extends ki{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Uu,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},$l=class extends ki{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};var dr=class extends Gn{constructor(e){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(e)}copy(e){return super.copy(e),this.scale=e.scale,this.dashSize=e.dashSize,this.gapSize=e.gapSize,this}};function _l(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}var hr=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=s,s=t[++i],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break n}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Wl=class extends hr{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:yh,endingEnd:yh}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case wh:r=e,o=2*t-i;break;case _h:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case wh:a=e,l=2*i-t;break;case _h:a=1,l=i+s[1]-s[0];break;default:a=e-1,l=t}let c=(i-t)*.5,d=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*d,this._offsetNext=a*d}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,p=this._weightNext,m=(i-t)/(s-t),v=m*m,g=v*m,u=-f*g+2*f*v-f*m,x=(1+f)*g+(-1.5-2*f)*v+(-.5+f)*m+1,y=(-1-p)*g+(1.5+p)*v+.5*m,M=p*g-p*v;for(let _=0;_!==o;++_)r[_]=u*a[d+_]+x*a[c+_]+y*a[l+_]+M*a[h+_];return r}},ql=class extends hr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,d=(i-t)/(s-t),h=1-d;for(let f=0;f!==o;++f)r[f]=a[c+f]*h+a[l+f]*d;return r}},Xl=class extends hr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},qn=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=_l(t,this.TimeBufferType),this.values=_l(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:_l(e.times,Array),values:_l(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Xl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ql(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Wl(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case ja:t=this.InterpolantFactoryMethodDiscrete;break;case Rl:t=this.InterpolantFactoryMethodLinear;break;case Ml:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return at("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ja;case this.InterpolantFactoryMethodLinear:return Rl;case this.InterpolantFactoryMethodSmooth:return Ml}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,a=s-1;for(;r!==s&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ot("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(ot("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){ot("KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){ot("KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(s!==void 0&&Eg(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){ot("KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Ml,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],d=e[o+1];if(c!==d&&(o!==1||c!==e[0]))if(s)l=!0;else{let h=o*i,f=h-i,p=h+i;for(let m=0;m!==i;++m){let v=t[h+m];if(v!==t[f+m]||v!==t[p+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*i,f=a*i;for(let p=0;p!==i;++p)t[f+p]=t[h+p]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};qn.prototype.ValueTypeName="";qn.prototype.TimeBufferType=Float32Array;qn.prototype.ValueBufferType=Float32Array;qn.prototype.DefaultInterpolation=Rl;var Rs=class extends qn{constructor(e,t,i){super(e,t,i)}};Rs.prototype.ValueTypeName="bool";Rs.prototype.ValueBufferType=Array;Rs.prototype.DefaultInterpolation=ja;Rs.prototype.InterpolantFactoryMethodLinear=void 0;Rs.prototype.InterpolantFactoryMethodSmooth=void 0;var Yl=class extends qn{constructor(e,t,i,s){super(e,t,i,s)}};Yl.prototype.ValueTypeName="color";var jl=class extends qn{constructor(e,t,i,s){super(e,t,i,s)}};jl.prototype.ValueTypeName="number";var Zl=class extends hr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(s-t),c=e*o;for(let d=c+o;c!==d;c+=4)ni.slerpFlat(r,0,a,c-o,a,c,l);return r}},_o=class extends qn{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Zl(this.times,this.values,this.getValueSize(),e)}};_o.prototype.ValueTypeName="quaternion";_o.prototype.InterpolantFactoryMethodSmooth=void 0;var Cs=class extends qn{constructor(e,t,i){super(e,t,i)}};Cs.prototype.ValueTypeName="string";Cs.prototype.ValueBufferType=Array;Cs.prototype.DefaultInterpolation=ja;Cs.prototype.InterpolantFactoryMethodLinear=void 0;Cs.prototype.InterpolantFactoryMethodSmooth=void 0;var Jl=class extends qn{constructor(e,t,i,s){super(e,t,i,s)}};Jl.prototype.ValueTypeName="vector";var Sl={enabled:!1,files:{},add:function(n,e){this.enabled!==!1&&(this.files[n]=e)},get:function(n){if(this.enabled!==!1)return this.files[n]},remove:function(n){delete this.files[n]},clear:function(){this.files={}}},Kl=class{constructor(e,t,i){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(d){o++,r===!1&&s.onStart!==void 0&&s.onStart(d,a,o),r=!0},this.itemEnd=function(d){a++,s.onProgress!==void 0&&s.onProgress(d,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(d){s.onError!==void 0&&s.onError(d)},this.resolveURL=function(d){return l?l(d):d},this.setURLModifier=function(d){return l=d,this},this.addHandler=function(d,h){return c.push(d,h),this},this.removeHandler=function(d){let h=c.indexOf(d);return h!==-1&&c.splice(h,2),this},this.getHandler=function(d){for(let h=0,f=c.length;h<f;h+=2){let p=c[h],m=c[h+1];if(p.global&&(p.lastIndex=0),p.test(d))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},em=new Kl,ca=class{constructor(e){this.manager=e!==void 0?e:em,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};ca.DEFAULT_MATERIAL_NAME="__DEFAULT";var jr=new WeakMap,Ql=class extends ca{constructor(e){super(e)}load(e,t,i,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Sl.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=jr.get(a);h===void 0&&(h=[],jr.set(a,h)),h.push({onLoad:t,onError:s})}return a}let o=Kr("img");function l(){d(),t&&t(this);let h=jr.get(this)||[];for(let f=0;f<h.length;f++){let p=h[f];p.onLoad&&p.onLoad(this)}jr.delete(this),r.manager.itemEnd(e)}function c(h){d(),s&&s(h),Sl.remove(`image:${e}`);let f=jr.get(this)||[];for(let p=0;p<f.length;p++){let m=f[p];m.onError&&m.onError(h)}jr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function d(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Sl.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var Mo=class extends ca{constructor(e){super(e)}load(e,t,i,s){let r=new Sn,a=new Ql(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,s),r}},da=class extends mn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new pt(e),this.intensity=t}dispose(){this.dispatchEvent({type:"dispose"})}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},fr=class extends da{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(mn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new pt(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},bh=new _t,gu=new W,xu=new W,Ih=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Oe(512,512),this.mapType=On,this.map=null,this.mapPass=null,this.matrix=new _t,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ra,this._frameExtents=new Oe(1,1),this._viewportCount=1,this._viewports=[new qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;gu.setFromMatrixPosition(e.matrixWorld),t.position.copy(gu),xu.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(xu),t.updateMatrixWorld(),bh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(bh,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(bh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var ha=class extends no{constructor(e=-1,t=1,i=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,a=i+e,o=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=d*this.view.offsetY,l=o-d*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ph=class extends Ih{constructor(){super(new ha(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ui=class extends da{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(mn.DEFAULT_UP),this.updateMatrix(),this.target=new mn,this.shadow=new Ph}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},So=class extends da{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type="AmbientLight"}};var ec=class extends Xt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}};var rf="\\[\\]\\.:\\/",Ox=new RegExp("["+rf+"]","g"),af="[^"+rf+"]",Fx="[^"+rf.replace("\\.","")+"]",Ux=/((?:WC+[\/:])*)/.source.replace("WC",af),zx=/(WCOD+)?/.source.replace("WCOD",Fx),Bx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",af),Hx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",af),Vx=new RegExp("^"+Ux+zx+Bx+Hx+"$"),Gx=["material","materials","bones","map"],kh=class{constructor(e,t,i){let s=i||zt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},zt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Ox,"")}static parseTrackName(e){let t=Vx.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Gx.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){at("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let d=0;d<e.length;d++)if(e[d].name===c){c=d;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[s];if(a===void 0){let c=t.nodeName;ot("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};zt.Composite=kh;zt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};zt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};zt.prototype.GetterByBindingType=[zt.prototype._getValue_direct,zt.prototype._getValue_array,zt.prototype._getValue_arrayElement,zt.prototype._getValue_toArray];zt.prototype.SetterByBindingTypeAndVersioning=[[zt.prototype._setValue_direct,zt.prototype._setValue_direct_setNeedsUpdate,zt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[zt.prototype._setValue_array,zt.prototype._setValue_array_setNeedsUpdate,zt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[zt.prototype._setValue_arrayElement,zt.prototype._setValue_arrayElement_setNeedsUpdate,zt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[zt.prototype._setValue_fromArray,zt.prototype._setValue_fromArray_setNeedsUpdate,zt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var CM=new Float32Array(1);function of(n,e,t,i){let s=$x(i);switch(t){case Yh:return n*e;case ks:return n*e/s.components*s.byteLength;case xc:return n*e/s.components*s.byteLength;case ur:return n*e*2/s.components*s.byteLength;case vc:return n*e*2/s.components*s.byteLength;case jh:return n*e*3/s.components*s.byteLength;case ri:return n*e*4/s.components*s.byteLength;case bc:return n*e*4/s.components*s.byteLength;case Ro:case Co:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Io:case Po:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case wc:case Mc:return Math.max(n,16)*Math.max(e,8)/4;case yc:case _c:return Math.max(n,8)*Math.max(e,8)/2;case Sc:case Ec:case Ac:case Rc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Tc:case Cc:case Ic:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Pc:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case kc:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Lc:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Dc:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Nc:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Oc:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Fc:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Uc:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case zc:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Bc:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Hc:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Vc:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case Gc:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case $c:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Wc:case qc:case Xc:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Yc:case jc:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Zc:case Jc:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function $x(n){switch(n){case On:case $h:return{byteLength:1,components:1};case ma:case Wh:case Hi:return{byteLength:2,components:1};case mc:case gc:return{byteLength:2,components:4};case _i:case uc:case si:return{byteLength:4,components:1};case qh:case Xh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"182"}}));typeof window<"u"&&(window.__THREE__?at("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="182");function Mm(){let n=null,e=!1,t=null,i=null;function s(r,a){t(r,a),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function qx(n){let e=new WeakMap;function t(o,l){let c=o.array,d=o.usage,h=c.byteLength,f=n.createBuffer();n.bindBuffer(l,f),n.bufferData(l,c,d),o.onUploadCallback();let p;if(c instanceof Float32Array)p=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)p=n.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=n.SHORT;else if(c instanceof Uint32Array)p=n.UNSIGNED_INT;else if(c instanceof Int32Array)p=n.INT;else if(c instanceof Int8Array)p=n.BYTE;else if(c instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){let d=l.array,h=l.updateRanges;if(n.bindBuffer(c,o),h.length===0)n.bufferSubData(c,0,d);else{h.sort((p,m)=>p.start-m.start);let f=0;for(let p=1;p<h.length;p++){let m=h[f],v=h[p];v.start<=m.start+m.count+1?m.count=Math.max(m.count,v.start+v.count-m.start):(++f,h[f]=v)}h.length=f+1;for(let p=0,m=h.length;p<m;p++){let v=h[p];n.bufferSubData(c,v.start*d.BYTES_PER_ELEMENT,d,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(n.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let d=e.get(o);(!d||d.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var Xx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Yx=`#ifdef USE_ALPHAHASH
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
#endif`,jx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Zx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Jx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Kx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Qx=`#ifdef USE_AOMAP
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
#endif`,e1=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,t1=`#ifdef USE_BATCHING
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
#endif`,n1=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,i1=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,s1=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,r1=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,a1=`#ifdef USE_IRIDESCENCE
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
#endif`,o1=`#ifdef USE_BUMPMAP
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
#endif`,l1=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,c1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,d1=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,h1=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,f1=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,p1=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,u1=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,m1=`#if defined( USE_COLOR_ALPHA )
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
#endif`,g1=`#define PI 3.141592653589793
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
} // validated`,x1=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,v1=`vec3 transformedNormal = objectNormal;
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
#endif`,b1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,y1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,w1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,M1="gl_FragColor = linearToOutputTexel( gl_FragColor );",S1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,E1=`#ifdef USE_ENVMAP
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
#endif`,T1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,A1=`#ifdef USE_ENVMAP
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
#endif`,R1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,C1=`#ifdef USE_ENVMAP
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
#endif`,I1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,P1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,k1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,L1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,D1=`#ifdef USE_GRADIENTMAP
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
}`,N1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,O1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,F1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,U1=`uniform bool receiveShadow;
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
#endif`,z1=`#ifdef USE_ENVMAP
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
#endif`,B1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,H1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,V1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,G1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,$1=`PhysicalMaterial material;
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
#endif`,W1=`uniform sampler2D dfgLUT;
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
}`,q1=`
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
#endif`,X1=`#if defined( RE_IndirectDiffuse )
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
#endif`,Y1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,j1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Z1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,J1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,K1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Q1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ev=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,tv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,nv=`#if defined( USE_POINTS_UV )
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
#endif`,iv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,av=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ov=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lv=`#ifdef USE_MORPHTARGETS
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
#endif`,cv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,dv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,hv=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,fv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,uv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,mv=`#ifdef USE_NORMALMAP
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
#endif`,gv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,vv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,bv=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yv=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,wv=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,_v=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Mv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Sv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ev=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Tv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Av=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Rv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Cv=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Iv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Pv=`float getShadowMask() {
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
}`,kv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Lv=`#ifdef USE_SKINNING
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
#endif`,Dv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Nv=`#ifdef USE_SKINNING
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
#endif`,Ov=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Fv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Uv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zv=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Bv=`#ifdef USE_TRANSMISSION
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
#endif`,Hv=`#ifdef USE_TRANSMISSION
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
#endif`,Vv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Gv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$v=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Wv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,qv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Xv=`uniform sampler2D t2D;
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
}`,Yv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,jv=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Zv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kv=`#include <common>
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
}`,Qv=`#if DEPTH_PACKING == 3200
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
}`,eb=`#define DISTANCE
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
}`,tb=`#define DISTANCE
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
}`,nb=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ib=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sb=`uniform float scale;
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
}`,rb=`uniform vec3 diffuse;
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
}`,ab=`#include <common>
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
}`,ob=`uniform vec3 diffuse;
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
}`,lb=`#define LAMBERT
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
}`,cb=`#define LAMBERT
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
}`,db=`#define MATCAP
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
}`,hb=`#define MATCAP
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
}`,fb=`#define NORMAL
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
}`,pb=`#define NORMAL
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
}`,ub=`#define PHONG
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
}`,mb=`#define PHONG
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
}`,gb=`#define STANDARD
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
}`,xb=`#define STANDARD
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
}`,vb=`#define TOON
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
}`,bb=`#define TOON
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
}`,yb=`uniform float size;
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
}`,wb=`uniform vec3 diffuse;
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
}`,_b=`#include <common>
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
}`,Mb=`uniform vec3 color;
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
}`,Sb=`uniform float rotation;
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
}`,Eb=`uniform vec3 diffuse;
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
}`,vt={alphahash_fragment:Xx,alphahash_pars_fragment:Yx,alphamap_fragment:jx,alphamap_pars_fragment:Zx,alphatest_fragment:Jx,alphatest_pars_fragment:Kx,aomap_fragment:Qx,aomap_pars_fragment:e1,batching_pars_vertex:t1,batching_vertex:n1,begin_vertex:i1,beginnormal_vertex:s1,bsdfs:r1,iridescence_fragment:a1,bumpmap_pars_fragment:o1,clipping_planes_fragment:l1,clipping_planes_pars_fragment:c1,clipping_planes_pars_vertex:d1,clipping_planes_vertex:h1,color_fragment:f1,color_pars_fragment:p1,color_pars_vertex:u1,color_vertex:m1,common:g1,cube_uv_reflection_fragment:x1,defaultnormal_vertex:v1,displacementmap_pars_vertex:b1,displacementmap_vertex:y1,emissivemap_fragment:w1,emissivemap_pars_fragment:_1,colorspace_fragment:M1,colorspace_pars_fragment:S1,envmap_fragment:E1,envmap_common_pars_fragment:T1,envmap_pars_fragment:A1,envmap_pars_vertex:R1,envmap_physical_pars_fragment:z1,envmap_vertex:C1,fog_vertex:I1,fog_pars_vertex:P1,fog_fragment:k1,fog_pars_fragment:L1,gradientmap_pars_fragment:D1,lightmap_pars_fragment:N1,lights_lambert_fragment:O1,lights_lambert_pars_fragment:F1,lights_pars_begin:U1,lights_toon_fragment:B1,lights_toon_pars_fragment:H1,lights_phong_fragment:V1,lights_phong_pars_fragment:G1,lights_physical_fragment:$1,lights_physical_pars_fragment:W1,lights_fragment_begin:q1,lights_fragment_maps:X1,lights_fragment_end:Y1,logdepthbuf_fragment:j1,logdepthbuf_pars_fragment:Z1,logdepthbuf_pars_vertex:J1,logdepthbuf_vertex:K1,map_fragment:Q1,map_pars_fragment:ev,map_particle_fragment:tv,map_particle_pars_fragment:nv,metalnessmap_fragment:iv,metalnessmap_pars_fragment:sv,morphinstance_vertex:rv,morphcolor_vertex:av,morphnormal_vertex:ov,morphtarget_pars_vertex:lv,morphtarget_vertex:cv,normal_fragment_begin:dv,normal_fragment_maps:hv,normal_pars_fragment:fv,normal_pars_vertex:pv,normal_vertex:uv,normalmap_pars_fragment:mv,clearcoat_normal_fragment_begin:gv,clearcoat_normal_fragment_maps:xv,clearcoat_pars_fragment:vv,iridescence_pars_fragment:bv,opaque_fragment:yv,packing:wv,premultiplied_alpha_fragment:_v,project_vertex:Mv,dithering_fragment:Sv,dithering_pars_fragment:Ev,roughnessmap_fragment:Tv,roughnessmap_pars_fragment:Av,shadowmap_pars_fragment:Rv,shadowmap_pars_vertex:Cv,shadowmap_vertex:Iv,shadowmask_pars_fragment:Pv,skinbase_vertex:kv,skinning_pars_vertex:Lv,skinning_vertex:Dv,skinnormal_vertex:Nv,specularmap_fragment:Ov,specularmap_pars_fragment:Fv,tonemapping_fragment:Uv,tonemapping_pars_fragment:zv,transmission_fragment:Bv,transmission_pars_fragment:Hv,uv_pars_fragment:Vv,uv_pars_vertex:Gv,uv_vertex:$v,worldpos_vertex:Wv,background_vert:qv,background_frag:Xv,backgroundCube_vert:Yv,backgroundCube_frag:jv,cube_vert:Zv,cube_frag:Jv,depth_vert:Kv,depth_frag:Qv,distance_vert:eb,distance_frag:tb,equirect_vert:nb,equirect_frag:ib,linedashed_vert:sb,linedashed_frag:rb,meshbasic_vert:ab,meshbasic_frag:ob,meshlambert_vert:lb,meshlambert_frag:cb,meshmatcap_vert:db,meshmatcap_frag:hb,meshnormal_vert:fb,meshnormal_frag:pb,meshphong_vert:ub,meshphong_frag:mb,meshphysical_vert:gb,meshphysical_frag:xb,meshtoon_vert:vb,meshtoon_frag:bb,points_vert:yb,points_frag:wb,shadow_vert:_b,shadow_frag:Mb,sprite_vert:Sb,sprite_frag:Eb},$e={common:{diffuse:{value:new pt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new mt},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new mt}},envmap:{envMap:{value:null},envMapRotation:{value:new mt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new mt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new mt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new mt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new mt},normalScale:{value:new Oe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new mt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new mt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new mt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new mt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new pt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new pt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0},uvTransform:{value:new mt}},sprite:{diffuse:{value:new pt(16777215)},opacity:{value:1},center:{value:new Oe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new mt},alphaMap:{value:null},alphaMapTransform:{value:new mt},alphaTest:{value:0}}},Gi={basic:{uniforms:En([$e.common,$e.specularmap,$e.envmap,$e.aomap,$e.lightmap,$e.fog]),vertexShader:vt.meshbasic_vert,fragmentShader:vt.meshbasic_frag},lambert:{uniforms:En([$e.common,$e.specularmap,$e.envmap,$e.aomap,$e.lightmap,$e.emissivemap,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.fog,$e.lights,{emissive:{value:new pt(0)}}]),vertexShader:vt.meshlambert_vert,fragmentShader:vt.meshlambert_frag},phong:{uniforms:En([$e.common,$e.specularmap,$e.envmap,$e.aomap,$e.lightmap,$e.emissivemap,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.fog,$e.lights,{emissive:{value:new pt(0)},specular:{value:new pt(1118481)},shininess:{value:30}}]),vertexShader:vt.meshphong_vert,fragmentShader:vt.meshphong_frag},standard:{uniforms:En([$e.common,$e.envmap,$e.aomap,$e.lightmap,$e.emissivemap,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.roughnessmap,$e.metalnessmap,$e.fog,$e.lights,{emissive:{value:new pt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:vt.meshphysical_vert,fragmentShader:vt.meshphysical_frag},toon:{uniforms:En([$e.common,$e.aomap,$e.lightmap,$e.emissivemap,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.gradientmap,$e.fog,$e.lights,{emissive:{value:new pt(0)}}]),vertexShader:vt.meshtoon_vert,fragmentShader:vt.meshtoon_frag},matcap:{uniforms:En([$e.common,$e.bumpmap,$e.normalmap,$e.displacementmap,$e.fog,{matcap:{value:null}}]),vertexShader:vt.meshmatcap_vert,fragmentShader:vt.meshmatcap_frag},points:{uniforms:En([$e.points,$e.fog]),vertexShader:vt.points_vert,fragmentShader:vt.points_frag},dashed:{uniforms:En([$e.common,$e.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:vt.linedashed_vert,fragmentShader:vt.linedashed_frag},depth:{uniforms:En([$e.common,$e.displacementmap]),vertexShader:vt.depth_vert,fragmentShader:vt.depth_frag},normal:{uniforms:En([$e.common,$e.bumpmap,$e.normalmap,$e.displacementmap,{opacity:{value:1}}]),vertexShader:vt.meshnormal_vert,fragmentShader:vt.meshnormal_frag},sprite:{uniforms:En([$e.sprite,$e.fog]),vertexShader:vt.sprite_vert,fragmentShader:vt.sprite_frag},background:{uniforms:{uvTransform:{value:new mt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:vt.background_vert,fragmentShader:vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new mt}},vertexShader:vt.backgroundCube_vert,fragmentShader:vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:vt.cube_vert,fragmentShader:vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:vt.equirect_vert,fragmentShader:vt.equirect_frag},distance:{uniforms:En([$e.common,$e.displacementmap,{referencePosition:{value:new W},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:vt.distance_vert,fragmentShader:vt.distance_frag},shadow:{uniforms:En([$e.lights,$e.fog,{color:{value:new pt(0)},opacity:{value:1}}]),vertexShader:vt.shadow_vert,fragmentShader:vt.shadow_frag}};Gi.physical={uniforms:En([Gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new mt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new mt},clearcoatNormalScale:{value:new Oe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new mt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new mt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new mt},sheen:{value:0},sheenColor:{value:new pt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new mt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new mt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new mt},transmissionSamplerSize:{value:new Oe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new mt},attenuationDistance:{value:0},attenuationColor:{value:new pt(0)},specularColor:{value:new pt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new mt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new mt},anisotropyVector:{value:new Oe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new mt}}]),vertexShader:vt.meshphysical_vert,fragmentShader:vt.meshphysical_frag};var ed={r:0,b:0,g:0},xr=new xi,Tb=new _t;function Ab(n,e,t,i,s,r,a){let o=new pt(0),l=r===!0?0:1,c,d,h=null,f=0,p=null;function m(y){let M=y.isScene===!0?y.background:null;return M&&M.isTexture&&(M=(y.backgroundBlurriness>0?t:e).get(M)),M}function v(y){let M=!1,_=m(y);_===null?u(o,l):_&&_.isColor&&(u(_,1),M=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?i.buffers.color.setClear(0,0,0,1,a):A==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||M)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(y,M){let _=m(M);_&&(_.isCubeTexture||_.mapping===To)?(d===void 0&&(d=new gt(new Di(1,1,1),new jt({name:"BackgroundCubeMaterial",uniforms:gr(Gi.backgroundCube.uniforms),vertexShader:Gi.backgroundCube.vertexShader,fragmentShader:Gi.backgroundCube.fragmentShader,side:wn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(A,C,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(d)),xr.copy(M.backgroundRotation),xr.x*=-1,xr.y*=-1,xr.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(xr.y*=-1,xr.z*=-1),d.material.uniforms.envMap.value=_,d.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(Tb.makeRotationFromEuler(xr)),d.material.toneMapped=Mt.getTransfer(_.colorSpace)!==Pt,(h!==_||f!==_.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),d.layers.enableAll(),y.unshift(d,d.geometry,d.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new gt(new vi(2,2),new jt({name:"BackgroundMaterial",uniforms:gr(Gi.background.uniforms),vertexShader:Gi.background.vertexShader,fragmentShader:Gi.background.fragmentShader,side:os,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=Mt.getTransfer(_.colorSpace)!==Pt,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||f!==_.version||p!==n.toneMapping)&&(c.material.needsUpdate=!0,h=_,f=_.version,p=n.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function u(y,M){y.getRGB(ed,nf(n)),i.buffers.color.setClear(ed.r,ed.g,ed.b,M,a)}function x(){d!==void 0&&(d.geometry.dispose(),d.material.dispose(),d=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,M=1){o.set(y),l=M,u(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,u(o,l)},render:v,addToRenderList:g,dispose:x}}function Rb(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=f(null),r=s,a=!1;function o(S,k,U,E,R){let O=!1,D=h(E,U,k);r!==D&&(r=D,c(r.object)),O=p(S,E,U,R),O&&m(S,E,U,R),R!==null&&e.update(R,n.ELEMENT_ARRAY_BUFFER),(O||a)&&(a=!1,M(S,k,U,E),R!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(R).buffer))}function l(){return n.createVertexArray()}function c(S){return n.bindVertexArray(S)}function d(S){return n.deleteVertexArray(S)}function h(S,k,U){let E=U.wireframe===!0,R=i[S.id];R===void 0&&(R={},i[S.id]=R);let O=R[k.id];O===void 0&&(O={},R[k.id]=O);let D=O[E];return D===void 0&&(D=f(l()),O[E]=D),D}function f(S){let k=[],U=[],E=[];for(let R=0;R<t;R++)k[R]=0,U[R]=0,E[R]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:U,attributeDivisors:E,object:S,attributes:{},index:null}}function p(S,k,U,E){let R=r.attributes,O=k.attributes,D=0,N=U.getAttributes();for(let B in N)if(N[B].location>=0){let G=R[B],V=O[B];if(V===void 0&&(B==="instanceMatrix"&&S.instanceMatrix&&(V=S.instanceMatrix),B==="instanceColor"&&S.instanceColor&&(V=S.instanceColor)),G===void 0||G.attribute!==V||V&&G.data!==V.data)return!0;D++}return r.attributesNum!==D||r.index!==E}function m(S,k,U,E){let R={},O=k.attributes,D=0,N=U.getAttributes();for(let B in N)if(N[B].location>=0){let G=O[B];G===void 0&&(B==="instanceMatrix"&&S.instanceMatrix&&(G=S.instanceMatrix),B==="instanceColor"&&S.instanceColor&&(G=S.instanceColor));let V={};V.attribute=G,G&&G.data&&(V.data=G.data),R[B]=V,D++}r.attributes=R,r.attributesNum=D,r.index=E}function v(){let S=r.newAttributes;for(let k=0,U=S.length;k<U;k++)S[k]=0}function g(S){u(S,0)}function u(S,k){let U=r.newAttributes,E=r.enabledAttributes,R=r.attributeDivisors;U[S]=1,E[S]===0&&(n.enableVertexAttribArray(S),E[S]=1),R[S]!==k&&(n.vertexAttribDivisor(S,k),R[S]=k)}function x(){let S=r.newAttributes,k=r.enabledAttributes;for(let U=0,E=k.length;U<E;U++)k[U]!==S[U]&&(n.disableVertexAttribArray(U),k[U]=0)}function y(S,k,U,E,R,O,D){D===!0?n.vertexAttribIPointer(S,k,U,R,O):n.vertexAttribPointer(S,k,U,E,R,O)}function M(S,k,U,E){v();let R=E.attributes,O=U.getAttributes(),D=k.defaultAttributeValues;for(let N in O){let B=O[N];if(B.location>=0){let z=R[N];if(z===void 0&&(N==="instanceMatrix"&&S.instanceMatrix&&(z=S.instanceMatrix),N==="instanceColor"&&S.instanceColor&&(z=S.instanceColor)),z!==void 0){let G=z.normalized,V=z.itemSize,xe=e.get(z);if(xe===void 0)continue;let ce=xe.buffer,fe=xe.type,Fe=xe.bytesPerElement,ee=fe===n.INT||fe===n.UNSIGNED_INT||z.gpuType===uc;if(z.isInterleavedBufferAttribute){let ue=z.data,Z=ue.stride,pe=z.offset;if(ue.isInstancedInterleavedBuffer){for(let Me=0;Me<B.locationSize;Me++)u(B.location+Me,ue.meshPerAttribute);S.isInstancedMesh!==!0&&E._maxInstanceCount===void 0&&(E._maxInstanceCount=ue.meshPerAttribute*ue.count)}else for(let Me=0;Me<B.locationSize;Me++)g(B.location+Me);n.bindBuffer(n.ARRAY_BUFFER,ce);for(let Me=0;Me<B.locationSize;Me++)y(B.location+Me,V/B.locationSize,fe,G,Z*Fe,(pe+V/B.locationSize*Me)*Fe,ee)}else{if(z.isInstancedBufferAttribute){for(let ue=0;ue<B.locationSize;ue++)u(B.location+ue,z.meshPerAttribute);S.isInstancedMesh!==!0&&E._maxInstanceCount===void 0&&(E._maxInstanceCount=z.meshPerAttribute*z.count)}else for(let ue=0;ue<B.locationSize;ue++)g(B.location+ue);n.bindBuffer(n.ARRAY_BUFFER,ce);for(let ue=0;ue<B.locationSize;ue++)y(B.location+ue,V/B.locationSize,fe,G,V*Fe,V/B.locationSize*ue*Fe,ee)}}else if(D!==void 0){let G=D[N];if(G!==void 0)switch(G.length){case 2:n.vertexAttrib2fv(B.location,G);break;case 3:n.vertexAttrib3fv(B.location,G);break;case 4:n.vertexAttrib4fv(B.location,G);break;default:n.vertexAttrib1fv(B.location,G)}}}}x()}function _(){I();for(let S in i){let k=i[S];for(let U in k){let E=k[U];for(let R in E)d(E[R].object),delete E[R];delete k[U]}delete i[S]}}function A(S){if(i[S.id]===void 0)return;let k=i[S.id];for(let U in k){let E=k[U];for(let R in E)d(E[R].object),delete E[R];delete k[U]}delete i[S.id]}function C(S){for(let k in i){let U=i[k];if(U[S.id]===void 0)continue;let E=U[S.id];for(let R in E)d(E[R].object),delete E[R];delete U[S.id]}}function I(){b(),a=!0,r!==s&&(r=s,c(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:I,resetDefaultState:b,dispose:_,releaseStatesOfGeometry:A,releaseStatesOfProgram:C,initAttributes:v,enableAttribute:g,disableUnusedAttributes:x}}function Cb(n,e,t){let i;function s(c){i=c}function r(c,d){n.drawArrays(i,c,d),t.update(d,i,1)}function a(c,d,h){h!==0&&(n.drawArraysInstanced(i,c,d,h),t.update(d,i,h))}function o(c,d,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,d,0,h);let p=0;for(let m=0;m<h;m++)p+=d[m];t.update(p,i,1)}function l(c,d,h,f){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<c.length;m++)a(c[m],d[m],f[m]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,d,0,f,0,h);let m=0;for(let v=0;v<h;v++)m+=d[v]*f[v];t.update(m,i,1)}}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function Ib(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let C=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(C){return!(C!==ri&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(C){let I=C===Hi&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(C!==On&&i.convert(C)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==si&&!I)}function l(C){if(C==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",d=l(c);d!==c&&(at("WebGLRenderer:",c,"not supported, using",d,"instead."),c=d);let h=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),u=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),y=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),_=n.getParameter(n.MAX_SAMPLES),A=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:g,maxAttributes:u,maxVertexUniforms:x,maxVaryings:y,maxFragmentUniforms:M,maxSamples:_,samples:A}}function Pb(n){let e=this,t=null,i=0,s=!1,r=!1,a=new Ci,o=new mt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let p=h.length!==0||f||i!==0||s;return s=f,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){t=d(h,f,0)},this.setState=function(h,f,p){let m=h.clippingPlanes,v=h.clipIntersection,g=h.clipShadows,u=n.get(h);if(!s||m===null||m.length===0||r&&!g)r?d(null):c();else{let x=r?0:i,y=x*4,M=u.clippingState||null;l.value=M,M=d(m,f,y,p);for(let _=0;_!==y;++_)M[_]=t[_];u.clippingState=M,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function d(h,f,p,m){let v=h!==null?h.length:0,g=null;if(v!==0){if(g=l.value,m!==!0||g===null){let u=p+v*4,x=f.matrixWorldInverse;o.getNormalMatrix(x),(g===null||g.length<u)&&(g=new Float32Array(u));for(let y=0,M=p;y!==v;++y,M+=4)a.copy(h[y]).applyMatrix4(x,o),a.normal.toArray(g,M),g[M+3]=a.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,g}}function kb(n){let e=new WeakMap;function t(a,o){return o===hc?a.mapping=Is:o===fc&&(a.mapping=pr),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===hc||o===fc)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new so(l.height);return c.fromEquirectangularTexture(n,a),e.set(a,c),a.addEventListener("dispose",s),t(c.texture,a.mapping)}else return null}}return a}function s(a){let o=a.target;o.removeEventListener("dispose",s);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var Ls=4,tm=[.125,.215,.35,.446,.526,.582],br=20,Lb=256,ko=new ha,nm=new pt,lf=null,cf=0,df=0,hf=!1,Db=new W,nd=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:a=256,position:o=Db}=r;lf=this._renderer.getRenderTarget(),cf=this._renderer.getActiveCubeFace(),df=this._renderer.getActiveMipmapLevel(),hf=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=rm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=sm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(lf,cf,df),this._renderer.xr.enabled=hf,e.scissorTest=!1,xa(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Is||e.mapping===pr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),lf=this._renderer.getRenderTarget(),cf=this._renderer.getActiveCubeFace(),df=this._renderer.getActiveMipmapLevel(),hf=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:Yt,minFilter:Yt,generateMipmaps:!1,type:Hi,format:ri,colorSpace:ar,depthBuffer:!1},s=im(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=im(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=Nb(r)),this._blurMaterial=Fb(r,e,t),this._ggxMaterial=Ob(r,e,t)}return s}_compileMaterial(e){let t=new gt(new Et,e);this._renderer.compile(t,ko)}_sceneToCubeUV(e,t,i,s,r){let l=new Xt(90,1,t,i),c=[1,-1,1,1,1,1],d=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,p=h.toneMapping;h.getClearColor(nm),h.toneMapping=wi,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new gt(new Di,new Li({name:"PMREM.Background",side:wn,depthWrite:!1,depthTest:!1})));let v=this._backgroundBox,g=v.material,u=!1,x=e.background;x?x.isColor&&(g.color.copy(x),e.background=null,u=!0):(g.color.copy(nm),u=!0);for(let y=0;y<6;y++){let M=y%3;M===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+d[y],r.y,r.z)):M===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+d[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+d[y]));let _=this._cubeSize;xa(s,M*_,y>2?_:0,_,_),h.setRenderTarget(s),u&&h.render(v,l),h.render(e,l)}h.toneMapping=p,h.autoClear=f,e.background=x}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Is||e.mapping===pr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=rm()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=sm());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;xa(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,ko)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[i];o.material=a;let l=a.uniforms,c=i/(this._lodMeshes.length-1),d=t/(this._lodMeshes.length-1),h=Math.sqrt(c*c-d*d),f=0+c*1.25,p=h*f,{_lodMax:m}=this,v=this._sizeLods[i],g=3*v*(i>m-Ls?i-m+Ls:0),u=4*(this._cubeSize-v);l.envMap.value=e.texture,l.roughness.value=p,l.mipInt.value=m-t,xa(r,g,u,3*v,2*v),s.setRenderTarget(r),s.render(o,ko),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-i,xa(e,g,u,3*v,2*v),s.setRenderTarget(e),s.render(o,ko)}_blur(e,t,i,s,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,s,"latitudinal",r),this._halfBlur(a,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&ot("blur direction must be either latitudinal or longitudinal!");let d=3,h=this._lodMeshes[s];h.material=c;let f=c.uniforms,p=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*br-1),v=r/m,g=isFinite(r)?1+Math.floor(d*v):br;g>br&&at(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${br}`);let u=[],x=0;for(let C=0;C<br;++C){let I=C/v,b=Math.exp(-I*I/2);u.push(b),C===0?x+=b:C<g&&(x+=2*b)}for(let C=0;C<u.length;C++)u[C]=u[C]/x;f.envMap.value=e.texture,f.samples.value=g,f.weights.value=u,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);let{_lodMax:y}=this;f.dTheta.value=m,f.mipInt.value=y-i;let M=this._sizeLods[s],_=3*M*(s>y-Ls?s-y+Ls:0),A=4*(this._cubeSize-M);xa(t,_,A,3*M,2*M),l.setRenderTarget(t),l.render(h,ko)}};function Nb(n){let e=[],t=[],i=[],s=n,r=n-Ls+1+tm.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);e.push(o);let l=1/o;a>n-Ls?l=tm[a-n+Ls-1]:a===0&&(l=0),t.push(l);let c=1/(o-2),d=-c,h=1+c,f=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,m=6,v=3,g=2,u=1,x=new Float32Array(v*m*p),y=new Float32Array(g*m*p),M=new Float32Array(u*m*p);for(let A=0;A<p;A++){let C=A%3*2/3-1,I=A>2?0:-1,b=[C,I,0,C+2/3,I,0,C+2/3,I+1,0,C,I,0,C+2/3,I+1,0,C,I+1,0];x.set(b,v*m*A),y.set(f,g*m*A);let S=[A,A,A,A,A,A];M.set(S,u*m*A)}let _=new Et;_.setAttribute("position",new yn(x,v)),_.setAttribute("uv",new yn(y,g)),_.setAttribute("faceIndex",new yn(M,u)),i.push(new gt(_,null)),s>Ls&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function im(n,e,t){let i=new Vn(n,e,t);return i.texture.mapping=To,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function xa(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function Ob(n,e,t){return new jt({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Lb,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:id(),fragmentShader:`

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
		`,blending:zi,depthTest:!1,depthWrite:!1})}function Fb(n,e,t){let i=new Float32Array(br),s=new W(0,1,0);return new jt({name:"SphericalGaussianBlur",defines:{n:br,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:id(),fragmentShader:`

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
		`,blending:zi,depthTest:!1,depthWrite:!1})}function sm(){return new jt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:id(),fragmentShader:`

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
		`,blending:zi,depthTest:!1,depthWrite:!1})}function rm(){return new jt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:id(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:zi,depthTest:!1,depthWrite:!1})}function id(){return`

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
	`}function Ub(n){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===hc||l===fc,d=l===Is||l===pr;if(c||d){let h=e.get(o),f=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return t===null&&(t=new nd(n)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let p=o.image;return c&&p&&p.height>0||d&&p&&s(p)?(t===null&&(t=new nd(n)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function s(o){let l=0,c=6;for(let d=0;d<c;d++)o[d]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function zb(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&ea("WebGLRenderer: "+i+" extension not supported."),s}}}function Bb(n,e,t,i){let s={},r=new WeakMap;function a(h){let f=h.target;f.index!==null&&e.remove(f.index);for(let m in f.attributes)e.remove(f.attributes[m]);f.removeEventListener("dispose",a),delete s[f.id];let p=r.get(f);p&&(e.remove(p),r.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function o(h,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,t.memory.geometries++),f}function l(h){let f=h.attributes;for(let p in f)e.update(f[p],n.ARRAY_BUFFER)}function c(h){let f=[],p=h.index,m=h.attributes.position,v=0;if(p!==null){let x=p.array;v=p.version;for(let y=0,M=x.length;y<M;y+=3){let _=x[y+0],A=x[y+1],C=x[y+2];f.push(_,A,A,C,C,_)}}else if(m!==void 0){let x=m.array;v=m.version;for(let y=0,M=x.length/3-1;y<M;y+=3){let _=y+0,A=y+1,C=y+2;f.push(_,A,A,C,C,_)}}else return;let g=new(Qh(f)?to:eo)(f,1);g.version=v;let u=r.get(h);u&&e.remove(u),r.set(h,g)}function d(h){let f=r.get(h);if(f){let p=h.index;p!==null&&f.version<p.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:d}}function Hb(n,e,t){let i;function s(f){i=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,p){n.drawElements(i,p,r,f*a),t.update(p,i,1)}function c(f,p,m){m!==0&&(n.drawElementsInstanced(i,p,r,f*a,m),t.update(p,i,m))}function d(f,p,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,f,0,m);let g=0;for(let u=0;u<m;u++)g+=p[u];t.update(g,i,1)}function h(f,p,m,v){if(m===0)return;let g=e.get("WEBGL_multi_draw");if(g===null)for(let u=0;u<f.length;u++)c(f[u]/a,p[u],v[u]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,r,f,0,v,0,m);let u=0;for(let x=0;x<m;x++)u+=p[x]*v[x];t.update(u,i,1)}}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function Vb(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case n.TRIANGLES:t.triangles+=o*(r/3);break;case n.LINES:t.lines+=o*(r/2);break;case n.LINE_STRIP:t.lines+=o*(r-1);break;case n.LINE_LOOP:t.lines+=o*r;break;case n.POINTS:t.points+=o*r;break;default:ot("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function Gb(n,e,t){let i=new WeakMap,s=new qt;function r(a,o,l){let c=a.morphTargetInfluences,d=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=d!==void 0?d.length:0,f=i.get(o);if(f===void 0||f.count!==h){let b=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",b)};f!==void 0&&f.texture.dispose();let p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],u=o.morphAttributes.normal||[],x=o.morphAttributes.color||[],y=0;p===!0&&(y=1),m===!0&&(y=2),v===!0&&(y=3);let M=o.attributes.position.count*y,_=1;M>e.maxTextureSize&&(_=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let A=new Float32Array(M*_*4*h),C=new Ka(A,M,_,h);C.type=si,C.needsUpdate=!0;let I=y*4;for(let S=0;S<h;S++){let k=g[S],U=u[S],E=x[S],R=M*_*4*S;for(let O=0;O<k.count;O++){let D=O*I;p===!0&&(s.fromBufferAttribute(k,O),A[R+D+0]=s.x,A[R+D+1]=s.y,A[R+D+2]=s.z,A[R+D+3]=0),m===!0&&(s.fromBufferAttribute(U,O),A[R+D+4]=s.x,A[R+D+5]=s.y,A[R+D+6]=s.z,A[R+D+7]=0),v===!0&&(s.fromBufferAttribute(E,O),A[R+D+8]=s.x,A[R+D+9]=s.y,A[R+D+10]=s.z,A[R+D+11]=E.itemSize===4?s.w:1)}}f={count:h,texture:C,size:new Oe(M,_)},i.set(o,f),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",a.morphTexture,t);else{let p=0;for(let v=0;v<c.length;v++)p+=c[v];let m=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:r}}function $b(n,e,t,i){let s=new WeakMap;function r(l){let c=i.render.frame,d=l.geometry,h=e.get(l,d);if(s.get(h)!==c&&(e.update(h),s.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(t.update(l.instanceMatrix,n.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,n.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return h}function a(){s=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var Wb={[Fh]:"LINEAR_TONE_MAPPING",[Uh]:"REINHARD_TONE_MAPPING",[zh]:"CINEON_TONE_MAPPING",[cs]:"ACES_FILMIC_TONE_MAPPING",[Hh]:"AGX_TONE_MAPPING",[Vh]:"NEUTRAL_TONE_MAPPING",[Bh]:"CUSTOM_TONE_MAPPING"};function qb(n,e,t,i,s){let r=new Vn(e,t,{type:n,depthBuffer:i,stencilBuffer:s}),a=new Vn(e,t,{type:Hi,depthBuffer:!1,stencilBuffer:!1}),o=new Et;o.setAttribute("position",new ct([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new ct([0,2,0,0,2,0],2));let l=new Vl({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),c=new gt(o,l),d=new ha(-1,1,1,-1,0,1),h=null,f=null,p=!1,m,v=null,g=[],u=!1;this.setSize=function(x,y){r.setSize(x,y),a.setSize(x,y);for(let M=0;M<g.length;M++){let _=g[M];_.setSize&&_.setSize(x,y)}},this.setEffects=function(x){g=x,u=g.length>0&&g[0].isRenderPass===!0;let y=r.width,M=r.height;for(let _=0;_<g.length;_++){let A=g[_];A.setSize&&A.setSize(y,M)}},this.begin=function(x,y){if(p||x.toneMapping===wi&&g.length===0)return!1;if(v=y,y!==null){let M=y.width,_=y.height;(r.width!==M||r.height!==_)&&this.setSize(M,_)}return u===!1&&x.setRenderTarget(r),m=x.toneMapping,x.toneMapping=wi,!0},this.hasRenderPass=function(){return u},this.end=function(x,y){x.toneMapping=m,p=!0;let M=r,_=a;for(let A=0;A<g.length;A++){let C=g[A];if(C.enabled!==!1&&(C.render(x,_,M,y),C.needsSwap!==!1)){let I=M;M=_,_=I}}if(h!==x.outputColorSpace||f!==x.toneMapping){h=x.outputColorSpace,f=x.toneMapping,l.defines={},Mt.getTransfer(h)===Pt&&(l.defines.SRGB_TRANSFER="");let A=Wb[f];A&&(l.defines[A]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=M.texture,x.setRenderTarget(v),x.render(c,d),v=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){r.dispose(),a.dispose(),o.dispose(),l.dispose()}}var Sm=new Sn,uf=new Es(1,1),Em=new Ka,Tm=new Pl,Am=new io,am=[],om=[],lm=new Float32Array(16),cm=new Float32Array(9),dm=new Float32Array(4);function ba(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=am[s];if(r===void 0&&(r=new Float32Array(s),am[s]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,n[a].toArray(r,o)}return r}function dn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function hn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function sd(n,e){let t=om[e];t===void 0&&(t=new Int32Array(e),om[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Xb(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Yb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dn(t,e))return;n.uniform2fv(this.addr,e),hn(t,e)}}function jb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(dn(t,e))return;n.uniform3fv(this.addr,e),hn(t,e)}}function Zb(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dn(t,e))return;n.uniform4fv(this.addr,e),hn(t,e)}}function Jb(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(dn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),hn(t,e)}else{if(dn(t,i))return;dm.set(i),n.uniformMatrix2fv(this.addr,!1,dm),hn(t,i)}}function Kb(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(dn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),hn(t,e)}else{if(dn(t,i))return;cm.set(i),n.uniformMatrix3fv(this.addr,!1,cm),hn(t,i)}}function Qb(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(dn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),hn(t,e)}else{if(dn(t,i))return;lm.set(i),n.uniformMatrix4fv(this.addr,!1,lm),hn(t,i)}}function ey(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function ty(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dn(t,e))return;n.uniform2iv(this.addr,e),hn(t,e)}}function ny(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(dn(t,e))return;n.uniform3iv(this.addr,e),hn(t,e)}}function iy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dn(t,e))return;n.uniform4iv(this.addr,e),hn(t,e)}}function sy(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function ry(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dn(t,e))return;n.uniform2uiv(this.addr,e),hn(t,e)}}function ay(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(dn(t,e))return;n.uniform3uiv(this.addr,e),hn(t,e)}}function oy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dn(t,e))return;n.uniform4uiv(this.addr,e),hn(t,e)}}function ly(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(uf.compareFunction=t.isReversedDepthBuffer()?Qc:Kc,r=uf):r=Sm,t.setTexture2D(e||r,s)}function cy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Tm,s)}function dy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||Am,s)}function hy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Em,s)}function fy(n){switch(n){case 5126:return Xb;case 35664:return Yb;case 35665:return jb;case 35666:return Zb;case 35674:return Jb;case 35675:return Kb;case 35676:return Qb;case 5124:case 35670:return ey;case 35667:case 35671:return ty;case 35668:case 35672:return ny;case 35669:case 35673:return iy;case 5125:return sy;case 36294:return ry;case 36295:return ay;case 36296:return oy;case 35678:case 36198:case 36298:case 36306:case 35682:return ly;case 35679:case 36299:case 36307:return cy;case 35680:case 36300:case 36308:case 36293:return dy;case 36289:case 36303:case 36311:case 36292:return hy}}function py(n,e){n.uniform1fv(this.addr,e)}function uy(n,e){let t=ba(e,this.size,2);n.uniform2fv(this.addr,t)}function my(n,e){let t=ba(e,this.size,3);n.uniform3fv(this.addr,t)}function gy(n,e){let t=ba(e,this.size,4);n.uniform4fv(this.addr,t)}function xy(n,e){let t=ba(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function vy(n,e){let t=ba(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function by(n,e){let t=ba(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function yy(n,e){n.uniform1iv(this.addr,e)}function wy(n,e){n.uniform2iv(this.addr,e)}function _y(n,e){n.uniform3iv(this.addr,e)}function My(n,e){n.uniform4iv(this.addr,e)}function Sy(n,e){n.uniform1uiv(this.addr,e)}function Ey(n,e){n.uniform2uiv(this.addr,e)}function Ty(n,e){n.uniform3uiv(this.addr,e)}function Ay(n,e){n.uniform4uiv(this.addr,e)}function Ry(n,e,t){let i=this.cache,s=e.length,r=sd(t,s);dn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));let a;this.type===n.SAMPLER_2D_SHADOW?a=uf:a=Sm;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function Cy(n,e,t){let i=this.cache,s=e.length,r=sd(t,s);dn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Tm,r[a])}function Iy(n,e,t){let i=this.cache,s=e.length,r=sd(t,s);dn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)t.setTextureCube(e[a]||Am,r[a])}function Py(n,e,t){let i=this.cache,s=e.length,r=sd(t,s);dn(i,r)||(n.uniform1iv(this.addr,r),hn(i,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Em,r[a])}function ky(n){switch(n){case 5126:return py;case 35664:return uy;case 35665:return my;case 35666:return gy;case 35674:return xy;case 35675:return vy;case 35676:return by;case 5124:case 35670:return yy;case 35667:case 35671:return wy;case 35668:case 35672:return _y;case 35669:case 35673:return My;case 5125:return Sy;case 36294:return Ey;case 36295:return Ty;case 36296:return Ay;case 35678:case 36198:case 36298:case 36306:case 35682:return Ry;case 35679:case 36299:case 36307:return Cy;case 35680:case 36300:case 36308:case 36293:return Iy;case 36289:case 36303:case 36311:case 36292:return Py}}var mf=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=fy(t.type)}},gf=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ky(t.type)}},xf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],i)}}},ff=/(\w+)(\])?(\[|\.)?/g;function hm(n,e){n.seq.push(e),n.map[e.id]=e}function Ly(n,e,t){let i=n.name,s=i.length;for(ff.lastIndex=0;;){let r=ff.exec(i),a=ff.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){hm(t,c===void 0?new mf(o,n,e):new gf(o,n,e));break}else{let h=t.map[o];h===void 0&&(h=new xf(o),hm(t,h)),t=h}}}var va=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=e.getActiveUniform(t,a),l=e.getUniformLocation(t,o.name);Ly(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&i.push(a)}return i}};function fm(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Dy=37297,Ny=0;function Oy(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var pm=new mt;function Fy(n){Mt._getMatrix(pm,Mt.workingColorSpace,n);let e=`mat3( ${pm.elements.map(t=>t.toFixed(4))} )`;switch(Mt.getTransfer(n)){case Za:return[e,"LinearTransferOETF"];case Pt:return[e,"sRGBTransferOETF"];default:return at("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function um(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+Oy(n.getShaderSource(e),o)}else return r}function Uy(n,e){let t=Fy(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}var zy={[Fh]:"Linear",[Uh]:"Reinhard",[zh]:"Cineon",[cs]:"ACESFilmic",[Hh]:"AgX",[Vh]:"Neutral",[Bh]:"Custom"};function By(n,e){let t=zy[e];return t===void 0?(at("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var td=new W;function Hy(){Mt.getLuminanceCoefficients(td);let n=td.x.toFixed(4),e=td.y.toFixed(4),t=td.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Vy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Do).join(`
`)}function Gy(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function $y(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),a=r.name,o=1;r.type===n.FLOAT_MAT2&&(o=2),r.type===n.FLOAT_MAT3&&(o=3),r.type===n.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:n.getAttribLocation(e,a),locationSize:o}}return t}function Do(n){return n!==""}function mm(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function gm(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Wy=/^[ \t]*#include +<([\w\d./]+)>/gm;function vf(n){return n.replace(Wy,Xy)}var qy=new Map;function Xy(n,e){let t=vt[e];if(t===void 0){let i=qy.get(e);if(i!==void 0)t=vt[i],at('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return vf(t)}var Yy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function xm(n){return n.replace(Yy,jy)}function jy(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function vm(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}var Zy={[Eo]:"SHADOWMAP_TYPE_PCF",[pa]:"SHADOWMAP_TYPE_VSM"};function Jy(n){return Zy[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ky={[Is]:"ENVMAP_TYPE_CUBE",[pr]:"ENVMAP_TYPE_CUBE",[To]:"ENVMAP_TYPE_CUBE_UV"};function Qy(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":Ky[n.envMapMode]||"ENVMAP_TYPE_CUBE"}var ew={[pr]:"ENVMAP_MODE_REFRACTION"};function tw(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":ew[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var nw={[Oh]:"ENVMAP_BLENDING_MULTIPLY",[Nu]:"ENVMAP_BLENDING_MIX",[Ou]:"ENVMAP_BLENDING_ADD"};function iw(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":nw[n.combine]||"ENVMAP_BLENDING_NONE"}function sw(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function rw(n,e,t,i){let s=n.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=Jy(t),c=Qy(t),d=tw(t),h=iw(t),f=sw(t),p=Vy(t),m=Gy(r),v=s.createProgram(),g,u,x=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Do).join(`
`),g.length>0&&(g+=`
`),u=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Do).join(`
`),u.length>0&&(u+=`
`)):(g=[vm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+d:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Do).join(`
`),u=[vm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+d:"",t.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==wi?"#define TONE_MAPPING":"",t.toneMapping!==wi?vt.tonemapping_pars_fragment:"",t.toneMapping!==wi?By("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",vt.colorspace_pars_fragment,Uy("linearToOutputTexel",t.outputColorSpace),Hy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Do).join(`
`)),a=vf(a),a=mm(a,t),a=gm(a,t),o=vf(o),o=mm(o,t),o=gm(o,t),a=xm(a),o=xm(o),t.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,u=["#define varying in",t.glslVersion===Kh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Kh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);let y=x+g+a,M=x+u+o,_=fm(s,s.VERTEX_SHADER,y),A=fm(s,s.FRAGMENT_SHADER,M);s.attachShader(v,_),s.attachShader(v,A),t.index0AttributeName!==void 0?s.bindAttribLocation(v,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(v,0,"position"),s.linkProgram(v);function C(k){if(n.debug.checkShaderErrors){let U=s.getProgramInfoLog(v)||"",E=s.getShaderInfoLog(_)||"",R=s.getShaderInfoLog(A)||"",O=U.trim(),D=E.trim(),N=R.trim(),B=!0,z=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(B=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,v,_,A);else{let G=um(s,_,"vertex"),V=um(s,A,"fragment");ot("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+k.name+`
Material Type: `+k.type+`

Program Info Log: `+O+`
`+G+`
`+V)}else O!==""?at("WebGLProgram: Program Info Log:",O):(D===""||N==="")&&(z=!1);z&&(k.diagnostics={runnable:B,programLog:O,vertexShader:{log:D,prefix:g},fragmentShader:{log:N,prefix:u}})}s.deleteShader(_),s.deleteShader(A),I=new va(s,v),b=$y(s,v)}let I;this.getUniforms=function(){return I===void 0&&C(this),I};let b;this.getAttributes=function(){return b===void 0&&C(this),b};let S=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return S===!1&&(S=s.getProgramParameter(v,Dy)),S},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Ny++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=_,this.fragmentShader=A,this}var aw=0,bf=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new yf(e),t.set(e,i)),i}},yf=class{constructor(e){this.id=aw++,this.code=e,this.usedTimes=0}};function ow(n,e,t,i,s,r,a){let o=new Qa,l=new bf,c=new Set,d=[],h=new Map,f=s.logarithmicDepthBuffer,p=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){return c.add(b),b===0?"uv":`uv${b}`}function g(b,S,k,U,E){let R=U.fog,O=E.geometry,D=b.isMeshStandardMaterial?U.environment:null,N=(b.isMeshStandardMaterial?t:e).get(b.envMap||D),B=N&&N.mapping===To?N.image.height:null,z=m[b.type];b.precision!==null&&(p=s.getMaxPrecision(b.precision),p!==b.precision&&at("WebGLProgram.getParameters:",b.precision,"not supported, using",p,"instead."));let G=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,V=G!==void 0?G.length:0,xe=0;O.morphAttributes.position!==void 0&&(xe=1),O.morphAttributes.normal!==void 0&&(xe=2),O.morphAttributes.color!==void 0&&(xe=3);let ce,fe,Fe,ee;if(z){let dt=Gi[z];ce=dt.vertexShader,fe=dt.fragmentShader}else ce=b.vertexShader,fe=b.fragmentShader,l.update(b),Fe=l.getVertexShaderID(b),ee=l.getFragmentShaderID(b);let ue=n.getRenderTarget(),Z=n.state.buffers.depth.getReversed(),pe=E.isInstancedMesh===!0,Me=E.isBatchedMesh===!0,Le=!!b.map,ye=!!b.matcap,Te=!!N,K=!!b.aoMap,ve=!!b.lightMap,me=!!b.bumpMap,Pe=!!b.normalMap,F=!!b.displacementMap,We=!!b.emissiveMap,Ne=!!b.metalnessMap,J=!!b.roughnessMap,ie=b.anisotropy>0,P=b.clearcoat>0,T=b.dispersion>0,q=b.iridescence>0,re=b.sheen>0,we=b.transmission>0,oe=ie&&!!b.anisotropyMap,Ve=P&&!!b.clearcoatMap,De=P&&!!b.clearcoatNormalMap,Xe=P&&!!b.clearcoatRoughnessMap,rt=q&&!!b.iridescenceMap,Ae=q&&!!b.iridescenceThicknessMap,ze=re&&!!b.sheenColorMap,Ze=re&&!!b.sheenRoughnessMap,Ye=!!b.specularMap,Ue=!!b.specularColorMap,it=!!b.specularIntensityMap,X=we&&!!b.transmissionMap,Ge=we&&!!b.thicknessMap,Re=!!b.gradientMap,qe=!!b.alphaMap,ge=b.alphaTest>0,ae=!!b.alphaHash,Ce=!!b.extensions,tt=wi;b.toneMapped&&(ue===null||ue.isXRRenderTarget===!0)&&(tt=n.toneMapping);let xt={shaderID:z,shaderType:b.type,shaderName:b.name,vertexShader:ce,fragmentShader:fe,defines:b.defines,customVertexShaderID:Fe,customFragmentShaderID:ee,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:p,batching:Me,batchingColor:Me&&E._colorsTexture!==null,instancing:pe,instancingColor:pe&&E.instanceColor!==null,instancingMorph:pe&&E.morphTexture!==null,outputColorSpace:ue===null?n.outputColorSpace:ue.isXRRenderTarget===!0?ue.texture.colorSpace:ar,alphaToCoverage:!!b.alphaToCoverage,map:Le,matcap:ye,envMap:Te,envMapMode:Te&&N.mapping,envMapCubeUVHeight:B,aoMap:K,lightMap:ve,bumpMap:me,normalMap:Pe,displacementMap:F,emissiveMap:We,normalMapObjectSpace:Pe&&b.normalMapType===zu,normalMapTangentSpace:Pe&&b.normalMapType===Zh,metalnessMap:Ne,roughnessMap:J,anisotropy:ie,anisotropyMap:oe,clearcoat:P,clearcoatMap:Ve,clearcoatNormalMap:De,clearcoatRoughnessMap:Xe,dispersion:T,iridescence:q,iridescenceMap:rt,iridescenceThicknessMap:Ae,sheen:re,sheenColorMap:ze,sheenRoughnessMap:Ze,specularMap:Ye,specularColorMap:Ue,specularIntensityMap:it,transmission:we,transmissionMap:X,thicknessMap:Ge,gradientMap:Re,opaque:b.transparent===!1&&b.blending===sr&&b.alphaToCoverage===!1,alphaMap:qe,alphaTest:ge,alphaHash:ae,combine:b.combine,mapUv:Le&&v(b.map.channel),aoMapUv:K&&v(b.aoMap.channel),lightMapUv:ve&&v(b.lightMap.channel),bumpMapUv:me&&v(b.bumpMap.channel),normalMapUv:Pe&&v(b.normalMap.channel),displacementMapUv:F&&v(b.displacementMap.channel),emissiveMapUv:We&&v(b.emissiveMap.channel),metalnessMapUv:Ne&&v(b.metalnessMap.channel),roughnessMapUv:J&&v(b.roughnessMap.channel),anisotropyMapUv:oe&&v(b.anisotropyMap.channel),clearcoatMapUv:Ve&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:De&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Xe&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:rt&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:Ae&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:ze&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:Ze&&v(b.sheenRoughnessMap.channel),specularMapUv:Ye&&v(b.specularMap.channel),specularColorMapUv:Ue&&v(b.specularColorMap.channel),specularIntensityMapUv:it&&v(b.specularIntensityMap.channel),transmissionMapUv:X&&v(b.transmissionMap.channel),thicknessMapUv:Ge&&v(b.thicknessMap.channel),alphaMapUv:qe&&v(b.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Pe||ie),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:E.isPoints===!0&&!!O.attributes.uv&&(Le||qe),fog:!!R,useFog:b.fog===!0,fogExp2:!!R&&R.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Z,skinning:E.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:V,morphTextureStride:xe,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:n.shadowMap.enabled&&k.length>0,shadowMapType:n.shadowMap.type,toneMapping:tt,decodeVideoTexture:Le&&b.map.isVideoTexture===!0&&Mt.getTransfer(b.map.colorSpace)===Pt,decodeVideoTextureEmissive:We&&b.emissiveMap.isVideoTexture===!0&&Mt.getTransfer(b.emissiveMap.colorSpace)===Pt,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===gn,flipSided:b.side===wn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Ce&&b.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ce&&b.extensions.multiDraw===!0||Me)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return xt.vertexUv1s=c.has(1),xt.vertexUv2s=c.has(2),xt.vertexUv3s=c.has(3),c.clear(),xt}function u(b){let S=[];if(b.shaderID?S.push(b.shaderID):(S.push(b.customVertexShaderID),S.push(b.customFragmentShaderID)),b.defines!==void 0)for(let k in b.defines)S.push(k),S.push(b.defines[k]);return b.isRawShaderMaterial===!1&&(x(S,b),y(S,b),S.push(n.outputColorSpace)),S.push(b.customProgramCacheKey),S.join()}function x(b,S){b.push(S.precision),b.push(S.outputColorSpace),b.push(S.envMapMode),b.push(S.envMapCubeUVHeight),b.push(S.mapUv),b.push(S.alphaMapUv),b.push(S.lightMapUv),b.push(S.aoMapUv),b.push(S.bumpMapUv),b.push(S.normalMapUv),b.push(S.displacementMapUv),b.push(S.emissiveMapUv),b.push(S.metalnessMapUv),b.push(S.roughnessMapUv),b.push(S.anisotropyMapUv),b.push(S.clearcoatMapUv),b.push(S.clearcoatNormalMapUv),b.push(S.clearcoatRoughnessMapUv),b.push(S.iridescenceMapUv),b.push(S.iridescenceThicknessMapUv),b.push(S.sheenColorMapUv),b.push(S.sheenRoughnessMapUv),b.push(S.specularMapUv),b.push(S.specularColorMapUv),b.push(S.specularIntensityMapUv),b.push(S.transmissionMapUv),b.push(S.thicknessMapUv),b.push(S.combine),b.push(S.fogExp2),b.push(S.sizeAttenuation),b.push(S.morphTargetsCount),b.push(S.morphAttributeCount),b.push(S.numDirLights),b.push(S.numPointLights),b.push(S.numSpotLights),b.push(S.numSpotLightMaps),b.push(S.numHemiLights),b.push(S.numRectAreaLights),b.push(S.numDirLightShadows),b.push(S.numPointLightShadows),b.push(S.numSpotLightShadows),b.push(S.numSpotLightShadowsWithMaps),b.push(S.numLightProbes),b.push(S.shadowMapType),b.push(S.toneMapping),b.push(S.numClippingPlanes),b.push(S.numClipIntersection),b.push(S.depthPacking)}function y(b,S){o.disableAll(),S.instancing&&o.enable(0),S.instancingColor&&o.enable(1),S.instancingMorph&&o.enable(2),S.matcap&&o.enable(3),S.envMap&&o.enable(4),S.normalMapObjectSpace&&o.enable(5),S.normalMapTangentSpace&&o.enable(6),S.clearcoat&&o.enable(7),S.iridescence&&o.enable(8),S.alphaTest&&o.enable(9),S.vertexColors&&o.enable(10),S.vertexAlphas&&o.enable(11),S.vertexUv1s&&o.enable(12),S.vertexUv2s&&o.enable(13),S.vertexUv3s&&o.enable(14),S.vertexTangents&&o.enable(15),S.anisotropy&&o.enable(16),S.alphaHash&&o.enable(17),S.batching&&o.enable(18),S.dispersion&&o.enable(19),S.batchingColor&&o.enable(20),S.gradientMap&&o.enable(21),b.push(o.mask),o.disableAll(),S.fog&&o.enable(0),S.useFog&&o.enable(1),S.flatShading&&o.enable(2),S.logarithmicDepthBuffer&&o.enable(3),S.reversedDepthBuffer&&o.enable(4),S.skinning&&o.enable(5),S.morphTargets&&o.enable(6),S.morphNormals&&o.enable(7),S.morphColors&&o.enable(8),S.premultipliedAlpha&&o.enable(9),S.shadowMapEnabled&&o.enable(10),S.doubleSided&&o.enable(11),S.flipSided&&o.enable(12),S.useDepthPacking&&o.enable(13),S.dithering&&o.enable(14),S.transmission&&o.enable(15),S.sheen&&o.enable(16),S.opaque&&o.enable(17),S.pointsUvs&&o.enable(18),S.decodeVideoTexture&&o.enable(19),S.decodeVideoTextureEmissive&&o.enable(20),S.alphaToCoverage&&o.enable(21),b.push(o.mask)}function M(b){let S=m[b.type],k;if(S){let U=Gi[S];k=ju.clone(U.uniforms)}else k=b.uniforms;return k}function _(b,S){let k=h.get(S);return k!==void 0?++k.usedTimes:(k=new rw(n,S,b,r),d.push(k),h.set(S,k)),k}function A(b){if(--b.usedTimes===0){let S=d.indexOf(b);d[S]=d[d.length-1],d.pop(),h.delete(b.cacheKey),b.destroy()}}function C(b){l.remove(b)}function I(){l.dispose()}return{getParameters:g,getProgramCacheKey:u,getUniforms:M,acquireProgram:_,releaseProgram:A,releaseShaderCache:C,programs:d,dispose:I}}function lw(){let n=new WeakMap;function e(a){return n.has(a)}function t(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function s(a,o,l){n.get(a)[o]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function cw(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.z!==e.z?n.z-e.z:n.id-e.id}function bm(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function ym(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function a(h,f,p,m,v,g){let u=n[e];return u===void 0?(u={id:h.id,object:h,geometry:f,material:p,groupOrder:m,renderOrder:h.renderOrder,z:v,group:g},n[e]=u):(u.id=h.id,u.object=h,u.geometry=f,u.material=p,u.groupOrder=m,u.renderOrder=h.renderOrder,u.z=v,u.group=g),e++,u}function o(h,f,p,m,v,g){let u=a(h,f,p,m,v,g);p.transmission>0?i.push(u):p.transparent===!0?s.push(u):t.push(u)}function l(h,f,p,m,v,g){let u=a(h,f,p,m,v,g);p.transmission>0?i.unshift(u):p.transparent===!0?s.unshift(u):t.unshift(u)}function c(h,f){t.length>1&&t.sort(h||cw),i.length>1&&i.sort(f||bm),s.length>1&&s.sort(f||bm)}function d(){for(let h=e,f=n.length;h<f;h++){let p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:o,unshift:l,finish:d,sort:c}}function dw(){let n=new WeakMap;function e(i,s){let r=n.get(i),a;return r===void 0?(a=new ym,n.set(i,[a])):s>=r.length?(a=new ym,r.push(a)):a=r[s],a}function t(){n=new WeakMap}return{get:e,dispose:t}}function hw(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new W,color:new pt};break;case"SpotLight":t={position:new W,direction:new W,color:new pt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new W,color:new pt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new W,skyColor:new pt,groundColor:new pt};break;case"RectAreaLight":t={color:new pt,position:new W,halfWidth:new W,halfHeight:new W};break}return n[e.id]=t,t}}}function fw(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Oe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var pw=0;function uw(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function mw(n){let e=new hw,t=fw(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new W);let s=new W,r=new _t,a=new _t;function o(c){let d=0,h=0,f=0;for(let b=0;b<9;b++)i.probe[b].set(0,0,0);let p=0,m=0,v=0,g=0,u=0,x=0,y=0,M=0,_=0,A=0,C=0;c.sort(uw);for(let b=0,S=c.length;b<S;b++){let k=c[b],U=k.color,E=k.intensity,R=k.distance,O=null;if(k.shadow&&k.shadow.map&&(k.shadow.map.texture.format===ur?O=k.shadow.map.texture:O=k.shadow.map.depthTexture||k.shadow.map.texture),k.isAmbientLight)d+=U.r*E,h+=U.g*E,f+=U.b*E;else if(k.isLightProbe){for(let D=0;D<9;D++)i.probe[D].addScaledVector(k.sh.coefficients[D],E);C++}else if(k.isDirectionalLight){let D=e.get(k);if(D.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let N=k.shadow,B=t.get(k);B.shadowIntensity=N.intensity,B.shadowBias=N.bias,B.shadowNormalBias=N.normalBias,B.shadowRadius=N.radius,B.shadowMapSize=N.mapSize,i.directionalShadow[p]=B,i.directionalShadowMap[p]=O,i.directionalShadowMatrix[p]=k.shadow.matrix,x++}i.directional[p]=D,p++}else if(k.isSpotLight){let D=e.get(k);D.position.setFromMatrixPosition(k.matrixWorld),D.color.copy(U).multiplyScalar(E),D.distance=R,D.coneCos=Math.cos(k.angle),D.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),D.decay=k.decay,i.spot[v]=D;let N=k.shadow;if(k.map&&(i.spotLightMap[_]=k.map,_++,N.updateMatrices(k),k.castShadow&&A++),i.spotLightMatrix[v]=N.matrix,k.castShadow){let B=t.get(k);B.shadowIntensity=N.intensity,B.shadowBias=N.bias,B.shadowNormalBias=N.normalBias,B.shadowRadius=N.radius,B.shadowMapSize=N.mapSize,i.spotShadow[v]=B,i.spotShadowMap[v]=O,M++}v++}else if(k.isRectAreaLight){let D=e.get(k);D.color.copy(U).multiplyScalar(E),D.halfWidth.set(k.width*.5,0,0),D.halfHeight.set(0,k.height*.5,0),i.rectArea[g]=D,g++}else if(k.isPointLight){let D=e.get(k);if(D.color.copy(k.color).multiplyScalar(k.intensity),D.distance=k.distance,D.decay=k.decay,k.castShadow){let N=k.shadow,B=t.get(k);B.shadowIntensity=N.intensity,B.shadowBias=N.bias,B.shadowNormalBias=N.normalBias,B.shadowRadius=N.radius,B.shadowMapSize=N.mapSize,B.shadowCameraNear=N.camera.near,B.shadowCameraFar=N.camera.far,i.pointShadow[m]=B,i.pointShadowMap[m]=O,i.pointShadowMatrix[m]=k.shadow.matrix,y++}i.point[m]=D,m++}else if(k.isHemisphereLight){let D=e.get(k);D.skyColor.copy(k.color).multiplyScalar(E),D.groundColor.copy(k.groundColor).multiplyScalar(E),i.hemi[u]=D,u++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=$e.LTC_FLOAT_1,i.rectAreaLTC2=$e.LTC_FLOAT_2):(i.rectAreaLTC1=$e.LTC_HALF_1,i.rectAreaLTC2=$e.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=f;let I=i.hash;(I.directionalLength!==p||I.pointLength!==m||I.spotLength!==v||I.rectAreaLength!==g||I.hemiLength!==u||I.numDirectionalShadows!==x||I.numPointShadows!==y||I.numSpotShadows!==M||I.numSpotMaps!==_||I.numLightProbes!==C)&&(i.directional.length=p,i.spot.length=v,i.rectArea.length=g,i.point.length=m,i.hemi.length=u,i.directionalShadow.length=x,i.directionalShadowMap.length=x,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=x,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=M+_-A,i.spotLightMap.length=_,i.numSpotLightShadowsWithMaps=A,i.numLightProbes=C,I.directionalLength=p,I.pointLength=m,I.spotLength=v,I.rectAreaLength=g,I.hemiLength=u,I.numDirectionalShadows=x,I.numPointShadows=y,I.numSpotShadows=M,I.numSpotMaps=_,I.numLightProbes=C,i.version=pw++)}function l(c,d){let h=0,f=0,p=0,m=0,v=0,g=d.matrixWorldInverse;for(let u=0,x=c.length;u<x;u++){let y=c[u];if(y.isDirectionalLight){let M=i.directional[h];M.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),h++}else if(y.isSpotLight){let M=i.spot[p];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(g),M.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(g),p++}else if(y.isRectAreaLight){let M=i.rectArea[m];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(g),a.identity(),r.copy(y.matrixWorld),r.premultiply(g),a.extractRotation(r),M.halfWidth.set(y.width*.5,0,0),M.halfHeight.set(0,y.height*.5,0),M.halfWidth.applyMatrix4(a),M.halfHeight.applyMatrix4(a),m++}else if(y.isPointLight){let M=i.point[f];M.position.setFromMatrixPosition(y.matrixWorld),M.position.applyMatrix4(g),f++}else if(y.isHemisphereLight){let M=i.hemi[v];M.direction.setFromMatrixPosition(y.matrixWorld),M.direction.transformDirection(g),v++}}}return{setup:o,setupView:l,state:i}}function wm(n){let e=new mw(n),t=[],i=[];function s(d){c.camera=d,t.length=0,i.length=0}function r(d){t.push(d)}function a(d){i.push(d)}function o(){e.setup(t)}function l(d){e.setupView(t,d)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function gw(n){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new wm(n),e.set(s,[o])):r>=a.length?(o=new wm(n),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var xw=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vw=`uniform sampler2D shadow_pass;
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
}`,bw=[new W(1,0,0),new W(-1,0,0),new W(0,1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1)],yw=[new W(0,-1,0),new W(0,-1,0),new W(0,0,1),new W(0,0,-1),new W(0,-1,0),new W(0,-1,0)],_m=new _t,Lo=new W,pf=new W;function ww(n,e,t){let i=new ra,s=new Oe,r=new Oe,a=new qt,o=new Gl,l=new $l,c={},d=t.maxTextureSize,h={[os]:wn,[wn]:os,[gn]:gn},f=new jt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Oe},radius:{value:4}},vertexShader:xw,fragmentShader:vw}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Et;m.setAttribute("position",new yn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new gt(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Eo;let u=this.type;this.render=function(A,C,I){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||A.length===0)return;A.type===fa&&(at("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),A.type=Eo);let b=n.getRenderTarget(),S=n.getActiveCubeFace(),k=n.getActiveMipmapLevel(),U=n.state;U.setBlending(zi),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let E=u!==this.type;E&&C.traverse(function(R){R.material&&(Array.isArray(R.material)?R.material.forEach(O=>O.needsUpdate=!0):R.material.needsUpdate=!0)});for(let R=0,O=A.length;R<O;R++){let D=A[R],N=D.shadow;if(N===void 0){at("WebGLShadowMap:",D,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;s.copy(N.mapSize);let B=N.getFrameExtents();if(s.multiply(B),r.copy(N.mapSize),(s.x>d||s.y>d)&&(s.x>d&&(r.x=Math.floor(d/B.x),s.x=r.x*B.x,N.mapSize.x=r.x),s.y>d&&(r.y=Math.floor(d/B.y),s.y=r.y*B.y,N.mapSize.y=r.y)),N.map===null||E===!0){if(N.map!==null&&(N.map.depthTexture!==null&&(N.map.depthTexture.dispose(),N.map.depthTexture=null),N.map.dispose()),this.type===pa){if(D.isPointLight){at("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}N.map=new Vn(s.x,s.y,{format:ur,type:Hi,minFilter:Yt,magFilter:Yt,generateMipmaps:!1}),N.map.texture.name=D.name+".shadowMap",N.map.depthTexture=new Es(s.x,s.y,si),N.map.depthTexture.name=D.name+".shadowMapDepth",N.map.depthTexture.format=Ii,N.map.depthTexture.compareFunction=null,N.map.depthTexture.minFilter=un,N.map.depthTexture.magFilter=un}else{D.isPointLight?(N.map=new so(s.x),N.map.depthTexture=new Nl(s.x,_i)):(N.map=new Vn(s.x,s.y),N.map.depthTexture=new Es(s.x,s.y,_i)),N.map.depthTexture.name=D.name+".shadowMap",N.map.depthTexture.format=Ii;let G=n.state.buffers.depth.getReversed();this.type===Eo?(N.map.depthTexture.compareFunction=G?Qc:Kc,N.map.depthTexture.minFilter=Yt,N.map.depthTexture.magFilter=Yt):(N.map.depthTexture.compareFunction=null,N.map.depthTexture.minFilter=un,N.map.depthTexture.magFilter=un)}N.camera.updateProjectionMatrix()}let z=N.map.isWebGLCubeRenderTarget?6:1;for(let G=0;G<z;G++){if(N.map.isWebGLCubeRenderTarget)n.setRenderTarget(N.map,G),n.clear();else{G===0&&(n.setRenderTarget(N.map),n.clear());let V=N.getViewport(G);a.set(r.x*V.x,r.y*V.y,r.x*V.z,r.y*V.w),U.viewport(a)}if(D.isPointLight){let V=N.camera,xe=N.matrix,ce=D.distance||V.far;ce!==V.far&&(V.far=ce,V.updateProjectionMatrix()),Lo.setFromMatrixPosition(D.matrixWorld),V.position.copy(Lo),pf.copy(V.position),pf.add(bw[G]),V.up.copy(yw[G]),V.lookAt(pf),V.updateMatrixWorld(),xe.makeTranslation(-Lo.x,-Lo.y,-Lo.z),_m.multiplyMatrices(V.projectionMatrix,V.matrixWorldInverse),N._frustum.setFromProjectionMatrix(_m,V.coordinateSystem,V.reversedDepth)}else N.updateMatrices(D);i=N.getFrustum(),M(C,I,N.camera,D,this.type)}N.isPointLightShadow!==!0&&this.type===pa&&x(N,I),N.needsUpdate=!1}u=this.type,g.needsUpdate=!1,n.setRenderTarget(b,S,k)};function x(A,C){let I=e.update(v);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,p.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Vn(s.x,s.y,{format:ur,type:Hi})),f.uniforms.shadow_pass.value=A.map.depthTexture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,n.setRenderTarget(A.mapPass),n.clear(),n.renderBufferDirect(C,null,I,f,v,null),p.uniforms.shadow_pass.value=A.mapPass.texture,p.uniforms.resolution.value=A.mapSize,p.uniforms.radius.value=A.radius,n.setRenderTarget(A.map),n.clear(),n.renderBufferDirect(C,null,I,p,v,null)}function y(A,C,I,b){let S=null,k=I.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(k!==void 0)S=k;else if(S=I.isPointLight===!0?l:o,n.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0||C.alphaToCoverage===!0){let U=S.uuid,E=C.uuid,R=c[U];R===void 0&&(R={},c[U]=R);let O=R[E];O===void 0&&(O=S.clone(),R[E]=O,C.addEventListener("dispose",_)),S=O}if(S.visible=C.visible,S.wireframe=C.wireframe,b===pa?S.side=C.shadowSide!==null?C.shadowSide:C.side:S.side=C.shadowSide!==null?C.shadowSide:h[C.side],S.alphaMap=C.alphaMap,S.alphaTest=C.alphaToCoverage===!0?.5:C.alphaTest,S.map=C.map,S.clipShadows=C.clipShadows,S.clippingPlanes=C.clippingPlanes,S.clipIntersection=C.clipIntersection,S.displacementMap=C.displacementMap,S.displacementScale=C.displacementScale,S.displacementBias=C.displacementBias,S.wireframeLinewidth=C.wireframeLinewidth,S.linewidth=C.linewidth,I.isPointLight===!0&&S.isMeshDistanceMaterial===!0){let U=n.properties.get(S);U.light=I}return S}function M(A,C,I,b,S){if(A.visible===!1)return;if(A.layers.test(C.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&S===pa)&&(!A.frustumCulled||i.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,A.matrixWorld);let E=e.update(A),R=A.material;if(Array.isArray(R)){let O=E.groups;for(let D=0,N=O.length;D<N;D++){let B=O[D],z=R[B.materialIndex];if(z&&z.visible){let G=y(A,z,b,S);A.onBeforeShadow(n,A,C,I,E,G,B),n.renderBufferDirect(I,null,E,G,A,B),A.onAfterShadow(n,A,C,I,E,G,B)}}}else if(R.visible){let O=y(A,R,b,S);A.onBeforeShadow(n,A,C,I,E,O,null),n.renderBufferDirect(I,null,E,O,A,null),A.onAfterShadow(n,A,C,I,E,O,null)}}let U=A.children;for(let E=0,R=U.length;E<R;E++)M(U[E],C,I,b,S)}function _(A){A.target.removeEventListener("dispose",_);for(let I in c){let b=c[I],S=A.target.uuid;S in b&&(b[S].dispose(),delete b[S])}}}var _w={[sc]:rc,[ac]:cc,[oc]:dc,[rr]:lc,[rc]:sc,[cc]:ac,[dc]:oc,[lc]:rr};function Mw(n,e){function t(){let X=!1,Ge=new qt,Re=null,qe=new qt(0,0,0,0);return{setMask:function(ge){Re!==ge&&!X&&(n.colorMask(ge,ge,ge,ge),Re=ge)},setLocked:function(ge){X=ge},setClear:function(ge,ae,Ce,tt,xt){xt===!0&&(ge*=tt,ae*=tt,Ce*=tt),Ge.set(ge,ae,Ce,tt),qe.equals(Ge)===!1&&(n.clearColor(ge,ae,Ce,tt),qe.copy(Ge))},reset:function(){X=!1,Re=null,qe.set(-1,0,0,0)}}}function i(){let X=!1,Ge=!1,Re=null,qe=null,ge=null;return{setReversed:function(ae){if(Ge!==ae){let Ce=e.get("EXT_clip_control");ae?Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.ZERO_TO_ONE_EXT):Ce.clipControlEXT(Ce.LOWER_LEFT_EXT,Ce.NEGATIVE_ONE_TO_ONE_EXT),Ge=ae;let tt=ge;ge=null,this.setClear(tt)}},getReversed:function(){return Ge},setTest:function(ae){ae?ue(n.DEPTH_TEST):Z(n.DEPTH_TEST)},setMask:function(ae){Re!==ae&&!X&&(n.depthMask(ae),Re=ae)},setFunc:function(ae){if(Ge&&(ae=_w[ae]),qe!==ae){switch(ae){case sc:n.depthFunc(n.NEVER);break;case rc:n.depthFunc(n.ALWAYS);break;case ac:n.depthFunc(n.LESS);break;case rr:n.depthFunc(n.LEQUAL);break;case oc:n.depthFunc(n.EQUAL);break;case lc:n.depthFunc(n.GEQUAL);break;case cc:n.depthFunc(n.GREATER);break;case dc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}qe=ae}},setLocked:function(ae){X=ae},setClear:function(ae){ge!==ae&&(Ge&&(ae=1-ae),n.clearDepth(ae),ge=ae)},reset:function(){X=!1,Re=null,qe=null,ge=null,Ge=!1}}}function s(){let X=!1,Ge=null,Re=null,qe=null,ge=null,ae=null,Ce=null,tt=null,xt=null;return{setTest:function(dt){X||(dt?ue(n.STENCIL_TEST):Z(n.STENCIL_TEST))},setMask:function(dt){Ge!==dt&&!X&&(n.stencilMask(dt),Ge=dt)},setFunc:function(dt,bn,Ln){(Re!==dt||qe!==bn||ge!==Ln)&&(n.stencilFunc(dt,bn,Ln),Re=dt,qe=bn,ge=Ln)},setOp:function(dt,bn,Ln){(ae!==dt||Ce!==bn||tt!==Ln)&&(n.stencilOp(dt,bn,Ln),ae=dt,Ce=bn,tt=Ln)},setLocked:function(dt){X=dt},setClear:function(dt){xt!==dt&&(n.clearStencil(dt),xt=dt)},reset:function(){X=!1,Ge=null,Re=null,qe=null,ge=null,ae=null,Ce=null,tt=null,xt=null}}}let r=new t,a=new i,o=new s,l=new WeakMap,c=new WeakMap,d={},h={},f=new WeakMap,p=[],m=null,v=!1,g=null,u=null,x=null,y=null,M=null,_=null,A=null,C=new pt(0,0,0),I=0,b=!1,S=null,k=null,U=null,E=null,R=null,O=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),D=!1,N=0,B=n.getParameter(n.VERSION);B.indexOf("WebGL")!==-1?(N=parseFloat(/^WebGL (\d)/.exec(B)[1]),D=N>=1):B.indexOf("OpenGL ES")!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),D=N>=2);let z=null,G={},V=n.getParameter(n.SCISSOR_BOX),xe=n.getParameter(n.VIEWPORT),ce=new qt().fromArray(V),fe=new qt().fromArray(xe);function Fe(X,Ge,Re,qe){let ge=new Uint8Array(4),ae=n.createTexture();n.bindTexture(X,ae),n.texParameteri(X,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(X,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ce=0;Ce<Re;Ce++)X===n.TEXTURE_3D||X===n.TEXTURE_2D_ARRAY?n.texImage3D(Ge,0,n.RGBA,1,1,qe,0,n.RGBA,n.UNSIGNED_BYTE,ge):n.texImage2D(Ge+Ce,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ge);return ae}let ee={};ee[n.TEXTURE_2D]=Fe(n.TEXTURE_2D,n.TEXTURE_2D,1),ee[n.TEXTURE_CUBE_MAP]=Fe(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),ee[n.TEXTURE_2D_ARRAY]=Fe(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),ee[n.TEXTURE_3D]=Fe(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ue(n.DEPTH_TEST),a.setFunc(rr),me(!1),Pe(Lh),ue(n.CULL_FACE),K(zi);function ue(X){d[X]!==!0&&(n.enable(X),d[X]=!0)}function Z(X){d[X]!==!1&&(n.disable(X),d[X]=!1)}function pe(X,Ge){return h[X]!==Ge?(n.bindFramebuffer(X,Ge),h[X]=Ge,X===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=Ge),X===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=Ge),!0):!1}function Me(X,Ge){let Re=p,qe=!1;if(X){Re=f.get(Ge),Re===void 0&&(Re=[],f.set(Ge,Re));let ge=X.textures;if(Re.length!==ge.length||Re[0]!==n.COLOR_ATTACHMENT0){for(let ae=0,Ce=ge.length;ae<Ce;ae++)Re[ae]=n.COLOR_ATTACHMENT0+ae;Re.length=ge.length,qe=!0}}else Re[0]!==n.BACK&&(Re[0]=n.BACK,qe=!0);qe&&n.drawBuffers(Re)}function Le(X){return m!==X?(n.useProgram(X),m=X,!0):!1}let ye={[Ss]:n.FUNC_ADD,[yu]:n.FUNC_SUBTRACT,[wu]:n.FUNC_REVERSE_SUBTRACT};ye[_u]=n.MIN,ye[Mu]=n.MAX;let Te={[Su]:n.ZERO,[Eu]:n.ONE,[Tu]:n.SRC_COLOR,[El]:n.SRC_ALPHA,[ku]:n.SRC_ALPHA_SATURATE,[Iu]:n.DST_COLOR,[Ru]:n.DST_ALPHA,[Au]:n.ONE_MINUS_SRC_COLOR,[Tl]:n.ONE_MINUS_SRC_ALPHA,[Pu]:n.ONE_MINUS_DST_COLOR,[Cu]:n.ONE_MINUS_DST_ALPHA,[Lu]:n.CONSTANT_COLOR,[Du]:n.ONE_MINUS_CONSTANT_COLOR,[nc]:n.CONSTANT_ALPHA,[ic]:n.ONE_MINUS_CONSTANT_ALPHA};function K(X,Ge,Re,qe,ge,ae,Ce,tt,xt,dt){if(X===zi){v===!0&&(Z(n.BLEND),v=!1);return}if(v===!1&&(ue(n.BLEND),v=!0),X!==tc){if(X!==g||dt!==b){if((u!==Ss||M!==Ss)&&(n.blendEquation(n.FUNC_ADD),u=Ss,M=Ss),dt)switch(X){case sr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ua:n.blendFunc(n.ONE,n.ONE);break;case Dh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Nh:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:ot("WebGLState: Invalid blending: ",X);break}else switch(X){case sr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ua:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Dh:ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Nh:ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ot("WebGLState: Invalid blending: ",X);break}x=null,y=null,_=null,A=null,C.set(0,0,0),I=0,g=X,b=dt}return}ge=ge||Ge,ae=ae||Re,Ce=Ce||qe,(Ge!==u||ge!==M)&&(n.blendEquationSeparate(ye[Ge],ye[ge]),u=Ge,M=ge),(Re!==x||qe!==y||ae!==_||Ce!==A)&&(n.blendFuncSeparate(Te[Re],Te[qe],Te[ae],Te[Ce]),x=Re,y=qe,_=ae,A=Ce),(tt.equals(C)===!1||xt!==I)&&(n.blendColor(tt.r,tt.g,tt.b,xt),C.copy(tt),I=xt),g=X,b=!1}function ve(X,Ge){X.side===gn?Z(n.CULL_FACE):ue(n.CULL_FACE);let Re=X.side===wn;Ge&&(Re=!Re),me(Re),X.blending===sr&&X.transparent===!1?K(zi):K(X.blending,X.blendEquation,X.blendSrc,X.blendDst,X.blendEquationAlpha,X.blendSrcAlpha,X.blendDstAlpha,X.blendColor,X.blendAlpha,X.premultipliedAlpha),a.setFunc(X.depthFunc),a.setTest(X.depthTest),a.setMask(X.depthWrite),r.setMask(X.colorWrite);let qe=X.stencilWrite;o.setTest(qe),qe&&(o.setMask(X.stencilWriteMask),o.setFunc(X.stencilFunc,X.stencilRef,X.stencilFuncMask),o.setOp(X.stencilFail,X.stencilZFail,X.stencilZPass)),We(X.polygonOffset,X.polygonOffsetFactor,X.polygonOffsetUnits),X.alphaToCoverage===!0?ue(n.SAMPLE_ALPHA_TO_COVERAGE):Z(n.SAMPLE_ALPHA_TO_COVERAGE)}function me(X){S!==X&&(X?n.frontFace(n.CW):n.frontFace(n.CCW),S=X)}function Pe(X){X!==vu?(ue(n.CULL_FACE),X!==k&&(X===Lh?n.cullFace(n.BACK):X===bu?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Z(n.CULL_FACE),k=X}function F(X){X!==U&&(D&&n.lineWidth(X),U=X)}function We(X,Ge,Re){X?(ue(n.POLYGON_OFFSET_FILL),(E!==Ge||R!==Re)&&(n.polygonOffset(Ge,Re),E=Ge,R=Re)):Z(n.POLYGON_OFFSET_FILL)}function Ne(X){X?ue(n.SCISSOR_TEST):Z(n.SCISSOR_TEST)}function J(X){X===void 0&&(X=n.TEXTURE0+O-1),z!==X&&(n.activeTexture(X),z=X)}function ie(X,Ge,Re){Re===void 0&&(z===null?Re=n.TEXTURE0+O-1:Re=z);let qe=G[Re];qe===void 0&&(qe={type:void 0,texture:void 0},G[Re]=qe),(qe.type!==X||qe.texture!==Ge)&&(z!==Re&&(n.activeTexture(Re),z=Re),n.bindTexture(X,Ge||ee[X]),qe.type=X,qe.texture=Ge)}function P(){let X=G[z];X!==void 0&&X.type!==void 0&&(n.bindTexture(X.type,null),X.type=void 0,X.texture=void 0)}function T(){try{n.compressedTexImage2D(...arguments)}catch(X){ot("WebGLState:",X)}}function q(){try{n.compressedTexImage3D(...arguments)}catch(X){ot("WebGLState:",X)}}function re(){try{n.texSubImage2D(...arguments)}catch(X){ot("WebGLState:",X)}}function we(){try{n.texSubImage3D(...arguments)}catch(X){ot("WebGLState:",X)}}function oe(){try{n.compressedTexSubImage2D(...arguments)}catch(X){ot("WebGLState:",X)}}function Ve(){try{n.compressedTexSubImage3D(...arguments)}catch(X){ot("WebGLState:",X)}}function De(){try{n.texStorage2D(...arguments)}catch(X){ot("WebGLState:",X)}}function Xe(){try{n.texStorage3D(...arguments)}catch(X){ot("WebGLState:",X)}}function rt(){try{n.texImage2D(...arguments)}catch(X){ot("WebGLState:",X)}}function Ae(){try{n.texImage3D(...arguments)}catch(X){ot("WebGLState:",X)}}function ze(X){ce.equals(X)===!1&&(n.scissor(X.x,X.y,X.z,X.w),ce.copy(X))}function Ze(X){fe.equals(X)===!1&&(n.viewport(X.x,X.y,X.z,X.w),fe.copy(X))}function Ye(X,Ge){let Re=c.get(Ge);Re===void 0&&(Re=new WeakMap,c.set(Ge,Re));let qe=Re.get(X);qe===void 0&&(qe=n.getUniformBlockIndex(Ge,X.name),Re.set(X,qe))}function Ue(X,Ge){let qe=c.get(Ge).get(X);l.get(Ge)!==qe&&(n.uniformBlockBinding(Ge,qe,X.__bindingPointIndex),l.set(Ge,qe))}function it(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},z=null,G={},h={},f=new WeakMap,p=[],m=null,v=!1,g=null,u=null,x=null,y=null,M=null,_=null,A=null,C=new pt(0,0,0),I=0,b=!1,S=null,k=null,U=null,E=null,R=null,ce.set(0,0,n.canvas.width,n.canvas.height),fe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ue,disable:Z,bindFramebuffer:pe,drawBuffers:Me,useProgram:Le,setBlending:K,setMaterial:ve,setFlipSided:me,setCullFace:Pe,setLineWidth:F,setPolygonOffset:We,setScissorTest:Ne,activeTexture:J,bindTexture:ie,unbindTexture:P,compressedTexImage2D:T,compressedTexImage3D:q,texImage2D:rt,texImage3D:Ae,updateUBOMapping:Ye,uniformBlockBinding:Ue,texStorage2D:De,texStorage3D:Xe,texSubImage2D:re,texSubImage3D:we,compressedTexSubImage2D:oe,compressedTexSubImage3D:Ve,scissor:ze,viewport:Ze,reset:it}}function Sw(n,e,t,i,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Oe,d=new WeakMap,h,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,T){return p?new OffscreenCanvas(P,T):Kr("canvas")}function v(P,T,q){let re=1,we=ie(P);if((we.width>q||we.height>q)&&(re=q/Math.max(we.width,we.height)),re<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let oe=Math.floor(re*we.width),Ve=Math.floor(re*we.height);h===void 0&&(h=m(oe,Ve));let De=T?m(oe,Ve):h;return De.width=oe,De.height=Ve,De.getContext("2d").drawImage(P,0,0,oe,Ve),at("WebGLRenderer: Texture has been resized from ("+we.width+"x"+we.height+") to ("+oe+"x"+Ve+")."),De}else return"data"in P&&at("WebGLRenderer: Image in DataTexture is too big ("+we.width+"x"+we.height+")."),P;return P}function g(P){return P.generateMipmaps}function u(P){n.generateMipmap(P)}function x(P){return P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?n.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function y(P,T,q,re,we=!1){if(P!==null){if(n[P]!==void 0)return n[P];at("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let oe=T;if(T===n.RED&&(q===n.FLOAT&&(oe=n.R32F),q===n.HALF_FLOAT&&(oe=n.R16F),q===n.UNSIGNED_BYTE&&(oe=n.R8)),T===n.RED_INTEGER&&(q===n.UNSIGNED_BYTE&&(oe=n.R8UI),q===n.UNSIGNED_SHORT&&(oe=n.R16UI),q===n.UNSIGNED_INT&&(oe=n.R32UI),q===n.BYTE&&(oe=n.R8I),q===n.SHORT&&(oe=n.R16I),q===n.INT&&(oe=n.R32I)),T===n.RG&&(q===n.FLOAT&&(oe=n.RG32F),q===n.HALF_FLOAT&&(oe=n.RG16F),q===n.UNSIGNED_BYTE&&(oe=n.RG8)),T===n.RG_INTEGER&&(q===n.UNSIGNED_BYTE&&(oe=n.RG8UI),q===n.UNSIGNED_SHORT&&(oe=n.RG16UI),q===n.UNSIGNED_INT&&(oe=n.RG32UI),q===n.BYTE&&(oe=n.RG8I),q===n.SHORT&&(oe=n.RG16I),q===n.INT&&(oe=n.RG32I)),T===n.RGB_INTEGER&&(q===n.UNSIGNED_BYTE&&(oe=n.RGB8UI),q===n.UNSIGNED_SHORT&&(oe=n.RGB16UI),q===n.UNSIGNED_INT&&(oe=n.RGB32UI),q===n.BYTE&&(oe=n.RGB8I),q===n.SHORT&&(oe=n.RGB16I),q===n.INT&&(oe=n.RGB32I)),T===n.RGBA_INTEGER&&(q===n.UNSIGNED_BYTE&&(oe=n.RGBA8UI),q===n.UNSIGNED_SHORT&&(oe=n.RGBA16UI),q===n.UNSIGNED_INT&&(oe=n.RGBA32UI),q===n.BYTE&&(oe=n.RGBA8I),q===n.SHORT&&(oe=n.RGBA16I),q===n.INT&&(oe=n.RGBA32I)),T===n.RGB&&(q===n.UNSIGNED_INT_5_9_9_9_REV&&(oe=n.RGB9_E5),q===n.UNSIGNED_INT_10F_11F_11F_REV&&(oe=n.R11F_G11F_B10F)),T===n.RGBA){let Ve=we?Za:Mt.getTransfer(re);q===n.FLOAT&&(oe=n.RGBA32F),q===n.HALF_FLOAT&&(oe=n.RGBA16F),q===n.UNSIGNED_BYTE&&(oe=Ve===Pt?n.SRGB8_ALPHA8:n.RGBA8),q===n.UNSIGNED_SHORT_4_4_4_4&&(oe=n.RGBA4),q===n.UNSIGNED_SHORT_5_5_5_1&&(oe=n.RGB5_A1)}return(oe===n.R16F||oe===n.R32F||oe===n.RG16F||oe===n.RG32F||oe===n.RGBA16F||oe===n.RGBA32F)&&e.get("EXT_color_buffer_float"),oe}function M(P,T){let q;return P?T===null||T===_i||T===ga?q=n.DEPTH24_STENCIL8:T===si?q=n.DEPTH32F_STENCIL8:T===ma&&(q=n.DEPTH24_STENCIL8,at("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===_i||T===ga?q=n.DEPTH_COMPONENT24:T===si?q=n.DEPTH_COMPONENT32F:T===ma&&(q=n.DEPTH_COMPONENT16),q}function _(P,T){return g(P)===!0||P.isFramebufferTexture&&P.minFilter!==un&&P.minFilter!==Yt?Math.log2(Math.max(T.width,T.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?T.mipmaps.length:1}function A(P){let T=P.target;T.removeEventListener("dispose",A),I(T),T.isVideoTexture&&d.delete(T)}function C(P){let T=P.target;T.removeEventListener("dispose",C),S(T)}function I(P){let T=i.get(P);if(T.__webglInit===void 0)return;let q=P.source,re=f.get(q);if(re){let we=re[T.__cacheKey];we.usedTimes--,we.usedTimes===0&&b(P),Object.keys(re).length===0&&f.delete(q)}i.remove(P)}function b(P){let T=i.get(P);n.deleteTexture(T.__webglTexture);let q=P.source,re=f.get(q);delete re[T.__cacheKey],a.memory.textures--}function S(P){let T=i.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),i.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let re=0;re<6;re++){if(Array.isArray(T.__webglFramebuffer[re]))for(let we=0;we<T.__webglFramebuffer[re].length;we++)n.deleteFramebuffer(T.__webglFramebuffer[re][we]);else n.deleteFramebuffer(T.__webglFramebuffer[re]);T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer[re])}else{if(Array.isArray(T.__webglFramebuffer))for(let re=0;re<T.__webglFramebuffer.length;re++)n.deleteFramebuffer(T.__webglFramebuffer[re]);else n.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&n.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&n.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let re=0;re<T.__webglColorRenderbuffer.length;re++)T.__webglColorRenderbuffer[re]&&n.deleteRenderbuffer(T.__webglColorRenderbuffer[re]);T.__webglDepthRenderbuffer&&n.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let q=P.textures;for(let re=0,we=q.length;re<we;re++){let oe=i.get(q[re]);oe.__webglTexture&&(n.deleteTexture(oe.__webglTexture),a.memory.textures--),i.remove(q[re])}i.remove(P)}let k=0;function U(){k=0}function E(){let P=k;return P>=s.maxTextures&&at("WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),k+=1,P}function R(P){let T=[];return T.push(P.wrapS),T.push(P.wrapT),T.push(P.wrapR||0),T.push(P.magFilter),T.push(P.minFilter),T.push(P.anisotropy),T.push(P.internalFormat),T.push(P.format),T.push(P.type),T.push(P.generateMipmaps),T.push(P.premultiplyAlpha),T.push(P.flipY),T.push(P.unpackAlignment),T.push(P.colorSpace),T.join()}function O(P,T){let q=i.get(P);if(P.isVideoTexture&&Ne(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&q.__version!==P.version){let re=P.image;if(re===null)at("WebGLRenderer: Texture marked for update but no image data found.");else if(re.complete===!1)at("WebGLRenderer: Texture marked for update but image is incomplete");else{ee(q,P,T);return}}else P.isExternalTexture&&(q.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,q.__webglTexture,n.TEXTURE0+T)}function D(P,T){let q=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){ee(q,P,T);return}else P.isExternalTexture&&(q.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,q.__webglTexture,n.TEXTURE0+T)}function N(P,T){let q=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&q.__version!==P.version){ee(q,P,T);return}t.bindTexture(n.TEXTURE_3D,q.__webglTexture,n.TEXTURE0+T)}function B(P,T){let q=i.get(P);if(P.isCubeDepthTexture!==!0&&P.version>0&&q.__version!==P.version){ue(q,P,T);return}t.bindTexture(n.TEXTURE_CUBE_MAP,q.__webglTexture,n.TEXTURE0+T)}let z={[ti]:n.REPEAT,[ei]:n.CLAMP_TO_EDGE,[Al]:n.MIRRORED_REPEAT},G={[un]:n.NEAREST,[Fu]:n.NEAREST_MIPMAP_NEAREST,[Ao]:n.NEAREST_MIPMAP_LINEAR,[Yt]:n.LINEAR,[pc]:n.LINEAR_MIPMAP_NEAREST,[Bi]:n.LINEAR_MIPMAP_LINEAR},V={[Bu]:n.NEVER,[Wu]:n.ALWAYS,[Hu]:n.LESS,[Kc]:n.LEQUAL,[Vu]:n.EQUAL,[Qc]:n.GEQUAL,[Gu]:n.GREATER,[$u]:n.NOTEQUAL};function xe(P,T){if(T.type===si&&e.has("OES_texture_float_linear")===!1&&(T.magFilter===Yt||T.magFilter===pc||T.magFilter===Ao||T.magFilter===Bi||T.minFilter===Yt||T.minFilter===pc||T.minFilter===Ao||T.minFilter===Bi)&&at("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(P,n.TEXTURE_WRAP_S,z[T.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,z[T.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,z[T.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,G[T.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,G[T.minFilter]),T.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,V[T.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===un||T.minFilter!==Ao&&T.minFilter!==Bi||T.type===si&&e.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let q=e.get("EXT_texture_filter_anisotropic");n.texParameterf(P,q.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function ce(P,T){let q=!1;P.__webglInit===void 0&&(P.__webglInit=!0,T.addEventListener("dispose",A));let re=T.source,we=f.get(re);we===void 0&&(we={},f.set(re,we));let oe=R(T);if(oe!==P.__cacheKey){we[oe]===void 0&&(we[oe]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,q=!0),we[oe].usedTimes++;let Ve=we[P.__cacheKey];Ve!==void 0&&(we[P.__cacheKey].usedTimes--,Ve.usedTimes===0&&b(T)),P.__cacheKey=oe,P.__webglTexture=we[oe].texture}return q}function fe(P,T,q){return Math.floor(Math.floor(P/q)/T)}function Fe(P,T,q,re){let oe=P.updateRanges;if(oe.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,T.width,T.height,q,re,T.data);else{oe.sort((Ae,ze)=>Ae.start-ze.start);let Ve=0;for(let Ae=1;Ae<oe.length;Ae++){let ze=oe[Ve],Ze=oe[Ae],Ye=ze.start+ze.count,Ue=fe(Ze.start,T.width,4),it=fe(ze.start,T.width,4);Ze.start<=Ye+1&&Ue===it&&fe(Ze.start+Ze.count-1,T.width,4)===Ue?ze.count=Math.max(ze.count,Ze.start+Ze.count-ze.start):(++Ve,oe[Ve]=Ze)}oe.length=Ve+1;let De=n.getParameter(n.UNPACK_ROW_LENGTH),Xe=n.getParameter(n.UNPACK_SKIP_PIXELS),rt=n.getParameter(n.UNPACK_SKIP_ROWS);n.pixelStorei(n.UNPACK_ROW_LENGTH,T.width);for(let Ae=0,ze=oe.length;Ae<ze;Ae++){let Ze=oe[Ae],Ye=Math.floor(Ze.start/4),Ue=Math.ceil(Ze.count/4),it=Ye%T.width,X=Math.floor(Ye/T.width),Ge=Ue,Re=1;n.pixelStorei(n.UNPACK_SKIP_PIXELS,it),n.pixelStorei(n.UNPACK_SKIP_ROWS,X),t.texSubImage2D(n.TEXTURE_2D,0,it,X,Ge,Re,q,re,T.data)}P.clearUpdateRanges(),n.pixelStorei(n.UNPACK_ROW_LENGTH,De),n.pixelStorei(n.UNPACK_SKIP_PIXELS,Xe),n.pixelStorei(n.UNPACK_SKIP_ROWS,rt)}}function ee(P,T,q){let re=n.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(re=n.TEXTURE_2D_ARRAY),T.isData3DTexture&&(re=n.TEXTURE_3D);let we=ce(P,T),oe=T.source;t.bindTexture(re,P.__webglTexture,n.TEXTURE0+q);let Ve=i.get(oe);if(oe.version!==Ve.__version||we===!0){t.activeTexture(n.TEXTURE0+q);let De=Mt.getPrimaries(Mt.workingColorSpace),Xe=T.colorSpace===ds?null:Mt.getPrimaries(T.colorSpace),rt=T.colorSpace===ds||De===Xe?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,rt);let Ae=v(T.image,!1,s.maxTextureSize);Ae=J(T,Ae);let ze=r.convert(T.format,T.colorSpace),Ze=r.convert(T.type),Ye=y(T.internalFormat,ze,Ze,T.colorSpace,T.isVideoTexture);xe(re,T);let Ue,it=T.mipmaps,X=T.isVideoTexture!==!0,Ge=Ve.__version===void 0||we===!0,Re=oe.dataReady,qe=_(T,Ae);if(T.isDepthTexture)Ye=M(T.format===Ps,T.type),Ge&&(X?t.texStorage2D(n.TEXTURE_2D,1,Ye,Ae.width,Ae.height):t.texImage2D(n.TEXTURE_2D,0,Ye,Ae.width,Ae.height,0,ze,Ze,null));else if(T.isDataTexture)if(it.length>0){X&&Ge&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,it[0].width,it[0].height);for(let ge=0,ae=it.length;ge<ae;ge++)Ue=it[ge],X?Re&&t.texSubImage2D(n.TEXTURE_2D,ge,0,0,Ue.width,Ue.height,ze,Ze,Ue.data):t.texImage2D(n.TEXTURE_2D,ge,Ye,Ue.width,Ue.height,0,ze,Ze,Ue.data);T.generateMipmaps=!1}else X?(Ge&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,Ae.width,Ae.height),Re&&Fe(T,Ae,ze,Ze)):t.texImage2D(n.TEXTURE_2D,0,Ye,Ae.width,Ae.height,0,ze,Ze,Ae.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){X&&Ge&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Ye,it[0].width,it[0].height,Ae.depth);for(let ge=0,ae=it.length;ge<ae;ge++)if(Ue=it[ge],T.format!==ri)if(ze!==null)if(X){if(Re)if(T.layerUpdates.size>0){let Ce=of(Ue.width,Ue.height,T.format,T.type);for(let tt of T.layerUpdates){let xt=Ue.data.subarray(tt*Ce/Ue.data.BYTES_PER_ELEMENT,(tt+1)*Ce/Ue.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ge,0,0,tt,Ue.width,Ue.height,1,ze,xt)}T.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ge,0,0,0,Ue.width,Ue.height,Ae.depth,ze,Ue.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ge,Ye,Ue.width,Ue.height,Ae.depth,0,Ue.data,0,0);else at("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else X?Re&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ge,0,0,0,Ue.width,Ue.height,Ae.depth,ze,Ze,Ue.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ge,Ye,Ue.width,Ue.height,Ae.depth,0,ze,Ze,Ue.data)}else{X&&Ge&&t.texStorage2D(n.TEXTURE_2D,qe,Ye,it[0].width,it[0].height);for(let ge=0,ae=it.length;ge<ae;ge++)Ue=it[ge],T.format!==ri?ze!==null?X?Re&&t.compressedTexSubImage2D(n.TEXTURE_2D,ge,0,0,Ue.width,Ue.height,ze,Ue.data):t.compressedTexImage2D(n.TEXTURE_2D,ge,Ye,Ue.width,Ue.height,0,Ue.data):at("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):X?Re&&t.texSubImage2D(n.TEXTURE_2D,ge,0,0,Ue.width,Ue.height,ze,Ze,Ue.data):t.texImage2D(n.TEXTURE_2D,ge,Ye,Ue.width,Ue.height,0,ze,Ze,Ue.data)}else if(T.isDataArrayTexture)if(X){if(Ge&&t.texStorage3D(n.TEXTURE_2D_ARRAY,qe,Ye,Ae.width,Ae.height,Ae.depth),Re)if(T.layerUpdates.size>0){let ge=of(Ae.width,Ae.height,T.format,T.type);for(let ae of T.layerUpdates){let Ce=Ae.data.subarray(ae*ge/Ae.data.BYTES_PER_ELEMENT,(ae+1)*ge/Ae.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ae,Ae.width,Ae.height,1,ze,Ze,Ce)}T.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,Ae.width,Ae.height,Ae.depth,ze,Ze,Ae.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Ye,Ae.width,Ae.height,Ae.depth,0,ze,Ze,Ae.data);else if(T.isData3DTexture)X?(Ge&&t.texStorage3D(n.TEXTURE_3D,qe,Ye,Ae.width,Ae.height,Ae.depth),Re&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,Ae.width,Ae.height,Ae.depth,ze,Ze,Ae.data)):t.texImage3D(n.TEXTURE_3D,0,Ye,Ae.width,Ae.height,Ae.depth,0,ze,Ze,Ae.data);else if(T.isFramebufferTexture){if(Ge)if(X)t.texStorage2D(n.TEXTURE_2D,qe,Ye,Ae.width,Ae.height);else{let ge=Ae.width,ae=Ae.height;for(let Ce=0;Ce<qe;Ce++)t.texImage2D(n.TEXTURE_2D,Ce,Ye,ge,ae,0,ze,Ze,null),ge>>=1,ae>>=1}}else if(it.length>0){if(X&&Ge){let ge=ie(it[0]);t.texStorage2D(n.TEXTURE_2D,qe,Ye,ge.width,ge.height)}for(let ge=0,ae=it.length;ge<ae;ge++)Ue=it[ge],X?Re&&t.texSubImage2D(n.TEXTURE_2D,ge,0,0,ze,Ze,Ue):t.texImage2D(n.TEXTURE_2D,ge,Ye,ze,Ze,Ue);T.generateMipmaps=!1}else if(X){if(Ge){let ge=ie(Ae);t.texStorage2D(n.TEXTURE_2D,qe,Ye,ge.width,ge.height)}Re&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ze,Ze,Ae)}else t.texImage2D(n.TEXTURE_2D,0,Ye,ze,Ze,Ae);g(T)&&u(re),Ve.__version=oe.version,T.onUpdate&&T.onUpdate(T)}P.__version=T.version}function ue(P,T,q){if(T.image.length!==6)return;let re=ce(P,T),we=T.source;t.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+q);let oe=i.get(we);if(we.version!==oe.__version||re===!0){t.activeTexture(n.TEXTURE0+q);let Ve=Mt.getPrimaries(Mt.workingColorSpace),De=T.colorSpace===ds?null:Mt.getPrimaries(T.colorSpace),Xe=T.colorSpace===ds||Ve===De?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,T.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,T.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xe);let rt=T.isCompressedTexture||T.image[0].isCompressedTexture,Ae=T.image[0]&&T.image[0].isDataTexture,ze=[];for(let ae=0;ae<6;ae++)!rt&&!Ae?ze[ae]=v(T.image[ae],!0,s.maxCubemapSize):ze[ae]=Ae?T.image[ae].image:T.image[ae],ze[ae]=J(T,ze[ae]);let Ze=ze[0],Ye=r.convert(T.format,T.colorSpace),Ue=r.convert(T.type),it=y(T.internalFormat,Ye,Ue,T.colorSpace),X=T.isVideoTexture!==!0,Ge=oe.__version===void 0||re===!0,Re=we.dataReady,qe=_(T,Ze);xe(n.TEXTURE_CUBE_MAP,T);let ge;if(rt){X&&Ge&&t.texStorage2D(n.TEXTURE_CUBE_MAP,qe,it,Ze.width,Ze.height);for(let ae=0;ae<6;ae++){ge=ze[ae].mipmaps;for(let Ce=0;Ce<ge.length;Ce++){let tt=ge[Ce];T.format!==ri?Ye!==null?X?Re&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce,0,0,tt.width,tt.height,Ye,tt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce,it,tt.width,tt.height,0,tt.data):at("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):X?Re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce,0,0,tt.width,tt.height,Ye,Ue,tt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce,it,tt.width,tt.height,0,Ye,Ue,tt.data)}}}else{if(ge=T.mipmaps,X&&Ge){ge.length>0&&qe++;let ae=ie(ze[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,qe,it,ae.width,ae.height)}for(let ae=0;ae<6;ae++)if(Ae){X?Re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,0,0,ze[ae].width,ze[ae].height,Ye,Ue,ze[ae].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,it,ze[ae].width,ze[ae].height,0,Ye,Ue,ze[ae].data);for(let Ce=0;Ce<ge.length;Ce++){let xt=ge[Ce].image[ae].image;X?Re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce+1,0,0,xt.width,xt.height,Ye,Ue,xt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce+1,it,xt.width,xt.height,0,Ye,Ue,xt.data)}}else{X?Re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,0,0,Ye,Ue,ze[ae]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,0,it,Ye,Ue,ze[ae]);for(let Ce=0;Ce<ge.length;Ce++){let tt=ge[Ce];X?Re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce+1,0,0,Ye,Ue,tt.image[ae]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ae,Ce+1,it,Ye,Ue,tt.image[ae])}}}g(T)&&u(n.TEXTURE_CUBE_MAP),oe.__version=we.version,T.onUpdate&&T.onUpdate(T)}P.__version=T.version}function Z(P,T,q,re,we,oe){let Ve=r.convert(q.format,q.colorSpace),De=r.convert(q.type),Xe=y(q.internalFormat,Ve,De,q.colorSpace),rt=i.get(T),Ae=i.get(q);if(Ae.__renderTarget=T,!rt.__hasExternalTextures){let ze=Math.max(1,T.width>>oe),Ze=Math.max(1,T.height>>oe);we===n.TEXTURE_3D||we===n.TEXTURE_2D_ARRAY?t.texImage3D(we,oe,Xe,ze,Ze,T.depth,0,Ve,De,null):t.texImage2D(we,oe,Xe,ze,Ze,0,Ve,De,null)}t.bindFramebuffer(n.FRAMEBUFFER,P),We(T)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,we,Ae.__webglTexture,0,F(T)):(we===n.TEXTURE_2D||we>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&we<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,re,we,Ae.__webglTexture,oe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function pe(P,T,q){if(n.bindRenderbuffer(n.RENDERBUFFER,P),T.depthBuffer){let re=T.depthTexture,we=re&&re.isDepthTexture?re.type:null,oe=M(T.stencilBuffer,we),Ve=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;We(T)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,F(T),oe,T.width,T.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,F(T),oe,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,oe,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Ve,n.RENDERBUFFER,P)}else{let re=T.textures;for(let we=0;we<re.length;we++){let oe=re[we],Ve=r.convert(oe.format,oe.colorSpace),De=r.convert(oe.type),Xe=y(oe.internalFormat,Ve,De,oe.colorSpace);We(T)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,F(T),Xe,T.width,T.height):q?n.renderbufferStorageMultisample(n.RENDERBUFFER,F(T),Xe,T.width,T.height):n.renderbufferStorage(n.RENDERBUFFER,Xe,T.width,T.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Me(P,T,q){let re=T.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,P),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let we=i.get(T.depthTexture);if(we.__renderTarget=T,(!we.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),re){if(we.__webglInit===void 0&&(we.__webglInit=!0,T.depthTexture.addEventListener("dispose",A)),we.__webglTexture===void 0){we.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,we.__webglTexture),xe(n.TEXTURE_CUBE_MAP,T.depthTexture);let rt=r.convert(T.depthTexture.format),Ae=r.convert(T.depthTexture.type),ze;T.depthTexture.format===Ii?ze=n.DEPTH_COMPONENT24:T.depthTexture.format===Ps&&(ze=n.DEPTH24_STENCIL8);for(let Ze=0;Ze<6;Ze++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ze,0,ze,T.width,T.height,0,rt,Ae,null)}}else O(T.depthTexture,0);let oe=we.__webglTexture,Ve=F(T),De=re?n.TEXTURE_CUBE_MAP_POSITIVE_X+q:n.TEXTURE_2D,Xe=T.depthTexture.format===Ps?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(T.depthTexture.format===Ii)We(T)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Xe,De,oe,0,Ve):n.framebufferTexture2D(n.FRAMEBUFFER,Xe,De,oe,0);else if(T.depthTexture.format===Ps)We(T)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,Xe,De,oe,0,Ve):n.framebufferTexture2D(n.FRAMEBUFFER,Xe,De,oe,0);else throw new Error("Unknown depthTexture format")}function Le(P){let T=i.get(P),q=P.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==P.depthTexture){let re=P.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),re){let we=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,re.removeEventListener("dispose",we)};re.addEventListener("dispose",we),T.__depthDisposeCallback=we}T.__boundDepthTexture=re}if(P.depthTexture&&!T.__autoAllocateDepthBuffer)if(q)for(let re=0;re<6;re++)Me(T.__webglFramebuffer[re],P,re);else{let re=P.texture.mipmaps;re&&re.length>0?Me(T.__webglFramebuffer[0],P,0):Me(T.__webglFramebuffer,P,0)}else if(q){T.__webglDepthbuffer=[];for(let re=0;re<6;re++)if(t.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[re]),T.__webglDepthbuffer[re]===void 0)T.__webglDepthbuffer[re]=n.createRenderbuffer(),pe(T.__webglDepthbuffer[re],P,!1);else{let we=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=T.__webglDepthbuffer[re];n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,oe)}}else{let re=P.texture.mipmaps;if(re&&re.length>0?t.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=n.createRenderbuffer(),pe(T.__webglDepthbuffer,P,!1);else{let we=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=T.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,we,n.RENDERBUFFER,oe)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ye(P,T,q){let re=i.get(P);T!==void 0&&Z(re.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),q!==void 0&&Le(P)}function Te(P){let T=P.texture,q=i.get(P),re=i.get(T);P.addEventListener("dispose",C);let we=P.textures,oe=P.isWebGLCubeRenderTarget===!0,Ve=we.length>1;if(Ve||(re.__webglTexture===void 0&&(re.__webglTexture=n.createTexture()),re.__version=T.version,a.memory.textures++),oe){q.__webglFramebuffer=[];for(let De=0;De<6;De++)if(T.mipmaps&&T.mipmaps.length>0){q.__webglFramebuffer[De]=[];for(let Xe=0;Xe<T.mipmaps.length;Xe++)q.__webglFramebuffer[De][Xe]=n.createFramebuffer()}else q.__webglFramebuffer[De]=n.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){q.__webglFramebuffer=[];for(let De=0;De<T.mipmaps.length;De++)q.__webglFramebuffer[De]=n.createFramebuffer()}else q.__webglFramebuffer=n.createFramebuffer();if(Ve)for(let De=0,Xe=we.length;De<Xe;De++){let rt=i.get(we[De]);rt.__webglTexture===void 0&&(rt.__webglTexture=n.createTexture(),a.memory.textures++)}if(P.samples>0&&We(P)===!1){q.__webglMultisampledFramebuffer=n.createFramebuffer(),q.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let De=0;De<we.length;De++){let Xe=we[De];q.__webglColorRenderbuffer[De]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,q.__webglColorRenderbuffer[De]);let rt=r.convert(Xe.format,Xe.colorSpace),Ae=r.convert(Xe.type),ze=y(Xe.internalFormat,rt,Ae,Xe.colorSpace,P.isXRRenderTarget===!0),Ze=F(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ze,ze,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+De,n.RENDERBUFFER,q.__webglColorRenderbuffer[De])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(q.__webglDepthRenderbuffer=n.createRenderbuffer(),pe(q.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(oe){t.bindTexture(n.TEXTURE_CUBE_MAP,re.__webglTexture),xe(n.TEXTURE_CUBE_MAP,T);for(let De=0;De<6;De++)if(T.mipmaps&&T.mipmaps.length>0)for(let Xe=0;Xe<T.mipmaps.length;Xe++)Z(q.__webglFramebuffer[De][Xe],P,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+De,Xe);else Z(q.__webglFramebuffer[De],P,T,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+De,0);g(T)&&u(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(Ve){for(let De=0,Xe=we.length;De<Xe;De++){let rt=we[De],Ae=i.get(rt),ze=n.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ze=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ze,Ae.__webglTexture),xe(ze,rt),Z(q.__webglFramebuffer,P,rt,n.COLOR_ATTACHMENT0+De,ze,0),g(rt)&&u(ze)}t.unbindTexture()}else{let De=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(De=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(De,re.__webglTexture),xe(De,T),T.mipmaps&&T.mipmaps.length>0)for(let Xe=0;Xe<T.mipmaps.length;Xe++)Z(q.__webglFramebuffer[Xe],P,T,n.COLOR_ATTACHMENT0,De,Xe);else Z(q.__webglFramebuffer,P,T,n.COLOR_ATTACHMENT0,De,0);g(T)&&u(De),t.unbindTexture()}P.depthBuffer&&Le(P)}function K(P){let T=P.textures;for(let q=0,re=T.length;q<re;q++){let we=T[q];if(g(we)){let oe=x(P),Ve=i.get(we).__webglTexture;t.bindTexture(oe,Ve),u(oe),t.unbindTexture()}}}let ve=[],me=[];function Pe(P){if(P.samples>0){if(We(P)===!1){let T=P.textures,q=P.width,re=P.height,we=n.COLOR_BUFFER_BIT,oe=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Ve=i.get(P),De=T.length>1;if(De)for(let rt=0;rt<T.length;rt++)t.bindFramebuffer(n.FRAMEBUFFER,Ve.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+rt,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,Ve.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+rt,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,Ve.__webglMultisampledFramebuffer);let Xe=P.texture.mipmaps;Xe&&Xe.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ve.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ve.__webglFramebuffer);for(let rt=0;rt<T.length;rt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(we|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(we|=n.STENCIL_BUFFER_BIT)),De){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Ve.__webglColorRenderbuffer[rt]);let Ae=i.get(T[rt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Ae,0)}n.blitFramebuffer(0,0,q,re,0,0,q,re,we,n.NEAREST),l===!0&&(ve.length=0,me.length=0,ve.push(n.COLOR_ATTACHMENT0+rt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(ve.push(oe),me.push(oe),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,me)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,ve))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),De)for(let rt=0;rt<T.length;rt++){t.bindFramebuffer(n.FRAMEBUFFER,Ve.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+rt,n.RENDERBUFFER,Ve.__webglColorRenderbuffer[rt]);let Ae=i.get(T[rt]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,Ve.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+rt,n.TEXTURE_2D,Ae,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ve.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&l){let T=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[T])}}}function F(P){return Math.min(s.maxSamples,P.samples)}function We(P){let T=i.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Ne(P){let T=a.render.frame;d.get(P)!==T&&(d.set(P,T),P.update())}function J(P,T){let q=P.colorSpace,re=P.format,we=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||q!==ar&&q!==ds&&(Mt.getTransfer(q)===Pt?(re!==ri||we!==On)&&at("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ot("WebGLTextures: Unsupported texture color space:",q)),T}function ie(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=E,this.resetTextureUnits=U,this.setTexture2D=O,this.setTexture2DArray=D,this.setTexture3D=N,this.setTextureCube=B,this.rebindTextures=ye,this.setupRenderTarget=Te,this.updateRenderTargetMipmap=K,this.updateMultisampleRenderTarget=Pe,this.setupDepthRenderbuffer=Le,this.setupFrameBufferTexture=Z,this.useMultisampledRTT=We,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function Ew(n,e){function t(i,s=ds){let r,a=Mt.getTransfer(s);if(i===On)return n.UNSIGNED_BYTE;if(i===mc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===gc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===qh)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Xh)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===$h)return n.BYTE;if(i===Wh)return n.SHORT;if(i===ma)return n.UNSIGNED_SHORT;if(i===uc)return n.INT;if(i===_i)return n.UNSIGNED_INT;if(i===si)return n.FLOAT;if(i===Hi)return n.HALF_FLOAT;if(i===Yh)return n.ALPHA;if(i===jh)return n.RGB;if(i===ri)return n.RGBA;if(i===Ii)return n.DEPTH_COMPONENT;if(i===Ps)return n.DEPTH_STENCIL;if(i===ks)return n.RED;if(i===xc)return n.RED_INTEGER;if(i===ur)return n.RG;if(i===vc)return n.RG_INTEGER;if(i===bc)return n.RGBA_INTEGER;if(i===Ro||i===Co||i===Io||i===Po)if(a===Pt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Ro)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Co)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Io)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Po)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Ro)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Co)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Io)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Po)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===yc||i===wc||i===_c||i===Mc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===yc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===wc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===_c)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Mc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Sc||i===Ec||i===Tc||i===Ac||i===Rc||i===Cc||i===Ic)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Sc||i===Ec)return a===Pt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Tc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Ac)return r.COMPRESSED_R11_EAC;if(i===Rc)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Cc)return r.COMPRESSED_RG11_EAC;if(i===Ic)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Pc||i===kc||i===Lc||i===Dc||i===Nc||i===Oc||i===Fc||i===Uc||i===zc||i===Bc||i===Hc||i===Vc||i===Gc||i===$c)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Pc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===kc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Lc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Dc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Nc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Oc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Fc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Uc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===zc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Bc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Hc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Vc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Gc)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===$c)return a===Pt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Wc||i===qc||i===Xc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Wc)return a===Pt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===qc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Xc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Yc||i===jc||i===Zc||i===Jc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Yc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===jc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Zc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Jc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ga?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var Tw=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Aw=`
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

}`,wf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new co(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new jt({vertexShader:Tw,fragmentShader:Aw,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new gt(new vi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},_f=class extends ls{constructor(e,t){super();let i=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,d=null,h=null,f=null,p=null,m=null,v=typeof XRWebGLBinding<"u",g=new wf,u={},x=t.getContextAttributes(),y=null,M=null,_=[],A=[],C=new Oe,I=null,b=new Xt;b.viewport=new qt;let S=new Xt;S.viewport=new qt;let k=[b,S],U=new ec,E=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ee){let ue=_[ee];return ue===void 0&&(ue=new sa,_[ee]=ue),ue.getTargetRaySpace()},this.getControllerGrip=function(ee){let ue=_[ee];return ue===void 0&&(ue=new sa,_[ee]=ue),ue.getGripSpace()},this.getHand=function(ee){let ue=_[ee];return ue===void 0&&(ue=new sa,_[ee]=ue),ue.getHandSpace()};function O(ee){let ue=A.indexOf(ee.inputSource);if(ue===-1)return;let Z=_[ue];Z!==void 0&&(Z.update(ee.inputSource,ee.frame,c||a),Z.dispatchEvent({type:ee.type,data:ee.inputSource}))}function D(){s.removeEventListener("select",O),s.removeEventListener("selectstart",O),s.removeEventListener("selectend",O),s.removeEventListener("squeeze",O),s.removeEventListener("squeezestart",O),s.removeEventListener("squeezeend",O),s.removeEventListener("end",D),s.removeEventListener("inputsourceschange",N);for(let ee=0;ee<_.length;ee++){let ue=A[ee];ue!==null&&(A[ee]=null,_[ee].disconnect(ue))}E=null,R=null,g.reset();for(let ee in u)delete u[ee];e.setRenderTarget(y),p=null,f=null,h=null,s=null,M=null,Fe.stop(),i.isPresenting=!1,e.setPixelRatio(I),e.setSize(C.width,C.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ee){r=ee,i.isPresenting===!0&&at("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ee){o=ee,i.isPresenting===!0&&at("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(ee){c=ee},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return h===null&&v&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(ee){if(s=ee,s!==null){if(y=e.getRenderTarget(),s.addEventListener("select",O),s.addEventListener("selectstart",O),s.addEventListener("selectend",O),s.addEventListener("squeeze",O),s.addEventListener("squeezestart",O),s.addEventListener("squeezeend",O),s.addEventListener("end",D),s.addEventListener("inputsourceschange",N),x.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(C),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let Z=null,pe=null,Me=null;x.depth&&(Me=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Z=x.stencil?Ps:Ii,pe=x.stencil?ga:_i);let Le={colorFormat:t.RGBA8,depthFormat:Me,scaleFactor:r};h=this.getBinding(),f=h.createProjectionLayer(Le),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),M=new Vn(f.textureWidth,f.textureHeight,{format:ri,type:On,depthTexture:new Es(f.textureWidth,f.textureHeight,pe,void 0,void 0,void 0,void 0,void 0,void 0,Z),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let Z={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,t,Z),s.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new Vn(p.framebufferWidth,p.framebufferHeight,{format:ri,type:On,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Fe.setContext(s),Fe.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function N(ee){for(let ue=0;ue<ee.removed.length;ue++){let Z=ee.removed[ue],pe=A.indexOf(Z);pe>=0&&(A[pe]=null,_[pe].disconnect(Z))}for(let ue=0;ue<ee.added.length;ue++){let Z=ee.added[ue],pe=A.indexOf(Z);if(pe===-1){for(let Le=0;Le<_.length;Le++)if(Le>=A.length){A.push(Z),pe=Le;break}else if(A[Le]===null){A[Le]=Z,pe=Le;break}if(pe===-1)break}let Me=_[pe];Me&&Me.connect(Z)}}let B=new W,z=new W;function G(ee,ue,Z){B.setFromMatrixPosition(ue.matrixWorld),z.setFromMatrixPosition(Z.matrixWorld);let pe=B.distanceTo(z),Me=ue.projectionMatrix.elements,Le=Z.projectionMatrix.elements,ye=Me[14]/(Me[10]-1),Te=Me[14]/(Me[10]+1),K=(Me[9]+1)/Me[5],ve=(Me[9]-1)/Me[5],me=(Me[8]-1)/Me[0],Pe=(Le[8]+1)/Le[0],F=ye*me,We=ye*Pe,Ne=pe/(-me+Pe),J=Ne*-me;if(ue.matrixWorld.decompose(ee.position,ee.quaternion,ee.scale),ee.translateX(J),ee.translateZ(Ne),ee.matrixWorld.compose(ee.position,ee.quaternion,ee.scale),ee.matrixWorldInverse.copy(ee.matrixWorld).invert(),Me[10]===-1)ee.projectionMatrix.copy(ue.projectionMatrix),ee.projectionMatrixInverse.copy(ue.projectionMatrixInverse);else{let ie=ye+Ne,P=Te+Ne,T=F-J,q=We+(pe-J),re=K*Te/P*ie,we=ve*Te/P*ie;ee.projectionMatrix.makePerspective(T,q,re,we,ie,P),ee.projectionMatrixInverse.copy(ee.projectionMatrix).invert()}}function V(ee,ue){ue===null?ee.matrixWorld.copy(ee.matrix):ee.matrixWorld.multiplyMatrices(ue.matrixWorld,ee.matrix),ee.matrixWorldInverse.copy(ee.matrixWorld).invert()}this.updateCamera=function(ee){if(s===null)return;let ue=ee.near,Z=ee.far;g.texture!==null&&(g.depthNear>0&&(ue=g.depthNear),g.depthFar>0&&(Z=g.depthFar)),U.near=S.near=b.near=ue,U.far=S.far=b.far=Z,(E!==U.near||R!==U.far)&&(s.updateRenderState({depthNear:U.near,depthFar:U.far}),E=U.near,R=U.far),U.layers.mask=ee.layers.mask|6,b.layers.mask=U.layers.mask&3,S.layers.mask=U.layers.mask&5;let pe=ee.parent,Me=U.cameras;V(U,pe);for(let Le=0;Le<Me.length;Le++)V(Me[Le],pe);Me.length===2?G(U,b,S):U.projectionMatrix.copy(b.projectionMatrix),xe(ee,U,pe)};function xe(ee,ue,Z){Z===null?ee.matrix.copy(ue.matrixWorld):(ee.matrix.copy(Z.matrixWorld),ee.matrix.invert(),ee.matrix.multiply(ue.matrixWorld)),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale),ee.updateMatrixWorld(!0),ee.projectionMatrix.copy(ue.projectionMatrix),ee.projectionMatrixInverse.copy(ue.projectionMatrixInverse),ee.isPerspectiveCamera&&(ee.fov=ta*2*Math.atan(1/ee.projectionMatrix.elements[5]),ee.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(ee){l=ee,f!==null&&(f.fixedFoveation=ee),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=ee)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(U)},this.getCameraTexture=function(ee){return u[ee]};let ce=null;function fe(ee,ue){if(d=ue.getViewerPose(c||a),m=ue,d!==null){let Z=d.views;p!==null&&(e.setRenderTargetFramebuffer(M,p.framebuffer),e.setRenderTarget(M));let pe=!1;Z.length!==U.cameras.length&&(U.cameras.length=0,pe=!0);for(let Te=0;Te<Z.length;Te++){let K=Z[Te],ve=null;if(p!==null)ve=p.getViewport(K);else{let Pe=h.getViewSubImage(f,K);ve=Pe.viewport,Te===0&&(e.setRenderTargetTextures(M,Pe.colorTexture,Pe.depthStencilTexture),e.setRenderTarget(M))}let me=k[Te];me===void 0&&(me=new Xt,me.layers.enable(Te),me.viewport=new qt,k[Te]=me),me.matrix.fromArray(K.transform.matrix),me.matrix.decompose(me.position,me.quaternion,me.scale),me.projectionMatrix.fromArray(K.projectionMatrix),me.projectionMatrixInverse.copy(me.projectionMatrix).invert(),me.viewport.set(ve.x,ve.y,ve.width,ve.height),Te===0&&(U.matrix.copy(me.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),pe===!0&&U.cameras.push(me)}let Me=s.enabledFeatures;if(Me&&Me.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&v){h=i.getBinding();let Te=h.getDepthInformation(Z[0]);Te&&Te.isValid&&Te.texture&&g.init(Te,s.renderState)}if(Me&&Me.includes("camera-access")&&v){e.state.unbindTexture(),h=i.getBinding();for(let Te=0;Te<Z.length;Te++){let K=Z[Te].camera;if(K){let ve=u[K];ve||(ve=new co,u[K]=ve);let me=h.getCameraImage(K);ve.sourceTexture=me}}}}for(let Z=0;Z<_.length;Z++){let pe=A[Z],Me=_[Z];pe!==null&&Me!==void 0&&Me.update(pe,ue,c||a)}ce&&ce(ee,ue),ue.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ue}),m=null}let Fe=new Mm;Fe.setAnimationLoop(fe),this.setAnimationLoop=function(ee){ce=ee},this.dispose=function(){}}},vr=new xi,Rw=new _t;function Cw(n,e){function t(g,u){g.matrixAutoUpdate===!0&&g.updateMatrix(),u.value.copy(g.matrix)}function i(g,u){u.color.getRGB(g.fogColor.value,nf(n)),u.isFog?(g.fogNear.value=u.near,g.fogFar.value=u.far):u.isFogExp2&&(g.fogDensity.value=u.density)}function s(g,u,x,y,M){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(g,u):u.isMeshToonMaterial?(r(g,u),h(g,u)):u.isMeshPhongMaterial?(r(g,u),d(g,u)):u.isMeshStandardMaterial?(r(g,u),f(g,u),u.isMeshPhysicalMaterial&&p(g,u,M)):u.isMeshMatcapMaterial?(r(g,u),m(g,u)):u.isMeshDepthMaterial?r(g,u):u.isMeshDistanceMaterial?(r(g,u),v(g,u)):u.isMeshNormalMaterial?r(g,u):u.isLineBasicMaterial?(a(g,u),u.isLineDashedMaterial&&o(g,u)):u.isPointsMaterial?l(g,u,x,y):u.isSpriteMaterial?c(g,u):u.isShadowMaterial?(g.color.value.copy(u.color),g.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(g,u){g.opacity.value=u.opacity,u.color&&g.diffuse.value.copy(u.color),u.emissive&&g.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(g.map.value=u.map,t(u.map,g.mapTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.bumpMap&&(g.bumpMap.value=u.bumpMap,t(u.bumpMap,g.bumpMapTransform),g.bumpScale.value=u.bumpScale,u.side===wn&&(g.bumpScale.value*=-1)),u.normalMap&&(g.normalMap.value=u.normalMap,t(u.normalMap,g.normalMapTransform),g.normalScale.value.copy(u.normalScale),u.side===wn&&g.normalScale.value.negate()),u.displacementMap&&(g.displacementMap.value=u.displacementMap,t(u.displacementMap,g.displacementMapTransform),g.displacementScale.value=u.displacementScale,g.displacementBias.value=u.displacementBias),u.emissiveMap&&(g.emissiveMap.value=u.emissiveMap,t(u.emissiveMap,g.emissiveMapTransform)),u.specularMap&&(g.specularMap.value=u.specularMap,t(u.specularMap,g.specularMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest);let x=e.get(u),y=x.envMap,M=x.envMapRotation;y&&(g.envMap.value=y,vr.copy(M),vr.x*=-1,vr.y*=-1,vr.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(vr.y*=-1,vr.z*=-1),g.envMapRotation.value.setFromMatrix4(Rw.makeRotationFromEuler(vr)),g.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=u.reflectivity,g.ior.value=u.ior,g.refractionRatio.value=u.refractionRatio),u.lightMap&&(g.lightMap.value=u.lightMap,g.lightMapIntensity.value=u.lightMapIntensity,t(u.lightMap,g.lightMapTransform)),u.aoMap&&(g.aoMap.value=u.aoMap,g.aoMapIntensity.value=u.aoMapIntensity,t(u.aoMap,g.aoMapTransform))}function a(g,u){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,u.map&&(g.map.value=u.map,t(u.map,g.mapTransform))}function o(g,u){g.dashSize.value=u.dashSize,g.totalSize.value=u.dashSize+u.gapSize,g.scale.value=u.scale}function l(g,u,x,y){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,g.size.value=u.size*x,g.scale.value=y*.5,u.map&&(g.map.value=u.map,t(u.map,g.uvTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest)}function c(g,u){g.diffuse.value.copy(u.color),g.opacity.value=u.opacity,g.rotation.value=u.rotation,u.map&&(g.map.value=u.map,t(u.map,g.mapTransform)),u.alphaMap&&(g.alphaMap.value=u.alphaMap,t(u.alphaMap,g.alphaMapTransform)),u.alphaTest>0&&(g.alphaTest.value=u.alphaTest)}function d(g,u){g.specular.value.copy(u.specular),g.shininess.value=Math.max(u.shininess,1e-4)}function h(g,u){u.gradientMap&&(g.gradientMap.value=u.gradientMap)}function f(g,u){g.metalness.value=u.metalness,u.metalnessMap&&(g.metalnessMap.value=u.metalnessMap,t(u.metalnessMap,g.metalnessMapTransform)),g.roughness.value=u.roughness,u.roughnessMap&&(g.roughnessMap.value=u.roughnessMap,t(u.roughnessMap,g.roughnessMapTransform)),u.envMap&&(g.envMapIntensity.value=u.envMapIntensity)}function p(g,u,x){g.ior.value=u.ior,u.sheen>0&&(g.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),g.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(g.sheenColorMap.value=u.sheenColorMap,t(u.sheenColorMap,g.sheenColorMapTransform)),u.sheenRoughnessMap&&(g.sheenRoughnessMap.value=u.sheenRoughnessMap,t(u.sheenRoughnessMap,g.sheenRoughnessMapTransform))),u.clearcoat>0&&(g.clearcoat.value=u.clearcoat,g.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(g.clearcoatMap.value=u.clearcoatMap,t(u.clearcoatMap,g.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,t(u.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(g.clearcoatNormalMap.value=u.clearcoatNormalMap,t(u.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===wn&&g.clearcoatNormalScale.value.negate())),u.dispersion>0&&(g.dispersion.value=u.dispersion),u.iridescence>0&&(g.iridescence.value=u.iridescence,g.iridescenceIOR.value=u.iridescenceIOR,g.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(g.iridescenceMap.value=u.iridescenceMap,t(u.iridescenceMap,g.iridescenceMapTransform)),u.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=u.iridescenceThicknessMap,t(u.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),u.transmission>0&&(g.transmission.value=u.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),u.transmissionMap&&(g.transmissionMap.value=u.transmissionMap,t(u.transmissionMap,g.transmissionMapTransform)),g.thickness.value=u.thickness,u.thicknessMap&&(g.thicknessMap.value=u.thicknessMap,t(u.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=u.attenuationDistance,g.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(g.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(g.anisotropyMap.value=u.anisotropyMap,t(u.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=u.specularIntensity,g.specularColor.value.copy(u.specularColor),u.specularColorMap&&(g.specularColorMap.value=u.specularColorMap,t(u.specularColorMap,g.specularColorMapTransform)),u.specularIntensityMap&&(g.specularIntensityMap.value=u.specularIntensityMap,t(u.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,u){u.matcap&&(g.matcap.value=u.matcap)}function v(g,u){let x=e.get(u).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Iw(n,e,t,i){let s={},r={},a=[],o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(x,y){let M=y.program;i.uniformBlockBinding(x,M)}function c(x,y){let M=s[x.id];M===void 0&&(m(x),M=d(x),s[x.id]=M,x.addEventListener("dispose",g));let _=y.program;i.updateUBOMapping(x,_);let A=e.render.frame;r[x.id]!==A&&(f(x),r[x.id]=A)}function d(x){let y=h();x.__bindingPointIndex=y;let M=n.createBuffer(),_=x.__size,A=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,M),n.bufferData(n.UNIFORM_BUFFER,_,A),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,y,M),M}function h(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return ot("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(x){let y=s[x.id],M=x.uniforms,_=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,y);for(let A=0,C=M.length;A<C;A++){let I=Array.isArray(M[A])?M[A]:[M[A]];for(let b=0,S=I.length;b<S;b++){let k=I[b];if(p(k,A,b,_)===!0){let U=k.__offset,E=Array.isArray(k.value)?k.value:[k.value],R=0;for(let O=0;O<E.length;O++){let D=E[O],N=v(D);typeof D=="number"||typeof D=="boolean"?(k.__data[0]=D,n.bufferSubData(n.UNIFORM_BUFFER,U+R,k.__data)):D.isMatrix3?(k.__data[0]=D.elements[0],k.__data[1]=D.elements[1],k.__data[2]=D.elements[2],k.__data[3]=0,k.__data[4]=D.elements[3],k.__data[5]=D.elements[4],k.__data[6]=D.elements[5],k.__data[7]=0,k.__data[8]=D.elements[6],k.__data[9]=D.elements[7],k.__data[10]=D.elements[8],k.__data[11]=0):(D.toArray(k.__data,R),R+=N.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,U,k.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(x,y,M,_){let A=x.value,C=y+"_"+M;if(_[C]===void 0)return typeof A=="number"||typeof A=="boolean"?_[C]=A:_[C]=A.clone(),!0;{let I=_[C];if(typeof A=="number"||typeof A=="boolean"){if(I!==A)return _[C]=A,!0}else if(I.equals(A)===!1)return I.copy(A),!0}return!1}function m(x){let y=x.uniforms,M=0,_=16;for(let C=0,I=y.length;C<I;C++){let b=Array.isArray(y[C])?y[C]:[y[C]];for(let S=0,k=b.length;S<k;S++){let U=b[S],E=Array.isArray(U.value)?U.value:[U.value];for(let R=0,O=E.length;R<O;R++){let D=E[R],N=v(D),B=M%_,z=B%N.boundary,G=B+z;M+=z,G!==0&&_-G<N.storage&&(M+=_-G),U.__data=new Float32Array(N.storage/Float32Array.BYTES_PER_ELEMENT),U.__offset=M,M+=N.storage}}}let A=M%_;return A>0&&(M+=_-A),x.__size=M,x.__cache={},this}function v(x){let y={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(y.boundary=4,y.storage=4):x.isVector2?(y.boundary=8,y.storage=8):x.isVector3||x.isColor?(y.boundary=16,y.storage=12):x.isVector4?(y.boundary=16,y.storage=16):x.isMatrix3?(y.boundary=48,y.storage=48):x.isMatrix4?(y.boundary=64,y.storage=64):x.isTexture?at("WebGLRenderer: Texture samplers can not be part of an uniforms group."):at("WebGLRenderer: Unsupported uniform value type.",x),y}function g(x){let y=x.target;y.removeEventListener("dispose",g);let M=a.indexOf(y.__bindingPointIndex);a.splice(M,1),n.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function u(){for(let x in s)n.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}var Pw=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Vi=null;function kw(){return Vi===null&&(Vi=new Oi(Pw,16,16,ur,Hi),Vi.name="DFG_LUT",Vi.minFilter=Yt,Vi.magFilter=Yt,Vi.wrapS=ei,Vi.wrapT=ei,Vi.generateMipmaps=!1,Vi.needsUpdate=!0),Vi}var Ds=class{constructor(e={}){let{canvas:t=qu(),context:i=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:f=!1,outputBufferType:p=On}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=a;let v=p,g=new Set([bc,vc,xc]),u=new Set([On,_i,ma,ga,mc,gc]),x=new Uint32Array(4),y=new Int32Array(4),M=null,_=null,A=[],C=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=wi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let b=this,S=!1;this._outputColorSpace=Vt;let k=0,U=0,E=null,R=-1,O=null,D=new qt,N=new qt,B=null,z=new pt(0),G=0,V=t.width,xe=t.height,ce=1,fe=null,Fe=null,ee=new qt(0,0,V,xe),ue=new qt(0,0,V,xe),Z=!1,pe=new ra,Me=!1,Le=!1,ye=new _t,Te=new W,K=new qt,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},me=!1;function Pe(){return E===null?ce:1}let F=i;function We(L,Y){return t.getContext(L,Y)}try{let L={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"182"}`),t.addEventListener("webglcontextlost",tt,!1),t.addEventListener("webglcontextrestored",xt,!1),t.addEventListener("webglcontextcreationerror",dt,!1),F===null){let Y="webgl2";if(F=We(Y,L),F===null)throw We(Y)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(L){throw ot("WebGLRenderer: "+L.message),L}let Ne,J,ie,P,T,q,re,we,oe,Ve,De,Xe,rt,Ae,ze,Ze,Ye,Ue,it,X,Ge,Re,qe,ge;function ae(){Ne=new zb(F),Ne.init(),Re=new Ew(F,Ne),J=new Ib(F,Ne,e,Re),ie=new Mw(F,Ne),J.reversedDepthBuffer&&f&&ie.buffers.depth.setReversed(!0),P=new Vb(F),T=new lw,q=new Sw(F,Ne,ie,T,J,Re,P),re=new kb(b),we=new Ub(b),oe=new qx(F),qe=new Rb(F,oe),Ve=new Bb(F,oe,P,qe),De=new $b(F,Ve,oe,P),it=new Gb(F,J,q),Ze=new Pb(T),Xe=new ow(b,re,we,Ne,J,qe,Ze),rt=new Cw(b,T),Ae=new dw,ze=new gw(Ne),Ue=new Ab(b,re,we,ie,De,m,l),Ye=new ww(b,De,J),ge=new Iw(F,P,J,ie),X=new Cb(F,Ne,P),Ge=new Hb(F,Ne,P),P.programs=Xe.programs,b.capabilities=J,b.extensions=Ne,b.properties=T,b.renderLists=Ae,b.shadowMap=Ye,b.state=ie,b.info=P}ae(),v!==On&&(I=new qb(v,t.width,t.height,s,r));let Ce=new _f(b,F);this.xr=Ce,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let L=Ne.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){let L=Ne.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return ce},this.setPixelRatio=function(L){L!==void 0&&(ce=L,this.setSize(V,xe,!1))},this.getSize=function(L){return L.set(V,xe)},this.setSize=function(L,Y,he=!0){if(Ce.isPresenting){at("WebGLRenderer: Can't change size while VR device is presenting.");return}V=L,xe=Y,t.width=Math.floor(L*ce),t.height=Math.floor(Y*ce),he===!0&&(t.style.width=L+"px",t.style.height=Y+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,L,Y)},this.getDrawingBufferSize=function(L){return L.set(V*ce,xe*ce).floor()},this.setDrawingBufferSize=function(L,Y,he){V=L,xe=Y,ce=he,t.width=Math.floor(L*he),t.height=Math.floor(Y*he),this.setViewport(0,0,L,Y)},this.setEffects=function(L){if(v===On){console.error("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(L){for(let Y=0;Y<L.length;Y++)if(L[Y].isOutputPass===!0){console.warn("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(L||[])},this.getCurrentViewport=function(L){return L.copy(D)},this.getViewport=function(L){return L.copy(ee)},this.setViewport=function(L,Y,he,le){L.isVector4?ee.set(L.x,L.y,L.z,L.w):ee.set(L,Y,he,le),ie.viewport(D.copy(ee).multiplyScalar(ce).round())},this.getScissor=function(L){return L.copy(ue)},this.setScissor=function(L,Y,he,le){L.isVector4?ue.set(L.x,L.y,L.z,L.w):ue.set(L,Y,he,le),ie.scissor(N.copy(ue).multiplyScalar(ce).round())},this.getScissorTest=function(){return Z},this.setScissorTest=function(L){ie.setScissorTest(Z=L)},this.setOpaqueSort=function(L){fe=L},this.setTransparentSort=function(L){Fe=L},this.getClearColor=function(L){return L.copy(Ue.getClearColor())},this.setClearColor=function(){Ue.setClearColor(...arguments)},this.getClearAlpha=function(){return Ue.getClearAlpha()},this.setClearAlpha=function(){Ue.setClearAlpha(...arguments)},this.clear=function(L=!0,Y=!0,he=!0){let le=0;if(L){let ne=!1;if(E!==null){let He=E.texture.format;ne=g.has(He)}if(ne){let He=E.texture.type,H=u.has(He),$=Ue.getClearColor(),Q=Ue.getClearAlpha(),se=$.r,be=$.g,Ie=$.b;H?(x[0]=se,x[1]=be,x[2]=Ie,x[3]=Q,F.clearBufferuiv(F.COLOR,0,x)):(y[0]=se,y[1]=be,y[2]=Ie,y[3]=Q,F.clearBufferiv(F.COLOR,0,y))}else le|=F.COLOR_BUFFER_BIT}Y&&(le|=F.DEPTH_BUFFER_BIT),he&&(le|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(le)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",tt,!1),t.removeEventListener("webglcontextrestored",xt,!1),t.removeEventListener("webglcontextcreationerror",dt,!1),Ue.dispose(),Ae.dispose(),ze.dispose(),T.dispose(),re.dispose(),we.dispose(),De.dispose(),qe.dispose(),ge.dispose(),Xe.dispose(),Ce.dispose(),Ce.removeEventListener("sessionstart",hi),Ce.removeEventListener("sessionend",qs),Zn.stop()};function tt(L){L.preventDefault(),ef("WebGLRenderer: Context Lost."),S=!0}function xt(){ef("WebGLRenderer: Context Restored."),S=!1;let L=P.autoReset,Y=Ye.enabled,he=Ye.autoUpdate,le=Ye.needsUpdate,ne=Ye.type;ae(),P.autoReset=L,Ye.enabled=Y,Ye.autoUpdate=he,Ye.needsUpdate=le,Ye.type=ne}function dt(L){ot("WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function bn(L){let Y=L.target;Y.removeEventListener("dispose",bn),Ln(Y)}function Ln(L){jo(L),T.remove(L)}function jo(L){let Y=T.get(L).programs;Y!==void 0&&(Y.forEach(function(he){Xe.releaseProgram(he)}),L.isShaderMaterial&&Xe.releaseShaderCache(L))}this.renderBufferDirect=function(L,Y,he,le,ne,He){Y===null&&(Y=ve);let H=ne.isMesh&&ne.matrixWorld.determinant()<0,$=Da(L,Y,he,le,ne);ie.setMaterial(le,H);let Q=he.index,se=1;if(le.wireframe===!0){if(Q=Ve.getWireframeAttribute(he),Q===void 0)return;se=2}let be=he.drawRange,Ie=he.attributes.position,Be=be.start*se,nt=(be.start+be.count)*se;He!==null&&(Be=Math.max(Be,He.start*se),nt=Math.min(nt,(He.start+He.count)*se)),Q!==null?(Be=Math.max(Be,0),nt=Math.min(nt,Q.count)):Ie!=null&&(Be=Math.max(Be,0),nt=Math.min(nt,Ie.count));let Qe=nt-Be;if(Qe<0||Qe===1/0)return;qe.setup(ne,le,$,he,Q);let je,Je=X;if(Q!==null&&(je=oe.get(Q),Je=Ge,Je.setIndex(je)),ne.isMesh)le.wireframe===!0?(ie.setLineWidth(le.wireframeLinewidth*Pe()),Je.setMode(F.LINES)):Je.setMode(F.TRIANGLES);else if(ne.isLine){let ke=le.linewidth;ke===void 0&&(ke=1),ie.setLineWidth(ke*Pe()),ne.isLineSegments?Je.setMode(F.LINES):ne.isLineLoop?Je.setMode(F.LINE_LOOP):Je.setMode(F.LINE_STRIP)}else ne.isPoints?Je.setMode(F.POINTS):ne.isSprite&&Je.setMode(F.TRIANGLES);if(ne.isBatchedMesh)if(ne._multiDrawInstances!==null)ea("WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Je.renderMultiDrawInstances(ne._multiDrawStarts,ne._multiDrawCounts,ne._multiDrawCount,ne._multiDrawInstances);else if(Ne.get("WEBGL_multi_draw"))Je.renderMultiDraw(ne._multiDrawStarts,ne._multiDrawCounts,ne._multiDrawCount);else{let ke=ne._multiDrawStarts,ht=ne._multiDrawCounts,ft=ne._multiDrawCount,en=Q?oe.get(Q).bytesPerElement:1,Dn=T.get(le).currentProgram.getUniforms();for(let tn=0;tn<ft;tn++)Dn.setValue(F,"_gl_DrawID",tn),Je.render(ke[tn]/en,ht[tn])}else if(ne.isInstancedMesh)Je.renderInstances(Be,Qe,ne.count);else if(he.isInstancedBufferGeometry){let ke=he._maxInstanceCount!==void 0?he._maxInstanceCount:1/0,ht=Math.min(he.instanceCount,ke);Je.renderInstances(Be,Qe,ht)}else Je.render(Be,Qe)};function Ws(L,Y,he){L.transparent===!0&&L.side===gn&&L.forceSinglePass===!1?(L.side=wn,L.needsUpdate=!0,Ys(L,Y,he),L.side=os,L.needsUpdate=!0,Ys(L,Y,he),L.side=gn):Ys(L,Y,he)}this.compile=function(L,Y,he=null){he===null&&(he=L),_=ze.get(he),_.init(Y),C.push(_),he.traverseVisible(function(ne){ne.isLight&&ne.layers.test(Y.layers)&&(_.pushLight(ne),ne.castShadow&&_.pushShadow(ne))}),L!==he&&L.traverseVisible(function(ne){ne.isLight&&ne.layers.test(Y.layers)&&(_.pushLight(ne),ne.castShadow&&_.pushShadow(ne))}),_.setupLights();let le=new Set;return L.traverse(function(ne){if(!(ne.isMesh||ne.isPoints||ne.isLine||ne.isSprite))return;let He=ne.material;if(He)if(Array.isArray(He))for(let H=0;H<He.length;H++){let $=He[H];Ws($,he,ne),le.add($)}else Ws(He,he,ne),le.add(He)}),_=C.pop(),le},this.compileAsync=function(L,Y,he=null){let le=this.compile(L,Y,he);return new Promise(ne=>{function He(){if(le.forEach(function(H){T.get(H).currentProgram.isReady()&&le.delete(H)}),le.size===0){ne(L);return}setTimeout(He,10)}Ne.get("KHR_parallel_shader_compile")!==null?He():setTimeout(He,10)})};let Lr=null;function Qt(L){Lr&&Lr(L)}function hi(){Zn.stop()}function qs(){Zn.start()}let Zn=new Mm;Zn.setAnimationLoop(Qt),typeof self<"u"&&Zn.setContext(self),this.setAnimationLoop=function(L){Lr=L,Ce.setAnimationLoop(L),L===null?Zn.stop():Zn.start()},Ce.addEventListener("sessionstart",hi),Ce.addEventListener("sessionend",qs),this.render=function(L,Y){if(Y!==void 0&&Y.isCamera!==!0){ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;let he=Ce.enabled===!0&&Ce.isPresenting===!0,le=I!==null&&(E===null||he)&&I.begin(b,E);if(L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),Y.parent===null&&Y.matrixWorldAutoUpdate===!0&&Y.updateMatrixWorld(),Ce.enabled===!0&&Ce.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(Ce.cameraAutoUpdate===!0&&Ce.updateCamera(Y),Y=Ce.getCamera()),L.isScene===!0&&L.onBeforeRender(b,L,Y,E),_=ze.get(L,C.length),_.init(Y),C.push(_),ye.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),pe.setFromProjectionMatrix(ye,gi,Y.reversedDepth),Le=this.localClippingEnabled,Me=Ze.init(this.clippingPlanes,Le),M=Ae.get(L,A.length),M.init(),A.push(M),Ce.enabled===!0&&Ce.isPresenting===!0){let H=b.xr.getDepthSensingMesh();H!==null&&Dr(H,Y,-1/0,b.sortObjects)}Dr(L,Y,0,b.sortObjects),M.finish(),b.sortObjects===!0&&M.sort(fe,Fe),me=Ce.enabled===!1||Ce.isPresenting===!1||Ce.hasDepthSensing()===!1,me&&Ue.addToRenderList(M,L),this.info.render.frame++,Me===!0&&Ze.beginShadows();let ne=_.state.shadowsArray;if(Ye.render(ne,L,Y),Me===!0&&Ze.endShadows(),this.info.autoReset===!0&&this.info.reset(),(le&&I.hasRenderPass())===!1){let H=M.opaque,$=M.transmissive;if(_.setupLights(),Y.isArrayCamera){let Q=Y.cameras;if($.length>0)for(let se=0,be=Q.length;se<be;se++){let Ie=Q[se];Ki(H,$,L,Ie)}me&&Ue.render(L);for(let se=0,be=Q.length;se<be;se++){let Ie=Q[se];Ia(M,L,Ie,Ie.viewport)}}else $.length>0&&Ki(H,$,L,Y),me&&Ue.render(L),Ia(M,L,Y)}E!==null&&U===0&&(q.updateMultisampleRenderTarget(E),q.updateRenderTargetMipmap(E)),le&&I.end(b),L.isScene===!0&&L.onAfterRender(b,L,Y),qe.resetDefaultState(),R=-1,O=null,C.pop(),C.length>0?(_=C[C.length-1],Me===!0&&Ze.setGlobalState(b.clippingPlanes,_.state.camera)):_=null,A.pop(),A.length>0?M=A[A.length-1]:M=null};function Dr(L,Y,he,le){if(L.visible===!1)return;if(L.layers.test(Y.layers)){if(L.isGroup)he=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(Y);else if(L.isLight)_.pushLight(L),L.castShadow&&_.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||pe.intersectsSprite(L)){le&&K.setFromMatrixPosition(L.matrixWorld).applyMatrix4(ye);let H=De.update(L),$=L.material;$.visible&&M.push(L,H,$,he,K.z,null)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||pe.intersectsObject(L))){let H=De.update(L),$=L.material;if(le&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),K.copy(L.boundingSphere.center)):(H.boundingSphere===null&&H.computeBoundingSphere(),K.copy(H.boundingSphere.center)),K.applyMatrix4(L.matrixWorld).applyMatrix4(ye)),Array.isArray($)){let Q=H.groups;for(let se=0,be=Q.length;se<be;se++){let Ie=Q[se],Be=$[Ie.materialIndex];Be&&Be.visible&&M.push(L,H,Be,he,K.z,Ie)}}else $.visible&&M.push(L,H,$,he,K.z,null)}}let He=L.children;for(let H=0,$=He.length;H<$;H++)Dr(He[H],Y,he,le)}function Ia(L,Y,he,le){let{opaque:ne,transmissive:He,transparent:H}=L;_.setupLightsView(he),Me===!0&&Ze.setGlobalState(b.clippingPlanes,he),le&&ie.viewport(D.copy(le)),ne.length>0&&Xs(ne,Y,he),He.length>0&&Xs(He,Y,he),H.length>0&&Xs(H,Y,he),ie.buffers.depth.setTest(!0),ie.buffers.depth.setMask(!0),ie.buffers.color.setMask(!0),ie.setPolygonOffset(!1)}function Ki(L,Y,he,le){if((he.isScene===!0?he.overrideMaterial:null)!==null)return;if(_.state.transmissionRenderTarget[le.id]===void 0){let Be=Ne.has("EXT_color_buffer_half_float")||Ne.has("EXT_color_buffer_float");_.state.transmissionRenderTarget[le.id]=new Vn(1,1,{generateMipmaps:!0,type:Be?Hi:On,minFilter:Bi,samples:J.samples,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Mt.workingColorSpace})}let He=_.state.transmissionRenderTarget[le.id],H=le.viewport||D;He.setSize(H.z*b.transmissionResolutionScale,H.w*b.transmissionResolutionScale);let $=b.getRenderTarget(),Q=b.getActiveCubeFace(),se=b.getActiveMipmapLevel();b.setRenderTarget(He),b.getClearColor(z),G=b.getClearAlpha(),G<1&&b.setClearColor(16777215,.5),b.clear(),me&&Ue.render(he);let be=b.toneMapping;b.toneMapping=wi;let Ie=le.viewport;if(le.viewport!==void 0&&(le.viewport=void 0),_.setupLightsView(le),Me===!0&&Ze.setGlobalState(b.clippingPlanes,le),Xs(L,he,le),q.updateMultisampleRenderTarget(He),q.updateRenderTargetMipmap(He),Ne.has("WEBGL_multisampled_render_to_texture")===!1){let Be=!1;for(let nt=0,Qe=Y.length;nt<Qe;nt++){let je=Y[nt],{object:Je,geometry:ke,material:ht,group:ft}=je;if(ht.side===gn&&Je.layers.test(le.layers)){let en=ht.side;ht.side=wn,ht.needsUpdate=!0,Pa(Je,he,le,ke,ht,ft),ht.side=en,ht.needsUpdate=!0,Be=!0}}Be===!0&&(q.updateMultisampleRenderTarget(He),q.updateRenderTargetMipmap(He))}b.setRenderTarget($,Q,se),b.setClearColor(z,G),Ie!==void 0&&(le.viewport=Ie),b.toneMapping=be}function Xs(L,Y,he){let le=Y.isScene===!0?Y.overrideMaterial:null;for(let ne=0,He=L.length;ne<He;ne++){let H=L[ne],{object:$,geometry:Q,group:se}=H,be=H.material;be.allowOverride===!0&&le!==null&&(be=le),$.layers.test(he.layers)&&Pa($,Y,he,Q,be,se)}}function Pa(L,Y,he,le,ne,He){L.onBeforeRender(b,Y,he,le,ne,He),L.modelViewMatrix.multiplyMatrices(he.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),ne.onBeforeRender(b,Y,he,le,L,He),ne.transparent===!0&&ne.side===gn&&ne.forceSinglePass===!1?(ne.side=wn,ne.needsUpdate=!0,b.renderBufferDirect(he,Y,le,ne,L,He),ne.side=os,ne.needsUpdate=!0,b.renderBufferDirect(he,Y,le,ne,L,He),ne.side=gn):b.renderBufferDirect(he,Y,le,ne,L,He),L.onAfterRender(b,Y,he,le,ne,He)}function Ys(L,Y,he){Y.isScene!==!0&&(Y=ve);let le=T.get(L),ne=_.state.lights,He=_.state.shadowsArray,H=ne.state.version,$=Xe.getParameters(L,ne.state,He,Y,he),Q=Xe.getProgramCacheKey($),se=le.programs;le.environment=L.isMeshStandardMaterial?Y.environment:null,le.fog=Y.fog,le.envMap=(L.isMeshStandardMaterial?we:re).get(L.envMap||le.environment),le.envMapRotation=le.environment!==null&&L.envMap===null?Y.environmentRotation:L.envMapRotation,se===void 0&&(L.addEventListener("dispose",bn),se=new Map,le.programs=se);let be=se.get(Q);if(be!==void 0){if(le.currentProgram===be&&le.lightsStateVersion===H)return La(L,$),be}else $.uniforms=Xe.getUniforms(L),L.onBeforeCompile($,b),be=Xe.acquireProgram($,Q),se.set(Q,be),le.uniforms=$.uniforms;let Ie=le.uniforms;return(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)&&(Ie.clippingPlanes=Ze.uniform),La(L,$),le.needsLights=Zo(L),le.lightsStateVersion=H,le.needsLights&&(Ie.ambientLightColor.value=ne.state.ambient,Ie.lightProbe.value=ne.state.probe,Ie.directionalLights.value=ne.state.directional,Ie.directionalLightShadows.value=ne.state.directionalShadow,Ie.spotLights.value=ne.state.spot,Ie.spotLightShadows.value=ne.state.spotShadow,Ie.rectAreaLights.value=ne.state.rectArea,Ie.ltc_1.value=ne.state.rectAreaLTC1,Ie.ltc_2.value=ne.state.rectAreaLTC2,Ie.pointLights.value=ne.state.point,Ie.pointLightShadows.value=ne.state.pointShadow,Ie.hemisphereLights.value=ne.state.hemi,Ie.directionalShadowMap.value=ne.state.directionalShadowMap,Ie.directionalShadowMatrix.value=ne.state.directionalShadowMatrix,Ie.spotShadowMap.value=ne.state.spotShadowMap,Ie.spotLightMatrix.value=ne.state.spotLightMatrix,Ie.spotLightMap.value=ne.state.spotLightMap,Ie.pointShadowMap.value=ne.state.pointShadowMap,Ie.pointShadowMatrix.value=ne.state.pointShadowMatrix),le.currentProgram=be,le.uniformsList=null,be}function ka(L){if(L.uniformsList===null){let Y=L.currentProgram.getUniforms();L.uniformsList=va.seqWithValue(Y.seq,L.uniforms)}return L.uniformsList}function La(L,Y){let he=T.get(L);he.outputColorSpace=Y.outputColorSpace,he.batching=Y.batching,he.batchingColor=Y.batchingColor,he.instancing=Y.instancing,he.instancingColor=Y.instancingColor,he.instancingMorph=Y.instancingMorph,he.skinning=Y.skinning,he.morphTargets=Y.morphTargets,he.morphNormals=Y.morphNormals,he.morphColors=Y.morphColors,he.morphTargetsCount=Y.morphTargetsCount,he.numClippingPlanes=Y.numClippingPlanes,he.numIntersection=Y.numClipIntersection,he.vertexAlphas=Y.vertexAlphas,he.vertexTangents=Y.vertexTangents,he.toneMapping=Y.toneMapping}function Da(L,Y,he,le,ne){Y.isScene!==!0&&(Y=ve),q.resetTextureUnits();let He=Y.fog,H=le.isMeshStandardMaterial?Y.environment:null,$=E===null?b.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:ar,Q=(le.isMeshStandardMaterial?we:re).get(le.envMap||H),se=le.vertexColors===!0&&!!he.attributes.color&&he.attributes.color.itemSize===4,be=!!he.attributes.tangent&&(!!le.normalMap||le.anisotropy>0),Ie=!!he.morphAttributes.position,Be=!!he.morphAttributes.normal,nt=!!he.morphAttributes.color,Qe=wi;le.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(Qe=b.toneMapping);let je=he.morphAttributes.position||he.morphAttributes.normal||he.morphAttributes.color,Je=je!==void 0?je.length:0,ke=T.get(le),ht=_.state.lights;if(Me===!0&&(Le===!0||L!==O)){let _e=L===O&&le.id===R;Ze.setState(le,L,_e)}let ft=!1;le.version===ke.__version?(ke.needsLights&&ke.lightsStateVersion!==ht.state.version||ke.outputColorSpace!==$||ne.isBatchedMesh&&ke.batching===!1||!ne.isBatchedMesh&&ke.batching===!0||ne.isBatchedMesh&&ke.batchingColor===!0&&ne.colorTexture===null||ne.isBatchedMesh&&ke.batchingColor===!1&&ne.colorTexture!==null||ne.isInstancedMesh&&ke.instancing===!1||!ne.isInstancedMesh&&ke.instancing===!0||ne.isSkinnedMesh&&ke.skinning===!1||!ne.isSkinnedMesh&&ke.skinning===!0||ne.isInstancedMesh&&ke.instancingColor===!0&&ne.instanceColor===null||ne.isInstancedMesh&&ke.instancingColor===!1&&ne.instanceColor!==null||ne.isInstancedMesh&&ke.instancingMorph===!0&&ne.morphTexture===null||ne.isInstancedMesh&&ke.instancingMorph===!1&&ne.morphTexture!==null||ke.envMap!==Q||le.fog===!0&&ke.fog!==He||ke.numClippingPlanes!==void 0&&(ke.numClippingPlanes!==Ze.numPlanes||ke.numIntersection!==Ze.numIntersection)||ke.vertexAlphas!==se||ke.vertexTangents!==be||ke.morphTargets!==Ie||ke.morphNormals!==Be||ke.morphColors!==nt||ke.toneMapping!==Qe||ke.morphTargetsCount!==Je)&&(ft=!0):(ft=!0,ke.__version=le.version);let en=ke.currentProgram;ft===!0&&(en=Ys(le,Y,ne));let Dn=!1,tn=!1,Ri=!1,At=en.getUniforms(),kt=ke.uniforms;if(ie.useProgram(en.program)&&(Dn=!0,tn=!0,Ri=!0),le.id!==R&&(R=le.id,tn=!0),Dn||O!==L){ie.buffers.depth.getReversed()&&L.reversedDepth!==!0&&(L._reversedDepth=!0,L.updateProjectionMatrix()),At.setValue(F,"projectionMatrix",L.projectionMatrix),At.setValue(F,"viewMatrix",L.matrixWorldInverse);let et=At.map.cameraPosition;et!==void 0&&et.setValue(F,Te.setFromMatrixPosition(L.matrixWorld)),J.logarithmicDepthBuffer&&At.setValue(F,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2)),(le.isMeshPhongMaterial||le.isMeshToonMaterial||le.isMeshLambertMaterial||le.isMeshBasicMaterial||le.isMeshStandardMaterial||le.isShaderMaterial)&&At.setValue(F,"isOrthographic",L.isOrthographicCamera===!0),O!==L&&(O=L,tn=!0,Ri=!0)}if(ke.needsLights&&(ht.state.directionalShadowMap.length>0&&At.setValue(F,"directionalShadowMap",ht.state.directionalShadowMap,q),ht.state.spotShadowMap.length>0&&At.setValue(F,"spotShadowMap",ht.state.spotShadowMap,q),ht.state.pointShadowMap.length>0&&At.setValue(F,"pointShadowMap",ht.state.pointShadowMap,q)),ne.isSkinnedMesh){At.setOptional(F,ne,"bindMatrix"),At.setOptional(F,ne,"bindMatrixInverse");let _e=ne.skeleton;_e&&(_e.boneTexture===null&&_e.computeBoneTexture(),At.setValue(F,"boneTexture",_e.boneTexture,q))}ne.isBatchedMesh&&(At.setOptional(F,ne,"batchingTexture"),At.setValue(F,"batchingTexture",ne._matricesTexture,q),At.setOptional(F,ne,"batchingIdTexture"),At.setValue(F,"batchingIdTexture",ne._indirectTexture,q),At.setOptional(F,ne,"batchingColorTexture"),ne._colorsTexture!==null&&At.setValue(F,"batchingColorTexture",ne._colorsTexture,q));let Rt=he.morphAttributes;if((Rt.position!==void 0||Rt.normal!==void 0||Rt.color!==void 0)&&it.update(ne,he,en),(tn||ke.receiveShadow!==ne.receiveShadow)&&(ke.receiveShadow=ne.receiveShadow,At.setValue(F,"receiveShadow",ne.receiveShadow)),le.isMeshGouraudMaterial&&le.envMap!==null&&(kt.envMap.value=Q,kt.flipEnvMap.value=Q.isCubeTexture&&Q.isRenderTargetTexture===!1?-1:1),le.isMeshStandardMaterial&&le.envMap===null&&Y.environment!==null&&(kt.envMapIntensity.value=Y.environmentIntensity),kt.dfgLUT!==void 0&&(kt.dfgLUT.value=kw()),tn&&(At.setValue(F,"toneMappingExposure",b.toneMappingExposure),ke.needsLights&&Nr(kt,Ri),He&&le.fog===!0&&rt.refreshFogUniforms(kt,He),rt.refreshMaterialUniforms(kt,le,ce,xe,_.state.transmissionRenderTarget[L.id]),va.upload(F,ka(ke),kt,q)),le.isShaderMaterial&&le.uniformsNeedUpdate===!0&&(va.upload(F,ka(ke),kt,q),le.uniformsNeedUpdate=!1),le.isSpriteMaterial&&At.setValue(F,"center",ne.center),At.setValue(F,"modelViewMatrix",ne.modelViewMatrix),At.setValue(F,"normalMatrix",ne.normalMatrix),At.setValue(F,"modelMatrix",ne.matrixWorld),le.isShaderMaterial||le.isRawShaderMaterial){let _e=le.uniformsGroups;for(let et=0,Lt=_e.length;et<Lt;et++){let Tt=_e[et];ge.update(Tt,en),ge.bind(Tt,en)}}return en}function Nr(L,Y){L.ambientLightColor.needsUpdate=Y,L.lightProbe.needsUpdate=Y,L.directionalLights.needsUpdate=Y,L.directionalLightShadows.needsUpdate=Y,L.pointLights.needsUpdate=Y,L.pointLightShadows.needsUpdate=Y,L.spotLights.needsUpdate=Y,L.spotLightShadows.needsUpdate=Y,L.rectAreaLights.needsUpdate=Y,L.hemisphereLights.needsUpdate=Y}function Zo(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(L,Y,he){let le=T.get(L);le.__autoAllocateDepthBuffer=L.resolveDepthBuffer===!1,le.__autoAllocateDepthBuffer===!1&&(le.__useRenderToTexture=!1),T.get(L.texture).__webglTexture=Y,T.get(L.depthTexture).__webglTexture=le.__autoAllocateDepthBuffer?void 0:he,le.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(L,Y){let he=T.get(L);he.__webglFramebuffer=Y,he.__useDefaultFramebuffer=Y===void 0};let Xd=F.createFramebuffer();this.setRenderTarget=function(L,Y=0,he=0){E=L,k=Y,U=he;let le=null,ne=!1,He=!1;if(L){let $=T.get(L);if($.__useDefaultFramebuffer!==void 0){ie.bindFramebuffer(F.FRAMEBUFFER,$.__webglFramebuffer),D.copy(L.viewport),N.copy(L.scissor),B=L.scissorTest,ie.viewport(D),ie.scissor(N),ie.setScissorTest(B),R=-1;return}else if($.__webglFramebuffer===void 0)q.setupRenderTarget(L);else if($.__hasExternalTextures)q.rebindTextures(L,T.get(L.texture).__webglTexture,T.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){let be=L.depthTexture;if($.__boundDepthTexture!==be){if(be!==null&&T.has(be)&&(L.width!==be.image.width||L.height!==be.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");q.setupDepthRenderbuffer(L)}}let Q=L.texture;(Q.isData3DTexture||Q.isDataArrayTexture||Q.isCompressedArrayTexture)&&(He=!0);let se=T.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Array.isArray(se[Y])?le=se[Y][he]:le=se[Y],ne=!0):L.samples>0&&q.useMultisampledRTT(L)===!1?le=T.get(L).__webglMultisampledFramebuffer:Array.isArray(se)?le=se[he]:le=se,D.copy(L.viewport),N.copy(L.scissor),B=L.scissorTest}else D.copy(ee).multiplyScalar(ce).floor(),N.copy(ue).multiplyScalar(ce).floor(),B=Z;if(he!==0&&(le=Xd),ie.bindFramebuffer(F.FRAMEBUFFER,le)&&ie.drawBuffers(L,le),ie.viewport(D),ie.scissor(N),ie.setScissorTest(B),ne){let $=T.get(L.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+Y,$.__webglTexture,he)}else if(He){let $=Y;for(let Q=0;Q<L.textures.length;Q++){let se=T.get(L.textures[Q]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Q,se.__webglTexture,he,$)}}else if(L!==null&&he!==0){let $=T.get(L.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,$.__webglTexture,he)}R=-1},this.readRenderTargetPixels=function(L,Y,he,le,ne,He,H,$=0){if(!(L&&L.isWebGLRenderTarget)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Q=T.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&H!==void 0&&(Q=Q[H]),Q){ie.bindFramebuffer(F.FRAMEBUFFER,Q);try{let se=L.textures[$],be=se.format,Ie=se.type;if(!J.textureFormatReadable(be)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!J.textureTypeReadable(Ie)){ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Y>=0&&Y<=L.width-le&&he>=0&&he<=L.height-ne&&(L.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+$),F.readPixels(Y,he,le,ne,Re.convert(be),Re.convert(Ie),He))}finally{let se=E!==null?T.get(E).__webglFramebuffer:null;ie.bindFramebuffer(F.FRAMEBUFFER,se)}}},this.readRenderTargetPixelsAsync=async function(L,Y,he,le,ne,He,H,$=0){if(!(L&&L.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Q=T.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&H!==void 0&&(Q=Q[H]),Q)if(Y>=0&&Y<=L.width-le&&he>=0&&he<=L.height-ne){ie.bindFramebuffer(F.FRAMEBUFFER,Q);let se=L.textures[$],be=se.format,Ie=se.type;if(!J.textureFormatReadable(be))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!J.textureTypeReadable(Ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Be=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Be),F.bufferData(F.PIXEL_PACK_BUFFER,He.byteLength,F.STREAM_READ),L.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+$),F.readPixels(Y,he,le,ne,Re.convert(be),Re.convert(Ie),0);let nt=E!==null?T.get(E).__webglFramebuffer:null;ie.bindFramebuffer(F.FRAMEBUFFER,nt);let Qe=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Xu(F,Qe,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Be),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,He),F.deleteBuffer(Be),F.deleteSync(Qe),He}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(L,Y=null,he=0){let le=Math.pow(2,-he),ne=Math.floor(L.image.width*le),He=Math.floor(L.image.height*le),H=Y!==null?Y.x:0,$=Y!==null?Y.y:0;q.setTexture2D(L,0),F.copyTexSubImage2D(F.TEXTURE_2D,he,0,0,H,$,ne,He),ie.unbindTexture()};let gs=F.createFramebuffer(),Qi=F.createFramebuffer();this.copyTextureToTexture=function(L,Y,he=null,le=null,ne=0,He=null){He===null&&(ne!==0?(ea("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),He=ne,ne=0):He=0);let H,$,Q,se,be,Ie,Be,nt,Qe,je=L.isCompressedTexture?L.mipmaps[He]:L.image;if(he!==null)H=he.max.x-he.min.x,$=he.max.y-he.min.y,Q=he.isBox3?he.max.z-he.min.z:1,se=he.min.x,be=he.min.y,Ie=he.isBox3?he.min.z:0;else{let Rt=Math.pow(2,-ne);H=Math.floor(je.width*Rt),$=Math.floor(je.height*Rt),L.isDataArrayTexture?Q=je.depth:L.isData3DTexture?Q=Math.floor(je.depth*Rt):Q=1,se=0,be=0,Ie=0}le!==null?(Be=le.x,nt=le.y,Qe=le.z):(Be=0,nt=0,Qe=0);let Je=Re.convert(Y.format),ke=Re.convert(Y.type),ht;Y.isData3DTexture?(q.setTexture3D(Y,0),ht=F.TEXTURE_3D):Y.isDataArrayTexture||Y.isCompressedArrayTexture?(q.setTexture2DArray(Y,0),ht=F.TEXTURE_2D_ARRAY):(q.setTexture2D(Y,0),ht=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,Y.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,Y.unpackAlignment);let ft=F.getParameter(F.UNPACK_ROW_LENGTH),en=F.getParameter(F.UNPACK_IMAGE_HEIGHT),Dn=F.getParameter(F.UNPACK_SKIP_PIXELS),tn=F.getParameter(F.UNPACK_SKIP_ROWS),Ri=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,je.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,je.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,se),F.pixelStorei(F.UNPACK_SKIP_ROWS,be),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Ie);let At=L.isDataArrayTexture||L.isData3DTexture,kt=Y.isDataArrayTexture||Y.isData3DTexture;if(L.isDepthTexture){let Rt=T.get(L),_e=T.get(Y),et=T.get(Rt.__renderTarget),Lt=T.get(_e.__renderTarget);ie.bindFramebuffer(F.READ_FRAMEBUFFER,et.__webglFramebuffer),ie.bindFramebuffer(F.DRAW_FRAMEBUFFER,Lt.__webglFramebuffer);for(let Tt=0;Tt<Q;Tt++)At&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,T.get(L).__webglTexture,ne,Ie+Tt),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,T.get(Y).__webglTexture,He,Qe+Tt)),F.blitFramebuffer(se,be,H,$,Be,nt,H,$,F.DEPTH_BUFFER_BIT,F.NEAREST);ie.bindFramebuffer(F.READ_FRAMEBUFFER,null),ie.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(ne!==0||L.isRenderTargetTexture||T.has(L)){let Rt=T.get(L),_e=T.get(Y);ie.bindFramebuffer(F.READ_FRAMEBUFFER,gs),ie.bindFramebuffer(F.DRAW_FRAMEBUFFER,Qi);for(let et=0;et<Q;et++)At?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Rt.__webglTexture,ne,Ie+et):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Rt.__webglTexture,ne),kt?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,_e.__webglTexture,He,Qe+et):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,_e.__webglTexture,He),ne!==0?F.blitFramebuffer(se,be,H,$,Be,nt,H,$,F.COLOR_BUFFER_BIT,F.NEAREST):kt?F.copyTexSubImage3D(ht,He,Be,nt,Qe+et,se,be,H,$):F.copyTexSubImage2D(ht,He,Be,nt,se,be,H,$);ie.bindFramebuffer(F.READ_FRAMEBUFFER,null),ie.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else kt?L.isDataTexture||L.isData3DTexture?F.texSubImage3D(ht,He,Be,nt,Qe,H,$,Q,Je,ke,je.data):Y.isCompressedArrayTexture?F.compressedTexSubImage3D(ht,He,Be,nt,Qe,H,$,Q,Je,je.data):F.texSubImage3D(ht,He,Be,nt,Qe,H,$,Q,Je,ke,je):L.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,He,Be,nt,H,$,Je,ke,je.data):L.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,He,Be,nt,je.width,je.height,Je,je.data):F.texSubImage2D(F.TEXTURE_2D,He,Be,nt,H,$,Je,ke,je);F.pixelStorei(F.UNPACK_ROW_LENGTH,ft),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,en),F.pixelStorei(F.UNPACK_SKIP_PIXELS,Dn),F.pixelStorei(F.UNPACK_SKIP_ROWS,tn),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Ri),He===0&&Y.generateMipmaps&&F.generateMipmap(ht),ie.unbindTexture()},this.initRenderTarget=function(L){T.get(L).__webglFramebuffer===void 0&&q.setupRenderTarget(L)},this.initTexture=function(L){L.isCubeTexture?q.setTextureCube(L,0):L.isData3DTexture?q.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?q.setTexture2DArray(L,0):q.setTexture2D(L,0),ie.unbindTexture()},this.resetState=function(){k=0,U=0,E=null,ie.reset(),qe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return gi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Mt._getUnpackColorSpace()}};async function Rm(n,e,t,i,s=[]){let r=n.getContext(),a=n.getSize(new Oe),o=n.getPixelRatio();if(r.isContextLost()||a.x<1||a.y<1)throw new Error("The 3D view is unavailable.");let l=Math.min(2560,r.getParameter(r.MAX_RENDERBUFFER_SIZE)),c=r.getParameter(r.MAX_VIEWPORT_DIMS),d=(g,u)=>{let x=Math.min(g/a.x,u/a.y,Math.sqrt(4e6/(a.x*a.y)));return[Math.max(1,Math.floor(a.x*x)),Math.max(1,Math.floor(a.y*x))]},[h,f]=d(Math.min(l,c?.[0]??l),Math.min(l,c?.[1]??l)),p=document.createElement("canvas"),m=p.getContext("2d",{alpha:!1});if(!m)throw new Error("Could not create the image canvas.");let v=s.filter(g=>g?.visible);try{for(let g of v)g.visible=!1;if(n.setDrawingBufferSize(h,f,1),r.isContextLost()||!r.drawingBufferWidth||!r.drawingBufferHeight)throw new Error("The 3D view is unavailable.");if((r.drawingBufferWidth<h||r.drawingBufferHeight<f)&&([h,f]=d(r.drawingBufferWidth,r.drawingBufferHeight),n.setDrawingBufferSize(h,f,1)),n.render(e,t),r.isContextLost()||r.drawingBufferWidth!==h||r.drawingBufferHeight!==f)throw new Error("Could not render the full image.");p.width=h,p.height=f,m.drawImage(n.domElement,0,0)}finally{for(let g of v)g.visible=!0;n.setDrawingBufferSize(a.x,a.y,o),r.isContextLost()||n.render(e,t)}return await Lw(p,i),{width:h,height:f}}async function Lw(n,e){let t=await new Promise(r=>n.toBlob(r,"image/png"));if(!t)throw new Error("Could not encode the PNG.");let i=document.createElement("a"),s=URL.createObjectURL(t);try{i.href=s,i.download=e,document.body.append(i),i.click()}finally{i.remove(),setTimeout(()=>URL.revokeObjectURL(s),3e4)}}function Cm(n,e){let t=document.createElement("button"),i="Save view PNG";return t.type="button",t.className="wf-tool wf-save-view",t.title=i,t.setAttribute("aria-label",i),t.innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>
  </svg>`,t.addEventListener("click",async()=>{if(!t.disabled){t.disabled=!0,t.setAttribute("aria-busy","true"),t.title="Saving view\u2026";try{await e()}finally{t.disabled=!1,t.removeAttribute("aria-busy"),t.title=i}}}),n.append(t),t}var Im=`varying vec3 lacquerPosition;
`,Dw=`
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
`,Nw=`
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
`;function Pm(n){return n.onBeforeCompile=e=>{e.vertexShader=Im+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
  lacquerPosition = position;`),e.fragmentShader=Im+Dw+e.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
`+Nw)},n.customProgramCacheKey=()=>"lacquer-v1",n.needsUpdate=!0,n}var Sf=2*Math.PI,km=[-1,1],Nm=ai.lerp,Ow=14804197,Fw=13224650,Lm=10265771,No=6449778,Dm=3160131,Uw=4412774,Mf=12502730,Oo=1647662,zw=2369063;function Fo(){let n=[],e=[],t=[],i=[],s=new pt;function r(h,f,p=1){return n.push(...h),s.set(f).multiplyScalar(p),e.push(s.r,s.g,s.b),n.length/3-1}function a(h,f,p,m=!1){let v=n.length/3;h.forEach((g,u)=>{for(let x=0;x<f;x++){let[y,M,_]=p(g,Sf*x/f,u,x);if(r(y,M,_),!u)continue;let A=v+f*(u-1)+x,C=v+f*(u-1)+(x+1)%f;m?t.push(A,A+f,C,C,A+f,C+f):t.push(A,C,A+f,C,C+f,A+f)}})}function o(h,f,p,m,v){let g=n.length/3;v&&h.scale(...v),m&&h.applyQuaternion(m),h.translate(...p);let{position:u,normal:x}=h.attributes;i.push([g,x.array]);for(let y=0;y<u.count;y++)r([u.getX(y),u.getY(y),u.getZ(y)],f);for(let y of h.index.array)t.push(g+y);h.dispose()}function l(h,f,p){o(new Wn(1,24,13),h,f,null,p)}function c(h,f,p,m,v=m){let g=new W(...f),u=new W(...p),x=u.clone().sub(g),y=new ni().setFromUnitVectors(new W(0,1,0),x.clone().normalize());o(new Ts(v,m,x.length(),m>.014?32:14),h,g.lerp(u,.5).toArray(),y)}function d(h,f,p=16777215){let m=new Et;m.setAttribute("position",new ct(n,3)),m.setAttribute("color",new ct(e,3)),m.setIndex(t),m.computeVertexNormals();for(let[x,y]of i)m.attributes.normal.array.set(y,x*3);let v=f==="trim-inlays",g=new yi({color:p,metalness:v?.18:.045,roughness:v?.48:.62,vertexColors:!0,side:gn});Pm(g);let u=new gt(m,g);return u.name=f,u.castShadow=u.receiveShadow=!0,h.add(u),u}return{lathe:a,ball:l,rod:c,render:d,add:o}}function rd(n,e){let t=[];for(let i=0;i<n.length-1;i++)for(let s=0;s<e;s++){let r=s/e;t.push(n[i].map((a,o)=>{let l=n[i+1][o],c=a-(n[i-1]?.[o]??a),d=l-a,h=(n[i+2]?.[o]??l)-l,f=(p,m)=>p*m<=0?0:2*p*m/(p+m);return Nm(a,l,r*r*(3-2*r))+r*(1-r)*((1-r)*f(c,d)-r*f(d,h))}))}return t.push(n.at(-1)),t}function Ef(n,e){let t=n==="dusk",i=n==="mist"||t,s=new St;s.name="blue-miniature";let r=Fo(),a=Fo(),o=Fo(),l=t?12042696:i?Ow:Fw,c=t?7701390:i?Uw:9344667;function d(p,m,v){let g=rd(p,5);r.lathe(g,64,([u,x,y,M,_],A)=>{let C=Math.sin(A),I=[x*Math.cos(A),y+C*(C<0?_:M),u],b=C<-.01?v:m;return[I,b,1-.045*Math.exp(-Math.abs(C)*7)]})}if(i)if(d(t?[[-1.192,.001,.018,.002,.002],[-1.146,.035,.018,.033,.029],[-.89,.084,.012,.077,.064],[-.54,.118,.009,.103,.098],[-.19,.133,.004,.117,.121],[.164,.14,.004,.133,.133],[.387,.146,.008,.155,.14],[.572,.152,.012,.207,.142],[.766,.16,.014,.258,.148],[.876,.16,.015,.254,.147],[.984,.15,.014,.222,.139],[1.084,.125,.01,.156,.118],[1.152,.076,.008,.084,.072],[1.177,.001,.009,.001,.002]]:[[-1.18,.002,.024,.002,.003],[-1.12,.054,.016,.043,.041],[-.81,.097,.007,.08,.063],[-.43,.142,.006,.132,.104],[.21,.148,.007,.137,.141],[.44,.154,.016,.16,.156],[.68,.168,.021,.255,.174],[.809,.171,.021,.263,.172],[.946,.164,.018,.243,.158],[1.071,.127,.014,.172,.124],[1.135,.081,.01,.092,.085],[1.165,.001,.014,.001,.002]],l,c),d(t?[[-1.074,.003,.153,.003,.004],[-1.043,.076,.156,.069,.066],[-.934,.096,.15,.1,.096],[-.738,.114,.146,.116,.122],[-.496,.118,.143,.122,.115],[-.271,.108,.149,.103,.097],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]]:[[-1.025,.005,.152,.005,.004],[-1.006,.072,.158,.064,.061],[-.921,.101,.164,.105,.089],[-.76,.123,.147,.121,.128],[-.42,.124,.143,.12,.114],[-.211,.108,.141,.103,.077],[-.19,.104,.147,.094,.068],[-.18,.002,.151,.002,.002]],t?10201781:13883352,Lm),o.ball(Oo,[0,.153,-.184],[.095,.085,.014]),o.ball(Dm,[0,.155,-.172],[.078,.066,.009]),t){for(let[p,m,v]of[[-.18,.153,.097],[-1.055,.155,.069]])o.lathe([[0,1],[.003,.95],[.003,.849],[-.003,.824]],40,([g,u],x,y)=>[[v*u*Math.cos(x),m+.88*v*u*Math.sin(x),p+g*Math.sign(p+.6)],y===0?No:y===3?Oo:Mf]);o.ball(Oo,[0,.155,-1.056],[.063,.054,.007])}else o.ball(4674399,[0,.153,-1.012],[.067,.061,.018]),o.ball(Oo,[0,.15,-1.022],[.052,.05,.011]);else d([[-1.119,.003,.027,.002,.002],[-1.105,.061,.027,.053,.041],[-1.007,.091,.026,.096,.059],[-.775,.095,.018,.124,.084],[-.596,.082,.012,.094,.081],[-.36,.081,.004,.079,.08],[.26,.088,.001,.082,.081],[.496,.098,0,.111,.097],[.751,.109,.003,.178,.106],[.844,.103,.005,.182,.095],[.95,.092,.006,.146,.084],[1.079,.067,.009,.083,.067],[1.134,.002,.011,.002,.003]],l,c),o.ball(5134432,[0,.124,-.765],[.053,.031,.146]),o.ball(8753562,[0,.141,-.703],[.051,.029,.123]),o.rod(Oo,[0,.027,-1.076],[0,.027,-1.18],.048,.031),o.ball(12039856,[0,.027,-1.171],[.049,.049,.083]),o.rod(7633013,[0,.012,1.08],[0,.012,1.216],.005,.0016);let h=[[0,0],[.014,.21],[.04,.32],[.16,.48],[.206,.53],[.21,.54],[.218,.556],[.222,.56],[.32,.72],[.51,.95],[.67,1],[.78,.928],[.9,.73],[.966,.46],[.995,.17],[1,0],[.986,-.16],[.942,-.29],[.75,-.51],[.49,-.5],[.22,-.35],[.216,-.34],[.21,-.33],[.17,-.31],[.042,-.13]];function f(p,m,v,g){let u=Math.cos(v),x=Math.sin(v);a.lathe(p,h.length,([y,M,_,A,C],I,b,S)=>{let[k,U]=h[S],E=(S===5||S===21)&&b>2,R=(b<2?.9:1)*(E?.73:S<5?.94:1);return[[m*(y*u-C*U*x),M+y*x+C*U*u,Nm(_,A,k)],g,R]},m<0)}for(let p of km){f(rd(t?[[.042,-.035,-.337,.118,.053],[.195,-.046,-.329,.076,.042],[.42,-.049,-.32,.038,.035],[1.132,-.028,-.302,-.036,.024],[1.98,.014,-.288,-.134,.015],[2.233,.031,-.279,-.165,.009],[2.247,.034,-.271,-.179,.006],[2.251,.035,-.258,-.192,.002]]:i?[[.04,-.043,-.36,.104,.052],[.21,-.055,-.333,.064,.042],[1.11,-.043,-.35,-.041,.026],[1.92,.017,-.357,-.18,.015],[2.2,.051,-.356,-.227,.01],[2.24,.063,-.322,-.247,.007],[2.246,.064,-.28,-.277,.001]]:[[.03,.004,-.233,.177,.043],[.194,.018,-.203,.144,.035],[.765,.026,-.156,.126,.024],[1.55,.054,-.118,.106,.017],[2.04,.087,-.089,.083,.012],[2.09,.093,-.08,.065,.008],[2.099,.094,-.018,-.012,.001]],5),p,0,l),f(rd(t?[[.025,.017,-1.144,-.659,.032],[.132,.017,-1.168,-.731,.023],[.42,.02,-1.235,-.947,.013],[.548,.022,-1.261,-1.048,.008],[.553,.022,-1.256,-1.056,.002]]:i?[[.022,.02,-1.132,-.616,.029],[.173,.021,-1.168,-.747,.022],[.473,.023,-1.226,-.963,.01],[.509,.022,-1.224,-.994,.008],[.517,.022,-1.211,-1.01,.002]]:[[.032,0,-1.041,-.686,.021],[.111,0,-1.048,-.71,.018],[.337,.013,-1.065,-.826,.011],[.412,.019,-1.071,-.875,.008],[.417,.019,-1.068,-.877,.002]],4),p,t?.829:i?.91:.82,l),o.ball(i?3754324:5988964,[.121*p,i?-.043:.013,-.092],i?[.077,.058,.323]:[.053,.041,.255]);let g=p>0?5400932:7821141;if(t||o.ball(g,[p*(i?2.225:2.082),i?.06:.093,i?-.269:.015],[.014,.009,.022]),t)o.ball(g,[p*2.246,.034,-.199],[.009,.007,.015]);else if(i)for(let u of[-.96,-.83])o.rod(No,[p*.047,.235,u],[p*.065,.253,u-.042],.007,.005)}if(!i){f(rd([[.017,0,-1.037,-.72,.014],[.129,0,-1.025,-.773,.01],[.269,0,-1.01,-.852,.008],[.276,0,-1.008,-.856,.002]],4),1,-Math.PI/2,No);let p=Fo();for(let v=0;v<3;v++){let g=Sf*v/3,u=(x,y,M)=>[Math.cos(g)*x-Math.sin(g)*y,Math.sin(g)*x+Math.cos(g)*y,M];p.lathe([[.032,.014,0],[.066,.022,0],[.152,.026,.013],[.237,.018,.021],[.275,.01,.024],[.28,.002,.025]],12,([x,y,M],_)=>[u(x,M+y*Math.cos(_),.38*y*Math.sin(_)),x>.26?No:2567734])}let m=p.render(s,"spinning-art");if(m.position.set(0,.027,-1.137),m.material.transparent=!0,m.material.opacity=e==="studio"?.92:.62,m.material.depthWrite=!1,m.castShadow=!1,e==="studio"){let v=Fo(),g=new ni().setFromAxisAngle(new W(0,1,0),Math.PI/2);for(let u of[0,-1,1]){let x=u*.296,y=u?-.129:.612,M=u?-.351:-.345,_=u?.051:.042,A=[.066*u,-.054,u?-.095:.534],C=[x*.83,M+.118,y-.025];v.rod(No,A,C,.016,.013),v.rod(Mf,C,[x,M+.031,y],.013,.009),v.rod(Dm,[x,M+.031,y],[x,M,y],.012,.011),v.rod(6712172,[x,M+.122,y-.025],[u*.052,-.063,u?.039:.577],.005),v.add(new cr(_,.015,16,48),zw,[x,M,y],g),v.rod(8750468,[x-.014,M,y],[x+.014,M,y],_-.012),v.rod(3948610,[x-.015,M,y],[x+.015,M,y],_*.52),v.rod(Lm,[x-.016,M,y],[x+.016,M,y],_*.28);for(let I of km)for(let b=0;b<6;b++){let S=Sf*b/6;v.ball(Mf,[x+I*.015,M+_*.4*Math.sin(S),y+_*.4*Math.cos(S)],[.0015,.002,.002])}}v.render(s,"display-wheels")}}return r.render(s,"enamel-shell"),a.render(s,"sculpted-wing",t?15331315:i?16317695:16513525),o.render(s,"trim-inlays"),s.traverse(p=>{p.userData.assetId=e}),s}var Bw=4343892,Hw=14211027,Tf={graphite:{paint:Bw,edge:3225924,crest:2567736,sweep:.59,depth:.79},pearl:{paint:Hw,edge:11710377,crest:9541013,sweep:.54,depth:.67}};function ad(n){for(let e of[n.roster?.id,n.roster?.type,n.id,n.name]){let t=String(e??"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(t.startsWith("MQ9"))return"cloud";if(t.startsWith("MQ4"))return"mist";if(t.startsWith("RQ4"))return"dusk"}return"cloud"}function Vw(n,e){let{sweep:t,depth:i}=Tf[n],s=n==="pearl"?.21:.32,r=1-Math.min(1,e/(n==="pearl"?.37:.49)),a=i*r+.31*(1-e)+s,o=.46+t*(.48-e*2.2)-.028*Math.pow(e,12);return{front:o,back:o-a,thick:.043+.105*r+.041*(1-e),rise:.115*e*e}}function Om(n="cloud",e="studio"){if(n==="cloud"||n==="mist"||n==="dusk")return Ef(n,e);if(!Object.hasOwn(Tf,n))return Ef("cloud",e);let t=Tf[n],i=new St;i.name="blue-miniature";let s=new yi({color:t.paint,metalness:.27,roughness:.51,side:gn}),r=new yi({color:t.edge,metalness:.43,roughness:.55}),a=new yi({color:t.crest,metalness:.27,roughness:.63}),o=[],l=[],c=[],d=(x,y,M=1)=>{let _=Math.abs(x),A=Vw(n,_),C=Math.pow(Math.max(0,Math.sin(y*Math.PI)),.72),I=Math.exp(-Math.pow(x*9,2))*(1-.52*y);return[x*(2.1-.055*y),A.rise+M*A.thick*C+.085*I*C,A.front+(A.back-A.front)*y]};for(let x of[1,-1]){let y=o.length/3;for(let M=0;M<=20;M++)for(let _=0;_<=80;_++)if(o.push(...d(_/40-1,M/20,x)),_&&M){let A=y+M*81+_;x>0?l.push(A-82,A-81,A,A-82,A,A-1):l.push(A-82,A,A-81,A-82,A-1,A)}}let h=new Et;h.setAttribute("position",new ct(o,3)),h.setIndex(l),h.computeVertexNormals();let f=new gt(h,s);f.name="sculpted-wing",i.add(f);function p(x,y,M,_){let C=I=>{let b=d(x+(M-x)*I/24,y+(_-y)*I/24);return b[1]+=.006,b};for(let I=0;I<24;I++)c.push(...C(I),...C(I+1))}function m(x,y,M,_,A=[0,0,0]){let C=new gt(x,y);C.position.set(...M),C.scale.set(..._),C.rotation.set(...A),i.add(C)}let v=new Wn(1,32,18),g=new Di;m(v,s,[0,.1,.17],[n==="graphite"?.3:.19,.149,.514]),m(v,r,[0,.245,.2],[.068,.007,.14]);for(let x of[-1,1]){for(let M of[.135,.36,.75,.92])p(M*x,.07,M*x,.93);p(.14*x,.78,.99*x,.78),p(.14*x,.92,.99*x,.92),p(.39*x,.09,.95*x,.09);let y=d(x*.956,.55);m(g,r,y,[.11,.009,.11],[0,.49*x,.11*x])}let u=new Et;return u.setAttribute("position",new ct(c,3)),i.add(new oo(u,new Gn({color:t.crest,transparent:!0,opacity:.46,depthWrite:!1}))),i.traverse(x=>{x.userData.assetId=e,x.isMesh&&(x.castShadow=x.receiveShadow=!0)}),i}var Gw={cloud:{outline:"M0 -14 C2 -14 2.2 -9 1.55 -2.5 L21 -1.45 Q22 -.25 21 1.15 L1.5 2 1.32 6.6 6.7 10.2 6.7 12.6 1.2 10.7 1 14 -1 14 -1.2 10.7 -6.7 12.6 -6.7 10.2 -1.32 6.6 -1.5 2 -21 1.15 Q-22 -.25 -21 -1.45 L-1.55 -2.5 C-2.2 -9 -2 -14 0 -14Z",enamel:"M-21 -1.35 L0 -2.3 21 -1.35 21 -.35 0 -.75 -21 -.35Z M0 -13 Q1.7 -13 1 1 L0 9 -1 1 Q-1.7 -13 0 -13Z",trim:"M-18 -1.45h1.6v2.8h-1.6z M16.4 -1.45H18v2.8h-1.6z M-1 5h2v3h-2z",prop:`<g class="wf-rear-prop">
      <path d="M-5.7 15.5 Q-4.4 13.7 0 14 Q3.5 14.6 5.7 14.3 Q4.4 16.1 0 15.8 Q-3.5 15.2 -5.7 15.5Z" fill="#d5f4ff"
        stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" paint-order="stroke"/>
      <circle cy="14.9" r="1.28" fill="#ffc56d"/>
    </g>`},mist:{outline:"M0 -12.2 C2.35 -12.2 2.85 -8.9 2.25 -1.4 L21.6 1.9 Q22 2.5 21.4 3.6 L2.15 3.2 1.65 6.2 5.6 9.8 5.6 12.7 1.1 10.8 0 11.8 -1.1 10.8 -5.6 12.7 -5.6 9.8 -1.65 6.2 -2.15 3.2 -21.4 3.6 Q-22 2.5 -21.6 1.9 L-2.25 -1.4 C-2.85 -8.9 -2.35 -12.2 0 -12.2Z",enamel:"M-21.5 2 L0 -1.6 21.5 2 21.5 3.3 0 .7 -21.5 3.3Z M0 -11.9 Q2.7 -11 1.45 0 L-1.45 0 Q-2.7 -11 0 -11.9Z",trim:"M-1.45 1.3h2.9v5.5L0 9l-1.45-2.2z M-5.6 10l4 -3.5v2l-4 3z M5.6 10l-4 -3.5v2l4 3z"},dusk:{outline:"M0 -12 Q2.8 -12 2.1 -1.4 L21.9 1.2 21.9 2.9 2.25 3.2 1.7 6.6 6.5 10.3 6.6 12.9 1 10.8 0 12 -1 10.8 -6.6 12.9 -6.5 10.3 -1.7 6.6 -2.25 3.2 -21.9 2.9 -21.9 1.2 -2.1 -1.4 Q-2.8 -12 0 -12Z",enamel:"M-21.9 1.2 L0 -1.5 21.9 1.2 21.9 2.3 0 .55 -21.9 2.3Z M0 -11.7 Q2 -11 1.2 1 L-1.2 1 Q-2 -11 0 -11.7Z",trim:"M-1.4 1.3h2.8L1 8h-2Z M-19 .9h2v2h-2z M17 .9h2v2h-2z"}};function Ns(n,e=24){let t=ad(n),{outline:i,enamel:s,trim:r,prop:a=""}=Gw[t];return`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" data-art="${t}" width="${e}" height="${e}" viewBox="-25 -25 50 50" stroke="none">
    <path d="${i}" stroke="#021927" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round" paint-order="stroke" fill="#75dcff"/>
    <path d="${s}" fill="#f2ffff"/>
    <path d="${r}" fill="#287699"/>
    ${a}
  </svg>`}function Af(n){return Math.round(ai.clamp(32*(42/n)**.32,22,38))}function Fm(n,e){let t=e.x-n.x,i=e.y-n.y;return Math.hypot(t,i)<1e-6?-35:Math.atan2(t,-i)*180/Math.PI}function $w(n){let e=(s,r)=>s[0]===r[0]&&s[1]===r[1],t=n.filter(s=>s.length>1).map(s=>s.slice()),i=[];for(;t.length;){let s=t.pop();for(;!e(s[0],s[s.length-1]);){let r=s[s.length-1],a=t.findIndex(l=>e(r,l[0])||e(r,l[l.length-1]));if(a<0){let l=s[0];if(t.some(c=>e(l,c[0])||e(l,c[c.length-1]))){s.reverse();continue}Math.abs(r[0]-l[0])===360&&l[1]<-60&&s.push([r[0],-90],[l[0],-90]);break}let o=t.splice(a,1)[0];e(r,o[0])||o.reverse(),s.push(...o.slice(1))}s.length>2&&i.push(s)}return i}function Um(){let n=document.createElement("canvas");n.width=3072,n.height=1536;let e=n.getContext("2d",{alpha:!1});e.setTransform(n.width/360,0,0,-n.height/180,n.width/2,n.height/2),e.lineJoin="round",e.beginPath();for(let[t,...i]of $w(globalThis.CA_GEO?.coast110||[])){e.moveTo(...t);for(let s of i)e.lineTo(...s);e.closePath()}return e.lineWidth=1.08,e.strokeStyle="#0000ff",e.stroke(),e.lineWidth=.44,e.strokeStyle="#00ffff",e.stroke(),e.fillStyle="#fff",e.fill("evenodd"),new Cn(n)}var zm=`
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
}`;var yr=6371.0088,Bt=Math.PI/180,Ww=n=>Math.max(0,Math.min(1,n));function Xn(n,e){let t=Math.sin((e.lat-n.lat)*Bt/2)**2+Math.cos(n.lat*Bt)*Math.cos(e.lat*Bt)*Math.sin((e.lon-n.lon)*Bt/2)**2;return 2*yr*Math.asin(Math.sqrt(Ww(t)))}function od(n,e){let t=(e.lon-n.lon)*Bt,i=n.lat*Bt,s=e.lat*Bt,r=Math.sin(t)*Math.cos(s),a=Math.cos(i)*Math.sin(s)-Math.sin(i)*Math.cos(s)*Math.cos(t);return(Math.atan2(r,a)/Bt+360)%360}function ya(n,e,t){let i=t/yr,s=e*Bt,r=n.lat*Bt,a=Math.asin(Math.sin(r)*Math.cos(i)+Math.cos(r)*Math.sin(i)*Math.cos(s)),o=n.lon*Bt+Math.atan2(Math.sin(s)*Math.sin(i)*Math.cos(r),Math.cos(i)-Math.sin(r)*Math.sin(a));return{lat:a/Bt,lon:(o/Bt+540)%360-180}}function wa(n,e,t){let i=Xn(n,e);return i<1e-6?{lat:n.lat,lon:n.lon}:ya(n,od(n,e),Math.min(t,i))}function $i(n,e){let t=Xn(n,e),i=t/yr,s=yr+(e.alt||0),r=Math.sqrt(yr**2+s**2-2*yr*s*Math.cos(i)),a=r<1e-9?1:(s*Math.cos(i)-yr)/r;return{elevation:Math.asin(Math.max(-1,Math.min(1,a)))/Bt,azimuth:od(n,e),slantKm:r,groundKm:t}}function Rf(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*Bt,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*Bt,o=(23.439-4e-7*i)*Bt,l=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*Bt-c,f=n*Bt;return Math.asin(Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(h))/Bt}function Bm(n,e,t){let i=t/864e5-10957.5,s=(280.46+.9856474*i)%360,r=(357.528+.9856003*i)*Bt,a=(s+1.915*Math.sin(r)+.02*Math.sin(2*r))*Bt,o=(23.439-4e-7*i)*Bt,l=Math.asin(Math.sin(o)*Math.sin(a)),c=Math.atan2(Math.cos(o)*Math.sin(a),Math.cos(a)),h=((280.46061837+360.98564736629*i)%360+e)*Bt-c,f=n*Bt,p=Math.sin(f)*Math.sin(l)+Math.cos(f)*Math.cos(l)*Math.cos(h),m=-Math.cos(l)*Math.sin(h),v=Math.cos(f)*Math.sin(l)-Math.sin(f)*Math.cos(l)*Math.cos(h);return{x:m,y:p,z:-v}}function Wi(n,e){let t=(n|0)^2654435769;for(let i=0;i<e.length;i++)t=Math.imul(t^e.charCodeAt(i),16777619);return t=Math.imul(t^t>>>16,2146121005),t=Math.imul(t^t>>>15,2221713035),((t^t>>>16)>>>0)/4294967296}function Se(n){let e=Math.max(0,Math.floor(n)),t=1+Math.floor(e/86400),i=e%86400;return"D"+t+" "+String(Math.floor(i/3600)).padStart(2,"0")+String(Math.floor(i/60)%60).padStart(2,"0")+"Z"}var Ht=n=>Math.round(n*100)+"%";var ld=[1,30,120,600,3600],Gt=(n,e,t)=>Math.max(e,Math.min(t,n));function Os(n){let e=Math.floor(Gt(Number(n)||0,0,86400));return[Math.floor(e/3600),Math.floor(e/60)%60,e%60].map(t=>String(t).padStart(2,"0")).join(":")}function Hm(n){let e=Math.ceil(n),t=Os(e);return e>=3600?t:t.slice(3)}function Cf(n){if(n.playing)return n.pause();n.t===0&&n.rate<0&&n.setRate(-n.rate),n.play()}function cd(n,e){if(e==="toggle")return Cf(n);let t=Math.abs(n.rate),i=e==="faster"?ld.find(s=>s>t):e==="slower"?ld.filter(s=>s<t).at(-1):void 0;i!=null&&n.setRate(Math.sign(n.rate)*i)}function If(n,e){return n<e-.01}function Vm(n,e,t=86400){return n.playing&&n.rate<0?"REWINDING":n.t>=t?"EXERCISE COMPLETE":If(n.t,e)?n.playing?"REPLAY":"REPLAY \xB7 PAUSED":n.playing?"LIVE PLAYBACK":"PAUSED"}function dd(n,e){n.pause(),n.setRate(Math.abs(n.rate)),n.seek(Math.max(n.t,e))}function Gm(n=86400){let e=0,t=1,i=!1,s=null,r,a,o=()=>t>0?e>=n:e<=0;return{get t(){return e},get rate(){return t},get playing(){return i},seek(l){let c=Number(l);if(!Number.isFinite(c))return e;let d=Gt(c,0,n);return e!==d&&(e=d,s=null),e},setRate(l){if(!Number.isFinite(l)||!l)return;let c=Gt(l,-3600,3600);t!==c&&(t=c,s=null)},play(){i||o()||(i=!0,s=null)},pause(){i=!1,s=null},tick(l){if(!i||!Number.isFinite(l)||s!=null&&l<=s)return e;if(s==null)r=l,a=e;else{let c=a+(l-r)*t/1e3,d=Math.round(c);e=Gt(Math.abs(c-d)<1e-9?d:c,0,n)}return s=l,o()&&(i=!1),e}}}function Fs(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return{...n[0]};if(e>=n.at(-1).t)return{...n.at(-1)};let t=0,i=n.length-1;for(;i-t>1;){let m=t+i>>1;n[m].t<=e?t=m:i=m}let s=n[t],r=n[i],a=(e-s.t)/(r.t-s.t),o=Math.PI/180,l=m=>[Math.cos(m.lat*o)*Math.cos(m.lon*o),Math.cos(m.lat*o)*Math.sin(m.lon*o),Math.sin(m.lat*o)],c=l(s),d=l(r),h=Math.acos(Gt(c.reduce((m,v,g)=>m+v*d[g],0),-1,1)),f=Math.sin(h),p=h<1e-7||Math.abs(f)<1e-7?c.map((m,v)=>m+(d[v]-m)*a):c.map((m,v)=>(m*Math.sin((1-a)*h)+d[v]*Math.sin(a*h))/f);return{t:e,lat:Math.atan2(p[2],Math.hypot(p[0],p[1]))/o,lon:Math.atan2(p[1],p[0])/o,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}var qw=["low","medium","high","very_high"],Wm=["none","detect","identify","classify","target"],xn={low:"low",medium:"medium",high:"high",very_high:"very high"},Fn=n=>qw.indexOf(n),Ct=n=>Wm.indexOf(n);function Un(n){return n<.4?"very_high":n<=1?"high":n<=2.5?"medium":"low"}function hd(n){return Math.max(1,Math.min(8.5,5-3.32*Math.log10(n/.63)))}var hs={EO:"Electro-optical",IR:"Infrared",SAR:"Synthetic aperture radar",ISAR:"Inverse synthetic aperture radar"},Ot=n=>n==="SAR"||n==="ISAR";function In(n){return n?.kind==="satellite"&&n.side==="blue"&&!!n.route?.length}function Ut(n){return n?.kind==="aircraft"&&n.side==="blue"&&!!n.profiles}function Pf(n){return[...n.assets.filter(Ut),...n.satellites.filter(In)]}function qi(n,e){return Pf(n).find(t=>t.id===e)}var kf=n=>n.meta.rules||{},qm=(n,e)=>kf(n).satellite_min_elevation?.[e.sensor]??25,Xm=n=>Date.parse(n.epoch);function fd(n,e,t,i){let s=$i(t,Fs(e.route,i));if(s.elevation<qm(n,e))return{ok:!1,reason:"below"};let r=Rf(t.lat,t.lon,Xm(n)+i*1e3),a=e.sensor,o=Math.sin(s.elevation*Math.PI/180),l=a==="EO"?e.gsd/o**1.3:e.gsd,c=a==="EO"&&r<(kf(n).eo_min_sun_degrees??10);return{ok:!0,mode:a,gsd:l,tier:Un(l),...s,sun:r,dark:c}}var $m=new WeakMap;function fs(n,e,t){let i=$m.get(e.route);i||$m.set(e.route,i=new Map);let s=t.lat+","+t.lon;if(i.has(s))return i.get(s);let r=qm(n,e),a=h=>$i(t,Fs(e.route,h)).elevation,o=(h,f,p)=>{for(let m=0;m<8;m++){let v=(h+f)/2;a(v)>=r===p?f=v:h=v}return Math.round(f)},l=[],c=null,d=null;for(let h of e.route){let f=$i(t,h).elevation;if(f>=r)c||(c={start:h.t>0?o(h.t-60,h.t,!0):0},d={t:h.t,e:f}),f>d.e&&(d={t:h.t,e:f});else if(c){let p=o(h.t,h.t-60,!1);l.push({sat:e.id,start:c.start,end:p,tca:d.t,maxElevation:d.e}),c=null}}return c&&l.push({sat:e.id,start:c.start,end:n.duration,tca:d.t,maxElevation:d.e}),i.set(s,l),l}function pd(n,e,t=0,i=n.duration){let s=[];for(let r of n.satellites.filter(In))for(let a of fs(n,r,e)){if(a.end<=t||a.start>=i)continue;let o=fd(n,r,e,a.tca);s.push({...a,mode:r.sensor,national:!!r.national,dark:!!o.dark,gsd:o.gsd,tier:o.tier})}return s.sort((r,a)=>r.start-a.start)}function Lf(n,e,t,i,s,r){let a=e.profiles[i];if(!a||!(t.alt>.05))return{ok:!1,reason:"ground"};let o=$i(s,t);if(o.elevation<1)return{ok:!1,reason:"horizon"};let l=Rf(s.lat,s.lon,Xm(n)+r*1e3);if(a.mode==="EO"){if(o.slantKm>a.ref_km*1.7)return{ok:!1,reason:"range",...o};let d=l<(kf(n).eo_min_sun_degrees??10),h=(d?a.night_gsd:a.gsd)*Math.max(.6,o.slantKm/a.ref_km);return{ok:!0,mode:d?a.night_mode:"EO",gsd:h,tier:Un(h),...o,sun:l,dark:!1}}if(o.slantKm>a.range_km)return{ok:!1,reason:"range",...o};let c=a.mode==="ISAR"&&!s.isar_target?a.land_gsd:a.gsd;return{ok:!0,mode:a.mode,gsd:c,tier:Un(c),...o,sun:l,dark:!1}}var Xw={identify:"medium",classify:"high",target:"very_high"};function Us(n,e){let t={level:"none",meets:!1,readings:[],deceived:!1,why:""};if(!e||e.bumped)return{...t,why:"not collected"};let i=e.fx||{};if(e.dark)return{...t,why:"no daylight at the target"};if((i.dazzle||0)>=.5)return{...t,why:"sensor dazzled"};if((i.jam||0)>=.5)return{...t,why:"radar jammed"};let s=e.visible??0;if(s<.25)return{...t,why:"target obscured or out of frame"};let r=Un(e.gsd),a=Ot(e.mode),o;if(a){let d=e.mode==="ISAR"?n.isar_identifies:n.sar_identifies;o=Fn(r)>=Fn("medium")&&(d||n.level==="identify"&&e.mode==="SAR")?"identify":Fn(r)>=Fn(n.detect_res==="medium"?"medium":"low")?"detect":"none"}else{o="none",Fn(r)>=Fn(n.detect_res)&&(o="detect");for(let[d,h]of Object.entries(Xw))Fn(r)>=Fn(h)&&(o=d);e.mode==="IR"&&Ct(o)>Ct("identify")&&(o=Wm[Ct(o)-1])}s<.6&&Ct(o)>Ct("detect")&&(o="detect");let l=!!i.ccd&&!a;if(l&&(o=Ct(o)>=Ct("detect")?"detect":"none"),o==="none")return{...t,why:"too coarse to show the activity"};let c=Ct(o)>=Ct("identify");return{level:o,deceived:l,meets:!l&&Ct(o)>=Ct(n.level),readings:c?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:c?a||e.mode==="IR"||Ct(o)<Ct(n.level)?"PROBABLE":"CONFIRMED":"POSSIBLE",why:l?"camouflage, concealment and deception over the target":""}}var Yw=n=>n.name,jw=n=>n.roster?.class||"";function Zw(n){let e=new Map;for(let t of n.assets){if(!Ut(t))continue;let{type:i,id:s}=t.roster,r=e.get(i)||{title:i,style:ad(t),level:jw(t),ids:[],names:[]};r.ids.push(s),r.names.push(Yw(t)||s),e.set(i,r)}return[...e.values(),{title:"RQ-170",style:"graphite",ids:[]},{title:"RQ-180",style:"pearl",ids:[]}]}function Ym(n,e){let t=Zw(e);n.classList.add("wf-hangar");let i=document.createElement("div");i.className="hangar-scene",i.innerHTML='<div class="hangar-caption"><small></small><h3></h3><p></p></div><div class="hangar-controls"><span>Drag to rotate \xB7 Scroll to zoom</span><button type="button">Reset view</button></div>';let s=document.createElement("nav");s.setAttribute("aria-label","Aircraft artwork"),n.append(i,s);let r=i.querySelector("small"),a=i.querySelector("h3"),o=i.querySelector("p"),l;try{l=new Ds({antialias:!0,alpha:!0})}catch{}let c=new Xt(25,1,.01,70),d=new Ni,h=new Map,f=new fr(14084607,9076869,1.55),p=new Ui(16770763,3.8);p.position.set(-3,3,-2);let m=new Ui(10081791,2.6);m.position.set(3,.6,1),d.add(f,p,m);let v=i.querySelector(".hangar-caption"),g=i.querySelector(".hangar-controls"),u=new ii,x=new W,y=new _t,M,_,A,C,I,b,S,k,U,E,R=matchMedia("(prefers-reduced-motion: reduce)"),O=!1,D=-1/0;function N(){return["cloud","mist","dusk"].includes(E?.style)}function B(ye){!U||!l||R.matches||(!document.hidden&&ye-D>=1e3/30&&(D=ye,U.rotation.z=ye*.018,l.render(d,c)),k=requestAnimationFrame(B))}function z(){cancelAnimationFrame(k),U&&!R.matches&&(k=requestAnimationFrame(B))}R.addEventListener("change",z);function G(){if(!M||!l)return;let ye=N()?8.7:5;c.position.set(0,Math.sin(C)*ye,Math.cos(C)*ye),c.lookAt(0,0,0),N()&&!O&&c.rotateZ(E.style==="mist"?-.18:-.092),M.rotation.y=A,c.zoom=1,c.clearViewOffset(),c.updateMatrixWorld(),M.updateMatrixWorld(),u.makeEmpty(),M.traverse(ie=>{let P=ie.geometry?.attributes.position;if(!(!P||ie===U||!ie.visible)){y.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).multiply(ie.matrixWorld);for(let T=0;T<P.count;T++)u.expandByPoint(x.fromBufferAttribute(P,T).applyMatrix4(y))}});let{min:Te,max:K}=u,ve=b<660||c.aspect<1.6,me=ve?v.offsetTop+v.offsetHeight+8:S*.1,Pe=ve?g.offsetTop-8:S*.9,F=ve?.9:ai.clamp(1.05-.155*c.aspect,.66,.8),We=Math.min(2*F/(K.x-Te.x),2*Math.max(.25,(Pe-me)/S)/(K.y-Te.y));c.zoom=We*_*(N()?1.055:1);let Ne=(Te.x+K.x)*c.zoom/4-(ve?0:.055),J=-(Te.y+K.y)*c.zoom/4;c.setViewOffset(b,S,b*Ne,S*J+(S-me-Pe)/2,b,S),l.render(d,c)}function V(){O=!1;let ye=M?.userData.style==="pearl";A=ye?.19:.52,C=ye?1.47:.76,N()&&(A=E.style==="cloud"?.74:E.style==="dusk"?.54:.63,C=E.style==="cloud"?.57:.48),_=1,G()}function xe(ye){M&&d.remove(M),E=ye,fe.textContent="Drag to rotate \xB7 Scroll to zoom",l&&(l.shadowMap.enabled=N(),l.shadowMap.type=fa,p.castShadow=N(),N()?(p.position.set(2.8,4,-.8),f.intensity=1.7,p.intensity=3.45,m.intensity=1.28,p.shadow.mapSize.set(1536,1536),Object.assign(p.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.2,far:9}),p.shadow.camera.updateProjectionMatrix(),p.shadow.bias=-18e-5,p.shadow.normalBias=.003):(p.position.set(-3,3,-2),f.intensity=1.55,p.intensity=3.8,m.intensity=2.6)),h.has(ye.style)||h.set(ye.style,Om(ye.style)),M=h.get(ye.style),M.userData.style=ye.style,U=M.getObjectByName("spinning-art"),z(),d.add(M);let Te=M.getObjectByName("display-wheels");Z.hidden=!Te,Te&&(Z.setAttribute("aria-pressed",String(Te.visible)),Z.onclick=()=>{Te.visible=!Te.visible,Z.setAttribute("aria-pressed",String(Te.visible)),G()}),i.dataset.finish=ye.style,r.textContent=ye.ids.length?ye.level+"  /  FLIGHT ROSTER":"CONCEPT ART  /  DISPLAY ONLY",a.textContent=ye.title,o.textContent=ye.ids.length?ye.names.join("   \xB7   "):"Unavailable for photo assignments";for(let K of s.children)K.setAttribute("aria-pressed",String(K.dataset.style===ye.style));V()}for(let ye of t){let Te=document.createElement("button");Te.type="button",Te.dataset.style=ye.style;let K=document.createElement("span");K.textContent=ye.title.replace(" (Block 40)","");let ve=document.createElement("small");if(ve.textContent=ye.ids.length?ye.level+" \xD7 "+ye.ids.length:"Art only",ye.ids.length||Te.classList.add("hangar-concept"),ye.ids.length){let me=document.createElement("i");me.innerHTML=Ns({roster:{id:ye.ids[0],type:ye.title}},32),Te.append(me)}Te.append(K,ve),Te.onclick=()=>xe(ye),s.append(Te)}let ce=i.querySelector(".hangar-controls"),fe=ce.querySelector("span");fe.setAttribute("role","status");let Fe=ce.querySelector("button");Fe.onclick=V;let ee=document.createElement("button");ee.type="button",ee.textContent="Side view",ee.onclick=()=>{O=!0,A=1.51,C=.032,_=1,G()};let ue=document.createElement("button");ue.type="button",ue.textContent="Save still \u2193",ue.setAttribute("aria-label","Save aircraft still");let Z=document.createElement("button");Z.type="button",Z.textContent="Wheels",Z.hidden=!0,ce.insertBefore(Z,Fe),ce.insertBefore(ee,Fe),ce.insertBefore(ue,Fe);let pe=new Image;pe.src=window.CA_EMBEDDED?.["cloud-deck.png"]||new URL("./assets/cloud-deck.png",document.baseURI).href,ue.onclick=async()=>{if(!l||ue.disabled)return;ue.disabled=!0;let ye=document.createElement("canvas"),Te=l.domElement,K=l.getPixelRatio(),ve=E.style,me=E.title.replace(/[^a-z0-9]+/gi,"-");try{l.setPixelRatio(Math.min(3,Math.max(K,2080/b))),G(),ye.width=Te.width,ye.height=Te.height;let Pe=ye.getContext("2d");Pe.drawImage(Te,0,0),l.setPixelRatio(K),G(),await pe.decode();let F=ye.width,We=ye.height,Ne=Math.max(F/pe.width,We/pe.height),J=pe.width*Ne,ie=pe.height*Ne;Pe.globalCompositeOperation="destination-over",ve==="pearl"&&(Pe.filter="sepia(.44) brightness(.83)"),Pe.drawImage(pe,(F-J)/2,(We-ie)/2,J,ie);let P=await new Promise(re=>ye.toBlob(re,"image/png"));if(!P)throw new Error("PNG unavailable");if(!i.isConnected)return;let T=document.createElement("a"),q=URL.createObjectURL(P);T.href=q,T.download="Coral-Horizon-"+me+".png",T.click(),setTimeout(()=>URL.revokeObjectURL(q),3e4),fe.textContent="PNG download started"}catch{i.isConnected&&(l.setPixelRatio(K),G(),fe.textContent="Could not save still")}finally{ue.disabled=!1}};function Me(){l&&(b=Math.max(1,i.clientWidth),S=Math.max(1,i.clientHeight),l.setSize(b,S,!1),c.aspect=b/S,G())}if(l){l.setPixelRatio(Math.min(devicePixelRatio,2)),l.toneMapping=cs,l.toneMappingExposure=1.02;let ye=l.domElement;ye.tabIndex=0,ye.setAttribute("aria-label","3D artwork. Drag or use arrow keys to rotate, plus and minus to zoom."),i.prepend(ye);let Te=ai.clamp;ye.onpointerleave=()=>i.style.removeProperty("--cloud-shift"),ye.onpointerdown=K=>{ye.setPointerCapture(K.pointerId),I=[K.clientX,K.clientY]},ye.onpointermove=K=>{if(K.pointerType==="mouse"&&!R.matches){let ve=Te(.5-K.offsetX/b,-.5,.5),me=Te(.5-K.offsetY/S,-.5,.5);i.style.setProperty("--cloud-shift",`translate(${ve*24}px,${me*14}px)`)}I&&(A+=(K.clientX-I[0])*.009,C=Te(C+(K.clientY-I[1])*.009,-1.54,1.54),I=[K.clientX,K.clientY],G())},ye.onpointerup=ye.onpointercancel=ye.onlostpointercapture=()=>{I=null},ye.onwheel=K=>{K.preventDefault(),_=Te(_*Math.exp(-K.deltaY*.0017),.58,2.8),G()},ye.onkeydown=K=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(K.key)&&(K.preventDefault(),K.stopPropagation(),K.key.startsWith("Arrow")?(A+=K.key==="ArrowLeft"?-.15:K.key==="ArrowRight"?.15:0,C=Te(C+(K.key==="ArrowDown"?-.15:K.key==="ArrowUp"?.15:0),-1.54,1.54)):_=Te(_*(K.key==="-"?.9:1.1),.58,2.8),G())}}else i.querySelector(".hangar-controls").textContent="WebGL is unavailable. Roster labels are still available.";let Le=new ResizeObserver(Me);return Le.observe(i),Me(),xe(t[0]),()=>{Le.disconnect(),cancelAnimationFrame(k),R.removeEventListener("change",z),p.shadow.dispose();let ye=new Set,Te=new Set;for(let K of h.values())K.traverse(ve=>{ve.geometry&&Te.add(ve.geometry),ve.material&&ye.add(ve.material)});for(let K of Te)K.dispose();for(let K of ye)K.dispose();l?.dispose(),l?.forceContextLoss()}}var Jw=0,Kw=Date.now().toString(36)+"-"+Math.random().toString(36).slice(2),Uo=()=>globalThis.crypto?.randomUUID?.()??Kw+"-"+ ++Jw;var jm=[{eyes:[[196,347,35,12,4],[334,345,35,12,-4]],mouth:[267,51,[505,505,505,505,505,507,505,504,504,503,502]]},{eyes:[[188,313,36,11,1],[335,312,36,11,-1]],mouth:[263,60,[469,468,467,466,467,468,467,466,466,467,468]]},{eyes:[[415,502,62,19,7],[663,497,61,19,-7]],mouth:[547,90,[765,765,762,758,757,759,758,755,757,760,759]]}],ud=n=>Math.max(0,Math.min(n,1));function ln(n){let e=ud(n);return e*e*(3-2*e)}function Qw(n,e){let t=(n+e*1.01)%17.3,i=0;for(let r of[1.37,5.8,8.97,9.31,14.22]){let a=t-r;i=Math.max(i,ln(a/.079)*(1-ln((a-.104)/.129)))}let s=(r,a)=>ln((t-r)/.082)-ln((t-a)/.089);return{blink:i,gaze:s(2.64,3.21)-.74*s(5.9,6.78)+.6*s(12.17,12.62)}}function Zm(n,e,t,i,s){let r=n.getImageData(e,t,i,s),a=n.createImageData(i,s),o=r.data,l=a.data;function c(h,f,p,m=1,v=1){let g=Math.max(0,Math.min(i-1.001,f-e)),u=Math.max(0,Math.min(s-1.001,p-t)),x=Math.floor(g),y=Math.floor(u),M=(y*i+x)*4,_=g-x,A=u-y;for(let C=0;C<3;C++){let I=M+C,b=I+i*4;l[h+C]=o[h+C]*(1-v)+v*m*((1-A)*(o[I]*(1-_)+o[I+4]*_)+A*(o[b]*(1-_)+o[b+4]*_))}}let d=!1;return h=>{if(!h){d&&n.putImageData(r,e,t),d=!1;return}l.set(o),h(e,t,i,s,l,c),n.putImageData(a,e,t),d=!0}}function e_(n,[e,t,i,s,r]){let a=Zm(n,e-i-2,t-2*s-8,2*i+4,6*s+16);return({blink:o,gaze:l})=>a((o||l)&&((c,d,h,f,p,m)=>{for(let v=e-i;v<=e+i;v++){let g=(v-e)/i,u=1-g*g,x=t+g*r+Math.abs(g)*s*.42,y=x-u*s,M=x+u*s,_=y+u*s*(Math.sin((o-.5)*Math.PI)+1);for(let A=Math.floor(y-s*.63);A<=M;A++){let C=((A-d)*h+v-c)*4;if(o&&A<=_){let I=_-A,b=Math.exp(-((I/(s*.17))**2)),S=Math.sin(Math.PI*ud(I/(2.36*s))),k=ln((A-y+s*.63)/(s*.63))*ln(u*4)*ln(o*4),U=t+1.62*s+I*.44;m(C,v,U,(.56+.32*S-.38*b)*(1-.24*g*g),k)}else if(l&&A>y){let I=ln((1.28-Math.hypot(v-e,A-t)/s)*2.7);m(C,v-l*s*.115*I,A+.36*I*Math.abs(l))}}}}))}function t_(n,[e,t,i]){let s=i[5],r=Zm(n,e-2*t,s-t,4*t,3*t);return({open:a,spread:o})=>r(a>.012&&((l,c,d,h,f,p)=>{let m=a*.116,v=2.27*t;for(let g=l;g<l+d;g++){let u=(g-e)/t,x=Math.abs(u),y=ud((1+u)/2)*(i.length-1),M=Math.floor(y),_=i[M]+(y-M)*((i[M+1]??i[M])-i[M]),A=ud(1-(u/(.84+o*.14))**2),C=v*Math.sin(m)*A,I=_-C*.22,b=_+C*.78;for(let S=c;S<c+h;S++){let k=((S-c)*d+g-l)*4;if(S>I&&S<b){let B=(S-I)/t,z=Math.abs(Math.sin(u*14.5)),G=ln((.048+.027*o+.021*z-(S-s)/t)*58)*ln(B*42)*ln((.69-x)*4)*ln(C/(t*.13)),V=A*(.76+.22*z)*(1-.23*u),xe=ln((S-I)/C-.47)*A;f[k]=26+V*G*113+27*xe,f[k+1]=10+V*G*105+11*xe,f[k+2]=12+V*G*89+9*xe;continue}let U=(S-_)/t,E=ln(1-Math.abs(U)*1.7)*ln((1.25-x)*2.6),R=(g-e)*a*(.047-o*.096)*E,O=ln(U/.68)*ln((2-U)/.94)*ln((1.9-x)/1.25),D=v*Math.sin(m*.59)+t*U*(Math.cos(m)-1),N=S<=I?-.22*C*ln((U+.65)*2):C*.78*(1-ln(U/.68))+D*O;(R||N)&&p(k,g+R,S-N)}}}))}function Jm(n,e){let t=window.matchMedia("(prefers-reduced-motion: reduce)"),i=document.createElement("canvas");i.setAttribute("aria-hidden","true"),n.append(i);let s=i.getContext("2d",{willReadFrequently:!0}),r,a,o,l,c,d,h=0,f=0,p;function m(g){r=requestAnimationFrame(m);let u=g-d;if(u<23)return;d=g;let x=p?.(g),y=x?.open>h?32:24;h=x?h+(x.open-h)*(1-Math.exp(-y*u/1e3)):0,f+=((x?.spread||0)-f)*(1-Math.exp(-17*u/1e3)),e.style.setProperty("--level",(x?.level||0).toFixed(2)),l?.(Qw((g-c)/1e3,a),{open:h,spread:f})}function v(){if(cancelAnimationFrame(r),i.hidden=!0,l=null,h=f=0,e.style.removeProperty("--level"),t.matches||!s||!o?.naturalWidth)return;let g=a===2,u=i.width=g?1024:512,x=i.height=g?1536:1024;s.drawImage(o,g?0:a*u,0,u,x,0,0,u,x);try{let y=jm[a].eyes.map(_=>e_(s,_)),M=t_(s,jm[a].mouth);l=(_,A)=>{for(let C of y)C(_);M(A)}}catch{return}i.hidden=!1,c=d=performance.now(),r=requestAnimationFrame(m)}return t.addEventListener("change",v),{show(g){a=g,o&&(o.onload=null),o=new Image,v();let u=g===2?"forecaster.png":"cast.png";o.onload=v,o.src=window.CA_EMBEDDED?.[u]||new URL("./assets/"+u,document.baseURI).href},listen(g){p=g},dispose(){cancelAnimationFrame(r),t.removeEventListener("change",v),o&&(o.onload=null),i.remove(),l=o=p=null}}}function n_(n){let e=.5+.32*Math.sin(n*25)+.16*Math.sin(n*41);return{level:e,open:e*.76,spread:.45+.34*Math.sin(n*14)}}var zs=[],md=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="${n}"/></svg>`,Km=md("M3 12h18m-7-7 7 7-7 7"),i_=Array.from({length:39},(n,e)=>`<i style="height:${12+Math.abs(Math.sin(e*2.4)*Math.sin(e*.37))*85}%"></i>`).join("");function Qm(n,{onLaunch:e,onSkip:t=e,world:i}){zs=i.briefing.speakers;let s=z=>String(z??"").replace(/[&<>"']/g,G=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[G]),r=document.activeElement,a=document.createElement("section");a.className="wf-cast",a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.setAttribute("aria-label","Operation Coral Sentry mission briefing"),a.setAttribute("aria-describedby","wf-fiction-notice"),a.innerHTML=`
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
        <button type="button" data-skip title="Skip briefing (Esc)">SKIP TO LIVE EXERCISE ${md("M4 6l6 6-6 6m9-12 6 6-6 6")}</button>
      </div>
      <aside id="wf-fiction-notice" class="cast-disclosure"><b>Fictional exercise</b><span>The places, bases and satellites are real. The crisis, the units and every image are invented for training. None of it is real intelligence.</span></aside>
      <div class="cast-main">
        <div class="cast-video">
          <div class="cast-face" aria-hidden="true"></div>
          <div class="cast-live"><span>COMMS</span> <b></b></div>
          <div class="cast-signal">${md("M3 19v-3m5 3v-7m5 7V8m5 11V4")}</div>
          <div class="cast-wave" aria-hidden="true">${i_}</div>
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
          ${zs.map((z,G)=>`<button type="button" data-chapter="${G}" title="${s(z.name)} \xB7 ${s(z.role)}" style="--pos:${50*G}%">
            <i></i><span>${s(z.name)}<small>${s(z.role)}</small></span></button>`).join("")}
        </div>
        <button type="button" data-back aria-label="Previous speaker" title="Previous speaker (Left arrow)">${Km}</button>
        <button type="button" data-next><span></span>${Km}</button>
      </div>
    </div>`,n.append(a);let o=z=>a.querySelector(z),l=[...a.querySelectorAll("[data-chapter]")],c=o("[data-voice]"),d=Jm(o(".cast-face"),o(".cast-wave")),h=window.speechSynthesis,f=0,p=!1,m=!1,v=!1,g;function u(){d.listen(null),g&&(g=null,h.cancel())}function x(z=!1){let G=z?"Voice unavailable":m?"Stop briefing":v?"Replay briefing":"Play briefing";c.disabled=z,c.title=G,c.setAttribute("aria-label",G),c.innerHTML=md(m?"M6 6h12v12H6z":v?"M4 10a8 8 0 1 1 2 8M4 4v6h6":"M7 4l12 8-12 8z")+G,a.dataset.playing=String(m)}function y(z=!1){m=!1,u(),x(z)}function M(){m&&!p&&y()}function _(){document.hidden&&M()}function A(){p||!m||(f<zs.length-1?b(f+1):(v=!0,y()))}function C(){if(u(),!h||!window.SpeechSynthesisUtterance){y(!0);return}let z=f===0?o(".cast-disclosure span").textContent+" ":"",G=g=new window.SpeechSynthesisUtterance(z+zs[f].line);G.lang="en-US",G.rate=.97,G.pitch=[1,.86,1.08][f];let V;G.onstart=()=>{g===G&&(V=performance.now(),d.listen(xe=>n_((xe-V)/1e3)))},G.onboundary=()=>{V=performance.now()},G.onend=()=>{g===G&&(g=null,A())},G.onerror=()=>{g===G&&(g=null,y(!0))};try{h.speak(G)}catch{y(!0)}}function I(){u(),x(),m&&C()}function b(z){f=z,v=!1,d.show(z);let G=zs[z];a.style.setProperty("--pos",z*50+"%"),a.dataset.channel=z,o(".cast-live b").textContent="CH 0"+(z+1),o(".cast-role span").textContent=G.role,o(".cast-role b").textContent="0"+(z+1)+" / 0"+zs.length,o("h2").textContent=G.name,o("p").textContent="\u201C"+G.line+"\u201D",o(".cast-label").textContent=G.label,o(".cast-still strong").textContent=G.still,o(".cast-still span").textContent=G.note,o("[data-back]").disabled=!z,o("[data-next] span").textContent=z===zs.length-1?"ENTER THE WATCHFLOOR":"CONTINUE BRIEFING",l.forEach((V,xe)=>V.setAttribute("aria-pressed",String(z===xe))),I()}function S(){p||(p=!0,window.removeEventListener("keydown",R,!0),document.removeEventListener("visibilitychange",_),u(),d.dispose(),a.remove(),r?.focus?.({preventScroll:!0}))}function k(z){p||(S(),z())}function U(){f<zs.length-1?b(f+1):k(e)}function E(){f&&b(f-1)}function R(z){if(z.altKey||z.ctrlKey||z.metaKey)return;if(z.key==="Tab"){let V=[...a.querySelectorAll("button:enabled")],xe=V.indexOf(document.activeElement);if(xe>=0&&xe!==(z.shiftKey?0:V.length-1))return;z.preventDefault(),V[z.shiftKey?V.length-1:0].focus();return}let G=z.key==="Escape"?()=>k(t):z.key==="ArrowLeft"?E:z.key==="ArrowRight"||["Enter"," "].includes(z.key)&&!a.contains(z.target)?U:null;G&&(z.preventDefault(),z.stopPropagation(),z.repeat||G())}l.forEach((z,G)=>z.onclick=()=>b(G)),o("[data-next]").onclick=U,o("[data-back]").onclick=E,o("[data-skip]").onclick=()=>k(t),c.onclick=()=>{if(m){y();return}m=!0,v?b(0):I()},b(0),window.addEventListener("keydown",R,!0),document.addEventListener("visibilitychange",_);let O=a.getBoundingClientRect(),D=z=>{if(z.disabled||z.hidden||window.getComputedStyle(z).visibility!=="visible")return!1;let G=z.getBoundingClientRect();return G.width>0&&G.height>0&&G.top>=Math.max(0,O.top)&&G.bottom<=Math.min(window.innerHeight,O.bottom)&&G.left>=Math.max(0,O.left)&&G.right<=Math.min(window.innerWidth,O.right)},N=o("[data-next]"),B=[N,c,o("[data-skip]")].find(D);return B?B.focus({preventScroll:!0}):N.focus(),S}function e0(){let n,e,t,i,s,r,a,o,l=-10,c=!1,d=!1;function h(x,y=0){let M=n.createGain();return M.gain.value=y,M.connect(x),M}function f(x,y,M,_=1){let A=n.createBufferSource(),C=n.createBiquadFilter();return A.buffer=t,A.playbackRate.value=_,C.type=x,C.frequency.value=y,C.Q.value=.65,A.connect(C).connect(M),{source:A,filter:C}}function p(x,y,M,_){let A=h(e),C=A;n.createStereoPanner&&(C=n.createStereoPanner(),C.pan.value=_,C.connect(A));let{source:I,filter:b}=f(x,y,C,M);return I.loop=!0,I.start(0,Math.random()*t.duration),(S,k,U)=>{b.frequency.setTargetAtTime(k,S,.45),A.gain.setTargetAtTime(U,S,.55)}}function m(){let x=globalThis.AudioContext||globalThis.webkitAudioContext;if(!x)throw new Error("Web Audio unavailable");n=new x,e=h(n.destination,.13),t=n.createBuffer(1,n.sampleRate*7,n.sampleRate);let y=t.getChannelData(0);for(let M=0;M<y.length;M++)y[M]=Math.random()*2-1;i=p("lowpass",240,.831,-.22),s=p("bandpass",1200,1.013,.32),r=p("bandpass",470,.967,-.37),a=h(e);for(let[M,_]of[[55,.042],[82.41,.027],[110.14,.017],[164.81,.009]]){let A=n.createOscillator();A.frequency.value=M,A.connect(h(a,_)),A.start()}}function v(x,y,M,_){let A=h(e);return A.gain.setValueAtTime(0,x),A.gain.linearRampToValueAtTime(y,x+M),A.gain.exponentialRampToValueAtTime(1e-4,x+_),A}function g(x){let y=n.currentTime;for(let[M,_,A]of[[1,.15,1.4],[2.002,.035,.68]]){let C=n.createOscillator();C.frequency.value=x*M,C.connect(v(y,_,.018,A)),C.start(y),C.stop(y+A)}}function u(){c=!1,e?.disconnect(),n?.close().catch(()=>{}),n=e=t=i=s=r=a=null}return{async enable(x){if(!(d||c===x)){if(!x){c=!1,await n.suspend();return}try{if(n||m(),await n.resume(),d)return;c=!0,o=void 0,g(330)}catch(y){throw u(),y}}},update(x,y,M,_){if(!c||n.state!=="running")return;let A=n.currentTime,C=A*.73+.43*Math.sin(A*.21),I=.5+.5*Math.sin(C),b=(.5+.5*Math.sin(C-.65))**3,S=.5+.28*Math.sin(A*.39)+.22*Math.sin(A*.93);if(i(A,M?260+270*I:200,M?.31+.25*I:.085),s(A,980+650*b,M?.023+.105*b:0),r(A,380+360*S,M?.075+.115*S:.018),a.gain.setTargetAtTime((M?.46:.88)+.09*Math.sin(A*.17),A,1.2),_&&o!=null&&x>o&&x-o<900&&A-l>1.2){let k=y.find(U=>U.t>o&&U.t<=x&&["collection_result","white_inject"].includes(U.kind));k&&(g(k.kind==="white_inject"?247:494),l=A)}o=x},airCue(x){if(!c||n.state!=="running")return;let y=n.currentTime,M=x==="cut",_=v(y,M?.57:.72,M?.013:.16,M?.71:.92),{source:A,filter:C}=f(M?"lowpass":"bandpass",M?210:230,_);if(C.frequency.exponentialRampToValueAtTime(M?38:1420,y+(M?.5:.19)),M||C.frequency.exponentialRampToValueAtTime(115,y+.78),A.start(y),A.stop(y+1),M){let I=n.createOscillator();I.frequency.setValueAtTime(100,y),I.frequency.exponentialRampToValueAtTime(33,y+.8),I.connect(v(y,.81,.008,1.4)),I.start(y),I.stop(y+1.5)}},shutter(){if(!c||n.state!=="running")return;let x=n.currentTime;for(let[y,M,_]of[[0,2800,.74],[.064,1250,.58]]){let A=x+y,{source:C}=f("bandpass",M,v(A,_,.002,.055));C.start(A,Math.random()*(t.duration-.1)),C.stop(A+.055)}},destroy(){d=!0,u()}}}function t0(n,e){if(n.kind==="satellite"){let i=(e?.meta?.rules?.satellite_min_elevation?.[n.sensor]??25)*Math.PI/180,s=n.route?.[0]?.alt||550;return 6371.0088*(Math.acos(6371.0088/(6371.0088+s)*Math.cos(i))-i)}if(!n.profiles)return 0;let t=n.profiles[n.profileAt?.(0)||Object.keys(n.profiles)[0]];return t.range_km||t.ref_km*1.7}var s_=(n,e)=>!!n.groundAt?.(e),r_=()=>!1,a_=(n,e)=>new Set((n.assets||[]).filter(t=>t.lostAt!=null&&e>=t.lostAt).map(t=>t.id)),o_=`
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
}`,l_=`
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
}`;function n0(n,e,t){let i=e.filter(c=>c.side==="blue"&&c.route?.length&&t0(c)>0);if(!i.length)return()=>{};let s=new ao(new bi(.82,1.18,96,3),new jt({vertexShader:o_,fragmentShader:l_,transparent:!0,depthWrite:!1}),i.length);s.name="Blue game coverage",s.visible=!1,s.frustumCulled=!1,s.instanceMatrix.setUsage(Jh),n.add(s);let r=new W,a=new W,o=new W,l=new _t;return function(d,h,f,p){if(s.visible=h,!h)return;let m=p?a_(p,d):new Set;for(let v=0;v<i.length;v++){let g=f?.get(i[v].id)?.asset??i[v];if(s_(g,d)||r_(g,d)||m.has(g.id)){s.setMatrixAt(v,l.makeScale(0,0,0));continue}let{lat:u,lon:x}=Fs(g.route,d);t(u,x,2,r);let y=g.profiles?g.profiles[g.profileAt?.(d)]||Object.values(g.profiles)[0]:null,M=r.length()*Math.sin((y?y.range_km||y.ref_km*1.7:t0(g,p))/6371.0088);t(0,x+90,0,a).setLength(M),o.crossVectors(r,a).setLength(M),l.makeBasis(a,o,r).setPosition(r),s.setMatrixAt(v,l)}s.instanceMatrix.needsUpdate=!0}}var i0={target:15848096,sam:16739157,patrol:16751189,laser:10354554,jammer:13081599,base:7724287,comms:9418697},c_={target:"\u25CE",sam:"\u25B2",patrol:"\u2708",laser:"\u2726",jammer:"\u224B",base:"\u2302",comms:"\u21C4"};function s0(n,e,t,i){let s=new St;s.name="Sites",n.add(s);let r=new Map;function a(c){let d=document.createElement(c.kind==="target"?"button":"div");d.className="wf-site "+c.kind,c.kind==="target"&&(d.type="button",d.onclick=()=>i?.(c.id)),d.style.cssText="position:absolute;left:0;top:0;display:none;pointer-events:"+(c.kind==="target"?"auto":"none"),d.innerHTML="<i></i><span><b></b><small></small></span>",d.firstChild.textContent=c_[c.kind]||"\u2022",e.appendChild(d);let h=null;if(c.ringKm>0){let f=Array.from({length:97},(p,m)=>{let v=ya(c,m*3.75,c.ringKm);return t(v.lat,v.lon,3)});h=new Fi(new Et().setFromPoints(f),c.dashed?new dr({color:i0[c.kind],transparent:!0,opacity:.55,dashSize:.35,gapSize:.28,depthWrite:!1}):new Gn({color:i0[c.kind],transparent:!0,opacity:.6,depthWrite:!1})),c.dashed&&h.computeLineDistances(),h.frustumCulled=!1,s.add(h)}return{el:d,ring:h,anchor:t(c.lat,c.lon,2),key:o(c)}}let o=c=>[c.kind,c.lat,c.lon,c.ringKm||0,!!c.dashed].join();function l(c){c.el.remove(),c.ring&&(s.remove(c.ring),c.ring.geometry.dispose(),c.ring.material.dispose())}return function(d=[],{project:h,visibleFromCamera:f,width:p,height:m,hidden:v,occupied:g=[],labels:u=!0}){let x=new Map(d.map(_=>[_.id,_]));for(let[_,A]of r)(!x.has(_)||A.key!==o(x.get(_)))&&(l(A),r.delete(_));s.visible=!v;let y=[],M=(_,A,C)=>y.some(I=>_<I.x+I.w&&_+C>I.x&&Math.abs(A-I.y)<26);for(let _ of[...d].sort((A,C)=>(C.kind==="target")-(A.kind==="target")||!!C.alert-!!A.alert)){let A=r.get(_.id);A||r.set(_.id,A=a(_)),A.ring&&(A.ring.visible=_.rings!==!1,A.ring.material.opacity=_.faint?.22:_.dashed?.5:.62);let C=h(A.anchor),I=!v&&C.z>-1&&C.z<1&&C.x>0&&C.x<p&&C.y>0&&C.y<m&&f(A.anchor);if(A.el.style.display=I?"flex":"none",!I)continue;let[b,S]=[A.el.querySelector("b"),A.el.querySelector("small")];b.textContent!==_.label&&(b.textContent=_.label),S.textContent!==(_.sub||"")&&(S.textContent=_.sub||""),A.el.classList.toggle("alert",!!_.alert);let k=34+6.6*Math.max(_.label.length,(_.sub||"").length*.9),U=_.kind!=="target"&&(!u||M(C.x-12,C.y,k));A.el.classList.toggle("bare",U),y.push({x:C.x-12,y:C.y,w:U?24:k}),A.el.style.transform=`translate(${Math.round(C.x)}px,${Math.round(C.y)}px)`,_.kind==="target"&&g.push({left:C.x-8,right:C.x+150,cy:C.y})}}}var vd=n=>Math.max(0,Math.min(1,n));function gd(n,e,t){let i=Math.imul(n,374761393)+Math.imul(e,668265263)+Math.imul(t,2147483647)>>>0;return i=Math.imul(i^i>>>13,1274126177)>>>0,i=(i^i>>>16)>>>0,(i&16777215)/16777216}function Df(n,e,t){let i=Math.floor(n),s=Math.floor(e),r=n-i,a=e-s;r=r*r*(3-2*r),a=a*a*(3-2*a);let o=gd(i,s,t),l=gd(i+1,s,t),c=gd(i,s+1,t),d=gd(i+1,s+1,t);return(o+(l-o)*r)*(1-a)+(c+(d-c)*r)*a}function xd(n,e,t,i=4){let s=0,r=1,a=0;for(let o=0;o<i;o++)s+=r*Df(n*2**o,e*2**o,t+101*o),a+=r,r*=.5;return s/a}function d_(n,e){if(n.kind==="typhoon")return 1;let t=(e-n.t0)/(n.t1-n.t0);return t<=0||t>=1?0:Math.min(1,t/.3,(1-t)/.3)}function bd(n,e,t,i){let s=n.noise_seed,r=n.flow,a=i,o=(t-r.u*a)/3.2,l=(e-r.v*a)/3.2,c=(t-1.1*r.u*a)/1.3+40,d=(e-1.1*r.v*a)/1.3+40,h=Df(o*.7+9,l*.7+9,s+7)-.5,f=.62*xd(o+h,l-h,s,4)+.38*xd(c,d,s+31,3),p=.05*Math.exp(-(((e-8)/6)**2))-.05*Math.exp(-(((e-22)/5)**2)),m=xd((t-r.u*a)/9+5,(e-r.v*a)/9+5,s+77,2),v=vd((f+p+.55*(m-.5)-(n.base??.37))*(n.gain??2.3))*.84,g=.55+.45*xd((t-r.u*a)/.9+3,(e-r.v*a)/.9,s+55,3),u=Math.cos(e*Math.PI/180);for(let x of n.systems||[]){let y=d_(x,a);if(y<=0)continue;let M=(t-(x.lon0+x.dlon*a))*111.2*u,_=(e-(x.lat0+x.dlat*a))*111.2,A;if(x.kind==="typhoon"){let C=Math.hypot(M,_)+1e-6,I=Math.atan2(_,M),b=x.r_km,S=Math.exp(-((C/(.42*b))**2)),k=1-Math.exp(-((C/26)**2)),U=.5+.5*Math.cos(2*(I+2.3*Math.log(C/45+1)-x.spin*a-x.phase));A=vd(1.05*S*k+.9*Math.exp(-((C/(1.7*b))**2))*U**1.3*(.5+.5*g))}else if(x.kind==="front"){let C=Math.cos(x.rot),I=Math.sin(x.rot),b=M*C+_*I,S=-M*I+_*C+(x.bend||0)*b*b/x.len_km,k=x.wid_km*(.7+.6*Df(b/180+3,x.len_km,s+5));A=Math.exp(-((S/k)**2))*Math.exp(-((b/x.len_km)**4))*(.4+.6*g)}else A=Math.exp(-((Math.hypot(M,_)/x.r_km)**2))*(.35+.65*g);v=Math.max(v,vd(A*y*x.peak))}return v}var r0=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];function wr(n,e,t,i,s=.25){let r=0;for(let[a,o]of r0){let l=vd((bd(n,e+o*s,t+a*s,i)-.12)/.68);r+=l*l*(3-2*l)}return r/r0.length}function _r(n,e=90,t=.5){let i=Math.max(10,Math.min(90,e));return(1-Math.min(Math.max(n,0),.995))**(1+t*Math.tan((90-i)*Math.PI/180))}function yd(n,e,t,i){return bd(n,e,t,i)>=(n.severe??.86)}function zo(n,e){let t=[0,3,5.5].map(r=>e*6+r),i=n.weather,s=Object.values(n.sectors).sort((r,a)=>r.id<a.id?-1:1).map(r=>({sector:r.id,name:r.name,clear:t.map(a=>_r(wr(i,r.lat,r.lon,a),90,i.cloud_aspect)),severe:t.some(a=>yd(i,r.lat,r.lon,a))}));return{hours:t,rows:s,pattern:i.pattern_text,wind:String(i.flow.from_deg).padStart(3,"0")+"\xB0 at "+i.flow.knots+" kt ("+Math.round(i.flow.speed_kmh)+" km/h)"}}var _a=[106,4,42,24],Of=[-161,18,7,5],a0=_a[2],Nf=_a[3]+Of[3],Mr=72;function o0(n=globalThis.CA_GEO?.land50){if(!n?.length)return null;let e=document.createElement("canvas");e.width=a0*Mr,e.height=Nf*Mr;let t=e.getContext("2d",{alpha:!1});if(!t)return null;function i([s,r,a,o],l){t.save(),t.setTransform(Mr,0,0,-Mr,-s*Mr,(Nf+r-l)*Mr),t.beginPath(),t.rect(s,r,a,o),t.clip(),t.beginPath();for(let c of n){t.moveTo(...c[0]);for(let d=1;d<c.length;d++)t.lineTo(...c[d]);t.closePath()}t.lineJoin="round",t.lineWidth=.32,t.strokeStyle="#00ff00",t.stroke(),t.globalCompositeOperation="lighter",t.fillStyle="#ff0000",t.fill(),t.restore()}return i(_a,0),i(Of,_a[3]),new Cn(e)}var l0=`
uniform sampler2D coastMap;
vec3 regionalCoast(vec2 uv, float pixel) {
  vec2 ll = uv * vec2(360.,180.) - vec2(180.,90.);
  bool islands = ll.x < 0.;
  vec4 tile = islands ? vec4(${Of.join(",")}) : vec4(${_a.join(",")});
  vec2 xy = ll - tile.xy;
  vec2 inset = min(xy, tile.zw - xy);
  float fade = smoothstep(0., .65, min(inset.x, inset.y));
  if (fade <= 0.) return vec3(0.);
  if (islands) xy.y += ${_a[3]}.;
  vec2 st = xy / vec2(${a0}., ${Nf}.);
  vec2 band = textureLod(coastMap, st, 3.).rg;
  float footprint = max(pixel * ${Mr}., .001);
  float land = textureLod(coastMap, st, max(0., log2(footprint))).r;
  float aa = clamp(footprint * .55, .08, .5);
  float cover = mix(smoothstep(.5-aa, .5+aa, land), land, smoothstep(.5, 1., footprint));
  return vec3(cover, fade * smoothstep(.02, .98, band.g), band.r);
}`;function c0(){let n=new Et;return n.setAttribute("position",new ct([-1,-1,0,3,-1,0,-1,3,0],3)),n.setIndex([0,1,2]),n}var d0=`
varying vec3 photoRay;
void main() {
  vec2 scale = vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  vec2 slope = (position.xy + projectionMatrix[2].xy) / scale;
  photoRay = vec3(slope,-1.) * mat3(viewMatrix);
  gl_Position = vec4(position.xy,0.,1.);
}`,Ff=`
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
`;var Ma=n=>n.name,Uf=(n,e)=>!!n.groundAt?.(e),h_=()=>!1,f_=(n,e,t)=>{let i=(n.assets||[]).find(s=>s.id===e);return i?.lostAt!=null&&t>=i.lostAt},h0=()=>new Map,p_=(n,e)=>e,u_=()=>null,m_=()=>"",g_=()=>0,x_=()=>()=>{},v_=()=>()=>{},b_=()=>()=>null,y_=()=>null,Yn=100,m0=7,Hf=Yn/6371.0088,Sr=Math.PI/180,w_=new W(0,1,0),f0={blue:7724287,red:16742749,neutral:15321480},ps=new W,nn=ai.clamp;function __(n,e){return n>=13500&&(e==null||e>4)?"earth-lights.jpg":"earth-lights-small.jpg"}function Zt(n,e,t=0,i=new W){let s=n*Sr,r=e*Sr,a=Yn+t*Hf;return i.set(a*Math.cos(s)*Math.cos(r),a*Math.sin(s),-a*Math.cos(s)*Math.sin(r))}function Bs(n,e){if(!n?.length)return{lat:0,lon:0,alt:0};if(e<=n[0].t)return n[0];if(e>=n[n.length-1].t)return n[n.length-1];let t=0,i=n.length-1;for(;i-t>1;){let h=t+i>>>1;n[h].t<=e?t=h:i=h}let s=n[t],r=n[i],a=(e-s.t)/Math.max(1e-9,r.t-s.t),o=Zt(s.lat,s.lon).normalize(),l=Zt(r.lat,r.lon).normalize(),c=Math.acos(nn(o.dot(l),-1,1)),d=Math.sin(c);return Math.abs(d)>1e-6?o.multiplyScalar(Math.sin((1-a)*c)/d).addScaledVector(l,Math.sin(a*c)/d):o.lerp(l,a).normalize(),{lat:Math.atan2(o.y,Math.hypot(o.x,o.z))/Sr,lon:Math.atan2(-o.z,o.x)/Sr,alt:(s.alt||0)+((r.alt||0)-(s.alt||0))*a}}function wd(n,e){let t=new Date(n+e*1e3),i=t.getUTCFullYear(),s=Math.floor((t-Date.UTC(i,0,0))/864e5),r=(Date.UTC(i+1,0,1)-Date.UTC(i,0,1))/864e5,a=t.getUTCHours()+t.getUTCMinutes()/60+(t.getUTCSeconds()+t.getUTCMilliseconds()/1e3)/3600,o=2*Math.PI/r*(s-1+(a-12)/24),l=.006918-.399912*Math.cos(o)+.070257*Math.sin(o)-.006758*Math.cos(2*o)+907e-6*Math.sin(2*o)-.002697*Math.cos(3*o)+.00148*Math.sin(3*o),c=229.18*(75e-6+.001868*Math.cos(o)-.032077*Math.sin(o)-.014615*Math.cos(2*o)-.040849*Math.sin(2*o));return Zt(l/Sr,180-a*15-c/4).normalize()}var zf=`
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
void main() {
 vUv = uv;
 vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
 vNormal = normalize(mat3(modelMatrix) * normal);
 gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
}`;function M_(){let t=g0(76217),i=Float32Array.from({length:256*256},()=>t()*2-1),s=new Float32Array(i.length),r=new Uint8ClampedArray(i.length*4);function a(l,c,d){let h=Math.floor(l),f=Math.floor(c),p=d-1,m=h&p,v=h+1&p,g=(f&p)*256,u=(f+1&p)*256;return l-=h,c-=f,l*=l*(3-2*l),c*=c*(3-2*c),(i[m+g]*(1-l)+i[v+g]*l)*(1-c)+(i[m+u]*(1-l)+i[v+u]*l)*c}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let d=l*256+c,h=10*a(c/32,l/32,8)+3*a(c/8,l/8,32),f=10*a(l/32+3,c/32,8)+3*a(l/8+5,c/8,32),p=0;for(let m=8;m<=128;m*=2){let v=m/256,g=1-Math.abs(a((c+h)*v,(l+f)*v,m));p+=g*g*(4/m)}s[d]=p,r[d*4+2]=128+10*h,r[d*4+3]=255*p}for(let l=0;l<256;l++)for(let c=0;c<256;c++){let d=l*256+c;r[d*4]=128+560*(s[l*256+(c-1&255)]-s[l*256+(c+1&255)]),r[d*4+1]=128+560*(s[(l-1&255)*256+c]-s[(l+1&255)*256+c])}let o=new Oi(new Uint8Array(r.buffer),256,256);return o.wrapS=o.wrapT=ti,o.magFilter=Yt,o.minFilter=Bi,o.generateMipmaps=o.needsUpdate=!0,o}var S_=`
${l0}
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
${Ff}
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
}`,E_=`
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
}`,T_=`
uniform sampler2D cloudMap;
uniform sampler2D reliefMap;
uniform vec3 sunDir;
uniform float time;
uniform float opacity;
${Ff}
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
}`;function g0(n=42){let e=n>>>0;return()=>(e=1664525*e+1013904223>>>0,e/4294967296)}function p0(n,e,t){let i=new Oi(new Uint8Array([n,e,t,255]),1,1);return i.needsUpdate=!0,i}function u0(n,e,t=.35,i=!1){let s=new Et().setFromPoints(n),r=i?new dr({color:e,transparent:!0,opacity:t,dashSize:.5,gapSize:.25,depthWrite:!1}):new Gn({color:e,transparent:!0,opacity:t,depthWrite:!1}),a=new Fi(s,r);return i&&a.computeLineDistances(),a}function Bf(n){return{lat:13,lon:125,range:nn(103/n,65,320),tilt:.64,heading:0,targetAlt:0,origin:0}}var Vf=n=>382/Math.min(1,n);function A_(n,e,t){return nn(n*e,m0,Math.max(520,Vf(t)-Yn,n))}function _d(n,e,t,i,s=5){return n.some(r=>e<r.right+s&&t>r.left-s&&Math.abs(i-r.cy)<25)}function R_(n,e,t,i,s){let r=Math.max(27,i+6),a=i*.5,o=[],l=new Map,c=new Map;for(let{x:d,y:h,stand:f}of n)for(let[p,m]of f.entries()){let v=h+(p-(f.length-1)*.5)*r;for(let g of[0,1,-1,2,-2,3,-3,4,-4]){let u=nn(v+g*r,a,t-a);if(!_d(o,d-a,d+a,u,2)){o.push({left:d-a,right:d+a,cy:u}),l.set(m,u);break}}}if(s)for(let{x:d,stand:h,tag:f}of n){if(!f)continue;let p=h.map(x=>l.get(x)).filter(Number.isFinite),m=Math.min(...p)-r/2-13,v=Math.max(...p)+r/2+13,g=Math.min(e-8,32+Math.ceil(f.textContent.length*6.7)),u=[d,d-g,d-g/2].map(x=>nn(x,4,e-g-4));for(let x of[m,v,m-26,v+26,m-52,v+52]){if(x<11||x>t-11)continue;let y=u.find(M=>!_d(o,M,M+g,x));if(y!==void 0){o.push({left:y,right:y+g,cy:x}),c.set(f,{left:y,top:x-10});break}}}return{occupied:o,slots:l,tags:c}}function C_(n,e=!0){return e?1-ai.smoothstep(n,12,25):1}function I_(n,e,t,i=!1){let s=Zt(e.lat,e.lon).normalize();n.zoom=nn(Number(t)||1,1,16);let r=i?2.9:204/Math.pow(n.zoom,.7);n.position.copy(s).multiplyScalar(Yn+r);let a=Zt(0,e.lon+90).normalize();n.up.crossVectors(s,a).normalize(),n.lookAt(0,0,0),n.updateProjectionMatrix()}function P_(n,e,t,i,s,r){let{x:a,y:o}=n.getSize(new Oe),{width:l,height:c}=e.canvas,d=n.getPixelRatio(),h=Math.min(1,Math.floor(a*d)/l,Math.floor(o*d)/c),f=h>=.6,p=Math.floor(l*h),m=Math.floor(c*h);try{return f?n.setViewport(0,0,p/d,m/d):n.setDrawingBufferSize(l,c,1),n.render(t,i),f?e.drawImage(n.domElement,0,n.domElement.height-m,p,m,0,0,l,c):e.drawImage(n.domElement,0,0),e.canvas}finally{f?n.setViewport(0,0,a,o):n.setDrawingBufferSize(a,o,d),n.getContext().isContextLost()||n.render(s,r)}}function k_(n,e,t,i){let s=new Map;return function(a,o,l,c=l){let d=Array.isArray(a);if(!d&&!s.size)return!1;for(let[f,p]of s)(!d||!a.some(m=>m.id===f))&&(p.remove(),s.delete(f));if(!d)return!1;let h=[];for(let{id:f,name:p,lat:m,lon:v,suggested:g}of a){let u=s.get(f);u||(u=n.ownerDocument.createElement("button"),u.type="button",u.className="wf-map-stop"+(g?" suggested":""),u.style.position="absolute",u.style.pointerEvents="auto",u.onclick=()=>{!u.disabled&&s.get(f)===u&&i?.(f)},s.set(f,u),n.appendChild(u)),u.textContent!==p&&(u.textContent=p);let x=Zt(m,v,1),{x:y,y:M,z:_}=e(x),A=_>-1&&_<1&&y>=0&&y<=o&&M>=0&&M<=l&&t(x);if(u.disabled=!A,u.style.visibility=A?"visible":"hidden",A){let C=o<140?y:nn(y,66,o-66),I=Math.min(l,c)-21,b=nn(M,21,I),S=[0,-42,42,-84,84,-126,126,-168,168,-210,210].map(U=>Math.round(b+U)).find(U=>U>=21&&U<=I&&!h.some(E=>Math.abs(C-E.x)<129&&Math.abs(U-E.y)<41));if(S==null){u.disabled=!0,u.style.visibility="hidden";continue}h.push({x:C,y:S}),u.style.left=Math.round(C)+"px",u.style.top=S+"px";let k=S-M;u.style.setProperty?.("--stop-distance",Math.hypot(y-C,k)+"px"),u.style.setProperty?.("--stop-angle",Math.atan2(-k,y-C)+"rad")}}return!0}}function L_(){let n;return{invalidate(){n=null},changed(e,t,i,s){let r=[i,s.contacts,s.stops,s.stopPanel?.offsetTop,s.quality,s.weather,s.coverage,s.orbits,s.trails,s.labels,s.encounters,s.cinematic];return n&&e===n.time&&r.every((a,o)=>a===n.layers[o])&&Object.keys(t).every(a=>Math.abs(t[a]-n.pose[a])<1e-7)?!1:(n={time:e,pose:{...t},layers:r},!0)}}}function x0(n,e,t={}){let i=L_(),s;try{s=new Ds({antialias:!0,alpha:!1,powerPreference:"high-performance"})}catch(H){let $=document.createElement("div");return $.className="world-fallback",$.setAttribute("role","status"),$.textContent="3D view unavailable. Enable WebGL 2 or hardware acceleration. The exercise timeline and collection controls remain available.",$.style.cssText="position:absolute;inset:25%;display:grid;place-items:center;color:#b4cad4;text-align:center;line-height:1.7;font:16px system-ui",n.appendChild($),t.onStatus?.("WebGL 2 unavailable \u2014 timeline mode"),{update(){},resize(){},setView(){},focus(){},setPayload(){return!1},renderCameraEarth(){return null},diagnostics:()=>({webgl:!1,error:String(H)}),destroy(){$.remove()}}}let r=s.domElement;r.setAttribute("aria-label","Operations map. Drag to orbit, scroll to zoom. Select a parked aircraft to task it, or an airborne aircraft or a satellite to open its sensor."),r.setAttribute("role","img"),r.tabIndex=0,r.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none",n.appendChild(r),s.setClearColor(66827,1),s.outputColorSpace=Vt,s.toneMapping=cs,s.toneMappingExposure=1.22;let a=new Ni,o=new Ni,l=new Xt(43,16/9,.1,500),c=x_(o),d=v_(o),h,f=new St;a.add(f);let p=b_(f),m=new Xt(43,1,.002,1800),v=document.createElement("div");v.className="world-labels",v.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2",n.appendChild(v);let g=!1,u=!1,x=0,y=null,M=null,_=performance.now(),A=60,C=Date.parse(e.epoch),I=Number.isFinite(C)?C:Date.UTC(2026,0,1),b={day:"loading",pacific:"loading",clouds:"loading",night:"loading"},S=new Set,k=p0(8,28,47),U=p0(0,0,0);S.add(k),S.add(U);let E={dayMap:{value:k},nightMap:{value:U},cloudMap:{value:U},sunDir:{value:wd(I,0)},time:{value:0},transit:{value:!1}};E.pacificMap={value:k},E.pacificReady={value:0},E.reliefMap={value:M_()},S.add(E.reliefMap.value),E.coastMap={value:o0()||U},S.add(E.coastMap.value);let R=new Mo,O=new URL("./assets/",document.baseURI);function D(H,$,Q,se=!1){R.load(window.CA_EMBEDDED?.[H]||new URL(H,O).href,be=>{if(g){be.dispose();return}se&&(be.colorSpace=Vt),$==="night"&&(be.format=ks),be.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),be.wrapS=$==="pacific"?ei:ti,$==="pacific"&&(E.pacificReady.value=1),S.add(be),Q.value=be,b[$]="ready",i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.(b.day==="ready"?"Select an aircraft to task it \xB7 Select a satellite or an airborne aircraft to open its sensor":"Loading Earth imagery")},void 0,()=>{if(!g){if(H==="earth-lights.jpg"){D("earth-lights-small.jpg",$,Q);return}b[$]="unavailable",t.onStatus?.($==="night"?"Night lights unavailable":`${$==="day"?"Earth":$} imagery unavailable \u2014 procedural fallback`)}})}D("earth-day.jpg","day",E.dayMap,!0),D("earth-pacific.jpg","pacific",E.pacificMap,!0);let N=__(s.capabilities.maxTextureSize,navigator.deviceMemory);D(N,"night",E.nightMap),D("earth-clouds.png","clouds",E.cloudMap);let B=c0(),z=new Wn(Yn,192,128),G=new Wn(Yn+.12,144,96),V=[[100.3,.4],[101.3,.13]].map(([H,$])=>({geometry:new Wn(H,128,80),strength:$}));function xe(H,$,Q){$.tracking={value:Q},$.cloudShadow={value:1};let se=new St;se.name=Q?"Blue Marble globe":"Earth photography",se.renderOrder=-3;let be=Q?{vertexShader:zf}:{vertexShader:d0,defines:{CAMERA_EARTH:1}};$.centerU={value:.5};let Ie=new gt(Q?z:B,new jt({...be,uniforms:$,fragmentShader:S_}));Ie.frustumCulled=Q,se.add(Ie);let Be=new St,nt={value:1};Be.renderOrder=-3;for(let{geometry:Je,strength:ke}of V)Be.add(new gt(Je,new jt({uniforms:{sunDir:$.sunDir,strength:{value:Q?ke*1.34:ke},atmosphereFade:nt},vertexShader:zf,fragmentShader:E_,transparent:!0,side:wn,depthWrite:!1,blending:ua})));let Qe={centerU:$.centerU,cloudMap:$.cloudMap,reliefMap:$.reliefMap,sunDir:$.sunDir,time:$.time,opacity:{value:.76}},je=new gt(Q?G:B,new jt({...be,uniforms:Qe,fragmentShader:T_,transparent:!0,depthWrite:!1}));return je.frustumCulled=Q,Q||(je.renderOrder=1),se.add(Be,je),H.add(se),{group:se,clouds:je,atmosphere:Be,atmosphereFade:nt,opacity:Qe.opacity}}let{clouds:ce,atmosphere:fe}=xe(o,E,!1),Fe={...E,time:{value:0},sunDir:{value:wd(I,0)},transit:{value:!1}},ee=xe(a,Fe,!0);function ue(H,$=x,Q=1,se=!1,be=null){if(g||u||!H||!Number.isFinite($))return null;let Ie=H.route?.length?Bs(H.route,$):H;if(!Number.isFinite(Ie.lat)||!Number.isFinite(Ie.lon))return null;h||(h=document.createElement("canvas"),h.width=1440,h.height=810);let Be=h.getContext("2d",{alpha:!1});return Be?(I_(l,Ie,Q,se),E.transit.value=se,E.centerU.value=Ie.lon/360+.5,ce.visible=fe.visible=!se,E.time.value=$,E.sunDir.value.copy(wd(I,$)),se&&d(l,E.sunDir.value),c(l,se?be:null,1.4),i.invalidate(),P_(s,Be,o,l,a,m)):null}let Z=Um();S.add(Z);let pe={atlas:{value:Z},sunDir:Fe.sunDir,spacing:{value:1}},Me=new gt(z,new jt({uniforms:pe,vertexShader:zf,fragmentShader:zm,transparent:!0,blending:tc,blendSrc:nc,blendDst:ic}));Me.renderOrder=-2,a.add(Me);let Le=new Ui(16773335,2.8);a.add(Le,new So(7575484,.7));let ye=g0(e.seed||42),Te=[],K=[];for(let H=0;H<3400;H++){let $=ye()*2-1,Q=ye()*Math.PI*2,se=650+ye()*300;Te.push(Math.sqrt(1-$*$)*Math.cos(Q)*se,$*se,Math.sqrt(1-$*$)*Math.sin(Q)*se);let be=.2+ye()*.65;K.push(be*.75,be*.84,be)}let ve=new Et;ve.setAttribute("position",new ct(Te,3)),ve.setAttribute("color",new ct(K,3));let me=new lo(ve,new aa({size:.65,vertexColors:!0,transparent:!0,opacity:.8,depthWrite:!1,sizeAttenuation:!0}));a.add(me);let Pe=[],F=[["SOUTH CHINA SEA",13.5,114,!0],["VIETNAM",16.5,106.4],["PHILIPPINES",13.1,123.2],["HAINAN",19.1,109.6],["TAIWAN",23.7,121.1],["BORNEO",2.1,114.8],["MALAYSIA",4.8,102.4]];for(let[H,$,Q,se]of F){let be=document.createElement("div");be.textContent=H,be.style.cssText=`position:absolute;left:0;top:0;color:${se?"rgba(191,220,225,.57)":"rgba(202,216,217,.45)"};font:${se?12:10}px system-ui;letter-spacing:${se?"4px":"2px"};white-space:nowrap;text-shadow:0 1px 8px #000;transform:translate(-50%,-50%)`,v.appendChild(be),Pe.push({el:be,pos:Zt($,Q,4),large:se})}let We=!1,Ne=k_(v,Qi,gs,t.onPickStop),J=[...e.assets||[],...e.satellites||[]].filter((H,$,Q)=>H.route?.length&&Q.findIndex(se=>se.id===H.id)===$),ie=new St;a.add(ie);let P=n0(ie,J,Zt),T=new Map,q=new Map,re=new St;a.add(re);for(let H of J){let $=f0[H.side]||f0.neutral,Q=document.createElement("div");Q.textContent=H.side==="red"?p_(e,H.id):Ma(H),H.side==="blue"&&(Q.className="wf-source-tag",Q.setAttribute("aria-label",Ma(H)),Q.title=(H.roster?.type||Ma(H))+" \xB7 Open live camera"),Q.role="button",Q.tabIndex=0;let se=()=>{!We&&Re(H)&&t.onSelect?.(H.id)};Q.onclick=se,Q.onkeydown=ke=>{(ke.key==="Enter"||ke.key===" ")&&(ke.preventDefault(),ke.stopPropagation(),se())},Q.style.cssText=`display:none;pointer-events:auto;cursor:pointer;position:absolute;left:0;top:0;color:#${new pt($).getHexString()};font:600 11px ui-monospace,SFMono-Regular,monospace;letter-spacing:.7px;white-space:nowrap;text-shadow:0 1px 4px #001016,0 0 12px #001016;transition:opacity .18s;padding:4px 7px;border-left:1px solid currentColor;background:linear-gradient(90deg,rgba(3,14,22,.75),transparent);`,v.appendChild(Q);let be=document.createElement("span"),Ie=H.side==="blue"&&["aircraft","drone"].includes(H.kind),Be=!!u_(H);if(Ie||Be){if(Ie&&H.home&&!q.has(H.home.id)){let ke=document.createElement("span");ke.className="wf-airfield",ke.textContent=H.home.name.split(" (")[0],ke.hidden=!0,v.appendChild(ke),q.set(H.home.id,ke)}be.className=Be?"wf-aircraft-pin red":"wf-aircraft-pin blue",be.style.cssText="position:absolute;left:0;top:0;line-height:0;pointer-events:none;filter:drop-shadow(0 1px 3px #001725)",be.innerHTML=Be?m_("100%"):Ns(H,"100%"),be.firstElementChild.style.display="block"}else be.className="wf-position "+H.side;be.setAttribute("aria-hidden","true"),be.style.display="none",v.appendChild(be);let nt=new Et;nt.setAttribute("position",new yn(new Float32Array(291),3));let Qe=new Fi(nt,new Gn({color:$,opacity:.5,transparent:!0,depthWrite:!1}));Qe.frustumCulled=!1,re.add(Qe);let je=new Et;je.setAttribute("position",new yn(new Float32Array(543),3));let Je=new Fi(je,new Gn({color:$,opacity:.16,transparent:!0,depthWrite:!1}));Je.frustumCulled=!1,Je.visible=!1,re.add(Je),T.set(H.id,{asset:H,label:Q,pin:be,aircraft:Ie,fighter:Be,trail:Qe,orbit:Je,p:new W,lastTrailTime:-1/0,screen:null})}let we,oe=document.createElement("span");oe.className="wf-pair-tag",oe.textContent="OPFOR  \xD7 2",oe.hidden=!0,v.appendChild(oe);let Ve=new St;a.add(Ve);let De=e.weather?.box?e.weather:null,Xe=()=>{};if(De){let[H,$]=De.box.lon,[Q,se]=De.box.lat,be=138,Ie=126,Be=document.createElement("canvas");Be.width=be,Be.height=Ie;let nt=Be.getContext("2d"),Qe=nt.createImageData(be,Ie),je=new Cn(Be);je.colorSpace=Vt,je.minFilter=je.magFilter=Yt,S.add(je);let Je=46,ke=42,ht=[],ft=[],en=[];for(let kt=0;kt<=ke;kt++)for(let Rt=0;Rt<=Je;Rt++){let _e=Zt(se+(Q-se)*kt/ke,H+($-H)*Rt/Je,9);ht.push(_e.x,_e.y,_e.z),ft.push(Rt/Je,1-kt/ke)}for(let kt=0;kt<ke;kt++)for(let Rt=0;Rt<Je;Rt++){let _e=kt*(Je+1)+Rt,et=_e+Je+1;en.push(_e,et,_e+1,_e+1,et,et+1)}let Dn=new Et;Dn.setAttribute("position",new ct(ht,3)),Dn.setAttribute("uv",new ct(ft,2)),Dn.setIndex(en);let tn=new gt(Dn,new Li({map:je,transparent:!0,depthWrite:!1,opacity:.9}));tn.renderOrder=-1,Ve.add(tn);let Ri=[[Q,H],[Q,$],[se,$],[se,H],[Q,H]].flatMap(([kt,Rt],_e,et)=>{if(!_e)return[];let[Lt,Tt]=et[_e-1];return Array.from({length:24},(Jn,Nn)=>Zt(Lt+(kt-Lt)*Nn/23,Tt+(Rt-Tt)*Nn/23,9))});Ve.add(u0(Ri,12575978,.22,!0));let At=-1;Xe=kt=>{let Rt=Math.floor(kt/600);if(Rt===At)return;At=Rt;let _e=Rt/6;for(let et=0;et<Ie;et++)for(let Lt=0;Lt<be;Lt++){let Tt=bd(De,se+(Q-se)*(et+.5)/Ie,H+($-H)*(Lt+.5)/be,_e),Jn=4*(et*be+Lt),Nn=236,fi=241,zn=243,js=255*nn((Tt-.12)/.5,0,1)*.8;if(Tt>.62){let Kn=nn((Tt-.62)/.2,0,1);Nn=120+115*Kn,fi=205+20*Kn,zn=110-50*Kn,js=215}if(Tt>.86){let Kn=nn((Tt-.86)/.1,0,1);Nn=235,fi=70-30*Kn,zn=60+130*Kn,js=235}js*=nn(Math.min(Lt,be-1-Lt,et,Ie-1-et)/7,0,1),Qe.data[Jn]=Nn,Qe.data[Jn+1]=fi,Qe.data[Jn+2]=zn,Qe.data[Jn+3]=js}nt.putImageData(Qe,0,0),je.needsUpdate=!0,i.invalidate()}}let rt=[],Ae=s0(a,v,Zt,t.onSite),ze=new St;a.add(ze);let Ze=(e.pirs||[]).map(H=>{let $=new St;$.position.copy(Zt(H.lat,H.lon,4)),$.quaternion.setFromUnitVectors(new W(0,0,1),$.position.clone().normalize());let Q=.65,se=new gt(new bi(Q,Q+.018,80),new Li({color:15848096,transparent:!0,opacity:.5,side:gn,depthWrite:!1}));$.add(se);let be=new gt(new bi(.06,.09,32),se.material.clone());return $.add(be),ze.add($),{pir:H,group:$,ring:se}}),Ye=new gt(new bi(.85,.9,80),new Li({color:16777215,transparent:!0,opacity:.7,side:gn,depthWrite:!1}));Ye.visible=!1,a.add(Ye);let Ue=new St;a.add(Ue);let it=[];function X(){let H=e.collections||[];if(!(it.length<=H.length&&it.every((Q,se)=>Q.collection.id===H[se]?.id))){for(let Q of it)for(let se of[Q.mesh,Q.line])Ue.remove(se),se.geometry.dispose(),se.material.dispose();it.length=0}for(let Q=0;Q<it.length;Q++)it[Q].collection=H[Q];if(it.length!==H.length)for(;it.length<H.length;){let Q=H[it.length],se=new Li({color:9431279,transparent:!0,opacity:.075,side:gn,depthWrite:!1,blending:ua}),be=new gt(new po(1,1,48,1,!0),se);be.visible=!1,Ue.add(be);let Ie=u0([new W,new W],10809343,.5);Ie.visible=!1,Ue.add(Ie),it.push({collection:Q,mesh:be,line:Ie})}}X();let Ge=h0(e,x),Re=H=>H&&(H.side==="red"?Ge.has(H.id):!f_(e,H.id,x));function qe(){let H=J.filter($=>$.side==="red"&&Re($));return H.length?H:J.filter(Re)}let ge=Bf(m.aspect),ae={...ge},Ce="theatre",tt=1,xt=1,dt=null,bn=performance.now();m.position.copy(Zt(23,118,3900)),m.lookAt(Zt(13,115));function Ln(H){Ce=["theatre","orbital","surface","globe","director"].includes(H)?H:"theatre",bn=performance.now(),dt=Ce==="surface"?Re(T.get(y)?.asset)?y:qe()[0]?.id:null,Ce==="globe"&&Object.assign(ae,{lat:18,lon:115,range:Vf(m.aspect),tilt:0,heading:0,origin:1,targetAlt:0}),Ce==="orbital"&&Object.assign(ae,{lat:15,lon:114,range:95,tilt:.32,heading:-.12,origin:0,targetAlt:0}),Ce==="theatre"&&Object.assign(ae,Bf(m.aspect)),Ce==="surface"&&Object.assign(ae,{range:9,tilt:.78,heading:.3,origin:0,targetAlt:.25})}function jo(H,$=!0){if(H==null){y=null,dt=null;return}if(!Re(T.get(H)?.asset))return;if(y=H,!$){dt!==H&&(dt=null);return}dt=H;let Q=T.get(H),se=Bs(Q.asset.route,x);Object.assign(ae,{lat:se.lat,lon:se.lon,targetAlt:se.alt||0,origin:0,range:9,tilt:.43}),Ce="focus",bn=performance.now()}Ln("theatre");function Ws(){i.invalidate(),tt=Math.max(1,n.clientWidth),xt=Math.max(1,n.clientHeight),s.setSize(tt,xt,!1),m.aspect=tt/xt,m.updateProjectionMatrix(),Ce==="theatre"&&ae.lon===125&&(ae.range=Bf(m.aspect).range),Ce==="globe"&&ae.origin===1&&(ae.range=Vf(m.aspect))}let Lr=new ResizeObserver(Ws);Lr.observe(n),Ws(),Object.assign(ge,ae);let Qt=null,hi=null,qs=!1;function Zn(H){Ce==="director"&&(Ce="focus"),bn=performance.now();let $=Math.max(m0,ae.range-ae.origin*Yn);if(ae.origin=0,ae.range=A_($,H,m.aspect),dt&&ae.range>$){let Q=Math.max(0,1.4-.25*Math.log(Math.max(1,ae.range)));ae.tilt=Math.min(ae.tilt,Q)}}function Dr(H){if(H.button!==0||hi||Qt?.id===H.pointerId)return;let $={x:H.clientX,y:H.clientY,startX:H.clientX,startY:H.clientY,id:H.pointerId};qs=!!Qt,Qt?hi=$:Qt=$,r.setPointerCapture(H.pointerId)}function Ia(H){if(!Qt)return;if(hi){let se=H.pointerId===Qt.id?Qt:hi;if(se.id!==H.pointerId)return;let be=se===Qt?hi:Qt,Ie=Math.max(12,Math.hypot(se.x-be.x,se.y-be.y));se.x=H.clientX,se.y=H.clientY;let Be=Math.max(12,Math.hypot(se.x-be.x,se.y-be.y));Ie!==Be&&Zn(Ie/Be);return}if(Qt.id!==H.pointerId)return;let $=H.clientX-Qt.x,Q=H.clientY-Qt.y;if(Math.hypot(H.clientX-Qt.startX,H.clientY-Qt.startY)>4&&(qs=!0),qs)if(bn=performance.now(),Ce==="director"&&(Ce="focus"),H.shiftKey||dt&&ae.range<12)ae.heading-=$*.006,ae.tilt=nn(ae.tilt+Q*.006,0,1.4);else{dt=null;let se=nn(ae.range/320,.001,.25);ae.lon-=$*se,ae.lat=nn(ae.lat+Q*se,-85,85)}Qt.x=H.clientX,Qt.y=H.clientY}function Ki(H){if(Qt?.id===H.pointerId)Qt=hi;else if(hi?.id!==H.pointerId)return;if(hi=null,r.hasPointerCapture(H.pointerId)&&r.releasePointerCapture(H.pointerId),!We&&!qs&&H.type==="pointerup"){let $=r.getBoundingClientRect(),Q=H.clientX-$.left,se=H.clientY-$.top,be=null,Ie=24;for(let Be of T.values())if(Be.screen&&Re(Be.asset)){let nt=Math.hypot(Be.screen.x-Q,Be.screen.y-se);nt<Ie&&(be=Be,Ie=nt)}be&&(y=be.asset.id,t.onSelect?.(y))}}function Xs(H){H.preventDefault();let $=H.deltaMode===1?16:H.deltaMode===2?xt:1;H.deltaY&&Zn(Math.exp(nn(H.deltaY*$*(H.ctrlKey?.01:.0025),-.28,.28)))}function Pa(){!We&&y&&jo(y)}function Ys(H){if(H.target!==r)return;["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-","Escape"].includes(H.key)&&(H.preventDefault(),bn=performance.now()),["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(H.key)&&H.stopPropagation();let $=nn(ae.range/50,.02,4);H.key==="ArrowLeft"&&(ae.lon-=$),H.key==="ArrowRight"&&(ae.lon+=$),H.key==="ArrowUp"&&(ae.lat=nn(ae.lat+$,-85,85)),H.key==="ArrowDown"&&(ae.lat=nn(ae.lat-$,-85,85)),H.key==="+"&&Zn(.8),H.key==="-"&&Zn(1.25),H.key==="Escape"&&Ln("theatre")}function ka(H){H.preventDefault(),u=!0,t.onStatus?.("Graphics context interrupted \u2014 timeline continues. Reload to restore 3D.")}function La(){u=!1,i.invalidate(),h&&t.onCameraEarthChange?.(),t.onStatus?.("Graphics restored")}r.addEventListener("pointerdown",Dr),r.addEventListener("pointermove",Ia),r.addEventListener("pointerup",Ki),r.addEventListener("pointercancel",Ki),r.addEventListener("lostpointercapture",Ki),r.addEventListener("wheel",Xs,{passive:!1}),r.addEventListener("dblclick",Pa),r.addEventListener("keydown",Ys),r.addEventListener("webglcontextlost",ka),r.addEventListener("webglcontextrestored",La);let Da=new W,Nr=new W,Zo=new W;function Xd(H,$){let Q=Ce==="director"?qe():[],se=Q.length>0;if(se){let ke=x/1800,ht=ke%1;dt=Q[Math.floor(ke)%Q.length].id,Object.assign(ae,{origin:0,range:13+4*Math.cos(ht*Math.PI),heading:.52+1.9*ht+Math.floor(ke)*2.4,tilt:.74-.27*Math.sin(ht*Math.PI)})}if(dt&&T.has(dt)){let ke=Bs(T.get(dt).asset.route,x);ae.lat=ke.lat,ae.lon=ke.lon,ae.targetAlt=Math.max(.25,ke.alt||0),(se||ge.range<12)&&(ge.lat=ke.lat,ge.lon=ke.lon,ge.targetAlt=ae.targetAlt)}!se&&$.cinematic&&!Qt&&performance.now()-bn>5e3&&(ae.heading+=H*.025);let be=se?1:1-Math.exp(-H*5.4);for(let ke of["lat","range","tilt","targetAlt","origin"])ge[ke]+=(ae[ke]-ge[ke])*be;let Ie=ae.heading-ge.heading;ge.heading+=Math.atan2(Math.sin(Ie),Math.cos(Ie))*be;let Be=((ae.lon-ge.lon+180)%360+360)%360-180;ge.lon+=Be*be;let nt=Zt(ge.lat,ge.lon).normalize(),Qe=new W(-Math.sin(ge.lon*Sr),0,-Math.cos(ge.lon*Sr)),Je=new W().crossVectors(nt,Qe).normalize().clone().multiplyScalar(Math.cos(ge.heading)).addScaledVector(Qe,Math.sin(ge.heading));Da.copy(nt).multiplyScalar((Yn+ge.targetAlt*Hf)*(1-ge.origin)),Nr.copy(Da).addScaledVector(nt,ge.range*Math.cos(ge.tilt)).addScaledVector(Je,-ge.range*Math.sin(ge.tilt)),Nr.length()<Yn+.025&&Nr.setLength(Yn+.025),m.position.copy(Nr),Zo.copy(nt).multiplyScalar(Math.sin(ge.tilt)).addScaledVector(Je,Math.cos(ge.tilt)).normalize(),m.up.copy(Zo),m.lookAt(Da),m.updateMatrixWorld(),m.near=.1,m.updateProjectionMatrix()}function gs(H){let $=H.clone().sub(m.position),Q=$.length();$.divideScalar(Q||1);let se=m.position.dot($),be=m.position.lengthSq()-Yn*Yn,Ie=se*se-be;if(Ie<0)return!0;let Be=-se-Math.sqrt(Ie);return Be<0||Be>Q-.06}function Qi(H){let $=H.clone().project(m);return{x:($.x+1)*tt/2,y:(-$.y+1)*xt/2,z:$.z}}function L(H,$,Q,se){let be=H.asset.kind==="satellite",Ie=be&&se&&!H.orbit.visible;if(H.trail.visible=Q,H.orbit.visible=be&&se,!(Q||H.orbit.visible))return;if(!Ie&&Math.abs($-H.lastTrailTime)<(be?3:15)){if(be&&Q){let Qe=H.trail.geometry.attributes.position,je=Qe.count-1,{x:Je,y:ke,z:ht}=H.p;(Qe.getX(je)!==Math.fround(Je)||Qe.getY(je)!==Math.fround(ke)||Qe.getZ(je)!==Math.fround(ht))&&(Qe.setXYZ(je,Je,ke,ht),Qe.needsUpdate=!0)}return}H.lastTrailTime=$;let Be=be?1800:H.asset.kind==="aircraft"?3600:18e3,nt=H.trail.geometry.attributes.position;for(let Qe=0;Qe<=96;Qe++){let je=Bs(H.asset.route,Math.max(0,$-Be*(1-Qe/96)));Zt(je.lat,je.lon,Math.max(1.5,je.alt||0),ps),nt.setXYZ(Qe,ps.x,ps.y,ps.z)}if(nt.needsUpdate=!0,H.orbit.visible){let Qe=H.orbit.geometry.attributes.position;for(let je=0;je<=180;je++){let Je=Bs(H.asset.route,nn($-2800+je/180*5600,0,e.duration||86400));Zt(Je.lat,Je.lon,Je.alt||0,ps),Qe.setXYZ(je,ps.x,ps.y,ps.z)}Qe.needsUpdate=!0}}function Y(H){X();for(let $ of it){let Q=$.collection,se=Q.start??Q.t??Q.requested??0,be=T.get(Q.asset||Q.asset_id)?.asset.sensor,Ie=Q.scan_end??Math.min(Q.completed_at??Q.end??se+40,se+(be==="EO"?20:be==="SAR"?25:40)),Be=T.get(Q.asset||Q.asset_id),nt=(e.pirs||[]).find(en=>en.id===(Q.pir||Q.pir_id)),Qe=!!Be&&!!nt&&Re(Be.asset)&&!Uf(Be.asset,H)&&!h_(Be.asset,H)&&H>=se&&H<=Ie;if($.mesh.visible=$.line.visible=Qe,!Qe)continue;let je=Be.p,Je=Zt(nt.lat,nt.lon,1),ke=je.clone().sub(Je),ht=ke.length();$.mesh.position.copy(je).add(Je).multiplyScalar(.5),$.mesh.quaternion.setFromUnitVectors(w_,ke.normalize()),$.mesh.scale.set(.6,ht,.6);let ft=$.line.geometry.attributes.position;ft.setXYZ(0,je.x,je.y,je.z),ft.setXYZ(1,Je.x,Je.y,Je.z),ft.needsUpdate=!0,$.line.geometry.computeBoundingSphere(),$.mesh.material.opacity=.045+.035*Math.sin((H-se)*.1)**2}}function he(H,$={}){if(g||u)return;x=nn(Number.isFinite(H)?H:0,0,e.duration||86400);let Q=performance.now(),se=Math.min(.1,Math.max(.001,(Q-_)/1e3));_=Q,A+=(1/se-A)*.035;let be=$.quality||"high";if(M!==be&&(M=be,s.setPixelRatio(Math.min(window.devicePixelRatio||1,M==="low"?1:M==="medium"||M==="balanced"?1.4:1.8)),Ws()),pe.sunDir.value.copy(wd(I,x)),Le.position.copy(pe.sunDir.value).multiplyScalar(400),Fe.time.value=x,Ge=$.contacts||h0(e,x),y&&!Re(T.get(y)?.asset)&&(y=null),dt&&!Re(T.get(dt)?.asset)&&(dt=null,Ce!=="director"&&Ln("theatre")),Xd(se,$),!i.changed(x,ge,y,$))return;let Ie=C_(ge.range,b.day==="ready");Me.visible=Ie>0,Me.material.blendAlpha=Ie,ee.group.visible=Ie<1,ee.atmosphereFade.value=1-Ie,ee.clouds.visible=$.weather!==!1&&!De,ee.opacity.value=.54+.24*ai.smoothstep(ge.range,54,195),Fe.cloudShadow.value=ee.clouds.visible?ee.opacity.value/.78:0,Ve.visible=$.weather!==!1&&!$.cinematic,Ve.visible&&Xe(x),We=Ne($.stops,tt,xt,$.stopPanel?.offsetTop),pe.spacing.value=Math.log(ge.range*.078)/Math.log(5),re.visible=Ue.visible=!$.cinematic;let Be=!We&&$.encounters!==!1?y_(e,null,x):null,nt=Be?.event.asset,Qe=0,je=T.get(nt),Je=je?Bs(je.asset.route,x):null,ke=Je&&Zt(Je.lat,Je.lon,Math.max(.25,Je.alt||0)),ht=p(ke,Be,ge.range),ft;if(ht&&$.labels!==!1&&!$.cinematic&&gs(ht)){let _e=Qi(ht);_e.z>-1&&_e.z<1&&_e.x>0&&_e.x<tt&&_e.y>0&&_e.y<xt&&(ft=_e,oe.style.left=Math.round(_e.x)+"px",oe.style.top=Math.round(_e.y)+"px")}oe.hidden=!ft;let en=({asset:_e})=>_e.id===nt?0:_e.side==="blue"?_e.kind==="satellite"?2:1:_e.id===y?3:_e.side==="red"?4:5,Dn=Array.from(T.values()).sort((_e,et)=>en(_e)-en(et)||_e.asset.id.localeCompare(et.asset.id)),tn=new Map;for(let _e of q.values())_e.hidden=!0;for(let _e of Dn)if(Uf(_e.asset,x)){let et=_e.asset.home.id;tn.has(et)||tn.set(et,[]),tn.get(et).push(_e)}let Ri=[];for(let[_e,et]of tn){let{lat:Lt,lon:Tt}=et[0].asset.home,Jn=Zt(Lt,Tt,.25),{x:Nn,y:fi,z:zn}=Qi(Jn);zn>-1&&zn<1&&Nn>0&&Nn<tt&&fi>0&&fi<xt&&gs(Jn)&&Ri.push({x:Nn,y:fi,stand:et,tag:q.get(_e)})}let{slots:At,tags:kt,occupied:Rt}=R_(Ri,tt,xt,Af(ge.range),!We&&$.labels!==!1&&!$.cinematic);for(let[_e,{left:et,top:Lt}]of kt)_e.hidden=!1,_e.style.left=Math.round(et)+"px",_e.style.top=Math.round(Lt)+"px";for(let _e of Dn){if(!Re(_e.asset)){_e.trail.visible=_e.orbit.visible=!1,_e.pin.style.display=_e.label.style.display="none",_e.screen=null;continue}let et=Uf(_e.asset,x);_e.aircraft&&et!==_e.parked&&(_e.parked=et,_e.label.classList.toggle("wf-parked",et),_e.label.title=(_e.asset.roster?.type||Ma(_e.asset))+" \xB7 "+(et?"Parked at "+_e.asset.home.name+" \xB7 Assign a PIR":"Open live camera"));let Lt=Bs(_e.asset.route,x);Zt(Lt.lat,Lt.lon,Math.max(.25,Lt.alt||0),_e.p),L(_e,x,!et&&_e.asset.side!=="red"&&$.trails!==!1,$.orbits!==!1);let Tt=Qi(_e.p),Jn=Tt.z>-1&&Tt.z<1&&Tt.x>0&&Tt.x<tt&&Tt.y>0&&Tt.y<xt&&gs(_e.p);if(et&&At.has(_e)&&(Tt.y=At.get(_e)),_e.screen=Jn?Tt:null,_e.pin.style.display=Jn?"block":"none",_e.label.style.display="none",!Jn)continue;let Nn=Math.round(Tt.x),fi=Math.round(Tt.y),zn=12;if(_e.aircraft||_e.fighter){let Zs=(_e.fighter?g_:Af)(ge.range),Oa=Js=>{let zp=Bs(_e.asset.route,Js);return Qi(Zt(zp.lat,zp.lon,Math.max(.25,Lt.alt||0),ps))},es=et?-35:Fm(Oa(x-.5),Oa(x+.5));_e.pin.style.width=_e.pin.style.height=Zs+"px",_e.pin.style.transform=`translate(${Nn-Zs/2}px,${fi-Zs/2}px) rotate(${es}deg)`,zn=Zs/2+4}else _e.pin.style.transform=`translate(${Nn-4}px,${fi-4}px) rotate(45deg)`;if(We||$.cinematic||$.labels===!1||Qe>=20)continue;let js=_e.asset.side==="blue",Kn=(et&&tt>550?71:20)+Math.ceil(_e.label.textContent.length*7.5),_g=js?[0,-26,26,-52,52,-78,78]:[0,26,-26],Na;for(let Zs of _g){for(let Oa of[1,-1]){let es=Nn+(Oa===1?zn:-zn-Kn),Js=fi+Zs;if(!(es<0||es+Kn>tt||Js<12||Js>xt-12)&&!(ft&&!js&&Math.abs(es+Kn/2-ft.x)<94&&Math.abs(Js-(ft.y-14))<75)&&!_d(Rt,es,es+Kn,Js,2)){Na={left:es,cy:Js,right:es+Kn,side:Oa,dy:Zs};break}}if(Na)break}if(!Na)continue;let{left:Mg,cy:Sg,dy:Fp,side:Up}=Na;_e.label.style.display="block",_e.label.style.transform="translate("+Mg+"px,"+(Sg-10)+"px)",_e.label.style.setProperty("--pin-side",Up===1?"0%":"100%"),_e.label.style.setProperty("--pin-line",Math.hypot(zn,Fp)-(_e.aircraft||_e.fighter?zn-4:4)+"px"),_e.label.style.setProperty("--pin-angle",Math.atan2(-Fp,-Up*zn)+"rad"),Rt.push(Na),Qe++,_e.label.style.opacity=_e.asset.side==="red"||y===_e.asset.id?"1":".91"}we&&we!==je&&(we.label.classList.remove("wf-airborne"),we.label.textContent=Ma(we.asset)),we=je?.asset.side==="blue"?je:null,nt&&je?.asset.side==="blue"&&!je.label.classList.contains("wf-airborne")&&(je.label.classList.add("wf-airborne"),je.label.textContent=Ma(je.asset)),P(x,$.coverage!==!1&&!$.cinematic,T,e),Ae($.sites,{project:Qi,visibleFromCamera:gs,width:tt,height:xt,hidden:!!$.cinematic||We,occupied:Rt,labels:$.labels!==!1});for(let _e of Pe){let et=Qi(_e.pos),Lt=!$.cinematic&&$.labels!==!1&&ge.range>9&&ge.range<178&&et.z<1&&gs(_e.pos),Tt=_e.el.textContent.length*(_e.large?6:4.5);_e.el.style.display=Lt&&!_d(Rt,et.x-Tt,et.x+Tt,et.y)?"block":"none",Lt&&(_e.el.style.left=`${et.x}px`,_e.el.style.top=`${et.y}px`)}for(let{pir:_e,group:et,ring:Lt}of Ze)et.visible=!$.cinematic&&x>=(_e.issued||0)&&x<=(_e.deadline||e.duration||86400),Lt.material.opacity=.23+.1*Math.sin(x*.04);if(Ye.visible=!$.cinematic&&!!T.get(y)?.screen,Ye.visible){let _e=T.get(y);Ye.position.copy(_e.p),Ye.quaternion.copy(m.quaternion),Ye.scale.setScalar(_e.p.distanceTo(m.position)*12/xt),Ye.material.opacity=.55+.2*Math.sin(x*.4)}Y(x),s.render(a,m)}function le(H){if(g||!H||H.id!==e.id)return!1;e=H,i.invalidate();let $=new Map([...e.assets||[],...e.satellites||[]].map(Q=>[Q.id,Q]));for(let[Q,se]of T)$.has(Q)&&(se.asset=$.get(Q));for(let Q of Ze)Q.pir=(e.pirs||[]).find(se=>se.id===Q.pir.id)||Q.pir;return X(),!0}function ne(){if(g)return;g=!0,Lr.disconnect(),r.removeEventListener("lostpointercapture",Ki);for(let[Q,se]of[["pointerdown",Dr],["pointermove",Ia],["pointerup",Ki],["pointercancel",Ki],["wheel",Xs],["dblclick",Pa],["keydown",Ys],["webglcontextlost",ka],["webglcontextrestored",La]])r.removeEventListener(Q,se);let H=new Set,$=new Set;for(let Q of[a,o])Q.traverse(se=>{se.geometry&&H.add(se.geometry);for(let be of Array.isArray(se.material)?se.material:[se.material])be&&$.add(be)});for(let Q of H)Q.dispose();for(let Q of $)Q.dispose();for(let Q of S)Q.dispose();s.dispose(),s.forceContextLoss(),r.remove(),v.remove()}function He(){let H=[ie,re,Ue,ze,Ye,Ve,f],$="Coral-Sentry-"+Ce+"-"+Math.floor(x)+"s.png";return Rm(s,a,m,$,H)}return{update:he,resize:Ws,setView:Ln,focus:jo,setPayload:le,destroy:ne,saveStill:He,renderCameraEarth:ue,diagnostics:()=>({webgl:!0,contextLost:u,textures:{...b},assets:T.size,collections:it.length,activeBeams:it.filter(H=>H.mesh.visible).length,view:Ce,selected:y,fps:Math.round(A),drawCalls:s.info.render.calls,triangles:s.info.render.triangles,cameraAltitudeKm:Math.round((m.position.length()-Yn)/Hf),chartWeight:Me.material.blendAlpha,visualScale:"Historical Earth imagery with a close-range chart. Map symbols are exaggerated for visibility."})}}var v0=35,D_=.6,N_=.08,O_=.95,F_=25,b0=15,U_=35,Gf=n=>Math.max(0,Math.min(1,n)),Pn=(n,e=4)=>Math.round(n*10**e)/10**e;function $f(n){let e=1;for(let t of n)e*=1-Gf(t);return 1-e}function Md(n,e,t,i=1,s=0){let r=[];for(let a of n){let o=Xn(e,a),l=a.range_km,c=Gf((l-o+v0)/(2*v0));if(c<=0)continue;let d=Math.min(O_,(a.readiness??.7)+N_*s*(a.event?0:1)),h=1-D_*Math.min(1,o/l)**2,f=a.pk??.7,p=d*t*c*f*h*i;r.push({id:a.id,name:a.name,kind:a.kind||"sam",p:Pn(p),readiness:Pn(d,2),willingness:Pn(t,2),geometry:Pn(c,2),pk:f,rangeFactor:Pn(h,2),susceptibility:i,distanceKm:Math.round(o),rangeKm:Math.round(l),event:!!a.event})}return r.sort((a,o)=>o.p-a.p),{p:Pn(Math.min(.97,$f(r.map(a=>a.p)))),parts:r}}function y0(n){return n.parts.length?n.parts.map(t=>`${t.name} ${Ht(t.p)} (ready ${t.readiness.toFixed(2)} \xD7 fire ${t.willingness.toFixed(2)} \xD7 in-envelope ${t.geometry.toFixed(2)} \xD7 pk ${t.pk.toFixed(2)} \xD7 range ${t.rangeFactor.toFixed(2)}`+(t.susceptibility!==1?` \xD7 aircraft ${t.susceptibility.toFixed(2)}`:"")+")").join("; ")+(n.parts.length>1?`; combined 1 \u2212 \u03A0(1 \u2212 p) = ${Ht(n.p)}`:""):"outside every air-defence envelope"}var w0=n=>1-(1-n)**.5,_0=n=>1-(1-n)**(1/12);function M0(n,e,t){let i=[];for(let s of n){if(s.kind!=="asat_laser")continue;let r=$i(s,t).elevation,a=$i(e,t),o=$i(s,t),l=Xn(e,s),c=(a.slantKm**2+o.slantKm**2-(2*6371.0088*Math.sin(l/6371.0088/2))**2)/(2*a.slantKm*o.slantKm),d=Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI,h=Gf((r-b0)/(U_-b0)),f=Math.exp(-((d/F_)**2)),p=(s.risk??.3)*h*f;p>=.005&&i.push({id:s.id,name:s.name,p:Pn(p),siteP:s.risk??.3,elevation:Pn(r,1),mask:Pn(h,2),offAxis:Pn(d,1),falloff:Pn(f,3),distanceKm:Math.round(l)})}return i.sort((s,r)=>r.p-s.p),{p:Pn($f(i.map(s=>s.p))),parts:i}}function S0(n,e){let t=[];for(let i of n){if(i.kind!=="asat_jammer")continue;let s=Xn(i,e),r=i.reach_km||400,a=Math.exp(-((s/r)**2)),o=(i.risk??.2)*a;o>=.01&&t.push({id:i.id,name:i.name,p:Pn(o),siteP:i.risk??.2,distanceKm:Math.round(s),reachKm:Math.round(r),falloff:Pn(a,3)})}return t.sort((i,s)=>s.p-i.p),{p:Pn($f(t.map(i=>i.p))),parts:t}}function E0(n,e){let t=Math.round(n*100),i=Math.round(e*100);if(t===i)return`unchanged at ${i}%`;if(t<=0)return`from 0% to ${i}%`;let s=Math.round((e-n)/n*100);return`from ${t}% to ${i}% (${s>0?"increased":"reduced"} by ${Math.abs(s)}%)`}var Sd={};function T0(n,e,t=4){let i=n.stages;return e<=1?i[0]:e<=Math.max(2,Math.floor((t+1)/2))?i[1]:i[2]}function Wf(n,e){let t=e.observations,i=T0(n,e.turn,e.max_turn),s=v=>t.filter(g=>g.kind===v),r=s("own_activity"),a=v=>[...v].sort(),o=a(new Set(r.filter(v=>v.sensitivity==="high").map(v=>v.sector)));o.length||(o=a(new Set(r.map(v=>v.sector))));let l=a(new Set(r.map(v=>v.sector).filter(v=>!o.includes(v)))),c={};for(let v of s("aircraft_detection"))c[v.sector]=(c[v.sector]||0)+1;let d=s("base_recon"),h=a(new Set(d.flatMap(v=>v.reach||[]))),f=[];o.length&&f.push(`Main effort to protect: sector(s) ${o.join(", ")}.`+(l.length?` Lesser activity in ${l.join(", ")}.`:"")),Object.keys(c).length&&f.push("Adversary ISR aircraft were detected over "+Object.entries(c).sort().map(([v,g])=>`${v} (${g} time${g>1?"s":""})`).join(", ")+".");for(let v of d)f.push(`Reconnaissance of ${v.name}: ${(v.ready||[]).join(", ")||"nothing"} ready to fly; within reach of sector(s) ${(v.reach||[]).join(", ")||"none"}.`);let p=a(new Set(s("comms_observed").map(v=>v.channel)));p.length&&f.push(`His reports have been observed moving on: ${p.join(", ")}.`);let m=s("public_pass").length;return m&&f.push(`${m} satellite pass(es) over the area this period are predictable from public orbits.`),{stage:i.key,stageName:i.name,intent:i.intent,mainEffort:o,otherActivity:l,detections:c,threatened:h,lines:f}}function z_(n,e){let{observations:t,turn:i}=e,s=Wf(n,e),r=T0(n,i,e.max_turn),a=new Set(s.mainEffort),o=new Set(s.otherActivity),l=s.detections,c=(u,x=1,y=.7,M=.45)=>a.has(u)?x:o.has(u)?y:M,d=Object.fromEntries(t.filter(u=>u.kind==="own_sector").map(u=>[u.sector,u])),h=Object.fromEntries(t.filter(u=>u.kind==="own_activity").map(u=>[u.sector,u])),f=t.filter(u=>u.kind==="own_history"),p=(u,x)=>Math.max(-9,...f.filter(y=>y.action===u&&y.target===x).map(y=>y.turn_used)),m=i>=(e.max_turn??4),v=[];function g(u,x,y,M,_){let A=n.moves[u];if(!A||M<=0)return;let C=A.family==="posture"?r.posture:r[A.family];if(n.delayed.includes(u)&&m)return;let I=p(u,x)===i-1?.55:1;v.push({type:u,target:x,provenance:y,score:Math.round(M*C*I*1e3)/1e3,principle:A.principle,rationale:n.principles[A.principle].title.split(":")[0]+": "+_})}for(let u of t)if(u.kind==="public_pass"){let x=u.sector,y=(u.sensor||"EO")==="EO",M=c(x),_=u.national?1.15:1;y&&d[x]&&g("DECEPTION",x,(h[x]||d[x]).obs_id,.95*M,`an optical satellite (${u.asset}) passes over sector ${x} at ${u.time||"a known time"}; cover the activity there`),y||g("DOWNLINK_DEGRADATION",u.asset,u.obs_id,.8*M*_,`radar sees through camouflage, so delay what ${u.asset} collects over sector ${x}`),g("SAT_INTERRUPTION",u.asset,u.obs_id,.7*M*_,`${u.asset} is a key sensor node over sector ${x}; take it out of the system`)}else if(u.kind==="aircraft_detection"){let x=u.sector,y=c(x,1,.8,.6)*(1+.2*((l[x]||1)-1));g("AIRBORNE_DENIAL",x,u.obs_id,.9*y,`ISR aircraft have worked sector ${x}; close the airspace over it`),g("FIGHTER_CAP",x,u.obs_id,.75*y,`his aircraft return to sector ${x}; have a patrol waiting next period`),d[x]&&(l[x]||0)>=2&&g("SAM_REDEPLOY",x,u.obs_id,.95*y,`repeated ISR flights over sector ${x}; bring a second battery forward`)}else if(u.kind==="own_activity"){let x=u.sector;d[x]||(g("SURFACE_PICKET",x,u.obs_id,.8,`the activity in sector ${x} has no air defence of its own; station a destroyer there`),g("FIGHTER_CAP",x,u.obs_id,.55,`cover the undefended activity in sector ${x} with a patrol`))}else if(u.kind==="base_recon")for(let x of u.reach||[])(u.ready||[]).length&&g("FIGHTER_CAP",x,u.obs_id,.85*(a.has(x)?1:.5),`reconnaissance shows ${u.ready.length} aircraft ready at ${u.name}, within reach of sector ${x}`);else u.kind==="known_airfield"?g("UAS_RECON",u.base,u.obs_id,p("UAS_RECON",u.base)<0?.9:.5,`watch the flight line at ${u.name} to learn what will fly next`):u.kind==="comms_observed"?g("COMMS_DISRUPTION",u.channel,u.obs_id,1,`his reports move on ${u.channel}; cut the link and the report does not arrive`):u.kind==="known_infrastructure"&&g("COMMS_DISRUPTION",u.channel,u.obs_id,.5,`${u.channel} is fixed infrastructure and his first choice for reporting`);for(let u of s.threatened.filter(x=>d[x]).sort())g("AIRBORNE_DENIAL",u,d[u].obs_id,.5*(a.has(u)?1:.6),`aircraft seen readying within reach of sector ${u}`);return v}function A0(n,e){if(!Object.keys(Sd).length)for(let[l,c]of Object.entries(n.lines))for(let d of c.moves)Sd[d]=l;let t=(l,c)=>c.score-l.score||(l.type<c.type?-1:l.type>c.type?1:0)||(String(l.target)<String(c.target)?-1:String(l.target)>String(c.target)?1:0),i=z_(n,e).sort(t),s=[],r={},a=l=>s.some(c=>c.target===l.target)||(r[l.type]||0)>=2?!1:(r[l.type]=(r[l.type]||0)+1,s.push({type:l.type,target:l.target,provenance:l.provenance,rationale:l.rationale,principle:l.principle,line:Sd[l.type],score:l.score}),!0),o=Object.keys(n.lines).map(l=>i.find(c=>Sd[c.type]===l)).filter(Boolean);for(let l of o.sort(t))s.length<e.budget&&a(l);for(let l of i){if(s.length>=e.budget)break;a(l)}return s}var qf=60,P0=18,Hs=(n,e)=>(n||[]).find(e),R0=(n,e)=>n.replace(/\{(\w+)\}/g,(t,i)=>e[i]??"");function li(n,e){return Math.min(n.meta.periods-1,Math.max(0,Math.floor(e/n.meta.period_seconds)))}function jf(n,e,t,i,s){let r=e.profiles[s];if(s==="close")return{centre:{lat:i.lat,lon:i.lon},radius:r.orbit_km,profile:s};let a=n.sectors[i.sector],o=e.holding||e.home,l=a.ring_km?Math.min(a.ring_km+40,Math.max(0,Xn(a,o)-20)):70,c=wa(a,o,l);return Xn(c,i)>r.range_km*.9&&(c=wa(i,o,r.range_km*.88)),{centre:c,radius:P0,profile:s}}function Zf(n,e){return[...n.threats,...e?.systems||[]]}function k0(n,e,t){let i=n.meta.posture;return Math.min(.95,n.sectors[e.sector].willingness*i[Math.min(t,i.length-1)])}function L0(n,e,t,i,s,r,a=s.profile){let o=e.periods[r],l=new Set(e.detections.filter(d=>d.sector===i.sector&&d.period<r).map(d=>d.period)).size+(o?.recon.has(t.home.id)?1:0),c=Md(Zf(n,o),s.centre,k0(n,i,r),t.susceptibility,l);return{...c,alerts:l,warned:!!o?.recon.has(t.home.id),why:y0(c),ingress:w0(c.p),hourly:_0(c.p),killShare:a==="close"?t.close_kill_share??t.kill_share:t.kill_share}}function B_(n,e,t){return{index:n,start:e,end:t,ccd:new Set,denied:new Set,closeDenied:new Set,satDown:new Map,downlink:new Set,comms:new Map,systems:[],baseClosed:new Set,nmc:new Set,ped:!1,surge:new Set,recon:new Set,red:null,white:[]}}function H_(n,e={}){let t=n.seed,i=n.duration,s=n.meta.period_seconds,r=n.meta.periods,a=[...e.orders||[]].sort((E,R)=>E.t-R.t),o=[...e.reports||[]].sort((E,R)=>E.t-R.t),l=[...e.escalations||[]].sort((E,R)=>E.t-R.t),c=n.pirs.map(E=>({...E,baseDeadline:E.deadline,changes:[]})),d=new Map(c.map(E=>[E.id,E])),h={periods:[],events:[],red:[],detections:[],satOutages:[],aircraft:new Map,pirs:c,tips:[],rejected:[]},f=(E,R,O,D,N={})=>h.events.push({id:R+"-"+h.events.length,t:E,side:"white",kind:R,title:O,detail:D,severity:"info",...N}),p=new Map;for(let E of n.assets.filter(Ut)){let R=E.route[0],O=R.alt>0;p.set(E.id,{asset:E,phase:O?"holding":"parked",lat:R.lat,lon:R.lon,alt:R.alt,centre:O?{lat:R.lat,lon:R.lon}:null,radius:P0,angle:0,profile:O?"standoff":"close",readyAt:0,order:null,pir:null,route:[],timeline:[],checks:0,nextCheck:1/0,sorties:0,detected:new Set})}let m=[],v=[],g=0,u=0,x=null,y=(E,R)=>{let O=E.timeline.at(-1),D={t:R,phase:E.phase,pir:E.pir?.id||null,profile:E.profile,order:E.order?.id||null,readyAt:E.readyAt,eta:E.eta??null,damaged:!!E.damaged};(!O||["phase","pir","profile","order","readyAt","damaged"].some(N=>O[N]!==D[N]))&&E.timeline.push(D)},M=(E,R)=>{let O=E.route.at(-1);O&&O.t===R?Object.assign(O,{lat:E.lat,lon:E.lon,alt:E.alt}):E.route.push({t:R,lat:E.lat,lon:E.lon,alt:E.alt})},_=(E,R)=>{let O=n.pirs.find(fe=>fe.sector===E)||{sector:E,...n.sectors[E]},D=n.assets.find(fe=>fe.profiles.close&&!fe.profiles.standoff),N=n.assets.find(fe=>fe.profiles.standoff),B=x.index,z=k0(n,O,B),G=(fe,Fe)=>jf(n,fe,fe.holding||fe.home,{...O,lat:n.sectors[E].lat,lon:n.sectors[E].lon},Fe).centre,V=Zf(n,{systems:x.systems.filter(fe=>fe!==R)}),xe=Zf(n,x),ce=(fe,Fe)=>fe?E0(Md(V,G(fe,Fe),z,fe.susceptibility).p,Md(xe,G(fe,Fe),z,fe.susceptibility).p):"not applicable";return{risk_change:ce(D,"close"),standoff_change:ce(N,"standoff")}};function A(E,R){let O=[],D=(V,xe)=>O.push({obs_id:`OBS-${E+1}-${String(O.length+1).padStart(2,"0")}`,kind:V,...xe}),N=Object.values(n.sectors).sort((V,xe)=>V.id<xe.id?-1:1);for(let V of N)V.defended&&D("own_sector",{sector:V.id,name:V.name});let B={};for(let V of n.pirs)B[V.sector]=Math.min(B[V.sector]??9,V.priority);for(let V of Object.keys(B).sort())D("own_activity",{sector:V,name:n.sectors[V].name,sensitivity:B[V]===1?"high":"routine",note:"own force activity that higher command wants concealed"});let z=[...new Set(n.assets.filter(Ut).map(V=>V.home.id))].sort();for(let V of z)D("known_airfield",{base:V,name:n.bases[V].name});for(let V of[...x.recon].sort()){let xe=[...p.values()].filter(fe=>fe.asset.home.id===V&&fe.phase==="parked"&&fe.readyAt<=R),ce=N.filter(fe=>xe.some(Fe=>Xn(Fe.asset.home,fe)<=Fe.asset.speed_kmh*5)).map(fe=>fe.id);D("base_recon",{base:V,name:n.bases[V].name,ready:xe.map(fe=>fe.asset.roster.type.split(" (")[0]).sort(),reach:ce})}let G=[];for(let V of n.satellites.filter(In))for(let xe of N){let ce=fs(n,V,xe).find(fe=>fe.start>=R&&fe.start<R+s&&!(V.sensor==="EO"&&fd(n,V,xe,fe.tca).dark));ce&&G.push({asset:V.id,asset_type:V.type,sector:xe.id,time:Se(ce.start),sensor:V.sensor,national:!!V.national,start:ce.start,end:ce.end,note:"public orbital geometry; tasking unknown"})}for(let V of G.sort((xe,ce)=>xe.start-ce.start||(xe.asset<ce.asset?-1:1)))D("public_pass",V);for(let V of h.detections)V.period<E&&n.sectors[V.sector].defended&&D("aircraft_detection",{asset_type:V.type,sector:V.sector,turn_detected:V.period+1});D("known_infrastructure",{channel:"PRIMARY"});for(let V of[...new Set(o.filter(xe=>xe.t<R&&xe.channel&&xe.action!=="WITHHOLD").map(xe=>xe.channel))].sort())D("comms_observed",{channel:V});for(let V of v)D("own_history",V);return{turn:E+1,max_turn:r,budget:n.meta.red_budget,observations:O}}function C(E,R,O,D){let N={period:E,t:R,estimate:Wf(n.doctrine,O),moves:[],observations:O.observations.length};for(let B of D){let z=O.observations.find(V=>V.obs_id===B.provenance),G={...B,label:n.doctrine.moves[B.type].label,effect:""};if(B.type==="DECEPTION")x.ccd.add(B.target),G.effect=`Camouflage, concealment and deception over ${n.sectors[B.target].name} until ${Se(R+s)}.`;else if(B.type==="DOWNLINK_DEGRADATION")x.downlink.add(B.target),G.effect=`${B.target} downlink jammed until ${Se(R+s)}.`;else if(B.type==="SAT_INTERRUPTION"){let V=n.satellites.find(fe=>fe.id===B.target),xe=Math.min(i,z.start+n.meta.sat_disable_hours*3600);h.satOutages.push({sat:B.target,kind:V.sensor==="EO"?"dazzle":"jam",from:z.start,passEnd:z.end,until:xe,sector:z.sector}),G.effect=`${B.target} ${V.sensor==="EO"?"dazzled":"jammed"} on its ${Se(z.start)} pass; payload offline until ${Se(xe)}.`;let ce=Hs(n.narratives.SAT_INTERRUPTION?.[V.sensor],fe=>fe.fx===(V.sensor==="EO"?"dazzle":"jam"));f(z.end,"sat_interrupted",`${V.name}: payload offline`,`${ce?.text||""} ${V.name} is unavailable until ${Se(xe)}.`.trim(),{severity:"major",asset:V.id,end:xe})}else if(B.type==="COMMS_DISRUPTION"){let V=n.comms.channels[B.target],xe=V.disruptions||[],ce=xe[Math.floor(Wi(t,`comms:${E}:${B.target}`)*xe.length)]||{title:"Channel disrupted",how:"",effect:"",restore:""};x.comms.set(B.target,{...ce,source:"red"}),G.effect=`${V.name} down until ${Se(R+s)}: ${ce.title}.`,f(R+600,"comms_down",`J6: ${V.name} down`,`${ce.title}. ${ce.how} ${ce.effect} The ${V.name.toLowerCase()} is down until ${Se(R+s)}.`,{severity:"major",channel:B.target,end:R+s})}else if(B.type==="AIRBORNE_DENIAL"){x.denied.add(B.target);let V=n.narratives.AIRBORNE_DENIAL||[],xe=V[Math.floor(Wi(t,`deny:${E}:${B.target}`)*V.length)];G.effect=`Airspace over ${n.sectors[B.target].name} closed to ISR aircraft until ${Se(R+s)}.`,f(R+300,"airspace_closed",`J2: air-defence closure over ${n.sectors[B.target].name}`,`${xe?.text||""} Any aircraft holding an orbit for ${n.sectors[B.target].name} will be turned away until ${Se(R+s)}. Satellites are unaffected.`.trim(),{severity:"major",sector:B.target,end:R+s})}else m.push({type:B.type,target:B.target,period:E+1}),G.effect="Ordered now; in force next period.";v.push({action:B.type,target:B.target,turn_used:E+1}),N.moves.push(G)}x.red=N,h.red.push(N)}function I(E,R){x=B_(E,R,R+s),h.periods.push(x);for(let N of m.filter(B=>B.period===E)){if(N.type==="UAS_RECON"){x.recon.add(N.target),f(R+120,"counter_recon","J2: OPFOR reconnaissance UAS off your airfield",`A PLA WZ-7 high-altitude, long-endurance (HALE) reconnaissance UAS held an orbit off ${n.bases[N.target].name} last period with line of sight to the flight line. Assess that OPFOR has observed aircraft readiness at that base: air defences facing sorties from there are at a raised alert state this period.`,{severity:"moderate",base:N.target,end:R+s});continue}let B={FIGHTER_CAP:"CAP",SAM_REDEPLOY:"SAM_MOVE",SURFACE_PICKET:"PICKET"}[N.type],z=n.event_systems[B];if(!z)continue;let G=n.sectors[N.target],V={id:`${B}-${N.target}-${E+1}`,name:z.name,kind:z.kind,range_km:z.range_km,pk:z.pk,readiness:z.readiness,lat:G.lat+(z.dlat||0),lon:G.lon+(z.dlon||0),event:!0,sector:N.target,until:R+s};x.systems.push(V),f(R+120,"threat",z.title,`${Se(R)}. `+C0(R0(z.text,{sector:G.name,..._(N.target,V)})),{severity:"major",sector:N.target,end:R+s})}for(let N of n.white_events.filter(B=>B.period===E)){let B=N.effect,z=N.candidates,G={},V=!0;if(B.comms_down){let ce=n.comms.channels[B.comms_down];x.comms.set(B.comms_down,{title:N.title,how:"",effect:"",restore:"",source:"white",cause:B.cause}),G.channel=ce.name.toLowerCase()}else if(B.asset_down?.kind==="sat"){let ce=Hs(z.assets,Fe=>!x.satDown.has(Fe)&&!h.satOutages.some(ee=>ee.sat===Fe&&ee.until>R)),fe=n.satellites.find(Fe=>Fe.id===ce);fe&&(x.satDown.set(ce,{why:B.asset_down.why,until:R+s}),Object.assign(G,{asset:fe.name,asset_type:fe.type})),V=!!fe}else if(B.asset_down?.kind==="air"){let ce=Hs(z.assets,fe=>p.get(fe)?.phase==="parked"&&p.get(fe).readyAt<=R);if(ce){let fe=p.get(ce);x.nmc.add(ce),fe.readyAt=R+s,Object.assign(G,{asset:fe.asset.name,asset_type:fe.asset.roster.type})}V=!!ce}else if(B.base_closed){let ce=Hs(z.bases,fe=>[...p.values()].some(Fe=>Fe.asset.home.id===fe&&Fe.phase!=="lost"));ce&&(x.baseClosed.add(ce),G.base=n.bases[ce].name),V=!!ce}else if(B.latency?.vendor_pick){let ce=n.satellites.find(fe=>fe.id===Hs(z.assets,Fe=>n.satellites.some(ee=>ee.id===Fe)));ce&&(x.surge.add(ce.id),Object.assign(G,{asset:ce.name,asset_type:ce.type,latency:"two hours"})),V=!!ce}else if(B.latency)x.ped=!0;else if("deadline_shift"in B){let ce=d.get(Hs(z.pirs,fe=>{let Fe=d.get(fe);return Fe.issued<=R&&Fe.deadline-s>R&&!o.some(ee=>ee.pir===fe&&ee.t<R&&ee.action!=="ESCALATE")}));ce&&(ce.deadline-=s,ce.changes.push({t:R,deadline:ce.deadline,why:"brief"}),Object.assign(G,{pir:ce.id,deadline:Se(ce.deadline)})),V=!!ce}else if(B.close_denied){let ce=Hs(z.sectors,fe=>n.sectors[fe]);x.closeDenied.add(ce),G.sector=n.sectors[ce].name}else if(B.partner_report){let ce=d.get(Hs(z.pirs,fe=>d.get(fe).issued<=R&&d.get(fe).deadline>R));ce&&(h.tips.push({t:R+180,pir:ce.id,text:B.partner_report}),Object.assign(G,{pir:ce.id,sector:n.sectors[ce.sector].name})),V=!!ce}if(!V)continue;let xe=R0(N.text.replace("turn {deadline}","{deadline}").replace("{latency} period after collection instead of two","{latency} after collection instead of six hours").replace(/this period/g,`until ${Se(R+s)}`).replace(/one period late/g,"six hours late"),G);x.white.push({...N,values:G}),f(R+180,"white_event",N.title,`${Se(R)}. `+C0(xe),{severity:N.kind==="support"?"info":"moderate",key:N.key,end:R+s,tag:N.tag})}let O=A(E,R);C(E,R,O,A0(n.doctrine,O));let D=zo(n,E);f(R,"metoc",`METOC: period ${E+1}`,`${D.pattern}. Winds aloft ${D.wind}.`,{brief:D,period:E}),E===0&&f(0,"inject","J2: Operation CORAL SENTRY",`${Se(0)}. OPFOR has announced 'sea control drills' across the theater. INDOPACOM J2 issues ${c.filter(N=>N.issued===0).map(N=>N.id).join(", ")}. Report by each requirement's latest time information is of value (LTIOV).`,{severity:"major"}),E===r-1&&f(R,"inject","J2: final reporting period",`${Se(R)}. Final reporting period. At ${Se(i)} the Commander decides whether to move U.S. forces. Confirm reporting-path status before selecting the dissemination channel for each report.`,{severity:"major"})}function b(E,R,O){let D=d.get(R.pir),N=E.asset;if(!D||!N.profiles[R.profile]||D.issued>R.t)return"unknown requirement";if(x.closeDenied.has(D.sector)&&R.profile==="close")return"stand-off restriction";if(E.phase==="parked"){if(O<E.readyAt)return"not ready";if(x.baseClosed.has(N.home.id))return"airfield closed";E.sorties++,f(O,"launch",`${N.name} airborne`,`${N.roster.type} launched from ${N.home.name} for ${D.id}, ${D.title}.`,{side:"blue",asset:N.id,pir:D.id})}else if(!["transit","station","hold","holding","rtb"].includes(E.phase)||E.damaged)return"unavailable";let B=jf(n,N,E,D,R.profile);return Object.assign(E,{phase:"transit",order:R,pir:D,profile:R.profile,centre:B.centre,radius:B.radius,entry:wa(B.centre,E,B.radius),checks:0,nextCheck:1/0}),E.eta=O+Xn(E,E.entry)/N.speed_kmh*3600,null}function S(E,R,O,D){let N=E.asset,B=Wi(t,`kill:${E.order.id}:${D}`)<O.killShare,z=n.sectors[E.pir.sector].name,G=O.parts[0];if(B){let V=n.narratives.ENGAGED?.[0]?.text||"";Object.assign(E,{phase:"lost",lostAt:R,alt:0,nextCheck:1/0}),f(R,"aircraft_lost",`${N.name} shot down`,`${N.roster.type} shot down by OPFOR air defences over ${z} (${G.name}; period risk ${Ht(O.p)}). Airframe lost for the rest of the exercise. ${V}`,{severity:"critical",side:"blue",asset:N.id,pir:E.pir.id,risk:O})}else{let V=n.narratives.DAMAGED?.[0]?.text||"";Object.assign(E,{phase:"rtb",damaged:!0,nextCheck:1/0}),f(R,"aircraft_damaged",`${N.name} mission-killed`,`${N.roster.type} damaged by OPFOR air defences over ${z} (${G.name}; period risk ${Ht(O.p)}). ${V} It will be in repair for ${n.meta.repair_hours} hours after it lands.`,{severity:"critical",side:"blue",asset:N.id,pir:E.pir.id,risk:O})}}function k(E,R){let O=E.asset,D=O.speed_kmh*qf/3600;if(E.phase==="lost"||((E.phase==="turnaround"||E.phase==="repair")&&R>=E.readyAt&&(E.phase="parked",E.damaged=!1),!["transit","station","hold","holding","rtb"].includes(E.phase)))return;let B=E.pir&&n.sectors[E.pir.sector],z=E.pir&&(x.denied.has(E.pir.sector)||x.closeDenied.has(E.pir.sector)&&E.profile==="close");if(E.phase==="station"&&z?(E.phase="hold",E.nextCheck=1/0,E.holdAt=wa(B,O.holding||O.home,B.ring_km+90),f(R,"turned_away",`${O.name} turned away`,x.denied.has(E.pir.sector)?`${O.roster.type} orbit for ${E.pir.id} denied by the OPFOR air-defence closure over ${B.name}; holding outside the ring until ${Se(x.end)}.`:`${O.roster.type} withdrew from its close orbit over ${B.name} under the J3 stand-off restriction; holding until ${Se(x.end)}.`,{severity:"major",side:"blue",asset:O.id,pir:E.pir.id}),B.defended&&U(E,x.index)):E.phase==="hold"&&!z&&(E.phase="transit"),E.alt=Math.min(O.cruise_alt_km,E.alt+O.cruise_alt_km*qf/600),E.phase==="transit"||E.phase==="hold"||E.phase==="rtb"){let G=E.phase==="rtb"?O.home:E.phase==="hold"?E.holdAt:E.entry;if(Xn(E,G)>D)Object.assign(E,wa(E,G,D));else if(Object.assign(E,{lat:G.lat,lon:G.lon}),E.phase==="rtb"){let xe=E.damaged;Object.assign(E,{phase:xe?"repair":"turnaround",alt:0,pir:null,order:null,readyAt:R+(xe?n.meta.repair_hours:O.turnaround_hours)*3600}),f(R,"landed",`${O.name} recovered`,`${O.roster.type} landed at ${O.home.name}; ${xe?"in repair":"turning round"} until ${Se(E.readyAt)}.`,{side:"blue",asset:O.id})}else if(E.phase==="transit"){if(z)return E.phase="station",k(E,R);E.phase="station",E.arrivedAt=R,E.angle=od(E.centre,E),E.eta=null,E.ingress=!0,E.nextCheck=R+120+Math.floor(600*Wi(t,`delay:${E.order.id}:${E.checks}`)),f(R,"on_station",`${O.name} on station`,`${O.roster.type} established its ${E.profile==="close"?"close":"stand-off"} orbit for ${E.pir.id}, ${E.pir.title}.`,{side:"blue",asset:O.id,pir:E.pir.id})}}else E.angle=(E.angle+D/E.radius*180/Math.PI)%360,Object.assign(E,ya(E.centre,E.angle,E.radius));if(E.phase==="station"&&(B.defended&&U(E,x.index),R>=E.nextCheck)){let G={centre:E.centre,profile:E.profile},V=L0(n,h,O,E.pir,G,x.index),xe=E.checks++,ce=E.ingress?V.ingress:V.hourly;E.nextCheck=(E.ingress?E.arrivedAt:E.nextCheck)+3600,E.ingress=!1,V.p>0&&Wi(t,`engage:${E.order.id}:${xe}`)<ce&&S(E,R,V,xe)}}function U(E,R){let O=E.pir.sector+":"+R;E.detected.has(O)||(E.detected.add(O),h.detections.push({sector:E.pir.sector,period:R,asset:E.asset.id,type:E.asset.roster.type}))}for(let E=0;E<=i;E+=qf){for(E%s===0&&E<i&&I(E/s,E);u<l.length&&l[u].t<=E;){let R=l[u++],O=d.get(R.pir);O&&O.deadline+s<=i&&(O.deadline+=s,O.escalated=R.t,O.changes.push({t:R.t,deadline:O.deadline,why:"escalated"}))}for(;g<a.length&&a[g].t<=E;){let R=a[g++],O=p.get(R.asset);if(!O||O.phase==="lost")continue;if(R.rtb){["transit","station","hold","holding"].includes(O.phase)&&(O.phase="rtb",O.nextCheck=1/0,f(E,"rtb",`${O.asset.name} returning to base`,`${O.asset.roster.type} is recovering to ${O.asset.home.name}.`,{side:"blue",asset:O.asset.id}));continue}let D=b(O,R,E);D&&h.rejected.push({order:R.id,why:D})}for(let R of p.values())k(R,E),y(R,E),M(R,E)}for(let E of c)f(E.issued,"pir_issued",`New requirement \xB7 ${E.id}`,E.inject_text||`${E.id}: ${E.question} LTIOV: ${Se(E.baseDeadline)}.`,{pir:E.id,severity:E.priority===1?"major":"info"}),f(E.deadline,"pir_deadline",`LTIOV \xB7 ${E.id}`,`The latest time information is of value for ${E.id} has passed.`,{pir:E.id,severity:"moderate"});for(let E of h.tips)f(E.t,"tip",`Tipper \xB7 ${E.pir}`,`${E.text}. Low confidence, single source: a tipper, not imagery.`,{pir:E.pir});h.events.sort((E,R)=>E.t-R.t);for(let E of p.values())h.aircraft.set(E.asset.id,{asset:E.asset,route:E.route,timeline:E.timeline,lostAt:E.lostAt??null,sorties:E.sorties});return h}var C0=n=>n.charAt(0).toUpperCase()+n.slice(1);function Jt(n,e,t){let i=n.aircraft.get(e);if(!i)return null;let s=i.timeline[0];for(let a of i.timeline){if(a.t>t)break;s=a}let r=i.lostAt!=null&&t>=i.lostAt;return{...s,...Fs(i.route,t),lost:r,airborne:!r&&["transit","station","hold","holding","rtb"].includes(s.phase)}}function Tn(n,e,t){let i=n.pirs.find(r=>r.id===e);if(!i)return null;let s=i.baseDeadline;for(let r of i.changes)r.t<=t&&(s=r.deadline);return{...i,deadline:s,escalated:i.escalated!=null&&i.escalated<=t}}function Xi(n,e){return n.pirs.filter(t=>t.issued<=e).map(t=>Tn(n,t.id,e))}function Mi(n,e,t,i){let s=e.periods[li(n,i)],r=e.satOutages.find(o=>o.sat===t.id&&i>o.passEnd&&i<o.until);if(r)return{down:!0,why:r.kind==="dazzle"?"Focal plane safed after laser dazzle":"Radar payload offline after jamming",until:r.until,code:"offline"};let a=s.satDown.get(t.id);return a?{down:!0,why:a.why==="manoeuvre"?"Collision-avoidance manoeuvre":"Re-tasked to a national requirement outside the theater",until:a.until,code:a.why}:s.downlink.has(t.id)?{down:!0,why:"Downlink jammed: no connection to the satellite",until:s.end,code:"downlink"}:{down:!1}}function Jf(n,e,t,i,s){let r=e.satOutages.find(l=>l.sat===t.id&&s.end>=l.from&&s.start<=l.passEnd);if(r)return{[r.kind]:1,source:"OPFOR counter-space action"};let a=`asat:${t.id}:${i.key}:${s.start}`;if(t.sensor==="EO"){let l=M0(n.asat,i,Fs(t.route,s.tca));return l.p>0&&Wi(n.seed,a)<l.p?{dazzle:.55+.45*Math.max(...l.parts.map(c=>c.falloff)),source:l.parts[0].name,risk:l}:{risk:l}}let o=S0(n.asat,i);return o.p>0&&Wi(n.seed,a)<o.p?{jam:.6+.4*Math.max(...o.parts.map(l=>l.falloff)),source:o.parts[0].name,risk:o}:{risk:o}}function Kf(n,e,t,i,s){let r=e.periods[li(n,s)],a=s/3600,o,l={};if(In(t)){let h=Mi(n,e,t,s);if(h.down)return{ok:!1,reason:h.code,detail:h.why,until:h.until};if(o=fd(n,t,i,s),!o.ok)return o;let f=fs(n,t,i).find(m=>s>=m.start&&s<=m.end),p=f?Jf(n,e,t,i,f):{};l={pass:f,dazzle:p.dazzle||0,jam:p.jam||0,source:p.source,commercial:!t.national,latency:t.national?r.ped&&t.sensor==="SAR"?n.meta.period_seconds:0:(r.surge.has(t.id)?2:n.meta.commercial_latency_hours)*3600}}else{let h=Jt(e,t.id,s);if(!h||h.lost)return{ok:!1,reason:"lost"};if(!h.airborne)return{ok:!1,reason:"ground"};if(h.damaged)return{ok:!1,reason:"damaged",detail:"Sensor turret lost to battle damage"};if(yd(n.weather,h.lat,h.lon,a))return{ok:!1,reason:"weather",detail:"Severe convection: the aircraft cannot hold a stable orbit here"};if(o=Lf(n,t,h,h.profile,{...i,isar_target:i.isar_identifies},s),!o.ok)return o;l={dazzle:0,jam:0,latency:0,phase:h.phase}}let c=wr(n.weather,i.lat,i.lon,a),d=Ot(o.mode);return{...o,...l,niirs:hd(o.gsd),cloud:d?0:c,cloudField:c,cflos:d?1:_r(c,o.elevation,n.weather.cloud_aspect),ccd:!d&&r.ccd.has(i.sector)&&i.deceivable}}function Sa(n,e,t,i){let s=[];for(let r of Xi(e,i)){let a=Kf(n,e,t,r,i);a.ok&&s.push({pir:r,look:a})}return s}var I0=["PRIMARY","ALTERNATE","COURIER"];function Er(n,e,t){let i=e.periods[li(n,t)],s=r=>{let a=I0.indexOf(r);return a<0?I0.length:a};return Object.entries(n.comms.channels).sort(([r],[a])=>s(r)-s(a)||(r<a?-1:1)).map(([r,a])=>{let o=i.comms.get(r);return{id:r,name:a.name,bearer:a.bearer,desc:a.desc,delay:(a.delay||0)*n.meta.period_seconds,up:!o,until:o?i.end:null,cause:o?.title||""}})}function Ed(n,e,t,i,s){let r=Jt(e,t.id,s),a=li(n,s),o=e.periods[a];return Object.entries(t.profiles).sort(([l],[c])=>l<c?1:-1).map(([l,c])=>{let d=jf(n,t,r,i,l),h=Math.max(0,Xn(r,d.centre)-d.radius),f=s+h/t.speed_kmh*3600,p=li(n,Math.min(f,n.duration-1)),m=L0(n,e,t,i,d,a,l),v=l==="close"?ya(d.centre,0,d.radius):d.centre,g=Lf(n,t,{...v,alt:t.cruise_alt_km},l,{...i,isar_target:i.isar_identifies},Math.min(f,n.duration)),u=null;r.lost?u="Aircraft lost":r.damaged?u="Mission-killed: recovering for repair":r.phase==="turnaround"||r.phase==="repair"||r.phase==="parked"&&r.readyAt>s?u=`Not ready until ${Se(r.readyAt)}`:r.phase==="parked"&&o.baseClosed.has(t.home.id)?u=`${t.home.name} is closed until ${Se(o.end)}`:o.closeDenied.has(i.sector)&&l==="close"?u=`J3 stand-off restriction over ${n.sectors[i.sector].name} until ${Se(o.end)}`:g.ok||(u=g.reason==="horizon"?"Target below the horizon from this orbit":"Target out of sensor range from this orbit");let x=null;if(g.ok&&!Ot(g.mode)){let y=1;for(let M=0;M<4;M++)y*=1-_r(wr(n.weather,i.lat,i.lon,Math.min(24,f/3600+M)),g.elevation,n.weather.cloud_aspect);x={first:_r(wr(n.weather,i.lat,i.lon,f/3600),g.elevation,n.weather.cloud_aspect),fourHours:1-y}}return{profile:l,label:c.label,station:d,distanceKm:h,eta:f,late:f>=i.deadline,risk:m,look:g,blocked:u,denied:e.periods[p]?.denied.has(i.sector)&&p===a,cloud:x,severe:yd(n.weather,v.lat,v.lon,f/3600)}})}var Xf=()=>({v:1,orders:[],shots:[],reports:[],escalations:[],seq:0}),V_=n=>"watchfloor.sentry.v1."+JSON.stringify([n.id,n.seed,n.epoch]),Yf=new Map;function Qf(n,e=globalThis.localStorage){let t=V_(n);if(Yf.has(t)){let r=Yf.get(t);return r.world=n,r}let i=Xf();try{let r=JSON.parse(e?.getItem(t));r?.v===1&&Array.isArray(r.orders)&&(i={...Xf(),...r})}catch{}let s={world:n,log:i,revision:0,persistent:!0,_sim:null,_simRevision:-1,get sim(){return this._simRevision!==this.revision&&(this._sim=H_(this.world,this.log),this._simRevision=this.revision),this._sim},save(r=!0){r&&this.revision++;try{e?.setItem(t,JSON.stringify(this.log)),this.persistent=!!e}catch{this.persistent=!1}},nextId(r){return r+"-"+String(++this.log.seq).padStart(3,"0")},order(r,a,o,l){let c={id:this.nextId("ORD"),t:l,asset:r,pir:a,profile:o};this.log.orders.push(c),this.save();let d=this.sim.rejected.find(h=>h.order===c.id);return d?(this.log.orders.pop(),this.save(),{ok:!1,why:d.why}):{ok:!0,order:c}},recall(r,a){this.log.orders.push({id:this.nextId("ORD"),t:a,asset:r,rtb:!0}),this.save()},escalate(r,a){let o=Bo(this.world,this,r,a);return o.ok?(this.log.escalations.push({pir:r,t:a}),this.save(),{ok:!0}):o},addShot(r){return this.log.shots.push(r),this.save(!1),r},updateShot(r,a){let o=this.log.shots.find(l=>l.id===r);return o&&(Object.assign(o,a),this.save(!1)),o},fileReport(r){return this.log.reports.push(r),this.save(),r},reset(){this.log=Xf(),this.save()}};return Yf.set(t,s),s}function Si(n,e,t){return n.log.shots.filter(i=>i.t<=e&&(!t||i.pir===t))}var jn=(n,e)=>!n.bumped&&n.availableAt<=e;function Yi(n,e,t){return n.log.reports.map((i,s)=>[i,s]).filter(([i])=>i.t<=e&&(!t||i.pir===t)).sort((i,s)=>s[0].t-i[0].t||s[1]-i[1]).map(([i])=>i)}function Bo(n,e,t,i){let s=Tn(e.sim,t,i),r=n.meta.period_seconds,a=e.log.escalations.filter(o=>o.t<=i).length;return s?a>=n.meta.escalations?{ok:!1,why:"No escalations left this exercise"}:e.log.escalations.some(o=>o.pir===t)?{ok:!1,why:`${t} has already been escalated once`}:i>=s.deadline?{ok:!1,why:"The latest time of value has passed"}:i<s.deadline-r?{ok:!1,why:"Escalation answers a deadline you cannot meet: it opens in the requirement's final reporting period"}:s.deadline+r>n.duration?{ok:!1,why:"No reporting period remains, so an extension cannot be granted"}:{ok:!0,left:n.meta.escalations-a}:{ok:!1,why:"Unknown requirement"}}function Ei(n,e,t,i){let s=Tn(e.sim,t,i),r=Si(e,i,t),a=Yi(e,i,t).filter(c=>c.action!=="ESCALATE"),o=a[0],l=o?o.action==="WITHHOLD"?"withheld":o.delivery.status==="delivered"&&o.delivery.at<=i?"reported":o.delivery.status==="delivered"?"in transit":"not delivered":i>=s.deadline?"expired":"open";return{pir:s,shots:r,held:r.filter(c=>jn(c,i)),pending:r.filter(c=>!c.bumped&&c.availableAt>i),reports:a,latest:o,status:l}}var G_={task:"M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13zM15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",earth:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18",exit:"M20 12H4m7-7-7 7 7 7",source:"M6 10l6 6 6-6",prev:"M15 18l-6-6 6-6",next:"M9 6l6 6-6 6",slower:"M11 6l-8 6 8 6zM21 6l-8 6 8 6z",faster:"M3 6l8 6-8 6zM13 6l8 6-8 6z",pause:"M8 5v14M16 5v14",play:"M7 4l12 8-12 8z",plus:"M4 12h16M12 4v16",minus:"M4 12h16",grid:"M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18",reset:"M3 11a9 9 0 1 1 2 7M3 5v6h6",film:"M6 3h15v14H6zM3 7v14h14M6 14l5-5 4 4 2-2 4 4M16 7h1",iris:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M13.7 2.2l-6.3 11M21.4 8.4H9M19.8 18.2l-6.2-10.8M10.3 21.8l6.3-11M2.6 15.6H15M4.2 5.8l6.2 10.8"},ji=n=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${G_[n]}"/></svg>`,kn=(n,e,t=ji(n))=>`<button type="button" data-action="${n}" title="${e}" aria-label="${e}">${t}</button>`;function D0(n,{source:e,sourceType:t,mode:i,onExit:s,onShutter:r,onCycle:a,onTime:o,onSource:l,onEarth:c,onTask:d}){let h=document.activeElement,f=document.createElement("section");f.className="wf-camera",f.tabIndex=-1,f.setAttribute("role","dialog"),f.setAttribute("aria-modal","true"),f.setAttribute("aria-label","Sensor console"),f.innerHTML=`
    <canvas aria-label="Sensor picture. Zoom with plus and minus. Hold Shift and use the arrow keys to pan."></canvas>
    <div class="cam-grid" aria-hidden="true" hidden></div>
    <div class="cam-shade"></div>
    <div class="cam-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cam-reticle" aria-hidden="true"></div>
    <div class="cam-bar">
      ${kn("exit","Back to the map (Esc)",ji("exit")+"<span>Map</span>")}
      ${kn("source","Choose another collector","<b></b><span></span>"+ji("source"))}
      ${c?kn("earth","Wide view from the collector",ji("earth")+"<span>Wide</span>"):""}
      ${d?kn("task","Task this aircraft",ji("task")+"<span>Task</span>"):""}
      <div class="cam-clock"><small></small><time></time></div>
    </div>
    <div class="cam-condition"></div>
    <div class="cam-data" aria-live="off"></div>
    <div class="cam-north" aria-hidden="true"><i>N</i></div>
    <div class="cam-ruler" hidden><i></i><span></span></div>
    <div class="cam-assignment" hidden><div class="cam-flight"></div><div class="cam-requirement" role="status" hidden></div></div>
    <div class="cam-time cam-glass" role="group" aria-label="Playback">
      ${kn("slower","Slower playback")}${kn("toggle","Play (P)",ji("play"))}${kn("faster","Faster playback")}<span></span>
    </div>
    <div class="cam-zoom cam-glass" role="group" aria-label="Zoom controls">
      ${kn("plus","Zoom in (+)")}
      <div class="cam-scale-track cam-scale"><input type="range" min="1" max="8" step="0.1" value="1" aria-label="Zoom" aria-orientation="vertical"></div>
      <span></span>
      ${kn("minus","Zoom out (\u2212)")}
    </div>
    <div class="cam-subject" role="group" aria-label="Targets in reach">
      <div class="cam-glass">${kn("prev","Previous target (\u2190)")}${kn("next","Next target (\u2192)")}</div>
      <div aria-live="polite"><small></small><strong></strong></div>
    </div>
    <div class="cam-tools">
      <div class="cam-hint" role="status"></div>
      ${kn("grid","Grid (G)")}${kn("shutter","Take the exposure (Space)","<i></i>")}${kn("reset","Reset framing (R)")}
    </div>
    <div class="cam-count">${ji("film")}<span></span></div>
    <div class="cam-empty" hidden>${ji("iris")}<h2></h2><p></p>${kn("switch","Choose another collector","Choose another collector"+ji("source"))}</div>
    <div class="cam-flash"></div>`;let p=Z=>f.querySelector(Z),m=Object.fromEntries([...f.querySelectorAll("button")].map(Z=>[Z.dataset.action,Z])),v=p("canvas"),g=v.getContext("2d",{alpha:!1}),u=p("input"),x=p(".cam-grid"),y=p(".cam-empty"),M=p(".cam-hint"),_=(Z,pe)=>{Z.textContent!==pe&&(Z.textContent=pe)};_(p("[data-action=source] b"),i),_(p("[data-action=source] span"),e),m.source.title=`${e} \xB7 ${t} \xB7 Choose another collector`,m.grid.setAttribute("aria-pressed","false"),n.append(f);let A=new Map,C=window.matchMedia("(pointer:coarse)").matches,I=window.matchMedia("(prefers-reduced-motion: reduce)"),b={frame:null,t:0,playing:!1,rate:1,shots:0,targets:0},S=1,k=0,U=0,E=!1,R=null,O=()=>b.wide?16:8,D=()=>b.wide?b.wideZoom||1:S;function N(){if(R!==null&&(cancelAnimationFrame(R),R=null),E||!b.frame)return;let Z={zoom:S,x:k,y:U,width:v.width,height:v.height},pe=typeof b.frame=="function"?b.frame(Z):b.frame;if(!pe)return;if(typeof b.frame=="function")g.drawImage(pe,0,0,v.width,v.height);else{let ye=Math.max(v.width/pe.width,v.height/pe.height);g.drawImage(pe,(v.width-pe.width*ye)/2,(v.height-pe.height*ye)/2,pe.width*ye,pe.height*ye)}let Me=p(".cam-ruler"),Le=b.metres?.(Z);if(Me.hidden=!Le,Le){let ye=Le*v.width*.18,Te=[5,10,20,50,100,200,500,1e3,2e3].findLast(K=>K<=ye)||5;Me.firstChild.style.width=Te/Le/v.width*100+"%",_(Me.lastChild,Te>=1e3?Te/1e3+" km":Te+" m")}}function B(){let Z=f.clientWidth,pe=f.clientHeight;if(!Z||!pe)return;let Me=Math.min(window.devicePixelRatio||1,Math.sqrt(1920*1200/(Z*pe))),Le=Math.max(1,Math.round(Z*Me)),ye=Math.max(1,Math.round(pe*Me));v.width!==Le&&(v.width=Le),v.height!==ye&&(v.height=ye),N()}function z(){let Z=D();m.minus.disabled=Z<=1,m.plus.disabled=Z>=O(),_(p(".cam-zoom span"),Z.toFixed(1)+"\xD7"),u.max=String(O()),u.value=Z.toFixed(1),p(".cam-scale-track").style.setProperty("--level",(Z-1)/(O()-1)*100+"%"),v.classList.toggle("can-pan",!b.wide&&S>1),m.shutter.disabled=!b.frame||!!b.wide||!b.canShoot}function G(Z){if(E)return;let pe=b.wide,Me=b.playing,Le=!!b.frame;b={...b,...Z};let{t:ye,rate:Te,playing:K,frame:ve,wide:me}=b;f.classList.toggle("is-wide",!!me),f.classList.toggle("is-waiting",!ve),f.classList.toggle("is-playing",!!K),f.dataset.mode=b.mode||i,_(p("[data-action=source] b"),b.mode||i),_(p(".cam-condition"),ve&&b.condition||"");let Pe=p(".cam-data");Pe.dataset.text!==(b.data||"")&&(Pe.dataset.text=b.data||"",Pe.innerHTML=b.data||""),Pe.hidden=!ve||!b.data;let F=p(".cam-north");F.hidden=!ve||me||b.north==null,F.hidden||F.style.setProperty("--turn",b.north+"deg");let We=p(".cam-assignment");if(We.hidden=!b.status,!We.hidden){_(p(".cam-flight"),b.status);let Ne=p(".cam-requirement");Ne.hidden=!b.notice,b.notice&&(_(Ne,b.notice),Ne.dataset.mismatch=String(!!b.warn))}if(m.earth&&(m.earth.hidden=!b.canWide,_(p("[data-action=earth] span"),me?"Target":"Wide"),m.earth.disabled=me&&!b.targets),y.hidden=!!ve,ve||(_(p(".cam-empty h2"),b.emptyTitle||"No picture"),_(p(".cam-empty p"),b.emptyDetail||"")),m.switch.hidden=!!ve,_(p(".cam-clock small"),K?Te<0?"Replay":"Live":"Paused"),_(p(".cam-clock time"),Os(ye)+" UTC"),_(p(".cam-time span"),Te+"\xD7"),Me!==K){let Ne=K?"Pause (P)":"Play (P)";m.toggle.title=Ne,m.toggle.setAttribute("aria-label",Ne),m.toggle.innerHTML=ji(K?"pause":"play")}_(p(".cam-subject small"),me?"Wide view":b.targets===1?"1 target in reach":b.targets+" targets in reach"),_(p(".cam-subject strong"),b.target||(b.targets?"Select a target":"No target in reach")),_(p(".cam-count span"),b.shots===1?"1 exposure":b.shots+" exposures"),m.prev.disabled=m.next.disabled=b.targets<(me?1:2),_(M,ve?me?b.targets?"Select Target to look at a requirement":"No requirement in reach":b.canShoot?C?"Drag to frame \xB7 Tap the shutter":"Drag to frame \xB7 Scroll to zoom \xB7 Space takes the exposure":b.why||"":""),(me!==pe||Le!==!!ve)&&A.clear(),z(),N()}function V(Z,pe,Me){if(b.wide){c?.(Z);return}let Le=S,ye=k,Te=U;S=Number.isFinite(Z)?Gt(Z,1,8):1;let K=Math.min(.44,(S-1)/2);k=Number.isFinite(pe)?Gt(pe,-K,K):0,U=Number.isFinite(Me)?Gt(Me,-K,K):0,z(),!(S===Le&&k===ye&&U===Te)&&R===null&&(R=requestAnimationFrame(()=>{R=null,N()}))}function xe(Z,pe=0,Me=0){if(b.wide){c?.(Gt(Z,1,16));return}let Le=Gt(Z,1,8)/S;Le!==1&&V(Z,pe+(k-pe)*Le,Me+(U-Me)*Le)}function ce(){m.shutter.disabled||(I.matches||p(".cam-flash").animate([{opacity:.65},{opacity:0}],{duration:220}),r({zoom:S,x:k,y:U,width:v.width,height:v.height}))}let fe={exit:s,task:d,source:l,switch:l,earth:()=>c?.(),shutter:ce,prev:()=>a(-1),next:()=>a(1),toggle:()=>o("toggle"),slower:()=>o("slower"),faster:()=>o("faster"),reset:()=>V(1,0,0),plus:()=>xe(Math.round((D()+(b.wide?1:.5))*10)/10),minus:()=>xe(Math.round((D()-(b.wide?1:.5))*10)/10),grid:()=>{x.hidden=!x.hidden,m.grid.setAttribute("aria-pressed",String(!x.hidden))}};f.addEventListener("click",Z=>{let pe=Z.target.closest("button");!pe||pe.hidden||pe.disabled||(Z.detail&&f.focus({preventScroll:!0}),fe[pe.dataset.action]?.())}),u.addEventListener("input",()=>xe(u.valueAsNumber)),v.addEventListener("wheel",Z=>{Z.preventDefault();let pe=v.getBoundingClientRect(),Me=Z.deltaY*(Z.deltaMode===1?16:Z.deltaMode===2?pe.height:1);xe(D()*Math.exp(-Me*.003),(Z.clientX-pe.left)/pe.width-.5,(Z.clientY-pe.top)/pe.height-.5)},{passive:!1}),v.addEventListener("pointerdown",Z=>{Z.button!==0||A.size>=2||(f.focus({preventScroll:!0}),v.setPointerCapture(Z.pointerId),A.set(Z.pointerId,Z))});let Fe=()=>{let[Z,pe=Z]=A.values();return{cx:(Z.clientX+pe.clientX)/2,cy:(Z.clientY+pe.clientY)/2,d:Math.hypot(Z.clientX-pe.clientX,Z.clientY-pe.clientY)}};v.addEventListener("pointermove",Z=>{if(!A.has(Z.pointerId))return;let pe=Fe();A.set(Z.pointerId,Z);let Me=Fe(),Le=v.getBoundingClientRect();if(b.wide){pe.d>1&&xe((b.wideZoom||1)*Me.d/pe.d);return}let ye=pe.d>1?Gt(S*Me.d/pe.d,1,8):S,Te=(pe.cx-Le.left)/Le.width-.5,K=(pe.cy-Le.top)/Le.height-.5;V(ye,Te+(k-Te)*ye/S+(Me.cx-pe.cx)/Le.width,K+(U-K)*ye/S+(Me.cy-pe.cy)/Le.height)});for(let Z of["pointerup","pointercancel","lostpointercapture"])v.addEventListener(Z,pe=>A.delete(pe.pointerId));function ee(Z){if(Z.target!==window&&Z.target!==document.body&&Z.target!==document&&!f.contains(Z.target)||(Z.stopPropagation(),Z.metaKey||Z.altKey||Z.ctrlKey))return;if(Z.key==="Tab"){let Le=[...f.querySelectorAll("button:enabled,input")].filter(Te=>Te.getClientRects().length),ye=Le.indexOf(document.activeElement);Z.preventDefault(),Le[ye<0?Z.shiftKey?Le.length-1:0:(ye+(Z.shiftKey?-1:1)+Le.length)%Le.length]?.focus();return}if(Z.key===" "&&Z.target.tagName==="BUTTON"||Z.target===u&&Z.key.startsWith("Arrow"))return;if(Z.shiftKey&&!b.wide&&b.frame&&Z.key.startsWith("Arrow")){Z.preventDefault(),V(S,k+(+(Z.key==="ArrowLeft")-+(Z.key==="ArrowRight"))*.03,U+(+(Z.key==="ArrowUp")-+(Z.key==="ArrowDown"))*.03);return}let pe={escape:"exit"," ":"shutter","+":"plus","=":"plus","-":"minus",p:"toggle",g:"grid",r:"reset",arrowleft:"prev",arrowright:"next",arrowup:"faster",arrowdown:"slower"}[Z.key.toLowerCase()];if(!pe)return;Z.preventDefault();let Me=m[pe];!Me||Me.disabled||!Me.getClientRects().length||Z.repeat&&!["plus","minus"].includes(pe)||fe[pe]()}let ue=new ResizeObserver(B);return ue.observe(f),B(),G({}),f.focus({preventScroll:!0}),window.addEventListener("keydown",ee,!0),{update:G,framing:()=>({zoom:S,x:k,y:U,width:v.width,height:v.height}),reframe:()=>V(1,0,0),dispose(){if(E)return;E=!0,R!==null&&cancelAnimationFrame(R),ue.disconnect(),window.removeEventListener("keydown",ee,!0),A.clear();let Z=f.contains(document.activeElement);f.remove(),Z&&h?.isConnected&&h.focus({preventScroll:!0})}}}var Ad=new Map;function j(n,e=.6,t=.5,i={}){let s=[n,e,t,JSON.stringify(i)].join();if(!Ad.has(s)){let{hide:r,...a}=i,o=new yi({color:n,roughness:.82,metalness:0,...a});o.userData.tone={EO:n,SAR:e,IR:t,hide:r||{},opacity:a.opacity??1},Ad.set(s,o)}return Ad.get(s)}function N0(n){for(let e of Ad.values()){let t=e.userData.tone;n==="EO"?e.color.setHex(t.EO):e.color.setScalar(n==="SAR"?t.SAR**1.6:.08+.8*t.IR),e.visible=!t.hide[n]}}var te={grey:8752533,deck:6975864,light:11120822,dark:3883078,white:15330538,black:1513756,red:11680304,rust:9063226,hatch:10722450,yellow:14264615,blue:3104138,green:4156239,orange:14248479,wood:8018490,camo:6124423,navy:2572894,concrete:10132375,tarmac:5593436,sand:14207395,olive:5988680,tarp:7304536,canvas:13617848},$_=new Di(1,1,1),W_=new Ts(1,1,1,20),q_=new fo(1,28),X_=new bi(.78,1,28),Cd=new Wn(1,20,14);function Tr(n,e,t,i,s,r,a,o,l,c=!0){let d=new gt(e,t);return d.position.set(i,s,r),d.scale.set(a,o,l),d.castShadow=c,d.receiveShadow=!0,n.add(d),d}var de=(n,e,t,i,s,r,a,o=0)=>Tr(n,$_,a,e,o+r/2,t,i,r,s),Kt=(n,e,t,i,s,r,a=0)=>Tr(n,W_,r,e,a+s/2,t,i,s,i);function O0(n,e,t,i,s,r,a,o){let l=Tr(n,e,a,t,o,i,s,r,1,!1);return l.rotation.x=-Math.PI/2,l}var Rd=(n,e,t,i,s,r)=>O0(n,q_,e,t,i,i,s,r),F0=(n,e,t,i,s,r)=>O0(n,X_,e,t,i,i,s,r),ep=new Map;function ip(n,e,t,i,s){let r=[n,e,t,i,s].join();if(!ep.has(r)){let a=new As,o=e/2,l=-n/2,c=n/2;a.moveTo(l,-o*(1-s*2.5)),a.lineTo(l+n*s,-o),a.lineTo(c-n*i,-o),a.quadraticCurveTo(c-n*i*.35,-o*.72,c,0),a.quadraticCurveTo(c-n*i*.35,o*.72,c-n*i,o),a.lineTo(l+n*s,o),a.lineTo(l,o*(1-s*2.5)),a.closePath();let d=new lr(a,{depth:t,bevelEnabled:!1,curveSegments:8}).rotateX(-Math.PI/2);d.userData.shared=!0,ep.set(r,d)}return ep.get(r)}function sn(n,e,t,i,s,{bow:r=.2,stern:a=.05,deck:o=te.deck,sar:l=.85,ir:c=.55}={}){let d=new gt(ip(e,t,i,r,a),j(s,l,c));d.castShadow=d.receiveShadow=!0,n.add(d);let h=new gt(ip(e-3,t-1.6,.25,r,a),j(o,l,c));return h.position.y=i,h.receiveShadow=!0,n.add(h),i+.25}function Ea(n,e,t,i,s,r,a,o=te.yellow){Kt(n,e,t,.9,s,j(o,.9,.5),i);let l=de(n,0,0,r,1.2,1.2,j(o,.9,.5),0),c=a*Math.PI/180;l.position.set(e+Math.cos(c)*r/2,i+s,t+Math.sin(c)*r/2),l.rotation.y=-c}function tp(n,e,t,i,s){F0(n,e,t,i,j(te.white,.5,.5),s+.05),de(n,e,t,i*.9,.5,.05,j(te.white,.5,.5),s)}function Y_(n,e,t,i){de(n,e,t,11,2.6,2.6,j(5397074,.8,.7),i),de(n,e-7,t,6,.8,1,j(5397074,.8,.7),i+1);let s=de(n,e+1,t,15,.5,.15,j(te.dark,.5,.5),i+3);s.rotation.y=.6}var Ho={lhd(n){let e=sn(n,237,36,14,te.grey,{bow:.16,stern:.01,deck:6581106});de(n,18,12.5,62,9,16,j(te.light,.9,.6),e),de(n,22,12.5,8,6,12,j(te.grey,.9,.6),e+16),Kt(n,4,12.5,2.2,6,j(te.dark,.9,.95),e+16);for(let t=0;t<6;t++)F0(n,-92+t*34,-7,8,j(te.white,.5,.5),e+.06);return de(n,0,-7,200,.7,.05,j(te.white,.5,.5),e),de(n,-117,0,4,24,9,j(te.dark,.7,.4),3),de(n,60,-1,14,14,.1,j(te.dark,.6,.5),e),de(n,-70,14,14,9,.1,j(te.dark,.6,.5),e),{L:237,B:36}},roro(n){let e=sn(n,185,27,9,te.white,{bow:.2,stern:.02,deck:te.light});de(n,-6,0,150,25,15,j(te.white,.9,.55),e),de(n,58,0,18,22,6,j(te.white,.9,.55),e+15),de(n,-60,0,9,7,9,j(te.navy,.9,.95),e+15);let t=de(n,-99,6,16,9,.8,j(te.light,.8,.5),4);t.rotation.z=-.22;for(let i=0;i<6;i++)de(n,-40+i*18,i%2?11.4:-11.4,8,2.4,2.4,j(te.orange,.7,.5),e+15);return{L:185,B:27}},hospital(n){let e=sn(n,178,25,9,te.white,{deck:te.white});de(n,0,0,118,21,12,j(te.white,.9,.55),e),de(n,30,0,26,18,5,j(te.white,.9,.55),e+12),Kt(n,-20,0,3.2,9,j(te.light,.9,.95),e+12);for(let t of[-45,5,62])de(n,t,0,14,4.2,.12,j(te.red,.6,.5),e+(t===62?0:12)),de(n,t,0,4.2,14,.12,j(te.red,.6,.5),e+(t===62?0:12));return de(n,0,12.6,150,.4,2.2,j(te.green,.8,.5),4),de(n,0,-12.6,150,.4,2.2,j(te.green,.8,.5),4),{L:178,B:25}},minelayer(n){let e=sn(n,115,15,7,te.grey);de(n,22,0,30,12,9,j(te.light,.9,.6),e),Kt(n,6,0,1.6,7,j(te.dark,.9,.95),e+4),de(n,44,0,5,4,2.5,j(te.grey,.9,.5),e),Ea(n,-8,0,e,9,14,180);for(let t of[-4,4]){de(n,-34,t,44,1,.3,j(te.dark,.8,.5),e);for(let i=0;i<12;i++)Kt(n,-54+i*3.6,t,1,1.4,j(te.black,.9,.5),e+.3)}return{L:115,B:15}},auxiliary(n){let e=sn(n,125,17,8,te.grey);de(n,-42,0,22,15,12,j(te.light,.9,.6),e),Kt(n,-50,0,1.8,6,j(te.dark,.9,.95),e+12);for(let t of[-12,22])Ea(n,t,0,e,14,16,0,te.light),de(n,t+14,0,16,11,1.2,j(te.hatch,.8,.5),e);return{L:125,B:17}},destroyer(n,{L:e=157,B:t=17,big:i=!1,helicopter:s=!1}={}){let r=sn(n,e,t,8,8357775,{bow:.26,stern:.03,deck:6449778}),a=e/157;return de(n,60*a,0,6,5,3,j(te.light,.9,.6),r),de(n,66*a,0,9,.7,.7,j(te.dark,.9,.5),r+1.5),de(n,44*a,0,i?22:14,t*.55,.5,j(te.dark,.95,.5),r),de(n,22*a,0,26*a,t*.82,11,j(9410462,.95,.6),r),de(n,16*a,0,8,7,14,j(te.grey,.95,.6),r+11),de(n,-10*a,0,12*a,t*.5,8,j(te.grey,.95,.95),r),de(n,-27*a,0,i?24:12,t*.55,.5,j(te.dark,.95,.5),r),de(n,-46*a,0,20*a,t*.8,7.5,j(9410462,.95,.6),r),tp(n,-66*a,0,t*.33,r),s&&Y_(n,-66*a,0,r),{L:e,B:t}},frigate:(n,e)=>Ho.destroyer(n,{L:134,B:16,...e}),cruiser:(n,e)=>Ho.destroyer(n,{L:180,B:20,big:!0,...e}),cable(n){let e=sn(n,140,21,9,te.white,{deck:te.navy});de(n,38,0,24,19,13,j(te.white,.9,.6),e),tp(n,58,0,7,e+.3);for(let i of[-2,-24,-46])Kt(n,i,0,7.5,3,j(te.light,.9,.5),e);let t=Kt(n,-70,0,6,2.4,j(te.yellow,.95,.5),e);return t.rotation.x=Math.PI/2,t.position.y=e+4,de(n,-64,0,8,5,6,j(te.yellow,.9,.5),e),Kt(n,20,0,2,6,j(te.navy,.9,.95),e+13),{L:140,B:21}},tug(n){let e=sn(n,38,11,4,te.black,{bow:.3,deck:te.rust});return de(n,4,0,13,8,6,j(te.white,.9,.6),e),Kt(n,-1,0,1.2,4,j(te.orange,.9,.95),e+6),{L:38,B:11}},tender(n){let e=sn(n,150,20,9,te.grey);return de(n,48,0,26,17,12,j(te.light,.9,.6),e),de(n,-52,0,22,16,8,j(te.light,.9,.6),e),Kt(n,-52,0,2,6,j(te.dark,.9,.95),e+8),Ea(n,14,0,e,16,26,200),Ea(n,-18,0,e,16,26,20),{L:150,B:20}},submarine(n,{L:e=76,B:t=8,boomer:i=!1}={}){let s=new gt(new ho(t/2,e-t,6,14).rotateZ(Math.PI/2),j(1777186,.7,.35,{roughness:.5}));if(s.scale.y=.62,s.position.y=.2,s.castShadow=!0,n.add(s),de(n,e*.14,0,e*.1,t*.34,5.5,j(2369581,.75,.35),1.6),de(n,-e*.02,0,e*.7,t*.16,.2,j(3817285,.7,.35),3.9),i){de(n,-e*.1,0,e*.3,t*.78,1.9,j(2106150,.75,.35),1.8);for(let r=0;r<6;r++)for(let a of[-1.9,1.9])Rd(n,-e*.1-e*.12+r*e*.048,a,1.25,j(4869973,.7,.4),3.75)}return{L:e,B:t}},ssbn:n=>Ho.submarine(n,{L:135,B:12.5,boomer:!0}),ssn:n=>Ho.submarine(n,{L:110,B:11}),trawler(n,{cargo:e=!1,tint:t=0}={}){let i=sn(n,50,9,3.6,[te.blue,2905462,3498636][t%3],{bow:.26,deck:8096399});return de(n,-8,0,12,7,6,j(te.white,.9,.6),i),Kt(n,-10,0,.8,3,j(te.dark,.9,.95),i+6),de(n,6,0,.8,.8,9,j(te.light,.9,.5),i),de(n,-19,0,3,7,5,j(te.light,.9,.5),i),e&&de(n,14,0,14,6.4,2.6,j(te.tarp,.8,.5),i),{L:50,B:9}},fishing(n,{tint:e=0,size:t=0}={}){let i=[24,30,38][t%3],s=[6,7,8][t%3],r=sn(n,i,s,2.6,[te.wood,te.green,10107698,3041923,9075285][e%5],{bow:.3,deck:9272158,sar:.4});de(n,-i*.22,0,i*.22,s*.7,3.6,j([te.white,14209720,10469577][e%3],.5,.55),r),de(n,i*.16,0,i*.3,s*.66,1,j(4020810,.3,.5),r);for(let a=0;a<5;a++)Tr(n,Cd,j(a%2?te.orange:te.yellow,.2,.5),i*.06+a*i*.05,r+1.3,(a%3-1)*s*.2,.9,.9,.9);return{L:i,B:s}},missileboat(n){for(let e of[-4.4,4.4]){let t=new gt(ip(43,3.4,2.6,.3,.02),j(te.camo,.9,.55));t.position.z=e,t.castShadow=!0,n.add(t)}de(n,0,0,34,11.6,1.6,j(te.camo,.9,.55),2.2),de(n,6,0,10,7,3.4,j(7176854,.9,.6),3.8),de(n,3,0,1,1,6,j(te.dark,.9,.5),7.2);for(let e of[-3,3]){let t=de(n,-11,e,9,2.6,2.4,j(5070962,.95,.5),3.9);t.rotation.z=.2}return{L:43,B:12}},fac(n){let e=sn(n,43,8,3,7897740,{bow:.34});return de(n,2,0,12,6,3.6,j(te.light,.9,.6),e),de(n,14,0,3,2.4,1.8,j(te.grey,.9,.5),e),de(n,-12,0,8,5.4,1.8,j(te.dark,.9,.5),e),{L:43,B:8}},bulk(n,{L:e=210}={}){let i=sn(n,e,32,12,te.black,{bow:.12,stern:.03,deck:te.rust}),s=Math.round((e-60)/27);de(n,-e/2+17,0,18,27,20,j(te.white,.9,.6),i),Kt(n,-e/2+14,0,2.6,7,j(te.navy,.9,.95),i+20);for(let r=0;r<s;r++){let a=-e/2+44+r*27;de(n,a,0,19,24,1.6,j(te.hatch,.85,.5),i),r<s-1&&r%2===0&&Ea(n,a+13.5,0,i,14,20,r%4?40:-140)}return{L:e,B:32}},tanker(n){let e=sn(n,180,30,11,te.black,{bow:.12,stern:.03,deck:8205097});de(n,-70,0,18,26,18,j(te.white,.9,.6),e),Kt(n,-76,0,2.6,6,j(te.dark,.9,.95),e+18),de(n,12,0,120,2.4,1.6,j(te.light,.9,.5),e);for(let t of[-5,5])de(n,12,t,120,.8,1,j(te.light,.9,.5),e);de(n,14,0,6,26,2.2,j(te.light,.9,.5),e);for(let t=0;t<5;t++)de(n,-34+t*24,0,1,24,.8,j(te.light,.9,.5),e);return{L:180,B:30}},replenishment(n){let e=sn(n,178,25,10,te.grey);de(n,62,0,20,20,12,j(te.light,.9,.6),e),de(n,-52,0,26,21,10,j(te.light,.9,.6),e),Kt(n,-52,0,2.4,6,j(te.dark,.9,.95),e+10);for(let t of[30,8,-14]){de(n,t,0,3,23,1.2,j(te.grey,.9,.5),e+12);for(let i of[-11,11])de(n,t,i,1.4,1.4,14,j(te.grey,.9,.5),e)}return tp(n,-78,0,8,e),{L:178,B:25}},dredger(n){let e=sn(n,120,22,6,2764081,{bow:.02,stern:.02,deck:9190190});de(n,-10,0,30,18,9,j(te.white,.9,.6),e),de(n,16,0,16,16,5,j(12172472,.9,.75),e);let t=de(n,82,0,56,6,3,j(te.yellow,.95,.5),e-1);t.rotation.z=-.14,de(n,48,0,8,20,14,j(te.yellow,.9,.5),e),de(n,48,0,30,1.6,1.6,j(te.yellow,.9,.5),e+14);for(let i of[-6,6])de(n,-52,i,3,3,30,j(te.dark,.95,.5),e-4);return de(n,-52,0,10,18,4,j(te.grey,.9,.5),e),{L:120,B:22}},cranebarge(n){let e=sn(n,80,28,4,3817285,{bow:.02,stern:.02,deck:8159623});de(n,-22,0,14,12,8,j(te.yellow,.9,.6),e);let t=de(n,12,0,62,3,3,j(te.yellow,.95,.5),e+8);return t.rotation.z=-.42,t.position.y=e+22,de(n,26,8,12,8,4,j(te.white,.9,.6),e),{L:80,B:28}},survey(n){let e=sn(n,70,14,5,te.white,{deck:5013358});de(n,10,0,22,11,8,j(te.white,.9,.6),e),Kt(n,4,0,1.4,5,j(te.orange,.9,.95),e+8);for(let t of[-5,5]){let i=de(n,-30,t,1.2,1.2,10,j(te.yellow,.9,.5),e);i.rotation.z=-.3}return de(n,-33,0,1.2,11,1.2,j(te.yellow,.9,.5),e+9),{L:70,B:14}},heavylift(n,{cargo:e=!1}={}){let t=sn(n,170,40,8,3027768,{bow:.1,stern:.01,deck:6383469});de(n,66,0,16,30,16,j(te.white,.9,.6),t);for(let i of[-17,17])de(n,-74,i,8,5,12,j(te.orange,.9,.6),t);return e&&de(n,-10,0,60,30,6,j(te.yellow,.9,.5),t),{L:170,B:40}},barge(n){let e=sn(n,60,20,3,3356733,{bow:.02,stern:.02,deck:7304571});return de(n,0,0,30,12,3,j(te.rust,.85,.5),e),{L:60,B:20}},workboat(n,{spheres:e=!1}={}){let t=sn(n,30,8,2.6,3163740,{bow:.3,deck:8424080});if(de(n,5,0,8,6,4,j(te.white,.9,.6),t),e)for(let i=0;i<6;i++)Tr(n,Cd,j(te.black,.9,.4),-6-(i>>1)*2.8,t+1.3,i%2?1.6:-1.6,1.1,1.1,1.1);return{L:30,B:8}}};function ut(n,e,t,i,s={}){let r=new St,a=Ho[n](r,s);return s.speed&&Z_(r,a,s.speed),s.awning&&de(r,-a.L*.2,0,a.L*.3,a.B*.8,.3,j(te.canvas,.3,.5),s.awning),r.position.set(e,0,t),r.rotation.y=(90-i)*Math.PI/180,r.userData={kind:n,...a,x:e,z:t,heading:i},r}var np;function j_(){if(!np){let n=document.createElement("canvas");n.width=n.height=128;let e=n.getContext("2d"),t=e.createRadialGradient(64,64,4,64,64,64);t.addColorStop(0,"#fff"),t.addColorStop(.45,"#aaa"),t.addColorStop(1,"#000"),e.fillStyle=t,e.fillRect(0,0,128,128),np=new Cn(n)}return np}var Td;function Z_(n,{L:e,B:t},i){if(!Td){let o=document.createElement("canvas");o.width=256,o.height=64;let l=o.getContext("2d"),c=l.createImageData(256,64);for(let d=0;d<64;d++)for(let h=0;h<256;h++){let f=h/255,p=Math.abs(d/31.5-1),m=.12+.88*f,v=Math.max(0,1-p/(m*.45))*(1-f)**1.4,g=Math.exp(-(((p-m)/.05)**2))*(1-f)**.7*.8,u=.75+.25*Math.sin(h*1.7+d*2.3)*Math.sin(h*.31),x=Math.min(1,(v+g)*u);c.data.set([235,243,244,255*x],4*(d*256+h))}l.putImageData(c,0,0),Td=new Cn(o),Td.colorSpace=Vt}let s=Math.max(4,i)*e*.22,r=t*(2.4+i*.2),a=new gt(new vi(s,r).rotateX(-Math.PI/2),j(16777215,.38,.42,{map:Td,transparent:!0,depthWrite:!1,roughness:1}));a.scale.x=-1,a.position.set(-e/2-s/2+e*.12,.35,0),a.renderOrder=2,n.add(a)}var Ke={vehicle(n,e,t,i){let s=de(n,e,t,7,2.8,2.6,j(te.olive,.9,.6));return s.rotation.y=i,s},bus(n,e,t,i){let s=de(n,e,t,12,2.6,3,j([te.white,te.yellow,10469577][Math.abs(Math.round(e+t))%3],.9,.6));return s.rotation.y=i,s},crowd(n,e,t,i,s){for(let r=0;r<i;r++){let a=r*2.4,o=s*Math.sqrt((r+.5)/i);de(n,e+Math.cos(a)*o,t+Math.sin(a)*o,.6,.6,1.7,j([13222578,9072478,5205898,11684410][r%4],.1,.8))}},mines(n,e,t,i,s){for(let r=0;r<i;r++){de(n,e,t+r*5,s*2.6,1.6,.5,j(te.dark,.8,.5));for(let a=0;a<s;a++){let o=Kt(n,e-s*1.3+1.3+a*2.6,t+r*5,.55,2,j(te.black,.9,.45),.5);o.rotation.x=Math.PI/2,o.position.y=1.1}}},mobileCrane(n,e,t,i,s=0){de(n,e,t,12,3.2,3,j(te.yellow,.9,.6),s),Ea(n,e,t,s+3,6,26,i)},building(n,e,t,i,s,r,a=11907752,o=0){let l=de(n,e,t,i,s,r,j(a,.7,.55));return l.rotation.y=o,l},pad(n,e,t,i,s){if(de(n,e,t,i,i,.5,j(12170923,.35,.55)),s){let r=i/2+4,a=j(9207651,.5,.5);de(n,e,t-r,i+16,8,4,a),de(n,e-r,t,8,i+8,4,a),de(n,e+r,t,8,i+8,4,a)}},radar(n,e,t,i=0){de(n,e,t,12,6,4,j(te.olive,.95,.65),.5);let s=de(n,e,t,10,.9,5,j(13620176,1,.6),4.5);s.rotation.y=i,s.rotation.x=.2,s.userData.spin=.6,de(n,e+22,t+14,7,4,3,j(9409930,.9,.8),.5);let r=de(n,e+11,t+7,26,1.2,.2,j(5918010,.2,.45),.5);r.rotation.y=-.57},dome(n,e,t){de(n,e,t,8,8,9,j(12434096,.7,.55),.5),Tr(n,Cd,j(te.white,.35,.5),e,12.5,t,3.4,3.4,3.4)},plant(n,e,t){de(n,e,t-10,34,12,6,j(11122104,.8,.6),.5);for(let i=0;i<4;i++)Kt(n,e-15+i*10,t+10,4,7,j(te.white,.9,.5),.5);de(n,e,t+1,30,.8,.8,j(te.light,.8,.5),.5)},tel(n,e,t,i){let s=new St;de(s,0,0,12,3,2.2,j(te.olive,.95,.6)),de(s,4.4,0,3,3,1.4,j(te.olive,.95,.6),2.2);let r=de(s,-2.4,0,8,2.8,2.2,j(5001792,1,.55),2.4);r.rotation.z=-.5,r.position.y=5,s.position.set(e,.5,t),s.rotation.y=i,n.add(s)},truck(n,e,t,i,s=te.olive){let r=new St;de(r,0,0,9,2.6,2.4,j(s,.9,.6)),de(r,3.6,0,2.4,2.6,1,j(s,.9,.6),2.4),r.position.set(e,.5,t),r.rotation.y=i,n.add(r)},tarp(n,e,t,i,s){de(n,e,t,i,s,3,j(te.tarp,.15,.5,{hide:{SAR:!0}}),.5)},fighter(n,e,t,i,s=!1,r=!1){let a=new St,o=s?j(9278619,.04,.5):j(8226189,.95,.62),l=s?.15:2.2,d=de(a,0,0,21.5,2.4,s?.5:1.6,o,l);r&&(d.scale.x=15,d.rotation.y=.4);for(let h of[-1,1]){let f=de(a,-2.5,h*4.4,8.5,7.4,s?.3:.45,o,l+.3);f.rotation.y=h*.62,r&&(f.scale.z=4.2);let p=de(a,-9.4,h*2.6,3.4,3.2,.35,o,l+.3);if(p.rotation.y=h*.5,!s){let m=de(a,-8.6,h*1.7,3.6,.35,3.6,o,l+1);m.rotation.x=h*.18}}if(!s)for(let[h,f]of[[6.5,0],[-2.5,2.2],[-2.5,-2.2]])de(a,h,f,.7,.5,2.2,j(te.black,.6,.5),0);a.position.set(e,.3,t),a.rotation.y=i,n.add(a)},uav(n,e,t,i){let s=new St,r=j(12041408,.8,.55);de(s,0,0,11,1.3,1.3,r,1.5),de(s,-.5,0,1.7,20,.25,r,2.2);for(let a of[-1,1]){let o=de(s,-5,a*1.4,1.4,3,.2,r,2.2);o.rotation.x=a*.6}de(s,3,0,.4,.4,1.5,j(te.black,.5,.5),0),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},van(n,e,t,i){let s=new St;de(s,0,0,8,2.6,3,j(10133647,.9,.7)),de(s,5.2,0,2.4,2.6,2.2,j(10133647,.9,.7));let r=Tr(s,Cd,j(te.white,.9,.5),-1,4.6,0,1.8,.5,1.8);r.rotation.z=.5,s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},bowser(n,e,t,i){let s=new St;Kt(s,0,0,1.3,7,j(10988188,.9,.6)).rotation.z=Math.PI/2,s.children[0].position.y=1.9,de(s,4.6,0,2.2,2.5,2.2,j(te.olive,.9,.7)),s.position.set(e,.3,t),s.rotation.y=i,n.add(s)},trolley(n,e,t){de(n,e,t,3,1.4,.9,j(te.yellow,.8,.5),.3)},pontoon(n,e,t,i){let s=de(n,e,t,12,4,1.4,j(te.orange,.75,.5),0);s.rotation.y=i},pen(n,e,t){let i=new gt(new cr(14,.7,6,28).rotateX(Math.PI/2),j(te.black,.45,.5));i.position.set(e,.5,t),n.add(i),Rd(n,e,t,13.4,j(2050642,.05,.3,{transparent:!0,opacity:.55}),.25)},pipeline(n,e){for(let t=1;t<e.length;t++){let[i,s]=e[t-1],[r,a]=e[t],o=Math.hypot(r-i,a-s),l=Math.max(1,Math.round(o/12));for(let c=0;c<l;c++){let d=(c+.5)/l,h=de(n,i+(r-i)*d,s+(a-s)*d,10,1.6,1.2,j(c%2?te.orange:te.black,.7,.5),0);h.rotation.y=-Math.atan2(a-s,r-i)}}},patch(n,e,t,i,s,r,a,o=.12,l=.05){let c=Rd(n,e,t,1,j(r,l,.3,{transparent:!0,opacity:a,depthWrite:!1}),o);return c.scale.set(i,s,1),c},net(n,e,t,i,s,r=0){let a=de(n,e,t,i,s,.6,j(5595466,0,.5,{hide:{SAR:!0}}),36);a.rotation.y=r;for(let o=0;o<7;o++){let l=de(n,e+(o-3)*i*.13,t+(o*37%9-4)*s*.07,i*.12,s*.3,.4,j([4147767,7301708,5069381][o%3],0,.5,{hide:{SAR:!0}}),36.5);l.rotation.y=r+o}},smoke(n,e,t,i,s=9){for(let r=0;r<s*3;r++){let a=r*2.39,o=i*.85*Math.sqrt(r/(s*3)),l=i*(.26+.16*(r*7%5)/4),c=Rd(n,e+Math.cos(a)*o+r*i*.012,t+Math.sin(a)*o*.7,l,j(14277849,0,.45,{transparent:!0,opacity:.5,depthWrite:!1,roughness:1,alphaMap:j_(),hide:{SAR:!0}}),22+r%6*9);c.renderOrder=5}},cover(n,e,t,i,s,r=0){let a=de(n,e,t,i,s,5,j(10331034,.1,.5,{hide:{SAR:!0}}),0);a.rotation.y=r},staging(n,e,t,i,s){for(let r of[-s/2,s/2])de(n,e+r,t,1.2,i,12,j(12165466,.8,.5),0);for(let r=0;r<6;r++)de(n,e,t-i/2+r*i/5,s,1,1,j(12165466,.8,.5),12)},platform(n,e,t){for(let[s,r]of[[-18,-18],[18,-18],[-18,18],[18,18]])Kt(n,e+s,t+r,1.6,16,j(te.yellow,.95,.5),-4);de(n,e,t,44,44,2.4,j(9081240,.95,.55),12),de(n,e-8,t-6,16,12,6,j(te.white,.9,.6),14.4),de(n,e+12,t+10,1.6,1.6,26,j(te.light,.95,.5),14.4);let i=de(n,e+12,t+10,8,.8,3,j(te.white,1,.6),40);i.userData.spin=.5}};function lp(n){let e=0;for(let t of n)e=Math.imul(e^t.charCodeAt(0),16777619)>>>0;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var sp;function J_(){if(sp)return sp;let n=256,e=lp("sea"),t=new Float32Array(n*n);for(let o=0;o<5;o++){let l=4<<o,c=Float32Array.from({length:l*l},e),d=.5**o;for(let h=0;h<n;h++)for(let f=0;f<n;f++){let p=f/n*l,m=h/n*l,v=Math.floor(p),g=Math.floor(m),u=p-v,x=m-g,y=(M,_)=>c[_%l*l+M%l];t[h*n+f]+=d*((1-x)*((1-u)*y(v,g)+u*y(v+1,g))+x*((1-u)*y(v,g+1)+u*y(v+1,g+1)))}}let i=o=>{let l=document.createElement("canvas");l.width=l.height=n;let c=l.getContext("2d"),d=c.createImageData(n,n);for(let f=0;f<n*n;f++)d.data.set(o(f),f*4);c.putImageData(d,0,0);let h=new Cn(l);return h.wrapS=h.wrapT=ti,h},s=(o,l)=>t[(l+n)%n*n+(o+n)%n],r=i(o=>{let l=200+55*(t[o]-.95);return[l,l,l,255]});r.colorSpace=Vt;let a=i(o=>{let l=o%n,c=(o-l)/n,d=(s(l+1,c)-s(l-1,c))*2.2,h=(s(l,c+1)-s(l,c-1))*2.2;return[128+127*Math.max(-1,Math.min(1,-d)),128+127*Math.max(-1,Math.min(1,-h)),255,255]});return sp={map:r,normal:a}}var rp=new Map;function K_(n){if(rp.has(n))return rp.get(n);let e=256,t=document.createElement("canvas");t.width=t.height=e;let i=t.getContext("2d"),s=lp("ground/"+n),r=i.createImageData(e,e),a=16,o=Float32Array.from({length:a*a},s),l=Float32Array.from({length:e*e},s);for(let h=0;h<e;h++)for(let f=0;f<e;f++){let p=f/e*a,m=h/e*a,v=Math.floor(p),g=Math.floor(m),u=p-v,x=m-g,y=(C,I)=>o[I%a*a+C%a],M=(1-x)*((1-u)*y(v,g)+u*y(v+1,g))+x*((1-u)*y(v,g+1)+u*y(v+1,g+1)),_=l[h*e+f],A=n==="scrub"?150+80*(M-.5)+60*(_-.5)-(_>.93?70:0):n==="concrete"?222+26*(M-.5)+14*(_-.5)-(f%64<1||h%64<1?26:0):n==="sand"?226+30*(M-.5)+10*(_-.5)+8*Math.sin((f+h*.4+M*30)*.5):205+36*(M-.5)+26*(_-.5);A=Math.max(0,Math.min(255,A)),r.data.set([A,A,A,255],4*(h*e+f))}i.putImageData(r,0,0);let c=new Cn(t);c.wrapS=c.wrapT=ti,c.colorSpace=Vt;let d={scrub:260,concrete:190,sand:220,tarmac:150}[n];return c.repeat.set(1/d,1/d),rp.set(n,c),c}function Zi(n,e,t=1325653){let{map:i,normal:s}=J_(),r=e*4,a=r/420,o=j(t,.035,.12,{map:i,normalMap:s,roughness:.42,metalness:.05});o.normalScale=new Oe(.55,.55);let l=new gt(new vi(r,r).rotateX(-Math.PI/2),o);l.receiveShadow=!0,l.userData.sea=a,l.name="sea",n.add(l)}function Dt(n,e,{h:t=3,color:i=te.sand,sar:s=.28,ir:r=.56,y:a=0,kind:o}={}){let l=new As(e.map(([d,h])=>new Oe(d,-h)));o??(o=i===te.concrete?"concrete":i===te.tarmac?"tarmac":[te.sand,13483413,14866100,13617318,15722182].includes(i)?"sand":"scrub");let c=new gt(new lr(l,{depth:t,bevelEnabled:!1}).rotateX(-Math.PI/2),j(i,s,r,{roughness:.95,map:K_(o)}));c.position.y=a,c.receiveShadow=!0,c.castShadow=t>1.5,n.add(c)}var An=(n,e,t,i)=>[[n,e],[t,e],[t,i],[n,i]];function Ar(n,e,t,i,s,r,{trees:a=60,huts:o=8,y:l=3,keep:c=()=>!0}={}){let d=[j(3361071,.42,.42),j(4019509,.42,.42),j(2834218,.42,.42)];for(let h=0;h<a;h++){let f=t+e()*(s-t),p=i+e()*(r-i),m=6+e()*12;if(!c(f,p))continue;let v=Kt(n,f,p,m,5+e()*7,d[h%3],l);v.scale.z=m*(.7+e()*.5)}for(let h=0;h<o;h++){let f=t+e()*(s-t),p=i+e()*(r-i);c(f,p)&&(Ke.building(n,f,p,18+e()*30,12+e()*14,5+e()*6,[12170664,11117978,10133667,12035471][h%4],e()*.3).position.y+=l)}}var ap=(n,e)=>{let t=new St;return t.position.y=e,n.add(t),t},op=(n,e,t,i,s)=>Ke.patch(n,(e+i)/2,(t+s)/2,Math.abs(i-e)/2,Math.abs(s-t)/2,2847872,.38,.06,.05);function Rr(n,e,t,i,s,r=18,a=.18){return Array.from({length:r},(o,l)=>{let c=l/r*Math.PI*2,d=1+a*(s()-.5)*2;return[n+Math.cos(c)*t*d,e+Math.sin(c)*i*d]})}var ci=(n,e,t,i,s,r=3116950,a=.62)=>Ke.patch(n,e,t,i,s,r,a,.08,.05);function Vo(n,e,t,i,s,r,a){for(let o=0;o<n;o++)a(t+o%e*s,i+Math.floor(o/e)*r,o)}var U0={AMPHIB(n,e,t,i){Zi(n,2400),Dt(n,An(-1400,-1300,1400,-210),{color:7042393}),op(n,-1400,-260,1400,-90),Ar(n,i,-1380,-1250,1380,-230,{trees:150,huts:26,keep:(l,c)=>!(l>-700&&l<700&&c>-720)&&Math.abs(c+555)>26}),Dt(n,An(-640,-520,640,-196),{h:4.2,color:te.concrete,sar:.22}),de(n,0,-198,1280,3,.4,j(5593436,.3,.5),4.2);for(let l=0;l<17;l++)de(n,-620+l*77.5,-200,1.6,1.6,1.2,j(te.yellow,.8,.5),4.2);for(let l of[-560,560])Ke.mobileCrane(n,l,-226,90,4.2);Vo(36,12,420,-300,13,7,(l,c,d)=>de(n,l,c,12,2.5,2.6*(1+(d%3===0?1:0)),j([10107698,3041923,9075285,4156239][d%4],.9,.55),4.2)),Dt(n,An(700,-205,760,420),{h:3.5,color:7829103,sar:.5});for(let[l,c,d,h]of[[-430,-640,150,50],[-230,-640,150,50],[-20,-650,180,60],[240,-640,150,50],[470,-640,110,70]])Ke.building(n,l,c,d,h,13,12170664).position.y+=3;Dt(n,An(-1400,-565,1400,-545),{h:3.2,color:te.tarmac,sar:.12});let s=[-405,-135,135,405],r=[];({true:["lhd","lhd","lhd","lhd"],benign:["roro","roro","hospital","roro"],different:["minelayer","auxiliary","minelayer","auxiliary"]})[e].forEach((l,c)=>{let d=ut(l,s[c],-187+{lhd:18,roro:13.5,hospital:12.5,minelayer:7.5,auxiliary:8.5}[l],90);n.add(d),r.push(d)});let o=ap(n,4.2);if(e==="true"&&(Vo(108,27,-520,-470,9.5,14,(l,c)=>Ke.vehicle(o,l,c,0)),Vo(24,12,230,-470,12,16,(l,c)=>Ke.truck(o,l,c,Math.PI/2))),e==="benign"){Vo(12,6,-360,-440,22,20,(l,c)=>Ke.bus(o,l,c,.12));for(let[l,c]of[[-60,-300],[120,-330],[-250,-290],[330,-300]])Ke.crowd(o,l,c,70,34)}if(e==="different"&&(Ke.mines(o,-300,-440,6,34),Ke.mines(o,130,-440,6,34),Ke.mobileCrane(o,-400,-240,80),Ke.mobileCrane(o,140,-240,100),Ke.mines(o,-390,-262,1,8)),t){for(let l of r)Ke.net(n,l.userData.x,l.userData.z,262,60);Ke.net(n,-200,-420,520,150),Ke.smoke(n,60,-60,300,14),Ke.smoke(n,-420,-160,220,9)}return[...s.map(l=>[l,-178,120]),[-100,-420,260]]},SORTIE(n,e,t,i){Zi(n,4200),Dt(n,An(-2600,-2600,2600,-1210),{color:7042393}),op(n,-2600,-1260,2600,-1060),Ar(n,i,-2500,-2500,2500,-1240,{trees:220,huts:40,keep:(o,l)=>!(o>-720&&o<720&&l>-1640)}),Dt(n,An(-640,-1420,640,-1196),{h:4.2,color:te.concrete,sar:.22});for(let o of[-430,-150,130,400])Ke.building(n,o,-1520,170,55,13).position.y+=3;Dt(n,[[-2600,120],[-320,60],[-260,130],[-2600,230]],{h:5,color:7236451,sar:.55}),Dt(n,[[2600,60],[320,20],[260,90],[2600,180]],{h:5,color:7236451,sar:.55});let s=[-405,-135,135,405],r=()=>s.map(o=>n.add(ut("lhd",o,-1168,90))),a=[];if(t){for(let o of s)de(n,o,-1168,230,34,12,j(9080714,.06,.5)),Ke.net(n,o,-1168,262,60);return Ke.smoke(n,0,-600,520,16),Ke.smoke(n,0,80,420,12),[...s.map(o=>[o,-1168,130]),[0,300,500]]}if(e==="true"&&([420,780,1140,1500].forEach((o,l)=>n.add(ut("lhd",30+l*14,o,180,{speed:15}))),a.push([40,900,700],[0,-1168,500])),e==="benign"&&([[-520,-520,70],[-170,-360,95],[230,-480,80],[560,-300,110]].forEach(([o,l,c])=>n.add(ut("lhd",o,l,c,{awning:14.4}))),a.push([0,-420,650],[0,-1168,500])),e==="different"){r();for(let o=0;o<8;o++)n.add(ut("fac",-30+o%2*22,-150+o*175,180,{speed:30}));a.push([0,480,700],[0,-1168,500])}return a},SUBS(n,e,t,i){Zi(n,2e3),Dt(n,An(-1300,-1300,1300,-160),{color:6845274}),op(n,-1300,-200,1300,-70),Ar(n,i,-1250,-1250,1250,-440,{trees:130,huts:22}),Dt(n,An(-700,-420,700,-150),{h:4,color:te.concrete,sar:.22}),ci(n,-120,-40,760,150,3112845,.5),ci(n,-470,420,260,130,3112845,.5),Dt(n,An(-1300,240,-520,900),{color:6845274}),Ar(n,i,-1280,300,-720,880,{trees:50,huts:6});let s=[-450,-250,-50,150],r=[];for(let l of s)Dt(n,An(l-9,-150,l+9,20),{h:3.6,color:9277066,sar:.5});Dt(n,An(430,-150,440,110),{h:3.6,color:9277066,sar:.5});for(let l=0;l<5;l++)Dt(n,An(412,-100+l*44,458,-92+l*44),{h:3.6,color:9277066,sar:.5});let a=e==="different"?[0,1,2,3]:[0,2];s.forEach((l,c)=>{a.includes(c)?n.add(ut("ssbn",l+17,-62,0)):t&&Ke.cover(n,l+17,-62,138,14,Math.PI/2),r.push([l+17,-62,80])});for(let[l,c]of[[0,-330],[1,-130]]){let d=e==="benign";if(de(n,c,-300,40,190,.4,j(d?8355970:1786456,d?.3:.04,d?.5:.15),4.2).receiveShadow=!0,de(n,c,-204,40,5,d?7:.6,j(te.dark,.8,.5),4.2),d){let h=ut("ssbn",c,-300,0);h.position.y=4.6,n.add(h),Ke.staging(n,c,-300,150,20)}r.push([c,-300,110])}for(let l of[-560,330])Ke.building(n,l,-330,130,60,16,11776164).position.y+=4;let o=[[-560,330],[-560,400],[-560,470]];for(let[l,c]of o)Dt(n,An(l,c-7,l+150,c+7),{h:3.4,color:9277066,sar:.5});if(e!=="different")for(let[l,c]of o)n.add(ut("ssn",l+90,c+16,90));return n.add(ut("tender",e==="different"?-180:-330,e==="different"?610:545,e==="different"?118:90,e==="different"?{speed:3}:{})),e==="different"&&n.add(ut("tug",-60,560,140,{speed:3})),t&&Ke.smoke(n,-430,420,190,8),r.push([-470,400,170]),r},RADARS(n,e,t,i){Zi(n,1400,1525854),ci(n,0,80,900,620,2985362,.5),ci(n,-40,60,640,420,5223341,.55),Dt(n,Rr(-20,60,520,300,i,26,.1),{h:2.6}),Dt(n,[[-700,250],[700,110],[700,170],[-700,310]],{h:2.9,color:te.tarmac,sar:.1});for(let[a,o]of[[-300,150],[-200,135],[140,250],[260,240]])Ke.building(n,a,o,60,26,8).position.y+=2.6;Ar(n,i,-420,-40,420,100,{trees:26,huts:10,y:2.6}),Dt(n,Rr(10,-110,360,120,i,16,.12),{h:2.8,color:13483413});let s=[[-150,-120],[130,-110]],r=ap(n,2.8);for(let[a,o]of s)Ke.pad(r,a,o,62,e!=="benign");if(t){for(let[a,o]of s)Ke.tarp(r,a,o,50,44),Ke.tarp(r,a+60,o+46,30,16);return s.map(([a,o])=>[a,o,55])}if(e==="true"&&s.forEach(([a,o],l)=>Ke.radar(r,a,o,l*1.3)),e==="benign"&&(Ke.dome(r,s[0][0],s[0][1]),Ke.plant(r,s[1][0],s[1][1])),e==="different"){for(let[a,o]of s)Ke.tel(r,a-14,o-6,.5),Ke.tel(r,a+14,o+8,.5);Ke.truck(r,0,-86,.2),Ke.mobileCrane(r,14,-70,30)}return s.map(([a,o])=>[a,o,55])},FIGHTERS(n,e,t,i){Zi(n,1200,1525854),ci(n,0,0,1100,640,3841180,.5),Dt(n,Rr(0,0,760,400,i,24,.07),{h:2.6}),Dt(n,An(-800,120,800,180),{h:2.9,color:te.tarmac,sar:.1});for(let a=-7;a<=7;a++)de(n,a*100,150,30,1.2,.05,j(te.white,.1,.5),2.92);Dt(n,An(-300,-150,300,60),{h:2.9,color:te.concrete,sar:.16}),Dt(n,An(-40,60,40,120),{h:2.9,color:te.concrete,sar:.16});for(let a of[-250,-150,150,250])Ke.building(n,a,-200,60,44,11,10264467).position.y+=2.6;Ke.building(n,0,-215,90,30,14,12170664).position.y+=2.6,Ar(n,i,-640,-330,640,-250,{trees:30,huts:8,y:2.6});for(let a=-5;a<=5;a++)de(n,a*56,-45,1,190,.05,j(te.yellow,.1,.5),2.92);let s=[],r=ap(n,2.9);Vo(8,4,-150,-80,100,80,(a,o,l)=>s.push([a,o,l]));for(let[a,o,l]of s)e==="true"&&(Ke.fighter(r,a,o,Math.PI/2+.04*(l%3-1)),Ke.bowser(r,a+22,o+12,.3),Ke.trolley(r,a-14,o+9),Ke.trolley(r,a-14,o-9)),e==="benign"&&Ke.fighter(r,a,o,Math.PI/2+.3*(i()-.5),!0,l===2||l===5),e==="different"&&Ke.uav(r,a,o,Math.PI/2);if(e==="different")for(let a of[-210,0,210])Ke.van(r,a,-128,0);return[[0,-40,230]]},COMBATANTS(n,e){return Zi(n,3600,1061967),e==="true"?(n.add(ut("destroyer",-40,-420,184,{speed:16})),n.add(ut("destroyer",30,470,184,{speed:16,helicopter:!0})),[[0,20,700]]):e==="benign"?(n.add(ut("cable",0,-60,186,{speed:6})),n.add(ut("tug",150,120,186,{speed:6})),[[60,20,420]]):(n.add(ut("tender",-20,-260,184,{speed:9})),n.add(ut("submarine",40,240,184,{speed:9})),[[10,0,520]])},BARRIER(n,e,t,i){if(Zi(n,3200,1128271),Dt(n,Rr(-1750,-700,520,900,i,20,.2),{h:14,color:6254421}),Dt(n,Rr(1500,900,200,140,i,14,.25),{h:9,color:6254421}),ci(n,-1750,-700,640,1040,2847872,.4),ci(n,1500,900,290,220,2847872,.4),Ar(n,i,-2100,-1400,-1380,0,{trees:90,huts:0,y:14}),e==="true"){for(let s=0;s<74;s++)Ke.pontoon(n,-1250+s*16.4,-260+s*1.6,-.097);n.add(ut("workboat",-20,-150,96)),n.add(ut("workboat",40,-40,80));for(let s=0;s<5;s++)Ke.pontoon(n,30+s*3,-24+s*5,1.2);return[[-640,-200,700]]}if(e==="benign"){for(let s=0;s<10;s++)Ke.pen(n,-620+s*96,330-s*78),Ke.patch(n,-660+s*96,362-s*78,26,9,15134703,.35,.1,.2).rotation.z=.68;return n.add(ut("workboat",400,-470,52,{speed:4})),n.add(ut("workboat",470,-400,52,{speed:4})),[[-180,-20,640]]}n.add(ut("workboat",-420,-210,92,{speed:5,spheres:!0})),n.add(ut("workboat",330,40,272,{speed:5,spheres:!0}));for(let s=0;s<4;s++)Ke.patch(n,-900+s*330,-150+s%2*130,150,5,14017252,.22,.1,.12);return[[-40,-90,560]]},MILITIA(n,e,t,i){Zi(n,2200,1326936),ci(n,-300,-900,1500,560,2919056,.55),ci(n,-300,-980,1250,420,5617582,.6),Dt(n,Rr(-380,-820,210,46,i,16,.2),{h:1.4,color:14866100});let s=[],r=[[-520,-190],[60,-40],[560,-260]];if(e==="benign"||t){for(let a=0;a<40;a++){let o=-900+i()*1800,l=-520+i()*820,c=60+i()*40;if(n.add(t?ut("trawler",o,l,c,{tint:a,speed:a%3?0:3}):ut("fishing",o,l,c,{tint:a,size:a})),t){let d=(270-c)*Math.PI/180;for(let h=1;h<6;h++)Ke.patch(n,o+Math.cos(d)*(34+h*13),l+Math.sin(d)*(34+h*13),1.6,1.6,te.orange,.9,.5,.15)}}if(!t)for(let a=0;a<5;a++)n.add(ut("fishing",-470+a*44,-790+a%2*8,20+a*30,{tint:a+2,size:0}));return[[0,-160,900]]}return r.forEach(([a,o],l)=>{let c=[14,13,13][l];e==="different"&&n.add(ut("missileboat",a,o,70));for(let d=0;d<c;d++){let h=d%2?1:-1,f=Math.floor(d/2)-Math.floor(c/4),p=e==="different"&&Math.abs(f)<1?14*h:0;n.add(ut("trawler",a+h*29+d%3*2,o+f*10.6+p,70+h*2,{tint:d+l,cargo:e==="true"&&l===1&&(d===4||d===7)}))}s.push([a,o,130])}),s},SAG(n,e,t,i){if(Zi(n,5200,996176),e==="true"){n.add(ut("cruiser",0,0,120,{speed:12,helicopter:!0}));for(let[s,r,a]of[[-760,-560,!0],[-620,640,!1],[820,250,!0]])n.add(ut("frigate",s,r,120,{speed:12,helicopter:a}));return[[0,0,1100]]}if(e==="benign")return[[-700,-480,40,210],[420,-620,135,225],[-300,560,250,190],[900,380,10,200]].forEach(([s,r,a,o])=>n.add(ut("bulk",s,r,a,{L:o}))),[[60,-40,1100]];for(let[s,r,a]of[[-520,-220,80],[560,260,100]]){n.add(ut("replenishment",s,r,a)),n.add(ut("tanker",s+40,r+190,a));for(let o=0;o<3;o++)n.add(ut("trawler",s-60+o*62,r+30+(o%2,0),a,{tint:o})),de(n,s-60+o*62,r+18,1,8,.5,j(te.black,.5,.5),9);for(let o=0;o<2;o++)n.add(ut("trawler",s-30+o*70,r+222,a,{tint:o+1}))}return[[20,60,1e3]]},DREDGE(n,e,t,i){Zi(n,2400,1261656),ci(n,-500,-300,1700,1300,2787987,.55),ci(n,-700,-420,1300,950,5223853,.6),ci(n,-900,-520,900,640,8376512,.5),Dt(n,[[-200,420],[520,300],[960,-120],[1020,-700],[930,-700],[870,-160],[470,210],[-200,330]],{h:1.1,color:13617318,sar:.2}),Dt(n,[[-420,440],[-1500,380],[-1500,300],[-420,350]],{h:1.1,color:13617318,sar:.2});let s=[];if(t){for(let r=0;r<11;r++)n.add(ut("trawler",-410+r*21,395+r%2*5,4+r%3,{tint:r}));Ke.smoke(n,-330,20,560,24),Ke.smoke(n,520,190,380,14),Ke.smoke(n,60,240,420,14)}if(e==="true"&&([[-560,120,60],[-330,-20,75],[-80,-150,55]].forEach(([r,a,o],l)=>{n.add(ut("dredger",r,a,o)),Ke.pipeline(n,[[r-40,a+40],[r+120+l*60,a+190-l*20],[520+l*40,250-l*60]])}),Dt(n,Rr(640,150,170,110,i,14,.25),{h:1.6,color:15722182,sar:.4}),Ke.patch(n,760,330,300,130,12175792,.55,.1,.08).rotation.z=-.5,s.push([-320,-20,330],[620,190,220])),e==="benign"){let r=ut("fishing",380,250,30,{size:2,tint:2});r.rotation.z=.16,r.position.y=1.4,n.add(r),n.add(ut("cranebarge",300,150,40)),n.add(ut("survey",170,20,110)),n.add(ut("survey",470,60,300,{speed:2})),Ke.patch(n,420,110,90,40,12175792,.4,.1,.08),s.push([330,130,260])}return e==="different"&&(n.add(ut("heavylift",-250,130,70)),n.add(ut("barge",-60,250,80)),n.add(ut("barge",-330,300,70)),Ke.platform(n,-110,360),s.push([-180,240,300])),s}};function z0(n,e=!1){let t=new St,i=lp(n.key+"/"+n.variant);t.name=n.key;let s=U0[n.key](t,n.variant,e&&n.deceivable,i)||[[0,0,n.extent_m/4]],r=[];return t.traverse(a=>{a.userData.spin&&r.push(a)}),{group:t,extent:n.extent_m,evidence:s.map(([a,o,l])=>({x:a,z:o,r:l})),animate(a){for(let o of r)o.rotation.y=a*o.userData.spin},dispose(){t.traverse(a=>{a.geometry&&!a.geometry.userData.shared&&a.geometry.type!=="BoxGeometry"&&a.geometry.type!=="CylinderGeometry"&&a.geometry.type!=="CircleGeometry"&&a.geometry.type!=="RingGeometry"&&a.geometry.type!=="SphereGeometry"&&a.geometry.dispose()})}}}var BT=Object.keys(U0);var Id=1700,vn=512,Go=1/5200,Ti=Math.PI/180,Pd=n=>Math.max(0,Math.min(1,n)),cp;function Q_(){if(cp)return cp;let n=20261215,e=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),t=new Float32Array(vn*vn);for(let c=0;c<6;c++){let d=4<<c,h=Float32Array.from({length:d*d},e),f=.55**c;for(let p=0;p<vn;p++)for(let m=0;m<vn;m++){let v=m/vn*d,g=p/vn*d,u=Math.floor(v),x=Math.floor(g),y=v-u,M=g-x;y=y*y*(3-2*y),M=M*M*(3-2*M);let _=(A,C)=>h[C%d*d+A%d];t[p*vn+m]+=f*((1-M)*((1-y)*_(u,x)+y*_(u+1,x))+M*((1-y)*_(u,x+1)+y*_(u+1,x+1)))}}let i=1/0,s=-1/0;for(let c of t)i=Math.min(i,c),s=Math.max(s,c);let r=new Uint8Array(vn*vn);for(let c=0;c<t.length;c++)t[c]=(t[c]-i)/(s-i),r[c]=Math.round(t[c]*255);let a=Float32Array.from(t).sort(),o=new Oi(r,vn,vn,ks);return o.wrapS=o.wrapT=ti,o.magFilter=o.minFilter=Yt,o.needsUpdate=!0,cp={texture:o,sample:(c,d)=>{let h=(c%1+1)%1*vn,f=(d%1+1)%1*vn,p=Math.floor(h)%vn,m=Math.floor(f)%vn,v=h-Math.floor(h),g=f-Math.floor(f),u=(x,y)=>t[y%vn*vn+x%vn];return(1-g)*((1-v)*u(p,m)+v*u(p+1,m))+g*((1-v)*u(p,m+1)+v*u(p+1,m+1))},threshold:c=>a[Math.min(a.length-1,Math.floor((1-Pd(c))*a.length))]??2}}var eM="varying vec3 world; void main(){ vec4 w = modelMatrix * vec4(position,1.); world = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",tM=`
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
}`;function nM(n){return Ot(n.mode)?{azimuth:0,elevation:90,plan:!0,lean:0,bearing:0}:n.orbital?{azimuth:0,elevation:90,plan:!0,lean:1/Math.tan(Math.max(20,n.elevation)*Ti),bearing:n.azimuth}:{azimuth:n.azimuth,elevation:Math.max(4,n.elevation),plan:!1,lean:0,bearing:n.azimuth}}var iM=30,B0=new _t,H0=new _t;function hp(n,e,t){let i=nM(t),s=i.azimuth*Ti,r=i.elevation*Ti,a=e*iM;n.fov=2*Math.atan(e/2/(4/3)/a)/Ti,n.aspect=4/3,n.near=a-e*6,n.far=a+e*9,n.position.set(Math.sin(s)*Math.cos(r)*a,Math.sin(r)*a,-Math.cos(s)*Math.cos(r)*a),n.up.set(0,i.plan?0:1,i.plan?-1:0),n.lookAt(0,0,0),n.userData.pose=i,n.updateMatrixWorld(),V0(n)}function V0(n){n.updateProjectionMatrix();let e=n.userData.pose;if(!e?.lean)return;let t=e.bearing*Ti;B0.set(1,-e.lean*Math.sin(t),0,0,0,1,0,0,0,e.lean*Math.cos(t),1,0,0,0,0,1),H0.copy(n.matrixWorld).invert(),n.projectionMatrix.multiply(H0).multiply(B0).multiply(n.matrixWorld),n.projectionMatrixInverse.copy(n.projectionMatrix).invert()}function $o(n,e){if(!e)n.clearViewOffset();else{let{zoom:t,x:i,y:s,width:r,height:a}=e,o=Math.min(4,3*r/a),l=Math.min(3,4*a/r);n.setViewOffset(4*t,3*t,2*t-o*(.5+i),1.5*t-l*(.5+s),o,l)}V0(n)}function fp(n,e){let t=Math.min(4,3*e.width/e.height);return n*t/(4*e.zoom)/e.width}function pp(n,e,t){let i=new Xt;hp(i,n.extent,n),$o(i,n.crop);let s=new W(e*2-1,1-t*2,-1).unproject(i),r=new W(e*2-1,1-t*2,1).unproject(i),a=s.y/(s.y-r.y);return{x:s.x+(r.x-s.x)*a,z:s.z+(r.z-s.z)*a}}var dp;function sM(){if(dp)return dp;let n=document.createElement("canvas");n.width=n.height=256;let e=n.getContext("2d"),t=e.createImageData(256,256),i=77;for(let s=0;s<t.data.length;s+=4){i=Math.imul(i,1664525)+1013904223>>>0;let r=i>>>24;t.data.set([r,r,r,255],s)}return e.putImageData(t,0,0),dp=n}function G0(n){let e=new Ds({antialias:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"});e.shadowMap.enabled=!0,e.shadowMap.type=fa,e.toneMapping=cs,e.outputColorSpace=Vt;let t=new Ni,i=new Xt,s=new Ui(16773852,3),r=new fr(13624575,3756636,1);s.castShadow=!0,s.shadow.mapSize.setScalar(2048),s.shadow.bias=-4e-4,s.shadow.normalBias=.6,t.add(s,s.target,r);let a=Q_(),o=(I,b)=>{let S=new gt(new vi(1,1).rotateX(-Math.PI/2),new jt({uniforms:{tile:{value:a.texture},drift:{value:new Oe},shift:{value:new Oe},threshold:{value:2},scale:{value:Go},tint:{value:new pt(1,1,1)},strength:{value:1},sun:{value:new Oe}},vertexShader:eM,fragmentShader:tM,transparent:!0,depthWrite:!1}));return S.position.y=I,S.renderOrder=b,S.frustumCulled=!1,t.add(S),S},l=o(6,8),c=o(Id,10),d=new Map,h=null,f=null,p=null,m=Date.parse(n.epoch);function v(I,b){let S=I.id+(b?"/ccd":"");if(!d.has(S)){let U=z0(I,b);U.group.visible=!1,t.add(U.group),d.set(S,U)}let k=d.get(S);return h!==k&&(h&&(h.group.visible=!1),k.group.visible=!0,h=k),k}function g(I,b){let S=n.weather.flow,k=Math.cos(I.lat*Ti),U=S.u*111200*k/3600,E=S.v*111200/3600;return{x:-U*b*Go,y:E*b*Go}}function u(I,b,S){let k=Ot(b.mode),U=h.extent,E,R,O,D=!0;if(k){let z=b.azimuth*Ti,G=Math.max(9,Math.min(60,b.elevation))*Ti;E=new W(Math.sin(z)*Math.cos(G),Math.sin(G),-Math.cos(z)*Math.cos(G)),R=3.4,O=.06}else if(b.mode==="IR")E=new W(.2,1,.1).normalize(),R=.7,O=2.1,D=!1;else{let z=Bm(I.lat,I.lon,m+S*1e3),G=Pd((z.y+.02)/.22);E=new W(z.x,Math.max(.05,z.y),z.z).normalize(),R=3.3*G,O=.12+1.15*G,s.color.setHex(16773852).lerp(new pt(16753756),.8*(1-Pd(z.y/.35)))}b.mode!=="EO"&&s.color.setHex(16777215),s.position.copy(E).multiplyScalar(U*3),s.target.position.set(0,0,0),s.intensity=R,s.castShadow=D,r.intensity=O,r.color.setHex(b.mode==="EO"?13624575:16777215),r.groundColor.setHex(b.mode==="EO"?3756636:8947848);let N=s.shadow.camera,B=U*.62;return N.right!==B&&(Object.assign(N,{left:-B,right:B,top:B,bottom:-B,near:U*.5,far:U*6}),N.updateProjectionMatrix()),E}function x(I,b,S,k){let U=Ot(b.mode)?0:b.cloud??0,E=g(I,S),R=h.extent*14,O=U<.012?2:a.threshold(U);for(let N of[c,l])N.visible=U>=.012,N.scale.set(R,1,R),N.material.uniforms.threshold.value=O,N.material.uniforms.drift.value.set(E.x,E.y);let D=b.mode==="EO"?Pd((k.y-.05)/.2):1;return c.material.uniforms.tint.value.setScalar(b.mode==="IR"?.2:.25+.75*D),c.material.uniforms.sun.value.set(k.x,k.z),l.material.uniforms.tint.value.setScalar(0),l.material.uniforms.strength.value=b.mode==="EO"?.42*D:0,l.material.uniforms.shift.value.set(k.x/k.y*Id,k.z/k.y*Id),l.visible&&(l.visible=b.mode==="EO"),{threshold:O,d:E}}function y(I,b,S,k){let U=Math.max(64,Math.round(k.width)),E=Math.max(64,Math.round(k.height)),R=v(I,b.ccd);N0(b.mode==="ISAR"?"SAR":b.mode),R.animate(S),hp(i,R.extent,b);let O=u(I,b,S);x(I,b,S,O);let D=Ot(b.mode);t.background=new pt(D?0:b.mode==="IR"?1907997:8362928),e.toneMappingExposure=D?1.5:b.mode==="IR"?1.05:1.08;let N=fp(R.extent,{...k,width:U,height:E}),B=Math.max(1,b.gsd/N/(D?1:1.15)),z=Math.max(48,Math.round(U/B)),G=Math.max(36,Math.round(E/B));e.setPixelRatio(1),e.setSize(z,G,!1),$o(i,{...k,width:U,height:E}),e.render(t,i),$o(i,null),f??(f=document.createElement("canvas")),(f.width!==U||f.height!==E)&&(f.width=U,f.height=E);let V=f.getContext("2d",{alpha:!1});return V.save(),V.imageSmoothingEnabled=!0,V.imageSmoothingQuality=B>2.5?"low":"high",V.filter=D?"grayscale(1) contrast(1.35) brightness(1.1)":b.mode==="IR"?"grayscale(1) contrast(1.2)":"none",V.drawImage(e.domElement,0,0,z,G,0,0,U,E),V.filter="none",M(V,U,E,b,S,R,k,B),V.restore(),f}function M(I,b,S,k,U,E,R,O){let D=Ot(k.mode),N=sM(),B=I.createPattern(N,"repeat"),z=Math.floor(U*9)*37%256;if(!D&&k.mode==="EO"){let V=.03+.3*(1-Math.sin(Math.max(4,k.elevation)*Ti))**1.5;I.fillStyle=`rgba(176,196,212,${V})`,I.fillRect(0,0,b,S)}if(I.save(),I.translate(-z,-(z*7%256)),I.fillStyle=B,D){let V=Math.max(1,Math.min(4,O*.8));I.scale(V,V),I.globalCompositeOperation="multiply",I.globalAlpha=k.mode==="ISAR"?.82:.7,I.fillRect(0,0,(b+512)/V,(S+512)/V),I.globalCompositeOperation="screen",I.globalAlpha=.1,I.fillRect(0,0,(b+512)/V,(S+512)/V)}else I.globalCompositeOperation="overlay",I.globalAlpha=k.mode==="IR"?.22:.09+.05*Math.min(3,O),I.fillRect(0,0,b+512,S+512);I.restore();let G=_(0,0,R,b,S);if(k.dazzle>0){let V=Math.hypot(b,S)*(.16+.5*k.dazzle)*Math.min(2.2,Math.sqrt(R.zoom)),xe=.92+.08*Math.sin(U*13);I.save(),I.globalCompositeOperation="screen";let ce=I.createRadialGradient(G.x,G.y,0,G.x,G.y,V*xe);ce.addColorStop(0,"#ffffff"),ce.addColorStop(.34+.2*k.dazzle,"#fffffff2"),ce.addColorStop(.62,"#d9ffe0aa"),ce.addColorStop(.82,"#7dffa033"),ce.addColorStop(1,"#3cff7a00"),I.fillStyle=ce,I.fillRect(0,0,b,S),I.globalAlpha=.85*k.dazzle;let fe=I.createLinearGradient(G.x-V*.12,0,G.x+V*.12,0);fe.addColorStop(0,"#ffffff00"),fe.addColorStop(.5,"#ffffff"),fe.addColorStop(1,"#ffffff00"),I.fillStyle=fe,I.fillRect(G.x-V*.12,0,V*.24,S),I.restore()}if(k.jam>0){I.save();let V=911+Math.floor(U*6),xe=()=>(V=Math.imul(V,1664525)+1013904223>>>0,V/4294967296);I.fillStyle=B,I.globalCompositeOperation="screen";for(let ce=0;ce<26*k.jam;ce++){let fe=xe()*S,Fe=S*(.012+.09*xe()*k.jam);I.globalAlpha=.45+.55*xe(),I.fillRect(0,fe,b,Fe),I.fillStyle="#ffffff",I.globalAlpha=.1+.3*xe(),I.fillRect(0,fe,b,Fe),I.fillStyle=B}I.globalAlpha=.5*k.jam,I.fillRect(0,0,b,S),I.restore()}k.dark&&(I.fillStyle="rgba(2,5,12,.93)",I.fillRect(0,0,b,S))}function _(I,b,S,k,U){$o(i,{...S,width:k,height:U});let E=new W(I,0,b).project(i);return $o(i,null),{x:(E.x+1)/2*k,y:(1-E.y)/2*U}}function A(I,b,S,k){let U=v(I,b.ccd),E=Ot(b.mode);hp(i,U.extent,b);let R=k.width,O=k.height,D=b.azimuth*Ti,N=Id/Math.tan(Math.max(4,b.elevation)*Ti),B=E?0:b.cloud??0,z=B<.012?2:a.threshold(B),G=g(I,S),V=_(0,0,k,R,O),xe=b.dazzle>0?Math.hypot(R,O)*(.16+.5*b.dazzle)*Math.min(2.2,Math.sqrt(k.zoom))*.62:0,ce=0,fe=0;for(let Fe of U.evidence)for(let[ee,ue]of[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){let Z=Fe.x+ee*Fe.r,pe=Fe.z+ue*Fe.r,Me=_(Z,pe,k,R,O);if(fe++,Me.x<0||Me.x>R||Me.y<0||Me.y>O||xe&&Math.hypot(Me.x-V.x,Me.y-V.y)<xe)continue;let Le=Z+Math.sin(D)*N,ye=pe-Math.cos(D)*N;a.sample(Le*Go+G.x,ye*Go+G.y)>z+.01||ce++}return fe?ce/fe:0}function C(){for(let I of d.values())I.dispose();for(let I of[c,l])I.geometry.dispose(),I.material.dispose();e.dispose(),e.forceContextLoss()}return{frame:y,visible:A,dispose:C,extentOf:I=>I.extent_m}}var rM="watchfloor.imagery",mp="shots",$0="image/jpeg",kd=new Map,up=new Map,gp=(n,e)=>JSON.stringify([n.id,n.seed,n.epoch,e]);function aM(){return new Promise((n,e)=>{if(!globalThis.indexedDB){e(new Error("no database"));return}let t=indexedDB.open(rM,1);t.onupgradeneeded=()=>t.result.createObjectStore(mp),t.onerror=t.onblocked=()=>e(t.error||new Error("blocked")),t.onsuccess=()=>n(t.result)})}async function W0(n,e){let t=await aM();try{return await new Promise((i,s)=>{let r=t.transaction(mp,n),a=e(r.objectStore(mp));r.oncomplete=()=>i(a?.result),r.onabort=r.onerror=()=>s(r.error)})}finally{t.close()}}function oM(n){let e=Math.min(1,360/Math.max(n.width,n.height)),t=document.createElement("canvas");return t.width=Math.max(1,Math.round(n.width*e)),t.height=Math.max(1,Math.round(n.height*e)),t.getContext("2d").drawImage(n,0,0,t.width,t.height),t.toDataURL($0,.72)}async function q0(n,e,t){let i=gp(n,e),s=oM(t),r=await new Promise(a=>t.toBlob(a,$0,.92));if(!r)return"failed";kd.set(i,{image:r,thumb:s});try{return await W0("readwrite",a=>a.put({image:r,thumb:s},i)),"saved"}catch{return"session"}}async function X0(n,e){let t=gp(n,e);if(kd.has(t))return kd.get(t);try{let i=await W0("readonly",s=>s.get(t));if(i?.image)return kd.set(t,i),i}catch{}return null}async function xp(n,e){let t=await X0(n,e),i=gp(n,e);return t?(up.has(i)||up.set(i,URL.createObjectURL(t.image)),{url:up.get(i),thumb:t.thumb}):null}async function Wo(n,e){return(await X0(n,e))?.thumb||null}var Ta={below:["No access","The satellite is below the elevation it needs to image any open requirement."],range:["Out of range","No open requirement is within this sensor's reach from here."],ground:["On the ground","Task the aircraft to launch it."],horizon:["Below the horizon","The target is beyond the sensor's line of sight."],weather:["Orbit untenable","Severe convection: the aircraft cannot hold a stable orbit here."],damaged:["Sensor lost","Battle damage: the sensor turret is gone. The aircraft is recovering to base."],lost:["Aircraft lost","This aircraft was shot down."],downlink:["No downlink","The downlink is jammed: there is no connection to the satellite."],offline:["Payload offline","The operator has taken the payload offline."],manoeuvre:["Unavailable","The satellite is manoeuvring to avoid debris and cannot image."],preempted:["Unavailable","Re-tasked to a higher-priority national requirement outside the theater."]},Y0=1920;function j0(n,{world:e,game:t,clock:i},s,{preferred:r,renderEarth:a,onExit:o,onSource:l,onTask:c,onShutter:d,onNotice:h,onPlayback:f,canRecord:p}){let m=In(s),v=G0(e),g=r||null,u=!1,x=1,y,M=!1,_=-1/0,A="",C=null,I=!1,b=()=>Si(t,i.t).filter(D=>D.asset===s.id).length,S=D=>D.commercial?{...D,gsd:Math.max(D.gsd*5,2.6)}:D,k=(D,N)=>({...D,orbital:m,cloud:D.cloud});function U(D){if(m){let z=Mi(e,t.sim,s,D);return z.down?`${z.why} \xB7 until ${Se(z.until)}`:C?.look.pass?`In access of ${C.pir.id} \xB7 ${Math.max(0,Math.ceil(C.look.pass.end-D))} s left`:"Automatic orbit"}let N=Jt(t.sim,s.id,D);if(!N||N.lost)return"Aircraft lost";let B=N.pir?` \xB7 ${N.pir}`:"";return{parked:`Parked at ${s.home.name}`,turnaround:`Turning round until ${Se(N.readyAt)}`,repair:`In repair until ${Se(N.readyAt)}`,transit:`En route${B} \xB7 ETA ${N.eta?Se(N.eta):""}`,station:`On station${B} \xB7 ${N.profile==="close"?"close orbit":"stand-off orbit"}`,hold:`Turned away${B} \xB7 holding outside the ring`,holding:`Holding \xB7 ${s.holding?.name||"on patrol"}`,rtb:N.damaged?"Mission-killed \xB7 recovering to base":"Returning to base"}[N.phase]||""}function E(D,N=!1){if(M)return;let B=i.t,z=Sa(e,t.sim,s,B);z.some(Le=>Le.pir.id===g)||(g=z[0]?.pir.id||null);let G=z.find(Le=>Le.pir.id===g)||null,V=[Math.floor(B*(i.playing?4:1e6)),i.playing,i.rate,g,u,x,z.length,b()].join("/");if(!N&&(V===A||D-_<45))return;A=V,_=D,C=G;let xe={t:B,playing:i.playing,rate:i.rate,shots:b(),targets:z.length,status:U(B),canWide:!!a},ce=m?null:Jt(t.sim,s.id,B),fe=null;if(m){let Le=Mi(e,t.sim,s,B);Le.down&&(fe=[Ta[Le.code][0],`${Le.why}. Back at ${Se(Le.until)}.`])}else!ce||ce.lost?fe=Ta.lost:ce.airborne?ce.damaged&&(fe=Ta.damaged):fe=[U(B),"Task the aircraft from the map to launch it."];if(fe){y.update({...xe,frame:null,emptyTitle:fe[0],emptyDetail:fe[1],wide:!1});return}if(!G||u){let Le=a?a(s,B,x,!m):null,ye=!G&&!m&&Kf(e,t.sim,s,e.pirs[0],B).reason==="weather"?Ta.weather:null;y.update({...xe,frame:Le,wide:!0,wideZoom:x,mode:m?s.sensor:"WIDE",data:"",north:null,metres:null,canShoot:!1,emptyTitle:(ye||Ta[m?"below":"range"])[0],emptyDetail:(ye||Ta[m?"below":"range"])[1],target:G?`${G.pir.id} \xB7 ${G.pir.title}`:"",condition:G?"":R(B)});return}let{pir:Fe,look:ee}=G,ue=k(S(ee),Fe),Z=Ot(ee.mode),pe=[`<b>${ee.mode}</b> ${hs[ee.mode]}`,`GSD <b>${ue.gsd.toFixed(2)} m</b> ${xn[Un(ue.gsd)]}`,`NIIRS <b>${(5-3.32*Math.log10(ue.gsd/.63)).toFixed(1)}</b>`,`EL <b>${Math.round(ee.elevation)}\xB0</b>`,`AZ <b>${String(Math.round(ee.azimuth)).padStart(3,"0")}\xB0</b>`,`SLANT <b>${Math.round(ee.slantKm)} km</b>`,Z?"CLOUD <b>n/a</b>":`CLOUD <b>${Ht(ee.cloudField)}</b> \xB7 CFLOS <b>${Ht(ee.cflos)}</b>`,Z?"":`SUN <b>${Math.round(ee.sun)}\xB0</b>`].filter(Boolean).map(Le=>`<span>${Le}</span>`).join(""),Me=ee.commercial?`Commercial order: browse preview only. Full resolution is delivered ${Math.round(ee.latency/3600)} h after collection.`:ee.dark?"No daylight at the target: an optical sensor has nothing to image.":ee.dazzle?"Sensor dazzled: a ground laser is in the optics.":ee.jam?"Radar jammed: noise in the receive band.":ee.latency?"Exploitation backlog: this image is delivered six hours late.":"";y.update({...xe,wide:!1,mode:ee.mode,target:`${Fe.id} \xB7 ${Fe.title}`,data:pe,notice:Me,warn:!!(ee.dark||ee.dazzle||ee.jam),frame:Le=>v.frame(Fe,ue,B,Le),canShoot:!I,why:I?"Saving the exposure\u2026":"",north:Z||m?0:-(ee.azimuth+180),metres:Z||m?Le=>fp(Fe.extent_m,Le):null,condition:`${Fe.id} \xB7 ${Fe.question}`})}function R(D){if(!m)return"";let N=null;for(let B of t.sim.pirs.filter(z=>z.issued<=D))for(let z of fs(e,s,B))z.start>D&&(!N||z.start<N.pass.start)&&(N={pass:z,pir:B});return N?`Next access: ${N.pir.id} at ${Se(N.pass.start)}, elevation ${Math.round(N.pass.maxElevation)}\xB0`:"No further access to an open requirement today"}async function O(D){if(!C||I||u)return;if(p&&!p()){h?.("You are reviewing the past. Return to the latest time to take an exposure.",!0);return}let N=i.t,{pir:B,look:z}=C,G=t.nextId("IMG"),V=!!z.commercial&&Wi(e.seed,`bump:${s.id}:${B.key}:${z.pass?.start}`)<(s.bump_risk||0),xe=k(z,B),ce={zoom:D.zoom,x:D.x,y:D.y,width:Y0,height:Math.round(Y0*D.height/D.width)},fe={id:G,t:N,asset:s.id,pir:B.id,mode:z.mode,gsd:z.gsd,elevation:z.elevation,azimuth:z.azimuth,slantKm:z.slantKm,sun:z.sun,cloud:z.cloud,cflos:z.cflos,dark:!!z.dark,orbital:m,extent:B.extent_m,crop:ce,fx:{dazzle:z.dazzle||0,jam:z.jam||0,ccd:!!z.ccd},availableAt:N+(z.latency||0),commercial:!!z.commercial,bumped:V,visible:V?0:v.visible(B,xe,N,ce)};if(V){t.addShot(fe),h?.(`${s.name}: the vendor allocated this pass to a higher-priority customer. The order was not collected.`,!0),E(performance.now(),!0);return}I=!0,E(performance.now(),!0);let Fe=v.frame(B,xe,N,ce),ee=document.createElement("canvas");ee.width=Fe.width,ee.height=Fe.height,ee.getContext("2d").drawImage(Fe,0,0);let ue=await q0(e,G,ee);M||(t.addShot(fe),I=!1,d?.(fe,ee,ue),E(performance.now(),!0))}return y=D0(n,{source:s.name,sourceType:s.roster?.type||s.type||"",mode:m?s.sensor:"EO",onExit:o,onTask:m?void 0:c,onSource:()=>l?.(g),onEarth:a?D=>{D==null?u=!u:x=Gt(D,1,16),E(performance.now(),!0)}:void 0,onTime:D=>{cd(i,D),f?.(),E(performance.now(),!0)},onCycle:D=>{let N=Sa(e,t.sim,s,i.t).map(B=>B.pir.id);u=!1,N.length&&(g=N[(Math.max(0,N.indexOf(g))+N.length+D)%N.length]),y.reframe(),E(performance.now(),!0)},onShutter:D=>{O(D)}}),E(performance.now(),!0),{update:E,target:()=>g,dispose(){M=!0,y.dispose(),v.dispose()}}}var qo="Not determinable from this image",vp={AMPHIB:{place:"East pier and hardstand, Yulin Naval Base",observables:[{id:"count",level:"detect",prompt:"Large hulls alongside the east pier",options:["None","One or two","Three or four","Five or more"],truth:{true:2,benign:2,different:2}},{id:"type",level:"identify",prompt:"Hull type, by length and deck layout",options:["Amphibious assault ships","Roll-on/roll-off ferries and a hospital ship","Minelayers and ammunition auxiliaries","Destroyers or frigates"],truth:{true:0,benign:1,different:2}},{id:"activity",level:"classify",prompt:"Activity on the hardstand",options:["Military vehicles staged in rows","Buses and crowds on foot","Cylindrical objects on rail cradles being craned aboard","Hardstand empty"],truth:{true:0,benign:1,different:2}}],keys:[["Amphibious assault ship","230 to 250 m. Flat flight deck the full length, island to starboard, helicopter spots, square stern with a well-dock gate."],["Roll-on/roll-off ferry","170 to 200 m. White hull, tall boxy superstructure the full length, stern ramp, funnel aft."],["Hospital ship","About 180 m. White hull, red crosses on the deck and sides."],["Minelayer","100 to 130 m. Grey. Mine rails running to the stern, a crane amidships."],["Ammunition auxiliary","110 to 130 m. Grey. Cargo kingposts and a clear working deck."]]},SORTIE:{place:"East pier, basin and harbour mouth, Yulin Naval Base",observables:[{id:"pier",level:"detect",prompt:"Large hulls alongside the east pier",options:["None: the pier is empty","One or two","Three or four"],truth:{true:0,benign:0,different:2}},{id:"where",level:"identify",prompt:"Where the large ships are",options:["At sea south of the harbour mouth, in column","On moorings inside the breakwater","Still alongside the pier"],truth:{true:0,benign:1,different:2}},{id:"sea",level:"identify",prompt:"Vessels under way outside the harbour mouth",options:["Four large ships, long wakes, heading south","None","A column of eight small fast craft"],truth:{true:0,benign:1,different:2}}],keys:[["Large ship under way","200 m and more. A long white wake; the bow wave shows the heading."],["Ship on a storm mooring","No wake. Lies to a buoy inside the breakwater, often with awnings rigged."],["Fast attack craft","About 43 m. A short hull with a wake several times its own length at speed."]]},SUBS:{place:"Ballistic-missile submarine piers, Yulin submarine base",observables:[{id:"berths",level:"detect",prompt:"Occupied berths at the four ballistic-missile submarine piers",options:["Two of four","Three of four","All four","None"],truth:{true:0,benign:0,different:2}},{id:"docks",level:"classify",prompt:"The dry docks on the north side",options:["Empty, gates open","Two hulls in dock, staging rigged, gates shut"],truth:{true:0,benign:1,different:0}},{id:"attack",level:"classify",prompt:"The attack-submarine piers to the south-west",options:["Three hulls alongside","Empty; a tender is leaving its berth"],truth:{true:0,benign:0,different:1}}],keys:[["Ballistic-missile submarine","About 135 m. A raised missile deck aft of the sail, with two rows of hatches."],["Nuclear attack submarine","About 110 m. Slender, no raised deck."],["Hull in dry dock","The dock floor is dry and grey, the gate is shut and staging surrounds the hull."]]},RADARS:{place:"North spit, Fiery Cross Reef",observables:[{id:"pads",level:"detect",prompt:"New construction on the north spit",options:["No new construction","Two new cleared pads with structures","Four or more new pads"],truth:{true:1,benign:1,different:1}},{id:"revet",level:"classify",prompt:"The pads",options:["Revetted: earth berms on three sides","Open, no revetment"],truth:{true:0,benign:1,different:0}},{id:"what",level:"target",prompt:"What stands on the pads",options:["Shelters carrying rotating flat-array antennas, with cable trenches","A radome on a mast, and a plant with storage tanks","Wheeled transporter-launchers with canisters elevated"],truth:{true:0,benign:1,different:2}}],keys:[["Air-search radar","A shelter of about 12 m carrying a flat rectangular array about 10 m wide; cable trenches lead to a generator hut."],["Weather radar","A single white radome of about 6 m on a mast or small building. No revetment."],["Desalination plant","A long low building with a row of cylindrical storage tanks."],["Anti-ship missile launcher","A wheeled vehicle of about 12 m with a canister pack raised at the rear; a reload vehicle near by."]]},FIGHTERS:{place:"Airfield apron, Fiery Cross Reef",observables:[{id:"count",level:"detect",prompt:"Aircraft-sized objects on the apron",options:["None","One to four","Five to eight","More than eight"],truth:{true:2,benign:2,different:2}},{id:"type",level:"classify",prompt:"What the objects are",options:["Swept-wing fighters","Decoys: no undercarriage shadow, some collapsed","Large straight-wing uncrewed aircraft"],truth:{true:0,benign:1,different:2}},{id:"support",level:"classify",prompt:"Ground support on the apron",options:["Fuel bowsers and weapons trolleys alongside","None","Control vans with satellite dishes"],truth:{true:0,benign:1,different:2}}],keys:[["Fighter","About 22 m long, 15 m span. Swept wing, twin fins. Casts a shadow with a gap beneath: it stands on its undercarriage."],["Inflatable decoy","The same outline lying flat on the apron: its shadow touches it all round. Sags or collapses in wind."],["Strike drone","About 11 m long, 20 m span. Long straight wing, slender fuselage, V tail."]]},COMBATANTS:{place:"Mid-strait, Bashi Channel",observables:[{id:"count",level:"detect",prompt:"Vessels in company, southbound",options:["None","Two","Three or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Two warships of 130 to 160 m","A ship of about 140 m with a small vessel of under 50 m","An auxiliary leading a low, narrow hull of about 75 m"],truth:{true:0,benign:1,different:2}},{id:"class",level:"classify",prompt:"Identifying features",options:["Gun forward, missile cells, mast, flight deck aft: destroyers","Large stern sheave and cable tanks: a cable ship, with a tug","Cranes and a surfaced submarine with a sail: a tender and a submarine"],truth:{true:0,benign:1,different:2}}],keys:[["Destroyer","About 157 m, beam 17 m. Gun forward, a dark grid of missile cells, an integrated mast, a flight deck aft."],["Cable-laying ship","About 140 m. White and blue. A large sheave over the stern, circular cable tanks, a helideck forward."],["Tug","Under 40 m, broad for its length."],["Submarine tender","About 150 m. Grey auxiliary with heavy cranes amidships."],["Diesel submarine, surfaced","About 75 m, beam 8 m. Black, low in the water, a sail, a narrow wake."]]},BARRIER:{place:"Northern entrance, Bashi Channel",observables:[{id:"line",level:"detect",prompt:"A line of objects on the water",options:["A line of small objects with two vessels at one end","No line: two small craft working back and forth"],truth:{true:0,benign:0,different:1}},{id:"what",level:"classify",prompt:"What the objects are",options:["Rectangular pontoons, linked end to end","Circular pens, in a string under tow","No floating objects; spheres on the craft's stern racks"],truth:{true:0,benign:1,different:2}},{id:"across",level:"classify",prompt:"How it lies",options:["Across the entrance, anchored at the shore","Along the channel, moving with its tow","Nothing lies across the entrance"],truth:{true:0,benign:1,different:2}}],keys:[["Barrier pontoon","A rectangle of about 12 by 4 m. Linked end to end in a straight line, anchored at one shore."],["Aquaculture pen","A ring of about 28 m. Towed in a string by small tenders; each leaves a wake."],["Minelaying craft","About 18 m. A rack of spheres at the stern; a slow, regular track across the channel."]]},MILITIA:{place:"Lee of the bank, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Small vessels on the lee side of the bank",options:["Fewer than ten","About twenty","About forty","More than sixty"],truth:{true:2,benign:2,different:2}},{id:"pattern",level:"identify",prompt:"How they lie",options:["Rafted hull to hull in three tight clusters","Anchored singly, scattered"],truth:{true:0,benign:1,different:0}},{id:"what",level:"classify",prompt:"What they are",options:["Steel trawlers of one type, no nets, some with covered deck cargo","Mixed fishing boats with nets and floats on deck","Trawlers rafted round grey craft with canister launchers"],truth:{true:0,benign:1,different:2}}],keys:[["Militia trawler","About 50 m. Steel hull, one type throughout, clean decks with no nets; rafts up in clusters."],["Fishing boat","20 to 40 m. Wood or steel, mixed colours; nets and orange floats on deck."],["Missile boat","About 43 m, beam 12 m. Twin hulls, grey-blue, box launchers aft."]]},SAG:{place:"East of Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels in the group",options:["One or two","Four","Six or more"],truth:{true:1,benign:1,different:1}},{id:"move",level:"identify",prompt:"What they are doing",options:["Under way in a loose formation, wakes","Drifting, no wakes, headings random","Stopped in pairs with small craft alongside"],truth:{true:0,benign:1,different:2}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["One warship of about 180 m and three of about 130 m","Four merchant ships of 190 to 225 m with deck cranes","Replenishment ships and tankers of about 180 m"],truth:{true:0,benign:1,different:2}}],keys:[["Cruiser","About 180 m, beam 20 m. Two large fields of missile cells, an integrated mast, a hangar and flight deck aft."],["Frigate","About 134 m, beam 16 m. Gun, a small field of missile cells, a flight deck aft."],["Bulk carrier","190 to 225 m, beam 32 m. A long deck of hatch covers, cranes between them, the bridge right aft."],["Replenishment ship","About 178 m. Grey. Kingposts with hoses amidships, a flight deck aft."],["Tanker","About 180 m. A deck of pipework along the centreline, the bridge aft."]]},DREDGE:{place:"Lagoon entrance, Scarborough Shoal",observables:[{id:"count",level:"detect",prompt:"Large vessels inside the lagoon entrance",options:["None","Three","Six or more"],truth:{true:1,benign:1,different:1}},{id:"type",level:"identify",prompt:"What they are, by length and outline",options:["Three of 110 to 130 m with a ladder boom forward: cutter-suction dredgers","A crane barge and two ships of 60 to 90 m","A heavy-lift ship of about 170 m and two barges"],truth:{true:0,benign:1,different:2}},{id:"works",level:"identify",prompt:"Works on the reef",options:["Floating pipelines onto the reef flat, fresh sand fill and a sediment plume","None: a vessel aground on the reef edge","A steel platform with a mast, set on piles"],truth:{true:0,benign:1,different:2}}],keys:[["Cutter-suction dredger","110 to 130 m, beam 22 m. A ladder boom at the bow, a spud carriage at the stern, a floating pipeline astern."],["Crane barge","About 80 m by 28 m. A flat barge with one large crane."],["Survey ship","60 to 90 m. White, an A-frame aft."],["Heavy-lift ship","About 170 m, beam 40 m. A long open flat deck, bridge right forward."]]}},Z0={none:0,detect:1,identify:2,classify:3,target:4};function bp(n,e){return vp[n.key].observables.map(i=>{let s=!e.deceived&&Z0[e.level]>=Z0[i.level];return{id:i.id,prompt:i.prompt,determinable:s,answer:s?i.options[i.truth[n.variant]]:qo}})}function Ld(n,e,t){let i=bp(n,e),s=new Map((t?.answers||[]).map(a=>[a.id,a.answer])),r=i.map(a=>{let o=s.get(a.id)??null,l=o===a.answer?1:a.determinable&&o===qo?.5:0;return{...a,given:o,credit:l}});return{rows:r,rate:r.length?r.reduce((a,o)=>a+o.credit,0)/r.length:0}}var Ai=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${n}"/></svg>`,$t=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function J0(n,{world:e,game:t,shot:i,url:s,clock:r,readOnly:a=!1,compare:o=[],loadImage:l,onClose:c,onSaved:d,onReport:h,onPlayback:f}){let p=t.sim.pirs.find(J=>J.id===i.pir),m=vp[p.key],v=qi(e,i.asset),g=document.activeElement,u=document.createElement("section");u.className="wf-exploit",u.setAttribute("role","dialog"),u.setAttribute("aria-modal","true"),u.setAttribute("aria-label","Image exploitation");let x=Ot(i.mode),y=[[i.mode,hs[i.mode]],["GSD",i.gsd.toFixed(2)+" m \xB7 "+xn[Un(i.gsd)]],["NIIRS",hd(i.gsd).toFixed(1)],["Elevation",Math.round(i.elevation)+"\xB0"],["Azimuth",String(Math.round(i.azimuth)).padStart(3,"0")+"\xB0"],["Slant",Math.round(i.slantKm)+" km"],x?["Cloud","not a factor"]:["Cloud",Ht(i.cloud)],x?null:["Sun",Math.round(i.sun)+"\xB0"]].filter(Boolean),M=new Map((i.finding?.answers||[]).map(J=>[J.id,J.answer]));u.innerHTML=`
    <header class="ex-top">
      ${r?`<div class="ex-watch" role="group" aria-label="Watch playback"><div><b></b><time></time></div>
        <button type="button" data-slower title="Slower playback" aria-label="Slower playback">${Ai("M11 6l-8 6 8 6zM21 6l-8 6 8 6z")}</button>
        <button type="button" data-playback></button>
        <button type="button" data-faster title="Faster playback" aria-label="Faster playback">${Ai("M3 6l8 6-8 6zM13 6l8 6-8 6z")}</button></div>`:""}
      <div class="ex-meta"><strong>${$t(i.id)} \xB7 ${$t(p.id)} \xB7 ${$t(p.title)}</strong>
        <span>${$t(v?.name||i.asset)} \xB7 ${$t((v?.roster?.type||v?.type||"").split(" (")[0])} \xB7 collected ${Se(i.t)}</span></div>
      <button type="button" data-save title="Save this image chip as a PNG">${Ai("M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5")}<span>Save chip</span></button>
      <button type="button" data-close title="Close (Esc)" aria-label="Close exploitation">${Ai("M6 6l12 12M6 18 18 6")}</button>
    </header>
    <div class="ex-work">
      <div class="ex-view"><div class="ex-stage"><img alt="Collected image of the target" draggable="false"><svg class="ex-overlay" aria-hidden="true"></svg></div>
        <div class="ex-banner">${$t(e.meta.classification)} \xB7 COMPUTER-GENERATED</div>
        <div class="ex-status" role="status"></div></div>
      <div class="ex-tools" role="group" aria-label="Image tools">
        <div class="ex-zoom"><button type="button" data-out title="Zoom out (\u2212)" aria-label="Zoom out">${Ai("M5 12h14")}</button><output></output>
          <button type="button" data-in title="Zoom in (+)" aria-label="Zoom in">${Ai("M5 12h14M12 5v14")}</button>
          <button type="button" data-fit title="Fit (0)">${Ai("M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5")} Fit</button></div>
        <button type="button" data-measure aria-pressed="false" title="Measure a length on the ground (M)">${Ai("M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2")} Measure</button>
        <button type="button" data-clear hidden title="Clear measurements">Clear</button>
        ${o.length?`<select data-compare aria-label="Compare with another image"><option value="">Compare with\u2026</option>${o.map(J=>`<option value="${$t(J.id)}">${$t(J.id)} \xB7 ${$t(qi(e,J.asset)?.name||J.asset)} \xB7 ${$t(J.mode)} \xB7 ${Se(J.t)}</option>`).join("")}</select>`:""}
        <label>Exposure <span data-ev></span><input type="range" data-exposure min="-2" max="2" step=".1" value="0" aria-label="Exposure"></label>
        <label>Contrast <span data-co></span><input type="range" data-contrast min="-80" max="120" value="0" aria-label="Contrast"></label>
        <button type="button" data-neutral title="Reset exposure and contrast">${Ai("M3 11a9 9 0 1 1 2 7M3 5v6h6")}</button>
      </div>
    </div>
    <aside class="ex-panel">
      <span class="ex-step">First-phase exploitation</span>
      <h2>${$t(p.question)}</h2>
      <p class="ex-place">${$t(m.place)} \xB7 requirement asks you to <b>${$t(p.level)}</b> \xB7 needs ${$t(xn[p.min_res])} imagery</p>
      <dl class="ex-facts">${y.map(([J,ie])=>`<div><dt>${$t(J)}</dt><dd>${$t(ie)}</dd></div>`).join("")}</dl>
      <form class="ex-sheet">
        ${m.observables.map((J,ie)=>`<fieldset data-observable="${$t(J.id)}"><legend><b>${ie+1}</b> ${$t(J.prompt)}</legend>
          ${[...J.options,qo].map(P=>`<label><input type="radio" name="o-${$t(J.id)}" value="${$t(P)}" ${M.get(J.id)===P?"checked":""} ${a?"disabled":""}><span>${$t(P)}</span></label>`).join("")}
        </fieldset>`).join("")}
        <label class="ex-note">Analyst note on this image<textarea rows="3" maxlength="600" placeholder="What else the image shows; what it does not." ${a?"disabled":""}>${$t(i.finding?.note||"")}</textarea></label>
      </form>
      <details class="ex-keys"><summary>Recognition keys</summary>${m.keys.map(([J,ie])=>`<p><b>${$t(J)}</b> ${$t(ie)}</p>`).join("")}
        <p class="ex-rule">Measure a hull before you name it. Imaging radar shows size, outline and layout, never colour or markings.</p></details>
      <div class="ex-actions"><p role="status"></p>
        <button type="button" data-record ${a?"disabled":""}>Record findings</button>
        <button type="button" data-report class="wf-primary" ${a?"disabled":""}>Record and open the report ${Ai("M3 12h18m-6-6 6 6-6 6")}</button></div>
    </aside>`,n.append(u);let _=J=>u.querySelector(J),A=_(".ex-view"),C=_(".ex-stage"),I=_("img"),b=_(".ex-overlay"),S=_(".ex-status"),k=1,U=0,E=0,R=0,O=0,D={w:i.crop.width,h:i.crop.height},N=!1,B=!1,z=null,G=[],V=new Map;I.onload=()=>{D={w:I.naturalWidth,h:I.naturalHeight},b.setAttribute("viewBox",`0 0 ${D.w} ${D.h}`),ce()},I.src=s,b.setAttribute("viewBox",`0 0 ${D.w} ${D.h}`);function xe(){let J=Math.max(0,(R*k-A.clientWidth)/2),ie=Math.max(0,(O*k-A.clientHeight)/2);U=Gt(U,-J,J),E=Gt(E,-ie,ie),C.style.width=R+"px",C.style.height=O+"px",C.style.transform=`translate(-50%,-50%) translate(${U}px,${E}px) scale(${k})`,_(".ex-zoom output").value=k.toFixed(1)+"\xD7",_("[data-out]").disabled=k<=1,_("[data-in]").disabled=k>=12,ue()}function ce(){let J=Math.min(A.clientWidth/D.w,A.clientHeight/D.h);J&&(R=D.w*J,O=D.h*J,xe())}function fe(J,ie=0,P=0,T=0,q=0){let re=Gt(k*J,1,12);U=ie+(U-ie)*re/k+T,E=P+(E-P)*re/k+q,k=re,xe()}function Fe(J){let ie=C.getBoundingClientRect();return{u:Gt((J.clientX-ie.left)/ie.width,0,1),v:Gt((J.clientY-ie.top)/ie.height,0,1)}}let ee=(J,ie)=>{let P=pp(i,J.u,J.v),T=pp(i,ie.u,ie.v);return Math.hypot(P.x-T.x,P.z-T.z)};function ue(){let J=z?[...G,z]:G,ie=D.w/(R*k||1);b.innerHTML=J.map(P=>{let T=P.a.u*D.w,q=P.a.v*D.h,re=P.b.u*D.w,we=P.b.v*D.h,oe=ee(P.a,P.b),Ve=oe>=1e3?(oe/1e3).toFixed(2)+" km":oe>=20?Math.round(oe)+" m":oe.toFixed(1)+" m";return`<g><line x1="${T}" y1="${q}" x2="${re}" y2="${we}" stroke="#000" stroke-width="${4*ie}" opacity=".55"/>
        <line x1="${T}" y1="${q}" x2="${re}" y2="${we}" stroke="#ffe27a" stroke-width="${1.6*ie}"/>
        <circle cx="${T}" cy="${q}" r="${3.5*ie}" fill="#ffe27a"/><circle cx="${re}" cy="${we}" r="${3.5*ie}" fill="#ffe27a"/>
        <text x="${(T+re)/2}" y="${(q+we)/2-9*ie}" font-size="${14*ie}" font-weight="600" text-anchor="middle" fill="#ffe27a" stroke="#000" stroke-opacity=".75" stroke-width="${2.4*ie}" stroke-linejoin="round" paint-order="stroke"
          font-family="ui-monospace,monospace">${Ve}</text></g>`}).join(""),_("[data-clear]").hidden=!G.length}function Z(J){B=J,_("[data-measure]").setAttribute("aria-pressed",String(J)),A.classList.toggle("measuring",J),S.textContent=J?x||i.orbital?"Drag along a feature to measure it on the ground.":"Drag along a feature. An oblique view measures on the water or ground plane; heights stretch it.":""}A.addEventListener("wheel",J=>{J.preventDefault();let ie=A.getBoundingClientRect(),P=J.deltaY*(J.deltaMode===1?16:J.deltaMode===2?ie.height:1);fe(Math.exp(-Gt(P,-160,160)*.0042),J.clientX-ie.left-ie.width/2,J.clientY-ie.top-ie.height/2)},{passive:!1}),A.onpointerdown=J=>{if(!(J.button||V.size>=2)&&(A.setPointerCapture(J.pointerId),V.set(J.pointerId,J),B&&V.size===1)){let ie=Fe(J);z={a:ie,b:ie}}},A.onpointermove=J=>{if(!V.has(J.pointerId))return;if(z&&V.size===1){z.b=Fe(J),V.set(J.pointerId,J),ue();return}let ie=()=>{let[De,Xe=De]=V.values();return[(De.clientX+Xe.clientX)/2,(De.clientY+Xe.clientY)/2,Math.max(1,Math.hypot(De.clientX-Xe.clientX,De.clientY-Xe.clientY))]},[P,T,q]=ie();V.set(J.pointerId,J);let[re,we,oe]=ie(),Ve=A.getBoundingClientRect();fe(oe/q,P-Ve.left-Ve.width/2,T-Ve.top-Ve.height/2,re-P,we-T)},A.onpointerup=A.onpointercancel=A.onlostpointercapture=J=>{z&&V.has(J.pointerId)&&(Math.hypot(z.a.u-z.b.u,z.a.v-z.b.v)>.004&&(G.push(z),G.length>8&&G.shift()),z=null,ue()),V.delete(J.pointerId)},_("[data-in]").onclick=()=>fe(1.5),_("[data-out]").onclick=()=>fe(1/1.5),_("[data-fit]").onclick=()=>{k=1,U=E=0,xe()},_("[data-measure]").onclick=()=>Z(!B),_("[data-clear]").onclick=()=>{G.length=0,ue()};let pe=_("[data-exposure]"),Me=_("[data-contrast]");function Le(){let J=pe.valueAsNumber,ie=Me.valueAsNumber;I.style.filter=J||ie?`brightness(${2**J}) contrast(${1+ie/100})`:"none",_("[data-ev]").textContent=(J>0?"+":"")+J.toFixed(1)+" EV",_("[data-co]").textContent=(ie>0?"+":"")+ie+"%",_("[data-neutral]").disabled=!J&&!ie}pe.oninput=Me.oninput=Le,_("[data-neutral]").onclick=()=>{pe.value=Me.value="0",Le()},Le();let ye=_("[data-compare]");ye&&(ye.onchange=async()=>{let J=ye.value&&await l(ye.value);N||(I.src=J?.url||s,G.length=0,z=null,ue(),A.classList.toggle("comparing",!!J),S.textContent=J?"Showing the comparison image. Measurements and the worksheet apply to "+i.id+" only.":"",J&&Z(!1),_("[data-measure]").disabled=!!J)}),_("[data-save]").onclick=()=>{let J=document.createElement("canvas"),ie=46;J.width=D.w,J.height=D.h+ie;let P=J.getContext("2d");P.fillStyle="#05101a",P.fillRect(0,0,J.width,J.height),P.filter=I.style.filter||"none",P.drawImage(I,0,0,D.w,D.h),P.filter="none",P.fillStyle="#dfe9ee",P.font="600 16px ui-monospace,monospace",P.fillText(`${e.meta.classification} \xB7 COMPUTER-GENERATED`,14,D.h+19),P.fillStyle="#9fb4c0",P.font="14px ui-monospace,monospace",P.fillText(`${i.id} \xB7 ${p.id} ${p.title} \xB7 ${v?.name||i.asset} ${i.mode} \xB7 ${Se(i.t)} \xB7 GSD ${i.gsd.toFixed(2)} m \xB7 EL ${Math.round(i.elevation)}\xB0`,14,D.h+38),J.toBlob(T=>{if(!T)return;let q=document.createElement("a");q.href=URL.createObjectURL(T),q.download=`Watchfloor-${i.id}-${p.id}.png`,q.click(),setTimeout(()=>URL.revokeObjectURL(q.href),4e3)})};let Te=_(".ex-actions p");function K(){let J=m.observables.map(P=>({id:P.id,prompt:P.prompt,answer:u.querySelector(`input[name="o-${P.id}"]:checked`)?.value||null}));return J.filter(P=>!P.answer).length?(Te.textContent=`Answer every line. Where the image cannot show it, say so: \u201C${qo}\u201D.`,null):{answers:J,note:_("textarea").value.trim(),t:r?.t??i.t,measured:G.length}}function ve(J){let ie=K();ie&&(d?.(ie),Te.textContent="Findings recorded with "+i.id+".",J?.())}_("[data-record]").onclick=()=>ve(),_("[data-report]").onclick=()=>ve(()=>{Pe(),h?.()});function me(){if(!r||N)return;let{playing:J,rate:ie,t:P}=r;_(".ex-watch b").textContent=(J?ie<0?"Replay":"Live":"Paused")+" \xB7 "+Math.abs(ie)+"\xD7",_(".ex-watch time").textContent=Os(P)+"Z";let T=_("[data-playback]"),q=J?"Pause (P)":"Play (P)";T.title!==q&&(T.title=q,T.setAttribute("aria-label",q),T.innerHTML=Ai(J?"M8 5v14M16 5v14":"M7 4l12 8-12 8z"))}if(r){let J=ie=>{cd(r,ie),me(),f?.()};_("[data-playback]").onclick=()=>J("toggle"),_("[data-slower]").onclick=()=>J("slower"),_("[data-faster]").onclick=()=>J("faster"),me()}function Pe(){N||(N=!0,Ne.disconnect(),window.removeEventListener("keydown",We,!0),u.remove(),g?.focus?.({preventScroll:!0}))}function F(){N||(Pe(),c?.())}function We(J){if(J.altKey||J.metaKey||J.ctrlKey||(J.stopPropagation(),/^(TEXTAREA|SELECT)$/.test(J.target.tagName)&&J.key!=="Escape")||J.target.type==="radio"&&J.key.startsWith("Arrow")||J.target.type==="range"&&J.key.startsWith("Arrow"))return;let ie={Escape:F,"+":()=>fe(1.5),"=":()=>fe(1.5),"-":()=>fe(1/1.5),0:_("[data-fit]").onclick,m:()=>Z(!B),p:()=>r&&_("[data-playback]").onclick(),ArrowLeft:()=>fe(1,0,0,60,0),ArrowRight:()=>fe(1,0,0,-60,0),ArrowUp:()=>fe(1,0,0,0,60),ArrowDown:()=>fe(1,0,0,0,-60)},P=ie[J.key]||ie[J.key.toLowerCase()];P&&(J.preventDefault(),P())}let Ne=new ResizeObserver(ce);return Ne.observe(A),ce(),_("[data-close]").onclick=F,window.addEventListener("keydown",We,!0),_("[data-in]").focus({preventScroll:!0}),Object.assign(Pe,{updateTime:me})}var Nd={POSSIBLE:{icd:"low confidence",means:"consistent with what the imagery shows, but not established"},PROBABLE:{icd:"moderate confidence",means:"the weight of the imagery supports it; some doubt remains"},CONFIRMED:{icd:"high confidence",means:"identified on imagery good enough to be sure"}},Cr={CONFIRMED:{label:"Confirmed",summary:"The activity the requirement asks about is present."},CONSISTENT:{label:"Consistent, not identified",summary:"Activity consistent with the requirement is present, but what it is has not been identified."},NEGATIVE:{label:"Not a threat",summary:"Negative: the activity the requirement asks about is not present. What is there is not a threat."},OTHER_THREAT:{label:"A different threat",summary:"The activity the requirement asks about is not present. A different threat activity is."}},Od={DISSEMINATE:{label:"Report",help:"Send the report to the consumer."},QUALIFY:{label:"Report with caveats",help:"Send it, flagged with the limitations in paragraph 5."},WITHHOLD:{label:"Withhold",help:"Close the requirement without an answer. Honest when the imagery supports nothing."},ESCALATE:{label:"Request LTIOV extension",help:"Spend one of two escalations to move the deadline six hours."}},yp={cloud:"Cloud obscured part of the target at time over target",oblique:"Low elevation angle: features are foreshortened and partly masked",radar:"Imaging radar: identifies by size, outline and layout; cannot classify or target",infrared:"Infrared: no colour or markings; small detail is not resolved",coarse:"Resolution is below what the requirement needs",single:"Single source: no second sensor has looked at the target",ccd:"Camouflage, concealment and deception is assessed over the target",age:"Imagery is more than six hours old; the situation may have changed",degraded:"Sensor degraded by dazzle or jamming during the collection",pending:"Further imagery is ordered and not yet delivered"},K0=["FM 34-43, Multiservice Procedures for Requesting Reconnaissance Information in a Joint Environment: the imagery interpretation report (IIR), carrying the IPIR and the SUPIR","ICD 203, Analytic Standards: sourcing, uncertainty, and distinguishing underlying intelligence from assumptions and judgments","ICD 206, Sourcing Requirements for Disseminated Analytic Products"];function Q0(n,e,t,i=0){let s=new Set;for(let a of e)!Ot(a.mode)&&(a.cloud>.25||(a.visible??1)<.85)&&s.add("cloud"),a.elevation<25&&s.add("oblique"),Ot(a.mode)&&s.add("radar"),a.mode==="IR"&&s.add("infrared"),((a.fx?.dazzle||0)>.15||(a.fx?.jam||0)>.15)&&s.add("degraded"),a.fx?.ccd&&s.add("ccd"),t-a.t>6*3600&&s.add("age");let r={identify:1,classify:2,target:3}[n.level];return e.length&&!e.some(a=>!Ot(a.mode)&&["low","medium","high","very_high"].indexOf(Un(a.gsd))>=r)&&s.add("coarse"),new Set(e.map(a=>a.asset)).size===1&&s.add("single"),i&&s.add("pending"),s}function wp(n,e,t){let i=n.deadline-e<=t.meta.period_seconds;return i&&n.priority===1?"IMMEDIATE":i||n.priority===1?"PRIORITY":"ROUTINE"}function lM(n,e){let t=(i,s,r,a)=>{let o=Math.floor(Math.abs(i)),l=Math.round((Math.abs(i)-o)*60);return l===60&&(o++,l=0),String(o).padStart(a,"0")+String(l).padStart(2,"0")+(i>=0?s:r)};return t(n,"N","S",2)+" "+t(e,"E","W",3)}function Fd(n){return n<=1?["IPIR","INITIAL PHASE INTERPRETATION REPORT (FIRST PHASE)"]:["SUPIR","SUPPLEMENTAL INTERPRETATION REPORT"]}function _p(n,e,t){let i=qi(n,e.asset),s=Math.max(0,t-e.t),r=Math.floor(s/3600);return`${e.id} // ${i?.name||e.asset} (${(i?.roster?.type||i?.type||"").split(" (")[0]}) // ${hs[e.mode].toLowerCase()} // collected ${Se(e.t)}${r?", "+r+" h old":""} // GSD ${e.gsd.toFixed(2)} m (${xn[Un(e.gsd)]}), elevation ${Math.round(e.elevation)}\xB0${Ot(e.mode)?"":", cloud "+Math.round(e.cloud*100)+"%"}`}function Mp(n){let e=n.finding;return e?((e.answers||[]).map(i=>`${i.prompt}: ${i.answer}`).join(". ")+(e.note?". "+e.note:"")).trim()||"Nothing recorded.":"Not yet exploited."}function Dd(n,e,t,i){let s=Tn(e.sim,t.pir,i),r=n.sectors[s.sector],a=t.version??Yi(e,i,s.id).filter(u=>u.action!=="ESCALATE"&&u.action!=="WITHHOLD").length+1,[,o]=Fd(a),l=[n.meta.classification,wp(s,i,n),"DTG: "+Se(i),"FM: FORWARD GEOINT CELL, LUZON","TO: INDOPACOM JIOC // J2"],c=`REF: ${s.id}. ${s.question} (LTIOV ${Se(s.deadline)})`,d=`${r.name.toUpperCase()} ${lM(s.lat,s.lon)}`,h=(t.comment||"").trim()||"(not yet written)";if(t.action==="WITHHOLD")return[l[0],"NO REPORT SENT",c,`1. ${s.id} is closed without an answer to the consumer.`,`2. ANALYST'S RECORD. ${h}`].join(`
`);if(t.action==="ESCALATE")return[...l,`SUBJ: REQUEST TO EXTEND LTIOV // ${s.id} // ${d}`,c,"1. REQUEST. Extend the latest time information is of value by one reporting period (six hours).",`2. JUSTIFICATION. ${h}`,"3. COLLECTION. Collection against this requirement continues through the extension."].join(`
`);let f=e.log.shots.filter(u=>(t.cites||[]).includes(u.id)),p=Nd[t.certainty],m=n.comms.channels[t.channel],v=[...(t.limits||[]).map(u=>yp[u]),(t.limitsText||"").trim()].filter(Boolean),g=[...l,"VIA: "+(m?.name||"(channel not chosen)"),`SUBJ: ${o} ${String(a).padStart(3,"0")} // ${s.id} // ${d}`,c];return g.push("1. SUMMARY. "+(p?t.certainty+". ":"(certainty not chosen) ")+(Cr[t.reading]?.summary||"(interpretation not chosen)")+(t.action==="QUALIFY"?" Reported with the limitations in paragraph 5.":"")),g.push("2. IMAGERY AND SOURCES."),g.push(...f.length?f.map((u,x)=>`   ${String.fromCharCode(65+x)}. ${_p(n,u,i)}`):["   NONE CITED. This report rests on no source."]),g.push("3. OBSERVATION (what the imagery shows)."),g.push(...f.length?f.map((u,x)=>`   ${String.fromCharCode(65+x)}. ${Mp(u)}`):["   Nothing observed."]),g.push("4. ANALYST COMMENT (judgment, not observation). "+(p?`Assessed with ${p.icd}. `:"")+h),g.push("5. LIMITATIONS AND GAPS. "+(v.length?v.join(". ")+".":"None stated.")),g.push("6. STATUS. "+(a<=1?"Initial report on this requirement.":`Supplements and supersedes report ${String(a-1).padStart(3,"0")} on this requirement.`)),g.join(`
`)}function Sp(n,e,t,i){let s=Tn(e.sim,t.pir,i),r=[];if(!Od[t.action])return["Choose what to do with this requirement."];if((t.comment||"").trim()||r.push("Write the analyst comment: your reasoning, in your own words."),t.action==="ESCALATE"){let o=Bo(n,e,s.id,i);return o.ok||r.push(o.why),r}if(t.action==="WITHHOLD")return r;let a=e.log.shots.filter(o=>(t.cites||[]).includes(o.id));return a.length||r.push("Cite the imagery this report rests on."),a.some(o=>!jn(o,i))&&r.push("A cited image has not been delivered yet."),a.some(o=>!o.finding)&&r.push("Exploit every cited image first: record what it shows."),Cr[t.reading]||r.push("State what the imagery shows about the question."),Nd[t.certainty]||r.push("State your certainty: possible, probable or confirmed."),n.comms.channels[t.channel]||r.push("Choose a dissemination channel."),t.action==="QUALIFY"&&!(t.limits||[]).length&&!(t.limitsText||"").trim()&&r.push("A report with caveats must state them."),r}function eg(n,e,t,i){let s=Sp(n,e,t,i);if(s.length)return{ok:!1,problems:s};let r=Tn(e.sim,t.pir,i);if(t.action==="ESCALATE"){let d=Dd(n,e,t,i);return e.escalate(r.id,i),{ok:!0,report:e.fileReport({id:e.nextId("RPT"),pir:r.id,t:i,action:"ESCALATE",comment:t.comment.trim(),text:d,delivery:{status:"delivered",at:i}}),deadline:Tn(e.sim,r.id,i).deadline}}let o=Yi(e,i,r.id).filter(d=>d.action==="DISSEMINATE"||d.action==="QUALIFY").length+1,[l]=Fd(o),c={id:e.nextId("RPT"),pir:r.id,t:i,action:t.action,version:o,type:l,comment:t.comment.trim(),deadline:r.deadline};if(t.action==="WITHHOLD")Object.assign(c,{delivery:{status:"withheld",at:i}});else{let d=Er(n,e.sim,i).find(f=>f.id===t.channel),h=i+d.delay;Object.assign(c,{reading:t.reading,certainty:t.certainty,cites:[...t.cites],limits:[...t.limits||[]],limitsText:(t.limitsText||"").trim(),channel:t.channel,delivery:d.up?{status:"delivered",at:h,onTime:h<=r.deadline}:{status:"failed_channel_down",at:null,onTime:!1,cause:d.cause}})}return c.text=Dd(n,e,{...t,version:o},i),{ok:!0,report:e.fileReport(c)}}var It=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Ud=new WeakMap;function cM(n,e){Ud.has(n)||Ud.set(n,new Map);let t=Ud.get(n);return t.has(e)||t.set(e,{pir:e,action:"",reading:"",certainty:"",cites:[],limits:[],limitsText:"",comment:"",channel:""}),t.get(e)}function tg(n,{world:e,game:t,pirId:i,clock:s,isReplay:r,onFiled:a,onOpenShot:o,onClose:l,cite:c}){let d=cM(t,i);c&&!d.cites.includes(c)&&d.cites.push(c),n.classList.add("wf-desk");function h(){let f=s.t,p=r(),m=Ei(e,t,i,f),v=m.pir,g=Yi(t,f,i),u=g.filter(R=>R.action==="DISSEMINATE"||R.action==="QUALIFY"),[x,y]=Fd(u.length+1),M=m.held,_=Er(e,t.sim,f),A=Bo(e,t,i,f);d.cites=d.cites.filter(R=>M.some(O=>O.id===R));let C=d.action==="DISSEMINATE"||d.action==="QUALIFY",I=f>=v.deadline;n.innerHTML=`
      <div class="desk-head"><b>${x}</b><span>${It(y.toLowerCase())}</span><span>${It(v.id)} \xB7 ${It(v.sector_name)}</span>
        <span>precedence <b>${wp(v,f,e)}</b></span><span class="${I?"late":""}">LTIOV ${Se(v.deadline)}${I?" \xB7 passed":""}</span></div>
      <p class="desk-question">${It(v.question)} <small>Asks you to ${It(v.level)}: needs ${It(xn[v.min_res])} imagery, ${It(e.meta.res_tiers[v.min_res]||"")}.</small></p>
      ${p?'<p class="wf-notice">You are in replay. Return to the latest time to file a report.</p>':""}
      <div class="desk-grid"><form class="desk-form">
        <fieldset><legend>Action on this requirement</legend><div class="desk-choices">${Object.entries(Od).map(([R,O])=>`<label title="${It(O.help)}${R==="ESCALATE"&&!A.ok?" "+It(A.why):""}"><input type="radio" name="action" value="${R}" ${d.action===R?"checked":""} ${R==="ESCALATE"&&!A.ok?"disabled":""}><span>${It(O.label)}</span></label>`).join("")}</div>
          <small>${d.action?It(Od[d.action].help):"Report, report with caveats, withhold, or ask for the deadline to move."}${d.action==="ESCALATE"&&A.ok?` ${A.left} of ${e.meta.escalations} escalations left.`:""}</small></fieldset>
        <fieldset ${C?"":"hidden"}><legend>1 \xB7 Imagery and sources</legend>
          ${M.length?`<div class="desk-sources">${M.map(R=>`<label class="${R.finding?"":"raw"}"><input type="checkbox" name="cite" value="${It(R.id)}" ${d.cites.includes(R.id)?"checked":""}>
            <img alt="" data-thumb="${It(R.id)}"><span><b>${It(_p(e,R,f))}</b><small>${R.finding?It(Mp(R)):"Not yet exploited."}</small></span>
            <button type="button" data-open="${It(R.id)}">${R.finding?"Review":"Exploit"}</button></label>`).join("")}</div>`:'<p class="wf-empty">No imagery is held on this requirement.</p>'}
          ${m.pending.length?`<small>${m.pending.length} commercial order${m.pending.length>1?"s":""} not yet delivered (${m.pending.map(R=>Se(R.availableAt)).join(", ")}).</small>`:""}</fieldset>
        <fieldset ${C?"":"hidden"}><legend>2 \xB7 What the imagery shows about the question</legend><div class="desk-choices tall">${Object.entries(Cr).map(([R,O])=>`<label><input type="radio" name="reading" value="${R}" ${d.reading===R?"checked":""}><span><b>${It(O.label)}</b><small>${It(O.summary)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${C?"":"hidden"}><legend>3 \xB7 Certainty and limitations</legend><div class="desk-choices">${Object.entries(Nd).map(([R,O])=>`<label title="${It(O.means)}"><input type="radio" name="certainty" value="${R}" ${d.certainty===R?"checked":""}><span><b>${R[0]+R.slice(1).toLowerCase()}</b><small>${It(O.icd)}</small></span></label>`).join("")}</div>
          <div class="desk-limits">${Object.entries(yp).map(([R,O])=>`<label><input type="checkbox" name="limit" value="${R}" ${d.limits.includes(R)?"checked":""}><span>${It(O)}</span></label>`).join("")}</div>
          <input type="text" name="limitsText" maxlength="240" placeholder="Any other limitation or gap" value="${It(d.limitsText)}" aria-label="Other limitation"></fieldset>
        <fieldset ${C?"":"hidden"}><legend>4 \xB7 Dissemination</legend><div class="desk-choices tall">${_.map(R=>`<label class="${R.up?"":"down"}"><input type="radio" name="channel" value="${R.id}" ${d.channel===R.id?"checked":""}><span><b>${It(R.name)}</b>
            <small>${R.up?R.delay?`arrives ${Se(f+R.delay)}${f+R.delay>v.deadline?", after the LTIOV":""}`:"arrives at once":`DOWN until ${Se(R.until)}${R.cause?" \xB7 "+It(R.cause):""}`} \xB7 ${It(R.bearer)}</small></span></label>`).join("")}</div></fieldset>
        <fieldset ${d.action?"":"hidden"}><legend>${C?"5 \xB7 Analyst comment":"Reason"} <small>your judgment, kept apart from the observation</small></legend>
          <textarea name="comment" rows="4" maxlength="1200" placeholder="${C?"Why you read it this way, and what would change your mind.":"Why this is the right call."}">${It(d.comment)}</textarea></fieldset>
      </form>
      <div class="desk-side"><pre class="desk-message" aria-label="The message as it will be filed"></pre><ul class="desk-problems" role="status"></ul>
        <div class="desk-actions"><button type="button" class="wf-primary" data-file>File</button><button type="button" data-cancel>Close</button></div>
        ${g.length?`<details class="desk-filed"><summary>${g.length} filed on this requirement</summary>${g.map(R=>`<article><header><b>${It(R.id)} \xB7 ${It(R.type||R.action)}</b>
          <span>${Se(R.t)} \xB7 ${R.action==="WITHHOLD"?"withheld":R.action==="ESCALATE"?"LTIOV extension granted":R.delivery.status==="delivered"?R.delivery.at>f?"in transit, arrives "+Se(R.delivery.at):"delivered "+Se(R.delivery.at):"NOT DELIVERED: channel down"}</span></header><pre>${It(R.text)}</pre></article>`).join("")}</details>`:""}
        <details class="desk-refs"><summary>What this form follows</summary>${K0.map(R=>`<p>${It(R)}</p>`).join("")}</details></div></div>`;let b=n.querySelector("form"),S=n.querySelector(".desk-message"),k=n.querySelector(".desk-problems"),U=n.querySelector("[data-file]");function E(){let R=s.t,O=d.action?Sp(e,t,d,R):["Choose what to do with this requirement."];S.textContent=d.action?Dd(e,t,d,R):"The message is composed here as you fill in the form.",k.innerHTML=O.map(D=>`<li>${It(D)}</li>`).join(""),U.disabled=!!O.length||r(),U.textContent={DISSEMINATE:"File and send",QUALIFY:"File and send with caveats",WITHHOLD:"Record the decision to withhold",ESCALATE:"Send the request"}[d.action]||"File"}b.oninput=R=>{let{name:O,value:D,checked:N,type:B}=R.target;if(B==="checkbox"){let z=O==="cite"?"cites":"limits";d[z]=N?[...new Set([...d[z],D])]:d[z].filter(G=>G!==D)}else O&&(d[O]=D);if(O==="action"){h();return}E()};for(let R of n.querySelectorAll("[data-open]"))R.onclick=()=>o(R.dataset.open);for(let R of n.querySelectorAll("[data-thumb]"))Wo(e,R.dataset.thumb).then(O=>{O&&R.isConnected&&(R.src=O)});n.querySelector("[data-cancel]").onclick=l,U.onclick=()=>{let R=eg(e,t,d,s.t);if(!R.ok){E();return}Ud.get(t).delete(i),a(R)},E()}return h(),{refresh:h}}var dM=[{key:"accuracy",group:"Analytic tradecraft",name:"Accuracy of judgments",weight:15,standard:"ICD 203, standard 9",measures:"Each report's reading against what its cited imagery supports, and each exploitation worksheet against what its image shows."},{key:"uncertainty",group:"Analytic tradecraft",name:"Expression of uncertainty",weight:15,standard:"ICD 203, standard 2",measures:"Possible, probable or confirmed, and report, caveat or withhold, each matched to the strength of the cited imagery."},{key:"sourcing",group:"Analytic tradecraft",name:"Sourcing",weight:10,standard:"ICD 206",measures:"Every cited image bears on the question, and the best image held was cited."},{key:"distinction",group:"Analytic tradecraft",name:"Evidence distinguished from assumption",weight:10,standard:"ICD 203, standard 3",measures:"The limitations stated are the ones that apply to the cited imagery, no more and no fewer."},{key:"timeliness",group:"Analytic tradecraft",name:"Timeliness and relevance",weight:10,standard:"ICD 203",measures:"A report delivered to the consumer before the latest time the information is of value."},{key:"satisfaction",group:"Collection management",name:"Requirements satisfied by collection",weight:15,standard:"JP 2-01",measures:"Priority-weighted share of requirements for which imagery sharp enough to answer was held by the deadline."},{key:"matching",group:"Collection management",name:"Asset matched to requirement",weight:10,standard:"ATP 2-01",measures:"Share of exposures taken with a sensor, geometry and sky that could show the activity."},{key:"strategy",group:"Collection management",name:"Collection strategy",weight:10,standard:"JP 2-0",measures:"Priority one requirements served first, and answers corroborated by a second source or sensor."},{key:"preservation",group:"Collection management",name:"Preservation of collection capability",weight:5,standard:"JP 2-01",measures:"Aircraft still available at the end of the watch."}],hM={STRONG:["DISSEMINATE","QUALIFY"],MODERATE:["QUALIFY"],WEAK:["QUALIFY","WITHHOLD"],NONE:["WITHHOLD"]},ng=["POSSIBLE","PROBABLE","CONFIRMED"],fM=n=>n.priority===1?2:1;function Ep(n,e){let t=e.map(o=>({shot:o,support:Us(n,o)})).filter(o=>o.support.level!=="none");if(!t.length)return{state:"NONE",best:null,level:"none",readings:[],certainty:null,rated:t};let i=t.reduce((o,l)=>Ct(l.support.level)>Ct(o.support.level)?l:o),s=t.filter(o=>Ct(o.support.level)>=Ct("identify")&&!o.support.deceived),r=i.support.certainty;return r==="PROBABLE"&&new Set(s.map(o=>Ot(o.shot.mode)?"radar":o.shot.mode)).size>=2&&(r="CONFIRMED"),{state:s.length?i.support.meets||r==="CONFIRMED"?"STRONG":"MODERATE":"WEAK",best:i,level:i.support.level,readings:s.length?[n.reading,"CONSISTENT"]:["CONSISTENT"],certainty:r,rated:t,deceived:t.some(o=>o.support.deceived)}}function pM(n,e,t,i,s){let r=e.log.shots.filter(I=>(i.cites||[]).includes(I.id)),a=Ep(t,r),o=Ep(t,s),l=[];if(i.action==="WITHHOLD"){let I=o.state==="NONE"||o.state==="WEAK";return I?l.push(o.state==="NONE"?"No usable imagery was held: withholding was the honest call.":"Only weak imagery was held: withholding was defensible."):l.push("Avoidable silence: imagery that identified the activity was held and a report was withheld."),{report:i,ev:o,accuracy:I?1:o.state==="MODERATE"?.5:0,uncertainty:I?1:0,sourcing:1,distinction:1,notes:l}}let c=Ct(a.level)>=Ct("identify")&&a.readings.includes(t.reading),d;a.state==="NONE"?(d=0,l.push("The cited imagery shows nothing usable; the report rests on no evidence.")):c?(d=i.reading===t.reading?1:i.reading==="CONSISTENT"?.5:0,d===.5&&l.push("Under-read: the cited imagery identified what was there."),d||l.push("Misread: the cited imagery showed something else.")):(d=i.reading==="CONSISTENT"?1:i.reading===t.reading?.25:0,d===.25&&l.push("Right, but the cited imagery could not show it: a guess the evidence did not support."),d||l.push("The cited imagery could only show activity consistent with the question."));let h=r.filter(I=>I.finding).map(I=>Ld(t,Us(t,I),I.finding).rate),f=h.length?h.reduce((I,b)=>I+b,0)/h.length:0,p=a.certainty?ng.indexOf(a.certainty):-1,m=ng.indexOf(i.certainty),v=p<0?0:m===p?1:m<p?.6:0;m>p&&l.push(`Overstated: reported ${i.certainty} on imagery that supports ${a.certainty||"nothing"}.`),p>=0&&m<p&&l.push(`Understated: the imagery supported ${a.certainty}.`);let g=hM[a.state].includes(i.action)?1:a.state==="STRONG"?.5:0;g||l.push(`${i.action==="DISSEMINATE"?"Reported without caveat":"Reported"} on ${a.state.toLowerCase()} evidence.`);let u=r.length?a.rated.length/r.length:0,x=o.best&&!r.includes(o.best.shot)&&Ct(o.level)>Ct(a.level);x&&l.push(`A sharper image was held and not cited (${o.best.shot.id}).`),u<1&&r.length&&l.push("An image was cited that shows nothing of the activity.");let y=Q0(t,r,i.t),M=new Set(i.limits||[]);a.deceived&&!M.has("ccd")&&l.push("Camouflage, concealment and deception was over the target and was not called out.");let _=new Set([...y,...M]),A=[...y].filter(I=>M.has(I)).length,C=_.size?A/_.size:1;return{report:i,ev:a,accuracy:.7*d+.3*f,uncertainty:.5*v+.5*g,sourcing:u*(x?.7:1),distinction:C,notes:l}}function ig(n,e,t){let i=e.sim,s=Xi(i,t),r=[];for(let b of s){let S=t>=b.deadline,k=Si(e,t,b.id).filter(N=>jn(N,t)),U=k.filter(N=>N.availableAt<=b.deadline),E=Yi(e,t,b.id).filter(N=>N.action!=="ESCALATE"),R=E[0],O=Ep(b,U),D={pir:b,closed:S,shots:k,reports:E,latest:R,state:O,weight:fM(b),counted:!!R||S,satisfied:O.state==="STRONG"?1:O.state==="MODERATE"?.5:0};if(R){let N=E.map(z=>pM(n,e,b,z,Si(e,z.t,b.id).filter(G=>jn(G,z.t))));D.review=N[0],D.versions=N;let B=R.action==="WITHHOLD"?R.t<=b.deadline:R.delivery.status==="delivered"&&R.delivery.at<=b.deadline;D.timeliness=B?1:0,D.delivery=R.action==="WITHHOLD"?"Withheld":R.delivery.status!=="delivered"?"Not delivered: channel down":R.delivery.at>b.deadline?"Delivered after the LTIOV":"Delivered on time"}else S&&(D.review={accuracy:0,uncertainty:0,sourcing:0,distinction:0,notes:["No report was filed before the latest time of value."]},D.timeliness=0,D.delivery="No report");r.push(D)}let a=r.filter(b=>b.counted),o=a.reduce((b,S)=>b+S.weight,0)||1,l=b=>a.reduce((S,k)=>S+k.weight*b(k),0)/o,c=Si(e,t),d=c.map(b=>{let S=i.pirs.find(k=>k.id===b.pir);return S?Us(S,b):{level:"none"}}),h=c.length?d.reduce((b,S)=>b+(Ct(S.level)>=Ct("identify")?1:S.level==="detect"?.5:0),0)/c.length:0,f=b=>{let S=a.filter(k=>k.pir.priority===b);return S.length?S.reduce((k,U)=>k+U.satisfied,0)/S.length:null},p=f(1),m=f(2),v=p!=null&&m!=null&&m>p+.01,g=a.filter(b=>b.latest&&b.latest.action!=="WITHHOLD"),u=g.length?g.filter(b=>new Set(b.shots.map(S=>S.asset)).size>=2).length/g.length:0,x=n.assets.filter(Ut).map(b=>Jt(i,b.id,t)),y=x.filter(b=>b.lost).length,M=x.filter(b=>!b.lost&&(b.damaged||b.phase==="repair")).length,_={accuracy:[l(b=>b.review.accuracy),`${a.filter(b=>b.review.accuracy>=.85).length} of ${a.length} requirements read as the imagery supported`],uncertainty:[l(b=>b.review.uncertainty),"Certainty and action against the strength of the cited imagery"],sourcing:[l(b=>b.review.sourcing),"Cited imagery that bears on the question"],distinction:[l(b=>b.review.distinction),"Limitations stated against limitations that applied"],timeliness:[l(b=>b.timeliness),`${a.filter(b=>b.timeliness).length} of ${a.length} answered before the LTIOV`],satisfaction:[l(b=>b.satisfied),`${a.filter(b=>b.satisfied===1).length} of ${a.length} requirements held imagery sharp enough to answer`],matching:[h,c.length?`${d.filter(b=>Ct(b.level)>=Ct("identify")).length} of ${c.length} exposures identified the activity`:"No imagery taken"],strategy:[a.length?.5*(v?0:1)+.5*u:0,(v?"A priority two requirement was served better than priority one. ":"Priority one served first. ")+`${Math.round(u*100)}% of answers had a second source`],preservation:[c.length||y||M?Math.max(0,1-(y+.5*M)/x.length):0,`${y} lost, ${M} mission-killed of ${x.length} aircraft`]},A=dM.map(b=>({...b,rate:_[b.key][0],points:Math.round(_[b.key][0]*b.weight*10)/10,detail:_[b.key][1]})),C=b=>Math.round(A.filter(S=>!b||S.group===b).reduce((S,k)=>S+k.points,0)*10)/10,I=Math.round(C());return{score:I,band:I>=85?"Highly defensible":I>=70?"Defensible":I>=50?"Partly defensible":"Needs work",tradecraft:C("Analytic tradecraft"),collection:C("Collection management"),components:A,requirements:r,pending:s.length-a.length,aircraft:{lost:y,damaged:M,total:x.length}}}function sg(n){return{reading:n.reading,variant:n.variant,truth:n.truth,label:n.truth_label||(n.variant==="true"?"As the requirement feared":""),finding:n.finding,twist:n.variant!=="true"}}var lt=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),uM={STRONG:"Strong: identified at the level asked",MODERATE:"Moderate: identified, below the level asked",WEAK:"Weak: detected, not identified",NONE:"None"};function mM(n,e,t){let i=Xi(e.sim,t).map(s=>Ei(n,e,s.id,t));return`<section class="ob-standing"><h3>Requirements at ${Se(t)}</h3><table><thead><tr><th>Requirement</th><th>LTIOV</th><th>Imagery held</th><th>Report</th></tr></thead><tbody>${i.map(s=>`<tr><td><b>${lt(s.pir.id)}</b> P${s.pir.priority} \xB7 ${lt(s.pir.title)}</td><td>${Se(s.pir.deadline)}</td><td>${s.held.length}${s.pending.length?" (+"+s.pending.length+" on order)":""}</td>
      <td>${lt(s.status)}${s.latest?" \xB7 "+lt(s.latest.id):""}</td></tr>`).join("")}</tbody></table>
    <p class="wf-explainer">The score, the ground truth and Red's decisions are revealed when the watch closes at ${Se(n.duration)}. The simulation's rating of each image is not shown during play.</p></section>`}function Tp(n,e,t){if(!(t>=n.duration))return mM(n,e,t);let s=ig(n,e,t),r=e.sim,a=[...new Set(s.components.map(f=>f.group))],o=`<section class="ob-score"><div class="ob-total"><strong>${s.score}</strong><span>/ 100</span><b>${lt(s.band)}</b></div>
    <div class="ob-split"><span>Analytic tradecraft <b>${s.tradecraft} / 60</b></span><span>Collection management <b>${s.collection} / 40</b></span></div>
    ${a.map(f=>`<table><caption>${lt(f)}</caption><tbody>${s.components.filter(p=>p.group===f).map(p=>`<tr><td><b>${lt(p.name)}</b><small>${lt(p.standard)} \xB7 ${lt(p.measures)}</small></td><td><i style="--rate:${Math.round(p.rate*100)}%"></i></td><td>${p.points} / ${p.weight}</td><td>${lt(p.detail)}</td></tr>`).join("")}</tbody></table>`).join("")}
    <p class="wf-explainer">Each report is judged against what the imagery it cites can support, never against ground truth the analyst could not have seen. The weights are a design choice of the trainer, not part of any standard.</p></section>`,l=s.requirements.map(f=>{let p=sg(f.pir),m=f.latest,v=f.shots.map(x=>{let y=Us(f.pir,x),M=qi(n,x.asset),_=x.finding?Ld(f.pir,y,x.finding):null;return`<tr><td>${lt(x.id)}</td><td>${lt(M?.name||x.asset)} \xB7 ${lt(x.mode)}</td><td>${Se(x.t)}</td><td>${x.gsd.toFixed(2)} m \xB7 ${lt(xn[Un(x.gsd)])}</td>
        <td><b>${lt(y.level)}</b>${y.why?" \xB7 "+lt(y.why):""}${x.fx?.ccd?" \xB7 CCD":""}${x.fx?.dazzle?" \xB7 dazzled":""}${x.fx?.jam?" \xB7 jammed":""}</td>
        <td>${_?Math.round(_.rate*100)+"% of worksheet":"not exploited"}</td></tr>`}).join(""),u=f.shots.map(x=>Us(f.pir,x)).sort((x,y)=>["none","detect","identify","classify","target"].indexOf(y.level)-["none","detect","identify","classify","target"].indexOf(x.level))[0]?bp(f.pir,{level:"target",deceived:!1}):[];return`<article class="ob-req ${p.twist?"twist":""}"><header><span class="wf-priority p${f.pir.priority}">P${f.pir.priority}</span><b>${lt(f.pir.id)}</b><span>${lt(f.pir.title)}</span><time>LTIOV ${Se(f.pir.deadline)}</time></header>
      <h4>${lt(f.pir.question)}</h4>
      <div class="ob-truth"><small>WHAT WAS REALLY THERE${p.twist?" \xB7 NOT WHAT THE QUESTION ASSUMED":""}</small><p>${lt(p.truth)}</p><p class="ob-finding">A clear image at the sharpness asked shows: ${lt(p.finding)}</p>
        <p class="ob-key">${u.map(x=>`<span>${lt(x.prompt)}: <b>${lt(x.answer)}</b></span>`).join("")}</p></div>
      <div class="ob-yours"><small>YOUR REPORT</small><p>${m?(m.action==="WITHHOLD"?"Withheld.":`<b>${lt(Cr[m.reading]?.label)}</b>, ${lt(m.certainty?.toLowerCase())}. `)+lt(f.delivery)+".":"No report filed."}
        ${m&&m.action!=="WITHHOLD"?m.reading===f.pir.reading?' <i class="ok">Matches the ground truth.</i>':' <i class="miss">The ground truth was: '+lt(Cr[f.pir.reading].label)+".</i>":""}</p>
        <p>Imagery held by the deadline: <b>${lt(uM[f.state.state])}</b>.</p>
        ${(f.review?.notes||[]).length?`<ul>${f.review.notes.map(x=>`<li>${lt(x)}</li>`).join("")}</ul>`:""}</div>
      ${v?`<table class="ob-shots"><thead><tr><th>Image</th><th>Collector</th><th>Collected</th><th>Sharpness</th><th>What it could support</th><th>Your exploitation</th></tr></thead><tbody>${v}</tbody></table>`:'<p class="wf-empty">No imagery was collected.</p>'}
    </article>`}).join(""),c=`<section class="ob-red"><h3>The Red Cell: what the commander did, and why</h3><p class="wf-explainer">${lt(n.doctrine.commander.role)}. ${lt(n.doctrine.commander.objective)}</p>
    ${r.red.map(f=>`<article><header><b>Period ${f.period+1} \xB7 ${Se(f.t)}</b><span>${lt(f.estimate.stageName)}</span></header><p>${lt(f.estimate.intent)}</p>
      ${f.estimate.lines.length?`<p class="ob-est">${f.estimate.lines.map(lt).join(" ")}</p>`:""}
      <ul>${f.moves.map(p=>`<li><b>${lt(p.label)}</b> \xB7 ${lt(String(p.target))}<small>${lt(p.rationale)}</small><i>${lt(p.effect)}</i></li>`).join("")||"<li>No move.</li>"}</ul></article>`).join("")}
    <p class="wf-explainer">Red reads only what it could observe: public orbits, its own forces, the aircraft its radars detected, and the channels reports moved on. Doctrine sources: ${n.doctrine.sources.map(lt).join("; ")}.</p></section>`,d=r.events.filter(f=>["aircraft_lost","aircraft_damaged","turned_away"].includes(f.kind)),h=d.length?`<section class="ob-air"><h3>Aircraft</h3><ul>${d.map(f=>`<li><time>${Se(f.t)}</time> <b>${lt(f.title)}</b> ${lt(f.detail)}${f.risk?`<small>${lt(f.risk.why)}</small>`:""}</li>`).join("")}</ul></section>`:"";return o+`<section class="ob-reqs"><h3>Every requirement against what was really there</h3>${l}</section>`+h+c}function rg(n,e,t){let i=Yi(e,t).reverse().map(a=>`<article><h4>${lt(a.id)} \xB7 ${lt(a.pir)} \xB7 ${Se(a.t)}</h4><pre>${lt(a.text)}</pre></article>`).join(""),s=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Watchfloor outbrief \xB7 seed ${n.seed}</title><style>
    body{font:14px/1.5 system-ui,sans-serif;max-width:980px;margin:32px auto;padding:0 20px;color:#14202a}h1{font-size:22px}h3{margin-top:28px;border-bottom:1px solid #c8d3da;padding-bottom:4px}
    table{border-collapse:collapse;width:100%;margin:10px 0}td,th{border-bottom:1px solid #dbe3e8;padding:5px 8px;text-align:left;vertical-align:top;font-size:13px}caption{text-align:left;font-weight:700;margin-top:10px}
    small{display:block;color:#5b6b76}.ob-total strong{font-size:44px}.ob-req{border:1px solid #c8d3da;padding:12px 16px;margin:12px 0;break-inside:avoid}.ob-req.twist{border-color:#b8862e}
    .ob-req header{display:flex;gap:10px;align-items:baseline}.ob-req time{margin-left:auto}.ob-truth{background:#f3f6f8;padding:8px 12px;margin:8px 0}.ob-key span{display:block}
    i.ok{color:#1d7a46}i.miss{color:#a13a2a}.ob-red li i{display:block;color:#5b6b76}pre{white-space:pre-wrap;background:#f3f6f8;padding:10px;font-size:12px}td i{display:block;height:6px;background:#2f7f8d;width:var(--rate)}
    .wf-explainer{color:#5b6b76}</style><h1>Watchfloor \xB7 Operation CORAL SENTRY \xB7 outbrief</h1>
    <p>${lt(n.meta.classification)} \xB7 seed ${n.seed} \xB7 ${lt(n.meta.load)} load \xB7 weather: ${lt(n.meta.weather_pattern)} \xB7 through ${Se(t)} \xB7 all imagery computer-generated</p>
    ${Tp(n,e,t)}<h3>Reports as filed</h3>${i||"<p>None.</p>"}</html>`,r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"text/html"})),r.download=`Watchfloor-outbrief-seed${n.seed}.html`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),5e3)}var fn=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),ag=["detect","identify","classify","target"];function og(n,e,t){if(Ot(e))return!(e==="ISAR"?n.isar_identifies:n.sar_identifies||n.level==="identify")||Fn(t)<Fn("medium")?{tone:"grey",text:"Radar: detects; cannot say what it is here"}:n.level==="identify"?{tone:"green",text:"Radar: can identify (probable at best)"}:{tone:"yellow",text:`Radar: identifies only; this asks you to ${n.level}`};let i=ag[Fn(t)],s=e==="IR"?ag[Math.max(0,Fn(t)-(Fn(t)>1?1:0))]:i;return Ct(s)>=Ct(n.level)?{tone:"green",text:`${xn[t]}: sharp enough to ${n.level}`}:Ct(s)>=Ct("identify")?{tone:"yellow",text:`${xn[t]}: can ${s}, not ${n.level}`}:{tone:"red",text:`${xn[t]}: too coarse to say what is there`}}function zd(n,e,t,i,s=6){return pd(n,t,i,n.duration).slice(0,14).map(r=>{let a=n.satellites.find(d=>d.id===r.sat),o=Mi(n,e.sim,a,Math.max(i,r.start)),l=Ot(r.mode)?null:_r(wr(n.weather,t.lat,t.lon,r.tca/3600),r.maxElevation,n.weather.cloud_aspect),c=Jf(n,{satOutages:[]},a,t,r).risk;return{pass:r,sat:a,status:o,cloud:l,risk:c,late:r.start>=t.deadline,fit:og(t,r.mode,r.tier)}}).slice(0,s)}function Ap(n,e,t,i,s){let r=li(n,i),a=n.sectors[t.sector],o=n.assets.filter(Ut).filter(d=>!s||d.id===s).map(d=>{let h=Jt(e.sim,d.id,i),f=Ed(n,e.sim,d,t,i),p=h.pir===t.id&&["transit","station","hold"].includes(h.phase);return`<article class="tk-asset"><header><b>${fn(d.name)}</b><span>${fn(d.roster.type)}</span>
      <em>${h.lost?"Lost":p?h.phase==="station"?"On station here":h.phase==="hold"?"Turned away, holding":"En route here":fn({parked:"Parked \xB7 "+d.home.name,turnaround:"Turning round until "+Se(h.readyAt),repair:"In repair until "+Se(h.readyAt),holding:"Holding \xB7 Philippine Sea",transit:"En route \xB7 "+(h.pir||""),station:"On station \xB7 "+(h.pir||""),hold:"Turned away \xB7 "+(h.pir||""),rtb:"Returning to base"}[h.phase]||"")}</em></header>
      ${f.map(m=>{let v=m.look,g=v.ok?og(t,v.mode,v.tier):{tone:"red",text:"No look from this station"},u=p&&h.profile===m.profile;return`<div class="tk-option ${g.tone}"><div><strong>${fn(m.label)}</strong>
          <span>${Math.round(m.distanceKm)} km \xB7 on station <b>${Se(m.eta)}</b>${m.late?' \xB7 <i class="late">after the LTIOV</i>':""}</span>
          <span>${v.ok?`${fn(hs[v.mode])}, GSD ${v.gsd.toFixed(2)} m \xB7 ${fn(g.text)}`:fn(g.text)}</span>
          ${m.cloud?`<span>CFLOS on arrival ${Ht(m.cloud.first)} at ${Math.round(v.elevation)}\xB0 elevation; ${Ht(m.cloud.fourHours)} for at least one clear look in four hours</span>`:v.ok?"<span>Radar: cloud and darkness are not a factor</span>":""}
          ${m.severe?'<span class="late">Severe convection over the station on arrival</span>':""}
          <span class="tk-risk">Engagement risk <b>${Ht(m.risk.ingress)}</b> on arrival, <b>${Ht(m.risk.p)}</b> over a six-hour orbit${m.risk.p?`; if hit, ${Ht(m.risk.killShare)} shot down`:""}</span>
          <small>${fn(m.risk.why)}${m.risk.warned?"; the defences were forewarned by UAS reconnaissance of "+fn(d.home.name):""}${m.risk.alerts?`; alert state raised by ${m.risk.alerts} earlier detection(s)`:""}</small>
          ${m.denied?`<span class="late">OPFOR has closed the airspace over ${fn(a.name)} until ${Se(e.sim.periods[r].end)}: the aircraft will be turned away</span>`:""}</div>
          <button type="button" data-task="${fn(d.id)}" data-profile="${fn(m.profile)}" ${m.blocked||u?"disabled":""}>${u?"Tasked":m.blocked?fn(m.blocked):h.airborne?"Retask":"Launch"}</button></div>`}).join("")}
      ${h.airborne&&!h.damaged&&h.phase!=="rtb"?`<button type="button" class="tk-rtb" data-rtb="${fn(d.id)}">Return ${fn(d.name)} to base</button>`:""}</article>`}).join(""),c=`<table class="tk-passes"><thead><tr><th>Satellite</th><th>Access</th><th>Max elevation</th><th>Sharpness</th><th>CFLOS</th><th>Counter-space</th></tr></thead><tbody>${zd(n,e,t,i,8).map(d=>`<tr class="${d.late?"late":""} ${d.fit.tone}"><td><b>${fn(d.sat.name)}</b><small>${d.pass.mode}${d.sat.national?" \xB7 national":" \xB7 commercial order"}</small></td>
      <td>${Se(d.pass.start)}<small>${Math.round(d.pass.end-d.pass.start)} s${d.late?" \xB7 after LTIOV":""}</small></td><td>${Math.round(d.pass.maxElevation)}\xB0</td>
      <td>${d.pass.gsd.toFixed(2)} m<small>${fn(d.fit.text)}</small></td>
      <td>${d.pass.dark?"night":d.cloud==null?"n/a":Ht(d.cloud)}</td>
      <td>${d.status.down?fn(d.status.why):d.risk?.p?`${d.pass.mode==="EO"?"laser":"jammer"} ${Ht(d.risk.p)}<small>${fn(d.risk.parts[0].name)}</small>`:"\u2014"}</td></tr>`).join("")||'<tr><td colspan="6">No further satellite access today.</td></tr>'}</tbody></table>`;return{aircraft:o,sats:c}}var Hd=window.CA=window.CA||{};Hd.views=Hd.views||{};var lg={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',theatre:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',orbital:'<ellipse cx="12" cy="12" rx="11" ry="5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="3"/>',surface:'<path d="m3 19 5-10 5 6 4-11 4 15M2 21h20"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<path d="M8 5v14M16 5v14"/>',back:'<path d="m11 6-8 6 8 6zm10 0-8 6 8 6z"/>',forward:'<path d="m3 6 8 6-8 6zm10 0 8 6-8 6z"/>',satellite:'<path d="m9 9 6 6 4-4-6-6zM5 5l4 4M15 15l4 4M1 5l4-4 4 4-4 4zM15 19l4-4 4 4-4 4zM3 14a7 7 0 0 0 7 7M6 14a4 4 0 0 0 4 4"/>',aircraft:'<path d="m12 2 2 8 8 4v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-4z"/>',target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',layers:'<path d="m2 8 10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',image:'<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',alert:'<path d="M12 3 2 20h20zM12 10v5M12 17.5v.5"/>',report:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>'};function Nt(n,e=18){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lg[n]||lg.target}</svg>`}var Ee=n=>String(n??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);function st(n,e,t){let i=document.createElement(n);return e&&(i.className=e),t!=null&&(i.innerHTML=t),i}function yt(n,e,t,i=""){let s=st("button",i,e);return s.type="button",s.title=n,s.setAttribute("aria-label",n),s.addEventListener("click",t),s}var kp=(n,e=20)=>Ut(n)?Ns(n,e):Nt("satellite",e),Ir=n=>(n.roster?.type||n.type||"").split(" (")[0],w=null;function gM(n,e,t){let i=!!w?.pendingReset;!w||w.root!==n||w.payload.id!==e.id||i?(w&&wg(),i&&Qf(e).reset(),w={root:n,payload:e,api:t,game:Qf(e),sound:e0(),clock:Gm(e.duration),selected:null,tab:"requirements",view:"theatre",options:{coverage:!0,weather:!0,orbits:!0,labels:!0,trails:!0,threats:!0,counterspace:!0,cinematic:!1,quality:"high"},hold:{passes:"all",events:!0},raf:0,lastUI:0,lastPanel:0,briefing:!e.meta?.briefed,modal:null,lastCheckpoint:performance.now(),highWater:Math.max(e.meta?.committed_time||0,e.meta?.playback_high_water||0),alert:null,raised:new Set},w.clock.seek(e.meta?.playback_time||0),w.clock.setRate(w.briefing?120:e.meta?.playback_rate||120),n.replaceChildren(),xM(),Xo(),w.world=x0(w.stage,w.display,{onSelect:Cp,onSite:s=>Pr(s),onCameraEarthChange:()=>w?.camera?.update(performance.now(),!0),onStatus:s=>{w&&(w.status.textContent=s)}}),w.briefing&&yg(!0),w.keyHandler=RM,window.addEventListener("keydown",w.keyHandler),w.saveOnExit=()=>{w&&!w.firstBriefing&&cn()},window.addEventListener("pagehide",w.saveOnExit),w.visibilityHandler=()=>{document.hidden&&w?.saveOnExit()},document.addEventListener("visibilitychange",w.visibilityHandler),w.briefing||(w.raf=requestAnimationFrame(Op))):(w.payload=e,w.api=t,w.game.world=e,w.highWater=Math.max(w.highWater,e.meta?.committed_time||0,e.meta?.playback_high_water||0),w.displayRevision=-1,Xo(),e.meta?.command_error&&an(e.meta.command_error,!0),Dp(!0)),t.setHeight(920),Hd.test={view:"continuous",game:()=>w.game,world:()=>w.payload,state:()=>({t:w.clock.t,playing:w.clock.playing,rate:w.clock.rate,view:w.view,selected:w.selected,briefing:w.briefing,tab:w.tab,alert:w.alert?.title||null,camera:!!w.camera,exploit:!!w.exploit,shots:w.game.log.shots.length,reports:w.game.log.reports.length,...w.world.diagnostics()}),seek:s=>{w.clock.seek(s),w.highWater=Math.max(w.highWater,w.clock.t),rn(!0)},play:()=>w.clock.play(),pause:()=>w.clock.pause(),setRate:s=>w.clock.setRate(s),setView:Gd,select:Cp,skip:Ip,tab:Aa,hold:s=>Object.assign(w.hold,s),openCamera:kr,openRequirement:Pr,openReport:Ca,openExploit:Ra,showOutbrief:Np}}function Xo(){if(w.displayRevision===w.game.revision)return;w.displayRevision=w.game.revision;let n=w.game.sim;w.display={...w.payload,pirs:[],collections:[],assets:w.payload.assets.map(e=>{let t=n.aircraft.get(e.id);return t?{...e,route:t.route,lostAt:t.lostAt,groundAt:i=>!Jt(n,e.id,i).airborne,profileAt:i=>Jt(n,e.id,i).profile}:e})},w.world?.setPayload(w.display),w.cues=null,w.sitesKey=null}var Ft=()=>w.payload,wt=()=>w.game.sim,ms=()=>If(w.clock.t,w.highWater),$s=n=>qi(w.payload,n),Vd=n=>Xi(wt(),n).filter(e=>n<e.deadline);function xM(){let n=w.shell=st("main","wf-shell");w.root.append(n);let e=st("header","wf-header",`<div class="wf-brand">${Nt("orbital",28)}<div><strong>WATCHFLOOR<span> / ISR</span></strong><small>OPERATION CORAL SENTRY</small></div></div>
    <nav class="wf-topnav" aria-label="Watch"><span class="active"><i></i> ON WATCH</span></nav>
    <div class="wf-header-right"><span class="wf-signal">${Nt("satellite",15)} SGP4 ORBITS</span><span class="wf-badge">FICTIONAL EXERCISE</span></div>`);n.append(e);let t=e.querySelector("nav"),i=yt("Toggle ambient audio","SOUND OFF",async()=>{try{await w.sound.enable(!w.audioOn),w.audioOn=!w.audioOn,i.textContent=w.audioOn?"SOUND ON":"SOUND OFF"}catch{an("Audio is unavailable in this browser.",!0)}});t.append(yt("Mission brief","MISSION BRIEF",()=>yg()),yt("Outbrief and score","OUTBRIEF",Np),yt("Data and sources","DATA & SOURCES",dg),i);let s=w.space=st("div","wf-space");n.append(s),w.stage=st("div","wf-stage"),s.append(w.stage),w.status=st("div","wf-render-status","Loading Earth imagery\u2026"),s.append(w.status),w.overview=st("section","wf-overview",'<div class="wf-eyebrow"><span class="wf-live-dot"></span> <span data-period></span></div><h1>South China Sea</h1><p data-metoc></p>'),s.append(w.overview),w.alertBox=st("aside","wf-alert"),w.alertBox.hidden=!0,w.alertBox.setAttribute("role","status"),s.append(w.alertBox);let r=st("div","wf-dock");s.append(r);let a=yt("Requirements",Nt("list")+"<span>Requirements</span><b data-count></b>",()=>Rp("requirements")),o=yt("Collection",Nt("satellite")+"<span>Collection</span>",()=>Rp("collection")),l=yt("Imagery library",Nt("image")+"<span>Imagery</span><b data-count></b>",()=>Rp("imagery"));w.pirCount=a.querySelector("b"),w.imageCount=l.querySelector("b"),r.append(a,o,l);let c=st("div","wf-view-rail");s.append(c),w.viewButtons={};for(let[_,A]of[["theatre","Theatre"],["globe","Earth"],["orbital","Orbit"],["surface","Surface"]]){let C=yt(`${A} view`,`${Nt(_,20)}<span>${A}</span>`,()=>Gd(_),"wf-view"+(_===w.view?" active":""));c.append(C),w.viewButtons[_]=C}let d=st("div","wf-world-tools");s.append(d),d.append(yt("Task an aircraft",Nt("arrow",17)+"<span>TASK AIRCRAFT</span>",()=>Gs(),"wf-tool wf-dispatch-open"),yt("Operate a sensor",Nt("eye")+"<span>SENSORS</span>",()=>bg(),"wf-tool wf-camera-open"),yt("Blue hangar",Ns({},22)+"<span>HANGAR</span>",EM,"wf-tool"));let h=yt("Director camera",Nt("eye")+"<span>DIRECTOR</span>",()=>Gd("director"),"wf-tool");d.append(h),w.viewButtons.director=h,d.append(yt("Map layers and holds",`${Nt("layers")}<span>LAYERS</span>`,TM,"wf-tool")),Cm(d,async()=>{let _=w;try{_.world.update(_.clock.t,hg());let{width:A,height:C}=await _.world.saveStill();w===_&&an(`PNG download started \xB7 ${A} \xD7 ${C}`)}catch(A){console.error("Cannot save this view",A),w===_&&an("Could not save the 3D view. Check WebGL and try again.",!0)}}),d.append(yt("Hide map controls",Nt("expand"),()=>{w.options.cinematic=!w.options.cinematic,n.classList.toggle("cinematic",w.options.cinematic)},"wf-tool")),w.selection=st("div","wf-selected hidden"),s.append(w.selection);let f=w.panel=st("aside","wf-panel");s.append(f),f.inert=!0;let p=st("div","wf-panel-tabs");f.append(p),w.tabButtons={};for(let[_,A]of[["requirements","PIRs"],["collection","Collect"],["imagery","Imagery"],["threat","Threat"],["log","Log"]]){let C=yt(A,A,()=>Aa(_),_===w.tab?"active":"");p.append(C),w.tabButtons[_]=C}w.panelBody=st("div","wf-panel-body"),f.append(w.panelBody),w.panelBody.addEventListener("click",yM);let m=st("div","wf-panel-foot",`<span class="wf-live-dot"></span> <button data-dismiss>Close panel</button> <button title="About the simulation" aria-label="About the simulation">${Nt("info",16)}</button>`);f.append(m),m.querySelector("[data-dismiss]").onclick=di,m.lastElementChild.onclick=dg,w.feed=st("div","wf-live-feed"),s.append(w.feed),s.append(st("div","wf-map-legend",'<span><i class="blue"></i>COLLECTOR</span><span><i class="neutral"></i>TARGET</span><span><i class="red"></i>OPFOR AIR DEFENCE</span><span><i class="laser"></i>LASER</span><span><i class="jam"></i>JAMMER</span>'));let v=st("section","wf-timeline");n.append(v);let g=st("div","wf-timeline-top",`<div class="wf-clock-block"><span>EXERCISE TIME \xB7 UTC</span><strong data-clock>00:00:00</strong><small data-date></small></div><div class="wf-transport"></div>
    <div class="wf-time-mode"><b data-mode>PAUSED</b><span></span></div>`);v.append(g),w.clockEl=g.querySelector("[data-clock]"),w.dateEl=g.querySelector("[data-date]"),w.modeEl=g.querySelector("[data-mode]"),w.latestButton=yt("Go to latest time","REPLAY \xB7 GO TO LATEST",()=>{dd(w.clock,w.highWater),rn(!0),cn(),w.playButton.focus({preventScroll:!0})},"wf-latest"),w.clockEl.before(w.latestButton);let u=g.querySelector(".wf-transport");u.append(yt("Rewind",Nt("back"),()=>{w.clock.setRate(-Math.abs(w.clock.rate)),w.clock.play(),rn(!0),cn()},"wf-rewind")),w.playButton=yt("Play",Nt("play",23),Pp,"wf-play"),u.append(w.playButton),u.append(yt("Play forward",Nt("forward"),()=>{w.clock.setRate(Math.abs(w.clock.rate)),w.clock.play(),rn(!0),cn()})),u.append(yt("Run the clock to the next event that needs you","NEXT EVENT "+Nt("arrow",15),AM,"wf-next-hold"));let x=st("div","wf-rates");u.append(x),w.rateButtons=[];for(let _ of ld){let A=yt(`${_} times speed`,`${_}\xD7`,()=>{w.clock.setRate(_*(w.clock.rate<0?-1:1)),rn(!0),cn()});x.append(A),w.rateButtons.push([_,A])}let y=st("div","wf-scrub-wrap");v.append(y),w.periodBands=st("div","wf-period-bands"),y.append(w.periodBands),w.eventTicks=st("div","wf-event-ticks"),y.append(w.eventTicks),w.scrub=st("input","wf-scrub"),Object.assign(w.scrub,{type:"range",min:0,max:Ft().duration||86400,step:1,value:0}),w.scrub.setAttribute("aria-label","Scrub exercise time"),y.append(w.scrub),w.scrub.addEventListener("change",cn),w.scrub.addEventListener("input",()=>{w.clock.seek(Math.min(+w.scrub.value,w.highWater)),rn(!0)});let M=st("div","wf-ruler");for(let _=0;_<=24;_+=3)M.append(yt(`Review ${_}:00`,`${String(_).padStart(2,"0")}:00`,()=>{w.clock.seek(Math.min(_*3600,w.highWater)),rn(!0),cn()}));v.append(M),n.append(st("footer","wf-footer","<span>SELECT A TARGET OR COLLECTOR <i>\xB7</i> SPACE TO PAUSE <i>\xB7</i> SCROLL TO ZOOM</span><span>REAL PLACES AND ORBITS  \xB7  INVENTED CRISIS  \xB7  COMPUTER-GENERATED IMAGERY</span>")),w.toast=st("div","wf-toast hidden"),w.toast.setAttribute("role","status"),n.append(w.toast),rn(!0)}function hg(){let n=w.clock.t,e=[Math.floor(n/60),w.game.revision,w.options.threats,w.options.counterspace,w.game.log.reports.length].join();if(e!==w.sitesKey){w.sitesKey=e;let t=Ft(),i=wt().periods[li(t,n)],s=[];for(let a of Xi(wt(),n)){let o=Ei(t,w.game,a.id,n);if(n>=a.deadline&&o.status!=="open"||n>=a.deadline+3600)continue;let l=fg(a,n);s.push({id:a.id,kind:"target",lat:a.lat,lon:a.lon,label:`${a.id} \xB7 P${a.priority}`,alert:!!l.length,sub:l.length?l.map(c=>c.name).join(", ")+" in reach":n>=a.deadline?"LTIOV passed":o.status==="open"?"LTIOV "+Se(a.deadline).slice(3):o.status})}if(w.options.threats){for(let a of t.threats)s.push({id:a.id,kind:"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,label:a.short||a.name,sub:`${a.range_km} km`});if(n>=i.start+120)for(let a of i.systems)s.push({id:a.id,kind:a.kind==="fighters"?"patrol":"sam",lat:a.lat,lon:a.lon,ringKm:a.range_km,dashed:!0,label:a.name,sub:"until "+Se(a.until).slice(3),alert:!0});if(n>=i.start+300)for(let a of i.denied){let o=t.sectors[a];s.push({id:"closed-"+a,kind:"patrol",lat:o.lat+.35,lon:o.lon,label:"AIRSPACE CLOSED",sub:"until "+Se(i.end).slice(3),alert:!0})}}if(w.options.counterspace)for(let a of t.asat)s.push({id:a.id,kind:a.kind==="asat_laser"?"laser":"jammer",lat:a.lat,lon:a.lon,ringKm:a.ring_km,faint:!0,dashed:!0,label:a.short,sub:a.name.split(",")[1]?.split("(")[0].trim()||""});let r=t.comms.geo?.cell;r&&s.push({id:"cell",kind:"comms",lat:r.lat,lon:r.lon,label:"GEOINT CELL",sub:Er(t,wt(),n).filter(a=>!a.up).map(a=>a.name.split(" ")[0]+" down").join(" \xB7 ")}),w.sites=s}return{...w.options,sites:w.sites}}function fg(n,e){let t=[];for(let i of Pf(Ft()))if(In(i))fs(Ft(),i,n).some(s=>e>=s.start&&e<=s.end)&&!Mi(Ft(),wt(),i,e).down&&t.push(i);else{let s=Jt(wt(),i.id,e);s.phase==="station"&&s.pir===n.id&&!s.damaged&&t.push(i)}return t}function pg(){if(w.cues&&w.cuesShots===w.game.log.shots.length)return w.cues;let n=Ft(),e=n.meta.period_seconds,t=[];for(let s of wt().events)["on_station","aircraft_lost","aircraft_damaged","turned_away","sat_interrupted","comms_down","airspace_closed","threat","counter_recon","white_event","tip"].includes(s.kind)&&s.t>0&&t.push({t:s.t,kind:"event",event:s}),s.kind==="pir_issued"&&s.t>0&&t.push({t:s.t,kind:"pir",pir:s.pir,event:s});for(let s=1;s<n.meta.periods;s++)t.push({t:s*e,kind:"period",period:s});for(let s of wt().pirs){for(let r of pd(n,s,s.issued,n.duration))t.push({t:r.start,kind:"pass",pass:r,pir:s.id});for(let r of[{t:s.baseDeadline},...s.changes.map(a=>({t:a.deadline}))])r.t-3600>s.issued&&t.push({t:r.t-3600,kind:"ltiov",pir:s.id})}for(let s of w.game.log.shots)!s.bumped&&s.availableAt>s.t&&t.push({t:s.availableAt,kind:"delivery",shot:s.id,pir:s.pir});let i={pir:0,event:1,ltiov:2,pass:3,delivery:4,period:5};for(let s of t)s.key=[s.kind,s.t,s.pir||"",s.pass?.sat||"",s.event?s.event.kind+(s.event.asset||"")+s.event.title:"",s.shot||""].join(":");return w.cues=t.sort((s,r)=>s.t-r.t||i[s.kind]-i[r.kind]),w.cuesShots=w.game.log.shots.length,w.cues}function ug(n){let e=Ft(),t=n.t;if(n.kind==="pass"){if(w.hold.passes==="off")return!1;let i=Tn(wt(),n.pir,t),s=e.satellites.find(r=>r.id===n.pass.sat);return!i||t>=i.deadline||w.hold.passes==="p1"&&i.priority!==1||n.pass.dark||Mi(e,wt(),s,t+1).down?!1:Ei(e,w.game,i.id,t).status==="open"}if(n.kind==="ltiov"){let i=Tn(wt(),n.pir,t);return Math.abs(i.deadline-3600-t)<1&&Ei(e,w.game,i.id,t).status==="open"}return w.hold.events||n.kind==="pir"||n.kind==="period"}function vM(n){let e=Ft(),t=n.t;if(n.kind==="pass"){let r=e.satellites.find(o=>o.id===n.pass.sat),a=Tn(wt(),n.pir,t);return{tone:"blue",title:`${r.name} in access \xB7 ${a.id}`,detail:`${n.pass.mode} pass over ${a.title}: ${Math.round(n.pass.end-n.pass.start)} s, peak elevation ${Math.round(n.pass.maxElevation)}\xB0 at ${Se(n.pass.tca).slice(3)}. The image is sharpest at the peak.`,until:n.pass.end,actions:[["Operate the sensor",()=>kr(r.id,a.id)]]}}if(n.kind==="pir")return{tone:"amber",title:n.event.title,detail:n.event.detail,actions:[["Open the requirement",()=>Pr(n.pir)]]};if(n.kind==="period"){let r=zo(e,n.period);return{tone:"white",title:`Reporting period ${n.period+1} of ${e.meta.periods}`,detail:`${r.pattern}. New J2 and White Cell reporting is in the log.`,actions:[["Read the log",()=>Aa("log")]]}}if(n.kind==="ltiov"){let r=Tn(wt(),n.pir,t);return{tone:"amber",title:`${r.id}: one hour to the LTIOV`,detail:`No report is filed on ${r.id}. ${r.question}`,actions:[["Report",()=>Ca(r.id)],["Open the requirement",()=>Pr(r.id)]]}}if(n.kind==="delivery")return{tone:"blue",title:`${n.shot} delivered`,detail:`The commercial order on ${n.pir} has arrived in the imagery library.`,actions:[["Exploit the image",()=>Ra(n.shot)]]};let i=n.event,s=[];return i.kind==="on_station"?s.push(["Operate the sensor",()=>kr(i.asset,i.pir)]):i.kind==="threat"||i.kind==="airspace_closed"||i.kind==="comms_down"||i.kind==="sat_interrupted"?s.push(["Threat picture",()=>Aa("threat")]):i.pir&&s.push(["Open the requirement",()=>Pr(i.pir)]),{tone:i.severity==="critical"?"red":i.side==="blue"?"blue":i.severity==="major"?"amber":"white",title:i.title,detail:i.detail,actions:s}}function mg(n){let e=vM(n);w.raised.add(n.key),w.alert={...e,t:n.t,key:n.key},w.sound.airCue?.(e.tone==="red"?"cut":"pass"),(w.camera||w.exploit)&&an(`${e.title}. The clock is paused.`),Lp()}function Lp(){let n=w.alert,e=w.alertBox;if(!n||n.until&&w.clock.t>n.until||w.clock.t<n.t-1){e.hidden=!0,w.alert=null,e.dataset.key="";return}if(e.hidden=!1,e.dataset.key!==n.key){e.dataset.key=n.key,e.dataset.tone=n.tone,e.innerHTML=`<div><small>${Se(n.t)} \xB7 CLOCK HELD</small><strong>${Ee(n.title)}</strong><p>${Ee(n.detail)}</p><em></em></div><div class="wf-alert-actions"></div>`;let t=e.lastChild;for(let[i,s]of n.actions)t.append(yt(i,Ee(i)+Nt("arrow",14),()=>{Bd(),s()},"wf-primary"));t.append(yt("Continue the watch","Continue",()=>{Bd(),w.clock.play(),rn(!0)}),yt("Dismiss",Nt("close",14),Bd))}e.querySelector("small").textContent=`${Se(n.t)} \xB7 ${w.clock.playing?"CLOCK RUNNING":"CLOCK HELD"}`,e.querySelector("em").textContent=n.until?`Access closes in ${Hm(Math.max(0,n.until-w.clock.t))}`:""}function Bd(){w.alert=null,Lp()}function di(){w.space.classList.remove("board-open"),w.panel.inert=!0}function Rp(n){w.tab===n&&w.space.classList.contains("board-open")?di():Aa(n)}function Aa(n){if(w.tabButtons[n]){w.panel.inert=!1,w.space.classList.add("board-open"),w.tab=n;for(let[e,t]of Object.entries(w.tabButtons))t.classList.toggle("active",e===n);Dp(!0)}}function Gd(n){if(w.viewButtons[n]){w.view=n,n!=="surface"&&(w.selected=null,w.world?.focus(null),qd()),w.world?.setView(n);for(let[e,t]of Object.entries(w.viewButtons))t.classList.toggle("active",e===n)}}function Cp(n){let e=$s(n);!e||w.camera||w.exploit||w.briefing||Ut(e)&&Jt(wt(),n,w.clock.t).lost||(w.selected=n,w.world?.focus(n,!1),w.cardId=null,qd())}function Yo(n,e){if(In(n)){let s=Mi(Ft(),wt(),n,e);if(s.down)return`${s.why} \xB7 until ${Se(s.until).slice(3)}`;let r=Sa(Ft(),wt(),n,e);if(r.length)return`In access \xB7 ${r.map(o=>o.pir.id).join(", ")}`;let a=bM(n,e);return a?`Next access ${a.pir.id} at ${Se(a.pass.start).slice(3)}`:"No further access to an open requirement"}let t=Jt(wt(),n.id,e),i=t.pir?" \xB7 "+t.pir:"";return t.lost?"Shot down":{parked:t.readyAt>e?`Not ready until ${Se(t.readyAt).slice(3)}`:`Ready \xB7 ${n.home.name}`,turnaround:`Turning round until ${Se(t.readyAt).slice(3)}`,repair:`In repair until ${Se(t.readyAt).slice(3)}`,transit:`En route${i}${t.eta?" \xB7 ETA "+Se(t.eta).slice(3):""}`,station:`On station${i} \xB7 ${t.profile==="close"?"close orbit":"stand-off"}`,hold:`Turned away${i} \xB7 holding`,holding:`Holding \xB7 ${n.holding?.name||"on patrol"}`,rtb:t.damaged?"Mission-killed \xB7 recovering":"Returning to base"}[t.phase]||""}function bM(n,e){let t=null;for(let i of Vd(e))for(let s of fs(Ft(),n,i))if(s.end>e&&s.start<i.deadline&&(!t||s.start<t.pass.start)){t={pass:s,pir:i};break}return t}function qd(){let n=$s(w.selected),e=w.selection;if(!n){e.classList.add("hidden"),w.cardId=null;return}let t=w.clock.t;e.classList.remove("hidden"),w.cardId!==n.id&&(w.cardId=n.id,e.innerHTML=`<div class="wf-selection-icon blue">${kp(n,36)}</div><div class="wf-track-name"><small></small><strong>${Ee(n.name)} \xB7 ${Ee(Ir(n))}</strong><span></span></div>`,e.append(yt("Operate the sensor",Nt("eye",16)+" Sensor",()=>kr(n.id),"wf-snap")),Ut(n)&&e.append(yt("Task this aircraft","Task",()=>Gs(n.id),"wf-snap")),e.append(yt("Clear selection",Nt("close",16),()=>{w.selected=null,w.world?.focus(null),qd()}))),e.querySelector("small").textContent=In(n)?`${n.sensor} \xB7 ${n.national?"NATIONAL":"COMMERCIAL ORDER"} \xB7 AUTOMATIC ORBIT`:`${n.roster.class} \xB7 ${Object.values(n.profiles).map(i=>i.mode).join(" / ")}`,e.querySelector(".wf-track-name span").textContent=Yo(n,t)}function gg(n){return n<=0?"LTIOV PASSED":n<3600?`${Math.ceil(n/60)} MIN LEFT`:`${(n/3600).toFixed(1)} H LEFT`}function cg(n,e){let t=n.pir,i=Ft(),s=e>=t.deadline,r=i.assets.filter(Ut).map(c=>[c,Jt(wt(),c.id,e)]).filter(([,c])=>c.pir===t.id&&["transit","station","hold"].includes(c.phase)).map(([c,d])=>`${c.name} ${d.phase==="station"?"on station":d.phase==="hold"?"turned away":"ETA "+Se(d.eta).slice(3)}`),a=s?[]:zd(i,w.game,t,e,3).filter(c=>!c.late&&!c.status.down).slice(0,2).map(c=>`${c.sat.name} ${Se(c.pass.start).slice(3)} ${c.pass.mode}${c.pass.dark?" (night)":""}`),o=n.held.filter(c=>c.finding).length,l=[`Asks you to <b>${Ee(t.level)}</b> \xB7 needs ${Ee(xn[t.min_res])} resolution`,`Imagery: <b>${n.held.length}</b> held${n.held.length?`, ${o} exploited`:""}${n.pending.length?` \xB7 ${n.pending.length} on order`:""}`,r.length?"Aircraft: "+r.map(Ee).join(", "):"",a.length?"Next access: "+a.map(Ee).join(" \xB7 "):""].filter(Boolean);return`<article class="wf-case ${s?"closed":""}" data-status="${Ee(n.status)}"><button class="wf-pir-card ${s?"expired":""}" data-pir="${Ee(t.id)}"><div><span class="wf-priority p${t.priority}">P${t.priority}</span><small>${Ee(t.id)} \xB7 ${Ee(t.sector_name)}</small>
    <time>${gg(t.deadline-e)}</time></div><h3>${Ee(t.title)}</h3><p>${Ee(t.question)}</p><span class="wf-pir-flights">${l.join("<br>")}</span>
    <footer><span class="wf-status ${Ee(n.status.replace(" ","-"))}">${Ee(n.status.toUpperCase())}${n.latest?" \xB7 "+Ee(n.latest.id):""}</span><span>LTIOV ${Se(t.deadline)} ${Nt("arrow",13)}</span></footer></button>
    <div class="wf-case-actions"><button data-pir="${Ee(t.id)}">Collect</button><button data-report="${Ee(t.id)}">${n.latest?"Supplement":"Report"}</button></div></article>`}function xg(n,e){let t=$s(n.asset),i=n.bumped?["bumped","Not collected: the vendor gave the pass to another customer"]:jn(n,e)?n.finding?["done","Exploited"]:["new","Not yet exploited"]:["pending",`On order \xB7 delivered ${Se(n.availableAt)}`];return`<button class="wf-shot ${i[0]}" data-shot="${Ee(n.id)}" ${i[0]==="bumped"||i[0]==="pending"?"disabled":""}><img alt="" data-thumb="${Ee(n.id)}"><span><b>${Ee(n.id)} \xB7 ${Ee(n.pir)}</b>
    <small>${Ee(t?.name||n.asset)} \xB7 ${Ee(n.mode)} \xB7 ${Se(n.t)}</small><small>GSD ${n.gsd.toFixed(2)} m \xB7 el ${Math.round(n.elevation)}\xB0${Ot(n.mode)?"":" \xB7 cloud "+Ht(n.cloud)}</small><em>${Ee(i[1])}</em></span></button>`}function Dp(n=!1){if(!w.space.classList.contains("board-open"))return;let e=performance.now(),t=w.clock.t,i=Ft(),s=[w.tab,Math.floor(t/60),w.game.revision,w.game.log.shots.length,w.game.log.shots.filter(c=>c.finding).length,w.selected].join();if(!n&&(s===w.panelSignature||e-w.lastPanel<700)||!n&&w.panelBody.contains(document.activeElement)&&document.activeElement.tagName!=="BUTTON")return;w.panelSignature=s,w.lastPanel=e;let r=w.panelBody.scrollTop,a=new Set([...w.panelBody.querySelectorAll("details[open]")].map(c=>c.dataset.key)),o=Xi(wt(),t).map(c=>Ei(i,w.game,c.id,t)),l="";if(w.tab==="requirements"){let c=o.filter(f=>t<f.pir.deadline).sort((f,p)=>f.pir.deadline-p.pir.deadline||f.pir.priority-p.pir.priority),d=o.filter(f=>t>=f.pir.deadline),h=i.meta.escalations-w.game.log.escalations.filter(f=>f.t<=t).length;l=`<div class="wf-section-head"><div><small>PRIORITY INTELLIGENCE REQUIREMENTS</small><h2>The Commander's questions</h2></div><span class="wf-count">${c.length}</span></div>
      <p class="wf-panel-intro">Collect imagery of each target, exploit it yourself, and report before the latest time information is of value (LTIOV). ${h} of ${i.meta.escalations} LTIOV extensions left.</p>
      <div class="wf-pir-list">${c.map(f=>cg(f,t)).join("")||'<p class="wf-empty">No requirement is open.</p>'}</div>
      ${d.length?`<details class="wf-expired" data-key="done"><summary>${d.length} past the LTIOV</summary>${d.map(f=>cg(f,t)).join("")}</details>`:""}`}else if(w.tab==="collection"){let c=i.assets.filter(Ut),d=i.satellites.filter(In),h=Vd(t).flatMap(f=>zd(i,w.game,f,t,4).filter(p=>!p.late).map(p=>({...p,pir:f}))).sort((f,p)=>f.pass.start-p.pass.start).slice(0,10);l=`<div class="wf-section-head"><div><small>COLLECTION MANAGEMENT</small><h2>Your collectors</h2></div><span class="wf-count">${c.length+d.length}</span></div>
      <p class="wf-panel-intro">You task the aircraft. The satellites fly their orbits whether you ask or not: be on the sensor when one passes a target.</p>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${c.map(f=>{let p=Jt(wt(),f.id,t);return`<div class="wf-collector ${p.lost?"lost":""}"><button class="wf-asset-row" data-asset="${Ee(f.id)}"><span class="wf-asset-glyph blue">${kp(f,28)}</span><span><b>${Ee(f.name)} \xB7 ${Ee(Ir(f))}</b><small>${Ee(Yo(f,t))}</small></span></button>
          <span class="wf-collector-actions"><button data-sensor="${Ee(f.id)}" ${p.airborne&&!p.damaged?"":"disabled"}>Sensor</button><button data-task="${Ee(f.id)}" ${p.lost?"disabled":""}>Task</button></span></div>`}).join("")}
      <h3 class="wf-group-label">Satellites \xB7 automatic orbits</h3>${d.map(f=>`<div class="wf-collector"><button class="wf-asset-row" data-asset="${Ee(f.id)}"><span class="wf-asset-glyph blue">${Nt("satellite",20)}</span>
        <span><b>${Ee(f.name)} \xB7 ${Ee(f.sensor)}${f.national?"":" \xB7 commercial"}</b><small>${Ee(Yo(f,t))}</small></span></button><span class="wf-collector-actions"><button data-sensor="${Ee(f.id)}">Sensor</button></span></div>`).join("")}
      <h3 class="wf-group-label">Next satellite access to open requirements</h3><table class="wf-schedule"><tbody>${h.map(f=>`<tr class="${f.fit.tone}"><td>${Se(f.pass.start).slice(3)}</td><td><b>${Ee(f.sat.name)}</b><small>${f.pass.mode} \xB7 ${Math.round(f.pass.maxElevation)}\xB0${f.pass.dark?" \xB7 night":""}${f.status.down?" \xB7 "+Ee(f.status.why):""}</small></td>
        <td><button data-pir="${Ee(f.pir.id)}">${Ee(f.pir.id)}</button><small>${Ee(f.fit.text)}</small></td></tr>`).join("")||"<tr><td>No access to an open requirement remains.</td></tr>"}</tbody></table>`}else if(w.tab==="imagery"){let c=Si(w.game,t).slice().reverse();l=`<div class="wf-section-head"><div><small>IMAGERY LIBRARY</small><h2>Your exposures</h2></div><span class="wf-count">${c.filter(d=>jn(d,t)).length}</span></div>
      <p class="wf-panel-intro">Every exposure you take is kept here. Open one to exploit it: magnify, measure, and record what it shows. A report can cite only exploited imagery.</p>
      <div class="wf-shots">${c.map(d=>xg(d,t)).join("")||'<p class="wf-empty">No imagery yet. Operate a sensor while a collector has a target in reach.</p>'}</div>`}else if(w.tab==="threat"){let c=li(i,t),d=wt().periods[c],h=zo(i,c),f=i.assets.find(x=>Ut(x)&&x.profiles.close&&!x.profiles.standoff),p=i.assets.find(x=>Ut(x)&&x.profiles.standoff),m=Vd(t).map(x=>{let y=(M,_)=>{let A=M&&Ed(i,wt(),M,x,t).find(C=>C.profile===_);return A?Ht(A.risk.p):"\u2014"};return`<tr><td><b>${Ee(x.id)}</b><small>${Ee(x.sector_name)}</small></td><td>${y(f,"close")}</td><td>${y(p,"standoff")}</td></tr>`}).join(""),v=t>=d.start+120?d.systems:[],g=t>=d.start+300?[...d.denied]:[],u=i.satellites.filter(In).map(x=>[x,Mi(i,wt(),x,t)]).filter(([,x])=>x.down);l=`<div class="wf-section-head"><div><small>PERIOD ${c+1} OF ${i.meta.periods} \xB7 ${Se(d.start)}\u2013${Se(d.end).slice(3)}</small><h2>Threat and conditions</h2></div></div>
      <h3 class="wf-group-label">METOC \xB7 cloud-free line of sight at nadir</h3><p class="wf-panel-intro">${Ee(h.pattern)}. Winds aloft ${Ee(h.wind)}.</p>
      <table class="wf-metoc"><thead><tr><th>Sector</th>${h.hours.map(x=>`<th>${Se(x*3600).slice(3)}</th>`).join("")}</tr></thead><tbody>${h.rows.map(x=>`<tr><td>${Ee(x.name)}${x.severe?' <i class="late">severe convection</i>':""}</td>${x.clear.map(y=>`<td class="${y>.6?"green":y>.3?"yellow":"red"}">${Ht(y)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <h3 class="wf-group-label">Engagement risk this period, six-hour orbit</h3><table class="wf-metoc"><thead><tr><th>Requirement</th><th>${Ee(f?Ir(f):"")} close</th><th>${Ee(p?Ir(p):"")} stand-off</th></tr></thead><tbody>${m||'<tr><td colspan="3">No open requirement.</td></tr>'}</tbody></table>
      <h3 class="wf-group-label">OPFOR air defences</h3>${[...i.threats,...v].map(x=>`<article class="wf-ledger-entry red"><h3>${Ee(x.name)}</h3><p>${Ee(i.sectors[x.sector]?.name||"")} \xB7 reach ${x.range_km} km${x.event?" \xB7 until "+Se(x.until):""}</p></article>`).join("")}
      ${g.map(x=>`<article class="wf-ledger-entry red"><h3>Airspace closed \xB7 ${Ee(i.sectors[x].name)}</h3><p>ISR aircraft are turned away until ${Se(d.end)}. Satellites are unaffected.</p></article>`).join("")}
      <h3 class="wf-group-label">Counter-space</h3>${u.map(([x,y])=>`<article class="wf-ledger-entry red"><h3>${Ee(x.name)} unavailable</h3><p>${Ee(y.why)} \xB7 until ${Se(y.until)}</p></article>`).join("")}
      ${i.asat.map(x=>`<article class="wf-ledger-entry"><h3>${Ee(x.name)}</h3><p>${x.kind==="asat_laser"?"Dazzles optical satellites imaging nearby targets":"Jams radar satellites imaging nearby targets"} \xB7 base chance ${Ht(x.risk)} a pass</p></article>`).join("")}
      <h3 class="wf-group-label">Reporting channels</h3>${Er(i,wt(),t).map(x=>`<article class="wf-ledger-entry ${x.up?"":"red"}"><h3>${Ee(x.name)} \xB7 ${x.up?"UP":"DOWN until "+Se(x.until)}</h3><p>${Ee(x.up?x.desc:x.cause)}${x.delay?" Arrives "+x.delay/3600+" h after it leaves.":""}</p></article>`).join("")}`}else l=`<div class="wf-section-head"><div><small>WATCH LOG</small><h2>J2, White Cell and the cell's own traffic</h2></div></div>
      ${wt().events.filter(d=>d.t<=t).slice(-60).reverse().map(d=>`<article class="wf-ledger-entry ${Ee(d.side||"white")} ${Ee(d.severity||"")}"><div><time>${Se(d.t)}</time><span>${Ee(d.kind.replace(/_/g," "))}</span></div><h3>${Ee(d.title)}</h3><p>${Ee(d.detail)}</p>
        ${d.end?`<small>${t<d.end?"IN FORCE UNTIL":"ENDED"} ${Se(d.end)}</small>`:""}${d.pir?`<button data-pir="${Ee(d.pir)}">${Ee(d.pir)}</button>`:""}</article>`).join("")||'<p class="wf-empty">Nothing yet.</p>'}`;w.panelBody.innerHTML=l;for(let c of w.panelBody.querySelectorAll("details"))a.has(c.dataset.key)&&(c.open=!0);for(let c of w.panelBody.querySelectorAll("[data-thumb]"))Wo(i,c.dataset.thumb).then(d=>{d&&c.isConnected&&(c.src=d)});w.panelBody.scrollTop=r}function yM(n){let e=n.target.closest("button");if(!e||e.disabled)return;let t=e.dataset;t.report?Ca(t.report):t.pir?Pr(t.pir):t.sensor?kr(t.sensor):t.task?Gs(t.task):t.asset?Cp(t.asset):t.shot&&Ra(t.shot)}function Ji(n,e,t=""){us(),w.modalTrigger=document.activeElement;let i=w.modal=st("div","wf-modal-layer"),s=st("section","wf-modal "+t);s.setAttribute("role","dialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-label",n),i.append(s),s.innerHTML=`<header><div><small>${Ee(e)}</small><h2>${Ee(n)}</h2></div><button aria-label="Close dialog">${Nt("close")}</button></header>`;let r=s.querySelector("button");return r.onclick=us,i.addEventListener("click",a=>{a.target===i&&us()}),s.addEventListener("keydown",a=>{if(a.key!=="Tab"||a.defaultPrevented)return;let o=[...s.querySelectorAll('a[href],button:enabled,select:enabled,input:enabled,textarea:enabled,summary,[tabindex="0"]')].filter(d=>d.getClientRects().length),l=o[0],c=o.at(-1);a.shiftKey&&document.activeElement===l&&(a.preventDefault(),c.focus()),!a.shiftKey&&document.activeElement===c&&(a.preventDefault(),l.focus())}),w.shell.append(i),r.focus(),s}function us(){w&&(w.disposeHangar?.(),w.disposeHangar=null,w.modal?.remove(),w.modal=null,w.refreshModal=null,w.modalTrigger?.isConnected&&w.modalTrigger.focus({preventScroll:!0}),w.modalTrigger=null)}function wM(n,e){n.append(st("p","wf-notice","You are reviewing the past. Return to the latest time to task, collect or report.")),n.append(yt("Return to the present","Return to "+Se(w.highWater),()=>{dd(w.clock,w.highWater),rn(!0),e()},"wf-primary"))}function _M(n,e,t){if(ms()){an("Return to the latest time to task an aircraft.",!0);return}let i=$s(n),s=w.game.order(n,e,t,w.clock.t);if(!s.ok){an(`${i.name}: ${s.why}`,!0);return}Xo();let r=Jt(wt(),n,w.clock.t+61);an(`${i.name} tasked to ${e}${r.eta?" \xB7 on station "+Se(r.eta):""}`),w.selected=n,w.world?.focus(n,!1),w.cardId=null,cn(),rn(!0)}function MM(n){if(ms()){an("Return to the latest time to recall an aircraft.",!0);return}w.game.recall(n,w.clock.t),Xo(),an(`${$s(n).name} is returning to base`),cn(),rn(!0)}function vg(n,e){n.addEventListener("click",t=>{let i=t.target.closest("button");!i||i.disabled||(i.dataset.task&&i.dataset.profile?(_M(i.dataset.task,n.dataset.pir||i.closest("[data-pir]")?.dataset.pir,i.dataset.profile),e()):i.dataset.rtb?(MM(i.dataset.rtb),e()):i.dataset.sensor?kr(i.dataset.sensor,i.dataset.for):i.dataset.shot&&Ra(i.dataset.shot,{back:e}))})}function Pr(n){let e=w.clock.t,t=Ft(),i=Tn(wt(),n,e);if(!i||i.issued>e||w.camera||w.exploit||w.briefing)return;di();let s=Ji(`${i.id} \xB7 ${i.title}`,`PRIORITY ${i.priority} \xB7 ${i.sector_name.toUpperCase()} \xB7 LTIOV ${Se(i.deadline)}`,"wf-requirement"),r=st("div","wf-req-body");s.append(r);let a=()=>{let l=w.clock.t,c=Ei(t,w.game,n,l),d=c.pir,h=fg(d,l),f=Ap(t,w.game,d,l);r.dataset.pir=n,r.innerHTML=`<p class="wf-req-question">${Ee(d.question)}</p>
      <div class="wf-req-facts"><span>Asks you to <b>${Ee(d.level)}</b></span><span>Needs <b>${Ee(t.meta.res_tiers[d.min_res]||xn[d.min_res])}</b></span><span class="${l>=d.deadline?"late":""}"><b>${gg(d.deadline-l)}</b></span>
        <span>Status <b>${Ee(c.status)}</b></span></div>
      ${h.length?`<div class="wf-req-live">${h.map(p=>`<button class="wf-primary" data-sensor="${Ee(p.id)}" data-for="${Ee(d.id)}">${Nt("eye",16)} ${Ee(p.name)} has the target in reach: operate the sensor</button>`).join("")}</div>`:""}
      <h3 class="wf-group-label">Imagery held</h3><div class="wf-shots row">${c.shots.slice().reverse().map(p=>xg(p,l)).join("")||'<p class="wf-empty">None yet.</p>'}</div>
      <h3 class="wf-group-label">Aircraft \xB7 you task these</h3>${ms()?'<p class="wf-notice">You are reviewing the past. Return to the latest time to task an aircraft.</p>':""}<div class="tk-aircraft">${f.aircraft}</div>
      <h3 class="wf-group-label">Satellites \xB7 automatic: be on the sensor during the access</h3>${f.sats}
      <div class="wf-req-actions"><button class="wf-primary" data-open-report>${Nt("report",16)} ${c.latest?"Supplement the report":"Report on this requirement"}</button></div>`,r.querySelector("[data-open-report]").onclick=()=>Ca(n);for(let p of r.querySelectorAll("[data-thumb]"))Wo(t,p.dataset.thumb).then(m=>{m&&p.isConnected&&(p.src=m)});w.reqKey=[Math.floor(l/60),w.game.revision,w.game.log.shots.length].join()};vg(r,()=>{w.modal?.contains(r)?a():Pr(n)});let o=performance.now();w.refreshModal=()=>{let l=performance.now();w.clock.playing&&l-o>1500&&[Math.floor(w.clock.t/60),w.game.revision,w.game.log.shots.length].join()!==w.reqKey&&(o=l,a())},a()}function Gs(n){di();let e=Ft(),t=w.clock.t;if(!n){let o=Ji("Task an aircraft",Se(t)+" \xB7 CHOOSE AN AIRCRAFT","wf-dispatch");o.append(st("p","wf-explainer","Aircraft go where you send them and stay until you recall them, they are turned away, or OPFOR engages them. Satellites are not tasked: their orbits are automatic."));let l=st("div","wf-flight-list");o.append(l);for(let c of e.assets.filter(Ut)){let d=Jt(wt(),c.id,t),h=yt("Task "+c.name,`${Ns(c,48)}<div><strong>${Ee(c.name)}</strong> <span>${Ee(c.roster.class)}</span><small>${Ee(Ir(c))} \xB7 ${Object.values(c.profiles).map(f=>f.label).join(" / ")}</small></div>
        <div><b>${Ee(Yo(c,t))}</b><small>${Ee(c.home.name)}</small></div><em><span>${d.airborne?"Retask":"Task"}</span>${Nt("arrow",15)}</em>`,()=>Gs(c.id));h.disabled=d.lost,l.append(h)}return}let i=$s(n),s=Ji(`${i.name} \xB7 ${Ir(i)}`,"TASK THIS AIRCRAFT \xB7 "+Se(t),"wf-requirement");if(s.append(st("p","wf-explainer",Ee(i.quality_note||i.description||""))),ms()){wM(s,()=>Gs(n));return}let r=st("div","wf-req-body");s.append(r);let a=()=>{let o=w.clock.t,l=Vd(o).sort((c,d)=>c.priority-d.priority||c.deadline-d.deadline);r.innerHTML=l.map(c=>`<section data-pir="${Ee(c.id)}"><h3 class="wf-group-label"><span class="wf-priority p${c.priority}">P${c.priority}</span> ${Ee(c.id)} \xB7 ${Ee(c.title)} \xB7 LTIOV ${Se(c.deadline)}</h3>
      <p class="wf-req-question small">${Ee(c.question)}</p>${Ap(e,w.game,c,o,n).aircraft}</section>`).join("")||'<p class="wf-empty">No requirement is open.</p>'};vg(r,()=>{w.modal?.contains(r)&&a()}),a()}function bg(n){di();let e=Ft(),t=w.clock.t,i=Ji("Operate a sensor",Se(t)+" \xB7 COLLECTORS","wf-camera-menu");i.append(st("p","wf-explainer","Open a collector to see what its sensor sees. A target is in reach while a satellite is in access or an aircraft is on station."));for(let[s,r]of[["Aircraft",e.assets.filter(Ut)],["Satellites \xB7 automatic orbits",e.satellites.filter(In)]]){i.append(st("h3","wf-group-label",s));let a=st("div","wf-cams");i.append(a);for(let o of r){let l=Sa(e,wt(),o,t),c=Ut(o)&&Jt(wt(),o.id,t).lost,d=st("div","wf-camera-row"),h=yt("Open "+o.name,`<div class="wf-cam-id">${kp(o,Ut(o)?34:20)}<div><b>${Ee(o.name)}</b><small>${Ee(Yo(o,t))}</small></div></div>
        <div class="wf-cam-meta"><span>${Ee(Ir(o))} \xB7 ${Ut(o)?Object.values(o.profiles).map(f=>f.mode).join(" + "):o.sensor}</span><span class="${l.length?"in-range":""}">${l.length?l.map(f=>f.pir.id).join(", ")+" in reach":"Nothing in reach"}</span></div>`,()=>kr(o.id,n));h.disabled=c,d.append(h),a.append(d)}}}function $d(n){for(let e of w.shell.querySelectorAll(".wf-header,.wf-space,.wf-timeline"))e.inert=n}function Vs(){$d(!1),w.camera?.dispose(),w.camera=null,w.cameraId=null,rn(!0)}function kr(n,e){let t=$s(n);if(!t||w.camera||w.exploit||w.briefing)return;if(ms()){an("Return to the latest time to operate a sensor.",!0);return}if(Ut(t)){let s=Jt(wt(),n,w.clock.t);if(s.lost){an(`${t.name} was shot down.`,!0);return}if(!s.airborne){Gs(n);return}}us(),di(),w.selected=n,w.world?.focus(n,!1),w.cardId=null,$d(!0),w.cameraId=n,w.toast.classList.add("hidden");let i=w;try{w.camera=j0(w.shell,{world:Ft(),game:w.game,clock:w.clock},t,{preferred:e,renderEarth:i.world?.renderCameraEarth,onExit:Vs,canRecord:()=>!ms(),onTask:Ut(t)?()=>{Vs(),Gs(n)}:void 0,onSource:s=>{Vs(),bg(s)},onPlayback:cn,onNotice:(s,r)=>an(s,r),onShutter:s=>{w===i&&(i.sound.shutter?.(),w.cues=null,cn(),jn(s,w.clock.t)?an(`${s.id} saved \xB7 ${s.pir}`,!1,["Exploit it now",()=>{Vs(),Ra(s.id)}]):an(`${s.id} ordered \xB7 the vendor delivers it at ${Se(s.availableAt)}`))}})}catch(s){console.error("Sensor unavailable",s),Vs(),an("The sensor view needs WebGL. Enable it to operate a sensor.",!0)}}async function Ra(n,{back:e}={}){if(w.exploit||w.camera)return;let t=w,i=Ft(),s=w.game.log.shots.find(l=>l.id===n);if(!s||!jn(s,w.clock.t)){an("That image has not been delivered yet.",!0);return}let r=await xp(i,n);if(w!==t||w.exploit)return;if(!r){an(`The picture for ${n} is not in this browser's library. Its record and your findings are kept.`,!0);return}us(),di(),$d(!0),w.toast.classList.add("hidden");let a=()=>{$d(!1),w.exploit=null,rn(!0)},o=Si(w.game,w.clock.t,s.pir).filter(l=>l.id!==n&&jn(l,w.clock.t));w.exploit=J0(w.shell,{world:i,game:w.game,shot:s,url:r.url,clock:w.clock,readOnly:!1,compare:o,loadImage:l=>xp(i,l),onPlayback:cn,onSaved:l=>{w.game.updateShot(n,{finding:l}),w.panelSignature=null},onClose:()=>{a(),e?.()},onReport:()=>{a(),Ca(s.pir,n)}})}function Ca(n,e){if(w.camera||w.exploit)return;di();let t=Tn(wt(),n,w.clock.t);if(!t)return;let i=Ji(`Report \xB7 ${t.id} \xB7 ${t.title}`,"IMAGERY INTERPRETATION REPORT","wf-report"),s=st("div");i.append(s),tg(s,{world:Ft(),game:w.game,pirId:n,clock:w.clock,isReplay:ms,cite:e,onOpenShot:r=>Ra(r,{back:()=>Ca(n)}),onClose:us,onFiled:r=>{Xo(),w.sitesKey=null,cn(),us(),rn(!0);let a=r.report;an(a.action==="ESCALATE"?`${n}: LTIOV extended to ${Se(r.deadline)}`:a.action==="WITHHOLD"?`${n}: decision to withhold recorded`:a.delivery.status!=="delivered"?`${a.id} did NOT go out: the channel is down. File again on another channel.`:a.delivery.at>w.clock.t?`${a.id} is with the courier \xB7 arrives ${Se(a.delivery.at)}`:`${a.id} delivered to the JIOC`,a.delivery?.status&&a.delivery.status!=="delivered"&&a.action!=="WITHHOLD")}})}function Np(){if(w.camera||w.exploit)return;cn(),di();let n=w.highWater,e=Ft(),t=n>=e.duration,i=Ji(t?"End of watch \xB7 outbrief":"Watch summary",Se(n)+(t?" \xB7 THE COMMANDER DECIDES":" \xB7 THE WATCH IS STILL RUNNING"),"wf-outbrief");i.append(st("div","wf-outbrief-body",Tp(e,w.game,n)));let s=st("div","wf-req-actions");i.append(s),t&&s.append(yt("Save the outbrief","Save the outbrief (HTML)",()=>rg(e,w.game,n),"wf-primary")),w.api.local&&s.append(yt("Start a new exercise","NEW EXERCISE",SM))}function SM(){let n=Ft(),e=Ji("Start a new exercise?","NEW EXERCISE");if(w.api.fixed){e.append(st("p","wf-panel-intro","This replaces the current watch and replays this exercise from D1 0000Z. This file carries one exercise; run the local application to draw a different seed.")),e.append(yt("Replace this watch","START THE WATCH AGAIN",()=>{w.pendingReset=!0,w.api.setValue({type:"reset",nonce:Uo()})},"wf-primary"));return}e.append(st("p","wf-panel-intro","This replaces the current watch. A new seed draws different requirements, ground truth, weather and White Cell events."));let t=st("div","wf-new",`<label>Seed <input type="number" min="1" max="2147483646" value="${(n.seed+1)%2147483647}"></label>
    <label class="wf-toggle"><span>Heavy requirement load: eight requirements, forcing triage</span><input type="checkbox" ${n.meta.load==="heavy"?"checked":""}></label>`);e.append(t,yt("Replace this exercise","START THE NEW WATCH",()=>{w.pendingReset=!0,w.api.setValue({type:"reset",seed:Gt(Math.round(+t.querySelector("input").value)||1,1,2147483646),load:t.querySelector("[type=checkbox]").checked?"heavy":"standard",nonce:Uo()})},"wf-primary"))}function EM(){di();let n=Ji("Blue hangar","AIRCRAFT  /  ARTWORK");w.disposeHangar=Ym(n,Ft())}function dg(){let n=Ft(),e=Ji("About this exercise","DATA & SIMULATION"),t=st("div","wf-source-body");if(e.append(t),t.innerHTML=`<p class="wf-panel-intro">Build DB4C8D2C \xB7 seed ${n.seed} \xB7 ${Ee(n.meta.load)} load \xB7 weather pattern: ${Ee(n.meta.weather_pattern)}</p>
    <p>${Ee(n.meta.source)}</p>
    <h3>What is simulated</h3><p>The clock runs one 24-hour day in four six-hour reporting periods. Satellite paths replay public orbital elements with SGP4; a satellite can image a target only while it is above its minimum elevation, and its ground sample distance worsens off nadir.
      Aircraft fly great-circle routes at their cruise speeds and hold where you send them. Weather is one seeded cloud field: the map, the METOC table and every image look through the same clouds.
      Each image is rendered from a hidden scene of what is really at the target, at the sensor's resolution, look angle, sun and cloud, with any laser dazzle, radar jamming or camouflage OPFOR has applied. All imagery is computer-generated.</p>
    <h3>The Red Cell and the White Cell</h3><p>A rule-based OPFOR commander acts at the start of each period on what it could observe: public orbits, the aircraft its radars detected, the channels your reports moved on. The White Cell injects friction and support from a seeded draw. Neither sees your reports' content. Their decisions are revealed in the outbrief.</p>
    <h3>Scoring</h3><p>Reports are scored against ICD 203 and ICD 206 tradecraft and against collection-management doctrine: a report is judged against what the imagery it cites can support, not against ground truth you could not have seen.</p>
    <h3>Assumptions</h3><ul>${(n.meta.assumptions||[]).map(i=>`<li>${Ee(i)}</li>`).join("")}</ul>
    <h3>Orbital data</h3><p>${Ee(n.epoch?.slice(0,10))} UTC \xB7 ${n.satellites.length} satellites \xB7 ${Ee(n.meta.orbit_source||"Skyfield / SGP4")}</p>
    <div class="wf-provenance">${n.satellites.map(i=>`<article><b>${Ee(i.name)}</b><span>NORAD ${Ee(i.provenance?.catnr||i.provenance?.norad||"\u2014")} \xB7 ${Ee(i.sensor)} \xB7 ${i.national?"national tasking":"commercial order"}</span><small>${Ee(i.type||"")}<br>${Ee(i.quality_note||"")}</small></article>`).join("")}</div>
    <div class="wf-source-links"></div>`,document.getElementById("credits")){let i=st("a","","Image credits and software licenses");i.href="#credits",t.querySelector(".wf-source-links").prepend(i)}}function TM(){let n=Ji("Map layers and clock holds","SETTINGS"),e=st("div","wf-layer-settings");n.append(e);for(let[r,a]of[["threats","OPFOR air defences and closures"],["counterspace","Laser and jammer sites"],["coverage","Collector reach"],["weather","Weather"],["orbits","Satellite orbits"],["trails","Movement trails"],["labels","Labels"]]){let o=st("label","wf-toggle",`<span>${a}</span><input type="checkbox" ${w.options[r]?"checked":""}>`);o.querySelector("input").onchange=l=>{w.options[r]=l.target.checked,w.sitesKey=null},e.append(o)}let t=st("label","wf-quality",'<span>HOLD THE CLOCK WHEN A SATELLITE REACHES A TARGET</span><select><option value="all">Every open requirement</option><option value="p1">Priority one requirements only</option><option value="off">Never: I will watch the schedule</option></select>');t.querySelector("select").value=w.hold.passes,t.querySelector("select").onchange=r=>{w.hold.passes=r.target.value},e.append(t);let i=st("label","wf-toggle",`<span>Hold the clock for J2, White Cell and aircraft events</span><input type="checkbox" ${w.hold.events?"checked":""}>`);i.querySelector("input").onchange=r=>{w.hold.events=r.target.checked},e.append(i);let s=st("label","wf-quality",'<span>RENDER QUALITY</span><select><option value="high">High</option><option value="balanced">Balanced \xB7 lower resolution</option></select>');s.querySelector("select").value=w.options.quality,s.querySelector("select").onchange=r=>{w.options.quality=r.target.value},e.append(s)}function yg(n=!1){w.camera||w.exploit||(n||cn(),w.firstBriefing=n,w.disposeBriefing?.(),w.briefing=!0,di(),us(),w.disposeBriefing=Qm(w.shell,{onLaunch:Ip,onSkip:Ip,world:Ft()}))}function Ip(){w?.briefing&&(w.disposeBriefing?.(),w.disposeBriefing=null,w.briefing=!1,w.firstBriefing&&(w.firstBriefing=!1,w.raf=requestAnimationFrame(Op),Gd("theatre"),Aa("requirements"),w.alert={tone:"amber",t:0,key:"start",title:"The watch is yours",detail:"The clock is held at D1 0000Z. Read the requirements, task your aircraft, then press play. The clock stops when a satellite reaches a target.",actions:[["Task an aircraft",()=>Gs()]]},w.api.setValue({type:"continuous_briefed",nonce:Uo()}),rn(!0)))}function Op(n){if(!w)return;w.raf=requestAnimationFrame(Op);let e=w.clock.playing,t=w.clock.t,i=Ft().duration||86400,s=w.clock.tick(n);if(e&&w.clock.rate>0&&s>t&&s>w.highWater){let r=pg().find(a=>a.t>=t&&a.t<=s&&!w.raised.has(a.key)&&ug(a));r&&(w.clock.seek(r.t),w.clock.pause(),s=r.t,mg(r),cn())}if(w.highWater=Math.max(w.highWater,s),s<i?w.endPending=!1:e&&w.clock.rate>0&&(w.camera&&Vs(),w.endPending=!0,cn()),w.endPending&&!w.exploit&&!w.modal&&!w.briefing&&(w.endPending=!1,Np()),w.camera&&Ut($s(w.cameraId))&&!Jt(wt(),w.cameraId,s).airborne&&(Vs(),an("The aircraft is no longer airborne.")),!w.briefing&&!w.exploit&&!w.disposeHangar)if(w.camera)try{w.camera.update(n)}catch(r){Vs(),console.error(r),an("Unable to render the sensor view.",!0)}else w.world?.update(s,hg());n-w.lastUI>200&&(w.sound.update(s,wt().events,["director","surface","focus"].includes(w.view),w.clock.playing),rn(),w.lastUI=n),n-w.lastCheckpoint>1e4&&!w.firstBriefing&&(cn(),w.lastCheckpoint=n)}function cn(){if(!w)return;w.highWater=Math.max(w.highWater,w.clock.t);let n=[w.clock.t,w.highWater,w.clock.rate,w.clock.playing].join();n!==w.saved&&(w.saved=n,w.api.setValue({type:"checkpoint",t:w.clock.t,high_water:w.highWater,rate:w.clock.rate,playing:!1,nonce:Uo()}))}function rn(n=!1){if(w.refreshModal?.(),w.exploit?.updateTime?.(),!w.clockEl)return;let e=w.clock.t,t=Ft(),i=t.duration||86400,s=t.meta.period_seconds,r=li(t,e);w.clockEl.textContent=Os(e);let a=new Date(Date.parse(t.epoch)+e*1e3);w.dateEl.textContent=(Number.isFinite(+a)?a.toISOString().slice(0,10)+" \xB7 ":"")+Se(e);let o=Vm(w.clock,w.highWater,i),l=w.clock.playing?"Pause":"Play";w.playButton.innerHTML=Nt(w.clock.playing?"pause":"play",23),w.playButton.title=l,w.playButton.setAttribute("aria-label",l),w.modeEl.textContent=o,w.modeEl.nextElementSibling.textContent=`Reporting period ${r+1} of ${t.meta.periods} \xB7 next at ${Se(Math.min(i,(r+1)*s)).slice(3)}`,w.latestButton.hidden=!ms(),w.rateButtons.forEach(([h,f])=>{let p=Math.abs(w.clock.rate)===h;f.classList.toggle("active",p),f.setAttribute("aria-pressed",String(p))}),w.scrub.value=Math.floor(e),w.scrub.setAttribute("aria-valuetext",Os(e)+" UTC \xB7 "+o),w.scrub.style.setProperty("--progress",`${100*e/i}%`),w.scrub.style.setProperty("--latest",`${100*w.highWater/i}%`);let c=Xi(wt(),e).map(h=>Ei(t,w.game,h.id,e));w.pirCount.textContent=c.filter(h=>h.status==="open").length,w.imageCount.textContent=Si(w.game,e).filter(h=>jn(h,e)&&!h.finding).length||"",w.overview.querySelector("[data-period]").textContent=`PERIOD ${r+1} OF ${t.meta.periods} \xB7 ${t.meta.weather_pattern.toUpperCase()}`;let d=wt().events.filter(h=>h.t<=e);w.feed.innerHTML=d.slice(-2).reverse().map(h=>`<div class="wf-feed-item"><span class="wf-event-dot ${Ee(h.side||"white")}"></span><time>${Se(h.t).slice(3)}</time><span>${Ee(h.title)}</span></div>`).join(""),(n||w.lastEventCount!==d.length)&&(w.lastEventCount=d.length,w.eventTicks.innerHTML=d.filter(h=>h.kind!=="metoc").map(h=>`<i title="${Ee(h.title)}" class="${Ee(h.side||"white")}" style="left:${Gt(100*h.t/i,0,100)}%"></i>`).join(""),w.periodBands.innerHTML=Array.from({length:t.meta.periods},(h,f)=>`<i style="left:${100*f*s/i}%;width:${100*s/i}%"><b>P${f+1}</b></i>`).join("")),Lp(),qd(),Dp(n)}function AM(){if(w.camera||w.exploit||w.briefing)return;ms()&&dd(w.clock,w.highWater);let n=Ft().duration||86400,e=w.highWater,t=pg().find(i=>i.t>=e&&!w.raised.has(i.key)&&ug(i));w.clock.pause(),w.clock.seek(t?t.t:n),w.highWater=w.clock.t,t?mg(t):(w.alert=null,w.endPending=!0),cn(),rn(!0)}function Pp(){Cf(w.clock),w.clock.playing&&w.alert&&!w.alert.until&&Bd(),rn(!0),cn()}function an(n,e=!1,t){w.toast.textContent=n,w.toast.className="wf-toast"+(e?" error":""),t&&w.toast.append(yt(t[0],Ee(t[0]),()=>{w.toast.classList.add("hidden"),t[1]()})),clearTimeout(w.toastTimer),w.toastTimer=setTimeout(()=>{w&&w.toast.classList.add("hidden")},e?9e3:t?8e3:4500)}function RM(n){if(!w||w.camera||w.exploit||w.briefing||n.defaultPrevented)return;let e=/^(INPUT|TEXTAREA|SELECT)$/.test(n.target.tagName)||n.target.isContentEditable;if(n.key.toLowerCase()==="p"&&!n.altKey&&!n.metaKey&&!n.ctrlKey&&!e){n.preventDefault(),n.repeat||Pp();return}if(n.key==="Escape"){w.modal?us():(di(),w.options.cinematic=!1,w.shell.classList.remove("cinematic"));return}w.modal||e||/^(BUTTON|SUMMARY)$/.test(n.target.tagName)||(n.code==="Space"&&(n.preventDefault(),n.repeat||Pp()),n.key==="ArrowLeft"&&(w.clock.seek(w.clock.t-300),rn(!0)),n.key==="ArrowRight"&&(w.clock.seek(Math.min(w.clock.t+300,w.highWater)),rn(!0)))}function wg(){w&&(cancelAnimationFrame(w.raf),clearTimeout(w.toastTimer),w.disposeBriefing?.(),w.disposeHangar?.(),w.camera?.dispose(),w.exploit?.(),window.removeEventListener("pagehide",w.saveOnExit),window.removeEventListener("keydown",w.keyHandler),document.removeEventListener("visibilitychange",w.visibilityHandler),w.sound.destroy(),w.world?.destroy(),w.root.replaceChildren(),w=null)}Hd.views.continuous={render:gM,destroy:wg};})();
/*! For license information please see continuous.js.LEGAL.txt */

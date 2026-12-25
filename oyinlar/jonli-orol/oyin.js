import * as T from 'three';
import {OrbitControls} from './kutubxona/OrbitControls.js';
import {RoundedBoxGeometry} from './kutubxona/RoundedBoxGeometry.js';
import {mergeGeometries} from './kutubxona/BufferGeometryUtils.js';
const $=id=>document.getElementById(id),PI=Math.PI,{sin,cos,abs,min,max,hypot,floor,atan2,random}=Math;
const N=20,HALF=10,SEA=-.95,phone=min(innerWidth,innerHeight)<700;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let rnd=rng(5);function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=(a,b)=>a+rnd()*(b-a),pick=a=>a[floor(rnd()*a.length)],V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,key=(x,z)=>x+','+z;
const tick=()=>new Promise(r=>setTimeout(r));

/* ================= terrain shape ================= */
const h2=(x,z)=>{const n=sin(x*127.1+z*311.7)*43758.5453;return n-floor(n)};
const vn=(x,z)=>{const i=floor(x),j=floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v)};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+5,z*2.1)*.28+vn(x*4.3,z*4.3+9)*.17;
const rimR=a=>8.7+.8*sin(2*a+.6)+.45*sin(3*a+2)+.3*sin(5*a)+.18*sin(9*a+1);
const seaRocks=[[-9.9,4.6,.9],[-10.8,2.9,.5],[10.6,-5.2,.8],[.4,10.4,.65],[8.4,7.6,.95],[9.5,6.7,.45],[-7.2,-9.6,.7]];
const dIsl=(x,z)=>rimR(atan2(z,x))-hypot(x,z)+(fbm(x*.9,z*.9)-.5)*1.1;
const flow=new T.CatmullRomCurve3([[5.3,-5.4],[4.7,-3.4],[4.3,-1.3],[3.5,.8],[4.1,3],[3.4,5],[3.8,7],[4.3,9.6]].map(p=>V3(p[0],0,p[1])));
const FP=flow.getSpacedPoints(180);
function dFlow(x,z){let b=1e9;if(x<2||x>7)return 9;for(const p of FP){const d=(p.x-x)**2+(p.z-z)**2;if(d<b)b=d}return Math.sqrt(b)}
function H0(x,z){const d=dIsl(x,z);let da=abs(atan2(z,x)-.22);const b=ss(.55,.1,da),n=fbm(x*1.3+7,z*1.3);
 const fl=-1.75-max(0,-d-.5)*.36,t=ss(-.6-2.4*b,.14+1.5*b,d);let h=fl*(1-t)+(n-.5)*.09*t;
 const land=ss(-.35,.25,d),e=(1-hypot((x-.4)/6.2,(z+4.4)/3.5))*3.5+(n-.5)*.9;
 let up=1.25*ss(-.22,.3,e);const k=1.8-hypot(x+4.6,z+4.8)+(n-.5)*.5;let kn=.95*ss(-.25,.3,k);
 const w=ss(1.15,.65,abs(x+.3))*ss(1.7,1.2,z)*ss(-2.6,-1.9,z);up=mix(up,1.25*min(1,max(0,(1.2-z)/2.7)),w);
 const w2=ss(1,.55,abs(z+4.4))*ss(-1.9,-2.3,x)*ss(-4.9,-4.4,x);kn=mix(kn,.95*min(1,max(0,(-2.2-x)/1.9)),w2);
 h+=(up+kn)*land;return h}
const TS=30,TG=phone?200:240,TN=TG+1,HT=new Float32Array(TN*TN),DT=new Float32Array(TN*TN);
for(let j=0;j<TN;j++)for(let i=0;i<TN;i++){const x=i/TG*TS-15,z=j/TG*TS-15,q=dFlow(x,z);let d=dIsl(x,z);
 HT[j*TN+i]=H0(x,z)-.4*ss(.8,.3,q)*ss(-.9,-.2,d);for(const[a,b,r]of seaRocks)d=max(d,r*1.05-hypot(x-a,z-b));DT[j*TN+i]=d}
function hAt(x,z){const u=min(TG-.001,max(0,(x+15)/TS*TG)),v=min(TG-.001,max(0,(z+15)/TS*TG)),i=floor(u),j=floor(v),a=u-i,b=v-j,k=j*TN+i;return mix(mix(HT[k],HT[k+1],a),mix(HT[k+TN],HT[k+TN+1],a),b)}
const slopeAt=(x,z)=>hypot(hAt(x+.12,z)-hAt(x-.12,z),hAt(x,z+.12)-hAt(x,z-.12))/.24;
const cells=[];for(let z=0;z<N;z++)for(let x=0;x<N;x++){const X=x-HALF+.5,Z=z-HALF+.5;let lo=9,hi=-9;for(const a of[-.42,0,.42])for(const b of[-.42,0,.42]){const h=hAt(X+a,Z+b);lo=min(lo,h);hi=max(hi,h)}
 cells.push({X,Z,y:hAt(X,Z),lo,rel:hi-lo,q:dFlow(X,Z),d:dIsl(X,Z)})}
const cell=(x,z)=>x<0||z<0||x>=N||z>=N?null:cells[z*N+x];

/* ================= renderer ================= */
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=true;
$('stage').appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,1,260);
const controls=new OrbitControls(camera,renderer.domElement);
Object.assign(controls,{enableDamping:true,enablePan:false,minPolarAngle:.35,maxPolarAngle:1.42,minDistance:4.5,maxDistance:60,autoRotateSpeed:.45});
controls.target.set(0,.1,0);

/* ================= textures ================= */
function dataTex(arr,s,o={}){const t=new T.DataTexture(arr,s,o.h||s,o.f||T.RGBAFormat,o.t||T.UnsignedByteType);t.wrapS=t.wrapT=o.w||T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=o.m===false?T.LinearFilter:T.LinearMipmapLinearFilter;t.generateMipmaps=o.m!==false;t.anisotropy=o.m===false?1:4;t.needsUpdate=true;return t}
const noiseTex=(()=>{const S=256,d=new Uint8Array(S*S*4),lat=(f,sd)=>{const g=new Float32Array(f*f).map(()=>random());return(x,y)=>{x*=f/S;y*=f/S;const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const G=(a,b)=>g[(b%f)*f+a%f];return mix(mix(G(i,j),G(i+1,j),u),mix(G(i,j+1),G(i+1,j+1),u),v)}};
 const o=[4,8,16,32,64,128].map(f=>lat(f)),pts=Array.from({length:70},()=>[random()*S,random()*S]);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=o.map(f=>f(x,y)),k=(y*S+x)*4;let a=1e9,b=1e9;for(const[p,q]of pts){let dx=abs(p-x+(n[3]-.5)*9),dy=abs(q-y+(n[2]-.5)*9);dx=min(dx,S-dx);dy=min(dy,S-dy);const l=dx*dx+dy*dy;if(l<a){b=a;a=l}else if(l<b)b=l}
  d[k]=255*(n[0]*.42+n[1]*.28+n[2]*.18+n[3]*.12);d[k+1]=255*(n[2]*.4+n[3]*.34+n[4]*.22+n[5]*.04);d[k+2]=255*min(1,(Math.sqrt(b)-Math.sqrt(a))/12);d[k+3]=255*random()}
 return dataTex(d,S)})();
const waveTex=(()=>{const S=256,d=new Uint8Array(S*S*4),W=[];for(let i=0;i<46;i++){const a=(random()+random()-1)*1.7+.6,k=2+random()**1.7*24,kx=Math.round(cos(a)*k),ky=Math.round(sin(a)*k),l=hypot(kx,ky)||1;W.push([kx,ky,random()*7,1/l**.75])}
 const X=new Float32Array(S*S),Y=new Float32Array(S*S);let m=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++){let a=0,b=0;for(const[u,v,p,q]of W){const c=cos((u*x+v*y)/S*2*PI+p)*q;a+=c*u;b+=c*v}X[y*S+x]=a;Y[y*S+x]=b;m=max(m,abs(a),abs(b))}
 for(let i=0;i<S*S;i++){d[i*4]=127.5+127*X[i]/m;d[i*4+1]=127.5+127*Y[i]/m;d[i*4+2]=255;d[i*4+3]=255}return dataTex(d,S)})();
const hgtTex=(()=>{const d=new Uint16Array(TN*TN*2);for(let i=0;i<TN*TN;i++){d[i*2]=T.DataUtils.toHalfFloat(HT[i]);d[i*2+1]=T.DataUtils.toHalfFloat(DT[i])}return dataTex(d,TN,{f:T.RGFormat,t:T.HalfFloatType,w:T.ClampToEdgeWrapping,m:false})})();
const maskArr=new Uint8Array(N*N*4),maskTex=dataTex(maskArr,N,{w:T.ClampToEdgeWrapping,m:false});
const LS=96,lightArr=new Uint8Array(LS*LS*4),lightTex=dataTex(lightArr,LS,{w:T.ClampToEdgeWrapping,m:false});
/* twig card: colour everywhere, shape only in alpha */
const twigTex=(()=>{const S=128,mk=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c.getContext('2d',{willReadFrequently:true})},C=mk(),A=mk();C.fillStyle='#8b8b8b';C.fillRect(0,0,S,S);A.fillStyle='#000';A.fillRect(0,0,S,S);
 A.strokeStyle='#fff';A.lineWidth=2.5;A.beginPath();A.moveTo(64,126);A.quadraticCurveTo(58,70,66,24);A.stroke();
 const L=[];for(let i=0;i<7;i++){const y=112-i*13;L.push([62,y,-1.05+i*.05],[64,y-6,1.05-i*.05])}L.push([65,30,0]);
 for(const[x,y,a]of L){const l=33+random()*8,w=10.5+random()*3,g=150+random()*90;for(const c of[C,A]){c.save();c.translate(x,y);c.rotate(a+(random()-.5)*.3);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.3,-w*.8,-l*.75,0,-l);c.bezierCurveTo(w*.8,-l*.75,w,-l*.3,0,0);
   if(c===A){c.fillStyle='#fff';c.fill()}else{const gr=c.createLinearGradient(-w,0,w,0);gr.addColorStop(0,`rgb(${g},${g},${g})`);gr.addColorStop(.49,`rgb(${g-22},${g-22},${g-22})`);gr.addColorStop(.52,`rgb(${g-62},${g-62},${g-62})`);gr.addColorStop(1,`rgb(${g-40},${g-40},${g-40})`);c.fillStyle=gr;c.fill()}c.restore()}}
 const p=C.getImageData(0,0,S,S).data,q=A.getImageData(0,0,S,S).data,o=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const s=(y*S+x)*4,t=((S-1-y)*S+x)*4;o[t]=o[t+1]=o[t+2]=p[s];o[t+3]=q[s]}
 return dataTex(o,S,{w:T.ClampToEdgeWrapping})})();
const puffTex=(()=>{const S=64,d=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/32-1,v=y/32-1,r=hypot(u,v)+(fbm(x*.12,y*.12)-.5)*.5,k=(y*S+x)*4;d[k]=d[k+1]=d[k+2]=205+50*max(0,min(1,.5+v*.6-u*.3));d[k+3]=255*ss(.9,.1,r)}return dataTex(d,S,{w:T.ClampToEdgeWrapping})})();
const dotTex=(()=>{const S=64,d=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const r=hypot(x/31.5-1,y/31.5-1),k=(y*S+x)*4,a=max(0,1-r);d[k]=d[k+1]=d[k+2]=255;d[k+3]=255*a*a*a}return dataTex(d,S,{w:T.ClampToEdgeWrapping})})();

/* ================= shared shading ================= */
const U={uTime:{value:0},uWind:{value:1},uNoi:{value:noiseTex},uMask:{value:maskTex},uLight:{value:lightTex},uHgt:{value:hgtTex},uLamp:{value:1},uGlow:{value:1},uSunD:{value:V3(0,1,0)},uSunC:{value:V3(1,1,1)},uTop:{value:V3()},uHor:{value:V3()},uStar:{value:0}};
const UD='uniform float uTime,uWind,uLamp,uGlow;uniform sampler2D uNoi,uMask,uLight,uHgt;uniform vec3 uSunD,uSunC;varying vec3 vWP;varying vec3 vNW;\n';
const BUMP=`vec3 bmp(vec3 n,float h,float s){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-s*g);}\n`;
function patch(mat,k,p){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
 s.vertexShader=UD+(p.vp||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(p.v||'')+`
 vec4 w_=vec4(transformed,1.);vec3 n_=objectNormal;
 #ifdef USE_INSTANCING
 w_=instanceMatrix*w_;n_=mat3(instanceMatrix)*n_;
 #endif
 vWP=(modelMatrix*w_).xyz;vNW=normalize(mat3(modelMatrix)*n_);`);
 s.fragmentShader=UD+(p.fp||'')+'\n'+s.fragmentShader.replace('void main() {',BUMP+'void main() {')
  .replace('#include <color_fragment>','#include <color_fragment>\n'+(p.c||''))
  .replace('#include <alphatest_fragment>',p.a||'#include <alphatest_fragment>')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(p.r||''))
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(p.m||''))
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(p.n||''))
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*texture2D(uLight,(vWP.xz+12.)/24.).rgb*uLamp;\n'+(p.e||''))};
 mat.customProgramCacheKey=()=>k;return mat}

/* ================= terrain mesh ================= */
const terrMat=patch(new T.MeshStandardMaterial({roughness:.95}),'terr',{
 c:`vec3 P=vWP;vec3 W=pow(abs(vNW),vec3(3.));W/=W.x+W.y+W.z;
 vec4 n1=texture2D(uNoi,P.xz*.045),n2=texture2D(uNoi,P.xz*.21),n3=texture2D(uNoi,P.xz*.9);
 vec4 r1=texture2D(uNoi,P.zy*vec2(.16,.2))*W.x+texture2D(uNoi,P.xy*vec2(.16,.2))*W.z+texture2D(uNoi,P.xz*.18)*W.y;
 vec4 r2=texture2D(uNoi,P.zy*.7)*W.x+texture2D(uNoi,P.xy*.7)*W.z+texture2D(uNoi,P.xz*.7)*W.y;
 float strat=texture2D(uNoi,vec2(P.y*.5+r1.r*.22,.3)).g;
 vec3 rock=mix(vec3(.13,.11,.09),vec3(.46,.4,.32),r1.r*.45+strat*.45+r2.g*.25);rock*=.5+.5*smoothstep(.02,.3,r1.b);rock*=.7+.5*r2.g;
 vec3 grass=mix(vec3(.05,.095,.018),vec3(.14,.19,.035),n1.r*1.15);grass=mix(grass,vec3(.24,.21,.06),smoothstep(.55,.8,n2.r)*.55);grass*=.65+.7*n3.g;
 vec3 dirt=mix(vec3(.2,.13,.075),vec3(.4,.29,.18),n2.g*.6+n3.g*.5);vec3 sand=mix(vec3(.42,.33,.21),vec3(.62,.51,.35),n3.g);
 vec2 mk=texture2D(uMask,(P.xz+10.)/20.).rg;
 float path=smoothstep(.34,.62,mk.r+(n2.g-.5)*.65+(n3.r-.5)*.2);
 float gr=smoothstep(.66,.84,vNW.y+(r2.g-.5)*.22);float lowl=smoothstep(-.12,-.3,P.y+(n2.r-.5)*.2);
 vec3 al=mix(rock,grass,gr);al=mix(al,sand,lowl*smoothstep(.55,.75,vNW.y));al=mix(al,dirt,path*gr);
 al=mix(al,vec3(.07,.1,.02),(1.-gr)*smoothstep(.56,.7,n2.r+vNW.y*.25)*smoothstep(-.7,-.2,P.y)*.75);
 float wet=smoothstep(-.6,-.92,P.y+(n2.r-.5)*.25);al*=mix(1.,.42,wet);
 float dep=max(0.,-.95-P.y);if(dep>0.){vec2 cq=P.xz*.16;float ca=min(texture2D(uNoi,cq+uTime*.012).b,texture2D(uNoi,cq*1.3-uTime*.015).b);al=mix(vec3(.3,.3,.2)*(.6+.7*n2.g),al,.35)*(1.+1.6*pow(1.-ca,6.)*exp(-dep*.7));al*=exp(-dep*vec3(1.1,.28,.3));}
 diffuseColor.rgb=al;float bh=mix(r1.b*.5+r2.g*.7+strat*.5,n3.g*.5+n2.g*.4,gr);`,
 r:'roughnessFactor=mix(.95,.3,wet);',n:'normal=bmp(normal,bh,mix(.22,.05,gr));'});
{const pos=new Float32Array(TN*TN*3),idx=[];for(let j=0;j<TN;j++)for(let i=0;i<TN;i++){const k=j*TN+i,x=i/TG*TS-15,z=j/TG*TS-15,st=min(1,slopeAt(x,z)*.5),q=st*.32;pos[k*3]=x+(fbm(x*2+HT[k]*2.6,z*2)-.5)*q;pos[k*3+1]=HT[k];pos[k*3+2]=z+(fbm(x*2,z*2+HT[k]*2.6)-.5)*q}
 for(let j=0;j<TG;j++)for(let i=0;i<TG;i++){const a=j*TN+i;idx.push(a,a+TN,a+1,a+1,a+TN,a+TN+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,terrMat);m.receiveShadow=m.castShadow=true;scene.add(m)}

/* ================= kit: every built thing is merged into one mesh ================= */
const PL=0,WD=1,ST=2,MT=3,SK=4,GL=5,SH=6;
const kitMat=patch(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}),'kit',{
 vp:'attribute vec4 aL;varying vec4 vL;',v:'vL=aL;',fp:'varying vec4 vL;',
 c:`int k=int(vL.w+.5);vec3 L=vL.xyz;vec4 a1=texture2D(uNoi,vec2(L.x+L.z*1.3,L.y)*.5),a2=texture2D(uNoi,vec2(L.x-L.z,L.y+L.x*.3)*1.9);float bh=0.,bs=0.,ro=.85;
 if(k==1||k==6){float g=texture2D(uNoi,vec2((L.x+L.z)*2.6,L.y*.13)).g,f=texture2D(uNoi,vec2((L.x-L.z)*6.,L.y*.3)).g;diffuseColor.rgb*=.35+.85*g+.45*f;bh=g+f*.5;bs=.045;if(k==6){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.12,.03),smoothstep(.58,.72,a1.r)*.6);ro=.8;}}
 else if(k==2){diffuseColor.rgb*=.45+.55*a1.r+.65*a2.g;bh=a1.g*.6+a2.g;bs=.07;ro=.92;}
 else if(k==0){diffuseColor.rgb*=.78+.3*a1.r+.12*a2.g;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.22,.13),smoothstep(.62,.85,a1.g)*.35);bh=a2.g+a1.r;bs=.025;ro=.95;}
 else if(k==4){diffuseColor.rgb*=.8+.4*a2.g;bh=a2.a;bs=.006;ro=.75;}
 else if(k==3){diffuseColor.rgb*=.7+.6*a2.g;ro=.42;}`,
 r:'roughnessFactor=ro;',m:'metalnessFactor=k==3?.75:0.;',n:'if(bs>0.)normal=bmp(normal,bh,bs);',
 e:'if(k==5)totalEmissiveRadiance+=diffuseColor.rgb*uGlow*(.8+.3*a1.r);'});
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),UP=V3(0,1,0);
class Kit{constructor(){this.g=[];this.base=new T.Matrix4()}
 add(geo,k,col,p=[0,0,0],r=[0,0,0],s=[1,1,1],jit=.12){const g=geo.index?geo.toNonIndexed():geo.clone();for(const n in g.attributes)if(n!=='position'&&n!=='normal')g.deleteAttribute(n);
  g.scale(...s);g.computeBoundingBox();const b=g.boundingBox.getSize(V3()),c=new T.Color(col),f=1+(rnd()*2-1)*jit,P=g.attributes.position,n=P.count,A=new Float32Array(n*4),C=new Float32Array(n*3),o=[R(0,9),R(0,9),R(0,9)],ax=b.x>b.y&&b.x>b.z?0:b.z>b.y?2:1;
  for(let i=0;i<n;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(ax===0)[x,y]=[y,x];else if(ax===2)[z,y]=[y,z];A.set([x+o[0],y+o[1],z+o[2],k],i*4);C.set([c.r*f,c.g*f,c.b*f],i*3)}
  g.setAttribute('aL',new T.BufferAttribute(A,4));g.setAttribute('color',new T.BufferAttribute(C,3));
  _m.compose(V3(...p),r.isQuaternion?r:_q.setFromEuler(_e.set(...r)),V3(1,1,1)).premultiply(this.base);g.applyMatrix4(_m);this.g.push(g);return this}
 box(w,h,d,k,c,p,r,j){return this.add(new T.BoxGeometry(w,h,d),k,c,p,r,undefined,j)}
 rb(w,h,d,k,c,p,r,j){return this.add(new RoundedBoxGeometry(w,h,d,1,min(w,h,d)*.22),k,c,p,r,undefined,j)}
 cyl(a,b,h,k,c,p,r,n=10){return this.add(new T.CylinderGeometry(a,b,h,n),k,c,p,r)}
 beam(a,b,w,k,c){const d=V3().subVectors(b,a),l=d.length();return this.add(new RoundedBoxGeometry(w,l,w,1,w*.2),k,c,a.clone().addScaledVector(d,.5).toArray(),new T.Quaternion().setFromUnitVectors(UP,d.normalize()))}
 geo(){return mergeGeometries(this.g)}
 mesh(){return shMesh(this.geo(),kitMat)}}
function shMesh(g,m){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}
function stoneGeo(sd,det=2){const g=new T.IcosahedronGeometry(1,det),P=g.attributes.position,v=V3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=fbm(v.x*1.4+sd*7,v.y*1.4+v.z*1.4+sd*3),q=vn(v.z*2.3+sd,v.x*2.3+v.y*1.7);v.multiplyScalar(.72+n*.5+q*.12);for(const a of['x','y','z'])v[a]=Math.sign(v[a])*min(abs(v[a]),.8+.05*q);P.setXYZ(i,v.x,v.y,v.z)}
 const h=g.clone();h.deleteAttribute('normal');h.deleteAttribute('uv');g.computeVertexNormals();return g}
/* tube with an elliptical, changing section; path lies in the yz plane: [y,z,rx,ry] */
function loft(rs,seg=14,sub=4){const c=new T.CatmullRomCurve3(rs.map(r=>V3(0,r[0],r[1]))),n=(rs.length-1)*sub,pos=[],uv=[],idx=[],cr=(a,t)=>{const i=min(rs.length-2,floor(t)),f=t-i,g=k=>rs[max(0,min(rs.length-1,k))][a],p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);return max(.002,.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f))};
 for(let i=0;i<=n;i++){const u=i/n,p=c.getPoint(u),t=c.getTangent(u),rx=cr(2,u*(rs.length-1)),ry=cr(3,u*(rs.length-1));for(let j=0;j<=seg;j++){const a=j/seg*2*PI;pos.push(cos(a)*rx,p.y+t.z*sin(a)*ry,p.z-t.y*sin(a)*ry);uv.push(j/seg,u)}}
 for(let i=0;i<n;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=g.attributes.normal;for(let i=0;i<=n;i++){const a=i*(seg+1),b=a+seg,v=V3().fromBufferAttribute(m,a).add(V3().fromBufferAttribute(m,b)).normalize();m.setXYZ(a,v.x,v.y,v.z);m.setXYZ(b,v.x,v.y,v.z)}return g}

/* cliff boulders */
const stones=[1,2,3,4].map(s=>stoneGeo(s,phone?2:3));
{const rockI=patch(new T.MeshStandardMaterial({roughness:.9}),'rockI',{c:`vec3 W=pow(abs(vNW),vec3(3.));W/=W.x+W.y+W.z;vec3 P=vWP;vec4 r1=texture2D(uNoi,P.zy*.3)*W.x+texture2D(uNoi,P.xy*.3)*W.z+texture2D(uNoi,P.xz*.3)*W.y,r2=texture2D(uNoi,P.zy*1.1)*W.x+texture2D(uNoi,P.xy*1.1)*W.z+texture2D(uNoi,P.xz*1.1)*W.y;
 vec3 al=mix(vec3(.14,.12,.1),vec3(.45,.39,.31),r1.r*.75+r2.g*.4-.05)*(.65+.35*smoothstep(0.,.25,r1.b))*(.65+.6*r2.g);al=mix(al,vec3(.075,.11,.02),smoothstep(.62,.9,vNW.y+(r1.r-.5)*.6)*smoothstep(-.6,-.2,P.y)*.85);
 float wet=smoothstep(-.58,-.88,P.y+(r1.r-.5)*.3);al*=mix(1.,.4,wet);al*=exp(-max(0.,-.95-P.y)*vec3(1.1,.28,.3));diffuseColor.rgb=al;float bh=r2.g+r1.g*.7+r1.b*.4;`,r:'roughnessFactor=mix(.92,.28,wet);',n:'normal=bmp(normal,bh,.12);'});
 const L=[[],[],[],[],[],[],[],[]],d=new T.Object3D(),put=(x,y,z,r)=>{d.position.set(x,y,z);d.scale.set(r*R(.8,1.25),r*R(.75,1.15),r*R(.8,1.2));d.rotation.set(R(-.4,.4),R(0,6.3),R(-.4,.4));d.updateMatrix();L[floor(rnd()*4)+(r<.34?4:0)].push(d.matrix.clone())};
 for(let i=0;i<150;i++){const a=i/150*2*PI+R(-.02,.02);if(abs(a-.22)<.42||a>5.95+.3)continue;let r=rimR(a)+1;while(dIsl(cos(a)*r,sin(a)*r)<-.32&&r>5)r-=.05;const x=cos(a)*r,z=sin(a)*r;if(dFlow(x,z)<.95)continue;const s=R(.3,.62);put(x,R(-1.25,-.62),z,s);if(rnd()<.45)put(x-cos(a)*.32,R(-.5,-.22),z-sin(a)*.32,R(.18,.34));if(rnd()<.35)put(x+cos(a)*R(.4,.8),-1.2,z+sin(a)*R(.4,.8),R(.15,.4))}
 for(let i=0;i<1100;i++){const x=R(-7,7),z=R(-8,1),s=slopeAt(x,z),h=hAt(x,z);if(s<1||h<.12||dFlow(x,z)<.6)continue;put(x,h-.06,z,R(.12,.33))}
 for(let i=0;i<170;i++){const p=FP[floor(rnd()*165)],a=R(0,6.3),x=p.x+cos(a)*.62,z=p.z+sin(a)*.62;if(dFlow(x,z)<.42)continue;put(x,hAt(x,z)+.02,z,R(.06,.17))}
 for(const[x,z,r]of seaRocks)put(x,SEA+r*.05,z,r);
 L.forEach((l,i)=>{const m=new T.InstancedMesh(i<4?stones[i]:stoneGeo(i-3,1),rockI,l.length);l.forEach((x,j)=>m.setMatrixAt(j,x));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m)})}

/* ================= grass ================= */
let grassIM;
{const g=new T.BufferGeometry(),w=.013,h=.2;g.setAttribute('position',new T.Float32BufferAttribute([-w,0,0,w,0,0,-w*.75,h*.5,.012,w*.75,h*.5,.012,0,h,.05],3));g.setAttribute('normal',new T.Float32BufferAttribute([-.3,1,.2,.3,1,.2,-.3,1,.2,.3,1,.2,0,1,.2],3));g.setIndex([0,1,2,1,3,2,2,3,4]);
 const m=patch(new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7}),'grass',{vp:'varying float vH;varying float vR;',
  v:`vec3 o=instanceMatrix[3].xyz;vec2 mk=texture2D(uMask,(o.xz+10.)/20.).rg;vR=fract(sin(dot(o.xz,vec2(12.98,78.2)))*43758.5);vH=position.y/.2;
  float keep=step(max(mk.r*1.25,mk.g*1.05),.3+vR*.45);transformed*=keep;float gu=texture2D(uNoi,o.xz*.03-uTime*vec2(.022,.012)).r;transformed.xz+=vH*vH*(vec2(.16,.07)*(gu-.35)*uWind+.02*sin(uTime*3.+vR*40.));`,
  fp:'varying float vH;varying float vR;',c:`vec4 n1=texture2D(uNoi,vWP.xz*.045);vec3 gc=mix(vec3(.055,.105,.018),vec3(.17,.23,.045),n1.r*1.1);gc=mix(gc,vec3(.36,.31,.1),step(.86,vR)*.7);diffuseColor.rgb=gc*(.35+1.25*vH)*(.8+.4*vR);`,
  n:'normal=normalize((viewMatrix*vec4(normalize(vNW*vec3(.5,1.,.5)),0.)).xyz);',e:'totalEmissiveRadiance+=diffuseColor.rgb*uSunC*vH*.05*pow(max(0.,dot(normalize(vWP-cameraPosition),uSunD)),2.);'});
 const n=phone?42000:70000,im=new T.InstancedMesh(g,m,n),d=new T.Object3D();let k=0;for(let i=0;i<n*4&&k<n;i++){const x=R(-10,10),z=R(-10,10),y=hAt(x,z);if(y<-.22||dIsl(x,z)<.05||slopeAt(x,z)>.75||dFlow(x,z)<.55)continue;const q=fbm(x*.7+3,z*.7),s=.45+q*1.1*R(.6,1.2);d.position.set(x,y-.01,z);d.rotation.set(R(-.25,.25),R(0,6.3),R(-.25,.25));d.scale.set(1.1,s,1.1);d.updateMatrix();im.setMatrixAt(k++,d.matrix)}
 grassIM=im;im.count=k;im.receiveShadow=true;im.frustumCulled=false;im.layers.set(2);scene.add(im);camera.layers.enable(2)}

/* ================= leaves ================= */
const WINDV=`vec3 wo=(modelMatrix*vec4(transformed,1.)).xyz;float g_=texture2D(uNoi,wo.xz*.02-uTime*vec2(.02,.011)).r;float hh=max(0.,position.y);transformed.xz+=(vec2(.075,.035)*(g_-.35)*hh+.012*vec2(sin(uTime*2.3+wo.x*9.+wo.y*5.),cos(uTime*2.9+wo.z*9.)))*uWind;`;
const leafMat=patch(new T.MeshStandardMaterial({map:twigTex,vertexColors:true,side:T.DoubleSide,roughness:.62,alphaToCoverage:true}),'leaf',{v:WINDV,
 a:'float cv=(diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.0001)+.5;if(cv<.05)discard;diffuseColor.a=clamp(cv,0.,1.);',
 n:'normal=normalize((viewMatrix*vec4(vNW,0.)).xyz);',e:'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.15,1.2,.5)*uSunC*(.035+.13*pow(max(0.,dot(normalize(vWP-cameraPosition),uSunD)),2.));'});
const leafDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:twigTex,alphaTest:.4,side:T.DoubleSide});
leafDepth.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform float uTime,uWind;uniform sampler2D uNoi;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+WINDV)};
class Leaves{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 card(c,s,o,mid,col){const q=new T.Quaternion().setFromEuler(new T.Euler(R(-1.3,1.3),R(0,6.3),R(-1.3,1.3))),b=this.p.length/3,dn=V3().subVectors(c,o),l=dn.length();const N=dn.normalize().multiplyScalar(.75).add(V3().subVectors(c,mid).normalize().multiplyScalar(.6)).add(V3(0,.25,0)).normalize(),f=.32+.75*min(1,l/this.r)*(.75+.25*N.y);
  for(const[x,y]of[[-.5,0],[.5,0],[-.5,1],[.5,1]]){const v=V3(x*s,(y-.5)*s,0).applyQuaternion(q).add(c);this.p.push(v.x,v.y,v.z);this.n.push(N.x,N.y,N.z);this.u.push(x+.5,y);this.c.push(col.r*f,col.g*f,col.b*f)}this.i.push(b,b+1,b+2,b+1,b+3,b+2)}
 clump(o,r,n,mid,pal,s=.3){this.r=r;for(let k=0;k<n;k++){const v=V3(R(-1,1),R(-.75,1),R(-1,1)).normalize().multiplyScalar(r*rnd()**.4);v.y*=.7;const c=new T.Color(pick(pal)).multiplyScalar(R(.85,1.25));this.card(v.add(o),s*R(.8,1.25),o,mid,c)}}
 mesh(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}
const PAL=['#7ba238','#6a9230','#8db445','#5a8229','#9dbd55'];

/* ================= builders (cached geometry, several variants) ================= */
const cache={};function cached(t,v,f){const k=t+v;if(!cache[k]){const s=rnd;rnd=rng(v*997+t.length*131+t.charCodeAt(1));cache[k]=f();rnd=s}return cache[k]}
const lampPts=(K,x,y,z,s=1)=>{K.cyl(.006*s,.006*s,.12*s,MT,'#2a2420',[x,y-.06*s,z],undefined,5);K.add(new T.ConeGeometry(.085*s,.075*s,6),MT,'#3a3028',[x,y-.15*s,z]);K.add(new T.CylinderGeometry(.045*s,.038*s,.11*s,6),GL,'#ffb456',[x,y-.24*s,z],undefined,undefined,0);for(let i=0;i<6;i++){const a=i/6*2*PI+PI/6;K.cyl(.005*s,.005*s,.13*s,MT,'#2a2420',[x+cos(a)*.052*s,y-.24*s,z+sin(a)*.052*s],undefined,4)}K.cyl(.062*s,.055*s,.02*s,MT,'#2a2420',[x,y-.305*s,z],undefined,6)};
function treeGeo(lan){const K=new Kit(),L=new Leaves(),ends=[],bark='#7d6248';
 const tube=(pts,r0,r1,n)=>{const c=new T.CatmullRomCurve3(pts),sg=max(4,pts.length*2),g=new T.TubeGeometry(c,sg,1,n,false),P=g.attributes.position;for(let i=0;i<=sg;i++){const u=i/sg,o=c.getPointAt(u),r=mix(r0,r1,u**.8);for(let j=0;j<=n;j++){const k=i*(n+1)+j,b=1+(vn(j*1.3+r0*50,u*5)-.5)*.35;P.setXYZ(k,o.x+(P.getX(k)-o.x)*r*b,o.y+(P.getY(k)-o.y)*r*b,o.z+(P.getZ(k)-o.z)*r*b)}}g.computeVertexNormals();K.add(g,WD,bark,undefined,undefined,undefined,.05)};
 const grow=(p,d,len,r,lv)=>{const pts=[p.clone()],q=p.clone(),e=d.clone();for(let i=0;i<4;i++){e.add(V3(R(-.3,.3),lv?R(-.06,.2):R(0,.12),R(-.3,.3))).normalize();q.addScaledVector(e,len/4);pts.push(q.clone())}tube(pts,r,r*.62,lv?6:10);
  if(lv===3||r<.014){ends.push(q.clone());return}const n=lv===0?4:rnd()<.35?3:2,a0=R(0,6.3);for(let i=0;i<n;i++){const a=a0+i/n*2*PI+R(-.35,.35),s=lv===0?R(.85,1.15):R(.5,.95),dd=V3(cos(a)*s,R(.35,.75),sin(a)*s).normalize().lerp(e,.25).normalize();grow(pts[i%2&&lv<2?3:4],dd,len*R(.62,.8),r*.62*R(.75,.95),lv+1)}};
 const lean=V3(R(-.22,.22),1,R(-.22,.22)).normalize();grow(V3(0,-.05,0),lean,.95,.125,0);
 for(let i=0;i<6;i++){const a=i+R(-.3,.3);tube([V3(0,.26,0),V3(cos(a)*.12,.1,sin(a)*.12),V3(cos(a)*.24,.02,sin(a)*.24),V3(cos(a)*.42,-.06,sin(a)*.42)],.07,.02,6)}
 const mid=ends.reduce((a,b)=>a.add(b),V3()).multiplyScalar(1/ends.length);mid.y-=.3;ends.forEach(e=>L.clump(e,R(.3,.4),phone?17:24,mid,PAL,.27));
 if(lan){const s=[...ends].sort((a,b)=>hypot(b.x,b.z)-hypot(a.x,a.z));for(const e of[s[0],s[4],s[9]])if(e)lampPts(K,e.x,e.y-.12,e.z,1.05)}
 return[K.geo(),L.mesh()]}
function roof(K,w,len,rise,y,col){const sl=hypot(w/2,rise),an=atan2(rise,w/2),rows=Math.round(sl/.115),cols=Math.round(len/.125);for(const s of[-1,1]){K.box(sl,.03,len*.97,WD,'#4a3524',[s*w/4,y+rise/2-.035,0],[0,0,-s*an]);for(let i=0;i<rows;i++)for(let j=0;j<=cols;j++){const t=(i+.5)/rows,z=-len/2+(j+(i%2)*.5)*len/cols;if(z>len/2+.03)continue;K.box(sl/rows*1.55,.026,len/cols*R(.84,.98),SH,pick(col),[s*(w/2)*(1-t)*1.0,y+rise*t+.012,z+R(-.008,.008)],[R(-.05,.05),R(-.04,.04),-s*(an-.1+R(-.04,.04))],.3)}}
 K.cyl(.04,.04,len+.08,WD,'#5b3f28',[0,y+rise+.03,0],[PI/2,0,0],7);for(const z of[-len/2,len/2])for(const s of[-1,1])K.beam(V3(s*(w/2+.03),y-.03,z),V3(0,y+rise+.01,z),.06,WD,'#5a3d26')}
function wallStones(K,x0,z0,x1,z1,h,open){const L=hypot(x1-x0,z1-z0),a=atan2(-(z1-z0),x1-x0),rows=Math.round(h/.115);for(let i=0;i<rows;i++){let u=-(i%2)*.07;while(u<L){const w=R(.13,.24),m=u+w/2;if(m>.02&&m<L-.02&&!(open&&open(m,i*h/rows)))K.rb(w*.95,h/rows*.95,.075,ST,pick(['#b8a78c','#a29480','#c7b699','#8f8373','#b09a7c']),[mix(x0,x1,m/L),(i+.5)*h/rows,mix(z0,z1,m/L)],[R(-.04,.04),a+R(-.03,.03),R(-.03,.03)],.2);u+=w}}}
function windowK(K,x,y,z,ry,w=.24,h=.3){const b=K.base.clone();K.base.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));K.box(w,h,.012,GL,'#ff9a3c',[0,0,.0],undefined,0);const c='#4f3420';for(const s of[-1,1]){K.rb(.03,h+.05,.05,WD,c,[s*w/2,0,.012]);K.rb(w+.07,.032,.055,WD,c,[0,s*h/2,.014])}K.box(.014,h,.02,WD,c,[0,0,.012]);for(const s of[-.17,.17])K.box(w,.012,.02,WD,c,[0,s*h,.012]);K.rb(w+.12,.03,.1,WD,c,[0,-h/2-.03,.04]);
 for(const s of[-1,1])K.rb(w*.46,h+.02,.02,WD,'#6f7f5a',[s*(w*.76),0,.03],[0,s*.16,0]);K.base=b}
function planter(K,x,y,z,ry){const b=K.base.clone();K.base.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));K.rb(.3,.07,.08,WD,'#6b4a2f',[0,0,0]);for(let i=0;i<16;i++){const p=[R(-.13,.13),R(.05,.12),R(-.03,.05)];K.add(new T.IcosahedronGeometry(R(.016,.026),1),SK,pick(['#d8402f','#f0b43a','#e06a8c','#4f7a2a','#5f8a2e','#3f6a24']),p)}K.base=b}
function houseGeo(v){const K=new Kit(),rc=[['#8a4b30','#9c5a38','#7a3f2a','#a86844'],['#6b5a4a','#7d6a56','#5a4b3e','#877460']][v%2],pl='#eadbbd',tm='#5a3d27';
 const block=(w,d,hs,hp,rise,door)=>{K.box(w-.06,hs,d-.06,ST,'#857866',[0,hs/2,0]);const o=door?((m,y)=>m>w/2-.17&&m<w/2+.17):null;
  wallStones(K,-w/2,d/2,w/2,d/2,hs,o);wallStones(K,w/2,-d/2,-w/2,-d/2,hs);wallStones(K,w/2,d/2,w/2,-d/2,hs);wallStones(K,-w/2,-d/2,-w/2,d/2,hs);
  const y=hs+hp/2;K.box(w-.05,hp,d-.05,PL,pl,[0,y,0],undefined,.02);const sh=new T.Shape();sh.moveTo(-w/2+.03,0);sh.lineTo(w/2-.03,0);sh.lineTo(0,rise-.04);const gb=new T.ExtrudeGeometry(sh,{depth:d-.06,bevelEnabled:false});gb.translate(0,0,-(d-.06)/2);K.add(gb,PL,pl,[0,hs+hp,0],undefined,undefined,.02);
  for(const x of[-w/2,w/2])for(const z of[-d/2,d/2])K.rb(.075,hp+.04,.075,WD,tm,[x*.985,y,z*.985]);
  for(const q of[hs,hs+hp])for(const z of[-d/2,d/2])K.rb(w+.05,.065,.07,WD,tm,[0,q,z*.99]);for(const q of[hs,hs+hp])for(const x of[-w/2,w/2])K.rb(.07,.065,d+.05,WD,tm,[x*.99,q,0]);
  for(const z of[-1,1]){const zz=z*(d/2+.0);for(const s of[-1,1])K.beam(V3(s*w*.44,hs+.03,zz),V3(s*w*.24,hs+hp-.02,zz),.045,WD,tm);K.rb(.05,rise*.8,.05,WD,tm,[0,hs+hp+rise*.4,zz]);K.rb(w*.5,.045,.05,WD,tm,[0,hs+hp+rise*.45,zz])}
  roof(K,w+.34,d+.32,rise+.12,hs+hp-.07,rc)};
 /* main body, ridge along x */
 K.base.makeRotationY(PI/2).setPosition(.12,0,-.22);block(1.2,1.6,.62,.68,.86);
 windowK(K,.61,.96,.42,PI/2);windowK(K,.61,.96,-.62,PI/2);windowK(K,0,.94,.81,0);windowK(K,0,1.58,.83,0,.17,.2);windowK(K,0,.94,-.81,PI);windowK(K,-.61,.96,0,-PI/2);
 planter(K,.67,.74,-.62,PI/2);
 /* front wing with door */
 K.base.makeTranslation(-.36,0,.42);block(.86,.82,.62,.5,.62,true);
 K.rb(.3,.56,.04,WD,'#7a4a2a',[0,.29,.41]);for(const x of[-.09,0,.09])K.box(.006,.54,.01,WD,'#3a2415',[x,.29,.433]);for(const y of[.14,.42])K.box(.26,.022,.012,MT,'#2c2622',[-.01,y,.436]);K.add(new T.SphereGeometry(.017,8,6),MT,'#d0a24a',[.1,.29,.445]);
 for(const s of[-1,1])K.rb(.055,.64,.09,WD,tm,[s*.19,.32,.42]);K.rb(.46,.06,.1,WD,tm,[0,.62,.42]);windowK(K,0,.9,.415,0,.2,.24);
 K.rb(.5,.07,.2,ST,'#b8a78c',[0,.03,.54]);K.rb(.38,.05,.14,ST,'#a29480',[0,.0,.68]);lampPts(K,.29,.76,.5,.9);
 for(const s of[-1,1]){K.cyl(.055,.04,.1,ST,'#b5623a',[s*.33,.05,.53]);for(let i=0;i<12;i++)K.add(new T.IcosahedronGeometry(R(.02,.034),1),SK,pick(['#4f7a2a','#5f8a2e','#e06a8c','#f0b43a']),[s*.33+R(-.05,.05),R(.11,.2),.53+R(-.05,.05)])}
 /* chimney */
 K.base.identity();for(let i=0;i<11;i++)for(let j=0;j<4;j++){const a=j*PI/2+(i%2)*.0,w=.24;K.rb(w,.095,.12,ST,pick(['#a29480','#8f8373','#b8a78c','#9a6a4e']),[.62+cos(a)*.08,1.42+i*.1,-.42+sin(a)*.08],[0,-a+PI/2+R(-.04,.04),0],.2)}K.rb(.36,.05,.36,ST,'#8f8373',[.62,2.52,-.42]);K.cyl(.06,.07,.13,ST,'#a85c3a',[.62,2.6,-.42]);
 /* firewood, barrel, bench */
 for(let r=0;r<4;r++)for(let i=0;i<5-r;i++)K.cyl(.043,.045,.3,WD,pick(['#a87c50','#8b6440','#b98d5e']),[.78,.045+r*.078,.46+i*.088+r*.044],[0,0,PI/2],8);
 K.cyl(.11,.1,.27,WD,'#8a6238',[.42,.135,.55],undefined,12);for(const y of[.05,.135,.22])K.add(new T.TorusGeometry(.113,.008,5,16),MT,'#2c2622',[.42,y,.55],[PI/2,0,0]);K.cyl(.095,.095,.01,GL,'#0a0a0a',[.42,.268,.55]);
 return K.geo()}
function towerGeo(){const K=new Kit(),c='#efe6d3';for(let i=0;i<3;i++)for(let j=0;j<13;j++){const a=(j+i*.5)/13*2*PI,r=.47-i*.025;K.rb(.23,.13,.14,ST,pick(['#b8a78c','#a29480','#8f8373','#c7b699']),[cos(a)*r,.06+i*.125,sin(a)*r],[0,-a+PI/2,0],.2)}
 const pr=[[.42,.3],[.4,.6],[.34,1.2],[.29,1.75],[.275,1.95],[.3,2.02],[.42,2.08],[.42,2.13],[0,2.13]].map(p=>new T.Vector2(...p));K.add(new T.LatheGeometry(pr,28),PL,c,undefined,undefined,undefined,.02);
 K.add(new T.CylinderGeometry(.361,.381,.24,28,1,true),PL,'#b8412c',[0,.95,0],undefined,undefined,.02);K.add(new T.CylinderGeometry(.312,.336,.24,28,1,true),PL,'#b8412c',[0,1.5,0],undefined,undefined,.02);
 K.rb(.25,.46,.05,WD,'#5d3a22',[0,.3,.45]);K.add(new T.TorusGeometry(.14,.03,6,14,PI),ST,'#a29480',[0,.5,.46]);K.rb(.36,.07,.18,ST,'#a29480',[0,.03,.56]);
 for(const[a,y]of[[.6,1.22],[-.8,.72],[0,1.75]]){const r=.44-y*.085;windowK(K,sin(a)*r,y,cos(a)*r,a,.11,.17)}
 for(let i=0;i<18;i++){const a=i/18*2*PI;K.cyl(.007,.007,.2,MT,'#3a3230',[cos(a)*.39,2.23,sin(a)*.39],undefined,5)}for(const y of[2.24,2.33])K.add(new T.TorusGeometry(.39,.008,5,36),MT,'#3a3230',[0,y,0],[PI/2,0,0]);
 K.cyl(.2,.2,.05,MT,'#4a4038',[0,2.16,0],undefined,8);K.add(new T.SphereGeometry(.105,16,12),GL,'#ffdf9a',[0,2.33,0],undefined,[1,1.25,1],0);for(let i=0;i<8;i++){const a=i/8*2*PI;K.cyl(.009,.009,.34,MT,'#4a4038',[cos(a)*.195,2.34,sin(a)*.195],undefined,5)}K.cyl(.215,.215,.03,MT,'#4a4038',[0,2.51,0],undefined,8);
 K.add(new T.SphereGeometry(.23,16,8,0,2*PI,0,PI/2),MT,'#5f7a70',[0,2.52,0],undefined,[1,.85,1]);K.add(new T.SphereGeometry(.035,8,6),MT,'#c09a50',[0,2.74,0]);K.cyl(.005,.008,.2,MT,'#c09a50',[0,2.84,0],undefined,5);return K.geo()}
function wheelGeo(){const K=new Kit();for(const x of[-.12,.12]){for(let i=0;i<16;i++){const a=(i+.5)/16*2*PI;K.rb(.035,.205,.075,WD,'#7a5636',[x,cos(a)*.5,sin(a)*.5],[a+PI/2,0,0])}for(let i=0;i<4;i++)K.rb(.03,1,.045,WD,'#6a4a2e',[x,0,0],[i*PI/4,0,0])}
 for(let i=0;i<16;i++){const a=i/16*2*PI;K.rb(.25,.018,.15,WD,'#8f6842',[0,cos(a)*.52,sin(a)*.52],[-a+PI/2+.3,0,0])}K.cyl(.05,.05,.62,WD,'#4a3422',[-.1,0,0],[0,0,PI/2],10);return K.geo()}
function millGeo(){const K=new Kit();K.base.makeTranslation(-.1,0,0);for(const x of[-.36,.2]){}K.box(.66,.5,.72,ST,'#857866',[-.05,.25,0]);wallStones(K,-.38,.36,.28,.36,.5);wallStones(K,.28,-.36,-.38,-.36,.5);wallStones(K,.28,.36,.28,-.36,.5);wallStones(K,-.38,-.36,-.38,.36,.5);
 for(let i=0;i<8;i++)for(const z of[-.35,.35])K.rb(.086,.52,.03,WD,pick(['#8a6440','#9b734c','#775535']),[-.35+i*.085,.76,z]);for(let i=0;i<9;i++)for(const x of[-.38,.28])K.rb(.03,.52,.086,WD,pick(['#8a6440','#9b734c','#775535']),[x,.76,-.345+i*.086]);
 const s=new T.Shape();s.moveTo(-.36,0);s.lineTo(.36,0);s.lineTo(0,.44);const g=new T.ExtrudeGeometry(s,{depth:.64,bevelEnabled:false});g.translate(0,0,-.32);K.add(g,WD,'#7f5c3a',[-.05,1,0],[0,PI/2,0]);
 K.base.makeRotationY(PI/2).setPosition(-.15,0,0);roof(K,.96,.9,.56,.96,['#7d6a56','#6b5a4a','#877460','#5a4b3e']);K.base.makeTranslation(-.1,0,0);windowK(K,-.05,.78,.37,0,.18,.2);K.rb(.24,.44,.04,WD,'#5d3a22',[-.05,.22,.39]);return K.geo()}
function plankRow(K,z,w,y,rx=0){for(const s of[0])K.rb(w*R(.96,1.03),.045,.135,WD,pick(['#a5815a','#93704b','#b08d66','#86653f']),[R(-.015,.015),y,z],[rx,R(-.03,.03),R(-.015,.015)],.18)}
const rope=(K,a,b,sag)=>{const m=a.clone().lerp(b,.5);m.y-=sag;K.add(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),8,.011,5),SK,'#b89a68')};
function dockGeo(){const K=new Kit(),L=4.2;for(let z=-.4;z<L;z+=.148)plankRow(K,z,.92,.03);for(const x of[-.38,.38])K.rb(.08,.08,L+.4,WD,'#6a4c30',[x,-.04,L/2-.2]);let pv=null;for(let z=1.1;z<L+.1;z+=.98){for(const s of[-1,1]){const h=z>3.9?.42:.3;K.cyl(.055,.065,2.4+h,WD,'#70523a',[s*.47,h-(2.4+h)/2,z],[R(-.03,.03),0,R(-.03,.03)],9);K.add(new T.TorusGeometry(.062,.016,5,12),SK,'#b89a68',[s*.47,h-.1,z],[PI/2,0,0])}if(pv!==null)for(const s of[-1,1])rope(K,V3(s*.47,.21,pv),V3(s*.47,.21,z),.1);pv=z}
 K.rb(.22,.2,.22,WD,'#9b734c',[-.24,.15,3.5]);K.rb(.17,.15,.17,WD,'#8a6440',[-.22,.13,3.22],[0,.4,0]);lampPts(K,.47,.95,L-.08,1);K.cyl(.022,.03,1,WD,'#5a3d26',[.47,.5,4.04]);return K.geo()}
function boatGeo(){const K=new Kit(),n=9;for(const s of[-1,1])for(let r=0;r<4;r++){const c=new T.CatmullRomCurve3([-.62,-.35,0,.35,.62].map((z,i)=>V3(s*[.06,.2,.25,.2,.03][i]*(.62+r*.13),.02+r*.062+[.09,.01,0,.02,.12][i],z*(1+r*.03))));const g=new T.TubeGeometry(c,14,.037,5);K.add(g,WD,r===3?'#b5472f':'#8a6440',undefined,undefined,undefined,.15)}K.add(new T.SphereGeometry(1,14,6,0,2*PI,PI/2,PI/2),WD,'#6a4c30',[0,.14,0],undefined,[.19,.15,.58]);for(const z of[-.22,.18])K.rb(.42,.025,.11,WD,'#a5815a',[0,.21,z]);for(const s of[-1,1]){K.cyl(.012,.012,.85,WD,'#b08d66',[s*.1,.26,0],[PI/2-.05,0,s*.06],6);K.rb(.07,.012,.18,WD,'#b08d66',[s*.07,.24,.45])}return K.geo()}
function bridgeGeo(){const K=new Kit(),L=1.9,f=u=>.05+.22*sin(PI*u);for(let i=0;i<=13;i++){const u=i/13;plankRow(K,(u-.5)*L,.82,f(u),-.22*PI/L*cos(PI*u))}for(const s of[-1,1]){const P=[];for(let i=0;i<=8;i++)P.push(V3(s*.36,f(i/8)-.06,(i/8-.5)*L));K.add(new T.TubeGeometry(new T.CatmullRomCurve3(P),16,.045,6),WD,'#6a4c30');const H=[];for(const u of[.03,.35,.65,.97]){const y=f(u),z=(u-.5)*L;K.cyl(.027,.032,.5,WD,'#70523a',[s*.42,y+.2,z],undefined,7);H.push(V3(s*.42,y+.42,z))}K.add(new T.TubeGeometry(new T.CatmullRomCurve3(H),16,.022,6),WD,'#8a6440')}return K.geo()}
function flowerGeo(){const K=new Kit(),cs=[pick(['#f6f1e4','#f2c23e','#e4574a','#d96fa0','#7f8fe0']),pick(['#f6f1e4','#f2c23e','#e88a3a','#a86fd0'])];for(let i=0;i<20;i++){const x=R(-.42,.42),z=R(-.42,.42),h=R(.12,.27),t=[R(-.4,.4),0,R(-.4,.4)],c=cs[i%2],r=R(.026,.04);K.cyl(.004,.006,h,SK,'#4f7a2a',[x,h/2,z],undefined,4);const n=6;for(let j=0;j<n;j++){const a=j/n*2*PI;K.add(new T.SphereGeometry(r*.62,6,4),SK,c,[x+cos(a)*r*.85,h+.004,z+sin(a)*r*.85],[t[0]*.3,-a,.35],[1.15,.3,.75],.1)}K.add(new T.SphereGeometry(r*.42,6,5),SK,'#d89a28',[x,h+.012,z]);for(let j=0;j<2;j++)K.add(new T.SphereGeometry(.05,5,3),SK,'#5f8a2e',[x+R(-.04,.04),R(.03,.08),z+R(-.04,.04)],[R(-.8,.8),R(0,6),R(-.8,.8)],[.3,.12,1])}return K.geo()}
function lampGeo(){const K=new Kit();K.cyl(.1,.13,.09,ST,'#a29480',[0,.03,0],undefined,9);K.cyl(.028,.04,1.25,WD,'#5a3d26',[0,.63,0],undefined,8);K.beam(V3(0,1.17,-.05),V3(0,1.2,.32),.04,WD,'#5a3d26');K.beam(V3(0,.95,0),V3(0,1.17,.18),.03,WD,'#5a3d26');lampPts(K,0,1.18,.27,1.25);return K.geo()}
function fenceGeo(m){const K=new Kit();K.cyl(.042,.052,.62,WD,'#7d5c3c',[0,.29,0],[R(-.05,.05),0,R(-.05,.05)],8);const D=[[1,0],[-1,0],[0,1],[0,-1]].filter((_,i)=>m>>i&1);for(const[x,z]of(D.length?D:[[1,0],[-1,0]]))for(const y of[.24,.45])K.beam(V3(0,y+R(-.02,.02),0),V3(x*.51,y+R(-.015,.015),z*.51),.05,WD,'#9b7650');return K.geo()}

/* ================= creatures ================= */
const furMat=patch(new T.MeshStandardMaterial({vertexColors:false,roughness:.9}),'fur',{vp:'varying vec2 vF;varying float vY;',v:'vY=float(gl_InstanceID)/10.;vF=uv;transformed+=objectNormal*vY*FURL;transformed.y-=vY*vY*FURL*.4;'.replaceAll('FURL','.026'),fp:'varying vec2 vF;varying float vY;',
 c:'vec2 fq=vF*vec2(120.,90.),fi=floor(fq);float fh=fract(sin(dot(fi,vec2(41.3,289.1)))*45758.5);if(vY>.02&&(fh<vY||length(fract(fq)-.5)>.62-.5*vY))discard;diffuseColor.rgb*=(.42+.75*vY)*(.8+.35*fh);'});
function fur(geo,col,p){const m=new T.InstancedMesh(geo,furMat.clone(),10);patchCopy(m.material);m.material.color.set(col);const I=new T.Matrix4();for(let i=0;i<10;i++)m.setMatrixAt(i,I);m.receiveShadow=m.castShadow=true;m.frustumCulled=false;p.add(m);return m}
function patchCopy(m){m.onBeforeCompile=furMat.onBeforeCompile;m.customProgramCacheKey=furMat.customProgramCacheKey}
const grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g},addK=(p,f)=>{const K=new Kit();f(K);const m=K.mesh();p.add(m);return m};
function mouse(g){const b=grp(g,0,0,0);b.scale.setScalar(1.12);const F=pick(['#b59678','#a08b78','#c9ae8c','#8f7662']),C=pick(['#a8532c','#3f6680','#5f7a3a','#8a3a34','#c08a34']),S=pick(['#e0b04a','#d8d0bc','#7a9a5a','#c4563c']);
 const legs=[-1,1].map(s=>{const l=grp(b,.052*s,.15,0);addK(l,K=>{K.cyl(.032,.026,.13,SK,'#5a4836',[0,-.06,0]);K.add(new T.SphereGeometry(.036,10,7),SK,'#4a3020',[0,-.13,.018],undefined,[.85,.6,1.4])});return l});
 const body=grp(b,0,0,0);addK(body,K=>{K.add(loft([[.12,0,.1,.09],[.16,0,.125,.115],[.25,0,.118,.11],[.36,-.005,.085,.08],[.41,0,.05,.05]],16),SK,C,undefined,undefined,undefined,.02);K.add(new T.TorusGeometry(.066,.024,8,18),SK,S,[0,.395,.004],[PI/2,0,0]);K.rb(.05,.13,.022,SK,S,[.045,.325,.093],[-.12,0,.15]);K.add(new T.TorusGeometry(.12,.011,6,20),WD,'#4a3020',[0,.21,0],[PI/2,0,0]);K.rb(.03,.03,.012,MT,'#d0a24a',[0,.21,.12]);for(const y of[.27,.33])K.add(new T.SphereGeometry(.009,6,5),MT,'#d0a24a',[-.03,y,.107-.07*(y-.27)]);
  K.add(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0,.17,-.1),V3(.03,.08,-.22),V3(-.02,.08,-.34),V3(.02,.2,-.42)]),16,.0095,6),SK,'#d99c8a')});
 const head=grp(body,0,.47,.01);fur(loft([[0,-.115,.02,.02],[.005,-.09,.075,.08],[.01,-.02,.108,.1],[0,.05,.085,.075],[-.018,.11,.045,.04],[-.025,.155,.02,.018]],18),F,head);
 addK(head,K=>{K.add(new T.SphereGeometry(.018,10,8),SK,'#d9756a',[0,-.018,.168]);for(const s of[-1,1]){K.add(new T.SphereGeometry(.0165,12,9),MT,'#070505',[.055*s,.032,.092]);K.add(new T.SphereGeometry(.0042,6,5),SK,'#ffffff',[.06*s,.04,.107]);
   const e=new T.SphereGeometry(.075,16,10);K.add(e,SK,F,[.098*s,.105,-.03],[.1,-s*.35,-s*.25],[1,1.05,.16]);K.add(e,SK,'#e2a493',[.099*s,.106,-.02],[.1,-s*.35,-s*.25],[.78,.82,.13]);
   for(let i=0;i<3;i++)K.cyl(.0012,.0012,.11,SK,'#efe6d8',[.065*s,-.022+i*.009,.13],[0,0,PI/2+s*(i-1)*.2],3)}
  if(rnd()<.55){K.add(new T.SphereGeometry(.082,14,8,0,2*PI,0,PI/2),SK,C,[0,.075,-.01],[-.12,0,0],[1.02,.62,1.05]);K.add(new T.CylinderGeometry(.06,.06,.01,14),SK,C,[0,.078,.075],[.15,0,0])}});
 const arms=[-1,1].map(s=>{const a=grp(body,.1*s,.355,0);a.rotation.z=s*.28;addK(a,K=>{K.add(loft([[0,0,.03,.032],[-.07,.005,.03,.03],[-.14,.015,.024,.024]],10),SK,C);K.add(new T.SphereGeometry(.022,8,7),SK,'#d9a08c',[0,-.158,.018])});return a});
 const lan=rnd()<.4;if(lan)addK(arms[1],K=>lampPts(K,0,-.15,.03,.75));return{legs,arms,body,head,lan}}
function hog(g){const b=grp(g,0,0,0);b.scale.setScalar(1.25);const body=grp(b,0,0,0);addK(body,K=>{K.add(new T.SphereGeometry(1,18,14),SK,'#5a4430',[0,.13,-.02],undefined,[.125,.115,.18]);for(let i=0;i<(phone?330:520);i++){const v=V3(R(-1,1),R(-.25,1),R(-1,.62)).normalize();if(v.z>.68)continue;const d=v.clone().add(V3(R(-.2,.2),R(0,.25),-.75)).normalize(),l=R(.055,.085),p=V3(v.x*.12,.13+v.y*.11,-.02+v.z*.175).addScaledVector(d,l*.4);K.add(new T.ConeGeometry(.0055,l,4),SK,pick(['#8a7252','#6a5238','#b89c74','#4a3826']),p.toArray(),new T.Quaternion().setFromUnitVectors(UP,d),undefined,.2)}});
 const head=grp(b,0,.105,.125);fur(loft([[.02,-.05,.05,.05],[.015,0,.075,.07],[0,.05,.05,.046],[-.01,.1,.022,.02],[-.01,.12,.012,.012]],14),'#cdb08a',head);addK(head,K=>{K.add(new T.SphereGeometry(.017,10,8),MT,'#120c0a',[0,-.002,.128]);for(const s of[-1,1]){K.add(new T.SphereGeometry(.0125,10,8),MT,'#070505',[.043*s,.032,.055]);K.add(new T.SphereGeometry(.026,10,7),SK,'#a8845e',[.06*s,.055,.0],undefined,[.9,1,.4])}});
 const legs=[[-.07,.08],[.07,.08],[-.07,-.1],[.07,-.1]].map(([x,z])=>{const l=grp(b,x,.055,z);addK(l,K=>K.add(new T.SphereGeometry(.024,8,6),SK,'#a8845e',[0,-.035,.012],undefined,[.9,.7,1.3]));return l});return{legs,head,body}}
const COATS=[['#7a4526','#1c120c'],['#cfc4b2','#8c8374'],['#94562c','#3a2212'],['#33271f','#120d0a'],['#bd8f58','#efe3cc']];
function horse(g,c){const[A,B]=COATS[c%5],b=grp(g,0,0,0);b.scale.setScalar(.56);addK(b,K=>K.add(loft([[1.2,-.9,.03,.03],[1.25,-.83,.19,.24],[1.27,-.55,.29,.34],[1.2,-.15,.27,.32],[1.18,.25,.27,.35],[1.24,.55,.21,.31],[1.24,.76,.09,.14],[1.24,.82,.02,.03]],20,5),SK,A,undefined,undefined,undefined,.02));
 const neck=grp(b,0,1.32,.52);addK(neck,K=>{K.add(loft([[-.2,-.06,.1,.18],[0,.0,.165,.25],[.3,.07,.12,.19],[.58,.12,.09,.145],[.78,.16,.075,.11]],16),SK,A,undefined,undefined,undefined,.02);for(let i=0;i<34;i++){const t=i/33,s=R(-1,1);K.add(new T.ConeGeometry(.028,R(.2,.32),5),SK,B,[.05+s*.02,.05+t*.78,-.17+t*.17],[PI-.3+R(-.2,.2),0,.45+s*.25],[1,1,.6])}});
 const head=grp(neck,0,.76,.17);addK(head,K=>{K.add(loft([[-.1,.0,.03,.04],[-.03,.0,.09,.11],[.1,.015,.095,.135],[.27,0,.068,.092],[.42,-.012,.058,.066],[.5,-.01,.056,.058],[.55,-.01,.02,.02]],16),SK,A,undefined,undefined,undefined,.02);K.add(new T.SphereGeometry(.06,10,8),SK,'#2c2019',[0,.5,-.01],undefined,[.95,.75,.95]);for(const s of[-1,1]){K.add(new T.SphereGeometry(.021,10,8),MT,'#080606',[.085*s,.12,-.055]);K.add(new T.ConeGeometry(.032,.15,7),SK,A,[.055*s,-.13,-.04],[PI-.25,0,s*.18],[1,1,.55])}for(let i=0;i<9;i++)K.add(new T.ConeGeometry(.02,.2,5),SK,B,[R(-.03,.03),.02,-.12],[.12,0,R(-.3,.3)]);if(c%2===0)K.add(new T.SphereGeometry(.03,8,8),SK,'#efe6d8',[0,.2,-.092],undefined,[.8,3.4,.4])});
 const legs=[[-.15,.5,1],[.15,.5,1],[-.16,-.56,0],[.16,-.56,0]].map(([x,z,f])=>{const u=grp(b,x,1.02,z);addK(u,K=>K.add(loft(f?[[.18,0,.06,.1],[0,0,.1,.15],[-.25,.0,.07,.09],[-.44,0,.055,.06],[-.52,0,.055,.055]]:[[.24,.02,.08,.12],[.02,.03,.13,.22],[-.22,.0,.08,.12],[-.42,-.06,.055,.07],[-.52,-.07,.05,.06]],12),SK,A,undefined,undefined,undefined,.02));const lo=grp(u,0,-.5,f?0:-.07);addK(lo,K=>{K.add(loft([[.04,0,.055,.06],[-.06,0,.042,.046],[-.28,0,.034,.036],[-.38,.005,.045,.048],[-.45,.02,.042,.045]],10),SK,B);K.cyl(.045,.066,.075,MT,'#2a221c',[0,-.485,.025],undefined,12)});return{u,lo,front:f}});
 const tail=grp(b,0,1.36,-.85);addK(tail,K=>{for(let i=0;i<16;i++){const s=R(-.05,.05),q=R(-.04,.04);K.add(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0,0,0),V3(s*.5,-.12,-.1),V3(s,-.45,-.11+q),V3(s*1.4,R(-.85,-.7),-.04+q)]),8,.016,4),SK,B)}});neck.rotation.x=.4;head.rotation.x=1.75;return{neck,head,legs,tail}}
const KIND={mouse:{sp:.36,gf:10,pose(c,t){const a=c.amp,s=sin(c.ph);c.legs[0].rotation.x=s*.75*a;c.legs[1].rotation.x=-s*.75*a;c.arms[0].rotation.x=-s*.6*a+(1-a)*sin(t*1.3+c.seed)*.1;c.arms[1].rotation.x=c.lan?-.55+sin(t*2)*.05:s*.6*a+(1-a)*(c.wave&&sin(t*.4+c.seed)>.3?sin(t*7)*.35-2.4:0);c.body.position.y=abs(s)*.018*a+(1-a)*sin(t*2+c.seed)*.003;c.body.rotation.z=s*.05*a;c.head.rotation.y=(1-a)*sin(t*.7+c.seed)*.55;c.head.rotation.x=sin(t*1.9+c.seed)*.05}},
 hedgehog:{sp:.17,gf:15,pose(c,t){const a=c.amp;c.legs.forEach((l,i)=>l.rotation.x=sin(c.ph+(i%3?PI:0))*.7*a);c.body.position.y=abs(sin(c.ph))*.006*a;c.head.rotation.x=(1-a)*(sin(t*1.3+c.seed)>.4?.25+sin(t*11)*.05:0);c.head.rotation.y=sin(t*.9+c.seed)*.3*(1-a)}},
 horse:{sp:.42,gf:4.6,pose(c,t,dt){const a=c.amp,o=[PI/2,3*PI/2,0,PI];c.legs.forEach((l,i)=>{const s=c.ph+o[i];l.u.rotation.x=sin(s)*.4*a;l.lo.rotation.x=max(0,sin(s+1.3))*(l.front?.85:.6)*a});const g=c.state==='graze',k=min(1,dt*2);c.neck.rotation.x+=((g?2.15:.4+sin(c.ph*2)*.05*a)-c.neck.rotation.x)*k;c.head.rotation.x+=((g?1.05+max(0,sin(t*5))*.08:1.75)-c.head.rotation.x)*k;c.tail.rotation.z=sin(t*1.3+c.seed)*.2;c.tail.rotation.x=.08*sin(t*.9)}}};
const MAKE={mouse,hedgehog:hog,horse};

/* ================= world state ================= */
const occ=new Map(),items=[],crs=[],BLOCK=new Set(['tree','lantree','bush','house','tower','mill','fence','lamp','rock']);let nid=1;
const cellsOf=(t,x,z)=>t==='house'?[[x,z],[x+1,z],[x,z+1],[x+1,z+1]]:[[x,z]];
function canPlace(t,x,z){const c=cell(x,z);if(!c)return false;if(KIND[t])return walk(c.X,c.Z);
 const cs=cellsOf(t,x,z).map(p=>cell(...p));if(cs.some(q=>!q)||cellsOf(t,x,z).some(p=>occ.has(key(...p))))return false;
 if(t==='bridge')return c.q<.62&&c.d>.7&&c.rel<.75;if(c.y<-.42||c.q<(t==='mill'?.75:.68))return false;if(t==='path')return c.rel<.95;if(t==='dock')return c.d<2.3&&c.lo>-.6||c.d<1.2;
 return cs.every(q=>q.q>.68&&q.d>.1&&q.rel<(t==='house'?.34:.5)&&abs(q.y-c.y)<.25)}
function walk(x,z){const c=cell(floor(x+HALF),floor(z+HALF));if(!c)return false;const o=occ.get(key(floor(x+HALF),floor(z+HALF)));if(o&&o.t==='bridge')return true;if(o&&BLOCK.has(o.t))return false;return hAt(x,z)>-.3&&slopeAt(x,z)<.8&&dFlow(x,z)>.62}
function yAt(x,z){const o=occ.get(key(floor(x+HALF),floor(z+HALF)));let h=hAt(x,z);for(const b of items)if(b.t==='bridge'){const dx=x-b.obj.position.x,dz=z-b.obj.position.z,a=b.obj.rotation.y,l=dx*sin(a)+dz*cos(a),s=dx*cos(a)-dz*sin(a);if(abs(l)<.95&&abs(s)<.45)h=max(h,b.obj.position.y+.08+.22*sin(PI*(l/1.9+.5)))}return h+(o&&o.t==='path'?.02:0)}
const T_=(g,k,v,f,m=kitMat)=>{const a=cached(k,v,f),o=shMesh(a,m);g.add(o);return o};
function build(it,g){const v=floor(rnd()*3),c=cell(it.x,it.z);
 switch(it.t){
 case'tree':case'lantree':{const a=cached(it.t,v,()=>treeGeo(it.t==='lantree'));g.add(shMesh(a[0],kitMat));const l=shMesh(a[1],leafMat);l.customDepthMaterial=leafDepth;g.add(l);g.rotation.y=R(0,6.3);g.scale.setScalar(R(.88,1.12));break}
 case'bush':{const a=cached('bush',v,()=>{const L=new Leaves(),m=V3(0,.05,0);for(let i=0;i<5;i++)L.clump(V3(R(-.18,.18),R(.14,.3),R(-.18,.18)),.21,26,m,PAL.slice(0,4),.2);const K=new Kit();for(let i=0;i<9;i++)K.add(new T.SphereGeometry(.026,8,6),SK,v%2?'#e8e0d0':'#c8382c',[R(-.28,.28),R(.2,.44),R(-.28,.28)]);return[L.mesh(),K.geo()]});const l=shMesh(a[0],leafMat);l.customDepthMaterial=leafDepth;g.add(l,shMesh(a[1],kitMat));g.rotation.y=R(0,6);break}
 case'flower':T_(g,'flower',v+floor(rnd()*3)*3,flowerGeo);g.rotation.y=R(0,6);break;
 case'house':g.position.x+=.5;g.position.z+=.5;T_(g,'house',v%2,()=>houseGeo(v));g.rotation.y=it.r*PI/2;g.position.y-=.03;it.chim=V3(.62,2.7,-.42);break;
 case'tower':{T_(g,'tower',0,towerGeo);it.beam=grp(g,0,2.33,0);for(const s of[0,PI]){const b=new T.Mesh(beamG,beamM);b.rotation.y=s;b.renderOrder=5;it.beam.add(b)}break}
 case'mill':{T_(g,'mill',0,millGeo);const w=T_(g,'wheel',0,wheelGeo);let b=null;for(const p of FP){const d=hypot(p.x-c.X,p.z-c.Z);if(!b||d<b.d)b={p,d}}if(b.d<1.6){g.rotation.y=atan2(-(b.p.z-c.Z),b.p.x-c.X);w.position.set(max(.42,b.d-.12),.3,0);}else{g.rotation.y=it.r*PI/2;w.position.set(.42,.52,0)}it.wheel=w;break}
 case'dock':{const a=dockDir(c);T_(g,'dock',0,dockGeo);g.rotation.y=a;g.position.y=max(.02,c.y);const b=T_(g,'boat',0,boatGeo);b.position.set(.95,SEA-g.position.y-.04,3);it.boat=b;break}
 case'bridge':{let b=1e9,k=0;FP.forEach((p,i)=>{const d=hypot(p.x-c.X,p.z-c.Z);if(d<b){b=d;k=i}});const p=FP[k],q=FP[min(180,k+2)],r=FP[max(0,k-2)],a=atan2(q.x-r.x,q.z-r.z)+PI/2;T_(g,'bridge',0,bridgeGeo);g.rotation.y=a;g.position.set(p.x,max(H0(p.x+sin(a)*.95,p.z+cos(a)*.95),H0(p.x-sin(a)*.95,p.z-cos(a)*.95))-.02,p.z);break}
 case'lamp':T_(g,'lamp',0,lampGeo);g.rotation.y=it.r*PI/2+.3;break;
 case'rock':T_(g,'rock',v,()=>{const K=new Kit();for(let i=0;i<4;i++){const s=i?R(.08,.2):.36;K.add(stones[i],ST,pick(['#a89a84','#948874','#b8aa92']),[i?R(-.36,.36):0,s*.4,i?R(-.36,.36):0],[R(-.3,.3),R(0,6),R(-.3,.3)],[s,s*.8,s])}return K.geo()});g.rotation.y=R(0,6);break;
 case'path':{const K=new Kit(),st=c.rel>.32,cl=['#b5a68e','#9e917d','#c4b59a','#8d8272'];if(st){const gx=hAt(c.X+.3,c.Z)-hAt(c.X-.3,c.Z),gz=hAt(c.X,c.Z+.3)-hAt(c.X,c.Z-.3),a=atan2(gx,gz);for(let i=-1;i<=2;i++){const l=(i-.5)*.27,x=sin(a)*l,z=cos(a)*l,y=hAt(c.X+x,c.Z+z)-c.y;for(const s of[-.2,.2])K.rb(R(.36,.42),.17,.31,ST,pick(cl),[x+cos(a)*s,y-.01,z-sin(a)*s],[0,a+R(-.05,.05),0],.2)}}
   else{const P=[];for(let i=0;i<60&&P.length<9;i++){const x=R(-.46,.46),z=R(-.46,.46),r=R(.1,.19);if(P.every(p=>hypot(p[0]-x,p[1]-z)>p[2]+r-.015))P.push([x,z,r])}for(const[x,z,r]of P){const n=7+floor(rnd()*3),s=new T.Shape(),ph=R(0,6);for(let i=0;i<n;i++){const a=i/n*2*PI+ph,q=r*R(.8,1.05);i?s.lineTo(cos(a)*q,sin(a)*q):s.moveTo(cos(a)*q,sin(a)*q)}const e=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:2,curveSegments:1});e.rotateX(-PI/2);K.add(e,ST,pick(cl),[x,hAt(c.X+x,c.Z+z)-c.y-.005,z],[R(-.04,.04),0,R(-.04,.04)],undefined,.2)}}
   g.add(K.mesh());break}}}
function dockDir(c){let b=null;for(let i=0;i<32;i++){const a=i/32*2*PI,d=dIsl(c.X+sin(a)*2.4,c.Z+cos(a)*2.4);if(!b||d<b.d)b={a,d}}return b.a}
const beamG=(()=>{const g=new T.ConeGeometry(1.1,9,28,1,true);g.translate(0,-4.5,0);g.rotateZ(PI/2);return g})(),beamM=new T.ShaderMaterial({uniforms:{uLamp:U.uLamp},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying float x_;varying vec3 n_,v_;void main(){x_=abs(position.x)/9.;vec4 m=modelViewMatrix*vec4(position,1.);n_=normalMatrix*normal;v_=-m.xyz;gl_Position=projectionMatrix*m;}',fragmentShader:'uniform float uLamp;varying float x_;varying vec3 n_,v_;void main(){float f=abs(dot(normalize(n_),normalize(v_)));gl_FragColor=vec4(vec3(1.,.8,.48)*uLamp*.16*pow(max(0.,1.-x_),1.6)*f*f,1.);}'});
function fences(x,z){for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const o=occ.get(key(x+a,z+b));if(!o||o.t!=='fence')continue;let m=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([p,q],i)=>{const n=occ.get(key(o.x+p,o.z+q));if(n&&n.t==='fence'&&abs(n.obj.position.y-o.obj.position.y)<.3)m|=1<<i});o.obj.clear();T_(o.obj,'fence',m,()=>fenceGeo(m))}}
function addItem(d,born){const it={id:d.id||nid++,t:d.t,x:d.x,z:d.z,r:d.r||0,c:d.c},c=cell(d.x,d.z),g=new T.Group();g.position.set(c.X,c.y,c.Z);g.userData.item=it;it.obj=g;if(born)it.born=clock.t;
 rnd=rng((d.x*73856093)^(d.z*19349663)^(d.t.length*83492791)^((d.c||0)*7919));
 if(KIND[d.t]){if(it.c==null)it.c=floor(random()*50);rnd=rng(it.c*7919+d.x*31+d.z*17);const o={it,k:KIND[d.t],x:c.X,z:c.Z,y:c.y,a:R(0,6.3),ph:0,amp:0,state:'idle',timer:R(.5,4),seed:R(0,6),wave:rnd()<.6};Object.assign(o,MAKE[d.t](g,it.c));o.tx=o.x;o.tz=o.z;it.cr=o;crs.push(o)}
 else{build(it,g);for(const p of cellsOf(d.t,d.x,d.z))occ.set(key(...p),it)}
 scene.add(g);items.push(it);if(d.t==='fence')fences(d.x,d.z);dirty=true;return it}
function removeItem(it){scene.remove(it.obj);items.splice(items.indexOf(it),1);if(it.cr)crs.splice(crs.indexOf(it.cr),1);else{for(const p of cellsOf(it.t,it.x,it.z))occ.delete(key(...p));if(it.t==='fence')fences(it.x,it.z)}dirty=true}
let dirty=true;const LI={lamp:[1.9,.95],lantree:[2.3,.8],house:[2.7,.9],tower:[1.9,.6],mill:[1.5,.5],dock:[2.2,.6]};
function bake(){dirty=false;maskArr.fill(0);lightArr.fill(0);for(const it of items)if(!it.cr)for(const[x,z]of cellsOf(it.t,it.x,it.z)){const k=(z*N+x)*4;if(it.t==='path')maskArr[k]=255;if(['house','tower','mill','rock','dock'].includes(it.t))maskArr[k+1]=255}maskTex.needsUpdate=true;
 for(const it of items){const l=LI[it.t];if(!l)continue;const p=it.obj.localToWorld(it.t==='house'?V3(-.2,0,1):it.t==='dock'?V3(.4,0,3.9):V3(0,0,.15));for(let j=0;j<LS;j++)for(let i=0;i<LS;i++){const d=hypot((i+.5)/LS*24-12-p.x,(j+.5)/LS*24-12-p.z);if(d>l[0])continue;const f=(1-d/l[0])**2*l[1]*255,k=(j*LS+i)*4;lightArr[k]=min(255,lightArr[k]+f);lightArr[k+1]=min(255,lightArr[k+1]+f*.6);lightArr[k+2]=min(255,lightArr[k+2]+f*.27)}}lightTex.needsUpdate=true}
const nusxa=i=>({t:i.t,x:i.x,z:i.z,r:i.r,c:i.c}),ser=()=>items.map(nusxa);
/* "Orqaga" uchun: qaytarilgan narsa eski raqamini saqlaydi, aks holda oldingi qadamlar uni topolmaydi */
const undoAdd=u=>{undo.push(u);if(undo.length>300)undo.shift()};
const save=()=>{try{localStorage.setItem('jonli-orol-v1',JSON.stringify(ser()))}catch(e){}};

/* ================= sky, sun, moods ================= */
const SKY='uniform sampler2D uNoi;uniform vec3 uTop,uHor,uSunD,uSunC;uniform float uStar,uTime;vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(y,.42));float s=max(0.,dot(d,uSunD));c+=uSunC*(.05*pow(s,6.)+.16*pow(s,60.)+3.*smoothstep(.9993,.9997,s));vec2 q=d.xz/(y+.22);float n=texture2D(uNoi,q*.06+uTime*.0004).r*.65+texture2D(uNoi,q*.21).g*.35;float k=smoothstep(.5,.75,n)*smoothstep(.02,.25,y);c=mix(c,uHor*.85+uSunC*.09*(1.+2.*pow(s,8.)),k*.7);c+=uStar*step(.9965,texture2D(uNoi,d.xz/(y+.6)*1.7).a)*smoothstep(.1,.4,y)*(1.-k);return c;}\n';
const skyM=new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d_;void main(){d_=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY+'varying vec3 d_;void main(){gl_FragColor=vec4(sky(normalize(d_)),1.);}'});
const skyD=new T.Mesh(new T.SphereGeometry(200,32,20),skyM);skyD.frustumCulled=false;scene.add(skyD);
const sun=new T.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?2048:3072);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:60});sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;sun.shadow.radius=2.2;scene.add(sun);
const MOODS=[{n:'Oltin soat',d:[-.66,.44,-.38],c:[6.6,4.1,2.1],top:[.2,.34,.52],hor:[1.02,.72,.42],lamp:.5,glow:2.6,star:0,ex:.86,sh:[.035,.2,.2],dp:[.008,.055,.075],env:1},
 {n:'Tun',d:[.45,.62,-.5],c:[.42,.62,1.05],top:[.006,.012,.035],hor:[.035,.06,.115],lamp:1.9,glow:4.2,star:1.2,ex:1.35,sh:[.01,.035,.05],dp:[.002,.009,.02],env:1.1},
 {n:'Kunduz',d:[-.5,.78,.42],c:[5.2,4.7,3.9],top:[.13,.31,.68],hor:[.62,.78,.92],lamp:.04,glow:.7,star:0,ex:.78,sh:[.04,.3,.32],dp:[.006,.075,.13],env:.95}];
const seaU={...U,uRefl:{value:null},uTM:{value:new T.Matrix4()},uNrm:{value:waveTex},uSh:{value:V3()},uDp:{value:V3()}};
const pm=new T.PMREMGenerator(renderer);let mood=0,fade=1,want=0,expo=1;
function applyMood(i){mood=i;const m=MOODS[i];U.uSunD.value.set(...m.d).normalize();U.uSunC.value.set(...m.c);U.uTop.value.set(...m.top);U.uHor.value.set(...m.hor);U.uLamp.value=m.lamp;U.uGlow.value=m.glow;U.uStar.value=m.star;seaU.uSh.value.set(...m.sh);seaU.uDp.value.set(...m.dp);sun.position.copy(U.uSunD.value).multiplyScalar(28);sun.color.setRGB(...m.c.map(v=>v/max(...m.c)));sun.intensity=max(...m.c);expo=m.ex;
 if(!m.tex){const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,32,20),skyM));const g=new T.Mesh(new T.CircleGeometry(19,32),new T.MeshBasicMaterial({color:new T.Color(...m.sh).multiplyScalar(1.1)}));g.rotation.x=-PI/2;g.position.y=-1;s.add(g);const st=U.uSunC.value.clone();U.uSunC.value.multiplyScalar(.35);m.tex=pm.fromScene(s,.02).texture;U.uSunC.value.copy(st)}scene.environment=m.tex;$('mood').textContent=MOODS[(i+1)%3].n;for(const k of[kitMat,terrMat,leafMat])k.envMapIntensity=m.env}

/* ================= sea ================= */
const reflRT=new T.WebGLRenderTarget(phone?384:640,phone?640:480,{type:T.HalfFloatType}),rc=new T.PerspectiveCamera();seaU.uRefl.value=reflRT.texture;
const sea=new T.Mesh(new T.CircleGeometry(190,64),new T.ShaderMaterial({uniforms:seaU,transparent:true,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:SKY+`uniform sampler2D uRefl,uNrm,uHgt;uniform mat4 uTM;uniform vec3 uSh,uDp;varying vec3 w;
 void main(){vec2 p=w.xz;vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 hd=texture2D(uHgt,(p+15.)/30.).rg;float dep=max(0.,-.95-hd.r),sd=-hd.g;float t=uTime;
 vec2 pr=mat2(.8,.6,-.6,.8)*p,ps=mat2(.45,-.89,.89,.45)*p;float amp=.45+1.1*texture2D(uNoi,p*.017+t*.002).r;vec2 s=((texture2D(uNrm,pr*.071+t*vec2(.007,.004)).xy-.5)*.75+(texture2D(uNrm,ps*.113-t*vec2(.011,.006)).xy-.5)*.8)*amp/(1.+D*.022)+(texture2D(uNrm,p*.37+t*vec2(-.02,.024)).xy-.5)*.5/(1.+D*.012);
 float shal=smoothstep(-.2,2.5,sd);s*=mix(.55,1.,shal);vec3 n=normalize(vec3(-s.x*.42,1.,-s.y*.42));float nv=max(.02,dot(n,V)),F=.02+.98*pow(1.-nv,5.);
 vec4 q=uTM*vec4(w,1.);vec2 ru=q.xy/q.w+n.xz*vec2(.16,.22)*mix(.6,1.,shal);vec3 rf=texture2D(uRefl,clamp(ru,.002,.998)).rgb;
 vec3 light=uSunC*.13*max(.15,uSunD.y)+uHor*.45+uTop*.4;vec3 body=mix(uSh*1.5,uDp*1.5,1.-exp(-dep*.75))*light*1.5;body+=uSh*uSunC*.05*max(0.,s.x+s.y+.25);
 float al=max(1.-exp(-dep*1.05),smoothstep(10.5,14.6,max(abs(p.x),abs(p.y))));vec3 H=normalize(V+uSunD);float sp=pow(max(0.,dot(n,H)),520.)*3.2+pow(max(0.,dot(n,H)),90.)*.1;vec3 c=mix(body,rf,F);
 vec4 f1=texture2D(uNoi,p*.23+n.xz*.12+t*.006),f2=texture2D(uNoi,p*.75-n.xz*.2-t*.01);float lace=smoothstep(.34,.05,min(f1.b,f2.b*1.2));float br=.5+.5*sin(t*.75+f1.r*9.);
 float fo=smoothstep(.95+.25*br,.25,sd)*(.35+.8*lace)*smoothstep(.2,.62,f2.g+.25);float ring=smoothstep(.16,0.,abs(sd-(1.1+.75*fract(t*.09+f1.r*.35))))*lace*(1.-fract(t*.09+f1.r*.35));
 fo=clamp(fo+ring*.8+smoothstep(.3,.05,dep)*.5*f2.g,0.,1.);c+=uSunC*sp*(1.-fo);float a=max(al,F);c=mix(c,light*vec3(1.05,1.08,1.1),fo*.88);a=max(a,fo*.9);a=clamp(a+sp,0.,1.);
 float fg=1.-exp(-pow(max(0.,D-26.)/85.,1.4));vec3 vd=-V;vd.y=.012;c=mix(c,sky(normalize(vd)),fg);gl_FragColor=vec4(c,max(a,fg));}`}));
sea.rotation.x=-PI/2;sea.position.y=SEA;sea.renderOrder=1;scene.add(sea);
const _pl=new T.Plane(),_v4=new T.Vector4(),_q4=new T.Vector4();
function reflect(){const d=V3();camera.getWorldDirection(d);const u=V3(0,1,0).applyQuaternion(camera.quaternion);rc.position.set(camera.position.x,2*SEA-camera.position.y,camera.position.z);rc.up.set(u.x,-u.y,u.z);rc.lookAt(rc.position.x+d.x,rc.position.y-d.y,rc.position.z+d.z);rc.near=camera.near;rc.far=camera.far;rc.projectionMatrix.copy(camera.projectionMatrix);rc.updateMatrixWorld();
 seaU.uTM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
 _pl.setFromNormalAndCoplanarPoint(UP,V3(0,SEA-.02,0)).applyMatrix4(rc.matrixWorldInverse);_v4.set(_pl.normal.x,_pl.normal.y,_pl.normal.z,_pl.constant);const P=rc.projectionMatrix.elements;_q4.set((Math.sign(_v4.x)+P[8])/P[0],(Math.sign(_v4.y)+P[9])/P[5],-1,(1+P[10])/P[14]);_v4.multiplyScalar(2/_v4.dot(_q4));P[2]=_v4.x;P[6]=_v4.y;P[10]=_v4.z+1;P[14]=_v4.w;
 sea.visible=false;renderer.setRenderTarget(reflRT);renderer.clear();renderer.render(scene,rc);sea.visible=true}
/* stream with falls */
const falls=[];{const n=260,pos=[],uv=[],sl=[],idx=[];let y=9,len=0,pr=null;const ys=[];for(let i=0;i<=n;i++){const p=flow.getPointAt(i/n);y=min(y,H0(p.x,p.z)-.13);ys.push(max(SEA+.01,y))}
 for(let i=0;i<=n;i++){const p=flow.getPointAt(i/n),t=flow.getTangentAt(i/n),d=(ys[max(0,i-2)]-ys[min(n,i+2)])/(flow.getLength()*4/n),st=min(1,max(0,d-.35)),yy=ys[i]+.13*st;if(pr)len+=p.distanceTo(pr)+abs(ys[i]-ys[i-1]);pr=p;if(d<.3&&i>3&&(ys[i-6]||0)-ys[i]>.35&&(!falls.length||falls.at(-1).distanceTo(p)>1))falls.push(V3(p.x,yy+.05,p.z));
  for(let j=0;j<=6;j++){const u=j/6*2-1,w=(i<8?i/8:1)*(.6-.1*st);pos.push(p.x-t.z*u*w+t.x*st*.12,yy-abs(u)**3*.08*st,p.z+t.x*u*w+t.z*st*.12);uv.push(u,len);sl.push(st)}if(i)for(let j=0;j<6;j++){const a=(i-1)*7+j;idx.push(a,a+1,a+7,a+1,a+8,a+7)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('sl',new T.Float32BufferAttribute(sl,1));g.setIndex(idx);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:seaU,transparent:true,side:T.DoubleSide,vertexShader:'attribute float sl;varying vec3 w;varying vec2 u_;varying float s_;void main(){w=(modelMatrix*vec4(position,1.)).xyz;u_=uv;s_=sl;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:SKY+`uniform sampler2D uNrm;uniform vec3 uSh;varying vec3 w;varying vec2 u_;varying float s_;void main(){float t=uTime;vec3 V=normalize(cameraPosition-w);vec2 f=vec2(u_.x*.3,u_.y*.42-t*.42);vec2 s=(texture2D(uNrm,f*.6).xy-.5)+(texture2D(uNrm,f*1.4+.3).xy-.5)*.6;vec3 n=normalize(vec3(s.x*.6,1.,s.y*.6));float F=.03+.97*pow(1.-max(.05,dot(n,V)),5.);
 float a1=texture2D(uNoi,vec2(u_.x*.55,u_.y*.13-t*.3)).g,a2=texture2D(uNoi,vec2(u_.x*1.3,u_.y*.22-t*.46)).g;float fo=smoothstep(.62-.42*s_,.85-.35*s_,a1*.6+a2*.55);fo=max(fo,smoothstep(.72,1.,abs(u_.x)+(a1-.5)*.5)*.45);
 vec3 L=uSunC*.12+uHor*.45+uTop*.35;vec3 c=mix(uSh*1.7*L,sky(normalize(reflect(-V,n)*vec3(1.,1.,1.)+vec3(0.,.02,0.)))*.8,F);c+=uSunC*pow(max(0.,dot(n,normalize(V+uSunD))),240.)*1.2;c=mix(c,L*1.05,fo);float a=mix(.5+F,1.,fo)*smoothstep(1.,.86,abs(u_.x)+(a2-.5)*.12);gl_FragColor=vec4(c,clamp(a,0.,1.));}`}));m.renderOrder=2;scene.add(m)}

/* ================= particles, gulls ================= */
function pool(n,o){return Array.from({length:n},()=>{const s=new T.Sprite(new T.SpriteMaterial({map:puffTex,transparent:true,opacity:0,depthWrite:false,...o}));s.visible=false;s.renderOrder=4;s.layers.set(2);scene.add(s);return{s,on:false,v:V3()}})}
const smoke=pool(46),spray=pool(46),dust=pool(24);
const emit=(P,p,life,v,a,b,op)=>{const q=P.find(x=>!x.on);if(q){q.on=true;q.age=0;q.life=life;q.v.copy(v);q.s.position.copy(p);Object.assign(q,{a,b,op});q.s.material.rotation=random()*6;q.s.visible=true}};
const step=(P,dt,g,col)=>{for(const q of P){if(!q.on)continue;q.age+=dt;const k=q.age/q.life;if(k>=1){q.on=false;q.s.visible=false;continue}q.v.y-=g*dt;q.s.position.addScaledVector(q.v,dt);const s=mix(q.a,q.b,Math.sqrt(k));q.s.scale.set(s,s,1);q.s.material.opacity=q.op*min(1,k*7)*(1-k);q.s.material.color.setRGB(...col)}};
const fly=(()=>{const n=60,p=new Float32Array(n*3),b=[];for(let i=0;i<n;i++){let x,z;do{x=R(-8,8);z=R(-8,8)}while(dIsl(x,z)<.5);b.push([x,hAt(x,z)+R(.25,1.3),z,R(0,6)])}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({map:dotTex,size:.16,color:new T.Color(3,3.2,1),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));m.frustumCulled=false;m.layers.set(2);scene.add(m);return{m,p,b}})();
const gulls=[0,1,2,3].map(i=>{const g=new T.Group();addK(g,K=>{K.add(loft([[0,-.26,.03,.008],[.0,-.14,.04,.035],[.01,.02,.06,.055],[.02,.14,.04,.04],[.03,.2,.034,.034],[.025,.25,.008,.008]],10),SK,'#f2efe8');K.add(new T.ConeGeometry(.014,.06,6),SK,'#e8a030',[0,.022,.27],[PI/2,0,0])});const w=[-1,1].map(s=>{const a=grp(g,.03*s,.03,.02);const sh=new T.Shape();sh.moveTo(0,.07);sh.quadraticCurveTo(s*.22,.12,s*.46,-.02);sh.quadraticCurveTo(s*.2,-.05,0,-.09);const e=new T.ShapeGeometry(sh,6);e.rotateX(-PI/2);e.scale(1,1,-1);addK(a,K=>K.add(e,SK,'#e6e6e6'));return a});g.scale.setScalar(.85);scene.add(g);return{g,w,r:R(5,10),h:R(3.2,5),sp:R(.13,.2)*(i%2?1:-1),ph:i*1.7}});

/* ================= image pipeline ================= */
const quadV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fsS=new T.Scene(),fsC=new T.OrthographicCamera(-1,1,1,-1,0,1),fsQ=new T.Mesh(new T.PlaneGeometry(2,2));fsQ.frustumCulled=false;fsS.add(fsQ);
const pass=(m,rt)=>{fsQ.material=m;renderer.setRenderTarget(rt);renderer.render(fsS,fsC)};
const fm=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:quadV,fragmentShader:f,depthTest:false,depthWrite:false});
const DEP='uniform sampler2D tD;uniform float cn,cf;float lz(vec2 p){float z=texture2D(tD,p).x*2.-1.;return 2.*cn*cf/(cf+cn-z*(cf-cn));}\n';
const hf={type:T.HalfFloatType,depthBuffer:false},rtS=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});rtS.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
const rtA=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),B1=[0,1].map(()=>new T.WebGLRenderTarget(4,4,hf)),B2=[0,1].map(()=>new T.WebGLRenderTarget(4,4,hf));
const dU={tD:{value:rtS.depthTexture},cn:{value:1},cf:{value:260}};
const aoM=fm({...dU,fx:{value:new T.Vector2()},px:{value:new T.Vector2()}},DEP+`uniform vec2 fx,px;varying vec2 u;vec3 P(vec2 p){float z=lz(p);return vec3((p*2.-1.)*fx*z,-z);}
void main(){vec2 c_=(floor(u/px+.25)+.5)*px;vec3 p=P(c_);if(-p.z>90.){gl_FragColor=vec4(1.);return;}vec3 a=P(c_+vec2(px.x,0.))-p,a2=p-P(c_-vec2(px.x,0.)),b=P(c_+vec2(0.,px.y))-p,b2=p-P(c_-vec2(0.,px.y));a=abs(a.z)<abs(a2.z)?a:a2;b=abs(b.z)<abs(b2.z)?b:b2;vec3 n=normalize(cross(a,b));float r=.55,o=0.,sr=min(.12,r/(-p.z)/fx.y*.5),ph=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
for(int i=0;i<12;i++){float f=(float(i)+.6)/12.,an=ph+float(i)*2.4;vec3 s=P(c_+vec2(cos(an)*fx.y/fx.x,sin(an))*sr*f)-p;float d=length(s);o+=max(0.,dot(s,n)/(d+.001)-.12)*smoothstep(r*1.7,0.,d);}gl_FragColor=vec4(vec3(mix(clamp(1.-o/12.*2.7,0.,1.),1.,smoothstep(34.,48.,-p.z))),1.);}`);
const brM=fm({t:{value:rtS.texture},px:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=(vec2(i%2,i/2)-.5)*px*2.;vec3 s=min(texture2D(t,u+o).rgb,vec3(14.));c+=s/(1.+.1*max(s.r,s.g));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,2.2,l),1.);}');
const blM=fm({t:{value:null},d:{value:new T.Vector2()}},'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.196;c+=(texture2D(t,u+d*1.41).rgb+texture2D(t,u-d*1.41).rgb)*.297;c+=(texture2D(t,u+d*3.29).rgb+texture2D(t,u-d*3.29).rgb)*.094;c+=(texture2D(t,u+d*5.2).rgb+texture2D(t,u-d*5.2).rgb)*.011;gl_FragColor=vec4(c,1.);}');
const fnM=fm({...dU,t:{value:rtS.texture},tA:{value:rtA.texture},b1:{value:B1[0].texture},b2:{value:B2[0].texture},px:{value:new T.Vector2()},fo:{value:20},ex:{value:1},tm:U.uTime},DEP+`uniform sampler2D t,tA,b1,b2;uniform vec2 px;uniform float fo,ex,tm;varying vec2 u;
float coc(vec2 p){float z=lz(p);return clamp((abs(z-fo)/fo-.17)*1.7,0.,1.);}
vec3 aces(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float ao(vec2 p){float z=lz(p),s=0.,w=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 q=p+vec2(i,j)*px*2.;float k=1./(.02+abs(lz(q)-z));s+=texture2D(tA,q).r*k;w+=k;}return s/w;}
void main(){float c0=coc(u);vec3 c=min(texture2D(t,u).rgb,vec3(20.));float w=1.;float R0=c0*px.y*9.*(1./px.y/900.);if(c0>.03){for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.),a=float(i)*2.39996;vec2 q=u+vec2(cos(a)*px.x/px.y,sin(a))*r*R0;float k=max(coc(q),.02)>=r*c0*.6?1.:.12;c+=min(texture2D(t,q).rgb,vec3(20.))*k;w+=k;}}c/=w;
 float o=ao(u);c*=mix(vec3(1.),mix(vec3(.24,.17,.13),vec3(1.),o),1.-c0*.5);c+=texture2D(b1,u).rgb*.16+texture2D(b2,u).rgb*.2;c=aces(c*ex);
 float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.22);c*=1.-.32*pow(length((u-.5)*vec2(.9,1.)),2.2)*1.6;c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+fract(tm)*91.,vec2(12.98,78.23)))*43758.5)-.5)*.016;gl_FragColor=vec4(c,1.);}`);
let scale=1;const dpr=min(devicePixelRatio||1,phone?1.8:1.75);
function size(){const W=innerWidth,H=innerHeight;renderer.setPixelRatio(dpr*scale);renderer.setSize(W,H);const w=floor(W*dpr*scale),h=floor(H*dpr*scale);rtS.setSize(w,h);rtA.setSize(w>>1,h>>1);B1.forEach(b=>b.setSize(max(1,w>>2),max(1,h>>2)));B2.forEach(b=>b.setSize(max(1,w>>4),max(1,h>>4)));camera.aspect=W/H;camera.fov=W<H?40:30;camera.updateProjectionMatrix();const f=Math.tan(camera.fov*PI/360);aoM.uniforms.fx.value.set(f*camera.aspect,f);aoM.uniforms.px.value.set(1/w,1/h);brM.uniforms.px.value.set(2/w,2/h);fnM.uniforms.px.value.set(1/w,1/h)}
addEventListener('resize',size);size();
{const a=innerWidth/innerHeight,hw=Math.atan(Math.tan(camera.fov*PI/360)*a);camera.position.copy(V3(.3,.62,1).normalize().multiplyScalar(max(31,9.6/Math.tan(hw))));if(a<1)controls.target.y=-.4}
function blur(B,k){for(let i=0;i<k;i++){blM.uniforms.t.value=B[0].texture;blM.uniforms.d.value.set(1/B[0].width,0);pass(blM,B[1]);blM.uniforms.t.value=B[1].texture;blM.uniforms.d.value.set(0,1/B[0].height);pass(blM,B[0])}}
let fr=0,lite=false;function draw(){fr++;const ev=lite?6:2;if(fr%ev===1||fr<4)renderer.shadowMap.needsUpdate=true;if(fr%ev===0||fr<4)reflect();renderer.setRenderTarget(rtS);renderer.render(scene,camera);pass(aoM,rtA);brM.uniforms.t.value=rtS.texture;pass(brM,B1[0]);blur(B1,2);blM.uniforms.t.value=B1[0].texture;blM.uniforms.d.value.set(0,0);pass(blM,B2[0]);blur(B2,3);
 fnM.uniforms.fo.value=camera.position.distanceTo(controls.target);fnM.uniforms.ex.value=expo*fade;pass(fnM,null)}

/* ================= ovoz: hammasi shu yerda yasaladi, fayl yo'q ================= */
const O=(()=>{let A=null,ust,shovqin,bor=true;try{bor=localStorage.getItem('jonli-orol-ovoz')!=='0'}catch(e){}
 const yoz=()=>{$('ovoz').textContent='Ovoz: '+(bor?'bor':'yo‘q');$('ovoz').setAttribute('aria-pressed',String(bor))};
 const zar=(q,dan,gacha)=>{const n=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();n.buffer=shovqin;n.loop=true;n.loopStart=dan;n.loopEnd=gacha;f.type=q.t;f.frequency.value=q.f;g.gain.value=q.g;n.connect(f).connect(g).connect(ust);n.start(0,dan);const l=A.createOscillator(),d=A.createGain();l.frequency.value=q.l;d.gain.value=q.g*.55;l.connect(d).connect(g.gain);l.start()};
 function och(){if(A)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();ust=A.createGain();ust.gain.value=0;ust.connect(A.destination);
  shovqin=A.createBuffer(1,A.sampleRate*8,A.sampleRate);const d=shovqin.getChannelData(0);let s=0;for(let i=0;i<d.length;i++){s=s*.97+(random()*2-1)*.09;d[i]=s}
  zar({t:'lowpass',f:520,g:.5,l:.11},0,4.1);zar({t:'bandpass',f:900,g:.22,l:.067},3.3,7.9);sozla();keyin()}
 const sozla=()=>{if(!A)return;const ish=bor&&!document.hidden;if(ish)A.resume();ust.gain.cancelScheduledValues(A.currentTime);ust.gain.setTargetAtTime(ish?.5:0,A.currentTime,.15);if(!ish)setTimeout(()=>{if(!bor||document.hidden)A.suspend()},500)};
 const nota=(f,f2,uz,k,tur='sine',kech=0)=>{if(!A||!bor||A.state!=='running')return;const t=A.currentTime+kech,o=A.createOscillator(),g=A.createGain();o.type=tur;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+uz);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(k,t+min(.012,uz/4));g.gain.exponentialRampToValueAtTime(.0001,t+uz);o.connect(g).connect(ust);o.start(t);o.stop(t+uz+.02)};
 function keyin(){setTimeout(()=>{if(!document.hidden&&bor){if(mood===1)for(let i=0;i<5;i++)nota(4300,4250,.035,.035,'sine',i*.06);else{const f=2300+random()*1500,n=2+floor(random()*4);for(let i=0;i<n;i++)nota(f*(1+random()*.15),f*(.75+random()*.5),.09,.06,'sine',i*.13)}}keyin()},mood===1?700+random()*900:2200+random()*5000)}
 for(const n of['pointerdown','keydown'])addEventListener(n,()=>{if(bor)och();if(A&&bor&&A.state!=='running'&&!document.hidden)A.resume()});
 document.addEventListener('visibilitychange',sozla);yoz();
 $('ovoz').onclick=()=>{bor=!bor;try{localStorage.setItem('jonli-orol-ovoz',bor?'1':'0')}catch(e){}yoz();if(bor)och();sozla()};
 return{qoy(t){if(KIND[t]){nota(620,980,.1,.14);nota(820,1240,.12,.12,'sine',.1)}else{nota(210,90,.16,.4,'triangle');nota(520,300,.07,.12,'triangle',.02)}},ol(){nota(420,130,.2,.22,'triangle')}}})();

/* ================= tools ================= */
const TOOLS=[['tree','Daraxt'],['lantree','Chiroqli daraxt'],['bush','Buta'],['flower','Gullar'],['path','Yo‘l'],['house','Uy'],['tower','Mayoq'],['mill','Tegirmon'],['bridge','Ko‘prik'],['dock','Pristan'],['fence','Panjara'],['lamp','Chiroq'],['rock','Tosh'],['mouse','Sichqon'],['hedgehog','Tipratikan'],['horse','Ot'],['erase','O‘chirish']];
const TIPS={house:'Uy 2×2 tekis joy oladi',mill:'Soy bo‘yiga qo‘ying: g‘ildirak suvga o‘zi buriladi',bridge:'Soy ustiga bosing',dock:'Orol chetiga bosing',path:'Qiyalikka qo‘ysangiz, zinapoya bo‘ladi',fence:'Yonma-yon qo‘yilsa, o‘zi ulanadi',erase:'O‘chirish uchun narsaga bosing'};
const NO={house:'Uyga 2×2 tekis, bo‘sh joy kerak',bridge:'Ko‘prik faqat soy ustiga qo‘yiladi',dock:'Pristan faqat orol chetiga qo‘yiladi'};
let tool='tree',rot=0,undo=[];$('tools').innerHTML=TOOLS.map(([i,l])=>`<button data-t="${i}" aria-pressed="${i===tool}"><canvas width="128" height="128" aria-hidden="true"></canvas>${l}</button>`).join('');
const sichqon=matchMedia('(pointer:fine)').matches;let hT;const hint=s=>{$('hint').textContent=s;clearTimeout(hT);hT=setTimeout(()=>$('hint').textContent=sichqon?'Sichqoncha bilan aylantiring, g‘ildirak bilan yaqinlashtiring':'Barmoq bilan aylantiring, yaqinlashtiring',5000)};
$('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tool=b.dataset.t;for(const x of $('tools').children)x.setAttribute('aria-pressed',String(x===b));hint(TIPS[tool]||'Orolga bosing')});
$('rot').onclick=()=>{rot=(rot+1)%4;hint('Keyingi uy '+['oldinga','o‘ngga','orqaga','chapga'][rot]+' qaraydi')};
$('undo').onclick=()=>{const u=undo.pop();if(!u)return hint('Orqaga qaytadigan narsa yo‘q');if(u.id){const i=items.find(i=>i.id===u.id);if(i)removeItem(i)}else u.d.forEach(d=>addItem(d));save()};
let arm=0;$('clear').onclick=e=>{const b=e.currentTarget,off=()=>{b.textContent='Tozalash';b.classList.remove('warn');arm=0};if(!arm){arm=setTimeout(off,3000);b.textContent='Rostdanmi?';b.classList.add('warn');return}clearTimeout(arm);off();if(items.length)undoAdd({d:items.map(i=>({...nusxa(i),id:i.id}))});[...items].forEach(removeItem);save();hint('Orol bo‘sh. «Orqaga» hammasini qaytaradi')};
$('mood').onclick=()=>{want=(want+1)%3;try{localStorage.setItem('jonli-orol-vaqt',want)}catch(e){}};
let kinoAt=0;$('kino').onclick=e=>{e.stopPropagation();document.body.classList.add('kino');controls.autoRotate=!calm;kinoAt=performance.now();show(null);const k=$('kinoh');k.classList.add('on');setTimeout(()=>k.classList.remove('on'),3500)};
const kinoYop=()=>{document.body.classList.remove('kino');$('kinoh').classList.remove('on');controls.autoRotate=false};
$('tools').addEventListener('wheel',e=>{if(!e.deltaX&&$('tools').scrollWidth>$('tools').clientWidth){$('tools').scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
const ray=new T.Raycaster(),ptr=new T.Vector2();
function hit(cx,cy){ptr.set(cx/innerWidth*2-1,1-cy/innerHeight*2);ray.setFromCamera(ptr,camera);const o=ray.ray.origin,d=ray.ray.direction;let s=max(0,(3-o.y)/d.y);for(let i=0;i<900;i++,s+=.04){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(y<SEA)return null;if(abs(x)<10&&abs(z)<10&&y<max(hAt(x,z),dFlow(x,z)<.6?H0(x,z)-.13:-9))return{x:floor(x+HALF),z:floor(z+HALF)}}return null}
const ghost=new T.Mesh(new T.RingGeometry(.36,.46,40),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,depthTest:false}));ghost.rotation.x=-PI/2;ghost.renderOrder=6;ghost.layers.set(2);scene.add(ghost);
function show(c,f){if(!c){ghost.material.opacity=0;return}const q=cell(c.x,c.z),s=tool==='house'?2:1,ok=tool==='erase'?occ.has(key(c.x,c.z)):canPlace(tool,c.x,c.z);ghost.position.set(q.X+(s-1)/2,max(q.y,-.3)+.08,q.Z+(s-1)/2);ghost.scale.setScalar(s);ghost.material.color.setRGB(...(ok?[2,1.7,1.1]:[2.4,.4,.25]));ghost.material.opacity=f?1:.7}
function act(x,y){const c=hit(x,y);if(tool==='erase'){const h=ray.intersectObjects(items.filter(i=>i.t!=='path').map(i=>i.obj),true).find(q=>q.object.material!==beamM);let it=null;if(h){let o=h.object;while(o&&!o.userData.item)o=o.parent;it=o?.userData.item}it=it||c&&occ.get(key(c.x,c.z));if(!it)return hint('Bu yerda o‘chiradigan narsa yo‘q');undoAdd({d:[{...nusxa(it),id:it.id}]});removeItem(it);save();O.ol();return}
 if(c&&KIND[tool]&&crs.length>=60)return hint('Orol jonivorlarga to‘ldi. Yangisi uchun bittasini o‘chiring');
 if(!c)return;show(c,1);if(!canPlace(tool,c.x,c.z))return hint(occ.has(key(c.x,c.z))?'Bu joy band':NO[tool]||'Bu yer juda qiya yoki suv');const it=addItem({t:tool,x:c.x,z:c.z,r:rot},true);undoAdd({id:it.id});O.qoy(tool);const p=it.obj.position;for(let i=0;i<9;i++){const a=i/9*2*PI;emit(dust,V3(p.x+cos(a)*.3,p.y+.08,p.z+sin(a)*.3),.8,V3(cos(a)*.6,.25,sin(a)*.6),.12,.5,.4)}save()}
let dn=null,touches=0;const el=renderer.domElement;
el.addEventListener('pointerdown',e=>{touches++;dn=touches===1&&e.button===0?{x:e.clientX,y:e.clientY,t:performance.now()}:null});
addEventListener('pointerup',e=>{touches=max(0,touches-1);if(document.body.classList.contains('kino')){if(dn&&hypot(e.clientX-dn.x,e.clientY-dn.y)<9&&performance.now()-kinoAt>400)kinoYop();dn=null;return}if(dn&&hypot(e.clientX-dn.x,e.clientY-dn.y)<9&&performance.now()-dn.t<450)act(e.clientX,e.clientY);dn=null});
for(const n of['pointercancel','blur'])addEventListener(n,()=>{touches=0;dn=null});
el.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!e.buttons&&!document.body.classList.contains('kino'))show(hit(e.clientX,e.clientY))});el.addEventListener('pointerleave',()=>show(null));
addEventListener('keydown',e=>{if(e.key==='Escape')return kinoYop();if(e.repeat||e.altKey)return;const k=e.code;if(k==='KeyZ')$('undo').click();else if(e.ctrlKey||e.metaKey)return;else if(k==='KeyR')$('rot').click();else if(k==='KeyK')$('kino').click();else if(k==='KeyM')$('ovoz').click()});
/* real pictures of each piece on the buttons */
function thumbs(){const S=128,rt=new T.WebGLRenderTarget(S,S,{type:T.HalfFloatType,samples:4}),cam=new T.PerspectiveCamera(26,1,.1,200),buf=new Uint16Array(S*S*4),d=T.DataUtils.fromHalfFloat;cam.layers.set(3);sun.layers.enable(3);const cl=renderer.getClearAlpha();renderer.setClearColor(0,0);
 for(const b of $('tools').children){const t=b.dataset.t,x=b.firstChild.getContext('2d');if(t==='erase'){x.strokeStyle='#ff9c84';x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(40,40);x.lineTo(88,88);x.moveTo(88,40);x.lineTo(40,88);x.stroke();continue}
  const g=new T.Group();rnd=rng(4);if(KIND[t]){MAKE[t](g,0);g.rotation.y=t==='horse'?1.15:.55}else if(t==='fence')T_(g,'fence',3,()=>fenceGeo(3));else build({t,x:10,z:11,r:0},g);g.position.set(0,0,0);const w=new T.Group();w.add(g);const bx=new T.Box3();g.traverse(o=>{if(o.isMesh&&o.material!==beamM){o.layers.set(3);if(o.isInstancedMesh)return;bx.expandByObject(o)}});if(t==='dock')g.rotation.y=.5;if(t==='bridge')g.rotation.y=1.1;g.updateMatrixWorld(true);bx.makeEmpty();g.traverse(o=>{if(o.isMesh&&o.material!==beamM&&!o.isInstancedMesh)bx.expandByObject(o)});const sp=bx.getBoundingSphere(new T.Sphere());w.position.set(100,60,100);scene.add(w);const c=sp.center.add(w.position);cam.position.copy(c).add(V3(.55,.42,1).normalize().multiplyScalar(sp.radius*(KIND[t]?4.1:3.7)));cam.lookAt(c);cam.updateMatrixWorld();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,S,S,buf);
  const im=x.createImageData(S,S),tm=v=>{v*=.95;v=min(1,(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14));return 255*v**(1/2.2)};for(let j=0;j<S;j++)for(let i=0;i<S;i++){const s=((S-1-j)*S+i)*4,o=(j*S+i)*4,a=d(buf[s+3]);if(a<=0)continue;for(let k=0;k<3;k++)im.data[o+k]=tm(d(buf[s+k])/min(1,a));im.data[o+3]=min(1,a)*255}x.putImageData(im,0,0);scene.remove(w)}
 renderer.setClearColor(0,cl);renderer.setRenderTarget(null)}

/* ================= first island ================= */
function first(){const L=[],a=(t,x,z,r=0,c)=>L.push({t,x:floor(x+HALF),z:floor(z+HALF),r,c}),line=P=>{for(let i=1;i<P.length;i++){const[x,z]=P[i-1],[u,v]=P[i],n=Math.round(max(abs(u-x),abs(v-z)));for(let k=0;k<=n;k++)a('path',mix(x,u,k/n),mix(z,v,k/n))}};
 a('house',.5,-5.5);a('tower',-4.5,-4.5);a('mill',2.5,1.5);a('bridge',3.5,4.5);a('dock',-2.5,7.5);
 line([[-.5,-2.5],[-.5,3.5],[-1.5,4.5],[-1.5,5.5],[-2.5,6.5],[-2.5,7.5]]);line([[-.5,-2.5],[-3.5,-3.5]]);line([[-.5,3.5],[1.5,4.5],[2.5,4.5]]);line([[5.5,4.5],[5.5,3.5]]);
 for(const[x,z]of[[-6.5,1.5],[5.5,1.5],[-1.5,-6.5]])a('lantree',x,z);for(const[x,z]of[[6.5,-3.5],[-5.5,4.5],[3.5,-6.5],[-7.5,-1.5],[1.5,6.5]])a('tree',x,z);
 for(const[x,z]of[[-1.5,3.5],[.5,2.5],[-3.5,5.5],[-2.5,-5.5],[2.5,-2.5],[-4.5,1.5],[1.5,3.5],[-6.5,3.5],[5.5,5.5],[-1.5,-3.5],[.5,5.5]])a('flower',x,z);
 for(const[x,z]of[[-3.5,3.5],[2.5,-6.5],[-7.5,.5],[1.5,2.5],[6.5,.5],[-.5,6.5]])a('bush',x,z);
 a('lamp',.5,3.5);a('lamp',-1.5,6.5,1);a('lamp',.5,-2.5);for(const x of[-6.5,-5.5,-4.5,-3.5])a('fence',x,5.5);for(const z of[2.5,1.5])a('fence',-2.5,z);a('rock',-4.5,3.5);
 a('mouse',-.5,4.5,0,3);a('mouse',1.5,-2.5,0,8);a('mouse',-2.5,6.5,0,14);a('mouse',5.5,4.5,0,21);a('hedgehog',-3.5,2.5,0,2);a('hedgehog',.5,4.5,0,5);a('horse',-5.5,2.5,0,0);a('horse',-4.5,2.5,0,1);return L}

/* ================= loop ================= */
const clock={t:0,l:0,ac:0,n:0};let sa=0,pa=0;const tv=V3();
function retarget(c){for(let i=0;i<16;i++){const x=c.x+(random()-.5)*6,z=c.z+(random()-.5)*6;let ok=true;for(let k=1;k<=5;k++)if(!walk(mix(c.x,x,k/5),mix(c.z,z,k/5))){ok=false;break}if(ok){c.tx=x;c.tz=z;return true}}return false}
function update(dt){const t=clock.t+=dt;U.uTime.value=t;U.uWind.value=calm?.15:.85+.35*sin(t*.23)+.2*sin(t*.61+1);if(dirty)bake();
 if(want!==mood){fade-=dt*2.2;if(fade<=0){fade=0;applyMood(want)}}else fade=min(1,fade+dt*1.3);
 for(const it of items){if(it.born!=null){const k=(t-it.born)/.55;it.s0??=it.obj.scale.x;const s=k>=1?1:1-Math.exp(-6*k)*cos(k*9);it.obj.scale.set(it.s0*(2-s)**.5,it.s0*max(.02,s),it.s0*(2-s)**.5);if(k>=1){it.obj.scale.setScalar(it.s0);it.born=null}}
  if(it.beam)it.beam.rotation.y=t*.55;if(it.wheel)it.wheel.rotation.x=t*1.05;if(it.boat){it.boat.rotation.z=sin(t*1.1)*.06;it.boat.rotation.x=sin(t*.8)*.035;it.boat.position.y=SEA-it.obj.position.y-.05+sin(t*1.3)*.025}}
 for(const c of crs){c.timer-=dt;if(c.state==='walk'){const dx=c.tx-c.x,dz=c.tz-c.z;if(hypot(dx,dz)<.08||c.timer<0){c.state=c.it.t==='horse'&&random()<.65?'graze':'idle';c.timer=2+random()*5}else{let da=atan2(dx,dz)-c.a;da=atan2(sin(da),cos(da));c.a+=da*min(1,dt*4);const v=c.k.sp*max(.15,cos(da))*dt,x=c.x+sin(c.a)*v,z=c.z+cos(c.a)*v;if(walk(x,z)||!walk(c.x,c.z)){c.x=x;c.z=z}else if(!retarget(c))c.state='idle';c.ph+=dt*c.k.gf}}else if(c.timer<0){if(retarget(c)){c.state='walk';c.timer=12}else c.timer=2}
  c.amp+=((c.state==='walk'?1:0)-c.amp)*min(1,dt*5);c.y+=(yAt(c.x,c.z)-c.y)*min(1,dt*9);c.k.pose(c,t,dt);c.it.obj.position.set(c.x,c.y,c.z);c.it.obj.rotation.y=c.a}
 const m=MOODS[mood],lg=[0,1,2].map(i=>m.c[i]*.1+m.hor[i]*.45+m.top[i]*.3);sa+=dt;const ch=items.filter(i=>i.chim);if(ch.length&&sa>.24/min(3,ch.length)){sa=0;const i=ch[floor(random()*ch.length)];emit(smoke,i.obj.localToWorld(tv.copy(i.chim)),4.6,V3(.16+random()*.08,.42,.05),.13,1.15,.3)}
 pa+=dt;if(pa>.055&&falls.length){pa=0;const f=falls[floor(random()*falls.length)];emit(spray,tv.set(f.x+(random()-.5)*.6,f.y,f.z+(random()-.5)*.4),.9,V3((random()-.5)*.3,.45+random()*.3,.1+random()*.25),.1,.5,.42)}
 step(smoke,dt,-.02,lg);step(spray,dt,1,lg.map(v=>v*1.25));step(dust,dt,.2,[lg[0],lg[1]*.85,lg[2]*.65]);
 fly.m.visible=mood===1;if(fly.m.visible){fly.b.forEach((b,i)=>{fly.p[i*3]=b[0]+sin(t*.5+b[3])*.5;fly.p[i*3+1]=b[1]+sin(t*.9+b[3]*2)*.2;fly.p[i*3+2]=b[2]+cos(t*.43+b[3])*.5});fly.m.geometry.attributes.position.needsUpdate=true}
 for(const g of gulls){g.g.visible=mood!==1;const a=t*g.sp+g.ph;g.g.position.set(cos(a)*g.r,g.h+sin(t*.5+g.ph)*.35,sin(a)*g.r);g.g.rotation.set(0,-a+(g.sp>0?0:PI),g.sp>0?-.28:.28);const f=sin(t*.5+g.ph)>-.1?sin(t*7+g.ph)*.5:.12;g.w[0].rotation.z=-f;g.w[1].rotation.z=f}
 if(ghost.material.opacity>.7)ghost.material.opacity-=dt*.5;controls.update();const gy=max(SEA+.4,hAt(camera.position.x,camera.position.z)+.4);if(camera.position.y<gy)camera.position.y=gy}
function loop(now){const raw=(now-clock.l)/1000;clock.l=now;const dt=min(.05,max(0,raw));update(dt);draw();if(raw<.3){clock.ac+=raw;if(++clock.n===45){const a=clock.ac/45;clock.n=clock.ac=0;if(a>.034){if(scale>.55){scale=max(.55,scale*.84);size()}else if(!lite){lite=true;grassIM.count>>=1}}}}requestAnimationFrame(loop)}
/* Saqlangan orol: qo'yilganda tekshirilgan, shuning uchun faqat joy bandligi qaraladi. Telefon va kompyuterda yer sal farq
   qiladi, qayta tekshirilsa bir qurilmada qo'yilgan narsa ikkinchisida yo'qolib qolardi. */
const bosh=(t,x,z)=>cellsOf(t,x,z).every(p=>cell(...p)&&!occ.has(key(...p)));
function tikla(d){const e={t:d.t,x:d.x,z:d.z,r:d.r&3,c:Number.isFinite(d.c)?abs(floor(d.c)):undefined};
 if(!KIND[e.t]){if(bosh(e.t,e.x,e.z))addItem(e);return}
 if(!canPlace(e.t,e.x,e.z)){let b=null;for(const q of cells){const l=hypot(q.X-e.x+HALF-.5,q.Z-e.z+HALF-.5);if((!b||l<b.l)&&walk(q.X,q.Z))b={l,q}}if(!b)return;e.x=floor(b.q.X+HALF);e.z=floor(b.q.Z+HALF)}addItem(e)}
async function start(){await tick();applyMood(0);let l=null,m=0;try{l=JSON.parse(localStorage.getItem('jonli-orol-v1')||'null');m=+localStorage.getItem('jonli-orol-vaqt')||0}catch(e){}
 const ids=new Set(TOOLS.map(t=>t[0])),eski=Array.isArray(l);l=(eski?l:first()).filter(d=>d&&d.t!=='erase'&&ids.has(d.t)&&Number.isInteger(d.x)&&Number.isInteger(d.z)&&cell(d.x,d.z));
 l=[...l.filter(d=>!KIND[d.t]),...l.filter(d=>KIND[d.t]).slice(0,60)];
 let n=0;for(const d of l){if(eski)tikla(d);else if(canPlace(d.t,d.x,d.z))addItem(d);if(++n%12===0)await tick()}bake();thumbs();if(m>0&&m<3)applyMood(want=m);await tick();update(.016);draw();window.orolTayyor=true;$('load').style.opacity=0;setTimeout(()=>$('load').remove(),1200);clock.l=performance.now();requestAnimationFrame(loop)}
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();const l=document.createElement('div');l.id='load';document.body.append(l);window.orolTayyor=false;xato()});
if(window.dastur){const b=document.createElement('button');b.textContent='O‘yindan chiqish';b.style.gridColumn='1/-1';b.onclick=()=>dastur.chiq();document.querySelector('.acts').append(b)}
start();

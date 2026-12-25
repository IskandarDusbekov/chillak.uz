// Dunyo: relyef, ilon izi ariq, suv, o't va osmon.
'use strict';
const $=i=>document.getElementById(i);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, rr=(a,b)=>a+(b-a)*rnd(), RR=(a,b)=>a+(b-a)*Math.random();
const V3=THREE.Vector3, C=h=>new THREE.Color(h);
const cv=$('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.3;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(46,1,.5,700);
scene.fog=new THREE.Fog(0xbfe0e8,55,300);
const hemi=new THREE.HemisphereLight(0xdcefff,0xa8955c,1.7), sun=new THREE.DirectionalLight(0xfff0d0,3.2);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0005; sun.shadow.normalBias=.05;
{const s=sun.shadow.camera;s.left=s.bottom=-30;s.right=s.top=30;s.near=10;s.far=160}
scene.add(hemi,sun,sun.target);
const U={T:{value:0},sunDir:{value:new V3(.4,.7,.3)},sunCol:{value:C(0xfff0d0)},skyA:{value:C(0x3f9fd8)},skyB:{value:C(0xcdeaf0)},wet:{value:null},hmap:{value:null},fogC:{value:scene.fog.color},ctr:{value:new THREE.Vector2()},pl:{value:new THREE.Vector4(.5,.5,15,1)},res:{value:new THREE.Vector2(1,1)},lm:{value:null},lamp:{value:0},amb:{value:1},star:{value:0},refl:{value:null},uTM:{value:new THREE.Matrix4()},rf:{value:0}};

/* ---------- joylashuv ---------- */
const NG=5, GX=[-64,-32,0,32,64], ME=DOST?DOST.orin:2, JX=GX.map(g=>g-11.2), TAU=Math.PI*2;
const GN=17, GR=27, CS=1.6, GZ=6;                       // bog' to'ri: 17x27 katak, 1.6 m
const cellX=(g,c)=>GX[g]-13.6+CS*(c+.5), cellZ=r=>GZ+CS*(r+.5);
const LEV=[[11,8],[14,12],[17,17],[17,27]];     // bog' kattaligi (ustun, qator)
const FX0=-100,FX1=100,FZ0=-20,FZ1=52,FS=.4,FW=501,FH=181;
function zcr(x){const p=(x+11.2)*TAU/32,e=sm(-101,-91,x)*(1-sm(82,92,x)),q=p+.55*Math.sin(p);return .4-e*(4.1+.9*Math.sin(x*.11))*(1-Math.cos(q))}
const ZT=new Float32Array(2101);for(let i=0;i<=2100;i++)ZT[i]=zcr(-105+i*.1);
const zc=x=>{const f=clamp((x+105)*10,0,2099),i=f|0;return lerp(ZT[i],ZT[i+1],f-i)};
const zsl=x=>(zc(x+.2)-zc(x-.2))/.4, mainD=(x,z)=>Math.abs(z-zc(x))/Math.hypot(1,zsl(x));
const POND={x:92,z:0,r:8}, LAKE={x:-126,z:-8,r:25.5};
function noise(x,z){const f=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
  const X=Math.floor(x),Z=Math.floor(z),u=x-X,v=z-Z,a=u*u*(3-2*u),b=v*v*(3-2*v);
  return lerp(lerp(f(X,Z),f(X+1,Z),a),lerp(f(X,Z+1),f(X+1,Z+1),a),b)}
const fbm=(x,z)=>noise(x,z)*.5+noise(x*2.1+5,z*2.1)*.28+noise(x*4.3,z*4.3+9)*.15+noise(x*9,z*9)*.07;
/* qazilgan ariqchalar */
const DUG=GX.map(()=>new Float32Array(GN*GR));   // 0..1 chuqurlik
const POOL=GX.map(()=>new Uint8Array(GN*GR));    // ko'l kataklari
const pool=(g,c,r)=>c<0||r<0||c>=GN||r>=GR?0:POOL[g][r*GN+c];
const dug=(g,c,r)=>c<0||r<0||c>=GN||r>=GR?0:DUG[g][r*GN+c];
const segD=(px,pz,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz));return Math.hypot(px-ax-dx*t,pz-az-dz*t)};
const prof=d=>d<.74?.04-.5*Math.pow(1-(d/.74)**2,.6):.09*Math.exp(-((d-.92)**2)*22);
const OC=4,OX=GX[ME]-13.6+CS*4.5;let OUTON=false;  // ortiqcha suv yo'li
function ditch(h,x,z){
  const g=Math.floor((x+80)/32);if(g<0||g>=NG)return h;
  if(z<6.2&&z>.2){const d=Math.abs(x-JX[g]);if(d<1.4)h=d<.74?Math.min(h,prof(d)):Math.max(h,h>-.05?prof(d):-9)}
  if(OUTON&&z<6.2){const d=Math.abs(x-OX);if(d<1.4&&z>zc(OX)+.9)h=d<.74?Math.min(h,prof(d)):Math.max(h,h>-.05?prof(d):-9)}
  if(z<GZ-1.2)return h;
  const c0=Math.floor((x-GX[g]+13.6)/CS),r0=Math.floor((z-GZ)/CS);let best=9,bv=0;
  for(let c=c0-1;c<=c0+1;c++)for(let r=r0-1;r<=r0+1;r++){const v=dug(g,c,r);if(v<=0)continue;const X=cellX(g,c),Z=cellZ(r);
    let d=Math.hypot(x-X,z-Z)+.05,q=v;const a=dug(g,c+1,r),b=dug(g,c,r+1);
    if(a>0){const e=segD(x,z,X,Z,X+CS,Z);if(e<d){d=e;q=Math.min(v,a)}}
    if(b>0){const e=segD(x,z,X,Z,X,Z+CS);if(e<d){d=e;q=Math.min(v,b)}}
    if(c===1&&r===0){const e=segD(x,z,X,Z,X,Z-CS);if(e<d)d=e}
    if(d<best){best=d;bv=q}}
  const u=(x-GX[g]+13.6)/CS-.5,v=(z-GZ)/CS-.5,ci=Math.floor(u),ri=Math.floor(v),a=u-ci,b=v-ri,q=lerp(lerp(pool(g,ci,ri),pool(g,ci+1,ri),a),lerp(pool(g,ci,ri+1),pool(g,ci+1,ri+1),a),b);
  if(q>.02){h+=.1*sm(.02,.3,q)*(1-sm(.3,.42,q));h=lerp(h,-1.02+noise(x*1.5,z*1.5)*.12,sm(.36,.86,q))}
  if(best<1.5&&!(q>.4&&best>=.74))h=best<.74?Math.min(h,lerp(h,prof(best),bv)):h+prof(best)*bv;
  return h}
function height(x,z){
  const ax=Math.abs(x);let h=0;
  const hill=Math.max(sm(-34,-96,z),sm(60,112,z),sm(106,165,ax));
  h+=hill*(5+fbm(x*.022+9,z*.022)*26);
  if(x>-104&&x<94&&z<8&&z>-16){const d=mainD(x,z);
    if(d<4)h+=.17*Math.exp(-((d-2.35)**2)*3)*(.6+noise(x*.6,z*.6)*.8);
    if(d<2.05)h=Math.min(h,.1-1.12*Math.pow(1-(d/2.05)**2,.62)+noise(x*1.4,z*1.4)*.07)}
  const pd=Math.hypot(x-POND.x,z-POND.z);if(pd<POND.r+1.5)h=Math.min(h,-1.2*sm(POND.r+1.2,POND.r-2.5,pd)+h*.2);
  const ld=Math.hypot((x-LAKE.x),(z-LAKE.z)*.8);if(ld<LAKE.r+14)h=lerp(h,-4,sm(LAKE.r+3,LAKE.r-9,ld))*1+(ld>LAKE.r-2?0:0);
  if(z>-5&&z<50)h=ditch(h,x,z);
  return h}
const BR=GX.map(g=>({x:g,z:zc(g)}));
const ROADM=new Uint8Array(GN*GR);                // 1 tosh yo'l, 2 ariqcha ustidagi plita
const roadAt=(x,z)=>{const c=Math.floor((x-GX[ME]+13.6)/CS),r=Math.floor((z-GZ)/CS);return c<0||r<0||c>=GN||r>=GR?0:ROADM[r*GN+c]};
function groundY(x,z){if(z>GZ){const q=roadAt(x,z);if(q)return q===2?.15:Math.max(.05,height(x,z)+.04)}for(const b of BR)if(Math.abs(x-b.x)<1.25){const d=Math.abs(z-b.z);if(d<3.9)return Math.max(height(x,z),.95*(1-(d/3.9)**2)+.02)}return height(x,z)}
const LVL=[0,0,0,0,0];                             // har bog'ning hozirgi kattaligi
const inGarden=(x,z)=>{if(z<5||x<-80||x>80)return false;const g=Math.min(4,Math.floor((x+80)/32)),L=LEV[LVL[g]];return x>GX[g]-15.4&&x<GX[g]-13.4+L[0]*CS&&z<GZ+.2+L[1]*CS};

/* ---------- namlik va balandlik xaritalari ---------- */
const WX=200,WZ=72,wetF=new Float32Array(WX*WZ),wetD=new Uint8Array(WX*WZ);
const wetTex=new THREE.DataTexture(wetD,WX,WZ,THREE.RedFormat);wetTex.minFilter=wetTex.magFilter=THREE.LinearFilter;wetTex.unpackAlignment=1;wetTex.needsUpdate=true;U.wet.value=wetTex;
const hD=new Uint8Array(FW*FH*4),hTex=new THREE.DataTexture(hD,FW,FH,THREE.RGBAFormat);hTex.minFilter=hTex.magFilter=THREE.LinearFilter;U.hmap.value=hTex;
const LW=400,LH=144,lD=new Uint8Array(LW*LH*4),lTex=new THREE.DataTexture(lD,LW,LH,THREE.RGBAFormat);lTex.minFilter=lTex.magFilter=THREE.LinearFilter;lTex.needsUpdate=true;U.lm.value=lTex;
const LIT=(xz)=>`totalEmissiveRadiance+=diffuseColor.rgb*texture2D(lm,(${xz}+vec2(100.,20.))/vec2(200.,72.)).rgb*lamp;`;
const BMP='vec3 bmp(vec3 n,float h,float s){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-s*g);}\n';
const pathZ=x=>-14+Math.sin(x*.06)*.9;
const NOG=[];                                    // o't o'smaydigan doiralar {x,z,r}
function grassAt(x,z,h){if(h<-.12)return 0;let d=1;
  d*=sm(1.3,2.3,Math.abs(z-pathZ(x))+noise(x*.8,z*.8)*.6);
  for(const g of GX){const a=Math.abs(x-g)+noise(x*1.1,z*1.1)*.7;if(z>-14&&z<6.5)d*=sm(.7,1.7,a)}
  if(z<-20.5)d=0;for(const o of NOG){const q=Math.hypot(x-o.x,z-o.z);if(q<o.r+1)d*=sm(o.r,o.r+.9,q)}
  if(inGarden(x,z)){d*=.55;if(z>GZ&&roadAt(x,z)===1)d=0}return d}

/* ---------- teksturalar ---------- */
function canvasTex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function tile(n,f){return canvasTex(n,n,g=>{const im=g.createImageData(n,n);const per=(x,y,k)=>{const u=x/n*k,v=y/n*k,h=(a,b)=>{const s=Math.sin(((a%k+k)%k)*127.1+((b%k+k)%k)*311.7+k)*43758.5453;return s-Math.floor(s)};const X=Math.floor(u),Y=Math.floor(v),p=u-X,q=v-Y,a=p*p*(3-2*p),b=q*q*(3-2*q);return lerp(lerp(h(X,Y),h(X+1,Y),a),lerp(h(X,Y+1),h(X+1,Y+1),a),b)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=f(per,x,y),i=(y*n+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=clamp(v)*255;im.data[i+3]=255}g.putImageData(im,0,0)},1)}
const soilTex=tile(256,(p,x,y)=>{const a=p(x,y,6)*.3+p(x,y,14)*.25+p(x,y,34)*.25+p(x,y,80)*.2;const k=p(x,y,48);return .62+a*.45+(k>.8?(k-.8)*.9:0)-(k<.15?.16:0)});
function leaf(g,x,y,l,wd,a,c,c2){g.save();g.translate(x,y);g.rotate(a);const gr=g.createLinearGradient(0,-wd,0,wd);gr.addColorStop(0,c);gr.addColorStop(.5,c2);gr.addColorStop(1,c);g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.25,-wd,l*.75,-wd*.8,l,0);g.bezierCurveTo(l*.75,wd*.8,l*.25,wd,0,0);g.fill();g.strokeStyle='#ffffff30';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(l*.92,0);g.stroke();g.restore()}
const leafTex=canvasTex(256,256,g=>{ // novdalar va ko'p mayda barglar
  for(let b=0;b<7;b++){const a=b*.9+rr(-.2,.2);let x=128,y=128;g.strokeStyle='#8a7358';g.lineWidth=3;g.beginPath();g.moveTo(x,y);const L=[];for(let k=0;k<7;k++){x+=Math.cos(a+Math.sin(k)*.3)*15;y+=Math.sin(a+Math.sin(k)*.3)*15;g.lineTo(x,y);L.push([x,y,a])}g.stroke();
   for(const[X,Y,A]of L)for(const s of[-1,1]){const v=165+rnd()*90|0,q=v*.82|0;leaf(g,X,Y,rr(24,36),rr(7,10.5),A+s*rr(.5,1.25),`rgb(${v},${v},${v*.9|0})`,`rgb(${q},${q},${q*.9|0})`)}}});
leafTex.generateMipmaps=true;

/* ---------- relyef ---------- */
const cS=C(0xb98a58),cS2=C(0x9c7044),cGd=C(0x9fa04a),cG=C(0x6f9638),cP=C(0xd6bb8c),cP2=C(0xc2a273),cBed=C(0xa98d66),cBed2=C(0x8d7656),cHill=C(0x7f9a4c),cRock=C(0x9d907c),cSnow=C(0xf4f8fb);
const TA=new THREE.Color();
function groundCol(x,z,h,gr,o){const n=fbm(x*.4,z*.4),m=noise(x*.07+40,z*.07);
  if(inGarden(x,z))o.copy(cS2).lerp(cS,n*1.4).lerp(cGd,.12+.2*m);
  else{o.copy(cP2).lerp(cP,n*1.3);TA.copy(cGd).lerp(cG,clamp(m*.9+n*.5));o.lerp(TA,clamp(gr*1.1))}
  if(z<-20.5){TA.copy(cGd).lerp(cG,clamp(m+n*.4));o.copy(TA)}
  if(h<-.05){TA.copy(cBed2).lerp(cBed,n*1.5);o.lerp(TA,sm(-.03,-.25,h))}
  if(h>4){o.lerp(cHill,.5);o.lerp(cRock,sm(10,24,h+n*8)*.8)}return o}
const gmat=new THREE.MeshStandardMaterial({vertexColors:true,map:soilTex,roughness:.95});
gmat.onBeforeCompile=s=>{s.uniforms.wetT=U.wet;s.uniforms.hm=U.hmap;s.uniforms.lm=U.lm;s.uniforms.lamp=U.lamp;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform sampler2D wetT;uniform sampler2D hm,lm;uniform float lamp;').replace('void main() {',BMP+'float gWet=0.,gBh=0.;void main() {').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.95,.42,gWet);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=bmp(normal,gBh,.07);').replace('#include <emissivemap_fragment>',LIT('vWP.xz')).replace('#include <color_fragment>',`#include <color_fragment>
  vec2 wu=(vWP.xz+vec2(100.,20.))/vec2(200.,72.);
  diffuseColor.rgb*=.75+.5*texture2D(map,vWP.xz*.043).r;gBh=texture2D(map,vWP.xz*.5).r+texture2D(map,vWP.xz*1.7).r*.5;
  if(wu.x>0.&&wu.x<1.&&wu.y>0.&&wu.y<1.){float w=texture2D(wetT,wu).r;
    gWet=smoothstep(.45,.95,w)*smoothstep(.02,-.12,vWP.y);float g=texture2D(map,vWP.xz*.09+.3).r;float d=texture2D(hm,wu).g;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.46,.43,.40),smoothstep(.15,.8,w)*(1.-.45*step(-.1,vWP.y)*d));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.19,.035)*(.6+g*.6),smoothstep(.08,.55,w)*smoothstep(.0,.5,d)*.8);}`)};
const PATCH=[];
function fillPatch(p,i0,i1,j0,j1){const{x0,z0,st,nx,g}=p,P=g.attributes.position,Nn=g.attributes.normal,K=g.attributes.color,e=st*.6,v=new V3(),o=new THREE.Color();
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=x0+i*st,z=z0+j*st,h=height(x,z),k=j*(nx+1)+i;P.setXYZ(k,x,h,z);
    v.set(height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)).normalize();Nn.setXYZ(k,v.x,v.y,v.z);
    const gr=grassAt(x,z,h);groundCol(x,z,h,gr,o);K.setXYZ(k,o.r,o.g,o.b);
    if(st===FS){const q=(Math.round((z-FZ0)/FS)*FW+Math.round((x-FX0)/FS))*4;hD[q]=clamp((h+1.5)/3)*255;hD[q+1]=gr*255;hD[q+2]=inGarden(x,z)?255:0;hD[q+3]=255}}
  P.needsUpdate=Nn.needsUpdate=K.needsUpdate=true}
function patch(x0,x1,z0,z1,st,skip){const nx=Math.round((x1-x0)/st),nz=Math.round((z1-z0)/st),n=(nx+1)*(nz+1),ix=[],uv=new Float32Array(n*2);
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){uv[(j*(nx+1)+i)*2]=(x0+i*st)/4;uv[(j*(nx+1)+i)*2+1]=(z0+j*st)/4}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(skip&&skip(x0+(i+.5)*st,z0+(j+.5)*st))continue;const a=j*(nx+1)+i,b=a+1,d=a+nx+1;ix.push(a,d,b,b,d,d+1)}
  const g=new THREE.BufferGeometry();for(const k of['position','normal','color'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(ix);
  const p={x0,z0,st,nx,nz,g};fillPatch(p,0,nx,0,nz);g.computeBoundingSphere();const m=p.m=new THREE.Mesh(g,gmat);m.receiveShadow=true;scene.add(m);return p}
function buildTerrain(){for(let x=-100;x<100;x+=20)PATCH.push(patch(x,x+20,FZ0,FZ1,FS));patch(-240,240,-212,168,4,(x,z)=>x>-100&&x<100&&z>-20&&z<52);hTex.needsUpdate=true}
function redig(x,z,R=2.6){for(const p of PATCH){if(x+R<p.x0||x-R>p.x0+20)continue;const i0=clamp(Math.floor((x-R-p.x0)/FS),0,p.nx),i1=clamp(Math.ceil((x+R-p.x0)/FS),0,p.nx),j0=clamp(Math.floor((z-R-p.z0)/FS),0,p.nz),j1=clamp(Math.ceil((z+R-p.z0)/FS),0,p.nz);fillPatch(p,i0,i1,j0,j1)}hTex.needsUpdate=true}

/* ---------- osmon va tog'lar ---------- */
const sky=new THREE.Mesh(new THREE.SphereGeometry(600,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{T:U.T,a:U.skyA,b:U.skyB,sd:U.sunDir,sc:U.sunCol,amb:U.amb,star:U.star},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,sd,sc;uniform float T,amb,star;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(b,a,pow(y,.55));float s=max(dot(v,normalize(sd)),0.);
 c+=sc*(pow(s,350.)*3.*amb+pow(s,14.)*.28*amb);
 if(star>.01){vec2 sp=v.xz/(v.y+.35)*46.;vec2 si=floor(sp);float sr=h(si);c+=star*step(.93,sr)*smoothstep(.12,.02,length(fract(sp)-.5-.3*vec2(h(si+3.)-.5,h(si+7.)-.5)))*(.5+.5*sin(T*2.+sr*90.))*smoothstep(.02,.2,v.y)*1.4;
  float md=length(v-normalize(sd));c+=star*(vec3(1.,.96,.84)*2.6*smoothstep(.052,.048,md)*(.82+.18*n(v.xy*60.))+vec3(.3,.38,.6)*exp(-md*7.)*.5);}
 if(v.y>.03){vec2 p=v.xz/(v.y+.18)*1.5+T*.006;float k=n(p)*.55+n(p*2.3)*.28+n(p*5.)*.17;c=mix(c,(vec3(1.)*.96+sc*.06)*mix(.09,1.,amb),smoothstep(.52,.8,k)*.85*smoothstep(.03,.2,v.y));}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sky.renderOrder=-2;scene.add(sky);
{const p=[],c=[],ix=[],n=200,J=16,o=new THREE.Color();
 const mh=(x,z,t)=>{let a=0,s=1,f=.016;for(let i=0;i<4;i++){a+=(1-Math.abs(noise(x*f+i*17,z*f)*2-1))*s;s*=.5;f*=2.05}a/=1.9;return Math.pow(a,1.7)*Math.sin(clamp(t)*Math.PI*.62)};
 for(let j=0;j<=J;j++)for(let i=0;i<=n;i++){const a=(i%n)/n*TAU,x=Math.cos(a),z=Math.sin(a),t=j/J,R=185+t*230,X=x*R,Z=z*R*.95;const k=.42+.58*Math.pow(clamp(-z*.6-x*.55+.45),.8);
  const h=-3+mh(X,Z,t)*128*k;p.push(X-20,h,Z-10);const sl=noise(X*.05,Z*.05);o.set(0x6f8f55).lerp(TA.set(0x8a8272),sm(12,34,h+sl*14)).lerp(cSnow,sm(44,60,h+sl*16)).lerp(TA.set(0xa9c9da),.16+.32*t);c.push(o.r,o.g,o.b)}
 for(let j=0;j<J;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1;ix.push(a,b,d,b,d+1,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();{const q=g.attributes.normal;for(let i=0;i<q.count;i++)if(q.getY(i)<0)q.setXYZ(i,-q.getX(i),-q.getY(i),-q.getZ(i))}
 scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,fog:false,side:THREE.FrontSide})));scene.children.at(-1).material.side=THREE.DoubleSide}

/* ---------- suv tarmog'i ---------- */
const DX=.8,cells=[],W=[],VEL=[],BLK=[],chans=[];
function chan(pts,o){const base=cells.length;pts.forEach((p,i)=>{const q=pts[Math.min(i+1,pts.length-1)],r=pts[Math.max(i-1,0)],l=Math.hypot(q[0]-r[0],q[1]-r[1])||1;
  cells.push({x:p[0],z:p[1],tx:(q[0]-r[0])/l,tz:(q[1]-r[1])/l,...o,nxt:i<pts.length-1?base+i+1:-1,br:-1,dam:-1,s:i*DX});W.push(0);VEL.push(0);BLK.push(0)});const c={base,n:pts.length};chans.push(c);return c}
const mp=[];for(let x=-101;x<88;){mp.push([x,zc(x)]);let q=DX/Math.hypot(1,zsl(x));q=DX/Math.hypot(1,zsl(x+q/2));x+=q}
const MAIN=chan(mp,{a:2.2,hw:2.05,bed:-.98,k:.72,main:1,g:-1}),MN=MAIN.n;
const mi=x=>{let a=0,b=MN-1;while(b-a>1){const m=(a+b)>>1;cells[m].x<=x?a=m:b=m}return Math.abs(cells[b].x-x)<Math.abs(cells[a].x-x)?b:a};
const FUR=GX.map((_,g)=>{const z0=zc(JX[g])+.7,f=chan(Array.from({length:Math.floor((6.2-z0)/DX)+2},(_,i)=>[JX[g],Math.min(6.5,z0+i*DX)]),{a:.9,hw:.8,bed:-.43,k:.33,main:0,g});f.j=mi(JX[g]);cells[f.j].br=f.base;cells[f.j].dam=f.j+1;return f});
const OUT=(()=>{const z1=zc(OX)+.8,n=Math.ceil((6.4-z1)/DX)+1,c=chan(Array.from({length:n},(_,i)=>[OX,Math.max(z1,6.4-i*DX)]),{a:.9,hw:.8,bed:-.43,k:.33,main:0,g:-2,out:1});return c})(),OUTI=mi(OX);let retV=0;
const N=cells.length;let Qin=3,pondFull=.5;
const INB=new Float32Array(NG);                    // qo'shni suv kirishiga tiqilgan narsa: 0..1
const FLOW=new Float32Array(N),order=[];chans.slice().reverse().forEach(c=>{for(let i=c.n-1;i>=0;i--)order.push(c.base+i)});
/* bog' ichidagi suv: 2D to'r */
const GW=GX.map(()=>new Float32Array(GN*GR)),GXF=GX.map(()=>new Float32Array(GN*GR)),GZF=GX.map(()=>new Float32Array(GN*GR)),GS=GX.map(()=>new Float32Array(GN*GR));
const VOL=.9;
function simGrid(g,dt){const w=GW[g],fx=GXF[g],fz=GZF[g],d=DUG[g],s=GS[g],dm=Math.exp(-dt*1.5);
  for(let r=0;r<GR;r++)for(let c=0;c<GN;c++){const i=r*GN+c;if(d[i]<.6){fx[i]=fz[i]=0;if(w[i]>0)w[i]=0;continue}
    fx[i]=c<GN-1&&d[i+1]>=.6?(fx[i]+(w[i]-w[i+1])*20*dt)*dm:0;fz[i]=r<GR-1&&d[i+GN]>=.6?(fz[i]+(w[i]+.03-w[i+GN])*20*dt)*dm:0}
  for(let i=0;i<GN*GR;i++){if(d[i]<.6)continue;const c=i%GN;let o=Math.max(0,fx[i])+Math.max(0,fz[i])+(c?Math.max(0,-fx[i-1]):0)+(i>=GN?Math.max(0,-fz[i-GN]):0);o*=dt;
    if(o>w[i]*.9){const k=w[i]*.9/o;if(fx[i]>0)fx[i]*=k;if(fz[i]>0)fz[i]*=k;if(c&&fx[i-1]<0)fx[i-1]*=k;if(i>=GN&&fz[i-GN]<0)fz[i-GN]*=k}}
  for(let i=0;i<GN*GR;i++){if(d[i]<.6)continue;const c=i%GN;w[i]+=dt*((c?fx[i-1]:0)-fx[i]+(i>=GN?fz[i-GN]:0)-fz[i]);s[i]=clamp(s[i]+(w[i]>.06?dt/10:-dt/60));w[i]-=(POOL[g][i]?.004:.028+.05*(1-s[i]))*dt*Math.min(1,w[i]*6);if(w[i]<.002)w[i]=0}}
function addGrid(g,q){const i=1,rm=Math.max(0,1.06-GW[g][i])*VOL,a=Math.min(q,rm);GW[g][i]+=a/VOL;return a}
const spd=w=>3+7*Math.min(w,1.25);
function simWater(dt){
  for(const i of order){const c=cells[i];let w=W[i];if(w<=0){FLOW[i]=0;VEL[i]*=.9;continue}
    const sp=spd(w),vol=w*c.a*DX;let used=0;
    if(c.br>=0){const cl=BLK[c.dam];if(cl>0){const b=cells[c.br];let q=Math.min(cl*(1-INB[b.g])*c.a*w*sp*dt,Math.max(0,1.1-W[c.br])*b.a*DX,vol*.45);W[c.br]+=q/(b.a*DX);used+=q}}
    let q=0;
    if(c.nxt>=0){const n=cells[c.nxt];q=c.a*w*sp*dt*(1-BLK[i])*clamp(1+(w-W[c.nxt])*5,0,1.35);if(BLK[i]>0&&w>1.02)q+=(w-1.02)*c.a*20*dt;
      q=Math.min(q,Math.max(0,1.2-W[c.nxt])*n.a*DX,vol*.7-used);if(q<0)q=0;W[c.nxt]+=q/(n.a*DX)}
    else if(c.main){q=Math.min(vol*.7,c.a*w*sp*dt);pondFull=clamp(pondFull+q*.0008)}
    else if(c.out){q=Math.min(vol*.6,c.a*w*sp*dt,Math.max(0,1.15-W[OUTI])*2.2*DX);W[OUTI]+=q/(2.2*DX);retV+=q}
    else q=addGrid(c.g,Math.min(vol*.6,c.a*w*sp*dt));
    used+=q;FLOW[i]=q/dt;w-=used/(c.a*DX)+(c.main?.003:.004)*dt;W[i]=w<.0015?0:w;
    VEL[i]=lerp(VEL[i],Math.min(9,FLOW[i]/(c.a*Math.max(w,.08))),.12)}
  if(OUTON){const v=GW[ME][OC];if(v>.7){const q=Math.min((v-.7)*5*dt,Math.max(0,1.05-W[OUT.base])*.9*DX);GW[ME][OC]-=q/VOL;W[OUT.base]+=q/(.9*DX)}}
  W[0]=Math.min(1.2,W[0]+Qin*dt/(2.2*DX));simN++;for(let g=0;g<NG;g++){const k=Math.abs(GX[g]-simX)<40?2:4;if((simN+g)%k===0)simGrid(g,dt*k)}}
let simN=0,simX=0;
/* suv yuzasi */
const waterMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{T:U.T,sd:U.sunDir,sc:U.sunCol,sky:U.skyB,skyA:U.skyA,fogC:U.fogC,amb:U.amb,refl:U.refl,uTM:U.uTM,rk:U.rf,lm:U.lm,lamp:U.lamp},
 vertexShader:`attribute vec4 aF;varying vec4 vF;varying vec3 wp;varying float fd;void main(){vF=aF;vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vec4 m=viewMatrix*w;fd=-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`varying vec4 vF;varying vec3 wp;varying float fd;uniform float T;uniform vec3 sd,sc,sky,skyA,fogC;uniform float amb,rk,lamp;uniform sampler2D refl,lm;uniform mat4 uTM;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 vec2 ax,ay;
 float L(vec2 p){vec2 q=vec2(dot(p,ax)*.75,dot(p,ay)*2.);return n(q)*.55+n(q*2.4+7.)*.33+n(p*6.)*.12;}
 float F(vec2 p,vec2 v){float t=T*.8,a=fract(t),b=fract(t+.5);return mix(L(p-v*a),L(p+3.7-v*b),abs(1.-2.*a));}
 void main(){float w=vF.x,fo=vF.y;vec2 v=vF.zw*.62;float vl=length(v);
 float an=vl>.05?1.:0.;ax=mix(vec2(1.,0.),v/max(vl,.001),an);ay=vec2(-ax.y,ax.x);vec2 p=wp.xz;vec2 dv=v+vec2(.12,.07);
 float k=F(p,dv),kx=F(p+vec2(.09,0.),dv)-k,ky=F(p+vec2(0.,.09),dv)-k;
 float rough=.9+min(vl,4.)*.16;vec3 N=normalize(vec3(-kx*rough,1.,-ky*rough));vec3 V=normalize(cameraPosition-wp);
 float fr=.04+.62*pow(1.-max(dot(N,V),0.),3.2);
 vec3 body=mix(vec3(.15,.28,.21),vec3(.01,.22,.25),smoothstep(.05,.5,w));
 body+=vec3(.05,.20,.19)*smoothstep(.40,.75,k);
 vec3 rf=mix(sky,skyA,clamp(reflect(-V,N).y*1.2,0.,1.))*vec3(.62,.88,.96);body*=mix(.12,1.,amb);
 if(rk>.5){vec4 q=uTM*vec4(wp,1.);vec2 ru=q.xy/q.w+N.xz*vec2(.05,.08);rf=mix(rf,texture2D(refl,clamp(ru,.003,.997)).rgb,.92);fr=.06+.94*pow(1.-max(dot(N,V),0.),2.6);}
 body+=body*texture2D(lm,(wp.xz+vec2(100.,20.))/vec2(200.,72.)).rgb*lamp;vec3 c=mix(body,rf,clamp(fr*mix(.95,1.,rk),0.,mix(.4,.82,rk)));
 vec3 H=normalize(V+normalize(sd));float hs=max(dot(N,H),0.);c+=sc*(pow(hs,220.)*2.2+pow(hs,40.)*.12);
 float f=smoothstep(.84-fo*.52,.97-fo*.42,k+.02*min(vl,3.));c=mix(c,vec3(.90,.96,.97)*mix(.14,1.,amb),f*.85);
 float al=smoothstep(.0,.08,w)*mix(mix(.62,.9,smoothstep(.1,.8,w)),.98,max(f,fr));
 c=mix(c,fogC,smoothstep(55.,300.,fd));gl_FragColor=vec4(c,al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
const wgeo=new THREE.BufferGeometry(),wp=new Float32Array(N*15),wf=new Float32Array(N*20);
{const ix=[];for(const c of chans)for(let i=0;i<c.n;i++){const k=c.base+i,q=cells[k];for(let s=0;s<5;s++){const o=(s-2)*.5*q.hw;wp[k*15+s*3]=q.x-q.tz*o;wp[k*15+s*3+2]=q.z+q.tx*o}
  if(i<c.n-1)for(let s=0;s<4;s++){const a=k*5+s;ix.push(a,a+1,a+5,a+1,a+6,a+5)}}
 wgeo.setAttribute('position',new THREE.BufferAttribute(wp,3).setUsage(THREE.DynamicDrawUsage));wgeo.setAttribute('aF',new THREE.BufferAttribute(wf,4).setUsage(THREE.DynamicDrawUsage));wgeo.setIndex(ix)}
const water=new THREE.Mesh(wgeo,waterMat);water.frustumCulled=false;water.renderOrder=1;scene.add(water);
const wy=i=>cells[i].bed+(cells[i].main?Math.pow(W[i],.6):W[i])*cells[i].k, gwy=w=>-.41+w*.33;
const GV=35,GW2=55,GMESH=GX.map((gx,g)=>{const p=new Float32Array(GV*GW2*3),f=new Float32Array(GV*GW2*4),ix=[],nb=[];
  for(let b=0;b<GW2;b++)for(let a=0;a<GV;a++){const i=b*GV+a;p[i*3]=gx-13.6+a*.8;p[i*3+2]=GZ+b*.8;p[i*3+1]=-2;const l=[];for(const c of a%2?[(a-1)/2]:[a/2-1,a/2])for(const r of b%2?[(b-1)/2]:[b/2-1,b/2])if(c>=0&&r>=0&&c<GN&&r<GR)l.push(r*GN+c);nb.push(l);if(a<GV-1&&b<GW2-1)ix.push(i,i+GV,i+1,i+1,i+GV,i+GV+1)}
  const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));ge.setAttribute('aF',new THREE.BufferAttribute(f,4).setUsage(THREE.DynamicDrawUsage));ge.setIndex(ix);const m=new THREE.Mesh(ge,waterMat);m.frustumCulled=false;m.renderOrder=1;scene.add(m);return{m,p,f,nb}});
function drawWater(t,px){
  for(let i=0;i<N;i++){const c=cells[i],w=W[i],pw=c.s>0?W[i-1]:w,front=w>.01&&c.nxt>=0&&(W[c.nxt]<.05||W[Math.min(N-1,c.nxt+2)]<.04)?.8:0;
    const y=w>.004?wy(i):c.bed-.12,f=clamp(front+Math.max(0,pw-w)*2.4+Math.max(0,VEL[i]-6)*.14),vx=c.tx*VEL[i],vz=c.tz*VEL[i];
    for(let s=0;s<5;s++){wp[i*15+s*3+1]=y+Math.sin(t*2.6+i*.7+s)*.01*Math.min(1.5,VEL[i]*.4)+(s===2?.02*Math.min(1,VEL[i]*.3):0);const o=i*20+s*4;wf[o]=w;wf[o+1]=lerp(wf[o+1],f,.2);wf[o+2]=vx;wf[o+3]=vz}}
  wgeo.attributes.position.needsUpdate=true;wgeo.attributes.aF.needsUpdate=true;
  for(let g=0;g<NG;g++){const M=GMESH[g],v=Math.abs(GX[g]-px)<44;M.m.visible=v;if(!v)continue;const w=GW[g],d=DUG[g],fx=GXF[g],fz=GZF[g];
    for(let i=0;i<GV*GW2;i++){let s=0,n=0,a=0,b=0;for(const k of M.nb[i])if(d[k]>=.6){s+=w[k];a+=fx[k]+(k%GN?fx[k-1]:0);b+=fz[k]+(k>=GN?fz[k-GN]:0);n++}
      if(!n||s<=.003){M.p[i*3+1]=-1.5;M.f[i*4]=0;continue}s/=n;M.p[i*3+1]=gwy(s);M.f[i*4]=s;const sp=.8/n/Math.max(.25,s);let vx=a*sp,vz=b*sp;const l=Math.hypot(vx,vz);if(l>4){vx*=4/l;vz*=4/l}M.f[i*4+1]=s<.1&&l>.5?.6:clamp((l-2)*.18);M.f[i*4+2]=lerp(M.f[i*4+2],vx,.15);M.f[i*4+3]=lerp(M.f[i*4+3],vz,.15)}
    M.m.geometry.attributes.position.needsUpdate=true;M.m.geometry.attributes.aF.needsUpdate=true}}
for(const [L,y,r,vx] of[[POND,-.5,POND.r+1,.1],[LAKE,-.42,LAKE.r+7,.35]]){const g=new THREE.CircleGeometry(r,48);g.rotateX(-Math.PI/2);if(L===LAKE)g.scale(1,1,1.25);const n=g.attributes.position.count,f=new Float32Array(n*4);for(let i=0;i<n;i++)f.set([.95,0,vx,.05],i*4);g.setAttribute('aF',new THREE.BufferAttribute(f,4));const m=new THREE.Mesh(g,waterMat);m.position.set(L.x,y,L.z);scene.add(m)}
let wPh=0;const wPut=(x,z,dt)=>{const gx=x+99.5,gz=z+19.5,x0=Math.round(gx),z0=Math.round(gz);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const X=x0+a,Z=z0+b;if(X<0||Z<0||X>=WX||Z>=WZ)continue;const u=X-gx,v=Z-gz,t=1-Math.sqrt(u*u+v*v)/3.2;if(t<=0)continue;const k=Z*WX+X,m=Math.min(1,t*1.5);if(wetF[k]<m)wetF[k]=Math.min(m,wetF[k]+dt*.16*(t+.3))}};
const wMain=dt=>{for(let i=0;i<N;i++)if(W[i]>.05)wPut(cells[i].x,cells[i].z,dt)},wGrid=(g,dt)=>{for(let i=0;i<GN*GR;i++)if(GW[g][i]>.05)wPut(cellX(g,i%GN),cellZ(i/GN|0),dt)},wUp=dt=>{for(let i=0;i<wetF.length;i++){const v=wetF[i]=Math.max(0,wetF[i]-dt/70);wetD[i]=v*255}wetTex.needsUpdate=true};
function wetStep(dt){wMain(dt);for(let g=0;g<NG;g++)wGrid(g,dt);wUp(dt)}
// har kadrda ozginadan: yurganda sakrash bo'lmasin
function wetTick(dt){wPh=(wPh+1)%14;const d=dt*14;if(wPh<NG)wGrid(wPh,d);else if(wPh===6)wMain(d);else if(wPh===8||wPh===13)wUp(d/2)}

/* ---------- o't: o'yinchi atrofida zich maysa ---------- */
let grass;const GRN=[11000,6500,3500],GLX=48,GLZ=48;
{const p=[],sh=[],ix=[];for(let k=0;k<6;k++){const a=k*1.05+.4,x=Math.cos(a),z=Math.sin(a),R=.08+.13*((k*37%10)/10),l=.24+.2*((k*53%10)/10),bx=x*R,bz=z*R,w=.021,q=p.length/3,ln=.09+.1*((k*71%10)/10);
  for(const[t,ww]of[[0,1],[.55,.8]]){const X=bx+x*ln*t*t,Z=bz+z*ln*t*t;p.push(X-z*w*ww,l*t,Z+x*w*ww,X+z*w*ww,l*t,Z-x*w*ww);sh.push(t,k/7,t,k/7)}p.push(bx+x*ln*1.5,l,bz+z*ln*1.5);sh.push(1,k/7);ix.push(q,q+1,q+2,q+1,q+3,q+2,q+2,q+3,q+4)}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('sh',new THREE.Float32BufferAttribute(sh,2));const nn=new Float32Array(p.length);for(let i=1;i<nn.length;i+=3)nn[i]=1;g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setIndex(ix);
 const o=new Float32Array(GRN[0]*4);for(let i=0;i<GRN[0];i++)o.set([rnd()*GLX,rnd()*GLZ,rnd()*TAU,rnd()],i*4);g.setAttribute('of',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=GRN[0];
 const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{T:U.T,wetT:U.wet,hm:U.hmap,ctr:U.ctr,lm:U.lm,lamp:U.lamp});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 sh;attribute vec4 of;uniform float T;uniform sampler2D wetT,hm;uniform vec2 ctr;varying vec3 gc;varying vec2 gx;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3((sh.y-.5)*.5,1.,.25));').replace('#include <begin_vertex>',`
  vec2 L=vec2(${GLX}.,${GLZ}.);vec2 b=mod(of.xy-ctr+L*.5,L)+ctr-L*.5;vec2 uv2=(b+vec2(100.,20.))/vec2(200.,72.);
  vec4 hh=texture2D(hm,(uv2*vec2(500.,180.)+.5)/vec2(501.,181.));float w=texture2D(wetT,uv2).r;float gn=smoothstep(.08,.6,w);
  vec2 e=abs(b-ctr)/(L*.5);float fd=1.-smoothstep(.82,1.,max(e.x,e.y));float ga=hh.b;
  float on=step(of.w*.98+.01,hh.g*mix(1.,.45+gn*.9,ga))*fd*step(0.,uv2.x)*step(uv2.x,1.)*step(0.,uv2.y)*step(uv2.y,1.);
  float r=fract(of.w*57.3),sz=(.75+r*.8)*mix(mix(.75,1.5,gn),mix(.4,1.0,gn),ga)*on;float ca=cos(of.z),sa=sin(of.z);
  vec3 transformed=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca)*vec3(1.+r*.5,1.,1.+r*.5)*sz;
  float wv=sin(T*1.7+b.x*.35+b.y*.2)*.6+sin(T*3.3+b.x*1.1-b.y*.7)*.35;transformed.xz+=vec2(.13,.05)*wv*sh.x*sh.x*sz;
  transformed+=vec3(b.x,hh.r*3.-1.5-.015,b.y);gx=b;
  float pt=sin(b.x*.23)*sin(b.y*.31+1.)*.5+.5;
  vec3 dry=mix(vec3(.50,.40,.16),vec3(.40,.38,.13),r),lush=mix(vec3(.10,.27,.03),vec3(.22,.38,.05),r*.6+pt*.4);
  gc=mix(mix(dry,lush,.45+.25*pt*(1.-ga)-.45*ga),lush,gn)*(.62+sh.x*.95);`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 gc;varying vec2 gx;uniform sampler2D lm;uniform float lamp;').replace('#include <color_fragment>','diffuseColor.rgb=gc;').replace('#include <emissivemap_fragment>',LIT('gx'))};
 grass=new THREE.Mesh(g,m);grass.frustumCulled=false;grass.receiveShadow=true;grass.layers.set(2);cam.layers.enable(2);scene.add(grass)}

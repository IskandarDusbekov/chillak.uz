// Buyumlar: uylar, daraxtlar, odamlar, zarralar.
'use strict';
/* ---------- geometriya yig'uvchi ---------- */
const OCT=new THREE.OctahedronGeometry(.5),BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(.5,.5,1,10),SPH=new THREE.SphereGeometry(.5,11,8),ICO=new THREE.IcosahedronGeometry(.5,1),CONE=new THREE.ConeGeometry(.5,1,10),CAP=new THREE.CapsuleGeometry(.5,1,4,10);
class Bld{constructor(){this.p=[];this.n=[];this.c=[];this.m=null}
 add(g,col,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,jit=0){const q=g.index?g.toNonIndexed():g.clone(),m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
  if(jit){const a=q.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=1+(noise(X*5+x*3,Y*5+Z*7+z)-.5)*jit;a.setXYZ(i,X*k,Y*k,Z*k)}q.computeVertexNormals()}
  if(this.m)m.premultiply(this.m);q.applyMatrix4(m);const o=C(col),a=q.attributes.position,b=q.attributes.normal;for(let i=0;i<a.count;i++){this.p.push(a.getX(i),a.getY(i),a.getZ(i));this.n.push(b.getX(i),b.getY(i),b.getZ(i));this.c.push(o.r,o.g,o.b)}return this}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return g}
 mesh(par=scene,mat=PROP){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=true;if(par)par.add(m);return m}}
/* katta to'plamni bo'laklarga bo'lish: ko'rinmagan qismi chizilmaydi */
Bld.prototype.chunks=function(w=20){const M=new Map();for(let i=0;i<this.p.length;i+=9){const k=Math.floor((this.p[i]+this.p[i+3]+this.p[i+6])/3/w)+(this.p[i+2]<-17?1000:0);let c=M.get(k);if(!c)M.set(k,c=new Bld());for(let j=0;j<9;j++){c.p.push(this.p[i+j]);c.n.push(this.n[i+j]);c.c.push(this.c[i+j])}}for(const c of M.values())c.mesh()};
const PROP=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82});
PROP.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;varying vec2 vXZ;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vO=position;vec4 w_=vec4(position,1.);
 #ifdef USE_INSTANCING
 w_=instanceMatrix*w_;
 #endif
 vXZ=(modelMatrix*w_).xz;`);
 s.uniforms.mp={value:soilTex};s.uniforms.lm=U.lm;s.uniforms.lamp=U.lamp;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO;varying vec2 vXZ;uniform sampler2D mp,lm;uniform float lamp;').replace('void main() {',BMP+'float bH=0.;void main() {').replace('#include <color_fragment>',`#include <color_fragment>
 float q1=texture2D(mp,vO.xy*.37+vO.z*.21).r,q2=texture2D(mp,vec2(vO.z*.37+vO.x*.13,vO.y*.9)).r,q3=texture2D(mp,vO.xy*1.6+vO.z*1.1).r;diffuseColor.rgb*=.36+.78*mix(q1,q2,.5);bH=q1+q2+q3;`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=bmp(normal,bH,.022);').replace('#include <emissivemap_fragment>',LIT('vXZ'))};
/* yonadigan narsalar: deraza, chiroq */
const paneM=new THREE.MeshBasicMaterial({vertexColors:true}),bulbM=new THREE.MeshBasicMaterial({vertexColors:true}),LAMPS=[];
const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),P3=new V3(),S3=new V3(),UP=new V3(0,1,0),TC=new THREE.Color();
const setI=(im,i,x,y,z,sx,sy=sx,sz=sx,ry=0)=>{QQ.setFromAxisAngle(UP,ry);im.setMatrixAt(i,M4.compose(P3.set(x,y,z),QQ,S3.set(sx,sy,sz)))};
function inst(g,m,n,sh=true){const i=new THREE.InstancedMesh(g,m,n);i.castShadow=sh;i.receiveShadow=true;i.frustumCulled=false;scene.add(i);return i}
const solids=[];const solid=(x,z,w,d)=>solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
const GCOL=['#7a5cc0','#d8432b','#ffa02e','#d64f8f','#2f7fd0'];
const SORI={x:GX[ME]+9.5,z:zc(GX[ME]+9.5)+.6-zc(9.5)},CART={x:GX[ME]+4,z:zc(GX[ME]+4)+.4-zc(4)},CX=JX[ME]-2.7,MOT={x:JX[ME]-3.9,z:8.4};
const BOXP={x:GX[ME]+2.7,z:-11.6},SRC={x:GX[ME]+2.9,z:5.4};const LP={x:-93,z:zc(-93)+3.4},MF={x:JX[ME]+3.6,z:3.85};NOG.push({x:LP.x,z:LP.z,r:.9},{x:MF.x,z:MF.z,r:.6},{x:BOXP.x,z:BOXP.z,r:1.2},{x:SORI.x,z:SORI.z,r:1.7},{x:CART.x,z:CART.z,r:1.3},{x:MOT.x,z:MOT.z+.8,r:1.3});
GX.forEach((g,i)=>NOG.push({x:g+(i%2?3:-3),z:-24,r:7.4}));

/* ---------- barglar materiali: o'yinchini to'sgan shox shaffoflashadi ---------- */
function windy(mat,amp){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{T:U.T,pl:U.pl,rs:U.res,sd:U.sunDir,sc:U.sunCol,amb:U.amb,lm:U.lm,lamp:U.lamp});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float T;varying float vDst;varying vec3 vVw;varying vec2 vXZ;').replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  vec3 ip=instanceMatrix[3].xyz;float wv=sin(T*1.5+ip.x*.5+position.y*1.3)+.5*sin(T*3.7+ip.z+position.x*4.);
  transformed.x+=wv*${amp}*max(0.,position.y*.6);transformed.z+=wv*${amp}*.6;
  #endif`).replace('#include <project_vertex>','#include <project_vertex>\nvDst=-mvPosition.z;vXZ=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xz;vVw=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vDst;varying vec3 vVw;uniform vec4 pl;uniform vec2 rs;uniform vec3 sd,sc;uniform float amb,lamp;uniform sampler2D lm;varying vec2 vXZ;').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  float dz=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));if(dz>pl.w||dz>smoothstep(1.2,4.2,vDst)+.02)discard;
  if(vDst<pl.z-.9){vec2 q=(gl_FragCoord.xy/rs-pl.xy)*vec2(rs.x/rs.y,1.);float a=smoothstep(.075,.2,length(q));if(fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>=a*.97+.06)discard;}`)
  .replace('#include <emissivemap_fragment>',LIT('vXZ')).replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*sc*amb*pow(max(dot(normalize(vVw),normalize(sd)),0.),3.)*.5;\n#include <opaque_fragment>')};return mat}
function crown(n,rx,ry,sz,cy,kind){const p=[],nn=[],uv=[],ix=[],co=[];const a=new V3(),u=new V3(),v=new V3(),q=new V3();
 const lob=[];for(let k=0;k<7;k++){const t=k*2.4,y=-.35+k*.2,r=Math.sqrt(Math.max(.1,1-y*y));lob.push([Math.cos(t)*r*.55,y*.55,Math.sin(t)*r*.55])}
 for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,t=i*2.39996,r=Math.sqrt(1-y*y);let k;a.set(Math.cos(t)*r,y,Math.sin(t)*r);let c;
  if(kind===1){k=rr(.5,1);const R=rx*(.5+.65*Math.sin(clamp((y+1)/2)*2.7));c=new V3(a.x*R*k,a.y*ry+cy,a.z*R*k)}
  else{const L=lob[i%7];k=rr(.7,1);c=new V3((L[0]+a.x*.58*k)*rx,(L[1]+a.y*.55*k)*ry+cy,(L[2]+a.z*.58*k)*rx);a.set(c.x/rx,(c.y-cy)/ry,c.z/rx);k=clamp(a.length());a.normalize()}
  q.copy(a).add(new V3(rr(-.8,.8),rr(-.5,.9),rr(-.8,.8))).normalize();u.set(rr(-1,1),rr(-1,1),rr(-1,1)).cross(q).normalize();v.crossVectors(q,u);const s=sz*rr(.8,1.25),o=p.length/3,sh=clamp(.62+.4*k*k+.2*a.y)*1.12*rr(.88,1.08);
  for(const [e,f] of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(c.x+(u.x*e+v.x*f)*s,c.y+(u.y*e+v.y*f)*s,c.z+(u.z*e+v.z*f)*s);nn.push(a.x*.75,a.y*.7+.5,a.z*.75);uv.push(e*.5+.5,f*.5+.5);co.push(sh,sh,sh*.92)}ix.push(o,o+1,o+2,o,o+2,o+3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(co,3));g.setIndex(ix);return g}
const leafMat=windy(new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.4,side:THREE.DoubleSide,vertexColors:true}),.03);
function limbGeo(b,col,pts,r0,r1){for(let i=0;i<pts.length-1;i++){const A=new V3(...pts[i]),B=new V3(...pts[i+1]),d=B.clone().sub(A),l=d.length(),t=i/(pts.length-1),t2=(i+1)/(pts.length-1),g=new THREE.CylinderGeometry(lerp(r0,r1,t2),lerp(r0,r1,t),l*1.04,8,1),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize()));b.add(g,col,(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,1,1,1,e.x,e.y,e.z)}}
{ // teraklar, tollar, butalar
 const L=[];for(let x=-95;x<92;x+=4.6){if(GX.some(g=>Math.abs(x-g)<3))continue;L.push([x+rr(-.5,.5),-11.6+rr(-.35,.35),rr(.85,1.3)])}
 for(let i=0;i<70;i++)L.push([rr(-130,130),rr(-58,-33),rr(.8,1.5)]);for(let i=0;i<26;i++)L.push([rr(-110,110),rr(53,64),rr(.7,1)]);
 const tb=new Bld();limbGeo(tb,0xd8d0bc,[[0,-.2,0],[.03,1.6,0],[-.02,3.2,.03],[.02,5,0],[0,7.2,0]],.17,.04);for(let k=0;k<7;k++){const a=k*2.3,y=2.2+k*.55;limbGeo(tb,0xc4baa4,[[0,y,0],[Math.cos(a)*.3,y+.7,Math.sin(a)*.3],[Math.cos(a)*.4,y+1.5,Math.sin(a)*.4]],.05,.02)}
 const PG=crown(190,1.15,3.6,.52,5.4,1),TG=tb.geo();
 for(const near of[true,false]){const Q=L.filter(q=>(q[1]>-13&&q[1]<-9)===near),tr=inst(TG,PROP,Q.length,near),cr=inst(PG,leafMat,Q.length,near);Q.forEach(([x,z,s],i)=>{const y=height(x,z)-.05;setI(tr,i,x,y,z,s);setI(cr,i,x,y,z,s,s,s,i*1.7);cr.setColorAt(i,TC.set(0xb4d25c).lerp(C(0x7fbb52),rnd()));if(near)solid(x,z,.5,.5)})}
 // majnuntol: suv bo'yida
 const wb=new Bld();limbGeo(wb,0x6b573f,[[0,-.2,0],[.12,1,.05],[-.05,2.1,0],[.1,3,.05]],.3,.16);for(let k=0;k<6;k++){const a=k*1.05;limbGeo(wb,0x6b573f,[[.05,2.5,0],[Math.cos(a)*.9,3.7,Math.sin(a)*.9],[Math.cos(a)*1.8,4,Math.sin(a)*1.8]],.12,.04)}
 const p=[],nn=[],uv=[],ix=[],co=[];for(let k=0;k<150;k++){const a=k*2.4,R=2.3*Math.sqrt((k+4)/154),top=4.5-R*.35+rr(-.2,.3),ln=rr(1.3,2.9)*(.5+R*.25),w=.36,o=p.length/3,cx=Math.cos(a),sz=Math.sin(a),b=rr(0,3),ux=Math.cos(b),uz=Math.sin(b),s=clamp(.6+R*.22)*rr(1,1.25);for(let j=0;j<3;j++){const t=j/2,y=top-ln*t,rq=R+.35*Math.sin(t*1.7);for(const e of[-1,1]){p.push(cx*rq+ux*w*e,y,sz*rq+uz*w*e);nn.push(cx*.7,.6,sz*.7);uv.push(e*.5+.5,1-t);co.push(s,s,s*.9)}if(j<2){const q=o+j*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}}
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));wg.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));wg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));wg.setAttribute('color',new THREE.Float32BufferAttribute(co,3));wg.setIndex(ix);
 const wTex=canvasTex(128,256,g=>{for(let s=0;s<6;s++){const x0=14+s*20;g.strokeStyle='#a89a70';g.lineWidth=2;g.beginPath();g.moveTo(x0,0);g.lineTo(x0+4,250);g.stroke();for(let y=6;y<244;y+=9)for(const e of[-1,1]){const v=170+rnd()*85|0;leaf(g,x0+y/60,y,rr(14,20),2.9,Math.PI/2+e*rr(.3,.6),`rgb(${v},${v},${v*.9|0})`,`rgb(${v*.85|0},${v*.85|0},${v*.75|0})`)}}});
 const WL=GX.map(g=>[g-4.7,zc(g-4.7)+3.1,rr(.9,1.1)]).concat(GX.slice(0,4).map(g=>[g+13.2,zc(g+13.2)-3.2,rr(.8,1)]));
 const wt=inst(wb.geo(),PROP,WL.length),wc=inst(wg,windy(new THREE.MeshLambertMaterial({map:wTex,alphaTest:.35,side:THREE.DoubleSide,vertexColors:true}),.05),WL.length);WL.forEach(([x,z,s],i)=>{setI(wt,i,x,height(x,z),z,s);setI(wc,i,x,height(x,z),z,s,s,s,i);wc.setColorAt(i,TC.set(0xe2f58c));solid(x,z,.6,.6);NOG.push({x,z,r:.3})});
 const R=[];for(let i=0;i<120;i++){const s=rnd();R.push(s<.4?[rr(-100,100),rr(-21,-17)]:s<.7?[rr(-100,100),rr(51,55)]:[rr(-110,110),rr(-34,-28)])}
 const ok=R.filter(([x,z])=>!GX.some(g=>Math.abs(x-g)<10&&z<-13));const bu=inst(crown(60,.95,.7,.34,.55),leafMat,ok.length,false);bu.layers.set(2);ok.forEach(([x,z],i)=>{setI(bu,i,x,height(x,z),z,rr(.7,1.5));bu.setColorAt(i,TC.set(0x7fa845).lerp(C(0xb5b858),rnd()))})}

/* ---------- uylar va buyumlar ---------- */
const prism=(()=>{const s=new THREE.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g})();
const vines=[],SMOKE=[],HOME=[];
{const b=new Bld();
 const gl=new Bld(),bl=new Bld();
 // kafel (cherepitsa): ikki yuzli arzon plitka
 const TILE=(()=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.5,0,0,-.5,1,1,.5,1,1,-.5,0,0,.5,1,1,.5,0,0,-.5,1,1,-.5,0,1,.5,0,1,-.5,1,1,.5,0,1,.5,1,1],3));q.computeVertexNormals();return q})();
 const tiles=(b,sx,sz,rise,y,cols,tw=.42,tl=.46)=>{const sl=Math.atan2(rise,sz/2),L=Math.hypot(rise,sz/2),nr=Math.max(2,Math.round(L/tl)),nc=Math.round(sx/tw);for(const s of[-1,1])for(let r=0;r<nr;r++)for(let c=0;c<nc+r%2;c++){const t=r/nr,x=-sx/2+(c+(r%2?0:.5))*sx/nc;b.add(TILE,cols[Math.floor(rnd()*cols.length)],x,y+rise*(1-t)+rr(-.01,.02),s*(sz/2)*t,sx/nc*rr(.9,1),.07,L/nr*1.22,s*(sl+rr(-.02,.03)),s>0?0:Math.PI,0)}
  b.add(CYL,cols[0],0,y+rise+.02,0,.2,sx+.1,.2,0,0,Math.PI/2);for(const s of[-1,1]){b.add(BOX,0x4a3524,0,y+rise/2-.05,s*sz/4,sx*.98,.06,L,s*sl);for(const e of[-1,1])b.add(BOX,0x6a4527,e*(sx/2-.02),y+rise/2-.02,s*sz/4,.12,.16,L+.1,s*sl)}};
 const stone=(b,x,y,z,sx,sy,sz)=>b.add(BOX,[0xb8a78c,0xa29480,0xc7b699,0x8f8373,0xb09a7c][Math.floor(rnd()*5)],x,y,z,sx,sy,sz,rr(-.04,.04),rr(-.05,.05),rr(-.03,.03),.25);
 const lantern=(x,y,z,k=1)=>{b.add(CONE,0x3a4648,x,y+.24*k,z,.34*k,.2*k,.34*k);b.add(CYL,0x3a4648,x,y-.17*k,z,.24*k,.05*k,.24*k);for(let i=0;i<4;i++)b.add(BOX,0x3a4648,x+Math.cos(i*1.57+.78)*.11*k,y,z+Math.sin(i*1.57+.78)*.11*k,.025*k,.32*k,.025*k);bl.add(SPH,0xffc56a,x,y,z,.19*k,.25*k,.19*k);LAMPS.push([x,z,2.6+k*1.4,.9*k])};
 const COP=[0xa8583c,0xb96a48,0x96492f,0xc07a54];
 const wall=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.6)),h=Math.abs(x1-x0)>.1,s=L/n;for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);
   b.add(BOX,noise(x*3,z*3)>.5?0xeed9b4:0xe6cda2,x,.62,z,h?s+.03:.4,.96,h?.4:s+.03,0,0,0,.06);
   for(let k=0;k<3;k++)for(let r=0;r<2;r++){const u=(k+.5+(r?.25:0))/3-.5,sx=s/3*rr(.86,.98);if(r&&k===2)continue;stone(b,h?x+u*s:x,.05+r*.2,h?z:z+u*s,h?sx:.52,.2,h?.52:sx)}
   b.m=new THREE.Matrix4().makeRotationY(h?0:Math.PI/2).setPosition(x,0,z);for(const e of[-1,1])for(let k=0;k<4;k++)b.add(TILE,COP[Math.floor(rnd()*4)],(k+.5)*s/4-s/2,1.27,0,s/4*.95,.06,.38,e*.42,e>0?0:Math.PI,0);b.add(CYL,COP[0],0,1.3,0,.12,s+.02,.12,0,0,Math.PI/2);b.m=null}solid((x0+x1)/2,(z0+z1)/2,h?L:.5,h?.5:L)};
 for(let g=0;g<=NG;g++)wall(-80+g*32,4.6,-80+g*32,50.4);
 GX.forEach((g,i)=>{wall(g-15.8,50.4,g+15.8,50.4);wall(g-15.7,4.6,JX[i]-1.1,4.6);wall(JX[i]+1.1,4.6,g-2.2,4.6);wall(g+2.2,4.6,g+15.7,4.6);
  // darvoza: tosh ustun, egma yog'och, chiroq
  for(const s of[-1,1]){for(let k=0;k<6;k++)stone(b,g+s*2.05,.16+k*.32,4.6,.66-k*.015,.33,.66-k*.015);b.add(BOX,0xcdbb9c,g+s*2.05,2,4.6,.8,.12,.8,0,0,0,.05);lantern(g+s*2.05,2.32,4.6);
   for(let k=0;k<5;k++)b.add(BOX,GCOL[i],g+s*(1.66-.0)-0,.62,3.72+k*.17,.06,rr(1,1.1),.15);b.add(BOX,0x5e3d20,g+s*1.62,.4,4.06,.05,.09,.86);b.add(BOX,0x5e3d20,g+s*1.62,.9,4.06,.05,.09,.86)}
  // egma ko'prik
  const B=BR[i];for(let k=-11;k<=11;k++){const d=k*.345,y=.95*(1-(d/3.9)**2);b.add(BOX,[0x9a6b3f,0x8a5d35,0xa87848][(k+12)%3],g,y-.02,B.z+d,2.3,.09,.32,Math.atan(2*.95*d/15.2),0,0)}
  for(const s of[-1,1]){const pt=[];for(let k=-3;k<=3;k++){const d=k*1.2,y=.95*(1-(d/3.9)**2);pt.push([g+s*1.08,y+.75,B.z+d]);b.add(CYL,0x6d4a2b,g+s*1.08,y+.3,B.z+d,.1,.95,.1)}limbGeo(b,0x7b5530,pt,.05,.05)}
  // uy: tosh poydevor, suvoq, yog'och ustun, kafel tom, old qanot
  const hx=g+(i%2?3:-3),hz=-24.5,wc=[0xf2dfb8,0xf7f2e6,0xf5e4c0,0xeadccb,0xf0e2c0][i],tc=[0x1f7f93,0x2d6fae,0x137c7c,0x2d8a6a,0x2d6fae][i],tm=0x5f4029,
   rc=[[0xa04e34,0xb5613f,0x8c4029,0xc27450],[0x5d7480,0x6d8792,0x4d626d,0x7f98a2],[0xb0573a,0xc26b48,0x984630,0xcf8259],[0x6f7f5c,0x81916b,0x5e6d4d,0x92a37a],[0x8a6248,0x9c7356,0x77523b,0xb0876a]][i],W=i%2?-1:1;
  const HM=new THREE.Matrix4().makeTranslation(hx,0,hz),put=(x,y,z,r)=>HM.clone().multiply(new THREE.Matrix4().makeRotationY(r).setPosition(x,y,z));
  const win=(x,y,z,r,w=.95,h=1.25,sh=1)=>{b.m=gl.m=put(x,y,z,r);gl.add(BOX,0xffb65e,0,0,.02,w,h,.03);b.add(BOX,tm,0,0,-.02,w+.2,h+.2,.06);for(const s of[-1,1]){b.add(BOX,0xf6efdf,s*w/2,0,.04,.09,h+.14,.1);b.add(BOX,0xf6efdf,0,s*h/2,.04,w+.18,.09,.1)}b.add(BOX,0xf6efdf,0,0,.05,.05,h,.05);b.add(BOX,0xf6efdf,0,h*.17,.05,w,.05,.05);
   if(sh){for(const s of[-1,1]){b.add(BOX,tc,s*(w*.78),0,.06,w*.44,h+.12,.05,0,-s*.14,0);for(let k=0;k<5;k++)b.add(BOX,0xe9e2cf,s*(w*.78),-h*.36+k*h*.18,.095,w*.32,.025,.02,0,-s*.14,0)}}
   b.add(BOX,0x8a5d35,0,-h/2-.14,.17,w+.3,.13,.26);for(let k=0;k<9;k++)b.add(ICO,[0xe0452f,0xf3b83a,0xe06a8c,0x4f7a2a,0x5f8a2e][k%5],rr(-w*.5,w*.5),-h/2+rr(-.02,.12),.17+rr(-.07,.09),.15,.15,.15);b.m=gl.m=null};
  const body=(x0,x1,z0,z1,h)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;b.add(BOX,wc,cx,h/2+.25,cz,w,h-.5+.5,d,0,0,0,.015);
   for(const[ax,az,ln,h_]of[[cx,z1,w,1],[cx,z0,w,1],[x0,cz,d,0],[x1,cz,d,0]]){const n=Math.round(ln/.5);for(let r=0;r<3;r++)for(let k=0;k<n;k++){const u=(k+.5+(r%2?.35:0))/n-.5;if(u>.5)continue;stone(b,h_?ax+u*ln:ax,.12+r*.22,h_?az:az+u*ln,h_?ln/n*.95:.16,.22,h_?.16:ln/n*.95)}
    b.add(BOX,tm,ax,.74,az,h_?ln+.12:.14,.12,h_?.14:ln+.12);b.add(BOX,tm,ax,h+.2,az,h_?ln+.14:.16,.16,h_?.16:ln+.14)}
   for(const ax of[x0,x1])for(const az of[z0,z1])b.add(BOX,tm,ax,h/2+.45,az,.19,h-.4,.19)};
  b.m=HM;body(-5.3,5.3,-2.9,1.9,3);const wx0=W>0?1.7:-5.1,wx1=W>0?5.1:-1.7,wcx=(wx0+wx1)/2;body(wx0,wx1,1.9,4.2,2.9);
  for(const e of[-1,1]){b.add(prism,wc,e*5.2,3.2,-.5,4.8,2.2,.16,0,Math.PI/2,0);b.add(BOX,tm,e*5.3,4.2,-.5,.1,2,.14)}
  tiles(b,11.6,6.1,2.45,3.1,rc);b.add(prism,wc,wcx,3.05,4.1,3.4,1.65,.16);b.add(BOX,tm,wcx,3.75,4.2,.13,1.5,.08);b.add(BOX,tm,wcx,3.65,4.2,1.9,.12,.08);
  b.m=put(wcx,0,1.9,Math.PI/2);tiles(b,5.4,4.3,1.95,3,rc);b.m=HM;
  for(let k=0;k<10;k++)for(const[a,c]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])stone(b,-W*3.6+a,3.9+k*.22,-1.5+c,.36,.21,.36);b.add(BOX,0x8f8373,-W*3.6,6.1,-1.5,.86,.12,.86);b.add(CYL,0xa85c3a,-W*3.6,6.32,-1.5,.3,.36,.3);SMOKE.push([hx-W*3.6,6.6,hz-1.5]);
  // ayvon
  const ax=W>0?-1.8:1.8;b.add(BOX,0xb79a74,ax,.26,3.1,6.9,.36,2.3,0,0,0,.03);for(let k=0;k<14;k++)b.add(BOX,[0xa5815a,0x93704b,0xb08d66][k%3],ax-3.25+k*.5,.47,3.1,.47,.07,2.3);for(let k=0;k<2;k++)b.add(BOX,0xa29480,ax,.1+k*.0,4.5+k*.3,1.7-k*.2,.24-k*.1,.4);
  for(let k=0;k<4;k++){const X=ax-3.2+k*2.13,Z=4.1;b.add(CYL,0x7b4a26,X,1.75,Z,.17,2.6,.17);b.add(SPH,0x935f33,X,.86,Z,.34,.46,.34);b.add(CONE,0x7b4a26,X,.6,Z,.4,.26,.4);for(const e of[-1,1])b.add(BOX,0x935f33,X+e*.3,2.78,Z,.66,.12,.14,0,0,e*.62)}
  b.add(BOX,0x7b4a26,ax,3.06,4.1,7,.18,.22);for(let k=0;k<27;k++)b.add(BOX,k%2?tc:0xf3ead2,ax-3.4+k*.26,3.06,4.22,.14,.1,.03);
  b.m=put(ax,0,3,0);for(let r=0;r<5;r++)for(let c=0;c<17;c++)b.add(TILE,rc[Math.floor(rnd()*4)],-3.55+(c+(r%2?0:.5))*.43,3.72-r*.125,-1.1+r*.5,.41,.07,.6,.24,0,0);b.add(BOX,0x4a3524,0,3.4,.1,7.2,.05,2.6,.24);b.m=HM;
  // eshik
  const dx=ax-W*1.1;b.add(BOX,tm,dx,1.62,1.93,1.5,2.4,.1);for(const s of[-1,1]){b.add(BOX,tc,dx+s*.33,1.56,2,.62,2.1,.07);for(let q=0;q<3;q++){b.add(BOX,0xf3ead2,dx+s*.33,.92+q*.64,2.05,.42,.44,.03);b.add(BOX,tc,dx+s*.33,.92+q*.64,2.065,.3,.32,.03)}b.add(SPH,0xd0a24a,dx+s*.07,1.5,2.08,.08,.08,.08)}
  b.m=null;win(ax+W*1.35,1.9,1.93,0);win(wcx,1.85,4.23,0,1.05,1.3);win(wcx,3.62,4.24,0,.5,.6,0);win(-5.33,1.9,-.5,-Math.PI/2);win(5.33,1.9,-.5,Math.PI/2);
  lantern(hx+dx+W*1.15,2.55,hz+2.5,.8);LAMPS.push([hx+wcx,hz+5.2,3,.5],[hx+ax+W*1.35,hz+4,2.6,.4]);HOME.push([hx+dx,hz+5.4]);
  for(const s of[-1,1]){b.add(CYL,0xb5623a,hx+ax+s*1.25,.2,hz+4.85,.46,.42,.46);for(let k=0;k<12;k++)b.add(ICO,[0x4f7a2a,0x5f8a2e,0xe06a8c,0xf0b43a][k%4],hx+ax+s*1.25+rr(-.2,.2),.5+rr(0,.35),hz+4.85+rr(-.2,.2),.22,.22,.22)}
  solid(hx,hz+.6,11.6,7.6);
  // tandir, o'tin, ishkom
  const tx=hx+(i%2?-8:8);b.add(BOX,0xb98d5e,tx,.35,hz+1.4,2.2,.8,1.8);b.add(SPH,0xc99768,tx,.95,hz+1.4,1.5,1.5,1.5);b.add(CYL,0x2b1a10,tx,1.66,hz+1.4,.62,.08,.62);solid(tx,hz+1.4,2.2,1.8);for(let k=0;k<14;k++)b.add(CYL,k%2?0x9a7048:0xb58a5c,tx+(k%5)*.24-.5,.12+(k/5|0)*.2,hz+3.5,.2,1.1,.2,Math.PI/2);
  const ix=hx+(i%2?7.6:-7.6);for(const a of[-1.5,1.5])for(const c of[-2,0,2])b.add(CYL,0x7b5530,ix+a,1.3,hz+3+c,.1,2.7,.1);for(let k=0;k<6;k++)b.add(BOX,0x8a6238,ix,2.65,hz+.9+k*.85,3.5,.06,.06);vines.push([ix,2.65,hz+3])});
 // so'ri
 const sx=SORI.x,sz=SORI.z;b.add(BOX,0x7b4f2a,sx,.55,sz,3.2,.16,2.5);for(const a of[-1.45,1.45])for(const c of[-1.1,1.1])b.add(CYL,0x5e3d20,sx+a,.3,sz+c,.16,.7,.16);
 for(const [a,c,w,d] of[[0,-1.2,3.2,.08],[-1.56,0,.08,2.5],[1.56,0,.08,2.5]]){b.add(BOX,0x8a5d35,sx+a,1.05,sz+c,w,.1,d);for(let k=0;k<7;k++)b.add(CYL,0x8a5d35,sx+a+(w>1?-1.4+k*.47:0),.85,sz+c+(d>1?-1.1+k*.37:0),.06,.45,.06)}
 b.add(BOX,0xb5302a,sx,.65,sz,3,.06,2.3);b.add(BOX,0xf1c04b,sx,.685,sz,2.6,.02,1.9);b.add(BOX,0x1d6f86,sx,.7,sz,2.3,.02,1.6);for(let k=0;k<5;k++)b.add(BOX,k%2?0xf1c04b:0xd8432b,sx-.8+k*.4,.715,sz+.55,.22,.02,.22,0,.785,0);
 b.add(BOX,0x7b4f2a,sx,.86,sz,.9,.08,.7);b.add(SPH,0x1f56a8,sx-.15,1.02,sz,.3,.26,.3);b.add(CYL,0x1f56a8,sx+.04,1.04,sz,.05,.2,.05,0,0,-.9);b.add(CYL,0xf7f7f2,sx+.22,.95,sz+.1,.16,.1,.16);b.add(CYL,0xe2b36a,sx+.1,.93,sz-.2,.36,.06,.36);
 for(const s of[-1,1])b.add(CAP,s>0?0xd64f8f:0x2f9d8f,sx+s*1.05,.82,sz-.85,.34,.5,.34,0,0,Math.PI/2);solid(sx,sz,3.2,2.5);
 // arava
 const ax=CART.x,az=CART.z;b.add(BOX,0x9a6b3f,ax,.95,az,2.6,.12,1.6);for(const s of[-1,1]){b.add(BOX,0x8a5d35,ax,1.2,az+s*.78,2.6,.45,.08);b.add(BOX,0x8a5d35,ax+s*1.28,1.2,az,.08,.45,1.6);
  b.add(new THREE.TorusGeometry(.62,.07,6,20),0x5e3d20,ax,.68,az+s*.95);for(let k=0;k<4;k++)b.add(BOX,0x5e3d20,ax,.68,az+s*.95,.06,1.2,.06,0,0,k*.785);b.add(CYL,0x7b4f2a,ax+s*1.15,1.95,az-.7,.08,1.9,.08);b.add(CYL,0x7b4f2a,ax+s*1.15,1.95,az+.7,.08,1.9,.08)}
 for(let k=0;k<6;k++){b.add(BOX,k%2?0xfff6e2:0xd8432b,ax-1.17+k*.468,2.98,az-.45,.47,.06,1.05,-.28);b.add(BOX,k%2?0xfff6e2:0xd8432b,ax-1.17+k*.468,2.98,az+.45,.47,.06,1.05,.28)}
 for(let k=0;k<30;k++)b.add(ICO,[0xd8432b,0xffa02e,0xe8c23a,0x9a1f2e][k%4],ax+rr(-1.1,1.1),1.2+rr(0,.22),az+rr(-.6,.6),.26,.26,.26);solid(ax,az,2.8,2.1);
 // ko'l bo'yi: tosh darvoza va qoyalar
 for(const s of[-1,1]){b.add(BOX,0xb3a893,-98.6,.4,zc(-98.6)+s*2.7,1.6,2.6,1.1,0,0,0,.2);for(let k=0;k<7;k++)b.add(ICO,[0x9c9384,0xb3a893,0x857d70][k%3],-99+rr(-1,2),.1,zc(-98)+s*rr(3.2,12),rr(1,2.6),rr(.8,1.9),rr(1,2.4),rr(0,3),rr(0,3),0,.5)}b.add(BOX,0x8a5d35,-98.6,1.75,zc(-98.6),.5,.2,6.4);
 for(let k=0;k<26;k++){const a=k/26*TAU,R=LAKE.r+rr(1,5);if(Math.cos(a)>.9)continue;const X=LAKE.x+Math.cos(a)*R,Z=LAKE.z+Math.sin(a)*R*1.25,s=rr(1.4,4);if(height(X,Z)>.7)continue;b.add(ICO,[0x9c9384,0xa99d88,0x857d70][k%3],X,height(X,Z)+.2,Z,s,s*.8,s,rr(0,3),rr(0,3),0,.5)}
 // simyog'och
 for(let k=0;k<8;k++){const x=-88+k*25;b.add(CYL,0x8d7a62,x,3.6,-16.4,.2,7.4,.2);if(k%2===0||k===3){b.add(CYL,0x4b5157,x,5.2,-15.7,.07,1.5,.07,Math.PI/2);b.add(CONE,0x4b5157,x,5.12,-14.9,.6,.28,.6);bl.add(SPH,0xffd58a,x,4.98,-14.9,.3,.2,.3);LAMPS.push([x,-14.6,6.5,1])}b.add(BOX,0x6d5a42,x,6.7,-16.4,.1,.1,1.5);for(const s of[-1,1]){b.add(CYL,0xe8e8e2,x,6.85,-16.4+s*.6,.1,.2,.1);if(k<7){const pt=[];for(let q=0;q<=6;q++)pt.push([x+q/6*25,6.9-Math.sin(q/6*Math.PI)*.8,-16.4+s*.6]);limbGeo(b,0x2a2a2a,pt,.018,.018)}}}
 lantern(SORI.x+1.45,1.75,SORI.z-1.1,.8);b.add(CYL,0x5e3d20,SORI.x+1.45,1.25,SORI.z-1.1,.08,1.5,.08);lantern(CART.x-1.15,2.3,CART.z+.7,.6);
 b.chunks();{const a=gl.mesh(scene,paneM),c=bl.mesh(scene,bulbM);a.castShadow=c.castShadow=false}
 // ariq tubidagi va bo'yidagi toshlar
 const st=[],G=new THREE.IcosahedronGeometry(.5,0);{const a=G.attributes.position;for(let i=0;i<a.count;i++){const k=.8+noise(a.getX(i)*3+5,a.getY(i)*3+a.getZ(i)*2)*.45;a.setXYZ(i,a.getX(i)*k,a.getY(i)*k*.65,a.getZ(i)*k)}G.computeVertexNormals()}
 for(let i=0;i<900;i++){const x=rr(-99,86),o=rnd()<.55?rr(-1.5,1.5):(rnd()<.5?-1:1)*rr(1.7,2.7),z=zc(x)+o*Math.hypot(1,zsl(x));if(GX.some(g=>Math.abs(x-g)<1.4)||JX.some(j=>Math.abs(x-j)<1.6))continue;st.push([x,z,Math.abs(o)<1.6?rr(.12,.34):rr(.2,.7)])}
 const si=inst(G,new THREE.MeshLambertMaterial(),st.length,false);si.layers.set(2);st.forEach(([x,z,s],i)=>{setI(si,i,x,height(x,z)+s*.05,z,s,s,s*rr(.8,1.2),rnd()*6);si.setColorAt(i,TC.set([0xb8ad99,0x8f8778,0xcabfa9,0xa08d76][i%4]))});
 // ishkom barglari va uzum
 const vg=crown(90,1.9,.42,.36,0,1),vi=inst(vg,leafMat,vines.length*2);vines.forEach(([x,y,z],i)=>{for(const s of[0,1]){setI(vi,i*2+s,x,y,z+(s?1.2:-1.2),1,1,1,i+s);vi.setColorAt(i*2+s,TC.set(0x86b047))}});
 const q=new Bld();vines.forEach(([x,y,z])=>{for(let k=0;k<9;k++){const X=x+rr(-1.3,1.3),Z=z+rr(-2,2);for(let j=0;j<8;j++)q.add(OCT,j%2?0x6a3a8a:0x7f4aa0,X+rr(-.07,.07),y-.15-j*.045,Z+rr(-.07,.07),.13,.13,.13)}});q.mesh();
 // gullar
 const f=new Bld();f.add(BOX,0x5d8a33,0,.18,0,.016,.42,.016);for(let k=0;k<6;k++)f.add(OCT,0xffffff,Math.cos(k*1.05)*.045,.41,Math.sin(k*1.05)*.045,.085,.05,.085);f.add(OCT,0x3a2a10,0,.425,0,.05,.05,.05);const fl=[];for(let i=0;i<3000&&fl.length<430;i++){const x=rr(-97,90),z=rnd()<.6?zc(x)+(rnd()<.5?-1:1)*rr(2.4,5):rr(-19,34),h=height(x,z);if(h<-.05||grassAt(x,z,h)<.7||inGarden(x,z)||noise(x*.25,z*.25)<.45)continue;fl.push([x,z])}
 const im=inst(f.geo(),new THREE.MeshLambertMaterial({vertexColors:true}),fl.length,false);im.layers.set(2);fl.forEach(([x,z],i)=>{setI(im,i,x,height(x,z),z,rr(.8,1.4));im.setColorAt(i,TC.set([0xff4a30,0xffc53a,0xffffff,0xb98bff,0xff4a30][Math.floor(noise(x*.2,z*.2+50)*5)]))})}

/* ---------- mevali daraxtlar ---------- */
const KIND=[{n:"O'rik",c:0xff9a1f,leaf:0xa6d458,bl:0xfff0f2,T:32,v:2,p:20,s:.2},{n:'Olma',c:0xe0281c,leaf:0x8cc954,bl:0xffe3ec,T:42,v:3,p:40,s:.26},{n:'Shaftoli',c:0xff7d5c,leaf:0x9fd066,bl:0xff9ec4,T:54,v:5,p:75,s:.26},{n:'Anor',c:0xb3122e,leaf:0x79bd5c,bl:0xff5a30,T:68,v:8,p:130,s:.3}];
const NF=8,TMAX=120,TREES=GX.map(()=>[]);
const trunkG=(()=>{const b=new Bld(),c=0x75563c;limbGeo(b,c,[[0,-.15,0],[.05,.45,.02],[-.03,.9,0]],.17,.13);for(let k=0;k<5;k++){const a=k*1.257+.3,r=.55+k%2*.15;limbGeo(b,c,[[-.03,.8,0],[Math.cos(a)*r*.5,1.45,Math.sin(a)*r*.5],[Math.cos(a)*r,2.1,Math.sin(a)*r],[Math.cos(a)*r*1.25,2.6,Math.sin(a)*r*1.25]],.085,.02)}return b.geo()})();
const crownG=crown(230,1.25,1.05,.3,2.25,0),fruitG=new THREE.SphereGeometry(.5,9,7),fruitM=new THREE.MeshLambertMaterial({emissive:0x1a0800});
const TI=GX.map(()=>({t:inst(trunkG,PROP,TMAX),c:inst(crownG,leafMat,TMAX),f:inst(fruitG,fruitM,TMAX*NF)}));TI.forEach(o=>{o.f.layers.set(2);o.t.count=o.c.count=o.f.count=0;o.c.setColorAt(0,TC);o.f.setColorAt(0,TC)});
const FP=Array.from({length:NF},(_,i)=>{const a=i*2.4,y=-.62+.13*i,r=Math.sqrt(1-y*y);return[Math.cos(a)*r*1.22,2.25+y*.9,Math.sin(a)*r*1.22]});
const cY=C(0xe6bb3a),cB=C(0xa06f3a);
function mkTree(g,c,r,kind,o={}){const t={g,c,r,x:cellX(g,c),z:cellZ(r),kind,grow:0,moist:.35,crop:0,hp:1,rot:rnd()*6,shake:0,id:TREES[g].length,...o};TREES[g].push(t);const I=TI[g];I.t.count=I.c.count=TREES[g].length;I.f.count=TREES[g].length*NF;drawTree(t);return t}
function dropTree(t){const T=TREES[t.g];T.splice(T.indexOf(t),1);T.forEach((q,i)=>q.id=i);const I=TI[t.g];I.t.count=I.c.count=T.length;I.f.count=T.length*NF;T.forEach(drawTree)}
function backTree(t){t.id=TREES[t.g].length;TREES[t.g].push(t);const I=TI[t.g];I.t.count=I.c.count=TREES[t.g].length;I.f.count=TREES[t.g].length*NF;drawTree(t)}
const treeAt=(g,c,r)=>TREES[g].find(t=>t.c===c&&t.r===r);
function drawTree(s){const i=s.id,I=TI[s.g],k=KIND[s.kind],g=.32+.68*sm(0,1,s.grow),sk=1+s.shake*Math.sin(s.shake*30)*.07;
 setI(I.t,i,s.x,0,s.z,g,g*sk,g,s.rot);const lf=g*(.72+.28*s.hp);setI(I.c,i,s.x,(g-lf)*2,s.z,lf,lf*sk,lf,s.rot);
 TC.set(k.leaf);if(s.hp<1)TC.lerp(cY,clamp((1-s.hp)*1.7)).lerp(cB,clamp((.45-s.hp)*2));I.c.setColorAt(i,TC);
 const cs=Math.cos(s.rot),sn=Math.sin(s.rot);
 for(let f=0;f<NF;f++){const q=FP[f],c=s.crop,o=clamp(c*1.25-f*.03);let z=0;if(c>.04){z=c<.22?.13*sm(.04,.14,c):lerp(.09,k.s,sm(.22,.95,o));TC.set(c<.22?k.bl:0x86b03a);if(c>=.22)TC.lerp(C(k.c),sm(.62,1,c))}
  setI(I.f,i*NF+f,s.x+(q[0]*cs+q[2]*sn)*g,q[1]*g*sk,s.z+(-q[0]*sn+q[2]*cs)*g,z*(g+.2));I.f.setColorAt(i*NF+f,TC)}
 for(const m of[I.t,I.c,I.f]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}

const SKINM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78});SKINM.onBeforeCompile=s=>{s.uniforms.lm=U.lm;s.uniforms.lamp=U.lamp;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vXZ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvXZ=(modelMatrix*vec4(position,1.)).xz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vXZ;uniform sampler2D lm;uniform float lamp;').replace('#include <emissivemap_fragment>',LIT('vXZ'))};
/* ---------- odamlar: tizza va tirsakli ---------- */
function person(o){const G=new THREE.Group(),B=new THREE.Group(),b=new Bld(),sk=o.skin||0xdfa878;G.add(B);
 b.add(new THREE.CylinderGeometry(.235,.2,.5,14),o.shirt,0,.31,0,1,1,.66);b.add(SPH,o.shirt,0,.55,0,.47,.26,.32);b.add(CYL,o.belt||0xb5302a,0,.07,0,.43,.1,.3);if(!o.fem){b.add(new THREE.CylinderGeometry(.205,.25,.24,14),o.shirt,0,-.08,0,1,1,.7);for(let k=0;k<3;k++)b.add(SPH,0xf1c04b,0,.24+k*.12,.165-k*.008,.03,.03,.02)}
 b.add(CYL,sk,0,.7,0,.15,.16,.15);b.add(SPH,sk,0,.89,.01,.31,.37,.33);b.add(SPH,sk,0,.8,.06,.22,.2,.2);
 for(const s of[-1,1]){b.add(SPH,0xffffff,s*.062,.91,.15,.06,.04,.03);b.add(SPH,0x2a1a10,s*.062,.91,.163,.034,.036,.02);b.add(BOX,o.beard||0x2a1a10,s*.064,.955,.158,.075,.016,.02,0,0,0);b.add(SPH,sk,s*.157,.89,0,.05,.09,.06)}
 b.add(CONE,sk,0,.875,.175,.05,.09,.06,.3);for(const s of[-1,1])b.add(BOX,0xa8483e,s*.022,.797,.153,.05,.015,.02,0,0,s*.38);
 if(o.fem){b.add(SPH,o.hat,0,.94,-.03,.37,.38,.38);b.add(SPH,o.hat,0,.76,-.05,.33,.24,.3);b.add(CONE,o.hat,0,.6,-.14,.26,.36,.12,.25);b.add(new THREE.CylinderGeometry(.2,.4,.78,16),o.shirt,0,-.34,0,1,1,.8);b.add(new THREE.CylinderGeometry(.4,.41,.06,16),0xf1c04b,0,-.72,0,1,1,.8)}
 else{b.add(SPH,o.hair||0x20140c,0,.93,-.03,.33,.34,.33);b.add(CYL,o.hat,0,1.05,-.01,.31,.13,.31);b.add(new THREE.CylinderGeometry(.09,.155,.05,8),o.hat,0,1.13,-.01);for(let k=0;k<4;k++)b.add(SPH,0xffffff,Math.sin(k*1.57)*.153,1.05,Math.cos(k*1.57)*.153-.01,k%2?.02:.08,.07,k%2?.08:.02);if(o.beard)b.add(SPH,o.beard,0,.75,.1,.21,.25,.15)}
 b.mesh(B,SKINM);B.position.y=.92;
 const seg=(par,x,y,z,f)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);const q=new Bld();f(q);q.mesh(g,SKINM);return g};
 G.L=[-1,1].map(s=>{const h=seg(G,s*.1,.9,0,q=>q.add(CAP,o.pants,0,-.2,0,.19,.24,.2));h.k=seg(h,0,-.42,0,q=>{q.add(CAP,o.pants,0,-.13,0,.155,.16,.165);q.add(CAP,sk,0,-.29,0,.1,.12,.1);q.add(SPH,o.shoe||0x4a3426,0,-.42,.05,.13,.12,.27)});return h});
 G.A=[-1,1].map(s=>{const h=seg(B,s*.255,.58,0,q=>{q.add(SPH,o.shirt,0,0,0,.18,.18,.18);q.add(CAP,o.shirt,0,-.14,0,.135,.19,.135)});h.k=seg(h,0,-.29,0,q=>{q.add(CAP,s?o.shirt:sk,0,-.07,0,.12,.1,.12);q.add(CAP,sk,0,-.17,0,.09,.14,.09);q.add(SPH,sk,0,-.29,0,.1,.13,.09)});return h});
 G.tool=seg(G.A[1].k,0,-.29,0,q=>{q.add(CYL,0xb0834f,0,0,.32,.042,1.35,.042,Math.PI/2);q.add(CYL,0x6a7177,0,0,.97,.075,.12,.075);q.add(BOX,0x9aa5ad,0,-.15,.99,.22,.3,.025,-.3);q.add(BOX,0xd5dde2,0,-.29,1.035,.22,.04,.02,-.3)});
 if(o.basket){G.bk=seg(B,0,.36,-.32,q=>{q.add(new THREE.CylinderGeometry(.24,.17,.4,16,1,true),0xc58d47);q.add(new THREE.CylinderGeometry(.215,.16,.38,16),0x7b4f2a,0,-.02,0);for(let k=0;k<3;k++)q.add(new THREE.TorusGeometry(.19+k*.022,.013,5,18),0xe0ab62,0,-.12+k*.13,0,1,1,1,Math.PI/2);q.add(new THREE.TorusGeometry(.24,.03,6,18),0xe0ab62,0,.2,0,1,1,1,Math.PI/2)});
  G.bf=new THREE.InstancedMesh(new THREE.SphereGeometry(.065,8,6),new THREE.MeshLambertMaterial(),14);G.bf.frustumCulled=false;G.bf.count=0;G.bk.add(G.bf);for(let i=0;i<14;i++){setI(G.bf,i,Math.cos(i*2.4)*.045*Math.sqrt(i),.19+(i%3)*.035,Math.sin(i*2.4)*.045*Math.sqrt(i),1);G.bf.setColorAt(i,TC.set(KIND[i%4].c))}}
 G.B=B;G.ph=0;G.s=0;G.pk=0;G.scale.setScalar(o.sc||1.12);scene.add(G);return G}
function animate(G,sp,dt,sw,pose){const run=clamp(sp/5.5);G.ph+=sp*dt*2.0;G.pk=Math.max(0,G.pk-dt*1.9);const e=Math.min(1,dt*16),q=G.ph,to=(o,k,v)=>{o.rotation[k]=lerp(o.rotation[k],v,e)};
 if(pose==='sit'){for(const s of[0,1]){G.L[s].rotation.set(-1.45,s?-.5:.5,0);G.L[s].k.rotation.x=1.9}G.B.rotation.x=-.05;G.B.position.y=.92;G.A[0].rotation.set(-.5,0,.1);G.A[0].k.rotation.x=-.8;const d=Math.max(0,Math.sin(U.T.value*.7));G.A[1].rotation.set(-.6-d*.7,0,0);G.A[1].k.rotation.x=-1-d*.9;G.tool.visible=false;return}
 if(pose==='ride'){const t=U.T.value;for(const s of[0,1]){G.L[s].rotation.set(-1.25+Math.sin(t*5+s*2)*.12,0,s?.25:-.25);G.L[s].k.rotation.x=.5+Math.sin(t*6+s*3)*.2;G.A[s].rotation.set(-2.5+Math.sin(t*4+s)*.35,0,s?.7:-.7);G.A[s].k.rotation.x=-.3}G.B.rotation.x=-.75;G.B.position.y=.92;G.tool.visible=false;return}
 G.tool.visible=G.pk<=0;
 for(const s of[0,1]){const p=q+(s?Math.PI:0),a=Math.sin(p),l=G.L[s];to(l,'x',-a*.85*run);l.rotation.y=l.rotation.z=0;to(l.k,'x',(Math.max(0,Math.cos(p))*1.35+.12)*run)}
 G.B.position.y=.92+Math.abs(Math.cos(q))*.05*run-.02*run+Math.sin(U.T.value*2+G.id)*.006;to(G.B,'x',.14*run);to(G.B,'y',Math.sin(q)*.12*run);
 if(sw>=0){const u=sw<.5?sm(0,.5,sw):1-sm(.5,.68,sw);G.A[1].rotation.set(lerp(-.55,-2.75,u),0,0);G.A[0].rotation.set(lerp(-.75,-2.6,u),0,.35);G.A[1].k.rotation.x=lerp(-.2,-.75,u);G.A[0].k.rotation.x=lerp(-.35,-.9,u);G.B.rotation.x=lerp(.62,-.12,u);return}
 if(G.pk>0){const u=Math.sin(G.pk*9)*.25;G.A[0].rotation.set(-2.5+u,0,-.15);G.A[1].rotation.set(-2.5-u,0,.15);G.A[0].k.rotation.x=G.A[1].k.rotation.x=-.4;return}
 to(G.A[0],'x',Math.sin(q)*.75*run);to(G.A[1],'x',-Math.sin(q)*.4*run-.1);G.A[0].rotation.z=-.07;G.A[1].rotation.z=.07;to(G.A[0].k,'x',-.25-.75*run);to(G.A[1].k,'x',-.55-.3*run)}
function label(txt,bg,fg,w=256){const t=canvasTex(w,72,g=>{g.font='700 34px Nunito,sans-serif';const q=Math.min(w-8,g.measureText(txt).width+34);g.fillStyle=bg;g.beginPath();g.roundRect((w-q)/2,8,q,54,20);g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,37)});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));s.scale.set(w/256*2.1,.59,1);s.renderOrder=5;return s}

/* ---------- zarralar ---------- */
const PN=500,pp=new Float32Array(PN*3),pc=new Float32Array(PN*4),ps=new Float32Array(PN),pd=Array.from({length:PN},()=>({l:0}));let pi=0;
const pgeo=new THREE.BufferGeometry();pgeo.setAttribute('position',new THREE.BufferAttribute(pp,3));pgeo.setAttribute('col',new THREE.BufferAttribute(pc,4));pgeo.setAttribute('sz',new THREE.BufferAttribute(ps,1));
const pts=new THREE.Points(pgeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{H:{value:800},amb:U.amb},vertexShader:'attribute vec4 col;attribute float sz;uniform float H;varying vec4 c;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=sz*H/max(.5,-m.z);}',fragmentShader:'varying vec4 c;uniform float amb;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(mix(.16,1.,amb)*c.rgb+amb*smoothstep(.3,.0,length(gl_PointCoord-vec2(.38,.34)))*.25,c.a*smoothstep(.5,.36,d));\n#include <colorspace_fragment>\n}'}));pts.frustumCulled=false;pts.renderOrder=2;scene.add(pts);
function emit(x,y,z,vx,vy,vz,l,s,c,g=9,a=.9){const d=pd[pi];d.l=d.m=l;d.v=[vx,vy,vz];d.g=g;d.a=a;d.s=s;pp.set([x,y,z],pi*3);TC.set(c);pc.set([TC.r,TC.g,TC.b,a],pi*4);ps[pi]=s;pi=(pi+1)%PN}
function parts(dt){for(let i=0;i<PN;i++){const d=pd[i];if(d.l<=0){ps[i]=0;continue}d.l-=dt;d.v[1]-=d.g*dt;for(let k=0;k<3;k++)pp[i*3+k]+=d.v[k]*dt;pc[i*4+3]=d.a*clamp(d.l/d.m*2.2);ps[i]=d.l>0?d.s:0}for(const k in pgeo.attributes)pgeo.attributes[k].needsUpdate=true}
const WC=['#e9fbff','#bfeaf0','#8fd3dc'];
function splash(x,y,z,n,p,s=.12){for(let i=0;i<n;i++){const a=Math.random()*6.28,r=RR(.2,1)*p;emit(x+RR(-.2,.2),y,z+RR(-.2,.2),Math.cos(a)*r,RR(.6,1.5)*p,Math.sin(a)*r,RR(.4,.8),RR(.5,1.2)*s,WC[i%3])}}
// loy bo'laklari
const CN=48,ch=inst(new THREE.IcosahedronGeometry(.5,0),new THREE.MeshLambertMaterial({color:0x6e4d31}),CN),cd=Array.from({length:CN},()=>({l:0,p:new V3(),v:new V3(),s:0}));let ci=0;
function chunks(x,y,z,n,p,dx=0){for(let i=0;i<n;i++){const d=cd[ci];ci=(ci+1)%CN;d.l=RR(.8,1.6);d.p.set(x+RR(-.5,.5),y,z+RR(-.8,.8));d.v.set(RR(-1,1)*p+dx,RR(1,2)*p,RR(-1,1)*p);d.s=RR(.12,.34)}}
function drawChunks(dt){for(let i=0;i<CN;i++){const d=cd[i];if(d.l>0){d.l-=dt;d.v.y-=11*dt;d.p.addScaledVector(d.v,dt);const h=height(d.p.x,d.p.z);if(d.p.y<h){d.p.y=h;d.v.multiplyScalar(.3);d.v.y*=-.4}}setI(ch,i,d.p.x,d.p.y,d.p.z,d.l>0?d.s*clamp(d.l*3):0,undefined,undefined,d.l*5)}ch.instanceMatrix.needsUpdate=true}
// uchayotgan mevalar
const FN=40,ff=inst(new THREE.SphereGeometry(.14,9,7),new THREE.MeshLambertMaterial(),FN,false),fd=Array.from({length:FN},()=>({t:9}));let fi=0;ff.setColorAt(0,TC);
function fly(from,toFn,c,del,cb){const d=fd[fi];Object.assign(d,{t:-del,a:from.clone(),to:toFn,cb});ff.setColorAt(fi,TC.set(c));ff.instanceColor.needsUpdate=true;fi=(fi+1)%FN}
function drawFly(dt){for(let i=0;i<FN;i++){const d=fd[i];if(d.t>=1||!d.a){setI(ff,i,0,-9,0,0);continue}d.t+=dt*2.1;const t=clamp(d.t),b=d.to();setI(ff,i,lerp(d.a.x,b.x,t),lerp(d.a.y,b.y,t)+Math.sin(t*3.14)*1.1,lerp(d.a.z,b.z,t),1);if(d.t>=1&&d.cb)d.cb()}ff.instanceMatrix.needsUpdate=true}

// ariqdagi barglar
const LN=30,lv=inst((()=>{const g=new THREE.CircleGeometry(.12,7);g.rotateX(-1.57);g.scale(1.7,1,.8);return g})(),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),LN,false),ld=Array.from({length:LN},(_,i)=>({s:RR(2,MN-3),o:RR(-.9,.9),r:RR(0,6)}));ld.forEach((d,i)=>lv.setColorAt(i,TC.set([0xf2b02c,0xe06a2a,0xb7c540][i%3])));
function drawLeaves(dt){ld.forEach((d,i)=>{const k=Math.floor(d.s),w=W[k];if(w>.1)d.s+=VEL[k]*dt/DX*.8;if(d.s>=MN-2)d.s=1;const c=cells[k],f=(d.s-k)*DX,x=c.x+c.tx*f-c.tz*d.o,z=c.z+c.tz*f+c.tx*d.o;setI(lv,i,x,w>.03?wy(k)+.03:height(x,z)+.03,z,1,1,1,d.r+d.s*.15)});lv.instanceMatrix.needsUpdate=true}

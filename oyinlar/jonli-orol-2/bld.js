// Geometriya yig'uvchi.
'use strict';
/* ---------- geometriya yig'uvchi ---------- */
const OCT=new THREE.OctahedronGeometry(.5),BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(.5,.5,1,14),SPH=new THREE.SphereGeometry(.5,18,13),ICO=new THREE.IcosahedronGeometry(.5,1),ICO3=new THREE.IcosahedronGeometry(.5,4),CONE=new THREE.ConeGeometry(.5,1,14),CAP=new THREE.CapsuleGeometry(.5,1,5,14);
/* qirralari yo'nilgan quti: yorug'lik qirrada yaltiraydi */
const CB=(()=>{const V=[],c=(S,a)=>({S,a}),tri=(a,b,d)=>{const P=q=>q.S.map((s,i)=>s*(i===q.a?1:.7)),A=P(a),B=P(b),D=P(d),u=B.map((v,i)=>v-A[i]),w=D.map((v,i)=>v-A[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const o=A.map((v,i)=>v+B[i]+D[i]);n[0]*o[0]+n[1]*o[1]+n[2]*o[2]>0?V.push(a,b,d):V.push(a,d,b)},quad=(a,b,d,e)=>{tri(a,b,d);tri(b,e,d)};
 for(let a=0;a<3;a++){const b=(a+1)%3,d=(a+2)%3;for(const s of[-1,1]){const m=(x,y)=>{const S=[0,0,0];S[a]=s;S[b]=x;S[d]=y;return c(S,a)};quad(m(-1,-1),m(1,-1),m(-1,1),m(1,1));
   for(const t of[-1,1]){const e=(z,q)=>{const S=[0,0,0];S[a]=s;S[b]=t;S[d]=z;return c(S,q)};quad(e(-1,a),e(1,a),e(-1,b),e(1,b))}}}
 for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])tri(c([x,y,z],0),c([x,y,z],1),c([x,y,z],2));return V})();
function cbox(w,h,d){const H=[w/2,h/2,d/2],b=Math.min(.03,.17*Math.min(w,h,d)),n=CB.length,p=new Float32Array(n*3),q=new Float32Array(n*3);CB.forEach((v,i)=>{for(let k=0;k<3;k++)p[i*3+k]=v.S[k]*(H[k]-(k===v.a?0:b));q[i*3+v.a]=v.S[v.a]});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(q,3));return g}
function smoothN(g){const P=g.attributes.position,N=g.attributes.normal,M=new Map(),K=i=>Math.round(P.getX(i)*2e3)+','+Math.round(P.getY(i)*2e3)+','+Math.round(P.getZ(i)*2e3);for(let i=0;i<P.count;i++){const k=K(i),v=M.get(k)||[0,0,0];v[0]+=N.getX(i);v[1]+=N.getY(i);v[2]+=N.getZ(i);M.set(k,v)}for(let i=0;i<P.count;i++){const v=M.get(K(i)),l=Math.hypot(...v)||1;N.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}}
/* rangiga qarab material turi: 0 bo'yoq, 1 yog'och, 2 tosh, 3 suvoq, 4 temir, 5 mato, 6 teri, 7 g'isht */
const HSL={},KC=new THREE.Color();function kindOf(col,g){KC.set(col).getHSL(HSL,THREE.SRGBColorSpace);const{h,s,l}=HSL;if(g===SPH||g===CAP||g===CONE||g===OCT)return 0;if(g===ICO)return s<.3&&l>.2?2:h>.04&&h<.12&&s<.6?3:0;if(h>.05&&h<.13&&s>.2&&l<.62)return 1;if(h>.05&&h<.2&&s<.3&&l>.3&&l<.8)return 2;if(h>.07&&h<.17&&l>=.62&&s<.75)return 3;if(s<.2&&l<.75)return 4;return 0}
class Bld{constructor(){this.b=null;this.bi=0;this.p=[];this.n=[];this.c=[];this.l=[];this.m=null;this.k=-1}
 add(g,col,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,jit=0){const kd=this.k>=0?this.k:kindOf(col,g);let q;if(g===BOX&&Math.min(sx,sy,sz)>.035){q=cbox(sx,sy,sz);sx=sy=sz=1}else{const G=g===ICO&&Math.max(sx,sy,sz)>.55?ICO3:g;q=G.index?G.toNonIndexed():G.clone()}
  const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
  if(jit){const a=q.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=1+(noise(X*5+x*3,Y*5+Z*7+z)-.5)*jit;a.setXYZ(i,X*k,Y*k,Z*k)}if(g!==BOX){q.computeVertexNormals();smoothN(q)}}
  /* tola yo'nalishi eng uzun o'q bo'ylab */
  const a0=q.attributes.position,n0=a0.count,lo=[9,9,9],hi=[-9,-9,-9],sc=[sx,sy,sz];for(let i=0;i<n0;i++)for(let k=0;k<3;k++){const v=a0.array[i*3+k]*sc[k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}const ex=hi.map((v,k)=>v-lo[k]),ax=ex[0]>ex[1]&&ex[0]>=ex[2]?0:ex[2]>ex[1]?2:1,b1=(ax+1)%3,b2=(ax+2)%3,of=Math.abs(x*3.17+y*1.9+z*2.31)%17,L=new Float32Array(n0*3);
  for(let i=0;i<n0;i++){L[i*3]=a0.array[i*3+b1]*sc[b1]+of;L[i*3+1]=a0.array[i*3+ax]*sc[ax]+of*1.7;L[i*3+2]=a0.array[i*3+b2]*sc[b2]}
  if(this.m)m.premultiply(this.m);q.applyMatrix4(m);const w=kd===2||kd===3||kd===7||kd===10,o=C(col),a=q.attributes.position,b=q.attributes.normal;for(let i=0;i<a.count;i++){this.p.push(a.getX(i),a.getY(i),a.getZ(i));this.n.push(b.getX(i),b.getY(i),b.getZ(i));this.c.push(o.r,o.g,o.b);w?this.l.push(a.getX(i),a.getY(i),a.getZ(i),kd):this.l.push(L[i*3],L[i*3+1],L[i*3+2],kd)}return this}
 K(k,f){const o=this.k;this.k=k;f();this.k=o;return this}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aL',new THREE.Float32BufferAttribute(this.l,4));return g}
 mesh(par=scene,mat=PROP){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=true;if(par)par.add(m);return m}}
const PROP=NAT.propMat();
/* qo'lda urilgan paxsa devor: notekis, usti yumaloq */
function loy(b,w,h,d,x,y,z,col,am=.04,kd=3){const g=new THREE.BoxGeometry(w,h,d,Math.max(2,Math.floor(w/.34)),Math.max(3,Math.floor(h/.3)),Math.max(2,Math.floor(d/.22))),P=g.attributes.position,s=noise(x*3.3+y,z*2.7)*9,vn=NAT.vn;for(let i=0;i<P.count;i++){let X=P.getX(i),Y=P.getY(i),Z=P.getZ(i);const e=.1,qy=clamp((h/2-Y)/e),qx=clamp((w/2-Math.abs(X))/e),qz=clamp((d/2-Math.abs(Z))/e);if(qy<1&&qz<1)Z*=1-.24*(1-qy);if(qy<1&&qx<1)X-=Math.sign(X)*.04*(1-qy);if(qx<1&&qz<1){X-=Math.sign(X)*.03;Z-=Math.sign(Z)*.03}
  const a=(vn(X*.6+s,Y*.6+Z*.5)-.5)*am*2.6+(vn(X*2.4+s,Y*2.4+Z*2)-.5)*am*.9,c=(vn(Z*.9+s,X*.7)-.5)*am*2;P.setXYZ(i,X+(Math.abs(Math.abs(X)-w/2)<.05?a*.6:0),Y+(Y>h/2-.02?c-.04*(1-Math.min(qx,qz)):0),Z+(Math.abs(Z)>d*.36?a*Math.sign(Z):0))}
 g.computeVertexNormals();const q=g.toNonIndexed();smoothN2(q);b.K(kd,()=>b.add(q,col,x,y,z))}
/* faqat yaqin yo'nalishdagi normallar qo'shiladi */
function smoothN2(g){const P=g.attributes.position,N=g.attributes.normal,M=new Map(),K=i=>Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500);for(let i=0;i<P.count;i++){const k=K(i);(M.get(k)||M.set(k,[]).get(k)).push([N.getX(i),N.getY(i),N.getZ(i)])}for(let i=0;i<P.count;i++){let v=[0,0,0];for(const n of M.get(K(i)))v=v.map((q,j)=>q+n[j]);const l=Math.hypot(...v)||1;N.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}}
const lathe=(b,k,col,P,x,y,z,sg=14)=>b.K(k,()=>b.add(new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(Math.max(.0001,q[0]),q[1])),sg),col,x,y,z));
/* yo'naltirilgan quti: o markaz, a/b/c yarim o'qlar. so berilsa, naqsh devor bo'ylab uzluksiz */
Bld.prototype.slab=function(o,a,b,c,col,kd=8,id=Math.random(),so){const q=C(col),M=this.m,v=new V3(),n=new V3(),ah=a.clone().normalize(),wd=kd===2||kd===3||kd===7||kd===10;
 const F=(s,u,w,Nn)=>{for(const[i,j]of SK){v.copy(o).add(s).addScaledVector(u,i).addScaledVector(w,j);const al=so!==undefined?so+(v.x-o.x)*ah.x+(v.y-o.y)*ah.y+(v.z-o.z)*ah.z:0;n.copy(Nn);if(M){v.applyMatrix4(M);n.transformDirection(M)}else n.normalize();this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(q.r,q.g,q.b);so!==undefined?this.l.push(al,v.y,0,kd):wd?this.l.push(v.x,v.y,v.z,kd):this.l.push(i*u.length()+id*9,j*w.length()+id*5,id,kd)}};
 const N1=x=>x.clone().normalize(),neg=x=>x.clone().negate(),A=a.clone().cross(b).dot(c)<0?neg(a):a;
 F(c,A,b,N1(c));if(kd!==8)F(neg(c),b,A,N1(neg(c)));F(A,b,c,N1(A));F(neg(A),c,b,N1(neg(A)));F(b,c,A,N1(b));if(kd!==8)F(neg(b),A,c,N1(neg(b)));return this};
const SK=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]],vv=(x,y,z)=>new V3(x,y,z);
/* uchburchak peshtoq: kengligi w, balandligi h, qalinligi t */
function gable(w,h,t){const p=[],A=[-w/2,0],B=[w/2,0],K=[0,h],q=(a,b,c)=>p.push(...a,...b,...c),f=(s,P)=>P.map(e=>[e[0],e[1],s*t/2]);{const[a,b,c]=f(1,[A,B,K]);q(a,b,c)}{const[a,b,c]=f(-1,[A,B,K]);q(a,c,b)}for(const[a,b]of[[A,B],[B,K],[K,A]]){const a1=[...a,t/2],b1=[...b,t/2],a2=[...a,-t/2],b2=[...b,-t/2];q(a1,a2,b1);q(b1,a2,b2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
/* uzoqdan ko'rinadigan yengil nusxa */
const CYL7=new THREE.CylinderGeometry(.5,.5,1,7),CONE7=new THREE.ConeGeometry(.5,1,7),BOX0=BOX.clone(),LQ=new Map([[SPH,OCT],[CAP,OCT],[CYL,CYL7],[CONE,CONE7],[BOX,BOX0],[ICO,OCT]]),ADD=Bld.prototype.add;Bld.lq=false;
Bld.prototype.add=function(g,...a){return ADD.call(this,Bld.lq&&LQ.get(g)||g,...a)};
const LOFT=(r,n)=>Bld.lq?NAT.loft(r,Math.max(5,Math.round((n||12)*.42)),1):NAT.loft(r,n);

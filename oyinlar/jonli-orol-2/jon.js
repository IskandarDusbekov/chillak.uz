// Odamlar va hayvonlar: har biri bitta chizishda, suyaklari shaderda harakatlanadi.
'use strict';
/* suyaklar: 0 tana, 1-2 chap oyoq, 3-4 o'ng oyoq, 5-6 chap qo'l, 7-8 o'ng qo'l, 9 bosh, 10 dum. Hayvonda 1-8 to'rt oyoq */
const PUPV=`attribute float aB;attribute vec4 iA;uniform vec3 pv[11];uniform float kind;
float angB(int b){float p=iA.x,r=iA.y,a=iA.z,t=uTime+iA.w*17.;
 if(kind<.5){
  if(a>2.5&&a<3.5){if(b==1||b==3)return -1.5;if(b==2||b==4)return 1.45;if(b==5||b==7)return -.55;if(b==6||b==8)return -.9;return b==9?sin(t*.8)*.1:0.;}
  if(b==1)return -sin(p)*.8*r;if(b==3)return sin(p)*.8*r;if(b==2)return (max(0.,cos(p))*1.25+.1)*r;if(b==4)return (max(0.,-cos(p))*1.25+.1)*r;
  if(a>.5&&a<1.5){float k=sin(t*4.2);if(b==5||b==7)return -1.45+k*.85;if(b==6||b==8)return -.5-k*.25;if(b==9)return .25;if(b==0)return .28-k*.16;return 0.;}
  if(a>1.5&&a<2.5){if(b==7)return -.7+sin(t*2.7)*.35;if(b==8)return -1.+sin(t*3.9)*.4;if(b==5)return -.12;if(b==6)return -.35;if(b==9)return sin(t*1.9)*.12;return 0.;}
  if(a>3.5){if(b==5||b==7)return -1.05;if(b==6||b==8)return -.75;}
  if(b==5)return sin(p)*.65*r-.04;if(b==7)return -sin(p)*.65*r-.04;if(b==6||b==8)return -.22-.6*r;if(b==9)return sin(t*.7)*.05;if(b==0)return .07*r;return 0.;}
 float q=b==1||b==2?0.:b==3||b==4?3.14:b==5||b==6?3.6:.5;if(b>0&&b<9){bool up=b==1||b==3||b==5||b==7;return up?sin(p+q)*.55*r:max(0.,cos(p+q))*.9*r*(b>4?-1.:1.);}
 if(b==9)return a>.5?pv[10].x*1.+sin(t*5.)*.06:sin(t*.9)*.07-sin(p*2.)*.05*r;if(b==10)return sin(t*2.6)*.25;return 0.;}
vec3 rtX(vec3 v,vec3 c,float a){v-=c;float s=sin(a),k=cos(a);return vec3(v.x,v.y*k-v.z*s,v.y*s+v.z*k)+c;}
`,PUPM=`int b_=int(aB+.5);int par=b_==2?1:b_==4?3:b_==6?5:b_==8?7:0;vec3 z_=vec3(0.);float a1_=b_>0?angB(b_):0.;if(b_>0){PNT(a1_,b_)}if(par>0){float a2_=angB(par);PNT(a2_,par)}if(kind<.5&&!(b_>0&&b_<5)){float a0_=angB(0);PNT(a0_,0)}
 transformed.y+=kind<.5?(iA.z>2.5&&iA.z<3.5?-.42:abs(cos(iA.x))*.045*iA.y):abs(sin(iA.x))*.04*iA.y;`;
const PUPN=PUPM.replace(/PNT\((\w+),(\w+)\)/g,'transformed=rtX(transformed,pv[$2],$1);objectNormal=rtX(objectNormal,z_,$1);'),PUPD=PUPM.replace(/PNT\((\w+),(\w+)\)/g,'transformed=rtX(transformed,pv[$2],$1);');
class Pup{constructor(bones,pv,kind,cap=90){const ps=[],B=[];for(const[k,b]of bones){ps.push(b);for(let i=0;i<b.p.length/3;i++)B.push(k)}const g=new THREE.InstancedBufferGeometry(),j=n=>[].concat(...ps.map(b=>b[n]));const J=(n,s)=>{let l=0;for(const b of ps)l+=b[n].length;const a=new Float32Array(l);let o=0;for(const b of ps){a.set(b[n],o);o+=b[n].length}return new THREE.BufferAttribute(a,s)};
  g.setAttribute('position',J('p',3));g.setAttribute('normal',J('n',3));g.setAttribute('color',J('c',3));g.setAttribute('aL',J('l',4));g.setAttribute('aB',new THREE.Float32BufferAttribute(B,1));this.A=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);this.A.setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',this.A);
  const P={value:Array.from({length:11},(_,i)=>vv(...(pv[i]||[0,0,0])))},K={value:kind},u={pv:P,kind:K},m=NAT.propMat('pup'+kind,PUPV,PUPN),ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);Object.assign(s.uniforms,u)};
  const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uTime:U.T});s.vertexShader='uniform float uTime;\n'+PUPV+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+PUPD)};
  const M=this.M=new THREE.InstancedMesh(g,m,cap);M.customDepthMaterial=d;M.castShadow=M.receiveShadow=true;M.frustumCulled=false;M.count=0;scene.add(M);this.cap=cap;this.n=0}
 start(){this.n=0}put(x,y,z,ry,s,ph,run,act,id){if(this.n>=this.cap)return;_e.set(0,ry,0);_m4.compose(_p.set(x,y,z),_q.setFromEuler(_e),_s.set(s,s,s));this.M.setMatrixAt(this.n,_m4);this.A.setXYZW(this.n++,ph,run,act,id%1);}
 end(){this.M.count=this.n;this.M.visible=this.n>0;this.M.instanceMatrix.needsUpdate=true;this.A.needsUpdate=true}}
const _p=new V3(),_s=new V3();
/* ikki xil aniqlik: yaqinda to'liq, uzoqda yengil */
const lowQ=f=>{Bld.lq=true;const r=f();Bld.lq=false;return r};
class Duo{constructor(hi,lo,D){this.hi=hi;this.lo=lo;this.D=D;this.M=hi.M}start(){this.hi.start();this.lo.start()}end(){this.hi.end();this.lo.end()}put(x,y,z,...a){const c=cam.position,d=Math.hypot(x-c.x,y-c.y,z-c.z);(d<this.D&&this.hi.n<this.hi.cap?this.hi:this.lo).put(x,y,z,...a)}}
/* ---------- hayvonlar ---------- */
function frog(c,bl){const S={},B=k=>S[k]??=new Bld();const T=B(0),r=.17,y=.13;T.K(6,()=>{T.add(SPH,c,0,y+.03,-.02,.27,.19,.36,-.28);T.add(SPH,bl,0,y-.01,.03,.24,.14,.3,-.2);T.add(SPH,c,0,y+.075,.13,.24,.13,.2,.05);for(const s of[-1,1]){T.add(SPH,c,s*.075,y+.14,.14,.09,.09,.09);T.add(SPH,shade(c,.62),s*.06,y+.115,-.06,.035,.02,.26,-.28)}});T.K(0,()=>{for(const s of[-1,1]){T.add(SPH,0xe8b83a,s*.092,y+.145,.158,.062,.066,.062);T.add(SPH,0x101010,s*.108,y+.146,.172,.036,.03,.042)}T.add(SPH,0x2c3a1a,0,y+.05,.222,.15,.012,.03)});
 const h=B(9);h.K(6,()=>h.add(SPH,bl,0,y+.02,.16,.15,.1,.13));[[1,-1,.11,0],[3,1,.11,0],[5,1,-.1,1],[7,-1,-.1,1]].forEach(([k,s,z,b])=>{const L=B(k);L.K(6,()=>{if(b){L.add(SPH,c,s*.15,y-.01,z,.1,.12,.25,-.35,s*.35);L.add(SPH,shade(c,.9),s*.18,.05,z+.02,.06,.05,.24,0,s*.5);L.add(BOX,shade(c,.85),s*.2,.015,z+.12,.09,.02,.14,0,s*.4)}else{L.add(CYL,c,s*.11,.07,z+.02,.045,.14,.045,.2,0,s*.35);L.add(BOX,shade(c,.85),s*.135,.012,z+.06,.07,.018,.08)}})});return{g:Object.entries(S).map(([k,b])=>[+k,b]),pv:[[0,0,0],[-.11,.13,.11],[0,0,0],[.11,.13,.11],[0,0,0],[.15,.12,-.1],[0,0,0],[-.15,.12,-.1],[0,0,0],[0,.14,.12],[.12,0,0]]}}
function bird(o){const S={},B=k=>S[k]??=new Bld(),T=B(0),s=o.s,c=o.c;T.K(0,()=>{T.add(SPH,c,0,s*.75,0,s*.62,s*.6,s*.95,-.15);T.add(CONE,shade(c,.9),0,s*1.05,-s*.5,s*.34,s*.6,s*.2,-.9);for(const q of[-1,1])T.add(SPH,o.w||shade(c,.85),q*s*.29,s*.78,-s*.06,s*.14,s*.4,s*.68,-.15)});const h=B(9);h.K(0,()=>{h.add(CAP,c,0,s*1.12,s*.36,s*.26,s*.34,s*.26,.35);h.add(SPH,o.hc||c,0,s*1.42,s*.44,s*.32,s*.32,s*.34);h.add(CONE,0xf0a030,0,s*1.4,s*.68,s*.12*(o.duck?1.7:1),s*.26,s*.09,Math.PI/2);for(const q of[-1,1])h.add(SPH,0x141414,q*s*.14,s*1.47,s*.53,s*.05,s*.05,s*.05);if(!o.duck){for(let i=0;i<3;i++)h.add(SPH,0xd8281c,0,s*(1.6-i*.03),s*(.52-i*.11),s*.07,s*.16,s*.13);h.add(SPH,0xd8281c,0,s*1.26,s*.58,s*.08,s*.14,s*.06)}});[1,3].forEach((k,i)=>{const b=B(k),x=(i*2-1)*s*.15;b.K(0,()=>{b.add(CYL,0xe89a30,x,s*.25,0,s*.05,s*.5,s*.05);b.add(BOX,0xe89a30,x,s*.03,s*.08,s*.18,s*.04,s*.24)})});return{g:Object.entries(S).map(([k,b])=>[+k,b]),pv:[[0,0,0],[-s*.15,s*.5,0],[0,0,0],[s*.15,s*.5,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,s*.9,s*.2],[1.25,0,0]]}}
const PH=(...c)=>[c[0],c[1]??c[0],c[2]??c[0],c[3]??c[0],0,0];/* junli: tana, dog'/yol, oyoq, qorin */
const mkAN=()=>({
 qoy:{n:"Qo'y",sp:.9,d:2.2,BS:{r:.31,len:1.0,leg:.40,lw:.043,neck:.115,hy:.27,hz:.13,hs:.25,wool:1,gr:.95},C:[PH(0xf1ebdc,0x3a302a,0x3a302a),PH(0x6a5546,0x2a221c,0x2a221c),PH(0xf4efe2,0xe6d6bc,0xe6d6bc)]},
 sigir:{n:'Sigir',sp:.8,d:3,BS:{r:.45,len:1.8,leg:.70,lw:.072,neck:.19,hy:.3,hz:.3,hs:.42,spots:1,udder:1,nose:0xd9a596,horn:'sigir',tail:'sigir',gr:.85},C:[PH(0xf2ece0,0x2a221e,0xf2ece0,0xf2ece0),PH(0xa35c34,0xeadcc6,0x8a4a28,0xc89064),PH(0x3a2c26,0xf0ebe0,0x2a201b,0x4a3a32)]},
 ot:{n:'Ot',sp:1.5,d:3,BS:{r:.37,len:1.6,leg:.94,lw:.064,neck:.185,hy:.64,hz:.44,hs:.46,tilt:.8,mane:1,tail:'uzun',up:1,sock:1,gr:1.15},C:[PH(0x7d4524,0x1e1410),PH(0xe9e3d8,0xb0a79b),PH(0x3a2419,0x14100d),PH(0xb5793e,0xeadfc8)]},
 echki:{n:'Echki',sp:1.1,d:2,BS:{r:.235,len:.88,leg:.48,lw:.036,neck:.09,hy:.36,hz:.16,hs:.235,horn:'echki',beard:1,sock:1,gr:.95},C:[PH(0xeee8dc,0xcfc3ae),PH(0x8d6746,0x2a2019),PH(0x3a332e,0xd8cbb4)]},
 eshak:{n:'Eshak',sp:1,d:2.4,BS:{r:.30,len:1.2,leg:.66,lw:.05,neck:.12,hy:.46,hz:.26,hs:.34,nose:0xe8e0d6,mane:1,tail:'sigir',up:1,belly:1,gr:1.05},C:[PH(0x8d867f,0x3a332f,0x8d867f,0xd9d2c6),PH(0x5f4a3a,0x231b16,0x5f4a3a,0xc9b69a)]},
 kiyik:{n:'Kiyik',sp:1.7,d:3,wild:1,BS:{r:.255,len:1.15,leg:.78,lw:.036,neck:.1,hy:.5,hz:.24,hs:.265,up:1,horn:'kiyik',belly:1,tw:1,gr:1.2},BS2:{horn:0},C:[PH(0xa86c3c,0xa86c3c,0xa86c3c,0xf0e4cc),PH(0xb47c48,0xb47c48,0xb47c48,0xf0e4cc)]},
 it:{n:'It',sp:1.9,d:1.5,dog:1,BS:{r:.15,len:.70,leg:.36,lw:.031,neck:.085,hy:.23,hz:.12,hs:.21,nose:0x1a1412,up:1,tail:'it',tilt:.2,paw:1,belly:1,gr:.6},C:[PH(0xd2a164,0xd2a164,0xd2a164,0xf2e6d0),PH(0x2b2725,0x2b2725,0x8a5a30,0xf0ebe0),PH(0xf1ece0,0x8a5a3a,0xf1ece0,0xf1ece0)]},
 tovuq:{n:'Tovuq',sp:.9,d:.8,b:1,L:[0xf4f0e4,0xb8622a,0x2a2624].map(c=>bird({c,s:.42}))},
 baqa:{n:'Qurbaqa',sp:1.5,d:.6,b:1,swim:1,frog:1,L:[frog(0x5f9e30,0xe6e2a8),frog(0x7f8a3a,0xdcd2a0),frog(0x3f8a4a,0xe8ecc0)]},
 ordak:{n:"O'rdak",sp:.7,d:.8,b:1,swim:1,L:[bird({c:0xf4f0e4,s:.42,duck:1}),bird({c:0x9a8468,hc:0x1f5a3a,s:.42,duck:1,w:0x6a5a4a})]}});
const AN=mkAN(),AL_=lowQ(mkAN);
for(const k in AN){const D=AN[k];if(D.BS){const S=new BeastS(D.BS),S2=D.BS2?new BeastS({...D.BS,...D.BS2}):S;D.uq=[...new Set([S,S2])];D.P=D.C.map((pal,i)=>({S:i%2?S2:S,pal}))}else{D.P=D.L.map((q,i)=>new Duo(new Pup(q.g,q.pv,1,40),(l=>new Pup(l.g,l.pv,1,160))(AL_[k].L[i]),40));D.uq=D.P}}
/* ---------- yo'l topish: 2 metrli to'r ---------- */
const PG=256,pG=new Float32Array(PG*PG),pF=new Int32Array(PG*PG),pS=new Uint32Array(PG*PG);let pStamp=0,pBudget=2;
const pc=(x,z)=>clamp((z+HF)/2|0,0,PG-1)*PG+clamp((x+HF)/2|0,0,PG-1);
function cost(i){const x=(i%PG)*2-HF+1,z=(i/PG|0)*2-HF+1;let b=99;let best=0;for(const[a,c]of[[0,0],[-.9,-.9],[.9,.9]]){const v=BLK[id(x+a,z+c)];if(v===3)return 1;if(v)best++}if(best)return 60;if(depthAt(x,z)>.32)return-1;const s=slope(x,z);if(s>1.5)return-1;const r=Math.max(spl(x,z,0),spl(x,z,1));return(r>110?1:CROP[id(x,z)]?5:2.4)+s*3}
function findPath(x0,z0,x1,z1){const S0=pc(x0,z0),E=pc(x1,z1);if(S0===E)return[[x1,z1]];pStamp++;const hp=[],ex=E%PG,ez=E/PG|0,h=i=>Math.hypot(i%PG-ex,(i/PG|0)-ez);const push=(f,i)=>{let k=hp.length;hp.push([f,i]);while(k){const p=(k-1)>>1;if(hp[p][0]<=hp[k][0])break;[hp[p],hp[k]]=[hp[k],hp[p]];k=p}},pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let k=0;for(;;){let a=2*k+1;if(a>=hp.length)break;if(a+1<hp.length&&hp[a+1][0]<hp[a][0])a++;if(hp[k][0]<=hp[a][0])break;[hp[a],hp[k]]=[hp[k],hp[a]];k=a}}return t};
 pS[S0]=pStamp;pG[S0]=0;pF[S0]=-1;push(h(S0),S0);let n=0;while(hp.length&&n++<9000){const[,i]=pop();if(i===E){const P=[];let k=i;while(k>=0){P.push([(k%PG)*2-HF+1,(k/PG|0)*2-HF+1]);k=pF[k]}P.reverse();P.shift();P[P.length-1]=[x1,z1];return P}const x=i%PG,z=i/PG|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const X=x+a,Z=z+b;if(X<0||Z<0||X>=PG||Z>=PG)continue;const j=Z*PG+X,c=j===E?1:cost(j);if(c<0)continue;const g=pG[i]+c*(a&&b?1.414:1);if(pS[j]!==pStamp||g<pG[j]){pS[j]=pStamp;pG[j]=g;pF[j]=i;push(g+h(j),j)}}}return null}
/* ---------- odamlar hayoti ---------- */
const FOLK=[],NM=['Karim','Sobir','Zulfiya','Botir','Nodira','Jasur','Malika','Anvar','Dilnoza','Rustam','Gulnora','Sherzod','Barno','Temur','Lola','Oybek','Saida','Farhod','Munisa','Ulug\'bek'];const FEM=new Set(['Zulfiya','Nodira','Malika','Dilnoza','Gulnora','Barno','Lola','Saida','Munisa']);let PORT=[0,0],don=0,fid=0;
/* har kimning o'z yuzi, sochi, kiyimi: lk urug'idan */
const SKC=[0xc98d69,0xb97f5b,0xa46c4b,0xd29c78,0xb27751],TOPM=[0xece7da,0x6f90b2,0x8d4a3b,0x4f6d55,0xc79f5c,0x3a4a60,0x9fadb3,0x7a6a8a],BOTM=[0x3c4a60,0x4b443a,0x2e3339,0x6b5d49,0x43525c],ACM=[0x2c3a48,0x5a3a28,0x7a2f2a,0x46543a,0x25292e],TOPF=[0xb8485a,0x2f7f86,0xc97a3a,0x6a4f8c,0x3f7a58,0xd99a96,0x3c5a9a,0xa83a62],BOTF=[0x5a2f3c,0x24454c,0x4a3a5a,0x3a3f4a],ACF=[0xf0e2c4,0xd8455a,0xe8b84a,0x3a8a98,0xf4efe6,0x9a4a8a];
function look(p){let q=p.lk*7919+17|0;const R=()=>{q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const P=a=>a[R()*a.length|0],v=p.v,fem=v>3&&v<7;p.fem=fem;const old=v===3,boy=v===7;
 p.pal=[P(SKC),old?0xc9c4ba:P([0x1d130c,0x2a1b10,0x3a2414,0x14100e]),fem?P(TOPF):P(TOPM),fem?P(BOTF):P(BOTM),fem?P(ACF):P(ACM),P([0x3a281c,0x2a211b,0x5a3d26])];p.hs=boy?1.24:1;
 let m=0,h=R();if(fem){m=h<.5?bit('romol'):bit('uzun');if(R()<.4)m+=bit('fartuk')}else{m=bit('soch');if(h<.42)m+=bit('doppi');else if(h<.66&&!boy)m+=bit('shlyapa');if(R()<.42&&!boy)m+=bit('nimcha');else if(R()<.35)m+=bit('belbog');if(old)m+=bit('soqol');else if(!boy&&R()<.42)m+=bit('moylov')}
 p.mask=m;const w=bit('qalpoq','sharf');p.wmask=(fem?m:m-(m&bit('doppi'))-(m&bit('shlyapa')))+(fem&&h<.5?bit('sharf'):w);p.A=new Man()}
function man(x,z,home,o={}){const v=o.v??[0,1,2,3,4,5,6,7][fid%8],p={x,z,y:0,ry:RR(0,6),v,lk:o.lk??(Math.random()*1e6|0),tool:0,s:v===7?.68:RR(.95,1.04),home,ph:RR(0,6),run:0,act:0,st:'kut',t:RR(0,3),path:null,id:Math.random(),n:pickR(NM.filter((q,i)=>FEM.has(q)===(v>3&&v<7))),job:null,in:false};fid++;look(p);FOLK.push(p);return p}
const doorOf=o=>{const d=o.X&&o.X.door;return d?toW(o,d[0],d[1]):[o.x,o.z+(o.d||2)/2+1.4]};
const talk=(p,t)=>{p.say=t;p.sayT=3.2};
function go(p,x,z,then){if(pBudget<=0){p.t=.2;p.next=[x,z,then];return}pBudget--;p.path=findPath(p.x,p.z,x,z);p.then=then;p.st='yur';if(!p.path){p.path=null;p.st='kut';p.t=RR(2,5);if(then==='uy'){p.in=true;p.st='uy'}}}
const byT=t=>OBJ.filter(o=>o.t===t);
function decide(p,night){p.tool=0;p.fast=0;p.carry=0;if(p.tree){p.tree.res=0;p.tree=null}
 if((night||time>.93||SN_>.5)&&(!night||!p.fk)&&Math.random()<(night?.5:.3)){const F=FIRES();if(F.length){const o=F.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?a:b);if(Math.hypot(o.x-p.x,o.z-p.z)<90){p.fk=night?1:0;const a=RR(0,TAU),r=a%Math.PI<.6||a%Math.PI>2.5?2.7:1.85;return go(p,o.x+Math.cos(a)*r,o.z+Math.sin(a)*r,()=>doW(p,0,Math.random()<.15?11:Math.random()<.45&&r<2?3:7,RR(14,30),null,o))}}}
 if(!night)p.fk=0;if(!night&&p.job&&jobStep(p))return;
 if(night){if(p.home&&OBJ.includes(p.home)){const d=doorOf(p.home);go(p,d[0],d[1],'uy')}else{p.act=3;p.t=6}return}
 const r=Math.random();
 if(p.v!==7&&CELLS.length&&r<.38){let q=null;for(let i=0;i<30;i++){const c=CELLS[Math.random()*CELLS.length|0];if(GROW[c.i]>=1){q=c;break}if(!q&&GROW[c.i]>.1)q=c}if(q)return go(p,q.x,q.z,'dala')}
 if(r<.5){const L=ANI.filter(a=>!AN[a.k].wild&&!a.fed);if(L.length&&p.v!==3){const a=pickR(L);return go(p,a.x+1.5,a.z,'yem')}}
 if(r<.72){const L=OBJ.filter(o=>['dokon','rasta','quduq','sori','favvora','masjid','tegirmon','ombor'].includes(o.t));if(L.length){const o=pickR(L),d=doorOf(o);return go(p,d[0]+RR(-1,1),d[1]+RR(-.4,.8),o.t==='sori'?'dam':'savdo')}}
 if(r<.85){const q=FOLK.filter(a=>a!==p&&!a.in&&Math.hypot(a.x-p.x,a.z-p.z)<45);if(q.length){const a=pickR(q);return go(p,a.x+RR(-1.2,1.2),a.z+1.1,'suhbat')}}
 if(r<.93&&p.home)return go(p,...doorOf(p.home),'dam0');
 const a=RR(0,TAU),R=RR(6,26),x=p.x+Math.cos(a)*R,z=p.z+Math.sin(a)*R;if(p.v===7&&Math.random()<.5){p.act=11;p.t=RR(3,7)}else if(cost(pc(x,z))>0&&cost(pc(x,z))<20)go(p,x,z,'kut');else p.t=.5}
function folkStep(dt,night){pBudget=2;for(const p of FOLK){if(p.sayT>0){p.sayT-=dt;if(p.sayT<=0)p.say=null}
  if(p.in){if(!night&&(p.t-=dt)<0){p.in=false;p.st='kut';p.t=RR(0,2);const d=p.home&&OBJ.includes(p.home)?doorOf(p.home):[p.x,p.z];p.x=d[0];p.z=d[1]}continue}
  if(night&&p.st!=='yur'&&!p.nt){p.nt=1;p.t=RR(0,9)}if(!night)p.nt=0;
  if(p.path){const q=p.path[0],dx=q[0]-p.x,dz=q[1]-p.z,l=Math.hypot(dx,dz),sp=(p.fast?3.1:night?2.3:1.45)*(p.v===7?1.25:1);if(l<(p.path.length>1?.9:.15)){p.path.shift();if(!p.path.length){p.path=null;arrive(p,night)}}else{const a=Math.atan2(dx,dz);let e=a-p.ry;e=Math.atan2(Math.sin(e),Math.cos(e));p.ry+=e*Math.min(1,dt*7);p.x+=dx/l*sp*dt;p.z+=dz/l*sp*dt;p.ph+=dt*sp*2.9;p.run+=((p.fast?1:.62)-p.run)*Math.min(1,dt*6);p.act=p.carry?4:0}}
  else{p.run*=1-Math.min(1,dt*8);p.t-=dt;if(p.look){let e=Math.atan2(p.look.x-p.x,p.look.z-p.z)-p.ry;e=Math.atan2(Math.sin(e),Math.cos(e));p.ry+=e*Math.min(1,dt*5)}if(p.t<0){if(p.next){const n=p.next;p.next=null;go(p,...n)}else{const e=p.end;p.end=null;p.look=null;p.act=0;if(e)e();if(!p.path&&!p.next&&!p.end)decide(p,night)}}}
  const gy=groundY(p.x,p.z),w=depthAt(p.x,p.z);p.y+=(gy-p.y)*Math.min(1,dt*(Math.abs(gy-p.y)>3?60:12));if(w>1.1&&p.y<gy+.5&&p.home){p.x+=RR(-3,3);p.z+=RR(-3,3)}}}
function arrive(p,night){const s=p.then;p.then=null;if(typeof s==='function'){p.st='ish';p.t=.3;p.fast=0;s();return}p.st=s;p.t=RR(2,5);p.fast=0;
 if(s==='uy'){p.in=true;p.t=RR(1,14);if(p.carry){p.carry=0;don+=4}}
 else if(s==='dala'){p.act=1;p.tool=SY.oroq2;p.t=RR(4,8);p.end=()=>{let n=0;disc(p.x,p.z,3.2,k=>{if(CROP[k]&&GROW[k]>=1){GROW[k]=0;n++}else if(CROP[k])GROW[k]=Math.min(1,GROW[k]+.05)});if(n){don+=n;vDirty=true;puff(p.x,p.y+.6,p.z,10,'#e8c860');p.tool=0;const L=byT('ombor').concat(byT('tegirmon'));if(L.length&&Math.random()<.5){p.carry=1;const d=doorOf(pickR(L));go(p,d[0],d[1],'topshir')}}}}
 else if(s==='topshir'){p.carry=0;don+=4;p.t=1.5}
 else if(s==='yem'){const a=ANI.find(a=>Math.hypot(a.x-p.x,a.z-p.z)<6);if(a){p.look=a;p.act=13;p.t=3;p.end=()=>feed(p.x+Math.sin(p.ry),p.z+Math.cos(p.ry),1)}}
 else if(s==='savdo'){p.act=2;p.t=RR(4,9)}else if(s==='dam'){p.act=3;p.t=RR(9,18)}
 else if(s==='suhbat'){const a=FOLK.find(a=>a!==p&&!a.in&&Math.hypot(a.x-p.x,a.z-p.z)<3);if(a){p.look=a;p.act=2;p.t=RR(4,9);if(!a.path){a.look=p;a.act=2;a.t=p.t}}}
 else if(s==='keldi'){p.t=2;p.act=2;p.carry=0;if(p.first){talk(p,pickR(['Assalomu alaykum!','Yangi uyimiz zo\'r!','Bu yer juda chiroyli!']));p.first=0}}}
/* uy qurilganda oila ko'chib keladi */
function settle(o){const n=BT[o.t].fam;if(!n)return;for(let i=0;i<n;i++)setTimeout(()=>{if(!OBJ.includes(o))return;const p=man(PORT[0]+RR(-2,2),PORT[1]+RR(-2,2),o);p.fast=1;p.carry=i===0?1:0;p.first=i===0;pBudget=9;const d=doorOf(o);p.path=findPath(p.x,p.z,d[0],d[1]);p.then='keldi';p.st='yur';if(!p.path){p.x=d[0];p.z=d[1]}p.y=groundY(p.x,p.z)},600+i*700);toast('Yangi oila ko\'chib kelyapti')}
/* ---------- hayvonlar hayoti ---------- */
const ANI=[],FEED=[],HEART=[];
function beastAdd(k,x,z,o={}){const D=AN[k],a={k,v:o.v??(Math.random()*D.P.length|0),x,z,y:height(x,z),ry:RR(0,6.28),s:o.s??RR(.92,1.08),g:o.g??1,ph:RR(0,6),run:0,act:0,t:RR(0,4),tx:x,tz:z,hx:x,hz:z,fed:0,id:Math.random(),st:0};ANI.push(a);return a}
function feed(x,z,n=4){FEED.push({x,z,n:n*3,y:groundY(x,z)});puff(x,groundY(x,z)+.4,z,8,'#e0c060')}
const okA=(a,x,z)=>{if(Math.abs(x)>250||Math.abs(z)>250)return false;const w=depthAt(x,z);if(AN[a.k].frog)return(w>.02||WET[id(x,z)]>95)&&w<2.4&&!blocked(x,z);if(AN[a.k].swim)return w>.12||slope(x,z)<.8&&!blocked(x,z);return w<.25&&slope(x,z)<1.4&&!blocked(x,z,.3)};
function aniStep(dt,night){for(const a of ANI){if(a.rid)continue;const D=AN[a.k];a.t-=dt;if(a.scare>0)a.scare-=dt;if(a.g<1)a.g=Math.min(1,a.g+dt/70);if(a.fed>0)a.fed-=dt;
  if(a.food&&a.food.n<=0)a.food=null;if(!a.food&&a.fed<=0&&FEED.length&&!D.wild){let b=null,bd=38;for(const f of FEED){const d=Math.hypot(f.x-a.x,f.z-a.z);if(d<bd){bd=d;b=f}}if(b){a.food=b;const q=RR(0,6.3);a.tx=b.x+Math.cos(q)*D.d*.35;a.tz=b.z+Math.sin(q)*D.d*.35;a.st=1;a.t=20}}
  const dx=a.tx-a.x,dz=a.tz-a.z,l=Math.hypot(dx,dz);let sp=0;
  if(a.st===1&&l>.25){sp=D.sp*(a.food?1.9:a.scare>0?2.6:1);const an=Math.atan2(dx,dz);let e=an-a.ry;e=Math.atan2(Math.sin(e),Math.cos(e));a.ry+=e*Math.min(1,dt*4);const nx=a.x+Math.sin(a.ry)*sp*dt,nz=a.z+Math.cos(a.ry)*sp*dt;if(okA(a,nx,nz)||!okA(a,a.x,a.z)){a.x=nx;a.z=nz}else{a.st=0;a.t=RR(.4,1.5);if(a.food)a.food=null,a.fed=6}if(a.t<0)a.st=0;a.act=0}
  else{if(a.st===1){a.st=0;a.t=RR(3,9)}if(a.food){a.act=1;if(Math.hypot(a.food.x-a.x,a.food.z-a.z)<D.d){a.food.n-=dt;a.eat=(a.eat||0)+dt;if(a.eat>4){a.eat=0;a.food=null;a.fed=50;HEART.push({x:a.x,y:a.y+1.5,z:a.z,t:0});a.meals=(a.meals||0)+1;snd.beast(a.k,a);const m=ANI.find(b=>b!==a&&b.k===a.k&&b.fed>15&&b.g>=1&&Math.hypot(b.x-a.x,b.z-a.z)<9);if(m&&a.g>=1&&a.meals%2===0&&ANI.length<420){const c=beastAdd(a.k,a.x+.6,a.z+.6,{g:.42,v:Math.random()<.5?a.v:m.v});c.fed=40;c.hx=a.hx;c.hz=a.hz;puff(a.x,a.y+.8,a.z,10,'#ffffff');toast(AN[a.k].n+' bolaladi!')}}}else a.food=null}
   else{if(a.act===0&&Math.random()<dt*.25)a.act=night?0:1;if(a.t<0){a.act=0;let ok=0;for(let i=0;i<5&&!ok;i++){const q=RR(0,6.3),R=RR(2,D.wild?22:9),home=Math.hypot(a.x-a.hx,a.z-a.hz)>(D.wild?70:24),x=(home?a.hx:a.x)+Math.cos(q)*R,z=(home?a.hz:a.z)+Math.sin(q)*R;if(okA(a,x,z)){a.tx=x;a.tz=z;ok=1}}if(D.dog&&FOLK.length&&Math.random()<.5){const p=pickR(FOLK);if(!p.in&&Math.hypot(p.x-a.x,p.z-a.z)<30){a.tx=p.x+1;a.tz=p.z+1;ok=1}}a.st=ok;a.t=ok?RR(5,14):2;if(night&&!D.wild&&Math.random()<.7){a.st=0;a.t=6}}}}
  if(!a.food||a.act)for(const b of ANI){if(b===a)continue;const X=a.x-b.x,Z=a.z-b.z,q=(D.d+AN[b.k].d)*.23;if(Math.abs(X)<q&&Math.abs(Z)<q){const e=Math.hypot(X,Z)||.01;if(e<q){const m=(q-e)*Math.min(1,dt*2.5)*.5,nx=a.x+(X+.01)/e*m,nz=a.z+Z/e*m;if(okA(a,nx,nz)){a.x=nx;a.z=nz}}}}
  a.run+=((sp?clamp(sp/D.sp*.65,.5,1):0)-a.run)*Math.min(1,dt*6);a.ph+=dt*sp*(D.b?9:4.6/Math.max(.6,D.sp*.8));const w=depthAt(a.x,a.z),gy=groundY(a.x,a.z)+(D.swim&&w>.12?w-.1:0);a.y+=(gy-a.y)*Math.min(1,dt*12)}
 for(let i=FEED.length-1;i>=0;i--)if(FEED[i].n<=0)FEED.splice(i,1)}
/* chizish */
const feedM=new THREE.InstancedMesh((()=>{const b=new Bld();b.K(9,()=>{for(let i=0;i<14;i++)b.add(ICO,shade(0xd8b850,RR(.8,1.2)),RR(-.4,.4),RR(0,.14),RR(-.4,.4),RR(.2,.4),.16,RR(.2,.4),0,RR(0,3),0)});return b.geo()})(),PROP,80);feedM.frustumCulled=false;feedM.receiveShadow=true;scene.add(feedM);
const HAND=new Set([1,4,5]);
function putMan(p,dt,o={}){const a=o.act??p.act,t=o.tool??p.tool,sl=o.fem??p.fem;workTick(p,a,t);p.A.step(dt,a,t,p.ph,p.run,p.id,p.hs||1);let m=SN_>.5?p.wmask:p.mask;if(t)m+=2**t;if(o.add)m+=o.add;MANS[sl?1:0].put(p.x,p.y+(o.dy||0),p.z,p.ry,p.s,p.A.B,m,p.pal)}
let lifeT=0;function drawLife(){const t=U.T.value,dt=clamp(t-lifeT,0,.1);lifeT=t;bRow=0;for(const m of MANS)m.start();for(const p of FOLK){if(p.in||!see(p.x,p.z,2))continue;putMan(p,dt,{add:p.carry===1?bit('savat'):p.carry===2?bit('gola'):p.carry===3?bit('panshaxa','pichan'):0,act:p.carry===2&&p.act!==1?5:p.carry===1&&p.act!==1?4:p.act})}heroDraw(dt);for(const m of MANS)m.end();
 for(const k in AN)for(const m of AN[k].uq)m.start();for(const a of ANI)if(see(a.x,a.z,2)){const D=AN[a.k],y=a.y+(D.frog?Math.abs(Math.sin(a.ph*.42))*.42*a.run-(depthAt(a.x,a.z)>.12?.06:0):D.swim&&depthAt(a.x,a.z)>.12?-.12:0),P=D.P[a.v%D.P.length],s=a.s*(.4+.6*a.g);if(P.S){a.ac=lerp(a.ac||0,a.act?1:0,Math.min(1,dt*4));P.S.put(a.x,y,a.z,a.ry,s,a.ph,a.run,a.ac,a.id,P.pal)}else P.put(a.x,y,a.z,a.ry,s,a.ph,a.run,a.act,a.id)}for(const k in AN)for(const m of AN[k].uq)m.end();bTex.needsUpdate=true;
 let n=0;for(const f of FEED){if(n>=80)break;const s=.5+.5*clamp(f.n/8);_m4.makeScale(s,s,s).setPosition(f.x,f.y+.04,f.z);feedM.setMatrixAt(n++,_m4)}feedM.count=n;feedM.visible=n>0;feedM.instanceMatrix.needsUpdate=true}

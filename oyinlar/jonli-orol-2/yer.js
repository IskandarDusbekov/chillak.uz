// Yer, suv yuzasi, o'rmon, ekin va cho'tkalar.
'use strict';
/* nilufar bargi yaltiroq, shamolda egilmaydi */NAT.lilM=NAT.propMat('lil','','',{side:THREE.DoubleSide});
/* ---------- osmon ---------- */
const sky=new THREE.Mesh(new THREE.SphereGeometry(1500,32,20),NAT.skyM);sky.renderOrder=.9;sky.frustumCulled=false;scene.add(sky);

/* ---------- bo'laklangan yer ---------- */
function chunkGeo(s,skirt=true){const n=CHS/s,p=[],ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)p.push(i*s,0,j*s);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,d=a+n+1;ix.push(a,d,a+1,a+1,d,d+1)}
 if(skirt){const R=[];for(let i=0;i<=n;i++)R.push([i*s,0]);for(let i=1;i<=n;i++)R.push([CHS,i*s]);for(let i=n-1;i>=0;i--)R.push([i*s,CHS]);for(let i=n-1;i>=0;i--)R.push([0,i*s]);const b=p.length/3;for(const[x,z]of R)p.push(x,0,z,x,1,z);for(let i=0;i<R.length-1;i++){const a=b+i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(p.length).map((_,i)=>i%3===1?1:0),3));g.setIndex(ix);return g}
const TER=[1,2,4].map(s=>{const m=new THREE.InstancedMesh(chunkGeo(s),NAT.terrMat,CHN*CHN);m.customDepthMaterial=NAT.terrDepth;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m);return m});
const WAT=[1,4].map(s=>{const m=new THREE.InstancedMesh(chunkGeo(s,false),NAT.waterMat,CHN*CHN);m.frustumCulled=false;m.renderOrder=1;m.layers.set(3);scene.add(m);return m});
{const g=new THREE.BufferGeometry(),p=[],ix=[],Q=[[-2500,-2500,2500,-256],[-2500,256,2500,2500],[-2500,-256,-256,256],[256,-256,2500,256]];for(const[a,b,c,d]of Q){const k=p.length/3;for(let j=0;j<=8;j++)for(let i=0;i<=8;i++)p.push(lerp(a,c,i/8),0,lerp(b,d,j/8));for(let j=0;j<8;j++)for(let i=0;i<8;i++){const q=k+j*9+i;ix.push(q,q+9,q+1,q+1,q+9,q+10)}}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);const m=new THREE.Mesh(g,NAT.waterMat);m.frustumCulled=false;m.renderOrder=1;m.layers.set(3);scene.add(m);/* dengiz tubi: tuman uzoqlikni shundan biladi */const f=new THREE.Mesh(new THREE.PlaneGeometry(5000,5000).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x14302e}));f.position.y=-10.4;f.frustumCulled=false;scene.add(f)}
const frus=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sp=new THREE.Sphere(),_m4=new THREE.Matrix4(),chMid=new Float32Array(CHN*CHN),chRad=new Float32Array(CHN*CHN);
function chBounds(){for(let b=0;b<CHN;b++)for(let a=0;a<CHN;a++){let lo=99,hi=-99;for(let j=0;j<=CHS;j+=4)for(let i=0;i<=CHS;i+=4){const h=H[(b*CHS+j)*N+a*CHS+i];if(h<lo)lo=h;if(h>hi)hi=h}chMid[b*CHN+a]=(lo+hi)/2;chRad[b*CHN+a]=Math.hypot(23,(hi-lo)/2+3)}}
const see=(x,z,r)=>{_sp.center.set(x,height(x,z)+r*.4,z);_sp.radius=r+14;return frus.intersectsSphere(_sp)};
let vx=1e9,vy=0,vz=0,vq=new THREE.Quaternion(),vDirty=true,wDirty=0;
function view(focus,dist){const c=cam.position,mv=Math.hypot(c.x-vx,c.y-vy,c.z-vz);if(!vDirty&&mv<dist*.012&&vq.angleTo(cam.quaternion)<.012)return false;vx=c.x;vy=c.y;vz=c.z;vq.copy(cam.quaternion);vDirty=false;
 frus.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const n=[0,0,0],w=[0,0];
 for(let b=0;b<CHN;b++)for(let a=0;a<CHN;a++){const k=b*CHN+a,x=a*CHS-HF,z=b*CHS-HF;_sp.center.set(x+16,chMid[k],z+16);_sp.radius=chRad[k]+10;if(!frus.intersectsSphere(_sp))continue;const d=c.distanceTo(_sp.center)-22,l=d<190?0:d<330?1:2;_m4.makeTranslation(x,0,z);TER[l].setMatrixAt(n[l]++,_m4);if(chW[k]){const q=d<230?0:1;WAT[q].setMatrixAt(w[q]++,_m4)}}
 TER.forEach((m,i)=>{m.count=n[i];m.visible=n[i]>0;m.instanceMatrix.needsUpdate=true});WAT.forEach((m,i)=>{m.count=w[i];m.visible=w[i]>0;m.instanceMatrix.needsUpdate=true});
 for(const k in PL)for(const f of PL[k].f)f.refresh(c.x,c.y,c.z,see);cropDraw();return true}

/* ---------- o'simliklar ---------- */
NAT.PAL.meva=['#5c8a30','#6b9838','#4f7a2a'];
const PL={};
{const T2=(k,v,D)=>{const[a,b]=NAT.tree(k,v);const L=k==='pine'?[NAT.leafPine,NAT.leafDepth]:k==='blos'?[NAT.leafBlos,NAT.leafDepB]:[NAT.leafMat,NAT.leafDepB];return{a,b,lods:[{max:D[0],parts:[[a.wood,NAT.woodMat],[a.leaf,...L]]},{max:D[1],parts:[[b.wood,NAT.woodMat],[b.leaf,...L]]},{max:900,cast:false,parts:[[b.leaf,L[0]]]}]}};
 const add=(k,n,o)=>{PL[k]={...o,f:n}};
 const mk=(k,vs,D,cap)=>vs.map(v=>new NAT.Flock(T2(k,v,D).lods,cap));
 add('archa',mk('pine',[1,2,3],[75,330],2600),{n:'Archa',s:[.42,.74],gap:2.5,r:9});
 add('eman',mk('oak',[1,2],[80,330],1500),{n:'Eman',s:[.55,.85],gap:4.2,r:7});
 add('qayin',mk('birch',[1,2],[80,330],1500),{n:'Qayin',s:[.55,.8],gap:2.4,r:7});
 add('terak',mk('terak',[1,2],[80,330],1200),{n:'Terak',s:[.85,1.2],gap:1.9,r:6});
 add('tol',mk('willow',[1,2],[90,330],500),{n:'Majnuntol',s:[.6,.8],gap:5,r:6});
 add('gilos',mk('blos',[1,2],[70,330],900),{n:"O'rik guli",s:[.8,1.1],gap:3.4,r:4});
 {const q=T2('meva',2,[70,330]),b=q.a.leaf.boundingBox||(q.a.leaf.computeBoundingBox(),q.a.leaf.boundingBox),P=q.a.leaf.attributes.position,gs=[];NAT.seed(5);const s=new THREE.IcosahedronGeometry(.075,1);const p=[],n=[],c=[],ix=[];for(let i=0;i<46;i++){let k=Math.random()*P.count|0;const x=P.getX(k),y=P.getY(k),z=P.getZ(k),o=C(pickR([0xc8281c,0xd8402a,0xb81e22])),b0=p.length/3;for(let j=0;j<s.attributes.position.count;j++){const a=s.attributes.position;p.push(x+a.getX(j),y+a.getY(j),z+a.getZ(j));n.push(a.getX(j)*13,a.getY(j)*13,a.getZ(j)*13);c.push(o.r,o.g,o.b);ix.push(b0+j)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);q.lods[0].parts.push([g,NAT.plantMat]);add('olma',[new NAT.Flock(q.lods,1200)],{n:'Olma',s:[.85,1.15],gap:3.2,r:3})}
 {const P0=NAT.PAL.blos;NAT.PAL.blos=['#ff9cc2','#ff84b0','#ffb4d0','#f96fa4'];add('shaftoli',mk('blos',[3,4],[70,330],900),{n:'Shaftoli guli',s:[.95,1.35],gap:3.4,r:4});NAT.PAL.blos=['#ffffff','#fffdf4','#f4ffe8'];add('olmagul',mk('blos',[5,6],[70,330],900),{n:'Olma guli',s:[1,1.45],gap:3.6,r:4});NAT.PAL.blos=P0}
 /* buta */{const mk1=(n,s,sz)=>{const L=new NAT.Cards(),mid=new V3(0,.3,0);for(let k=0;k<n;k++){const v=new V3(RR(-1,1),RR(-.1,1),RR(-1,1)).normalize().multiplyScalar(.95*Math.random()**.4);v.y=v.y*.95+.12;L.leaf(v,RR(.5,.75)*sz,mid,mid,1,6,C(pickR(NAT.PAL.bush)).multiplyScalar(RR(.85,1.2)))}return L.geo()};
  add('buta',[0,1].map(()=>new NAT.Flock([{max:70,parts:[[mk1(150,1,1),NAT.leafBut,NAT.leafDepth]]},{max:260,parts:[[mk1(34,1,1.8),NAT.leafBut,NAT.leafDepth]]},{max:600,cast:false,parts:[[mk1(14,1,2.6),NAT.leafBut]]}],1500)),{n:'Buta',s:[.5,1.1],gap:1.5,r:2})}
 /* qamish */{const mk2=(n,w)=>{const P=new NAT.Plant();for(let i=0;i<n;i++){const a=RR(0,6.3),r=RR(0,.45);P.blade(Math.cos(a)*r,Math.sin(a)*r,RR(0,6.3),RR(1.1,2.1),w,RR(.1,.6),pickR(['#6b9038','#7d9c42','#5b8232']))}for(let i=0;i<5;i++){const x=RR(-.35,.35),z=RR(-.35,.35),h=RR(1.7,2.4);P.blade(x,z,RR(0,6),h,w*.5,.04,'#7d9148');for(let k=0;k<5;k++)P.blade(x,z+.03,k*1.26,.24,w*1.5,.004,'#5a3518',h-.16)}return P.geo()};
  add('qamish',[0,1].map(()=>new NAT.Flock([{max:60,parts:[[mk2(38,.016),NAT.plantMat]]},{max:300,cast:false,parts:[[mk2(12,.05),NAT.plantMat]]}],1500)),{n:'Qamish',s:[.8,1.2],gap:.9,r:2,suv:1})}
 /* maysa */{const f=(n,w)=>{const P=new NAT.Plant();for(let i=0;i<n;i++){const a=RR(0,6.3),r=Math.sqrt(Math.random())*.75;P.blade(Math.cos(a)*r,Math.sin(a)*r,RR(0,6.3),RR(.45,1)*(1.15-r*.5),w,RR(.12,.4),pickR(['#6fae35','#86bf42','#5c9a2e','#98c850']))}return P.geo()};add('maysa',[0,1].map(()=>new NAT.Flock([{max:26,cast:false,parts:[[f(120,.012),NAT.plantMat]]},{max:150,cast:false,parts:[[f(30,.03),NAT.plantMat]]}],1500)),{n:'Maysa',s:[.7,1.15],gap:.9,r:2})}
 /* nilufar: barglari suv betida */{const pad=(P,x,z,r,c)=>{const n=13,o=new V3(x,0,z),a0=RR(0,6.3),k=C(c),m=P.v(x,.0,z,[0,1,0],k,.75);let q=-1;for(let i=0;i<=n;i++){const a=a0+i/n*5.85,e=P.v(x+Math.cos(a)*r,.012+.018*Math.sin(i*1.7),z+Math.sin(a)*r,[0,1,0],k,1.08);if(q>=0)P.i.push(m,q,e);q=e}},f=(c,lo)=>{const P=new NAT.Plant();for(let i=0;i<(lo?6:11);i++){const a=i*2.4,r=.28*Math.sqrt(i)*1.25;pad(P,Math.cos(a)*r,Math.sin(a)*r,RR(.2,.36),pickR(['#4f8a34','#5f9a3a','#437a30','#6b8f38']))}for(let i=0;i<3;i++){const a=i*2.1+1,o=new V3(Math.cos(a)*.52,.05,Math.sin(a)*.52);P.petals(o,9,.19,.05,.05,c,.92);if(!lo)P.petals(o,8,.15,.045,.11,c,1,.3).petals(o,6,.1,.035,.14,c,1.05,.7);P.dome(new V3(o.x,.09,o.z),.035,.03,'#ffc832')}const g=P.geo();g.setAttribute('aL',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*4),4));return g};
  add('nilufar',['#ffc4dc','#ffffff','#f48ab8'].map(c=>new NAT.Flock([{max:34,cast:false,parts:[[f(c),NAT.lilM]]},{max:230,cast:false,parts:[[f(c,1),NAT.lilM]]}],700)),{n:'Nilufar',s:[.8,1.35],gap:1.5,r:2,suv:1})}
 /* suv o'ti: tubidan suv betigacha */{const f=(n,w)=>{const P=new NAT.Plant();for(let i=0;i<n;i++){const a=RR(0,6.3),r=RR(0,.6);P.blade(Math.cos(a)*r,Math.sin(a)*r,RR(0,6.3),RR(.55,1.02),w,RR(.05,.25),pickR(['#7fae3a','#5f9434','#93b848','#4c8238']));if(i%3===0)P.petals(new V3(Math.cos(a)*r,RR(.95,1),Math.sin(a)*r),5,.13,.035,.0,'#86b040')}return P.geo()};add('suvot',[0,1].map(()=>new NAT.Flock([{max:30,cast:false,parts:[[f(46,.03),NAT.plantMat]]},{max:120,cast:false,parts:[[f(14,.07),NAT.plantMat]]}],1300)),{n:"Suv o'ti",s:[.8,1.3],gap:1.1,r:2,suv:1})}
 /* gullar */{const mk3=(cs,h)=>{const P=new NAT.Plant();for(let i=0;i<22;i++){const x=RR(-.6,.6),z=RR(-.6,.6),y=RR(.6,1.1)*h;P.blade(x,z,RR(0,6),y,.008,.04,'#5c8a30');P.blade(x,z,RR(0,6),y*.6,.02,.12,'#4f7a2c');const o=new V3(x,y,z),c=pickR(cs);P.petals(o,6,.1,.045,.03,c).petals(o,6,.06,.03,.05,c,.8,.5).dome(o,.02,.02,'#f0b51e')}return P.geo()};
  add('gul',[[['#e2321a','#f04424'],.55],[['#ffffff','#fff0f4','#ffd9e6'],.5],[['#e85a9a','#d83a80','#f59ac0'],.6],[['#ffcf1a','#ffb01a'],.6],[['#7a5fd0','#5f62d8','#9a7fe8'],.55]].map(([c,h])=>new NAT.Flock([{max:130,cast:false,parts:[[mk3(c,h),NAT.plantMat]]}],900)),{n:'Gullar',s:[.8,1.2],gap:.8,r:1})}
 /* tosh */add('tosh',[1,2,3].map(v=>new NAT.Flock([{max:60,parts:[[NAT.stone(v,4),NAT.rockMat]]},{max:600,parts:[[NAT.stone(v,2),NAT.rockMat]]}],700)),{n:'Tosh',s:[.3,1.6],gap:1.8,r:2})}
const GC=128,GRD=Array.from({length:GC*GC},()=>[]),gk=(x,z)=>clamp((z+HF)/4|0,0,GC-1)*GC+clamp((x+HF)/4|0,0,GC-1);
const NEAR=(x,z,r,f)=>{const a=clamp((x-r+HF)/4|0,0,GC-1),b=clamp((x+r+HF)/4|0,0,GC-1),c=clamp((z-r+HF)/4|0,0,GC-1),d=clamp((z+r+HF)/4|0,0,GC-1);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const L=GRD[j*GC+i];for(let k=L.length-1;k>=0;k--){const t=L[k];if((t.x-x)**2+(t.z-z)**2<r*r&&f(t)===true)return true}}return false};
const GROWN=[],FALLS=[],_q=new THREE.Quaternion(),_e=new THREE.Euler();
function treeM(t,k=1,tilt=0){t.y=height(t.x,t.z);if(t.k==='nilufar'){t.w=depthAt(t.x,t.z);t.y+=t.w+.065}else if(t.k==='suvot'){t.w=depthAt(t.x,t.z);t.hy=clamp(t.w*.94,.15,3.4)/t.s}_e.set(tilt*Math.cos(t.ry),t.ry,tilt*Math.sin(t.ry));t.m.compose(new V3(t.x,t.y-.05-(t.k==='tosh'?t.s*.25:0),t.z),_q.setFromEuler(_e),new V3(t.s*k,t.s*k*t.hy,t.s*k))}
function plant(k,x,z,s,o={}){const D=PL[k],v=o.v??(Math.random()*D.f.length|0),t={k,v,x,z,s:s??RR(...D.s),ry:o.ry??RR(0,6.28),hy:o.hy??RR(.92,1.1),r:D.r,m:new THREE.Matrix4(),sc:0};t.sc=k==='archa'||k==='tosh'?1:clamp(t.s*1.2,.6,1.2);if(D.f[v].items.length>=D.f[v].cap)return null;treeM(t,o.now?1:.02);D.f[v].items.push(t);GRD[gk(x,z)].push(t);if(!o.now){t.b=0;GROWN.push(t)}vDirty=true;return t}
function unplant(t,quiet){const L=GRD[gk(t.x,t.z)],i=L.indexOf(t);if(i>=0)L.splice(i,1);if(quiet||['buta','gul','qamish','tosh','maysa','nilufar','suvot'].includes(t.k)){const F=PL[t.k].f[t.v].items,j=F.indexOf(t);if(j>=0)F.splice(j,1)}else{t.f=0;FALLS.push(t)}vDirty=true}
const free=(k,x,z)=>{const g=PL[k].gap;return!NEAR(x,z,Math.max(g,5),t=>Math.hypot(t.x-x,t.z-z)<Math.min(g,Math.max(PL[t.k].gap,.8)*.5+g*.5))};
function canPlant(k,x,z){const h=height(x,z),w=depthAt(x,z);if(Math.abs(x)>252||Math.abs(z)>252)return false;if(k==='nilufar')return w>.3&&w<2.8;if(k==='suvot')return w>.5&&w<3.6;if(PL[k].suv)return w<.7&&(w>.02||WET[id(x,z)]>150)&&h>-1;if(w>.05||h<.4)return false;if(slope(x,z)>(k==='tosh'?3:1.3))return false;if(spl(x,z,0)>90||spl(x,z,1)>90||spl(x,z,3)>90)return k==='tosh'?false:false;if(CROP[id(x,z)])return false;return!blocked(x,z,k==='gul'?.2:.8)}
function plantStep(dt){for(let i=GROWN.length-1;i>=0;i--){const t=GROWN[i];t.b+=dt*1.5;const u=clamp(t.b),k=u<1?1-Math.pow(1-u,3)*Math.cos(u*7):1;treeM(t,Math.max(.02,k));if(u>=1)GROWN.splice(i,1);vDirty=true}
 for(let i=FALLS.length-1;i>=0;i--){const t=FALLS[i];t.f+=dt*(.25+t.f*2.6);treeM(t,t.f>1.45?Math.max(.01,1-(t.f-1.45)*3):1,Math.min(1.5,t.f*t.f*.72));if(t.f>1.78){FALLS.splice(i,1);const F=PL[t.k].f[t.v].items,j=F.indexOf(t);if(j>=0)F.splice(j,1)}vDirty=true}}

/* ---------- ekin ---------- */
const CR=[null,{n:"Bug'doy",T:75,c0:C(0x6d9a38),c1:C(0xe0b454)},{n:'Makka',T:95,c0:C(0x5f9434),c1:C(0x8fae48)},{n:'Kungaboqar',T:85,c0:C(0x5f9434),c1:C(0x7a9a3c)},{n:'Beda',T:50,c0:C(0x5f9434),c1:C(0x74a83e)}];
const CELLS=[],CIX=new Map();
const cropM=(()=>{const m=NAT.plantMat,mk=(k,q)=>{const P=new NAT.Plant(),wd=q?2.4:1;
  if(k===1)for(let i=0;i<(q?14:40);i++){const x=RR(-.5,.5),z=RR(-.5,.5),h=RR(.82,1.05),a=RR(0,6.3),l=RR(.05,.16);P.blade(x,z,a,h,.007*wd,l,'#e8e0c0');if(!q||i%2)P.blade(x,z,a+1,h*.7,.012*wd,.2,'#d8dcb0');for(let e=0;e<(q?2:4);e++)P.blade(x-Math.sin(a)*l*.9,z+Math.cos(a)*l*.9,e*1.6,.17,.02*wd,.03,'#fff2d0',h-.1)}
  else if(k===2)for(let i=0;i<(q?2:3);i++){const x=RR(-.4,.4),z=RR(-.4,.4),h=RR(1.9,2.3);P.blade(x,z,0,h,.028,.05,'#c8d8a0');P.blade(x,z,1.57,h,.028,.05,'#c8d8a0');for(let e=0;e<(q?5:9);e++)P.blade(x,z,e*2.6,RR(.55,.8),.055*(q?1.4:1),RR(.4,.65),'#dcecb8',.25+e*(q?.32:.18));for(let e=0;e<5;e++)P.blade(x,z,e*1.25,.4,.012*wd,.13,'#f0dca0',h-.08);if(i<2)for(let e=0;e<4;e++)P.blade(x+.06,z,e*1.57,.3,.04,.05,'#ffd850',.95)}
  else if(k===3)for(let i=0;i<2;i++){const x=RR(-.35,.35),z=RR(-.35,.35),h=RR(1.5,1.9);P.blade(x,z,0,h,.025,.02,'#c0d090');for(let e=0;e<(q?4:7);e++)P.blade(x,z,e*2.4,.35,.1,.4,'#c8dca0',.3+e*.16);const o=new V3(x,h,z);P.petals(o,q?9:14,.3,.055,.05,'#ffe030',1.3).dome(o,.12,.05,'#5a3a1a',9)}
  else for(let i=0;i<(q?14:36);i++){const x=RR(-.5,.5),z=RR(-.5,.5),h=RR(.3,.5);P.blade(x,z,RR(0,6),h,.02*wd,.15,'#e0f0c0');if(i%4===0)P.petals(new V3(x,h,z),5,.04,.02,.02,'#c0a0f0')}
  return P.geo()};const A=[null];for(let k=1;k<5;k++)A.push([0,1].map(q=>{const I=new THREE.InstancedMesh(mk(k,q),m,q?14000:5000);I.count=0;I.frustumCulled=false;I.castShadow=!q;I.receiveShadow=true;I.setColorAt(0,C(0));scene.add(I);return I}));return A})();
function cropDraw(){const n=[0,0,0,0,0].map(()=>[0,0]),o=C(0),c=cam.position;for(const q of CELLS){if(!see(q.x,q.z,2))continue;const k=CROP[q.i];if(!k)continue;const g=GROW[q.i],y=H[q.i],d=Math.hypot(q.x-c.x,y-c.y,q.z-c.z);if(d>520)continue;let l=d<75*NAT.LK.k?0:1;if(l===0&&n[k][0]>=5000)l=1;const I=cropM[k][l];if(n[k][l]>=(l?14000:5000))continue;const s=.12+.88*sm(0,.8,g),w=.55+.45*sm(0,.5,g),a=q.a,ca=Math.cos(a)*w,sa=Math.sin(a)*w;_m4.set(ca,0,sa,q.x+q.jx,0,s*q.h,0,y-.03,-sa,0,ca,q.z+q.jz,0,0,0,1);const j=n[k][l]++;I.setMatrixAt(j,_m4);o.copy(CR[k].c0).lerp(CR[k].c1,sm(.6,1,g));I.setColorAt(j,o)}
 for(let k=1;k<5;k++)for(const l of[0,1]){const I=cropM[k][l];I.count=n[k][l];I.visible=I.count>0;I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true}}
function setCrop(i,k,g=0){if(k&&!CROP[i]){const x=i%N-HF,z=(i/N|0)-HF,q={i,x,z,a:RR(0,6.3),h:RR(.88,1.1),jx:RR(-.12,.12),jz:RR(-.12,.12)};CIX.set(i,q);CELLS.push(q)}else if(!k&&CROP[i]){const q=CIX.get(i);CIX.delete(i);const j=CELLS.indexOf(q);if(j>=0){CELLS[j]=CELLS.at(-1);CELLS.pop()}}CROP[i]=k;GROW[i]=g;vDirty=true}
function cropGrow(dt){for(const q of CELLS){const k=CROP[q.i];if(GROW[q.i]<1)GROW[q.i]=Math.min(1,GROW[q.i]+dt/CR[k].T*(WET[q.i]?1.25:.5))}}

/* ---------- cho'tkalar ---------- */
let hDirty=false,sDirty=false,bldDirty=false;
const disc=(x,z,r,f)=>{const a=Math.max(1,Math.ceil(x-r+HF)),b=Math.min(N-2,Math.floor(x+r+HF)),c=Math.max(1,Math.ceil(z-r+HF)),d=Math.min(N-2,Math.floor(z+r+HF));for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const q=Math.hypot(i-HF-x,j-HF-z);if(q<=r)f(j*N+i,q,i-HF,j-HF)}};
function touched(x,z,r){hDirty=true;vDirty=true;NEAR(x,z,r+1,t=>{treeM(t)});bldDirty=true}
const BR={
 kotar(x,z,r,dt,o){disc(x,z,r,(k,q)=>{H[k]=Math.min(135,H[k]+dt*(4+r*.28)*sm(r,r*.15,q))});touched(x,z,r)},
 tushir(x,z,r,dt){disc(x,z,r,(k,q)=>{H[k]=Math.max(-9,H[k]-dt*(4+r*.28)*sm(r,r*.15,q))});touched(x,z,r)},
 tekis(x,z,r,dt,o){disc(x,z,r,(k,q)=>{H[k]+=(o.h-H[k])*Math.min(1,dt*7*sm(r,r*.55,q))});touched(x,z,r)},
 zina(x,z,r,dt,o){disc(x,z,r,(k,q)=>{const t=Math.round((H[k]-.6)/3.2)*3.2+.6;H[k]+=(t-H[k])*Math.min(1,dt*5*sm(r,r*.6,q))});touched(x,z,r)},
 silliq(x,z,r,dt){const B=[];disc(x,z,r,(k,q)=>B.push([k,(H[k-1]+H[k+1]+H[k-N]+H[k+N])/4,q]));for(const[k,v,q]of B)H[k]+=(v-H[k])*Math.min(1,dt*22*sm(r,r*.4,q));touched(x,z,r)},
 kol(x,z,r,dt,o){const L=o.L;disc(x,z,r+4,(k,q)=>{if(q<=r){const b=L-(.5+Math.min(2.6,r*.3)*sm(r,r*.45,q));if(H[k]>b)H[k]+=(b-H[k])*Math.min(1,dt*6);SRC[k]=L;FXA[k]=FZA[k]=0}else if(SRC[k]<-90){const e=L+.45;if(H[k]<e)H[k]+=(e-H[k])*Math.min(1,dt*6)*sm(r+4,r+1.4,q)}});clearIn(x,z,r+.5);touched(x,z,r+4)},
 ariq(x,z,r,dt,o){const w=Math.max(1.2,r*.4),S=o.s=o.s||new Set();let lo=1e9;for(let i=0;i<10;i++){const a=i*.628,X=x+Math.cos(a)*(w+4),Z=z+Math.sin(a)*(w+4);if(S.has(id(X,Z))||depthAt(X,Z)>.05)continue;lo=Math.min(lo,height(X,Z))}if(lo<1e8)o.b=Math.min(o.b,Math.max(o.b-.15,lo-.8));const b=o.b;disc(x,z,w+7,(k,q)=>{const e=b+Math.max(0,q-w)*1.15+(q>w?(NAT.vn(k%N*.7,(k/N|0)*.7)-.5)*.3:0);if(H[k]>e&&H[k]-b<14)H[k]=e;if(q<w+5)S.add(k)});clearIn(x,z,w+1.6);touched(x,z,w+7)},
 /* dengizdan yangi yer: qumloq qirg'oq, tekis o'tloq */yangi(x,z,r,dt,o){const n=(a,b)=>NAT.fbm(a*.021+5,b*.021+9);disc(x,z,r+9,(k,q,X,Z)=>{const e=q-r+(NAT.vn(X*.13,Z*.13)-.5)*7,h=e<-9?2+n(X,Z)*3.4*sm(-9,-26,e)+.25:e<0?lerp(.3,2.25,-e/9):lerp(.3,-3.2,e/9);if(Math.max(Math.abs(X),Math.abs(Z))>249)return;if(H[k]<h){H[k]+=(h-H[k])*Math.min(1,dt*4.5);o.n=1}if(H[k]>-.02&&SRC[k]<=0){SRC[k]=-99;W[k]=0;FXA[k]=FZA[k]=0}else if(H[k]<0)W[k]=Math.max(W[k],-H[k])});o.L=o.L||[];o.L.push([x,z,r]);touched(x,z,r+9)},
 buloq(x,z){const h=height(x,z);disc(x,z,1.6,k=>{H[k]=Math.min(H[k],h-.3);SRC[k]=h+.35});for(let i=0;i<7;i++){const a=i*.9;plant('tosh',x+Math.cos(a)*2.4,z+Math.sin(a)*2.4,RR(.4,.9))}touched(x,z,3)},
 qurit(x,z,r){disc(x,z,r,k=>{SRC[k]=-99;W[k]=0;FXA[k]=FZA[k]=0})},
 kes(x,z,r){let n=0;const L=[];NEAR(x,z,r,t=>{L.push(t)});for(const t of L){if(t.f!==undefined)continue;unplant(t);n++}return n}};
function clearIn(x,z,r){const L=[];NEAR(x,z,r,t=>{if(!PL[t.k].suv)L.push(t)});for(const t of L)unplant(t,true);disc(x,z,r,k=>{if(CROP[k])setCrop(k,0)});paint(x,z,r,-1)}
/* c: 0 tuproq yo'l, 1 tosh yo'l, 2 dala, 3 yalang joy, -1 maysa */
function paint(x,z,r,c,soft=.7){const u=(x+HF)*2-.5,v=(z+HF)*2-.5,R=r*2,a=Math.max(0,Math.ceil(u-R)),b=Math.min(SN-1,Math.floor(u+R)),e=Math.max(0,Math.ceil(v-R)),d=Math.min(SN-1,Math.floor(v+R));for(let j=e;j<=d;j++)for(let i=a;i<=b;i++){const q=Math.hypot(i-u,j-v);if(q>R)continue;const w=255*sm(R,R-soft*2-.6,q),k=(j*SN+i)*4;for(let n=0;n<4;n++)SPL[k+n]=n===c?Math.max(SPL[k+n],w):Math.min(SPL[k+n],255-w)}sDirty=true}
function fieldRect(a,b,k){const x0=Math.round(Math.min(a.x,b.x)),x1=Math.round(Math.max(a.x,b.x)),z0=Math.round(Math.min(a.z,b.z)),z1=Math.round(Math.max(a.z,b.z));let n=0;
 for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){if(n>5200)break;const i=id(x,z);if(W[i]>.05||H[i]<.4||blocked(x,z,.5)||slope(x,z)>1.2)continue;const L=[];NEAR(x,z,1.3,t=>{L.push(t)});for(const t of L)unplant(t,true);setCrop(i,k,RR(0,.06));n++;
  for(let v=0;v<2;v++)for(let u=0;u<2;u++){const q=(clamp((z+HF)*2-1+v,0,SN-1)*SN+clamp((x+HF)*2-1+u,0,SN-1))*4;SPL[q]=SPL[q+1]=SPL[q+3]=0;SPL[q+2]=255}}sDirty=true;return n}
function flush(){if(hDirty){tH.needsUpdate=true;chBounds();hDirty=false}if(sDirty){tS.needsUpdate=true;sDirty=false}}

/* ---------- bahor va suv hayoti: ilk orolga ham, eski orolga ham qo'shiladi ---------- */
function spring(){const[cx,cz]=OR.VC,F=OR.fbm,o={now:1},put=(k,x,z,s)=>{if(canPlant(k,x,z)&&free(k,x,z))return plant(k,x,z,s,o)};
 for(let i=0;i<5200;i++){const x=RR(-215,215),z=RR(-215,215),h=height(x,z);if(h<1.9||h>24||slope(x,z)>.8||OR.dIsl(x,z)<16)continue;const near=OR.dLake(x,z)>-26||Math.hypot((x-cx)/92,(z-cz)/70)<1;if(F(x/30+50,z/30+9)<(near?.4:.52))continue;if(Math.random()<(near?.45:.7))continue;const q=F(x/44,z/44+70);put(q<.46?'olmagul':q<.55?'gilos':'shaftoli',x,z)}
 for(let i=0;i<5200;i++){const x=RR(-215,215),z=RR(-215,215),h=height(x,z);if(h<1.6||h>34||slope(x,z)>.8||OR.dIsl(x,z)<14)continue;const f=F(x*.045+8,z*.045+3);if(f>.52)put(Math.random()<.35?'gul':'maysa',x,z)}
 const LK=[];for(let k=0;k<NN;k+=3)if(W[k]>.3&&W[k]<3.4){const x=k%N-HF,z=(k/N|0)-HF;if(OR.dIsl(x,z)>22&&Math.hypot(FXA[k],FZA[k])<.09)LK.push([x,z])}
 if(LK.length){for(let i=0;i<2600;i++){const[x,z]=pickR(LK),X=x+RR(-1,1),Z=z+RR(-1,1);if(F(X*.07+3,Z*.07+40)>.54&&W[id(X,Z)]<2.3)put('nilufar',X,Z);if(F(X*.08+30,Z*.08)>.47)put('suvot',X,Z)}
  let n=0;for(let i=0;i<4000&&n<26;i++){const[x,z]=pickR(LK),X=x+RR(-4,4),Z=z+RR(-4,4);if(depthAt(X,Z)<.35&&WET[id(X,Z)]>120&&!blocked(X,Z)){const q=beastAdd('baqa',X,Z);q.hx=X;q.hz=Z;n++}}}}
/* eski orolga tog' qo'shish: uy, yo'l, dala va suv atrofiga tegmaydi */
function raise(){const D=new Uint8Array(NN).fill(60),f=(k,q,c)=>{const v=D[q]+c;if(v<D[k])D[k]=v};for(let k=0;k<NN;k++)if(CROP[k]||W[k]>.05||SRC[k]>-90)D[k]=0;for(let j=0;j<SN;j+=2)for(let i=0;i<SN;i+=2){const q=(j*SN+i)*4;if(SPL[q]>90||SPL[q+1]>90||SPL[q+3]>90)D[id(i/2-HF,j/2-HF)]=0}for(const o of OBJ)for(const p of o.pts||[[o.x,o.z]])disc(p[0],p[1],(o.w||4)*.7+3,k=>D[k]=0);
 for(let j=1;j<N-1;j++)for(let i=1,k=j*N+1;i<N-1;i++,k++){f(k,k-1,1);f(k,k-N,1)}for(let j=N-2;j>0;j--)for(let i=N-2,k=j*N+i;i>0;i--,k--){f(k,k+1,1);f(k,k+N,1)}
 for(let k=0;k<NN;k++){if(D[k]<5)continue;const x=k%N-HF,z=(k/N|0)-HF,a=OR.mount(x,z,true)-Math.max(0,OR.mount(x,z,false));if(a>0)H[k]+=a*sm(5,34,D[k])}
 const L=[];for(const c of GRD)for(const t of c)if(!PL[t.k].suv){const h=height(t.x,t.z);if(t.k!=='tosh'&&(h>58||slope(t.x,t.z)>1.7))L.push(t)}for(const t of L)unplant(t,true);for(const c of GRD)for(const t of c)treeM(t);hDirty=true}

/* yangi yer jonlanadi: maysa, gul, daraxt */
function settleLand(L){const F=OR.fbm;for(const[x,z,r]of L){const n=r*r*.05;for(let i=0;i<n;i++){const a=RR(0,TAU),q=Math.sqrt(Math.random())*r,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(height(X,Z)<1.5)continue;const f=F(X/26+9,Z/26+4),k=Math.random()<.45?'maysa':Math.random()<.3?'gul':f>.52?pickR(['eman','qayin','archa','eman','shaftoli','olmagul']):Math.random()<.2?'buta':null;if(k&&(k==='maysa'||k==='gul'||Math.random()<.5)&&canPlant(k,X,Z)&&free(k,X,Z))plant(k,X,Z)}}}

/* ---------- ilk o'rmon ---------- */
function forest(){const F=OR.fbm,[cx,cz]=OR.VC;NAT.seed(3);seed=77;
 const put=(k,x,z,s)=>{if(free(k,x,z)&&slope(x,z)<1.15)plant(k,x,z,s,{now:1,v:rnd()*PL[k].f.length|0,ry:rnd()*6.28,hy:rr(.92,1.12)})};
 for(let i=0;i<26000;i++){const x=rr(-240,240),z=rr(-240,240),h=height(x,z);if(h<1.9||h>56||depthAt(x,z)>.02||OR.dIsl(x,z)<13)continue;const dv=Math.hypot((x-cx)/78,(z-cz)/56);if(dv<1)continue;const b=F(x/62+31,z/62+7),d=F(x/40+3,z/40+11);if(d<.44+(dv<1.35?.12:0)&&rnd()<.93)continue;if(WET[id(x,z)]>200)continue;
  const k=h>17||b>.55?'archa':b<.4?'qayin':rnd()<.8?'eman':'archa';put(k,x,z,k==='archa'?rr(.45,.78):rr(.58,.88))}
 for(let i=0;i<4200;i++){const x=rr(-235,235),z=rr(-235,235),h=height(x,z);if(h<1.8||h>26||depthAt(x,z)>.02||Math.hypot((x-cx)/66,(z-cz)/46)<1)continue;if(F(x*.05+4,z*.05)<.52)continue;put('buta',x,z,rr(.5,1.1))}
 for(let i=0;i<9000;i++){const x=rr(-200,200),z=rr(-200,200),w=depthAt(x,z);if(w<.05||w>.6||OR.dIsl(x,z)<20||F(x*.06+20,z*.06)<.5)continue;put('qamish',x,z,rr(.8,1.2))}
 for(let i=0;i<2600;i++){const x=rr(-230,230),z=rr(-230,230),h=height(x,z);if(h<.3||Math.hypot((x-cx)/62,(z-cz)/42)<1)continue;const s=slope(x,z);if(s<.45&&rnd()<.9)continue;if(free('tosh',x,z))plant('tosh',x,z,rr(.3,1)**1.4*2,{now:1})}
 for(let i=0;i<300;i++){const a=rr(0,TAU),q=rr(1.02,1.5),x=OR.VC[0]+Math.cos(a)*66*q,z=OR.VC[1]+Math.sin(a)*46*q;if(depthAt(x,z)>.02||height(x,z)<1.5||rnd()<.7)continue;put(rnd()<.6?'gilos':'terak',x,z)}}

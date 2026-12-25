// Tabiat: "Uyg'ongan orol" dvigatelidan ko'chirilgan daraxt, o't, yer, suv, osmon va nur.
'use strict';
const NAT=(()=>{
const T=THREE,PI=Math.PI,{sin,cos,abs,min,max,hypot,floor,atan2,sqrt,exp}=Math,phone=false;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let rnd=rng(11);
const R=(a,b)=>a+rnd()*(b-a),pick=a=>a[floor(rnd()*a.length)],V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const cl=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const h2=(x,z)=>{const n=sin(x*127.1+z*311.7)*43758.5453;return n-floor(n)};
const vn=(x,z)=>{const i=floor(x),j=floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v)};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+5,z*2.1)*.28+vn(x*4.3,z*4.3+9)*.17;
renderer.shadowMap.type=T.PCFShadowMap;
{const k='shadowmap_pars_fragment',c=T.ShaderChunk[k],a=c.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),b=c.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');if(a>0&&b>a)T.ShaderChunk[k]=c.slice(0,a)+`#if defined( SHADOWMAP_TYPE_PCF )
 vec2 ts=shadowRadius/shadowMapSize;float an_=6.2832*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));vec2 e_=vec2(cos(an_),sin(an_))*ts;
 shadow=(texture2DCompare(shadowMap,shadowCoord.xy,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+e_,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy-e_*.8,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(-e_.y,e_.x)*.6,shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(e_.y,-e_.x),shadowCoord.z))*.2;
`+c.slice(b)}
function dataTex(arr,s,o={}){const t=new T.DataTexture(arr,s,o.h||s,o.f||T.RGBAFormat,o.t||T.UnsignedByteType);t.wrapS=t.wrapT=o.w||T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=o.m===false?T.LinearFilter:T.LinearMipmapLinearFilter;t.generateMipmaps=o.m!==false;t.anisotropy=o.m===false?1:8;t.needsUpdate=true;return t}
const noiseTex=(()=>{const S=256,d=new Uint8Array(S*S*4),lat=f=>{const g=new Float32Array(f*f).map(()=>rnd());return(x,y)=>{x*=f/S;y*=f/S;const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const G=(a,b)=>g[(b%f)*f+a%f];return mix(mix(G(i,j),G(i+1,j),u),mix(G(i,j+1),G(i+1,j+1),u),v)}};
 const o=[4,8,16,32,64,128].map(lat),pts=Array.from({length:70},()=>[rnd()*S,rnd()*S]);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=o.map(f=>f(x,y)),k=(y*S+x)*4;let a=1e9,b=1e9;for(const[p,q]of pts){let dx=abs(p-x+(n[3]-.5)*9),dy=abs(q-y+(n[2]-.5)*9);dx=min(dx,S-dx);dy=min(dy,S-dy);const l=dx*dx+dy*dy;if(l<a){b=a;a=l}else if(l<b)b=l}
  d[k]=255*(n[0]*.42+n[1]*.28+n[2]*.18+n[3]*.12);d[k+1]=255*(n[2]*.4+n[3]*.34+n[4]*.22+n[5]*.04);d[k+2]=255*min(1,(sqrt(b)-sqrt(a))/12);d[k+3]=255*rnd()}
 return dataTex(d,S)})();
const waveTex=(()=>{const S=256,d=new Uint8Array(S*S*4),W=[];for(let i=0;i<40;i++){const a=(rnd()+rnd()-1)*1.7+.6,k=2+rnd()**1.7*24,kx=Math.round(cos(a)*k),ky=Math.round(sin(a)*k),l=hypot(kx,ky)||1;W.push([kx,ky,rnd()*7,1/l**.75])}
 const X=new Float32Array(S*S),Y=new Float32Array(S*S);let m=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++){let a=0,b=0;for(const[u,v,p,q]of W){const c=cos((u*x+v*y)/S*2*PI+p)*q;a+=c*u;b+=c*v}X[y*S+x]=a;Y[y*S+x]=b;m=max(m,abs(a),abs(b))}
 for(let i=0;i<S*S;i++){d[i*4]=127.5+127*X[i]/m;d[i*4+1]=127.5+127*Y[i]/m;d[i*4+2]=255;d[i*4+3]=255}return dataTex(d,S)})();
/* barglar varag‘i: 4x2 katak. 0 eman, 1 qayin, 2 archa, 3 tol, 4 o‘rik guli, 5 paporotnik, 6 buta */
const CELL=phone?256:512;
const leafTex=(()=>{const S=CELL,W=S*4,H=S*2,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:true})},C=mk(),A=mk(),q=S/512;C.fillStyle='#8a8a8a';C.fillRect(0,0,W,H);A.fillStyle='#000';A.fillRect(0,0,W,H);
 let ox=0,oy=0;const cell=(i,f)=>{ox=(i%4)*S;oy=(1-(i>>2))*S;for(const c of[C,A]){c.save();c.beginPath();c.rect(ox+3,oy+3,S-6,S-6);c.clip();c.translate(ox,oy);c.scale(q,q)}f();C.restore();A.restore()};
 const leaf=(x,y,a,l,w,g=R(150,240),tint=[1,1,1])=>{const col=k=>`rgb(${(g+k)*tint[0]|0},${(g+k)*tint[1]|0},${(g+k)*tint[2]|0})`;for(const c of[C,A]){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-l*.3,-w*.8,-l*.75,0,-l);c.bezierCurveTo(w*.8,-l*.75,w,-l*.3,0,0);
  if(c===A)c.fillStyle='#fff';else{const r=c.createLinearGradient(-w,0,w,0);r.addColorStop(0,col(0));r.addColorStop(.48,col(-20));r.addColorStop(.52,col(-62));r.addColorStop(1,col(-36));c.fillStyle=r}c.fill();c.restore()}};
 const stem=(x,y,x2,y2,w,g=70)=>{for(const c of[C,A]){c.strokeStyle=c===A?'#fff':`rgb(${g+20},${g},${g-20})`;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}};
 const sprig=(l,w,n,sh,sp)=>{stem(256,505,256,70,6);for(let s=0;s<sh;s++){const side=s%2?1:-1,y0=440-s*(350/sh),a=side*R(.75,1.15),L=R(120,205)*(1-s/sh*.35)*sp;const x2=256+sin(a)*L,y2=y0-cos(a)*L;stem(256,y0,x2,y2,3.5);for(let i=0;i<n;i++){const t=(i+1)/n;leaf(mix(256,x2,t),mix(y0,y2,t),a+(i%2?1:-1)*R(.5,1.1),l*R(.8,1.15),w*R(.85,1.15))}leaf(x2,y2,a,l,w)}for(let i=0;i<6;i++)leaf(256,250-i*34,(i%2?1:-1)*R(.4,.9),l,w);leaf(256,72,0,l*.9,w)};
 cell(0,()=>sprig(62,19,7,9,1.05));cell(1,()=>sprig(40,16,7,8,1));cell(6,()=>{sprig(50,17,8,11,1.1);for(let i=0;i<30;i++)leaf(R(90,420),R(120,440),R(-2,2),50,16)});
 cell(2,()=>{const nd=(x,y,a,l)=>{const g=R(95,225);for(const c of[C,A]){c.strokeStyle=c===A?'#fff':`rgb(${g},${g},${g})`;c.lineWidth=3.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+sin(a)*l,y-cos(a)*l);c.stroke()}};stem(256,508,256,40,9,80);for(let i=0;i<70;i++)for(const s of[-1,1])nd(256,500-i*6.8,s*R(.5,1),30);
  for(let i=0;i<22;i++){const s=i%2?1:-1,y=480-i*20,L=(210-i*7.6)*R(.85,1.05),a=s*R(.95,1.15),n=floor(L/5);stem(256,y,256+sin(a)*L,y-cos(a)*L,4.5,80);for(let k=2;k<n;k++){const t=k/n;for(const e of[-1,1])nd(256+sin(a)*L*t,y-cos(a)*L*t,a+e*R(.45,.95),R(20,31))}}});
 cell(3,()=>{for(const x0 of[70,165,256,350,440]){let x=x0;const y1=R(330,505);for(let y=R(6,90);y<y1;y+=19){const nx=x+R(-3,3);stem(x,y,nx,y+16,3);x=nx;for(const s of[-1,1])leaf(x,y,PI+s*R(-.6,-.2),R(52,74),6)}}});
 cell(4,()=>{stem(256,505,256,110,8,60);const fl=[];for(let i=0;i<9;i++){const s=i%2?1:-1,y=450-i*38,a=s*R(.7,1.15),L=R(110,200);stem(256,y,256+sin(a)*L,y-cos(a)*L,4,60);for(let k=0;k<6;k++){const t=R(.25,1.05);fl.push([256+sin(a)*L*t+R(-20,20),y-cos(a)*L*t+R(-20,20)])}}for(let i=0;i<10;i++)leaf(R(150,360),R(110,420),R(-2,2),36,11,200,[.55,.85,.35]);
  for(const[x,y]of fl){const a0=R(0,6),r=R(22,32),g=R(222,254);for(let k=0;k<5;k++)leaf(x,y,a0+k*1.2566,r,r*.62,g,[1,R(.8,.88),R(.86,.93)]);C.fillStyle='#d9628a';C.beginPath();C.arc(x,y,r*.2,0,7);C.fill();C.fillStyle='#ffe89a';for(let k=0;k<7;k++){const b=k*.9;C.beginPath();C.arc(x+cos(b)*r*.38,y+sin(b)*r*.38,2,0,7);C.fill()}}});
 cell(5,()=>{stem(256,508,256,10,6,110);for(let i=0;i<25;i++){const t=i/25,y=490-t*475,L=225*sin(PI*min(1,.18+t*.86))**.8+8;for(const s of[-1,1]){const a=s*(1.32-t*.35),n=max(3,floor(L/12));for(let k=0;k<n;k++){const u=k/n;for(const e of[-1,1])leaf(256+sin(a)*L*u,y-cos(a)*L*u,a+e*1.0,10*(1-u*.7)+3,4.5,R(150,215))}}}});
 cell(7,()=>{stem(256,508,256,14,9,130);for(let i=0;i<36;i++){const t=i/36,y=492-t*470,L=228*sin(PI*min(1,.22+t*.8))**.7+16;for(const s of[-1,1])leaf(256,y,s*(1.25-t*.75),L*R(.9,1.05),9,R(140,225))}});
 const p=C.getImageData(0,0,W,H).data,r=A.getImageData(0,0,W,H).data,o=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=(y*W+x)*4,t=((H-1-y)*W+x)*4;o[t]=p[s];o[t+1]=p[s+1];o[t+2]=p[s+2];o[t+3]=r[s]}
 return dataTex(o,W,{h:H,w:T.ClampToEdgeWrapping})})();
function loft(rs,seg=14,sub=4){const c=new T.CatmullRomCurve3(rs.map(r=>V3(r[4]||0,r[0],r[1]))),n=(rs.length-1)*sub,pos=[],uv=[],idx=[],cr=(a,t)=>{const i=min(rs.length-2,floor(t)),f=t-i,g=k=>rs[cl(k,0,rs.length-1)][a],p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);return max(.002,.5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f))};
 for(let i=0;i<=n;i++){const u=i/n,p=c.getPoint(u),t=c.getTangent(u),rx=cr(2,u*(rs.length-1)),ry=cr(3,u*(rs.length-1));for(let j=0;j<=seg;j++){const a=j/seg*2*PI;pos.push(p.x+cos(a)*rx,p.y+t.z*sin(a)*ry,p.z-t.y*sin(a)*ry);uv.push(j/seg,u)}}
 for(let i=0;i<n;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=g.attributes.normal;for(let i=0;i<=n;i++){const a=i*(seg+1),b=a+seg,v=V3().fromBufferAttribute(m,a).add(V3().fromBufferAttribute(m,b)).normalize();m.setXYZ(a,v.x,v.y,v.z);m.setXYZ(b,v.x,v.y,v.z)}return g}
const im4=(x,y,z,ry,s,rx=0,rz=0)=>new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),s.isVector3?s:V3(s,s,s));
/* oddiy o‘simliklar: rang uchlarda */
class Plant{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 v(x,y,z,n,c,f=1){this.p.push(x,y,z);this.n.push(...n);this.c.push(c.r*f,c.g*f,c.b*f);return this.p.length/3-1}
 blade(x,z,a,h,w,lean,col,y0=0){const c=new T.Color(col),sx=cos(a)*w,sz=sin(a)*w,lx=-sin(a)*lean,lz=cos(a)*lean,N=[lx*.4/max(.1,h),1,lz*.4/max(.1,h)],i=[];for(const[t,k]of[[0,1],[.45,.82],[.8,.45]]){const q=t*t;i.push(this.v(x-sx*k+lx*q,y0+h*t,z-sz*k+lz*q,N,c,.35+.8*t),this.v(x+sx*k+lx*q,y0+h*t,z+sz*k+lz*q,N,c,.35+.8*t))}const e=this.v(x+lx,y0+h*.97,z+lz,N,c,1.15);this.i.push(i[0],i[1],i[2],i[1],i[3],i[2],i[2],i[3],i[4],i[3],i[5],i[4],i[4],i[5],e);return this}
 petals(o,n,r,w,up,col,in_=1,a0=0){const c=new T.Color(col);for(let k=0;k<n;k++){const a=a0+k/n*2*PI,dx=cos(a),dz=sin(a),N=[dx*.25,1,dz*.25],b=this.v(o.x+dx*r*.12,o.y,o.z+dz*r*.12,N,c,.62*in_),l=this.v(o.x+dx*r*.62-dz*w,o.y+up*.6,o.z+dz*r*.62+dx*w,N,c,.95),q=this.v(o.x+dx*r*.62+dz*w,o.y+up*.6,o.z+dz*r*.62-dx*w,N,c,.86),e=this.v(o.x+dx*r,o.y+up,o.z+dz*r,N,c,1.05);this.i.push(b,l,q,l,e,q)}return this}
 dome(o,r,h,col,n=7){const c=new T.Color(col),t=this.v(o.x,o.y+h,o.z,[0,1,0],c,1.1),b=[];for(let k=0;k<n;k++){const a=k/n*2*PI;b.push(this.v(o.x+cos(a)*r,o.y,o.z+sin(a)*r,[cos(a)*.7,.7,sin(a)*.7],c,.7))}for(let k=0;k<n;k++)this.i.push(t,b[(k+1)%n],b[k]);return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}
class Cards{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 quad(P,N,cell,col,f=[1,1,1,1]){const b=this.p.length/3,cx=cell%4,cy=cell>>2;P.forEach((v,k)=>{this.p.push(v.x,v.y,v.z);this.n.push(N.x,N.y,N.z);this.u.push((cx+(k&1))/4,(cy+(k>>1))/2);this.c.push(col.r*f[k],col.g*f[k],col.b*f[k])});this.i.push(b,b+1,b+2,b+1,b+3,b+2)}
 leaf(c,s,o,mid,rad,cell,col){const q=new T.Quaternion().setFromEuler(new T.Euler(R(-1.3,1.3),R(0,6.3),R(-1.3,1.3))),d=V3().subVectors(c,mid),l=d.length(),N=d.divideScalar(l||1).add(V3(0,.3,0)).normalize(),f=.34+.78*cl(l/rad)**1.6*(.72+.28*N.y);this.quad([[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]].map(([x,y])=>V3(x*s,y*s,0).applyQuaternion(q).add(c)),N,cell,col,[f,f,f,f])}
 strip(o,dir,len,wid,side,cell,col,droop=0,N=null,flip=false){const e=o.clone().addScaledVector(dir,len);e.y-=droop;const a=side.clone().multiplyScalar(wid/2),P=[o.clone().sub(a),o.clone().add(a),e.clone().sub(a),e.clone().add(a)];if(flip)[P[0],P[1],P[2],P[3]]=[P[2],P[3],P[0],P[1]];this.quad(P,N||V3().crossVectors(side,dir).normalize(),cell,col,flip?[1.1,1.1,.6,.6]:[.55,.55,1.1,1.1])}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}}
const merge=G=>{let n=0,m=0;for(const g of G){n+=g.attributes.position.count;m+=g.index.count}const o=new T.BufferGeometry(),ix=new Uint32Array(m);for(const k in G[0].attributes){const s=G[0].attributes[k].itemSize,a=new Float32Array(n*s);let q=0;for(const g of G){a.set(g.attributes[k].array,q);q+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(a,s))}let v=0,q=0;for(const g of G){for(let i=0;i<g.index.count;i++)ix[q++]=g.index.array[i]+v;v+=g.attributes.position.count}o.setIndex(new T.BufferAttribute(ix,1));return o};
function tubeGeo(t,ty,lod){const c=new T.CatmullRomCurve3(t.p),sg=lod?max(2,t.p.length-1):t.p.length*2,n=lod?(t.r0>.12?6:4):(t.r0>.2?14:t.r0>.07?8:5),len=c.getLength(),g=new T.TubeGeometry(c,sg,1,n,false),P=g.attributes.position,A=new Float32Array(P.count*3);
 for(let i=0;i<=sg;i++){const u=i/sg,o=c.getPointAt(u);let r=mix(t.r0,t.r1,u**.85);for(let j=0;j<=n;j++){const k=i*(n+1)+j,a=j/n*2*PI,h=u*len;let b=1+(vn(cos(a)*1.5+9,sin(a)*1.5+u*4)-.5)*.3;if(t.root)b+=1.1*exp(-h*2.6)*(.45+.55*cos(a*5+t.root));P.setXYZ(k,o.x+(P.getX(k)-o.x)*r*b,o.y+(P.getY(k)-o.y)*r*b,o.z+(P.getZ(k)-o.z)*r*b);A.set([j/n*2*PI*t.r0,h,ty],k*3)}}
 g.computeVertexNormals();g.deleteAttribute('uv');g.setAttribute('aL',new T.BufferAttribute(A,3));return g}
const PAL={oak:['#6d9430','#5c8429','#7fa63c','#4d7424'],birch:['#93b044','#a5bc4e','#7f9f3a','#b5bf55'],pine:['#33562c','#3d6233','#2b4a2a','#47693a'],willow:['#6f8d4c','#7f9a56','#628043'],blos:['#fff4f4','#ffe6ea','#fbd9e2'],palm:['#6f9a3a','#5f8a30','#83a845'],mango:['#3f7027','#4d7f2c','#5b8b33'],terak:['#7f9f3a','#8fb046','#6f9134','#9ab84e'],meva:['#dcdcd0','#c8ccb8','#f0f0e2'],bush:['#5f8a2f','#547c2c','#6f9738']};
const DQ=phone?.6:1;
function tree(kind,seed){rnd=rng(seed*7919+kind.length*131);const tubes=[],ends=[],bou=[];
 const grow=(p,d,len,r,lv,o)=>{const pts=[p.clone()],q=p.clone(),e=d.clone();for(let i=0;i<4;i++){e.add(V3(R(-1,1)*o.wob,lv?R(-.1,.2)+o.lift:R(0,.12),R(-1,1)*o.wob)).normalize();q.addScaledVector(e,len/4);pts.push(q.clone())}tubes.push({p:pts,r0:r,r1:r*.62,lv,root:lv===0?seed+1:0});
  if(lv>=1)ends.push(pts[3].clone());if(lv===o.lv){ends.push(q.clone());return}const n=lv===0?o.n0:rnd()<.45?3:2,a0=R(0,6.3);for(let i=0;i<n;i++){const a=a0+i/n*2*PI+R(-.35,.35),s=lv===0?R(.8,1.25)*o.sp:R(.5,.95)*o.sp,dd=V3(cos(a)*s,R(.3,.75),sin(a)*s).normalize().lerp(e,.25).normalize();grow(pts[i%2&&lv<2?3:4],dd,len*R(.62,.82),r*.62*R(.72,.95),lv+1,o)}};
 let ty=0;
 if(kind==='oak'){grow(V3(0,-.3,0),V3(R(-.1,.1),1,R(-.1,.1)).normalize(),4.4,.36,0,{wob:.26,lift:0,lv:3,n0:5,sp:1.1})}
 else if(kind==='blos'){ty=3;grow(V3(0,-.15,0),V3(R(-.25,.25),1,R(-.25,.25)).normalize(),1.7,.14,0,{wob:.34,lift:0,lv:3,n0:4,sp:1.25})}
 else if(kind==='mango'){ty=0;grow(V3(0,-.2,0),V3(R(-.12,.12),1,R(-.12,.12)).normalize(),2,.2,0,{wob:.3,lift:0,lv:3,n0:5,sp:1.3})}
 else if(kind==='palm'){ty=3;const H=R(5.6,7.8),a=R(0,6.3),l=R(.8,2.2);tubes.push({p:[0,.2,.45,.72,1].map(t=>V3(cos(a)*l*t*t,-.3+H*t,sin(a)*l*t*t)),r0:.2,r1:.12,lv:0,root:0});const o=tubes[0].p[4];for(let i=0;i<15;i++)bou.push([o,i*2.4+R(-.2,.2),R(2.6,3.5),i/15])}
 else if(kind==='willow'){grow(V3(0,-.3,0),V3(R(-.2,.2),1,R(-.1,.1)).normalize(),3.8,.42,0,{wob:.22,lift:.05,lv:2,n0:6,sp:1.15})}
 else if(kind==='terak'){ty=1;const p=[],H=R(8.2,9.4);for(let i=0;i<=7;i++)p.push(V3(sin(i*.8+seed)*.05*i/3,-.3+i/7*H,cos(i*.7+seed)*.05*i/3));tubes.push({p,r0:.19,r1:.03,lv:0,root:seed+1});const c=new T.CatmullRomCurve3(p);for(let i=0;i<46;i++){const t=.17+.8*i/46,o=c.getPointAt(t),a=i*2.4+R(-.3,.3),l=mix(2.3,.7,t)*R(.8,1.1),w=.62*sin(PI*cl(t*1.02))**.6,q=[o,V3(o.x+cos(a)*w*.55,o.y+l*.35,o.z+sin(a)*w*.55),V3(o.x+cos(a)*w*.9,o.y+l*.7,o.z+sin(a)*w*.9),V3(o.x+cos(a)*w,o.y+l,o.z+sin(a)*w)];tubes.push({p:q,r0:.045*(1.15-t),r1:.008,lv:2,root:0});ends.push(q[1],q[2],q[3])}ends.push(p[7])}
 else if(kind==='meva'){ty=3;grow(V3(0,-.15,0),V3(R(-.15,.15),1,R(-.15,.15)).normalize(),1.25,.13,0,{wob:.3,lift:.02,lv:2,n0:5,sp:1.15})}
 else if(kind==='birch'){ty=1;const p=[],H=R(11,13.5);for(let i=0;i<=8;i++)p.push(V3(sin(i*.7+seed)*.16*i/4,-.3+i/8*H,cos(i*.6+seed*2)*.14*i/4));tubes.push({p,r0:.15,r1:.025,lv:0,root:0});const c=new T.CatmullRomCurve3(p);for(let i=0;i<30;i++){const t=.28+.7*i/30,o=c.getPointAt(t),a=i*2.4+R(-.3,.3),L=mix(2.9,.7,(t-.28)/.72)*R(.8,1.1),q=[o];for(let k=1;k<=4;k++){const u=k/4;q.push(V3(o.x+cos(a)*L*.8*u,o.y+L*(.75*u-.55*u*u*u),o.z+sin(a)*L*.8*u))}tubes.push({p:q,r0:.035*(1.2-t),r1:.006,lv:2,root:0});ends.push(q[2],q[3],q[4])}ends.push(p[8])}
 else{ty=2;const H=R(16,21);tubes.push({p:[0,.25,.5,.75,1].map(t=>V3(sin(t*3+seed)*.15,-.3+t*H,cos(t*4)*.1)),r0:.27,r1:.02,lv:0,root:seed+1});for(let i=0;i<30;i++){const t=.12+.87*(i/30)**.92,n=t>.9?4:6;for(let k=0;k<n;k++){const a=k/n*2*PI+i*.9+R(-.2,.2),L=mix(3.9,.35,t**.9)*R(.75,1.08);bou.push([V3(0,t*H-.3,0),a,L,t])}}}
 const col=()=>new T.Color(pick(PAL[kind])).multiplyScalar(R(.85,1.22)*(kind==="blos"?1.45:1));const mid=V3();if(ends.length){ends.forEach(e=>mid.add(e));mid.divideScalar(ends.length);mid.y-=.4}let rad=1;for(const e of ends)rad=max(rad,e.distanceTo(mid));
 return[0,1].map(lod=>{const L=new Cards();
  if(kind==='pine')for(const[o,a,l,t]of bou){if(lod&&rnd()<.35)continue;const d=V3(cos(a),mix(-.12,.35,t),sin(a)).normalize(),s=V3(-sin(a),0,cos(a)),N=V3(cos(a)*.6,.8,sin(a)*.6).normalize(),c=col(),w=l*.62+.35;L.strip(o,d,l*1.05,w*(lod?1.35:1),s,2,c,l*.18,N);if(!lod){L.strip(o.clone().add(V3(0,-.05,0)),d,l,w*.8,V3(0,1,0).addScaledVector(s,.5).normalize(),2,c,l*.2,N);if(l>1.6)L.strip(o.clone().addScaledVector(d,l*.35),V3(cos(a+.5),-.1,sin(a+.5)).normalize(),l*.55,w*.6,V3(-sin(a+.5),.2,cos(a+.5)),2,c,l*.12,N)}}
  else if(kind==='palm')for(const[o,a,l,t]of bou){const c=col(),n=lod?2:5,q=[];let x=0,y=0;for(let k=0;k<=n;k++){q.push(V3(o.x+cos(a)*x,o.y+y,o.z+sin(a)*x));const e=mix(1.15-t*1.1,-1.05-t*.35,k/n);x+=cos(e)*l/n;y+=sin(e)*l/n}const sd=V3(-sin(a),0,cos(a)).multiplyScalar(l*.21);for(let k=0;k<n;k++){const b=L.p.length/3;for(const j of[k,k+1])for(const s of[-1,1]){L.p.push(q[j].x+sd.x*s,q[j].y-.0,q[j].z+sd.z*s);L.n.push(cos(a)*.5,.8,sin(a)*.5);L.u.push((3+(s+1)/2*.996+.002)/4,(1+j/n*.996+.002)/2);const f=.6+.5*j/n;L.c.push(c.r*f,c.g*f,c.b*f)}L.i.push(b,b+1,b+2,b+1,b+3,b+2)}}
  else if(kind==='willow')for(const e of ends){for(let k=0;k<(lod?3:12*DQ);k++){const a=R(0,6.3),r=R(0,1.3),o=V3(e.x+cos(a)*r,e.y+R(-.2,.5),e.z+sin(a)*r),h=min(o.y-.5,R(1.8,4.6)),b=R(0,6.3),out=V3(o.x-mid.x,0,o.z-mid.z).normalize();L.strip(o,V3(out.x*.12,-1,out.z*.12).normalize(),h,lod?1.7:.85,V3(cos(b),0,sin(b)),3,col(),0,out.clone().add(V3(0,.5,0)).normalize(),true)}if(!lod||rnd()<.5)for(let k=0;k<3;k++)L.leaf(V3(R(-.6,.6),R(0,.5),R(-.6,.6)).add(e),lod?1.6:1,e,mid,rad,3,col())}
  else{const cell={oak:0,birch:1,blos:4,mango:0,terak:1,meva:0}[kind],s={oak:1.15,birch:.8,blos:.62,mango:.8,terak:.62,meva:.56}[kind],n=lod?{oak:3,birch:1.3,blos:2,mango:2,terak:1.3,meva:3}[kind]:{oak:15,birch:9,blos:10,mango:10,terak:8,meva:19}[kind]*DQ,cr=s*.95;for(const e of ends)for(let k=0;k<n;k++){if(n%1&&k>=floor(n)&&rnd()>n%1)continue;const v=V3(R(-1,1),R(-.75,1),R(-1,1)).normalize().multiplyScalar(cr*(lod?.6:1)*rnd()**.45);L.leaf(v.add(e),s*R(.8,1.2)*(lod?1.95:1),e,mid,rad,cell,col())}}
  const wood=merge(tubes.filter(t=>!lod||t.lv<2&&t.r0>.05).map(t=>tubeGeo(t,ty,lod)));return{wood,leaf:L.geo()}})}
const stone=(sd,det)=>{const g=new T.IcosahedronGeometry(1,det),P=g.attributes.position,v=V3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=fbm(v.x*1.4+sd*7,v.y*1.4+v.z*1.4+sd*3),q=vn(v.z*2.3+sd,v.x*2.3+v.y*1.7);v.multiplyScalar(.72+n*.5+q*.12);for(const a of['x','y','z'])v[a]=Math.sign(v[a])*min(abs(v[a]),.8+.05*q);P.setXYZ(i,v.x,v.y,v.z)}g.deleteAttribute('uv');g.computeVertexNormals();return g};
/* ================= umumiy soyalash ================= */
Object.assign(U,{uNoi:{value:noiseTex},uNrm:{value:waveTex},uTop:U.skyA,uHor:U.skyB,uSunD:U.sunDir,uSunC:U.sunCol,uTime:U.T,uStar:U.star,uWind:{value:1},uP:{value:V3(0,-999,0)},uSh:{value:V3(.045,.12,.085)},uDp:{value:V3(.01,.045,.045)},refl:{value:null},uTM:{value:new T.Matrix4()},rf:{value:0}});
/* hgt: r balandlik, g o't, b dala */
const UD=`uniform float uTime,uWind,lamp;uniform sampler2D uNoi,uH,uW,uS,uE,lm;uniform vec3 uSunD,uSunC,uP,uHor,uTop;uniform vec4 uSe;varying vec3 vWP;varying vec3 vNW;
vec2 uvN(vec2 p){return clamp((p+256.5)/513.,.0005,.9995);}
float hR(vec2 p){return texture2D(uH,uvN(p)).r;}
vec4 hgt(vec2 p){vec4 s=texture2D(uS,(p+256.)/512.);return vec4(hR(p),1.-max(max(s.r,s.g),max(s.b,s.a)),s.b,1.);}
float gsup(vec2 g,float h){float sl=length(vec2(hR(g+vec2(1.,0.))-hR(g-vec2(1.,0.)),hR(g+vec2(0.,1.))-hR(g-vec2(0.,1.))))*.5;return step(texture2D(uW,uvN(g)).g,.02)*smoothstep(.95,.55,sl)*mix(1.,smoothstep(.8,1.7,h),step(150.,length(g)))*smoothstep(60.,46.,h)*step(abs(g.x),255.)*step(abs(g.y),255.)*(1.-.62*uSe.x);}
float wetA(vec2 p){return texture2D(uE,uvN(p)).r;}
vec3 lampA(vec2 p){return texture2D(lm,(p+256.)/512.).rgb*lamp;}
vec3 gcol(vec2 p,float lu){float a=texture2D(uNoi,p*.013).r,b=texture2D(uNoi,p*.09).g;vec3 c=mix(vec3(.045,.112,.014),vec3(.138,.235,.036),clamp(a*1.5-.25,0.,1.));c=mix(c,vec3(.25,.23,.06),smoothstep(.5,.8,b)*.3);c=mix(c,mix(vec3(.26,.19,.05),vec3(.33,.24,.09),b),uSe.y*.55);c=mix(c,vec3(.50,.54,.58),uSe.x*.8);return mix(vec3(.27,.205,.085)*(.6+.7*a+.3*b),c,lu);}\n`;
const BUMP=BMP;
const BACK=`{float bk=pow(max(0.,dot(normalize(vWP-cameraPosition),uSunD)),3.);reflectedLight.directDiffuse*=1.+bk*vec3(1.7,1.9,.55);}\n`;
const LMP='totalEmissiveRadiance+=diffuseColor.rgb*lampA(vWP.xz)*(.1+.9*smoothstep(4.6,1.2,vWP.y-hR(vWP.xz)));\n';
function patchM(mat,k,p){mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{rs:U.res},p.u||{});
 s.vertexShader=UD+(p.vp||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(p.v||'')+`
 vec4 w_=vec4(transformed,1.);vec3 n_=objectNormal;
 #ifdef USE_INSTANCING
 w_=instanceMatrix*w_;n_=mat3(instanceMatrix)*n_;
 #endif
 vWP=(modelMatrix*w_).xyz;vNW=normalize(mat3(modelMatrix)*n_);`);
 s.fragmentShader=UD+(p.fp||'')+'\n'+s.fragmentShader.replace('void main() {',BUMP+'void main() {'+(p.g||''))
  .replace('#include <color_fragment>','#include <color_fragment>\n'+(p.c||''))
  .replace('#include <alphatest_fragment>',p.a||'#include <alphatest_fragment>')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(p.r||''))
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(p.n||''))
  .replace('#include <emissivemap_fragment>',LMP)
  .replace('#include <aomap_fragment>',p.l||'')};
 mat.customProgramCacheKey=()=>k;return mat}


/* ================= yer ================= */
const TERV=`vec2 tg=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;float hc=hR(tg);transformed.y=hc-position.y*2.5;objectNormal=normalize(vec3(hR(tg-vec2(1.,0.))-hR(tg+vec2(1.,0.)),2.,hR(tg-vec2(0.,1.))-hR(tg+vec2(0.,1.))));`;
const terrMat=patchM(new T.MeshLambertMaterial({}),'terr',{v:TERV,fp:'uniform vec4 uCur;uniform vec3 uCc;',
 c:`vec3 P=vWP;vec4 mp=hgt(P.xz);vec4 S_=texture2D(uS,(P.xz+256.)/512.);vec3 W=pow(abs(vNW),vec3(3.));W/=W.x+W.y+W.z;float cd=distance(P,cameraPosition),nr=smoothstep(60.,12.,cd),we=wetA(P.xz),far=smoothstep(40.,160.,cd);
 vec4 n1=texture2D(uNoi,P.xz*.019),n2=texture2D(uNoi,P.xz*.13),n3=texture2D(uNoi,P.xz*.7),n4=texture2D(uNoi,P.xz*2.9);
 vec4 r1=texture2D(uNoi,P.zy*vec2(.06,.075))*W.x+texture2D(uNoi,P.xy*vec2(.06,.075))*W.z+texture2D(uNoi,P.xz*.07)*W.y;
 vec4 r2=texture2D(uNoi,P.zy*.31)*W.x+texture2D(uNoi,P.xy*.31)*W.z+texture2D(uNoi,P.xz*.31)*W.y;
 float strat=texture2D(uNoi,vec2(P.y*.17+r1.r*.22,.3)).g;
 vec3 rock=mix(vec3(.12,.11,.095),vec3(.42,.38,.32),r1.r*.45+strat*.45+r2.g*.25);rock*=.5+.5*smoothstep(.02,.3,r1.b);rock*=.7+.5*r2.g;
 float inl=smoothstep(168.,148.,length(P.xz));
 vec3 grass=gcol(P.xz,1.)*(.5+.75*n3.g)*mix(.8,1.02,smoothstep(20.,90.,cd));
 vec3 dirt=mix(vec3(.15,.10,.06),vec3(.36,.265,.17),n2.g*.5+n3.g*.45);dirt*=.72+.5*n4.g;dirt=mix(dirt,vec3(.36,.32,.27)*(.55+.7*n3.a),smoothstep(.55,.68,n4.b*n3.g+n4.g*.4)*nr*.6);
 vec2 cb=P.xz*.115;vec4 v1=texture2D(uNoi,cb);float ce=smoothstep(.03,.17,v1.b);float cid=texture2D(uNoi,floor(P.xz*1.3)/64.).a;vec3 cob=mix(vec3(.10,.085,.06),mix(vec3(.30,.275,.235),vec3(.50,.46,.39),texture2D(uNoi,P.xz*.052).g*.6+n3.g*.5)*(.75+.35*n4.g),ce);
 float row=.5+.5*sin(P.x*4.19);vec3 soil=mix(vec3(.15,.092,.052),vec3(.30,.195,.112),n3.g*.6+n2.r*.4)*(.7+.42*row)*(.75+.45*n4.g);
 float up=smoothstep(.62,.8,vNW.y+(r2.g-.5)*.2),jag=(n2.g-.5)*.55+(n3.r-.5)*.3;
 vec3 al=grass;
 al=mix(al,dirt*.92,smoothstep(.42,.62,S_.a+jag*.7));al=mix(al,soil,smoothstep(.4,.55,S_.b+jag*.3));
 al=mix(al,dirt*1.1,smoothstep(.38,.62,S_.r+jag));al=mix(al,cob,smoothstep(.40,.56,S_.g+jag*.5));
 vec3 cliff=mix(rock,vec3(.075,.115,.022)*(.6+.8*n3.g),smoothstep(.5,.66,n2.r+vNW.y*.3)*.6);float low=smoothstep(4.,1.5,P.y);al=mix(mix(cliff,dirt*.9,low*inl),al,up);
 float bc=smoothstep(2.1,1.1,P.y+(n2.r-.5)*1.)*smoothstep(148.,166.,length(P.xz));vec3 sand=mix(vec3(.46,.37,.24),vec3(.66,.55,.38),n3.g*.6+n2.r*.4)*(.8+.3*n4.g);al=mix(al,sand,bc*up);
 float sn=smoothstep(56.,72.,P.y+(n2.r-.5)*14.)*smoothstep(.30,.56,vNW.y+(r2.g-.5)*.24);al=mix(al,vec3(.82,.86,.92),sn);{float rw=max(S_.r,S_.g);float sw=uSe.x*smoothstep(.34,.6,vNW.y+(r2.g-.5)*.34)*(1.-.75*rw*smoothstep(.25,.6,n2.g+n3.g*.4))*(1.-.45*S_.a*n3.g);al=mix(al,vec3(.60,.65,.72)*(.9+.2*n3.g),sw);}
 float dep=texture2D(uW,uvN(P.xz)).r-P.y,iw=smoothstep(-.02,.12,dep);float pb=smoothstep(.05,.3,n3.b);vec3 peb=mix(vec3(.10,.085,.065),mix(vec3(.30,.27,.22),vec3(.42,.36,.27),n4.a),pb)*(.6+.6*n4.g);
 al=mix(al,mix(mix(dirt,peb,smoothstep(.35,.6,n2.g+n3.g*.3)),sand*.8,smoothstep(150.,165.,length(P.xz))),iw);
 float wt=max(iw,smoothstep(.86,1.,we+(n2.r-.5)*.1)*.7);al*=mix(1.,.5,wt);
 if(dep>0.){float ca=min(texture2D(uNoi,P.xz*.14+uTime*.014).b,texture2D(uNoi,P.xz*.19-uTime*.018).b);al*=1.+1.5*pow(1.-ca,6.)*smoothstep(0.,.25,dep)*exp(-dep*.5);al*=exp(-dep*vec3(.7,.24,.28));}
 diffuseColor.rgb=al;float bh=mix(r1.b*.5+r2.g*.7+strat*.5,n3.g*.35+n2.g*.4+n4.g*.12+ce*1.1*smoothstep(.4,.56,S_.g)+row*.9*S_.b*nr,up);
 if(uCur.w>.5){float cr=distance(P.xz,uCur.xy),a_=atan(P.z-uCur.y,P.x-uCur.x);float rg=smoothstep(.16+cd*.002,.0,abs(cr-uCur.z))*.95+smoothstep(uCur.z,uCur.z*.6,cr)*.10;gCur=uCc*rg*(.35+.65*step(.3,fract(a_*uCur.z*.6)));}`,
 g:'vec3 gCur=vec3(0.);',n:'normal=normalize((viewMatrix*vec4(vNW,0.)).xyz);normal=bmp(normal,bh,mix(.28,.05,up));',l:'totalEmissiveRadiance+=gCur*.7;'});
const terrDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
terrDepth.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform sampler2D uH;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec2 tg=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;transformed.y=texture2D(uH,clamp((tg+256.5)/513.,.0005,.9995)).r-position.y*2.5-.06;`)};
/* ================= yog'och va barg ================= */
const WINDV=`
#ifdef USE_INSTANCING
vec3 wo=(instanceMatrix*vec4(transformed,1.)).xyz;
#else
vec3 wo=transformed;
#endif
float g_=texture2D(uNoi,wo.xz*.006-uTime*vec2(.02,.011)).r;float hh=max(0.,position.y);transformed.xz+=(vec2(.03,.016)*(g_-.3)*hh*(1.+.45*sin(uTime*.8+wo.x*.1))+FLUT*vec2(sin(uTime*2.1+wo.x*2.3+wo.y*1.7),cos(uTime*2.6+wo.z*2.4)))*uWind;`;
const woodMat=patchM(new T.MeshLambertMaterial({}),'wood',{vp:'attribute vec3 aL;varying vec3 vL;',v:'vL=aL;'+WINDV.replace('FLUT','0.'),fp:'varying vec3 vL;',
c:`vec2 L=vL.xy;float ty=vL.z;vec4 a1=texture2D(uNoi,vec2(L.x*.9,L.y*.12)),a2=texture2D(uNoi,vec2(L.x*2.7+a1.r*.2,L.y*.5)),a3=texture2D(uNoi,L*vec2(.7,.55));float bh,bs=.05;vec3 bk;
 if(ty<.5){float rd=smoothstep(.05,.45,a1.b*.6+a2.g*.5);bk=mix(vec3(.05,.035,.024),vec3(.24,.175,.115),rd)*(.65+.7*a2.g);bh=rd+a2.g*.4;bs=.05;}
 else if(ty<1.5){float ln=smoothstep(.62,.72,texture2D(uNoi,vec2(L.x*.35,L.y*2.6)).g)+smoothstep(.66,.8,a3.g)*smoothstep(3.5,0.,L.y);bk=mix(vec3(.66,.62,.54)*(.7+.45*a2.g),vec3(.05,.045,.04),clamp(ln,0.,1.));bh=-ln*.4+a2.g*.2;bs=.03;}
 else if(ty<2.5){bk=mix(vec3(.07,.04,.028),vec3(.27,.16,.1),smoothstep(.02,.5,a3.b))*(.6+.8*a2.g);bh=a3.b+a2.g*.3;bs=.055;}
 else{bk=mix(vec3(.06,.038,.034),vec3(.2,.13,.11),a2.g*.8+a1.g*.3);bh=a2.g;}
 float gh=vWP.y-hgt(vWP.xz).r;bk=mix(bk,vec3(.055,.095,.016)*(.6+.9*a2.g),smoothstep(2.6,0.,gh+(a3.r-.5)*3.+vNW.z*1.1)*(ty>2.5?.1:.6));{float sw=uSe.x*smoothstep(.25,.75,vNW.y+(a3.r-.5)*.5);bk=mix(bk,vec3(.60,.65,.72),sw*.9);}diffuseColor.rgb=bk;`,
 n:'normal=bmp(normal,bh,bs);'});
/* o'yinchini to'sgan shox shaffoflashadi */
const HIDE=`{float vd=dot(vWP-cameraPosition,-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]));float bn=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));if(bn>pl.w||bn>smoothstep(.8,3.2,vd)+.02)discard;
 if(vd<pl.z-.9){vec2 q_=(gl_FragCoord.xy/rs-pl.xy)*vec2(rs.x/rs.y,1.);if(bn>=smoothstep(.09,.24,length(q_))*.97+.04)discard;}}`;
const mkLeaf=(kd=0)=>patchM(new T.MeshLambertMaterial({map:leafTex,vertexColors:true,side:T.DoubleSide,alphaToCoverage:true}),'leaf'+kd,{vp:'varying float vT;',fp:'varying float vT;uniform vec4 pl;uniform vec2 rs;',v:WINDV.replace('FLUT','.028')+`
#ifdef USE_INSTANCING
vT=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.2)))*43758.5);
#endif`,
 c:'diffuseColor.rgb*=mix(vec3(.78,.9,.8),vec3(1.22,1.06,.85),vT);'+(kd===2?'{float lu=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(mix(vec3(.07,.15,.02),vec3(.16,.28,.05),vT)*(.35+lu),diffuseColor.rgb,uSe.z);}':'')+(kd===0||kd===2?'{float q=fract(vT*7.3),lu=dot(diffuseColor.rgb,vec3(.35,.55,.1));vec3 au=q<.33?vec3(.62,.25,.03):q<.6?vec3(.58,.09,.025):q<.88?vec3(.68,.42,.05):vec3(.32,.30,.05);diffuseColor.rgb=mix(diffuseColor.rgb,au*(.45+lu*3.2),uSe.y*(1.-uSe.x));}':'')+(kd===1||kd===3?'{float sw=uSe.x*smoothstep(-.15,.7,vNW.y+(texture2D(uNoi,vWP.xz*.5).g-.5)*.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.61,.68),sw*.82);}':'')+'',
 a:HIDE+`float lo_=max(0.,log2(max(1e-5,length(fwidth(vMapUv)))*${CELL*4}.));float al_=diffuseColor.a*(1.+lo_*.07)+(texture2D(uNoi,vMapUv*vec2(3.1,1.55)+vT).g-.5)*.9*min(1.,lo_*.22);float cv_=(al_-.42)/max(fwidth(al_),.001)+.5;if(cv_<.05)discard;${kd===0||kd===2?'if(texture2D(uNoi,vWP.xz*.31+vWP.y*vec2(.23,.17)).g>uSe.w*1.25-.12)discard;':''}diffuseColor.a=clamp(cv_,0.,1.);`,
 n:'normal=normalize((viewMatrix*vec4(normalize(vNW+uSunD*.42),0.)).xyz);',l:BACK});
const leafMat=mkLeaf(0),leafPine=mkLeaf(1),leafBlos=mkLeaf(2),leafBut=mkLeaf(3);
const mkLD=bare=>{const leafDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:leafTex,alphaTest:.4,side:T.DoubleSide});
leafDepth.onBeforeCompile=s=>{Object.assign(s.uniforms,U);if(bare)s.fragmentShader='uniform vec4 uSe;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','if(uSe.w<.2||fract(sin(dot(floor(vMapUv*24.),vec2(12.98,78.2)))*43758.5)>uSe.w+.05)discard;\n#include <alphatest_fragment>');s.vertexShader='uniform float uTime,uWind;uniform sampler2D uNoi;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+WINDV.replace('FLUT','.028'))};
return leafDepth};const leafDepth=mkLD(0),leafDepB=mkLD(1);
const rockC=`vec3 W=pow(abs(vNW),vec3(3.));W/=W.x+W.y+W.z;vec3 P=vWP;vec4 r1=texture2D(uNoi,P.zy*.14)*W.x+texture2D(uNoi,P.xy*.14)*W.z+texture2D(uNoi,P.xz*.14)*W.y,r2=texture2D(uNoi,P.zy*.7)*W.x+texture2D(uNoi,P.xy*.7)*W.z+texture2D(uNoi,P.xz*.7)*W.y,r3=texture2D(uNoi,P.zy*3.)*W.x+texture2D(uNoi,P.xy*3.)*W.z+texture2D(uNoi,P.xz*3.)*W.y;
 vec3 al=mix(vec3(.13,.12,.105),vec3(.42,.385,.33),r1.r*.75+r2.g*.4-.05)*(.65+.35*smoothstep(0.,.25,r1.b))*(.6+.45*r2.g+.3*r3.g);float ms=smoothstep(.55,.85,vNW.y+(r1.r-.5)*.7+(r2.g-.5)*.3);al=mix(al,vec3(.06,.105,.018)*(.55+.9*r3.g),ms*smoothstep(-.1,.2,P.y)*.6);al*=mix(1.,.45,wetA(P.xz)*smoothstep(0.,-.35,P.y));{float sw=uSe.x*smoothstep(.2,.6,vNW.y+(r1.r-.5)*.5);al=mix(al,vec3(.60,.65,.72),sw);}diffuseColor.rgb=al;float bh=r2.g+r1.g*.7+r1.b*.4+r3.g*.22;`;
const rockMat=patchM(new T.MeshLambertMaterial({}),'rock',{c:rockC,n:'normal=bmp(normal,bh,.05);'});


/* ================= osmon ================= */
const SKY=`uniform sampler2D uNoi;uniform vec3 uTop,uHor,uSunD,uSunC;uniform float uStar,uTime;
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(y,.45));float s=max(0.,dot(d,uSunD));c+=uSunC*(.05*pow(s,6.)+.1*pow(s,60.)+3.*smoothstep(.9993,.9997,s)*(1.-uStar));
 c+=uStar*(vec3(1.9,1.85,1.6)*smoothstep(.99885,.9990,s)*(.75+.25*texture2D(uNoi,d.xy*6.).r));
 vec2 q=d.xz/(y+.2);float w=texture2D(uNoi,q*.035-uTime*.0006).r;float n=texture2D(uNoi,q*.05+w*.08+uTime*.0007).r*.55+texture2D(uNoi,q*.17+w*.1).g*.3+texture2D(uNoi,q*.45).g*.15;float k=smoothstep(.47,.72,n)*smoothstep(.02,.25,y);float th=smoothstep(.5,.85,n);
 c=mix(c,(uHor*.95+uSunC*.1*(1.+2.*pow(s,8.)))*(1.12-.4*th),k*.78);c+=uStar*step(.9965,texture2D(uNoi,d.xz/(y+.6)*1.7).a)*smoothstep(.1,.4,y)*(1.-k);return c;}\n`;
const skyM=new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d_;void main(){d_=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SKY+'varying vec3 d_;void main(){gl_FragColor=vec4(sky(normalize(d_)),1.);}'});


/* ================= suv ================= */
const waterMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,
 vertexShader:`uniform sampler2D uW;varying vec3 w;void main(){vec4 q=vec4(position,1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;
#endif
q=modelMatrix*q;q.y=texture2D(uW,clamp((q.xz+256.5)/513.,.001,.999)).r;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
 fragmentShader:SKY+`uniform vec4 uSe;uniform sampler2D refl,uNrm,lm;uniform mat4 uTM;uniform vec3 uSh,uDp;uniform float rf,lamp;uniform sampler2D uW,uH;varying vec3 w;
 vec2 nm(vec2 p){return (texture2D(uNrm,p*.23).xy-.5)*.55+(texture2D(uNrm,p.yx*.61+.3).xy-.5)*.4+(texture2D(uNrm,p*1.5+.7).xy-.5)*.22;}
 float lc(vec2 p){return texture2D(uNoi,p*.9).g*.55+texture2D(uNoi,p*.31).g*.3+texture2D(uNoi,p*2.3).g*.25;}
 void main(){vec2 uv_=clamp((w.xz+256.5)/513.,.001,.999);vec4 wt_=texture2D(uW,uv_);float dw=w.y-texture2D(uH,uv_).r,spd=length(wt_.ba);vec4 vF=vec4(dw,clamp((spd-3.2)*.10,0.,.8)*smoothstep(.02,.25,dw),wt_.ba);float sea=smoothstep(1.2,3.5,dw);if(dw<.004)discard;vec2 v=vF.zw*.5+vec2(.05,.03);float sp_=length(v),t=uTime*.7,a=fract(t),b=fract(t+.5),m=abs(1.-2.*a);vec2 p=w.xz;
 vec2 p1=p-v*a*1.4,p2=p+3.7-v*b*1.4;vec2 s=mix(nm(p1),nm(p2),m)*(.55+min(1.6,sp_)*.55);float l=mix(lc(p1),lc(p2),m);
 vec3 V=cameraPosition-w;float D=length(V);V/=D;s/=1.+D*.006;s*=1.+sea*.5;vec3 n=normalize(vec3(-s.x*.5,1.,-s.y*.5));float nv=max(.03,dot(n,V)),F=.025+.975*pow(1.-nv,4.6);
 vec3 r=reflect(-V,n);r.y=abs(r.y)+.02;vec3 rfl=sky(normalize(r));if(rf>.5){vec4 q=uTM*vec4(w,1.);vec2 ru=q.xy/q.w+n.xz*vec2(.12,.2);rfl=texture2D(refl,clamp(ru,.003,.997)).rgb;}
 vec3 light=uSunC*.13*max(.15,uSunD.y)+uHor*.4+uTop*.4;light+=texture2D(lm,(w.xz+256.)/512.).rgb*lamp*.35;float dep=dw*.62;
 vec3 body=mix(uSh*2.1,uDp*2.6,1.-exp(-dep*1.5))*light*1.5;vec3 H=normalize(V+uSunD);float sp=pow(max(0.,dot(n,H)),520.)*3.+pow(max(0.,dot(n,H)),80.)*.1;
 sp*=mix(.16,1.,smoothstep(1.3,3.,uSunC.r));vec3 c=mix(body,rfl,F)+uSunC*sp;float fo=smoothstep(.80-.42*vF.y,.98-.32*vF.y,l+.03*min(sp_,2.))*(.35+.65*vF.y);fo=max(fo,smoothstep(.10,.02,dw)*smoothstep(.45,.6,l)*.6);c=mix(c,light*1.05,clamp(fo,0.,1.)*.88);
 float al=1.-exp(-dep*2.1);al=clamp(max(max(al*.93,F),fo)+sp,0.,1.)*smoothstep(.0,.06,dw);float wv=sin(dw*7.-uTime*1.1+texture2D(uNoi,p*.03).r*7.);float sf=smoothstep(.75,1.,wv)*smoothstep(1.1,.15,dw)*smoothstep(.42,.6,l)*step(150.,length(p));c=mix(c,light*1.1,sf*.8);al=max(al,sf*.8);if(uSe.x>.02){float iq=smoothstep(.55,.25,spd)*step(length(p),215.)*smoothstep(1.7,.5,dw+(texture2D(uNoi,p*.05).r-.5)*2.4)*uSe.x;vec4 i1=texture2D(uNoi,p*.21),i2=texture2D(uNoi,p*.9);vec3 ic=mix(vec3(.34,.46,.54),vec3(.62,.70,.76),i1.g*.6+i2.g*.4)*light*1.05;ic=mix(ic,light*1.15,smoothstep(.06,.0,i1.b)*.6);c=mix(c,mix(ic,rfl,F*.5),iq);al=max(al,iq*.96);}gl_FragColor=vec4(c,al);}`});


/* ================= o't va gullar ================= */
const WR='attribute vec4 aI;uniform float uR;uniform vec2 uC;',WRV=`vec2 b_=aI.xy*2.*uR;vec2 g=b_+floor((uC+uR-b_)/(2.*uR))*2.*uR;vec4 m=hgt(g);float we=wetA(g);vec2 eq=abs(g-uC)/uR;float edge=1.-smoothstep(.78,1.,max(eq.x,eq.y));float r1=fract(sin(dot(floor(g*50.),vec2(12.98,78.2)))*43758.5);m.g*=gsup(g,m.r);float an=aI.z*6.283,ca=cos(an),sa=sin(an);
 float gu=texture2D(uNoi,g*.011-uTime*vec2(.03,.017)).r;vec2 dp=g-uP.xz;float pu=smoothstep(.9,.2,length(dp))*step(abs(m.r-uP.y),1.);`;
const bend='vec2 bn=(vec2(.85,.45)*(gu-.32)*uWind+.05*vec2(sin(uTime*2.4+r1*40.),cos(uTime*2.+r1*30.))*uWind)*h*h*s+normalize(dp+.001)*pu*h*s*.85;transformed=vec3(g.x+q.x+bn.x,m.r-.02+h*s*(1.-pu*.55)-dot(bn,bn)*.35/max(s,.1),g.y+q.y+bn.y);';
const wraps=[];
function wrap(geo,n,rad,key,vert,frag,extra={}){const g=new T.InstancedBufferGeometry();g.index=geo.index;for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set([rnd(),rnd(),rnd(),rnd()],i*4);g.setAttribute('aI',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
 const u={uR:{value:rad},uC:{value:new T.Vector2()},...extra},m=patchM(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:!!geo.attributes.color}),key,{u,vp:WR+'varying vec3 vH;'+Object.keys(extra).map(k=>`uniform float ${k};`).join(''),v:WRV+vert+'objectNormal=vec3(objectNormal.x*ca-objectNormal.z*sa,objectNormal.y,objectNormal.x*sa+objectNormal.z*ca);',fp:'varying vec3 vH;',c:frag,n:'normal=normalize((viewMatrix*vec4(normalize(vNW*vec3(.55,1.,.55)),0.)).xyz);',l:BACK});
 m.userData.u=u;const M=new T.Mesh(g,m);M.frustumCulled=false;M.receiveShadow=true;M.renderOrder=.3;M.layers.set(2);scene.add(M);wraps.push({M,u,n,rad});return M}
function meadow(){rnd=rng(41);
 const tuft=(n,rad,w)=>{const p=[],nn=[],ix=[];for(let i=0;i<n;i++){const a=R(0,6.3),r=rad*sqrt(rnd()),x=cos(a)*r,z=sin(a)*r,b=R(0,6.3),h=R(.55,1.05),W=w*R(.7,1.3),le=R(.05,.3),sx=cos(b)*W,sz=sin(b)*W,lx=-sin(b)*le,lz=cos(b)*le,k=p.length/3;p.push(x-sx,0,z-sz,x+sx,0,z+sz,x-sx*.75+lx*.28,h*.52,z-sz*.75+lz*.28,x+sx*.75+lx*.28,h*.52,z+sz*.75+lz*.28,x+lx,h,z+lz);for(let q=0;q<5;q++)nn.push(-sin(b)*.35,1,cos(b)*.35);ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setIndex(ix);return g};
 const GV=k=>`float nz=texture2D(uNoi,g*.021).r;float lu=mix(1.,smoothstep(.06,.5,we),m.b);float keep=step(aI.w*.92+.06,m.g*mix(1.,.35+1.3*lu,m.b));float h=position.y;float s=edge*keep*mix(.2,.62,smoothstep(.32,.62,nz)+.35*smoothstep(.2,.8,we))*(.7+.75*r1)*mix(1.,.34+.42*lu,m.b)*${k};vec2 q=vec2(position.x*ca-position.z*sa,position.x*sa+position.z*ca)*smoothstep(0.,.1,s);${bend}vH=vec3(h,r1,lu);`;
 const GF='vec3 gc=gcol(vWP.xz,vH.z)*1.12;gc=mix(gc,vec3(.34,.3,.1),step(.9,vH.y)*.55);diffuseColor.rgb=gc*(.32+1.05*vH.x)*(.78+.45*vH.y);';
 wrap(tuft(13,.18,.0085),60000,30,'gr',GV('1.'),GF);wrap(tuft(8,.36,.02),80000,95,'gr',GV('1.35'),GF);
 const FV=`float d1=texture2D(uNoi,g*.017+uK*.173).r,d2=texture2D(uNoi,g*.11+uK*.31).g;float keep=step(uT,d1*.75+d2*.4+aI.w*.08)*step(.7,m.g)*step(-.05,m.r)*step(m.b,.1);float s=edge*keep*(1.05+.6*r1)*(1.-uSe.x)*step(uSe.y*.7,r1+.001),h=position.y;vec2 q=vec2(position.x*ca-position.z*sa,position.x*sa+position.z*ca)*s;${bend}vH=vec3(h,r1,1.);`,FF='diffuseColor.rgb*=.8+.4*vH.y;';
 const st=(P,h,l=.05,x=0,z=0)=>P.blade(x,z,R(0,6),h,.0035,l,'#5c8a30'),fl=[];
 {const P=new Plant();for(const[x,z,h]of[[0,0,.34],[.09,.05,.27],[-.07,.08,.3]]){st(P,h,0,x,z);const o=V3(x,h,z);P.petals(o,11,.03,.0055,.003,'#ffffff').dome(o,.009,.006,'#f0b51e')}fl.push([P,.62])}
 {const P=new Plant();for(const[x,z,h]of[[0,0,.46],[.12,-.04,.38]]){st(P,h,0,x,z);const o=V3(x,h,z);P.petals(o,4,.042,.03,.022,'#e2321a',.35).petals(o,4,.036,.026,.026,'#f04424',.3,.78).dome(o,.008,.012,'#1c1a14')}fl.push([P,.72])}
 {const P=new Plant();for(let i=0;i<4;i++){const x=R(-.1,.1),z=R(-.1,.1),h=R(.34,.52);st(P,h,0,x,z);for(let k=0;k<6;k++)P.petals(V3(x,h-.021*k,z),3,.013+k*.0012,.007,.007,pick(['#7a5fd0','#8f74e0','#6a4fbe']),.8,k*.8)}fl.push([P,.7])}
 {const P=new Plant();for(let i=0;i<5;i++){const x=R(-.13,.13),z=R(-.13,.13),h=R(.2,.34);st(P,h,0,x,z);const o=V3(x,h,z);P.petals(o,5,.016,.009,.006,'#ffcf1a',.8).dome(o,.005,.005,'#e8a010',5)}fl.push([P,.62])}
 {const P=new Plant();for(let i=0;i<4;i++){const x=R(-.09,.09),z=R(-.09,.09),h=R(.3,.44);st(P,h,0,x,z);const o=V3(x,h,z);P.petals(o,9,.024,.006,.01,'#3f62d8',.6).petals(o,6,.013,.004,.014,'#6a55c8',.7,.4)}fl.push([P,.73])}
 {const P=new Plant();for(let i=0;i<3;i++){const x=R(-.1,.1),z=R(-.1,.1),h=R(.55,.85),a=R(0,6);P.blade(x,z,a,h,.0022,.1,'#b39d56');for(let k=0;k<6;k++){const t=1-k*.045;P.blade(x-sin(a)*.1*t*t,z+cos(a)*.1*t*t,k*2.4,.035,.0035,.014,'#cdb678',h*t-.03)}}fl.push([P,.58])}
 fl.forEach(([P,th],i)=>wrap(P.geo(),2600,42,'fl',FV,FF,{uK:{value:i*1.7+1},uT:{value:th}}));
}
let gk=1;const grassQ=q=>{gk=[1,.8,.6,.45,.32,.22][q];for(const w of wraps)w.M.geometry.instanceCount=floor(w.n*gk*(q>4?w.rad<40?.82:w.rad>62?.7:.8:1))};


const setWraps=(x,z,d)=>{for(const w of wraps){w.u.uC.value.set(x,z);const v=w.rad<40?d<40:w.rad<50?d<62:d<150;w.M.visible=v}};
/* ================= o'simliklar: qo'shiladi, kesiladi, o'sadi ================= */
const plantMat=patchM(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'plant',{c:'{float sw=uSe.x*smoothstep(.0,.8,vNW.y);float lu=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.33,.16)*(.5+lu),max(uSe.y*.45,uSe.x*.8));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.6,.66),sw*.6);}',v:'transformed*=vec3(1.-.25*uSe.x,1.-.55*uSe.x,1.-.25*uSe.x);'+WINDV.replace('FLUT','0.').replace('vec2(.03,.016)','vec2(.2,.11)'),n:'normal=normalize((viewMatrix*vec4(vNW,0.)).xyz);',l:BACK});
const plantDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
const LK={k:1};
class Flock{constructor(lods,cap){this.items=[];this.cap=cap;this.lods=lods.map(l=>({max:l.max,ms:l.parts.map(([g,m,dm])=>{const I=new T.InstancedMesh(g,m,cap);I.count=0;I.frustumCulled=false;I.receiveShadow=true;I.castShadow=l.cast!==false;if(dm)I.customDepthMaterial=dm;I.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(I);return I})}))}
 /* f: ko'rinadigan joy */refresh(cx,cy,cz,see){for(const l of this.lods)for(const m of l.ms)m.count=0;for(const it of this.items){if(!see(it.x,it.z,it.r||6))continue;const d=hypot(it.x-cx,it.y-cy,it.z-cz)/(it.sc||1);let l=null;const Z=this.lods;for(let i=0;i<Z.length;i++)if(d<Z[i].max*(i<Z.length-1?LK.k:Z[i].max<400?LK.k*.6+.4:1)){l=Z[i];break}if(!l)continue;for(const m of l.ms)if(m.count<this.cap)m.setMatrixAt(m.count++,it.m)}for(const l of this.lods)for(const m of l.ms){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}}}
/* ================= buyumlar materiali: tur bo'yicha yog'och, tosh, suvoq, mato ================= */
const propMat=(kq='prop',vp='',vv='',o={})=>patchM(new T.MeshStandardMaterial({vertexColors:true,roughness:.85,envMapIntensity:.5,...o}),kq,{vp:'attribute vec4 aL;varying vec4 vL;'+vp,v:'vL=aL;'+vv,fp:'varying vec4 vL;',
 c:`vec3 L=vL.xyz;float k=floor(vL.w+.5),bh=0.,bs=.02,rgh=.85;vec4 a1=texture2D(uNoi,vec2(L.x*.35+L.z*.27,L.y*.35+L.z*.13)),a2=texture2D(uNoi,vec2(L.x*1.3+L.z*.9,L.y*1.3+L.z*.4)),a3=texture2D(uNoi,vec2(L.x*4.3+L.z*3.1,L.y*4.3));vec3 b0=diffuseColor.rgb;
 if(k>9.5){vec4 v1=texture2D(uNoi,vec2(L.x+L.z,L.y)*.155),v2=texture2D(uNoi,vec2(L.x+L.z,L.y)*.155+vec2(.37,.11));float e=smoothstep(.02,.16,v1.b);vec2 cc=floor(vec2(L.x+L.z,L.y)*1.7);float id=fract(sin(dot(cc,vec2(12.98,78.2)))*43758.5);b0=mix(b0*.36,b0*(.62+.5*v2.g+.25*id)*(.8+.35*a2.g),e);bh=e*1.4+a2.g*.5+a3.g*.25;bs=.05;rgh=.92;}
 else if(k>8.5){float s=texture2D(uNoi,vec2(L.x*2.6,L.y*.22)).g,q=fract(L.y*1.5);b0*=(.5+.85*s)*(.72+.4*q);bh=s+q*.5;bs=.05;rgh=.98;}
 else if(k>7.5){float id=vL.z;b0*=(.72+.5*fract(id*7.31))*(.8+.35*a2.g);bh=a2.g+a3.g*.4;bs=.012;rgh=.8;}
 else if(k<-1.5){b0*=.94+.1*a1.r;bh=a3.g;bs=.0006;rgh=.56;}
 else if(k<-.5){float D_=distance(vWP,cameraPosition),fo=texture2D(uNoi,vec2(L.x*.9+L.z*.7,L.y*.3)).r;vec2 q=vec2(L.x+L.z,L.y)*420.;float wv=(sin(q.x)*.5+.5)*(sin(q.y)*.5+.5);b0*=.86+.2*fo+.12*(wv-.3)*smoothstep(4.,1.2,D_);bh=fo*2.2;bs=.012;rgh=.93;}
 else if(k<.5){b0*=.82+.22*a1.r+.16*a2.g;bh=a2.g;bs=.008;rgh=.7;}
 else if(k<1.5){vec4 w1=texture2D(uNoi,vec2((L.x+L.z)*2.6,L.y*.16)),w2=texture2D(uNoi,vec2((L.x-L.z)*7.+w1.r*.3,L.y*.42));float gr=w1.g*.6+w2.g*.5;b0*=.45+.95*gr;b0=mix(b0,b0*vec3(1.05,.98,.9)+.012,a1.r);b0*=1.-.55*smoothstep(.10,.0,w2.b)*.6;bh=gr;bs=.014;rgh=.78;}
 else if(k<2.5){b0*=(.5+.62*a2.g+.3*a3.g)*(.72+.5*a1.r);b0=mix(b0,b0*vec3(.72,.86,.5),smoothstep(.55,.8,a1.r+vNW.y*.22)*.5);bh=a2.g+a3.g*.4+a2.b*.2;bs=.035;rgh=.92;}
 else if(k<3.5){float st=smoothstep(.70,.8,texture2D(uNoi,vec2(L.x*2.2+L.z*1.7,L.y*6.5)).g)*.6;b0*=.80+.22*a1.r+.18*a2.g+.06*a3.g;b0=mix(b0,b0*vec3(1.18,1.05,.72),st*.35);float cr=smoothstep(.035,.0,a1.b)*smoothstep(.5,.62,a1.r);b0*=1.-.35*cr;b0=mix(b0,vec3(.22,.15,.09),smoothstep(.75,.0,vWP.y-max(0.,hgt(vWP.xz).r)+(a2.g-.5)*.5)*.42);bh=a2.g*.7+a3.g*.25+a1.r*.8-cr;bs=.022;rgh=.95;}
 else if(k<4.5){b0*=.8+.3*a2.g;bh=a3.g;bs=.004;rgh=.42;}
 else if(k<5.5){vec2 q=L.xy*150.+L.z*150.;float wv=sin(q.x)*sin(q.y)*.5+.5;float fo=texture2D(uNoi,vec2(L.x*1.1+L.z*.8,L.y*.35)).r;b0*=.74+.34*fo+.10*wv*smoothstep(9.,3.,distance(vWP,cameraPosition));bh=fo*1.6+a2.g*.3;bs=.03;rgh=.95;}
 else if(k<6.5){b0*=.9+.14*a1.r+.05*a3.g;b0=mix(b0,b0*vec3(1.08,.86,.78),smoothstep(.45,.75,a2.r)*.3);bh=a3.g;bs=.0015;rgh=.58;}
 else{vec2 u=vec2((L.x+L.z)*4.,L.y*13.);u.x+=step(.5,fract(u.y*.5))*.5;vec2 f=abs(fract(u)-.5);float mr=smoothstep(.5,.43,f.x)*smoothstep(.5,.38,f.y),id=fract(sin(dot(floor(u),vec2(12.98,78.2)))*43758.5);b0=mix(vec3(.42,.36,.28),b0*(.7+.5*id),mr)*(.7+.45*a2.g);bh=mr+a2.g*.4;bs=.02;rgh=.9;}
 ${kq==='prop'?'{float sw=uSe.x*smoothstep(.42,.68,vNW.y+(texture2D(uNoi,vWP.xz*.23).g-.5)*.22);b0=mix(b0,vec3(.62,.67,.74),sw);rgh=mix(rgh,.95,sw);bh*=1.-sw*.8;}':''}
 diffuseColor.rgb=b0;`,r:'roughnessFactor=rgh;',n:'normal=normalize((viewMatrix*vec4(vNW,0.)).xyz);normal=bmp(normal,bh,bs);'});


/* ================= kun ranglari (HDR) ================= */
const DAY=[ // vaqt, quyosh, tepa, ufq, ekspozitsiya, tuman, nur, muhit
 [0,[5.8,3.8,2.2],[.17,.31,.56],[.95,.73,.52],1.0,[.0030,.016],.28,.9],[.22,[5.6,4.8,3.7],[.12,.30,.66],[.62,.76,.86],.88,[.0021,.007],.24,1],[.66,[6,4.8,3.4],[.12,.29,.63],[.68,.75,.78],.88,[.0021,.007],.24,1],[.88,[6.6,4.1,2.0],[.13,.29,.56],[1.02,.70,.40],.96,[.0024,.009],.28,.85],[1,[4.4,1.9,.85],[.11,.17,.40],[.95,.45,.28],1.08,[.003,.012],.26,.66],
 [1.07,[.06,.04,.05],[.04,.06,.17],[.30,.17,.22],1.5,[.003,.014],.05,.36],[1.13,[.42,.62,1.05],[.006,.012,.035],[.03,.055,.105],1.75,[.0032,.016],.2,.2],[1.3,[.42,.62,1.05],[.006,.012,.035],[.03,.055,.105],1.75,[.0032,.016],.2,.2],[1.345,[.06,.05,.05],[.08,.13,.30],[.42,.30,.34],1.35,[.0036,.018],.05,.42],[1.367,[5.8,3.8,2.2],[.17,.31,.56],[.95,.73,.52],1.0,[.0030,.016],.28,.9]];
const CUR={ex:1,fog:[.003,.01],ray:.2};
function dayLight(t){let i=0;while(i<DAY.length-2&&t>DAY[i+1][0])i++;const a=DAY[i],b=DAY[i+1],k=cl((t-a[0])/(b[0]-a[0])),L=j=>a[j].map((v,q)=>mix(v,b[j][q],k)),c=L(1),tp=L(2),h=L(3),m=max(...c);
 U.sunCol.value.setRGB(...c);U.skyA.value.setRGB(...tp);U.skyB.value.setRGB(...h);sun.color.setRGB(c[0]/m,c[1]/m,c[2]/m);sun.intensity=m;CUR.ex=mix(a[4],b[4],k);CUR.fog=L(5);CUR.ray=mix(a[6],b[6],k);U.amb.value=mix(a[7],b[7],k);
 hemi.intensity=1;hemi.color.setRGB(...h.map((v,q)=>PI*(v*.42+tp[q]*.55+c[q]*.02)));hemi.groundColor.setRGB(...h.map((v,q)=>PI*(v*[.16,.18,.09][q]+c[q]*.014)));
 const w=ss(.5,.1,U.amb.value);U.uSh.value.set(mix(.05,.008,w),mix(.115,.022,w),mix(.078,.03,w));U.uDp.value.set(mix(.016,.002,w),mix(.055,.008,w),mix(.044,.015,w));U.uWind.value=.85+.35*sin(U.T.value*.23)+.2*sin(U.T.value*.61+1)}


/* ================= tasvir quvuri ================= */
const FX=(()=>{const fsS=new T.Scene(),fsC=new T.OrthographicCamera(-1,1,1,-1,0,1),fsQ=new T.Mesh(new T.PlaneGeometry(2,2));fsQ.frustumCulled=false;fsS.add(fsQ);const pass=(m,rt)=>{fsQ.material=m;renderer.setRenderTarget(rt);renderer.render(fsS,fsC)};
const fm=(u,f)=>new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f,depthTest:false,depthWrite:false});
const DEP='uniform sampler2D tD;uniform float cn,cf;float lz(vec2 p){float z=texture2D(tD,p).x*2.-1.;return 2.*cn*cf/(cf+cn-z*(cf-cn));}\n';
const hf={type:T.HalfFloatType,depthBuffer:false},rtS=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});rtS.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);
const rtA=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),B1=[0,1].map(()=>new T.WebGLRenderTarget(4,4,hf)),B2=[0,1].map(()=>new T.WebGLRenderTarget(4,4,hf)),RY=[0,1].map(()=>new T.WebGLRenderTarget(4,4,hf)),vec2=()=>({value:new T.Vector2()});
const dU={tD:{value:rtS.depthTexture},cn:{value:cam.near},cf:{value:cam.far}},fx=vec2();
const aoM=fm({...dU,fx,px:vec2()},DEP+`uniform vec2 fx,px;varying vec2 u;vec3 P(vec2 p){float z=lz(p);return vec3((p*2.-1.)*fx*z,-z);}
void main(){vec3 p=P(u);if(-p.z>240.||-p.z<.9){gl_FragColor=vec4(1.);return;}vec3 a=P(u+vec2(px.x,0.))-p,a2=p-P(u-vec2(px.x,0.)),b=P(u+vec2(0.,px.y))-p,b2=p-P(u-vec2(0.,px.y));a=abs(a.z)<abs(a2.z)?a:a2;b=abs(b.z)<abs(b2.z)?b:b2;vec3 n=normalize(cross(a,b));float r=1.3,o=0.,sr=min(.12,r/(-p.z)/fx.y*.5),ph=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
for(int i=0;i<AN;i++){float f=(float(i)+.6)/float(AN),an=ph+float(i)*2.4;vec3 s=P(u+vec2(cos(an)*fx.y/fx.x,sin(an))*sr*f)-p;float d=length(s);o+=max(0.,dot(s,n)/(d+.001)-.15)*smoothstep(r*1.7,0.,d);}gl_FragColor=vec4(vec3(clamp(1.-o/float(AN)*2.1,0.,1.)),1.);}`);
const brM=fm({t:{value:rtS.texture},px:vec2()},'uniform sampler2D t;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=(vec2(i%2,i/2)-.5)*px*2.;vec3 s=min(texture2D(t,u+o).rgb,vec3(14.));c+=s/(1.+.1*max(s.r,s.g));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.4,l),1.);}');
const blM=fm({t:{value:null},d:vec2()},'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.196;c+=(texture2D(t,u+d*1.41).rgb+texture2D(t,u-d*1.41).rgb)*.297;c+=(texture2D(t,u+d*3.29).rgb+texture2D(t,u-d*3.29).rgb)*.094;c+=(texture2D(t,u+d*5.2).rgb+texture2D(t,u-d*5.2).rgb)*.011;gl_FragColor=vec4(c,1.);}');
const skM=fm({...dU,t:{value:rtS.texture},sp:vec2(),as:{value:1}},DEP+'uniform sampler2D t;uniform vec2 sp;uniform float as;varying vec2 u;void main(){float z=lz(u);vec3 c=min(texture2D(t,u).rgb,vec3(3.));vec2 d=(u-sp)*vec2(as,1.);gl_FragColor=vec4(z>cf*.6?c*exp(-dot(d,d)*2.6):vec3(0.),1.);}');
const ryM=fm({t:{value:RY[0].texture},sp:vec2()},'uniform sampler2D t;uniform vec2 sp;varying vec2 u;void main(){vec2 d=(sp-u);float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));vec3 c=vec3(0.);for(int i=0;i<30;i++){float f=(float(i)+j)/30.;c+=texture2D(t,u+d*f*.85).rgb*(1.-f*.55);}gl_FragColor=vec4(c/30.,1.);}');
const fnM=fm({...dU,t:{value:rtS.texture},tA:{value:rtA.texture},b1:{value:B1[0].texture},b2:{value:B2[0].texture},ry:{value:RY[1].texture},ra:{value:0},px:vec2(),fx,ex:{value:1},tm:U.uTime,cw:{value:new T.Matrix3()},cp:{value:V3()},fg:vec2(),uHor:U.uHor,uTop:U.uTop,uSunC:U.uSunC,uSunD:U.uSunD,uNoi:U.uNoi,bk:{value:0}},DEP+`uniform sampler2D t,tA,b1,b2,ry,uNoi;uniform vec2 px,fx,fg;uniform float ex,tm,ra,bk;uniform mat3 cw;uniform vec3 cp,uHor,uTop,uSunC,uSunD;varying vec2 u;
vec3 aces(vec3 x){x*=.92;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float ao(vec2 p,float z){float s=0.,w=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){if(EK==1&&i*i+j*j==2)continue;vec2 q=p+vec2(i,j)*px*2.;float k=1./(.02+abs(lz(q)-z));s+=texture2D(tA,q).r*k;w+=k;}return s/w;}
void main(){float z=lz(u);vec3 c=min(texture2D(t,u).rgb,vec3(20.));vec3 rd=cw*vec3((u*2.-1.)*fx,-1.);float L=length(rd),D=z*L;rd/=L;
 if(z<240.)c*=mix(vec3(1.),mix(vec3(.2,.19,.13),vec3(1.),ao(u,z)),smoothstep(240.,150.,z));
 float sk=step(cf*.6,z),dd=min(D,900.)*(1.-.0*sk);float su=pow(max(0.,dot(rd,uSunD)),5.);vec3 fc=uHor*.62+uTop*.16+uSunC*(.01+.05*su);
 float k=.16,dy=rd.y*k,b=abs(dy)<1e-4?dd:(1.-exp(-min(dy*dd,60.)))/dy;b=dy<0.?(1.-exp(clamp(-dy*dd,-60.,8.)))/dy:b;float low=fg.y*exp(-max(0.,cp.y)*k)*max(0.,b)*.5;low*=.6+.8*texture2D(uNoi,(cp+rd*min(D,40.)).xz*.012+tm*.004).r;
 float f=1.-exp(-(dd*fg.x+min(low,2.2)));f=mix(f,smoothstep(.16,-.02,rd.y)*.45,sk);f=max(f,smoothstep(.012,-.02,rd.y)*sk);f=max(f,smoothstep(760.,1560.,D)*(1.-sk));c=mix(c,fc,clamp(f,0.,1.));
 c+=texture2D(ry,u).rgb*ra+texture2D(b1,u).rgb*.13+texture2D(b2,u).rgb*.17;c=aces(c*ex);
 float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.2);c*=1.-.3*pow(length((u-.5)*vec2(.95,1.)),2.4)*1.6;
 float lid=abs(u.y-.5+.05*(u.x-.5)*(u.x-.5));c*=1.-smoothstep(.56*(1.-bk)-.02,.56*(1.-bk)+.10,lid)*step(.001,bk);
 c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+fract(tm)*91.,vec2(12.98,78.23)))*43758.5)-.5)*.013;gl_FragColor=vec4(c,1.);}`);
const blur=(B,k)=>{for(let i=0;i<k;i++){blM.uniforms.t.value=B[0].texture;blM.uniforms.d.value.set(1/B[0].width,0);pass(blM,B[1]);blM.uniforms.t.value=B[1].texture;blM.uniforms.d.value.set(0,1/B[0].height);pass(blM,B[0])}};
aoM.defines={AN:10};fnM.defines={EK:0};const sc=V3();
return{near(v){dU.cn.value=v},eco(q){const n=q>3?2:4;if(rtS.samples!==n){rtS.samples=n;rtS.dispose()}const k=q>3?6:10;if(aoM.defines.AN!==k){aoM.defines.AN=k;aoM.needsUpdate=true}const e=q>3?1:0;if(fnM.defines.EK!==e){fnM.defines.EK=e;fnM.needsUpdate=true}},size(w,h){rtS.setSize(w,h);rtA.setSize(w>>1,h>>1);[...B1,...RY].forEach(b=>b.setSize(max(1,w>>2),max(1,h>>2)));B2.forEach(b=>b.setSize(max(1,w>>4),max(1,h>>4)));aoM.uniforms.px.value.set(1/w,1/h);brM.uniforms.px.value.set(2/w,2/h);fnM.uniforms.px.value.set(1/w,1/h);skM.uniforms.as.value=w/h},
draw(){const f=Math.tan(cam.fov*PI/360);fx.value.set(f*cam.aspect,f);renderer.setRenderTarget(rtS);renderer.render(scene,cam);pass(aoM,rtA);pass(brM,B1[0]);blur(B1,2);blM.uniforms.t.value=B1[0].texture;blM.uniforms.d.value.set(0,0);pass(blM,B2[0]);blur(B2,3);
 const s=U.sunDir.value;cam.getWorldDirection(sc);const fac=sc.dot(s);let ra=0;if(fac>.05&&CUR.ray>.02){sc.copy(s).multiplyScalar(400).add(cam.position).project(cam);skM.uniforms.sp.value.set(sc.x*.5+.5,sc.y*.5+.5);ryM.uniforms.sp.value.copy(skM.uniforms.sp.value);pass(skM,RY[0]);pass(ryM,RY[1]);ra=CUR.ray*ss(.05,.6,fac)}
 const u=fnM.uniforms;u.ra.value=ra;u.ex.value=CUR.ex;u.cp.value.copy(cam.position);u.cw.value.setFromMatrix4(cam.matrixWorld);u.fg.value.set(...CUR.fog);pass(fnM,null);
 /* yozuvlar tuman va nurdan keyin chiziladi */const lm=cam.layers.mask,ac=renderer.autoClear,su=renderer.shadowMap.needsUpdate;cam.layers.set(5);renderer.autoClear=false;renderer.shadowMap.needsUpdate=false;const tm=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;renderer.render(scene,cam);renderer.toneMapping=tm;renderer.autoClear=ac;renderer.shadowMap.needsUpdate=su;cam.layers.mask=lm}}})();

return{LK,leafTex,leafMat,leafPine,leafBlos,leafBut,leafDepB,leafDepth,woodMat,terrMat,terrDepth,rockMat,skyM,waterMat,propMat,plantMat,plantDepth,loft,tree,Cards,Plant,Flock,stone,rng,meadow,grassQ,dayLight,FX,CUR,vn,fbm,merge,im4,setWraps,PAL,seed:n=>{rnd=rng(n)}}})();

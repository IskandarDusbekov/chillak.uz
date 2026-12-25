// Orolning tug'ilishi: "Uyg'ongan orol"ning o'zi, 1.6 barobar katta va tog'lari baland.
'use strict';
const OR=(()=>{const PI=Math.PI,{sin,cos,abs,min,max,hypot,floor,sqrt,exp}=Math,phone=false,V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=clamp,ss=sm,mix=lerp,vn=NAT.vn,fbm=NAT.fbm;
const dIsl=(x,z)=>142-hypot(x,z)+(fbm(x*.022+9,z*.022)-.5)*34;
const A0=1.044,R0=(()=>{let q=175;while(dIsl(cos(A0)*q,sin(A0)*q)<0)q-=.1;return q})(),shoreAt=(d,t=0)=>[cos(A0)*(R0+d)-sin(A0)*t,sin(A0)*(R0+d)+cos(A0)*t];
const curve=(P,c)=>new THREE.CatmullRomCurve3(P.map(p=>V3(p[0],0,p[1])),c);
const LAKE=[-25,5,38,28],FALL=[52,-58],FU=[.447,-.894],TOP=13.6,POOL=4.2;
const dLake=(x,z)=>(1-hypot((x-LAKE[0])/LAKE[2],(z-LAKE[1])/LAKE[3]))*30+(fbm(x*.07,z*.07)-.5)*13;
const low=curve([[53,-60],[47,-50],[40,-42],[38,-32],[28,-24],[24,-14],[14,-8],[4,-3],[-5,2]]);
const upp=curve([38,28,18,9,4.4].map((d,i)=>[FALL[0]+FU[0]*d+[0,3,-2,.5,0][i],FALL[1]+FU[1]*d+[0,1,-1,0,0][i]]));
const lowLvl=u=>{const k=cl(u/.82)*6,f=k-floor(k);return max(.015,POOL*(1-(floor(k)+ss(.72,1,f))/6))},lowW=u=>mix(5,1.75,ss(.02,.12,u))+ss(.8,1,u)*1.2;
const strips=[{c:low,lv:lowLvl,w:lowW,n:260},{c:upp,lv:u=>TOP+.35*(1-u),w:()=>1.9,n:70}];
for(const s of strips){s.p=s.c.getSpacedPoints(s.n);s.bb=new THREE.Box3().setFromPoints(s.p).expandByScalar(16)}
const walkC=curve([[30,50],[12,46],[-12,45],[-42,44],[-68,28],[-77,0],[-64,-27],[-36,-37],[-8,-36],[14,-34],[23,-30],[34,-19],[46,-8],[50,10],[43,33]],true),WP=walkC.getSpacedPoints(260);
const spur=curve([[14,-34],[26,-41],[36,-51],[43,-57]]),SP=spur.getSpacedPoints(40);
const bch=curve([shoreAt(-9),shoreAt(-22,4),shoreAt(-42,-5),shoreAt(-62,3),[43,33]]),BP=bch.getSpacedPoints(90);
function near(P,x,z){let b=1e9,k=0;for(let i=0;i<P.length;i++){const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<b){b=d;k=i}}return[sqrt(b),k]}
/* [balandlik, suvdan balandlik] */
function shape(x,z){
 const n=fbm(x/58+3,z/58),s=(fbm(x*.09,z*.09)-.5)*1.1;let h=.75+6*ss(.25,.85,n)+s*ss(.2,.6,n);
 const di=dIsl(x,z),dl=dLake(x,z);h+=10*ss(.48,.78,fbm(x/64+20,z/64+3))*ss(24,62,di)*ss(16,46,-dl);
h=dl<0?mix(-dl*.085,h,ss(3,26,-dl)):-min(3.4,dl*.17);
 const dx=x-FALL[0],dz=z-FALL[1],p=dx*FU[0]+dz*FU[1],q=-dx*FU[1]+dz*FU[0];
 if(p>-4&&p<80&&abs(q)<42){const fr=3.4+(fbm(x*.16,z*.16)-.5)*6*ss(2.5,8,abs(q))+q*q*.006,m=ss(0,2.7,p-fr)*ss(38,13,abs(q))*ss(78,46,p);h=mix(h,TOP+.7+(fbm(x*.12,z*.12)-.3)*2.2,m)}
 h=di<0?-min(7,-di*.095):mix(di*.078,h,ss(9,27,di));
 let wc=h,su=-1;
 for(const st of strips){if(x<st.bb.min.x||x>st.bb.max.x||z<st.bb.min.z||z>st.bb.max.z)continue;const[d,i]=near(st.p,x,z);if(d>15)continue;const u=i/st.n,L=st.lv(u),w=st.w(u);
  if(st===strips[1]&&p<4.2)continue;if(st===strips[0]&&p>4.6)continue;
  const deep=st===strips[0]&&u<.08?1.15:.5,bed=L-deep*ss(w+.35,w*.35,d);
  if(dl>0)h=min(h,d<w?bed:h);else{const bank=d<w+.2?bed+max(0,d-w)*.4:L+min((d-w)*.32,.75);h=mix(bank,h,ss(w+1.2,w+11,d))}
  if(d<w+4&&dl<1){wc=h-L;if(st===strips[0]&&dl<=0)su=d<w+.4?u:-1-u}else wc=max(wc,h-.0)}
 if(dl>0)wc=h;else if(wc===undefined)wc=h;
 return[h,min(wc,h),su]}

const K=1.6,VC=[14,97];
const ridge=(x,z)=>{let a=0,s=1,f=.021;for(let i=0;i<4;i++){a+=(1-abs(vn(x*f+i*17,z*f)*2-1))*s;s*=.5;f*=2.1}return a/1.875};
/* eski va yangi tog'lar: yangisi 100 metrdan baland */
const P0=[[22,-104,30,46],[104,-54,26,40],[-62,-84,24,26],[112,-14,18,20]],P1=[[24,-100,50,122],[100,-56,46,100],[-62,-86,42,84],[112,-4,30,56],[-108,-22,30,58]];
function mount(x,z,neu){const u=x/K,v=z/K,di=dIsl(u,v);if(di<=0)return 0;let m=0;for(const[a,b,r,t]of neu?P1:P0){const d=hypot(u-a,v-b)/r;if(d<1)m=neu?m+t*(1-d)**1.25*(1-ss(.8,1,d)):max(m,t*(1-d*d)**1.5)}if(!m)return 0;const e=near(strips[1].p,u,v)[0],e2=near(strips[0].p,u,v)[0],kp=ss(5,neu?24:17,min(e,e2))*ss(4,neu?26:20,di)*(neu?ss(2,16,-dLake(u,v)):1);return m*(neu?.62+.5*ridge(x*.62,z*.62)**2:ridge(x,z)**2*1.35-.12)*kp}
function make(){
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i-HF,z=j-HF,u=x/K,v=z/K,k=j*N+i,q=shape(u,v);let h=q[0]*1.45,wl=null;
  if(q[2]>=0)wl=(q[0]-q[1])*1.45;
  /* tog'lar */
  h+=mount(x,z,true);
  /* qishloq uchun tekis joy */
  const dv=hypot((x-VC[0])/62,(z-VC[1])/42);if(dv<1.5&&q[2]===-1&&dLake(u,v)<-3)h=mix(max(1.7,mix(2.1,h,.12)),h,ss(.75,1.5,dv));
  H[k]=h;if(wl!==null&&wl>h)W[k]=wl-h;if(h<0){W[k]=max(W[k],-h);if(dIsl(u,v)<6||dLake(u,v)>-6)SRC[k]=0}}
 /* daryo boshi: buloq */const s=strips[1].p,e=s[s.length-1],ex=e.x*K,ez=e.z*K;
 for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){if(hypot(a,b)>3)continue;const k=id(ex+a,ez+b);H[k]=min(H[k],strips[1].lv(1)*1.45-.7);SRC[k]=strips[1].lv(1)*1.45+.1}
 for(let k=0;k<NN;k++)if(SRC[k]===0&&H[k]<0)W[k]=-H[k]}
return{make,mount,VC,fbm,dIsl:(x,z)=>dIsl(x/K,z/K),dLake:(x,z)=>dLake(x/K,z/K)}})();

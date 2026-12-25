// O'yin: boshqaruv, qo'shnilar, to'g'on, qazish, hosil, motor, ovoz.
'use strict';
const DAYLEN=300,NIGHT=110, NAMES=['Karim bobo','Sobir aka','Olim aka','Zulfiya opa','Botir'];NAMES[ME]='Siz';
const UPG={
 yer:{n:"Yer qo'shish",d:["Bog'ingiz 14x12 katakka kengayadi","Bog'ingiz 17x17 katakka kengayadi","Butun yer sizniki bo'ladi: 17x27, haqiqiy katta bog'"],p:[90,240,520]},
 ketmon:{n:'Ketmon',d:["O'tkir ketmon: ikki barobar tez qaziydi va buzadi",'Usta ketmoni: bitta zarb kifoya'],p:[70,220]},
 temir:{n:'Temir damba',d:["G'ildirakli darvoza. Ko'tarib tushirib, suvni xohlagancha ochasiz"],p:[140]},
 savat:{n:'Savat',d:["48 ta meva sig'adi","100 ta meva sig'adi"],p:[50,160]},
 etik:{n:'Yengil etik',d:['Tezroq yugurasiz, suvda sekinlashmaysiz'],p:[90]},
 it:{n:'Olapar',d:["To'g'onni qo'riqlaydigan it, kelganni haydaydi"],p:[180]},
 kquvur:{n:"Ko'l quvuri",d:["Ko'ldan bog'ingizgacha yurib o'zingiz tortasiz. Tok yemaydi, suvi doimiy"],p:[240]},
 chiqish:{n:"Ortiqcha suv yo'li",d:["Bog' to'ysa, suv ariqqa qaytadi, pastdagi qo'shnilar xursand bo'ladi"],p:[80]},
 quvur:{n:'Yashirin quvur',d:["Ariqning xohlagan joyidan bog'ingizga suv buradi. Qo'shni topib qolmasin"],p:[110]},
 chigir:{n:'Charxpalak',d:["Parraklari ariqdan suv ko'tarib, bog'ga to'xtovsiz quyadi"],p:[260]},
 arava:{n:'Eshak arava',d:["Bo'zcha meva va sharbatni yo'l bo'yidagi qutiga o'zi tashiydi. Tosh yo'lda tez, yo'lsiz sekin"],p:[380]},
 ishchi:{n:'Ishchi yollash',d:['Anvar meva terib, qutiga tashiydi. Kuniga 25 tanga maosh','Ikkinchi ishchi: Sherzod. Kuniga 25 tanga maosh'],p:[40,70]},
 robot:{n:'Terimchi robot',d:['Kechasi ham teradi. Tok sarflaydi, maosh so\'ramaydi','Ikkinchi robot: birinchisiga do\'st'],p:[620,820]},
 motor:{n:'Motor nasos',d:["Quduqdan kuchli suv. Tok puli kun oxirida to'lanadi, suvini qo'shnilarga sotsa bo'ladi"],p:[420]}};
const S={coins:40,day:1,t:0,up:{},score:[0,0,0,0,0],basket:[],tut:0,motorOn:false,wins:0,bill:0,debt:0,mood:[50,50,0,50,50],plug:[0,0,0,0,0],pipe:-1,fin:[],jn:0,jv:0,cj:[0,0],box:{f:[],n:0,v:0},lp:{st:0,pts:[]},tank:0,valve:2,cart:{f:[],n:0,v:0}};
for(const k in UPG)S.up[k]=0;
let mode='intro',timeScale=1,shake=0,muted=false,slow=0,tool='dig';
/* telefon tik tursa ham sahna yonlama chiziladi */
let VW=1,VH=1,ROT=false;const APP=$('app');
function fit(){const w=window.innerWidth,h=window.innerHeight;ROT=h>w&&matchMedia('(pointer:coarse)').matches;VW=ROT?h:w;VH=ROT?w:h;APP.style.width=VW+'px';APP.style.height=VH+'px';APP.style.transform=ROT?`translateX(${w}px) rotate(90deg)`:'';APP.classList.toggle('land',VW>VH);$('turn').classList.toggle('hide',!ROT)}
const ptX=e=>ROT?e.clientY:e.clientX,ptY=e=>ROT?window.innerWidth-e.clientX:e.clientY;
const KEY='ariq-v2';
function save(){try{localStorage.setItem(KEY,JSON.stringify({...S,...dostSaqla(),trees:TREES[ME].map(t=>[t.c,t.r,t.kind,+t.grow.toFixed(2),+t.crop.toFixed(2),+t.moist.toFixed(2)]),dug:Array.from(DUG[ME],(v,i)=>v>.5?(POOL[ME][i]?2:1):0).join(''),dec:DEC.map(d=>[d.t,d.c,d.r]),dams:ESKI?ESKI.dams:DAM.map(d=>+d.c.toFixed(2))}))}catch(e){}}
/* Do'stlar qishlog'ida bog' boshqa hovliga ko'chadi. Qo'shnilar bilan bog'liq narsalar va quvur joyi o'z qishlog'ida asl holicha qoladi */
let ESKI=null;const lpKoch=(p,a,b)=>p.map(([x,z])=>[+(LP.x+(x-LP.x)*(b-LP.x)/(a-LP.x)).toFixed(2),z]),MFX=g=>JX[g]+3.6;
function dostYukla(s){if(!DOST)return s;const b=s||{};ESKI={plug:b.plug||[0,0,0,0,0],mood:b.mood||[50,50,0,50,50],score:b.score||[0,0,0,0,0],dams:b.dams||[0,1,0,0,0],pipe:b.pipe??-1,t:b.t||0,ended:b.ended||0};if(!s)return s;s.plug=[0,0,0,0,0];s.mood=[60,60,60,60,60];s.score=[0,0,0,0,0];s.dams=[0,0,0,0,0];s.pipe=-1;s.t=0;s.ended=0;if(s.lp&&s.lp.st===2)s.lp={st:2,pts:lpKoch(s.lp.pts,MFX(2),MFX(ME))};else s.lp={st:0,pts:[]};return s}
const dostSaqla=()=>ESKI?{...ESKI,lp:S.lp.st===2?{st:2,pts:lpKoch(S.lp.pts,MFX(ME),MFX(2))}:{st:0,pts:[]}}:{};
function load(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
const pw=()=>[1,2,4][S.up.ketmon];

/* ---------- bog'lar ---------- */
const owned=(g,c,r)=>c>=0&&r>=0&&c<LEV[LVL[g]][0]&&r<LEV[LVL[g]][1];
const FEN=GX.map(()=>null);
function fence(g){if(FEN[g]){scene.remove(FEN[g].m);FEN[g].m.geometry.dispose();for(const s of FEN[g].s)solids.splice(solids.indexOf(s),1)}
 const[C0,R0]=LEV[LVL[g]],x1=GX[g]-13.6+C0*CS+.25,z1=GZ+R0*CS+.25,b=new Bld(),n0=solids.length;
 const run=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.round(L/.32),h=Math.abs(bx-ax)>.1;for(let i=0;i<=n;i++){const t=i/n,x=lerp(ax,bx,t),z=lerp(az,bz,t),k=i%6===0;b.add(BOX,k?0x7b5530:[0xb48a5a,0xa67c4e,0xc09a68][i%3],x,k?.5:.42+noise(i,g)*.08,z,h?.12:.06,k?1.15:.85,h?.06:.12)}for(const y of[.28,.66])b.add(BOX,0x94703f,(ax+bx)/2,y,(az+bz)/2,h?L:.05,.07,h?.05:L);solid((ax+bx)/2,(az+bz)/2,h?L:.3,h?.3:L)};
 if(C0<17)run(x1,4.9,x1,Math.min(z1,50));if(R0<27)run(GX[g]-15.6,z1,C0<17?x1:GX[g]+15.6,z1);
 FEN[g]={m:b.p.length?b.mesh():new THREE.Group(),s:solids.slice(n0)}}
function repaint(g){for(const p of PATCH)if(p.x0<GX[g]+16&&p.x0+20>GX[g]-16)fillPatch(p,0,p.nx,Math.round((4-p.z0)/FS),p.nz);hTex.needsUpdate=true}
function botGarden(g,lv){LVL[g]=lv;const[C0,R0]=LEV[lv];TREES[g].length=0;DUG[g].fill(0);GW[g].fill(0);for(let r=0;r<R0-1;r++)DUG[g][r*GN+1]=1;let n=0;const mx=[6,12,20,24][lv];
 for(let b=1;b<R0-1;b+=4){let far=1;for(let c=3;c<C0-1&&n<mx;c+=2)for(const r of[b-1,b+1])if(n<mx){mkTree(g,c,r,n%3===2?1:lv>1&&n%4===1?2:0,{grow:1,crop:rnd()*.6,moist:.6+rnd()*.4});n++;far=c}for(let c=2;c<=far;c++)DUG[g][b*GN+c]=1}
 TI[g].t.count=TI[g].c.count=TREES[g].length;TI[g].f.count=TREES[g].length*NF}
function dig(c,r,v,p=0){const i=r*GN+c,o=DUG[ME][i];DUG[ME][i]=clamp(v);roadD=true;POOL[ME][i]=v>0&&p?1:0;redig(cellX(ME,c),cellZ(r));if(v<=0)GW[ME][i]=0;return o}

/* ---------- to'g'onlar ---------- */
const mudG=(()=>{const b=new Bld();for(let k=0;k<17;k++){const z=-2.05+k*.256,h=1.2-Math.abs(z)*.3;b.add(ICO,[0x7f5a39,0x6d4c30,0x8d6846][k%3],rr(-.12,.12),h*.42,z,1.15,h*1.2,.72,rnd()*3,rnd()*3,0,.35);if(k%2)b.add(ICO,0x7a5636,.45,h*.2,z,.7,h*.7,.6,rnd(),rnd(),0,.35)}
 for(let k=0;k<7;k++)b.add(CYL,0x9a6b3f,-.55+rr(-.05,.05),.65,-1.8+k*.6,.11,1.5,.11,rr(-.1,.1),0,rr(-.12,.12));for(let k=0;k<3;k++)b.add(BOX,k%2?0xb08050:0x9a6b3f,-.64,.35+k*.32,0,.07,.26,4,rr(-.03,.03));for(let k=0;k<14;k++)b.add(CONE,0x6f8f35,rr(-.3,.4),1.06-Math.abs(k*.28-1.85)*.24,-1.85+k*.28,.06,.34,.06,rr(-.4,.4),0,rr(-.4,.4));return b.geo()})();
const DAM=GX.map((g,i)=>{const c=FUR[i].j+1,q=cells[c],m=new THREE.Mesh(mudG,PROP);m.castShadow=m.receiveShadow=true;const G=new THREE.Group();G.position.set(q.x+.35,-1.02,q.z);G.rotation.y=-Math.atan2(q.tz,q.tx);G.add(m);scene.add(G);return{g:i,x:q.x+.35,z:q.z,cell:c,c:0,dir:1,bump:0,jet:0,mud:m,G}});
const gate=(()=>{const G=DAM[ME].G,f=new Bld();for(const s of[-1,1]){f.add(BOX,0xa9a294,0,.75,s*2.15,1,1.9,.55,0,0,0,.05);f.add(BOX,0x3d5a66,0,1.75,s*1.75,.16,2.3,.16)}f.add(BOX,0x3d5a66,0,2.9,0,.26,.18,3.8);f.add(CYL,0x8a949a,0,2.75,0,.08,1.2,.08);const fr=f.mesh(G);
 const p=new Bld();p.add(BOX,0x2f7f93,0,.55,0,.1,1.15,3.4);for(let k=0;k<5;k++)p.add(BOX,0x25697a,.08,.55,-1.4+k*.7,.07,1.15,.1);p.add(BOX,0xf1c04b,.08,1.06,0,.09,.1,3.4);const pl=p.mesh(G);
 const w=new Bld();w.add(new THREE.TorusGeometry(.42,.045,8,22),0xd8432b,0,0,0,1,1,1,Math.PI/2);for(let k=0;k<3;k++)w.add(BOX,0xd8432b,0,0,0,.84,.05,.06,0,k*Math.PI/3,0);w.add(CYL,0x8a949a,0,0,0,.12,.14,.12);const wh=w.mesh(G);wh.position.set(0,3.2,0);return{fr,pl,wh}})();
const isIron=d=>d.g===ME&&S.up.temir;
function setDam(d){BLK[d.cell]=d.c;const ir=isIron(d);d.mud.visible=!ir&&d.c>0;const y=.3+.7*d.c;d.mud.scale.set(1,y*(1+d.bump),1);if(d.g===ME){gate.fr.visible=gate.pl.visible=gate.wh.visible=!!ir;gate.pl.position.y=(1-d.c)*1.35;gate.wh.rotation.y=d.c*9}}
function hitDam(d,dir,p,by){const y=-.15,was=d.c;d.c=clamp(d.c+dir*.25*p);if(by===ME)d.dir=dir;
  if(dir>0){chunks(d.x,y+.4,d.z,4,1);snd.dig(d,.8);if(d.c>=1&&by===ME)snd.pat()}
  else{chunks(d.x,y+.2,d.z,isIron(d)?0:7,2.2,1);splash(d.x,y,d.z,12,2);isIron(d)?snd.clank(d):snd.dig(d,1);if(d.c<=0&&was>0)burst(d,by)}
  d.bump=.16;setDam(d)}
function burst(d,by){const lv=clamp(W[d.cell]*1.1),n=near(d);if(!isIron(d))chunks(d.x,-.1,d.z,20,3.4,2.5);d.jet=3;if(lv>.12)snd.surge(d,1);
  if(by===ME){splash(d.x,-.1,d.z,80,4.4,.2);if(lv>.12){shake=.5;timeScale=.4;slow=.4;toast(d.g===ME?"Suv qo'shnilarga ketdi":'Suv ketdi!');buzz([30,30,80]);if(d.g<ME&&n<5)P.wash=.4}else buzz(25)}
  else if(n<20)splash(d.x,-.1,d.z,30,3,.16)}

/* ---------- ovoz ---------- */
let AC=null,wG,mst;const near=o=>Math.hypot(P.x-o.x,P.z-o.z);
const snd={
 init(){if(AC)return;try{AC=new(window.AudioContext||webkitAudioContext)();mst=AC.createGain();mst.gain.value=muted?0:.85;const cp=AC.createDynamicsCompressor();mst.connect(cp).connect(AC.destination);
  const b=AC.createBuffer(2,AC.sampleRate*4,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){l=l*.985+(Math.random()*2-1)*.015;d[i]=l*9}for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[d.length-4000+i]*(1-k)}}snd.nb=b;
  const wb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),q=wb.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;snd.wb=wb;
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=3.9;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=460;wG=AC.createGain();wG.gain.value=0;s.connect(f).connect(wG).connect(mst);s.start()}catch(e){AC=null}},
 vol:o=>clamp(1-near(o)/28),
 noise(ty,f0,f1,d,v,soft){if(!AC||v<.001)return;const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=soft?snd.nb:snd.wb;s.loop=true;f.type=ty;f.Q.value=.6;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.12,d*.15));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(mst);s.start(t,Math.random()*.9);s.stop(t+d)},
 tone(f,d,v,ty='triangle',f2,del=0){if(!AC||v<.0005)return;const t=AC.currentTime+del,o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(mst);o.start(t);o.stop(t+d+.02)},
 drop(v){const f=RR(380,950);snd.tone(f,RR(.05,.11),v,'sine',f*RR(1.25,1.8))},
 dig(o,k){const v=snd.vol(o)*k;if(v<.03)return;snd.tone(125,.13,.42*v,'sine',52);snd.noise('bandpass',1500,500,.1,.16*v);snd.noise('lowpass',700,200,.22,.5*v,1)},
 clank(o){const v=snd.vol(o);for(const f of[523,1170,1830])snd.tone(f*RR(.97,1.03),.18,.05*v,'square',f*.98)},
 surge(o,k){const v=snd.vol(o)*k;if(v<.03)return;snd.tone(68,.8,.4*v,'sine',36);snd.noise('lowpass',300,1100,.7,1.2*v,1);snd.noise('lowpass',800,240,3,.8*v,1);for(let i=0;i<14;i++)setTimeout(()=>snd.drop(.05*v),i*70)},
 plop(k=1){snd.noise('lowpass',900,250,.35,.75*k,1);snd.tone(260,.14,.16*k,'sine',90);for(let i=0;i<4;i++)setTimeout(()=>snd.drop(.05*k),60+i*50)},
 step(s){if(s==='wood')snd.tone(RR(150,190),.07,.13,'sine',90),snd.noise('bandpass',700,400,.05,.05);else if(s==='water'){snd.noise('lowpass',1000,350,.2,.38,1);snd.drop(.045);setTimeout(()=>snd.drop(.03),60)}else if(s==='grass')snd.noise('bandpass',RR(2300,3000),1500,.09,.03),snd.tone(95,.05,.05,'sine',60);else snd.noise('lowpass',900,300,.08,.28,1),snd.tone(105,.05,.07,'sine',60)},
 rustle(){snd.noise('bandpass',3600,2200,.28,.045);setTimeout(()=>snd.noise('bandpass',3000,2400,.2,.03),130)},
 pat(){snd.tone(392,.12,.15);snd.tone(523,.2,.15,'triangle',0,.09)},
 pick(i){const s=[0,2,4,7,9,12,14,16],f=440*2**(s[i%8]/12);snd.tone(f,.14,.16,'sine',f*1.03);snd.tone(f*3,.05,.03,'sine');snd.tone(150,.05,.1,'sine',80,.05)},
 coin(){snd.tone(1047,.1,.09,'sine');snd.tone(1568,.3,.09,'sine',0,.07);snd.tone(3136,.2,.02,'sine',0,.07)},
 bird(){const b=RR(2300,3600),n=2+Math.random()*4|0;for(let i=0;i<n;i++)snd.tone(b*RR(.9,1.15),.09,.02,'sine',b*RR(1.1,1.4),i*.12)},
 talk(g){const f=[150,185,0,320,245][g]||200,n=4+Math.random()*4|0;for(let i=0;i<n;i++)snd.tone(f*RR(.85,1.3),.07,.055,'triangle',f*RR(.8,1.35),i*.085)},
 bray(v=1){for(let i=0;i<3;i++){snd.tone(520,.2,.05*v,'sawtooth',640,i*.5);snd.tone(270,.24,.06*v,'sawtooth',210,i*.5+.21)}},
 horn(v){if(v<.02)return;for(const d of[0,.22]){snd.tone(392,.16,.07*v,'sawtooth',0,d);snd.tone(494,.16,.06*v,'sawtooth',0,d)}},
 cricket(){const f=RR(3900,4500),v=RR(.004,.011);for(let i=0;i<4;i++)snd.tone(f,.035,v,'sine',f*1.02,i*.055)},
 frog(){const f=RR(150,210);for(let i=0;i<2;i++)snd.tone(f,.16,.035,'sawtooth',f*.8,i*.24)},
 cluck(v){for(let i=0;i<3;i++)snd.tone(520,.05,.03*v,'triangle',380,i*.13)},
 bark(){snd.tone(420,.12,.16,'sawtooth',210);snd.tone(400,.12,.16,'sawtooth',190,.2)},
 pluck(f,del,v){snd.tone(f,.9,v,'triangle',0,del);snd.tone(f*2.003,.4,v*.3,'sawtooth',0,del)}};
let mT=3,mn=3;const SC=[0,2,3,5,7,8,10,12];
function music(dt){mT-=dt;if(mT<0&&AC){mT=RR(4,8);const n=3+Math.random()*4|0;let d=0;for(let i=0;i<n;i++){mn=clamp(mn+(Math.random()*5|0)-2,0,7);const f=196*2**(SC[mn]/12);snd.pluck(f,d,.04);if(Math.random()<.3)snd.pluck(f,d+.1,.025);d+=[.2,.2,.4,.6][Math.random()*4|0]}}}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}

/* ---------- interfeys ---------- */
/* Xabar va vazifa bitta joyda turadi: xabar chiqsa vazifa yashirinadi. Ustma-ust kelgan xabarlar navbat kutadi */
let tT=0,tM=0;const tQ=[];
function toast(t,s=2){if(tT>0&&U.T.value-tM<.9&&t!==$('toast').textContent){if(tQ.length<2)tQ.push([t,s]);return}const e=$('toast');e.textContent=t;$('hud').classList.add('xabar');e.classList.add('on');tT=s;tM=U.T.value}
function toastOff(){const q=tQ.shift();if(q){tT=0;toast(...q);return}$('toast').classList.remove('on');$('hud').classList.remove('xabar')}
/* Kichik ekranda vazifa 7 soniyadan keyin tugmachaga yig'iladi, bosilsa yana ochiladi */
let gT=0;$('goal').onclick=()=>{gT=0;$('goal').classList.remove('yig')};
const sv=new V3(),sv2=new V3();
function toScr(x,y,z){sv.set(x,y,z).project(cam);return[(sv.x+1)/2*VW,(1-sv.y)/2*VH,sv.z<1]}
function pop(t,x,y,z){const[a,b,v]=toScr(x,y,z);if(!v)return;const e=document.createElement('div');e.className='pop';e.textContent=t;e.style.left=clamp(a,40,VW-40)+'px';e.style.top=clamp(b,90,VH)+'px';$('hud').append(e);setTimeout(()=>e.remove(),1000)}
function coin(n,o){S.coins+=n;pop('+'+n,o.x,1.8,o.z);snd.coin()}
const cap=()=>[24,48,100][S.up.savat];let hudT=0;
function hud(){const nt=S.t>=DAYLEN&&S.ended,l=Math.max(0,Math.ceil((nt?DAYLEN+NIGHT:DAYLEN)-S.t));$('day').textContent=nt?'Tun':S.day+'-kun';$('clock').textContent=(l/60|0)+':'+String(l%60).padStart(2,'0');$('coins').textContent=S.coins;$('bask').textContent=S.basket.length+'/'+cap();$('tok').classList.toggle('hide',!S.up.motor&&S.bill+S.debt<.5);$('tokv').textContent=Math.ceil(S.bill+S.debt);$('suv').classList.toggle('hide',!TNK);$('suvv').textContent=Math.round(S.tank/CAPT*100)+'%';
 const r=[0,1,2,3,4].sort((a,b)=>S.score[b]-S.score[a]||a-b);$('rank').innerHTML=r.map(i=>`<div class="${i===ME?'me':''}" title="${NAMES[i]}"><i style="background:${GCOL[i]}"></i>${i===ME?'Siz ':''}<b>${S.score[i]}</b></div>`).join('')}

/* ---------- o'yinchi ---------- */
const P={x:GX[ME]-3.4,z:zc(GX[ME]-3.4)+.6-zc(-3.4),y:0,vy:0,face:-Math.PI/2,sp:0,sw:-1,sit:false,ride:null,wash:0,inT:0};
P.o=person({shirt:0xf6f2e6,pants:0x2f5480,hat:0x18342f,belt:0xd8432b,basket:1});
const tube=(()=>{const b=new Bld();b.add(new THREE.TorusGeometry(.62,.25,12,28),0x23272b,0,0,0,1,1,1,Math.PI/2);b.add(new THREE.TorusGeometry(.62,.256,12,4,.5),0xd8432b,0,0,0,1,1,1,Math.PI/2);b.add(new THREE.TorusGeometry(.62,.256,12,4,.5),0xf1c04b,0,0,0,1,1,1,Math.PI/2,0,2.2);b.add(CYL,0xc9a24a,.42,.1,0,.05,.2,.05);const m=b.mesh();m.visible=false;return m})();
let yaw=.35,pitch=.36,lookT=0;const look={id:null};
const keys={},joy={x:0,y:0,id:null};let holding=0,actHit=null,sec=false;
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=1;if(mode!=='play')return;if(e.code==='KeyT'){setView(!topOn);return}if(e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)){e.preventDefault();undo();return}if(topOn)return;if(e.code==='KeyE'||e.code==='Enter'){holding=1;tap(false)}if(e.code==='KeyQ'){holding=1;tap(true)}if(e.code==='Space')jump();const n={Digit1:'dig',Digit2:'plant',Digit3:'fill'}[e.code];if(n)setTool(n)});
addEventListener('keyup',e=>{keys[e.code]=0;if(/^(KeyE|KeyQ|Enter)$/.test(e.code))holding=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;holding=0;joy.x=joy.y=0});
const stick=$('stick');
function resetStick(){joy.x=joy.y=0;joy.id=null;stick.style.left='88px';stick.style.top=(VH-92)+'px';stick.style.bottom='auto';stick.firstElementChild.style.transform=''}
cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const X=ptX(e),Y=ptY(e);if(topOn)return topDown(e,X,Y);
 if(e.pointerType!=='mouse'&&X<VW*.45&&joy.id===null){joy.id=e.pointerId;joy.ox=X;joy.oy=Y;stick.style.left=X+'px';stick.style.top=Y+'px';stick.style.bottom='auto'}
 else if(look.id===null){look.id=e.pointerId;look.x=X;look.y=Y}});
cv.addEventListener('pointermove',e=>{const X=ptX(e),Y=ptY(e);if(topOn)return topMove(e,X,Y);
 if(e.pointerId===joy.id){let x=(X-joy.ox)/46,y=(Y-joy.oy)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;stick.firstElementChild.style.transform=`translate(${x*36}px,${y*36}px)`}
 else if(e.pointerId===look.id){yaw-=(X-look.x)*.0065;pitch=clamp(pitch+(Y-look.y)*.0045,.05,1.25);look.x=X;look.y=Y;lookT=2.5}});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{if(topOn)return topUp(e,ptX(e),ptY(e));if(e.pointerId===joy.id)resetStick();if(e.pointerId===look.id)look.id=null});
for(const[id,s]of[['act',false],['act2',true]]){$(id).addEventListener('pointerdown',e=>{e.preventDefault();holding=1;tap(s)});for(const t of['pointerup','pointercancel','pointerleave'])$(id).addEventListener(t,()=>holding=0)}
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
function setTool(t){tool=t;document.querySelectorAll('#tools button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));snd.tone(520,.05,.05,'sine')}
document.querySelectorAll('#tools button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();setTool(b.dataset.t)}));
function jump(){if(P.sit){P.sit=false;return}if(P.ride){leave(1);return}if(P.cart){offCart();return}if(P.vy===0&&P.y<=groundY(P.x,P.z)+.08){P.vy=6.4;P.air=1;snd.tone(240,.1,.05,'sine',420)}}
const cellAt=(x,z)=>{const g=clamp(Math.floor((x+80)/32),0,4);return[g,Math.floor((x-GX[g]+13.6)/CS),Math.floor((z-GZ)/CS)]};
function inWater(){const x=P.x,z=P.z;if(Math.hypot(x-POND.x,z-POND.z)<POND.r-1)return -.5;if(P.y>.12)return null;if(z<4&&mainD(x,z)<1.75){const i=mi(x);return W[i]>.1?wy(i):null}
 if(z>4.8){const[g,c,r]=cellAt(x,z);if(dug(g,c,r)>.6&&Math.max(Math.abs(x-cellX(g,c)),0)<.7&&GW[g][r*GN+c]>.1)return gwy(GW[g][r*GN+c])}return null}
function collide(o,r){for(const s of solids){if(o.x<s.x0-r||o.x>s.x1+r||o.z<s.z0-r||o.z>s.z1+r)continue;const cx=clamp(o.x,s.x0,s.x1),cz=clamp(o.z,s.z0,s.z1),dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);if(d>=r)continue;if(d>1e-4){o.x=cx+dx/d*r;o.z=cz+dz/d*r}else{const a=[o.x-s.x0,s.x1-o.x,o.z-s.z0,s.z1-o.z],m=a.indexOf(Math.min(...a));if(m===0)o.x=s.x0-r;else if(m===1)o.x=s.x1+r;else if(m===2)o.z=s.z0-r;else o.z=s.z1+r}}
 if(o.x>-80&&o.x<80&&o.z>5)for(const s of TREES[clamp(Math.floor((o.x+80)/32),0,4)]){const dx=o.x-s.x,dz=o.z-s.z,d=Math.hypot(dx,dz);if(d<r+.12&&d>0){o.x=s.x+dx/d*(r+.12);o.z=s.z+dz/d*(r+.12)}}
 o.x=clamp(o.x,-95.5,97);o.z=clamp(o.z,-20,49.6)}
const adiff=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};

/* ---------- suv bilan oqish ---------- */
function startRide(i){if(P.ride||P.sit)return;P.ride={s:i,v:3,t:0};P.sw=-1;P.vy=0;holding=0;const q=cells[i];splash(q.x,-.3,q.z,40,3,.17);snd.plop();if(!S.rode){S.rode=1;toast("Suv oqizib ketyapti! Chiqish uchun sakrang",3)}}
function leave(up){const r=P.ride;if(!r)return;const c=cells[Math.floor(r.s)];let nx=-c.tz,nz=c.tx;if(nz<0){nx=-nx;nz=-nz}if(up){const jx=joy.x+(keys.KeyD||0)-(keys.KeyA||0),jy=joy.y+(keys.KeyS||0)-(keys.KeyW||0);if((jx*Math.cos(yaw)+jy*Math.sin(yaw))*nx+(jy*Math.cos(yaw)-jx*Math.sin(yaw))*nz<-.35){nx=-nx;nz=-nz}}P.x=c.x+nx*2.55;P.z=c.z+nz*2.55;P.y=.1;P.vy=4.4;P.air=1;P.ride=null;P.inT=-.8;tube.visible=false;splash(c.x,-.3,c.z,22,2.6);snd.plop(.7)}
function rideStep(dt){const r=P.ride;r.t+=dt;const k=Math.min(MN-3,Math.floor(r.s)),w=W[k],nx=W[k+1];let v=w>.12?VEL[k]*1.3+1.2:0;if(nx<.1)v=Math.min(v,r.v*.96);r.v=lerp(r.v,v,Math.min(1,dt*3));
 for(const d of DAM)if(BLK[d.cell]>.3&&r.s>d.cell-3&&r.s<d.cell)return leave();if(W[Math.min(MN-1,k+1)]>.07||r.v<1)r.s+=r.v*dt/DX;if(r.s>=MN-4){leave();return}if(S.tut<2&&r.s>FUR[ME].j-2&&r.s<FUR[ME].j+6)return leave();
 if(w<.1){r.dry=(r.dry||0)+dt;if(r.dry>1.2)return leave()}else r.dry=0;
 const c=cells[k],f=(r.s-k)*DX,o=Math.sin(r.t*1.7)*.35;P.x=c.x+c.tx*f-c.tz*o;P.z=c.z+c.tz*f+c.tx*o;P.y=wy(k)+Math.sin(r.t*6)*.03;P.sp=r.v;P.face+=adiff(Math.atan2(c.tx,c.tz)+Math.sin(r.t*1.3)*.5,P.face)*Math.min(1,dt*4);
 tube.visible=true;tube.position.set(P.x,P.y+.12,P.z);tube.rotation.set(Math.sin(r.t*5)*.07,P.face,Math.cos(r.t*4)*.07);P.o.position.set(P.x,P.y-.72,P.z);P.o.rotation.y=P.face;animate(P.o,0,dt,-1,'ride');
 if(Math.random()<dt*r.v*3.2)splash(P.x+c.tx*.7,P.y+.05,P.z+c.tz*.7,2,1.3+r.v*.12,.11);if(Math.random()<dt*7)snd.drop(.035)}

/* ---------- amal ---------- */
let target=null,plantAt=null;
/* devor va chiroq */
const SZ={fab:[3,2],tank:[2,2]},DEC=[],decAt=(c,r)=>DEC.find(d=>{const s=SZ[d.t]||[1,1];return c>=d.c&&c<d.c+s[0]&&r>=d.r&&r<d.r+s[1]}),glowT=canvasTex(64,64,q=>{const a=q.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'rgba(255,214,140,1)');a.addColorStop(.3,'rgba(255,180,80,.42)');a.addColorStop(1,'rgba(255,160,60,0)');q.fillStyle=a;q.fillRect(0,0,64,64)});
const glowM=new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),glowD=new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),glowG=new THREE.PlaneGeometry(7,7).rotateX(-Math.PI/2);
const lampBld=()=>{const b=new Bld();b.add(CYL,0xa9a294,0,.08,0,.4,.2,.4);b.add(CYL,0x3d4a4c,0,1.1,0,.1,2.1,.1);b.add(CYL,0x3d4a4c,.22,2.12,0,.06,.5,.06,0,0,Math.PI/2);b.add(CONE,0x2f7f93,.44,2.1,0,.42,.24,.42);b.add(SPH,0xffd890,.44,1.93,0,.22,.24,.22);return b};
function wallBld(m){const b=new Bld(),blk=(x,z,w,d)=>{b.add(BOX,0xeed9b4,x,.62,z,w*.9,.9,d*.9,0,0,0,.06);for(let k=0;k<2;k++)b.add(BOX,[0xb8a78c,0x9c8f7a,0xc7b699][(k+(x*7|0)+3)%3],x,.1+k*.19,z,w*(k?.98:1.04),.2,d*(k?.98:1.04),0,0,0,.18);b.add(BOX,0xa8583c,x,1.14,z,w+(w>d?.02:.2),.07,d+(d>w?.02:.2),0,0,0,.05);b.add(BOX,0xbd6d4a,x,1.21,z,w>d?w+.02:.2,.08,d>w?d+.02:.2)};b.add(BOX,0xd9c39c,0,.68,0,.56,1.3,.56,0,0,0,.05);b.add(CONE,0xa8583c,0,1.46,0,.86,.3,.86,0,.78);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,z],i)=>{if(m>>i&1)blk(x*.53,z*.53,x?.56:.4,z?.56:.4)});return b}
const wmask=(c,r)=>{let m=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b],i)=>{const o=decAt(c+a,r+b);if(o&&o.t==='wall')m|=1<<i});return m||3};
/* tosh yo'l: bitta to'plamda chiziladi */
const ROADG=(()=>{const b=new Bld(),C2=[0xb8ad9a,0xa39782,0xc9bda6,0x968b78,0xb3a187],P=[[-.5,-.52,.52,.42],[.08,-.55,.5,.36],[.57,-.45,.4,.55],[-.55,.0,.42,.5],[-.03,-.06,.52,.48],[.5,.14,.48,.5],[-.42,.52,.6,.42],[.12,.5,.42,.5],[.58,.6,.38,.3]];P.forEach(([x,z,w,d],i)=>{b.add(new THREE.CylinderGeometry(.5,.54,1,7),C2[i%5],x,.035,z,w,.09+i%3*.012,d,0,i*1.3,0,.16)});return b.geo()})(),SLABG=(()=>{const b=new Bld();for(let k=0;k<3;k++)b.add(BOX,[0xb8ad9a,0xa39782,0xc4b8a2][k],-.53+k*.53,.08,0,.5,.13,1.66,0,rr(-.02,.02),0,.08);return b.geo()})();
const RIM=inst(ROADG,PROP,GN*GR),SIM=inst(SLABG,PROP,80);RIM.count=SIM.count=0;RIM.castShadow=false;let roadD=false;
function drawRoads(){roadD=false;ROADM.fill(0);let a=0,b=0;for(const d of DEC)if(d.t==='road'){const w=dug(ME,d.c,d.r)>.5,x=cellX(ME,d.c),z=cellZ(d.r);ROADM[d.r*GN+d.c]=w?2:1;if(w&&b<80){const v=dug(ME,d.c,d.r-1)>.5||dug(ME,d.c,d.r+1)>.5;setI(SIM,b++,x,.02,z,1,1,1,v?Math.PI/2:0)}else setI(RIM,a++,x,0,z,1,1,1,((d.c*7+d.r*13)%4)*Math.PI/2)}RIM.count=a;SIM.count=b;RIM.instanceMatrix.needsUpdate=SIM.instanceMatrix.needsUpdate=true}
function drawDec(d){if(d.t==='road'){d.s=[];drawRoads();redig(cellX(ME,d.c),cellZ(d.r),1.4);return}if(d.m)scene.remove(d.m);d.s.forEach(s=>solids.splice(solids.indexOf(s),1));d.s=[];const G=new THREE.Group(),x=cellX(ME,d.c),z=cellZ(d.r),n=solids.length;G.position.set(x,0,z);
 if(d.t==='wall'){const m=wmask(d.c,d.r);wallBld(m).mesh(G);solid(x,z,.5,.5);if(m&1)solid(x+.5,z,.6,.45);if(m&2)solid(x-.5,z,.6,.45);if(m&4)solid(x,z+.5,.45,.6);if(m&8)solid(x,z-.5,.45,.6)}
 else if(d.t==='pole'){poleBld().mesh(G);solid(x,z,.35,.35)}
 else if(d.t==='tank'){G.position.set(x+CS/2,0,z+CS/2);tankMesh(G);for(const a of[-1,1])for(const e of[-1,1])solid(x+CS/2+a*1.05,z+CS/2+e*1.05,.3,.3)}
 else if(d.t==='fab'){G.position.set(x+CS,0,z+CS/2);fabMesh(G);solid(x+CS,z+CS/2,4.5,2.9)}
 else{lampBld().mesh(G);const B=new Bld().add(SPH,0xffc56a,.44,1.93,0,.24,.26,.24).mesh(G,bulbM);B.castShadow=false;const s=new THREE.Sprite(glowM);s.position.set(.44,1.93,0);s.scale.setScalar(2);const f=new THREE.Mesh(glowG,glowD);f.position.set(.4,.12,0);G.add(s,f);d.gl=[s,f,B];solid(x,z,.3,.3)}
 d.s=solids.slice(n);d.m=G;scene.add(G)}
const nearW=(c,r)=>{for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const o=decAt(c+a,r+b);if(o&&o.t==='wall')drawDec(o)}};
/* elektr: manba ustundan simyog'och orqali */
const poleBld=(h=4)=>{const b=new Bld();b.add(CYL,0x8d7a62,0,h/2,0,.17,h,.17);b.add(BOX,0x6d5a42,0,h-.25,0,1,.09,.09);for(const s of[-1,1])b.add(CYL,0xe8efe9,s*.42,h-.12,0,.09,.17,.09);b.add(BOX,0xa29480,0,.08,0,.4,.2,.4);return b};
{const G=new THREE.Group();G.position.set(SRC.x,0,SRC.z);const b=poleBld();b.add(BOX,0xdfe5e5,0,1.45,.14,.42,.56,.2);b.add(BOX,0x24312f,0,1.57,.25,.28,.13,.02);b.add(BOX,0xf1c04b,0,1.3,.25,.12,.14,.02);b.mesh(G);scene.add(G);solid(SRC.x,SRC.z,.35,.35)}
let wires=null;const PR=11,LR=8.6,POLES=[];const powered=(x,z)=>!S.debt&&POLES.some(p=>Math.hypot(p.x-x,p.z-z)<LR);
function power(){lDirty=true;POLES.length=0;POLES.push({x:SRC.x,z:SRC.z});const L=DEC.filter(d=>d.t==='pole').map(d=>({x:cellX(ME,d.c),z:cellZ(d.r)})),b=new Bld(),wire=(a,c,ya,yc,sag)=>{const P=[];for(let i=0;i<=7;i++){const t=i/7;P.push([lerp(a.x,c.x,t),lerp(ya,yc,t)-Math.sin(t*Math.PI)*sag,lerp(a.z,c.z,t)])}limbGeo(b,0x22282a,P,.022,.022)};wire({x:12,z:-15.8},SRC,6.8,3.95,1.2);
 for(let ch=true;ch;){ch=false;let best=null;for(const p of L)for(const q of POLES){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<PR&&(!best||d<best.d))best={p,q,d}}if(best){L.splice(L.indexOf(best.p),1);POLES.push(best.p);wire(best.q,best.p,3.95,3.95,.12+best.d*.045);ch=true}}
 if(wires){scene.remove(wires);wires.geometry.dispose()}wires=b.mesh();wires.castShadow=false;
 for(const d of DEC){if(d.t==='lamp'){d.on=powered(cellX(ME,d.c),cellZ(d.r));if(d.gl)d.gl.forEach(o=>o.visible=d.on)}if(d.t==='fab')d.on=powered(cellX(ME,d.c)+CS,cellZ(d.r)+CS/2)}}
/* ---------- suv ombori, ko'l quvuri, ortiqcha suv yo'li ---------- */
let TNK=null;const CAPT=120;
function tankMesh(G,thumb){const b=new Bld(),w=[0xa87848,0x9a6b3f,0xb98a55,0x8a5d35];for(const x of[-1.05,1.05])for(const z of[-1.05,1.05]){b.add(BOX,0x7b5530,x*.97,1.4,z*.97,.2,2.9,.2,z>0?-.04:.04,0,x>0?.04:-.04);b.add(BOX,0xa29480,x,.06,z,.42,.26,.42,0,0,0,.2)}
 for(const s of[-1,1]){b.add(BOX,0x8a5d35,0,1.3,s*1.04,2.75,.1,.08,0,0,.78);b.add(BOX,0x8a5d35,0,1.3,s*1.06,2.75,.1,.08,0,0,-.78);b.add(BOX,0x8a5d35,s*1.04,1.3,0,.08,.1,2.75,.78);b.add(BOX,0x8a5d35,s*1.06,1.3,0,.08,.1,2.75,-.78)}
 for(let k=0;k<9;k++)b.add(BOX,w[k%4],-1.28+k*.32,2.82,0,.3,.12,2.7);for(let k=0;k<26;k++){const a=k/26*TAU;b.add(BOX,w[k%4],Math.cos(a)*1.18,3.85,Math.sin(a)*1.18,.09,2,.3,0,-a,0)}for(const y of[3.1,3.85,4.6])b.add(new THREE.TorusGeometry(1.24,.035,5,30),0x4a5257,0,y,0,1,1,1,Math.PI/2);
 b.add(new THREE.ConeGeometry(1.5,.95,18),0xa8583c,0,5.32,0);for(let k=0;k<18;k++)b.add(BOX,0x8c4632,Math.cos(k*TAU/18)*.75,5.33,Math.sin(k*TAU/18)*.75,1.72,.05,.05,0,-k*TAU/18,-.565);b.add(SPH,0xf1c04b,0,5.85,0,.18,.22,.18);
 for(const s of[-1,1])b.add(BOX,0x8a5d35,s*.2-.55,2.35,1.42,.06,4.8,.06,-.06);for(let k=0;k<11;k++)b.add(BOX,0xb98a55,-.55,.25+k*.42,1.55-k*.025,.42,.05,.06);b.add(CYL,0x4f98d6,.75,2.55,1.1,.14,.6,.14);b.add(CYL,0x4f98d6,.75,2.28,1.3,.14,.5,.14,Math.PI/2);b.add(BOX,0x24312f,.72,3.85,1.2,.2,1.7,.06);b.mesh(G);
 const g=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0x3fc0d2}));g.position.set(.72,3.1,1.24);g.scale.set(.13,.1,.03);G.add(g);const v=new Bld();v.add(new THREE.TorusGeometry(.17,.035,6,14),0xd8432b);v.add(BOX,0xd8432b,0,0,0,.32,.04,.04);v.add(BOX,0xd8432b,0,0,0,.04,.32,.04);const vm=v.mesh(G);vm.position.set(.75,2.55,1.28);if(!thumb)TNK={G,g,vm,x:G.position.x,z:G.position.z,out:null,ch:null}}
/* jo'mrak yaqinidagi ariqchaga nov qo'yiladi */
function tankOut(){const T=TNK;if(!T)return;let b=null;const[,c0,r0]=cellAt(T.x,T.z);for(let c=c0-4;c<=c0+4;c++)for(let r=r0-4;r<=r0+4;r++)if(dug(ME,c,r)>.6){const d=Math.hypot(cellX(ME,c)-T.x,cellZ(r)-T.z);if(d<5.9&&(!b||d<b.d))b={c,r,d}}const k=b?b.c+','+b.r:'';if(k===T.k)return;T.k=k;T.out=b;if(T.ch){scene.remove(T.ch);T.ch=null}if(!b)return;const an=Math.round(Math.atan2(cellX(ME,b.c)-T.x,cellZ(b.r)-T.z)/(Math.PI/2))*Math.PI/2;T.G.rotation.y=an;const A=new V3(.75,2.05,1.45).applyAxisAngle(UP,an).add(new V3(T.x,0,T.z));T.A=A.clone();const B=new V3(cellX(ME,b.c),.42,cellZ(b.r)),L=A.distanceTo(B),G=new THREE.Group(),q=new Bld();q.add(BOX,0x9a6b3f,0,0,0,.4,.06,L);for(const s of[-1,1])q.add(BOX,0x8a5d35,s*.2,.1,0,.05,.22,L);q.mesh(G);const w=new THREE.Mesh((()=>{const g=new THREE.PlaneGeometry(.32,L,2,8);g.rotateX(-Math.PI/2);const n=g.attributes.position.count,f=new Float32Array(n*4);for(let i=0;i<n;i++)f.set([.8,.15,0,3],i*4);g.setAttribute('aF',new THREE.BufferAttribute(f,4));return g})(),waterMat);w.position.y=.08;w.layers.set(3);G.add(w);G.w=w;G.position.copy(A).lerp(B,.5);G.lookAt(B);scene.add(G);T.ch=G}
const VN=['Yopiq','Ochiq','Avto'];
function valve(){S.valve=(S.valve+1)%3;snd.clank(P);toast({0:"Jo'mrak yopildi",1:"Jo'mrak ochildi",2:"Avto: bog' qurisa, o'zi ochiladi"}[S.valve],1.8);tankOut();if(S.valve&&!TNK.out)toast("Suv tushishi uchun yoniga ariqcha qazing",2.4);save()}
const garFull=()=>GW[ME][GN+1]>.86;
let tT2=0,fill=0;function toTank(q){if(!TNK)return false;const a=Math.min(q,CAPT-S.tank);S.tank+=a;fill=.4;return a>0}
function waterNet(dt){if(TNK&&!DEC.some(d=>d.t==='tank')){if(TNK.ch)scene.remove(TNK.ch);TNK=null;drawLake()}
 if(TNK&&!TNK.fd){TNK.fd=1;drawLake()}
 if(S.lp.st===2){const q=.75*dt;if(!toTank(q)||S.tank>=CAPT-.01)addAt(ME,GN+1,q)}
 const T=TNK;fill-=dt;if(T){tT2-=dt;if(tT2<0){tT2=.6;tankOut();if(S.valve===2)T.op=T.op?!(garFull()&&need(ME)>.93):need(ME)<.66&&!garFull()}const on=S.valve===1||S.valve===2&&T.op,o=T.out;let fl=0;if(on&&o&&S.tank>0){const i=o.r*GN+o.c,rm=Math.max(0,1.04-GW[ME][i])*VOL;fl=Math.min(2.8*dt,S.tank,rm);GW[ME][i]+=fl/VOL;S.tank-=fl}
  T.f=lerp(T.f||0,fl>0?1:0,Math.min(1,dt*5));T.vm.rotation.z=lerp(T.vm.rotation.z,on?3:0,Math.min(1,dt*3));const h=clamp(S.tank/CAPT)*1.55+.02;T.g.scale.y=h;T.g.position.y=3.05+h/2;if(T.ch)T.ch.w.visible=T.f>.1;
  if(T.f>.2&&Math.abs(T.x-Fx())<30){for(let k=0;k<2;k++)emit(T.A.x+RR(-.05,.05),2.22,T.A.z,0,RR(-.3,.1),RR(.1,.5),.3,RR(.12,.2),WC[Math.random()*3|0]);if(o&&Math.random()<.6)splash(cellX(ME,o.c),-.1,cellZ(o.r),1,1.1);if(near(T)<14&&Math.random()<dt*14)snd.drop(.03)}
  else if(fill>0&&near(T)<9&&Math.random()<dt*3)snd.drop(.012)}
 if(retV>15){retV=0;for(const g of[3,4])mood(g,3);const b=any(BOT.filter(b=>b.g>ME&&b.st==='idle'));if(b){say(b,any(["Suv ko'paydi, baraka topsin!","Qo'shni suv jo'natibdi, rahmat!"]),3);if(!S.rt1){S.rt1=1;toast("Ortiqcha suv pastga ketdi, qo'shnilar xursand",2.6)}}}
 lay(dt)}
/* ko'l quvuri: yurgan izingizdan tortiladi */
const LMAX=135;let lakeM=null,feedM=null;const PIPM=new THREE.MeshStandardMaterial({color:0x2c6f9e,roughness:.45});
const LSTA=(()=>{const G=new THREE.Group(),b=new Bld();b.add(BOX,0xa29480,LP.x,.1,LP.z,.9,.3,.9,0,0,0,.15);b.add(CYL,0x4a565c,LP.x,.6,LP.z,.3,.9,.3);limbGeo(b,0x2c6f9e,[[LP.x,.75,LP.z],[LP.x-2.4,.55,LP.z-.3],[-99.5,.1,LP.z-1.6],[-103,-.7,LP.z-3]],.15,.15);b.add(new THREE.TorusGeometry(.26,.045,6,16),0xd8432b,LP.x,1.12,LP.z,1,1,1,Math.PI/2);b.add(BOX,0xd8432b,LP.x,1.12,LP.z,.5,.05,.05);b.mesh(G);
 const m=new Bld();m.add(BOX,0xa29480,MF.x,.08,MF.z,.6,.24,.5,0,0,0,.15);m.add(CYL,0x4a565c,MF.x,.5,MF.z,.22,.8,.22);m.add(CYL,0xd8432b,MF.x,.95,MF.z,.34,.08,.34);m.mesh(G);G.visible=false;scene.add(G);return G})();
const reel=(()=>{const b=new Bld();for(let k=0;k<4;k++)b.add(new THREE.TorusGeometry(.4-k%2*.05,.075,6,20),0x2c6f9e,-.12+k*.08,0,0,1,1,1,0,Math.PI/2,0);const m=b.mesh(P0());m.position.set(-.42,.95,-.12);m.visible=false;return m})();function P0(){return P.o}
const lpLen=()=>{const a=S.lp.pts;let l=0;for(let i=1;i<a.length;i++)l+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);return l};
const pipeY=(x,z)=>{for(const b of BR)if(Math.abs(x-b.x)<1.3&&Math.abs(z-b.z)<4)return groundY(x,z)+.08;return Math.max(height(x,z),mainD(x,z)<2.2?-.12:-9)+.1};
const tubeOf=(a,r=.1)=>{const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a),Math.max(4,a.length*3),r,6),PIPM);m.castShadow=true;scene.add(m);return m};
function drawLake(end){if(lakeM){scene.remove(lakeM);lakeM.geometry.dispose();lakeM=null}if(feedM){scene.remove(feedM);feedM.geometry.dispose();feedM=null}LSTA.visible=!!S.up.kquvur;reel.visible=S.lp.st===1;const a=S.lp.pts;if(S.lp.st&&a.length>1)lakeM=tubeOf(a.map(q=>new V3(q[0],pipeY(...q),q[1])));
 if(S.lp.st===2){const d=DEC.find(d=>d.t==='tank'),E=a[a.length-1],inn=E[1]>4.9,p=inn?[[E[0],.14,E[1]]]:[[MF.x,.85,MF.z],[MF.x,1.5,4.6]];if(inn){if(d){const x=cellX(ME,d.c)+CS/2,z=cellZ(d.r)+CS/2;p.push([lerp(E[0],x-1.05,.5),.14,lerp(E[1],z-1.05,.5)],[x-1.05,.4,z-1.1],[x-1.05,2.6,z-1.1],[x-.9,4.4,z-.75])}else p.push([lerp(E[0],JX[ME],.5),.16,lerp(E[1],8.4,.5)],[JX[ME]+1.1,.3,8.4],[JX[ME]+.4,.42,8.4])}else if(d){const x=cellX(ME,d.c)+CS/2,z=cellZ(d.r)+CS/2;p.push([MF.x,.35,5.4],[lerp(MF.x,x,.5),.2,5.5],[x-1.1,.2,5.6],[x-1.1,.2,lerp(5.6,z,.6)],[x-1.05,.4,z-1.1],[x-1.05,2.6,z-1.1],[x-.9,4.4,z-.75])}else p.push([MF.x,.35,5.4],[lerp(MF.x,JX[ME],.5),.25,5.7],[JX[ME]+1,.35,8.2],[JX[ME]+.4,.5,8.4]);feedM=tubeOf(p.map(q=>new V3(...q)),.085)}}
const lpOwn=(x,z)=>{const[g,c,r]=cellAt(x,z);return g===ME&&z>4.9&&owned(ME,Math.max(0,c),Math.max(0,r))};
function lpJoin(x,z){const a=S.lp.pts;a.push([x,z]);S.lp.st=2;P.o.pk=.8;snd.clank(P);snd.surge(P,.7);splash(x,.7,z,40,2.6,.14);drawLake();toast(TNK?"Ulandi! Ko'l suvi omborga oqyapti":"Ulandi! Ko'l suvi bog'ingizga keldi",3);save()}
/* quvur hech qachon odamni to'xtatmaydi: uzayib ketsa, o'zi taranglashadi */
function lpTight(){const a=S.lp.pts;for(let k=0;k<60&&lpLen()>LMAX-4;k++){for(let i=1;i<a.length-1;i++){a[i][0]=+(a[i][0]*.4+(a[i-1][0]+a[i+1][0])*.3).toFixed(2);a[i][1]=+(a[i][1]*.4+(a[i-1][1]+a[i+1][1])*.3).toFixed(2)}}
 for(let i=a.length-2;i>0;i--)if(Math.hypot(a[i+1][0]-a[i-1][0],a[i+1][1]-a[i-1][1])<1.7)a.splice(i,1)}
function lay(dt){if(S.lp.st!==1)return;const a=S.lp.pts;if(!a.length)a.push([LP.x,LP.z]);let q=a[a.length-1];reel.rotation.x+=P.sp*dt*1.6;
 if(lpOwn(P.x,P.z)&&!topOn){lpJoin(+P.x.toFixed(2),+P.z.toFixed(2));return}if(lpOwn(...q)){lpJoin(q[0]+.4,q[1]+.4);return}
 const n0=a.length;while(a.length>1&&Math.hypot(P.x-a[a.length-2][0],P.z-a[a.length-2][1])<1.05)a.pop();for(let i=a.length-4;i>=0;i--)if(Math.hypot(P.x-a[i][0],P.z-a[i][1])<.9){a.length=i+1;break}if(a.length!==n0){drawLake();return}
 if(Math.hypot(P.x-q[0],P.z-q[1])>1.5){a.push([+P.x.toFixed(2),+P.z.toFixed(2)]);if(lpLen()>LMAX)lpTight();drawLake();if(a.length%6===0){const b=BOT.find(b=>b.o.visible&&Math.hypot(b.p.x-P.x,b.p.z-P.z)<9&&b.sayT<0&&b.st!=='sleep');if(b)say(b,any(["Voy, bu qanaqa uzun ilon?!","Bu quvur qayerga ketyapti?","Menga ham bir metr bering!"]),2.8)}}}
/* ortiqcha suv yo'li */
let outM=null;function setOut(v){if(OUTON===v)return;OUTON=v;if(v){const t=treeAt(ME,OC,0),d=decAt(OC,0);if(t){dropTree(t);S.coins+=KIND[t.kind].p}if(d)delDec(d);DUG[ME][OC]=1;POOL[ME][OC]=0;const b=new Bld();for(const z of[4.05,5.15]){for(const s of[-1,1])b.add(BOX,0xa29480,OX+s*.86,.12,z,.34,1,.4,0,0,0,.15);for(let k=0;k<7;k++){const a=k/6*Math.PI;b.add(BOX,[0xb8a78c,0x9c8f7a][k%2],OX+Math.cos(a)*.84,.5+Math.sin(a)*.5,z,.34,.3,.44,0,0,a,.12)}}b.add(BOX,0x1c1f1e,OX,.3,4.6,1.4,.7,.62);outM=b.mesh()}else if(outM){scene.remove(outM);outM=null;W.fill(0,OUT.base,OUT.base+OUT.n)}
 for(const p of PATCH)if(p.x0<=OX+2&&p.x0+20>=OX-2)fillPatch(p,Math.max(0,Math.floor((OX-2-p.x0)/FS)),Math.min(p.nx,Math.ceil((OX+2-p.x0)/FS)),Math.round((-5-p.z0)/FS),Math.round((9-p.z0)/FS));hTex.needsUpdate=true}
/* sharbat fabrikasi */
let FAB=null;function fabMesh(G){const b=new Bld(),P=[0xf4e7cc,0xb5603f,0x5f4029];b.add(BOX,0xa29480,0,.12,0,4.6,.3,3);b.add(BOX,P[0],-1.05,1.35,-.45,2.4,2.3,1.9);for(const e of[-1,1])b.add(BOX,P[2],-1.05+e*1.15,1.35,.5,.14,2.3,.12);b.add(prism,P[1],-1.05,2.5,-.45,2.4,.95,2.8,0,Math.PI/2,0);b.add(BOX,0x7a4a2a,-1.45,1.05,.52,.7,1.5,.06);b.add(BOX,0xf6efdf,-.55,1.5,.52,.72,.72,.05);
 b.add(CYL,0x3d4a4c,1.25,.45,-.55,1.5,.4,1.5);b.add(CYL,0xc98142,1.25,2.35,-.55,1.42,.14,1.42);b.add(SPH,0xd08e4c,1.25,2.42,-.55,1.36,.6,1.36);b.add(CYL,0xc98142,1.25,.72,-.55,1.42,.14,1.42);b.add(CYL,0x8a949a,1.25,2.85,-.55,.12,.5,.12);limbGeo(b,0xd9dde0,[[1.25,3.05,-.55],[.6,3.1,-.55],[.25,2.9,-.5],[.2,2.2,-.5]],.07,.07);
 b.add(BOX,0x4b5157,1.1,.62,.95,2.3,.12,.62);for(let k=0;k<3;k++)b.add(BOX,0x3d4a4c,.15+k*.95,.35,.95,.1,.5,.5);b.add(new THREE.CylinderGeometry(.6,.26,.62,4),0x2f7f93,-1.95,3.25,-.45,1,1,1,0,.785,0);b.add(BOX,0x1f2a2c,-1.95,3.55,-.45,.7,.03,.7);b.add(BOX,0x8a949a,-1.95,2.8,-.45,.34,.5,.34);for(let k=0;k<4;k++)b.add(CYL,0x2f343a,-.95+k*0,.3,1.05,.02,.02,.02);b.mesh(G);
 const tk=new THREE.Mesh(new THREE.CylinderGeometry(.66,.66,1.5,20),new THREE.MeshStandardMaterial({color:0xff9a1f,roughness:.15,transparent:true,opacity:.88,emissive:0xff7a10,emissiveIntensity:.25}));tk.position.set(1.25,1.53,-.55);tk.castShadow=true;G.add(tk);
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.48),new THREE.MeshLambertMaterial({map:canvasTex(256,64,q=>{q.fillStyle='#0f7f86';q.fillRect(0,0,256,64);q.strokeStyle='#fff6e2';q.lineWidth=5;q.strokeRect(5,5,246,54);q.fillStyle='#fff6e2';q.font='800 38px Nunito,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('SHARBAT',128,35)})}));sg.position.set(-1.05,2.28,.58);G.add(sg);
 const gear=new Bld();gear.add(CYL,0xf1c04b,0,0,0,.62,.1,.62,Math.PI/2);for(let k=0;k<8;k++)gear.add(BOX,0xf1c04b,Math.cos(k*.785)*.34,Math.sin(k*.785)*.34,0,.14,.14,.1,0,0,k*.785);gear.add(CYL,0x4b5157,0,0,.02,.2,.14,.2,Math.PI/2);const gm=gear.mesh(G);gm.position.set(.3,1.75,.55);
 const bt=[0,1,2,3,4].map(k=>{const q=bottle(new Bld()).mesh(G);q.position.set(0,.68,.95);return q}),cr=[0,1,2,3,4,5].map(k=>{const q=new Bld();q.add(BOX,0xb48a5a,0,.16,0,.52,.32,.4);for(let j=0;j<6;j++)bottle(q,-.16+j%3*.16,.2,-.09+(j/3|0)*.18);const m=q.mesh(G);m.position.set(2.75+(k%2)*.58,.0+(k>>1)*.42,.75);m.visible=false;return m});
 FAB={G,tk,gm,bt,cr,x:G.position.x,z:G.position.z,p:0}}
const bottle=(b,x=0,y=0,z=0,c=0xff9a1f)=>{b.add(CYL,c,x,y+.13,z,.13,.24,.13);b.add(CYL,c,x,y+.29,z,.06,.1,.06);b.add(CYL,0xd8432b,x,y+.35,z,.075,.04,.075);return b};
let lDirty=true;function bakeLight(){lDirty=false;const F=new Float32Array(LW*LH);const put=(x,z,R,v)=>{const X=(x+100)*2,Z=(z+20)*2,q=R*2;for(let j=Math.max(0,Z-q|0);j<Math.min(LH,Z+q+1);j++)for(let i=Math.max(0,X-q|0);i<Math.min(LW,X+q+1);i++){const d=Math.hypot(i+.5-X,j+.5-Z)/q;if(d<1)F[j*LW+i]+=(1-d)*(1-d)*v}};for(const l of LAMPS)put(...l);for(const l of [[SRC.x+.3,SRC.z,3,.5]])put(...l);for(const d of DEC)if(d.t==='fab'&&d.on)put(cellX(ME,d.c)+CS,cellZ(d.r)+2.4,4.5,.8);for(const d of DEC)if(d.t==='lamp'&&d.on)put(cellX(ME,d.c)+.4,cellZ(d.r),5.2,1);for(let i=0;i<LW*LH;i++){const v=Math.min(1,F[i]);lD[i*4]=v*255;lD[i*4+1]=v*158;lD[i*4+2]=v*74;lD[i*4+3]=255}lTex.needsUpdate=true}
function addDec(t,c,r){const d={t,c,r,s:[]};DEC.push(d);drawDec(d);power();if(t==='wall')nearW(c,r);return d}
function delDec(d){DEC.splice(DEC.indexOf(d),1);power();scene.remove(d.m);d.s.forEach(s=>solids.splice(solids.indexOf(s),1));if(d.t==='wall')nearW(d.c,d.r);if(d.t==='road'){drawRoads();redig(cellX(ME,d.c),cellZ(d.r),1.4)}}
/* orqaga qaytarish */
const UN=[];let stroke=null;
const rec=o=>{if(stroke)stroke.push(o);else UN.push([o]);if(UN.length>60)UN.shift();$('undo').disabled=false};
function undo(){const L=UN.pop();if(!L){toast('Qaytaradigan narsa qolmadi',1.4);return}for(const o of L.reverse()){if(o.k==='cell')dig(o.c,o.r,o.v,o.p);else if(o.k==='plant'){dropTree(o.t);S.coins+=o.p}else if(o.k==='cut')backTree(o.t);else if(o.k==='dec'){delDec(o.d);S.coins+=o.p}else if(o.k==='undec'){const d=addDec(o.d.t,o.d.c,o.d.r);for(const a of UN)for(const q of a)if(q.d===o.d)q.d=d}}snd.pat();toast('Qaytarildi',1);$('undo').disabled=!UN.length;hud();save()}
const setCell=(c,r,v,p=0)=>{const i=r*GN+c;rec({k:'cell',c,r,v:DUG[ME][i],p:POOL[ME][i]});dig(c,r,v,p)};
const cur=new THREE.Mesh((()=>{const g=new THREE.RingGeometry(.84,1.02,4,1,Math.PI/4);g.rotateX(-Math.PI/2);return g})(),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthTest:false,fog:false}));cur.renderOrder=3;cur.visible=false;scene.add(cur);
const lock=(c,r)=>(c===0&&r===1)||(c===1&&r<2)||(OUTON&&c===OC&&r===0);
const free=(c,r)=>!treeAt(ME,c,r)&&!decAt(c,r);
const canDig=(c,r)=>owned(ME,c,r)&&dug(ME,c,r)<1&&free(c,r)&&!lock(c,r);
const canFill=(c,r)=>owned(ME,c,r)&&dug(ME,c,r)>0&&!lock(c,r);
const canPlant=(c,r)=>owned(ME,c,r)&&dug(ME,c,r)<=0&&free(c,r)&&!lock(c,r)&&TREES[ME].length<TMAX;
function cellTarget(){const f={dig:canDig,fill:canFill,plant:canPlant}[tool],sx=Math.sin(P.face),sz=Math.cos(P.face);for(const d of[1.35,.5,2.2]){const[g,c,r]=cellAt(P.x+sx*d,P.z+sz*d);if(g===ME&&f(c,r))return{k:'cell',t:{dig:'Qazish',fill:"Ko'mish",plant:'Ekish'}[tool],o:{x:cellX(ME,c),z:cellZ(r),c,r,id:c+','+r}}}return null}
const myLand=()=>{const[g,c,r]=cellAt(P.x,P.z);return g===ME&&P.z>5.2&&owned(ME,Math.max(0,c),Math.max(0,r))};
function findTarget(){if(topOn||P.cart)return null;if(P.sit)return{k:'up',t:'Turish'};if(P.ride)return null;let b=null,bd=9;const tr=(o,r,k,t,pr=0,t2)=>{const d=Math.hypot(P.x-o.x,P.z-o.z);if(d<r&&d-pr<bd){bd=d-pr;b={k,t,o,t2}}};
 for(const q of BOT)if(q.raid&&q.raid.g===ME&&q.st!=='flee'&&q.st!=='sleep')tr(q.p,5.5,'shoo','Haydash',4);
 for(const d of DAM){const me=d.g===ME;if(!me&&d.c<=0)continue;let dir=me?d.dir:-1;if(d.c<=0)dir=1;if(d.c>=1)dir=-1;const nm=q=>me?(q>0?(isIron(d)?'Tushirish':'Yopish'):isIron(d)?"Ko'tarish":'Ochish'):'Buzish';tr(d,3.9,isIron(d)?'gate':'dam',nm(dir),1.2,me&&d.c>0&&d.c<1?nm(-dir):null);if(b&&b.o===d)b.dir=dir}
 for(const q of BOT)if(q.odam||!q.raid&&q.st!=='flee'&&q.st!=='sleep'&&q.st!=='bed'&&S.tut>=7)tr(q.p,2.7,'talk','Gaplashish',.9);
 for(let g=0;g<NG;g++)if(g===ME?INB[g]:S.tut>=7)tr(INP[g],2.3,'inlet',INB[g]?'Tiqinni olish':'Suvini yopish',.7);
 if(b&&b.k==='dam'&&b.o.g!==ME&&S.tut>=7&&near(INP[b.o.g])<4.6){b.alt=INP[b.o.g];b.t2=INB[b.o.g]?'Tiqinni olish':'Suvini yopish'}
 if(S.up.quvur&&S.pipe>=0){const c=cells[S.pipe];tr({x:c.x,z:c.z,pipe:1},3.2,'pipe','Quvurni olish',.2)}
 if(FAB&&(S.jn||S.basket.length)){const v=S.jn>0&&!S.cj[0];tr(FAB,4.3,'fab',v?'Sharbatni olish':'Mevani solish',.3,v&&S.basket.length?'Mevani solish':null);if(b&&b.k==='fab'&&!v&&!S.basket.length)b=null}
 if(S.up.arava&&S.tut>=7){const h=S.basket.length||S.cj[0],o=Math.hypot(P.x-ARV.p.x,P.z-ARV.p.z)<Math.hypot(P.x-ARV.cx,P.z-ARV.cz)?ARV.p:ARV.cp;tr(o,2.5,'dk',ARV.lazy>0?'Siylash':h&&!NIGHTK?'Aravaga yuklash':'Siylash',.7,ARV.zz?null:'Minish')}
 if(TNK)tr(TNK,3.1,'tank',"Jo'mrak: "+VN[S.valve],.2);
 if(S.up.kquvur){if(S.lp.st===0)tr(LP,3.4,'lake','Quvurni ulash',1);if(S.lp.st===1){tr(MF,3,'mf','Quvurni ulash',3.2);if(S.lp.pts.length<4)tr(LP,2,'lake','Bekor qilish',0)}}
 if(S.up.motor)tr(MOT,2.6,'motor','Motor',.6);tr(SORI,3,'sit','Choy ichish');
 if(!b&&S.up.quvur&&S.pipe<0&&P.z<4.4&&mainD(P.x,P.z)<3.6&&P.x>-92&&P.x<82)b={k:'pipe',t:"Quvur qo'yish",o:{x:P.x,z:P.z}};
 if(!b&&myLand())b=cellTarget();return b}
function tap(s){if(mode!=='play'||!target)return;const t=target;if(s&&!t.t2)return;
 if(s&&t.alt||t.k==='inlet'){holding=0;inlet((s&&t.alt||t.o).g);return}
 if(t.k==='talk'){holding=0;const b=BOT.find(b=>b.p===t.o);b.face=Math.atan2(P.x-b.p.x,P.z-b.p.z);b.o.rotation.y=b.face;talkSheet(b.g);return}
 if(t.k==='dk'){holding=0;if(s){P.cart=1;ARV.go=1;ARV.lazy=0;snd.pat();toast(any(['Chuh, Bo\'zcha!','Ushlab o\'tiring!']),1.6);return}if(t.t==='Siylash'){ARV.lazy=0;ARV.calm=70;P.o.pk=.7;for(let k=0;k<9;k++)emit(ARV.p.x+RR(-.4,.4),1.7,ARV.p.z+RR(-.4,.4),RR(-.4,.4),RR(.7,1.3),RR(-.4,.4),1.1,.17,'#ff6b8a',-.3);snd.pat();say(ARV,any(['I-a! (rahmat)','Sabzi ham bormi?','Mmm...']),2.2);return}const b=S.basket;S.basket=[];b.forEach((k,i)=>{if(i<14)fly(new V3(P.x,P.y+1.5,P.z),()=>sv2.set(ARV.cx,1.1,ARV.cz),KIND[k].c,i*.06,()=>snd.pick(i))});S.cart.f.push(...b);S.cart.n+=S.cj[0];S.cart.v+=S.cj[1];S.cj=[0,0];P.o.pk=.8;save();return}
 if(t.k==='tank'){holding=0;valve();return}
 if(t.k==='lake'){holding=0;snd.clank(P);if(S.lp.st===0){S.lp={st:1,pts:[[LP.x,LP.z]]};toast("Endi bog'ingiz tomon yuring, quvur ortingizdan tortiladi",3)}else S.lp={st:0,pts:[]};drawLake();save();return}
 if(t.k==='mf'){holding=0;lpJoin(MF.x,MF.z);return}
 if(t.k==='fab'){holding=0;if(!s&&S.jn>0&&!S.cj[0]){S.cj=[S.jn,S.jv];S.jn=S.jv=0;snd.coin();P.o.pk=.8;toast(S.cj[0]+" sharbat oldingiz. Yo'ldagi qutiga olib boring",2.2)}else if(S.basket.length){const b=S.basket;S.basket=[];b.forEach((k,i)=>{if(i<14)fly(new V3(P.x,P.y+1.5,P.z),()=>sv2.set(FAB.x-1.95,3,FAB.z-.45),KIND[k].c,i*.06,()=>snd.pick(i))});S.fin.push(...b);P.o.pk=.8;const d=DEC.find(d=>d.t==='fab');toast(d&&d.on?'Sharbat tayyorlanyapti':'Fabrikaga tok kerak',1.8)}save();return}
 if(t.k==='pipe'){holding=0;P.sw=0;actHit={k:'',o:t.o};if(S.pipe>=0){setPipe(-1);toast('Quvur qo\'lingizda',1.4)}else{setPipe(mi(P.x));toast(P.x<JX[ME]?"Suv yashirincha bog'ingizga ketyapti":"Bu yer pastda, suv kam bo'ladi. Teparoqqa qo'ying",2.2)}snd.dig(P,.8);save();return}
 if(t.k==='up'){P.sit=false;holding=0}
 else if(t.k==='sit'){P.sit=true;holding=0;joy.x=joy.y=0;snd.pat()}
 else if(t.k==='motor'){holding=0;motorSheet()}
 else if(t.k==='shoo'){scare(BOT.find(b=>b.p===t.o));holding=0}
 else if(t.k==='gate'){actHit={...t,dir:s?-t.dir:t.dir}}
 else if(t.k==='cell'&&tool==='plant'){holding=0;plantSheet(t.o)}
 else if(P.sw<0){P.sw=0;actHit={...t,dir:s?-t.dir:t.dir}}}
function swing(dt){
 if(holding&&actHit&&actHit.k==='gate'&&target&&target.k==='gate'){const d=actHit.o,o=d.c;d.c=clamp(d.c+actHit.dir*dt*.55);d.dir=actHit.dir;if(d.c!==o){P.gt=(P.gt||0)+dt;if(P.gt>.16){P.gt=0;snd.clank(d);buzz(10)}if(d.c<=0&&o>0)burst(d,ME)}else holding=0;setDam(d);P.o.pk=.5;return}
 if(P.sw<0)return;const a=P.sw;P.sw+=dt*2.9;if(a<.66&&P.sw>=.66&&actHit){const o=actHit.o;buzz(15);
  if(actHit.k==='dam'){hitDam(o,actHit.dir,pw(),ME);shake=Math.max(shake,.12);if(o.g!==ME)react(o)}
  else if(actHit.k==='cell'){const v=dug(ME,o.c,o.r);if(tool==='fill'){setCell(o.c,o.r,0);chunks(o.x,.2,o.z,6,1)}else{if(v<=0)rec({k:'cell',c:o.c,r:o.r,v:0,p:0});dig(o.c,o.r,v+.5*pw());chunks(o.x,.1,o.z,7,1.7)}snd.dig(o,.9);for(let k=0;k<4;k++)emit(o.x+RR(-.5,.5),.15,o.z+RR(-.5,.5),RR(-.6,.6),RR(.3,.9),RR(-.6,.6),.7,.32,'#b08c60',1.2,.35)}}
 if(P.sw>=1){P.sw=-1;if(holding&&target&&actHit&&target.k===actHit.k){if(target.k==='dam'){const d=target.o;if(d===actHit.o&&!(actHit.dir>0?d.c>=1:d.c<=0))P.sw=0;else holding=0}else if(target.k==='cell'&&tool!=='plant'){actHit=target;P.sw=0}}}}

/* ---------- qo'shnilar ---------- */
const LOOK=[{shirt:0xe8e2d0,pants:0x6b6255,hat:0x1f1f24,beard:0xf2f2ee,hair:0xe8e8e2},{shirt:0x3f77a8,pants:0x3b3b44,hat:0x14332c},{shirt:0xc9853a,pants:0x3f4a5a,hat:0x2a1f1a,beard:0x3a2f28},{shirt:0xd64f8f,pants:0xb03a74,hat:0xffd257,fem:1},{shirt:0x46a05a,pants:0x57483a,hat:0x222222}];
const BOT=[],GREED=[.5,1,.75,.75,1];
GX.forEach((g,i)=>{if(i===ME)return;const o=person(LOOK[i]);BOT.push({g:i,o,p:{x:g+rr(-6,2),z:rr(8,14)},face:0,st:'idle',path:[],cool:RR(6,14),sw:-1,spd:[2.9,3.3,3.1,3.3,3.9][i],say:null,sayT:0,wait:0,raid:null});const l=label(NAMES[i],GCOL[i],'#fff');l.position.y=2.35;o.add(l);BOT.at(-1).lb=l});
const SAY={go:'Suv kerak!',hoy:'Hoy, bolakay!',vuy:'Voy, ketdim!',rah:'Rahmat!',ha:'Suv keldi!',sot:'Suv sotasizmi?',tun:'Xayrli tun!'},bub={};for(const k in SAY)bub[k]=label(SAY[k],'#fffdf4','#24312f').material;
const BW={};function say(b,k,t=2.6){if(!bub[k]){BW[k]=Math.max(256,k.length*18+56);bub[k]=label(k,'#fffdf4','#24312f',BW[k]).material}if(!b.say){b.say=new THREE.Sprite(bub[k]);b.say.position.y=3;b.say.renderOrder=6;b.o.add(b.say)}b.sw0=2.6*(BW[k]||256)/256;b.say.material=bub[k];b.say.visible=true;b.sayT=t;if(near(b.p)<16)snd.talk(b.g)}
const home=b=>{const L=LEV[LVL[b.g]];return{x:GX[b.g]-12+RR(0,L[0]*CS-2.5),z:GZ+RR(1,L[1]*CS-1)}};
function route(b,x,inside,z){const p=[],g=GX[b.g],isIn=b.p.z>4.6;if(isIn&&!inside)p.push([g,6.2],[g,3.7]);if(!isIn&&inside)p.push([g,3.7],[g,6.2]);p.push([x,inside?z:3.35]);b.path=p}
function scare(b){if(!b)return;say(b,b.st==='stuff'?'Bu... sizga sovg\'a edi!':'vuy');mood(b.g,-1);b.st='flee';b.raid=null;b.sw=-1;b.cool=RR(20,32);const h=home(b);route(b,h.x,true,h.z);snd.tone(500,.16,.09,'triangle',330);snd.tone(430,.22,.08,'triangle',260,.14);P.o.pk=.7}
function react(d){const b=BOT.find(b=>b.g===d.g);if(!b||b.st==='sleep'||b.st==='bed')return;if(Math.hypot(b.p.x-P.x,b.p.z-P.z)<18)say(b,'hoy');b.cool=Math.max(b.cool,RR(10,16));if(d.c<=0)mood(d.g,-5)}
let raidCd=38,truce=0;
const need=g=>{let m=0;for(const t of TREES[g])m+=t.moist;return TREES[g].length?m/TREES[g].length:1};
function think(b){const g=b.g,m=need(g),own=DAM[g],hasW=W[own.cell-1]>.2;
 if(INB[g]>0&&(m<.72||hasW&&own.c>0&&GW[g][1]<.7)){b.job=null;b.st='plug';b.k=0;route(b,JX[g]+1);return}
 if(S.tut>=7&&S.mood[g]<28&&raidCd<=0&&truce<=0&&!INB[ME]&&Math.random()<.3){raidCd=40;b.raid=DAM[ME];b.st='stuff';b.k=0;route(b,JX[ME]+1);toast(NAMES[g]+' qo\'ltig\'ida tarvuz bilan kelyapti',2.4);return}
 if(b.hold>0)return;
 if(m>.88&&own.c>0&&hasW&&Math.random()<.45&&g<4){b.job={d:own,dir:-1,to:0};route(b,own.x);b.st='go';return}
 if(m<.62){
  if(S.up.motor&&m<.4&&!deal&&Math.random()<.4){say(b,'sot');if(b.g===1||b.g===3)toast(NAMES[g]+' suv sotib olmoqchi',2)}
  if(hasW){if(own.c<GREED[g]){b.job={d:own,dir:1,to:GREED[g]};route(b,own.x);b.st='go'}return}
  let t=null;for(let i=g-1;i>=0;i--)if(DAM[i].c>0){t=DAM[i];if(W[t.cell]>.4)break}if(!t)return;
  if(t.g===ME){if(raidCd>0||truce>0||S.tut<6)return;if(S.mood[g]>65&&Math.random()<.75){say(b,g===3?'Jon qo\'shni, ozgina suv!':'Qo\'shni, suv bermaysizmi?',3.4);raidCd=14;return}raidCd=Math.max(20,46-S.day*5);toast(NAMES[g]+" to'g'oningizga kelyapti!",2.6);snd.tone(330,.2,.1,'triangle',0);snd.tone(262,.3,.1,'triangle',0,.18)}
  else if(t.g<ME&&g>ME&&Math.random()<.5)return;
  b.job={d:t,dir:-1,to:0};b.raid=t;route(b,t.x);b.st='go';say(b,'go')}}
function bots(dt){raidCd-=dt;truce-=dt;
 for(const b of BOT){if(S.ended&&b.st!=='bed'&&b.st!=='sleep'){const h=HOME[b.g],g0=GX[b.g];b.st='bed';b.raid=null;b.sw=-1;b.pick=null;b.path=[];if(b.p.z>4.6)b.path.push([g0,6.2],[g0,3.7]);b.path.push([g0,zc(g0)+4.4],[g0,zc(g0)-4.4],[g0,-15],h);if(Math.abs(b.p.x-P.x)<25)say(b,'tun')}if(b.st==='bed'&&!b.path.length){b.st='sleep';b.in=true}if(b.st==='sleep'){b.o.visible=false;continue}b.hold=(b.hold||0)-dt;b.cool-=dt;b.sayT-=dt;if(b.say&&b.sayT<0)b.say.visible=false;let sp=0;
  if(b.path.length){const [x,z]=b.path[0],dx=x-b.p.x,dz=z-b.p.z,d=Math.hypot(dx,dz);if(d<.4){b.path.shift();b.stuck=0}else{sp=b.spd*(b.st==='flee'?1.6:b.st==='idle'?.5:1.15);b.p.x+=dx/d*sp*dt;b.p.z+=dz/d*sp*dt;b.face+=adiff(Math.atan2(dx,dz),b.face)*Math.min(1,dt*9);const q=b.p.x,w=b.p.z;collide(b.p,.3);if(Math.hypot(b.p.x-q,b.p.z-w)>sp*dt*.8){b.p.x+=dz/d*sp*dt*1.2;b.p.z-=dx/d*sp*dt*1.2;b.stuck=(b.stuck||0)+dt;if(b.stuck>1.8){[b.p.x,b.p.z]=b.path[0];b.stuck=0}}}}
  else if(b.st==='plug'||b.st==='stuff')plugStep(b,dt);
  else if(b.st==='go'){const d=b.job.d;b.face+=adiff(Math.atan2(d.x-b.p.x,d.z-b.p.z),b.face)*Math.min(1,dt*9);if(d.g===ME&&near(d)<4.4&&!P.sit&&!P.ride)scare(b);else{b.st='hit';b.sw=0}}
  else if(b.st==='hit'){const J=b.job,d=J.d,a=b.sw,full=()=>J.dir>0?d.c>=J.to:d.c<=0;if(d.g===ME&&near(d)<4&&J.dir<0&&!P.sit&&!P.ride)scare(b);else{b.sw+=dt*1.5;if(a<.66&&b.sw>=.66&&!full())hitDam(d,J.dir,isIron(d)?.6:1,b.g);
    if(b.sw>=1){b.sw=0;if(full()){b.sw=-1;b.raid=null;if(J.dir<0&&d.g!==b.g){b.job={d:DAM[b.g],dir:1,to:GREED[b.g]};route(b,DAM[b.g].x);b.st='go'}else{b.st='idle';b.cool=RR(12,22);const h=home(b);route(b,h.x,true,h.z);if(J.dir>0)say(b,'ha')}}}}}
  else if(b.st!=='bed'){if(b.st==='flee')b.st='idle';b.wait-=dt;if(b.cool<=0){b.cool=RR(4,8);if(S.tut>=2)think(b)}
   if(b.st==='idle'&&b.wait<=0&&!b.path.length){b.wait=RR(1,3.5);const t=S.tut>3&&TREES[b.g].find(t=>t.crop>=1);if(t){b.path=[[t.x+.7,t.z+.6]];b.pick=t}else{b.pick=null;const h=home(b);b.path=[[h.x,h.z]]}}}
  if(b.pick&&b.pick.crop>=1&&Math.hypot(b.pick.x-b.p.x,b.pick.z-b.p.z)<1.4){b.pick.crop=0;b.pick.shake=1;drawTree(b.pick);S.score[b.g]+=NF;b.pick=null;b.wait=.7;b.o.pk=.7}
  const vis=Math.abs(b.p.x-Fx())<45||mode==='intro';b.o.visible=vis;if(vis){b.o.position.set(b.p.x,groundY(b.p.x,b.p.z),b.p.z);b.o.rotation.y=b.face;const f=clamp(cam.position.distanceTo(b.o.position)/13,.3,1.5);b.lb.scale.set(2.1*f,.59*f,1);b.lb.position.y=2.12+.24*f;if(b.say){b.say.scale.set(b.sw0*f*.95,.7*f,1);b.say.position.y=2.2+.95*f}animate(b.o,sp,dt,b.sw)}}}

/* ---------- qo'shnichilik: do'stlik, tiqin, savdo, quvur ---------- */
const mood=(g,d)=>{if(g!==ME)S.mood[g]=clamp(S.mood[g]+d,0,100)};
const INP=JX.map((x,g)=>({x,z:3.5,g}));
const PLT={loy:{n:'Loy',p:0,d:'Tekin. Tez yopiladi, tez topiladi',t:2.6},tarvuz:{n:'Tarvuz',p:8,d:"Kirishga roppa-rosa tiqiladi. Topgan odam yeb ketadi",t:4},eshak:{n:'Eshak',p:45,d:"Turib olib suv ichadi. Uni qo'zg'atish juda qiyin",t:11}};
const PLO=GX.map(()=>null);
const plugObj={loy(G){const b=new Bld();for(let k=0;k<12;k++)b.add(ICO,[0x7f5a39,0x6d4c30,0x8d6846][k%3],RR(-.45,.45),-.2+RR(0,.45),RR(-.35,.35),.75,.6,.65,k,k*2,0,.35);b.mesh(G)},
 tarvuz(G){const b=new Bld();b.add(new THREE.SphereGeometry(.62,20,14),0x2f7a34,0,.12,0,1.12,1,1);for(let k=0;k<9;k++)b.add(new THREE.TorusGeometry(.625,.035,5,18,Math.PI),0x17451f,0,.12,0,1.12,1,1,0,k*Math.PI/9,Math.PI/2);b.add(CYL,0x7a6a3a,.72,.16,0,.05,.2,.05,0,0,-1.1);b.mesh(G)},
 eshak(G){const b=new Bld(),c=0x8f8a84,d=0xe9e2d6,h=0x3a332f;b.add(CAP,c,0,.92,0,.56,.62,.6,Math.PI/2);b.add(SPH,d,0,.76,0,.46,.42,.9);for(const s of[-1,1])for(const z of[-.38,.4]){b.add(CAP,c,s*.17,.42,z,.15,.3,.15);b.add(CYL,h,s*.17,.05,z,.14,.12,.15)}b.add(CAP,c,0,1.2,.62,.26,.32,.3,.7);b.add(BOX,h,0,1.38,.5,.05,.34,.4,.7);b.add(CAP,h,0,.8,-.68,.07,.3,.07,.25);b.mesh(G);
  const H=new THREE.Group();H.position.set(0,1.42,.82);G.add(H);const q=new Bld();q.add(CAP,c,0,-.06,.14,.24,.22,.26,1.1);q.add(SPH,d,0,-.17,.36,.24,.2,.24);for(const s of[-1,1]){q.add(CAP,c,s*.13,.3,-.02,.09,.26,.06,0,0,-s*.25);q.add(CAP,0xd9a79a,s*.13,.3,.012,.05,.2,.05,0,0,-s*.25);q.add(SPH,0xffffff,s*.12,.05,.16,.08,.09,.06);q.add(SPH,0x14100e,s*.135,.05,.185,.045,.055,.04);q.add(SPH,0x4a3f3a,s*.05,-.15,.47,.03,.03,.02)}q.mesh(H);G.H=H;G.rotation.y=Math.PI}};
function setPlug(g,t){if(PLO[g]){scene.remove(PLO[g]);PLO[g]=null}S.plug[g]=t||0;INB[g]=t?1:0;if(!t)return;const G=new THREE.Group();G.position.set(JX[g],t==='eshak'?-.36:-.1,t==='eshak'?3.9:3.6);plugObj[t](G);PLO[g]=G;G.t=t;scene.add(G)}
function donkeys(dt){for(const G of PLO)if(G&&G.H){const t=U.T.value+G.position.x,d=Math.sin(t*.45)>-.2;G.H.rotation.x=lerp(G.H.rotation.x,d?1.15+Math.sin(t*6)*.06:-.05,Math.min(1,dt*2.4));G.H.position.y=lerp(G.H.position.y,d?.98:1.42,Math.min(1,dt*2.4));G.H.rotation.y=d?0:Math.sin(t*.9)*.5;if(Math.random()<dt*.05&&near(G.position)<20)snd.bray(snd.vol(G.position))}}
const LN_PLUG={loy:["Loy?! Kim tiqdi buni?","Yana loy... ketmonim qani?"],tarvuz:["Ariqda tarvuz?! Pishganmikan?","Tarvuz! Bugun bayram ekan"],eshak:["Eshak?! Kimniki bu?","Tur, jonivor, suv kerak!"]},LN_OFF={loy:['Mana, suv ochildi!'],tarvuz:["Shirin ekan, rahmat noma'lumga!","Po'chog'ini Sobirga tashlayman"],eshak:["Sabzi berdim, zo'rg'a ketdi!","Eshakdan ham qaysar ekanman"]},any=a=>a[Math.random()*a.length|0];
function plugStep(b,dt){const g=b.st==='stuff'?ME:b.g;b.face+=adiff(Math.atan2(JX[g]-b.p.x,3.6-b.p.z),b.face)*Math.min(1,dt*9);const o=b.k;b.k+=dt;
 const back=()=>{b.st='idle';b.raid=null;b.sw=-1;b.cool=RR(8,14);const h=home(b);route(b,h.x,true,h.z)};
 if(b.st==='stuff'){if(near(INP[ME])<5&&!P.sit&&!P.ride){scare(b);return}b.sw=(b.k*1.5)%1;if(b.k>2.2){setPlug(ME,'tarvuz');snd.plop(.8*snd.vol(INP[ME]));toast(NAMES[b.g]+" suv kirishingizga tarvuz tiqib ketdi!",3);say(b,'Endi biz tengmiz!');mood(b.g,14);back()}return}
 const t=S.plug[g];if(!t){back();return}
 if(o<=0){say(b,any(['Suv qani?','Voy, suvim yo\'qoldi!','Ariqda bor, menda yo\'q?']),2.2)}b.face+=o<2.4?Math.sin(b.k*4)*.06:0;b.o.pk=o<1.2?.6:b.o.pk;
 if(o<2.4&&b.k>=2.4){say(b,any(LN_PLUG[t]),3);if(t==='eshak')snd.bray(snd.vol(INP[g]));if(near(INP[g])<9&&!P.sit){b.see=1}}
 if(b.k>4&&b.k<4+PLT[t].t){b.sw=(b.k*1.4)%1;if(Math.floor(o*1.4)!==Math.floor(b.k*1.4)){if(t==='eshak')say(b,any(['Tur!','Yur, jonim!','Qimirla-chi!','Sabzi beraman!']),1.2);snd.dig(INP[g],.5)}}
 if(b.k>=4+PLT[t].t){b.sw=-1;setPlug(g,0);splash(JX[g],-.2,3.6,40,2.8,.15);snd.surge(INP[g],.6);if(b.see){b.see=0;mood(g,-14);say(b,"Sizmisiz bu ishni qilgan?!",3.2);if(near(b.p)<14)toast(NAMES[g]+' sizdan xafa bo\'ldi',2)}else{const z=BOT.filter(q=>q.g!==g&&q.st!=='sleep'),w=any(z);say(b,any([...LN_OFF[t],w?NAMES[w.g]+"ning ishi bu!":LN_OFF[t][0]]),3.2);if(w&&Math.abs(w.p.x-b.p.x)<40)setTimeout(()=>say(w,'Men emas!'),1500)}
  back()}}
function inlet(g){if(INB[g]){const t=S.plug[g];if(g!==ME||true){setPlug(g,0);splash(JX[g],-.2,3.6,40,2.8,.15);snd.surge(P,.6);P.sw=0;actHit={k:'',o:INP[g]}}if(g===ME&&t==='tarvuz'){coin(6,P);toast("Tarvuzni yeb qo'ydingiz. Mazza!",2)}else toast('Suv yo\'li ochildi',1.4);save();return}
 sh.dataset.lock='';sh.g=g;open(`<h2>${NAMES[g]}ning suv yo'li</h2><p>Nima tiqamiz? Yoningizda tursa, sizdan gumon qiladi.</p><div class="rows">`+Object.keys(PLT).map(k=>{const q=PLT[k];return`<div class="row"><b>${q.n}</b><span>${q.d}</span><button data-b="_p${k}" ${S.coins<q.p?'disabled':''}>${q.p?q.p+' tanga':'Tekin'}</button></div>`}).join('')+'</div>'+CL)}
/* suhbat */
const TK={0:{hi:["Assalomu alaykum, bolam. Suv bor joyda baraka bor.","Kel, o'tir. Shoshgan suv dengizga yetmaydi."],joke:"Yoshligimda ariq shunaqa katta ediki, baliqlar yo'l so'rardi!"},1:{hi:["Ko'rdingmi olmalarimni? Qo'ni-qo'shni hasadda!","Mening bog'im tumanda birinchi. O'zim aytdim."],joke:"Olmam shunaqa og'irki, daraxt o'rniga o'zimni suyab qo'yaman!"},3:{hi:["Voy, qo'shni! Eshitdingizmi, Botir yana ariqqa yiqilibdi!","Keling-keling, choy damlab qo'yganman!"],joke:"Tovug'im tuxum qo'ysa, butun mahallaga e'lon qiladi. Mendan o'rgangan!"},4:{hi:["Salom! Bir zo'r reja bor, lekin hozircha sir.","Aka, suvga kim birinchi sakraydi?"],joke:"Kecha to'g'on qurdim, ertalab o'zim ichida qolib ketibman!"}};
let HG=null;TK[2]=TK[2]||TK[1];
const friend=g=>{const m=S.mood[g];return m>75?"Qadrdon do'st":m>55?"Yaxshi qo'shni":m>35?'Oddiy tanish':m>18?'Sal xafa':'Qattiq arazlagan'};
function chat(g,line,acts){sh.dataset.lock='';sh.g=g;open(`<div class="who"><i style="background:${GCOL[g]}">${NAMES[g][0]}</i><div><h2>${NAMES[g]}</h2><p>${friend(g)}</p><span class="mb"><u style="width:${S.mood[g]}%"></u></span></div></div><p class="ln">${line}</p><div class="acts">${acts.map(([k,t,d,off])=>`<button data-b="_${k}" ${off?'disabled':''}><b>${t}</b>${d?`<span>${d}</span>`:''}</button>`).join('')}</div>`);snd.talk(g)}
function talkSheet(g,line){const n=need(g),up=g<ME,c=askCost(g);chat(g,line||(S.mood[g]<20?"Nima kerak sizga? Men xafaman.":n<.35?"Daraxtlarim quriyapti, qo'shni... bir qultum suv bo'lsa!":any(TK[g].hi)),[
 up&&['ask',"Suv so'rash",DAM[g].c>0?(c?c+" tanga beraman, to'g'onini ochadi":"Do'stona iltimos, tekin"):"To'g'oni hozir ochiq",DAM[g].c<=0||S.coins<c],
 ['sell','Suv sotish',!S.up.motor?'Motor nasos kerak':S.debt>0?'Avval tok qarzini to\'lang':deal?'Hozir boshqaga suv ketyapti':n>.65?"Bog'i to'q":'Narxini kelishamiz',!S.up.motor||S.debt>0||!!deal||n>.65],
 ['gift','Meva sovg\'a qilish',S.basket.length>=8?'Savatdan 8 ta meva':'Savatda 8 ta meva yo\'q',S.basket.length<8],
 ['joke','Gurunglashish',"Kulgili gap eshitasiz"],['bye','Xayrlashish','']].filter(Boolean))}
const askCost=g=>S.mood[g]>70?0:Math.round(10+(70-S.mood[g])*.45);
function haggle(g){const f=price(g)+Math.round((S.mood[g]-50)*.12);HG={g,f,p:Math.max(5,Math.round(f*.62)),n:0,mx:f*RR(1.15,1.6)};hgShow(any([`${HG.p} tanga beraman. Yaxshi narx!`,`Qo'shnichilik hurmati, ${HG.p} tanga bo'la qolsin.`]))}
function hgShow(l){const{g,p}=HG;chat(g,l,[['hy',`Roziman, ${p} tanga`,"Suv 26 soniya oqadi"],['hu',"Ko'proq so'rash",HG.n?"Ehtiyot bo'ling, ketib qolishi mumkin":'Savdolashamiz'],['hf','Tekinga berish',"Do'stlik kuchayadi"],['bye','Sotmayman','']])}
function deliver(g,p){close();S.motorOn=true;sell2(g,p);const b=BOT.find(b=>b.g===g);if(b)say(b,p?'Kelishdik!':'Umringizdan baraka toping!',3)}
function social(k){const g=sh.g,b=BOT.find(b=>b.g===g);
 if(k[0]==='p'){const t=k.slice(1),q=PLT[t];if(S.coins<q.p)return;S.coins-=q.p;close();setPlug(g,t);snd.plop();if(t==='eshak')snd.bray();splash(JX[g],-.2,3.6,20,2);toast({loy:'Yopildi. Endi sekin ketamiz...',tarvuz:'Roppa-rosa sig\'di!',eshak:"Eshak joyiga o'rnashdi"}[t],2);b.cool=Math.min(b.cool,RR(5,9));if(near(b.p)<7&&b.o.visible){mood(g,-12);say(b,'Hoy! Ko\'rib turibman!',3)}save();return}
 if(k==='bye'){close();return}
 if(k==='joke'){if(!b.jk||U.T.value-b.jk>45){b.jk=U.T.value;mood(g,4)}talkSheet(g,TK[g].joke);return}
 if(k==='gift'){S.basket.splice(0,8);mood(g,18);save();talkSheet(g,any(["Voy, rahmat! O'zim ham shuncha shirinini ko'rmaganman.","Shuncha meva menga? Endi siz bilan do'stmiz!"]));return}
 if(k==='ask'){const c=askCost(g);if(S.coins<c)return;S.coins-=c;mood(g,-2);close();b.job={d:DAM[g],dir:-1,to:0};b.raid=null;b.sw=-1;b.pick=null;route(b,DAM[g].x);b.st='go';b.hold=40;say(b,c?"Bo'pti, ochaman":"Siz uchun jonim bilan!",3);toast(NAMES[g]+" to'g'onini ochgani ketdi",2);return}
 if(k==='sell'){haggle(g);return}
 if(!HG)return;
 if(k==='hy'){mood(g,5);deliver(g,HG.p);HG=null;return}
 if(k==='hf'){mood(g,26);deliver(g,0);HG=null;return}
 if(k==='hu'){HG.n++;const nx=Math.round(HG.p*RR(1.16,1.3))+1;if(nx>HG.mx||HG.n>4){mood(g,-6);const q=g;HG=null;close();b.cool=Math.max(b.cool,12);say(b,any(["Unda yomg'irni kutaman!","Bu narxga dengiz olaman!",'Suvmi bu yoki oltinmi?']),3.4);toast(NAMES[q]+' savdodan ketdi',2);return}HG.p=nx;mood(g,-1);hgShow(any([`Voy, insof qiling! Mayli, ${nx} tanga.`,`Cho'ntagim yig'layapti... ${nx} tanga!`,`Siz bilan savdo qilish eshak minishdan qiyin. ${nx} tanga!`]))}}
/* yashirin quvur */
const PIPE=(()=>{const G=new THREE.Group(),b=new Bld();limbGeo(b,0x2b3338,[[0,-.75,0],[0,-.1,.55],[0,.32,1.35],[0,.3,2],[0,-.12,2.5]],.12,.12);b.add(CYL,0x4a565c,0,-.75,0,.34,.16,.34);for(let k=0;k<16;k++)b.add(CONE,[0x5f8f2c,0x7aa83c][k%2],Math.sin(k*2.4)*.32,.42,1.6+Math.cos(k*2.4)*.4,.07,.5,.07,Math.cos(k)*.4,0,Math.sin(k)*.4);b.add(SPH,0xffc53a,.1,.66,1.7,.14,.09,.14);b.mesh(G);G.visible=false;scene.add(G);return G})();
function setPipe(i){S.pipe=i;PIPE.visible=i>=0;if(i<0)return;const c=cells[i];PIPE.position.set(c.x,0,c.z);let nx=-c.tz,nz=c.tx;if(nz<0){nx=-nx;nz=-nz}PIPE.rotation.y=Math.atan2(nx,nz)}
let chatT=9;const IDLE={0:["Suv tekin, mehnat qimmat","Belim og'riydi, ketmonim esa yosh","Yoshligimda ariq daryodek edi"],1:["Olmalarim gazetaga chiqsa kerak","To'g'onim Xitoy devoridan mustahkam!","Kim aytdi meni ziqna deb?"],3:["O'rikdan murabbo qilaman!","Voy, tovuq oshimni yeb qo'yibdi","Eshitdingizmi? Sobir yana maqtanyapti"],4:["Bir kun men ham motor olaman!","Suvga sakrasammikan?","Kim eng tez yuguradi? Men!"]};
IDLE[2]=IDLE[2]||IDLE[1];
function gossip(dt){donkeys(dt);S.bill+=dt*.012*NIGHTK*DEC.reduce((a,d)=>a+(d.t==='lamp'&&d.on?1:0),0);chatT-=dt;if(chatT<0){chatT=RR(9,18);const b=any(BOT);if(b.st==='idle'&&near(b.p)<26)say(b,any(IDLE[b.g]),3.4)}
 if(S.pipe>=0){const c=cells[S.pipe],a=Math.min(W[S.pipe]*2.2*DX*.12,1.15*dt);W[S.pipe]-=a/(2.2*DX);addAt(ME,GN+1,a);if(a>.2*dt&&Math.abs(c.x-P.x)<25&&Math.random()<dt*9)splash(c.x,wy(S.pipe),c.z,1,.7,.1);
  if(NIGHTK<.4)for(const b of BOT)if(b.st!=='sleep'&&b.p.z<4.4&&Math.hypot(b.p.x-c.x,b.p.z-c.z)<5&&Math.random()<dt*.35){setPipe(-1);say(b,any(["Bu qanaqa ilon?!","Iye, quvur! Kimniki?"]),3);mood(b.g,-10);toast(NAMES[b.g]+' yashirin quvurni topib oldi!',2.6);break}}}

/* ---------- yuk mashinasi ---------- */
const TRK=(()=>{const G=new THREE.Group(),b=new Bld(),c=0x2f86b8;b.add(BOX,c,1.75,1.25,0,1.5,1.25,1.8,0,0,0,.03);b.add(BOX,c,1.7,2.05,0,1.2,.5,1.66,0,0,0,.05);b.add(BOX,0xf4f1e6,1.72,2.34,0,1.3,.1,1.74);b.add(BOX,c,2.7,.98,0,.75,.72,1.66,0,0,0,.04);b.add(BOX,0xd9dde0,3.12,.62,0,.14,.2,1.9);for(let k=0;k<6;k++)b.add(BOX,0xd9dde0,3.08,1.02,-.4+k*.16,.05,.4,.06);
 b.add(BOX,0x9fd0dc,2.33,2,0,.05,.44,1.44);for(const s of[-1,1]){b.add(BOX,0x9fd0dc,1.75,2,s*.835,.8,.42,.03);b.add(SPH,0xffc53a,3.06,.78,s*.72,.12,.12,.12);b.add(BOX,0xa87848,-.75,1.32,s*.95,3.5,.62,.07);b.add(BOX,0xd8432b,-.75,1.32,s*.99,3.5,.1,.02);for(let k=0;k<4;k++)b.add(BOX,0x7b5530,-2.4+k*1.1,1.32,s*1,.1,.7,.06)}b.add(BOX,0x7b5530,-.75,.98,0,3.6,.12,1.95);b.add(BOX,0xa87848,-2.5,1.32,0,.07,.62,1.9);b.add(BOX,0xa87848,.98,1.4,0,.07,.8,1.9);b.add(BOX,0x3a4248,.3,.72,0,5.2,.2,.8);b.mesh(G);
 const w=[];for(const x of[2.15,-1.5])for(const s of[-1,1]){const q=new Bld();q.add(CYL,0x24282b,0,0,0,1,.32,1,Math.PI/2);q.add(CYL,0xd9dde0,0,0,s*.02,.5,.33,.5,Math.PI/2);for(let k=0;k<5;k++)q.add(BOX,0x8a949a,Math.cos(k*1.257)*.17,Math.sin(k*1.257)*.17,s*.17,.07,.07,.03);const m=q.mesh(G);m.position.set(x,.5,s*.88);w.push(m)}
 const hl=new Bld();for(const s of[-1,1])hl.add(SPH,0xfff0c0,3.09,1.05,s*.62,.1,.26,.26);hl.mesh(G,bulbM).castShadow=false;const f=new THREE.InstancedMesh(new THREE.SphereGeometry(.15,8,6),new THREE.MeshLambertMaterial(),70);f.frustumCulled=false;f.count=0;for(let i=0;i<70;i++){setI(f,i,-2.25+i%12*.27,1.12+Math.floor(i/36)*.2,-.7+(Math.floor(i/12)%3)*.62+(i%2)*.16,1);f.setColorAt(i,TC.set(KIND[i%4].c))}G.add(f);G.visible=false;scene.add(G);G.f=f;G.w=w;return G})();
const TT=[75,160,245];let tk={on:false,x:-94,v:0,i:0,w:0,n:0,h:0};
function truck(dt){if(!tk.on){for(const t of TT)if(S.t>=t&&S.t-dt*1.01<t&&!S.ended&&S.tut>=6){tk={on:true,x:-94,v:0,i:0,w:0,n:0,h:0};TRK.visible=true;snd.horn(.5);if(!S.tr1){S.tr1=1;toast("Yuk mashinasi kelyapti! Qutidagi mevani 1.4 baravar qimmat oladi",4)}else if(S.box.f.length||S.box.n)toast('Yuk mashinasi kelyapti',1.8)}if(!tk.on)return}
 const z=pathZ(tk.x),ahead=P.x-tk.x,blk=!P.ride&&Math.abs(P.z-z)<1.7&&ahead>2&&ahead<7.5;tk.h-=dt;let goalV=9;const st=tk.i<NG?GX[tk.i]-.6:999;
 if(tk.w>0){goalV=0;tk.w-=dt;if(tk.w<=0){tk.i++;snd.horn(.25*snd.vol({x:tk.x,z}))}}else if(st-tk.x<6)goalV=Math.max(.6,(st-tk.x)*1.7);if(blk){goalV=0;if(tk.h<0){tk.h=1.4;snd.horn(.9);toast("Yo'l bering!",.9)}}
 tk.v=lerp(tk.v,goalV,Math.min(1,dt*(goalV<tk.v?5:1.2)));tk.x+=tk.v*dt;
 if(tk.w<=0&&tk.i<NG&&tk.x>=st-.12){tk.w=tk.i===ME?4.5:2.6;tk.v=0;if(tk.i===ME)load1();else{tk.n+=10;for(let k=0;k<8;k++)fly(new V3(GX[tk.i]+1.5,1.2,z+3.4),()=>sv2.set(tk.x-1,1.7,z),KIND[k%4].c,k*.12)}}
 TRK.f.count=Math.min(70,tk.n);const y=height(tk.x,z);TRK.position.set(tk.x,y+Math.abs(Math.sin(tk.x*1.7))*.03*clamp(tk.v),z);TRK.rotation.y=-Math.atan((pathZ(tk.x+.5)-pathZ(tk.x-.5)));TRK.rotation.z=Math.sin(tk.x*.9)*.008*tk.v;TRK.w.forEach(w=>w.rotation.z-=tk.v*dt/.5);
 for(const ox of[2,.3,-1.6]){const dx=P.x-tk.x-ox,dz=P.z-z,d=Math.hypot(dx,dz);if(d<1.35&&d>0&&P.y<2){P.x=tk.x+ox+dx/d*1.35;P.z=z+dz/d*1.35}}
 const v=snd.vol({x:tk.x,z});tk.s=(tk.s||0)-dt;if(tk.s<0&&v>.05){tk.s=.11;snd.tone(58+tk.v*4,.14,.07*v,'triangle',52+tk.v*4)}if(Math.random()<dt*(tk.v>1?7:3))emit(tk.x-2.7,.5,z+.5,-.5,.3,0,.9,.35,'#a9a49a',-.4,.3);
 if(tk.x>95){tk.on=false;TRK.visible=false}}
function load1(){const B=S.box;if(!B.f.length&&!B.n){toast("Mashina kutdi, quti bo'sh ekan",1.8);return}const v=Math.round(B.f.reduce((a,k)=>a+KIND[k].v,0)*1.4)+B.v,z=pathZ(tk.x),m=[...B.f];m.slice(0,22).forEach((k,i)=>fly(new V3(BOXP.x,1,BOXP.z),()=>sv2.set(tk.x-1.2,1.8,z),KIND[k].c,i*.09,()=>snd.pick(i)));tk.n+=m.length+B.n*2;toast(`${m.length} meva${B.n?', '+B.n+' sharbat':''} sotildi: +${v} tanga`,3);S.box={f:[],n:0,v:0};setTimeout(()=>{coin(v,topOn?{x:TC0.x,z:TC0.z}:BOXP);drawBox();save()},1500)}
/* ---------- bog' ichida yo'l topish: tosh yo'lni afzal ko'radi ---------- */
const PF={d:new Float32Array(GN*GR),q:new Int16Array(GN*GR),v:new Uint8Array(GN*GR)};
const blocked=(c,r)=>{const d=decAt(c,r);return d&&d.t!=='road'||!!treeAt(ME,c,r)};
function pathG(ax,az,bx,bz,wd){const cl=(x,z)=>{const[,c,r]=cellAt(x,z);return[clamp(c,0,LEV[LVL[ME]][0]-1),clamp(r,0,LEV[LVL[ME]][1]-1)]},[ac,ar]=cl(ax,az),[bc,br]=cl(bx,bz),S0=br*GN+bc,E=ar*GN+ac,{d,q,v}=PF;d.fill(1e9);v.fill(0);d[S0]=0;q[S0]=-1;const cost=new Map();
 for(const t of TREES[ME])cost.set(t.r*GN+t.c,60);for(const o of DEC){const s=SZ[o.t]||[1,1];for(let i=0;i<s[0];i++)for(let j=0;j<s[1];j++)cost.set((o.r+j)*GN+o.c+i,o.t==='road'?1:60)}
 const op=[S0];while(op.length){let m=0;for(let i=1;i<op.length;i++)if(d[op[i]]<d[op[m]])m=i;const i=op[m];op[m]=op.at(-1);op.pop();if(v[i])continue;v[i]=1;if(i===E)break;const c=i%GN,r=i/GN|0;for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]]){const C1=c+x,R1=r+y;if(!owned(ME,C1,R1))continue;const j=R1*GN+C1,k=cost.get(j)??(DUG[ME][j]>.5?(POOL[ME][j]?25:wd?9:4):2.4),n=d[i]+k;if(n<d[j]){d[j]=n;q[j]=i;op.push(j)}}}
 const P1=[];let i=E,g=0;while(i>=0&&g++<300&&d[i]<1e8){P1.push(i);i=q[i]}const O=[];for(let k=1;k<P1.length-1;k++)if(P1[k+1]-P1[k]!==P1[k]-P1[k-1])O.push([cellX(ME,P1[k]%GN),cellZ(P1[k]/GN|0)]);O.push([bx,bz]);return O}
/* ---------- eshak arava ---------- */
const ARV={p:{x:GX[ME]+3,z:9},cx:GX[ME]+3,cz:11.2,ca:Math.PI,cp:{x:0,z:0},face:Math.PI,path:[],st:'come',w:0,lazy:0,calm:50,ph:0,sayT:0,g:ME,sp:0};
const DNK=(()=>{const G=new THREE.Group(),b=new Bld(),c=0x9a938b,d=0xeee6da,h=0x3a332f;b.add(CAP,c,0,.95,0,.52,.6,.56,Math.PI/2);b.add(SPH,d,0,.78,0,.44,.42,.95);b.add(CAP,c,0,1.22,.58,.25,.34,.29,.7);b.add(BOX,h,0,1.42,.47,.05,.36,.42,.7);b.add(CAP,h,0,.85,-.62,.06,.3,.06,.25);b.add(BOX,0xb5302a,0,1.25,-.02,.6,.05,.62);b.add(BOX,0xf1c04b,0,1.275,-.02,.46,.03,.46);b.add(new THREE.TorusGeometry(.25,.055,6,16),0x7b4a26,0,1.13,.42,1,1.2,1,.35);for(let k=0;k<5;k++)b.add(SPH,k%2?0x2f7fd0:0xffc53a,Math.cos(k*.6+2)*.0+(k-2)*.09,.86+Math.abs(k-2)*.05,.6,.06,.06,.06);b.mesh(G,SKINM);
 G.L=[[-.16,.36],[.16,.36],[-.16,-.36],[.16,-.36]].map(([x,z])=>{const l=new THREE.Group();l.position.set(x,.78,z);G.add(l);const q=new Bld();q.add(CAP,c,0,-.18,0,.16,.24,.17);q.add(CAP,c,0,-.48,0,.11,.24,.11);q.add(CYL,h,0,-.72,.01,.13,.12,.15);q.mesh(l,SKINM);return l});
 const H=new THREE.Group();H.position.set(0,1.5,.78);G.add(H);const q=new Bld();q.add(CAP,c,0,-.06,.14,.24,.22,.26,1.1);q.add(SPH,d,0,-.17,.36,.24,.2,.24);for(const s of[-1,1]){q.add(CAP,c,s*.13,.32,-.02,.09,.28,.06,0,0,-s*.25);q.add(CAP,0xd9a79a,s*.13,.32,.012,.05,.22,.05,0,0,-s*.25);q.add(SPH,0xffffff,s*.12,.05,.16,.08,.09,.06);q.add(SPH,0x14100e,s*.135,.05,.185,.045,.055,.04);q.add(SPH,0x4a3f3a,s*.05,-.15,.47,.03,.03,.02);q.add(BOX,0xb5302a,s*.125,-.06,.2,.02,.05,.3)}q.add(OCT,0xff5a4a,.17,.24,.08,.12,.12,.12);q.mesh(H,SKINM);G.H=H;G.visible=false;scene.add(G);return G})();
const ACT=(()=>{const G=new THREE.Group(),b=new Bld();b.add(BOX,0xa87848,0,.72,0,1.5,.09,2);for(const s of[-1,1]){b.add(BOX,0x9a6b3f,s*.74,.95,0,.07,.4,2);for(let k=0;k<4;k++)b.add(BOX,0x7b5530,s*.78,.92,-.85+k*.56,.06,.5,.09);b.add(CYL,0x7b5530,s*.42,.78,1.75,.07,1.9,.07,Math.PI/2)}b.add(BOX,0x9a6b3f,0,.95,-.98,1.5,.4,.07);b.add(BOX,0x9a6b3f,0,.95,.98,1.5,.4,.07);b.add(CYL,0x4b5157,0,.52,0,.09,1.75,.09,0,0,Math.PI/2);b.mesh(G);
 G.W=[-1,1].map(s=>{const q=new Bld();q.add(new THREE.TorusGeometry(.5,.055,6,22),0x5e3d20,0,0,0,1,1,1,0,Math.PI/2);for(let k=0;k<4;k++)q.add(BOX,0x7b5530,0,0,0,.05,.98,.05,k*.785);q.add(CYL,0x4b5157,0,0,0,.17,.12,.17,0,0,Math.PI/2);const m=q.mesh(G);m.position.set(s*.92,.53,0);return m});
 const f=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshLambertMaterial(),60);f.count=0;f.frustumCulled=false;f.setColorAt(0,TC);G.add(f);G.f=f;G.j=[0,1,2,3,4,5].map(k=>{const m=bottle(new Bld()).mesh(G);m.position.set(-.55+k%3*.2,.78,-.75+(k/3|0)*.22);m.visible=false;return m});G.visible=false;scene.add(G);return G})();
ARV.o=DNK;
function offCart(){P.cart=0;P.x=ARV.cx+Math.cos(ARV.ca)*1.6;P.z=ARV.cz-Math.sin(ARV.ca)*1.6;P.y=groundY(P.x,P.z);P.vy=3;P.air=1}
function stall(){const x=FAB?FAB.x+.2:GX[ME]+2.4,z=FAB?FAB.z+3.1:cellZ(2);const[,c0,r0]=cellAt(x,z);let b=null;for(let c=0;c<GN;c++)for(let r=0;r<GR;r++)if(owned(ME,c,r)&&!blocked(c,r)&&dug(ME,c,r)<.5){const d=Math.hypot(c-c0,r-r0);if(!b||d<b.d)b={c,r,d}}return b?[cellX(ME,b.c),cellZ(b.r)]:[x,z]}
const aLoad=()=>S.cart.f.length+S.cart.n*2;
function arava(dt){const A=ARV,on=!!S.up.arava;DNK.visible=ACT.visible=on;if(!on)return;const g=GX[ME],zb=zc(g);A.sayT-=dt;if(A.say&&A.sayT<0)A.say.visible=false;A.zz=S.ended&&A.st==='wait';A.calm-=dt;
 if(A.st==='come'&&!A.path.length){const[x,z]=stall();if(A.p.z<4.6){A.path=[[g+3,-14.6],[g,-13],[g,zb-4.2],[g,zb+4.4],[g,3.6],[g,6.8],...pathG(g,6.8,x,z,1)]}else A.path=pathG(A.p.x,A.p.z,x,z,1);A.st='back'}
 if(A.st==='back'&&!A.path.length){A.st='wait';A.w=0}
 if(A.st==='wait'){A.w+=dt;const fd=DEC.find(d=>d.t==='fab');if(FAB&&S.jn&&Math.hypot(FAB.x-A.p.x,FAB.z-A.p.z)<6.5&&(A.jt=(A.jt||0)+dt)>1.5){A.jt=0;const k=Math.min(3,S.jn),v=Math.round(S.jv*k/S.jn);S.jn-=k;S.jv-=v;S.cart.n+=k;S.cart.v+=v;if(near(A.p)<14)snd.tone(2100,.1,.03,'sine',2500)}
  const soon=TT.some(t=>S.t>t-26&&S.t<t-4),L=aLoad();if(!S.ended&&(A.go||L>=30||L&&A.w>32||L&&soon&&A.w>3)){A.go=0;A.st='go';A.path=[...pathG(A.p.x,A.p.z,g,6.8,1),[g,3.6],[g,zb+4.4],[g,zb-4.2],[g,-13],[BOXP.x+1.2,-13.4]];if(L&&Math.random()<.5)say(A,any(['I-a! Ketdik!','Yo\'l bering!','Og\'ir ekan-ku...']),2.2)}else if(S.ended)A.go=0}
 if(A.st==='go'&&!A.path.length){A.st='drop';A.w=0;const n=S.cart.f.length;if(near(BOXP)<25)S.cart.f.slice(0,20).forEach((k,i)=>fly(new V3(A.cx,1.1,A.cz),()=>sv2.set(BOXP.x,.7,BOXP.z),KIND[k].c,i*.07,()=>snd.pick(i)))}
 if(A.st==='drop'&&(A.w+=dt)>1.8){S.box.f.push(...S.cart.f);S.box.n+=S.cart.n;S.box.v+=S.cart.v;S.cart={f:[],n:0,v:0};drawBox();A.st='come';A.path=[];if(!S.ar1){S.ar1=1;toast("Bo'zcha yukni qutiga tushirdi",2)}}
 // harakat va qaysarlik
 let v=0;if(A.lazy>0){A.lazy-=dt;if(A.lazy<=0)say(A,'Mayli, ketdim',1.6)}else if(A.path.length){const rd=onRoad(A.p.x,A.p.z)||A.p.z<4&&Math.abs(A.p.x-g)<1.5;v=rd?4.6:2.5;const[x,z]=A.path[0],dx=x-A.p.x,dz=z-A.p.z,d=Math.hypot(dx,dz);if(d<.55)A.path.shift();else{A.face+=adiff(Math.atan2(dx,dz),A.face)*Math.min(1,dt*5);A.sp=lerp(A.sp,v,Math.min(1,dt*2.5));A.p.x+=dx/d*A.sp*dt;A.p.z+=dz/d*A.sp*dt}
  if(A.calm<0&&Math.random()<dt*(rd?.012:.05)){A.lazy=RR(4,7);A.calm=RR(35,60);snd.bray(snd.vol(A.p));say(A,any(['I-a! Charchadim!','Bir qadam ham yurmayman!','Avval sabzi!']),3.4)}}
 if(!v)A.sp=lerp(A.sp,0,Math.min(1,dt*6));const s=A.sp;A.ph+=s*dt*2.6;
 // arava eshak ortidan ergashadi
 {const hx=A.p.x-Math.sin(A.face)*.35,hz=A.p.z-Math.cos(A.face)*.35,dx=hx-A.cx,dz=hz-A.cz,d=Math.hypot(dx,dz)||1,L=2.15;A.cx=hx-dx/d*L;A.cz=hz-dz/d*L;A.ca=Math.atan2(dx,dz);A.cp.x=A.cx;A.cp.z=A.cz}
 if(Math.abs(A.p.x-Fx())>48)return;const y=groundY(A.p.x,A.p.z),cy=groundY(A.cx,A.cz),t=U.T.value,m=clamp(s/2);DNK.position.set(A.p.x,y+Math.abs(Math.sin(A.ph))*.03*m,A.p.z);DNK.rotation.set(-Math.atan2(groundY(A.p.x+Math.sin(A.face)*.5,A.p.z+Math.cos(A.face)*.5)-y,.5)*.7,A.face,0);DNK.L.forEach((l,i)=>l.rotation.x=Math.sin(A.ph+(i===1||i===2?Math.PI:0))*.55*m);
 const gz=A.st==='wait'&&!A.zz&&Math.sin(t*.4)>0,z2=A.zz;DNK.H.rotation.x=lerp(DNK.H.rotation.x,A.lazy>0?-.35:gz?1.25+Math.sin(t*7)*.06:z2?.7:.12+Math.sin(A.ph*2)*.07*m,Math.min(1,dt*3));DNK.H.position.y=lerp(DNK.H.position.y,gz?1.02:z2?1.3:1.5,Math.min(1,dt*3));DNK.H.rotation.y=A.lazy>0?Math.sin(t*9)*.25:0;
 ACT.position.set(A.cx,cy,A.cz);ACT.rotation.set(0,A.ca,Math.sin(t*7)*.012*m);ACT.W.forEach(w=>w.rotation.x+=s*dt/.52);const n=Math.min(60,S.cart.f.length);if(ACT.f.count!==n){for(let i=ACT.f.count;i<n;i++){setI(ACT.f,i,-.58+(i%6)*.23,.86+Math.floor(i/30)*.17,-.35+(Math.floor(i/6)%5)*.27,1);ACT.f.setColorAt(i,TC.set(KIND[S.cart.f[i]].c))}ACT.f.count=n;ACT.f.instanceMatrix.needsUpdate=true;if(ACT.f.instanceColor)ACT.f.instanceColor.needsUpdate=true}ACT.j.forEach((b,i)=>b.visible=i<S.cart.n);
 if(s>.5&&near(A.p)<16){A.tk=(A.tk||0)-dt;if(A.tk<0){A.tk=.26;snd.tone(RR(300,380),.04,.045*snd.vol(A.p),'triangle',190)}}if(z2&&Math.random()<dt*.12)say(A,'Zzz...',2);
 if(A.say){const f=clamp(cam.position.distanceTo(DNK.position)/13,.3,1.5);A.say.scale.set(A.sw0*f*.95,.7*f,1);A.say.position.y=2.1+.8*f}
 if(!P.cart&&!P.sit&&!P.ride&&!topOn)for(const[x,z,R]of[[A.p.x,A.p.z,.75],[A.cx,A.cz,1.25]]){const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);if(d<R&&d>0){P.x=x+dx/d*R;P.z=z+dz/d*R}}}
/* ---------- ishchi va robot ---------- */
const HLP=[],WAGE=25,WN=['Anvar','Sherzod'],RN=['R-1','R-2'];
function robo(){const G=new THREE.Group(),b=new Bld(),c=0xf1ede2,t=0x1f8f96;for(const s of[-1,1]){b.add(CAP,0x2b3033,s*.28,.2,0,.24,.46,.36,Math.PI/2);for(let k=0;k<3;k++)b.add(CYL,0x8a949a,s*.41,.19,-.24+k*.24,.18,.03,.18,0,0,Math.PI/2)}b.add(BOX,0x3d4a4c,0,.42,0,.46,.16,.5);b.add(new THREE.CapsuleGeometry(.3,.34,6,16),c,0,.86,0);b.add(new THREE.CylinderGeometry(.306,.306,.12,16),t,0,.74,0);b.add(BOX,0x24312f,0,.98,.27,.26,.16,.06);b.add(CYL,0x8a949a,0,1.3,0,.1,.16,.1);b.mesh(G,SKINM);
 const H=new THREE.Group();H.position.y=1.46;G.add(H);const h=new Bld();h.add(new THREE.CapsuleGeometry(.19,.16,6,16),c,0,.02,0,1,1,1,0,0,Math.PI/2);h.add(BOX,0x1c2628,0,.02,.15,.4,.2,.1,0,0,0);h.add(CYL,0x8a949a,.12,.3,0,.03,.26,.03);h.add(SPH,0xd8432b,.12,.45,0,.09,.09,.09);for(const s of[-1,1])h.add(CYL,t,s*.29,.02,0,.16,.06,.16,0,0,Math.PI/2);h.mesh(H,SKINM);const e=new Bld();for(const s of[-1,1])e.add(SPH,0x7ff3ff,s*.09,.03,.2,.08,.1,.04);H.e=e.mesh(H,bulbM);H.e.castShadow=false;
 G.A=[-1,1].map(s=>{const a=new THREE.Group();a.position.set(s*.36,1.06,0);G.add(a);const q=new Bld();q.add(SPH,t,0,0,0,.16,.16,.16);q.add(CAP,0x8a949a,0,-.2,0,.08,.26,.08);q.add(CAP,c,0,-.42,.03,.12,.12,.12);for(const k of[-1,1])q.add(BOX,0x3d4a4c,k*.05,-.56,.05,.03,.12,.06);q.mesh(a,SKINM);return a});const bk=new Bld();bk.add(BOX,0xb48a5a,0,1,-.42,.5,.42,.34);bk.mesh(G);G.H=H;G.scale.setScalar(1.05);scene.add(G);return G}
function mkHelp(t,i){const o=t==='w'?person(i?{shirt:0xe07a3a,pants:0x4b4438,hat:0x2f5a3a,belt:0x3a2a20,basket:1}:{shirt:0x5a8fc0,pants:0x3d4a34,hat:0x5a2a2a,belt:0x3a2a20,basket:1}):robo();const h={t,i,o,p:{x:SRC.x-1.6+i*.9+(t==='r'?-4.4:0),z:t==='r'?5.6:8+i},face:0,path:[],load:[],jl:[0,0],st:'idle',w:1,sw:-1,g:ME,tea:RR(40,80),nm:t==='w'?WN[i]:RN[i]};const l=label(h.nm,t==='w'?'#7a5a34':'#1f8f96','#fff');l.position.y=t==='w'?2.35:2.2;o.add(l);h.lb=l;HLP.push(h)}
function staff(){for(const[t,k]of[['w','ishchi'],['r','robot']])for(let i=0;i<2;i++){const h=HLP.find(h=>h.t===t&&h.i===i);if(i<S.up[k]&&!h)mkHelp(t,i);if(i>=S.up[k]&&h){scene.remove(h.o);HLP.splice(HLP.indexOf(h),1)}}}
const hsay=(h,k)=>{say(h,k,2.6);h.sayT=2.6};
function hgo(h,x,z){const g=GX[ME],inn=h.p.z>4.6,to=z>4.6,far=q=>q<zc(g);h.path=[];if(inn&&to){h.path=pathG(h.p.x,h.p.z,x,z);return}if(inn&&!to)h.path.push(...pathG(h.p.x,h.p.z,g,6.8),[g,3.7]);if(!to&&z<-10&&h.p.z>-9.5)h.path.push([g,zc(g)+4.3],[g,zc(g)-4.3]);if(to&&!inn){if(h.p.z<-9.5)h.path.push([g,zc(g)-4.3],[g,zc(g)+4.3]);h.path.push([g,3.7],...pathG(g,6.8,x,z));return}h.path.push([x,z])}
const LNW={go:["Meva pishibdi!","Mana bu zo'r pishgan!"],box:['Hosil yo\'lda!','Voy, og\'ir ekan!'],tea:["Choy ichib olay, xo'jayin","5 daqiqa... 10 daqiqa dam"],no:['Ish yo\'qmi? Zo\'r!','Daraxtlarga suv bering, xo\'jayin']},LNR={go:['Bip. Meva aniqlandi.','Pishganlik: 100 foiz.'],box:['Yuk olindi. Bip.','Yo\'l bering, robot!'],no:['Kutish rejimi. Zzz...','Tovuq aniqlandi. Meva emas.']};
function helpers(dt){for(const h of HLP){h.sayT=(h.sayT||0)-dt;if(h.say&&h.sayT<0)h.say.visible=false;let sp=0;const R=h.t==='r',L=R?LNR:LNW,pwr=!R||!S.debt;h.lb.visible=near(h.p)<30&&!topOn;
  if(!R&&S.ended&&h.st!=='off'){if(h.st!=='bye'){h.st='bye';h.dst=null;hgo(h,26,-13);if(near(h.p)<24)hsay(h,'Ertaga ko\'rishamiz!')}else if(!h.path.length){h.st='off';h.o.visible=false}}
  if(h.st==='off'){if(!S.ended){h.st='idle';h.o.visible=true;h.p.x=24;h.p.z=-13;h.w=0}else continue}
  if(R&&!h.load.length&&!pwr){h.path=[];if(Math.random()<dt*.05)hsay(h,'Tok yo\'q. Bi... p...')}
  else if(h.path.length){const[x,z]=h.path[0],dx=x-h.p.x,dz=z-h.p.z,d=Math.hypot(dx,dz);if(d<.4){h.path.shift();h.stk=0}else{sp=(R?4.3:3.4)*(onRoad(h.p.x,h.p.z)?1.35:1);const ox=h.p.x,oz=h.p.z;h.p.x+=dx/d*sp*dt;h.p.z+=dz/d*sp*dt;h.face+=adiff(Math.atan2(dx,dz),h.face)*Math.min(1,dt*9);const q=h.p.x,w=h.p.z;collide(h.p,.3);if(Math.hypot(h.p.x-q,h.p.z-w)>sp*dt*.7){h.p.x+=dz/d*sp*dt*1.3;h.p.z-=dx/d*sp*dt*1.3;h.stk=(h.stk||0)+dt;if(h.stk>2){[h.p.x,h.p.z]=h.path[0];h.stk=0}}if(R)S.bill+=dt*.045}}
  else if(h.st!=='bye'){h.w-=dt;if(h.w<=0){
   if(h.st==='pick'){const t=h.tr;h.tr=null;h.st='idle';if(t&&t.crop>=1&&TREES[ME].includes(t)&&Math.hypot(t.x-h.p.x,t.z-h.p.z)<2.2){t.crop=0;t.shake=1.2;h.o.pk=1;for(let f=0;f<NF;f++){h.load.push(t.kind);const q=FP[f];fly(new V3(t.x+q[0],q[1],t.z+q[2]),()=>sv2.set(h.p.x,1.4,h.p.z),KIND[t.kind].c,f*.1)}S.score[ME]+=NF;drawTree(t);if(near(h.p)<16)snd.rustle();h.w=1.1}}
   else if(h.st==='put'){h.st='idle';h.o.pk=.8;h.w=1;if(h.dst==='cart'){if(Math.hypot(ARV.cx-h.p.x,ARV.cz-h.p.z)<3.4&&ARV.st==='wait'){S.cart.f.push(...h.load);h.load=[]}}else if(h.dst==='fab'&&FAB){S.fin.push(...h.load);h.load=[]}else if(h.dst==='juice'&&FAB){h.jl=[S.jn,S.jv];S.jn=S.jv=0;if(h.jl[0]){h.dst='box';h.st='put';hgo(h,BOXP.x-.2,BOXP.z+1.35)}}else{S.box.f.push(...h.load);S.box.n+=h.jl[0];S.box.v+=h.jl[1];h.load=[];h.jl=[0,0];drawBox();if(near(BOXP)<14)snd.pat()}}
   else{const rip=TREES[ME].filter(t=>t.crop>=1&&!HLP.some(q=>q.tr===t)),fd=DEC.find(d=>d.t==='fab'),fo=FAB&&fd&&fd.on;
    if(!R&&(h.tea-=2.5)<0&&!h.load.length){h.tea=RR(60,100);hsay(h,any(LNW.tea));h.w=7;h.o.pk=0}
    else if(rip.length&&h.load.length<(R?32:16)){rip.sort((a,b)=>Math.hypot(a.x-h.p.x,a.z-h.p.z)-Math.hypot(b.x-h.p.x,b.z-h.p.z));h.tr=rip[0];h.st='pick';h.w=.2;hgo(h,h.tr.x+.75,h.tr.z+.75);if(Math.random()<.35)hsay(h,any(L.go))}
    else if(h.load.length){if(fo&&S.fin.length<60){h.dst='fab';hgo(h,FAB.x-1.6,FAB.z+2.1)}else if(S.up.arava&&ARV.st==='wait'&&!S.ended&&S.cart.f.length<56){h.dst='cart';hgo(h,ARV.cx+1.2,ARV.cz)}else{h.dst='box';hgo(h,BOXP.x-.2,BOXP.z+1.35);if(Math.random()<.4)hsay(h,any(L.box))}h.st='put';h.w=.2}
    else if(fo&&S.jn>=6&&!(S.up.arava&&!S.ended)&&!HLP.some(q=>q.dst==='juice'&&q.st==='put')){h.dst='juice';h.st='put';h.w=.2;hgo(h,FAB.x+2.9,FAB.z+2)}
    else{h.w=2.5;if(Math.random()<.12)hsay(h,any(L.no));if(Math.random()<.4){const e=home({g:ME});if(!decAt(...cellAt(e.x,e.z).slice(1)))hgo(h,e.x,e.z)}}}}}
  h.o.position.set(h.p.x,groundY(h.p.x,h.p.z),h.p.z);h.o.rotation.y=h.face;const f=clamp(cam.position.distanceTo(h.o.position)/13,.3,1.5);h.lb.scale.set(2.1*f,.59*f,1);if(h.say){h.say.scale.set(h.sw0*f*.95,.7*f,1);h.say.position.y=2.2+.95*f}
  if(R){const o=h.o,t=U.T.value+h.i*2;o.pk=Math.max(0,(o.pk||0)-dt*1.4);const u=o.pk>0?-2.5:sp?-.35:-.1;o.A.forEach((a,i)=>a.rotation.x=lerp(a.rotation.x,u+(sp?Math.sin(t*7+i*3)*.12:0),Math.min(1,dt*9)));o.H.rotation.y=sp?Math.sin(t*2)*.15:Math.sin(t*.8)*.7;o.H.rotation.x=pwr?0:.6;o.H.e.scale.y=!pwr?.1:Math.sin(t*1.7)>.985?.15:1;o.H.e.position.y=0;o.position.y+=sp?Math.abs(Math.sin(t*13))*.012:0;if(sp&&near(h.p)<10&&Math.random()<dt*2)snd.tone(RR(900,1500),.05,.012,'square')}
  else{animate(h.o,sp,dt,h.sw);h.o.tool.visible=false;h.o.bf.count=Math.min(14,Math.ceil(h.load.length*.9))}}}

/* ---------- it, tovuqlar, charxpalak, motor ---------- */
const dog=(()=>{const G=new THREE.Group(),b=new Bld();b.add(CAP,0xf0e4cd,0,.5,0,.34,.42,.36,Math.PI/2);b.add(SPH,0xb5793f,0,.6,-.1,.36,.26,.5);b.add(SPH,0xf0e4cd,0,.8,.42,.3,.3,.32);b.add(CAP,0xf0e4cd,0,.74,.6,.14,.08,.13,Math.PI/2);b.add(SPH,0x222222,0,.77,.71,.07,.06,.05);for(const s of[-1,1]){b.add(CONE,0xb5793f,s*.11,.98,.38,.12,.18,.07);b.add(SPH,0x222222,s*.075,.85,.565,.04,.05,.04);b.add(CAP,0xf0e4cd,s*.12,.2,.25,.1,.2,.1);b.add(CAP,0xf0e4cd,s*.12,.2,-.25,.1,.2,.1)}b.mesh(G);const t=new Bld().add(CAP,0xb5793f,0,.16,-.03,.09,.2,.09,-.4).mesh(G);t.position.set(0,.62,-.42);G.tail=t;scene.add(G);return G})();
let barkT=0;
function dogStep(dt){dog.visible=!!S.up.it;if(!dog.visible)return;const d=DAM[ME],hx=d.x+1.1,hz=3.5;dog.position.set(hx,height(hx,hz),hz);dog.tail.rotation.z=Math.sin(U.T.value*9)*.5;let f=null;for(const b of BOT)if(b.raid===d&&b.st!=='flee'&&Math.hypot(b.p.x-hx,b.p.z-hz)<6)f=b;
 if(f){dog.rotation.y=Math.atan2(f.p.x-hx,f.p.z-hz);dog.position.y+=Math.abs(Math.sin(U.T.value*14))*.2;barkT+=dt;if(barkT>.5){barkT=0;if(near(d)<30)snd.bark();if(Math.random()<.62)scare(f)}}else dog.rotation.y=.4+Math.sin(U.T.value*.4)*.6}
const HENS=Array.from({length:7},(_,i)=>{const G=new THREE.Group(),b=new Bld(),c=[0xf4efe2,0xb5602f,0x8a4a28,0xe8d3a8][i%4];b.add(SPH,c,0,.24,0,.26,.26,.36);b.add(CONE,c,0,.36,-.18,.16,.26,.1,-.9);b.add(CAP,c,0,.4,.14,.1,.12,.1,.2);b.add(SPH,c,0,.5,.18,.12,.12,.13);b.add(CONE,0xf1a52b,0,.49,.27,.04,.09,.04,Math.PI/2);b.add(BOX,0xd8332b,0,.58,.17,.02,.07,.1);for(const s of[-1,1]){b.add(CYL,0xf1a52b,s*.06,.07,0,.02,.16,.02);b.add(SPH,0x111111,s*.055,.51,.21,.02,.025,.02)}b.mesh(G);scene.add(G);const g=GX[i%5+(i>4?1:0)>4?2:i<4?2:i%5];return{G,x:g+rr(-3,12),z:rr(-3,3),hx:g+5,a:0,t:0,v:0}});
function hens(dt){for(const h of HENS){h.t-=dt;const dx=h.x-P.x,dz=h.z-P.z,d=Math.hypot(dx,dz);if(d<1.6&&P.sp>2){h.a=Math.atan2(dx,dz);h.v=3.4;h.t=.7;if(Math.random()<dt*6)snd.cluck(1)}else if(h.t<0){h.t=RR(.6,2.5);h.v=Math.random()<.5?.7:0;h.a=Math.hypot(h.x-h.hx,h.z)>7?Math.atan2(h.hx-h.x,-h.z):RR(0,TAU);if(d<9&&Math.random()<.2)snd.cluck(.5)}
  const X=h.x+Math.sin(h.a)*h.v*dt,Z=h.z+Math.cos(h.a)*h.v*dt;if(mainD(X,Z)>2.6&&Z<4&&height(X,Z)>-.1){h.x=X;h.z=Z}else h.a+=2;h.G.position.set(h.x,groundY(h.x,h.z)+(h.v?Math.abs(Math.sin(U.T.value*14))*.04:0),h.z);h.G.rotation.y+=adiff(h.a,h.G.rotation.y)*Math.min(1,dt*8);h.G.rotation.x=h.v?0:Math.max(0,Math.sin(U.T.value*5+h.hx+h.a))*.6}}
const chig=(()=>{const G=new THREE.Group(),w=new THREE.Group(),b=new Bld(),R=1.75,Zc=zc(CX);for(const s of[-.42,.42]){b.add(new THREE.TorusGeometry(R,.06,6,32),0x7b4f2a,0,0,s);b.add(new THREE.TorusGeometry(R*.55,.045,6,20),0x8a5d35,0,0,s);for(let k=0;k<5;k++)b.add(BOX,0x9a6b3f,0,0,s,.09,R*2,.07,0,0,k*Math.PI/5)}
 for(let k=0;k<14;k++){const a=k*TAU/14;b.add(BOX,0xb98a52,Math.cos(a)*(R+.12),Math.sin(a)*(R+.12),0,.5,.06,.8,0,0,a);b.add(CYL,0xc0683a,Math.cos(a+.2)*R,Math.sin(a+.2)*R,.58,.22,.34,.22,0,0,a+.2)}b.add(CYL,0x5e3d20,0,0,0,.2,1.9,.2,Math.PI/2);b.mesh(w);w.position.set(CX,1.1,Zc);G.add(w);G.w=w;
 const s=new Bld();for(const q of[-.85,.85])for(const a of[-1,1])s.add(CYL,0x6d4a2b,CX+a*.5,.35,Zc+q,.14,2,.14,0,0,a*.5);
 const z0=Zc+.7,L=JX[ME]-CX+.5;s.add(BOX,0x9a6b3f,CX+L/2-.2,2.1,z0+1.6,L+.4,.07,.42,0,0,-.12);for(const e of[-.21,.21])s.add(BOX,0x8a5d35,CX+L/2-.2,2.22,z0+1.6+e,L+.4,.2,.05,0,0,-.12);s.add(BOX,0x9a6b3f,CX-.1,2.4,z0+.7,.8,.07,2.2);for(const a of[0,L-.6])s.add(CYL,0x6d4a2b,CX+a,1.05,z0+1.6,.12,2.1,.12);s.mesh(G);
 const wt=new THREE.Mesh((()=>{const g=new THREE.PlaneGeometry(L+.3,.36,10,2);g.rotateX(-Math.PI/2);const n=g.attributes.position.count,f=new Float32Array(n*4);for(let i=0;i<n;i++)f.set([.8,.1,3.5,0],i*4);g.setAttribute('aF',new THREE.BufferAttribute(f,4));return g})(),waterMat);wt.position.set(CX+L/2-.2,2.2,z0+1.6);wt.rotation.z=-.12;G.add(wt);G.wt=wt;G.z=z0+1.6;scene.add(G);return G})();
const motor=(()=>{const G=new THREE.Group(),b=new Bld();b.add(CYL,0xa9a294,0,.3,1.7,1.5,.7,1.5);b.add(CYL,0x16262b,0,.66,1.7,1.15,.02,1.15);b.add(BOX,0x4b5157,0,.12,0,1.3,.14,.8);b.add(CYL,0x2f6fae,-.1,.5,0,.62,.95,.62,0,0,Math.PI/2);for(let k=0;k<9;k++)b.add(CYL,0x275c91,-.5+k*.1,.5,0,.68,.03,.68,0,0,Math.PI/2);b.add(CYL,0x2f363b,.52,.5,0,.5,.24,.5,0,0,Math.PI/2);b.add(BOX,0x3a4248,-.1,.88,0,.4,.2,.3);
 b.add(CYL,0x4f98d6,.55,.62,.85,.16,1.7,.16,Math.PI/2);b.add(CYL,0x4f98d6,1.95,.62,0,.17,2.8,.17,0,0,Math.PI/2);b.add(CYL,0x7d8a90,2.3,.3,0,.08,.6,.08);
 b.add(BOX,0x8d7a62,-1,1.1,-.6,.12,2.2,.12);b.add(BOX,0xe9ecec,-1,1.7,-.5,.5,.6,.16);b.add(BOX,0x22302f,-1,1.82,-.41,.34,.14,.02);b.add(CYL,0xd8432b,-1,1.55,-.41,.16,.02,.16,Math.PI/2);b.mesh(G);G.position.set(MOT.x,0,MOT.z);scene.add(G);return G})();
let deal=null,hose=null;
function addAt(g,i,q){if(DUG[g][i]<.6)return;GW[g][i]=Math.min(1.05,GW[g][i]+q/VOL)}
function pour(x,y,z,vx,n=3){for(let k=0;k<n;k++)emit(x+RR(-.05,.05),y+RR(-.05,.05),z+RR(-.06,.06),RR(.7,1.2)*vx,RR(-.1,.3),RR(-.15,.15),.45,RR(.12,.22),WC[Math.random()*3|0]);if(Math.random()<.4)splash(x+vx*.35,-.15,z,1,1.1)}
function machines(dt){chig.visible=!!S.up.chigir;motor.visible=!!S.up.motor;const f=FUR[ME].base;
 if(S.up.chigir){const i=mi(CX),w=W[i],v=w>.15?clamp(.25+VEL[i]*.25+w*.4,0,1.6):0;chig.v=lerp(chig.v||0,v,dt*1.5);chig.w.rotation.z+=chig.v*dt;chig.wt.visible=chig.v>.1;if(chig.v>.1){if(garFull()&&TNK)toTank(.9*dt);else W[f+3]=Math.min(1.1,W[f+3]+.9*dt/(.9*DX));if(near({x:CX,z:0})<30){for(let k=0;k<2;k++)emit(JX[ME]+RR(.1,.4),1.9,chig.z+RR(-.15,.15),RR(.2,.5),RR(-.5,0),0,.62,RR(.12,.2),WC[Math.random()*3|0]);if(Math.random()<.5)splash(JX[ME]+.2,-.15,chig.z,1,1);if(Math.random()<.35){const a=RR(.2,2.9);emit(CX+Math.cos(a)*1.8,1.1+Math.sin(a)*1.8,zc(CX)+RR(-.4,.4),0,0,0,.7,.1,WC[1])}}}}
 if(S.up.motor&&S.motorOn){S.bill+=dt/2.2;const me=deal?.6:2.4;if(garFull()&&TNK)toTank(me*dt);else addAt(ME,GN+1,me*dt);motor.position.y=Math.sin(U.T.value*70)*.008;if(near(MOT)<30){pour(JX[ME]-.55,.62,MOT.z,1.6);P.hum=(P.hum||0)-dt;if(P.hum<0){P.hum=.12;snd.tone(96,.15,.05*snd.vol(MOT),'triangle',94)}}
  if(deal){deal.t-=dt;addAt(deal.g,GN+1,2.6*dt);if(Math.abs(GX[deal.g]-P.x)<40)pour(JX[deal.g]+.8,.55,8.4,-1.4);if(deal.t<=0){const b=BOT.find(b=>b.g===deal.g);say(b,'rah');deal=null;if(hose){scene.remove(hose);hose=null}}}}
 else if(deal){deal.t-=dt*.0}}
function sell2(g,p){if(deal||!S.motorOn)return;deal={g,t:26};coin(p,P);truce=Math.max(truce,30);const pts=[],x0=MOT.x+.5,x1=JX[g]+.9,n=Math.max(8,Math.abs(x1-x0)/2|0);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n);let y=.12+noise(i*1.7,3)*.1;for(let q=0;q<=NG;q++)if(Math.abs(x+80-q*32)<1.6)y=1.45;for(let q=0;q<NG;q++)if(Math.abs(x-JX[q])<1.1)y=.5;pts.push(new V3(x,i===0?.5:i===n?.6:y,i===0?8.4:i===n?8.4:5.5+Math.sin(i*1.3)*.18))}
 hose=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),n*4,.075,6),new THREE.MeshLambertMaterial({color:0x3f8fd0}));hose.castShadow=true;scene.add(hose)}

/* ---------- daraxtlar ---------- */
let tI=0;const ALL=()=>TREES.flat();
function wetAt(t){let w=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(dug(t.g,t.c+a,t.r+b)>.6)w=Math.max(w,GW[t.g][(t.r+b)*GN+t.c+a]);if(w<.3)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(pool(t.g,t.c+a,t.r+b))w=Math.max(w,GW[t.g][(t.r+b)*GN+t.c+a]*.7);return w}
function trees(dt){let n=0;for(const T of TREES)for(const s of T){n++;const k=KIND[s.kind],w=wetAt(s);
  if(w>.05)s.moist=Math.min(1,s.moist+dt/20*Math.min(1,w*3));else s.moist=Math.max(0,s.moist-dt/62);
  if(s.moist>.12){s.hp=Math.min(1,s.hp+dt/9);s.grow=Math.min(1,s.grow+dt/36);if(s.grow>.55&&s.crop<1){const o=s.crop;s.crop=Math.min(1,s.crop+dt/k.T);if(o<1&&s.crop>=1&&s.g===ME)s.shake=.6}}else{s.hp=Math.max(0,s.hp-dt/40);if(s.hp<.3&&s.crop>0)s.crop=Math.max(0,s.crop-dt/10)}
  if(s.shake>0){s.shake=Math.max(0,s.shake-dt*1.6);drawTree(s)}}
 const A=ALL();for(let i=0;i<7&&A.length;i++){tI=(tI+1)%A.length;drawTree(A[tI])}
 for(let g=0;g<NG;g++){const v=Math.abs(GX[g]-Fx())<48||mode==='intro';TI[g].t.visible=TI[g].c.visible=TI[g].f.visible=v}}
let pickN=0,pickT=0,fullT=0;
function pickTree(s){const room=cap()-S.basket.length;if(room<=0){if(fullT<=0){toast("Savat to'la! Aravada soting");fullT=6}return false}
 s.crop=0;s.shake=1.3;P.o.pk=1;snd.rustle();const n=Math.min(NF,room);for(let f=0;f<n;f++){S.basket.push(s.kind);const q=FP[f];fly(new V3(s.x+q[0],q[1],s.z+q[2]),()=>topOn?sv2.set(s.x,5.5,s.z+1):sv2.set(P.x-Math.sin(P.face)*.35,P.y+1.55,P.z-Math.cos(P.face)*.35),KIND[s.kind].c,f*.12,()=>{snd.pick(pickN++);buzz(8);P.o.bk.scale.setScalar(1.18)})}S.score[ME]+=n;pickT=0;pop('+'+n,s.x,2.8,s.z);drawTree(s);for(let k=0;k<12;k++)emit(s.x+RR(-1,1),RR(1.6,2.8),s.z+RR(-1,1),RR(-.6,.6),.4,RR(-.6,.6),1.3,.11,'#8fb63a',1.6);if(S.tut===5||S.tut===4)S.tut=6;return true}
function harvest(dt){pickT-=dt;fullT-=dt;if(pickT<-1.5)pickN=0;if(P.sit||P.ride||topOn)return;for(const s of TREES[ME])if(s.crop>=1&&Math.hypot(s.x-P.x,s.z-P.z)<2.3){pickTree(s);return}}
let sellT=0;
/* yo'l bo'yidagi quti: mashina shu yerdan oladi */
const BXM=(()=>{const G=new THREE.Group(),b=new Bld();G.position.set(BOXP.x,height(BOXP.x,BOXP.z),BOXP.z);for(const s of[-1,1]){b.add(BOX,0xa87848,0,.35,s*.55,1.7,.62,.07);b.add(BOX,0xa87848,s*.85,.35,0,.07,.62,1.1);for(const e of[-1,1])b.add(BOX,0x7b5530,s*.82,.42,e*.52,.13,.84,.13)}b.add(BOX,0x7b5530,0,.08,0,1.7,.08,1.1);b.add(CYL,0x6d4a2b,-1.15,.75,0,.09,1.5,.09);b.add(BOX,0x0f7f86,-1.15,1.42,.03,.72,.42,.06);b.add(BOX,0xfff6e2,-1.15,1.42,.065,.5,.07,.02);b.mesh(G);const f=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshLambertMaterial(),60);f.count=0;f.frustumCulled=false;f.setColorAt(0,TC);G.add(f);const j=[0,1,2,3,4,5,6,7].map(k=>{const m=bottle(new Bld()).mesh(G);m.position.set(-.65+k%4*.2,.55,-.3+(k>>2)*.22);m.visible=false;return m});scene.add(G);solid(BOXP.x,BOXP.z,1.8,1.2);G.f=f;G.j=j;return G})();
function drawBox(){const B=S.box,n=Math.min(60,B.f.length);BXM.f.count=n;for(let i=0;i<n;i++){setI(BXM.f,i,-.68+(i%8)*.19+(i>>5)*.05,.2+Math.floor(i/40)*.2+(i>>3)%5*.03,-.4+(Math.floor(i/8)%5)*.2,1);BXM.f.setColorAt(i,TC.set(KIND[B.f[i]].c))}BXM.f.instanceMatrix.needsUpdate=true;if(BXM.f.instanceColor)BXM.f.instanceColor.needsUpdate=true;BXM.j.forEach((m,i)=>m.visible=i<B.n)}
let boxT=0;function toBox(dt){boxT-=dt;if(boxT>0||topOn||P.ride||near(BOXP)>2.7||!(S.basket.length||S.cj[0]))return;boxT=1.2;const b=S.basket;S.basket=[];b.forEach((k,i)=>{if(i<14)fly(new V3(P.x,P.y+1.5,P.z),()=>sv2.set(BOXP.x+RR(-.4,.4),.6,BOXP.z),KIND[k].c,i*.06,()=>snd.pick(i))});S.box.f.push(...b);S.box.n+=S.cj[0];S.box.v+=S.cj[1];S.cj=[0,0];P.o.pk=.8;if(S.tut===6)S.tut=7;toast('Qutida: '+S.box.f.length+' meva'+(S.box.n?', '+S.box.n+' sharbat':''),1.6);drawBox();save()}
function fabStep(dt){const d=DEC.find(d=>d.t==='fab');if(!d){FAB=null;return}const F=FAB,on=d.on&&S.fin.length>=4;F.on=on;F.k=lerp(F.k||0,on?1:0,Math.min(1,dt*2));F.gm.rotation.z-=dt*2.4*F.k;const c=KIND[S.fin[0]??F.lk??0].c;F.tk.material.color.lerp(TC.set(c),Math.min(1,dt*2));F.tk.material.emissive.copy(F.tk.material.color);const lv=clamp(.15+S.fin.length/50,.15,1);F.tk.scale.y=lerp(F.tk.scale.y,lv,Math.min(1,dt*2));F.tk.position.y=.78+.75*F.tk.scale.y;
 F.G.scale.set(1+.006*F.k*Math.sin(U.T.value*9),1-.008*F.k*Math.sin(U.T.value*9),1);F.bp=((F.bp||0)+dt*F.k*.32)%.2;F.bt.forEach((b,i)=>{b.visible=F.k>.3;b.position.x=.15+((F.bp*5+i)/5)*2});F.cr.forEach((m,i)=>m.visible=S.jn>i*6);
 if(on){S.bill+=dt*.12;F.p+=dt;if(F.p>2.6){F.p=0;F.lk=S.fin[0];const u=S.fin.splice(0,4);S.jn++;S.jv+=Math.round(u.reduce((a,k)=>a+KIND[k].v,0)*2.4);if(near(F)<18){snd.tone(1900,.12,.03,'sine',2300);snd.tone(2600,.1,.02,'sine',0,.06)}}if(near(F)<16&&Math.random()<dt*5)snd.tone(110,.06,.05,'sine',70);if(Math.random()<dt*3)emit(F.x+1.25,3.1,F.z-.55,.1,.9,0,1.3,.34,'#ffffff',-.2,.3)}}
function sell(dt){sellT-=dt;if(S.basket.length&&near(CART)<3.2&&sellT<=0){const b=S.basket;S.basket=[];let v=0;b.forEach((k,i)=>{v+=KIND[k].v;if(i<16)fly(new V3(P.x,P.y+1.5,P.z),()=>sv2.set(CART.x+RR(-.5,.5),1.4,CART.z),KIND[k].c,i*.06,()=>snd.pick(i))});sellT=1.5;P.o.pk=.8;setTimeout(()=>coin(v,CART),600);if(S.tut===6){S.tut=7;setTimeout(()=>toast("Endi do'kondan yer yoki asbob oling!",3),1600)}save()}}

/* ---------- vazifalar ---------- */
const mark=new THREE.Group();{const b=new Bld();b.add(CONE,0xffa02e,0,0,0,.6,.8,.6,Math.PI);b.add(CYL,0xffa02e,0,.6,0,.24,.5,.24);const m=new THREE.Mesh(b.geo(),new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x7a3a00}));mark.add(m);scene.add(mark)}
const TPATH=[[1,2],[2,2],[3,2],[4,2],[5,2]];
function goal(dt){const D=DAM[1],M=DAM[ME];let t='',o=null,bad=false;
 if(S.tut===0){t="Bog'ingiz quriyapti. Sobir aka suvni to'sib qo'ygan, to'g'onini buzing";o=D;if(D.c<=0)S.tut=1}
 else if(S.tut===1){t=P.ride?"Suv bilan birga oqyapsiz!":"O'z to'g'oningizni yoping, suv bog'ingizga burilsin";o=P.ride?null:M;if(M.c>=1)S.tut=2}
 else if(S.tut===2){t=topOn?"«Ariqcha»ni tanlang va suvdan daraxtlargacha chizing":"«Tepadan» tugmasini bosing, bog'ingizga ariqcha chizasiz";const q=TPATH.find(q=>dug(ME,...q)<1);if(q)o={x:cellX(ME,q[0]),z:cellZ(q[1])};if(!q||TREES[ME].filter(s=>wetAt(s)>.05).length>2)S.tut=4}
 else if(S.tut===4){t='Daraxtlar suv ichyapti, meva pishishini kuting';if(S.coins>=20&&TREES[ME].length<5&&GW[ME][2*GN+4]>.05){t="Meva pishguncha ko'chat eking: ariqcha yoniga"}if(TREES[ME].some(s=>s.crop>=1))S.tut=5}
 else if(S.tut===5){t=topOn?"Meva pishdi! «Qo'l» bilan daraxtga bosing":'Meva pishdi! Daraxt yoniga boring';o=TREES[ME].find(s=>s.crop>=1);if(!o)S.tut=S.basket.length?6:4}
 else if(S.tut===6){t=topOn?'«Yurish»ga o\'ting va savatni aravada soting':'Savatni aravaga olib borib soting';o=CART}
 else{const r=BOT.find(b=>b.raid===M&&b.st!=='flee');
  if(S.lp.st===1){{const m=Math.round(Math.hypot(GX[ME]-P.x,6-P.z));t="Quvurni bog'ingizga olib kiring, o'zi ulanadi. "+m+' m qoldi'}o={x:GX[ME],z:5.6}}
  else if(S.up.kquvur&&!S.lp.st){t="Ko'l bo'yiga borib, quvurni ulang";o=LP}
  else if(OUTON&&dug(ME,OC,1)<1&&dug(ME,OC-1,0)<1&&dug(ME,OC+1,0)<1&&!r){t="Ortiqcha suv yo'lini ariqchangizga ulang";o={x:OX,z:cellZ(1)}}
  else if(r){t=NAMES[r.g]+(r.st==='stuff'?" tarvuz bilan kelyapti. Haydang!":" to'g'oningizni ochmoqchi. Haydang!");o=M;bad=true}
  else if(INB[ME]){t="Suv kirishiga tarvuz tiqilgan. Borib oling";o=INP[ME]}
  else if(S.cj[0]){t="Sharbatni yo'ldagi qutiga soling";o=BOXP}
  else if(S.basket.length>=cap()){t="Savat to'ldi. Yo'ldagi qutiga soling, mashina qimmatroq oladi";o=BOXP}
  else if(need(ME)<.35&&W[M.cell-1]<.12&&!S.motorOn){o=[1,0].map(i=>DAM[i]).find(d=>d.c>.3);if(o)t=NAMES[o.g]+" suvni to'sib oldi"}
  else if(need(ME)<.35&&M.c<.3&&W[M.cell-1]>.15){t="Ariqda suv bor. To'g'onni yoping!";o=M}}
 const e=$('goal');if(e.dataset.t!==t){e.dataset.t=t;e.firstElementChild.textContent=t;gT=0;e.classList.remove('yig')}e.classList.toggle('hide',!t);if(tT<=0)gT+=dt;if(gT>7&&VH<480&&!bad)e.classList.add('yig');
 mark.visible=!!o&&!P.sit;const E=$('edge');if(!o||P.sit){E.classList.add('hide');return}
 mark.position.set(o.x,(o.kind!==undefined?3.9:o.c!==undefined&&o.cell?2.6:2)+Math.sin(U.T.value*4)*.18,o.z);mark.rotation.y+=dt*2;
 const[a,b,v]=toScr(o.x,1,o.z),W2=VW,H2=VH,off=!v||a<20||a>W2-20||b<60||b>H2-20;E.classList.toggle('hide',!off);E.classList.toggle('bad',bad);
 if(off&&topOn)E.classList.add('hide');else if(off){const an=Math.atan2(o.z-P.z,o.x-P.x)+yaw;E.style.transform=`translate(${W2/2+Math.cos(an)*(W2/2-40)}px,${H2*.5+Math.sin(an)*(H2*.5-(W2>H2?(W2<780?118:70):230))}px) rotate(${an}rad)`}}

/* ---------- oynalar ---------- */
const sheet=$('sheet'),sh=$('sh');
function open(h){mode='menu';sh.innerHTML=h;sh.scrollTop=0;sheet.classList.remove('hide');holding=0;resetStick()}
function close(){sheet.classList.add('hide');mode='play';hud()}
sheet.addEventListener('click',e=>{if(e.target===sheet&&!sh.dataset.lock)close()});
const btn=(id,p,own)=>`<button data-b="${id}" ${own||S.coins<p?'disabled':''}>${own?'Bor':p+' tanga'}</button>`,CL='<button class="close">Yopish</button>';
function shopSheet(){sh.dataset.lock='';open(`<h2>Do'kon</h2><p>Sizda ${S.coins} tanga bor. Fabrika va tok ustuni «Tepadan» ko'rinishida.</p><div class="qs"><span>Grafika</span>${QN.map((n,i)=>`<button data-b="q${i}" aria-pressed="${i===QM}">${n}</button>`).join('')}</div><div class="rows">`+(S.debt>0?`<div class="row"><b>Tok uzilgan</b><span>Qarzingiz ${Math.ceil(S.debt)} tanga</span><button data-b="debt" ${S.coins<Math.ceil(S.debt)?'disabled':''}>To'lash</button></div>`:'')+Object.keys(UPG).map(k=>{const u=UPG[k],l=S.up[k],m=l>=u.p.length;return`<div class="row"><b>${u.n}</b><span>${u.d[Math.min(l,u.d.length-1)]}</span>${btn(k,u.p[l],m)}</div>`}).join('')+'</div>'+CL)}
function plantSheet(s){plantAt=s;sh.dataset.lock='';open(`<h2>Ko'chat ekish</h2><p>Sizda ${S.coins} tanga bor. Ariqcha yoniga eking, suv yetib tursin.</p><div class="rows">`+KIND.map((k,i)=>`<div class="row"><b>${k.n}</b><span>Har mevasi ${k.v} tanga, ${k.T} soniyada pishadi</span>${btn(i,k.p)}</div>`).join('')+'</div>'+CL)}
const price=g=>Math.round(12+38*(1-need(g)));
function motorSheet(){sh.dataset.lock='';const own=S.debt>0;open(`<h2>Motor nasos</h2><p>Bugungi tok: ${Math.ceil(S.bill)} tanga, kun oxirida to'lanadi.</p><div class="rows">`+(own?`<div class="row"><b>Tok uzilgan</b><span>Qarzingiz ${Math.ceil(S.debt)} tanga</span><button data-b="debt" ${S.coins<Math.ceil(S.debt)?'disabled':''}>To'lash</button></div>`:`<div class="row"><b>${S.motorOn?'Ishlayapti':"O'chiq"}</b><span>Yonib tursa, har daqiqasi taxminan 27 tanga</span><button data-b="onoff">${S.motorOn?"O'chirish":'Yoqish'}</button></div>`)
 +[0,1,3,4].map(g=>{const n=need(g),d=deal&&deal.g===g;return`<div class="row"><b>${NAMES[g]}</b><span>${d?'Hozir suv ketyapti':n>.65?"Bog'i to'q, suv kerak emas":n>.35?"Suvi kamayib qolgan":"Bog'i quriyapti"}</span><button data-b="s${g}" ${deal||n>.65||!S.motorOn?'disabled':''}>${price(g)} tanga</button></div>`}).join('')+`</div><p>${S.motorOn?"Sotganingizda suvning ko'pi qo'shniga ketadi.":'Suv sotish uchun avval motorni yoqing.'}</p>`+CL)}
sh.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('close'))return close();if(b.id==='next')return nextDay();if(b.id==='night'){sh.dataset.lock='';S.score=[0,0,0,0,0];close();toast('Xayrli tun',2.5);return}const k=b.dataset.b;if(k===undefined)return;
 if(k==='onoff'){S.motorOn=!S.motorOn;snd.clank(P);close();return}
 if(k[0]==='q'&&k.length===2){pickQ(+k[1]);shopSheet();return}
 if(k==='debt'){S.coins-=Math.ceil(S.debt);S.debt=0;power();S.up.motor?motorSheet():shopSheet();return}
 if(k[0]==='s'&&k.length===2){haggle(+k[1]);return}
 if(k[0]==='_'){social(k.slice(1));return}
 if(UPG[k]){const p=UPG[k].p[S.up[k]];if(S.coins<p)return;S.coins-=p;S.up[k]++;if(k==='yer')expand();applyUp();snd.coin();close();toast(k==='yer'?"Bog'ingiz kengaydi!":UPG[k].n+' sizniki!')}
 else{const q=KIND[+k];if(S.coins<q.p||!canPlant(plantAt.c,plantAt.r))return;S.coins-=q.p;const s=mkTree(ME,plantAt.c,plantAt.r,+k,{shake:1.4});rec({k:'plant',t:s,p:q.p});chunks(s.x,.2,s.z,6,1.2);close();snd.dig(P,.8);snd.pat();toast(q.n+' ekildi')}save()});
function expand(){LVL[ME]=S.up.yer;fence(ME);repaint(ME);drawGrid()}
function applyUp(){setOut(!!S.up.chiqish);LSTA.visible=!!S.up.kquvur;setDam(DAM[ME]);staff()}
function endDay(){mode='menu';sh.dataset.lock='1';const r=[0,1,2,3,4].sort((a,b)=>S.score[b]-S.score[a]||(a===ME?-1:1)),mx=Math.max(1,S.score[r[0]]),pl=r.indexOf(ME),bon=[100,60,40,20,10][pl];S.coins+=bon;if(!pl)S.wins++;S.ended=1;
 const bl=Math.ceil(S.bill);let tx='';if(bl){const py=Math.min(S.coins,bl);S.coins-=py;S.debt+=bl-py;S.bill=0;tx=py<bl?` Tok uchun ${bl} tanga keldi, ${bl-py} tanga yetmadi. Qarzni to'lamaguningizcha tok o'chiq.`:` Tok uchun ${bl} tanga to'landi.`;if(S.debt>0)S.motorOn=false;power()}
 if(S.up.ishchi){const w=S.up.ishchi*WAGE;if(S.coins>=w){S.coins-=w;tx+=` Ishchilarga ${w} tanga maosh berildi.`}else{S.up.ishchi=0;setTimeout(staff,3000);tx+=` Maoshga pul yetmadi, ishchilar ketib qoldi.`}}
 open(`<h2>${pl?pl+1+"-o'rindasiz":"Eng ko'p hosil sizda!"}</h2><p>${S.day}-kun tugadi. Mukofot: ${bon} tanga.${tx}</p>`+r.map((i,n)=>`<div class="res"><b>${n+1}</b><span>${NAMES[i]}</span><i style="background:${GCOL[i]};width:${Math.max(3,S.score[i]/mx*100)}%"></i><b>${S.score[i]}</b></div>`).join('')+`<div class="two"><button class="big" id="night">Tunni ko'rish</button>${DOST?'':'<button class="big alt" id="next">Uxlash</button>'}</div>`);[0,1,2].forEach(i=>snd.tone([523,659,784][i],.4,.14,'triangle',0,i*.14));save()}
const botLv=()=>DOST?1:Math.min(2,(S.day-1)>>1);
function nextDay(){const o=botLv();if(mode==='menu')S.score=[0,0,0,0,0];S.day++;S.t=0;S.ended=0;for(const b of BOT)if(b.st==='sleep'||b.st==='bed'){b.st='idle';b.wait=RR(0,3);b.path=[];const h=home(b);if(b.o.visible===false||b.in){b.p.x=GX[b.g];b.p.z=3.6;b.in=false}route(b,h.x,true,h.z)}if(botLv()!==o)for(const b of BOT){botGarden(b.g,botLv());fence(b.g);repaint(b.g)}raidCd=30;sh.dataset.lock='';close();{const q=BOT.filter(b=>S.mood[b.g]>72);if(q.length){const b=any(q);S.coins+=15;setTimeout(()=>{toast(NAMES[b.g]+" eshigingizga issiq somsa qo'yib ketibdi, +15",3.4);hud()},2600)}}toast(S.day+'-kun boshlandi');save()}
$('shop').onclick=()=>{if(mode==='play')shopSheet()};
$('mute').onclick=()=>{muted=!muted;if(AC)mst.gain.value=muted?0:.85;$('mute').classList.toggle('mu',muted);$('mute').setAttribute('aria-pressed',muted)};

/* ---------- tepadan boshqarish: faqat o'z bog'i ---------- */
let topOn=false,topK=0,brush='hand';const TC0={x:GX[ME]-5,z:12,d:19},Fx=()=>topOn?TC0.x:P.x,Fz=()=>topOn?TC0.z:P.z;
const BR0=[['hand',"Qo'l"],['ditch','Ariqcha'],['lake',"Ko'l"],['fill',"Ko'mish"],...KIND.map((k,i)=>['t'+i,k.n,k.p]),['road',"Yo'l",2],['wall','Devor',4],['lamp','Chiroq',15],['pole','Ustun',12],['fab','Fabrika',800],['tank','Ombor',320],['cut',"O'chir"]];
const TIP={hand:'Suring, yaqinlashtiring, pishgan daraxtga bosing',ditch:'Barmoq bilan ariqcha chizing',lake:"Bir nechta katakni bo'yab, ko'l qiling",fill:'Ariqcha ustidan suring',wall:"Barmoq bilan devor torting",road:"Barmoq bilan tosh yo'l chizing. Ariqcha ustidan ham o'tadi",lamp:"Bo'sh joyga bosing. Yaqinida ustun bo'lsa yonadi",pole:'Tok ustuni. Oldingisidan 6 katakkacha uzoqqa qo\'ying',tank:'2x2 bo\'sh joy. Ariqchaga yaqin qo\'ying, suv o\'zi tushadi',fab:'3x2 bo\'sh joy kerak, yaqinida tok ustuni bo\'lsin',cut:"Daraxt, devor yoki chiroqqa bosing"};
$('tray').innerHTML=BR0.map(([k,n,p])=>`<button data-b="${k}" aria-pressed="${k==='hand'}"><canvas width="96" height="96" aria-hidden="true"></canvas><span>${n}</span>${p?`<b>${p}</b>`:''}</button>`).join('');
$('tray').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;brush=b.dataset.b;for(const x of $('tray').children)x.setAttribute('aria-pressed',x===b);snd.tone(520,.05,.05,'sine');toast(TIP[brush]||'Ariqcha yoniga bosib eking',1.5)});
/* burilgan ekranda ham ishlaydigan surish */
function dragScroll(el,ax){let id=null,p=0,v=0,mv=0,raf=0;const at=e=>ax==='x'?ptX(e):ptY(e),k=ax==='x'?'scrollLeft':'scrollTop';
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;id=e.pointerId;p=at(e);v=0;mv=0;cancelAnimationFrame(raf)});
 window.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const q=at(e),d=p-q;p=q;mv+=Math.abs(d);v=v*.6+d*.4;if(mv>7)el[k]+=d});
 for(const t of['pointerup','pointercancel'])window.addEventListener(t,e=>{if(e.pointerId!==id)return;id=null;if(mv>7){const f=()=>{v*=.94;el[k]+=v;if(Math.abs(v)>.4)raf=requestAnimationFrame(f)};f();setTimeout(()=>mv=0,60)}});
 el.addEventListener('click',e=>{if(mv>7){e.stopPropagation();e.preventDefault()}},true)}
dragScroll($('tray'),'x');dragScroll($('sh'),'y');
const grid=(()=>{const m=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xfff6d8,transparent:true,opacity:.28,depthWrite:false}));m.visible=false;scene.add(m);return m})();
function drawGrid(){const[C0,R0]=LEV[LVL[ME]],p=[],x0=GX[ME]-13.6;for(let c=0;c<=C0;c++)p.push(x0+c*CS,.1,GZ,x0+c*CS,.1,GZ+R0*CS);for(let r=0;r<=R0;r++)p.push(x0,.1,GZ+r*CS,x0+C0*CS,.1,GZ+r*CS);grid.geometry.dispose();grid.geometry=new THREE.BufferGeometry();grid.geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}
function setView(t){if(mode!=='play')return;if(t&&(P.ride||P.vy)){toast('Avval suvdan chiqing',1.4);return}topOn=t;holding=0;P.sit=false;resetStick();if(look)look.id=null;PTR.clear();stroke=null;drawGrid();const[C0,R0]=LEV[LVL[ME]];if(t){TC0.x=GX[ME]-13.6+C0*CS/2;TC0.z=GZ+Math.min(R0*CS/2,8);TC0.d=clamp(12+R0*.95,17,28)}
 APP.classList.toggle('top',t);$('view').textContent=t?'Yurish':'Tepadan';$('tray').classList.toggle('hide',!t);snd.pat();if(t&&!S.seen){S.seen=1;toast("Bog'ingizni shu yerdan boshqaring. Tashqariga yurib chiqasiz",3)}}
$('view').onclick=()=>setView(!topOn);$('undo').addEventListener('pointerdown',e=>{e.preventDefault();undo()});$('undo').addEventListener('click',e=>{if(e.detail===0)undo()});
const PTR=new Map();let pin=null,gp=null,lastC=null,moved=0;const RAY=new THREE.Raycaster(),PLN=new THREE.Plane(new V3(0,1,0),0),V2=new THREE.Vector2();
function ground(X,Y){V2.set(X/VW*2-1,1-Y/VH*2);RAY.setFromCamera(V2,cam);return RAY.ray.intersectPlane(PLN,new V3())}
const clampTop=()=>{const[C0,R0]=LEV[LVL[ME]];TC0.x=clamp(TC0.x,GX[ME]-14,GX[ME]-13.6+C0*CS+2);TC0.z=clamp(TC0.z,2,GZ+R0*CS+2);TC0.d=clamp(TC0.d,9,44)};
let noT=0;const nope=t=>{if(U.T.value-noT>1.3||U.T.value<noT){noT=U.T.value;toast(t,1.4);snd.tone(200,.1,.07,'sine',150)}};
function paint(c,r,first){const b=brush;if(!owned(ME,c,r)){if(first)nope(c>=0&&r>=0&&c<GN&&r<GR?"Bu yer hali sizniki emas. Do'kondan yer oling":'Bu yerga yurib borish kerak');return}
 if(lock(c,r)){if(first)nope("Bu suv kirish joyi, unga tegib bo'lmaydi");return}const x=cellX(ME,c),z=cellZ(r),i=r*GN+c,o={x,z};
 if(b==='ditch'||b==='lake'){const lk=b==='lake';if(!free(c,r)){if(first)nope('Bu katak band');return}if(DUG[ME][i]>=1&&(!lk||POOL[ME][i]))return;setCell(c,r,1,lk);chunks(x,.1,z,lk?6:4,1.4);snd.dig(P,.45);buzz(8)}
 else if(b==='fill'){if(DUG[ME][i]<=0)return;setCell(c,r,0);chunks(x,.2,z,4,1);snd.dig(P,.4)}
 else if(b==='road'||b==='wall'||b==='lamp'||b==='pole'||b==='fab'||b==='tank'){const p={road:2,wall:4,lamp:15,pole:12,fab:800,tank:320}[b];if(SZ[b]){if(DEC.some(d=>d.t===b)){nope(b==='fab'?'Fabrikangiz bor':'Omboringiz bor');return}if(b==='fab')c=Math.max(0,c-1);for(let i=0;i<SZ[b][0];i++)for(let j=0;j<SZ[b][1];j++)if(!owned(ME,c+i,r+j)||!canPlace2(c+i,r+j)||lock(c+i,r+j)){nope(SZ[b].join('x')+" bo'sh joy kerak");return}}
  if(!canPlace2(c,r)&&!(b==='road'&&dug(ME,c,r)>0&&!pool(ME,c,r)&&!decAt(c,r))){if(first)nope('Bu katak band');return}if(b==='pole'&&!POLES.some(q=>Math.hypot(q.x-x,q.z-z)<PR)){nope("Juda uzoq, sim yetmaydi");return}if(S.coins<p){nope('Tanga yetmaydi');return}S.coins-=p;{const d=addDec(b,c,r);rec({k:'dec',d,p});if((b==='lamp'||b==='fab')&&!d.on)toast(S.debt?'Tok qarzi bor, avval to\'lang':'Tok yetib kelmadi. Yaqiniga ustun qo\'ying',2.2);if(b==='pole')snd.clank(P);if(b==='tank'){drawLake();tankOut();toast(S.lp.st===2?"Ombor ko'l quvuriga ulandi":"Uni quvur, motor yoki charxpalak to'ldiradi",2.4)}}snd.dig(P,.45);emit(x,.3,z,0,.6,0,.7,.7,'#d9c39a',.6,.4)}
 else if(b==='cut'){const t=treeAt(ME,c,r),d=decAt(c,r);if(t){dropTree(t);rec({k:'cut',t});snd.rustle()}else if(d){delDec(d);rec({k:'undec',d});snd.dig(P,.5)}else if(DUG[ME][i]>0){setCell(c,r,0);snd.dig(P,.4)}else nope("Bu yerda o'chiradigan narsa yo'q")}
 else if(b[0]==='t'){const k=+b[1],q=KIND[k];if(!canPlant(c,r)){if(first)nope(TREES[ME].length>=TMAX?"Bog'ingiz to'la":'Bu katak band');return}if(S.coins<q.p){nope('Tanga yetmaydi');return}S.coins-=q.p;const t=mkTree(ME,c,r,k,{shake:1.4});rec({k:'plant',t,p:q.p});chunks(x,.2,z,5,1.2);snd.dig(P,.5);snd.pat();let ok=false;for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++)if(dug(ME,c+a,r+e)>.5)ok=true;if(!ok)toast("Yonidan ariqcha o'tkazing, suv yetmayapti",2)}
 else if(decAt(c,r)&&decAt(c,r).t==='tank')valve();
 else{const t=treeAt(ME,c,r)||treeAt(ME,c,r+1);if(t){if(t.crop>=1)pickTree(t);else toast(t.moist<.15?'Suv kerak':'Yana '+Math.ceil((1-t.crop)*KIND[t.kind].T)+' soniyada pishadi',1.3)}}
 hud()}
const canPlace2=(c,r)=>dug(ME,c,r)<=0&&free(c,r),DRAG={road:1,ditch:1,lake:1,fill:1,wall:1};
function topDown(e,X,Y){PTR.set(e.pointerId,[X,Y]);if(PTR.size===2){if(stroke&&stroke.length&&stroke.length<4){UN.push(stroke);stroke=null;undo()}else endStroke();const[a,b]=[...PTR.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:TC0.d};gp=ground((a[0]+b[0])/2,(a[1]+b[1])/2);moved=99;return}
 if(PTR.size>2)return;moved=0;gp=ground(X,Y);lastC=null;if(DRAG[brush]&&gp){stroke=[];const[g,c,r]=cellAt(gp.x,gp.z);lastC=[c+(g-ME)*20,r];paint(lastC[0],r,true)}}
function topMove(e,X,Y){const o=PTR.get(e.pointerId);if(!o)return;moved+=Math.hypot(X-o[0],Y-o[1]);PTR.set(e.pointerId,[X,Y]);
 if(PTR.size===2&&pin){const[a,b]=[...PTR.values()];TC0.d=pin.z*pin.d/Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]));const n=ground((a[0]+b[0])/2,(a[1]+b[1])/2);if(n&&gp){TC0.x+=gp.x-n.x;TC0.z+=gp.z-n.z}clampTop();topCam();return}
 const n=ground(X,Y);if(!n||!gp)return;if(stroke){const[g,c0,r]=cellAt(n.x,n.z),c=c0+(g-ME)*20;while(lastC&&(lastC[0]!==c||lastC[1]!==r)){const dx=c-lastC[0],dz=r-lastC[1];if(Math.abs(dx)>=Math.abs(dz))lastC[0]+=Math.sign(dx);else lastC[1]+=Math.sign(dz);paint(lastC[0],lastC[1],false)}}
 else if(moved>9){TC0.x+=gp.x-n.x;TC0.z+=gp.z-n.z;clampTop();topCam()}}
function endStroke(){if(stroke&&stroke.length)UN.push(stroke);stroke=null;$('undo').disabled=!UN.length}
function topUp(e,X,Y){if(!PTR.delete(e.pointerId))return;if(PTR.size){pin=null;moved=99;const a=[...PTR.values()][0];gp=ground(a[0],a[1]);return}if(stroke){endStroke();save();return}if(moved<10&&e.type==='pointerup'){const n=ground(X,Y);if(n){const[g,c,r]=cellAt(n.x,n.z);if(brush==='hand'&&!(g===ME&&owned(ME,c,r))){if(DAM.some(d=>d.g!==ME&&Math.hypot(d.x-n.x,d.z-n.z)<3))nope('Bu yerga yurib borish kerak');return}paint(c+(g-ME)*20,r,true);save()}}}
cv.addEventListener('wheel',e=>{if(!topOn)return;TC0.d*=1+e.deltaY*.001;clampTop()},{passive:true});
const tP=new V3(),tL=new V3();function topCam(){const el=1.02;tL.set(TC0.x,0,TC0.z+TC0.d*.06);tP.set(TC0.x,Math.sin(el)*TC0.d,tL.z+Math.cos(el)*TC0.d);if(topK>.999){cam.position.copy(tP);cam.lookAt(tL);cam.updateMatrixWorld()}}
/* bog'ga suv surgichi */
let fl=null,flT=0;function setFlow(v){const d=DAM[ME],o=d.c;v=v<.04?0:v>.96?1:v;if(v===o)return;d.dir=v>o?1:-1;d.c=v;if(U.T.value-flT>.14){flT=U.T.value;isIron(d)?snd.clank(d):snd.dig(d,.6);chunks(d.x,.2,d.z,isIron(d)?0:2,1.2);buzz(8)}if(v<=0&&o>0)burst(d,ME);setDam(d)}
{const f=$('flow'),mv=e=>{const t=$('ftr');setFlow(1-clamp((ptY(e)-f.offsetTop-t.offsetTop-8)/(t.offsetHeight-16)))};f.addEventListener('pointerdown',e=>{e.preventDefault();fl=e.pointerId;try{f.setPointerCapture(fl)}catch(_){}mv(e)});f.addEventListener('pointermove',e=>{if(e.pointerId===fl)mv(e)});for(const t of['pointerup','pointercancel'])f.addEventListener(t,()=>{fl=null;save()})}
/* asboblarning haqiqiy rasmlari */
function thumbs(){const Z=96,rt=new THREE.WebGLRenderTarget(Z,Z,{samples:4}),sc=new THREE.Scene(),cm=new THREE.PerspectiveCamera(28,1,.1,60),buf=new Uint8Array(Z*Z*4);sc.add(new THREE.HemisphereLight(0xffffff,0xb09a70,2.2));const l=new THREE.DirectionalLight(0xfff0d0,2.6);l.position.set(-3,5,4);sc.add(l);const wm=new THREE.MeshLambertMaterial({color:0x2aa3b5,emissive:0x0a3a44}),tm=renderer.toneMapping;renderer.setClearColor(0,0);
 for(const b of $('tray').children){const k=b.dataset.b,x=b.firstChild.getContext('2d');if(k==='hand'||k==='cut'){x.strokeStyle=k==='cut'?'#d8432b':'#24312f';x.lineWidth=8;x.lineCap=x.lineJoin='round';x.stroke(new Path2D(k==='cut'?'M28 28L68 68M68 28L28 68':'M34 52V26a6 6 0 0112 0v20V20a6 6 0 0112 0v26V26a6 6 0 0112 0v30c0 16-8 24-20 24-10 0-15-5-20-14l-9-15a6 6 0 0110-6z'));continue}
  const G=new THREE.Group(),q=new Bld();let r=1.5,y=.2;
  if(k==='ditch'||k==='lake'||k==='fill'){for(let i=0;i<9;i++)for(let j=0;j<9;j++){const u=i/4-1,v=j/4-1,in_=k==='ditch'?Math.abs(u-Math.sin(v*2)*.3)<.3:k==='lake'?Math.hypot(u,v*1.1)<.78:false;q.add(BOX,in_?0x7a5a3a:(i+j)%2?0xb98a58:0xa97c4c,u,in_?-.25:0,v,.26,.3,.26)}if(k==='fill')for(let i=0;i<14;i++)q.add(ICO,i%2?0x7a5636:0x8d6846,Math.sin(i*2.4)*.4*Math.sqrt(i/14),.25+.35*(1-i/14),Math.cos(i*2.4)*.4*Math.sqrt(i/14),.55,.5,.55);else{const m=new THREE.Mesh(new THREE.PlaneGeometry(k==='lake'?1.7:1.9,1.9).rotateX(-Math.PI/2),wm);m.position.y=.02;G.add(m)}r=1.35;y=0}
  else if(k==='road'){for(const x of[-.8,.8])for(const z of[-.8,.8]){const m=new THREE.Mesh(ROADG,PROP);m.position.set(x,0,z);m.rotation.y=x*2+z;G.add(m)}q.add(BOX,0xa97c4c,0,-.1,0,3.3,.14,3.3);r=1.75;y=0}else if(k==='wall'){const m=wallBld(3);m.mesh(G);r=1.05;y=.55}else if(k==='pole'){poleBld(3).mesh(G);r=1.65;y=1.5}else if(k==='tank'){tankMesh(G,1);r=3.1;y=2.95}else if(k==='fab'){const F0=FAB;fabMesh(G);FAB=F0;r=2.9;y=1.3}else if(k==='lamp'){lampBld().mesh(G);r=1.35;y=1.15}
  else{const K=KIND[+k[1]];G.add(new THREE.Mesh(trunkG,PROP),new THREE.Mesh(crownG,new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.4,side:THREE.DoubleSide,vertexColors:true,color:K.leaf})));for(const f of FP){const m=new THREE.Mesh(fruitG,new THREE.MeshLambertMaterial({color:K.c,emissive:K.c,emissiveIntensity:.25}));m.position.set(...f);m.scale.setScalar(K.s*1.7);G.add(m)}r=1.95;y=1.65}
  if(q.p.length)q.mesh(G);sc.add(G);const D=r/Math.sin(.244)*1.02;cm.position.set(D*.32,y+D*(k==='ditch'||k==='lake'||k==='fill'||k==='road'?.75:.34),D*.75);cm.lookAt(0,y,0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cm);renderer.readRenderTargetPixels(rt,0,0,Z,Z,buf);const im=x.createImageData(Z,Z);for(let j=0;j<Z;j++)for(let i=0;i<Z;i++){const s=((Z-1-j)*Z+i)*4,o=(j*Z+i)*4,a=buf[s+3];if(!a)continue;for(let e=0;e<3;e++)im.data[o+e]=255*Math.pow(Math.min(1,buf[s+e]/a),1/2.2);im.data[o+3]=a}x.putImageData(im,0,0);sc.remove(G)}
 renderer.setRenderTarget(null);rt.dispose()}
/* tillaqo'ng'iz va mo'ri tutuni */
const FLY=(()=>{const n=110,p=new Float32Array(n*3),b=[];for(let i=0;i<n;i++)b.push([RR(-24,24),RR(.4,2.2),RR(-20,20),RR(0,7)]);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(q,new THREE.PointsMaterial({map:glowT,size:.42,color:new THREE.Color(1.6,2.1,.7),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.frustumCulled=false;m.renderOrder=3;scene.add(m);return{m,p,b}})();
const SMK=(()=>{const T1=canvasTex(64,64,q=>{for(let i=0;i<14;i++){const x=32+RR(-12,12),y=32+RR(-12,12),r=RR(8,18),a=q.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,'rgba(255,255,255,.35)');a.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=a;q.fillRect(0,0,64,64)}});return Array.from({length:30},(_,i)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T1,transparent:true,depthWrite:false}));s.k=i/30*6;s.h=SMOKE[i%5];scene.add(s);return s})})();
function ambient(dt){FLY.m.visible=NIGHTK>.3;if(FLY.m.visible){FLY.m.material.opacity=NIGHTK;const t=U.T.value,X=U.ctr.value.x,Z=U.ctr.value.y;FLY.b.forEach((b,i)=>{const w=(b[0]-X)%48,v=(b[2]-Z)%40,x=X+((w+72)%48)-24,z=Z+((v+60)%40)-20,k=Math.max(0,Math.sin(t*1.3+b[3]*9));FLY.p[i*3]=x+Math.sin(t*.5+b[3])*.7;FLY.p[i*3+1]=k>.12?Math.max(0,height(x,z))+b[1]+Math.sin(t*.9+b[3]*2)*.3:-20;FLY.p[i*3+2]=z+Math.cos(t*.43+b[3])*.7});FLY.m.geometry.attributes.position.needsUpdate=true}
 const a=lerp(.12,1,U.amb.value);for(const s of SMK){s.visible=Math.abs(s.h[0]-Fx())<50;if(!s.visible)continue;s.k=(s.k+dt)%6;const k=s.k/6;s.position.set(s.h[0]+k*k*2.6+Math.sin(s.k*2+s.id)*.12,s.h[1]+k*4.2,s.h[2]+k*.6);s.scale.setScalar(.5+k*2.3);s.material.opacity=.42*Math.min(1,k*8)*(1-k);s.material.color.setScalar(a*.92);s.material.rotation=s.id+k}}
/* ko'ldagi o'rdaklar */
const DUCK=[0,1,2].map(i=>{const G=new THREE.Group(),b=new Bld(),c=i?0xf2cf4a:0xf7f4ea;b.add(SPH,c,0,.1,0,.3,.22,.46);b.add(CONE,c,0,.2,-.24,.14,.2,.12,-1);b.add(SPH,c,0,.34,.17,.18,.18,.19);b.add(CONE,0xf08a24,0,.32,.3,.09,.14,.05,Math.PI/2);for(const s of[-1,1])b.add(SPH,0x141414,s*.07,.37,.23,.03,.03,.03);b.mesh(G);G.scale.setScalar(i?.62:1);G.visible=false;scene.add(G);return G});
function ducks(){let n=0,sx=0,sz=0;for(let i=0;i<GN*GR;i++)if(POOL[ME][i]&&GW[ME][i]>.35){n++;sx+=cellX(ME,i%GN);sz+=cellZ(i/GN|0)}const t=U.T.value;DUCK.forEach((d,i)=>{d.visible=n>=4;if(n<4)return;const a=t*.22-i*.42,R=Math.min(1.5,.4+n*.09),x=sx/n+Math.cos(a)*R,z=sz/n+Math.sin(a)*R,[,c,r]=cellAt(x,z);if(!pool(ME,c,r)){d.visible=false;return}d.position.set(x,gwy(GW[ME][r*GN+c])+Math.sin(t*2+i)*.015,z);d.rotation.set(0,-a,Math.sin(t*3+i)*.05)});if(n>=4&&Math.random()<.0015&&P.z<50)snd.cluck(.4)}

/* ---------- kun yorug'ligi ---------- */
const SK=[ // [vaqt, osmon, ufq, quyosh, kuch, umumiy, muhit, havo rangi]
 [0,0x4f93c8,0xffd9a8,0xffc078,3.3,1.15,.9,0xd8e4ff],[.22,0x2f86cc,0xc9e6f2,0xffe9c4,4,1.35,1,0xdcefff],[.66,0x3488c8,0xd6e6e6,0xffe0ae,3.9,1.3,1,0xdcefff],[.88,0x4d74b8,0xffb676,0xffa256,3.5,1,.85,0xffe2c4],[1,0x47589a,0xff8f62,0xff7a3c,2.4,.8,.66,0xffc9b0],
 [1.07,0x1d2a5a,0x8a5570,0xff7a4a,.02,.55,.36,0x9aa6e0],[1.13,0x071026,0x18284c,0x9db8ff,1.05,.42,.2,0x7f9be0],[1.3,0x071026,0x18284c,0x9db8ff,1.05,.42,.2,0x7f9be0],[1.345,0x233a70,0x9a7088,0xffb080,.02,.6,.42,0xb0b4e8],[1.367,0x4f93c8,0xffd9a8,0xffc078,3.3,1.15,.9,0xd8e4ff]];
const ca=new THREE.Color(),cb=new THREE.Color();
let NIGHTK=0;
function light(){const t=clamp(S.t/DAYLEN,0,1.366);NIGHTK=sm(.92,1.08,t)*(1-sm(1.31,1.355,t));const gl=.1+.9*NIGHTK;glowM.opacity=gl;glowD.opacity=NIGHTK*.25;U.lamp.value=NIGHTK*3.4;U.star.value=sm(1.05,1.14,t)*(1-sm(1.29,1.34,t));bulbM.color.setScalar(lerp(.8,3.6,NIGHTK));paneM.color.setRGB(lerp(.36,2.1,NIGHTK),lerp(.62,1.75,NIGHTK),lerp(1.05,1.25,NIGHTK));let i=0;while(i<SK.length-2&&t>SK[i+1][0])i++;const A=SK[i],B=SK[i+1],k=clamp((t-A[0])/(B[0]-A[0]));const L=(n,o)=>o.copy(ca.set(A[n])).lerp(cb.set(B[n]),k);L(1,U.skyA.value);L(2,U.skyB.value);L(3,sun.color);U.sunCol.value.copy(sun.color);sun.intensity=lerp(A[4],B[4],k);hemi.intensity=lerp(A[5],B[5],k);U.amb.value=lerp(A[6],B[6],k);L(7,hemi.color);SKINM.envMapIntensity=PROP.envMapIntensity=gmat.envMapIntensity=U.amb.value*.75;const moon=t>1.07&&t<1.345;scene.fog.color.copy(U.skyB.value).lerp(U.skyA.value,.18);
 const a=lerp(.35,2.72,Math.min(1,t>1.3?0:t));moon?U.sunDir.value.set(-.5+(t-1.2)*2,.62,-.62).normalize():U.sunDir.value.set(-Math.cos(a)*.9,Math.sin(a)*.95+.1,.5).normalize();const f=2.2,cx=Math.round(Fx()/f)*f-(topOn?0:Math.sin(yaw)*9),cz=Math.round(Fz()/f)*f-(topOn?0:Math.cos(yaw)*9);sun.target.position.set(cx,0,cz);sun.position.copy(sun.target.position).addScaledVector(U.sunDir.value,80)}


/* ---------- asosiy halqa ---------- */
const BIG=solids.filter(q=>q.x1-q.x0>11&&q.z1-q.z0>7);
let acc=0,wT=0,birdT=2,saveT=0,wasW=null,dist=8,fov=52,stp=0,dropT=0;const ctgt=new V3(P.x,1.5,P.z);
const onRoad=(x,z)=>z>GZ?roadAt(x,z):Math.abs(z-pathZ(x))<1.7?1:0;
function movePlayer(dt){let x=joy.x,y=joy.y;if(topOn){const v=TC0.d*.7*dt;if(keys.KeyA||keys.ArrowLeft)TC0.x-=v;if(keys.KeyD||keys.ArrowRight)TC0.x+=v;if(keys.KeyW||keys.ArrowUp)TC0.z-=v;if(keys.KeyS||keys.ArrowDown)TC0.z+=v;clampTop();x=y=0}else{if(keys.KeyA||keys.ArrowLeft)x-=1;if(keys.KeyD||keys.ArrowRight)x+=1;if(keys.KeyW||keys.ArrowUp)y-=1;if(keys.KeyS||keys.ArrowDown)y+=1}let l=Math.hypot(x,y);if(l>1){x/=l;y/=l;l=1}
 if(P.wash>0){P.wash-=dt;if(P.wash<=0){const d=DAM.reduce((a,b)=>near(a)<near(b)?a:b);startRide(d.cell+2)}}
 if(P.ride)return rideStep(dt);
 if(P.cart){if(l>.6&&!topOn||!S.up.arava)offCart();else{P.x=ARV.cx;P.z=ARV.cz;P.y=0;P.sp=0;P.face=ARV.ca;P.o.position.set(P.x-Math.sin(ARV.ca)*.15,groundY(P.x,P.z)+.42,P.z-Math.cos(ARV.ca)*.15);P.o.rotation.y=P.face;animate(P.o,0,dt,-1,'sit');return}}
 if(P.sit){if(l>.4)P.sit=false;else{P.x=SORI.x-.75;P.z=SORI.z-.25;P.y=0;P.o.position.set(P.x,-.2,P.z);P.o.rotation.y=.35;P.sp=0;animate(P.o,0,dt,-1,'sit');return}P.z=SORI.z+2;P.y=0}
 const wl=inWater(),wet=wl!==null&&P.y<wl;const rd=onRoad(P.x,P.z);let v=l<.12?0:l*(S.up.etik?7.2:5.8)*(rd?1.22:1)*(wet&&!S.up.etik?.75:1);if(P.sw>=0)v*=actHit&&actHit.k==='cell'?.42:.2;
 P.sp=lerp(P.sp,v,Math.min(1,dt*12));
 if(l>.12){const dx=x*Math.cos(yaw)+y*Math.sin(yaw),dz=-x*Math.sin(yaw)+y*Math.cos(yaw);P.face+=adiff(Math.atan2(dx,dz),P.face)*Math.min(1,dt*14);P.x+=dx/l*P.sp*dt;P.z+=dz/l*P.sp*dt;lookT-=dt;if(lookT<0&&y<.5&&P.sw<0)yaw+=adiff(P.face+Math.PI,yaw)*Math.min(1,dt*.95)}
 if(P.sw>=0&&actHit&&actHit.k==='dam')P.face+=adiff(Math.atan2(actHit.o.x-P.x,actHit.o.z-P.z),P.face)*Math.min(1,dt*14);
 collide(P,.34);const g=groundY(P.x,P.z);if(P.vy!==0||P.y>g+.3){P.vy-=17*dt;P.y+=P.vy*dt;if(P.y<=g){P.y=g;P.vy=0;if(wl!==null){splash(P.x,wl,P.z,34,3.2,.17);snd.plop();buzz(20);P.inT=.3}else if(P.air)snd.step('soil');P.air=0}}else P.y=lerp(P.y,g,Math.min(1,dt*16));
 // oqim ichida tursa, suv olib ketadi
 if(wet&&P.z<4&&mainD(P.x,P.z)<1.35){const i=mi(P.x),q=cells[i],al=(x*Math.cos(yaw)+y*Math.sin(yaw))*q.tx+(y*Math.cos(yaw)-x*Math.sin(yaw))*q.tz;if(W[i]>.14&&VEL[i]>1.4){P.x+=q.tx*VEL[i]*.25*dt;P.z+=q.tz*VEL[i]*.25*dt;if(l<.2||al>.55)P.inT+=dt;else P.inT=Math.min(P.inT,0);if(P.inT>.45){P.inT=0;startRide(i)}}}else if(P.inT>0)P.inT=0;else if(P.inT<0)P.inT=Math.min(0,P.inT+dt);
 const k=Math.floor(P.o.ph/Math.PI);if(k!==stp&&P.sp>1&&!P.vy){stp=k;const br=P.y>.18&&P.z<4,s=wet?'water':br?'wood':hD[(clamp(Math.round((P.z+20)/FS),0,180)*FW+clamp(Math.round((P.x+100)/FS),0,500))*4+1]>150?'grass':'soil';snd.step(s);if(wet)splash(P.x,wl+.03,P.z,7,1.5);else if(s==='soil'&&P.sp>4)emit(P.x,P.y+.08,P.z,RR(-.3,.3),.4,RR(-.3,.3),.5,.26,'#c9a778',.6,.3)}
 if(wet&&!wasW)splash(P.x,wl,P.z,10,1.6);wasW=wet;
 P.o.position.set(P.x,P.y,P.z);P.o.rotation.y=P.face;animate(P.o,P.vy?1:P.sp,dt,P.sw);P.o.bk.scale.lerp(sv.set(1,1,1),Math.min(1,dt*8));P.o.bf.count=Math.min(14,Math.ceil(S.basket.length/cap()*14))}
function camera(dt){const land=VW>VH;
 if(mode==='intro'){const t=U.T.value*.08,q=DAM[1];ctgt.set(q.x-(land?0:.5),.6,q.z-1);cam.fov=land?40:52;cam.updateProjectionMatrix();cam.position.set(q.x-6.5+Math.sin(t)*.8,2.7,q.z+3.4);cam.lookAt(q.x+1.5,land?1.6:1.5,q.z-3.4);U.pl.value.set(9,9,0,1);return}
 const ds=P.sit?6.4:P.ride?(land?9:11):land?8:9.4;dist=lerp(dist,ds,Math.min(1,dt*2));
 if(P.sit){yaw+=dt*.09}else if(P.ride&&lookT<=0){const c=cells[Math.floor(P.ride.s)];yaw+=adiff(Math.atan2(c.tx,c.tz)+Math.PI,yaw)*Math.min(1,dt*1.8)}if(P.cart&&lookT<=0)yaw+=adiff(ARV.ca+Math.PI,yaw)*Math.min(1,dt*1.1);if(P.sit||P.ride||P.cart)lookT-=dt;
 ctgt.lerp(sv.set(P.x,Math.max(P.y,-.35)+(land?1.35:1.5),P.z),Math.min(1,dt*(P.ride?12:10)));
 const cp=Math.cos(pitch);cam.position.set(ctgt.x+Math.sin(yaw)*cp*dist,ctgt.y+Math.sin(pitch)*dist,ctgt.z+Math.cos(yaw)*cp*dist);
 // uy yoki qiyalik ichiga kirib ketmasin
 let ok=1;for(let i=1;i<=12;i++){const t=i/12,x=lerp(ctgt.x,cam.position.x,t),y=lerp(ctgt.y,cam.position.y,t),z=lerp(ctgt.z,cam.position.z,t);if(BIG.some(q=>x>q.x0-.4&&x<q.x1+.4&&z>q.z0-.4&&z<q.z1+.4&&y<6)){ok=Math.max(.16,(i-1)/12);break}}
 if(ok<1)cam.position.lerpVectors(ctgt,sv.copy(cam.position),ok);cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+.45);
 topK=clamp(topK+(topOn?dt:-dt)*1.7);const tk=topK*topK*(3-2*topK);if(tk>0){topCam();cam.position.lerp(tP,tk)}
 if(shake>0){shake=Math.max(0,shake-dt*1.1);const s=shake*shake*.9;cam.position.x+=RR(-s,s);cam.position.y+=RR(-s,s)}cam.lookAt(tk>0?sv.copy(ctgt).lerp(tL,tk):ctgt);const f=(land?52:62)+(slow>0?-6:0)+(P.ride?clamp(P.ride.v-4,0,6):0);if(Math.abs(fov-f)>.05||cam.fov!==fov){fov=lerp(fov,f,Math.min(1,dt*5));cam.fov=fov;cam.updateProjectionMatrix()}
 cam.updateMatrixWorld();sv.set(P.x,P.y+1,P.z).applyMatrix4(cam.matrixWorldInverse);const z=-sv.z;sv.applyMatrix4(cam.projectionMatrix);topK>.25?U.pl.value.set(9,9,0,brush==='hand'?1:.45):U.pl.value.set(sv.x*.5+.5,sv.y*.5+.5,z,1)}
function waterFx(dt){let best=0;for(const d of DAM){if(d.bump>0){d.bump=Math.max(0,d.bump-dt*1.2);setDam(d)}if(d.jet>0)d.jet-=dt;const n=near(d);if(n>28)continue;const q=FLOW[d.cell];
  if(d.c>0&&d.c<1&&q>.05&&Math.random()<dt*30)splash(d.x+.7,-.4,d.z+RR(-1.4,1.4),2,2.2,.13);
  if(d.jet>0&&q>.2)for(let k=0;k<3;k++)emit(d.x+RR(0,1),-.35,d.z+RR(-1.3,1.3),RR(1.5,4.6),RR(.8,2.8),RR(-.6,.6),.6,RR(.12,.28),WC[Math.random()*3|0])}
 for(let i=0;i<N-1;i++){const c=cells[i];if(c.nxt<0||W[i]<.07||W[i+1]>.04)continue;if(Math.abs(c.x-P.x)>26)continue;if(Math.random()<dt*(c.main?45:16))splash(c.x+.5*c.tx,c.bed+.15,c.z+.5*c.tz+RR(-.8,.8),3,c.main?2.3:.9,c.main?.15:.09)}
 const g=cellAt(P.x,P.z)[0];for(let i=0;i<GN*GR;i++)if(DUG[g][i]>.6&&GW[g][i]>.03&&GW[g][i]<.22&&Math.random()<dt*5)splash(cellX(g,i%GN),-.3,cellZ(i/GN|0),2,.8,.08);
 if(P.z<9){const i=mi(P.x),d=mainD(P.x,P.z);best=clamp(1-(d-1)/9)*clamp(W[i]*1.8)*clamp(.3+VEL[i]*.16)}for(let i=0;i<GN*GR;i++)if(GW[g][i]>.1){const d=Math.abs(cellX(g,i%GN)-P.x)+Math.abs(cellZ(i/GN|0)-P.z);if(d<6){const s=clamp((Math.abs(GXF[g][i])+Math.abs(GZF[g][i]))*.5);best=Math.max(best,(1-d/6)*(.18+.35*s))}}
 if(AC){wG.gain.value=lerp(wG.gain.value,best*.3,Math.min(1,dt*4));dropT-=dt*(.25+best*1.6);if(dropT<0&&best>.03){dropT=RR(.05,.2);snd.drop(RR(.008,.028)*(.35+best))}}}
function step(dt){S.t+=S.tut<4&&!DOST?dt*.25:dt;acc+=dt;while(acc>=1/60){simWater(1/60);acc-=1/60}
 movePlayer(dt);target=findTarget();swing(dt);bots(dt);gossip(dt);dogStep(dt);hens(dt);machines(dt);trees(dt);ducks();harvest(dt);sell(dt);toBox(dt);waterNet(dt);fabStep(dt);arava(dt);if(roadD)drawRoads();truck(dt);helpers(dt);
 Qin=2.7*(1+.38*Math.sin(S.t*.035+S.day*2));pondFull=clamp(pondFull-dt*.004);if(pondFull>.05){addAt(4,GN+1,.9*dt);addAt(3,GN+1,.35*dt)}
 const D=DAM[ME];if(D.c<=0&&S.tut>=7&&W[D.cell]>.2&&need(3)<.45&&truce<=0&&need(ME)>.6){truce=60;say(BOT.find(b=>b.g===3&&!b.odam)||BOT.find(b=>!b.odam)||BOT[0],'rah');toast("Qo'shnilar rahmat aytdi");coin(15,P)}
 saveT+=dt;if(saveT>5){saveT=0;save()}if(S.t>=DAYLEN&&!S.ended&&!P.ride)endDay();if(S.ended&&mode==='play'&&S.t>=DAYLEN+NIGHT)nextDay();birdT-=dt;if(birdT<0){if(NIGHTK>.5){birdT=RR(.5,1.3);snd.cricket();if(Math.random()<.12)snd.frog()}else{birdT=RR(2,7);snd.bird()}}music(dt)}
let AL='',FL='';
function ui(dt){const t=target?target.t:P.ride?'Oqyapsiz':'Yuring',b=$('act'),t2=target&&target.t2||'';if(t+t2!==AL){AL=t+t2;b.textContent=t;b.classList.toggle('off',!target);$('act2').textContent=t2;$('act2').classList.toggle('hide',!t2)}b.classList.toggle('on',P.sw>=0);$('tools').classList.toggle('hide',topOn||!myLand()||P.sit||P.cart);grid.visible=topOn&&brush!=='hand';$('undo').classList.toggle('hide',!(topOn||myLand()));{const nr=!P.ride&&!P.sit&&near(DAM[ME])<4.2,sf=topOn||nr;$('flow').classList.toggle('hide',!sf);const q=Math.round(DAM[ME].c*100)+'';if(q!==FL){FL=q;$('fv').textContent=q+'%';$('ff').style.height=q+'%'}}$('jump').textContent=P.ride||P.cart?'Tushish':'Sakrash';
 const c=target&&target.k==='cell';cur.visible=!!c;if(c){cur.position.lerp(sv.set(target.o.x,.07,target.o.z),cur.position.distanceTo(sv)>4?1:Math.min(1,dt*18));cur.material.color.set(tool==='dig'?0xffffff:tool==='plant'?0xb8ff6a:0xffa02e)}
 const d=target&&(target.k==='dam'||target.k==='gate')&&target.o.g!==ME?target.o:null,L=$('lvl');L.classList.toggle('hide',!d);if(d){const[a,y]=toScr(d.x,1.9,d.z);L.style.transform=`translate(${clamp(a,70,VW-70)}px,${clamp(y,VW>VH?70:170,VH-(VW>VH?120:200))}px) translate(-50%,-100%)`;$('lv').style.width=d.c*100+'%';$('lt').textContent=d.c>=1?"To'liq yopiq":d.c<=0?'Ochiq':Math.round(d.c*100)+'% yopiq'}}
function frame(rdt){const dt=rdt*timeScale;if(slow>0){slow-=rdt;if(slow<=0)timeScale=1}U.T.value+=dt;
 if(mode==='play'){step(dt);waterFx(dt)}else if(mode==='intro'){acc+=dt;while(acc>=1/60){simWater(1/60);acc-=1/60}bots(0);dogStep(dt);hens(dt);machines(0)}
 simX=Fx();if(mode!=='menu')wetTick(dt);
 drawWater(U.T.value,mode==='intro'?-42:Fx());drawLeaves(mode==='menu'?0:dt);ambient(mode==='menu'?0:dt);if(mode!=='menu'){parts(dt);drawChunks(dt);drawFly(dt)}camera(rdt);light();topOn?U.ctr.value.set(TC0.x,TC0.z):U.ctr.value.set(ctgt.x-Math.sin(yaw)*(mode==='intro'?0:12),ctgt.z-(mode==='intro'?2:Math.cos(yaw)*12));
 if(mode==='play'){goal(dt);ui(dt)}hudT-=rdt;if(hudT<0){hudT=.25;hud()}if(tT>0){tT-=rdt;if(tT<=0)toastOff()}}
let pr=1,fc=0,ft=0,ql=0,QM=0;const PR0=Math.min(devicePixelRatio||1,1.6),QN=['Avto','Chiroyli','O\'rtacha','Yengil'];
function size(){fit();renderer.setPixelRatio(pr);renderer.setSize(VW,VH,false);cam.aspect=VW/VH;cam.updateProjectionMatrix();U.res.value.set(renderer.domElement.width,renderer.domElement.height);FX.size(renderer.domElement.width,renderer.domElement.height);pts.material.uniforms.H.value=VH*pr*1.15;if(joy.id===null)resetStick()}
addEventListener('resize',size);
function lower(){setQ(ql+1)}
function setQ(q){ql=clamp(q,0,5);pr=Math.min(PR0,[1.6,1.3,1.2,1.1,1,.85][ql]);grass.geometry.instanceCount=GRN[ql<2?0:ql<4?1:2];const m=ql<1?2048:1024;if(sun.shadow.mapSize.x!==m){sun.shadow.mapSize.set(m,m);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}rfOn=ql<3;fxOn=ql<4;size()}
function pickQ(k){QM=k;try{localStorage.setItem('ariq-qm',k)}catch(e){}setQ([autoQ(),0,2,4][k])}
const autoQ=()=>{let v=null;try{v=localStorage.getItem('ariq-ql')}catch(e){}return v===null?(matchMedia('(pointer:coarse)').matches?1:0):+v};
/* yumshoq soya, nurlanish, miniatyura xiraligi va rang (Jonli orol uslubi) */
const FX=(()=>{const S2=new THREE.Scene(),K=new THREE.OrthographicCamera(-1,1,1,-1,0,1),Q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));Q.frustumCulled=false;S2.add(Q);
 const hf={type:THREE.HalfFloatType,depthBuffer:false},mk=()=>new THREE.WebGLRenderTarget(4,4,hf),A=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});A.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);const O=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),B=[mk(),mk()],D=[mk(),mk()];
 const m=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f,depthTest:false,depthWrite:false});
 const DEP='uniform sampler2D tD;const float cn=.5,cf=700.;float lz(vec2 p){float z=texture2D(tD,p).x*2.-1.;return 2.*cn*cf/(cf+cn-z*(cf-cn));}\n',v2=()=>({value:new THREE.Vector2()}),td={value:A.depthTexture};
 const ao=m({tD:td,fx:v2(),px:v2()},DEP+`uniform vec2 fx,px;varying vec2 u;vec3 P(vec2 p){float z=lz(p);return vec3((p*2.-1.)*fx*z,-z);}
 void main(){vec3 p=P(u);if(-p.z>70.){gl_FragColor=vec4(1.);return;}vec3 a=P(u+vec2(px.x,0.))-p,a2=p-P(u-vec2(px.x,0.)),b=P(u+vec2(0.,px.y))-p,b2=p-P(u-vec2(0.,px.y));a=abs(a.z)<abs(a2.z)?a:a2;b=abs(b.z)<abs(b2.z)?b:b2;vec3 n=normalize(cross(a,b));float r=.9,o=0.,sr=min(.14,r/(-p.z)/fx.y*.5),ph=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
 for(int i=0;i<9;i++){float f=(float(i)+.6)/9.,an=ph+float(i)*2.4;vec3 s=P(u+vec2(cos(an)*fx.y/fx.x,sin(an))*sr*f)-p;float d=length(s);o+=max(0.,dot(s,n)/(d+.001)-.14)*smoothstep(r*1.7,0.,d);}gl_FragColor=vec4(vec3(clamp(1.-o/9.*2.5,0.,1.)),1.);}`);
 const br=m({t:{value:A.texture},px:v2(),th:{value:1}},'uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=(vec2(i%2,i/2)-.5)*px*2.;vec3 s=min(texture2D(t,u+o).rgb,vec3(12.));c+=s/(1.+.1*max(s.r,s.g));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,th*2.4,l),1.);}');
 const bl=m({t:{value:null},d:v2()},'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.196;c+=(texture2D(t,u+d*1.41).rgb+texture2D(t,u-d*1.41).rgb)*.297;c+=(texture2D(t,u+d*3.29).rgb+texture2D(t,u-d*3.29).rgb)*.094;c+=(texture2D(t,u+d*5.2).rgb+texture2D(t,u-d*5.2).rgb)*.011;gl_FragColor=vec4(c,1.);}');
 const fn=m({tD:td,t:{value:A.texture},tA:{value:O.texture},b1:{value:B[0].texture},b2:{value:D[0].texture},px:v2(),fo:{value:10},ex:{value:1},dof:{value:1}},DEP+`uniform sampler2D t,tA,b1,b2;uniform vec2 px;uniform float fo,ex,dof;varying vec2 u;
 float coc(vec2 p){float z=lz(p);return clamp((abs(z-fo)/max(z,fo)-.42)*1.5,0.,1.)*dof;}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float ao(vec2 p){float z=lz(p),s=0.,w=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 q=p+vec2(i,j)*px*2.;float k=1./(.03+abs(lz(q)-z));s+=texture2D(tA,q).r*k;w+=k;}return s/w;}
 void main(){float c0=coc(u);vec3 c=min(texture2D(t,u).rgb,vec3(20.));float w=1.;if(c0>.04){float R0=c0*.0085;for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.),a=float(i)*2.39996;vec2 q=u+vec2(cos(a)*px.x/px.y,sin(a))*r*R0;float k=max(coc(q),.02)>=r*c0*.6?1.:.12;c+=min(texture2D(t,q).rgb,vec3(20.))*k;w+=k;}}c/=w;
 c*=mix(vec3(1.),mix(vec3(.30,.23,.20),vec3(1.),ao(u)),1.-c0*.5);c+=texture2D(b1,u).rgb*.16+texture2D(b2,u).rgb*.2;c=aces(c*ex);float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.16);c*=1.-.3*pow(length((u-.5)*vec2(.9,1.)),2.2)*1.5;c=mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.008,1.);}`);
 const go=(M,r)=>{Q.material=M;renderer.setRenderTarget(r);renderer.render(S2,K)},blur=(b,n)=>{for(let i=0;i<n;i++){bl.uniforms.t.value=b[0].texture;bl.uniforms.d.value.set(1/b[0].width,0);go(bl,b[1]);bl.uniforms.t.value=b[1].texture;bl.uniforms.d.value.set(0,1/b[0].height);go(bl,b[0])}};
 return{size(w,h){A.setSize(w,h);O.setSize(Math.max(1,w>>1),Math.max(1,h>>1));B.forEach(b=>b.setSize(Math.max(1,w>>2),Math.max(1,h>>2)));D.forEach(b=>b.setSize(Math.max(1,w>>4),Math.max(1,h>>4)));ao.uniforms.px.value.set(1/w,1/h);br.uniforms.px.value.set(2/w,2/h);fn.uniforms.px.value.set(1/w,1/h)},
 draw(){renderer.setRenderTarget(A);renderer.render(scene,cam);const f=Math.tan(cam.fov*Math.PI/360);ao.uniforms.fx.value.set(f*cam.aspect,f);go(ao,O);br.uniforms.th.value=lerp(1.1,1.5,U.amb.value);go(br,B[0]);blur(B,2);bl.uniforms.t.value=B[0].texture;bl.uniforms.d.value.set(0,0);go(bl,D[0]);blur(D,2);fn.uniforms.fo.value=topK>.5?TC0.d:mode==='intro'?9:dist;fn.uniforms.dof.value=topK>.5?1:.7;fn.uniforms.ex.value=lerp(1.25,.86,sm(.2,.9,U.amb.value));go(fn,null)}}})();
/* suvdagi aks */
const RF=(()=>{const rt=new THREE.WebGLRenderTarget(512,320,{type:THREE.HalfFloatType}),c=new THREE.PerspectiveCamera(),pl=new THREE.Plane(),v=new THREE.Vector4(),q=new THREE.Vector4(),d=new V3(),u=new V3(),Y=-.42;U.refl.value=rt.texture;
 return()=>{cam.getWorldDirection(d);u.set(0,1,0).applyQuaternion(cam.quaternion);c.position.set(cam.position.x,2*Y-cam.position.y,cam.position.z);c.up.set(u.x,-u.y,u.z);c.lookAt(c.position.x+d.x,c.position.y-d.y,c.position.z+d.z);c.projectionMatrix.copy(cam.projectionMatrix);c.updateMatrixWorld();U.uTM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(UP,sv.set(0,-.05,0)).applyMatrix4(c.matrixWorldInverse);v.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const E=c.projectionMatrix.elements;q.set((Math.sign(v.x)+E[8])/E[0],(Math.sign(v.y)+E[9])/E[5],-1,(1+E[10])/E[14]);v.multiplyScalar(2/v.dot(q));E[2]=v.x;E[6]=v.y;E[10]=v.z+1;E[14]=v.w;c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const hid=[...PATCH.map(p=>p.m).filter(Boolean)],was=hid.map(o=>o.visible);hid.forEach(o=>o.visible=false);const k=U.pl.value.clone();U.pl.value.set(9,9,0,1);renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,c);U.pl.value.copy(k);hid.forEach((o,i)=>o.visible=was[i]);renderer.setRenderTarget(null)}})();
{ // muhit yorug'ligi osmondan
 const s=new THREE.Scene(),m=new THREE.Mesh(sky.geometry,sky.material),a=[U.skyA.value.clone(),U.skyB.value.clone(),U.sunCol.value.clone()];m.scale.setScalar(.05);s.add(m);const f=new THREE.Mesh(new THREE.CircleGeometry(28,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x5c6b38}));f.position.y=-1;s.add(f);U.skyA.value.set(0x2f86cc);U.skyB.value.set(0xd3e6ea);U.sunCol.value.set(0x403020);const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(s,.03,.1,100).texture;U.skyA.value.copy(a[0]);U.skyB.value.copy(a[1]);U.sunCol.value.copy(a[2])}
scene.traverse(o=>{if(o.material===waterMat)o.layers.set(3)});cam.layers.enable(3);
let fxOn=true,rfOn=true,fN=0;renderer.shadowMap.autoUpdate=false;
function draw(){fN++;if(fN%2||fN<4)renderer.shadowMap.needsUpdate=true; // soya va suv aksi navbatma-navbat: har kadr bir xil og'irlikda
 if(lDirty)bakeLight();U.rf.value=rfOn?1:0;if(rfOn&&(fN%2===0||fN<4))RF();if(fxOn)FX.draw();else{renderer.setRenderTarget(null);renderer.toneMappingExposure=lerp(1.9,1.35,U.amb.value);renderer.render(scene,cam)}}
/* hamma narsani oldindan tayyorlash: yurganda birinchi ko'ringan narsa qotirmasin */
function warmGPU(){const L=[];scene.traverse(o=>{L.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});const c=TI.map(o=>o.f.count);renderer.shadowMap.needsUpdate=true;try{RF();FX.draw();if(!fxOn){renderer.setRenderTarget(null);renderer.render(scene,cam)}}catch(e){}for(const[o,v,f]of L){o.visible=v;o.frustumCulled=f}}
let last=0,sr=1/60;
function loop(t){if(window.__stop)return;requestAnimationFrame(loop);const r=(t-last)/1000;last=t;if(document.hidden)return;sr=r>.12?sr:sr+(Math.min(.05,r)-sr)*.25;frame(Math.max(.004,sr));draw();
 fc++;ft+=r;if(ft>2){const f=fc/ft;fc=ft=0;if(!QM&&f<(ql<3?40:30)&&ql<5){lower();try{localStorage.setItem('ariq-ql',ql)}catch(e){}}}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')save();if(AC)document.hidden?AC.suspend():AC.resume()});

function garden0(s){TREES[ME].length=0;DUG[ME].fill(0);POOL[ME].fill(0);[...DEC].forEach(delDec);UN.length=0;FAB=null;TNK=null;P.cart=0;GW[ME].fill(0);for(let r=0;r<2;r++)DUG[ME][r*GN+1]=1;
 if(s){for(let i=0;i<GN*GR;i++)if(s.dug[i]>'0'){DUG[ME][i]=1;POOL[ME][i]=s.dug[i]==='2'?1:0}for(const q of s.dec||[])addDec(...q);for(const q of s.trees)mkTree(ME,q[0],q[1],q[2],{grow:q[3],crop:q[4],moist:q[5]})}
 else for(const[c,r,k]of[[3,1,0],[5,1,0],[3,3,1],[5,3,0]])mkTree(ME,c,r,k,{grow:1,crop:.55,moist:0,hp:.42})}
function fresh(paint){Object.assign(S,{coins:40,day:1,t:0,score:[0,0,0,0,0],basket:[],tut:0,motorOn:false,ended:0,wins:0,bill:0,debt:0,mood:[50,50,0,50,50],pipe:-1,fin:[],jn:0,jv:0,cj:[0,0],box:{f:[],n:0,v:0},lp:{st:0,pts:[]},tank:0,valve:2,cart:{f:[],n:0,v:0}});setOut(false);drawLake();for(let g=0;g<NG;g++)setPlug(g,0);setPipe(-1);for(const k in S.up)S.up[k]=0;W.fill(0);LVL.fill(0);garden0();if(DOST){S.tut=1;S.t=0}for(const b of BOT)botGarden(b.g,0);DAM.forEach(d=>{d.c=d.g===1?1:0;d.dir=1;setDam(d)});if(paint)for(let g=0;g<NG;g++){fence(g);repaint(g)}warm()}
function warm(){for(let i=0;i<60*50;i++)simWater(1/60)}
const old=dostYukla(load(KEY)),v1=old?null:load('ariq-v1'),has=old&&old.dug&&old.tut>=4;
if(has){for(const k in S)if(k in old&&k!=='up')S[k]=old[k];if(old.seen)S.seen=1;for(const k in S.up)S.up[k]=old.up[k]||0;S.motorOn=false;if(old.ended){S.day++;S.t=0;S.score=[0,0,0,0,0];S.ended=0}S.plug.forEach((t,g)=>setPlug(g,t));setPipe(S.pipe);LVL[ME]=S.up.yer;garden0(old);for(const b of BOT)botGarden(b.g,botLv());DAM.forEach((d,i)=>{d.c=old.dams[i];setDam(d)});warm();$('new').classList.remove('hide');$('tag').textContent=S.day+"-kun. Bog'ingiz sizni kutyapti."}
else{fresh();if(v1&&v1.coins>40)S.coins=Math.min(600,v1.coins)}
buildTerrain();for(let g=0;g<NG;g++)fence(g);
$('new').onclick=()=>{fresh(1);$('new').classList.add('hide');begin()};
power();staff();drawBox();
function begin(){snd.init();mode='play';power();staff();drawBox();setOut(!!S.up.chiqish);drawLake();if(DEC.some(d=>d.t==='lamp'&&!d.on)&&!S.debt)setTimeout(()=>toast("Ba'zi chiroqlarga tok yetmayapti, ustun qo'ying",3),1200);$('intro').classList.add('hide');$('hud').classList.remove('hide');ctgt.set(P.x,1.5,P.z);resetStick();hud();setTool('dig')}
for(let i=0;i<12;i++)wetStep(1);ALL().forEach(drawTree);thumbs();try{QM=+localStorage.getItem('ariq-qm')||0}catch(e){}setQ([autoQ(),0,2,4][QM]);warmGPU();
$('play').disabled=false;$('play').textContent=has?'Davom etish':"O'ynash";$('play').onclick=begin;
requestAnimationFrame(t=>{last=t;loop(t)});

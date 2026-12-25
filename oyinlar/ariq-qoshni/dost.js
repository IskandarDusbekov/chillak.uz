// Do'stlar qishlog'i, 2-qism: 5 kishigacha bitta ariq bo'yida. Har kim o'z hovlisini yuritadi, qolganlarga ko'rsatadi.
// Bo'sh hovlidagi qo'shnilar, ularning to'g'oni va kun vaqtini birinchi kirgan o'yinchi ("bosh") yuritadi.
'use strict';
{
const GAP=['Salom!','Rahmat!',"Zo'r bog'!",'Suv yuboring!','Yordam bering!','Kelinglar!','Barakalla!','Xayr!'];
const XATO={topilmadi:"Bunday qishloq topilmadi. Kodni tekshiring",tola:"Bu qishloq to'la: 5 kishi o'ynayapti",sekin:"Ko'p urindingiz. 10 daqiqadan keyin qayta kiriting",band:"Hozir joy yo'q. Birozdan keyin urinib ko'ring",tarmoq:"Internet yo'q yoki juda sekin. Qayta urinib ko'ring"};
const KIYIM=[{shirt:0x7a5cc0,pants:0x3b3b44,hat:0x18342f,basket:1},{shirt:0xd8432b,pants:0x2f5480,hat:0xf1c04b,basket:1},{shirt:0xffa02e,pants:0x2f5480,hat:0x18342f,basket:1},{shirt:0xd64f8f,pants:0x4b4438,hat:0xffd257,basket:1},{shirt:0x2f7fd0,pants:0x57483a,hat:0xf6f2e6,basket:1}];
const son=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d;
const sora=async m=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch('/xona/',{method:'POST',body:JSON.stringify(m),signal:c.signal});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}};
const oqi=(k,o)=>{try{return o.getItem(k)}catch(e){return null}},yoz=(k,v,o)=>{try{o.setItem(k,v)}catch(e){}};
const ism=()=>(oqi('ariq-ism',localStorage)||'').slice(0,12);
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let N=null;try{N=JSON.parse(window.name)}catch(e){}
const havola=kod=>N&&N.sayt&&N.slug?`${N.sayt}/o/${encodeURIComponent(N.slug)}/oyna/?xona=${kod}`:'';

/* ---------- kirish oynasi ---------- */
const kirit=async(kod,xabar)=>{
 const n=$('dism');if(n)yoz('ariq-ism',n.value.trim().slice(0,12),localStorage);
 if(!ism()){xabar("Avval ismingizni yozing");n&&n.focus();return}
 xabar('Ulanyapti...');let q;try{q=await sora({a:'kir',kod,ism:ism()})}catch(e){q={xato:'tarmoq'}}
 if(q.xato){xabar(XATO[q.xato]||XATO.tarmoq);return}
 save();yoz('ariq-dost',JSON.stringify({kod:q.kod,orin:q.orin,sir:q.sir}),sessionStorage);window.__stop=1;location.reload()};
function dostOyna(kod=''){sh.dataset.lock='';
 open(`<h2>Do'stlar bilan o'ynash</h2><p>5 kishigacha bitta qishloqda yashaydi. Har kimning o'z uyi va bog'i bo'ladi, o'zingizning bog'ingiz ham siz bilan ko'chadi.</p>
 <label class="dm">Ismingiz<input id="dism" maxlength="12" autocomplete="off" enterkeyhint="done"></label>
 <div class="dk"><button class="big" id="dyangi">Yangi qishloq</button><div><label class="dm">Do'stingiz bergan kod<input id="dkod" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE"></label><button class="big alt" id="dkir">Qo'shilish</button></div></div><p id="dx" role="status"></p>${CL}`);
 $('dism').value=ism();$('dkod').value=kod;const x=t=>$('dx').textContent=t;
 $('dyangi').onclick=()=>kirit('',x);$('dkir').onclick=()=>{const k=$('dkod').value.toUpperCase().replace(/[^A-Z0-9]/g,'');k.length===5?kirit(k,x):x("Kod 5 ta belgidan iborat")};
 for(const e of sh.querySelectorAll('input'))e.addEventListener('keydown',q=>{q.stopPropagation();if(q.key==='Enter')e.blur()})}
/* oynani boshlang'ich ekranda ham ochish mumkin, yopilganda o'yin boshlanib ketmasin */
let boshda=false;const close0=close;close=function(){close0();if(boshda){boshda=false;mode='intro'}};
const och=f=>{if(mode==='intro')boshda=true;f()};
const chaqir=()=>{const u=havola(DOST.kod),m=`Ariq o'yinida qishlog'imga keling! Kod: ${DOST.kod}`;
 if(navigator.share&&matchMedia('(pointer:coarse)').matches)navigator.share({title:'Ariq',text:m,url:u||undefined}).catch(e=>{if(e.name!=='AbortError')nusxa(u||DOST.kod)});else nusxa(u||DOST.kod)};
const nusxa=t=>{const i=document.createElement('textarea');i.value=t;sh.append(i);i.select();let ok=0;try{ok=document.execCommand('copy')}catch(e){}i.remove();const x=$('dx');if(x)x.textContent=ok?"Nusxa olindi. Do'stingizga yuboring":'Kodni ayting: '+DOST.kod};
function qishloqOyna(){sh.dataset.lock='';
 open(`<h2>Qishloq kodi: <span class="kod">${DOST.kod}</span></h2><p>Do'stingiz shu kodni yozsa yoki havolani ochsa, yoningizga keladi.</p>
 <div class="dl">${GX.map((_,g)=>{const q=BOT.find(b=>b.g===g);return`<div><i style="background:${GCOL[g]}"></i><b>${g===ME?esc(ism()||'Siz')+' (siz)':esc(NAMES[g])}</b><span>${g===ME||q&&q.odam?"O'ynayapti":"Bo'sh hovli, qo'shni qaraydi"}</span></div>`}).join('')}</div>
 <div class="two"><button class="big" id="dch">Do'stni chaqirish</button><button class="big alt" id="dket">Qishloqdan chiqish</button></div><p id="dx" role="status"></p>${CL}`);
 $('dch').onclick=chaqir;$('dket').onclick=()=>ket()}
const ket=()=>{save();yoz('ariq-kod-'+DOST.kod,'1',sessionStorage);  // chiqqan qishlog'iga qayta taklif qilmaydi
 sora({kod:DOST.kod,orin:DOST.orin,sir:DOST.sir,ket:1}).catch(()=>{}).finally(()=>{try{sessionStorage.removeItem('ariq-dost')}catch(e){}window.__stop=1;location.reload()})};
$('dost').disabled=false;$('dost').onclick=$('dost2').onclick=()=>och(()=>DOST?qishloqOyna():dostOyna());
if(location.protocol==='file:')$('dost').classList.add('hide'),$('dost2').classList.add('hide');  // yuklab olingan nusxada server yo'q
$('gap').onclick=()=>{$('gaplar').classList.toggle('hide')};
$('gaplar').innerHTML=GAP.map((t,i)=>`<button data-i="${i}">${t}</button>`).join('');

if(!DOST){$('gap').classList.add('hide');
 const m=/^#xona=([A-Za-z0-9]{5})$/.exec(location.hash);if(m&&!oqi('ariq-kod-'+m[1].toUpperCase(),sessionStorage))och(()=>dostOyna(m[1].toUpperCase()))
}else{
/* ---------- birga o'yin ---------- */
const K={kod:DOST.kod,orin:DOST.orin,sir:DOST.sir};
let n=null,bosh=false,ulandi=false,xatoN=0,hod=[],oxB='',bT=0,sinx=false,fT=0;const korgan={},DC=DAM.map(d=>d.c),DT=DAM.map(()=>-9),PC=[...S.plug],BZ=GX.map(()=>null);
$('tag').textContent=`Qishloq kodi: ${DOST.kod}. Do'stlaringizni chaqiring.`;$('play').textContent='Qishloqqa kirish';$('new').classList.add('hide');$('dost').textContent="Do'stni chaqirish";
const xabar=t=>toast(t,2.6);
const uygot=(b,q)=>{ // hovliga odam keldi
 if(b.odam&&b.ism===q.ism)return;const yangi=!b.odam;
 if(yangi){b.eski={o:b.o,lb:b.lb,nom:NAMES[b.g]};b.o.visible=false;b.o=person(KIYIM[b.g]);b.say=null}else b.o.remove(b.lb);
 b.ism=q.ism;NAMES[b.g]=q.ism;b.lb=label(q.ism,GCOL[b.g],'#fff');b.lb.position.y=2.35;b.o.add(b.lb);b.odam=true;b.raid=null;b.pick=null;b.path=[];b.st='idle';b.sw=-1;b.qoy=1;if(yangi&&ulandi){xabar(q.ism+' qishloqqa keldi');snd.pat()}};
const ketdi=b=>{const nm=NAMES[b.g];scene.remove(b.o);if(b.tb)b.tb.visible=false;Object.assign(b,{o:b.eski.o,lb:b.eski.lb,odam:false,say:null,net:null,st:'idle',path:[],in:false,cool:8,wait:2});NAMES[b.g]=b.eski.nom;b.p.x=GX[b.g];b.p.z=3.6;delete korgan[b.g];if(BZ[b.g]){scene.remove(BZ[b.g]);BZ[b.g]=null}botGarden(b.g,1);TREES[b.g].forEach(drawTree);fence(b.g);repaint(b.g);xabar(nm+' ketdi')};
const bogim=()=>({l:LVL[ME],d:Array.from(DUG[ME],(v,i)=>v>.5?(POOL[ME][i]?2:1):0).join('').replace(/0+$/,''),t:TREES[ME].map(t=>[t.c,t.r,t.kind,Math.round(t.grow*5)/5,t.crop>=1?1:.4]),k:DEC.map(d=>[d.t,d.c,d.r]).slice(0,300)});
function bogQoy(g,b){if(!b||typeof b!=='object')return;const l=son(b.l,0,3)|0,d=String(b.d||''),yer=BZ[g]?.d!==d||LVL[g]!==l;LVL[g]=l;
 if(yer)for(let i=0;i<GN*GR;i++){DUG[g][i]=d[i]>'0'?1:0;POOL[g][i]=d[i]==='2'?1:0;if(!DUG[g][i])GW[g][i]=0}
 const eski=new Map(TREES[g].map(t=>[t.c+','+t.r,t]));TREES[g].length=0;
 for(const q of(Array.isArray(b.t)?b.t:[]).slice(0,TMAX)){if(!Array.isArray(q))continue;const c=son(q[0],0,GN-1)|0,r=son(q[1],0,GR-1)|0,e=eski.get(c+','+r);mkTree(g,c,r,son(q[2],0,KIND.length-1)|0,{grow:son(q[3],0,1),crop:son(q[4],0,1),moist:e?e.moist:.7})}
 const I=TI[g];I.t.count=I.c.count=TREES[g].length;I.f.count=TREES[g].length*NF;TREES[g].forEach(drawTree);
 if(yer){fence(g);repaint(g)}
 if(BZ[g])scene.remove(BZ[g]);const G=BZ[g]=new THREE.Group();G.d=d;scene.add(G);
 const L=(Array.isArray(b.k)?b.k:[]).filter(q=>Array.isArray(q)&&['wall','lamp','pole','tank','fab','road'].includes(q[0])).slice(0,300).map(q=>[q[0],son(q[1],0,GN-1)|0,son(q[2],0,GR-1)|0]),D=new Set(L.filter(q=>q[0]==='wall').map(q=>q[1]+','+q[2])),Y=L.filter(q=>q[0]==='road');
 if(Y.length){const m=new THREE.InstancedMesh(ROADG,PROP,Y.length);Y.forEach((q,i)=>setI(m,i,cellX(g,q[1]),0,cellZ(q[2]),1,1,1,((q[1]*7+q[2]*13)%4)*Math.PI/2));m.receiveShadow=true;m.frustumCulled=false;G.add(m)}
 let bir={};for(const[t,c,r]of L){if(t==='road')continue;const A=new THREE.Group();A.position.set(cellX(g,c),0,cellZ(r));
  if(t==='wall'){let m=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,z],i)=>{if(D.has(c+a+','+(r+z)))m|=1<<i});wallBld(m||3).mesh(A)}
  else if(t==='pole')poleBld().mesh(A);else if(t==='lamp'){lampBld().mesh(A);const s=new THREE.Sprite(glowM);s.position.set(.44,1.93,0);s.scale.setScalar(2);A.add(s)}
  else if(!bir[t]){bir[t]=1;const f=FAB,k=TNK;if(t==='tank'){A.position.x+=CS/2;A.position.z+=CS/2;tankMesh(A,1)}else{A.position.x+=CS;A.position.z+=CS/2;fabMesh(A)}FAB=f;TNK=k}
  G.add(A)}}
/* bosh o'yinchining soatiga moslashish */
function soat(t){if(!sinx){sinx=true;S.t=t;S.ended=t>=DAYLEN?1:0;return}const men=S.t>=DAYLEN,u=t>=DAYLEN;if(men===u)S.t=t;else if(!men)S.t=S.t<60?S.t:DAYLEN;else if(t<60)S.t=DAYLEN+NIGHT;else S.t=DAYLEN}
const holat=()=>{const p=P.o.position,h={x:+P.x.toFixed(2),z:+P.z.toFixed(2),y:+p.y.toFixed(2),f:+(P.o.rotation.y%TAU).toFixed(2),s:+P.sp.toFixed(1),w:P.sw>=0?1:0,q:P.ride?1:P.sit?2:0,b:S.score[ME],n:mode==='intro'?1:0,u:document.hidden||mode==='intro'?1:0};
 if(bosh){h.t=+S.t.toFixed(1);h.bt=BOT.filter(b=>!b.odam).map(b=>[b.g,+b.p.x.toFixed(1),+b.p.z.toFixed(1),+(b.face%TAU).toFixed(2),b.sw>=0?1:0,b.st==='sleep'?1:0,S.score[b.g]]);h.dm=DAM.map(d=>+d.c.toFixed(2));h.pl=[...S.plug]}return h};
function tok(){ // to'g'on va tiqin o'zgarishlarini yig'ish
 DAM.forEach((d,i)=>{if(Math.abs(d.c-DC[i])>.02){DC[i]=d.c;DT[i]=U.T.value;hod.push({t:'d',g:i,c:+d.c.toFixed(2)})}});S.plug.forEach((p,i)=>{if(p!==PC[i]){PC[i]=p;hod.push({t:'p',g:i,p:p||0})}})}
function damQoy(i,c){const d=DAM[i];if(!d||Math.abs(d.c-c)<.02)return;const o=d.c;d.c=c;DC[i]=c;d.bump=.16;setDam(d);if(c<=0&&o>0)burst(d,-1);else if(near(d)<30){chunks(d.x,.2,d.z,4,1);snd.dig(d,.7)}}
const tiq=(i,p)=>{p=PLT[p]?p:0;if(S.plug[i]!==p){setPlug(i,p);PC[i]=p}};
function hodisa(j,e){const b=BOT.find(q=>q.g===j);if(!b||!e||typeof e!=='object')return;
 if(e.t==='d'){const i=son(e.g,0,4)|0;DT[i]=U.T.value;damQoy(i,son(e.c,0,1));if(i===ME&&DAM[i].c<=0&&!P.xb){P.xb=1;setTimeout(()=>P.xb=0,8000);xabar(b.ism+" to'g'oningizni ochdi")}}
 else if(e.t==='p'){const i=son(e.g,0,4)|0;tiq(i,e.p);if(i===ME&&S.plug[i])xabar(b.ism+" suv yo'lingizga narsa tiqib qo'ydi")}
 else if(e.t==='gap'&&b.odam){const t=GAP[son(e.i,0,GAP.length-1)|0];say(b,t,4);if(near(b.p)>=16||!b.o.visible)xabar(b.ism+': '+t)}
 else if(e.t==='sovga'&&e.k===ME&&U.T.value-(b.sv||-9)>1.5){b.sv=U.T.value;coin(10,P);xabar(b.ism+' sizga 10 tanga berdi. Rahmat ayting!')}}
function qabul(q){n=q.n;const eb=bosh;bosh=q.bosh===ME;if(!ulandi||eb!==bosh)for(const b of BOT)if(!b.odam&&bosh){b.st='idle';b.path=[];b.net=null}
 for(const b of BOT){const o=q.o[b.g];if(o){uygot(b,o);const h=o.h;if(h&&typeof h==='object'){b.net={x:son(h.x,-96,97),z:son(h.z,-20,50),y:son(h.y,-3,6),f:son(h.f,-7,7),s:son(h.s,0,12),w:h.w?1:0,q:son(h.q,0,2),n:h.n?1:0};S.score[b.g]=son(h.b,0,99999)|0;
   if(+q.bosh===b.g){if(typeof h.t==='number')soat(son(h.t,0,DAYLEN+NIGHT));for(const r of Array.isArray(h.bt)?h.bt.slice(0,4):[]){const z=Array.isArray(r)&&BOT.find(v=>v.g===r[0]);if(z&&!z.odam&&!q.o[z.g]){z.net={x:son(r[1],-96,97),z:son(r[2],-20,50),y:null,f:son(r[3],-7,7),s:0,w:r[4]?1:0,q:0,n:r[5]?1:0};S.score[z.g]=son(r[6],0,99999)|0}}
    if(Array.isArray(h.dm))h.dm.slice(0,5).forEach((c,i)=>{if(U.T.value-DT[i]>3)damQoy(i,son(c,0,1))});if(Array.isArray(h.pl)&&!hod.length)h.pl.slice(0,5).forEach((p,i)=>tiq(i,p))}}}
  else if(b.odam)ketdi(b)}
 for(const j in q.b||{}){if(+j===ME||!q.o[j])continue;korgan[j]=q.o[j].bv;try{bogQoy(+j,q.b[j])}catch(e){console.error(e)}}
 for(const[j,e]of q.e||[])hodisa(j,e);
 if(!ulandi){ulandi=true;const k=Object.keys(q.o).length;if(k)xabar(`Qishloqda ${k} ta do'stingiz bor`)}}
async function halqa(){for(;;){
  if(window.__stop)return;tok();const e=hod.splice(0,20),m={...K,h:holat(),e,v:korgan,n};
  if((bT-=1)<=0){bT=12;const b=bogim(),s=JSON.stringify(b);if(s!==oxB&&s.length<11500){m.b=b;m.s_=s}}
  const s=m.s_;delete m.s_;let q=null;try{q=await sora(m)}catch(x){}
  if(q&&q.xato){q=null;try{const r=await sora({a:'kir',...K,ism:ism()});if(r.xato){ket();return}if(r.orin!==ME){yoz('ariq-dost',JSON.stringify({kod:r.kod,orin:r.orin,sir:r.sir}),sessionStorage);save();location.reload();return}n=r.n;oxB='';bT=0}catch(x){}}
  else if(q){if(s)oxB=s;if(xatoN>3)xabar('Aloqa tiklandi');xatoN=0;$('aloqa').classList.add('hide');qabul(q)}
  else{hod=[...e,...hod].slice(-40);if(++xatoN>3)$('aloqa').classList.remove('hide')}
  const yolgiz=!BOT.some(b=>b.odam);await new Promise(r=>setTimeout(r,xatoN?Math.min(8000,1000*xatoN):document.hidden?3000:yolgiz?1500:260))}}
/* tarmoqdan kelgan harakatni silliq ko'rsatish */
function yur(b,dt){const v=b.net;b.sayT-=dt;if(b.say&&b.sayT<0)b.say.visible=false;if(!v){b.o.visible=false;return}
 const dx=v.x-b.p.x,dz=v.z-b.p.z,d=Math.hypot(dx,dz);if(d>9||b.qoy){b.p.x=v.x;b.p.z=v.z;b.qoy=0}else{const k=1-Math.exp(-dt*7);b.p.x+=dx*k;b.p.z+=dz*k}
 b.sp=lerp(b.sp||0,d>.06?Math.min(7,d*7):0,Math.min(1,dt*8));b.face+=adiff(v.f,b.face)*Math.min(1,dt*9);b.sw=v.w||b.sw>0&&b.sw<1?((b.sw<0?0:b.sw)+dt*2.9):-1;if(b.sw>=1)b.sw=v.w?0:-1;
 const vis=!v.n&&(Math.abs(b.p.x-Fx())<60);b.o.visible=vis;if(b.tb)b.tb.visible=vis&&v.q===1;if(!vis)return;
 b.yy=v.y===null?groundY(b.p.x,b.p.z):lerp(b.yy??v.y,v.y,Math.min(1,dt*10));b.o.position.set(b.p.x,b.yy,b.p.z);b.o.rotation.y=b.face;
 if(v.q===1){if(!b.tb){b.tb=tube.clone();scene.add(b.tb)}b.tb.visible=true;b.tb.position.set(b.p.x,b.yy+.84,b.p.z);b.tb.rotation.y=b.face}
 const f=clamp(cam.position.distanceTo(b.o.position)/13,.3,1.8);b.lb.scale.set(2.1*f,.59*f,1);b.lb.position.y=2.12+.24*f;if(b.say){b.say.scale.set(b.sw0*f*.95,.7*f,1);b.say.position.y=2.2+.95*f}
 animate(b.o,b.sp,dt,b.sw,v.q===1?'ride':v.q===2?'sit':undefined)}
const bots0=bots;bots=function(dt){const H=BOT.splice(0),R=H.filter(b=>b.odam||!bosh);BOT.push(...H.filter(b=>!R.includes(b)));try{if(BOT.length)bots0(dt)}finally{BOT.length=0;BOT.push(...H)}for(const b of R)yur(b,dt)};
const gossip0=gossip;gossip=function(dt){const H=BOT.splice(0);BOT.push(...H.filter(b=>!b.odam));try{BOT.length?gossip0(dt):donkeys(dt)}finally{BOT.length=0;BOT.push(...H)}};
const scare0=scare;scare=b=>{if(b&&!b.odam&&bosh)scare0(b)};
const react0=react;react=d=>{const b=BOT.find(b=>b.g===d.g);if(b&&!b.odam&&bosh)react0(d)};
const talk0=talkSheet;talkSheet=(g,l)=>{const b=BOT.find(b=>b.g===g);if(!b||!b.odam)return talk0(g,l);sh.dataset.lock='';sh.g=g;
 open(`<div class="who"><i style="background:${GCOL[g]}">${esc(b.ism[0])}</i><div><h2>${esc(b.ism)}</h2><p>Do'stingiz, ${g+1}-hovli</p></div></div><div class="acts" id="dg">${GAP.slice(0,6).map((t,i)=>`<button data-i="${i}"><b>${t}</b></button>`).join('')}<button data-s="1" ${S.coins<10?'disabled':''}><b>10 tanga sovg'a</b><span>${S.coins<10?'Tangangiz yetmaydi':"Do'stingizga darhol yetadi"}</span></button></div>${CL}`);
 $('dg').onclick=e=>{const q=e.target.closest('button');if(!q||q.disabled)return;if(q.dataset.s){S.coins-=10;hod.push({t:'sovga',k:g});close();xabar(b.ism+'ga 10 tanga berdingiz');save()}else{gapir(+q.dataset.i);close()}}};
/* o'z gapim boshim ustida chiqadi */
const MEN={o:P.o,p:P,g:ME,say:null,sayT:0};const gapir=i=>{hod.push({t:'gap',i});say(MEN,GAP[i],3)};
$('gaplar').onclick=e=>{const b=e.target.closest('button');if(b){$('gaplar').classList.add('hide');gapir(+b.dataset.i)}};
/* do'kon ochiq bo'lsa ham qishloqda hayot to'xtamaydi */
const frame0=frame;frame=function(dt){const m=mode;if(m==='menu'&&!boshda){MEN.t=1;holding=0;for(const k in keys)keys[k]=0;S.t+=dt;acc+=dt;while(acc>=1/60){simWater(1/60);acc-=1/60}bots(dt);trees(dt);if(S.ended&&S.t>=DAYLEN+NIGHT)nextDay()}else if(m==='intro'||boshda){S.t+=dt;if(boshda)bots(dt)}
 frame0(dt);if(MEN.say){MEN.sayT-=dt;MEN.say.visible=MEN.sayT>0;const f=clamp(cam.position.distanceTo(P.o.position)/13,.3,1.5);MEN.say.scale.set(MEN.sw0*f*.95,.7*f,1);MEN.say.position.y=2.2+.6*f}};
addEventListener('pagehide',()=>{if(mode!=='intro')save()});
window.__dost={BOT,GAP,qabul,hodisa,bogim,bogQoy,holat,get bosh(){return bosh},get ulandi(){return ulandi}};
halqa()}
}

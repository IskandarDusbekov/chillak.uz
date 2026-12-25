// Boshlang'ich ekran: yolg'iz yoki do'stlar qishlog'ida o'ynash. 3D dunyo tanlovdan keyin bir marta quriladi,
// shuning uchun qishloqqa kirishda o'yin qayta yuklanmaydi. Yozish uchun o'yinning o'z klaviaturasi: telefonniki tik chiqadi.
'use strict';
const $=i=>document.getElementById(i);
/* telefon tik tursa ham sahna yonlama chiziladi */
let VW=1,VH=1,ROT=false;const APP=$('app');
function fit(){const w=window.innerWidth,h=window.innerHeight;ROT=h>w&&matchMedia('(pointer:coarse)').matches;VW=ROT?h:w;VH=ROT?w:h;APP.style.width=VW+'px';APP.style.height=VH+'px';APP.style.transform=ROT?`translateX(${w}px) rotate(90deg)`:'';APP.classList.toggle('land',VW>VH);$('turn').classList.toggle('hide',!ROT)}
fit();addEventListener('resize',fit);
let DOST=null; // {kod, orin, sir}: qaysi qishloq va qaysi hovli meniki
const GCOL=['#7a5cc0','#d8432b','#ffa02e','#d64f8f','#2f7fd0'];
const XATO={topilmadi:"Bunday qishloq topilmadi. Kodni tekshiring",tola:"Bu qishloqda beshala hovli ham egali",hovli:"Bu hovlini hozirgina boshqa kishi oldi. Boshqasini tanlang",sekin:"Ko'p urindingiz. 10 daqiqadan keyin qayta kiriting",band:"Hozir joy yo'q. Birozdan keyin urinib ko'ring",tarmoq:"Internet yo'q yoki juda sekin. Qayta urinib ko'ring"};
const oqi=(k,o)=>{try{return o.getItem(k)}catch(e){return null}},yoz=(k,v,o)=>{try{v===null?o.removeItem(k):o.setItem(k,v)}catch(e){}};
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const ism=()=>(oqi('ariq-ism',localStorage)||'').slice(0,12);
const sora=async(m,ket)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch('/xona/',{method:'POST',body:JSON.stringify(m),signal:c.signal,keepalive:!!ket});if(!r.ok)throw 0;return await r.json()}finally{clearTimeout(t)}};
/* Mening qishloqlarim. Bu kalit saytdagi hisobga ham saqlanadi: boshqa telefonda ham o'z hovlisi chiqadi */
const QK='ariq-qishloqlar';
const qishloqlar=()=>{try{const a=JSON.parse(oqi(QK,localStorage));return Array.isArray(a)?a.filter(q=>q&&/^[A-Z0-9]{5}$/.test(q.kod)&&[0,1,2,3,4].includes(q.orin)&&typeof q.sir==='string').slice(0,8):[]}catch(e){return[]}};
const qoshQ=q=>yoz(QK,JSON.stringify([q,...qishloqlar().filter(k=>k.kod!==q.kod)].slice(0,8)),localStorage);
const olQ=kod=>yoz(QK,JSON.stringify(qishloqlar().filter(q=>q.kod!==kod)),localStorage);
{
const E=$('bosh'),X=t=>{const x=$('bx');if(x)x.textContent=t};
let band=false;
/* ---------- klaviatura ---------- */
const HARF=[['q','w','e','r','t','y','u','i','o','p',"o'"],['a','s','d','f','g','h','j','k','l',"g'"],['z','x','c','v','b','n','m',"'"]],KODH=[[...'23456789'],[...'QWERTYUP'],[...'ASDFGHJK'],[...'ZXCVBNM']];
let kl=null;const TAY='<button class="kg" data-a="ok">Tayyor</button>';
function yozuv({savol,qiymat='',max,kod,tayyor,orqaga}){
 let v=qiymat;const Q=kod?KODH:HARF;
 E.innerHTML=`<div class="oyna yz"><div class="ys"><button class="ork" data-a="ork" aria-label="Orqaga">${ORQ}</button><b>${savol}</b><output id="yv" class="${kod?'kd':''}" aria-live="polite"></output></div><p id="bx" role="status"></p>
 <div class="kl">${Q.map((r,i)=>`<div>${r.map(h=>`<button data-h="${h}">${h}</button>`).join('')}${i===Q.length-1?`<button class="kt" data-a="och" aria-label="O'chirish"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7zM12.500 9.500l5 5M17.500 9.500l-5 5"/></svg></button>${kod?TAY:''}`:''}</div>`).join('')}${kod?'':`<div><button class="kp" data-h=" ">Bo'sh joy</button>${TAY}</div>`}</div></div>`;
 const chiz=()=>{$('yv').innerHTML=kod?[...Array(max)].map((_,i)=>`<i class="${i===v.length?'on':''}">${v[i]||''}</i>`).join(''):esc(v)+'<u></u>';if(!kod)for(const b of E.querySelectorAll('.kl [data-h]'))if(b.dataset.h!==' ')b.textContent=katta()?b.dataset.h.toUpperCase():b.dataset.h};
 const katta=()=>!v||v.endsWith(' ');
 const ok=()=>{const t=v.trim();if(kod?t.length<max:!t)return X(kod?`Kod ${max} ta belgidan iborat`:'Avval ismingizni yozing');tayyor(t)};
 const bos=h=>{X('');if(band)return;if(h===' '&&katta())return;const t=kod?h.toUpperCase():katta()?h.toUpperCase():h;if(v.length+t.length>max)return;v+=t;chiz();if(kod&&v.length===max)ok()};
 const och=()=>{X('');v=v.slice(0,-1);chiz()};
 kl={bos,och,ok,ork:orqaga,kod};
 // pointerdown: tez yozganda ham birorta harf tushib qolmaydi
 E.querySelector('.kl').onpointerdown=e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();b.classList.add('bos');setTimeout(()=>b.classList.remove('bos'),110);b.dataset.h?bos(b.dataset.h):b.dataset.a==='och'?och():0};
 E.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a==='ork')orqaga();else if(b.dataset.a==='ok')ok();else if(e.detail===0)b.dataset.h?bos(b.dataset.h):och()};
 chiz()}
/* kompyuterda oddiy klaviatura ham ishlaydi */
addEventListener('keydown',e=>{if(!kl||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Backspace')kl.och();else if(e.key==='Enter')kl.ok();else if(e.key==='Escape')kl.ork();else if(e.key.length===1&&(kl.kod?/[a-z0-9]/i:/[\p{L}\p{N} '‘’]/u).test(e.key))kl.bos(e.key.toLowerCase());else return;e.preventDefault()});
const ORQ='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const UY=(c)=>`<svg class="uy" viewBox="0 0 64 52" aria-hidden="true"><path d="M10 25h44v25H10z" fill="#fff6e2"/><path d="M4 27L32 4l28 23z" fill="${c}"/><path d="M27 34h11v16H27z" fill="${c}"/><path d="M15 31h7v7h-7zM43 31h7v7h-7z" fill="#ffc56a"/></svg>`;
const ismSor=(keyin,orqaga)=>yozuv({savol:'Ismingiz',qiymat:ism(),max:12,orqaga,tayyor:t=>{yoz('ariq-ism',t,localStorage);keyin()}});
const ismKerak=(keyin,orqaga)=>ism()?keyin():ismSor(keyin,orqaga);
/* ---------- qishloqqa kirish ---------- */
async function kirQ(m){if(band)return;band=true;X('Kiryapti...');let q;try{q=await sora({a:'kir',ism:ism(),...m})}catch(e){q={xato:'tarmoq'}}band=false;
 if(q.xato){X(XATO[q.xato]||XATO.tarmoq);return q.xato}
 DOST={kod:q.kod,orin:q.orin,sir:q.sir};qoshQ(DOST);yoz('ariq-oxirgi',q.kod,localStorage);boshla()}
const nomi=q=>q.o&&q.o[q.ega]?esc(q.o[q.ega].ism)+" qishlog'i":"Yangi qishloq";
/* uy tanlash: kod bo'sh bo'lsa, yangi qishloq ochiladi */
function uylar(q){kl=null;const o=q.o||{};
 E.innerHTML=`<div class="oyna"><div class="ys"><button class="ork" aria-label="Orqaga">${ORQ}</button><b>Uyingizni tanlang</b><span>${nomi(q)}</span></div><div class="uylar">${GCOL.map((c,i)=>`<button data-u="${i}" ${o[i]?'disabled':''} style="--c:${c}">${UY(c)}<b>${o[i]?esc(o[i].ism):"Bo'sh"}</b><span>${o[i]?o[i].bor?"O'ynayapti":'Egasi bor':'Shu yerda yashayman'}</span></button>`).join('')}</div><p id="bx" role="status">${Object.keys(o).length>4?XATO.tola:"Uy sizniki bo'lib qoladi, keyin ham shu uyga qaytasiz."}</p></div>`;
 E.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('ork'))return royxat();if(b.disabled)return;
  if(await kirQ({kod:q.kod||'',hovli:+b.dataset.u})==='hovli'){try{const r=await sora({a:'kor',q:[{kod:q.kod}]});if(r.q&&r.q[0].o){uylar(r.q[0]);X(XATO.hovli)}}catch(x){}}}}
async function kodBilan(kod){if(band)return;band=true;X('Qidiryapti...');const s=qishloqlar().find(q=>q.kod===kod);let r;try{r=await sora({a:'kor',q:[{kod,sir:s?s.sir:''}]})}catch(e){r={xato:'tarmoq'}}band=false;
 const q=r.q&&r.q[0],x=r.xato||q&&q.xato;if(x){X(XATO[x]||XATO.tarmoq);return false}
 kl=null;if(s&&q.orin!==null){kirQ(s);return true}ismKerak(()=>uylar(q),royxat);return true}
const kodSor=(kod='')=>yozuv({savol:'Qishloq kodi',qiymat:kod,max:5,kod:true,orqaga:royxat,tayyor:kodBilan});
/* ---------- mening qishloqlarim ---------- */
function royxat(){kl=null;const L=qishloqlar();
 if(!ism())return ismSor(royxat,uyga);
 const chiz=H=>{E.innerHTML=`<div class="oyna"><div class="ys"><button class="ork" data-a="uy" aria-label="Orqaga">${ORQ}</button><b>Do'stlar bilan</b><button class="is" data-a="ism">${esc(ism())}<small>o'zgartirish</small></button></div>
  <div class="ql">${L.map(q=>{const h=H&&H.find(k=>k.kod===q.kod),o=h&&h.o||{},n=Object.keys(o).filter(j=>+j!==q.orin&&o[j].bor).length,yoq=h&&(h.xato||h.orin===null);
   return`<button data-k="${q.kod}" class="${yoq?'yq':''}"><b>${h&&h.o?nomi(h):'Qishloq'} <em>${q.kod}</em></b><span class="od">${yoq?"Bu yerda hovlingiz qolmagan. Olib tashlash uchun bosing":h?Object.keys(o).map(j=>`<i style="background:${GCOL[j]}" class="${o[j].bor?'bor':''}">${+j===q.orin?'Siz':esc(o[j].ism)}</i>`).join(''):'...'}</span><u>${n?n+" do'stingiz o'ynayapti":yoq?'':'Kirish'}</u></button>`}).join('')||"<p>Bir kishi qishloq ochadi va kodini do'stlariga beradi. Qishloq va uylaringiz doim saqlanadi.</p>"}</div>
  <p id="bx" role="status"></p><div class="ik"><button class="big" data-a="yangi">Qishloq ochish</button><button class="big alt" data-a="kod">Kod bilan kirish</button></div></div>`};
 chiz();
 E.onclick=e=>{const b=e.target.closest('button');if(!b||band)return;const a=b.dataset.a;if(a==='uy')uyga();else if(a==='ism')ismSor(royxat,royxat);else if(a==='yangi')uylar({});else if(a==='kod')kodSor();
  else if(b.classList.contains('yq')){olQ(b.dataset.k);royxat()}else kirQ(qishloqlar().find(q=>q.kod===b.dataset.k))};
 if(L.length)sora({a:'kor',q:L.map(({kod,sir})=>({kod,sir}))}).then(r=>{if(r.q&&E.querySelector('.ql')&&!band)chiz(r.q);else if(r.xato)X(XATO[r.xato])}).catch(()=>X(XATO.tarmoq))}
/* ---------- bosh ekran ---------- */
function uyga(){kl=null;let s=null;try{s=JSON.parse(oqi('ariq-v2',localStorage))}catch(e){}const bor=!!(s&&s.dug&&s.tut>=4),ox=location.protocol==='file:'?null:qishloqlar().find(q=>q.kod===oqi('ariq-oxirgi',localStorage));
 E.innerHTML=`<div class="bt"><h1>Ariq</h1><p>${bor?s.day+"-kun. Bog'ingiz sizni kutyapti.":"Suv bitta, bog' beshta. To'g'onni buzing, suvni bog'ingizga olib keling."}</p></div><p id="bx" role="status"></p>
 <div class="bk">${ox?`<button class="big" data-a="ox">Qishloqqa qaytish</button>`:''}<button class="big ${ox?'oq':''}" data-a="yol">${ox?"Yolg'iz o'ynash":bor?'Davom etish':"O'ynash"}</button>${location.protocol==='file:'?'':'<button class="big alt" data-a="dost">Do\'stlar bilan</button>'}${bor&&!ox?'<button class="yn" data-a="yangi">Yangidan boshlash</button>':''}</div>`;
 E.onclick=e=>{const b=e.target.closest('button');if(!b||band)return;const a=b.dataset.a;
  if(a==='yol'){yoz('ariq-oxirgi',null,localStorage);boshla()}else if(a==='dost')royxat();else if(a==='ox')kirQ(ox).then(x=>x==='topilmadi'&&royxat());
  else if(a==='yangi'){if(b.dataset.ha){window.YANGI=1;boshla()}else{b.dataset.ha=1;b.textContent="Bog'ingiz o'chadi. Rostdan boshlash uchun yana bosing"}}}}
/* ---------- dunyoni qurish ---------- */
function boshla(){kl=null;band=true;E.onclick=null;E.innerHTML=`<div class="bt"><h1>Ariq</h1><p>${DOST?"Qishloqqa boryapmiz...":"Bog' tayyorlanyapti..."}</p><span class="yk"><i></i></span></div>`;
 // ikki kadr: avval shu yozuv ekranga chiqsin, keyin og'ir ish boshlansin
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const F=['world.js','props.js','game.js','dost.js'];F.forEach((f,i)=>{const s=document.createElement('script');s.src=f;s.async=false;s.onload=()=>{const y=E.querySelector('.yk i');if(y)y.style.width=(i+1)*25+'%'};s.onerror=()=>{E.innerHTML="<div class='bt'><p>O'yin yuklanmadi. Internetni tekshirib, qayta oching.</p></div>"};document.body.append(s)})}))}
const m=/^#xona=([A-Za-z0-9]{5})$/.exec(location.hash),taklif=m&&m[1].toUpperCase();
uyga();
if(taklif&&!oqi('ariq-kod-'+taklif,sessionStorage)&&location.protocol!=='file:'){yoz('ariq-kod-'+taklif,'1',sessionStorage);kodSor(taklif);kodBilan(taklif)}
else if(oqi('ariq-och',sessionStorage))royxat();
yoz('ariq-och',null,sessionStorage)}

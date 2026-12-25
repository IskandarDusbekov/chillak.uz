// Telefon: bitta barmoq quradi yoki suradi, ikki barmoq yaqinlashtiradi, buradi va suradi.
'use strict';
{
const T=new Map();let kut=0,ikki=null,yolgiz=null;
const orta=()=>{const[a,b]=[...T.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1,a:Math.atan2(b.y-a.y,b.x-a.x)}};
const tugat=()=>{clearTimeout(kut);kut=0;yolgiz=null;M.on=false};
const bosh=()=>{if(!kut)return;clearTimeout(kut);kut=0;const y=yolgiz;if(!y||T.size>1)return;bosildi(y.e);y.b=1};
addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||e.target!==cv||mode!=='play')return;
 T.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(T.size===1){if(WK)return;e.stopImmediatePropagation();snd.init();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  // Narsa avval barmoq ostida ko'rinadi, barmoq ko'tarilganda qo'yiladi. Qolgan asboblar biroz kutadi: ikkinchi barmoq kelishi mumkin
  M.x=e.clientX;M.y=e.clientY;M.on=true;yolgiz={e,ob:tool&&tool.ty==='ob'};kut=setTimeout(()=>{if(yolgiz&&!yolgiz.ob)bosh()},110);return}
 e.stopImmediatePropagation();
 if(WK)WK.drag=null;else{if(yolgiz&&yolgiz.b){M.down=false;if(st)finish();M.b=-1}tugat()}
 ikki=T.size===2?orta():null},true);
addEventListener('pointermove',e=>{if(!T.has(e.pointerId))return;const t=T.get(e.pointerId);t.x=e.clientX;t.y=e.clientY;
 if(T.size===1&&!ikki){if(!WK&&yolgiz&&!yolgiz.b){M.x=t.x;M.y=t.y;e.stopImmediatePropagation()}return}
 e.stopImmediatePropagation();if(!ikki||T.size!==2)return;
 const n=orta(),q=ikki.d/n.d,b=Math.atan2(Math.sin(n.a-ikki.a),Math.cos(n.a-ikki.a));
 if(WK){WK.d=clamp(WK.d*q,.5,16);WK.yaw+=b;WK.dg=1.6}
 else{const k=mpp();FC.tyaw+=b;panBy(-(n.x-ikki.x)*k,-(n.y-ikki.y)*k/Math.sin(FC.p));FC.x=FC.tx;FC.z=FC.tz;zoom(q,n.x,n.y);FC.d=FC.td}
 ikki=n},true);
const kotar=e=>{if(!T.delete(e.pointerId))return;
 if(ikki){e.stopImmediatePropagation();if(!T.size)ikki=null;return}
 if(WK||!yolgiz)return;
 if(yolgiz.b){tugat();return}
 e.stopImmediatePropagation();
 if(e.type==='pointercancel'){tugat();return}
 // Tez bosib qo'yib yuborish ham ishlasin: soya joyini kadr yangilab olgach qo'yiladi
 const y=yolgiz;clearTimeout(kut);kut=0;yolgiz=null;setTimeout(()=>{bosildi(y.e.clientX===M.x&&y.e.clientY===M.y?y.e:{clientX:M.x,clientY:M.y,pointerId:y.e.pointerId,button:0});qoyildi();M.on=false},60)};
addEventListener('pointerup',kotar,true);addEventListener('pointercancel',kotar,true);
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('barmoq');
$('clk').onclick=()=>document.body.classList.toggle('vaqt');
}

'use strict';
/* ===== Chizish yordamchilari. q = joriy canvas konteksti ===== */
const TAU=Math.PI*2,INK='#2a1a33',CREAM='#fff6df';
const {sin,cos,abs,min,max,hypot,atan2,random,floor,PI,round,sqrt}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?random()*a:a+random()*(b-a);
const pick=a=>a[floor(random()*a.length)],easeIO=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2,easeO=t=>1-(1-t)**3;
const spring=t=>t<=0?0:t>=1?1:1-Math.pow(2,-9*t)*cos(t*13);
function RNG(s){return(a=1,b)=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;const r=((t^t>>>14)>>>0)/4294967296;return b===undefined?r*a:a+r*(b-a)}}
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,round(w));c.height=max(1,round(h));return c};
let q=null,PASS=1;
/* PASS 0: qog'oz hoshiya, 1: oddiy, 2: oq chaqnash */
function S_(fill,fn,lw=3,st=INK){q.beginPath();fn();
 if(PASS===0){q.strokeStyle=CREAM;q.lineWidth=12+lw;q.stroke();return}
 if(fill){q.fillStyle=PASS===2?'#fff':fill;q.fill()}
 if(lw){q.strokeStyle=st;q.lineWidth=lw;q.stroke()}}
function D_(fill,fn){if(PASS!==1)return;q.beginPath();fn();q.fillStyle=fill;q.fill()}
function L_(st,lw,fn){if(PASS!==1)return;q.beginPath();fn();q.strokeStyle=st;q.lineWidth=lw;q.stroke()}
const el=(x,y,a,b=a,r=0)=>{q.moveTo(x+a*cos(r),y+a*sin(r));q.ellipse(x,y,a,b,r,0,TAU)};
const pl=(...p)=>{q.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)q.lineTo(p[i],p[i+1]);q.closePath()};
const ln=(...p)=>{q.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)q.lineTo(p[i],p[i+1])};
const rr=(x,y,w,h,r)=>{r=min(r,w/2,h/2);q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r);q.closePath()};
const bl=(x,y,r,n,j,R=random)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=r*(1-j+R()*j*2);p.push([x+cos(a)*k,y+sin(a)*k])}
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(!i){const z=p[n-1];q.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2)}q.quadraticCurveTo(a[0],a[1],mx,my)}q.closePath()};
function LG(x,y,x2,y2,...c){const G=q.createLinearGradient(x,y,x2,y2);c.forEach((k,i)=>G.addColorStop(i/(c.length-1),k));return G}
function RG(x,y,r0,r,...c){const G=q.createRadialGradient(x,y,r0,x,y,r);c.forEach((k,i)=>G.addColorStop(i/(c.length-1),k));return G}
/* Spritlar: qog'ozdan qirqilgandek krem hoshiya bilan keshlanadi */
const SP={},K=1.6;
function sprite(n,w,h,fn,out=5){const pad=out+3,c=mkc((w+pad*2)*K,(h+pad*2)*K),t=mkc(c.width,c.height),o=q;
 q=t.getContext('2d');q.lineJoin=q.lineCap='round';q.scale(K,K);q.translate(w/2+pad,h+pad);PASS=1;fn();
 const s=mkc(c.width,c.height),sx=s.getContext('2d');sx.drawImage(t,0,0);sx.globalCompositeOperation='source-in';sx.fillStyle=CREAM;sx.fillRect(0,0,s.width,s.height);
 const x=c.getContext('2d');if(out)for(let i=0;i<20;i++)x.drawImage(s,cos(i/20*TAU)*out*K,sin(i/20*TAU)*out*K);
 x.drawImage(t,0,0);q=o;SP[n]={c,w:c.width/K,h:c.height/K,ax:w/2+pad,ay:h+pad};return SP[n]}
const put=(n,x=0,y=0,k=1)=>{const s=SP[n];q.drawImage(s.c,x-s.ax*k,y-s.ay*k,s.w*k,s.h*k)};
function glowSpr(n,col){const c=mkc(128,128),o=q;q=c.getContext('2d');q.fillStyle=RG(64,64,0,64,col.replace('A','.95'),col.replace('A','.32'),col.replace('A','0'));q.fillRect(0,0,128,128);q=o;SP[n]={c,w:128,h:128,ax:64,ay:64}}
const glow=(n,x,y,r,a=1)=>{const o=q.globalAlpha;q.globalAlpha=o*a;q.drawImage(SP[n].c,x-r,y-r,r*2,r*2);q.globalAlpha=o};
const FD='"Lilita One",Nunito,Arial Black,sans-serif';
function buildSprites(){
 const R=RNG(7);
 const leafy=(x,y,r,c1,c2,c3)=>{S_(c1,()=>bl(x,y,r,11,.09,R),4);D_(c2,()=>bl(x-r*.12,y-r*.16,r*.74,10,.1,R));D_(c3,()=>bl(x-r*.25,y-r*.34,r*.4,9,.14,R));
  for(let i=0;i<7;i++){const a=R(TAU),k=R(r*.75);L_('#1f4a2a55',3,()=>q.arc(x+cos(a)*k,y+sin(a)*k,6,.3,2.6))}};
 sprite('tree',150,200,()=>{S_(LG(-16,0,16,0,'#6d3f22','#a5683a','#6d3f22'),()=>{q.moveTo(-24,0);q.quadraticCurveTo(-10,-14,-12,-80);q.lineTo(12,-80);q.quadraticCurveTo(10,-14,26,0);q.closePath()},4);
  leafy(-32,-90,38,'#2f8a45','#46a955','#79cf62');leafy(34,-92,37,'#2f8a45','#46a955','#79cf62');leafy(0,-132,54,'#38994b','#56b95a','#96de6c');
  for(const[a,b]of[[-30,-84],[28,-100],[4,-122],[-14,-154],[36,-72]]){S_('#ff5a4a',()=>el(a,b,8),2.5);D_('#ffb39e',()=>el(a-2.5,b-3,2.5))}});
 sprite('pine',120,200,()=>{S_('#7a4a2a',()=>rr(-10,-34,20,34,4),4);[[56,-26,80],[46,-72,74],[34,-116,68]].forEach(([w,y,h],i)=>{S_(LG(-w,0,w,0,'#1f6f55','#3aa471','#1b5f4c'),()=>{q.moveTo(0,y-h);q.quadraticCurveTo(w*.35,y-h*.4,w,y);for(let k=3;k>=0;k--)q.quadraticCurveTo(-w+w*2*(k+.5)/4,y+13,-w+w*2*k/4,y);q.quadraticCurveTo(-w*.35,y-h*.4,0,y-h);q.closePath()},4);
  D_('#8fe3a455',()=>pl(-3,y-h+16,-w*.55,y-8,-w*.25,y-6))})});
 sprite('bush',116,72,()=>{leafy(-28,-26,27,'#2f8a45','#4bb058','#8bd866');leafy(28,-26,27,'#2f8a45','#4bb058','#8bd866');leafy(0,-38,32,'#36974a','#58bd5d','#a0e474');for(const[a,b]of[[-30,-32],[10,-44],[30,-24],[-8,-22]]){D_('#fff',()=>{for(let i=0;i<5;i++)el(a+cos(i*1.257)*5,b+sin(i*1.257)*5,3.6)});D_('#ffc52e',()=>el(a,b,3))}});
 const rock=(c1,c2,c3)=>()=>{S_(c1,()=>pl(-46,0,-52,-20,-32,-48,2,-58,34,-44,50,-16,42,0),4);D_(c2,()=>pl(-32,-46,2,-56,12,-34,-20,-24));D_(c3,()=>pl(12,-34,2,-56,33,-42,46,-16,28,-10));L_('#2a1a3344',3,()=>{ln(-20,-24,-28,-4);ln(12,-34,28,-10,24,-2)})};
 sprite('rock',108,62,rock('#8d93a8','#c3c9d8','#777d95'));sprite('rockw',108,62,rock('#b08f6a','#e6c99c','#987550'));
 sprite('mush',76,84,()=>{S_(LG(-14,0,14,0,'#f7e7c6','#e2c897'),()=>{q.moveTo(-13,0);q.quadraticCurveTo(-7,-20,-11,-40);q.lineTo(11,-40);q.quadraticCurveTo(7,-20,15,0);q.closePath()},4);S_(LG(0,-82,0,-30,'#ff6f5e','#d92f45'),()=>{q.moveTo(-36,-34);q.quadraticCurveTo(-34,-80,0,-80);q.quadraticCurveTo(34,-80,36,-34);q.quadraticCurveTo(0,-24,-36,-34);q.closePath()},4);for(const[a,b,r]of[[-16,-52,7],[6,-66,8],[20,-46,6],[-2,-42,5]])D_('#fff',()=>el(a,b,r,r*.8))});
 sprite('flower',64,110,()=>{L_('#2f8a45',7,()=>{q.moveTo(0,0);q.quadraticCurveTo(-10,-40,0,-74)});S_('#4bb058',()=>el(14,-28,15,7,-.5),3);S_('#4bb058',()=>el(-16,-40,14,6,.5),3);S_('#ff8ac2',()=>{for(let i=0;i<7;i++)el(cos(i*TAU/7)*17,-80+sin(i*TAU/7)*17,10)},3);D_('#ff8ac2',()=>el(0,-80,20));S_('#ffd23e',()=>el(0,-80,11),3)});
 const wood=['#c98a4b','#a86a35'];
 sprite('crate',80,82,()=>{S_(wood[0],()=>rr(-36,-58,72,58,4),4);S_('#e3aa66',()=>pl(-36,-58,-26,-78,34,-78,36,-58),4);L_('#7b4822',4,()=>{ln(-30,-52,30,-6);ln(30,-52,-30,-6)});L_('#7b4822',4,()=>rr(-31,-53,62,48,2));D_('#5a3216',()=>{for(const[a,b]of[[-31,-53],[31,-53],[-31,-5],[31,-5]])el(a,b,3)})});
 sprite('barrel',70,86,()=>{S_(LG(-32,0,32,0,'#8a5228','#d99a58','#7d4a24'),()=>{q.moveTo(-24,0);q.quadraticCurveTo(-38,-36,-24,-72);q.lineTo(24,-72);q.quadraticCurveTo(38,-36,24,0);q.closePath()},4);S_('#e3aa66',()=>el(0,-72,24,9),4);L_('#59606f',7,()=>{q.moveTo(-29,-54);q.quadraticCurveTo(0,-44,29,-54);q.moveTo(-29,-18);q.quadraticCurveTo(0,-8,29,-18)})});
 sprite('palm',190,220,()=>{S_(LG(-10,0,20,0,'#8d5a30','#cf9555','#8d5a30'),()=>{q.moveTo(-15,0);q.quadraticCurveTo(-8,-90,16,-158);q.lineTo(30,-154);q.quadraticCurveTo(14,-80,15,0);q.closePath()},4);for(let i=1;i<8;i++)L_('#6b3f1e88',3,()=>{const y=-i*18;q.moveTo(-13+i*2.6,y);q.quadraticCurveTo(i*3,y+7,14+i*1.3,y)});
  const x=22,y=-158;[[-88,-10],[-74,44],[-46,-46],[4,-54],[66,-32],[70,22],[38,58]].forEach(([a,b],i)=>S_(i%2?'#38a457':'#56c264',()=>{q.moveTo(x,y);q.quadraticCurveTo(x+a*.4,y+b*.4-34,x+a,y+b);q.quadraticCurveTo(x+a*.42,y+b*.4-4,x,y)},3.5));S_('#7b4a28',()=>{el(x-9,y+8,9);el(x+9,y+10,9)},3)});
 sprite('coral',90,90,()=>{for(const[c,l]of[['#ff7a8a',[[-30,-52],[-12,-78],[12,-62],[32,-46]]]])for(const[a,b]of l){if(PASS)L_(INK,18,()=>{q.moveTo(0,-6);q.quadraticCurveTo(a*.2,b*.5,a,b)})}for(const[a,b]of[[-30,-52],[-12,-78],[12,-62],[32,-46]])L_('#ff7a8a',12,()=>{q.moveTo(0,-6);q.quadraticCurveTo(a*.2,b*.5,a,b)});for(const[a,b]of[[-30,-52],[-12,-78],[12,-62],[32,-46]])D_('#ffc4c0',()=>el(a-1,b-2,3.4))});
 const stone=(w)=>LG(-w,0,w,0,'#6a6590','#a9a5cb','#57527c');
 sprite('pillar',86,170,()=>{S_(stone(40),()=>rr(-40,-22,80,22,4),4);S_(stone(28),()=>rr(-27,-140,54,120,3),4);L_('#3d3861aa',3,()=>{for(const a of[-13,0,13])ln(a,-134,a,-28)});S_(stone(40),()=>rr(-38,-162,76,24,5),4);L_('#3d3861',3,()=>ln(10,-100,18,-82,8,-70));D_('#59b26a',()=>{bl(-28,-24,9,7,.3,R);bl(-18,-20,7,7,.3,R)})});
 sprite('torch',56,120,()=>{S_('#4a4468',()=>pl(-18,0,-8,-14,8,-14,18,0),4);S_('#7a4a2a',()=>rr(-6,-84,12,72,3),4);S_('#59547c',()=>pl(-18,-104,18,-104,10,-80,-10,-80),4)});
 sprite('books',92,84,()=>{[['#d8434e',-40,80],['#3f7fd0',-35,72],['#3fa86a',-39,70]].forEach(([c,x,w],i)=>{const y=-i*24;S_(c,()=>rr(x,y-23,w,23,5),4);D_('#fff1cf',()=>rr(x+w-15,y-18,14,13,1));L_('#ffd25a',3,()=>{ln(x+12,y-20,x+12,y-4);ln(x+20,y-20,x+20,y-4)})})});
 sprite('crystal',92,130,()=>{const cr=(x,w,h,a,b,c)=>{S_(a,()=>pl(x-w,0,x-w,-h*.68,x-w*.1,-h,x+w,-h*.6,x+w,0),4);D_(b,()=>pl(x-w+3,-2,x-w+3,-h*.66,x-w*.2,-h+7,x-w*.2,-2));L_(c,3,()=>ln(x+w*.4,-h*.62,x+w*.4,-10))};cr(-24,15,72,'#8a55e0','#c7a2ff','#fff8');cr(26,14,60,'#8a55e0','#c7a2ff','#fff8');cr(0,20,124,'#a066f5','#dcc1ff','#fffa')});
 sprite('mast',180,250,()=>{S_('#9a6234',()=>rr(-10,-244,20,244,5),4);S_('#7d4c26',()=>rr(-78,-226,156,12,5),4);S_(LG(0,-214,0,-90,'#fffbea','#ecd6a6'),()=>{q.moveTo(-70,-214);q.lineTo(70,-214);q.quadraticCurveTo(88,-150,66,-94);q.quadraticCurveTo(0,-74,-66,-94);q.quadraticCurveTo(-88,-150,-70,-214);q.closePath()},4);D_('#e2574c',()=>rr(-76,-176,152,20,3));D_('#e2574c',()=>rr(-76,-130,150,18,3))});
 for(const o of[0,1])sprite('chest'+o,100,96,()=>{S_(LG(0,-46,0,0,'#c77d3a','#8c4f20'),()=>rr(-42,-44,84,44,5),4);if(o){S_('#4b2a13',()=>pl(-42,-44,-36,-58,36,-58,42,-44),4);S_('#d28b45',()=>{q.moveTo(-38,-58);q.quadraticCurveTo(-36,-90,0,-90);q.quadraticCurveTo(36,-90,38,-58);q.closePath()},4);D_('#ffe27a',()=>{el(-14,-47,9,6);el(6,-50,10,7);el(20,-46,8,5)})}else S_('#d28b45',()=>{q.moveTo(-44,-42);q.quadraticCurveTo(-42,-76,0,-76);q.quadraticCurveTo(42,-76,44,-42);q.closePath()},4);
  L_('#ffcf4a',7,()=>{ln(-26,-42,-26,-3);ln(26,-42,26,-3)});S_('#ffcf4a',()=>rr(-10,-48,20,22,4),3);D_(INK,()=>el(0,-38,3.5))});
 sprite('heart',44,42,()=>heart('#ff4a5e'),3);sprite('heart0',44,42,()=>heart('#4a3553'),3);
 sprite('frame',164,200,()=>{S_(LG(-80,-200,80,0,'#ffe58a','#d6922a','#fff0a8','#b9731c'),()=>{rr(-80,-196,160,196,12);rr(-60,-176,120,156,4)},4);q.globalCompositeOperation='destination-out';q.beginPath();rr(-59,-175,118,154,4);q.fillStyle='#000';q.fill();q.globalCompositeOperation='source-over';
  L_('#9a5c14',2.5,()=>rr(-70,-186,140,176,8));L_(INK,4,()=>rr(-60,-176,120,156,4));for(const[a,b]of[[-70,-186],[70,-186],[-70,-10],[70,-10],[0,-188]]){S_('#ffd85c',()=>el(a,b,11),3);S_('#4db7f0',()=>el(a,b,4.5),2)}},4);
 /* ruchka qilich */
 sprite('pen',26,96,()=>{S_(LG(-9,0,9,0,'#1f4fa8','#6fb4ff','#173c82'),()=>rr(-8,-58,16,58,6),3);S_('#ffcf4a',()=>rr(-9,-62,18,9,2),3);S_('#ffcf4a',()=>rr(-7,-4,14,6,2),2.5);S_(LG(-9,0,9,0,'#cfd6e6','#fff','#9ba6c2'),()=>{q.moveTo(-8,-62);q.quadraticCurveTo(-10,-76,0,-95);q.quadraticCurveTo(10,-76,8,-62);q.closePath()},3);L_(INK,2,()=>ln(0,-94,0,-72));D_(INK,()=>el(0,-71,2.4))},4);
 /* dog'lar */
 [['ink','#3b2170','#6a45b5'],['inkr','#7d1836','#c8405f'],['inkb','#143a7a','#3f86d8']].forEach(([n,c,h])=>{for(let k=0;k<4;k++){const s=mkc(256,256),o=q,P=RNG(k*31+5);q=s.getContext('2d');q.fillStyle=c;q.beginPath();bl(128,128,70,16,.22,P);for(let i=0;i<13;i++){const a=P(TAU),d=P(66,112),r=P(4,15);q.moveTo(128+cos(a)*50-3,128+sin(a)*50);q.lineTo(128+cos(a)*d,128+sin(a)*d);q.lineTo(128+cos(a+.16)*50,128+sin(a+.16)*50);el(128+cos(a)*d,128+sin(a)*d,r)}q.fill();q.fillStyle=h;q.globalAlpha=.75;q.beginPath();bl(108,102,26,9,.25,P);el(158,120,7,5);q.fill();q.globalAlpha=.6;q.fillStyle='#fff';q.beginPath();el(98,92,9,5,-.5);q.fill();q=o;SP[n+k]={c:s,w:256,h:256,ax:128,ay:128}}});
 glowSpr('gW','rgba(255,250,225,A)');glowSpr('gO','rgba(255,160,50,A)');glowSpr('gB','rgba(80,190,255,A)');glowSpr('gP','rgba(180,95,255,A)');glowSpr('gR','rgba(255,70,80,A)');glowSpr('gG','rgba(140,255,120,A)');glowSpr('gK','rgba(18,8,36,A)');
 /* girdob */
 for(const[n,a,b]of[['sw0','#4db7f0','#fff6df'],['sw1','#ffc52e','#ff6f9c'],['sw2','#9a5cf0','#4fe0d0']]){const s=mkc(512,512),o=q;q=s.getContext('2d');q.translate(256,256);for(let i=0;i<16;i++){q.beginPath();const st=i*TAU/16,W=TAU/16;for(let r=0;r<=256;r+=8)q.lineTo(cos(st+r*.013)*r,sin(st+r*.013)*r);for(let r=256;r>=0;r-=8)q.lineTo(cos(st+W+r*.013)*r,sin(st+W+r*.013)*r);q.closePath();q.fillStyle=i%2?a:b;q.globalAlpha=i%2?1:.92;q.fill()}q=o;SP[n]={c:s,w:512,h:512,ax:256,ay:256}}
}
function heart(c){S_(c,()=>{q.moveTo(0,-2);q.bezierCurveTo(-34,-22,-20,-46,0,-29);q.bezierCurveTo(20,-46,34,-22,0,-2);q.closePath()},3.5);D_('#ffffff99',()=>el(-9,-29,5,3.4,-.6))}
/* ===== Harf bloklari ===== */
const TC={cream:['#fff0c9','#dcb377','#4a2a18'],blue:['#59b8ff','#2468b8','#fff'],red:['#ff7a6b','#b52f3f','#fff'],green:['#7ddb6d','#35853f','#fff'],gold:['#ffe066','#d98a16','#6b3208'],ink:['#8d62e0','#43247f','#fff']};
function tile(t,col='cream'){const n='t_'+col+t;if(SP[n])return n;if(t==='●'){sprite(n,56,58,()=>{S_(RG(-8,-32,2,34,'#7a7f9c','#33304f','#17132b'),()=>el(0,-22,21),4);S_('#59547c',()=>rr(-7,-50,14,10,3),3);L_('#c98a4b',4,()=>{q.moveTo(0,-50);q.quadraticCurveTo(4,-58,14,-55)});D_('#fffc',()=>el(-8,-30,5,4,-.6))},3);return n}
 const m=mkc(4,4).getContext('2d'),fs=t.length>1?34:36;m.font=fs+'px '+FD;const w=max(46,m.measureText(t).width+26),h=46,[a,b,c]=TC[col];
 sprite(n,w,h+8,()=>{S_(b,()=>rr(-w/2,-h,w,h,8),4);S_(LG(0,-h-8,0,-8,'#fff',a,a),()=>rr(-w/2,-h-7,w,h,8),4);L_('#ffffffaa',2.5,()=>rr(-w/2+5,-h-2,w-10,h-10,5));q.font=fs+'px '+FD;q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText(t,0,-h/2-6)},3);return n}
/* ===== Personajlar ===== */
const PAL={hero:{robe:'#2f7fe0',robe2:'#1b56a8',trim:'#ffd25a',scarf:'#ff5a4a',skin:'#f0bd8d',hair:'#6b3d22',boot:'#5a3216',head:'doppi'},
 rival:{robe:'#d63a46',robe2:'#8f1f33',trim:'#2a1a33',scarf:'#3b2170',skin:'#e8b182',hair:'#1a1020',boot:'#2a1a33',head:'hood'},
 pirate:{robe:'#e9eef8',robe2:'#c2413f',trim:'#c2413f',scarf:'#2a1a33',skin:'#d99a6a',hair:'#5a2f1a',boot:'#2a1a33',head:'pirate'}};
function fighter(f,p,T){const run=clamp(f.run||0),ph=f.ph||0,bob=abs(sin(ph))*4*run+sin(T*3+(f.id||0))*1.2*(1-run),up=f.up,H=f.hold;
 const wa=f.sw>0?lerp(1.9,-1.5,f.sw):(-.55+sin(ph)*.1*run);
 for(PASS=f.flash>0?2:0;PASS<(f.flash>0?3:2);PASS++){
  /* sharf */
  S_(p.scarf,()=>{const a=run*10,w=(k)=>sin(T*9+k)*5;q.moveTo(-6,-46-bob);q.bezierCurveTo(-22-a,-50+w(0),-30-a,-38+w(1),-46-a*1.6,-44+w(2));q.lineTo(-44-a*1.5,-32+w(2));q.bezierCurveTo(-30-a,-28+w(1),-18,-36+w(0),-4,-38-bob);q.closePath()},3);
  for(const s of[-1,1]){const lx=s*8+sin(ph+(s>0?PI:0))*11*run,ly=-max(0,cos(ph+(s>0?PI:0)))*9*run;S_(p.boot,()=>el(lx+3,-5+ly,10,7),3)}
  if(!H)armPen(p,-13,-34-bob,0,0,true,ph,run);
  if(up&&!H&&f.pen!==0)pen(f,wa,bob);
  S_(p.robe,()=>{q.moveTo(-12,-47-bob);q.quadraticCurveTo(-20,-28,-21,-10);q.quadraticCurveTo(0,-3,21,-10);q.quadraticCurveTo(20,-28,12,-47-bob);q.closePath()},3.5);
  if(p.head==='pirate'){L_(p.robe2,5,()=>{ln(-15,-36,15,-36);ln(-17,-26,17,-26)})}else{for(const s of[-13,-5,13])L_(p.robe2,3.5,()=>{q.moveTo(s*.7,-44-bob);q.quadraticCurveTo(s,-28,s*1.25,-9)});if(!up)L_(p.trim,5,()=>ln(4,-46-bob,5,-7));L_(p.trim,3.5,()=>{q.moveTo(-20,-11);q.quadraticCurveTo(0,-4,20,-11)})}
  S_(p.head==='doppi'?'#ff5a4a':p.trim,()=>rr(-17,-27,34,7,3),2.5);
  /* bosh */
  const hy=-65-bob;q.save();q.translate(1,hy);q.rotate(sin(ph)*.05*run+(f.lean||0));
  if(p.head==='hood'){S_(p.robe,()=>{q.moveTo(-25,14);q.quadraticCurveTo(-30,-22,2,-32);q.quadraticCurveTo(30,-24,25,14);q.quadraticCurveTo(0,26,-25,14);q.closePath()},3.5);if(!up){D_('#2a1326',()=>el(4,1,19,14));D_('#ffd23e',()=>{pl(-7,-3,4,1,-6,5);pl(18,-3,8,1,17,5)});D_('#4a2340',()=>rr(-11,7,30,7,3))}}
  else{S_(p.skin,()=>el(0,0,24,22),3.5);S_(p.hair,()=>{if(up){q.moveTo(-23,-6);q.quadraticCurveTo(-26,16,0,18);q.quadraticCurveTo(26,16,23,-6);q.closePath()}else{q.moveTo(-23,-8);q.quadraticCurveTo(-26,0,-21,4);q.quadraticCurveTo(-19,-3,-14,-8);q.lineTo(20,-9);q.quadraticCurveTo(0,-22,-23,-8);q.closePath()}},2.5);
   if(!up){const bk=(T+(f.id||0))%3.4<.12;D_('#ff8f7a88',()=>{el(-7,9,5,3);el(18,8,4,3)});if(bk)L_(INK,3,()=>{ln(-4,2,3,2);ln(11,2,18,2)});else{D_('#fff',()=>{el(-1,2,6,7.5);el(14,2,5.4,7.5)});D_(INK,()=>{el(1,2.6,3.8,5.4);el(15.6,2.6,3.5,5.4)});D_('#fff',()=>{el(2.4,.2,1.6);el(16.8,.2,1.5)})}
    L_(p.hair,3.4,()=>{if(f.sw>0||f.flash>0||p.head==='pirate'){ln(-7,-9,4,-5);ln(10,-5,20,-9)}else{ln(-6,-8,4,-9);ln(10,-9,19,-8)}});
    if(H||f.sw>0)D_('#7a2030',()=>el(8,14,5,4));else L_(INK,2.5,()=>q.arc(8,10,5,.3,2.6));
    if(p.head==='pirate'){D_(INK,()=>el(14,2,7.5));L_(INK,3,()=>ln(20,-2,24,-6))}}
   if(p.head==='doppi'){S_('#1d1a2c',()=>{q.moveTo(-23,-11);q.lineTo(-19,-25);q.quadraticCurveTo(0,-34,20,-25);q.lineTo(24,-11);q.quadraticCurveTo(0,-17,-23,-11);q.closePath()},3);D_('#fff',()=>{for(const x of[-14,0,14]){const y=-19+abs(x)*.12;q.moveTo(x-5,y+3);q.bezierCurveTo(x-6,y-6,x+4,y-7,x+5,y-1);q.bezierCurveTo(x+1,y-3,x+2,y+4,x-5,y+3)}});L_('#ffd25a',2.2,()=>{q.moveTo(-22,-11.5);q.quadraticCurveTo(0,-17.5,23,-11.5)})}
   if(p.head==='pirate'){S_('#2a2140',()=>{q.moveTo(-32,-8);q.quadraticCurveTo(-30,-34,0,-36);q.quadraticCurveTo(30,-34,34,-8);q.quadraticCurveTo(0,-22,-32,-8);q.closePath()},3);L_('#ffd25a',3,()=>{q.moveTo(-29,-12);q.quadraticCurveTo(0,-26,30,-12)});S_('#ff5a4a',()=>{q.moveTo(-14,-28);q.quadraticCurveTo(-40,-50,-44,-26);q.quadraticCurveTo(-30,-32,-14,-28);q.closePath()},2.5);D_('#fff',()=>pl(0,-31,4,-25,0,-20,-4,-25))}}
  q.restore();
  if(H){for(const s of[-1,1]){S_(p.robe,()=>pl(s*11,-46-bob,s*18,-42-bob,s*21,-82-bob,s*13,-82-bob),3);S_(p.skin,()=>el(s*17,-88-bob,6.5),3)}}
  else if(!up&&f.pen!==0)pen(f,wa,bob);
 }PASS=1;
 function armPen(p,x,y,a,b,back){const k=sin(ph)*8*run;S_(p.robe2,()=>pl(x-4,y-8,x+5,y-8,x+4+k,y+10,x-5+k,y+10),3);S_(p.skin,()=>el(x+k,y+13,6),2.5)}
 function pen(f,wa,bob){q.save();q.translate(13,-37-bob);q.rotate(wa);S_(p.robe2,()=>rr(-6,-4,12,20,5),3);S_(p.skin,()=>el(0,18,6.5),3);q.translate(0,18);q.rotate(f.sw>0?PI:2.3);if(PASS!==0)put('pen',0,14);q.restore()}
}
const eyes=(x,y,d,r,lx=0,ang=0)=>{D_('#fff',()=>{el(x-d,y,r,r*1.15);el(x+d,y,r,r*1.15)});D_(INK,()=>{el(x-d+lx,y+1,r*.55,r*.7);el(x+d+lx,y+1,r*.55,r*.7)});D_('#fff',()=>{el(x-d+lx+r*.2,y-r*.25,r*.2);el(x+d+lx+r*.2,y-r*.25,r*.2)});if(ang)L_(INK,r*.5,()=>{ln(x-d-r,y-r*1.5,x-d+r*.8,y-r*.8);ln(x+d+r,y-r*1.5,x+d-r*.8,y-r*.8)})};
const FOE={
 slime(e,T){const s=e.sq||0,w=30*(1+s*.35),h=44*(1-s*.4),c=e.big?['#c8405f','#7d1836']:['#7b4fd0','#43247f'];S_(LG(0,-h,0,0,c[0],c[1]),()=>{q.moveTo(-w,-4);q.bezierCurveTo(-w-4,-h*.7,-w*.35,-h*.8,-3,-h-12+s*8);q.bezierCurveTo(w*.35,-h*.8,w+4,-h*.7,w,-4);q.quadraticCurveTo(0,6,-w,-4);q.closePath()},3.5);D_('#ffffff66',()=>el(-w*.45,-h*.62,5,9,.5));eyes(5,-h*.44,10,7,2,1);D_('#1d0f33',()=>{q.moveTo(-2,-h*.2);q.quadraticCurveTo(6,-h*.02,14,-h*.2);q.closePath()});if(e.big)S_('#ffd23e',()=>pl(-15,-h-4,-19,-h-26,-8,-h-15,0,-h-31,8,-h-15,19,-h-26,15,-h-4),3)},
 goblin(e,T){const r=e.run||0,p=e.ph,b=abs(sin(p))*5*r,a=e.wind>0?-1.2:.2+sin(p)*.3;for(const s of[-1,1])S_('#d9bf8c',()=>pl(s*9-6+sin(p+s)*7*r,0,s*9+7+sin(p+s)*7*r,0,s*9,-18),3);S_('#fff1cc',()=>pl(-22,-12,0,-58-b,24,-12),3.5);D_('#e3c990',()=>pl(0,-55-b,22,-13,3,-13));L_('#b99b66',2.5,()=>{ln(-9,-32,-1,-32);ln(-12,-25,0,-25);ln(-15,-18,0,-18)});S_('#fff7e0',()=>pl(-34,-70-b,-16,-60-b,0,-82-b,17,-60-b,36,-70-b,16,-40-b,-14,-40-b),3.5);D_('#e9d29c',()=>pl(0,-79-b,16,-60-b,33,-68-b,15,-42-b,2,-42-b));D_('#e8304a',()=>{pl(-9,-61-b,1,-55-b,-8,-52-b);pl(17,-61-b,8,-55-b,16,-52-b)});L_(INK,2.5,()=>ln(-4,-46-b,1,-49-b,5,-45-b,10,-49-b,13,-46-b));q.save();q.translate(19,-32-b);q.rotate(a);S_('#ffc52e',()=>rr(-5,-34,10,38,2),3);S_('#f3cfa0',()=>pl(-5,-34,5,-34,0,-48),3);D_(INK,()=>pl(-2,-42,2,-42,0,-48));q.restore()},
 pero(e,T){const b=sin(T*4+e.id)*5-14;q.translate(0,b);S_('#3b2170',()=>{},0);q.save();q.translate(6,-50);q.rotate(-.35+sin(T*5+e.id)*.1-(e.wind>0?.5:0));S_('#ff7a6b',()=>{q.moveTo(0,0);q.quadraticCurveTo(-26,-34,6,-72);q.quadraticCurveTo(28,-32,0,0);q.closePath()},3);L_('#fff',2.5,()=>{ln(0,0,5,-64);ln(1,-20,12,-32);ln(3,-36,14,-48);ln(1,-22,-9,-34)});q.restore();S_('#cfe6ff',()=>rr(-14,-56,28,14,4),3);S_('#bfe0ff',()=>{q.moveTo(-14,-44);q.quadraticCurveTo(-32,-34,-30,-6);q.quadraticCurveTo(0,4,30,-6);q.quadraticCurveTo(32,-34,14,-44);q.closePath()},3.5);D_('#43247f',()=>{q.moveTo(-28,-24);q.quadraticCurveTo(-12,-30+sin(T*6)*4,0,-24);q.quadraticCurveTo(14,-18-sin(T*6)*4,28,-24);q.lineTo(28,-7);q.quadraticCurveTo(0,1,-28,-7);q.closePath()});eyes(4,-20,10,7,2,1);D_('#ffffffaa',()=>el(-20,-32,3,7,.4))},
 pirate(e,T){},
 knight(e,T){const r=e.run||0,p=e.ph,b=abs(sin(p))*4*r;for(const s of[-1,1])S_('#59547c',()=>rr(s*13-9+sin(p+s)*6*r,-16,18,16,4),3);S_('#8f1f33',()=>rr(-31,-76-b,62,64,6),4);D_('#c2334a',()=>rr(-26,-72-b,52,56,4));D_('#fff1cf',()=>rr(24,-70-b,7,54,2));L_('#ffd25a',3,()=>rr(-20,-66-b,38,44,3));S_('#ffd25a',()=>pl(-1,-58-b,9,-45-b,-1,-32-b,-11,-45-b),2.5);S_(LG(-20,0,24,0,'#dfe4f2','#8d93b0'),()=>{q.moveTo(-23,-72-b);q.lineTo(-23,-92-b);q.quadraticCurveTo(-20,-116-b,2,-116-b);q.quadraticCurveTo(26,-114-b,26,-92-b);q.lineTo(26,-72-b);q.closePath()},4);D_('#17132b',()=>rr(-10,-98-b,34,11,3));D_('#ff5a4a',()=>{el(3,-92-b,4,3);el(17,-92-b,4,3)});L_('#59547c',3,()=>ln(8,-84-b,8,-74-b));S_('#e8304a',()=>{q.moveTo(0,-114-b);q.quadraticCurveTo(-34,-142-b,-40,-108-b);q.quadraticCurveTo(-24,-120-b,0,-114-b);q.closePath()},3);q.save();q.translate(30,-46-b);q.rotate(e.wind>0?-1.5:e.sw>0?1.4:.5);S_('#dfe4f2',()=>pl(-7,-12,-8,-70,0,-84,8,-70,7,-12),3.5);D_('#a9b0c9',()=>pl(0,-12,0,-80,7,-69,6,-12));S_('#ffd25a',()=>rr(-14,-14,28,7,3),3);S_('#59547c',()=>el(0,0,8),3);q.restore()},
 boss(e,T){const b=sin(T*2)*8,o=e.wind>0?1:.35+sin(T*3)*.15;q.translate(0,-18+b);
  for(const s of[-1,1]){q.save();q.translate(s*150,-70+sin(T*2.4+s)*14-(e.wind>0?50:0));S_('#3b2170',()=>bl(0,0,30,9,.06,RNG(3)),4);S_('#3b2170',()=>{for(let i=-1;i<2;i++)el(i*17,24,10,15)},4);D_('#3b2170',()=>el(0,4,25));D_('#8d62e0',()=>el(-8,-10,8,5,-.5));q.restore()}
  S_('#5a1436',()=>{q.moveTo(0,-8);q.lineTo(-122,-26);q.lineTo(-134,-196);q.lineTo(0,-178);q.lineTo(134,-196);q.lineTo(122,-26);q.closePath()},6);
  D_('#8a2350',()=>pl(-6,-14,-114,-31,-125,-186,-6,-170));
  S_(LG(-112,0,112,0,'#e8cf98','#fff6dc','#cfae74','#fff6dc','#e8cf98'),()=>{q.moveTo(0,-24);q.quadraticCurveTo(-50,-46,-108,-38);q.lineTo(-117,-182);q.quadraticCurveTo(-54,-190,0,-164);q.quadraticCurveTo(54,-190,117,-182);q.lineTo(108,-38);q.quadraticCurveTo(50,-46,0,-24);q.closePath()},4);
  L_('#a7885588',4,()=>{for(let i=0;i<3;i++){ln(-94,-60+i*9,-40,-62+i*9);ln(40,-62+i*9,94,-60+i*9)}});L_('#a98a55',3,()=>ln(0,-160,0,-30));
  D_('#2a0f45',()=>{pl(-98,-150,-24,-122,-30,-96,-84,-108);pl(98,-150,24,-122,30,-96,84,-108)});const ex=clamp((e.lx||0))*6;D_('#ffd23e',()=>{el(-56+ex,-118,14,12);el(56+ex,-118,14,12)});D_('#e8304a',()=>{el(-54+ex,-117,6,9);el(58+ex,-117,6,9)});
  S_('#2a0f45',()=>{q.moveTo(-70,-78);q.quadraticCurveTo(0,-92,70,-78);q.quadraticCurveTo(50,-78+66*o,0,-72+62*o);q.quadraticCurveTo(-50,-78+66*o,-70,-78);q.closePath()},4);D_('#fff',()=>{for(let i=-3;i<4;i++)pl(i*18-8,-83,i*18+8,-83,i*18,-83+15*(.5+o))});
  S_('#ffd23e',()=>pl(-46,-186,-56,-238,-26,-208,0,-250,26,-208,56,-238,46,-186,0,-174),4);S_('#e8304a',()=>el(0,-202,9),3)}};
/* ===== Sahifa fonlari ===== */
const PW=1700,PH=1000,M=110;
let grain;function mkGrain(){grain=mkc(160,160);const x=grain.getContext('2d'),d=x.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=random()<.5?0:255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=random()*15}x.putImageData(d,0,0)}
function paint(w){const R=RNG(w.seed),W=w.W,H=w.H,k=w.inner?1.1:1.12,c=mkc((W+M*2)*k,(H+M*2)*k),o=q;q=c.getContext('2d');q.lineJoin=q.lineCap='round';q.scale(k,k);q.translate(M,M);PASS=1;
 const f=(col,fn,a=1)=>{q.globalAlpha=a;q.beginPath();fn();q.fillStyle=col;q.fill();q.globalAlpha=1},s=(col,lw,fn,a=1)=>{q.globalAlpha=a;q.beginPath();fn();q.strokeStyle=col;q.lineWidth=lw;q.stroke();q.globalAlpha=1};
 const edge=(ins,j)=>{const p=[];const n=26;for(let i=0;i<n;i++)p.push([ins+(W-ins*2)*i/n,ins+R(-j,j)]);for(let i=0;i<n*.6;i++)p.push([W-ins+R(-j,j),ins+(H-ins*2)*i/(n*.6)]);for(let i=n;i>0;i--)p.push([ins+(W-ins*2)*i/n,H-ins+R(-j,j)]);for(let i=n*.6;i>0;i--)p.push([ins+R(-j,j),ins+(H-ins*2)*i/(n*.6)]);p.forEach((a,i)=>{const b=p[(i+1)%p.length],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;i?q.quadraticCurveTo(a[0],a[1],x,y):q.moveTo(x,y)});q.closePath()};
 if(!w.inner){/* kitob muqovasi va varaqlar */
  f('#0007',()=>rr(-M+14,-M+30,W+M*2-20,H+M*2-34,40));f(LG(0,-M,0,H+M,'#8a3a2c','#5c2030'),()=>rr(-M+10,-M+10,W+M*2-20,H+M*2-20,36));s('#e8b24a',5,()=>rr(-M+26,-M+26,W+M*2-52,H+M*2-52,24));
  for(const[a,b,sx,sy]of[[-M+10,-M+10,1,1],[W+M-10,-M+10,-1,1],[-M+10,H+M-10,1,-1],[W+M-10,H+M-10,-1,-1]]){f('#f0be52',()=>pl(a,b,a+sx*92,b,a,b+sy*92));s('#a86a1c',4,()=>pl(a+sx*10,b+sy*10,a+sx*66,b+sy*10,a+sx*10,b+sy*66))}
  for(let i=8;i>=0;i--){f(i%2?'#d9bf8c':'#f7e8c4',()=>rr(-18-i*5,-18-i*2+8,W+36+i*10,H+36+i*4,10))}
  f(LG(0,0,W,0,'#f3dfb3','#fdf0cd','#d2b27a','#fdf0cd','#f3dfb3'),()=>rr(-18,-18,W+36,H+36,8));
 }else{f('#0008',()=>rr(-M+20,-M+30,W+M*2-26,H+M*2-30,20));f(LG(0,-M,W,H+M,'#ffe58a','#c98a28','#fff0a8','#a8651a'),()=>rr(-M+16,-M+16,W+M*2-32,H+M*2-32,20));s('#8a4f14',5,()=>rr(-M+34,-M+34,W+M*2-68,H+M*2-68,12));s('#fff3b8',3,()=>rr(-M+52,-M+52,W+M*2-104,H+M*2-104,8));for(let i=0;i<=16;i++){const x=-50+(W+100)*i/16;f('#8a4f1499',()=>{el(x,-M+43,7);el(x,H+M-43,7)})}f(INK,()=>rr(-36,-36,W+72,H+72,6))}
 q.save();q.beginPath();rr(w.inner?-28:-18,w.inner?-28:-18,W+(w.inner?56:36),H+(w.inner?56:36),6);q.clip();
 const text=(x,y,n)=>{for(let i=0;i<n;i++){let a=x;while(a<x+R(230,290)){const l=R(14,46);s('#7b5a3a',6,()=>ln(a,y+i*21,a+l,y+i*21+R(-1,1)),.28);a+=l+13}}};
 const spots=(cols,n,r0,r1,a=.4)=>{for(let i=0;i<n;i++)f(cols[floor(R(cols.length))],()=>bl(R(W),R(H),R(r0,r1),12,.22,R),a)};
 const t=w.theme;
 if(t==='garden'||t==='forest'){const fo=t==='forest';f(fo?'#1f5a4a':'#8fce62',()=>edge(fo?-60:34,fo?0:20));if(!fo){s('#5da04688',9,()=>edge(38,14))}
  q.save();q.beginPath();edge(fo?-60:42,10);q.clip();spots(fo?['#2a7358','#174a42','#348562']:['#a9df74','#7cc058','#b9e885','#6fb650'],46,40,150,.42);
  /* yo'l */const y0=H*.52;const path=(lw,col,a=1)=>s(col,lw,()=>{q.moveTo(-60,y0+90);q.bezierCurveTo(W*.25,y0-190,W*.42,y0+190,W*.6,y0);q.bezierCurveTo(W*.75,y0-150,W*.88,y0+120,W+60,y0-40)},a);path(128,fo?'#123b36':'#5da046',.5);path(112,fo?'#4b7a5a':'#f0d79c');path(78,fo?'#5e8f68':'#f9e7b8',.8);
  for(let i=0;i<60;i++){const x=R(W),y=R(H);f(fo?'#2f6b52':'#d8b978',()=>el(x,y,R(3,8),R(2,5)),.7)}
  for(let i=0;i<330;i++){const x=R(W),y=R(H),h=R(9,18);s(fo?['#3f9a6c','#17493f'][i%2]:['#5da046','#c4ee90'][i%2],3,()=>{ln(x-5,y,x-8,y-h*.7);ln(x,y,x+1,y-h);ln(x+5,y,x+9,y-h*.7)},.75)}
  for(let i=0;i<(fo?50:90);i++){const x=R(W),y=R(H),z=R(3,5),cl=fo?['#7fffd0','#d3a0ff'][i%2]:['#fff','#ffd23e','#ff8ac2','#ff6f5e','#8f7bff'][i%5];f(cl,()=>{for(let j=0;j<5;j++)el(x+cos(j*1.257)*z,y+sin(j*1.257)*z,z*.75)});f(cl==='#ffd23e'?'#fff':'#ffb52e',()=>el(x,y,z*.6))}
  if(fo){for(let i=0;i<9;i++){const x=R(W),y=R(H);q.fillStyle=RG(x,y,0,170,'#b9ffc84d','#b9ffc800');q.fillRect(x-170,y-170,340,340)}}q.restore();if(!fo){text(74,8,1);text(W-380,H-8,1)}}
 else if(t==='ocean'){f('#f3d591',()=>edge(-40,0));spots(['#ffe9b0','#e6bf74','#fbe0a0'],40,40,140,.45);for(let i=0;i<900;i++)f(['#c9984f','#fff3cf'][i%2],()=>el(R(W),R(H),R(1,2.6)),.6);for(let i=0;i<34;i++){const x=R(W),y=R(H);s('#d9ae62',4,()=>{q.moveTo(x,y);q.quadraticCurveTo(x+30,y-12,x+60,y);q.quadraticCurveTo(x+90,y+12,x+120,y)},.55)}
  const wat=(gr,col,a=1)=>f(col,()=>{for(const e of w.water){const P=RNG(e.sd),n=20;const p=[];for(let i=0;i<n;i++){const an=i/n*TAU,j=1+(P()-.5)*.14;p.push([e.x+cos(an)*(e.rx+gr)*j,e.y+sin(an)*(e.ry+gr)*j])}p.forEach((a,i)=>{const b=p[(i+1)%n],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;if(!i){const z=p[n-1];q.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2)}q.quadraticCurveTo(a[0],a[1],x,y)});q.closePath()}},a);
  wat(26,'#d9ae62',.7);wat(12,'#fffdf0');wat(0,'#5fd6d8');wat(-18,'#35b8d6');wat(-46,'#1f94cc',.85);wat(-80,'#1a7ec0',.7);
  for(let i=0;i<26;i++){const x=R(W),y=R(H);if(w.water.some(e=>((x-e.x)/e.rx)**2+((y-e.y)/e.ry)**2<1.3))continue;const a=R(TAU);q.save();q.translate(x,y);q.rotate(a);if(i%2){f('#ff8f6b',()=>{for(let j=0;j<5;j++){const b=j*TAU/5;q.moveTo(cos(b)*17,sin(b)*17);q.lineTo(cos(b+.63)*7,sin(b+.63)*7);q.lineTo(cos(b-.63)*7,sin(b-.63)*7)}el(0,0,8)});s('#b54a35',2,()=>{for(let j=0;j<5;j++){const b=j*TAU/5;ln(0,0,cos(b)*11,sin(b)*11)}})}else{f('#fff1f0',()=>{q.moveTo(0,10);q.arc(0,0,14,PI,TAU);q.closePath()});s('#e08a92',2.5,()=>{for(const z of[-9,-4,0,4,9])ln(0,9,z,-11)})}q.restore()}}
 else if(t==='ship'){f('#1f94cc',()=>q.rect(-40,-40,W+80,H+80));for(let i=0;i<90;i++){const x=R(W),y=R(2)>1?R(80):H-R(80);s('#bff3ff',4,()=>{q.moveTo(x,y);q.quadraticCurveTo(x+18,y-10,x+36,y)},.7)}
  f('#5a3216',()=>rr(-30,58,W+60,H-116,60));f('#c58a4e',()=>rr(-30,74,W+60,H-148,46));q.save();q.beginPath();rr(-30,74,W+60,H-148,46);q.clip();for(let y=74,i=0;y<H-74;y+=46,i++){f(['#cd9356','#bb8046','#d69e62'][i%3],()=>q.rect(-30,y,W+60,46));s('#7b4822',4,()=>ln(-30,y,W+30,y),.8);for(let x=R(200);x<W;x+=R(210,330)){s('#7b4822',4,()=>ln(x,y,x,y+46),.8);f('#5a3216',()=>{el(x-9,y+12,3);el(x-9,y+34,3);el(x+9,y+12,3);el(x+9,y+34,3)},.8)}for(let j=0;j<7;j++){const x=R(W);s('#8f5a2c',2.5,()=>{q.moveTo(x,y+R(10,36));q.quadraticCurveTo(x+40,y+R(6,40),x+90,y+R(10,36))},.5)}}q.restore();
  for(const y of[66,H-66]){s('#5a3216',24,()=>ln(-20,y,W+20,y));s('#dba463',14,()=>ln(-20,y-3,W+20,y-3))}
  s('#c2413f',16,()=>el(W/2,H/2,120));s('#fff1cf',7,()=>el(W/2,H/2,98));f('#c2413f',()=>{for(let i=0;i<8;i++){const a=i*TAU/8,l=i%2?52:90;q.moveTo(W/2+cos(a)*l,H/2+sin(a)*l);q.lineTo(W/2+cos(a+.4)*20,H/2+sin(a+.4)*20);q.lineTo(W/2+cos(a-.4)*20,H/2+sin(a-.4)*20)}})}
 else if(t==='castle'){f('#5d5884',()=>edge(w.inner?0:26,8));q.save();q.beginPath();edge(28,6);q.clip();f('#3d3861',()=>q.rect(0,0,W,H));const g=86;for(let y=0,j=0;y<H;y+=g*.72,j++)for(let x=-(j%2)*g/2;x<W;x+=g){const b=R(1);f(b<.3?'#7a749f':b<.6?'#6b6592':b<.85?'#847eab':'#5f5986',()=>rr(x+3,y+3,g-6,g*.72-6,9));s('#a9a3cc',3,()=>ln(x+13,y+8,x+g-16,y+8),.45);if(b>.93)s('#3d3861',3,()=>ln(x+20,y+10,x+34,y+28,x+28,y+44),.8);if(b<.05)f('#4f9a63',()=>bl(x+20,y+50,16,8,.3,R),.75)}
  const cx=W/2;f('#7d1836',()=>q.rect(cx-150,0,300,H));f('#b92c48',()=>q.rect(cx-132,0,264,H));for(const d of[-1,1]){s('#ffcf4a',7,()=>ln(cx+d*118,0,cx+d*118,H));s('#ffcf4a',3,()=>ln(cx+d*104,0,cx+d*104,H))}for(let y=70;y<H;y+=140){f('#d8485f',()=>pl(cx,y-52,cx+60,y,cx,y+52,cx-60,y));f('#ffcf4a',()=>pl(cx,y-26,cx+28,y,cx,y+26,cx-28,y))}
  spots(['#2a1a5a'],16,70,170,.2);q.fillStyle=RG(W/2,H/2,300,W*.6,'#17103500','#170f35b0');q.fillRect(0,0,W,H);q.restore()}
 else{/* minora: yulduzli osmondagi orol */f(LG(0,0,0,H,'#1a1046','#43207a','#6b2f8f'),()=>q.rect(-40,-40,W+80,H+80));for(let i=0;i<230;i++)f('#fff',()=>el(R(W),R(H),R(1,3)),R(.3,1));for(const[x,y,c]of[[200,140,'#ff6fb055'],[1100,560,'#4fc0ff44'],[1050,120,'#a066f566']]){q.fillStyle=RG(x,y,0,300,c,'#0000');q.fillRect(x-300,y-300,600,600)}
  f('#2a1450',()=>edge(44,16));f('#7c5fc0',()=>edge(48,14));q.save();q.beginPath();edge(52,8);q.clip();for(let r=900,i=0;r>40;r-=74,i++){f(['#8b6fd0','#7a5dbf'][i%2],()=>el(W/2,H/2,r,r*.72));s('#4d3590',4,()=>el(W/2,H/2,r,r*.72),.7);for(let j=0;j<18;j++){const a=j*TAU/18+i*.17;s('#4d3590',3,()=>ln(W/2+cos(a)*r,H/2+sin(a)*r*.72,W/2+cos(a)*(r-74),H/2+sin(a)*(r-74)*.72),.6)}}for(let j=0;j<12;j++){const a=j*TAU/12;f('#ffe27a',()=>el(W/2+cos(a)*190,H/2+sin(a)*137,7),.9)}s('#ffe27a',5,()=>el(W/2,H/2,190,137),.9);q.restore()}
 q.fillStyle=q.createPattern(grain,'repeat');q.fillRect(-40,-40,W+80,H+80);
 if(!w.inner){q.fillStyle=LG(W/2-190,0,W/2+190,0,'#3a1d0800','#3a1d081f','#3a1d0899','#3a1d081f','#3a1d0800');q.fillRect(W/2-190,-20,380,H+40);q.fillStyle=LG(W/2+10,0,W/2+120,0,'#fff3','#fff0');q.fillRect(W/2+10,-20,110,H+40)}
 q.fillStyle=LG(0,0,W,H,'#fff6d02e','#fff6d000','#2a103a2e');q.fillRect(-30,-30,W+60,H+60);q.restore();q=o;w.bg=c;return c}
/* Muqova (bosh sahifa) */
let COVER;function paintCover(){const w=PW/2+M,h=PH+M*2,c=mkc(w,h),o=q;q=c.getContext('2d');q.lineJoin=q.lineCap='round';PASS=1;
 S_(LG(0,0,w,h,'#2f62b8','#1f3f8e','#19286a'),()=>rr(0,10,w-10,h-20,34),0);D_('#142055',()=>q.rect(0,10,64,h-20));L_('#f2bf4e',9,()=>rr(96,48,w-146,h-96,26));L_('#f2bf4e',3,()=>rr(114,66,w-182,h-132,18));
 for(const y of[150,h-150]){D_('#f2bf4e',()=>q.rect(0,y-14,64,8));D_('#f2bf4e',()=>q.rect(0,y+8,64,8))}
 const cx=96+(w-146)/2;for(const[a,b,x,y]of[[112,64,1,1],[w-66,64,-1,1],[112,h-64,1,-1],[w-66,h-64,-1,-1]])L_('#f2bf4e',7,()=>{q.moveTo(a+x*20,b+y*120);q.bezierCurveTo(a+x*24,b+y*40,a+x*40,b+y*24,a+x*120,b+y*20);q.moveTo(a+x*44,b+y*92);q.quadraticCurveTo(a+x*46,b+y*46,a+x*92,b+y*44)});
 /* markaziy girix */q.save();q.translate(cx,h/2);D_(RG(0,0,20,390,'#59b8ff66','#59b8ff00'),()=>el(0,0,390));for(let r=0;r<2;r++){S_(null,()=>{for(let i=0;i<=16;i++){const a=i*TAU/16+r*.196,k=i%2?232:300;i?q.lineTo(cos(a)*k,sin(a)*k):q.moveTo(cos(a)*k,sin(a)*k)}},7,'#f2bf4e')}S_('#142055',()=>el(0,0,212),9,'#f2bf4e');
 q.save();q.scale(1.75,1.75);q.translate(0,64);S_('#8a2350',()=>pl(0,0,-96,-16,-100,-70,0,-54,100,-70,96,-16),4);S_('#fff3d3',()=>{q.moveTo(0,-10);q.quadraticCurveTo(-44,-34,-88,-24);q.lineTo(-90,-78);q.quadraticCurveTo(-44,-88,0,-64);q.quadraticCurveTo(44,-88,90,-78);q.lineTo(88,-24);q.quadraticCurveTo(44,-34,0,-10);q.closePath()},4);L_('#b99b66',4,()=>{ln(0,-62,0,-14);for(let i=0;i<4;i++){ln(-76,-68+i*11,-24,-66+i*11);ln(24,-66+i*11,76,-68+i*11)}});q.translate(0,-22);q.rotate(.5);put('pen',0,14,1.35);q.restore();q.restore();
 q.fillStyle=q.createPattern(grain,'repeat');q.fillRect(0,10,w-10,h-20);q.fillStyle=LG(0,0,w,h*.7,'#fff3','#fff0','#0003');q.beginPath();rr(0,10,w-10,h-20,34);q.fill();q=o;COVER=c}
let DESK;function paintDesk(){const c=mkc(1280,720),o=q;q=c.getContext('2d');const R=RNG(4);q.fillStyle='#33204a';q.fillRect(0,0,1280,720);for(let i=0,y=0;y<720;y+=102,i++){q.fillStyle=['#3b2453','#33204a','#402858'][i%3];q.fillRect(0,y,1280,102);q.fillStyle='#1d1130';q.fillRect(0,y,1280,5);for(let j=0;j<22;j++){const x=R(1280),z=y+R(12,92);q.strokeStyle=j%2?'#50346b':'#291a3e';q.lineWidth=R(1,3);q.beginPath();q.moveTo(x,z);q.bezierCurveTo(x+70,z+R(-7,7),x+140,z+R(-7,7),x+R(160,320),z);q.stroke()}}
 q.fillStyle=RG(560,260,40,720,'#ffb45a5e','#ff8a3a1c','#0d072099');q.fillRect(0,0,1280,720);q=o;DESK=c}

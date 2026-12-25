// Ovozlar.
'use strict';
let AC=null,wG,mst;
const snd={
 init(){if(AC)return;try{AC=new(window.AudioContext||webkitAudioContext)();mst=AC.createGain();mst.gain.value=muted?0:.85;const cp=AC.createDynamicsCompressor();mst.connect(cp).connect(AC.destination);
  const b=AC.createBuffer(2,AC.sampleRate*4,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){l=l*.985+(Math.random()*2-1)*.015;d[i]=l*9}for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[d.length-4000+i]*(1-k)}}snd.nb=b;
  const wb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),q=wb.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;snd.wb=wb;
  const s=AC.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=3.9;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=460;wG=AC.createGain();wG.gain.value=0;s.connect(f).connect(wG).connect(mst);s.start()}catch(e){AC=null}},
 vol:o=>clamp(1.15-(Math.hypot(FC.x-o.x,FC.z-o.z)+FC.d*.6)/90),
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

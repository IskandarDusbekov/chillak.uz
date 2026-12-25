// Asos: chizuvchi, yer xaritasi, suv oqimi.
'use strict';
const $=i=>document.getElementById(i);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},TAU=Math.PI*2;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+(b-a)*rnd(),RR=(a,b)=>a+(b-a)*Math.random(),pickR=a=>a[Math.random()*a.length|0];
const V3=THREE.Vector3,C=h=>new THREE.Color(h);
function noise(x,z){const f=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},X=Math.floor(x),Z=Math.floor(z),u=x-X,v=z-Z,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(f(X,Z),f(X+1,Z),a),lerp(f(X,Z+1),f(X+1,Z+1),a),b)}
const cv=$('c'),renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,1,1700);cam.layers.enable(2);cam.layers.enable(3);
const hemi=new THREE.HemisphereLight(0xffffff,0x888888,1),sun=new THREE.DirectionalLight(0xffffff,3);
sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.radius=1.7;sun.shadow.bias=-.0004;sun.shadow.camera.near=20;sun.shadow.camera.far=640;scene.add(hemi,sun,sun.target);
const BMP=`vec3 bmp(vec3 n,float h,float s){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-s*g);}\n`;

/* ---------- yer: 512 x 512 metr, har metrda bitta nuqta ---------- */
const N=513,HF=256,NN=N*N,H=new Float32Array(NN),W=new Float32Array(NN),SRC=new Float32Array(NN).fill(-99),FXA=new Float32Array(NN),FZA=new Float32Array(NN),WET=new Uint8Array(NN),WV=new Float32Array(NN*4);
const SN=1024,SPL=new Uint8Array(SN*SN*4),CROP=new Uint8Array(NN),GROW=new Float32Array(NN),LMN=512,LMP_=new Uint8Array(LMN*LMN*4);
const dt_=(a,s,f,t,h)=>{const q=new THREE.DataTexture(a,s,s,f,t);q.minFilter=q.magFilter=THREE.LinearFilter;q.needsUpdate=true;return q};
const tH=dt_(H,N,THREE.RedFormat,THREE.FloatType),tW=dt_(WV,N,THREE.RGBAFormat,THREE.FloatType),tS=dt_(SPL,SN,THREE.RGBAFormat,THREE.UnsignedByteType),tE=dt_(WET,N,THREE.RedFormat,THREE.UnsignedByteType),tL=dt_(LMP_,LMN,THREE.RGBAFormat,THREE.UnsignedByteType);tE.unpackAlignment=1;
const U={T:{value:0},sunDir:{value:new V3(.4,.7,.3)},sunCol:{value:C(0xfff0d0)},skyA:{value:C(0x3f9fd8)},skyB:{value:C(0xcdeaf0)},pl:{value:new THREE.Vector4(9,9,0,1)},res:{value:new THREE.Vector2(1,1)},lamp:{value:0},amb:{value:1},star:{value:0},uH:{value:tH},uW:{value:tW},uS:{value:tS},uE:{value:tE},lm:{value:tL},uCur:{value:new THREE.Vector4(0,0,0,0)},uCc:{value:C(0xffffff)},uSe:{value:new THREE.Vector4(0,0,1,1)}};
const id=(x,z)=>clamp(Math.round(z+HF),0,N-1)*N+clamp(Math.round(x+HF),0,N-1);
function bil(A,x,z){const u=clamp(x+HF,0,N-1.001),v=clamp(z+HF,0,N-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;return lerp(lerp(A[k],A[k+1],a),lerp(A[k+N],A[k+N+1],a),b)}
const height=(x,z)=>bil(H,x,z),depthAt=(x,z)=>bil(W,x,z),slope=(x,z)=>Math.hypot(height(x+1,z)-height(x-1,z),height(x,z+1)-height(x,z-1))/2;
const spl=(x,z,c)=>SPL[(clamp(Math.round((z+HF)*2-.5),0,SN-1)*SN+clamp(Math.round((x+HF)*2-.5),0,SN-1))*4+c];
/* ---------- suv: qo'shni nuqtalar orasida oqadi ---------- */
function simStep(){
 for(let j=0;j<N-1;j++)for(let i=0,k=j*N;i<N-1;i++,k++){const w=W[k],s=SRC[k];
  let r=k+1,w2=W[r];if((w>0||w2>0)&&!(s>-90&&s===SRC[r])){let f=FXA[k]*.982+(H[k]+w-H[r]-w2)*.13;const a=w*.23,b=-w2*.23;FXA[k]=f>a?a:f<b?b:f}else FXA[k]=0;
  r=k+N;w2=W[r];if((w>0||w2>0)&&!(s>-90&&s===SRC[r])){let f=FZA[k]*.982+(H[k]+w-H[r]-w2)*.13;const a=w*.23,b=-w2*.23;FZA[k]=f>a?a:f<b?b:f}else FZA[k]=0}
 for(let j=1;j<N-1;j++)for(let i=1,k=j*N+1;i<N-1;i++,k++){const s=SRC[k];if(s>-90){const t=s-H[k];W[k]=t>0?W[k]+(t-W[k])*.35:0;if(s===0&&t>0&&W[k]>t-.01)continue}
  let w=W[k]+FXA[k-1]-FXA[k]+FZA[k-N]-FZA[k];if(w<.03)w-=.00025;W[k]=w>0?w:0}}
/* suv yuzasi shaderga: sath, chuqurlik, tezlik */
const CHN=16,CHS=32,chW=new Uint8Array(CHN*CHN);
function waterUp(){chW.fill(0);for(let j=0;j<N;j++)for(let i=0,k=j*N,q=k*4;i<N;i++,k++,q+=4){const w=W[k];
  if(w>.006){WV[q]=H[k]+w;WV[q+1]=w;const d=30/Math.max(.12,w);let vx=(FXA[k]+(i?FXA[k-1]:0))*.5*d,vz=(FZA[k]+(j?FZA[k-N]:0))*.5*d;WV[q+2]+=(vx-WV[q+2])*.2;WV[q+3]+=(vz-WV[q+3])*.2;chW[(Math.min(CHN-1,j>>5))*CHN+Math.min(CHN-1,i>>5)]=1}
  else{let m=-99;if(i&&W[k-1]>.006)m=Math.max(m,H[k-1]+W[k-1]);if(i<N-1&&W[k+1]>.006)m=Math.max(m,H[k+1]+W[k+1]);if(j&&W[k-N]>.006)m=Math.max(m,H[k-N]+W[k-N]);if(j<N-1&&W[k+N]>.006)m=Math.max(m,H[k+N]+W[k+N]);WV[q]=m>-90?Math.min(m,H[k]+.02):H[k]-.4;WV[q+1]=0;WV[q+2]*=.8;WV[q+3]*=.8}}tW.needsUpdate=true}
/* namlik: suvdan 7 metrgacha */
const dW=new Uint8Array(NN);function wetUp(){for(let k=0;k<NN;k++)dW[k]=W[k]>.03?0:99;const f=(k,q,c)=>{const v=dW[q]+c;if(v<dW[k])dW[k]=v};
 for(let j=1;j<N-1;j++)for(let i=1,k=j*N+1;i<N-1;i++,k++)if(dW[k]){f(k,k-1,2);f(k,k-N,2);f(k,k-N-1,3);f(k,k-N+1,3)}
 for(let j=N-2;j>0;j--)for(let i=N-2,k=j*N+i;i>0;i--,k--)if(dW[k]){f(k,k+1,2);f(k,k+N,2);f(k,k+N+1,3);f(k,k+N-1,3)}
 for(let k=0;k<NN;k++)WET[k]=dW[k]>=14?0:255-dW[k]*18;tE.needsUpdate=true}

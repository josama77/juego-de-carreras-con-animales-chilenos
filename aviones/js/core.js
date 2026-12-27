// Utilidades, ruido, uniformes compartidos y el GLSL de atmósfera que usan todos los materiales
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,DEG=Math.PI/180;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const wrapA=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const rnd=(a=1)=>(Math.random()-.5)*2*a,pick=a=>a[Math.random()*a.length|0];
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TOUCH=matchMedia('(pointer:coarse)').matches,CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=i=>document.getElementById(i);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('adc_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('adc_'+k,JSON.stringify(v))}catch{}}};

// ---------- ruido de gradiente ----------
const PERM=new Uint8Array(512),GX=new Float32Array(256),GY=new Float32Array(256);
{const r=rng(1810);for(let i=0;i<256;i++){PERM[i]=i;const a=r()*TAU;GX[i]=Math.cos(a)*1.5;GY[i]=Math.sin(a)*1.5}
 for(let i=255;i>0;i--){const j=r()*(i+1)|0,t=PERM[i];PERM[i]=PERM[j];PERM[j]=t}for(let i=0;i<256;i++)PERM[i+256]=PERM[i]}
function gnoise(x,y){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=i&255,b=j&255,u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10);
  const A=PERM[PERM[a]+b],B=PERM[PERM[a+1&255]+b],C=PERM[PERM[a]+(b+1&255)],D=PERM[PERM[a+1&255]+(b+1&255)];
  const n0=GX[A]*f+GY[A]*g,n1=GX[B]*(f-1)+GY[B]*g,n2=GX[C]*f+GY[C]*(g-1),n3=GX[D]*(f-1)+GY[D]*(g-1);
  const p=n0+(n1-n0)*u,q=n2+(n3-n2)*u;return p+(q-p)*v}
function fbm(x,y,o=5){let s=0,a=.5;for(let i=0;i<o;i++){s+=a*gnoise(x,y);const t=x*1.6+y*1.2+5.3;y=y*1.6-x*1.2+1.7;x=t;a*=.5}return s}
// crestas afiladas: cada octava pesa más donde ya hay cresta, así los valles quedan suaves
function ridge(x,y,o=6){let s=0,a=.5,w=1;for(let i=0;i<o;i++){let n=1-Math.abs(gnoise(x,y))*1.35;n*=n;n*=w;w=clamp(n*1.7);s+=n*a;const t=x*1.6+y*1.2+3.1;y=y*1.6-x*1.2+8.2;x=t;a*=.5}return s}

// ---------- colores lineales para GLSL ----------
const _lc=new THREE.Color();
const L=h=>{_lc.set(h);return`vec3(${_lc.r.toFixed(4)},${_lc.g.toFixed(4)},${_lc.b.toFixed(4)})`};
const Lc=(h,k=1)=>new THREE.Color(h).multiplyScalar(k);

// ---------- texturas de ruido repetibles ----------
function tileNoise(n,seed,oct,base){const out=new Float32Array(n*n);let amp=1,per=base;
  for(let o=0;o<oct;o++){const r=rng(seed+o*77),G=new Float32Array(per*per);for(let i=0;i<G.length;i++)G[i]=r();
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*per,v=y/n*per,i=u|0,j=v|0;let f=u-i,g=v-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
      const i1=(i+1)%per,j1=(j+1)%per;out[y*n+x]+=amp*lerp(lerp(G[j*per+i],G[j*per+i1],f),lerp(G[j1*per+i],G[j1*per+i1],f),g)}amp*=.55;per*=2}
  let a=1e9,b=-1e9;for(const v of out){if(v<a)a=v;if(v>b)b=v}for(let i=0;i<out.length;i++)out[i]=(out[i]-a)/(b-a);return out}
function mkTex(data,n,o={}){const t=new THREE.DataTexture(data,n,n,o.f||THREE.RGBAFormat,o.t||THREE.UnsignedByteType);t.wrapS=t.wrapT=o.w||THREE.RepeatWrapping;
  if(o.near)t.magFilter=t.minFilter=THREE.NearestFilter;else{t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=o.an||1}t.needsUpdate=true;return t}
const TEX={};
function makeNoiseTex(){const n=256,a=tileNoise(n,11,6,4),b=tileNoise(n,47,6,4),c=tileNoise(n,93,4,16),d=new Uint8Array(n*n*4),w=new Uint8Array(n*n*4);
  const wv=tileNoise(n,7,4,8);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;d[i*4]=a[i]*255;d[i*4+1]=b[i]*255;d[i*4+2]=(1-Math.abs(a[i]*2-1))*255;d[i*4+3]=c[i]*255;
    const k=26,dx=(wv[y*n+(x+1)%n]-wv[y*n+(x+n-1)%n])*k*.5,dy=(wv[((y+1)%n)*n+x]-wv[((y+n-1)%n)*n+x])*k*.5;
    w[i*4]=clamp(dx*.25+.5)*255;w[i*4+1]=clamp(dy*.25+.5)*255;w[i*4+2]=wv[i]*255;w[i*4+3]=255}
  TEX.noise=mkTex(d,n,{an:4});TEX.wave=mkTex(w,n,{an:8});U.uNoise.value=TEX.noise;U.uWave.value=TEX.wave}

// ---------- mundo ----------
const WS=16384,HW=WS/2,HN=1024,CELL=WS/HN;
const U={uTime:{value:0},uSun:{value:V3(0,1,0)},uSunC:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uAmb:{value:new THREE.Color()},
  uFog:{value:new THREE.Vector2(.00006,.0006)},uNight:{value:0},uNoise:{value:null},uWave:{value:null},uH:{value:null},uN:{value:null},uPlane:{value:V3(0,1e5,0)},uWat:{value:new THREE.Color()},uShal:{value:new THREE.Color()},uCam:{value:V3()},uCloud:{value:.5}};

const ATM=`
#ifndef ATMO
#define ATMO
uniform vec3 uSun,uSunC,uZen,uHor,uGlow,uAmb,uCam;uniform vec2 uFog;uniform float uTime,uNight,uCloud;
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-y*3.6));float s=max(dot(d,uSun),0.);
  float s2=s*s,s4=s2*s2,s8=s4*s4;c+=uGlow*(s4*.22*exp(-y*3.)+s8*s8*s8*.3+pow(s,220.)*.9);return c;}
vec3 aer(vec3 col,vec3 p){vec3 v=p-uCam;float D=length(v);vec3 rd=v/D;float hf=uFog.y,ry=abs(rd.y)<1e-3?1e-3:rd.y;
  float a=uFog.x*exp(-max(uCam.y,0.)*hf)*(1.-exp(-clamp(D*ry*hf,-8.,30.)))/(ry*hf);float f=1.-exp(-max(a,0.));
  vec3 fc=skyCol(normalize(vec3(rd.x,max(rd.y,0.)+.03,rd.z)));return mix(col,fc,clamp(f,0.,1.));}
#endif
`;
const HGL=`
uniform highp sampler2D uH;uniform sampler2D uN,uNoise;
ivec2 hI(vec2 g){vec2 m=mod(g,2048.);m=mix(m,2048.-m,step(1024.,m));return ivec2(clamp(m,0.,1023.));}
vec2 hAt(vec2 w){return texelFetch(uH,hI(floor((w+8192.)/16.+.5)),0).rg;}
vec2 hLin(vec2 w){vec2 g=(w+8192.)/16.,i=floor(g),f=g-i;return mix(mix(texelFetch(uH,hI(i),0).rg,texelFetch(uH,hI(i+vec2(1,0)),0).rg,f.x),mix(texelFetch(uH,hI(i+vec2(0,1)),0).rg,texelFetch(uH,hI(i+vec2(1,1)),0).rg,f.x),f.y);}
vec4 nAt(vec2 w){vec2 u=(w+8200.)/16384.;vec4 t=texture2D(uN,u);vec2 s=1.-2.*mod(floor(u),2.);return vec4((t.xy*2.-1.)*s,t.zw);}
float cloudSh(vec2 w){float c=texture2D(uNoise,w/9000.+uTime*.0011).r;return 1.-.55*uCloud*smoothstep(.5,.68,c);}
`;
const stdU=(o={})=>({...U,...o});
// agrega la atmósfera a un material estándar de three
function atm(m,extra){m.fog=false;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>',`#include <project_vertex>
   vec4 wpA=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpA=instanceMatrix*wpA;\n#endif\nvWp=(modelMatrix*wpA).xyz;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;'+ATM).replace('#include <opaque_fragment>',`#include <opaque_fragment>\ngl_FragColor.rgb=aer(gl_FragColor.rgb,vWp);`);
  extra?.(s)};return m}

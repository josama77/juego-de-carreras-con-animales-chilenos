// Los cinco escenarios: relieve, color del suelo, bosques, lugares y construcciones
const hyp=Math.hypot;
function cone(x,z,cx,cz,H,R,cr=0,gul=.1){const dx=x-cx,dz=z-cz,r=hyp(dx,dz);if(r>R*1.15)return 0;const a=Math.atan2(dz,dx),w=1+gul*gnoise(Math.cos(a)*5+cx,Math.sin(a)*5+cz)*2+gul*.6*gnoise(Math.cos(a)*14+cx,Math.sin(a)*14+cz),t=clamp(1-r*w/R);
  let h=H*Math.pow(t,1.75);if(cr&&r<cr*1.6)h=Math.min(h,H*Math.pow(1-cr/R,1.75)*(1+.03*gnoise(a*2,1))-Math.max(0,1-r/cr)*cr*.55);return h}
const ell=(x,z,cx,cz,a,b)=>{const u=(x-cx)/a,v=(z-cz)/b,k=hyp(u,v);return(1-k)*Math.min(a,b)*(k>.001?1:1)}; // >0 adentro, en metros aprox.
const smax=(a,b,k)=>{const h=clamp(.5+.5*(a-b)/k);return lerp(b,a,h)+k*h*(1-h)};
function spire(x,z,cx,cz,r,H,lean=0){const n=1+.22*gnoise(x/70+cx,z/70)+.1*gnoise(x/28,z/28);const d=hyp(x-cx-lean,z-cz)*n;return H*(1-smooth(r*.62,r*1.5,d))*(1-.16*clamp(d/r))}
function instHouses(L,geo,cols,sc){const m=new THREE.InstancedMesh(geo,MAT.flat,L.length),c=new THREE.Color();L.forEach((h,i)=>{_e.set(0,h.a,0);m.setMatrixAt(i,_m.compose(_p.set(h.x,h.y,h.z),_q.setFromEuler(_e),_s.set(h.w*sc,h.h*sc,h.d*sc)));m.setColorAt(i,c.set(cols[h.c%cols.length]))});m.frustumCulled=false;return m}
// torres de ciudad con ventanas que se encienden de noche
function towers(L){const g=new THREE.BoxGeometry(1,1,1);g.translate(0,.5,0);const mt=atm(new THREE.MeshStandardMaterial({metalness:.25,roughness:.35}),s=>{
    s.vertexShader=s.vertexShader.replace('void main() {','varying float vNy;void main() {vNy=normal.y;');s.fragmentShader='varying float vNy;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nvec2 wq=vec2(vWp.x+vWp.z,vWp.y)/vec2(7.,5.);vec2 wi=floor(wq),wf=fract(wq);float ww=step(.22,wf.x)*step(.3,wf.y)*step(abs(vNy),.5);float wr=fract(sin(dot(wi,vec2(12.98,78.2)))*43758.5);diffuseColor.rgb*=mix(1.,.42,ww);`)
     .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=ww*step(.55,wr)*vec3(1.,.72,.38)*(uNight*1.5+.04);`)});
  const m=new THREE.InstancedMesh(g,mt,L.length),c=new THREE.Color();L.forEach((h,i)=>{_e.set(0,h.a,0);m.setMatrixAt(i,_m.compose(_p.set(h.x,h.y,h.z),_q.setFromEuler(_e),_s.set(h.w,h.h,h.d)));m.setColorAt(i,c.set(h.col))});m.frustumCulled=false;return m}
const put=(g,o,x,z,ry=0,s=1,y)=>{o.position.set(x,y??World.G(x,z)-1,z);o.rotation.y=ry;o.scale.setScalar(s);g.add(o);return o};

// aves en bandada: aletean y giran en la tarjeta gráfica
function flock(n,o){const P=[-1,0,.25,0,0,-.35,0,0,.35, 1,0,.25,0,0,.35,0,0,-.35, -.13,0,.2,0,.02,-.95,.13,0,.2, -.13,0,.2,.13,0,.2,0,0,.75],g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  const S=new Float32Array(n*4),r=rng(o.seed||5);for(let i=0;i<n;i++){S[i*4]=r()*TAU;S[i*4+1]=.5+r()*.8;S[i*4+2]=(r()-.5)*2;S[i*4+3]=r()}g.setAttribute('sd',new THREE.InstancedBufferAttribute(S,4));g.instanceCount=n;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:stdU({uB:{value:new THREE.Color(o.c)},uT:{value:new THREE.Color(o.t||o.c)},uR:{value:o.r},uS:{value:o.s},uF:{value:o.f||4},uV:{value:(o.v||16)/o.r}}),
    vertexShader:`attribute vec4 sd;uniform float uTime,uR,uS,uF,uV;varying vec3 vP;varying float vT;void main(){float a=sd.x+uTime*uV*(.8+.4*sd.w);float R=uR*sd.y;vec3 c=vec3(cos(a)*R,sd.z*uR*.22,sin(a)*R*.8);vec3 q=position*uS*(.8+.4*sd.w);
      float gl=smoothstep(-.2,.5,sin(uTime*.5+sd.x*3.));q.y+=abs(position.x)*uS*(.18+.55*gl*sin(uTime*uF+sd.x*9.));vT=abs(position.x);float h=-a;mat2 m=mat2(cos(h),sin(h),-sin(h),cos(h));q=vec3(q.x,q.y,-q.z);q.xz=m*q.xz;vec4 w=modelMatrix*vec4(c+q,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:ATM+`uniform vec3 uB,uT;varying vec3 vP;varying float vT;void main(){vec3 c=mix(uB,uT,smoothstep(.45,.62,vT));gl_FragColor=vec4(aer(c*(uSunC*.42+uAmb*.7),vP),1.);}`}));
  m.position.set(o.x,o.y,o.z);m.frustumCulled=false;return m}

const REGIONS=[
{id:'atacama',name:'Desierto de Atacama',sub:'Región de Antofagasta',co:'22°54′ S  68°12′ O',mapY:.12,tod:'amanecer',grad:['#f3a56b','#8a3f3a'],
  lema:'El desierto más seco del mundo, custodiado por volcanes de casi seis mil metros.',
  start:[-3800,620,3800,-.72],fog:.72,cloud:.38,clouds:12,cloudY:[2100,2700],water:['#1f6f86','#8fd8cf'],clear:9,chop:.35,gloss:700,erosion:80000,
  height(x,z,o){let h=95+fbm(x/2700,z/2700,5)*190;const e=smooth(1800,7000,x);h+=e*(480+ridge(x/2300,z/2300,6)*620);
    const u=x-(-300+900*Math.sin(z/2700+.5)),w=Math.exp(-((u/950)**2));h+=w*(ridge(x/460+3,z/1500,6)*560+30);h+=w*Math.max(0,ridge(x/160,z/210,3)-.25)*70;
    const dn=smooth(1700,500,hyp(x+2900,(z-4200)*.8));if(dn>0){const q=gnoise(x/900,z/900)*2;h=lerp(h,60+(1-Math.abs(Math.sin((x*.8+z*.55)/210+q)))**1.4*85+fbm(x/800,z/800,3)*50,dn)}
    const s=ell(x+300*gnoise(z/900,3),z,-3700,-900,2500,1900);const k=smooth(-250,350,s);if(k>0){h=lerp(h,1.1+fbm(x/420,z/420,4)*10,k);o[1]=k}
    const v=Math.max(cone(x,z,4300,-2700,2300,3300,200),cone(x,z,6500,-1200,1850,2700,380),cone(x,z,6000,3600,1700,2900,260),cone(x,z,5400,-6700,1900,3000,240));if(v>1)h=lerp(h,smax(h,v+230*e,90),smooth(1,60,v));o[0]=h},
  glsl:`float st=sin(p.y*.06+a.r*16.+b.r*5.)*.5+.5;st=mix(st,s.g,smoothstep(350.,800.,p.y)*.9+.1);g=mix(${L('#c98652')},${L('#a4522f')},smoothstep(.3,.75,a.r));g=mix(g,${L('#e0b07a')},smoothstep(.55,.8,a.g)*.8);
    float ck=smoothstep(.10,.34,sl);g=mix(g,mix(${L('#8f3f2a')},${L('#d79a63')},st)*(.7+.6*s.r),ck);ro=ck;
    float hi=smoothstep(700.,1500.,p.y);g=mix(g,mix(${L('#6d4a3c')},${L('#a06a4c')},b.r),hi*.85);g=mix(g,${L('#fdf9f4')},smoothstep(2010.,2160.,p.y+b.r*260.-130.)*smoothstep(.5,.25,sl));
    float cr=smoothstep(.5,.72,texture2D(uNoise,p.xz/76.).b);g=mix(g,mix(${L('#f6eee2')},${L('#d9c3a8')},cr*near*.7+smoothstep(.45,.7,b.g)*.4),smoothstep(.25,.75,mask));g=mix(g,${L('#c9774f')},smoothstep(1.6,.2,p.y)*mask*.5);`,
  trees:[{k:'mata',n:70,sp:26,h:6,w:1.2,where:'ok=step(.62,r+d*.55)*step(.8,r2)*step(sl,.12)*step(6.,h)*step(mask,.3)*step(h,800.);'}],
  places:[
    {id:'licancabur',n:'Volcán Licancabur',f:'Un cono perfecto de 5.916 metros. En su cráter guarda una de las lagunas más altas del planeta.',p:[4300,1300,-2700],r:4300},
    {id:'mano',n:'Mano del Desierto',f:'Escultura de 11 metros del chileno Mario Irarrázabal, levantada en 1992 al sur de Antofagasta.',p:[-2100,130,2500],r:900},
    {id:'alma',n:'Observatorio ALMA',f:'66 antenas a 5.000 metros de altura escuchan el universo desde el llano de Chajnantor.',p:[2900,0,1500],r:1500},
    {id:'salar',n:'Flamencos del salar',f:'En las lagunas del Salar de Atacama viven tres especies de flamenco: chileno, andino y de James.',p:[-3700,60,-900],r:1500}],
  build(g){put(g,Build.mano(),-2100,2500,2.4,1.5);const am=Build.alma().geo(),r=rng(8);for(let i=0;i<26;i++){const a=i/26*TAU*2.4,q=60+i*17;put(g,new THREE.Mesh(am,MAT.flat),2900+Math.cos(a)*q,1500+Math.sin(a)*q,2.6,1.3)}
    put(g,Build.sanpedro(),-1700,900,.6,1.2);const L=[];for(let i=0;i<120;i++){const a=r()*TAU,q=60+r()*330,x=-1700+Math.cos(a)*q,z=900+Math.sin(a)*q;L.push({x,z,y:World.G(x,z)-1,a:(r()*4|0)*Math.PI/2+.6,w:.8+r()*.8,h:.7+r()*.3,d:.8+r(),c:r()*9|0})}
    const hg=new Mk().box('#fff',12,6,12,0,3,0).box('#8a6a50',11,.6,11,0,6,0).geo();g.add(instHouses(L,hg,['#c99468','#b87d55','#e6d2b2','#d6a87c'],1));
    g.add(flock(150,{x:-3700,y:46,z:-900,r:420,s:5,c:'#ff9db0',t:'#2a1a1f',f:7,v:20,seed:3}));
    const fl=new Mk();for(let i=0;i<130;i++){const a=r()*TAU,q=Math.sqrt(r())*900,x=-3700+Math.cos(a)*q,z=-900+Math.sin(a)*q;const y=World.H(x,z);if(y>1.5||y<-4)continue;fl.sph('#ff8fa6',2.2,1.7,3,x,5.4,z,0,a,0);fl.limb('#e87f95',[x,5,z],[x,0,z],.25,.2,4);fl.limb('#ff9db0',[x+Math.sin(a)*2.6,6,z+Math.cos(a)*2.6],[x+Math.sin(a)*3.6,10,z+Math.cos(a)*3.6],.4,.3,4)}if(fl.parts.length)g.add(fl.mesh());
    this.steam=[];for(let i=0;i<9;i++){const x=1500+r()*700,z=-3600+r()*600;this.steam.push([x,World.G(x,z),z])}put(g,Build.globo(['#e23b2e','#ffd34d']),-900,3300,0,1.2,620);put(g,Build.globo(['#1b3f9c','#f7f5ee']),-3000,1700,0,1.2,480)}},

{id:'valparaiso',name:'Valparaíso',sub:'Región de Valparaíso',co:'33°02′ S  71°37′ O',mapY:.36,tod:'atardecer',grad:['#ff9b5e','#24508c'],
  lema:'Cuarenta y tantos cerros de colores que caen al Pacífico como un anfiteatro.',
  start:[-6200,520,-3000,-1.89],fog:.9,cloud:.6,clouds:24,cloudY:[900,1500],water:['#0a3a58','#2f8f98'],clear:30,chop:1.25,gloss:300,caps:.28,erosion:90000,
  land(x,z){return Math.min(x-(-1900+700*Math.sin(z/2500+.4)),hyp(x+1100,z+1300)-2300)+fbm(x/1100,z/1100,4)*420},
  height(x,z,o){const d=this.land(x,z);if(d<0){o[0]=Math.max(-90,d*.13)-.5;return}
    let h=3+Math.min(d,90)*.05+smooth(170,1500,d)*250+smooth(200,1200,d)*(ridge(x/900,z/900,5)-.35)*330;h+=smooth(1700,5200,d)*(160+ridge(x/2600+4,z/2600,6)*1000);h+=smooth(5200,8000,x)*1100*(.4+ridge(x/2100,z/2100,5));
    const c=smooth(2700,1700,d)*smooth(3900,3000,hyp(x+1100,z+1300));o[1]=c;o[0]=Math.max(h,3)},
  glsl:`g=mix(${L('#6f7a3c')},${L('#a8935a')},smoothstep(.35,.7,a.r));g=mix(g,${L('#3f5a30')},smoothstep(.5,.72,b.g)*.8);float ck=smoothstep(.16,.42,sl);g=mix(g,mix(${L('#7d5f47')},${L('#a98a68')},s.r),ck);ro=ck;
    g=mix(g,mix(${L('#8f8577')},${L('#a07a5e')},b.r),smoothstep(.2,.7,mask)*.55*(1.-ck));g=mix(g,${L('#dcc493')},smoothstep(5.2,3.4,p.y));g=mix(g,${L('#54606a')},smoothstep(900.,1500.,p.y)*.7);g=mix(g,${L('#fbf3ef')},smoothstep(1500.,1720.,p.y+b.r*300.-150.)*smoothstep(.55,.3,sl));`,
  trees:[{k:'pino',n:104,sp:23,h:30,w:1.1,where:'ok=step(.50,d+r*.18)*step(sl,.24)*step(18.,h)*step(mask,.35+r2*.4)*step(h,900.);'},{k:'palma',n:60,sp:30,h:24,w:.8,seed:9,where:'ok=step(.72,r)*step(sl,.14)*step(5.,h)*step(h,190.);'}],
  places:[
    {id:'cerros',n:'Cerros de Valparaíso',f:'Su barrio histórico es Patrimonio de la Humanidad desde 2003. A los cerros se sube en ascensores centenarios.',p:[-500,160,900],r:1700},
    {id:'esmeralda',n:'Buque Escuela Esmeralda',f:'La Dama Blanca: un bergantín goleta de cuatro mástiles y 113 metros, embajador de Chile en todos los mares.',p:[-2300,30,-1500],r:900},
    {id:'faro',n:'Faro Punta Ángeles',f:'El primer faro de Chile. Encendió su luz en 1837 para guiar a los barcos hacia el puerto.',p:[0,0,0],r:900}],
  build(g){const r=rng(33),L=[];let k=0;while(L.length<(TOUCH?1700:3000)&&k++<40000){const a=r()*TAU,q=2150+r()*1500,x=-1100+Math.cos(a)*q,z=-1300+Math.sin(a)*q,d=this.land(x,z);if(d<110||d>1750)continue;const y=World.H(x,z);if(y>330||World.slope(x,z)>.75||gnoise(x/260,z/260)>.42+r()*.4)continue;
      const e=16,gx=World.H(x+e,z)-World.H(x-e,z),gz=World.H(x,z+e)-World.H(x,z-e);L.push({x,z,y:y-2.5,a:Math.atan2(gx,gz)+(r()-.5)*.3,w:.8+r()*.7,h:.8+r()*.9,d:.8+r()*.5,c:r()*40|0})}
    const hg=new Mk().box('#fff',13,10,12,0,5,0).raw(prism(14.5,4,13.5,10),'#c4b8ae').box('#445',2.2,2.6,.3,-3,6,-6.1).box('#445',2.2,2.6,.3,3,6,-6.1).box('#445',2.2,2.6,.3,-3,6,6.1).box('#445',2.2,2.6,.3,3,6,6.1).geo();
    g.add(instHouses(L,hg,['#e4572e','#f3b61f','#2a9d8f','#e76f8b','#4a7fc1','#f4ecd8','#8ac25a','#9d5bb0','#f08a4b','#d8433b','#6fc3d6','#fff7e6'],1));
    const T=[];k=0;while(T.length<130&&k++<9000){const a=r()*TAU,q=2280+r()*500,x=-1100+Math.cos(a)*q,z=-1300+Math.sin(a)*q,d=this.land(x,z);if(d<50||d>210)continue;T.push({x,z,y:1,a,w:18+r()*18,d:18+r()*16,h:24+r()*r()*85,col:pick2(r,['#e9e2d4','#cdbfae','#b7c3cc','#dba88a','#f1ead9'])})}g.add(towers(T));
    this.esm=put(g,Build.esmeralda(),-2300,-1500,2.2,1.25,-2);['#2b5f8a','#8a3a2b','#2f6a4c','#5a4a7a'].forEach((c,i)=>put(g,Build.barco(c),-3000-i*560,-3300+i*900+(i%2)*500,1.2+i*.7,1.2,-1));
    let m=null;for(let i=0;i<26;i++){const a=.55+i*.045,x=-1100+Math.cos(a)*2140,z=-1300+Math.sin(a)*2140;if(this.land(x,z)<30&&!m){m=[x,z,a]}}if(m){for(let i=0;i<4;i++)put(g,Build.grua(),m[0]-Math.sin(.8)*i*70-90,m[1]+Math.cos(.8)*i*50-90,-.8,1,1);const q=put(g,Build.muelle(),m[0]-150,m[1]-20,.9,1,1)}
    for(let i=0;i<34;i++){const a=r()*TAU,q=r()*1500,x=-1300+Math.cos(a)*q,z=-1000+Math.sin(a)*q;if(this.land(x,z)<-60)put(g,Build.bote(pick2(r,['#e4572e','#f3b61f','#2a7ec1','#3aa655'])),x,z,r()*6,1.5,-.6)}
    let b=[-1500,1500,-1e9];for(let t=0;t<2500;t++){const x=-4200+r()*3800,z=-400+r()*2800,d=this.land(x,z),q=-x-z*.3;if(d>45&&d<150&&q>b[2])b=[x,z,q]}
    const f=this.places[2];f.p=[b[0],World.G(b[0],b[1])+40,b[1]];put(g,Build.faro(),b[0],b[1],1,1.5);
    g.add(flock(90,{x:-2300,y:90,z:-900,r:300,s:3.4,c:'#f7f7f5',t:'#3a3d42',f:6,v:22,seed:5}))},
  tick(t){if(this.esm){this.esm.rotation.z=Math.sin(t*.6)*.03;this.esm.position.y=-2+Math.sin(t*.8)*.7}}},

{id:'andes',name:'Cordillera de los Andes',sub:'Santiago y Portillo',co:'32°50′ S  70°08′ O',mapY:.40,tod:'manana',grad:['#9cc4ea','#3d5478'],
  lema:'La espalda de Chile: paredes de roca y nieve a la vista de siete millones de personas.',
  start:[-7300,760,900,-1.25],fog:1,cloud:.5,clouds:26,cloudY:[1500,2300],water:['#0b5a6e','#3fc0b4'],clear:26,chop:.45,gloss:600,erosion:150000,
  zc:x=>620*Math.sin(x/1500+.4)+260*Math.sin(x/640+1),
  height(x,z,o){const c=this.zc(x),dv=Math.abs(z-c),e=smooth(-4700,-2300,x+fbm(x/900,z/900,3)*700);let h=42+fbm(x/1500,z/1500,4)*22+smooth(-4500,2500,x)*60;
    const m=smooth(170,2100,dv),rg=ridge(x/2500+2,z/2500+5,7);h+=e*m*(420+rg*2150+smooth(0,6000,x)*420);h+=cone(x,z,3600,-3700,900,2600)*e;
    const s=ell(x,z,2700,this.zc(2700),1250,430)+60*gnoise(x/200,z/200);h=lerp(h,-Math.min(60,Math.max(8,s*.3)),smooth(-40,60,s));
    const sc=hyp(x+5300,(z-900)*1.3);h+=smooth(900,0,sc)*250*(1+.4*gnoise(x/200,z/200));o[1]=(1-smooth(-4900,-4000,x))*smooth(500,1000,sc)*smooth(3600,3000,Math.abs(z+900));if(s<-80)h=Math.max(h,9);o[0]=h},
  glsl:`g=mix(${L('#76703f')},${L('#9a8557')},smoothstep(.35,.7,a.r));g=mix(g,${L('#4c5b31')},smoothstep(.5,.7,b.g)*smoothstep(420.,150.,p.y));float ck=smoothstep(.12,.36,sl);float hi=smoothstep(280.,800.,p.y);
    vec3 rk=mix(${L('#4c4642')},${L('#8b7a6c')},s.r);rk=mix(rk,${L('#7c4c3c')},smoothstep(.55,.75,a.g)*.55);g=mix(g,rk*(.75+.5*s.g),max(ck,hi*.8));ro=max(ck,hi*.5);
    float sn=smoothstep(640.,980.,p.y+(b.r-.5)*420.+(a.r-.5)*300.)*smoothstep(.56,.30,sl+(c.r-.5)*.12*near);g=mix(g,${L('#f4f8ff')}*1.02,sn);ro*=1.-sn*.75;
    vec2 q=abs(fract(p.xz/70.)-.5);float str=smoothstep(.43,.46,max(q.x,q.y))*near;vec3 ur=mix(mix(${L('#a39a8c')},${L('#8f7c70')},smoothstep(.35,.65,c.r)),${L('#6f7560')},smoothstep(.6,.75,b.r)*.7);g=mix(g,mix(ur,${L('#5a5c60')},str),smoothstep(.2,.7,mask)*(1.-ck));g=mix(g,${L('#b9a98c')},smoothstep(12.,3.,p.y)*(1.-mask));`,
  trees:[{k:'pino',n:88,sp:24,h:20,where:'ok=step(.56,d+r*.2)*step(sl,.26)*step(14.,h)*step(h,430.+r2*120.)*step(mask,.5)*step(w.x,500.);'},{k:'coihue',n:60,sp:30,h:17,w:1.3,seed:4,where:'ok=step(.62,r)*step(sl,.1)*step(20.,h)*step(h,260.)*step(.5,mask);'}],
  places:[
    {id:'santiago',n:'Santiago y la Gran Torre',f:'La Gran Torre Costanera mide 300 metros y es la más alta de Sudamérica. Detrás, la cordillera hace de telón.',p:[-5900,200,-900],r:1900},
    {id:'inca',n:'Laguna del Inca',f:'Cuenta la leyenda que su color viene de los ojos esmeralda de una princesa inca que descansa en el fondo.',p:[2700,30,0],r:1500},
    {id:'portillo',n:'Hotel Portillo',f:'El hotel amarillo a 2.880 metros de altura. En 1966 recibió el Mundial de Esquí Alpino.',p:[1300,60,0],r:900}],
  build(g){const r=rng(12),T=[],c=['#dfe3e6','#b9c4cc','#cfc4b4','#9fb0bd','#e8dfd0','#a9a29a'];let k=0;while(T.length<(TOUCH?1100:2100)&&k++<20000){const x=-8000+r()*3700,z=-3300+r()*4400,h=World.H(x,z);if(h>95||World.slope(x,z)>.12)continue;const q=hyp(x+5900,z+900);T.push({x:Math.round(x/70)*70+(r()-.5)*16,z:Math.round(z/70)*70+(r()-.5)*16,y:h-4,a:.12,w:18+r()*22,d:18+r()*22,h:7+r()*r()*22+Math.exp(-((q/720)**2))*r()*150,col:pick2(r,c)})}
    const X=-5900,Z=-900,y=World.G(X,Z);T.push({x:X,z:Z,y:y-3,a:.12,w:46,d:46,h:255,col:'#9cc3d4'},{x:X,z:Z,y:y-3,a:.12,w:40,d:40,h:285,col:'#a9cfe0'},{x:X,z:Z,y:y-3,a:.12,w:30,d:30,h:306,col:'#c5dde8'},{x:X+80,z:Z+50,y:y-3,a:.12,w:38,d:38,h:170,col:'#8fb0c0'});g.add(towers(T));
    put(g,Build.virgen(),-5300,900,-1.2,1.6);const z0=this.zc(2700);this.places[1].p[2]=z0;const hx=1290,hz=this.zc(1290)+40;put(g,Build.hotel(),hx,hz,1.35,1.25);this.places[2].p=[hx,World.G(hx,hz)+25,hz];
    g.add(flock(16,{x:-1200,y:760,z:this.zc(-1200),r:240,s:9,c:'#15161a',t:'#e9e9e6',f:2.2,v:20,seed:6}),flock(12,{x:2500,y:620,z:z0,r:300,s:9,c:'#15161a',t:'#e9e9e6',f:2.2,v:20,seed:8}));
    for(const[x,q]of[['#e23b2e','#f7f5ee'],['#f3b51f','#1b3f9c']].entries())put(g,Build.globo(q),-4300+x*500,-1700+x*900,0,1.3,520+x*130)}},

{id:'sur',name:'Bosques del Sur',sub:'Los Lagos y Chiloé',co:'41°06′ S  72°30′ O',mapY:.62,tod:'dia',grad:['#7fbf8a','#1f5a63'],
  lema:'Selva fría, lagos espejo y volcanes nevados donde vive el huemul y el pudú.',
  start:[-6200,520,3900,-.94],fog:1.25,cloud:.85,clouds:34,cloudY:[850,1500],water:['#07364a','#1f7f86'],clear:18,chop:.5,gloss:500,erosion:90000,
  height(x,z,o){const w=fbm(x/1500+8,z/1500,5)*560,s=Math.max(ell(x,z,-2700,500,3700,3100)+w,ell(x,z,6200,900,1700,850)+w*.7);let h=36+fbm(x/1900,z/1900,5)*70;const l=-s;
    h+=smooth(100,1700,l)*(60+ridge(x/1900,z/1900,6)*560);h+=smooth(4200,8000,x)*ridge(x/2300+1,z/2300,6)*900;h=Math.max(h,7+Math.min(Math.max(l,0),200)*.03);
    if(s>-60)h=lerp(h,-Math.min(80,5+Math.max(s,0)*.12),smooth(-60,20,s));
    const i=Math.max(smooth(620,60,hyp(x+3300,(z-900)*1.4)+fbm(x/300,z/300,3)*260)*120,smooth(360,30,hyp(x+1500,z-1900)+fbm(x/250,z/250,3)*180)*80);if(i>4)h=Math.max(h,i-8);
    const v=Math.max(cone(x,z,2300,-2300,2550,3700,95,.09),cone(x,z,3700,5000,1500,3000,420),cone(x,z,6900,-5600,1900,2300,0,.16));if(v>1)h=lerp(h,smax(h,v,70),smooth(1,80,v)*smooth(-70,190,h+v*.42));o[0]=h;o[1]=smooth(500,900,v)},
  glsl:`vec3 fo=mix(${L('#1c3322')},${L('#36542b')},smoothstep(.3,.7,b.r));fo=mix(fo,${L('#56733a')},smoothstep(.6,.8,c.g)*.6);float md=smoothstep(.46,.40,texture2D(uNoise,p.xz/1700.).r)*smoothstep(380.,200.,p.y)*smoothstep(.1,.04,sl);
    g=mix(fo,mix(${L('#7f9a4a')},${L('#a9b060')},b.g),md);float ck=smoothstep(.30,.48,sl);g=mix(g,mix(${L('#4a4a44')},${L('#7d776a')},s.r),ck);ro=max(ck,(1.-md)*.7);
    float hi=smoothstep(700.,980.,p.y+(b.r-.5)*260.);g=mix(g,mix(${L('#3a3230')},${L('#6b5246')},s.r),hi);float sn=smoothstep(960.,1330.,p.y+(b.r-.5)*420.+(s.r-.5)*420.)*smoothstep(.62,.42,sl);g=mix(g,${L('#f6fafe')}*1.02,sn);ro*=1.-sn*.7;
    g=mix(g,${L('#8f8a78')},smoothstep(4.4,2.,p.y));`,
  trees:[{k:'coihue',n:126,sp:17,h:30,w:1.15,where:'ok=step(-.4,mask)*step(.405,d+r*.03)*step(sl,.33)*step(7.,h)*step(h,760.+r2*160.);'},{k:'araucaria',n:104,sp:23,h:44,w:.8,seed:7,where:'ok=step(-.4,mask)*step(.40,d)*step(sl,.33)*step(120.+r*160.,h)*step(h,940.+r2*120.)*step(.35,r2);'}],
  places:[
    {id:'osorno',n:'Volcán Osorno',f:'2.652 metros de cono casi perfecto a orillas del lago Llanquihue. Por algo lo comparan con el monte Fuji.',p:[2300,1500,-2300],r:4300},
    {id:'palafitos',n:'Palafitos y Castro',f:'Casas sobre pilotes que esperan la marea. Dieciséis iglesias de madera de Chiloé son Patrimonio de la Humanidad.',p:[0,0,0],r:900},
    {id:'araucaria',n:'Bosque de araucarias',f:'El pehuén puede vivir más de mil años. Es Monumento Natural de Chile y alimento sagrado del pueblo pehuenche.',p:[800,420,-500],r:1300}],
  build(g){const r=rng(19);let bx=0,bz=0,bs=-1;for(let i=0;i<4000;i++){const x=-6000+r()*4200,z=1800+r()*2600,h=World.H(x,z);if(h<0||h>14)continue;const s=World.H(x+90,z+90)<60&&World.H(x-90,z)<60&&World.slope(x,z)<.12?r():-1;if(s>bs){bs=s;bx=x;bz=z}}
    const C=['#e4572e','#f3b61f','#2a9d8f','#4a7fc1','#8ac25a','#e76f8b','#f4ecd8','#c0452f'],kits=C.map(c=>Build.palafito(c).geo());for(let j=-26;j<=26;j++)for(let i=-26;i<=26;i++){const a=Math.round((bx+HW)/CELL)+i,b=Math.round((bz+HW)/CELL)+j;if(i*i+j*j<640&&a>=0&&b>=0&&a<HN&&b<HN)World.h[(b*HN+a)*2+1]=-1}U.uH.value.needsUpdate=true;put(g,Build.iglesia(),bx,bz,2.6,1.3);this.places[1].p=[bx,30,bz];
    let k=0,n=0;while(n<64&&k++<9000){const a=r()*TAU,q=60+r()*480,x=bx+Math.cos(a)*q,z=bz+Math.sin(a)*q,h=World.H(x,z);if(h>-1||h<-9)continue;const e=20,o=new THREE.Mesh(kits[n%8],MAT.flat);o.position.set(x,2.5,z);o.rotation.y=Math.atan2(World.H(x+e,z)-World.H(x-e,z),World.H(x,z+e)-World.H(x,z-e))+Math.PI;o.scale.setScalar(1.15);g.add(o);n++}
    const L=[];for(k=0;k<3000&&L.length<170;k++){const a=r()*TAU,q=70+r()*620,x=bx+Math.cos(a)*q,z=bz+Math.sin(a)*q,h=World.H(x,z);if(h<4||World.slope(x,z)>.2)continue;L.push({x,z,y:h-1,a:r()*3,w:.8+r()*.4,h:.8+r()*.3,d:.8+r()*.4,c:r()*30|0})}
    g.add(instHouses(L,new Mk().box('#fff',11,8,13,0,4,0).raw(prism(13,5.5,15,8),'#8d8580').geo(),C,1));
    for(let i=0;i<26;i++){const x=bx-900+r()*1800,z=bz-1300+r()*1500;if(World.H(x,z)<-7)put(g,Build.bote(pick2(r,C)),x,z,r()*6,1.5,-.6)}
    this.places[2].p[1]=World.G(800,-500)+40;this.steam=[[3700,World.G(3700,5000)+20,5000]];
    g.add(flock(60,{x:-2600,y:120,z:1300,r:380,s:4,c:'#c9b48a',t:'#4a4438',f:5,v:22,seed:4}),flock(40,{x:800,y:World.G(800,-500)+190,z:-500,r:260,s:3.5,c:'#4a8f3a',t:'#2a5a2a',f:9,v:26,seed:9}))}},

{id:'patagonia',name:'Torres del Paine',sub:'Región de Magallanes',co:'50°57′ S  72°59′ O',mapY:.84,tod:'austral',grad:['#f39a86','#2f5f86'],
  lema:'Donde Chile termina en granito, hielo y viento.',
  start:[2900,560,6900,.3],fog:.8,cloud:.8,clouds:26,cloudY:[1500,2200],water:['#0a6f86','#4fd0cc'],clear:34,chop:.8,gloss:340,caps:.35,erosion:110000,
  height(x,z,o){const w=fbm(x/900+3,z/900,4)*520;let h=48+fbm(x/1600,z/1600,5)*120;const r=hyp(x-700,(z+2900)*1.12)+w*.5;h+=smooth(3700,900,r)*(430+ridge(x/1500+7,z/1500,6)*1150);
    h+=smooth(3800,8000,x)*ridge(x/2300,z/2300,6)*800+smooth(4600,8000,-z)*(300+ridge(x/2400,z/2400,6)*1100);
    const gx=-5000+280*Math.sin(z/1500),dg=Math.abs(x-gx)+fbm(x/500,z/500,3)*200;h+=smooth(900,2300,dg)*smooth(-2600,-4600,x)*(200+ridge(x/1900+2,z/1900,6)*1200);
    const s=Math.max(ell(x,z,-300,2300,3300,1000)+w,ell(x,z,3900,900,1500,800)+w*.8,ell(x,z,gx,200,900,3300)+w*.25);h=Math.max(h,8);if(s>-70)h=lerp(h,-Math.min(80,6+s*.14),smooth(-70,40,s));
    const ice=smooth(1050,820,dg)*smooth(-2300,-2420,z+60*gnoise(x/90,3));if(ice>0){const t=(-2300-z)/6000;h=lerp(h,46+t*820+Math.max(0,ridge(x/130,z/70,3)-.2)*46,ice);o[1]=ice}o[0]=h},
  post(x,z,o){const T=[[1480,-3560,140,1330,0],[1790,-3830,150,1560,0],[2100,-4080,135,1260,0]];let s=0;for(const t of T)s=Math.max(s,spire(x,z,...t));
    // Cuernos: dos astas que se curvan
    const c=(cx,cz,H,k)=>{const d=hyp(x-cx,(z-cz)*.8)*(1+.16*gnoise(x/90,z/90));return H*Math.pow(clamp(1-d/520),1.05)*(1+.10*smooth(160,30,hyp(x-cx-k,z-cz)))};s=Math.max(s,c(-350,-1500,920,40),c(250,-1420,980,-60),c(-60,-1650,640,0),c(-1500,-2700,1250,0));if(s>0)o[0]=Math.max(o[0]+s*.35,Math.min(o[0],620)+s)},
  glsl:`g=mix(${L('#b59a52')},${L('#8f8a4a')},smoothstep(.35,.7,a.r));g=mix(g,${L('#5f6b38')},smoothstep(.52,.7,b.g)*.7);g=mix(g,${L('#a8502a')},smoothstep(.55,.75,b.r)*smoothstep(40.,120.,p.y)*smoothstep(520.,300.,p.y)*.6);
    float ck=smoothstep(.16,.36,sl);float hi=smoothstep(300.,620.,p.y);vec3 gr=mix(${L('#8f8580')},${L('#cbb8aa')},s.r);float cap=smoothstep(1180.,1290.,p.y+(s.g-.5)*160.);gr=mix(gr,${L('#3a3634')}*(.7+.6*s.r),cap*step(p.x,900.));gr=mix(gr,gr*vec3(1.12,.93,.84),step(900.,p.x)*.7);
    g=mix(g,gr*(.72+.5*s.g),max(ck,hi*.7));ro=max(ck,hi*.5);float sn=smoothstep(560.,860.,p.y+(b.r-.5)*420.)*smoothstep(.44,.22,sl);g=mix(g,${L('#f3f7fc')}*1.02,sn);ro*=1.-sn*.6;g=mix(g,${L('#a7a391')},smoothstep(7.5,3.,p.y)*(1.-mask));
    vec3 ic=mix(${L('#eef7fb')},${L('#58b4dc')},clamp(smoothstep(.1,.42,sl)*.9+smoothstep(.55,.8,c.b)*.35*near,0.,1.));g=mix(g,ic,smoothstep(.3,.7,mask));`,
  trees:[{k:'lenga',n:100,sp:21,h:18,w:1.25,where:'ok=step(.5,d+r*.12)*step(sl,.25)*step(12.,h)*step(h,430.+r2*90.)*step(mask,.1);'},{k:'mata',n:70,sp:22,h:5,w:1.4,seed:5,where:'ok=step(.6,r)*step(sl,.12)*step(8.,h)*step(h,300.)*step(mask,.1);'}],
  places:[
    {id:'torres',n:'Las Torres del Paine',f:'Tres agujas de granito esculpidas por el hielo. El parque es Reserva de la Biosfera desde 1978.',p:[1790,1350,-3830],r:2600},
    {id:'cuernos',n:'Los Cuernos y el Pehoé',f:'Granito claro con sombrero de roca oscura, millones de años más antigua, sobre un lago turquesa.',p:[-60,900,-1500],r:2600},
    {id:'grey',n:'Glaciar Grey',f:'Una lengua del Campo de Hielo Sur, la tercera reserva de hielo continental del mundo, que se rompe en témpanos azules.',p:[-5000,90,-2300],r:1700}],
  build(g){const r=rng(5),K=[1,2,3,4,5].map(s=>Build.iceberg(s).geo());for(let i=0;i<70;i++){const t=r()*r(),z=-2200+t*3600,x=-5000+280*Math.sin(z/1500)+(r()-.5)*1300,s=(1-t)*30*r()+7;if(World.H(x,z)>-5)continue;const o=new THREE.Mesh(K[i%5],MAT.flat);o.position.set(x,s*.15,z);o.scale.set(s*(1+r()),s,s*(1+r()));o.rotation.y=r()*6;g.add(o)}
    let hx=-300,hz=2300;for(let z=2300;z>900;z-=30)if(World.H(-700,z)>6){hz=z-40;hx=-700;break}const L=[];for(let i=0;i<9;i++){const x=hx-70+i*19,z=hz+(i%3)*22;L.push({x,z,y:World.G(x,z)-1,a:0,w:1.2,h:1,d:1,c:i})}g.add(instHouses(L,new Mk().box('#fff',12,7,13,0,3.5,0).raw(prism(14,6,15,7),'#c0392b').geo(),['#f7f3ea','#efe6d4'],1));
    const gu=new Mk();for(let i=0;i<44;i++){const x=1200+r()*2600,z=3700+r()*2200,y=World.H(x,z);if(y<6)continue;const a=r()*6,s=Math.sin(a),c=Math.cos(a);gu.sph('#b97a45',1.5,1.5,2.8,x,y+4.6,z,0,a,0);gu.limb('#c98a52',[x+s*2.2,y+5,z+c*2.2],[x+s*3.6,y+9,z+c*3.6],.6,.45,5);gu.sph('#8a6a50',.6,.6,1,x+s*4,y+9.2,z+c*4,0,a,0);for(const p of[-1,1])for(const q of[-1,1])gu.limb('#c08a58',[x+s*q*1.6+c*p*.7,y+4,z+c*q*1.6-s*p*.7],[x+s*q*1.6+c*p*.7,y-.4,z+c*q*1.6-s*p*.7],.35,.25,4)}if(gu.parts.length)g.add(gu.mesh());
    g.add(flock(14,{x:1700,y:1150,z:-2700,r:380,s:9,c:'#15161a',t:'#e9e9e6',f:2.2,v:20,seed:6}),flock(10,{x:0,y:420,z:1500,r:300,s:9,c:'#15161a',t:'#e9e9e6',f:2.2,v:20,seed:8}))}}
];
function pick2(r,a){return a[r()*a.length|0]}

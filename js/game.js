{
const $=i=>document.getElementById(i),touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const DIFF=[{n:'Tranqui',v:35,ai:.9},{n:'Al tiro',v:41,ai:.965},{n:'A lo filete',v:47,ai:1.005}],PTS=[15,12,10,8,6,4,2,1],LAPS=3;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('caf_'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('caf_'+k,JSON.stringify(v))}catch{}}};
const G={state:'load',mode:'tour',two:!touch&&store.get('two',false),ch2:store.get('ch2',3),diff:store.get('diff',1),ch:store.get('ch',0),ti:4,leg:0,pts:{},karts:[],t:0,paused:false};
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;let pr=Math.min(devicePixelRatio||1,touch?1.6:2);R.setPixelRatio(pr);
const scene=new THREE.Scene();
// una vista por jugador; cam y camS apuntan a la vista que se está calculando o dibujando
const VW=[0,1].map(()=>({cam:new THREE.PerspectiveCamera(62,1,.3,2600),s:{h:0,x:0,y:0,z:0,f:62},r:[0,0,1,1]}));let cam=VW[0].cam,camS=VW[0].s;
const split=()=>G.two&&G.state==='race'&&$('res').hidden;
const sel=i=>{cam=VW[i].cam;camS=VW[i].s};
const size=()=>{R.setSize(innerWidth,innerHeight,false);layout()};
// lado a lado en pantallas anchas, una sobre otra en las angostas
function layout(){const sp=split(),side=innerWidth>innerHeight*1.2;VW.forEach((v,i)=>{v.r=!sp?[0,0,1,1]:side?[i/2,0,.5,1]:[0,i/2,1,.5];const a=innerWidth*v.r[2]/(innerHeight*v.r[3]);if(v.cam.aspect!==a){v.cam.aspect=a;v.cam.updateProjectionMatrix()}});document.body.classList.toggle('two',!!sp);document.body.classList.toggle('side',!!sp&&side)}
addEventListener('resize',size);size();

// --- miniaturas ---
const TH={};
function thumbs(){const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(192,192);const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(26,1,.1,50),l=new THREE.DirectionalLight('#fff4e0',2.6);l.position.set(2,4,5);s.add(l,new THREE.HemisphereLight('#ffffff','#a08f80',1.7));
  const shot=(o,k)=>{s.add(o);r.render(s,c);TH[k]=r.domElement.toDataURL();s.remove(o)};
  ANIMALS.forEach(a=>{const k=makeRacer(a);k.root.rotation.y=.42;const H=1.12*(HEADY[a.id]||1.76)+(a.id==='flamenco'?.3:a.id==='huemul'?.25:.08);c.position.set(0,H+.35,5.3);c.lookAt(0,H-.12,0);shot(k.root,a.id)});
  c.position.set(0,1.3,5.2);c.lookAt(0,0,0);for(const id in ITEMS){const m=new THREE.Mesh(itemGeo(id),MAT);if(id==='volantin')m.scale.setScalar(.85);if(id==='chupalla'||id==='pebre'){m.rotation.x=.35}else m.rotation.set(0,-.3,0);shot(m,id)}
  const f=new THREE.Mesh(copihueGeo(),MAT);f.scale.setScalar(1.6);shot(f,'copihue');r.dispose();r.forceContextLoss()}

// --- partículas ---
const PN=360,pm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial(),PN),PT=Array.from({length:PN},()=>({l:0}));let pi=0;pm.frustumCulled=false;scene.add(pm);for(let i=0;i<PN;i++)pm.setColorAt(i,_c.set('#fff'));
function puff(x,y,z,o){const p=PT[pi];p.x=x;p.y=y;p.z=z;p.vx=o.vx||0;p.vy=o.vy||0;p.vz=o.vz||0;p.g=o.g||0;p.l=p.m=o.l||.5;p.s=o.s||.2;p.gr=o.gr||0;pm.setColorAt(pi,_c.set(o.c));pm.instanceColor.needsUpdate=true;pi=(pi+1)%PN}
const rnd=(a=1)=>(Math.random()-.5)*2*a;
function parts(dt){for(let i=0;i<PN;i++){const p=PT[i];if(p.l>0){p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}const f=p.l>0?p.l/p.m:0,s=p.l>0?(p.s+p.gr*(1-f))*Math.min(1,f*2.2):1e-4;_q.setFromEuler(_e.set(i,p.l*4,0));pm.setMatrixAt(i,_m.compose(_p.set(p.x||0,p.y||0,p.z||0),_q,_s.setScalar(s)))}pm.instanceMatrix.needsUpdate=true}
function burst(x,y,z,cs,n=14,v=7){for(let i=0;i<n;i++)puff(x,y,z,{vx:rnd(v),vy:Math.random()*v+2,vz:rnd(v),g:18,l:.7,s:.17,c:cs[i%cs.length]})}

// --- pista ---
let T=null;
function loadTrack(i){if(T&&G.ti===i)return;G.ti=i;if(T){scene.remove(T.group);T.dispose()}T=new Track(TRACKS[i],R);scene.add(T.group);scene.fog=T.fog;miniPath();R.compile(scene,cam)}
let mp;function miniPath(){let a=1e9,b=-1e9,c=1e9,d=-1e9;T.S.forEach(s=>{a=Math.min(a,s.x);b=Math.max(b,s.x);c=Math.min(c,s.z);d=Math.max(d,s.z)});const k=290/Math.max(b-a,d-c);mp={f:(x,z)=>[170+(x-(a+b)/2)*k,170+(z-(c+d)/2)*k],p:new Path2D()};T.S.forEach((s,i)=>mp.p[i?'lineTo':'moveTo'](...mp.f(s.x,s.z)));mp.p.closePath()}

// --- corredores ---
function mkKart(ai,player,pl=0){const a=ANIMALS[ai],m=makeRacer(a);scene.add(m.root);const v=DIFF[G.diff].v;
  return{a,m,player,pl,shake:0,wrong:0,fT:0,at:-1,maxV:v*(1+(a.vel-3)*.014),acc:15+a.ace*2.1,man:1.36+a.man*.075,peso:a.peso,x:0,y:0,z:0,vy:0,h:0,v:0,i:0,s:0,lat:0,prog:0,item:null,roll:0,co:0,boost:0,bp:0,spin:0,inv:0,sh:0,dr:0,ch:0,hop:0,st:0,air:false,fin:0,lane:rnd(4),lt:0,it:3+Math.random()*4,sk:(Math.random()-.5)*.045,slow:0,ph:Math.random()*9,slip:0,pose:''}}
function clearRace(){G.karts.forEach(k=>scene.remove(k.m.root));G.karts=[];G.shots?.forEach(s=>scene.remove(s.m));G.shots=[];G.haz?.forEach(s=>scene.remove(s.m));G.haz=[];for(const p of PT)p.l=0}
function place(k,s,lat){const p=T.pt(s,lat);k.x=p.x;k.z=p.z;k.y=p.y;k.h=p.h;k.i=((Math.round(s)%T.N)+T.N)%T.N;k.prog=s;k.s=s;k.lat=lat;k.air=false;k.vy=0}
const hum=i=>i===G.ch||(G.two&&i===G.ch2),jn=i=>i===G.ch2&&G.two?2:1;
function grid(){clearRace();const o=ANIMALS.map((_,i)=>i).filter(i=>!hum(i)).sort(()=>Math.random()-.5);o.splice(G.two?4:5,0,...(G.two?[G.ch,G.ch2]:[G.ch]));
  o.forEach((ai,n)=>{const k=mkKart(ai,hum(ai),jn(ai)-1);place(k,-4-n*2.3,n%2?3.6:-3.6);G.karts.push(k);pose(k,.016)});G.P=G.karts.filter(k=>k.player).sort((a,b)=>a.pl-b.pl);G.me=G.P[0];
  T.boxes.forEach(b=>b.t=0);T.flowers.forEach(b=>b.t=0);G.time=0;G.cd=3.99;G.done=false;G.fT=0;G.rec=false;G.P.forEach(k=>VW[k.pl].s.h=k.h)}

function boost(k,t,p=1){k.boost=Math.max(k.boost,t);k.bp=p;k.v=Math.max(k.v,k.maxV*.9);if(k.player)Snd.fx('boost')}
function hit(k,soft){if(k.inv>0||k.fin)return false;if(k.sh>0){k.sh=0;k.inv=1;burst(k.x,k.y+2.5,k.z,['#e9c877','#c8202f']);if(k.player)Snd.fx('shield');return false}
  k.spin=soft?.7:1.15;k.inv=k.spin+1.6;k.v*=soft?.5:.25;k.dr=0;k.ch=0;k.boost=0;const n=Math.min(3,k.co);k.co-=n;burst(k.x,k.y+1,k.z,n?['#e0163f','#ffd84a']:['#ffffff','#ffd84a']);if(k.player){Snd.fx('hit');k.shake=.5}return true}
const rank=()=>[...G.karts].sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:b.prog-a.prog);
function roll(k){const p=k.pos,r=Math.random(),W=p<=1?{pebre:4,chupalla:4,sopaipilla:1.5,empanada:.8}:p<=4?{empanada:3,sopaipilla:3,volantin:2.4,pebre:1.6,chupalla:1.6}:{empanada:4,volantin:3,temblor:1.7,sopaipilla:1.5,chupalla:.8};
  let s=0,x;for(const i in W)s+=W[i];x=r*s;for(const i in W)if((x-=W[i])<=0)return i;return'empanada'}
function use(k){const it=k.item;if(!it||k.roll>0||k.spin>0)return;k.item=null;
  if(it==='empanada'){boost(k,1.6,1.25);return}
  if(it==='chupalla'){k.sh=12;if(k.player)Snd.fx('box');return}
  if(it==='temblor'){Snd.fx('quake');G.P.forEach(p=>{p.shake=p===k||p.pos<k.pos?1.4:.7;if(p!==k)flash('¡Temblor!',1.5,p)});G.karts.forEach(o=>{if(o!==k&&o.pos<k.pos){hit(o,true);o.slow=2.4}});return}
  const m=new THREE.Mesh(itemGeo(it),MAT);m.castShadow=true;scene.add(m);
  if(it==='pebre'){m.geometry=spill();const p=T.pt(k.s-2.4,k.lat);m.position.set(p.x,p.y+.09,p.z);G.haz.push({m,x:p.x,z:p.z,t:.5});if(G.haz.length>18)scene.remove(G.haz.shift().m)}
  else{const o=rank(),t=it==='volantin'?o[o.indexOf(k)-1]:null;m.scale.setScalar(it==='volantin'?1.15:.95);G.shots.push({m,it,k,s:k.s+2,lat:k.lat,v:it==='volantin'?70:84,l:it==='volantin'?6:2.6,t})}
  if(k.player)Snd.fx('throw')}
let _sp;function spill(){if(_sp)return _sp;const m=new Mk(),r=rng(8);for(let i=0;i<7;i++)m.cyl('#c9331f',.5+r()*.7,.5+r()*.7,.05,rnd(.9),0,rnd(.9),0,0,0,14);for(let i=0;i<26;i++)m.box(['#3f9b3a','#fff3dd','#ff6a4a','#76c043'][i%4],.17,.1,.15,rnd(1.3),.05,rnd(1.3),0,r()*3,0);return _sp=m.geo()}

function ai(k,dt){
  const f=k.fin?.75:1;k.lt-=dt;if(k.lt<0){k.lt=1.5+Math.random()*2.5;k.lane=rnd(5.2)}
  const L=6+k.v*.17,a=T.at(k.i+Math.round(L)),b=T.at(k.i+Math.round(L*1.6)),lane=clamp(k.lane*(1-Math.min(1,Math.abs(b.k)*35))+clamp(-b.k*190,-5.2,5.2),-6,6);
  const w=T.pt(k.s+L,lerp(lane,clamp(lane,-3,3),a.b)),e=wrapA(Math.atan2(w.x-k.x,w.z-k.z)-k.h),bend=Math.abs(T.at(k.i+9).k);
  const I={acc:Math.abs(e)>.9&&k.v>12?0:f,brake:0,steer:clamp(-e*3,-1,1),dr:bend>.018&&k.v>20&&k.a.man>1&&(k.dr||Math.abs(e)>.16)};
  k.it-=dt;if(k.item&&k.roll<=0&&k.it<0&&!k.fin){const n=G.karts;const ah=n.some(o=>o!==k&&o.prog>k.prog&&o.prog-k.prog<34&&Math.abs(o.lat-k.lat)<2.4),bh=n.some(o=>o!==k&&k.prog>o.prog&&k.prog-o.prog<10);
    const ok={empanada:bend<.012,sopaipilla:ah,pebre:bh||Math.random()<.004,volantin:k.pos>1,chupalla:true,temblor:k.pos>2}[k.item];if(ok){use(k);k.it=2+Math.random()*4}}
  return I}

function step(k,I,dt){
  k.inv=Math.max(0,k.inv-dt);k.sh=Math.max(0,k.sh-dt);k.slow=Math.max(0,k.slow-dt);k.boost=Math.max(0,k.boost-dt);k.hop=Math.max(0,k.hop-dt);
  if(k.roll>0){k.roll-=dt;if(k.roll<=0){k.roll=0;k.item=roll(k);if(k.player)Snd.fx('got')}}
  const S=T.at(k.i),off=Math.abs(k.lat)>HW+.7&&!k.air;let mx=k.maxV*(1+k.co*.006);
  if(!k.player){const L=G.P.reduce((a,b)=>b.prog>a.prog?b:a),g=(k.prog-L.prog)*T.ds;mx*=DIFF[G.diff].ai+k.sk+(L.fin?0:clamp(-g/170,-.07,.09));if(k.fin)mx*=.7}
  if(k.slow>0)mx*=.72;if(off&&k.boost<=0)mx*=.52;if(k.boost>0)mx*=1.34*(k.bp>1?1.06:1);
  if(k.spin>0){k.spin-=dt;I={acc:0,brake:.2,steer:0,dr:0}}
  if(I.acc>0||k.boost>0){const A=k.boost>0?62:k.acc;k.v+=k.v<mx?A*Math.max(.12,1-k.v/mx)*1.55*dt:-Math.min(k.v-mx,(off?55:20)*dt)}else k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),11*dt);
  if(I.brake)k.v=k.v>0?Math.max(0,k.v-42*I.brake*dt)-(k.v<1?6*dt:0):Math.max(-11,k.v-16*I.brake*dt);
  k.v-=S.g*9*dt*Math.cos(wrapA(k.h-S.h));
  k.st+=(I.steer-k.st)*Math.min(1,dt*9);
  // derrape
  if(I.dr&&!k.dr&&!k.air&&Math.abs(I.steer)>.3&&k.v>17){k.dr=Math.sign(I.steer);k.ch=0;k.hop=.26;if(k.player)Snd.fx('hop')}
  const sf=clamp(Math.abs(k.v)/11,0,1)*Math.sign(k.v||1);
  if(k.dr){const w=.92+.62*k.st*k.dr;k.h-=k.dr*w*(k.man*.8)*dt;const c0=k.ch;k.ch+=dt*(.75+.5*Math.max(0,k.st*k.dr));for(const q of[.9,1.9])if(c0<q&&k.ch>=q&&k.player)Snd.fx('spark');
    if(!I.dr||k.v<13){if(k.ch>.9&&k.v>=13)boost(k,k.ch>1.9?1.35:.75);k.dr=0;k.ch=0}}
  else k.h-=k.st*k.man*sf*(1-.22*clamp(k.v/50,0,1))*(k.air?.5:1)*dt;
  k.slip+=((k.dr?k.dr*.3:0)-k.slip)*Math.min(1,dt*6);
  const mh=k.h+k.slip*.62;k.x+=Math.sin(mh)*k.v*dt;k.z+=Math.cos(mh)*k.v*dt;
  // posición respecto del camino
  let bi=k.i,bd=1e9;for(let j=-9;j<=12;j++){const s=T.at(k.i+j),d=(s.x-k.x)**2+(s.z-k.z)**2;if(d<bd){bd=d;bi=k.i+j}}
  let s=T.at(bi),al=clamp(((k.x-s.x)*s.tx+(k.z-s.z)*s.tz)/T.ds,-.6,.6);const ns=((bi+al)%T.N+T.N)%T.N;let dp=ns-((k.prog%T.N)+T.N)%T.N;if(dp>T.N/2)dp-=T.N;if(dp<-T.N/2)dp+=T.N;const pl=Math.floor(k.prog/T.N);k.prog+=dp;k.i=((bi%T.N)+T.N)%T.N;k.s=ns;
  const c=T.pt(ns);let rx=-Math.cos(c.h),rz=Math.sin(c.h);k.lat=(k.x-c.x)*rx+(k.z-c.z)*rz;
  const lim=T.limit(s)-.5;if(Math.abs(k.lat)>lim){const o=Math.sign(k.lat),n=Math.abs(k.lat)-lim;k.x-=rx*o*n;k.z-=rz*o*n;k.lat=o*lim;const e=wrapA(c.h-k.h);if(Math.sin(k.h-c.h)*-o>.02&&k.v>6){const im=Math.abs(Math.sin(e));k.h+=e*Math.min(1,.12+im*.5);k.v*=1-im*.55;if(k.player&&im>.25){Snd.fx('wall');k.shake=.2}if(im>.5){k.dr=0}}}
  // altura, rampas
  const gy=c.y+(Math.abs(k.lat)>HW?-.22:0);if(k.air){k.vy-=30*dt;k.y+=k.vy*dt;if(k.y<=gy){k.y=gy;k.air=false;if(k.vy<-7){if(k.trick)boost(k,.6);for(let j=0;j<8;j++)puff(k.x+rnd(1),k.y+.3,k.z+rnd(1),{vx:rnd(4),vy:2,vz:rnd(4),l:.5,s:.3,gr:.4,c:DUST()})}k.vy=0}}else k.y=gy;
  if(k.v>10&&!k.air){for(const r of T.ramps){const d=wrapN(k.s-r.i);if(Math.abs(k.lat-r.lat)<3.6){if(d>-2.6&&d<0)k.y=gy+1.5*(1+d/2.6);else if(d>=0&&d<1.6){k.air=true;k.vy=9+k.v*.09;k.y+=1.4;k.trick=true;if(k.player)Snd.fx('hop')}}}
    for(const r of T.pads)if(Math.abs(wrapN(k.s-r.i))<2.2&&Math.abs(k.lat-r.lat)<2.9&&k.boost<.6)boost(k,.95)}
  if(!k.fin){for(const b of T.boxes)if(b.t<=0&&!k.item&&k.roll<=0&&(b.x-k.x)**2+(b.z-k.z)**2<4.6&&k.y-b.y<2.5){b.t=4;k.roll=k.player?1.1:.8;burst(b.x,b.y+1.4,b.z,['#2450c4','#5f8cff','#f2c14e'],10);if(k.player)Snd.fx('box')}
    for(const b of T.flowers)if(b.t<=0&&(b.x-k.x)**2+(b.z-k.z)**2<3.6&&k.y-b.y<2.2&&k.co<10){b.t=9;k.co++;if(k.player)Snd.fx('coin')}}
  if(dp&&Math.floor(k.prog/T.N)>pl&&!k.fin){const l=Math.floor(k.prog/T.N);if(l>(k.lp||0)){k.lp=l;if(l>=LAPS)finish(k);else if(k.player&&l>0){Snd.fx('lap');flash(l===LAPS-1?'¡Última vuelta!':'Vuelta '+(l+1),1.5,k)}}}
}
const wrapN=d=>{d%=T.N;return d>T.N/2?d-T.N:d<-T.N/2?d+T.N:d},DUST=()=>({tierra:'#e0b98f',ripio:'#d6cfc0',asfalto:'#dfe3e6',adoquin:'#e6dfd6'})[T.def.road];
function finish(k){k.fin=G.time;if(k.player){k.fT=0;G.done=G.P.every(o=>o.fin);const p=rank().indexOf(k)+1;flash(p===1?'¡Ganaste!':'¡Meta! '+p+'º',99,k);Snd.fx('win');if(p<=3)for(let i=0;i<70;i++)puff(k.x+rnd(9),k.y+7+rnd(3),k.z+rnd(9),{vx:rnd(2),vy:1,vz:rnd(2),g:3,l:2.6,s:.2,c:['#d52b1e','#fff','#1746a2','#ffc21a'][i%4]});
  const b=store.get('best',{}),id=T.def.id+G.diff;if(!b[id]||k.fin<b[id]){b[id]=k.fin;store.set('best',b);G.rec=true}}}

// pose: anima el modelo a partir del estado
function pose(k,dt){const m=k.m,t=G.t+k.ph,b=k.boost>0?1:0;m.root.position.set(k.x,k.y+(k.hop>0?Math.sin(k.hop/.26*Math.PI)*.55:0),k.z);
  const S=T.at(k.i),pitch=k.air?-clamp(k.vy*.03,-.3,.35):-Math.atan(S.g)*Math.cos(wrapA(k.h-S.h));m.root.rotation.set(pitch,k.h,0,'YXZ');
  m.tilt.rotation.y=-k.slip*1.15+(k.spin>0?k.spin*TAU*1.6:0);m.tilt.rotation.z+=((k.st*.06+k.dr*.07)-m.tilt.rotation.z)*Math.min(1,dt*8);m.tilt.position.y=Math.sin(t*31)*.012*(k.v>1?1:.6);
  m.wheels.forEach((w,i)=>{w.w.rotation.x+=k.v*dt/.42;if(i<2)w.rotation.y=-k.st*.42});
  m.driver.rotation.z=k.st*.13;m.head.rotation.set(b*-.12+Math.sin(t*2.1)*.03,-k.st*.42+Math.sin(t*.7)*.06,k.st*.1);if(k.pose==='win'){m.driver.position.y=.05+Math.abs(Math.sin(t*6))*.35;m.head.rotation.z=Math.sin(t*6)*.18}
  m.tail.rotation.set(Math.sin(t*3)*.03,Math.sin(t*4)*.12-k.st*.2,0);
  m.wings?.forEach((w,i)=>{const s=i?1:-1,big=k.a.id==='condor',f=(k.air||b||k.pose==='win')?Math.sin(t*16)*.5+.35:Math.sin(t*2.4)*.05+(big?-.72:-.05);w.rotation.z=s*(big?f:Math.max(0,f)*1.1);w.rotation.y=big&&f<0?s*.55:0});
  m.hat.visible=k.sh>0&&(k.sh>2||Math.sin(t*20)>0);m.hat.rotation.y=t*3;m.hat.position.y=(HEADY[k.a.id]||1.76)+(k.a.id==='flamenco'?1.15:k.a.id==='huemul'?1.3:.75)}
function fx(k){if(VW.every((v,i)=>i&&!split()||Math.hypot(k.x-v.cam.position.x,k.z-v.cam.position.z)>80))return;const c=Math.cos(k.h),s=Math.sin(k.h),L=(x,z)=>[k.x+z*s+x*c,k.z+z*c-x*s];
  if(k.boost>0)for(const x of[-.38,.38]){const[a,b]=L(x,-1.7);puff(a,k.y+.9,b,{vx:-s*6+rnd(1),vy:rnd(1),vz:-c*6+rnd(1),l:.22,s:.2,c:Math.random()<.5?'#ffb52e':'#ff5a1f'})}
  if(k.dr&&!k.air&&k.hop<=0){const q=k.ch>1.9?'#ff5fa8':k.ch>.9?'#ffb020':'#dfe7ee';for(const x of[-1,1]){const[a,b]=L(x,-1.2);puff(a,k.y+.2,b,{vx:rnd(3),vy:2+Math.random()*3,vz:rnd(3),g:14,l:.3,s:k.ch>.9?.13:.1,c:q})}}
  if(k.v>8&&!k.air&&(Math.abs(k.lat)>HW||T.def.road==='tierra'||T.def.road==='ripio')&&Math.random()<(Math.abs(k.lat)>HW?.7:.28)){const[a,b]=L(rnd(1),-1.3);puff(a,k.y+.25,b,{vx:rnd(1),vy:1.2,vz:rnd(1),l:.5,s:.13,gr:.26,c:DUST()})}}

function shots(dt){
  for(const o of G.shots){o.l-=dt;if(o.t){const g=wrapN(o.t.s-o.s);o.lat+=clamp(o.t.lat-o.lat,-1,1)*Math.min(1,dt*9)*(Math.abs(g)<40?1.6:.6)}o.s+=o.v*dt/T.ds;const p=T.pt(o.s,o.lat);o.m.position.set(p.x,p.y+(o.t?1.7:1),p.z);o.m.rotation.set(o.t?.35:Math.PI/2-.2,p.h+(o.t?Math.sin(G.t*9)*.3:0),o.t?0:G.t*16,'YXZ');if(!o.t&&o.it==='sopaipilla')o.m.rotation.set(Math.PI/2,0,G.t*14);
    if(o.t)puff(p.x,p.y+1.2,p.z,{l:.35,s:.12,c:['#d52b1e','#ffffff','#1746a2'][Math.random()*3|0]});
    for(const k of G.karts)if(k!==o.k&&o.l>0&&(k.x-p.x)**2+(k.z-p.z)**2<5&&k.y-p.y<2.2){hit(k);o.l=0;if(o.k.player)flash('¡Le diste a '+k.a.name+'!',1.5,o.k)}}
  G.shots=G.shots.filter(o=>o.l>0||(scene.remove(o.m),burst(o.m.position.x,o.m.position.y,o.m.position.z,['#ffd84a','#fff'],6,4),0));
  for(const o of G.haz){o.t-=dt;for(const k of G.karts)if(o.t<0&&!o.x0&&!k.air&&(k.x-o.x)**2+(k.z-o.z)**2<3.4&&k.inv<=0){hit(k);o.x0=1}}
  G.haz=G.haz.filter(o=>!o.x0||(scene.remove(o.m),0))}
function bump(){const K=G.karts;for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const a=K[i],b=K[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<2.5&&d>.01&&Math.abs(a.y-b.y)<1.6){const o=(2.5-d),t=b.peso/(a.peso+b.peso),nx=dx/d,nz=dz/d;a.x-=nx*o*t;a.z-=nz*o*t;b.x+=nx*o*(1-t);b.z+=nz*o*(1-t);
    if(a.boost>0&&b.boost<=0&&b.sh<=0)b.v*=.985;if((a.player||b.player)&&o>.35)Snd.fx('wall')}}}

// --- entrada ---
const keys={},tp={};const useQ=[false,false];
addEventListener('keydown',e=>{if(e.repeat){if(G.state==='race'&&/Arrow|Space/.test(e.code))e.preventDefault();return}keys[e.code]=1;
  if(G.state==='race'){if(/Arrow|Space/.test(e.code))e.preventDefault();if(/^(KeyE|ShiftLeft|KeyX)$/.test(e.code))useQ[0]=true;if(/^(ShiftRight|NumpadDecimal)$/.test(e.code))useQ[G.two?1:0]=true;if(e.code==='Enter'&&G.two&&!G.paused)e.preventDefault();if(e.code==='KeyP'||e.code==='Escape')pause(!G.paused)}
  else if(e.code==='Escape'&&!$('help').hidden)$('help').hidden=true;
  else if((G.state==='char'||G.state==='track')&&/Arrow(Left|Right)/.test(e.code)){const d=e.code==='ArrowLeft'?-1:1;G.state==='char'?turn(d):setTrack((G.ti+d+6)%6)}});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;for(const k in tp)tp[k]=0});
for(const[id,k]of[['tL','l'],['tR','r'],['tD','d'],['tD2','d'],['tB','b'],['tI','i']]){const b=$(id),f=v=>e=>{e.preventDefault();tp[k]=v;b.classList.toggle('on',!!v);if(v&&k==='i')useQ[0]=true};b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch{}f(1)(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,f(0));b.addEventListener('contextmenu',e=>e.preventDefault())}
const gpA=[0,0],gpP=[0,0];
// con dos jugadores: dos controles van a J1 y J2; un solo control va a J2
function input(pl=0){const pads=[...(navigator.getGamepads?.()||[])].filter(p=>p),g=!G.two?pads[0]:pads.length>1?pads[pl]:pl?pads[0]:null,B=i=>g?.buttons[i]?.pressed?1:0,ax=g&&Math.abs(g.axes[0])>.15?g.axes[0]:0;if(B(2)||B(4)){if(!gpA[pl])useQ[pl]=true;gpA[pl]=1}else gpA[pl]=0;if(B(9)){if(!gpP[pl])pause(true);gpP[pl]=1}else gpP[pl]=0;
  const one=!G.two,A=one||pl===0,Z=one||pl===1,K=(a,z)=>(A&&keys[a])||(Z&&keys[z])?1:0;
  const br=K('KeyS','ArrowDown')||tp.b||B(1)||B(6)?1:0,ac=K('KeyW','ArrowUp')||B(0)||B(7)||(touch&&!br)?1:0;
  return{acc:ac,brake:br,steer:clamp((K('KeyD','ArrowRight')||tp.r||B(15)?1:0)-(K('KeyA','ArrowLeft')||tp.l||B(14)?1:0)+ax,-1,1),dr:(A&&keys.Space)||(!one&&pl===1&&(keys.Enter||keys.Numpad0))||tp.d||B(5)}}

// --- simulación ---
function sim(dt){
  G.t+=dt;if(!['race'].includes(G.state))return;
  const o=rank();o.forEach((k,i)=>k.pos=i+1);
  if(G.cd>0){const a=Math.ceil(G.cd),b=Math.ceil(G.cd-dt);G.cd-=dt;for(const k of G.P){if(input(k.pl).acc&&!touch){if(k.at<0)k.at=G.cd}else k.at=-1}
    if(b!==a&&b<=3&&b>0){flash(b,.9);Snd.fx('beep')}if(b<=0){flash('¡Vamos!',1);Snd.fx('go');Snd.play(T.def.song);for(const k of G.P)if(k.at>0&&k.at<1.05)boost(k,1.1);G.karts.forEach(k=>{if(!k.player&&Math.random()<.35)boost(k,.6)})}
    G.karts.forEach(k=>pose(k,dt));return}
  G.time+=dt;for(const k of G.P){if(useQ[k.pl]&&!k.fin)use(k);useQ[k.pl]=false}
  for(const b of T.boxes)b.t-=dt;for(const b of T.flowers)b.t-=dt;
  for(const k of G.karts)step(k,k.player&&!k.fin&&!G.auto?input(k.pl):ai(k,dt),dt);
  bump();shots(dt);for(const k of G.karts){pose(k,dt);fx(k)}
  for(const k of G.P){if(k.fin)k.fT+=dt;k.wrong=Math.cos(k.h-T.at(k.i).h)<-.3&&k.v>4?k.wrong+dt:0;if(k.wrong>1&&!k.fin)flash('Vas al revés',.3,k)}
  if(G.done&&(G.fT+=dt)>3.4&&$('res').hidden)results();
}
// --- cámara ---
const V=new THREE.Vector3();
function camera(dt){layout();if(split())for(const k of G.P){sel(k.pl);aim(dt,k)}sel(0);if(!split())aim(dt,G.me)}
function aim(dt,k){if(k)k.shake=Math.max(0,k.shake-dt);let fov=60;const por=cam.aspect<1,t=G.t;
  if(G.state==='race'){
    if(k.fin){camS.h+=wrapA(k.h-camS.h)*Math.min(1,dt*4);const f=smooth(0,1.6,k.fT),a=camS.h+Math.PI*(1-f*.84),d=por?11:8;cam.position.set(k.x+Math.sin(a)*d,k.y+3.6-f*.9,k.z+Math.cos(a)*d);cam.lookAt(k.x,k.y+1.4,k.z);if(!$('res').hidden)cam.setViewOffset(innerWidth,innerHeight,por?0:innerWidth*.24,por?innerHeight*.3:0,innerWidth,innerHeight)}
    else{camS.h+=wrapA(k.h+k.slip*.35-camS.h)*Math.min(1,dt*5.5);const d=por?9.4:7.6+k.v*.02,s=Math.sin(camS.h),c=Math.cos(camS.h),g=T.at(k.i).g;camS.y+=(k.y-camS.y)*Math.min(1,dt*9);if(G.cd>0)camS.y=k.y;cam.position.set(k.x-s*d,camS.y+(por?4.6:3.7)-g*d,k.z-c*d);cam.lookAt(k.x+s*7,camS.y+1.5+g*7,k.z+c*7);
      fov=(por?74:62)+(k.boost>0?13:0)+k.v*.1;if(k.shake>0&&!calm){const q=k.shake*.35;cam.position.x+=rnd(q);cam.position.y+=rnd(q);cam.rotation.z+=rnd(q*.05)}}}
  else if(G.state==='char'||G.state==='podium'){const p=T.pt(G.state==='podium'?-7:-7),a=p.h+.5+(G.state==='podium'?Math.sin(t*.3)*.25-.5:0),d=G.state==='podium'?(por?22:16.5):(por?13:7.6);V.set(p.x,p.y+(G.state==='podium'?2.6:1.35),p.z);cam.position.set(p.x+Math.sin(a)*d,p.y+(G.state==='podium'?4.6:2.6),p.z+Math.cos(a)*d);cam.lookAt(V);
    if(G.state==='podium'){if(!$('res').hidden)cam.setViewOffset(innerWidth,innerHeight,por?0:innerWidth*.2,por?innerHeight*.3:0,innerWidth,innerHeight)}else cam.setViewOffset(innerWidth,innerHeight,por?0:-innerWidth*.06,por?-innerHeight*.06:innerHeight*.06,innerWidth,innerHeight);fov=48}
  else{const s=(t*5.2+T.N*.93)%T.N,p=T.pt(s,Math.sin(t*.12)*5),q=T.pt(s+26,0);cam.position.set(p.x,p.y+8+Math.sin(t*.2)*2.5,p.z);cam.lookAt(q.x,q.y+6.5,q.z);if(G.state==='title')camS.f=66;fov=66}
  if(!(['char','podium'].includes(G.state)||(G.state==='race'&&!$('res').hidden))||($('res').hidden&&G.state!=='char'))cam.view?.enabled&&cam.clearViewOffset();
  camS.f+=(fov-camS.f)*Math.min(1,dt*5);if(Math.abs(cam.fov-camS.f)>.02){cam.fov=camS.f;cam.updateProjectionMatrix()}}

// --- interfaz ---
// cada jugador tiene su propio marcador
const HV=[...document.querySelectorAll('.hv')].map(e=>({t:0,k:'',$:n=>e.querySelector('.h-'+n)}));
function flash(s,t=1.5,k){if(!k)return G.P.forEach(p=>flash(s,t,p));const v=HV[k.pl],m=v.$('msg');s=String(s);if(m.textContent!==s){m.textContent=s;m.className='h-msg big'+(s.length>8?' sm':'');void m.offsetWidth;m.classList.add('pop')}v.t=t}
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
let mx=$('mini').getContext('2d');
function hud(dt){for(const k of G.P){const v=HV[k.pl],$=v.$;if((v.t-=dt)<0&&$('msg').textContent)$('msg').textContent='';const l=clamp(Math.floor(k.prog/T.N)+1,1,LAPS);
  $('lap').innerHTML='<b>Vuelta '+l+'/'+LAPS+'</b><br>'+fmt(k.fin||G.time);const kh=Math.round(Math.abs(k.v)*3.6);if(kh!==v.kh){v.kh=kh;$('spd').textContent=kh+' km/h'}const ro=k.roll>0?Object.keys(ITEMS)[Math.floor(G.t*14)%6]:k.item,key=[k.pos,ro,k.roll>0,k.co].join();
  if(key!==v.k){v.k=key;$('pos').innerHTML=k.pos+'<small>º</small>';$('slot').innerHTML=ro?'<img alt="" src="'+TH[ro]+'">'+(k.roll>0?'':'<span>'+ITEMS[ro].name+'</span>'):'';$('fl').innerHTML='<img alt="Copihues" src="'+TH.copihue+'">'+k.co}}
  mx.clearRect(0,0,340,340);mx.lineJoin='round';mx.strokeStyle='rgba(20,33,61,.8)';mx.lineWidth=24;mx.stroke(mp.p);mx.strokeStyle='#fffdf6';mx.lineWidth=14;mx.stroke(mp.p);const s=T.S[0],[sx,sz]=mp.f(s.x,s.z);mx.fillStyle='#d52b1e';mx.fillRect(sx-9,sz-9,18,18);
  for(const q of[...G.karts].sort((a,b)=>a.player-b.player)){const[x,z]=mp.f(q.x,q.z);mx.beginPath();mx.arc(x,z,q.player?16:10,0,TAU);mx.fillStyle=q.a.kart;mx.fill();mx.lineWidth=q.player?6:3;mx.strokeStyle=q.player?JC[q.pl]:'#14213d';mx.stroke()}}
const SC=['title','char','track','intro'];
function go(s){G.state=s;SC.forEach(x=>$(x).hidden=x!==s);$('hud').hidden=s!=='race';$('touch').hidden=!(s==='race'&&touch);$('bPause').hidden=s!=='race';$('bFull').hidden=s==='race';$('res').hidden=$('pause').hidden=true;G.paused=false;document.body.classList.toggle('touch',touch);if(s!=='race')Snd.engine(0,0,0)}
function title(){clearRace();Snd.play(TRACKS[4].song);go('title')}
const JC=['#ffc21a','#5fd0ff'];
// G.pk: qué jugador está eligiendo
const cur=()=>G.pk?G.ch2:G.ch;
function turn(d){let i=cur();do i=(i+d+8)%8;while(G.pk&&i===G.ch);setChar(i)}
function choose(p){G.pk=p;[...$('pick').children].forEach((b,j)=>b.disabled=!!p&&j===G.ch);$('cT').textContent=G.two?'Jugador '+(p+1)+', elige tu corredor':'Elige tu corredor';if(p&&G.ch2===G.ch)turn(1);else setChar(cur())}
let show;function setChar(i){if(G.pk){G.ch2=i;store.set('ch2',i)}else{G.ch=i;store.set('ch',i)}clearRace();const a=ANIMALS[i];show=mkKart(i,true);place(show,-7,0);show.pos=1;G.karts=[show];G.me=show;show.pose='';show.hop=.26;pose(show,.016);
  $('cinfo').innerHTML='<b class="big">'+a.name+'</b><b>'+a.sp+'</b><p>'+a.fact+'</p>'+[['Velocidad',a.vel],['Aceleración',a.ace],['Manejo',a.man],['Peso',a.peso]].map(([n,v])=>'<div class="st">'+n+'<i style="--v:'+v+'"></i></div>').join('');[...$('pick').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
function busy(txt,f){$('lmsg').textContent=txt;$('load').hidden=false;setTimeout(()=>{f();$('load').hidden=true},60)}
function setTrack(i){[...$('tk').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));if(i!==G.ti)busy('Viajando a '+TRACKS[i].region,()=>loadTrack(i))}
function intro(){const d=T.def;clearRace();$('iR').textContent=(G.mode==='tour'?'Etapa '+(G.leg+1)+' de 6 · ':'')+d.region;$('iN').textContent=d.name;const b=store.get('best',{})[d.id+G.diff];$('iF').textContent=d.fact+(b?' Tu mejor tiempo: '+fmt(b)+'.':'');
  const W=[[30,4],[33,30],[31,55],[27,80],[25,105],[22,130],[19,155],[27,180]],y=v=>4+(-v.lat-17.5)/38.5*180,rn=d.id==='rapanui',Y=y(d),f=clamp(Y/27,0,6.99),q=Math.floor(f),X=rn?7:lerp(W[q][0],W[q+1][0],f-q)+4;
  $('map').innerHTML='<path d="M'+W.map(p=>p.join(' ')).join('L')+'L36 186L30 155L33 130L34 105L37 80L41 55L42 30L38 4Z" fill="#1746a2" stroke="#1746a2" stroke-width="4" stroke-linejoin="round"/>'+(rn?'<path d="M2 '+(Y+5)+'l5-8 6 8z" fill="#1746a2"/>':'')+'<circle cx="'+X+'" cy="'+Y+'" r="7" fill="#d52b1e" stroke="#fffdf6" stroke-width="3"/>';go('intro')}
function race(){Snd.init();Snd.play(null);grid();HV.forEach(v=>{v.t=0;v.k='';v.$('msg').textContent=''});useQ.fill(false);go('race');camera(1)}
function pause(v){if(G.state!=='race'||G.done||(G.paused===v))return;G.paused=v;$('pause').hidden=!v;Snd.engine(0,0,0);if(v)$('bRes').focus();else document.activeElement?.blur()}
function table(L,f){$('rB').innerHTML=L.map((k,i)=>'<tr'+(hum(k.i)?' class="me'+(jn(k.i)>1?' j2':'')+'"':'')+'><td>'+(i+1)+'</td><td><img alt="" style="background:'+ANIMALS[k.i].kart+'" src="'+TH[ANIMALS[k.i].id]+'"></td><td class="n">'+ANIMALS[k.i].name+(G.two&&hum(k.i)?' (J'+jn(k.i)+')':'')+'</td>'+f(k,i)+'</tr>').join('')}
function results(){const o=rank();G.me=o.find(k=>k.player);VW[0].s.h=G.me.h;const last=G.time;let ex=0;const L=o.map(k=>{let t=k.fin;if(!t){t=Math.max(last+(ex+=.35),last+(LAPS*T.N-k.prog)*T.ds/(k.maxV*.93));ex=t-last}return{i:ANIMALS.indexOf(k.a),t}});
  if(G.mode==='tour')L.forEach((k,i)=>{G.pts[k.i]=(G.pts[k.i]||0)+PTS[i]});G.last=L;$('rT').textContent=T.def.name+(G.rec?' · ¡Récord!':'');table(L,(k,i)=>'<td>'+fmt(k.t)+'</td>'+(G.mode==='tour'?'<td>+'+PTS[i]+' = '+G.pts[k.i]+'</td>':''));
  $('bAgain').hidden=G.mode==='tour';$('bNext').textContent=G.mode==='tour'?(G.leg<5?'Siguiente etapa':'Al podio'):'Otra pista';$('res').hidden=false;$('hud').hidden=true;$('touch').hidden=true;$('bPause').hidden=true}
function podium(){const L=Object.keys(G.pts).map(i=>({i:+i,p:G.pts[i]})).sort((a,b)=>b.p-a.p||(hum(b.i)-hum(a.i)));clearRace();go('podium');G.karts=L.slice(0,3).map((q,n)=>{const k=mkKart(q.i,false),lat=[0,4,-4][n];place(k,-7,lat);const H=[2.1,1.3,.7][n],b=new Mk().box(['#ffc21a','#e6e9ef','#d98a4e'][n],3.7,H,4,0,H/2,0).box('#ffffff',3.8,.16,4.1,0,H,0).mesh();b.position.set(k.x,k.y,k.z);b.rotation.y=k.h;scene.add(b);G.haz.push({m:b,pod:1});k.y+=H+.1;k.pose='win';return k});G.me=G.karts[0];
  const w=L.findIndex(k=>hum(k.i)),p=w+1;$('rT').textContent=G.two?(p===1?'¡Jugador '+jn(L[w].i)+' gana la Travesía!':'Jugador '+jn(L[w].i)+' gana el duelo: '+p+'º'):p===1?'¡Ganaste la Travesía!':p<=3?'¡Al podio! '+p+'º lugar':'Terminaste '+p+'º';table(L,k=>'<td>'+k.p+' puntos</td>');$('bAgain').hidden=true;$('bNext').textContent='Volver al inicio';$('hud').hidden=true;$('res').hidden=false;Snd.engine(0,0,0);Snd.fx('win')}
function wire(){
  $('diff').innerHTML=DIFF.map(d=>'<button>'+d.n+'</button>').join('');const sd=i=>{G.diff=i;store.set('diff',i);[...$('diff').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))};[...$('diff').children].forEach((b,i)=>b.onclick=()=>sd(i));sd(clamp(G.diff,0,2));G.ch=clamp(G.ch,0,7);G.ch2=clamp(G.ch2,0,7);const sp=v=>{G.two=v;store.set('two',v);[...$('np').children].forEach((b,j)=>b.setAttribute('aria-pressed',!!j===v))};[...$('np').children].forEach((b,j)=>b.onclick=()=>sp(!!j));sp(!!G.two);$('np').hidden=touch;
  $('pick').innerHTML=ANIMALS.map(a=>'<button aria-label="'+a.sp+'" style="--c:'+a.kart+'"><img alt="" src="'+TH[a.id]+'"></button>').join('');[...$('pick').children].forEach((b,i)=>b.onclick=()=>{Snd.fx('click');setChar(i)});
  $('tk').innerHTML=TRACKS.map(d=>'<button style="--a:'+d.sky[0]+';--b:'+d.sky[1]+';--d:'+d.color(4,.1,.5)+'"><svg viewBox="-250 -250 500 500" aria-hidden="true"><path d="'+(()=>{const t=Object.create(Track.prototype);t.def=d;t.path();return'M'+t.S.filter((_,i)=>i%8===0).map(s=>(s.x|0)+' '+(s.z|0)).join('L')+'Z'})()+'"/></svg><span>'+d.name+'<small>'+d.region+'</small></span></button>').join('');[...$('tk').children].forEach((b,i)=>b.onclick=()=>{Snd.fx('click');setTrack(i)});
  $('its').innerHTML=Object.entries(ITEMS).map(([k,v])=>'<div><img alt="" src="'+TH[k]+'"><span><b>'+v.name+'</b>'+v.d+'</span></div>').join('');
  const start=m=>{G.mode=m;Snd.init();Snd.play(TRACKS[1].song);Snd.fx('click');go('char');choose(0)};$('bTour').onclick=()=>start('tour');$('bFree').onclick=()=>start('free');
  $('bHelp').onclick=()=>{Snd.init();$('help').hidden=false;$('bHelpX').focus()};$('bHelpX').onclick=()=>$('help').hidden=true;
  $('bChar').onclick=()=>{Snd.fx('click');if(G.two&&!G.pk)return choose(1);if(G.mode==='tour'){G.leg=0;G.pts={};busy('Viajando a '+TRACKS[0].region,()=>{loadTrack(0);intro()})}else{clearRace();go('track');setTrack(G.ti)}};
  document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{Snd.fx('click');if(G.state==='track'){go('char');choose(G.two?1:0)}else if(G.pk)choose(0);else title()});
  $('bTrack').onclick=intro;$('bGo').onclick=()=>{$('bGo').blur();race()};
  $('bRes').onclick=()=>pause(false);$('bRe').onclick=race;$('bQuit').onclick=title;$('bPause').onclick=()=>pause(true);$('bAgain').onclick=race;
  // una doble activación no debe saltarse la etapa ni el podio
  let tn=0;$('bNext').onclick=e=>{if($('res').hidden||!$('load').hidden||e.timeStamp-tn<700)return;tn=e.timeStamp;if(G.state==='podium')return title();if(G.mode==='free'){clearRace();go('track');Snd.play(TRACKS[1].song);return setTrack(G.ti)}if(G.leg<5){G.leg++;busy('Viajando a '+TRACKS[G.leg].region,()=>{loadTrack(G.leg);intro()})}else podium()};
  const si=on=>$('bSnd').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z"/>'+(on?'<path d="M16 8q3 4 0 8M19 5q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>':'<path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>')+'</svg>';si(true);$('bSnd').onclick=()=>{Snd.init();si(Snd.toggle());$('bSnd').blur()};
  $('bFull').onclick=()=>{const d=document;(d.fullscreenElement?d.exitFullscreen?.():d.documentElement.requestFullscreen?.())?.catch?.(()=>{})};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(true);Snd.ctx?.suspend?.()}else Snd.ctx?.resume?.().catch(()=>{})})}

// --- bucle ---
let lt=0,acc=0,slow=0;const H=1/60;
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.1,(n-lt)/1000||0);lt=n;if(G.manual)return;
  if(!G.paused){acc+=dt;let c=0;while(acc>=H&&c++<6){sim(H);acc-=H}if(c>=6)acc=0;if(G.state==='char'||G.state==='podium')G.karts.forEach(k=>{k.hop=Math.max(0,k.hop-dt);pose(k,dt)});parts(dt);camera(dt)}
  // baja la resolución si el equipo no da abasto
  if(dt>.03&&dt<.1)slow++;else slow=Math.max(0,slow-1.5);if(slow>70&&pr>.8){pr=Math.max(.75,pr*.8);R.setPixelRatio(pr);size();slow=0}
  draw(dt)}
function draw(dt){
  if(G.state==='race'){hud(G.paused?0:dt);if(!G.paused){const k=G.P.reduce((a,b)=>!b.fin&&(a.fin||b.v>a.v)?b:a);Snd.engine(Math.abs(k.v),k.boost>0,!k.fin)}}if(!G.paused)Snd.tick();
  const sp=split();R.setScissorTest(!!sp);
  if(sp)for(const k of G.P){sel(k.pl);view(k)}
  sel(0);if(!sp)view(G.me&&G.karts.length?G.me:null)}
function view(k){const r=VW[cam===VW[1].cam?1:0].r,W=innerWidth,Q=innerHeight,b=[r[0]*W,(1-r[1]-r[3])*Q,r[2]*W,r[3]*Q];R.setViewport(...b);R.setScissor(...b);T.tick(G.t,cam.position);if(k)T.light(k.x+Math.sin(k.h)*25,k.y,k.z+Math.cos(k.h)*25);else{cam.getWorldDirection(V);T.light(cam.position.x+V.x*45,cam.position.y,cam.position.z+V.z*45)}
  if(G.state==='race')for(const q of G.karts)q.m.root.visible=q===k||(q.x-cam.position.x)**2+(q.z-cam.position.z)**2>22;R.render(scene,cam)}
(document.fonts?Promise.race([document.fonts.load('40px "Bowlby One"'),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).catch(()=>{}).then(()=>setTimeout(()=>{thumbs();loadTrack(4);wire();title();$('load').hidden=true;requestAnimationFrame(frame)},30));
window.CAF={G,sim,camera,parts,draw,loadTrack,race,intro,go,setChar,results,podium,rank,use,get T(){return T},R,get cam(){return cam}};
}

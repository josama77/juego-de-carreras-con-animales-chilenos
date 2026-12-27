// Vuelo, combate, misiones y menús
{
const DIF=[{n:'Tranqui',d:.5,a:.55},{n:'Al tiro',d:1,a:.8},{n:'A lo Top Gun',d:1.5,a:1}];
const G=window.__G={state:'load',mode:'mision',ri:3,plane:store.get('plane','condor'),dif:store.get('dif',0),tod:'',inv:store.get('inv',false),got:store.get('got',{}),best:store.get('best',{}),t:0,foes:[],ms:[],lives:3,safe:{t:0,b:0,l:0,r:0},ground:[],
  targets(){return this.foes.concat(this.ground)}};
const canvas=$('c');let R;try{R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false})}catch(e){}
if(!R||!R.capabilities.isWebGL2){$('lmsg').textContent='Este juego necesita WebGL 2. Prueba con una versión reciente de Chrome, Safari o Firefox.';return_()}
function return_(){throw new Error('WebGL2 no disponible')}
R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.info.autoReset=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,2.5,46000);
const sun=new THREE.DirectionalLight('#fff',1),hemi=new THREE.HemisphereLight('#fff','#554',1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:10,far:220});sun.shadow.bias=-.0012;sun.shadow.normalBias=.12;scene.add(sun,sun.target,hemi);
let q=store.get('q',TOUCH?.8:1),qa=1;
function size(){const d=Math.min(devicePixelRatio||1,TOUCH?2:1.75),k=q*qa;R.setPixelRatio(1);R.setSize(innerWidth*d*k|0,innerHeight*d*k|0,false);Post.size(innerWidth*d*k,innerHeight*d*k);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();Hud.size();const s=getComputedStyle($('probe'));G.safe={t:parseFloat(s.paddingTop)||0,r:parseFloat(s.paddingRight)||0,b:parseFloat(s.paddingBottom)||0,l:parseFloat(s.paddingLeft)||0}}

// ---------- naves ----------
class Craft{
  constructor(k,o={}){const m=makePlane(k);this.m=m;this.D=m.D;this.k=k;this.pos=V3();this.vel=V3();this.fwd=V3(0,0,-1);this.yaw=this.pitch=this.bank=0;this.spin=0;this.spd=170;this.hp=this.max=o.hp||m.D.hp;this.name=o.name||m.D.n;this.r=(m.D.sc*9)*(o.big||1);this.foe=!!o.foe;this.sm=0;this.cool=1+Math.random()*2;this.mc=6+Math.random()*8;this.ph=Math.random()*9;this.boost=0;this.yr=0;this.o=o;
    this.rb=[FX.ribbon(this.foe?'#e9dcff':'#ffffff',.55),FX.ribbon(this.foe?'#e9dcff':'#ffffff',.55)];this.rt=0;scene.add(m.root)}
  place(x,y,z,yaw){this.pos.set(x,y,z);this.yaw=yaw;this.pitch=this.bank=0;this.sync(0)}
  dir(){const c=Math.cos(this.pitch);return this.fwd.set(-Math.sin(this.yaw)*c,Math.sin(this.pitch),-Math.cos(this.yaw)*c)}
  move(dt){this.dir();this.vel.copy(this.fwd).multiplyScalar(this.spd);if(this.side)this.vel.addScaledVector(_v.set(Math.cos(this.yaw),0,-Math.sin(this.yaw)),this.side);this.pos.addScaledVector(this.vel,dt)}
  sync(dt){const r=this.m.root;r.position.copy(this.pos);r.rotation.set(this.pitch+(this.aoa||0),this.yaw+(this.slip||0),this.bank+this.spin,'YXZ');this.m.fm.uniforms.uP.value=damp(this.m.fm.uniforms.uP.value,this.boost?1:.22,6,dt);this.sw=damp(this.sw??0,smooth(185,285,this.spd),3,dt);this.m.sweep(this.sw);
    if(dt){this.rt-=dt;if(this.rt<=0){this.rt=.035;r.updateMatrixWorld();const a=clamp(Math.abs(this.yr)*1.1+Math.abs(this.pr||0)*.7-.35+(this.spd>270?.25:0)+(this.pos.y>1900?.3:0),0,.75);this.rb.forEach((b,i)=>b.add(_v.copy(this.m.tips[i]).applyMatrix4(r.children[0].parent.matrixWorld),a))}}
    if(this.hp<this.max*.4&&this.hp>0&&dt&&(this.sm-=dt)<0){this.sm=.05;FX.puff(this.pos.x,this.pos.y,this.pos.z,{l:1.6,s:3,g:9,c:C_SM,a:.55})}}
  gone(){scene.remove(this.m.root);this.m.fm.dispose();this.m.root.traverse(o=>{if(o.geometry?.type==='CircleGeometry'){o.geometry.dispose();o.material.dispose()}});this.rb.forEach(b=>FX.dropRibbon(b))}
}
// vuelo hacia una dirección deseada, esquivando el terreno
function steer(c,to,dt,rate=1){let yaw=Math.atan2(-to.x,-to.z),pit=Math.atan2(to.y,hyp(to.x,to.z));
  let need=-9;for(const t of[.8,1.7,2.8]){const x=c.pos.x+c.vel.x*t,z=c.pos.z+c.vel.z*t,g=World.G(x,z)+(c.clear||110),a=Math.atan2(g-c.pos.y,c.spd*t);if(g>c.pos.y+c.vel.y*t)need=Math.max(need,a+.18)}
  if(need>-9){pit=Math.max(pit,Math.min(1.1,need));if(need>.75){const L=World.G(c.pos.x-Math.cos(c.yaw)*600-Math.sin(c.yaw)*500,c.pos.z+Math.sin(c.yaw)*600-Math.cos(c.yaw)*500),Q=World.G(c.pos.x+Math.cos(c.yaw)*600-Math.sin(c.yaw)*500,c.pos.z-Math.sin(c.yaw)*600-Math.cos(c.yaw)*500);yaw=c.yaw+(L<Q?1:-1)}}
  const e=wrapA(yaw-c.yaw),T=c.D.turn*rate,yr=clamp(e*2.2,-T,T);c.yr=damp(c.yr,yr,3.2,dt);c.yaw=wrapA(c.yaw+c.yr*dt);c.pr=clamp((pit-c.pitch)*2.4,-T*(need>-9?1.5:.9),T*(need>-9?1.5:.9));c.pitch=clamp(c.pitch+c.pr*dt,-1.2,1.2);c.bank=damp(c.bank,clamp(c.yr*1.5,-1.35,1.35),4,dt);
  const g=World.G(c.pos.x,c.pos.z)+14;if(c.pos.y<g){c.pos.y=g;c.pitch=Math.max(c.pitch,.25)}if(c.pos.y>3700)c.pitch=Math.min(c.pitch,-.1);return Math.abs(e)+Math.abs(pit-c.pitch)}
function gun(c,dir,spread,dmg){c.bar=-(c.bar||1);const o=_v.copy(c.pos).addScaledVector(c.fwd,12).add(_v2.set(Math.cos(c.yaw),-.1,-Math.sin(c.yaw)).multiplyScalar(c.bar*1.8));const v=V3().copy(dir).multiplyScalar(1550);v.x+=rnd(1550*spread);v.y+=rnd(1550*spread);v.z+=rnd(1550*spread);v.addScaledVector(c.vel,.6);
  const t=FX.tracer(o,v,{l:.95,f:c,d:dmg,c:c.foe?C_TE:C_TR});t.hit=bullet}
function bullet(t,dt){const a=t.p,L=t.f.foe?[G.me,G.wing]:G.targets();for(const e of L){if(!e||e.dead||e.spin&&e===G.me)continue;const st=t.v.length()*dt,rel=_v.copy(e.pos).sub(a),dir=_v2.copy(t.v).normalize(),k=clamp(rel.dot(dir),-st,0),d2=rel.addScaledVector(dir,-k).lengthSq(),r=t.f===G.me?e.r*1.25:e.r*.62;
    if(d2<r*r){t.l=0;hurt(e,t.d*(e===G.wing?.15:1),t.f);FX.puff(a.x,a.y,a.z,{l:.16,s:4,g:20,c:C_F2,a:1,e:1});return}}
  if(a.y<World.G(a.x,a.z)){t.l=0;const w=World.H(a.x,a.z)<0;FX.puff(a.x,a.y+2,a.z,{l:.5,s:3,g:14,vy:20,c:w?WHITE:C_DU,a:.5})}}
const C_DU=new THREE.Color('#9a7a58');
function hurt(e,d,by){if(e.dead||e.inv>0||(e===G.me&&G.state!=='play'))return;e.hp-=d;if(by===G.me){G.hitT=.12;Snd.fx('hit',.8);e.byMe=1}
  if(e===G.me){G.hurtT=1;shake(Math.min(1,d/22));Snd.fx('hurt')}if(e.hp<=0)die(e,by)}
function die(e,by){if(e.dead)return;e.dead=true;e.hp=0;const d=e.pos.distanceTo(cam.position);FX.boom(e.pos,e.big||1,e.vel);Snd.fx('boom',clamp(1.25-d/3200,.12,1));shake(clamp(1-d/500));if(d<900)flash(.12);
  if(e===G.me){G.lives--;G.dieT=2.6;G.lock=0;say(pick(DLG.fall));return}if(e===G.wing){e.back=14;e.m.root.visible=false;return}
  if(e.gone)e.gone();if(e.onDie)e.onDie();G.foes=G.foes.filter(x=>x!==e);G.ground=G.ground.filter(x=>x!==e);if(G.tgt===e){G.tgt=null;G.lock=0}
  if(by===G.me||e.byMe){G.kills++;G.score+=e.pts||100;pop(`+${e.pts||100}`,e.name);if(Math.random()<.45)say(pick(DLG.kill))}else G.score+=30;
  if(G.last?.())G.slow=1.5}

// ---------- misiles y bengalas ----------
const MG=(()=>{const m=new Mk();m.cyl('#f0f0ec',.3,.3,3.6,0,0,0,Math.PI/2,0,0,8).cyl('#c9241c',0,.3,.9,0,0,-2.2,-Math.PI/2,0,0,8);for(const a of[0,Math.PI/2])m.box('#c9c9c4',1.9,.06,.7,0,0,1.4,0,0,a);return m.geo()})();
function missile(f,t,o={}){const m={f,t,mine:!f.foe,pos:V3().copy(f.pos).addScaledVector(_v.set(0,-1,0),3),v:V3().copy(f.vel||_v.set(0,60,0)),sp:Math.max(200,(f.spd||60)+30),l:o.l||6.5,d:o.d||70,turn:o.turn||2.7,top:o.top||620,e:0};m.dir=V3().copy(o.dir||f.fwd);m.o=new THREE.Mesh(MG,MAT.flat);m.o.scale.setScalar(1.6);scene.add(m.o);m.rb=FX.ribbon(m.mine?'#ffffff':'#e8c8ff',1.3,60);G.ms.push(m);Snd.fx('mis',clamp(1.2-f.pos.distanceTo(cam.position)/1600));return m}
function missiles(dt){for(const m of[...G.ms]){m.l-=dt;m.sp=Math.min(m.top,m.sp+520*dt);let end=m.l<=0;
    if(m.t&&!m.t.dead){const d=m.t.pos.distanceTo(m.pos),lead=_v.copy(m.t.pos).addScaledVector(m.t.vel||_v2.set(0,0,0),clamp(d/m.sp,0,1.4)*.85).sub(m.pos).normalize(),ang=m.dir.angleTo(lead);if(!m.lost){const k=Math.min(1,m.turn*dt/Math.max(ang,1e-3));m.dir.lerp(lead,k).normalize();if(ang>1.9&&!m.mine)m.lost=true}
      if(m.t===G.me&&d<300&&m.t.spin)m.lost=true;if(d<(m.mine?m.t.r+14:15)){if(!m.lost||m.mine)hurt(m.t,m.d,m.f);FX.boom(m.pos,.6);Snd.fx('boom',clamp(1-d/2500,.2,.6));end=true}}
    else if(!m.lost&&m.mine){m.lost=true}
    m.pos.addScaledVector(m.dir,m.sp*dt);if(m.pos.y<World.G(m.pos.x,m.pos.z)){FX.boom(m.pos,.8);end=true}
    m.o.position.copy(m.pos);m.o.lookAt(_v.copy(m.pos).sub(m.dir));m.e-=dt;if(m.e<=0){m.e=.03;m.rb.add(m.pos,.75);FX.puff(m.pos.x,m.pos.y,m.pos.z,{l:.13,s:2.6,g:4,c:C_F1,a:1,e:1,in:.01});if(!TOUCH)FX.puff(m.pos.x,m.pos.y,m.pos.z,{l:1.3,s:1.8,g:4,c:C_MS,a:.35})}
    if(end){scene.remove(m.o);m.rb.fade=1;const r=m.rb;setTimeout(()=>FX.dropRibbon(r),900);G.ms.splice(G.ms.indexOf(m),1)}}}
function fire2(){const P=G.me;if(G.state!=='play'||!P||P.dead||G.mode!=='mision'||G.mis<1||P.imm)return;const t=G.lock>=1?G.tgt:null;G.mis--;missile(P,t,{turn:3.3,d:80,top:700});G.lockCd=.5}
function flare(){const P=G.me;if(G.state!=='play'||!P||P.dead||G.flares<1)return;G.flares--;Snd.fx('flare');for(let i=0;i<16;i++){const s=i%2?1:-1;FX.puff(P.pos.x,P.pos.y,P.pos.z,{vx:P.vel.x*.6+Math.cos(P.yaw)*s*(30+i*5)+rnd(12),vy:-10+rnd(26),vz:P.vel.z*.6-Math.sin(P.yaw)*s*(30+i*5)+rnd(12),l:1.5+Math.random(),s:2.6,g:.6,gy:26,c:C_F2,a:1,e:1})}
  for(const m of G.ms)if(m.t===P&&m.pos.distanceTo(P.pos)<1500)m.lost=true}
function roll(s){const P=G.me;if(G.state!=='play'||!P||P.dead||P.rl||P.imm)return;P.rl={s,t:0};Snd.fx('roll')}
function imm(){const P=G.me;if(G.state!=='play'||!P||P.dead||P.rl||P.imm)return;P.imm={t:0,p0:P.pitch,y0:P.yaw};Snd.fx('roll')}

// ---------- jugador ----------
const K={},IN={x:0,y:0,b:0,r:0,g:0};G.IN=IN;
function input(dt){let x=0,y=0;const kx=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),ky=(K.ArrowUp||K.KeyW?1:0)-(K.ArrowDown||K.KeyS?1:0);if(kx||ky)G.useMouse=false;x=kx;y=ky;
  IN.b=K.ShiftLeft||K.ShiftRight||T_.boost?1:0;IN.r=K.KeyZ||K.ControlLeft||T_.brake?1:0;IN.g=K.Space||T_.gun||(G.useMouse&&G.md)?1:0;
  if(G.stick){x=G.stick.x;y=-G.stick.y}else if(G.useMouse&&G.mouse&&!kx&&!ky){const s=Math.min(innerWidth,innerHeight)*.4,dz=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.06);x=clamp(dz((G.mouse.x-innerWidth/2)/s),-1,1);y=clamp(dz(-(G.mouse.y-innerHeight/2)/s),-1,1)}
  const gp=navigator.getGamepads?.()[0];if(gp?.connected){const d=v=>Math.abs(v)<.14?0:v,ax=d(gp.axes[0]||0),ay=d(gp.axes[1]||0),B=i=>gp.buttons[i]?.pressed;if(ax||ay){x=ax;y=-ay}if(B(7)||B(0))IN.g=1;if(B(1)||B(5))IN.b=1;if(B(6))IN.r=1;const pr=i=>{const n=B(i),o=G['gp'+i];G['gp'+i]=n;return n&&!o};if(pr(2))fire2();if(pr(3))flare();if(pr(4))roll(-1);if(pr(12))imm();if(pr(9))pause()}
  if(G.inv)y=-y;const k=kx||ky?5:9;IN.x=damp(IN.x,x,k,dt);IN.y=damp(IN.y,y,k,dt)}
function player(dt){const P=G.me,T=P.D.turn;if(P.dead)return;P.inv=Math.max(0,(P.inv||0)-dt);
  const base=182*P.D.spd,tg=IN.r?112:IN.b&&G.fuel>0?330*P.D.spd:base;P.boost=IN.b&&G.fuel>0&&!IN.r;if(P.boost&&!P.wb&&P.spd>250){P.wb=1;Snd.fx('sonic',.5);for(let i=0;i<20;i++){const a=i/20*TAU;FX.puff(P.pos.x+Math.cos(P.yaw)*Math.cos(a)*9,P.pos.y+Math.sin(a)*9,P.pos.z-Math.sin(P.yaw)*Math.cos(a)*9,{vx:P.vel.x*.8,vy:Math.sin(a)*22,vz:P.vel.z*.8,l:.45,s:5,g:16,c:WHITE,a:.35})}}if(!P.boost)P.wb=0;
  G.fuel=clamp(G.fuel+(P.boost?-dt/7:dt/5),0,1);P.spd=damp(P.spd,tg-Math.sin(P.pitch)*26,1.5,dt);
  if(P.imm){const I=P.imm;I.t+=dt/1.55;const s=smooth(0,1,Math.min(1,I.t));P.pr=1.6;if(I.t<1){P.pitch=lerp(I.p0,Math.PI-.05,s);P.bank=damp(P.bank,0,8,dt)}else{P.yaw=wrapA(P.yaw+Math.PI);P.pitch=.05;P.bank=Math.PI;P.imm=null;P.unr=1}}
  else{P.yr=-IN.x*T*(IN.r?1.28:1)*.92;P.yaw=wrapA(P.yaw+P.yr*dt);P.pr=IN.y*T*(IN.r?1.2:1);P.pitch=clamp(P.pitch+P.pr*dt,-1.25,1.25);if(Math.abs(IN.y)<.08)P.pitch=damp(P.pitch,0,Math.abs(IN.x)>.2?.5:.28,dt);const bt=-IN.x*1.28;P.bank=damp(P.bank,bt,P.unr?5:5.5,dt);if(P.unr&&Math.abs(P.bank)<1.3)P.unr=0;P.aoa=damp(P.aoa||0,IN.y*.09+Math.abs(IN.x)*.06,4,dt);P.slip=damp(P.slip||0,-IN.x*.07,4,dt)}
  P.side=0;if(P.rl){const r=P.rl;r.t+=dt/.85;if(r.t>=1){P.rl=null;P.spin=0}else{P.spin=-r.s*TAU*smooth(0,1,r.t);P.side=r.s*170*Math.sin(r.t*Math.PI)}}
  if(P.pos.y>3500)P.pitch=Math.min(P.pitch,damp(P.pitch,-.2,2,dt));
  const lim=HW-500;if(Math.max(Math.abs(P.pos.x),Math.abs(P.pos.z))>lim-1000){G.out=1;if(Math.max(Math.abs(P.pos.x),Math.abs(P.pos.z))>lim){const e=wrapA(Math.atan2(P.pos.x,P.pos.z)-P.yaw);P.yaw+=clamp(e*2,-1.5,1.5)*dt;P.bank=damp(P.bank,clamp(e*2,-1.2,1.2),4,dt)}}else G.out=0;
  P.move(dt);const g=World.G(P.pos.x,P.pos.z),agl=P.pos.y-g;P.agl=agl;
  if(agl<7){const nx=World.G(P.pos.x+P.fwd.x*60,P.pos.z+P.fwd.z*60)-g;P.pos.y=g+9;const hard=nx>45||P.pitch<-.5;if(G.mode==='paseo'){P.pitch=Math.max(.3,Math.atan2(nx,60)+.2);P.imm=null;shake(.5)}else if(hard&&!(P.inv>0)){P.pos.y=g+12;hurt(P,999)}else{hurt(P,16);P.inv=.8;P.pitch=Math.max(.28,Math.atan2(nx,60)+.15);P.imm=null}if(P.dead)return}
  // rocío sobre el agua y polvo sobre la tierra
  if(agl<34&&(P.dt=(P.dt||0)-dt)<0){P.dt=.03;const w=World.H(P.pos.x,P.pos.z)<0;for(const s of[-1,1])FX.puff(P.pos.x-P.fwd.x*16+Math.cos(P.yaw)*s*6,g+2,P.pos.z-P.fwd.z*16-Math.sin(P.yaw)*s*6,{vx:Math.cos(P.yaw)*s*16,vy:9+Math.random()*12,vz:-Math.sin(P.yaw)*s*16,l:.9,s:3,g:15,gy:12,c:w?WHITE:C_DU,a:w?.5:.3})}
  // armas
  if(G.mode==='mision'){G.lockCd=Math.max(0,(G.lockCd||0)-dt);G.mis=Math.min(G.misMax,G.mis+dt/5);G.flares=Math.min(4,G.flares+dt/11);target(dt);
    let dir=P.fwd;G.lead=null;G.aimed=false;if(G.tgt){const e=G.tgt,d=e.pos.distanceTo(P.pos);if(d<1750){const t=d/1640;G.lead=(G.lead_=G.lead_||V3()).copy(e.pos).addScaledVector(e.vel||_v2.set(0,0,0),t).addScaledVector(P.vel,-.6*t);const l=_v3.copy(G.lead).sub(P.pos).normalize(),a=l.angleTo(P.fwd);if(a<(TOUCH?.17:.12)){dir=l;G.aimed=d<1500}}}
    const auto=TOUCH&&G.aimed;P.gc=(P.gc||0)-dt;if((IN.g||auto)&&P.gc<=0&&!P.imm){P.gc=.062;gun(P,dir,.0035,7.5);Snd.fx('gun',.8);FX.puff(P.pos.x+P.fwd.x*17,P.pos.y+P.fwd.y*17-1,P.pos.z+P.fwd.z*17,{vx:P.vel.x,vy:P.vel.y,vz:P.vel.z,l:.05,s:2.6,c:C_F2,a:.8,e:1,in:.01})}}
}
const _v3=V3();
function target(dt){const P=G.me;let b=null,bs=1e9;for(const e of G.targets()){const d=e.pos.distanceTo(P.pos);if(d>4200)continue;const a=_v.copy(e.pos).sub(P.pos).angleTo(P.fwd),s=a*1.6+d/3600-(e===G.tgt?.35:0)+(e===G.skip?.8:0);if(a<1.15&&s<bs){bs=s;b=e}}
  if(b!==G.tgt){G.tgt=b;G.lock=0}if(!b)return void(G.lock=0);const d=b.pos.distanceTo(P.pos),a=_v.copy(b.pos).sub(P.pos).angleTo(P.fwd),was=G.lock;if(a<.34&&d<2700&&!G.lockCd)G.lock=Math.min(1,G.lock+dt/.95);else G.lock=Math.max(0,G.lock-dt*2);if(G.lock>=1&&was<1)Snd.fx('lockd')}

// ---------- inteligencia ----------
function fighter(e,dt){const dd=DIF[G.dif],P=G.me;e.st=(e.st||0)-dt;let T=e.tg;if(!T||T.dead)T=e.tg=(Math.random()<.72||!G.wing||G.wing.dead)?P:G.wing;if(T.dead)T=null;
  const to=e.to=e.to||V3();let rate=.78+dd.a*.22,sp=178*e.D.spd;
  if(e.k==='jote')return bomber(e,dt);
  if(!T){to.set(Math.sin(G.t*.3+e.ph),.05,Math.cos(G.t*.3+e.ph))}
  else{const d=e.pos.distanceTo(T.pos);to.copy(T.pos).sub(e.pos);const dir=_v.copy(to).normalize(),a=dir.angleTo(e.fwd),back=_v2.copy(e.pos).sub(P.pos),pd=back.length(),onTail=!P.dead&&pd<1000&&back.normalize().angleTo(P.fwd)<.22;
    if(e.mode==='ext'){to.copy(e.fwd).setY(.12);to.x+=Math.sin(G.t+e.ph)*.6;sp*=1.22;if(e.st<=0)e.mode='att'}
    else if(e.mode==='eva'){const s=Math.sin(G.t*1.25+e.ph)>0?1:-1;to.set(-Math.sin(e.yaw+s*1.2),Math.sin(G.t*.9+e.ph)*.55,-Math.cos(e.yaw+s*1.2));sp*=1.1;if(e.st<=0){e.mode='att';e.ev=5+Math.random()*4}}
    else{to.addScaledVector(T.vel,clamp(d/1500,0,1)*.9);e.ev=(e.ev??3)-dt;if(d<230){e.mode='ext';e.st=2.6+Math.random()*2.4}else if(onTail&&e.ev<=0&&e.k!=='zancudo'){e.mode='eva';e.st=1.6+Math.random()*1.6}if(d>1500)sp*=1.35;
      // a lo más dos atacan al jugador a la vez
      const busy=G.foes.filter(x=>x!==e&&x.tg===P&&x.firing).length;e.firing=false;if(a<.11&&d<950&&busy<2){e.firing=true;e.cool-=dt;if(e.cool<=0){e.cool=e.burst>0?.11:.9+Math.random()*1.3;if(!(e.burst>0))e.burst=7;e.burst--;gun(e,_v3.copy(T.pos).addScaledVector(T.vel,d/1700).sub(e.pos).normalize(),.026-.01*dd.a,3.2*dd.d)}}
      if(e.o.mis&&(e.mc-=dt)<=0&&a<.45&&d>650&&d<2600&&T===P&&!G.ms.some(m=>!m.mine)){e.mc=(13-dd.a*5)+Math.random()*7;missile(e,P,{turn:1.25+dd.a*.35,d:24*dd.d+8,top:430,l:7});if(!P.dead&&Math.random()<.6)say(pick(DLG.mis))}}}
  e.boost=sp>200;e.spd=damp(e.spd,sp,1,dt);e.vel.copy(e.fwd).multiplyScalar(e.spd);steer(e,to,dt,rate);e.move(dt)}
function bomber(e,dt){const w=G.ward,to=e.to;if(!w){to.set(Math.sin(e.ph),0,Math.cos(e.ph))}else{to.copy(w.p).setY(260).sub(e.pos);const d=hyp(to.x,to.z);if(e.bp>0){e.bp-=dt;to.copy(e.fwd).setY(.05)}else if(d<150){e.bp=14}
    if(d<520){e.bc=(e.bc||0)-dt;if(e.bc<=0){e.bc=.75;const p=V3().copy(e.pos);bomb(p,e.vel)}}}
  e.clear=200;e.spd=damp(e.spd,118,1,dt);e.vel.copy(e.fwd).multiplyScalar(e.spd);steer(e,to,dt,1);e.move(dt);
  e.cool-=dt;const P=G.me;if(!P.dead&&e.cool<0&&e.pos.distanceTo(P.pos)<900){e.cool=.32;gun(e,_v3.copy(P.pos).addScaledVector(P.vel,.4).sub(e.pos).normalize(),.05,2.4*DIF[G.dif].d)}}
const bombs=[];const BG=new THREE.SphereGeometry(1.6,8,6);BG.scale(1,1,2.4);const BM=new THREE.MeshBasicMaterial({color:'#1a1a1c'});
function bomb(p,v){const o=new THREE.Mesh(BG,BM);scene.add(o);bombs.push({o,p,v:V3(v.x*.75,-5,v.z*.75)})}
function doBombs(dt){for(const b of[...bombs]){b.v.y-=52*dt;b.p.addScaledVector(b.v,dt);b.o.position.copy(b.p);if(b.p.y<World.G(b.p.x,b.p.z)+1){scene.remove(b.o);bombs.splice(bombs.indexOf(b),1);const w=G.ward,near=w&&hyp(b.p.x-w.p.x,b.p.z-w.p.z)<95;if(near){FX.boom(b.p,.9);w.hp-=3.2*(.6+DIF[G.dif].d*.4);Snd.fx('boom',.4)}for(let i=0;i<12;i++)FX.puff(b.p.x+rnd(6),2,b.p.z+rnd(6),{vy:30+Math.random()*46,vx:rnd(9),vz:rnd(9),gy:44,l:1.5,s:6,g:11,c:WHITE,a:.7})}}}
function wingman(dt){const w=G.wing;if(!w)return;if(w.dead){w.back-=dt;if(w.back<=0){w.dead=false;w.hp=w.max;w.m.root.visible=true;w.pos.copy(G.me.pos).addScaledVector(G.me.fwd,-300);w.rb.forEach(r=>r.clear())}return}
  const P=G.me,to=w.to=w.to||V3();let T=w.tg;if(!T||T.dead||(w.st=(w.st||0)-dt)<0){w.st=7;w.tg=T=G.foes.filter(e=>e!==G.tgt&&e.pos.distanceTo(P.pos)<3600)[0]||null}
  if(T&&!P.dead){const d=T.pos.distanceTo(w.pos);to.copy(T.pos).addScaledVector(T.vel,d/1600).sub(w.pos);const a=_v.copy(to).normalize().angleTo(w.fwd);if(d<200)to.copy(w.fwd).setY(.3);w.cool-=dt;if(a<.13&&d<900&&w.cool<0){w.cool=.13;gun(w,_v3.copy(to).normalize(),.012,1.1)}w.spd=damp(w.spd,d>900?270:195,1,dt)}
  else{const r=_v.set(Math.cos(P.yaw)*42-Math.sin(P.yaw)*-26,4,-Math.sin(P.yaw)*42-Math.cos(P.yaw)*-26).add(P.pos);to.copy(r).addScaledVector(P.vel,.9).sub(w.pos);const d=r.distanceTo(w.pos),al=_v2.copy(r).sub(w.pos).dot(P.fwd);w.spd=damp(w.spd,clamp(P.spd+al*.9,90,430),2.5,dt);if(d>3000&&!P.dead)w.pos.copy(P.pos).addScaledVector(P.fwd,-500).setY(P.pos.y+60)}
  w.clear=26;w.vel.copy(w.fwd).multiplyScalar(w.spd);w.boost=w.spd>240;steer(w,to,dt,1.5);w.move(dt)}

// ---------- misiones ----------
const DLG={kill:['¡Le diste medio a medio!','¡Uno menos, cóndor!','¡Buena, cabro! Así se hace.','¡Ese ya no molesta más!','¡Filete! Sigue así.'],mis:['¡Misil! ¡Suelta bengalas!','¡Te tiraron uno, haz un tonel!','¡Cuidado atrás, misil en el aire!'],fall:['¡Eyéctate, eyéctate!','¡Te perdimos! Va otro avión para allá.'],hurt:['¡Te están dando, sale de ahí!','¡Vas echando humo, quiebra fuerte!']};
let sayQ=[],sayT=0;function say(t,who='Chincol'){if(sayQ.length<4)sayQ.push([t,who])}
function radio(dt){sayT-=dt;if(sayT<=0){const s=sayQ.shift();if(s){$('rW').textContent=s[1];$('rT').textContent=s[0];$('radio').classList.add('on');sayT=2+s[0].length*.047;Snd.fx('radio')}else{$('radio').classList.remove('on');sayT=.2}}}
function goal(t){$('goal').textContent=t||'';$('goal').hidden=!t}
let popT=0;function pop(a,b){const e=$('pop');e.textContent=a+'  '+b;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
let shk=0,flsh=0;const shake=v=>shk=Math.max(shk,v),flash=v=>flsh=Math.max(flsh,v);
function spawn(k,n,o={}){const P=G.me,a0=o.a??(P.yaw+rnd(.5));for(let i=0;i<n;i++){const e=new Craft(k,{foe:1,mis:k==='tuetue',...o}),d=(o.d||2500)+i*70,x=clamp(P.pos.x-Math.sin(a0)*d+Math.cos(a0)*(i-(n-1)/2)*130,-HW+900,HW-900),z=clamp(P.pos.z-Math.cos(a0)*d-Math.sin(a0)*(i-(n-1)/2)*130,-HW+900,HW-900);
    e.place(x,Math.max(World.G(x,z)+260,P.pos.y+rnd(120)),z,a0+Math.PI);e.pts={zancudo:100,tuetue:250,jote:300}[k]*(o.hp?3:1);e.to=V3();e.big=k==='jote'?2:1;G.foes.push(e)}}
const clearF=()=>!G.foes.length&&!G.ground.length;
const at=(id)=>{const p=G.R.places.find(p=>p.id===id).p;return V3(...p)};
function radar(x,z){const y=World.G(x,z),m=new Mk();m.box('#5b6066',14,9,14,0,4,0).cyl('#474b50',1.6,2,9,0,13,0);const g=new THREE.SphereGeometry(9,14,6,0,TAU,0,.75);g.rotateX(Math.PI/2+.25);g.translate(0,20,-7);m.addM(g,'#8b9096',_m.identity());m.sph('#ff5a2a',1.2,1.2,1.2,0,20,0);m.box('#b3261a',14.4,1.6,14.4,0,8,0);const o=m.mesh();o.position.set(x,y-1,z);o.scale.setScalar(1.6);scene.add(o);
  const e={o,pos:V3(x,y+22,z),vel:V3(),fwd:V3(0,1,0),foe:1,hp:70,max:70,r:24,name:'Radar',pts:250,big:1.6,mc:3+Math.random()*4,tick(dt){o.rotation.y+=dt*.8;const P=G.me,d=P.pos.distanceTo(this.pos);this.mc-=dt;if(!P.dead&&d<2600&&P.agl>330&&this.mc<0&&!G.ms.some(m=>!m.mine)){this.mc=8-DIF[G.dif].a*2;missile(this,P,{dir:V3(0,1,0),turn:1.5,d:22*DIF[G.dif].d+8,top:440,l:8});say('¡Te vio el radar! Baja al valle.')}},gone(){scene.remove(o)}};G.ground.push(e)}
function caleuche(){const c=makeCaleuche(),P=G.me;scene.add(c.root);c.root.traverse(o=>{if(o.isMesh)o.frustumCulled=false});const B=G.boss={c,a:0,pos:V3(),rise:0,core:null,parts:c.parts,frac(){return clamp((this.parts.reduce((s,p)=>s+Math.max(0,p.e.hp),0)+(this.core?this.core.hp:700))/(170*6+700))},
    tick(dt){this.rise=Math.min(1,this.rise+dt/9);this.a+=dt*.034;const r=2100;this.pos.set(-300+Math.cos(this.a)*r,lerp(-190,640,smooth(0,1,this.rise))+Math.sin(G.t*.4)*14,2300+Math.sin(this.a)*r*.75);this.pos.y=Math.max(this.pos.y,World.G(this.pos.x,this.pos.z)+190-(1-this.rise)*400);const o=c.root;o.position.copy(this.pos);o.rotation.set(0,-this.a+Math.PI,Math.sin(G.t*.5)*.04);o.updateMatrixWorld();
      if(Math.random()<dt*22)FX.puff(this.pos.x+rnd(120),this.pos.y-30+rnd(20),this.pos.z+rnd(120),{l:5,s:45,g:16,c:C_GH,a:.32,in:.3});
      {const P=P_(),l=o.worldToLocal(_v.copy(P.pos));const ly=l.y;if(!P.dead&&Math.abs(l.x)<36&&l.y>-32&&l.y<44&&Math.abs(l.z)<152&&!(P.inv>0)){hurt(P,30);l.y=ly;P.inv=1.2;P.pitch=l.y>0?.6:-.4;P.pos.y+=l.y>0?52-l.y:-44-l.y;P.imm=null}}
      for(const p of this.parts){const e=p.e;if(e.dead)continue;e.pos.set(0,5,0).applyMatrix4(p.o.matrixWorld);const d=e.pos.distanceTo(P_().pos);e.cool-=dt;if(this.rise>=1&&!P_().dead&&d<1500&&e.cool<0){e.b=(e.b||0)+1;e.cool=e.b%6?.16:2.2+Math.random()*2.4;gun(e,_v3.copy(P_().pos).addScaledVector(P_().vel,d/1650).sub(e.pos).normalize(),.032,2.9*DIF[G.dif].d)}}
      if(!this.core&&this.parts.every(p=>p.e.dead)){const e=this.core=mk('Corazón del Caleuche',700,34);e.big=6;e.pts=2000;e.mc=2;G.ground.push(e);say('¡Quedó sin cañones! Dale al corazón verde de la popa.','Comandante Loica');e.onDie=()=>{B.dy=2.8;B.db=0}}
      if(B.dy>0){B.dy-=dt;B.db-=dt;if(B.db<=0){B.db=.16;FX.boom(V3(rnd(30),rnd(40),rnd(150)).applyMatrix4(c.root.matrixWorld),2.6);Snd.fx('boom',.8);shake(.5)}if(B.dy<=0){FX.boom(B.pos,7);flash(.6);shake(1);Snd.fx('boom');scene.remove(c.root);G.boss=null}return}
      if(this.core&&!this.core.dead){const e=this.core;e.pos.setFromMatrixPosition(c.core.matrixWorld);c.core.scale.setScalar(1+.15*Math.sin(G.t*6));e.mc-=dt;if(e.mc<0&&!P_().dead&&!G.ms.some(m=>!m.mine)){e.mc=6-DIF[G.dif].a*1.5;missile(e,P_(),{dir:_v2.copy(e.pos).sub(this.pos).normalize().clone(),turn:1.4,d:20*DIF[G.dif].d+8,top:420,l:8})}}},gone(){scene.remove(c.root)}};
  const mk=(n,hp,r)=>({name:n,hp,max:hp,r,foe:1,pos:V3(0,-500,0),vel:V3(),fwd:V3(0,1,0),yaw:0,cool:Math.random()*3,pts:200,big:1.8});c.parts.forEach(p=>{p.e=mk('Cañón',170,19);p.e.onDie=()=>{p.o.visible=false};G.ground.push(p.e)});B.tick(0)}
const P_=()=>G.me,C_GH=new THREE.Color('#7fd8c4');
const MIS={
  atacama:{t:'Alba en el desierto',b:'Zancudos sin bandera rondan los volcanes y las antenas de ALMA. Despeja el cielo antes de que salga el sol.',s:[
    {go:'Derriba a los zancudos',f(){say('Buenos días, Cóndor. Mira ese Licancabur, la media postal.','Comandante Loica');say(TOUCH?'Mueve el dedo izquierdo para volar. Tu cañón dispara solo al apuntar.':'Apunta al círculo amarillo y dispara con Espacio.');spawn('zancudo',4,{d:2300})}},
    {go:'Segunda oleada',f(){say(TOUCH?'Vienen más. Cuando el rombo se ponga rojo, toca Misil.':'Vienen más. Cuando el rombo se ponga rojo, lanza un misil con F.');spawn('zancudo',5,{d:2600})}},
    {go:'Derriba a los Tué-tué',f(){say('Contacto nuevo. Son Tué-tué, pájaros de mal agüero. Estos muerden.','Comandante Loica');spawn('tuetue',2,{d:2900})}}]},
  valparaiso:{t:'La Dama Blanca',b:'La Esmeralda vuelve a puerto y los bombarderos Jote quieren hundirla. Que no le caiga ni una bomba.',s:[
    {go:'Protege a la Esmeralda',f(){const p=at('esmeralda');G.ward={p:p.setY(20),hp:100};say('La Esmeralda viene entrando a la bahía. Cuídenla como hueso de santo.','Comandante Loica');spawn('jote',2,{d:3600,a:Math.atan2(G.me.pos.x-p.x,G.me.pos.z-p.z)+2.2})}},
    {go:'Detén la escolta y los bombarderos',f(){say('¡Más Jotes por el mar! Y traen escolta.');spawn('jote',2,{d:4200});spawn('zancudo',4,{d:2600})}},
    {go:'Última oleada sobre el puerto',f(){say('Valparaíso entero está mirando desde los cerros. ¡Con todo!');spawn('jote',2,{d:4000});spawn('tuetue',2,{d:2800})}}]},
  andes:{t:'Bajo el radar',b:'Hay cuatro radares escondidos en el cajón de la cordillera. Vuela pegado al fondo del valle: si subes mucho, te disparan.',s:[
    {go:'Destruye los 4 radares del valle',f(){const z=G.R.zc;for(const x of[-1900,200,3900,5700])radar(x,z(x)+60);say('Entra por el cajón, bajito. Sobre 330 metros del suelo te ven los radares.','Comandante Loica');say('Con la nieve tan cerca, casi se puede esquiar.')}},
    {go:'Derriba a los interceptores',f(){say('Radares fuera. Ahora vienen a cobrar la cuenta.');spawn('tuetue',3,{d:2700});spawn('zancudo',2,{d:3200})}}]},
  sur:{t:'Los pájaros del Osorno',b:'La escuadra Tué-tué se esconde tras el volcán. Su líder, el Peuchén, nunca ha perdido un duelo.',s:[
    {go:'Limpia el lago',f(){say('Huele a tierra mojada hasta acá arriba. Qué lindo es el sur.');spawn('zancudo',4,{d:2300});spawn('tuetue',1,{d:2900})}},
    {go:'Escuadra Tué-tué',f(){say('Cuatro Tué-tué saliendo detrás del volcán.','Comandante Loica');spawn('tuetue',4,{d:3000})}},
    {go:'Duelo con el Peuchén',f(){say('Ese es el Peuchén. Gira cerrado con el freno y no le pierdas la cola.','Comandante Loica');spawn('tuetue',1,{d:2600,hp:300,name:'Peuchén',big:1.2});const e=G.foes.at(-1);e.D={...e.D,turn:1.1,spd:1.12}}}]},
  patagonia:{t:'El Caleuche',b:'El buque fantasma existe, vuela y manda a toda la flota. Está saliendo de las aguas del Pehoé.',s:[
    {go:'Abre camino hacia los Cuernos',f(){say('Fin del mundo, principio de todo. Mira esas torres.','Comandante Loica');spawn('tuetue',2,{d:2600});spawn('zancudo',4,{d:3000})}},
    {go:'Destruye los 6 cañones del Caleuche',f(){say('Algo sube del lago. No puede ser, ¡es el Caleuche!');caleuche();spawn('zancudo',2,{d:3000})},dn:()=>clearF()&&!G.boss}]}
};
function mission(dt){const M=MIS[G.R.id];if(G.endT>0){G.endT-=dt;if(G.endT<=0)finish(true);return}
  if(G.ward&&G.ward.hp<=0&&G.state==='play'){G.ward.hp=0;FX.boom(G.ward.p,4);finish(false,'La Esmeralda no resistió el bombardeo.');return}
  if(G.wait>0){G.wait-=dt;if(G.wait<=0){G.si++;const s=M.s[G.si];goal(s.go);s.f();G.last=()=>G.si===M.s.length-1&&!G.boss&&clearF()}return}
  const s=M.s[G.si];if(s&&(s.dn?s.dn():clearF())){if(G.si===M.s.length-1){G.endT=4.2;goal('');say(pick(['¡Cielo despejado! Vuelve a casa, Cóndor.','¡Misión cumplida! Hoy hay asado.']),'Comandante Loica');Snd.fx('win');G.wing&&(G.wing.tg=null)}else{G.wait=2.6;goal('');G.me.hp=Math.min(G.me.max,G.me.hp+G.me.max*.4)}}}

// ---------- cámara ----------
const CM={yaw:0,pitch:0,mode:0,fov:62};
function camera(dt){const P=G.me;if(!P)return;if(G.fc){cam.position.set(...G.fc.p);cam.up.set(0,1,0);cam.lookAt(...G.fc.t);cam.fov=G.fc.f||55;cam.updateProjectionMatrix();return}const calm=CALM?.3:1;
  if(G.state==='menu'){G.ca=(G.ca??2.4)+dt*.07;const d=lerp(62,96,.5+.5*Math.sin(G.t*.13)),a=G.ca,p=_v.set(P.pos.x+Math.sin(a)*d,P.pos.y+10+14*Math.sin(G.t*.17),P.pos.z+Math.cos(a)*d);p.y=Math.max(p.y,World.G(p.x,p.z)+10);cam.position.copy(p);cam.up.set(0,1,0);
    // corre el avión hacia un lado para dejar aire al título
    const off=innerWidth>innerHeight?-.2:0,ov=innerWidth>innerHeight?0:.10;cam.lookAt(P.pos);cam.rotateY(-off*cam.aspect*.5);cam.rotateX(-ov);cam.fov=damp(cam.fov,50,2,dt);cam.updateProjectionMatrix();return}
  if(P.dead){cam.position.y+=dt*16;cam.lookAt(P.pos);return}
  if(G.endT>0&&G.endT<3.6){if(!G.fly){G.fly=V3().copy(P.pos).addScaledVector(P.fwd,430).add(_v.set(Math.cos(P.yaw)*34,-10,-Math.sin(P.yaw)*34));G.fly.y=Math.max(G.fly.y,World.G(G.fly.x,G.fly.z)+8)}cam.position.copy(G.fly);cam.up.set(0,1,0);cam.lookAt(P.pos);cam.fov=damp(cam.fov,38,2,dt);cam.updateProjectionMatrix();return}
  const it=G.introT>0?G.introT/3.4:0,imm=P.imm?.t||0;
  CM.yaw=wrapA(CM.yaw+wrapA(P.yaw-CM.yaw)*(1-Math.exp(-6.5*dt)));CM.pitch=damp(CM.pitch,P.imm?P.imm.p0+.35*Math.sin(Math.min(1,imm)*Math.PI):P.pitch,6,dt);
  if(CM.mode===1&&!it){P.m.root.visible=false;cam.position.copy(P.pos).addScaledVector(P.fwd,6).setY(P.pos.y+P.fwd.y*6+2);cam.rotation.set(P.pitch,P.yaw,(P.bank+P.spin)*.9,'YXZ')}
  else{P.m.root.visible=true;const s=smooth(0,1,it),d=lerp((CM.mode===2?72:46)+(P.spd-180)*.07,38,s),yw=CM.yaw+s*3.6,pt=lerp(CM.pitch*.92,.05,s),c=Math.cos(pt);cam.position.set(P.pos.x+Math.sin(yw)*c*d,P.pos.y-Math.sin(pt)*d+lerp(11.5,5,s),P.pos.z+Math.cos(yw)*c*d);const g=World.G(cam.position.x,cam.position.z)+4;if(cam.position.y<g)cam.position.y=g;
    const la=_v.copy(P.pos).addScaledVector(_v2.set(-Math.sin(CM.yaw)*Math.cos(CM.pitch),Math.sin(CM.pitch),-Math.cos(CM.yaw)*Math.cos(CM.pitch)),lerp(90,0,s));la.y+=lerp(6,0,s);cam.up.set(0,1,0);cam.lookAt(la);cam.rotateZ(P.bank*.24*(1-s)*calm)}
  const f=(P.boost?78:IN.r?58:64)+(innerHeight>innerWidth?10:0);CM.fov=damp(CM.fov,f,3,dt);cam.fov=CM.fov;cam.updateProjectionMatrix();
  shk=Math.max(0,shk-dt*1.7);const sh=(shk*shk*.055+(P.boost?.0022:0)+(P.agl<60?.0025:0))*calm;if(sh){cam.rotateX(rnd(sh));cam.rotateY(rnd(sh));cam.rotateZ(rnd(sh))}}

// ---------- postales ----------
let shot=null;function postcards(){const P=G.me;if(P.dead||G.introT>0)return;for(const p of G.R.places){if(G.got[p.id])continue;const py=Math.max(p.p[1],World.G(p.p[0],p.p[2])+45),v=_v.set(p.p[0],py,p.p[2]).sub(P.pos),d=v.length();if(d<p.r&&d>p.r*.12&&v.normalize().dot(cam.getWorldDirection(_v2))>.9&&!shot){const u=_v.set(p.p[0],py,p.p[2]).project(cam);if(Math.abs(u.x)<.72&&Math.abs(u.y)<.75&&!World.hit(cam.position,_v.set(p.p[0],py+170,p.p[2])))shot=p}}}
function snap(p){const c=document.createElement('canvas');c.width=640;c.height=400;const x=c.getContext('2d'),W=canvas.width,H=canvas.height,k=Math.max(640/W,400/H);x.drawImage(canvas,(640-W*k)/2,(400-H*k)/2,W*k,H*k);let u='';try{u=c.toDataURL('image/jpeg',.78)}catch{}
  G.got[p.id]=u||1;store.set('got',G.got);if(!localStorageOK())store.set('got',Object.fromEntries(Object.keys(G.got).map(k=>[k,1])));Snd.fx('photo');flash(.2);G.score+=150;if(G.mode==='mision')G.np++;const e=$('card');$('cI').style.backgroundImage=u?`url(${u})`:'';$('cN').textContent=p.n;$('cF').textContent=p.f;e.classList.add('on');clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),8500)}
function localStorageOK(){try{return localStorage.getItem('adc_got')?.length===JSON.stringify(G.got).length}catch{return false}}

// ---------- carga y flujo ----------
let RG=null;const pm=new THREE.PMREMGenerator(R);
async function loadRegion(i,tod){const r=REGIONS[i];tod=tod||r.tod;if(G.R===r&&G.tn===tod)return;const L=$('load');L.hidden=false;L.style.background=`linear-gradient(${r.grad[0]},${r.grad[1]})`;$('lT').textContent=G.first?r.name:'Alas de Chile';$('lmsg').textContent=G.first?r.lema:'Preparando el vuelo sobre '+r.name;const bar=v=>$('lbar').style.width=v*100+'%';bar(.02);await yieldUI();
  Sky.apply(tod,r);await genTerrain(r,U.uSun.value,bar);if(RG){scene.remove(RG);RG.traverse(o=>{if(o.isMesh){o.geometry.dispose()}})}G.R=r;G.tn=tod;G.ri=i;RG=new THREE.Group();r.steam=null;r.build(RG);scene.add(RG);Terrain.setRegion(r);Trees.set(scene,r);Hud.map(r);
  // el cielo ilumina el metal de los aviones
  const es=new THREE.Scene(),sk=new THREE.Mesh(new THREE.SphereGeometry(100,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:stdU(),vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:ATM+`varying vec3 d;void main(){vec3 n=normalize(d);vec3 g=mix(uHor*.5,uAmb*vec3(.55,.5,.42),smoothstep(0.,-.5,n.y));vec3 c=n.y>0.?skyCol(n):g;c+=uSunC*4.*smoothstep(.985,.995,dot(n,uSun));gl_FragColor=vec4(c,1.);}`}));es.add(sk);scene.environment?.dispose?.();scene.environment=pm.fromScene(es,0,1,1000).texture;sk.geometry.dispose();
  sun.color.copy(U.uSunC.value);sun.intensity=1.05;hemi.color.copy(U.uAmb.value).multiplyScalar(1.4);hemi.groundColor.copy(U.uHor.value).multiplyScalar(.35);hemi.intensity=1.2;
  bar(1);G.first=1;await yieldUI();L.hidden=true}
function wipe(){for(const e of G.foes)e.gone();for(const e of G.ground)e.gone?.();for(const m of G.ms){scene.remove(m.o);FX.dropRibbon(m.rb)}for(const b of bombs)scene.remove(b.o);bombs.length=0;G.boss?.gone();G.foes=[];G.ground=[];G.ms=[];G.boss=G.ward=G.tgt=null;G.lock=0;G.lead=null;G.warn='';FX.clear();G.me?.gone();G.wing?.gone();G.me=G.wing=null;sayQ=[];sayT=0;$('radio').classList.remove('on');$('card').classList.remove('on');G.fly=null;G.slow=0;G.endT=0;G.dieT=0;G.last=null;shk=0;U.uPlane.value.set(0,1e6,0);IN.x=IN.y=0}
const other=()=>G.plane==='tigre'?'halcon':'tigre';
function menuScene(){wipe();G.state='menu';const s=G.R.start,m=G.me=new Craft(G.plane),w=G.wing=new Craft(other());m.place(s[0]*.75,s[1]+80,s[2]*.75,s[3]);w.place(s[0]*.75+45,s[1]+84,s[2]*.75+35,s[3]);m.to=V3();Snd.engine(0,0,0);Snd.lock(0);Snd.play({seed:14,root:55,bpm:92,calm:1});document.body.classList.remove('fly');goal('')}
function auto(dt){const P=G.me,pl=G.R.places,p=pl[(G.t/24|0)%pl.length].p,to=P.to.set(p[0],Math.max(p[1]+160,420),p[2]).sub(P.pos);if(hyp(to.x,to.z)<900){to.copy(P.fwd).setY(.02);to.applyAxisAngle(_up,.5)}P.clear=150;P.spd=damp(P.spd,150,1,dt);P.vel.copy(P.fwd).multiplyScalar(P.spd);steer(P,to,dt,.32);P.move(dt);P.agl=99}
async function start(){Snd.init();show(null);await loadRegion(G.ri,G.mode==='paseo'?G.tod||REGIONS[G.ri].tod:REGIONS[G.ri].tod);wipe();const s=G.R.start,D=PLANES[G.plane];G.me=new Craft(G.plane);G.me.place(s[0],s[1],s[2],s[3]);G.me.hp=G.me.max=D.hp;G.wing=new Craft(other(),{name:'Chincol'});G.wing.place(s[0]+Math.cos(s[3])*42+Math.sin(s[3])*26,s[1]+4,s[2]-Math.sin(s[3])*42+Math.cos(s[3])*26,s[3]);
  G.lives=3;G.kills=0;G.score=0;G.np=0;G.time=0;G.si=-1;G.wait=3.6;G.misMax=D.mis*2;G.mis=G.misMax;G.flares=4;G.fuel=1;G.introT=3.4;CM.yaw=s[3];CM.pitch=0;CM.mode=0;G.state='play';G.paused=false;G.useMouse=!TOUCH&&store.get('mouse',true);G.mouse=null;document.body.classList.add('fly');document.body.classList.toggle('free',G.mode==='paseo');goal('');
  const b=$('ban');$('bN').textContent=G.R.name;$('bS').textContent=G.mode==='mision'?MIS[G.R.id].t+'  ·  '+G.R.co:G.R.co;b.classList.add('on');setTimeout(()=>b.classList.remove('on'),3600);
  if(G.mode==='paseo'){say('Vuelo de paseo. Los puntos amarillos son lugares para la postal.');say(G.R.lema,'Comandante Loica')}
  Snd.play({seed:20+G.ri*7,root:[49,55,46.25,51.9,43.65][G.ri]*(G.mode==='paseo'?1:1),bpm:G.mode==='paseo'?88:[118,124,128,122,132][G.ri],calm:G.mode==='paseo'})}
function finish(ok,why){G.state='end';Snd.lock(0);document.body.classList.remove('fly');const M=MIS[G.R.id],P=G.me,s=ok?Math.round(G.score+G.lives*200+Math.max(0,360-G.time)*3):G.score,rk=!ok?'':G.lives===3&&G.time<270?'S':G.lives===3?'A':G.lives===2?'B':'C';if(!ok)Snd.fx('fail');
  $('eT').textContent=ok?'Misión cumplida':'Misión fallida';$('eS').textContent=ok?M.t+', '+G.R.name:why||'Te quedaste sin aviones, pero no sin ganas.';$('eR').textContent=rk;$('eR').hidden=!ok;const b=G.best[G.R.id];if(ok&&(!b||s>b.s)){G.best[G.R.id]={s,r:rk};store.set('best',G.best)}
  const m=Math.floor(G.time/60),sg=String(Math.floor(G.time%60)).padStart(2,'0');$('eL').innerHTML=[['Derribos',G.kills],['Tiempo',m+':'+sg],['Aviones a salvo',Math.max(0,G.lives)],['Postales nuevas',G.np],['Puntaje',s.toLocaleString('es-CL')]].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
  const nx=G.ri+1<REGIONS.length;$('eN').textContent=ok?(nx?'Siguiente: '+REGIONS[G.ri+1].name:'Ver postales'):'Reintentar';$('eN').onclick=()=>{if(!ok)return start();if(nx){G.ri++;start()}else{menuScene();album()}};show('end')}
function pause(f){if(G.state!=='play')return;G.paused=f??!G.paused;$('pause').hidden=!G.paused;Snd.engine(0,0,0);Snd.lock(0);if(G.paused)$('pR').focus()}

// ---------- bucle ----------
function step(dt){G.t+=dt;U.uTime.value+=dt;const P=G.me;G.hitT=Math.max(0,(G.hitT||0)-dt);G.hurtT=Math.max(0,(G.hurtT||0)-dt*1.6);flsh=Math.max(0,flsh-dt*1.3);
  if(G.state==='menu'){auto(dt);wingman(dt)}
  else if(G.state==='play'||G.state==='end'){if(G.state==='play')G.time+=dt;input(dt);G.introT=Math.max(0,G.introT-dt);if(G.introT>0||G.state==='end'||G.endT>0){IN.x=damp(IN.x,0,4,dt);IN.y=G.introT>0?0:damp(IN.y,.1,2,dt);IN.g=0}
    if(P.dead){G.dieT-=dt;if(G.dieT<=0&&G.state==='play'){if(G.lives<=0)finish(false);else{const s=G.R.start;P.dead=false;P.hp=P.max;P.inv=4;P.rl=P.imm=null;P.spin=0;let x=P.pos.x*.7,z=P.pos.z*.7;P.place(x,World.G(x,z)+650,z,Math.atan2(x,z)||s[3]);CM.yaw=P.yaw;P.rb.forEach(r=>r.clear())}}}
    P.m.root.visible=!P.dead&&!(P.inv>0&&P.hp===P.max&&G.t*9%1<.35);if(!P.dead)player(dt);for(const e of[...G.foes])if(!e.dead)fighter(e,dt);for(const e of[...G.ground])e.tick?.(dt);G.boss?.tick(dt);wingman(dt);missiles(dt);doBombs(dt);
    if(G.mode==='mision'&&G.state==='play')mission(dt);if(G.state==='play'&&!P.dead)postcards();radio(dt);
    const im=G.ms.find(m=>!m.mine&&!m.lost&&m.t===P);G.warn=P.dead?'':im?'¡Misil!':G.out?'Vuelve a la zona':(P.agl<90&&P.pitch<-.22&&P.spd>120)?'¡Sube!':'';Snd.lock(P.dead||G.state!=='play'?0:im?3:G.lock>=1?2:G.lock>.02?1:0);Snd.engine(clamp((P.spd-100)/230),P.boost?1:0,P.dead||G.state==='end'?.25:1)}
  if(P){P.sync(dt);U.uPlane.value.copy(P.dead?_v.set(0,1e6,0):P.pos)}G.wing&&!G.wing.dead&&G.wing.sync(dt);for(const e of G.foes)e.sync(dt);
  G.R?.tick?.(G.t);if(G.R?.steam&&P&&Math.random()<dt*26){const s=pick(G.R.steam);if(hyp(s[0]-P.pos.x,s[2]-P.pos.z)<7000){const big=s[1]>900;FX.puff(s[0]+rnd(8),s[1],s[2]+rnd(8),{vx:6+rnd(3),vy:big?16:24+Math.random()*16,vz:rnd(3),l:5,s:big?40:7,g:big?26:11,dg:.25,c:WHITE,a:.38,in:.2})}}
  Snd.tick()}
let sk=0;function draw(dt){const P=G.me;if(!P||!G.R)return;camera(dt);cam.updateMatrixWorld();U.uCam.value.copy(cam.position);Terrain.update(cam);Trees.update(cam);Sky.update(cam);FX.lm.visible=G.state==='play'&&!P.dead&&(P.boost||P.spd>150);FX.update(dt,cam,P.vel);
  const sh=lerp(.25,1,World.shade(P.pos.x,P.pos.z)+clamp((P.pos.y-World.G(P.pos.x,P.pos.z))/260));sk=damp(sk,Math.min(1,sh),4,dt);sun.intensity=1.05*sk;sun.target.position.copy(P.pos);sun.position.copy(P.pos).addScaledVector(U.uSun.value,110);
  const u=Post.co.uniforms;u.hurt.value=G.hurtT||0;u.fl.value=flsh;u.bst.value=damp(u.bst.value,P.boost?1:0,4,dt);Post.render(scene,cam);if(shot){snap(shot);shot=null}
  if(G.state==='play'&&!(G.introT>.2)&&!(G.endT>0))Hud.draw(G,cam);else Hud.clear();if(TOUCH)$('bM').style.setProperty('--f',clamp(G.mis/1)*100+'%'),$('bMn').textContent=G.mis|0,$('bFn').textContent=G.flares|0}
let lt=0,ac=0,fr=0,ft=0;function loop(t){requestAnimationFrame(loop);const raw=Math.min(.25,(t-lt)/1000);lt=t;if(G.state==='load'||!$('load').hidden)return;if(document.hidden)return;let dt=Math.min(raw,.05);if(G.slow>0){G.slow-=raw;dt*=.32}
  if(!G.paused){for(let r=dt;r>1e-5;r-=1/60)step(Math.min(r,1/60))}draw(G.paused?0:dt);
  // calidad adaptable
  fr++;ft+=raw;if(ft>1.6){const f=fr/ft;fr=ft=0;if(G.noq)return;if(f<34&&qa>.5){qa=Math.max(.5,qa*.84);size()}else if(f>57&&qa<1){ac++;if(ac>4){ac=0;qa=Math.min(1,qa*1.12);size()}}}}

// ---------- menús ----------
const SC=['title','plan','album','help','end'];function show(id){SC.forEach(s=>$(s).hidden=s!==id);if(id)$(id).scrollTop=0}
const CH='M46 2 52 6 50 16 54 26 50 34 51 44 46 54 47 66 43 76 45 88 40 98 41 110 37 120 38 132 33 142 30 150 34 156 27 164 24 176 28 186 24 196 30 206 38 214 52 220 56 226 44 226 32 220 22 210 16 196 18 184 14 172 20 160 18 150 25 140 24 128 28 116 27 104 32 92 31 80 36 68 34 56 39 44 38 32 42 20Z';
function plan(){const m=G.mode==='mision';$('pModes').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',m===(i===0)));
  $('regs').innerHTML=REGIONS.map((r,i)=>{const b=G.best[r.id],n=r.places.filter(p=>G.got[p.id]).length;return`<button data-i="${i}" aria-pressed="${i===G.ri}" style="--a:${r.grad[0]};--b:${r.grad[1]}"><svg viewBox="0 0 70 230" aria-hidden="true"><path d="${CH}"/><circle cx="${[46,38,36,28,28][i]}" cy="${r.mapY*230}" r="8"/></svg><span><small>${r.sub}</small><b>${r.name}</b><small>${m?(b?`Rango ${b.r}, ${b.s.toLocaleString('es-CL')} puntos`:MIS[r.id].t):`${n} de ${r.places.length} postales`}</small></span></button>`}).join('');
  $('brief').textContent=m?MIS[REGIONS[G.ri].id].b:REGIONS[G.ri].lema+' Vuela sin apuro y junta las postales.';
  $('plns').innerHTML=['condor','halcon','tigre'].map(k=>{const p=PLANES[k];return`<button data-k="${k}" aria-pressed="${k===G.plane}"><img src="${THB[k]}" alt=""><b>${p.n}</b><span>${p.d}</span><i>${['Velocidad','Giro','Blindaje'].map((n,j)=>`<em>${n}<u style="--v:${p.st[j]*20}%"></u></em>`).join('')}</i></button>`}).join('');
  $('opt').innerHTML=m?DIF.map((d,i)=>`<button data-d="${i}" aria-pressed="${i===G.dif}">${d.n}</button>`).join(''):[['manana','Mañana'],['dia','Día'],['atardecer','Atardecer'],['noche','Noche']].map(d=>`<button data-t="${d[0]}" aria-pressed="${d[0]===(G.tod||REGIONS[G.ri].tod)}">${d[1]}</button>`).join('');$('optL').textContent=m?'Dificultad':'Hora del día'}
const see=()=>{const r=$('regs'),b=r.children[G.ri];r.scrollLeft=b.offsetLeft-r.offsetLeft-20};const keep=(id,f)=>{const s=$(id).scrollLeft;f();$(id).scrollLeft=s};
$('plan').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;Snd.fx('click');if(d.i)G.ri=+d.i;else if(d.k){G.plane=d.k;store.set('plane',d.k)}else if(d.d){G.dif=+d.d;store.set('dif',G.dif)}else if(d.t)G.tod=d.t;else if(d.m){G.mode=d.m}else return;const fo=[...b.attributes].find(a=>a.name.startsWith('data-'));keep('regs',plan);$('plan').querySelector(`[${fo.name}="${fo.value}"]`)?.focus({preventScroll:true})});
function album(){const all=REGIONS.flatMap(r=>r.places.map(p=>[r,p])),n=all.filter(a=>G.got[a[1].id]).length;$('aC').textContent=n===all.length?'Completaste el álbum. Chile entero, desde el aire.':`Llevas ${n} de ${all.length}. Pasa cerca de cada lugar, mirándolo de frente, y la foto se toma sola.`;
  $('aL').innerHTML=all.map(([r,p])=>{const g=G.got[p.id];return`<figure class="${g?'':'no'}"><div style="background-image:${typeof g==='string'?`url(${g})`:`linear-gradient(${r.grad[0]},${r.grad[1]})`}"></div><figcaption><b>${p.n}</b><small>${r.name}</small>${g?`<p>${p.f}</p>`:''}</figcaption></figure>`}).join('');show('album')}
const click=(id,f)=>$(id).addEventListener('click',()=>{Snd.init();Snd.fx('click');f()});
click('bGo',()=>{G.mode='mision';show('plan');plan();see()});click('bFree',()=>{G.mode='paseo';show('plan');plan();see()});click('bAlb',album);click('bHelp',()=>show('help'));click('pGo',start);document.querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',()=>{Snd.fx('click');if(G.state!=='menu')menuScene();$('pause').hidden=true;G.paused=false;show('title')}));
click('pR',()=>pause(false));click('pX',()=>{pause(false);start()});click('bP',()=>pause());click('bC',()=>CM.mode=(CM.mode+1)%3);
const sn=()=>{$('bS_').setAttribute('aria-pressed',Snd.on);$('bS_').setAttribute('aria-label',Snd.on?'Silenciar':'Activar sonido');$('sOff').style.display=Snd.on?'none':''};click('bS_',()=>{Snd.toggle();sn()});sn();const iv=()=>$('pI').textContent=`Eje vertical: ${G.inv?'invertido (como avión real)':'normal'}`;click('pI',()=>{G.inv=!G.inv;store.set('inv',G.inv);iv()});iv();
$('card').addEventListener('click',()=>$('card').classList.remove('on'));

// ---------- controles ----------
const ACT={KeyF:fire2,Enter:fire2,KeyV:flare,KeyQ:()=>roll(-1),KeyE:()=>roll(1),KeyX:imm,KeyC:()=>CM.mode=(CM.mode+1)%3,KeyT:()=>{G.skip=G.tgt;G.tgt=null;G.lock=0},Escape:()=>pause(),KeyP:()=>pause()};
addEventListener('keydown',e=>{if(G.state!=='play')return;if(G.paused){if(e.code==='Escape'||e.code==='KeyP')pause(false);return}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','ControlLeft'].includes(e.code))e.preventDefault();if(!e.repeat)ACT[e.code]?.();K[e.code]=true});
addEventListener('keyup',e=>K[e.code]=false);addEventListener('blur',()=>{for(const k in K)K[k]=false;pause(true)});document.addEventListener('visibilitychange',()=>document.hidden&&pause(true));
const T_={};if(TOUCH){document.body.classList.add('touch');const z=$('stick');let id=null;z.addEventListener('pointerdown',e=>{if(id!==null)return;id=e.pointerId;z.setPointerCapture(id);G.stick={x0:e.clientX,y0:e.clientY,x:0,y:0};e.preventDefault()});z.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const s=G.stick;let x=(e.clientX-s.x0)/54,y=(e.clientY-s.y0)/54;const l=hyp(x,y);if(l>1){x/=l;y/=l}s.x=x;s.y=y});const up=e=>{if(e.pointerId===id){id=null;G.stick=null}};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
  const hold=(b,k)=>{const o=$(b);o.addEventListener('pointerdown',e=>{e.preventDefault();o.setPointerCapture(e.pointerId);T_[k]=1;o.classList.add('on')});for(const v of['pointerup','pointercancel','lostpointercapture'])o.addEventListener(v,()=>{T_[k]=0;o.classList.remove('on')})},tap=(b,f)=>$(b).addEventListener('pointerdown',e=>{e.preventDefault();f()});hold('bG','gun');hold('bB','boost');hold('bR','brake');tap('bM',fire2);tap('bF',flare);tap('bT',()=>roll(IN.x<0?-1:1));tap('bI',imm)}
else{canvas.addEventListener('pointermove',e=>{if(G.state!=='play')return;G.mouse={x:e.clientX,y:e.clientY};if(hyp(e.movementX,e.movementY)>2)G.useMouse=true});canvas.addEventListener('pointerdown',e=>{if(G.state!=='play'||G.paused)return;G.useMouse=true;G.mouse={x:e.clientX,y:e.clientY};if(e.button===0)G.md=1;if(e.button===2)fire2()});addEventListener('pointerup',()=>G.md=0)}
addEventListener('contextmenu',e=>e.preventDefault());

// ---------- arranque ----------
const THB={};function thumbs(){const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(360,200);const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(24,1.8,1,400),l=new THREE.DirectionalLight('#fff',3.2);l.position.set(-3,6,-4);s.add(l,new THREE.HemisphereLight('#dbe9ff','#7a6a5a',2.2));
  for(const k of['condor','halcon','tigre']){const p=makePlane(k),m=o=>{if(o.isMesh){if(o.material===p.fm)o.visible=false;else if(o.material.isMeshStandardMaterial)o.material=new THREE.MeshLambertMaterial({map:o.material.map,vertexColors:o.material.vertexColors,color:o.material.color,side:THREE.DoubleSide})}};p.root.traverse(m);s.add(p.root);c.position.set(-38,26,-46);c.lookAt(0,-.5,0);r.render(s,c);THB[k]=r.domElement.toDataURL();s.remove(p.root)}r.dispose();r.forceContextLoss()}
Object.assign(G,{camera,step,draw,start,plan,show,menuScene,album,loadRegion,Post,cam,CM,scene,size,player,fire2,finish,flare,roll,imm,MIS,R3:R});
(async()=>{try{makeNoiseTex();Terrain.init(scene);Sky.init(scene);FX.init(scene);Hud.init();Post.init(R);size();addEventListener('resize',size);thumbs();const u=new URLSearchParams(location.search);await loadRegion(+(u.get('r')??[3,4,1,2,0][Math.random()*5|0]),u.get('t'));menuScene();show('title');requestAnimationFrame(t=>{lt=t;loop(t)})}catch(e){console.error(e);$('load').hidden=false;$('lmsg').textContent='No se pudo iniciar el juego en este navegador: '+e.message}})();
}

// Los ocho corredores. Cada modelo mira hacia +Z; la cabeza y la cola son piezas aparte para animarlas.
const ANIMALS=[
 {id:'pudu',name:'Pascual',sp:'Pudú',kart:'#1f9d55',kart2:'#ffd23f',vel:2,ace:5,man:5,peso:1,fact:'Uno de los ciervos más pequeños del mundo. Se cuela por cualquier curva.'},
 {id:'huemul',name:'Huenchu',sp:'Huemul',kart:'#1b4fa8',kart2:'#ffffff',vel:4,ace:3,man:3,peso:4,fact:'Está en el escudo nacional junto al cóndor, y hoy está en peligro de extinción.'},
 {id:'condor',name:'Manque',sp:'Cóndor andino',kart:'#c8202f',kart2:'#f4f4f4',vel:5,ace:2,man:3,peso:4,fact:'Con las alas abiertas supera los tres metros. Nadie lo alcanza en la recta.'},
 {id:'puma',name:'Pangui',sp:'Puma',kart:'#3a2f5b',kart2:'#ff8a1f',vel:5,ace:3,man:2,peso:4,fact:'El felino más grande de Chile. Acelera callado y aparece al final.'},
 {id:'zorro',name:'Culpín',sp:'Zorro culpeo',kart:'#0d8f9c',kart2:'#ffe3b0',vel:3,ace:4,man:4,peso:2,fact:'Astuto y curioso, vive desde el altiplano hasta Tierra del Fuego.'},
 {id:'pinguino',name:'Humberto',sp:'Pingüino de Humboldt',kart:'#ffb700',kart2:'#1d2a44',vel:3,ace:3,man:5,peso:3,fact:'Anida en las costas del Pacífico. En tierra es torpe, en kart no.'},
 {id:'flamenco',name:'Rosita',sp:'Flamenco chileno',kart:'#f4f1ea',kart2:'#e8467c',vel:4,ace:4,man:2,peso:2,fact:'Su color rosado viene de lo que come en los salares.'},
 {id:'monito',name:'Lumi',sp:'Monito del monte',kart:'#7b4fc9',kart2:'#a8e05f',vel:2,ace:5,man:4,peso:1,fact:'Un marsupial diminuto de los bosques del sur. Duerme todo el invierno.'}
];
function eyes(m,x,y,z,r,white=true,turn=.35){
  for(const s of[-1,1]){
    if(white){m.sph('#ffffff',r,r*1.15,r*.7,s*x,y,z,0,s*turn,0);m.sph('#1a1210',r*.66,r*.82,r*.5,s*x*1.0,y,z+r*.42,0,s*turn,0)}
    else m.sph('#140d0b',r,r*1.12,r*.8,s*x,y,z,0,s*turn,0);
    m.sph('#ffffff',r*.26,r*.26,r*.2,s*x-r*.2,y+r*.38,z+r*.82)}
}
function ear(m,out,inn,x,y,z,w,h,tilt,back=0){for(const s of[-1,1]){m.sph(out,w,h,w*.42,s*x,y,z,back,0,-s*tilt);m.sph(inn,w*.62,h*.72,w*.3,s*x,y,z+w*.26,back,0,-s*tilt)}}
function arms(m,c,hand,r=.12){for(const s of[-1,1])m.tube([c,c,hand],[[s*.38,1.14,-.05],[s*.46,.92,.22],[s*.2,.98,.46]],r,r*.92)}
function legs(m,c,foot){for(const s of[-1,1])m.tube([c,foot],[[s*.24,.62,.2],[s*.26,.58,.72]],.15,.13)}

const MAKERS={
 pudu(b,h,t){const c='#8f4a26',d='#5e2e18',l='#d9a777';
  b.sph(c,.42,.52,.38,0,.98,-.08).sph(l,.27,.36,.2,0,.92,.16);arms(b,c,d);legs(b,c,d);
  h.sph(c,.52,.48,.5,0,0,0).sph(c,.3,.27,.34,0,-.12,.42).sph(l,.26,.16,.28,0,-.24,.44).sph('#1b1110',.13,.1,.09,0,-.02,.76);
  ear(h,c,'#e8b79a',.5,.3,-.05,.17,.27,.95);eyes(h,.27,.08,.38,.14);
  for(const s of[-1,1])h.limb('#e3d3b4',[s*.14,.42,.05],[s*.18,.72,-.02],.055,.02);
  t.sph(c,.1,.12,.13,0,.72,-.5)},
 huemul(b,h,t){const c='#a07c55',d='#6b4e33',l='#efe2cb';
  b.sph(c,.45,.56,.4,0,1,-.08).sph(l,.28,.34,.2,0,1.05,.2);arms(b,c,d);legs(b,c,d);
  h.sph(c,.48,.46,.48,0,0,0).sph(c,.27,.25,.42,0,-.12,.42).sph(l,.24,.14,.3,0,-.24,.46).sph('#1b1110',.14,.11,.09,0,-.04,.84);
  ear(h,c,l,.55,.26,-.08,.17,.36,1.05);eyes(h,.26,.08,.37,.125);
  for(const s of[-1,1]){h.tube('#e9d9b6',[[s*.17,.38,0],[s*.27,.68,-.08],[s*.3,1.02,-.04]],.07,.03);h.tube('#e9d9b6',[[s*.25,.62,-.05],[s*.36,.8,.2]],.055,.025)}
  t.sph(d,.1,.17,.1,0,.8,-.52)},
 condor(b,h,t,w){const c='#1d1d24',f='#f7f5f0',sk='#c98f84';
  b.sph(c,.47,.56,.44,0,.98,-.1);legs(b,'#cfc7bd','#8d857c');
  b.tor(f,.27,.14,0,1.42,-.02,Math.PI/2);
  h.sph(sk,.34,.36,.4,0,-.02,0).limb(sk,[0,-.5,-.02],[0,-.1,-.02],.2,.2).box('#a8605a',.09,.24,.44,0,.36,.12,.15).sph('#a8605a',.1,.16,.09,0,-.3,.3);
  h.limb('#f2e6c4',[0,-.04,.32],[0,-.06,.66],.15,.11).limb('#d9c48b',[0,-.04,.64],[0,-.24,.76],.11,.03);eyes(h,.2,.09,.29,.12);
  for(const s of[-1,1]){const g=w[s<0?0:1];
   g.sph(c,.34,.09,.36,s*.3,0,0).box(f,.55,.07,.34,s*.62,.03,.03);
   for(let i=0;i<5;i++)g.limb(c,[s*.7,0,.16-i*.13],[s*(1.42-i*.08),.06,.28-i*.24],.075,.05)}
  for(const s of[-1,0,1])t.box(c,.2,.06,.5,s*.17,.78,-.66,.25,-s*.25)},
 puma(b,h,t){const c='#cf9354',l='#f8ead3',d='#5a3a22';
  b.sph(c,.46,.54,.42,0,.97,-.08).sph(l,.29,.36,.2,0,.93,.2);arms(b,c,l,.14);legs(b,c,l);
  h.sph(c,.55,.49,.5,0,0,0).sph(l,.17,.14,.18,-.13,-.17,.44).sph(l,.17,.14,.18,.13,-.17,.44).sph(l,.18,.1,.14,0,-.3,.38).sph('#d9807a',.1,.07,.07,0,-.06,.6);
  for(const s of[-1,1]){h.sph(d,.035,.13,.06,s*.29,-.12,.47,0,s*.5,s*.3);h.sph(l,.12,.06,.06,s*.25,.24,.42)}
  ear(h,d,'#f0c9a4',.38,.42,-.05,.17,.17,.5);eyes(h,.24,.06,.4,.13);
  t.tube([c,c,c,c,d],[[0,.7,-.45],[.1,.8,-.85],[.22,1.1,-1.1],[.2,1.45,-1.12],[.1,1.68,-.98]],.1,.12)},
 zorro(b,h,t){const c='#c9682c',g='#8b8178',l='#fbf0de',d='#2a1c17';
  b.sph(g,.42,.53,.38,0,.98,-.12).sph(l,.28,.38,.2,0,.95,.16);arms(b,c,d);legs(b,c,d);
  h.sph(c,.5,.43,.45,0,0,0).sph(l,.24,.2,.2,-.25,-.16,.24).sph(l,.24,.2,.2,.25,-.16,.24).limb(c,[0,-.06,.3],[0,-.13,.78],.2,.09).limb(l,[0,-.15,.3],[0,-.18,.74],.17,.07).sph(d,.09,.08,.08,0,-.1,.84);
  for(const s of[-1,1]){h.add(new THREE.ConeGeometry(.2,.52,10),c,s*.32,.52,-.04,0,0,-s*.22,1,1,.55);h.add(new THREE.ConeGeometry(.12,.36,10),d,s*.32,.5,.06,0,0,-s*.22,1,1,.45)}
  eyes(h,.23,.07,.35,.12);
  t.sph(c,.17,.17,.4,0,.85,-.75,.5).sph(g,.24,.24,.42,.03,1.14,-1.05,.9).sph(d,.17,.17,.24,.05,1.45,-1.2,1.1)},
 pinguino(b,h,t,w){const c='#20232e',l='#fafafa',p='#f0a19c';
  b.sph(c,.48,.62,.43,0,.98,-.1).sph(l,.38,.52,.3,0,.94,.1).tor(c,.31,.05,0,1.02,.2,.12,0,0,Math.PI);
  for(const s of[-1,1])b.sph('#3a3434',.17,.07,.25,s*.25,.6,.68);
  h.sph(c,.48,.45,.46,0,0,0);for(const s of[-1,1]){h.tor(l,.3,.065,s*.3,-.02,.13,0,s*1.05,s*1.2,4.2);h.sph(p,.11,.1,.1,s*.12,-.02,.42)}
  h.limb('#2e2a2b',[0,-.06,.4],[0,-.1,.76],.13,.06).sph('#2e2a2b',.06,.09,.06,0,-.14,.76).sph(p,.14,.06,.12,0,-.17,.42);eyes(h,.23,.13,.36,.115);
  for(const s of[-1,1])w[s<0?0:1].sph(c,.1,.42,.2,s*.12,-.3,.05,-.35,0,s*.35).sph(l,.05,.3,.13,s*.05,-.3,.09,-.35,0,s*.35);
  t.sph(c,.16,.08,.22,0,.58,-.52)},
 flamenco(b,h,t,w){const c='#f78fae',d='#e4486f',l='#ffd3dc';
  b.sph(c,.4,.42,.5,0,.92,-.12);for(const s of[-1,1])b.tube(['#d9a3a0','#c0556b'],[[s*.2,.62,.2],[s*.26,.6,.7]],.07,.07);
  b.tube(c,[[0,1.1,.2],[0,1.38,.34],[0,1.62,.24],[0,1.82,.06]],.15,.12);
  h.tube(c,[[0,-.22,-.02],[0,.18,-.06],[0,.44,.04]],.12,.14).sph(l,.27,.25,.31,0,.5,.14);
  h.limb('#fbeee6',[0,.48,.36],[0,.38,.62],.12,.1).tube('#1c1719',[[0,.38,.62],[0,.18,.7]],.1,.05);eyes(h,.18,.57,.26,.1);
  for(const s of[-1,1])w[s<0?0:1].sph(d,.12,.26,.44,s*.06,-.22,-.05,.2,0,s*.2).sph(c,.1,.18,.4,s*.13,-.14,0,.2,0,s*.2);
  for(const s of[-1,0,1])t.sph(s?c:d,.11,.09,.26,s*.13,.98,-.66,.5,-s*.3)},
 monito(b,h,t){const c='#9a8069',l='#efe3cf',d='#3b2a22';
  b.sph(c,.39,.47,.36,0,.92,-.08).sph(l,.26,.33,.18,0,.9,.15);arms(b,c,'#e8b7a4',.1);legs(b,c,'#e8b7a4');
  h.sph(c,.54,.48,.47,0,0,0).sph(l,.3,.2,.26,0,-.2,.3).limb(c,[0,-.06,.3],[0,-.13,.64],.2,.08).sph('#e58f8c',.075,.065,.06,0,-.1,.68);
  for(const s of[-1,1])h.sph('#5e463a',.21,.22,.12,s*.26,.06,.34,0,s*.4);
  ear(h,c,'#eeb5a5',.46,.38,-.05,.21,.22,.75);eyes(h,.26,.06,.41,.155,false);
  t.tube([c,c,c,d,d],[[0,.66,-.42],[0,.72,-.85],[.05,1.05,-1.08],[.1,1.32,-.95],[.1,1.3,-.74]],.13,.07)}
};
const HEADY={flamenco:1.9,condor:1.82,monito:1.64,pudu:1.72};

function chassis(a){
  const m=new Mk(),c=a.kart,k=a.kart2,g='#30323a';
  m.box(g,1.2,.14,2.3,0,.34,0).sph(c,.56,.27,.8,0,.5,.92).sph(k,.2,.12,.62,0,.7,.95,.12);
  for(const s of[-1,1]){m.sph(c,.25,.23,.74,s*.72,.48,-.02).box(k,.06,.09,.9,s*.95,.5,-.02);
    m.limb(g,[s*.4,.4,.92],[s*.92,.4,.92],.06).limb(g,[s*.4,.42,-.85],[s*.92,.42,-.85],.07);
    m.limb('#c9ccd2',[s*.28,.62,-1.0],[s*.34,.78,-1.42],.09,.11).sph('#ffb347',.08,.08,.03,s*.34,.79,-1.44);
    m.sph('#fff6cf',.12,.1,.08,s*.3,.56,1.58);m.box(g,.07,.36,.07,s*.5,.86,-1.12)}
  m.box(c,.86,.62,.14,0,.86,-.56,-.18).box('#54575f',.72,.3,.46,0,.58,-.92).box(k,1.36,.07,.36,0,1.05,-1.14,.12).box(c,.07,.2,.42,-.68,1.08,-1.14).box(c,.07,.2,.42,.68,1.08,-1.14);
  m.limb('#dfe2e8',[-.62,.4,1.62],[.62,.4,1.62],.08).tor('#22242a',.2,.04,0,.98,.5,-.5).limb('#22242a',[0,.94,.52],[0,.66,.8],.04);
  return m.mesh();
}
let _wheelG;function wheelMesh(){
  if(!_wheelG)_wheelG=new Mk().cyl('#1c1d22',.4,.4,.34,0,0,0,0,0,Math.PI/2,18).cyl('#eceef2',.22,.22,.36,0,0,0,0,0,Math.PI/2,10).box('#9aa0aa',.38,.36,.07,0,0,0).box('#9aa0aa',.38,.07,.36,0,0,0).geo();
  const w=new THREE.Mesh(_wheelG,MAT);w.castShadow=true;return w}
function makeRacer(a){
  const root=new THREE.Group(),tilt=new THREE.Group();root.add(tilt);tilt.add(chassis(a));
  const wheels=[[-.95,.4,.92],[.95,.4,.92],[-.95,.4,-.85],[.95,.4,-.85]].map(p=>{const g=new THREE.Group(),w=wheelMesh();g.position.set(...p);g.add(w);tilt.add(g);g.w=w;return g});
  const b=new Mk(),h=new Mk(),t=new Mk(),w=[new Mk(),new Mk()];MAKERS[a.id](b,h,t,w);
  const driver=new THREE.Group();tilt.add(driver);driver.position.y=.05;driver.add(b.mesh());
  const head=h.mesh();head.position.set(0,HEADY[a.id]||1.76,.04);driver.add(head);
  const tail=t.mesh();driver.add(tail);
  const wings=w[0].parts.length?w.map((m,i)=>{const x=m.mesh();x.position.set(i?.4:-.4,1.2,-.1);driver.add(x);return x}):null;
  const hat=new THREE.Mesh(itemGeo('chupalla'),MAT);hat.scale.setScalar(1.7);hat.position.y=3.1;hat.visible=false;root.add(hat);
  root.scale.setScalar(1.12);
  return{root,tilt,wheels,driver,head,tail,wings,hat};
}

// Objetos
const ITEMS={
 empanada:{name:'Empanada de pino',d:'Turbo inmediato'},sopaipilla:{name:'Sopaipilla',d:'Se lanza hacia adelante'},
 pebre:{name:'Pebre picante',d:'Charco resbaloso para el que viene atrás'},volantin:{name:'Volantín',d:'Persigue al corredor de adelante'},
 chupalla:{name:'Chupalla',d:'Te protege de un golpe'},temblor:{name:'Temblor',d:'Sacude a todos los que van adelante'}
};
const _ig={};
function itemGeo(id){
  if(_ig[id])return _ig[id];const m=new Mk(),r=rng(5);
  if(id==='empanada'){m.sph((x,y)=>y>.0?'#e9a94f':'#d18a35',.8,.55,.3,0,0,0);
    for(let i=0;i<=12;i++){const a=Math.PI*i/12;m.sph('#c47a2b',.12,.12,.15,Math.cos(a)*.82,Math.sin(a)*.56,0)}
    m.box('#d18a35',1.6,.14,.3,0,-.1,0);for(const x of[-.3,.05,.4])m.sph('#8a4b1b',.05,.05,.05,x,.2,.28)}
  if(id==='sopaipilla'){m.cyl('#e8962e',.72,.68,.2,0,0,0,Math.PI/2,0,0,22).tor('#c9721c',.7,.1,0,0,0);for(let i=0;i<7;i++){const a=i*TAU/6,k=i<6?.38:0;m.sph('#8c4a12',.06,.06,.13,Math.cos(a)*k,Math.sin(a)*k,0)}}
  if(id==='pebre'){m.cyl('#5b3425',.75,.45,.5,0,-.15,0).tor('#6f4230',.74,.08,0,.1,0,Math.PI/2).cyl('#c9331f',.68,.68,.08,0,.1,0);
    for(let i=0;i<26;i++){const a=r()*TAU,k=r()*.58;m.box(['#3f9b3a','#fff3dd','#e8442c','#76c043'][i%4],.14,.1,.12,Math.cos(a)*k,.17,Math.sin(a)*k,r(),r()*3,0)}}
  if(id==='volantin'){const s=new THREE.Shape();s.moveTo(0,.9);s.lineTo(.8,0);s.lineTo(0,-.9);s.lineTo(-.8,0);
    m.add(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),(x,y)=>y>.0?'#ffffff':'#d52b1e');
    const q=new THREE.Shape();q.moveTo(0,.9);q.lineTo(0,0);q.lineTo(-.8,0);m.add(new THREE.ExtrudeGeometry(q,{depth:.07,bevelEnabled:false}),'#1746a2',0,0,-.01);
    m.limb('#8a6a3e',[0,.9,.08],[0,-.9,.08],.03).limb('#8a6a3e',[-.8,0,.08],[.8,0,.08],.03);
    [['#ffd23f',-1.05],['#1746a2',-1.25],['#d52b1e',-1.45]].forEach(([c,y],i)=>m.box(c,.32,.12,.05,i%2?.1:-.08,y,0,0,0,i%2?.5:-.5))}
  if(id==='chupalla')m.cyl('#e9c877',.95,.95,.07,0,0,0,0,0,0,28).cyl('#edd08a',.46,.52,.38,0,.2,0,0,0,0,24).cyl('#c8202f',.525,.54,.12,0,.1,0,0,0,0,24).tor('#cda656',.94,.05,0,0,0,Math.PI/2);
  if(id==='temblor'){m.cyl((x,y)=>y>.2?'#ffffff':'#4c4658',.2,.85,1.1,0,-.05,0,0,0,0,9).cyl('#ff5a1f',.17,.17,.1,0,.52,0);
    for(let i=0;i<9;i++){const a=i*2.4;m.sph(i%2?'#ff7a1f':'#ffc93c',.12,.12,.12,Math.cos(a)*(.1+i*.045),.7+i*.05,Math.sin(a)*(.1+i*.045))}m.limb('#ff5a1f',[.12,.5,.14],[.42,-.45,.52],.05,.09)}
  return _ig[id]=m.geo();
}
function copihueGeo(){const m=new Mk();for(let i=0;i<6;i++){const a=i*TAU/6;m.sph(i%2?'#e0163f':'#f0385b',.17,.5,.1,Math.sin(a)*.2,-.05,Math.cos(a)*.2,-Math.cos(a)*.22,a*0,Math.sin(a)*.22)}
  return m.sph('#ffe9a8',.09,.3,.09,0,-.38,0).limb('#3f8f3a',[0,.4,0],[.08,.75,0],.05).sph('#3f8f3a',.3,.05,.14,.28,.62,0,0,0,.5).geo()}
function lapisGeo(){const r=rng(3);return new Mk().ico(()=>r()<.12?'#f2c14e':r()<.5?'#2450c4':'#17369a',1,1.15,1,0,0,0).geo()}

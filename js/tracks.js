// Seis circuitos de norte a sur (y la isla). pts: [x, z, altura, puente?]
const HW=8.5, SHOULDER=6;
const FAR=(x,z,cx,cz,rx,rz)=>Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
const TRACKS=[
{id:'atacama',name:'Valle de la Luna',region:'San Pedro de Atacama',lat:-22.9,
 fact:'El desierto no polar más seco del mundo. Al fondo, el volcán Licancabur; entre las dunas, flamencos, géiseres y noches llenas de estrellas.',
 sky:['#2b3f86','#e58a72','#ffd3a0'],stars:.55,sun:{p:[-.75,.38,.35],c:'#ffc48a',i:2.7},hemi:['#d6c6ea','#c98458',1.6],fog:['#eeb493',170,1150],
 pts:[[180,40,2],[180,-60,2],[155,-150,6],[60,-190,12],[-10,-140,14],[-60,-60,10],[-145,-90,6],[-210,-30,3],[-190,65,2],[-110,95,2],[-60,170,4],[40,195,8],[100,130,6],[150,125,3]],
 base:(x,z)=>{const n=fbm(x*.012+5,z*.012),r=1-Math.abs(noise(x*.017,z*.017+30)*2-1);let h=2+n*16+Math.pow(r,3)*26*smooth(.35,.7,n);return lerp(h,-2.5,FAR(x,z,-20,60,75,48)*1.25>.35?smooth(.35,.8,FAR(x,z,-20,60,75,48)*1.25):0)},
 color:(h,s,n)=>h<.35?'#f3e9df':s>.55?(Math.sin(h*1.3+n*3)>0?'#b9613a':'#d27a4a'):n>.55?'#efb47c':'#e3a06a',
 water:{y:-.4,a:'#3fb0b4',b:'#1d6f86'},road:'tierra',curb:['#fff3e0','#d4502c'],fence:'piedra',fcol:['#f1dfc8','#e2c3a0'],
 ring:{amp:120,mask:()=>1,col:(h,n)=>h>88+n*25?'#f6e7de':n>.5?'#8f4c43':'#a65f49'},
 song:{seed:11,root:220,minor:1,bpm:104,lead:'zampona'},
 deco(T){
  T.volcano(620,-.12,330,205,'#7b4a4e','#5d3b48','#fbeee8',.83);T.volcano(780,.42,300,150,'#8f5650','#6d434c','#fbeee8',.9);
  const cac=new Mk();cac.limb('#5f7f45',[0,0,0],[0,5,0],.5,.42).sph('#5f7f45',.42,.42,.42,0,5,0);
  cac.tube('#6b8c4d',[[0,2,0],[1.2,2.2,0],[1.35,3.8,0]],.32,.28).tube('#6b8c4d',[[0,2.8,0],[-1.1,3,0],[-1.2,4.4,0]],.3,.26).sph('#fff2d2',.2,.2,.2,0,5.45,0);
  T.scatter(cac,{n:90,min:17,max:75,s:[.8,1.5]});
  T.scatter(rock('#b8603a','#8f4630',4),{n:120,min:17,max:140,s:[.6,3.2],flat:1});
  T.scatter(new Mk().ico('#d8b25a',.8,.6,.8,0,.35,0).ico('#e5c878',.5,.5,.5,.5,.4,.3),{n:180,min:16,max:90,s:[.5,1.2],flat:1});
  // la mano gigante de piedra
  const mano=new Mk(),k='#d9b08a';mano.sph(k,3.1,4.6,1.5,0,3,0);[[-2.3,6.2,-3.5,11.6],[-.8,7,-1.1,14.4],[.7,7,.9,15],[2.1,6.4,2.9,13.2]].forEach(f=>mano.tube(k,[[f[0],f[1]-1.5,0],[(f[0]+f[2])/2,(f[1]+f[3])/2,.3],[f[2],f[3],0]],.95,.68));mano.tube(k,[[2.6,2.6,0],[4.6,5,.5],[5.5,8,.4]],1.05,.75);
  T.put(mano,155,20,{ry:.2,s:1.35,near:[0,.045,-27]});T.put(mano,0,0,{s:1.1,near:[0,.53,25]});
  T.animal('flamenco',[[-20,60],[-28,66],[-12,54],[-35,55],[2,66],[-6,72],[-42,68],[10,58],[-20,48],[-50,60],[16,70]],1.5,-.6);
  const ll=camel('#efe3d0','#c98f5a');T.scatter(ll,{n:26,min:17,max:42,s:[1.1,1.5]});
  const ob=new Mk();ob.cyl('#e9edf2',1.6,2.4,3,0,1.5,0).box('#c9d1da',1.6,2.4,1.6,0,4,0).add(new THREE.SphereGeometry(5,18,8,0,TAU,0,1.05),'#ffffff',0,2.2,2.4,-2.4,0,0,1,1,1).limb('#7b8794',[0,5,1],[0,9,6],.15);
  for(let i=0;i<7;i++)T.put(ob,-100+i*17,10+Math.sin(i*2)*14,{ry:2.2,s:1.1});
  for(let i=0;i<6;i++)T.steam(70+Math.cos(i*1.3)*34,-60+Math.sin(i*1.9)*34);
 }},
{id:'valpo',name:'Cerros de Valparaíso',region:'Valparaíso',lat:-33,
 fact:'Su barrio histórico es Patrimonio de la Humanidad desde 2003. Los ascensores trepan los cerros desde 1883, entre casas de todos los colores.',
 sky:['#1f74d1','#7cc4f2','#e3f4fb'],sun:{p:[-.5,.75,.3],c:'#fff3d8',i:2.8},hemi:['#cfe8ff','#8a7a66',1.35],fog:['#cfe8f4',220,1300],
 pts:[[-152,60,3],[-152,-60,3],[-140,-150,3],[-60,-195,8],[20,-155,18],[35,-60,26],[110,-30,32],[165,-95,30],[212,-15,26],[205,60,25],[155,98,23],[95,85,20],[45,130,14],[-10,195,8],[-105,175,4]],
 base:(x,z)=>{const n=fbm(x*.011,z*.011);return lerp(-9,2.4,smooth(-190,-168,x))+44*smooth(-110,190,x)*(.55+.8*n)+n*3},
 color:(h,s,n)=>h<1.2?'#d9c59a':s>.75?'#a98660':n>.5?'#7fa04e':'#94ad5c',
 water:{y:0,a:'#2fa3c7',b:'#0f5c99'},road:'adoquin',curb:['#ffc21a','#22252e'],fence:'muro',fcol:['#e4572e','#ffc21a','#2e9cca','#f06ba0','#6cc04a','#ffffff'],
 ring:{amp:95,mask:a=>smooth(-.25,.35,Math.cos(a)),col:(h,n)=>n>.5?'#7d9a66':'#8aa577'},
 song:{seed:23,root:196,minor:0,bpm:122,lead:'acordeon'},
 deco(T){
  const ho=new Mk(),W='#ffffff';ho.box(W,6,7,6,0,3.5,0).box('#6d5a55',6.7,.5,6.7,0,7.2,0).box('#a9483a',5.4,.7,5.4,0,7.7,0);
  for(const y of[2.2,5.2])for(const s of[-1.7,0,1.7]){ho.box('#fffaf0',1.2,1.6,.2,s,y,3).box('#37536b',.9,1.3,.26,s,y,3.02);ho.box('#fffaf0',.2,1.6,1.2,3,y,s).box('#37536b',.26,1.3,.9,3.02,y,s).box('#37536b',.26,1.3,.9,-3.02,y,s).box('#37536b',.9,1.3,.26,s,y,-3.02)}
  ho.box('#5a3a2a',1.1,2.2,.3,0,1.1,3.05).box('#e9e0d0',6.4,.16,1.3,0,3.75,3.5).box(W,6,-0+4,6,0,-2,0);
  const h2=new Mk();h2.box(W,7,5,6,0,2.5,0).box(W,7,5,6,0,-2.4,0);h2.add(new THREE.CylinderGeometry(.01,4.6,2.6,4),'#b5523f',0,6.3,0,0,Math.PI/4,0,1.1,1,.95);for(const s of[-2.1,0,2.1])h2.box('#fffaf0',1.3,1.7,.2,s,3,3).box('#37536b',1,1.4,.26,s,3,3.02).box('#37536b',1,1.4,.26,s,3,-3.02);for(const s of[-1.4,1.4])h2.box('#37536b',.26,1.4,1,3.52,3,s).box('#37536b',.26,1.4,1,-3.52,3,s);
  const cols=['#ef5b45','#ffc93c','#3aa6d0','#f58fb0','#7ccf6b','#a06cd5','#ff9142','#f4efe2','#2fb8a6'];
  const ok=x=>x>-140;T.scatter(ho,{n:560,min:21,max:120,s:[.85,1.35],ok,col:cols,gap:7.6,ry:-Math.PI/2,jit:.25});T.scatter(h2,{n:420,min:21,max:140,s:[.85,1.3],ok,col:cols,gap:7.6,ry:-Math.PI/2,jit:.25});
  T.scatter(tree('#5c8f3c','#6fa548'),{n:120,min:17,max:120,s:[.7,1.2],ok,gap:5});
  T.scatter(palm(),{n:46,min:16.5,max:20,s:[1,1.35],ok:(x,z)=>x<-90,gap:9});
  T.funicular([-108,-70],[-28,-62]);T.funicular([-108,70],[-34,66]);
  const gr=new Mk(),y='#e8a11c';for(const s of[-3,3])for(const d of[-3,3])gr.box(y,.9,22,.9,s,11,d);gr.box(y,7,1.4,7,0,22,0).box(y,1.6,1.6,34,0,24,-6).limb(y,[0,32,2],[0,24.6,-22],.25).box(y,.9,9,.9,0,28,2).box('#2c3a4b',2.4,2,3,1.8,22.4,-2);
  for(let i=0;i<4;i++)T.put(gr,-222,-120+i*42,{ry:Math.PI/2,y:0,s:1});
  const sh=new Mk();sh.box('#b3262e',11,6,54,0,1.6,0).add(new THREE.ConeGeometry(7.8,10,4),'#b3262e',0,1.6,30,Math.PI/2,Math.PI/4,0,.98,1,.42).box('#f5f5f0',9,11,7,0,9.5,-21);const cc=['#e4572e','#2e7bb8','#ffc21a','#3a9d5d','#d8d8d8'];for(let i=0;i<5;i++)for(let j=0;j<3;j++)for(let q=0;q<3;q++)sh.box(cc[(i*7+j*3+q*5)%5],3,2.6,7,(j-1)*3.2,6+q*2.7,-10+i*7.6);
  T.put(sh,-262,-60,{y:0});T.put(sh,-330,120,{y:0,ry:.7});T.boats([[-196,20],[-206,52],[-192,84],[-212,-10],[-200,112],[-230,70],[-222,150]]);
  T.scatter(lamp(),{n:60,min:15.8,max:16.6,s:[1,1],gap:14});
 }},
{id:'araucania',name:'Bosque de Araucarias',region:'La Araucanía',lat:-39.4,
 fact:'Las araucarias pueden vivir más de mil años. El volcán Villarrica, uno de los más activos de Sudamérica, humea sobre el lago.',
 sky:['#2a78c9','#9ad3ee','#f3f3dc'],sun:{p:[.5,.6,.55],c:'#fff0cc',i:2.7},hemi:['#cde9ff','#5b6f3c',1.3],fog:['#cfe5e6',190,1250],
 pts:[[0,-155,4],[95,-160,5],[170,-110,8],[205,-20,14],[155,50,12],[190,130,8],[110,190,6],[20,150,4],[-60,115,3.4,1],[-135,150,6],[-205,85,10],[-160,10,12],[-205,-70,9],[-110,-145,5]],
 base:(x,z)=>{const n=fbm(x*.01+2,z*.01+8);const L=Math.max(FAR(x,z,0,0,108,86),FAR(x,z,-62,100,34,62));return lerp(4+n*20,-9,smooth(.3,.68,L))},
 color:(h,s,n)=>h<.9?'#b9a988':s>.7?'#7a6a55':n>.6?'#5d9440':n>.4?'#6da548':'#4c8238',
 water:{y:0,a:'#2f9fb8',b:'#125a86'},road:'asfalto',curb:['#ffffff','#2f8f4e'],fence:'madera',fcol:['#8a6242','#9c7350'],
 ring:{amp:120,mask:()=>1,col:(h,n)=>h>95+n*30?'#f7fbff':n>.5?'#4f7a55':'#5c8a62'},
 song:{seed:37,root:174.6,minor:1,bpm:112,lead:'zampona'},
 deco(T){
  T.volcano(560,-.05,300,215,'#5d5a63','#4a5a4c','#ffffff',.48,1);
  T.scatter(araucaria(),{n:330,min:17,max:150,s:[.75,1.5],gap:6});T.scatter(tree('#3f7a35','#4f8f3f'),{n:260,min:18,max:150,s:[.8,1.5],gap:5});
  T.scatter(rock('#8b8a88','#6c6e70',2),{n:70,min:16.5,max:100,s:[.5,1.8],flat:1});flowers(T,['#ffd84a','#c98bff','#ffffff','#ff7aa0'],420);
  const ru=new Mk();ru.add(new THREE.SphereGeometry(5,16,8,0,TAU,0,Math.PI/2),(x,y)=>Math.sin(y*7)>.2?'#c9a55c':'#b08d48',0,0,0,0,0,0,1.25,1.15,1).box('#3a271a',2.2,3,.6,0,1.5,4.8).limb('#7b5a38',[-1.4,0,5.1],[-1.4,3.4,5],.18).limb('#7b5a38',[1.4,0,5.1],[1.4,3.4,5],.18).limb('#7b5a38',[-1.6,3.4,5],[1.6,3.4,5],.18);
  T.scatter(ru,{n:9,min:22,max:42,s:[1,1.2],gap:30,face:1});
  T.boats([[30,20],[-30,-25],[60,-10],[-62,60]]);T.animal('huemul',[[60,-100],[-90,-95],[130,95]],1.4,0,1);
 }},
{id:'chiloe',name:'Palafitos de Chiloé',region:'Castro, Chiloé',lat:-42.5,
 fact:'Casas de colores sobre pilotes que esperan la marea. Dieciséis iglesias de madera del archipiélago son Patrimonio de la Humanidad.',
 sky:['#4b83b5','#a9cbd9','#f1ead8'],sun:{p:[-.55,.42,-.4],c:'#ffe6bf',i:2.4},hemi:['#d4e4ee','#5a7048',1.4],fog:['#d3dfe0',120,850],
 pts:[[-60,180,3.4],[-150,165,4],[-205,85,8],[-150,10,6],[-195,-70,4],[-130,-150,3.4,1],[-30,-172,3.4,1],[50,-120,5],[130,-165,9],[205,-90,12],[160,0,10],[205,80,6],[135,155,3.4,1],[40,150,3.4,1]],
 base:(x,z)=>{const n=fbm(x*.011+20,z*.011);const L=Math.max(FAR(x,z,-5,10,105,92),FAR(x,z,-80,-185,75,62),FAR(x,z,90,185,72,62));return lerp(4+n*15,-7,smooth(.3,.62,L))},
 color:(h,s,n)=>h<1?'#a89c80':n>.55?'#6fa94a':n>.4?'#5f9a42':'#82b554',
 water:{y:0,a:'#5a9fa8',b:'#2a5f77'},road:'asfalto',curb:['#ffffff','#e0a100'],fence:'madera',fcol:['#a58a6a','#8d745a'],
 ring:{amp:60,mask:a=>.35+.65*noise(a*2+9,3),col:(h,n)=>n>.5?'#5f8a5c':'#6f9a68'},
 song:{seed:41,root:196,minor:0,bpm:128,lead:'acordeon'},
 deco(T){
  T.volcano(720,.22,230,170,'#6f7e8d','#64798a','#ffffff',.42);
  const pf=new Mk(),W='#ffffff';for(const x of[-2.6,0,2.6])for(const z of[-3,0,3])pf.limb('#5a4636',[x,-7,z],[x,3.2,z],.2);pf.box('#7a5f48',7.4,.35,9.4,0,3.2,.8);
  pf.box((x,y)=>Math.sin(y*9)>-.2?W:'#dcdcdc',6,5,6,0,5.8,0).box(W,6,5,6,0,5.8,0);pf.box('#5f6771',4.9,.3,7,-1.75,9.3,0,0,0,.72).box('#5f6771',4.9,.3,7,1.75,9.3,0,0,0,-.72).add(new THREE.CylinderGeometry(3.05,3.05,5.9,3),W,0,8.6,0,Math.PI/2,0,0,1,1,1).box('#f7f3e8',1.5,1.7,.2,-1.5,6.2,3).box('#2f4658',1.2,1.4,.26,-1.5,6.2,3.03).box('#f7f3e8',1.3,3,.2,1.3,4.9,3).box('#6b3f2a',1,2.7,.26,1.3,4.8,3.03).box('#2f4658',.26,1.4,1.4,3,6.2,0).box('#2f4658',.26,1.4,1.4,-3,6.2,0).box('#2f4658',1.4,1.4,.26,0,6.2,-3.03);
  const cols=['#e8503a','#f2b632','#3b8fc2','#58ae64','#e98bb0','#8c6bc4','#f07f3a','#efe8d8','#36a79c'];
  T.along(pf,[[-172,-172],[14,-190]],15,{off:0,y:0,ry:0,col:cols,wet:1});T.along(pf,[[-150,-122],[0,-140]],0,{});T.along(pf,[[-140,-118],[10,-143]],12.5,{y:0,ry:Math.PI,col:cols,wet:1});T.along(pf,[[20,190],[160,196]],12,{y:0,ry:Math.PI,col:cols,wet:1});T.along(pf,[[40,117],[130,121]],12,{y:0,ry:0,col:cols,wet:1});
  // iglesia de madera amarilla y violeta
  const ig=new Mk(),A='#f4b23c',V='#7a4f9e';ig.box(A,14,9,24,0,4.5,-10).box('#c9ccd2',9.6,.5,25,-3.7,11.2,-10,0,0,.62).box('#c9ccd2',9.6,.5,25,3.7,11.2,-10,0,0,-.62).box(A,16,11,5,0,5.5,4).box(V,16.6,.7,5.6,0,11.2,4);
  for(const s of[-1,1]){ig.box(A,4.4,7,4.4,s*5.6,15,4).box(V,5,.6,5,s*5.6,18.6,4).add(new THREE.CylinderGeometry(1.7,2.2,4,8),A,s*5.6,20.8,4).cyl(V,.05,2.4,7,s*5.6,26.2,4,0,0,0,8).box('#ffffff',.25,2.4,.25,s*5.6,30.6,4).box('#ffffff',1.3,.25,.25,s*5.6,30.9,4).box('#3b2a4a',1.4,3,.3,s*5.6,15,6.3)}
  ig.add(new THREE.CylinderGeometry(4,4,4.6,3),A,0,13,4,Math.PI/2,0,0).cyl('#3b2a4a',1.6,1.6,.4,0,8.2,6.5,Math.PI/2);for(const x of[-4.6,0,4.6])ig.box(V,2.6,5,.4,x,2.5,6.5).cyl(V,1.3,1.3,.4,x,5,6.5,Math.PI/2);
  T.put(ig,0,0,{s:1.15,near:[0,.93,-33],face:1});T.put(ig,0,0,{s:.9,near:[0,.62,-32],face:1});
  T.boats([[-20,10],[10,-30],[30,40],[-50,-10],[-70,-200],[-110,-196],[70,196],[110,205],[0,60],[50,0],[-20,-70]]);
  T.scatter(tree('#3f7f42','#5a9a4a'),{n:240,min:17,max:140,s:[.7,1.4],gap:6});T.scatter(sheep(),{n:60,min:17,max:60,s:[1,1.3]});flowers(T,['#ffe14a','#ffd000','#ffffff'],500);
 }},
{id:'paine',name:'Torres del Paine',region:'Magallanes',lat:-51,
 fact:'Tres torres de granito que superan los 2.800 metros, lagos turquesa y témpanos. Reserva de la Biosfera desde 1978, y tierra de pumas y guanacos.',
 sky:['#2f6fc0','#a7cdea','#fbe6dc'],sun:{p:[.6,.42,.3],c:'#ffe9cf',i:2.7},hemi:['#d6e8ff','#7d7a5a',1.3],fog:['#dbe6ee',210,1500],
 pts:[[205,120,4],[205,20,4],[165,-70,8],[205,-155,14],[115,-210,20],[25,-170,22],[-10,-85,16],[-85,-62,12],[-120,-130,15],[-170,-148,14],[-215,-90,12],[-205,20,6],[-130,95,4,1],[-40,68,4,1],[45,60,5],[75,150,8],[155,195,6]],
 base:(x,z)=>{const n=fbm(x*.01+40,z*.01+4);const L=FAR(x,z,-82,95,112,62);return lerp(5+n*24+smooth(-60,-260,z)*14,-8,smooth(.32,.66,L))},
 color:(h,s,n)=>h<1?'#cfd3cf':h>33+n*8?'#f4f8fb':s>.7?'#8a8681':n>.58?'#c9b25e':n>.42?'#a8a552':'#8f9a4a',
 water:{y:0,a:'#4fd0cf',b:'#1f8fae'},road:'ripio',curb:['#ffffff','#1f7fb5'],fence:'piedra',fcol:['#a8a49c','#8e8b86'],
 ring:{amp:230,mask:()=>1,col:(h,n)=>h>120+n*50?'#f8fbff':h>70?'#7e8593':n>.5?'#8d8c7a':'#7c8474'},
 song:{seed:53,root:164.8,minor:1,bpm:116,lead:'charango'},
 deco(T){
  T.torres(560,-.1);const pi=new Mk();const pc=(x,y)=>y>4?'#ffffff':'#8fd4ef';pi.ico(pc,5,5,4,0,1,0,.3,.5).ico(pc,3.4,6.5,3,3.4,1.6,1,.1,1).ico(pc,3,3.6,3,-4,.6,1);
  for(const p of[[-110,130],[-70,125],[-140,140],[-40,110],[-95,60],[-160,120]])T.put(pi,p[0],p[1],{y:0,ry:p[0],s:.7+hash2(p[0],p[1])*.7,flat:1});
  T.scatter(tree('#c2542d','#d9702f',1),{n:190,min:17,max:140,s:[.6,1.15],gap:5,ok:(x,z,h)=>h<30});T.scatter(tree('#4f7a3c','#64904a',1),{n:170,min:18,max:150,s:[.6,1.1],gap:5,ok:(x,z,h)=>h<30});
  T.scatter(camel('#c98a52','#f3e6d2'),{n:44,min:17,max:60,s:[1.1,1.5]});T.scatter(rock('#97938c','#75736f',7),{n:120,min:17,max:140,s:[.5,2.8],flat:1});T.scatter(new Mk().ico('#d9c06a',.9,.6,.9,0,.4,0),{n:260,min:15.8,max:80,s:[.5,1.2],flat:1});
  T.animal('puma',[[60,-120],[-60,-100]],1.5,0,1);T.condors();
 }},
{id:'rapanui',name:'Amanecer en Tongariki',region:'Rapa Nui',lat:-27.1,
 fact:'Quince moáis de espaldas al mar en el ahu Tongariki. La isla está a unos 3.700 km de la costa de Chile, en medio del Pacífico.',
 sky:['#3b4a9c','#f08e8a','#ffe3a6'],stars:.25,sun:{p:[.35,.3,.8],c:'#ffd09a',i:2.7},hemi:['#ecd0e6','#8f9560',1.65],fog:['#f6bfa4',200,1300],
 pts:[[-40,175,6],[60,182,6],[150,150,8],[195,60,14],[125,5,20],[175,-75,16],[120,-165,10],[20,-172,8],[-40,-100,14],[-115,-150,10],[-205,-105,6],[-195,-30,8],[-135,15,13],[-130,70,12],[-190,115,8],[-165,170,6],[-110,185,6]],
 base:(x,z)=>{const n=fbm(x*.011+60,z*.011+60),r=Math.hypot(x,z);let h=4+n*12+30*FAR(x,z,30,-50,75,60)-26*FAR(x,z,30,-50,30,26);return lerp(h,-12,smooth(250,292,r+n*30-10))},
 color:(h,s,n)=>h<1.3?'#e8d3a4':s>.75?'#7c5a48':n>.55?'#9fb054':n>.42?'#86a048':'#b7b562',
 water:{y:0,a:'#3fb7c9',b:'#1b4f9a'},road:'tierra',curb:['#fff2df','#b0413a'],fence:'piedra',fcol:['#5b4f4c','#6d605b'],
 ring:null,song:{seed:67,root:185,minor:0,bpm:118,lead:'charango'},
 deco(T){
  const mo=moai();for(let i=0;i<15;i++)T.put(mo,-62+i*9.2,222+Math.sin(i*.2)*2,{ry:Math.PI,y:9,s:1.35+hash2(i,4)*.55,key:i==9?'hat':0});
  const ahu=new Mk();ahu.box('#6a5c57',142,9,13,0,0,0).box('#7d6e67',142,3,8,0,2,-9,.3);T.put(ahu,2,223,{y:4.4});
  T.scatter(mo,{n:46,min:17,max:75,s:[.8,1.7],gap:11,ok:(x,z,h)=>h>5&&Math.hypot(x-30,z+50)<150,face:1,sink:1.5});T.scatter(mo,{n:22,min:18,max:36,s:[.9,1.4],gap:22,face:1});
  T.scatter(palm(),{n:110,min:17,max:110,s:[.9,1.6],gap:7,ok:(x,z,h)=>h>2});T.scatter(rock('#5a4b49','#453a3b',9),{n:150,min:16.5,max:140,s:[.5,2],flat:1});flowers(T,['#ff4f6d','#ffd84a','#ffffff'],420);
  const ho=new Mk(),H='#8a4f2c';ho.sph(H,1.1,1.1,2.4,0,2.4,0).limb(H,[0,2.8,1.8],[0,4.4,3],.62,.45).sph(H,.45,.5,.95,0,4.5,3.5,.5);for(const x of[-.6,.6])for(const z of[-1.5,1.5])ho.limb(H,[x,2.2,z],[x,0,z],.32,.2);ho.limb('#2c1a12',[0,2.9,-2.2],[0,1,-3],.3,.12);ho.box('#2c1a12',.2,1.6,1,0,4,2.2,-.9);
  T.scatter(ho,{n:24,min:17,max:70,s:[.9,1.1],gap:9,ok:(x,z,h)=>h>3});T.boats([[230,220],[-250,190],[120,265]]);
 }}
];
// --- piezas de decorado ---
function rock(a,b,s){const r=rng(s);return new Mk().ico(()=>r()<.5?a:b,1.3,1,1.1,0,.4,0,.4,.6).ico(()=>r()<.5?a:b,.8,.7,.8,1.1,.2,.5,1,.2)}
function tree(a,b,wind){const m=new Mk(),k=wind?.5:0;m.limb('#6b4a33',[0,-1,0],[k,3,0],.42,.28);return m.ico(a,2.3,2,2.3,k,4.4,0).ico(b,1.7,1.5,1.7,k+1,5.7,.4).ico(b,1.5,1.3,1.5,k-1.1,5.2,-.5)}
function palm(){const m=new Mk();m.tube(['#8f7355','#7d6449'],[[0,-1,0],[.2,2.5,0],[.7,5,0],[1.4,7.2,0]],.36,.24);for(let i=0;i<9;i++){const a=i*TAU/9,c=Math.cos(a),s=Math.sin(a),k=i%2?'#4f8f3a':'#66a845';m.sph(k,1.5,.1,.42,1.4+c*1.2,7.6,s*1.2,0,-a,.12);m.sph(k,1.3,.09,.34,1.4+c*3.1,6.95,s*3.1,0,-a,-.62)}return m.sph('#5b3a22',.3,.3,.3,1.5,7,.3)}
function araucaria(){const m=new Mk();m.limb('#77604f',[0,-1,0],[0,13,0],.5,.24);for(let i=0;i<6;i++){const y=8+i*1.05,R=4.4-i*.62;m.add(new THREE.CylinderGeometry(R*.9,R*.45,.7,11),i%2?'#4b8a4c':'#55985a',0,y,0);m.add(new THREE.ConeGeometry(R*.9,.8,11),i%2?'#5fa35c':'#6db066',0,y+.72,0)}return m}
function camel(c,l){const m=new Mk();m.sph(c,.75,.7,1.25,0,1.9,0).sph(l,.6,.4,1.05,0,1.5,0).tube(c,[[0,2.2,.95],[0,3.1,1.35],[0,3.7,1.4]],.36,.26).sph(c,.27,.27,.48,0,3.85,1.62).sph('#4a3a32',.16,.14,.12,0,3.76,2.04);for(const s of[-1,1]){m.sph(c,.09,.3,.09,s*.18,4.2,1.36);m.sph('#1a1210',.07,.08,.07,s*.24,3.95,1.72);for(const z of[-.8,.8])m.limb(c,[s*.4,1.5,z],[s*.4,0,z],.17,.11)}return m.sph(l,.2,.32,.2,0,2,-1.25)}
function sheep(){const m=new Mk();m.ico('#f6f1e6',.8,.7,1.1,0,1.2,0).ico('#fffaf0',.6,.5,.7,0,1.5,.2).sph('#3b332f',.28,.3,.42,0,1.5,1.15);for(const s of[-1,1])for(const z of[-.6,.6])m.limb('#3b332f',[s*.4,.9,z],[s*.4,0,z],.11);return m}
function lamp(){return new Mk().limb('#2c3a34',[0,-1,0],[0,6,0],.14,.1).limb('#2c3a34',[0,6,0],[0,6.4,1.1],.07).sph('#fff3c2',.32,.38,.32,0,6.1,1.2)}
function moai(){const m=new Mk(),k=(x,y,z)=>noise(x*1.7+z,y*1.4)>.5?'#847872':'#968a82';m.box(k,3.2,4.6,2.1,0,2,0).sph(k,1.75,1.1,1.1,0,4.2,0).box(k,2.3,3.9,1.9,0,6.4,.1,-.05).box(k,2.5,.65,1,0,7.5,.75).add(new THREE.CylinderGeometry(.28,.5,1.9,4),k,0,6.5,1.25,-.18,Math.PI/4,0).box(k,1.3,.25,.5,0,5.3,1).box(k,1.35,.25,.5,0,4.98,.98).box(k,1.6,.6,.7,0,4.62,.8);
  for(const s of[-1,1])m.box('#4d4442',.75,.42,.3,s*.66,6.95,1.05).box(k,.3,2.3,.7,s*1.26,6.3,-.1).limb(k,[s*1.6,3.6,.3],[s*1.35,.6,.95],.35,.28);return m}
function flowers(T,cols,n){T.scatter(new Mk().ico('#ffffff',.26,.2,.26,0,.55,0).ico('#ffffff',.2,.16,.2,.55,.42,.3).ico('#ffffff',.22,.16,.22,-.35,.4,.5),{n,min:15.5,max:48,s:[.8,1.5],col:cols,flat:1,noShadow:1})}

// --- texturas de camino ---
function roadTex(kind){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=rng(9);
  const S={asfalto:['#5b6068','#6b7078','#52565e'],tierra:['#b98a5e','#c79a6c','#a8794f'],ripio:['#a39c90','#b5aea1','#8f887d'],adoquin:['#77716e','#8a8480','#6a6461'],tabla:['#a9825a','#b98f64','#98734e']}[kind];
  g.fillStyle=S[0];g.fillRect(0,0,256,256);
  if(kind==='adoquin'){for(let y=0;y<16;y++)for(let x=0;x<12;x++){g.fillStyle=S[r()*3|0];g.fillRect(x*22+(y%2)*11-10,y*16+1,20,14)}}
  else if(kind==='tabla'){for(let y=0;y<8;y++){g.fillStyle=S[r()*3|0];g.fillRect(0,y*32+1,256,29);g.fillStyle='#6b4f35';g.fillRect(0,y*32+30,256,2);for(const x of[14,238])g.fillRect(x,y*32+12,5,5)}}
  else{for(let i=0;i<2600;i++){g.fillStyle=S[r()*3|0];const s=kind==='asfalto'?2:3+r()*3;g.fillRect(r()*256,r()*256,s,s)}
    if(kind!=='asfalto'){g.globalAlpha=.16;g.fillStyle='#50351f';for(const x of[62,170])g.fillRect(x,0,26,256);g.globalAlpha=1}}
  if(kind==='asfalto'||kind==='adoquin'){g.fillStyle='rgba(255,255,255,.88)';g.fillRect(12,0,5,256);g.fillRect(239,0,5,256);g.fillStyle=kind==='asfalto'?'#ffd23f':'rgba(255,255,255,.8)';g.fillRect(125,20,6,120)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function padTex(){const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='#ff6a13';g.fillRect(0,0,128,128);g.fillStyle='#ffe14a';for(let i=0;i<2;i++){const y=i*64;g.beginPath();g.moveTo(8,y+56);g.lineTo(64,y+12);g.lineTo(120,y+56);g.lineTo(120,y+34);g.lineTo(64,y-10);g.lineTo(8,y+34);g.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t}

// --- pista construida ---
class Track{
  constructor(def,renderer){
    this.def=def;this.group=new THREE.Group();this.anim=[];this.rand=rng(def.song.seed*7);this.taken=[];
    this.path();this.scene();
  }
  path(){
    const d=this.def,cv=new THREE.CatmullRomCurve3(d.pts.map(p=>new THREE.Vector3(p[0],0,p[1])),true,'centripetal'),n=d.pts.length;
    cv.arcLengthDivisions=1200;const L=cv.getLength(),N=this.N=Math.round(L/2);this.ds=L/N;this.len=L;this.S=[];
    for(let i=0;i<N;i++){const u=cv.getUtoTmapping(i/N),q=u*n,a=Math.floor(q)%n,f=q-Math.floor(q),p=cv.getPoint(u),e=f*f*(3-2*f),A=d.pts[a],B=d.pts[(a+1)%n];
      this.S.push({x:p.x,z:p.z,y:lerp(A[2],B[2],e),b:smooth(.25,.75,lerp(A[3]||0,B[3]||0,f))})}
    for(let k=0;k<3;k++){const y=this.S.map((s,i)=>{let t=0;for(let j=-6;j<=6;j++)t+=this.at(i+j).y;return t/13});this.S.forEach((s,i)=>s.y=y[i])}
    this.S.forEach((s,i)=>{const a=this.at(i-1),b=this.at(i+1),l=Math.hypot(b.x-a.x,b.z-a.z);s.tx=(b.x-a.x)/l;s.tz=(b.z-a.z)/l;s.rx=-s.tz;s.rz=s.tx;s.h=Math.atan2(s.tx,s.tz);s.g=(b.y-a.y)/l});
    this.S.forEach((s,i)=>s.k=wrapA(this.at(i+4).h-this.at(i-4).h)/(8*this.ds));
  }
  at(i){return this.S[((i%this.N)+this.N)%this.N]}
  // punto continuo del camino en posición s (en muestras) con desvío lateral
  pt(s,lat=0,o={}){const i=Math.floor(s),f=s-i,a=this.at(i),b=this.at(i+1);const rx=lerp(a.rx,b.rx,f),rz=lerp(a.rz,b.rz,f);o.x=lerp(a.x,b.x,f)+rx*lat;o.z=lerp(a.z,b.z,f)+rz*lat;o.y=lerp(a.y,b.y,f);o.h=a.h+wrapA(b.h-a.h)*f;o.g=lerp(a.g,b.g,f);o.b=lerp(a.b,b.b,f);return o}
  near(x,z){let m=1e9,w=0,y=0,b=0;for(let i=0;i<this.N;i+=2){const s=this.S[i],D=(s.x-x)**2+(s.z-z)**2;if(D<m)m=D;const q=1/((D+5)*(D+5)*(D+5));w+=q;y+=q*s.y;b+=q*s.b}return[Math.sqrt(m),y/w,b/w]}
  height(x,z,o){const[d,y,b]=this.near(x,z),h=this.def.base(x,z),e=smooth(17.5,52,d);if(o)o.d=d;const land=lerp(y-.4,h,e);return b>.01?lerp(land,Math.min(h,y-3),smooth(0,.5,b)):land}
  add(m,o={}){m.receiveShadow=o.recv??true;this.group.add(m);return m}
  inst(mk,list,o={}){
    if(!list.length)return;const m=new THREE.InstancedMesh(mk.geo(),o.flat?MATF:MAT,list.length);m.castShadow=!o.noShadow;m.receiveShadow=!o.noShadow;
    list.forEach((p,i)=>{_q.setFromEuler(_e.set(p.rx||0,p.ry||0,0,'YXZ'));m.setMatrixAt(i,_m.compose(_p.set(p.x,p.y,p.z),_q,_s.set(p.s*(p.sx||1),p.s,p.s*(p.sz||1))));if(p.c)m.setColorAt(i,_c.set(p.c))});
    m.computeBoundingSphere();this.group.add(m);return m}
  scatter(mk,o){const r=this.rand,L=[],q={};let t=0;const got=[];
    while(L.length<o.n&&t++<o.n*14){const i=r()*this.N|0,s=this.S[i],d=lerp(o.min,o.max,Math.pow(r(),1.3))*(r()<.5?-1:1),x=s.x+s.rx*d,z=s.z+s.rz*d;if(Math.abs(x)>370||Math.abs(z)>370)continue;
      const h=this.height(x,z,q);if(q.d<o.min-.6||h<this.def.water.y+.7||(o.ok&&!o.ok(x,z,h)))continue;
      if(this.taken.some(p=>(p[0]-x)**2+(p[1]-z)**2<p[2]))continue;
      if(o.gap){if(got.some(p=>(p[0]-x)**2+(p[1]-z)**2<o.gap*o.gap))continue;got.push([x,z])}
      L.push({x,z,y:h-.15-(o.sink||0),s:lerp(o.s[0],o.s[1],r()),ry:o.face?Math.atan2(s.x-x,s.z-z):o.ry!=null?o.ry+(r()-.5)*2*(o.jit||0):r()*TAU,c:o.col&&o.col[r()*o.col.length|0]})}
    if(o.gap>8)got.forEach(p=>this.taken.push([p[0],p[1],o.gap*o.gap*.4]));this.inst(mk,L,o)}
  put(mk,x,z,o={}){let ry=o.ry||0;if(o.near){const p=this.pt(o.near[1]*this.N,o.near[2]);x=p.x;z=p.z;const c=this.pt(o.near[1]*this.N);ry=Math.atan2(c.x-x,c.z-z)}
    const m=mk._g?new THREE.Mesh(mk._g,o.flat?MATF:MAT):mk.mesh(o.flat?MATF:MAT);mk._g=m.geometry;m.castShadow=true;m.position.set(x,o.y??this.height(x,z)-.3,z);m.rotation.y=ry;m.scale.setScalar(o.s||1);this.taken.push([x,z,(o.near?18:7)**2]);return this.add(m)}
  along(mk,[a,b],step,o){if(!step)return;const n=Math.hypot(b[0]-a[0],b[1]-a[1])/step|0,L=[],q={};for(let i=0;i<=n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n),h=this.height(x,z,q);if(q.d<13||(o.wet&&h>1.5))continue;L.push({x,z,y:o.y,s:.95+this.rand()*.2,ry:o.ry,c:o.col[i%o.col.length]})}this.inst(mk,L)}
  animal(id,ps,s,ry,face){ps.forEach(([x,z],i)=>{const m=[new Mk(),new Mk(),new Mk(),[new Mk(),new Mk()]];let k=new Mk();
      if(id==='flamenco'){if(!this._fl){const c='#f78fae';k.sph(c,.55,.5,.85,0,2.6,0).sph('#e4486f',.5,.35,.7,0,2.55,-.3).tube(c,[[0,2.8,.7],[0,3.5,1.1],[0,4.2,.8],[0,4.7,1]],.16,.12).sph(c,.22,.2,.3,0,4.75,1.15).limb('#1c1719',[0,4.7,1.35],[0,4.4,1.6],.1,.04).limb('#d98a94',[-.15,2.3,0],[-.15,-.6,0],.06).limb('#d98a94',[.15,2.3,0],[.15,1.4,-.4],.06).limb('#d98a94',[.15,1.4,-.4],[.12,1.2,.2],.06);this._fl=k.geo()}
        const f=this.add(new THREE.Mesh(this._fl,MAT));f.castShadow=true;f.position.set(x,Math.max(this.height(x,z),this.def.water.y-.9)+.3,z);f.rotation.y=ry+hash2(i,2)*3;f.scale.setScalar(s*.8);return}
      const c=id==='puma'?'#cf9354':'#a07c55';k.sph(c,.55,.6,1.3,0,1.6,0).limb(c,[0,1.8,.9],[0,2.6,1.5],.4,.3).sph(c,.4,.38,.5,0,2.8,1.75).sph(id==='puma'?'#f8ead3':'#efe2cb',.22,.18,.25,0,2.68,2.15);
      for(const s of[-1,1]){for(const q of[-.85,.85])k.limb(c,[s*.32,1.3,q],[s*.32,0,q],.18,.12);k.sph(c,.12,id==='puma'?.16:.32,.08,s*.32,3.15,1.6,0,0,-s*.5);k.sph('#1a1210',.08,.09,.06,s*.2,2.9,2.15);if(id==='huemul')k.tube('#e9d9b6',[[s*.14,3.1,1.6],[s*.35,3.7,1.5],[s*.32,4.1,1.7]],.07,.03)}
      if(id==='puma')k.tube([c,c,'#5a3a22'],[[0,1.8,-1.2],[0,1.3,-2],[0,1.7,-2.6]],.13,.12);
      const f=this.put(k,x,z,{s}),n=this.S.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a);f.rotation.y=Math.atan2(n.x-x,n.z-z)})}
  boats(ps){const g=new Mk();g.sph('#ffffff',1.7,1.2,4.4,0,.3,0).box('#e8dcc4',2.7,.2,6.4,0,1.15,0).box('#fbf7ee',1.7,1.7,1.8,0,2,-.9).box('#2f4658',1.8,.6,1.3,0,2.3,-.8).box('#d9d2c2',2,.18,2.2,0,2.95,-.9).limb('#7a5f48',[0,1,1.4],[0,4.6,1.4],.09);
    const G=g.geo(),cs=['#e4572e','#ffc21a','#2e9cca','#6cc04a','#f06ba0'];ps.forEach(([x,z],i)=>{const M=MAT.clone();M.color.set(cs[i%5]);const b=this.add(new THREE.Mesh(G,M));b.castShadow=true;b.position.set(x,0,z);b.rotation.y=i*1.7;this.taken.push([x,z,36]);this.anim.push(t=>{b.position.y=this.def.water.y+Math.sin(t*1.3+i)*.18;b.rotation.z=Math.sin(t+i*2)*.06})})}
  funicular(a,b){const m=new Mk(),A=new THREE.Vector3(a[0],this.height(...a)+1.5,a[1]),B=new THREE.Vector3(b[0],this.height(...b)+2.5,b[1]);B.y=Math.max(B.y,A.y+15);const d=new THREE.Vector3().subVectors(B,A),n=new THREE.Vector3(-d.z,0,d.x).normalize();
    for(const k of[-3.4,-1.6,1.6,3.4])m.limb('#4a4f58',[A.x+n.x*k,A.y,A.z+n.z*k],[B.x+n.x*k,B.y,B.z+n.z*k],.16);
    for(let i=0;i<=8;i++){const p=A.clone().lerp(B,i/8);for(const k of[-3.4,3.4])m.limb('#8c6a4a',[p.x+n.x*k,p.y,p.z+n.z*k],[p.x+n.x*k,p.y-16,p.z+n.z*k],.22);m.limb('#8c6a4a',[p.x-n.x*3.8,p.y-.2,p.z-n.z*3.8],[p.x+n.x*3.8,p.y-.2,p.z+n.z*3.8],.18)}
    m.box('#d9483b',9,7,8,B.x+3,B.y+2,B.z).box('#5f4a44',10,.8,9,B.x+3,B.y+5.8,B.z);this.add(m.mesh());
    for(let i=0;i<=5;i++){const p=A.clone().lerp(B,i/5);this.taken.push([p.x,p.z,100])}
    const car=new Mk().box('#ffc21a',4,3,2.6,0,2,0).box('#c8202f',4.1,.7,2.7,0,.9,0).box('#2f4658',4.05,1,2,0,2.5,0).box('#2f4658',3,1,2.65,0,2.5,0).box('#f7f3e8',4.4,.3,3,0,3.6,0).geo();
    [-2.5,2.5].forEach((k,i)=>{const c=this.add(new THREE.Mesh(car,MAT));c.castShadow=true;this.anim.push(t=>{let f=.5-.5*Math.cos(t*.35);if(i)f=1-f;c.position.lerpVectors(A,B,.05+f*.85).addScaledVector(n,k)})})}
  steam(x,z){const y=this.height(x,z),p=[];for(let i=0;i<7;i++){const m=new THREE.Mesh(GEO.sph,this._sm||(this._sm=new THREE.MeshLambertMaterial({color:'#fff6ee',transparent:true,opacity:.42,depthWrite:false})));this.group.add(m);p.push(m)}
    this.anim.push(t=>p.forEach((m,i)=>{const f=(t*.22+i/7+x)%1;m.position.set(x+Math.sin(i+t*.6)*f*2,y+f*16,z);m.scale.setScalar((.5+f*2.6)*Math.sin(f*Math.PI)+.01)}))}
  condors(){const g=new Mk().sph('#1d1d24',.5,.4,1.6,0,0,0).sph('#f7f5f0',.35,.3,.3,0,.1,1.5).sph('#c98f84',.25,.25,.35,0,.1,1.9);for(const s of[-1,1])g.box('#1d1d24',3.4,.12,1.5,s*2,.2,0,0,0,s*.12).box('#f7f5f0',2.2,.14,.6,s*2,.26,-.4,0,0,s*.12).box('#1d1d24',1.5,.1,1.1,s*4.2,.6,-.1,0,s*.2,s*.3);const G=g.geo();
    for(let i=0;i<4;i++){const m=this.add(new THREE.Mesh(G,MAT));m.scale.setScalar(1.7);this.anim.push(t=>{const a=t*.18+i*1.7,R=60+i*25;m.position.set(60+Math.cos(a)*R,58+i*9,-40+Math.sin(a)*R);m.rotation.set(0,-a,-.3)})}}
  ahead(dist,ang){const s=this.S[0],h=s.h+ang;return[s.x+Math.sin(h)*dist,s.z+Math.cos(h)*dist]}
  volcano(dist,ang,R,H,rk,low,snow,line,smoke){const[x,z]=this.ahead(dist,ang),g=new THREE.CylinderGeometry(R*.075,R,H,64,26,true),p=g.attributes.position,c=[];
    for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i)/H+.5,Z=p.getZ(i),a=Math.atan2(Z,X);const n=noise(Math.cos(a)*5+9,Math.sin(a)*5+Y*2),rr=Math.hypot(X,Z),k=(R*.075+(R*.925)*Math.pow(1-Y,1.55))/rr*(1+(n-.5)*.22*(1-Y*.6));p.setX(i,X*k);p.setZ(i,Z*k);
      _c.set(Y>line+(noise(Math.cos(a)*9+4,Math.sin(a)*9)-.5)*.3?snow:Y>.3+n*.2?rk:low);c.push(_c.r,_c.g,_c.b)}
    g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,this.farMat());m.position.set(x,H*.5-14,z);this.group.add(m);
    if(smoke){const sm=new THREE.MeshBasicMaterial({color:'#f4f1ee',transparent:true,opacity:.5,depthWrite:false,fog:false});for(let i=0;i<8;i++){const b=new THREE.Mesh(GEO.sph,sm);this.group.add(b);this.anim.push(t=>{const f=(t*.03+i/8)%1;b.position.set(x+f*95,H-10+f*55,z+f*20);b.scale.setScalar(8+f*24);b.scale.multiplyScalar(Math.sin(f*Math.PI)+.01)})}}}
  farMat(){return this._fm||(this._fm=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}))}
  torres(dist,ang){const m=new Mk(),r=rng(4),k=y=>(x,Y,z)=>Y>y+noise(x*.1,z*.1)*30?'#f7fafd':noise(x*.06,Y*.05+z*.03)>.5?'#a99c96':'#8d8583';
    const cone=(x,z,R,H,c)=>{const g=new THREE.CylinderGeometry(R*.1,R,H,18,9),p=g.attributes.position;for(let i=0;i<p.count;i++){const n=.8+.45*noise(p.getX(i)*.05+x,p.getZ(i)*.05+p.getY(i)*.04);p.setX(i,p.getX(i)*n);p.setZ(i,p.getZ(i)*n)}m.add(g,c,x,H/2-12,z)};
    const snow=(x,y,z)=>y>70+noise(x*.05,z*.05)*50?'#f7fafd':noise(x*.05,y*.05)>.5?'#6f7683':'#5f6672';
    cone(-150,30,130,170,snow);cone(-70,-20,120,150,snow);cone(60,-10,120,150,snow);cone(160,20,130,205,snow);cone(0,-40,140,140,snow);cone(-250,50,140,150,snow);cone(270,60,140,160,snow);
    [[-74,0,46,236],[0,-6,54,282],[72,4,44,250]].forEach(([x,z,R,H],i)=>{const g=new THREE.CylinderGeometry(R*.2,R,H,7,12),p=g.attributes.position;for(let j=0;j<p.count;j++){const n=.86+.28*noise(p.getX(j)*.12+i*9,p.getY(j)*.05);p.setX(j,p.getX(j)*n+(p.getY(j)/H)*(i-1)*5);p.setZ(j,p.getZ(j)*n)}m.add(g,(X,Y,Z)=>noise(X*.12,Y*.03+Z*.05)>.55?'#d3b7a4':noise(X*.2+4,Y*.02)>.5?'#bda496':'#a59188',x,H/2-12,z,0,i*.7,0)});
    // cuernos: granito claro con puntas oscuras
    [[190,-40,34,190],[222,-34,30,172]].forEach(([x,z,R,H])=>m.add(new THREE.CylinderGeometry(R*.12,R,H,7,6),(X,Y)=>Y>H*.68?'#3b3a44':'#cbb4a3',x,H/2-10,z,0,1,.08));
    const[x,z]=this.ahead(dist,ang),b=m.mesh(this.farMat());b.castShadow=false;b.position.set(x,0,z);b.rotation.y=this.S[0].h+ang+Math.PI;this.group.add(b)}

  scene(){
    const d=this.def,S=this.S,N=this.N,G=this.group;
    // cielo
    const sd=new THREE.Vector3(...d.sun.p).normalize();this.sunDir=sd;
    const sky=new THREE.Mesh(new THREE.SphereGeometry(2200,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(d.sky[0])},b:{value:new THREE.Color(d.sky[1])},c:{value:new THREE.Color(d.sky[2])},sd:{value:sd},sc:{value:new THREE.Color(d.sun.c)},st:{value:d.stars||0}},
      vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform vec3 a,b,c,sd,sc;uniform float st;varying vec3 v;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.5);}
      void main(){vec3 n=normalize(v);float y=max(n.y,0.);vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.16,.75,y));float s=max(dot(n,sd),0.);k+=sc*(pow(s,6.)*.16+pow(s,60.)*.35+smoothstep(.9985,.9992,s)*2.);
      vec3 q=floor(n*150.);k+=step(.9965,h(q))*st*smoothstep(.25,.7,y)*smoothstep(.45,.1,length(fract(n*150.)-.5));gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
      }`}));sky.renderOrder=-5;G.add(sky);this.sky=sky;
    // nubes
    const r=this.rand,cl=[];const cg=new Mk();[[0,0,0,1],[1.1,-.15,.2,.75],[-1.2,-.1,0,.8],[.4,.35,-.2,.7],[-2,-.3,.1,.5],[2,-.3,0,.5]].forEach(p=>cg.sph('#ffffff',p[3],p[3]*.62,p[3]*.8,p[0],p[1],p[2]));
    for(let i=0;i<(d.stars?14:26);i++){const a=r()*TAU,R=700+r()*700;cl.push({x:Math.cos(a)*R,z:Math.sin(a)*R,y:190+r()*230,s:28+r()*38,ry:r()*6,sx:1.7})}
    const cm=new THREE.InstancedMesh(cg.geo(),new THREE.MeshLambertMaterial({color:new THREE.Color(d.sky[2]).lerp(new THREE.Color('#fff'),.6),emissive:new THREE.Color(d.sky[2]),emissiveIntensity:.35,fog:false}),cl.length);cl.forEach((p,i)=>cm.setMatrixAt(i,_m.compose(_p.set(p.x,p.y,p.z),_q.setFromEuler(_e.set(0,p.ry,0)),_s.set(p.s*1.15,p.s*.85,p.s*1.1))));cm.frustumCulled=false;G.add(cm);this.anim.push(t=>cm.rotation.y=t*.004);
    // terreno
    const Z=780,Q=195,tg=new THREE.PlaneGeometry(Z,Z,Q,Q);tg.rotateX(-Math.PI/2);const p=tg.attributes.position,q={},col=new Float32Array(p.count*3),ds=new Float32Array(p.count);
    for(let i=0;i<p.count;i++){p.setY(i,this.height(p.getX(i),p.getZ(i),q));ds[i]=q.d}
    tg.computeVertexNormals();const nr=tg.attributes.normal;
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),n=fbm(x*.03,z*.03);_c.set(d.color(p.getY(i),(1-nr.getY(i))*2.2,n));if(ds[i]<16&&p.getY(i)>1)_c.lerp(new THREE.Color(d.road==='tierra'?'#c08f62':d.road==='ripio'?'#b0a792':'#b3a27a'),.42*(1-smooth(9,16,ds[i])));_c.multiplyScalar(.9+.2*hash2(i,3));col[i*3]=_c.r;col[i*3+1]=_c.g;col[i*3+2]=_c.b}
    tg.setAttribute('color',new THREE.BufferAttribute(col,3));this.add(new THREE.Mesh(tg,MAT));
    // cordillera
    if(d.ring){const A=160,R=12,v=[],c=[],ix=[];for(let j=0;j<=R;j++)for(let i=0;i<=A;i++){const a=i/A*TAU,rr=350+j*62,f=j/R,ca=Math.cos(a),sa=Math.sin(a),n=1-Math.abs(noise(ca*7+j*.45+20,sa*7+20)*2-1),n2=fbm(ca*14+j*.6,sa*14+j*.3),mk=d.ring.mask(a),h=(d.ring.amp*Math.sin(Math.min(1,f*1.35)*Math.PI*.5)*(.25+n*.6+n2*.4))*mk-12*(1-mk)-4*(1-f);
        v.push(ca*rr,h,sa*rr);_c.set(d.ring.col(h,n2));c.push(_c.r,_c.g,_c.b);if(i<A&&j<R){const k=j*(A+1)+i;ix.push(k,k+1,k+A+1,k+1,k+A+2,k+A+1)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();this.farMat().side=THREE.DoubleSide;G.add(new THREE.Mesh(g,this.farMat()))}
    // agua
    const w=new THREE.Mesh(new THREE.PlaneGeometry(4200,4200),new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:new THREE.Color(d.water.a)},b:{value:new THREE.Color(d.water.b)},f:{value:new THREE.Color(d.fog[0])},fr:{value:new THREE.Vector2(d.fog[1],d.fog[2])},sc:{value:new THREE.Color(d.sun.c)},sd:{value:sd}},
      vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:`uniform float t;uniform vec3 a,b,f,sc,sd;uniform vec2 fr;varying vec3 w;
      float n(vec2 p){return sin(p.x+sin(p.y*1.3+t*.7))*sin(p.y+sin(p.x*1.1-t*.6));}
      void main(){vec3 e=cameraPosition-w;float D=length(e);e/=D;vec2 p=w.xz;float k=n(p*.11)+.5*n(p*.27+3.),fd=1./(1.+D*.004);vec3 c=mix(b,a,.5+.28*k*fd+.2*(1.-e.y));
      float l=abs(n(p*.42)+.6*n(p*.23+7.));c+=smoothstep(.09,.0,l)*.22*fd;vec3 N=normalize(vec3(n(p*.5)*.16,1.,n(p*.47+9.)*.16));float s=max(dot(reflect(-sd,N),e),0.);c+=sc*(pow(s,90.)*.8+pow(s,12.)*.12);
      c=mix(c,f,smoothstep(fr.x,fr.y,D)*.9);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`}));w.rotation.x=-Math.PI/2;w.position.y=d.water.y;G.add(w);this.anim.push(t=>w.material.uniforms.t.value=t);
    // camino, tramos de puente con tablas
    const ribbon=(o1,o2,dy,mat,uvf,colf,keep)=>{const v=[],u=[],c=[],ix=[];for(let i=0;i<=N;i++){const s=this.at(i);v.push(s.x+s.rx*o1,s.y+dy,s.z+s.rz*o1,s.x+s.rx*o2,s.y+dy,s.z+s.rz*o2);const k=i*this.ds/uvf;u.push(0,k,1,k);if(colf){_c.set(colf(i));for(let j=0;j<2;j++)c.push(_c.r,_c.g,_c.b)}if(i<N&&(!keep||keep(s))){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(colf)g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();if(colf){const h=g.toNonIndexed(),a=h.attributes.color.array;for(let i=0;i<a.length;i+=18)for(let j=3;j<18;j++)a[i+j]=a[i+j%3];h.setAttribute('color',h.attributes.color);const m=new THREE.Mesh(h,mat);m.receiveShadow=true;G.add(m);return m}const m=new THREE.Mesh(g,mat);m.receiveShadow=true;G.add(m);return m};
    const rm=k=>new THREE.MeshLambertMaterial({map:roadTex(k),side:THREE.DoubleSide}),hasB=S.some(s=>s.b>.5);
    ribbon(-HW,HW,0,rm(d.road),16,0,s=>s.b<=.5);if(hasB)ribbon(-HW-.4,HW+.4,.01,rm('tabla'),14,0,s=>s.b>.5);
    const cmx=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),cf=i=>d.curb[(i>>1)%2];
    ribbon(-HW-.9,-HW+.15,.05,cmx,1,cf,s=>s.b<=.5);ribbon(HW-.15,HW+.9,.05,cmx,1,cf,s=>s.b<=.5);
    // bordes
    const lim=[],pil=[],rail=[];const fm={piedra:()=>rock('#ffffff','#dcdcdc',6),muro:()=>new Mk().box('#ffffff',.7,1.3,3.7,0,.5,0).box('#e6e6e6',.9,.2,3.8,0,1.2,0),madera:()=>new Mk().box('#ffffff',.26,1.9,.26,0,.6,-1.9).box('#f0f0f0',.12,.26,4,0,.7,0).box('#f0f0f0',.12,.26,4,0,1.25,0)}[d.fence]();
    for(let i=0;i<N;i+=2){const s=S[i];for(const k of[-1,1]){const L=this.limit(s)+1;
        if(s.b>.4){rail.push({x:s.x+s.rx*k*(HW+.3),z:s.z+s.rz*k*(HW+.3),y:s.y,s:1,ry:s.h,rx:-Math.atan(s.g)});if(i%4===0)pil.push({x:s.x+s.rx*k*(HW-.6),z:s.z+s.rz*k*(HW-.6),y:s.y,s:1})}
        else if(this.near(s.x+s.rx*k*L,s.z+s.rz*k*L)[0]>L-1.6)lim.push({x:s.x+s.rx*k*L,z:s.z+s.rz*k*L,y:s.y-.3,s:d.fence==='piedra'?.8+r()*.5:1,ry:d.fence==='piedra'?r()*6:s.h,rx:d.fence==='piedra'?0:-Math.atan(s.g),c:d.fcol[(i>>1)%d.fcol.length]})}}
    this.inst(fm,lim,{flat:d.fence==='piedra'});this.inst(new Mk().box('#8a6242',.25,1.6,.25,0,.7,-1.9).box('#c8202f',.16,.3,4.1,0,1.4,0).box('#f3ead8',.14,.25,4.1,0,.8,0),rail);this.inst(new Mk().limb('#5f4835',[0,-14,0],[0,0,0],.4),pil);
    // partida
    const s0=S[0],ck=document.createElement('canvas');ck.width=128;ck.height=32;const cx=ck.getContext('2d');for(let i=0;i<16;i++)for(let j=0;j<4;j++){cx.fillStyle=(i+j)%2?'#15171c':'#ffffff';cx.fillRect(i*8,j*8,8,8)}
    const ct=new THREE.CanvasTexture(ck);ct.magFilter=THREE.NearestFilter;ct.colorSpace=THREE.SRGBColorSpace;const pl=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,4),new THREE.MeshLambertMaterial({map:ct}));pl.rotation.set(-Math.PI/2,0,0);const st=new THREE.Group();pl.position.y=.07;pl.receiveShadow=true;st.add(pl);
    const ar=new Mk();for(const k of[-1,1]){ar.limb('#f4f4f4',[k*10.6,-1,0],[k*10.6,9.6,0],.55).sph('#d52b1e',.9,.9,.9,k*10.6,10,0);for(let i=0;i<3;i++)ar.cyl('#d52b1e',.58,.58,1,k*10.6,1.2+i*3,0)}
    const cs=['#d52b1e','#ffffff','#1746a2','#ffc21a'];for(let i=0;i<20;i++){const x=-10+i*1.05,sg=Math.sin((i+.5)/20*Math.PI)*1.1;ar.add(new THREE.ConeGeometry(.42,1,3),cs[i%4],x,6.5-sg,0,Math.PI,0,0,1,1,.2)}st.add(ar.mesh());
    const bc=document.createElement('canvas');bc.width=1024;bc.height=128;const b=bc.getContext('2d');b.fillStyle='#1746a2';b.fillRect(0,0,1024,128);b.fillStyle='#d52b1e';b.fillRect(0,104,1024,24);b.fillStyle='#fff';b.fillRect(0,96,1024,8);b.font='78px "Bowlby One",Impact,sans-serif';b.textAlign='center';b.fillText('CHILE A FONDO',512,80);
    const bt=new THREE.CanvasTexture(bc);bt.colorSpace=THREE.SRGBColorSpace;const bn=new THREE.Mesh(new THREE.BoxGeometry(20.4,2.6,.4),new THREE.MeshBasicMaterial({map:bt}));bn.position.y=8.4;bn.castShadow=true;st.add(bn);st.position.set(s0.x,s0.y,s0.z);st.rotation.y=s0.h+Math.PI;G.add(st);this.arch=st;
    // turbos y rampas: en los tramos más rectos
    this.pads=[];this.ramps=[];this.boxes=[];this.flowers=[];
    const str=i=>{let m=0;for(let j=-14;j<16;j++)m=Math.max(m,Math.abs(this.at(i+j).k));return m};
    const pick=(a,b)=>{let bi=a*N|0,bv=9;for(let i=a*N|0;i<b*N;i++){const v=str(i);if(v<bv){bv=v;bi=i}}return bi};
    [[.14,.22],[.47,.55],[.78,.86]].forEach(([a,b],i)=>this.pads.push({i:pick(a,b),lat:[-3.5,3.5,0][i]}));
    [[.3,.4],[.64,.73]].forEach(([a,b],i)=>this.ramps.push({i:pick(a,b),lat:[2.5,-2.5][i]}));
    const pt=padTex(),pm=new THREE.MeshBasicMaterial({map:pt});pt.repeat.set(1,2);this.anim.push(t=>pt.offset.y=-t*1.6%1);
    this.pads.forEach(o=>{const s=S[o.i],m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,8),pm);m.rotation.set(-Math.PI/2-0,0,0);const g=new THREE.Group();g.add(m);g.position.set(s.x+s.rx*o.lat,s.y+.12,s.z+s.rz*o.lat);g.rotation.set(-Math.atan(s.g),s.h+Math.PI,0,'YXZ');g.rotation.x*=-1;G.add(g)});
    this.ramps.forEach(o=>{const s=S[o.i],w=new THREE.BufferGeometry(),W=3.3,Lz=5,H=1.5;w.setAttribute('position',new THREE.Float32BufferAttribute([-W,0,-Lz,W,0,-Lz,W,H,0,-W,H,0,-W,0,0,W,0,0],3));w.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,.9,1,.9],2));w.setIndex([0,3,1,1,3,2,0,4,3,1,2,5,3,4,2,4,5,2]);const k=w.toNonIndexed();k.computeVertexNormals();const m=new THREE.Mesh(k,new THREE.MeshLambertMaterial({map:pt,side:THREE.DoubleSide}));m.position.set(s.x+s.rx*o.lat,s.y+.02,s.z+s.rz*o.lat);m.rotation.set(-Math.atan(s.g),s.h,0,'YXZ');m.castShadow=true;G.add(m)});
    const far=i=>[...this.ramps,...this.pads].every(o=>Math.abs(o.i-i)>16);
    for(const f of[.1,.27,.44,.6,.75,.92]){let i=f*N|0;while(!far(i))i++;for(const l of[-5.4,-1.8,1.8,5.4])this.boxes.push({i,lat:l,t:0})}
    for(const f of[.05,.18,.24,.34,.4,.51,.57,.67,.71,.83,.88,.96]){const l=(r()-.5)*10;for(let j=0;j<5;j++)this.flowers.push({i:(f*N|0)+j*3,lat:clamp(l+j*(r()<.5?.5:-.5),-6.5,6.5),t:0})}
    this.bm=new THREE.InstancedMesh(lapisGeo(),MATF,this.boxes.length);this.fmesh=new THREE.InstancedMesh(copihueGeo(),MAT,this.flowers.length);this.bm.castShadow=this.fmesh.castShadow=true;this.bm.frustumCulled=this.fmesh.frustumCulled=false;G.add(this.bm,this.fmesh);
    [...this.boxes,...this.flowers].forEach(o=>Object.assign(o,this.pt(o.i,o.lat)));
    d.deco(this);
    // luces
    const hl=new THREE.HemisphereLight(d.hemi[0],d.hemi[1],d.hemi[2]),dl=this.sun=new THREE.DirectionalLight(d.sun.c,d.sun.i);dl.castShadow=true;dl.shadow.mapSize.set(2048,2048);const sc=dl.shadow.camera;sc.left=sc.bottom=-62;sc.right=sc.top=62;sc.near=10;sc.far=330;dl.shadow.bias=-.0006;dl.shadow.normalBias=.06;G.add(hl,dl,dl.target);
    this.fog=new THREE.Fog(d.fog[0],d.fog[1],d.fog[2]);
  }
  limit(s){return lerp(HW+SHOULDER,HW-.9,smooth(.15,.45,s.b))}
  tick(t,cam){this.anim.forEach(f=>f(t));this.sky.position.copy(cam);
    this.boxes.forEach((o,i)=>{const s=o.t>0?0:1;_q.setFromEuler(_e.set(.3,t*1.6+i,0));this.bm.setMatrixAt(i,_m.compose(_p.set(o.x,o.y+1.5+Math.sin(t*2.4+i)*.18,o.z),_q,_s.setScalar(s*.86||1e-4)))});
    this.flowers.forEach((o,i)=>{_q.setFromEuler(_e.set(0,t*2.4+i*.4,0));this.fmesh.setMatrixAt(i,_m.compose(_p.set(o.x,o.y+1.2,o.z),_q,_s.setScalar(o.t>0?1e-4:.85)))});this.bm.instanceMatrix.needsUpdate=this.fmesh.instanceMatrix.needsUpdate=true}
  light(x,y,z){this.sun.target.position.set(x,y,z);this.sun.position.set(x+this.sunDir.x*150,y+this.sunDir.y*150,z+this.sunDir.z*150)}
  dispose(){this.group.traverse(o=>{if(o.isMesh){if(!Object.values(GEO).includes(o.geometry))o.geometry.dispose();for(const m of[].concat(o.material))if(m!==MAT&&m!==MATF){m.map?.dispose();m.dispose()}if(o.isInstancedMesh)o.dispose()}});this.sun.shadow.map?.dispose()}
}

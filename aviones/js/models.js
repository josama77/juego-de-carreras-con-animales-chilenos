// Constructor de modelos: aviones, barcos, edificios y fauna. El frente de las naves mira a -z.
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_p=V3(),_s=V3(),_c=new THREE.Color(),_up=V3(0,1,0);
const GEO={sph:new THREE.SphereGeometry(1,14,10).toNonIndexed(),box:new THREE.BoxGeometry(1,1,1).toNonIndexed(),ico:new THREE.IcosahedronGeometry(1,1)};
class Mk{
  constructor(){this.parts=[]}
  raw(P,c,N,UV){const n=P.length/3;if(!N){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();N=g.attributes.normal.array}
    const a=new Float32Array(n*3);for(let i=0;i<n;i++){_c.set(typeof c==='function'?c(P[i*3],P[i*3+1],P[i*3+2],N[i*3+1]):c);_c.toArray(a,i*3)}this.parts.push({p:P,n:N,c:a,u:UV});return this}
  add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){_q.setFromEuler(_e.set(rx,ry,rz));return this.addM(g,c,_m.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz)))}
  addM(g,c,m){g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(m);return this.raw(g.attributes.position.array,c,g.attributes.normal.array)}
  box(c,w,h,d,x,y,z,rx,ry,rz){return this.add(GEO.box,c,x,y,z,rx,ry,rz,w,h,d)}
  sph(c,a,b,d,x,y,z,rx,ry,rz){return this.add(GEO.sph,c,x,y,z,rx,ry,rz,a,b,d)}
  ico(c,a,b,d,x,y,z,rx,ry,rz){return this.add(GEO.ico,c,x,y,z,rx,ry,rz,a,b,d)}
  cyl(c,rt,rb,h,x,y,z,rx,ry,rz,seg=12){return this.add(new THREE.CylinderGeometry(rt,rb,h,seg),c,x,y,z,rx,ry,rz)}
  limb(c,a,b,r0,r1=r0,seg=7){const A=V3(...a),B=V3(...b),d=B.clone().sub(A),l=d.length();_q.setFromUnitVectors(_up,d.normalize());return this.addM(new THREE.CylinderGeometry(r1,r0,l,seg),c,_m.compose(A.add(B).multiplyScalar(.5),_q,_s.set(1,1,1)))}
  // cuerpo por secciones [z, medio ancho, medio alto, centro y, exponente, centro x]
  loft(c,S,seg=22){const V=[],N=[],R=S.map(s=>{const e=2/(s[4]||2),r=[];for(let i=0;i<seg;i++){const a=i/seg*TAU,C=Math.cos(a),Z=Math.sin(a);r.push([Math.sign(C)*Math.abs(C)**e*s[1]+(s[5]||0),Math.sign(Z)*Math.abs(Z)**e*s[2]+(s[3]||0),s[0]])}return r});
    const g=new THREE.BufferGeometry(),F=[],I=[];R.forEach(r=>r.forEach(p=>F.push(...p)));for(let k=0;k<S.length-1;k++)for(let i=0;i<seg;i++){const a=k*seg+i,b=k*seg+(i+1)%seg;I.push(a,b,a+seg,b,b+seg,a+seg)}
    for(const [k,f] of [[0,0],[S.length-1,1]]){const o=F.length/3;F.push(S[k][5]||0,S[k][3]||0,S[k][0]);R[k].forEach(p=>F.push(...p));for(let i=0;i<seg;i++){const a=o+1+i,b=o+1+(i+1)%seg;f?I.push(o,a,b):I.push(o,b,a)}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(F,3));g.setIndex(I);g.computeVertexNormals();return this.addM(g,c,_m.identity())}
  // ala: [xRaiz, zBA, zBS, yRaiz] y [xPunta, zBA, zBS, yPunta]; vert=derivas (x<->y)
  wing(c,r,t,th,vert,cant=0,mir=true){const P=[];for(const s of mir?[1,-1]:[1]){const pr=(w,h)=>{const [x,l,b,y]=w,m=l+(b-l)*.38,q=(X,Y,Z)=>{if(vert)return[s*(Y+(vert===true?0:vert)+(X-r[0])*cant),X,Z];return[s*X,Y,Z]};return[q(x,y,l),q(x,y+h,m),q(x,y,b),q(x,y-h,m)]};
      const A=pr(r,th),B=pr(t,th*.35);const quad=(a,b,c2,d)=>{const T=[a,b,c2,a,c2,d];if((s>0)!==!!vert)T.reverse();T.forEach(v=>P.push(...v))};
      quad(A[0],A[1],B[1],B[0]);quad(A[1],A[2],B[2],B[1]);quad(A[2],A[3],B[3],B[2]);quad(A[3],A[0],B[0],B[3]);quad(B[0],B[1],B[2],B[3])}
    return this.raw(new Float32Array(P),c)}
  geo(uv){let n=0;this.parts.forEach(p=>n+=p.p.length);const P=new Float32Array(n),N=new Float32Array(n),C=new Float32Array(n);let o=0;this.parts.forEach(p=>{P.set(p.p,o);N.set(p.n,o);C.set(p.c,o);o+=p.p.length});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));
    if(uv){const q=new Float32Array(n/3*2);for(let i=0;i<n/3;i++){const u=uv(P[i*3],P[i*3+1],P[i*3+2]);q[i*2]=u[0];q[i*2+1]=u[1]}g.setAttribute('uv',new THREE.BufferAttribute(q,2))}return g}
  mesh(m){return new THREE.Mesh(this.geo(),m||MAT.flat)}
}
const MAT={flat:atm(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})),
  glass:atm(new THREE.MeshStandardMaterial({color:'#2b3a3a',metalness:.9,roughness:.08,envMapIntensity:1.3})),
  dark:atm(new THREE.MeshStandardMaterial({vertexColors:true,metalness:.65,roughness:.45,side:THREE.DoubleSide}))};

// ---------- pintura ----------
function star(x,cx,cy,r,rot=-Math.PI/2){x.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,q=i%2?r*.39:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fill()}
function roundel(x,cx,cy,r){x.save();x.beginPath();x.arc(cx,cy,r*1.12,0,TAU);x.fillStyle='#f3f1ea';x.fill();x.beginPath();x.arc(cx,cy,r,0,TAU);x.clip();x.fillStyle='#1b3f9c';x.fillRect(cx-r,cy-r,2*r,r);x.fillStyle='#c9241c';x.fillRect(cx-r,cy,2*r,r);x.restore();x.fillStyle='#fff';star(x,cx,cy,r*.62)}
const UVS=26,uvTop=(x,y,z)=>[x/UVS+.5,1-(z/UVS+.5)];
function paint(kind){const n=1024,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),r=rng(kind.seed||3),k=n/UVS,X=v=>n/2+v*k;
  x.fillStyle=kind.base;x.fillRect(0,0,n,n);
  for(const col of kind.camo||[])for(let i=0;i<13;i++){const a=r()*n,b=r()*n,q=60+r()*110;x.fillStyle=col;x.beginPath();for(let j=0;j<=12;j++){const t=j/12*TAU,w=q*(.65+.5*r());x.lineTo(a+Math.cos(t)*w*1.5,b+Math.sin(t)*w)}x.fill()}
  for(let i=0;i<900;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.035)':'rgba(255,255,255,.03)';x.fillRect(r()*n,r()*n,8+r()*60,10+r()*50)}
  x.strokeStyle='rgba(15,20,28,.42)';x.lineWidth=1.3;for(let i=0;i<40;i++){const y=i*n/40+r()*10;x.beginPath();x.moveTo(0,y);x.lineTo(n,y);x.stroke()}for(const v of[-8,-6.2,-4.6,-3.1,-1.4,1.4,3.1,4.6,6.2,8]){x.beginPath();x.moveTo(X(v),0);x.lineTo(X(v),n);x.stroke()}
  x.fillStyle='rgba(10,14,20,.5)';for(let i=0;i<500;i++)x.fillRect(r()*n,(r()*40|0)*n/40+4,2,2);
  kind.marks?.(x,X,k);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function tailTex(kind){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');kind.tail(x);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const chTail=(x,b)=>{x.fillStyle=b||'#1b3f9c';x.fillRect(0,0,256,256);x.fillStyle='#fff';star(x,128,118,62);x.fillStyle='#c9241c';x.fillRect(0,205,256,51);x.fillStyle='#fff';x.fillRect(0,192,256,13)};

const shade=(t,b)=>(x,y,z,n)=>n<-.25?b:t; // panza más clara
const PLANES={
  condor:{n:'Cóndor',d:'Bimotor pesado de alas que se pliegan al acelerar. Aguanta mucho y lleva más misiles.',st:[4,3,5],hp:130,spd:1.02,turn:.95,mis:3,seed:4,sc:1.5,base:'#b9c0c6',camo:['#a3adb6'],noz:[[-1.75,-.25,8.6,.82],[1.75,-.25,8.6,.82]],tip:[9.6,1.2],
    marks(x,X){roundel(x,X(-6.2),X(1.6),34);roundel(x,X(6.2),X(1.6),34);x.fillStyle='#23262b';x.fillRect(X(-1.3),X(-11),X(1.3)-X(-1.3),X(-5.4)-X(-11));x.fillStyle='#f5f3ec';x.fillRect(X(-1.4),X(-5.6),X(1.4)-X(-1.4),26);x.fillStyle='#c9241c';x.fillRect(X(-3.4),X(7),X(3.4)-X(-3.4),14)},tail:x=>chTail(x),
    make(b,t,d,g,w){b.loft(shade('#fff','#eef1f3'),[[-10.6,.05,.05,-.15],[-9.4,.42,.42,-.1],[-7.6,.78,.8,.05],[-5.6,.95,1.02,.2],[-3.4,1.05,1.12,.3],[-1,1.1,1,.3],[2,1.1,.8,.2],[5,1,.55,.1],[8,.6,.25,0]]);
      for(const s of[-1,1])b.loft(shade('#fff','#e6eaed'),[[-3.6,.72,.86,-.35,5,s*1.95],[-1,.82,.9,-.35,4,s*1.95],[3,.88,.88,-.3,3,s*1.9],[6.6,.86,.84,-.25,2.2,s*1.8],[8.2,.76,.76,-.25,2,s*1.75]]),d.loft('#0c0e11',[[-3.66,.6,.72,-.35,5,s*1.95],[-3.55,.6,.72,-.35,5,s*1.95]]);
      b.loft(shade('#fff','#e6eaed'),[[-3,1.6,.2,.15,4],[2,2.2,.32,.1,4],[7.4,1.6,.16,0,4]]);b.wing(shade('#fff','#e8ecee'),[1.8,-4.8,3.4,.15],[4.1,-.6,3.2,.15],.3);
      b.wing(shade('#fff','#e8ecee'),[1.9,4.9,8.4,-.1],[5.4,7.6,9.6,-.25],.14);t.wing('#fff',[.35,4.2,8,0],[3.6,6.5,8.6,0],.13,1.75,.12);
      w.wing(shade('#fff','#e8ecee'),[0,-1.9,1.6,0],[6.4,.6,2.1,-.05],.22,false,0,false);
      g.loft('#fff',[[-7.7,.05,.05,.85],[-6.9,.46,.5,.95],[-5.4,.62,.72,1.12],[-3.8,.6,.66,1.15],[-2,.36,.3,1.12],[-1,.05,.05,1.05]]);
      for(const s of[-1,1]){d.cyl('#4a4d52',.8,.68,1.3,s*1.75,-.25,8.7,Math.PI/2,0,0,16);d.cyl('#e9e9e4',.16,.16,3.4,s*3.3,-.75,.4,Math.PI/2,0,0,8);d.cyl('#c9241c',.0,.16,.5,s*3.3,-.75,-1.5,-Math.PI/2,0,0,8);d.box('#7f868c',.1,.5,1.6,s*3.3,-.4,.6)}d.cyl('#777',.03,.05,1.1,0,-.15,-11,-Math.PI/2,0,0,6)},swing:[3.2,.2,-.2]},
  halcon:{n:'Halcón',d:'Monomotor liviano y ágil. Gira más cerrado que nadie.',st:[4,5,3],hp:100,spd:1.05,turn:1.14,mis:2,seed:9,sc:1.55,base:'#8d99a3',camo:['#6d7a86'],noz:[[0,0,7.7,.82]],tip:[5.3,2.4],
    marks(x,X){roundel(x,X(-3.6),X(1.8),30);roundel(x,X(3.6),X(1.8),30);x.fillStyle='#f5f3ec';x.fillRect(X(-.9),X(-4.6),X(.9)-X(-.9),12)},tail:x=>chTail(x,'#23407f'),
    make(b,t,d,g){b.loft(shade('#fff','#edf0f2'),[[-9,.04,.04,0],[-7.8,.4,.4,.02],[-6,.72,.74,.08],[-4,.9,.95,.12],[-1.5,1.02,1,.05],[2,1.05,.98,0],[5.5,.95,.95,0],[7.5,.8,.8,0]]);
      b.loft(shade('#fff','#e6eaed'),[[-4.4,.78,.42,-1.05,3.4],[-2.5,.85,.55,-.95,3],[1,.8,.6,-.6,2.4],[4,.5,.4,-.3]]);d.loft('#0b0d10',[[-4.46,.66,.32,-1.05,3.4],[-4.36,.66,.32,-1.05,3.4]]);
      b.wing(shade('#fff','#e8ecee'),[.6,-5.6,1,.12],[1.9,-1.6,1,.08],.16);b.wing(shade('#fff','#e8ecee'),[.9,-2.6,3.4,.05],[5.2,1.3,2.9,.02],.2);b.wing(shade('#fff','#e8ecee'),[.8,4.6,7.6,-.1],[3.3,6.5,7.9,-.35],.12);
      t.wing('#fff',[.8,3.2,7.2,0],[4.1,6,7.9,0],.14,true,0,false);b.wing('#fff',[-.8,4.6,6.4,0],[-1.7,5.4,6.4,0],.06,.6,-.25);
      g.loft('#fff',[[-6.9,.05,.05,.55],[-6,.42,.42,.68],[-4.6,.58,.66,.88],[-3.2,.5,.56,.92],[-1.8,.05,.05,.95]]);d.cyl('#45484d',.82,.7,1.2,0,0,7.8,Math.PI/2,0,0,18);
      for(const s of[-1,1]){d.cyl('#e9e9e4',.11,.11,3,s*5.3,0,1.6,Math.PI/2,0,0,8);d.cyl('#444',.34,.34,4.2,s*2.4,-.62,.6,Math.PI/2,0,0,10);d.add(GEO.sph,'#444',s*2.4,-.62,-1.5,0,0,0,.34,.34,1.1)}}},
  tigre:{n:'Tigre',d:'Caza rápido y afilado de camuflaje austral. El más veloz de la escuadrilla.',st:[5,4,3],hp:95,spd:1.14,turn:1.03,mis:2,seed:21,sc:1.6,base:'#77805c',camo:['#4f5e46','#a08d67'],noz:[[-.5,.02,7.6,.46],[.5,.02,7.6,.46]],tip:[4.4,1.6],
    marks(x,X){roundel(x,X(-2.9),X(1.4),26);roundel(x,X(2.9),X(1.4),26);x.fillStyle='#ffce3a';x.fillRect(X(-.6),X(-7.8),X(.6)-X(-.6),14)},tail:x=>chTail(x,'#1f4a8c'),
    make(b,t,d,g){b.loft(shade('#fff','#e8ecdc'),[[-9.6,.03,.03,-.05],[-8.2,.3,.26,-.02],[-6.4,.55,.52,.05],[-4.2,.7,.78,.15],[-2,.78,.86,.15],[1,.8,.8,.08],[4.5,1,.62,.02,2.6],[7.4,.98,.5,0,2.8]]);
      for(const s of[-1,1])b.loft(shade('#fff','#e8ecdc'),[[-2.8,.34,.5,.02,4,s*.98],[0,.42,.56,0,3,s*.95],[4,.36,.4,0,2.4,s*.7]]),d.loft('#0b0d10',[[-2.86,.26,.4,.02,4,s*.98],[-2.76,.26,.4,.02,4,s*.98]]),d.cyl('#45484d',.46,.4,.9,s*.5,.02,7.6,Math.PI/2,0,0,14),d.cyl('#e9e9e4',.11,.11,2.9,s*4.35,-.1,1.1,Math.PI/2,0,0,8);
      b.wing(shade('#fff','#e8ecdc'),[.7,-4.2,.5,-.12],[1.6,-1.4,.5,-.12],.1);b.wing(shade('#fff','#e8ecdc'),[.8,-1.8,2.8,-.12],[4.3,.7,2.3,-.12],.14);b.wing(shade('#fff','#e8ecdc'),[.9,5,7.4,-.1],[2.9,6.6,7.8,-.2],.09);
      t.wing('#fff',[.55,3.8,7,0],[3.4,6,7.5,0],.1,true,0,false);g.loft('#fff',[[-6.6,.04,.04,.45],[-5.7,.34,.34,.6],[-4.4,.44,.54,.8],[-3,.34,.4,.82],[-1.4,.04,.04,.85]])}},
  // --- enemigos ---
  zancudo:{n:'Zancudo',hp:34,spd:.86,turn:.75,seed:31,sc:1.35,base:'#4d5058',camo:['#3a3d45'],noz:[[0,0,4.6,.5]],tip:[5.6,3.4],eye:1,marks(x,X){x.fillStyle='#e8541e';x.fillRect(X(-6),X(2.6),X(12)-X(0),10)},tail:x=>{x.fillStyle='#3a3d45';x.fillRect(0,0,256,256);x.fillStyle='#e8541e';x.fillRect(0,60,256,40)},
    make(b,t,d,g){b.loft('#fff',[[-5.6,.1,.08,.1],[-4.6,.55,.5,.15],[-2,.72,.6,.1],[2,.65,.5,0],[4.6,.42,.42,0]]);b.wing('#fff',[.4,-1.6,3.2,0],[5.6,2.6,3.9,.35],.16);t.wing('#fff',[.2,2.4,4.6,0],[1.8,4,5,0],.08,.5,.75);d.cyl('#333',.45,.36,.6,0,0,4.6,Math.PI/2,0,0,12)}},
  tuetue:{n:'Tué-tué',hp:85,spd:1,turn:.95,seed:37,sc:1.55,base:'#24262d',camo:['#32343f','#191a20'],noz:[[-.8,0,7,.5],[.8,0,7,.5]],tip:[6.4,-.6],eye:1,marks(x,X){x.fillStyle='#8e1fd0';x.globalAlpha=.55;x.fillRect(X(-7),X(2.1),X(14)-X(0),8);x.globalAlpha=1},tail:x=>{x.fillStyle='#1c1d24';x.fillRect(0,0,256,256);x.fillStyle='#f0e9ff';x.beginPath();x.arc(100,120,34,0,TAU);x.arc(170,120,34,0,TAU);x.fill();x.fillStyle='#e8541e';x.beginPath();x.arc(100,120,16,0,TAU);x.arc(170,120,16,0,TAU);x.fill()},
    make(b,t,d,g){b.loft('#fff',[[-9.4,.04,.04,-.1],[-7.4,.55,.34,0,2.4],[-4,1.1,.7,.1,2.4],[0,1.7,.75,.05,2.8],[4,1.7,.6,0,3],[7,1.35,.45,0,3]]);b.wing('#fff',[1.2,.6,5,0],[6.4,-1.6,.8,.1],.2);b.wing('#fff',[.7,-6.2,-3.6,.1],[3,-4.4,-3.3,.25],.1);t.wing('#fff',[.4,3.6,6.8,0],[3.2,6.4,7.8,0],.11,1.1,.5);
      g.loft('#fff',[[-6.4,.05,.05,.4],[-5.2,.42,.36,.55],[-3.6,.5,.44,.72],[-1.6,.05,.05,.78]]);for(const s of[-1,1])d.cyl('#2b2b30',.52,.44,.9,s*.8,0,7,Math.PI/2,0,0,12)}},
  jote:{n:'Jote',hp:240,spd:.62,turn:.35,seed:41,sc:2.6,base:'#3c3a3b',camo:['#2d2b2d'],noz:[[-2.6,.3,4.4,.5],[-1.3,.3,4.6,.5],[1.3,.3,4.6,.5],[2.6,.3,4.4,.5]],tip:[12.6,6],eye:1,marks(x,X){x.fillStyle='#b3261a';x.fillRect(X(-1),X(-7),X(1)-X(-1),X(-4)-X(-7))},tail:x=>{x.fillStyle='#2d2b2d';x.fillRect(0,0,256,256)},
    make(b,t,d,g){b.loft('#fff',[[-7,.1,.1,0],[-5.6,.8,.55,.05],[-3,1.3,.85,.15],[1,1.5,.8,.1],[5,.9,.4,0]]);b.wing('#fff',[.6,-4.6,4.6,0],[12.6,4.4,6.4,.1],.6);for(const s of[-1,1])for(const q of[1.3,2.6])d.cyl('#2a2a2c',.55,.45,2.6,s*q,.45,3.4,Math.PI/2,0,0,10);g.loft('#fff',[[-6,.05,.05,.35],[-5,.5,.3,.5],[-3.6,.5,.3,.7],[-2.6,.05,.05,.8]])}}
};
const PG={};
function planeKit(k){if(PG[k])return PG[k];const D=PLANES[k],b=new Mk(),t=new Mk(),d=new Mk(),g=new Mk(),w=D.swing?new Mk():null;D.make(b,t,d,g,w);
  const uvT=(x,y,z)=>[clamp((z-3)/6),clamp((y+.2)/4)];const map=paint(D);
  const body=atm(new THREE.MeshStandardMaterial({map,vertexColors:true,metalness:.35,roughness:.42,side:THREE.DoubleSide,envMapIntensity:.9})),tail=atm(new THREE.MeshStandardMaterial({map:tailTex(D),metalness:.2,roughness:.45,side:THREE.DoubleSide}));
  return PG[k]={D,b:b.geo(uvTop),t:t.geo(uvT),d:d.parts.length?d.geo():null,g:g.parts.length?g.geo():null,w:w&&w.geo((x,y,z)=>uvTop(x+3.2,y,z)),body,tail}}
const flameMat=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{uTime:U.uTime,uP:{value:.4},uC:{value:new THREE.Color('#ff8a3a')}},
  vertexShader:`uniform float uP,uTime;varying float vY,vF;void main(){vY=uv.y;vec3 p=position;p.z*=(.35+uP*1.5)*(1.+.08*sin(uTime*71.));vec3 n=normalize(normalMatrix*normal),e=normalize(-(modelViewMatrix*vec4(p,1.)).xyz);vF=abs(dot(n,e));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float uP;uniform vec3 uC;varying float vY,vF;void main(){float d=1.-vY;float b=pow(1.-d,1.6);float di=.75+.5*sin(d*26.);vec3 c=mix(uC,vec3(.55,.7,1.),smoothstep(.3,0.,d)*.8)*b*vF*(.5+uP*2.6)*mix(1.,di,uP);gl_FragColor=vec4(c*1.6,1.);}`});
const flameG=(()=>{const g=new THREE.CylinderGeometry(1,.12,5,14,6,true);g.translate(0,-2.5,0);g.rotateX(-Math.PI/2);return g})();
function makePlane(k){const K=planeKit(k),D=K.D,root=new THREE.Group(),sc=new THREE.Group();sc.scale.setScalar(D.sc);root.add(sc);const add=(g,m,p=sc)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  add(K.b,K.body);add(K.t,K.tail);if(K.d)add(K.d,MAT.dark);if(K.g)add(K.g,MAT.glass);
  const o={root,D,k,fl:[],wings:[],fm:flameMat()};if(D.eye)o.fm.uniforms.uC.value.set('#c04cff');
  if(K.w)for(const s of[1,-1]){const p=new THREE.Group();p.position.set(s*D.swing[0],D.swing[1],D.swing[2]);p.scale.x=s;const m=add(K.w,K.body,p);sc.add(p);o.wings.push([p,s])}
  for(const n of D.noz){const f=new THREE.Mesh(flameG,o.fm);f.position.set(n[0],n[1],n[2]+.4);f.scale.set(n[3]*.85,n[3]*.85,n[3]*1.5);sc.add(f);o.fl.push(f);
    const q=new THREE.Mesh(new THREE.CircleGeometry(n[3]*.7,14),new THREE.MeshBasicMaterial({color:new THREE.Color(D.eye?'#a040ff':'#ff7a2a').multiplyScalar(2.5)}));q.position.set(n[0],n[1],n[2]+.45);sc.add(q)}
  o.sweep=v=>{for(const[p,s]of o.wings)p.rotation.y=-s*v*.72};o.tips=[V3(D.tip[0],0,D.tip[1]).multiplyScalar(D.sc),V3(-D.tip[0],0,D.tip[1]).multiplyScalar(D.sc)];return o}

// ---------- construcciones ----------
const Build={
  esmeralda(){const m=new Mk(),H='#f7f5ee';m.loft((x,y)=>y>1?'#f7f5ee':y>-1?'#1d2a44':'#8c2a20',[[-52,.3,3,5],[-44,3,5,3.4],[-28,6,6,2.4],[0,7,6.4,2],[28,6.4,6.2,2.4],[44,4,4.8,3.6],[50,2.5,3,5]]);m.box('#b98a55',11,.6,84,0,8,0);m.limb('#c79a5a',[0,8,-48],[0,16,-74],.7,.3);
    m.box(H,6,4,14,0,10,12);m.box(H,5,3,8,0,10,-14);m.cyl('#e8d9a8',1.5,1.7,6,0,14,14);
    [[-30,54],[-8,56],[14,56],[34,48]].forEach(([z,h],i)=>{m.limb('#d8c08a',[0,8,z],[0,8+h,z],.6,.3);if(i<1)for(let k=0;k<4;k++){const y=18+k*10,w=15-k*2.6;m.box('#c9ae7c',w*2,.5,.5,0,y+8,z);m.raw(sail(w,8,z,y),'#fffdf5')}
      else{const a=z,b=z+20;m.raw(new Float32Array([0,14,a+1,2.5,14,b,0,14+h*.72,a+1]),'#fffdf5');m.raw(new Float32Array([0,16+h*.72,a+1,2,h*.7,b-4,0,h+4,a+1]),'#fbf8ee')}});
    m.raw(new Float32Array([0,16,-70,1.5,12,-42,0,52,-32]),'#fffdf5');m.raw(new Float32Array([0,14,-60,1.5,11,-40,0,40,-32]),'#fbf8ee');
    m.box('#1b3f9c',.2,1.6,2,0,16,52);m.box('#fff',.2,1.6,3.4,0,16,54.7);m.box('#c9241c',.2,1.6,5.4,0,14.4,53.7);return m.mesh();
    function sail(w,h,z,y){const P=[];for(let i=0;i<6;i++){const a=-1+i/3,b=-1+(i+1)/3,q=t=>z-1-3*(1-t*t);P.push(a*w,y,q(a),b*w,y,q(b),b*w*.9,y+h,z,a*w,y,q(a),b*w*.9,y+h,z,a*w*.9,y+h,z)}return new Float32Array(P)}},
  barco(c='#2b5f8a'){const m=new Mk();m.loft((x,y)=>y>0?c:'#7d2a22',[[-60,.5,5,5],[-50,8,6,3.6],[-20,10,7,2.5],[40,10,7,2.5],[56,8,6,3]]);m.box('#e9e6dc',16,16,12,0,17,44);m.cyl('#d5482f',2.5,2.5,9,0,29,46);const r=rng(c.length*7+c.charCodeAt(2)),K=['#c23b2a','#2d6da3','#d99a2b','#4c8a56','#ddd8cc','#8a3f6d'];
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){const h=1+(r()*4|0);for(let k=0;k<h;k++)m.box(K[r()*K.length|0],4.6,4.4,11,-7.2+j*4.8,11.5+k*4.5,-42+i*11.6)}return m.mesh()},
  bote(c){const m=new Mk();m.loft(c,[[-7,.2,1.4,1.6],[-4,1.8,1.6,1],[3,2,1.6,.9],[6,1.5,1.4,1.1]]);m.box('#fff',2.4,2.4,3,0,3.4,1.5);m.limb('#caa',[0,2,-2],[0,8,-2],.12);return m.mesh()},
  faro(){const m=new Mk();for(let i=0;i<5;i++)m.cyl(i%2?'#c9241c':'#f7f5ee',7-i*.7,7.7-i*.7,9,0,4.5+i*9,0,0,0,0,18);m.cyl('#33383f',6.4,6.4,1,0,45.6,0);m.cyl('#9cc7d8',3.4,3.4,5,0,48.6,0,0,0,0,10);m.cyl('#c9241c',.3,4.4,4,0,53,0,0,0,0,12);m.box('#f1ead8',22,7,12,14,3,4);m.box('#a63a2a',23,2,13,14,7.4,4);return m.mesh()},
  grua(){const m=new Mk(),c='#e2a02a';for(const s of[-1,1])for(const q of[-1,1])m.limb(c,[s*9,0,q*8],[s*8,44,q*6],1.1);m.box(c,20,3,14,0,44,0);m.box(c,3,3,74,0,48,-14);m.limb(c,[0,48,6],[0,66,4],1);m.limb(c,[0,66,4],[0,50,-46],.4);m.box('#eee',6,5,7,0,42,-8);return m.mesh()},
  muelle(){const m=new Mk();m.box('#8d8880',60,6,520,0,1,0);return m.mesh()},
  mano(){const m=new Mk(),c=(x,y)=>y<12?'#b98f6e':'#cfa684',L=(a,b,r,q)=>{m.limb(c,a,b,r,q,9);m.sph(c,q,q,q,...b)};m.loft('#c79b78',[[-9,15,1,0],[0,17,1,0],[9,15,1,0]],10);m.sph(c,16,22,7,0,14,0);
    [[-12,30,-2,44],[-4.5,34,-1,54],[4,33,1,52],[12,28,3,42]].forEach(([x,y,k,t])=>{L([x*.9,24,0],[x+k*.3,y+8,-1],4.1,3.7);L([x+k*.3,y+8,-1],[x+k*.9,t+6,1.5],3.7,2.9)});L([-14,12,0],[-24,24,-2],4.8,4.2);L([-24,24,-2],[-28,36,0],4.2,3.2);return m.mesh()},
  alma(){const m=new Mk();m.cyl('#d9dcdf',3.4,4.4,5,0,2.5,0);m.box('#eef0f2',5,8,5,0,8,0);const g=new THREE.SphereGeometry(12,20,8,0,TAU,0,.62);g.rotateX(Math.PI);g.translate(0,12,0);g.rotateX(-.75);g.translate(0,13,-1);m.addM(g,'#fbfcfd',_m.identity());for(const a of[0,2.1,4.2]){m.limb('#c7ccd1',[Math.cos(a)*6,17+Math.sin(a)*3.5,-3+Math.sin(a)*3],[0,22,-10],.22)}m.box('#c7ccd1',1.6,1.6,1.6,0,22,-10);return m},
  sanpedro(){const m=new Mk(),w='#f4ead6';m.box(w,18,13,46,0,6,0);m.raw(prism(22,8,50,12),'#a8764a');m.box(w,10,20,10,-13,10,-20);m.box(w,7,7,7,-13,23,-20);m.cyl('#a8764a',0,6,6,-13,29,-20,0,Math.PI/4,0,4);m.box('#6a4226',5,8,.6,0,4,-23.3);return m.mesh()},
  iglesia(){const m=new Mk(),y='#f2b632',v='#7d5aa0';m.box(y,24,16,56,0,8,0);m.raw(prism(27,10,58,16),'#8d4a3a');for(const s of[-1,1]){m.box(y,8,26,8,s*9,13,-28);m.box('#fff6df',6.6,7,6.6,s*9,29,-28);m.cyl(v,3,4.8,3,s*9,34,-28,0,Math.PI/8,0,8);m.cyl(v,0,3,15,s*9,43,-28,0,Math.PI/8,0,8);m.box('#fff',.5,4,.5,s*9,51,-28);m.box('#5b3a6a',4,6,.6,s*9,15,-32.2)}m.raw(prism(18,8,3,17).map((q,i)=>i%3===2?q-28:q),'#fff6df');m.box('#5b3a6a',6,9,.6,0,4.5,-28.6);return m.mesh()},
  palafito(c,r='#6d6a68'){const m=new Mk();m.box(c,11,8,14,0,10,0);m.raw(prism(13,5,16,14),r);for(const x of[-4.5,0,4.5])for(const z of[-6,0,6])m.limb('#5a4636',[x,-6,z],[x,6,z],.45,.4,5);m.box('#8a6a4c',13,.7,19,0,6,-1.5);m.box('#fff',2.4,2.8,.4,-2.6,10.6,-7.1);m.box('#fff',2.4,2.8,.4,2.6,10.6,-7.1);m.box('#f4e6c8',2.2,5,.4,0,8.6,7.1);return m},
  hotel(){const m=new Mk();m.box('#f3b51f',96,30,22,0,15,0);m.box('#2f6d9e',98,3,24,0,31,0);m.box('#f3b51f',26,38,26,-20,19,2);m.box('#2f6d9e',28,3,28,-20,39,2);for(let f=0;f<5;f++)for(let i=0;i<14;i++)for(const s of[-1,1])m.box('#2a3c4e',3.6,3,.4,-43+i*6.6,5+f*5.6,s*(i>2&&i<6&&s>0?15.2:11.2));return m.mesh()},
  virgen(){const m=new Mk();m.cyl('#d8d4ca',5,8,14,0,7,0,0,0,0,8);m.loft('#fbfaf6',[[0,3.4,3.4,0],[8,2.6,2.6,0],[14,2.8,2.2,0],[17,1.2,1.2,0]]);const p=m.parts.at(-1);for(let i=0;i<p.p.length;i+=3){const y=p.p[i+1],z=p.p[i+2];p.p[i+1]=14+z;p.p[i+2]=y;const a=p.n[i+1];p.n[i+1]=p.n[i+2];p.n[i+2]=a}m.sph('#fbfaf6',1.5,1.8,1.5,0,32.6,0);m.limb('#fbfaf6',[-2,28,0],[-6,24,-2],.9,.6);m.limb('#fbfaf6',[2,28,0],[6,24,-2],.9,.6);return m.mesh()},
  iceberg(s){const m=new Mk(),r=rng(s),g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.75+.7*Math.abs(gnoise(x*1.7+s,z*1.7+y*1.3));p.setXYZ(i,x*k,y*k*(.6+.5*Math.abs(gnoise(x*3,z*3+s))),z*k)}g.computeVertexNormals();m.addM(g,(x,y)=>y>.25?'#f1fafd':y>0?'#bfe6f4':'#5fb7da',_m.identity());return m},
  globo(c){const m=new Mk();m.sph((x,y,z)=>Math.floor((Math.atan2(z,x)/TAU+.5)*10)%2?c[0]:c[1],14,16,14,0,34,0);m.cyl(c[1],8,2.6,9,0,17,0);m.box('#8a5a30',4,3.4,4,0,6,0);for(const s of[-1,1])for(const q of[-1,1])m.limb('#544',[s*1.8,7,q*1.8],[s*2.4,13,q*2.4],.12);return m.mesh()}
};
// techo a dos aguas
function prism(w,h,d,y){const a=w/2,b=d/2,t=y+h;return new Float32Array([-a,y,-b,-a,y,b,0,t,b,-a,y,-b,0,t,b,0,t,-b,a,y,b,a,y,-b,0,t,-b,a,y,b,0,t,-b,0,t,b,-a,y,b,a,y,b,0,t,b,a,y,-b,-a,y,-b,0,t,-b])}

// ---------- El Caleuche: buque fantasma volador ----------
function makeCaleuche(){const m=new Mk(),wood=(x,y,z)=>(Math.floor(y/3)%2?'#2a2f31':'#343b3c');
  m.loft(wood,[[-150,1,16,26],[-128,14,24,16],[-80,26,30,8],[0,31,33,4],[80,29,32,7],[128,24,28,14],[146,20,24,20]]);m.box('#4a4438',50,3,250,0,34,0);m.limb('#3b352b',[0,38,-140],[0,70,-215],4,1.5);
  m.box('#39322a',44,26,46,0,48,112);m.box('#39322a',40,16,30,0,68,118);m.box('#39322a',36,14,26,0,42,-112);
  for(let i=-6;i<=6;i++)for(const s of[-1,1])m.box('#1b1e1f',4,5,6,s*(30-Math.abs(i)*.7),14,i*17);
  const sl=new Mk();[[-84,150],[0,175],[78,140]].forEach(([z,h])=>{m.limb('#3b352b',[0,30,z],[0,h,z],4,1.6);for(let k=0;k<3;k++){const y=58+k*36,w=50-k*11;if(y+30>h)continue;m.limb('#3b352b',[-w,y+30,z],[w,y+30,z],1.4);
    const P=[];for(let i=0;i<10;i++){const a=-1+i/5,b=-1+(i+1)/5,f=t=>z-3-16*(1-t*t),ya=y+3+((i*7+k*3)%5)*2.2,yb=y+3+(((i+1)*7+k*3)%5)*2.2;P.push(a*w,ya,f(a),b*w,yb,f(b),b*w*.92,y+30,z,a*w,ya,f(a),b*w*.92,y+30,z,a*w*.92,y+30,z)}sl.raw(new Float32Array(P),'#fff')}});
  const root=new THREE.Group();const hull=m.mesh();root.add(hull);
  const glow=new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:stdU(),vertexShader:`varying vec3 vP,vL;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:ATM+`uniform sampler2D uNoise;varying vec3 vP,vL;void main(){float n=texture2D(uNoise,vL.xy/140.+vec2(0.,uTime*.03)).r;vec3 c=vec3(.10,.85,.70)*(.35+n*1.1)*(1.+.3*sin(uTime*2.+vL.z*.05));gl_FragColor=vec4(aer(c,vP),.55+.35*n);}`});
  root.add(new THREE.Mesh(sl.geo(),glow));const lamp=new Mk();for(let i=-6;i<=6;i++)for(const s of[-1,1])lamp.sph('#fff',1.7,1.7,1.7,s*(32-Math.abs(i)*.7),24,i*17);lamp.sph('#fff',4,5,4,0,82,132);
  root.add(new THREE.Mesh(lamp.geo(),new THREE.MeshBasicMaterial({color:new THREE.Color('#5fffd8').multiplyScalar(3)})));
  const parts=[];const tb=(x,y,z,dn)=>{const t=new Mk();t.cyl('#59605f',8,9.5,6,0,0,0);t.sph('#6f7775',7,6,7,0,4,0);t.limb('#2b2f2f',[-2.4,5,-3],[-2.4,7,-17],1.1);t.limb('#2b2f2f',[2.4,5,-3],[2.4,7,-17],1.1);t.sph('#ff5a2a',1.6,1.6,1.6,0,9.5,0);const g=t.mesh();g.position.set(x,y,z);if(dn)g.rotation.z=Math.PI;root.add(g);parts.push({o:g,hp:110,r:19,p:V3()})};
  tb(0,58,-112);tb(0,86,118);tb(-19,40,-42);tb(19,40,38);tb(0,-34,-40,1);tb(0,-34,60,1);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(15,2),new THREE.MeshBasicMaterial({color:new THREE.Color('#40ffd0').multiplyScalar(2.2)}));core.position.set(0,-6,150);root.add(core);
  return{root,parts,core,hull}}

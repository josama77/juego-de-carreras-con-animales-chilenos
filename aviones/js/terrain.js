// Relieve (generación, erosión, sombras horneadas), agua con reflejos, cielo, nubes y bosques
const World={h:null,cur:null,group:null,
  H(x,z){ // altura interpolada, el mundo se repite en espejo
    let u=(x+HW)/CELL,v=(z+HW)/CELL;const M=2*HN;u=((u%M)+M)%M;v=((v%M)+M)%M;if(u>HN)u=M-u;if(v>HN)v=M-v;u=clamp(u,0,HN-1.001);v=clamp(v,0,HN-1.001);
    const i=u|0,j=v|0,f=u-i,g=v-j,h=this.h,k=(j*HN+i)*2,l=k+HN*2;return lerp(lerp(h[k],h[k+2],f),lerp(h[l],h[l+2],f),g)},
  G(x,z){return Math.max(0,this.H(x,z))},
  slope(x,z){const e=20;return Math.hypot(this.H(x+e,z)-this.H(x-e,z),this.H(x,z+e)-this.H(x,z-e))/(2*e)},
  shade(x,z){let u=(x+HW)/CELL|0,v=(z+HW)/CELL|0;if(u<0||v<0||u>=HN||v>=HN)return 1;return this.nd[(v*HN+u)*4+2]/255},
  hit(a,b){const n=Math.ceil(a.distanceTo(b)/40)||1;for(let i=1;i<=n;i++){const t=i/n;if(lerp(a.y,b.y,t)<this.G(lerp(a.x,b.x,t),lerp(a.z,b.z,t)))return true}return false}
};
const yieldUI=()=>new Promise(r=>setTimeout(r,0));

function erode(H,drops,seed){const n=HN,r=rng(seed),W=n-2;
  for(let d=0;d<drops;d++){let x=1+r()*(W-1),y=1+r()*(W-1),dx=0,dy=0,sp=1,wa=1,se=0;
    for(let k=0;k<44;k++){const i=x|0,j=y|0,u=x-i,v=y-j,o=j*n+i,a=H[o],b=H[o+1],c=H[o+n],e=H[o+n+1];
      const gx=(b-a)*(1-v)+(e-c)*v,gy=(c-a)*(1-u)+(e-b)*u,h=a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+e*u*v;if(h<-.3)break;
      dx=dx*.12-gx*.88;dy=dy*.12-gy*.88;const l=Math.hypot(dx,dy);if(l<1e-5)break;dx/=l;dy/=l;x+=dx;y+=dy;if(x<1||y<1||x>=W||y>=W)break;
      const I=x|0,J=y|0,p=x-I,q=y-J,O=J*n+I,h2=H[O]*(1-p)*(1-q)+H[O+1]*p*(1-q)+H[O+n]*(1-p)*q+H[O+n+1]*p*q,dh=h2-h;
      const cap=Math.max(-dh*sp*wa*3.2,.01);let q2;
      if(se>cap||dh>0){q2=dh>0?Math.min(dh,se):(se-cap)*.28;se-=q2}else{q2=-Math.min((cap-se)*.3,-dh);se-=q2}
      H[o]+=q2*(1-u)*(1-v);H[o+1]+=q2*u*(1-v);H[o+n]+=q2*(1-u)*v;H[o+n+1]+=q2*u*v;
      sp=Math.sqrt(Math.max(0,sp*sp-dh*3));wa*=.985}}}

async function genTerrain(R,sun,prog){const n=HN,H=new Float32Array(n*n),M=new Float32Array(n*n);const o=[0,0];
  for(let j=0;j<n;j++){for(let i=0;i<n;i++){o[1]=0;R.height(i*CELL-HW,j*CELL-HW,o);H[j*n+i]=o[0]/CELL;M[j*n+i]=o[1]}if(j%64===63){prog(j/n*.6);await yieldUI()}}
  const D=R.erosion??110000;for(let i=0;i<4;i++){erode(H,D/4|0,5+i);prog(.6+.06*i);await yieldUI()}
  // suavizado leve para borrar picos de un solo punto
  const S=new Float32Array(H);for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;H[k]=S[k]*.5+(S[k-1]+S[k+1]+S[k-n]+S[k+n])*.125}
  for(let k=0;k<H.length;k++)H[k]*=CELL;
  if(R.post){for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i;o[0]=H[k];o[1]=M[k];R.post(i*CELL-HW,j*CELL-HW,o);H[k]=o[0];M[k]=o[1]}}
  prog(.88);await yieldUI();
  // sombra: barrido en la dirección del sol
  const sh=new Float32Array(n*n),sx=sun.x,sz=sun.z,te=Math.max(.02,sun.y/Math.hypot(sx,sz)),ax=Math.abs(sx)>Math.abs(sz);
  {const mj=ax?sx:sz,mn=ax?sz:sx,st=Math.sign(mj)||1,ra=mn/Math.abs(mj),dr=te*CELL*Math.hypot(1,ra),at=(a,b)=>ax?b*n+a:a*n+b;
   for(let q=0;q<n;q++){const a=st>0?n-1-q:q,pa=a+st;for(let b=0;b<n;b++){const k=at(a,b);if(pa<0||pa>=n){sh[k]=-1e4;continue}
      const f=clamp(b+ra,0,n-1.001),i=f|0,t=f-i,k0=at(pa,i),k1=at(pa,i+1);sh[k]=lerp(Math.max(H[k0],sh[k0]),Math.max(H[k1],sh[k1]),t)-dr}}}
  // oclusión: altura propia contra el promedio del entorno
  const m=128,B=new Float32Array(m*m),q=n/m;for(let j=0;j<n;j++)for(let i=0;i<n;i++)B[(j/q|0)*m+(i/q|0)]+=H[j*n+i]/(q*q);
  for(let p=0;p<3;p++){const C=B.slice();for(let j=0;j<m;j++)for(let i=0;i<m;i++){let s=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)s+=C[clamp(j+y,0,m-1)*m+clamp(i+x,0,m-1)];B[j*m+i]=s/9}}
  const nd=new Uint8Array(n*n*4),hd=new Float32Array(n*n*2);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,h=H[k],l=H[j*n+Math.max(i-1,0)],r=H[j*n+Math.min(i+1,n-1)],u=H[Math.max(j-1,0)*n+i],d=H[Math.min(j+1,n-1)*n+i];
    let nx=(l-r)/(2*CELL),nz=(u-d)/(2*CELL);const q2=1/Math.hypot(nx,1,nz);
    const bx=clamp(i/q-.5,0,m-1.01),by=clamp(j/q-.5,0,m-1.01),I=bx|0,J=by|0,f=bx-I,g=by-J,bl=lerp(lerp(B[J*m+I],B[J*m+I+1],f),lerp(B[J*m+m+I],B[J*m+m+I+1],f),g);
    nd[k*4]=(nx*q2*.5+.5)*255;nd[k*4+1]=(nz*q2*.5+.5)*255;nd[k*4+2]=clamp(1-(sh[k]-h)/22)*255;nd[k*4+3]=clamp(.86-(bl-h)/520,.32,1)*255;hd[k*2]=h;hd[k*2+1]=M[k]}
  World.h=hd;World.nd=nd;U.uH.value?.dispose();U.uN.value?.dispose();
  U.uH.value=mkTex(hd,n,{f:THREE.RGFormat,t:THREE.FloatType,near:1,w:THREE.ClampToEdgeWrapping});U.uN.value=mkTex(nd,n,{w:THREE.MirroredRepeatWrapping,an:8});prog(1);await yieldUI()}

// ---------- color del suelo, compartido por relieve y reflejos ----------
const groundGLSL=R=>`
vec3 ground(vec3 p,inout vec3 n,float mask,float D){float sl=1.-n.y;
  vec4 a=texture2D(uNoise,p.xz/2100.),b=texture2D(uNoise,p.xz/310.),c=texture2D(uNoise,p.xz/47.);
  vec4 s=texture2D(uNoise,vec2((p.x+p.z)*.8,p.y*1.6)/420.);float near=smoothstep(2600.,200.,D);
  vec3 g;float ro=0.;
  ${R.glsl}
  n=normalize(n+vec3(b.r-.5,0.,b.g-.5)*(.35+ro*.9)+vec3(c.r-.5,0.,c.g-.5)*(.2+ro*.6)*near);
  return g*(.82+.36*mix(b.a,c.a,near*.6));}
vec3 lit(vec3 alb,vec3 n,vec3 p,float sh,float ao){float nl=max(dot(n,uSun),0.);
  return alb*(uSunC*nl*sh*cloudSh(p.xz)+uAmb*ao*(.62+.38*n.y)+uHor*.10*ao*max(-n.x*uSun.x-n.z*uSun.z,0.));}
`;

const Terrain={
  init(scene){const N=32,P=[],I=[];const id=(i,j)=>j*(N+3)+i;
    for(let j=-1;j<=N+1;j++)for(let i=-1;i<=N+1;i++)P.push(clamp(i,0,N)/N,(i<0||j<0||i>N||j>N)?1:0,clamp(j,0,N)/N);
    for(let j=0;j<N+2;j++)for(let i=0;i<N+2;i++){const a=id(i,j),b=id(i+1,j),c=id(i,j+1),d=id(i+1,j+1);if((i+j)&1)I.push(a,c,b,b,c,d);else I.push(a,c,d,a,d,b)}
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
    this.max=420;this.inst=new THREE.InstancedBufferAttribute(new Float32Array(this.max*3),3);this.inst.setUsage(THREE.DynamicDrawUsage);g.setAttribute('inst',this.inst);g.instanceCount=0;
    this.mesh=new THREE.Mesh(g);this.mesh.frustumCulled=false;this.fr=new THREE.Frustum();this.m=new THREE.Matrix4();this.bx=new THREE.Box3();
    const wg=new THREE.PlaneGeometry(1,1);wg.rotateX(-Math.PI/2);this.water=new THREE.Mesh(wg);this.water.scale.set(60000,1,60000);this.water.frustumCulled=false;
    scene.add(this.mesh,this.water)},
  setRegion(R){this.mesh.material?.dispose?.();this.water.material?.dispose?.();
    this.mesh.material=new THREE.ShaderMaterial({uniforms:stdU(),vertexShader:'uniform float uTime,uCloud;'+HGL+`attribute vec3 inst;varying vec3 vP;varying float vM;
      void main(){vec2 w=inst.xy+position.xz*inst.z;vec2 h=hAt(w);vM=h.y;vP=vec3(w.x,h.x-position.y*inst.z*.1,w.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader:ATM+HGL+groundGLSL(R)+`varying vec3 vP;varying float vM;uniform vec3 uPlane;
      void main(){float D=distance(vP,uCam);vec4 t=nAt(vP.xz);vec3 n=vec3(t.x,sqrt(max(.02,1.-dot(t.xy,t.xy))),t.y);vec3 g=ground(vP,n,vM,D);
        float sh=t.z;vec3 q=uPlane-vP;float k=dot(q,uSun);float ds=length(q-uSun*k);sh*=1.-.6*smoothstep(15.,5.,ds)*step(0.,k)*smoothstep(900.,60.,k);
        vec3 c=lit(g,n,vP,sh,t.w);${R.emit||''}gl_FragColor=vec4(aer(c,vP),1.);}`});
    const steps=TOUCH?14:26;
    this.water.material=new THREE.ShaderMaterial({uniforms:stdU(),vertexShader:`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:ATM+HGL+groundGLSL(R)+`varying vec3 vP;uniform sampler2D uWave;uniform vec3 uWat,uShal,uPlane;
      void main(){vec3 v=vP-uCam;float D=length(v);v/=D;vec2 p=vP.xz;float t=uTime;
        vec2 w1=texture2D(uWave,p/61.+vec2(t*.021,t*.013)).xy,w2=texture2D(uWave,p.yx/173.-vec2(t*.012,-t*.009)).xy,w3=texture2D(uWave,p/900.+t*.003).xy;
        float ch=${(R.chop??1).toFixed(2)};vec2 dn=((w1-.5)*1.1*smoothstep(2400.,100.,D)+(w2-.5)*1.2*smoothstep(9000.,500.,D)+(w3-.5)*.8)*ch;
        vec3 n=normalize(vec3(-dn.x*.34,1.,-dn.y*.34));float dep=-hLin(p).x;
        float nv=max(dot(n,-v),.02),F=.02+.98*pow(1.-nv,5.);F=min(F,.86);
        vec3 r=reflect(v,normalize(vec3(n.x*.55,1.,n.z*.55)));r.y=max(r.y,.004);r=normalize(r);vec3 rc=skyCol(r);
        // reflejo de los cerros: se camina el rayo sobre el mapa de alturas
        float s=26.,ps=0.;vec3 h;bool hit=false;for(int i=0;i<${steps};i++){h=vP+r*s;float hh=hAt(h.xz).x;if(h.y<hh){hit=true;break;}ps=s;s=s*1.${TOUCH?'34':'22'}+14.;if(h.y>3400.)break;}
        if(hit){for(int i=0;i<4;i++){float m=(ps+s)*.5;h=vP+r*m;if(h.y<hAt(h.xz).x)s=m;else ps=m;}h=vP+r*s;vec4 q=nAt(h.xz);vec3 m=vec3(q.x,sqrt(max(.02,1.-dot(q.xy,q.xy))),q.y);
          vec3 g=ground(h,m,hAt(h.xz).y,3000.);rc=mix(lit(g,m,h,q.z,q.w),skyCol(normalize(h-uCam)),1.-exp(-(D+s)*uFog.x*.8));}
        float sh=nAt(p).z*cloudSh(p);
        vec3 body=mix(uShal,uWat,1.-exp(-max(dep,0.)/${(R.clear??22).toFixed(1)}))*(uSunC*.3*(.35+.65*sh)*max(uSun.y,.12)+uAmb*.75);
        vec3 c=mix(body,rc,F);
        vec3 hv=normalize(uSun-v);float sp=pow(max(dot(normalize(n+vec3((w1.y-.5)*.12,0.,(w2.x-.5)*.12)),hv),0.),${(R.gloss??420).toFixed(1)});c+=uSunC*sp*2.2*sh;
        float fo=smoothstep(4.5,0.,dep+sin(t*.8+p.x*.03+p.y*.025)*1.4)*smoothstep(.36,.62,texture2D(uNoise,p/55.+t*.01).r+.12);
        fo+=${(R.caps??0).toFixed(2)}*smoothstep(.70,.80,texture2D(uNoise,p/210.+vec2(t*.008,0.)).r)*smoothstep(.45,.7,w1.x)*smoothstep(5000.,300.,D);
        c=mix(c,vec3(.85)*(uSunC*.3*sh+uAmb),clamp(fo,0.,.9));
        vec3 q=uPlane-vP;float k=dot(q,uSun);c*=1.-.4*smoothstep(15.,5.,length(q-uSun*k))*step(0.,k)*smoothstep(700.,60.,k);
        gl_FragColor=vec4(aer(c,vP),1.);}`})},
  update(cam){const a=this.inst.array;let n=0;this.fr.setFromProjectionMatrix(this.m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,fr=this.fr,bx=this.bx,max=this.max,K=TOUCH?1.25:1.7;
    const rec=(x,z,s)=>{bx.min.set(x,-200,z);bx.max.set(x+s,3400,z+s);if(n>=max||!fr.intersectsBox(bx))return;
      const dx=Math.max(x-cx,0,cx-x-s),dz=Math.max(z-cz,0,cz-z-s),d=Math.hypot(dx,dz,Math.max(0,cy-1500)*.6);
      if(s>512&&d<s*K){const h=s/2;rec(x,z,h);rec(x+h,z,h);rec(x,z+h,h);rec(x+h,z+h,h)}else{a[n*3]=x;a[n*3+1]=z;a[n*3+2]=s;n++}};
    const S=4096,i0=Math.floor(cx/S),j0=Math.floor(cz/S);for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)if(i*i+j*j<30)rec((i0+i)*S,(j0+j)*S,S);
    this.mesh.geometry.instanceCount=n;this.inst.needsUpdate=true;this.water.position.set(cx,0,cz)}
};

// ---------- cielo ----------
const SKY={
  dia:{el:47,az:-38,sun:'#fff3dc',si:3.0,zen:'#1c57ad',hor:'#a9cfec',glow:'#ffe9c4',amb:'#8fb4e6',ai:.62,fog:1,cl:'#ffffff'},
  manana:{el:21,az:72,sun:'#ffe0b0',si:3.1,zen:'#2a63b4',hor:'#c3d9ea',glow:'#ffd9a0',amb:'#8eaee0',ai:.55,fog:1.1,cl:'#fff6ea'},
  amanecer:{el:9,az:80,sun:'#ffcfa2',si:2.7,zen:'#3a62ad',hor:'#f0c4ae',glow:'#ffab6a',amb:'#a9aed8',ai:.8,fog:1.15,cl:'#ffd9c4'},
  atardecer:{el:8,az:-78,sun:'#ffc08c',si:2.9,zen:'#33559f',hor:'#f3b795',glow:'#ff8a42',amb:'#a09cca',ai:.7,fog:1.1,cl:'#ffc9a4'},
  austral:{el:17,az:58,sun:'#ffd2a0',si:3.3,zen:'#2458a6',hor:'#cfd9e6',glow:'#ffc48c',amb:'#89a8dc',ai:.6,fog:.9,cl:'#fff0e4'},
  noche:{el:34,az:-30,sun:'#c4d2f5',si:.75,zen:'#0a1330',hor:'#2c3c62',glow:'#6a80b4',amb:'#5d6f9c',ai:.55,fog:.8,cl:'#7f92c4',night:1}
};
const Sky={
  init(scene){const m=new THREE.ShaderMaterial({uniforms:stdU(),side:THREE.BackSide,depthWrite:false,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*1000.,1.);gl_Position=p.xyww;}`,
      fragmentShader:ATM+`uniform sampler2D uNoise;varying vec3 vD;
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);
        if(uNight>.5&&d.y>0.){vec3 q=d*210.,i=floor(q),f=fract(q)-.5;float r=h3(i);float st=step(.985,r)*smoothstep(.42,.0,length(f))*(.8+4.*fract(r*917.));
          float mw=exp(-pow(dot(d,normalize(vec3(.55,.35,-.75))),2.)*26.);vec2 mu=vec2(atan(d.x,d.z),d.y)*1.1;float n=texture2D(uNoise,mu).r*texture2D(uNoise,mu*2.7).g;
          c+=(vec3(.8,.9,1.2)*st*(1.+mw)+mw*n*vec3(.42,.40,.52)*1.5)*smoothstep(0.,.2,d.y);}
        float s=dot(d,uSun);c+=uSunC*mix(9.,14.,uNight)*smoothstep(mix(.99965,.99985,uNight),mix(.9999,.99992,uNight),s);
        if(d.y>.01){vec2 u=d.xz/(d.y+.09);float a=texture2D(uNoise,u*.045+uTime*.0006).r,b=texture2D(uNoise,u*vec2(.21,.09)+a*.12).g,e=texture2D(uNoise,u*vec2(.7,.31)-uTime*.001).r;
          float k=smoothstep(.42,.95,a*.62+b*.42+e*.16-.1)*smoothstep(.01,.22,d.y)*uCloud;
          c=mix(c,uHor*.5+uSunC*(.22+.5*pow(max(s,0.),5.)),k*.72);}
        gl_FragColor=vec4(c,1.);}`});
    this.mesh=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),m);this.mesh.frustumCulled=false;this.mesh.renderOrder=-5;scene.add(this.mesh);
    // cúmulos: grupos de copos que siempre miran a la cámara
    this.n=TOUCH?150:300;const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    this.ca=new THREE.InstancedBufferAttribute(new Float32Array(this.n*4),4);this.cb=new THREE.InstancedBufferAttribute(new Float32Array(this.n*2),2);g.setAttribute('ip',this.ca);g.setAttribute('ib',this.cb);
    this.cl=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:stdU({uCC:{value:new THREE.Color()}}),transparent:true,depthWrite:false,vertexShader:`attribute vec4 ip;attribute vec2 ib;varying vec2 vU;varying vec3 vP,vR,vUp;varying vec2 vB;
      void main(){vU=position.xy;vB=ib;vR=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
      vP=ip.xyz+(vR*position.x+vUp*position.y*.72)*ip.w;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader:ATM+`uniform sampler2D uNoise;uniform vec3 uCC;varying vec2 vU,vB;varying vec3 vP,vR,vUp;
      void main(){float r=length(vU);if(r>1.)discard;vec2 q=vU*.17+vB.x;float n=texture2D(uNoise,q+uTime*.0012).r*.65+texture2D(uNoise,q*3.1).g*.35;
        float a=smoothstep(.05,.8,(1.-r)*1.2+(n-.6)*1.7);a*=smoothstep(.0,.55,1.-r);
        float D=distance(vP,uCam);a*=smoothstep(40.,520.,D)*smoothstep(15500.,11500.,D)*.85;if(a<.01)discard;
        vec3 N=normalize(vR*vU.x+vUp*(vU.y+(n-.5)*.9)+cross(vR,vUp)*sqrt(max(0.,1.-r*r)));
        float l=.62+.38*dot(N,uSun);float back=pow(max(dot(normalize(vP-uCam),uSun),0.),6.);
        float hgt=clamp(vB.y+vU.y*.35,0.,1.);vec3 c=uCC*(uSunC*(l*l*.42*(.45+.55*hgt)+back*.22)+uAmb*(.72+.3*hgt));
        gl_FragColor=vec4(aer(c,vP),a);}`}));this.cl.frustumCulled=false;this.cl.renderOrder=5;scene.add(this.cl)},
  apply(k,R){const s=SKY[k],e=s.el*DEG,a=s.az*DEG;U.uSun.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)).normalize();
    U.uSunC.value=Lc(s.sun,s.si);U.uZen.value=Lc(s.zen);U.uHor.value=Lc(s.hor,k==='dia'?.95:.9);U.uGlow.value=Lc(s.glow,s.night?.35:1);U.uAmb.value=Lc(s.amb,s.ai*1.5);
    U.uNight.value=s.night?1:0;const f=(R.fog||1)*s.fog;U.uFog.value.set(.000062*f,R.fogH||.00042);U.uCloud.value=R.cloud??.5;this.cl.material.uniforms.uCC.value=Lc(s.cl);
    U.uWat.value=Lc(R.water[0]);U.uShal.value=Lc(R.water[1]);
    const r=rng(77);this.pf=[];const cn=R.clouds??26,per=Math.max(4,this.n/cn|0),[lo,hi]=R.cloudY||[1100,1900];
    for(let c=0;c<cn&&this.pf.length<this.n;c++){const x=(r()-.5)*WS*1.1,z=(r()-.5)*WS*1.1,y=lerp(lo,hi,r()),w=300+r()*620;
      for(let i=0;i<per&&this.pf.length<this.n;i++){const t=r()*TAU,q=Math.sqrt(r()),h=r()*r()*(1-q*.6);this.pf.push({x:x+Math.cos(t)*q*w*1.5,y:y+h*w*.75,z:z+Math.sin(t)*q*w,s:w*(.34+.36*r())*(1-h*.35),b:r()*9,h:h+.25*(1-q),d:0})}}
    this.cl.geometry.instanceCount=this.pf.length;this.tk=0},
  update(cam){if(!this.pf||this.tk++%8)return;const p=cam.position,L=this.pf;for(const c of L)c.d=(c.x-p.x)**2+(c.y-p.y)**2+(c.z-p.z)**2;L.sort((a,b)=>b.d-a.d);
    const A=this.ca.array,B=this.cb.array;L.forEach((c,i)=>{A[i*4]=c.x;A[i*4+1]=c.y;A[i*4+2]=c.z;A[i*4+3]=c.s;B[i*2]=c.b;B[i*2+1]=c.h});this.ca.needsUpdate=this.cb.needsUpdate=true}
};

// ---------- vegetación: la posición de cada árbol se calcula en la tarjeta gráfica ----------
function treeGeo(kind){const P=[],C=[],N=[];const c=new THREE.Color();
  const cone=(y0,y1,r0,r1,seg,col,tw=0,sx=0,jag=0)=>{c.set(col);for(let i=0;i<seg;i++){const a=i/seg*TAU+tw,b=(i+1)/seg*TAU+tw,j=1+(i%2?jag:-jag),k=1+(i%2?-jag:jag);
    const p=(t,y,r)=>[Math.cos(t)*r+sx,y,Math.sin(t)*r],q=[p(a,y0,r0*j),p(a,y1,r1),p(b,y0,r0*k),p(b,y0,r0*k),p(a,y1,r1),p(b,y1,r1)];
    q.forEach((v,m)=>{const t=(m===0||m===1||m===4)?a:b;P.push(...v);const l=v[1]===y1?1.15:.72;C.push(c.r*l,c.g*l,c.b*l);N.push(Math.cos(t)*.75,.65,Math.sin(t)*.75)})}};
  if(kind==='araucaria'){cone(0,.8,.03,.02,4,'#6b5a4a');cone(.62,.72,.30,.05,8,'#294a2d',0,0,.2);cone(.72,.84,.36,.04,8,'#325634',.4,0,.2);cone(.84,1,.27,0,8,'#40663d',.2,0,.2)}
  else if(kind==='coihue'){cone(0,.4,.035,.03,4,'#5b4a3a');cone(.22,.5,.24,.2,6,'#27472a',.2,.04,.12);cone(.42,.72,.28,.16,6,'#355b33',.6,-.05,.12);cone(.66,1,.2,0,6,'#4a7140',0,.03,.12)}
  else if(kind==='lenga'){cone(0,.4,.04,.03,4,'#6a5a4c');cone(.2,.6,.3,.24,6,'#b4471f',.2,.04,.15);cone(.5,1,.28,0,6,'#d9762b',.6,-.03,.15)}
  else if(kind==='pino'){cone(0,.2,.03,.03,4,'#4e3d30');cone(.1,.5,.2,.08,6,'#23482f',0,0,.15);cone(.4,1,.15,0,6,'#2f5d3a',.4,0,.15)}
  else if(kind==='palma'){cone(0,.75,.055,.05,5,'#8f8375');cone(.7,.95,.34,.03,8,'#5f7d3c',0,0,.35);cone(.62,.75,.28,.03,8,'#4c6a30',.4,0,.35)}
  else{cone(0,.5,.3,.2,5,'#7b7a3a',0,0,.2);cone(.4,.8,.24,0,5,'#94904a',.4,0,.2)}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
const Trees={list:[],
  set(scene,R){this.list.forEach(m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()});this.list=[];
    for(const t of R.trees||[]){const n=Math.round(t.n*(TOUCH?.62:1)),g=treeGeo(t.k),I=new Float32Array(n*n*2);for(let j=0;j<n;j++)for(let i=0;i<n;i++){I[(j*n+i)*2]=i-n/2;I[(j*n+i)*2+1]=j-n/2}
      g.setAttribute('cell',new THREE.InstancedBufferAttribute(I,2));g.instanceCount=n*n;
      const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:stdU({uO:{value:new THREE.Vector2()},uSp:{value:t.sp}}),vertexShader:'uniform float uTime,uCloud;'+HGL+`attribute vec2 cell;attribute vec3 color;uniform vec2 uO;uniform float uSp;uniform vec3 uCam;varying vec3 vP,vC,vN;varying vec2 vS;
        float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
        void main(){vec2 c=cell+uO;float r=hs(c+${(t.seed||0).toFixed(1)}),r2=hs(c.yx+17.3);vec2 w=(c+vec2(r,r2)-.5)*uSp;vec2 hm=hLin(w);float h=hm.x,mask=hm.y;vec4 nn=nAt(w);float sl=1.-sqrt(max(0.,1.-dot(nn.xy,nn.xy)));
          float d=texture2D(uNoise,w/1700.).r,ok=1.;${t.where}
          float D=distance(w,uCam.xz),R=uSp*${(n/2).toFixed(1)};float s=ok*smoothstep(R,R*.86,D)*(${t.h.toFixed(1)}*(.65+.7*r2));
          float an=r*6.283;mat2 m=mat2(cos(an),sin(an),-sin(an),cos(an));vec3 q=position;q.xz=m*q.xz*${(t.w||1).toFixed(2)};
          vP=vec3(w.x,h-1.5,w.y)+q*s;vC=color*(.75+.5*r)*mix(vec3(1.),vec3(1.12,1.02,.8),r2*r2);vN=vec3(m*normal.xz,normal.y).xzy;vS=nn.zw;
          gl_Position=s<.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vP,1.);}`,
        fragmentShader:ATM+HGL+`varying vec3 vP,vC,vN;varying vec2 vS;void main(){vec3 n=normalize(vN);vec3 c=vC*(uSunC*(.25+.75*max(dot(n,uSun),0.))*vS.x*cloudSh(vP.xz)*.62+uAmb*vS.y*.8);gl_FragColor=vec4(aer(c,vP),1.);}`}));
      m.frustumCulled=false;m.userData=t;scene.add(m);this.list.push(m)}},
  update(cam){const e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],q=Math.hypot(fx,fz)||1;for(const m of this.list){const t=m.userData,n=Math.round(t.n*(TOUCH?.62:1)),o=n*t.sp*.3;m.visible=cam.position.y<4200;
    m.material.uniforms.uO.value.set(Math.round((cam.position.x+fx/q*o)/t.sp),Math.round((cam.position.z+fz/q*o)/t.sp));}}
};

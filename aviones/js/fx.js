// Partículas, estelas, trazadoras y posproceso (resplandor, rayos de sol, tono)
const FX={
  init(scene){const n=this.n=TOUCH?900:1800,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
    const A=(k,s)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a};this.ap=A('ip',4);this.ac=A('ic',4);this.ae=A('ie',2);
    this.P=Array.from({length:n},()=>({l:0}));this.i=0;this.m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:stdU(),transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:`attribute vec4 ip,ic;attribute vec2 ie;varying vec2 vU;varying vec4 vC;varying vec2 vE;varying vec3 vP;varying float vW;void main(){vU=position.xy;vW=ip.w;vC=ic;vE=ie;float c=cos(ie.y),s=sin(ie.y);vec2 q=mat2(c,s,-s,c)*position.xy*ip.w;vP=ip.xyz+vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*q.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*q.y;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fragmentShader:ATM+`uniform sampler2D uNoise;varying vec2 vU;varying vec4 vC;varying vec2 vE;varying vec3 vP;varying float vW;void main(){float r=length(vU);if(r>1.)discard;float n=texture2D(uNoise,vU*.16+vE.y).r;float a=smoothstep(1.,.15,r+(n-.5)*.9)*vC.a;
        a*=smoothstep(vW*.5,30.+vW*2.2,distance(vP,uCam)+4.);vec3 c=vC.rgb;float e=vE.x;vec3 s=aer(c*(uSunC*.3*(.8+.35*vU.y)+uAmb*.75),vP);vec3 f=c*(1.+2.*smoothstep(.6,0.,r));gl_FragColor=vec4(mix(s,f,e)*a,a*(1.-e*.85));}`}));
    this.m.frustumCulled=false;this.m.renderOrder=8;scene.add(this.m);
    // trazadoras
    this.tn=160;this.T=Array.from({length:this.tn},()=>({l:0}));this.ti=0;const tg=new THREE.CylinderGeometry(.22,.5,1,5,1,true);tg.rotateX(Math.PI/2);this.tm=new THREE.InstancedMesh(tg,new THREE.MeshBasicMaterial(),this.tn);this.tm.frustumCulled=false;scene.add(this.tm);
    const c=new THREE.Color(1,1,1);for(let i=0;i<this.tn;i++)this.tm.setColorAt(i,c);
    // motas de aire que dan sensación de velocidad
    this.mn=CALM?0:TOUCH?70:140;const lg=new THREE.BufferGeometry();this.ma=new Float32Array(this.mn*6);lg.setAttribute('position',new THREE.BufferAttribute(this.ma,3));this.mp=Array.from({length:this.mn},()=>V3(rnd(130),rnd(130),rnd(130)));
    this.lm=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.22,depthWrite:false}));this.lm.frustumCulled=false;scene.add(this.lm);this.rib=[];this.scene=scene},
  puff(x,y,z,o){const p=this.P[this.i=(this.i+1)%this.n];p.x=x;p.y=y;p.z=z;p.vx=o.vx||0;p.vy=o.vy||0;p.vz=o.vz||0;p.l=p.m=o.l||1;p.s=o.s||2;p.g=o.g||0;p.c=o.c||WHITE;p.a=o.a??.6;p.e=o.e||0;p.r=rnd(9);p.dr=rnd(.8);p.gy=o.gy||0;p.dg=o.dg||0;p.in=o.in||.08},
  tracer(p,v,o){const t=this.T[this.ti=(this.ti+1)%this.tn];t.p=(t.p||V3()).copy(p);t.v=(t.v||V3()).copy(v);t.l=o.l||.9;t.f=o.f;t.d=o.d;t.len=o.len||34;t.hit=null;this.tm.setColorAt(this.ti,o.c);this.tm.instanceColor.needsUpdate=true;return t},
  boom(p,s=1,v=null){const x=p.x,y=p.y,z=p.z,n=s>2?40:22;FX.puff(x,y,z,{l:.28,s:34*s,g:60*s,c:C_FL,a:1,e:1,in:.01});
    for(let i=0;i<n;i++)FX.puff(x+rnd(7*s),y+rnd(7*s),z+rnd(7*s),{vx:rnd(46*s)+(v?.x||0)*.35,vy:rnd(46*s)+(v?.y||0)*.35,vz:rnd(46*s)+(v?.z||0)*.35,l:.5+Math.random()*.7,s:9*s,g:20*s,c:i%3?C_F1:C_F2,a:1,e:1,dg:2});
    for(let i=0;i<n*.8;i++)FX.puff(x+rnd(12*s),y+rnd(12*s),z+rnd(12*s),{vx:rnd(26*s)+(v?.x||0)*.2,vy:rnd(24*s)+8,vz:rnd(26*s)+(v?.z||0)*.2,l:2.2+Math.random()*2.4,s:12*s,g:18*s,c:C_SM,a:.75,dg:1.4,in:.12});
    for(let i=0;i<12;i++)FX.tracer(p,_p.set(rnd(130),rnd(110)+30,rnd(130)),{l:.6+Math.random()*.5,len:7,c:C_F2})},
  ribbon(col,w,n=46){const g=new THREE.BufferGeometry(),P=new Float32Array(n*6),A=new Float32Array(n*2),I=[];for(let i=0;i<n-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('al',new THREE.BufferAttribute(A,1));g.setIndex(I);
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:stdU({uC:{value:new THREE.Color(col)}}),transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute float al;varying float vA;varying vec3 vP;void main(){vA=al;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:ATM+`uniform vec3 uC;varying float vA;varying vec3 vP;void main(){gl_FragColor=vec4(aer(uC*(uSunC*.32+uAmb*.7),vP),vA*smoothstep(30.,150.,distance(vP,uCam)));}`}));
    m.frustumCulled=false;m.renderOrder=6;this.scene.add(m);const r={m,n,w,pts:[],P,A,t:0,add(p,a){this.pts.unshift({x:p.x,y:p.y,z:p.z,a});if(this.pts.length>n)this.pts.pop()},clear(){this.pts.length=0}};this.rib.push(r);return r},
  dropRibbon(r){const i=this.rib.indexOf(r);if(i>=0)this.rib.splice(i,1);this.scene.remove(r.m);r.m.geometry.dispose();r.m.material.dispose()},
  update(dt,cam,vel){const A=this.ap.array,C=this.ac.array,E=this.ae.array;let k=0;
    for(const p of this.P){if(p.l<=0)continue;p.l-=dt;if(p.l<=0)continue;const f=p.l/p.m,q=Math.exp(-p.dg*dt);p.vx*=q;p.vy=p.vy*q-p.gy*dt;p.vz*=q;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.g*dt;p.r+=p.dr*dt;
      A[k*4]=p.x;A[k*4+1]=p.y;A[k*4+2]=p.z;A[k*4+3]=p.s;C[k*4]=p.c.r;C[k*4+1]=p.c.g;C[k*4+2]=p.c.b;C[k*4+3]=p.a*Math.min(1,f*1.6)*Math.min(1,(1-f)/p.in+.05);E[k*2]=p.e;E[k*2+1]=p.r;k++}
    this.m.geometry.instanceCount=k;this.ap.needsUpdate=this.ac.needsUpdate=this.ae.needsUpdate=true;
    for(let i=0;i<this.tn;i++){const t=this.T[i];if(t.l>0){t.l-=dt;t.p.addScaledVector(t.v,dt);t.hit?.(t,dt)}if(t.l>0){_s.copy(t.v).normalize();_q.setFromUnitVectors(_p.set(0,0,-1),_s);_m.compose(t.p,_q,_s.set(1,1,t.len))}else _m.makeScale(0,0,0);this.tm.setMatrixAt(i,_m)}this.tm.instanceMatrix.needsUpdate=true;
    const c=cam.position;for(let i=0;i<this.mn;i++){const p=this.mp[i];for(const a of['x','y','z']){const d=p[a]-c[a];if(d>130)p[a]-=260;else if(d<-130)p[a]+=260;if(Math.abs(d)>400)p[a]=c[a]+rnd(130)}const o=i*6;this.ma[o]=p.x;this.ma[o+1]=p.y;this.ma[o+2]=p.z;this.ma[o+3]=p.x-vel.x*.022;this.ma[o+4]=p.y-vel.y*.022;this.ma[o+5]=p.z-vel.z*.022}
    if(this.mn)this.lm.geometry.attributes.position.needsUpdate=true;
    for(const r of this.rib){const n=r.pts.length;r.m.visible=n>1;if(n<2)continue;for(let i=0;i<r.n;i++){const p=r.pts[Math.min(i,n-1)],q=r.pts[Math.min(i+1,n-1)],o=r.pts[Math.max(0,Math.min(i,n-1)-1)];const dx=o.x-q.x,dy=o.y-q.y,dz=o.z-q.z,vx=p.x-c.x,vy=p.y-c.y,vz=p.z-c.z;let sx=dy*vz-dz*vy,sy=dz*vx-dx*vz,sz=dx*vy-dy*vx;const l=Math.hypot(sx,sy,sz)||1,w=r.w*(1+i*.06)/l,j=i*6;
        r.P[j]=p.x+sx*w;r.P[j+1]=p.y+sy*w;r.P[j+2]=p.z+sz*w;r.P[j+3]=p.x-sx*w;r.P[j+4]=p.y-sy*w;r.P[j+5]=p.z-sz*w;r.A[i*2]=r.A[i*2+1]=i>=n-1?0:p.a*(1-i/r.n)}r.m.geometry.attributes.position.needsUpdate=r.m.geometry.attributes.al.needsUpdate=true}},
  clear(){for(const p of this.P)p.l=0;for(const t of this.T)t.l=0;for(const r of this.rib)r.clear()}
};
const WHITE=new THREE.Color(1,1,1),C_FL=new THREE.Color(6,4.6,2.8),C_F1=new THREE.Color(5,1.7,.35),C_F2=new THREE.Color(6,3,.8),C_SM=new THREE.Color(.10,.09,.09),C_TR=new THREE.Color(6,4.2,1.4),C_TE=new THREE.Color(5,1.1,4.5),C_MS=new THREE.Color(.95,.95,.97);

// ---------- posproceso ----------
const Post={
  init(R){this.R=R;const hf=R.extensions.has('EXT_color_buffer_half_float')||R.extensions.has('EXT_color_buffer_float'),T=hf?THREE.HalfFloatType:THREE.UnsignedByteType,o={type:T,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
    this.main=new THREE.WebGLRenderTarget(4,4,{...o,samples:TOUCH?2:4});this.b=[0,1,2,3].map(()=>[new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false}),new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:false})]);
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.sc=new THREE.Scene();this.sc.add(this.q);
    const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',S=(f,u)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 v;uniform sampler2D t;'+f,uniforms:{t:{value:null},...u},depthTest:false,depthWrite:false});
    this.br=S(`uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)-.5,float(i>>1)-.5)*p*2.;vec3 s=min(texture2D(t,v+o).rgb,vec3(14.));c+=s/(1.+max(s.r,max(s.g,s.b))*.12);}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,1.9,l),1.);}`,{p:{value:new THREE.Vector2()}});
    this.bl=S(`uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316;c+=(texture2D(t,v+p*3.231).rgb+texture2D(t,v-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{p:{value:new THREE.Vector2()}});
    this.co=S(`uniform sampler2D b0,b1,b2,b3;uniform vec3 sun,sc;uniform float ar,tm,hurt,fl,bst;
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      float gh(vec2 u,vec2 c,float r,float s){vec2 d=(u-c)*vec2(ar,1.);return smoothstep(r,r*s,length(d));}
      void main(){vec2 q=v-.5;float r2=dot(q,q);vec2 ca=q*r2*(.006+bst*.012);vec3 c=vec3(texture2D(t,v+ca).r,texture2D(t,v).g,texture2D(t,v-ca).b);
        vec3 bl=texture2D(b0,v).rgb*.5+texture2D(b1,v).rgb*.55+texture2D(b2,v).rgb*.6+texture2D(b3,v).rgb*.7;c+=bl*.34;
        if(sun.z>0.){vec2 d=(sun.xy-v)/14.;vec2 u=v+d*fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);vec3 g=vec3(0.);float w=1.;for(int i=0;i<14;i++){g+=min(texture2D(b1,u).rgb,vec3(3.))*w;u+=d;w*=.93;}c+=g*sun.z*.028;
          vec3 vis=min(texture2D(b0,sun.xy).rgb,vec3(2.));float k=sun.z*min(vis.g,1.);vec2 o=.5-sun.xy;c+=k*sc*(gh(v,sun.xy+o*1.35,.05,.7)*vec3(.03,.05,.04)+gh(v,sun.xy+o*1.7,.09,.92)*vec3(.03,.02,.05)+gh(v,sun.xy+o*2.2,.16,.96)*vec3(.02,.035,.05)+gh(v,sun.xy+o*.6,.025,.4)*vec3(.06,.04,.02));}
        c*=1.02;c=aces(c*.82);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.13);c*=1.-r2*.55;c=mix(c,vec3(.75,.05,.03),hurt*smoothstep(.1,.5,r2)*.8);c+=fl;
        c=mix(c*12.92,1.055*pow(max(c,1e-4),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23))+tm)*43758.5)-.5)/190.;gl_FragColor=vec4(c,1.);}`,
      {b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},sun:{value:V3()},sc:{value:new THREE.Color()},ar:{value:1},tm:{value:0},hurt:{value:0},fl:{value:0},bst:{value:0}})},
  size(w,h){this.w=w=Math.max(8,w|0);this.h=h=Math.max(8,h|0);this.main.setSize(w,h);this.b.forEach((p,i)=>p.forEach(t=>t.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1))));this.co.uniforms.ar.value=w/h},
  pass(m,to){this.q.material=m;this.R.setRenderTarget(to);this.R.render(this.sc,this.cam)},
  render(scene,cam){const R=this.R;R.setRenderTarget(this.main);R.render(scene,cam);const b=this.b;let src=this.main.texture;
    for(let i=0;i<4;i++){const[A,B]=b[i];if(i===0){this.br.uniforms.t.value=src;this.br.uniforms.p.value.set(1/this.w,1/this.h);this.pass(this.br,A)}else{this.bl.uniforms.t.value=src;this.bl.uniforms.p.value.set(1/A.width,0);this.pass(this.bl,A)}
      this.bl.uniforms.t.value=A.texture;this.bl.uniforms.p.value.set(0,1/A.height);this.pass(this.bl,B);this.bl.uniforms.t.value=B.texture;this.bl.uniforms.p.value.set(1/A.width,0);this.pass(this.bl,A);src=A.texture;this.co.uniforms['b'+i].value=src}
    const u=this.co.uniforms;u.t.value=this.main.texture;const s=_p.copy(U.uSun.value).multiplyScalar(5000).add(cam.position).project(cam),f=_s.setFromMatrixColumn(cam.matrixWorld,2).negate().dot(U.uSun.value);
    u.sun.value.set(s.x*.5+.5,s.y*.5+.5,f>0?smooth(1.5,.8,Math.max(Math.abs(s.x),Math.abs(s.y)))*(U.uNight.value?.3:1):0);u.sc.value.copy(U.uSunC.value);u.tm.value=U.uTime.value%10;this.pass(this.co,null)}
};

// Visor: retícula, blancos, radar con el relieve real, avisos
const Hud={c:null,x:null,
  init(){this.c=$('hud');this.x=this.c.getContext('2d')},
  size(){const d=Math.min(devicePixelRatio||1,2);this.d=d;this.W=innerWidth;this.H=innerHeight;this.c.width=this.W*d;this.c.height=this.H*d},
  map(R){const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),I=x.createImageData(n,n),d=I.data;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=(j*4*HN+i*4),h=World.h[k*2],s=World.nd[k*4+0]/255-.5,q=World.nd[k*4+1]/255-.5,l=.8-s*.9-q*.5,o=(j*n+i)*4;let c;if(h<0)c=[38,92,120];else{const t=clamp(h/1500);c=t<.5?[lerp(96,140,t*2),lerp(112,118,t*2),lerp(78,96,t*2)]:[lerp(140,245,t*2-1),lerp(118,246,t*2-1),lerp(96,250,t*2-1)]}for(let m=0;m<3;m++)d[o+m]=clamp(c[m]*l,0,255);d[o+3]=235}x.putImageData(I,0,0);this.mp=c},
  proj(p,cam){const v=_p.copy(p).project(cam),z=_s.copy(p).sub(cam.position).dot(cam.getWorldDirection(_v));return{x:(v.x*.5+.5)*this.W,y:(-v.y*.5+.5)*this.H,b:z<1,d:z}},
  clear(){this.x.setTransform(1,0,0,1,0,0);this.x.clearRect(0,0,this.c.width,this.c.height)},
  draw(G,cam){const x=this.x,W=this.W,H=this.H,P=G.me;this.clear();x.setTransform(this.d,0,0,this.d,0,0);if(!P||P.dead)return;
    const S=clamp(Math.min(W,H)/620,.72,1.15),INK='#fffaf0',RED='#ff4a3a',SUN='#ffc83d',f=(t,s,w=700)=>{x.font=`${w} ${s*S}px "Barlow Semi Condensed",system-ui,sans-serif`};
    x.lineJoin='round';x.shadowColor='rgba(8,16,32,.75)';x.shadowBlur=4;x.lineWidth=2*S;x.strokeStyle=x.fillStyle=INK;x.textBaseline='middle';
    const edge=(p,col,lab)=>{let a=Math.atan2(p.y-H/2,p.x-W/2);if(p.b)a=Math.atan2(-(p.y-H/2),-(p.x-W/2));const rr=Math.min(W,H)*.36,ex=W/2+Math.cos(a)*rr,ey=H/2+Math.sin(a)*rr;x.save();x.translate(ex,ey);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(13*S,0);x.lineTo(-6*S,-8*S);x.lineTo(-2*S,0);x.lineTo(-6*S,8*S);x.fill();x.restore();if(lab){f(0,13);x.textAlign='center';x.fillStyle=col;x.fillText(lab,W/2+Math.cos(a)*(rr-26*S),H/2+Math.sin(a)*(rr-20*S))}},
      off=p=>p.b||p.x<12||p.x>W-12||p.y<12||p.y>H-12,km=d=>d>950?(d/1000).toFixed(1)+' km':Math.round(d/10)*10+' m';
    // lugares
    for(const pl of G.R.places){if(G.mode==='mision'&&G.foes.length>0)break;const p3=_v2.set(...pl.p),d=p3.distanceTo(P.pos);if(d>9000)continue;const have=G.got[pl.id],p=this.proj(p3,cam);if(off(p)){if(!have&&G.mode==='paseo')edge(p,SUN);continue}
      x.globalAlpha=have?.65:1;x.fillStyle=SUN;x.beginPath();x.arc(p.x,p.y,4*S,0,TAU);x.fill();x.fillStyle=INK;x.textAlign='center';f(0,15);x.fillText(pl.n,p.x,p.y-20*S);f(0,13,500);x.fillText(have?'Postal guardada':km(d),p.x,p.y+17*S);x.globalAlpha=1}
    if(G.ward){const p=this.proj(G.ward.p,cam);if(!off(p)){x.strokeStyle='#7fe0c0';x.strokeRect(p.x-26*S,p.y-22*S,52*S,44*S);x.fillStyle='#7fe0c0';f(0,13);x.textAlign='center';x.fillText('Esmeralda',p.x,p.y+34*S)}else edge(p,'#7fe0c0')}
    // enemigos
    let near=null,nd=1e9;for(const e of G.targets()){const d=e.pos.distanceTo(P.pos),p=this.proj(e.pos,cam),cur=e===G.tgt;if(d<nd){nd=d;near=e}if(off(p)){if(cur||(!G.tgt&&d<5000))edge(p,cur?RED:'rgba(255,120,100,.75)',cur?km(d):0);continue}
      const s=clamp(2600/d*(e.r||14)*.5,9,60)*S;x.strokeStyle=x.fillStyle=RED;x.globalAlpha=cur?1:.62;x.lineWidth=(cur?2.4:1.6)*S;const c=s*.45;x.beginPath();for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){x.moveTo(p.x+a*s,p.y+b*(s-c));x.lineTo(p.x+a*s,p.y+b*s);x.lineTo(p.x+a*(s-c),p.y+b*s)}x.stroke();
      if(cur){f(0,14);x.textAlign='center';x.fillText(e.name,p.x,p.y-s-20*S);f(0,13,500);x.fillStyle=INK;x.fillText(km(d),p.x,p.y+s+13*S);x.fillStyle='rgba(8,16,32,.5)';x.fillRect(p.x-22*S,p.y-s-10*S,44*S,4*S);x.fillStyle=RED;x.fillRect(p.x-22*S,p.y-s-10*S,44*S*clamp(e.hp/e.max),4*S)}x.globalAlpha=1}
    if(G.mode==='mision'){
      const T=G.tgt;if(T&&G.lock>0){const p=this.proj(T.pos,cam);if(!p.b){const k=G.lock>=1,r=(k?24:24+(1-G.lock)*46)*S;x.save();x.translate(p.x,p.y);x.rotate(k?Math.PI/4:G.t*2.4);x.strokeStyle=k?RED:SUN;x.lineWidth=2.6*S;x.strokeRect(-r,-r,2*r,2*r);x.restore();if(k){x.fillStyle=RED;f(0,15,800);x.textAlign='center';x.fillText('BLANCO FIJADO',p.x,p.y+46*S)}}}
      if(G.lead){const p=this.proj(G.lead,cam);if(!p.b){x.strokeStyle=G.aimed?RED:SUN;x.lineWidth=2.2*S;x.beginPath();x.arc(p.x,p.y,11*S,0,TAU);x.moveTo(p.x+2,p.y);x.arc(p.x,p.y,2,0,TAU);x.stroke()}}
      const p=this.proj(_v2.copy(P.fwd).multiplyScalar(900).add(P.pos),cam);x.strokeStyle=INK;x.lineWidth=2*S;x.beginPath();x.moveTo(p.x-26*S,p.y);x.lineTo(p.x-9*S,p.y);x.moveTo(p.x+9*S,p.y);x.lineTo(p.x+26*S,p.y);x.moveTo(p.x,p.y-9*S);x.lineTo(p.x,p.y-20*S);x.stroke();x.beginPath();x.arc(p.x,p.y,1.8*S,0,TAU);x.fillStyle=INK;x.fill()}
    // rapidez y altura
    const safe=G.safe,lx=TOUCH?W*.5-150*S:W*.5-230*S,rx=TOUCH?W*.5+150*S:W*.5+230*S,my=TOUCH?H-26*S:H/2;
    if(W>560||!TOUCH){x.fillStyle=INK;x.textAlign='right';f(0,26,800);x.fillText(Math.round(P.spd*4.6),lx,my);x.textAlign='left';x.fillText(Math.round(P.pos.y+(G.R.id==='andes'?2400:G.R.id==='atacama'?2300:0)),rx,my);f(0,12,500);x.textAlign='right';x.fillText('km/h',lx,my-19*S);x.textAlign='left';x.fillText('m de altura',rx,my-19*S)}
    // radar con mapa
    const r=(TOUCH?52:78)*S,cx=safe.l+r+16,cy=TOUCH?safe.t+r+14:H-r-18-safe.b,rg=4200;x.save();x.shadowBlur=0;x.beginPath();x.arc(cx,cy,r,0,TAU);x.fillStyle='#1c3c50';x.fill();x.clip();x.translate(cx,cy);x.rotate(P.yaw);const k=r/rg;x.globalAlpha=.9;x.drawImage(this.mp,(-HW-P.pos.x)*k,(-HW-P.pos.z)*k,WS*k,WS*k);x.globalAlpha=1;
    const dot=(p,col,q)=>{let a=(p.x-P.pos.x)*k,b=(p.z-P.pos.z)*k;const l=hyp(a,b);if(l>r-5){a*=(r-5)/l;b*=(r-5)/l}x.fillStyle=col;x.beginPath();x.arc(a,b,q*S,0,TAU);x.fill()};
    for(const pl of G.R.places)dot({x:pl.p[0],z:pl.p[2]},G.got[pl.id]?'rgba(255,200,61,.5)':SUN,3);if(G.ward)dot(G.ward.p,'#7fe0c0',4);if(G.wing&&!G.wing.dead)dot(G.wing.pos,'#7fc8ff',3.4);for(const e of G.targets())dot(e.pos,RED,e===G.tgt?5:3.6);for(const m of G.ms)if(!m.mine)dot(m.pos,G.t*8%2<1?'#fff':RED,3);x.restore();
    x.strokeStyle=INK;x.lineWidth=2.5*S;x.beginPath();x.arc(cx,cy,r,0,TAU);x.stroke();x.fillStyle=INK;x.beginPath();x.moveTo(cx,cy-7*S);x.lineTo(cx+5*S,cy+6*S);x.lineTo(cx,cy+3*S);x.lineTo(cx-5*S,cy+6*S);x.fill();{const a=P.yaw-Math.PI/2;f(0,13,800);x.textAlign='center';x.fillText('N',cx+Math.cos(a)*(r-9*S),cy+Math.sin(a)*(r-9*S))}
    // estado
    if(G.mode==='mision'){const bx=TOUCH?safe.l+16:W-safe.r-196*S,by=TOUCH?cy+r+16:H-safe.b-62*S,bw=(TOUCH?104:180)*S;x.fillStyle='rgba(8,16,32,.45)';x.fillRect(bx,by,bw,9*S);const h=clamp(P.hp/P.max);x.fillStyle=h>.5?INK:h>.25?SUN:RED;x.fillRect(bx,by,bw*h,9*S);x.fillStyle=INK;x.textAlign='left';f(0,14);x.fillText(TOUCH?`Vidas ${G.lives}`:`Avión  ·  vidas ${G.lives}`,bx,TOUCH?by+20*S:by-13*S);
      if(!TOUCH){f(0,14);const n=G.misMax;for(let i=0;i<n;i++){const q=clamp(G.mis-i);x.fillStyle='rgba(8,16,32,.45)';x.fillRect(bx+i*20*S,by+24*S,13*S,22*S);x.fillStyle=q>=1?SUN:'rgba(255,200,61,.5)';x.fillRect(bx+i*20*S,by+24*S+22*S*(1-q),13*S,22*S*q)}x.fillStyle=INK;x.textAlign='right';x.fillText(`Bengalas ${G.flares|0}`,bx+bw,by+36*S)}
      if(G.boss){const w=Math.min(420,W*.5),q=(W-w)/2,y=safe.t+84*S;x.fillStyle='rgba(8,16,32,.5)';x.fillRect(q,y,w,9*S);x.fillStyle='#4fe8c4';x.fillRect(q,y,w*G.boss.frac(),9*S);x.fillStyle=INK;f(0,15,800);x.textAlign='center';x.fillText('El Caleuche',W/2,y-13*S)}
      if(G.ward){const w=170*S,q=(W-w)/2,y=safe.t+64*S;x.fillStyle='rgba(8,16,32,.5)';x.fillRect(q,y,w,8*S);x.fillStyle='#7fe0c0';x.fillRect(q,y,w*clamp(G.ward.hp/100),8*S);f(0,13);x.textAlign='center';x.fillText('Casco de la Esmeralda',W/2,y+19*S)}}
    x.textAlign='center';if(G.warn){if(G.t*6%2<1.3){x.fillStyle=RED;f(0,30,800);x.fillText(G.warn,W/2,H*.27)}}
    if(G.hitT>0){const p=this.proj(_v2.copy(P.fwd).multiplyScalar(900).add(P.pos),cam);x.strokeStyle='#fff';x.lineWidth=2.4*S;x.beginPath();for(const a of[.785,2.356,3.927,5.498]){x.moveTo(p.x+Math.cos(a)*9*S,p.y+Math.sin(a)*9*S);x.lineTo(p.x+Math.cos(a)*18*S,p.y+Math.sin(a)*18*S)}x.stroke()}
    if(G.stick){const q=G.stick;x.globalAlpha=.6;x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.arc(q.x0,q.y0,54,0,TAU);x.stroke();x.fillStyle=INK;x.beginPath();x.arc(q.x0+q.x*54,q.y0+q.y*54,23,0,TAU);x.fill();x.globalAlpha=1}
    if(G.mouse&&G.useMouse){const m=G.mouse;x.globalAlpha=.7;x.strokeStyle=INK;x.lineWidth=1.5;x.beginPath();x.moveTo(W/2,H/2);x.lineTo(m.x,m.y);x.globalAlpha=.25;x.stroke();x.globalAlpha=.8;x.beginPath();x.arc(m.x,m.y,7,0,TAU);x.stroke();x.globalAlpha=1}}
};
const _v=V3(),_v2=V3();

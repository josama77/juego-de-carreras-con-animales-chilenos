// Todo el sonido se sintetiza: motor, efectos y un conjunto en 6/8 distinto para cada lugar.
const Snd={
  ctx:null,on:true,song:null,step:0,next:0,
  init(){if(this.ctx){this.ctx.resume?.().catch(()=>{});return}
    try{const C=window.AudioContext||window.webkitAudioContext,c=this.ctx=new C();
      this.out=c.createGain();this.out.gain.value=this.on?.8:0;const k=c.createDynamicsCompressor();this.out.connect(k);k.connect(c.destination);
      this.mus=c.createGain();this.mus.gain.value=.34;this.mus.connect(this.out);
      const n=c.sampleRate,b=this.nz=c.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
      this.eng=c.createOscillator();this.eng.type='sawtooth';this.eng2=c.createOscillator();this.eng2.type='square';this.ef=c.createBiquadFilter();this.ef.type='lowpass';this.ef.frequency.value=300;
      this.eg=c.createGain();this.eg.gain.value=0;this.eng.connect(this.ef);this.eng2.connect(this.ef);this.ef.connect(this.eg);this.eg.connect(this.out);this.eng.start();this.eng2.start();
    }catch(e){this.ctx=null}},
  toggle(){this.on=!this.on;if(this.ctx)this.out.gain.value=this.on?.8:0;return this.on},
  engine(v,boost,act){if(!this.ctx)return;const t=this.ctx.currentTime,f=48+v*2.7+(boost?28:0);
    this.eng.frequency.setTargetAtTime(f,t,.05);this.eng2.frequency.setTargetAtTime(f*.503,t,.05);this.ef.frequency.setTargetAtTime(220+v*16,t,.08);this.eg.gain.setTargetAtTime(act?.07:0,t,.08)},
  tone(f,d,type='triangle',g=.2,t=0,f2=f,dest){if(!this.ctx)return;const c=this.ctx;t=t||c.currentTime;const o=c.createOscillator(),a=c.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.008);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a);a.connect(dest||this.out);o.start(t);o.stop(t+d+.02)},
  noise(d,g=.2,fq=1200,t=0,q=1,dest){if(!this.ctx)return;const c=this.ctx;t=t||c.currentTime;const s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();
    s.buffer=this.nz;f.type='bandpass';f.frequency.value=fq;f.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(a);a.connect(dest||this.out);s.start(t,Math.random()*.5);s.stop(t+d)},
  fx(n){if(!this.ctx)return;const t=this.ctx.currentTime,T=(f,d,y,g,o,f2)=>this.tone(f,d,y,g,t+o,f2);
    ({coin(){T(988,.09,'triangle',.16,0);T(1319,.2,'triangle',.16,.07)},box(){[523,659,784,1047].forEach((f,i)=>T(f,.1,'triangle',.14,i*.05))},
      got(){T(784,.1,'square',.07,0);T(1175,.22,'square',.07,.09)},boost(){Snd.noise(.6,.3,900,t,.6);T(180,.5,'sawtooth',.12,0,620)},
      hit(){Snd.noise(.3,.4,300,t,.7);T(420,.5,'square',.12,0,70)},throw(){T(300,.22,'triangle',.2,0,900)},wall(){Snd.noise(.14,.25,240,t,.8)},
      quake(){Snd.noise(1.5,.7,90,t,.5);T(55,1.4,'sawtooth',.2,0,32)},beep(){T(440,.28,'square',.1,0)},go(){T(880,.6,'square',.12,0)},hop(){T(260,.1,'triangle',.12,0,420)},
      spark(){T(900,.12,'triangle',.1,0,1500)},lap(){[784,988,1175].forEach((f,i)=>T(f,.16,'triangle',.18,i*.1))},
      win(){[523,659,784,1047,784,1047].forEach((f,i)=>T(f,.28,'triangle',.2,i*.14))},click(){T(660,.07,'triangle',.12,0)},shield(){T(1200,.3,'triangle',.16,0,500)}})[n]?.()},
  play(song){this.song=song;this.step=0;this.next=0;
    if(!song)return;const r=rng(song.seed);song.mel=[];let d=4;
    const mk=()=>Array.from({length:12},(_,i)=>{if(i%6&&r()<.38)return null;d=clamp(d+Math.round((r()-.5)*5),0,9);return d});
    const A=mk(),B=mk(),C=mk();song.mel=[...A,...B,...A,...C]},
  tick(){const s=this.song,c=this.ctx;if(!s||!c||c.state!=='running')return;
    if(this.next<c.currentTime)this.next=c.currentTime+.05;
    while(this.next<c.currentTime+.18){this.beat(s,this.step++,this.next);this.next+=60/s.bpm/3}},
  beat(s,i,t){const M=this.mus,e=i%6,bar=Math.floor(i/6)%8,N=k=>s.root*Math.pow(2,k/12),sc=s.minor?[0,3,5,7,10]:[0,2,4,7,9];
    const ch=(s.minor?[[0,3,7],[0,3,7],[3,7,10],[3,7,10],[-2,2,5],[-2,2,5],[0,3,7],[0,3,7]]:[[0,4,7],[0,4,7],[5,9,12],[5,9,12],[7,11,14],[7,10,14],[0,4,7],[0,4,7]])[bar];
    if(e===0||e===3)this.tone(N(ch[e?2:0]-12)/ (N(ch[0]-12)>160?2:1),.34,'triangle',.42,t,undefined,M);
    if(e===2||e===3||e===5)ch.forEach((k,j)=>this.tone(N(k),.16,'sawtooth',.055,t+j*.012,undefined,M));
    if(e===0||e===4){this.tone(95,.2,'sine',.6,t,48,M)}if(e===2||e===5)this.noise(.05,.16,5200,t,1.5,M);if(e===3)this.noise(.09,.16,1800,t,1,M);
    if(Math.floor(i/48)%4===3&&s.lead!=='acordeon')return;
    const m=s.mel[i%48];if(m==null)return;const f=N(sc[m%5]+12*Math.floor(m/5))*2;
    if(s.lead==='zampona'){this.tone(f,.34,'sine',.26,t,undefined,M);this.noise(.12,.08,f*2,t,6,M)}
    else if(s.lead==='acordeon'){this.tone(f/2,.26,'square',.08,t,undefined,M);this.tone(f/2*1.006,.26,'sawtooth',.08,t,undefined,M)}
    else{this.tone(f,.2,'triangle',.2,t,undefined,M);this.tone(f*1.004,.16,'sawtooth',.05,t+.012,undefined,M)}}
};

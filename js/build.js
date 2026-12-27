// Utilidades: azar con semilla, ruido, y un constructor de modelos de baja poligonización
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const wrapA=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,y){let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);
  return lerp(lerp(hash2(i,j),hash2(i+1,j),f),lerp(hash2(i,j+1),hash2(i+1,j+1),f),g)}
const fbm=(x,y)=>noise(x,y)*.55+noise(x*2.1+7,y*2.1+3)*.3+noise(x*4.3+1,y*4.3+9)*.15;

const MAT=new THREE.MeshLambertMaterial({vertexColors:true});
const MATF=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
const GEO={
  sph:new THREE.SphereGeometry(1,16,12).toNonIndexed(), box:new THREE.BoxGeometry(1,1,1).toNonIndexed(),
  ico:new THREE.IcosahedronGeometry(1,1)
};
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color(),_up=new THREE.Vector3(0,1,0);

class Mk{
  constructor(){this.parts=[]}
  add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    _q.setFromEuler(_e.set(rx,ry,rz));return this.addM(g,c,_m.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz)))}
  addM(g,c,m){
    g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(m);
    const p=g.attributes.position,n=p.count,a=new Float32Array(n*3);
    for(let i=0;i<n;i++){_c.set(typeof c==='function'?c(p.getX(i),p.getY(i),p.getZ(i)):c);a[i*3]=_c.r;a[i*3+1]=_c.g;a[i*3+2]=_c.b}
    this.parts.push({p:p.array,n:g.attributes.normal.array,c:a});return this}
  box(c,w,h,d,x,y,z,rx,ry,rz){return this.add(GEO.box,c,x,y,z,rx,ry,rz,w,h,d)}
  sph(c,a,b,d,x,y,z,rx,ry,rz){return this.add(GEO.sph,c,x,y,z,rx,ry,rz,a,b,d)}
  ico(c,a,b,d,x,y,z,rx,ry,rz){return this.add(GEO.ico,c,x,y,z,rx,ry,rz,a,b,d)}
  cyl(c,rt,rb,h,x,y,z,rx,ry,rz,seg=12){return this.add(new THREE.CylinderGeometry(rt,rb,h,seg),c,x,y,z,rx,ry,rz)}
  tor(c,R,r,x,y,z,rx,ry,rz,arc=TAU){return this.add(new THREE.TorusGeometry(R,r,8,22,arc),c,x,y,z,rx,ry,rz)}
  limb(c,a,b,r0,r1=r0,seg=9){
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();
    _q.setFromUnitVectors(_up,d.normalize());
    return this.addM(new THREE.CylinderGeometry(r1,r0,L,seg),c,_m.compose(A.add(B).multiplyScalar(.5),_q,_s.set(1,1,1)))}
  tube(c,pts,r0,r1=r0){const n=pts.length-1;
    pts.forEach((p,i)=>{const r=lerp(r0,r1,i/n),k=Array.isArray(c)?c[Math.min(i,c.length-1)]:c;this.sph(k,r,r,r,...p);if(i<n)this.limb(k,p,pts[i+1],r,lerp(r0,r1,(i+1)/n))});return this}
  geo(){
    let n=0;this.parts.forEach(p=>n+=p.p.length);const P=new Float32Array(n),N=new Float32Array(n),C=new Float32Array(n);let o=0;
    this.parts.forEach(p=>{P.set(p.p,o);N.set(p.n,o);C.set(p.c,o);o+=p.p.length});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));return g}
  mesh(mat=MAT){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=true;return m}
}

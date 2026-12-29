/* Los mundos que brotan del móvil. Coordenadas: x a lo largo del móvil (±1.85), z a lo ancho (±.92), y hacia arriba. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const {Vector3:V3,Vector2:V2,Matrix4:M4}=THREE,PI=Math.PI,TAU=PI*2;
let _s=23;const rnd=()=>{_s=(_s*16807)%2147483647;return _s/2147483647};
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(p,a,b)=>cl((p-a)/(b-a)),pick=a=>a[Math.floor(rnd()*a.length)];
const lin=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const bk=t=>{const c=1.7;t-=1;return 1+(c+1)*t*t*t+c*t*t};

/* ───────── Geometría ───────── */
let DET=1;const sg=(n,min=6)=>Math.max(min,Math.round(n*DET)); // en móvil, curvas con menos caras
export const shape=(w,h,r)=>{const s=new THREE.Shape(),x=w/2-r,y=h/2-r;s.moveTo(0,-h/2);s.absarc(x,-y,r,-PI/2,0);s.absarc(x,y,r,0,PI/2);s.absarc(-x,y,r,PI/2,PI);s.absarc(-x,-y,r,PI,PI*1.5);return s};
export const slab=(w,h,r,d,b=.018,cs=28)=>{const g=new THREE.ExtrudeGeometry(shape(w-b*2,h-b*2,Math.max(.002,r-b)),{depth:Math.max(.001,d-b*2),bevelThickness:b,bevelSize:b,bevelSegments:DET<1?2:cs>12?5:3,curveSegments:sg(cs,5)});g.translate(0,0,b);return g};
const tag=(w,h,r,d)=>slab(w,h,r,d,.012,10);
const box=(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.49,h*.49,d*.49)).translate(0,h/2,0);
const raw=(w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(0,h/2,0);
const lathe=(p,seg=28)=>new THREE.LatheGeometry(p.map(a=>new V2(...a)),seg>8?sg(seg,10):seg);
const cyl=(r,h,r2=r,b=.008,n=24)=>lathe([[0,0],[r-b,0],[r-b*.3,b*.3],[r,b],[r,b*1.6],[r2,h-b*1.6],[r2,h-b],[Math.max(0,r2-b*.3),h-b*.3],[Math.max(0,r2-b),h],[0,h]],n);
const ball=(r,s=18)=>new THREE.SphereGeometry(r,sg(s,7),Math.ceil(sg(s,7)*.7));
const torus=(R,r,arc=TAU,s=40)=>new THREE.TorusGeometry(R,r,sg(10),sg(s,10),arc);
const tube=(pts,r,s=30,rs=8)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>new V3(...a))),s,r,rs);
const rod=(a,b,r,s=8)=>{const A=new V3(...a),B=new V3(...b),L=A.distanceTo(B);return new THREE.CapsuleGeometry(r,L,4,s).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize())).translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2)};
const prism=(w,h,d,b=.012)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelSize:b,bevelThickness:b,bevelSegments:2}).translate(0,b,-d/2+b)};
const blobs=[0,1,2].map(k=>{let g=new THREE.IcosahedronGeometry(1,5);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);const p=g.attributes.position,v=new V3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*4.1+k*2)*Math.sin(v.y*4.7+k)*Math.sin(v.z*4.3+k*3)*.16+.05*Math.sin(v.x*9+k)*Math.sin(v.z*10)*Math.sin(v.y*9);v.multiplyScalar(1+n);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g});

/* Junta cientos de piezas en una sola malla. Cada pieza recuerda su base para poder brotar de la pantalla */
class Kit{
  constructor(){this.g=[];this.st=[{m:new M4(),p:new V3()}]}
  push(x,y,z,ry=0,s=1,keep=false){const T=this.st.at(-1),m=new M4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new V3(s,s,s)).premultiply(T.m);this.st.push({m,p:keep?T.p:new V3().setFromMatrixPosition(m)});return this}
  pop(){this.st.pop();return this}
  add(geo,color,x=0,y=0,z=0,o={}){
    const T=this.st.at(-1),s=o.s??1,S=Array.isArray(s)?s:[s,s,s];
    const m=new M4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0)),new V3(...S)).premultiply(T.m);
    const c=new THREE.Color(color).multiplyScalar(o.even?1:.96+rnd()*.08);
    this.g.push([geo,m,c,o.own?new V3().setFromMatrixPosition(m):T.p,o]);return this;
  }
  /* Escribe cada pieza directamente en su sitio definitivo, sin copias intermedias */
  geo(){
    let nv=0,ni=0;for(const[g]of this.g){const n=g.attributes.position.count;nv+=n;ni+=g.index?g.index.count:n}
    const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*3),B=new Float32Array(nv*3),F=new Float32Array(nv*4),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni),nm=new THREE.Matrix3();let v=0,w=0;
    for(const[g,m,c,b,o]of this.g){
      const p=g.attributes.position.array,q=g.attributes.normal.array,t=g.attributes.uv?.array,n=p.length/3,e=m.elements,f=nm.getNormalMatrix(m).elements,d=o.d||0,l=o.glow||0,li=o.lit??0,bo=o.bob||0;
      if(g.index){const x=g.index.array;for(let i=0;i<x.length;i++)I[w++]=x[i]+v}else for(let i=0;i<n;i++)I[w++]=v+i;
      for(let i=0,a=v*3,k=v*4;i<n;i++,a+=3,k+=4){
        const x=p[i*3],y=p[i*3+1],z=p[i*3+2],nx=q[i*3],ny=q[i*3+1],nz=q[i*3+2];
        P[a]=e[0]*x+e[4]*y+e[8]*z+e[12];P[a+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[a+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
        const u=f[0]*nx+f[3]*ny+f[6]*nz,h=f[1]*nx+f[4]*ny+f[7]*nz,j=f[2]*nx+f[5]*ny+f[8]*nz,s=1/(Math.sqrt(u*u+h*h+j*j)||1);N[a]=u*s;N[a+1]=h*s;N[a+2]=j*s;
        C[a]=c.r;C[a+1]=c.g;C[a+2]=c.b;B[a]=b.x;B[a+1]=b.y;B[a+2]=b.z;F[k]=d;F[k+1]=l;F[k+2]=li;F[k+3]=bo}
      if(t)U.set(t,v*2);v+=n;
    }
    this.g=[];const g=new THREE.BufferGeometry();for(const[k,a,s]of[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3],['aPiv',B,3],['aFx',F,4]])g.setAttribute(k,new THREE.BufferAttribute(a,s));return g.setIndex(new THREE.BufferAttribute(I,1));
  }
  mesh(mat){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(mat.userData.depth)m.customDepthMaterial=mat.userData.depth;return m}
}

/* ───────── Atrezo común ───────── */
const SKIN=['#f3c9a5','#c98d62','#8a5536','#e8b189','#6b3f2a'],CLOTH=['#a5122c','#f2c25e','#2f7f79','#f7ead7','#ef8f7c','#4a5fa8','#7fb08a'];
function person(k,x,z,body=pick(CLOTH),s=1,ry=0){k.push(x,0,z,ry,s);
  k.add(lathe([[0,0],[.05,0],[.056,.012],[.052,.05],[.043,.12],[.032,.16],[.014,.178],[0,.18]],18),body);
  k.add(ball(.042,16),pick(SKIN),0,.208,0);k.add(new THREE.SphereGeometry(.045,16,8,0,TAU,0,PI*.52),pick(['#2b1410','#5a2d16','#c98a3a','#1f1a24','#7a2318']),0,.213,-.006,{rx:-.35});k.pop()}
function tree(k,x,z,s=1,c='#6fa05a'){k.push(x,0,z,rnd()*6,s);k.add(cyl(.032,.42,.022),'#7a4a2c');k.add(blobs[0],c,0,.62,0,{s:.24,d:.03});k.add(blobs[1],c,.15,.5,.05,{s:.16,d:.04});k.add(blobs[2],c,-.13,.52,-.05,{s:.17,d:.05});k.pop()}
function pot(k,x,z,s=1,c='#5f9450',f){k.push(x,0,z,0,s);k.add(lathe([[0,0],[.05,0],[.07,.1],[.08,.1],[.08,.125],[.066,.125],[.06,.11],[0,.11]],20),'#c8694a');k.add(blobs[1],c,0,.2,0,{s:.095,d:.03});if(f)for(let i=0;i<9;i++){const a=rnd()*TAU,b=rnd()*1.2;k.add(ball(.018,8),f,Math.sin(a)*Math.sin(b)*.1,.2+Math.cos(b)*.1,Math.cos(a)*Math.sin(b)*.1,{d:.04})}k.pop()}
function lamp(k,x,z,h=.8){k.push(x,0,z);k.add(cyl(.035,.03),'#3b2a35');k.add(cyl(.012,h),'#3b2a35');k.add(ball(.055),'#ffe0a0',0,h+.04,0,{glow:2.2});k.add(cyl(.05,.02,.02),'#3b2a35',0,h+.085,0);k.pop()}
const bar=(k,w,h,c,x,y,z,o)=>k.add(slab(w,h,h/2,.014,.004,8),c,x,y,z,{even:1,...o});

/* ───────── 1 · La tienda ───────── */
function shop(k){
  k.push(-.3,0,-.42);
  k.add(box(2.2,1.02,.72,.04),'#fff0da');k.add(box(2.26,.13,.78,.03),'#8f1027');
  k.add(box(2.32,.1,.86,.035),'#a5122c',0,1,0,{d:.03});k.add(box(2.24,.04,.8,.015),'#fff0da',0,.965,0,{d:.02});
  k.add(box(1.66,.6,.56,.04),'#f0a18d',-.2,1.08,-.05,{d:.04});k.add(box(1.8,.08,.7,.03),'#a5122c',-.2,1.66,-.05,{d:.07});
  k.add(box(.16,.26,.16,.02),'#c8694a',-.75,1.72,-.12,{d:.09});k.add(box(.2,.05,.2,.015),'#8f1027',-.75,1.96,-.12,{d:.1});
  for(const x of[-.74,-.2,.34]){
    k.add(box(.3,.38,.04,.015),'#fff0da',x,1.17,.225,{d:.05});k.add(raw(.22,.3,.03),'#ffd38a',x,1.21,.235,{d:.05,glow:1});k.add(raw(.016,.3,.036),'#fff0da',x,1.21,.236,{d:.05});k.add(raw(.22,.016,.036),'#fff0da',x,1.36,.236,{d:.05});
    for(const q of[-1,1]){k.add(box(.1,.36,.03,.01),'#2f7f79',x+q*.205,1.18,.236,{d:.055});for(let i=0;i<5;i++)k.add(raw(.075,.012,.036),'#256963',x+q*.205,1.22+i*.065,.238,{d:.055})}
    k.add(box(.32,.07,.09,.015),'#c8694a',x,1.1,.27,{d:.06});for(let i=0;i<9;i++)k.add(blobs[i%3],pick(['#5f9450','#7db35e','#e2506a','#ffe08a','#f7a3b2']),x-.13+i*.033,1.185+rnd()*.02,.27+(rnd()-.5)*.04,{s:.026+rnd()*.014,d:.07});
  }
  const win=(x,w)=>{k.add(box(w+.08,.62,.05,.015),'#2f7f79',x,.2,.36);k.add(raw(w,.54,.03),'#ffdc9a',x,.24,.375,{glow:.9});k.add(raw(.02,.54,.036),'#2f7f79',x,.24,.378);k.add(raw(w,.02,.036),'#2f7f79',x,.6,.378);
    const n=Math.round(w/.085);for(const y of[.25,.44]){k.add(raw(w,.014,.06),'#8a5536',x,y-.012,.385);for(let i=0;i<n;i++)k.add(cyl(.024,.07+rnd()*.045,.018+rnd()*.008,.006,10),pick(['#a5122c','#ef8f7c','#2f7f79','#f08a24','#fff0da','#7a4a2c','#8db840']),x-w/2+.045+i*(w-.09)/(n-1),y,.395)}};
  win(-.56,.92);win(.78,.42);
  k.add(box(.4,.78,.05,.02),'#8f1027',.24,.1,.36);k.add(raw(.26,.42,.03),'#ffd38a',.24,.38,.378,{glow:1});k.add(ball(.02,10),'#e5b85c',.38,.42,.4);k.add(box(.5,.07,.2,.02),'#e6c9a8',.24,0,.45);
  for(const x of[-.74,-.2,.34]){k.add(box(.3,.36,.04,.015),'#fff0da',x,1.18,-.325,{d:.05});k.add(raw(.22,.28,.03),'#ffd38a',x,1.22,-.335,{d:.05,glow:1});k.add(raw(.016,.28,.036),'#fff0da',x,1.22,-.337,{d:.05})}
  for(const x of[-.75,-.1])for(const f of[0]){k.add(box(.44,.46,.04,.015),'#2f7f79',x,.36,-.36);k.add(raw(.36,.38,.03),'#ffd38a',x,.4,-.372,{glow:.9});k.add(raw(.018,.38,.036),'#2f7f79',x,.4,-.375);k.add(raw(.36,.018,.036),'#2f7f79',x,.58,-.375);k.add(box(.48,.08,.1,.015),'#c8694a',x,.27,-.4);for(let i=0;i<11;i++)k.add(blobs[i%3],pick(['#5f9450','#7db35e','#e2506a','#ffe08a']),x-.2+i*.04,.365+rnd()*.02,-.4+(rnd()-.5)*.04,{s:.032+rnd()*.016,d:.05})}
  k.add(box(.36,.74,.05,.02),'#8f1027',.62,.1,-.36);k.add(ball(.02,10),'#e5b85c',.5,.44,-.395);k.add(box(.5,.03,.3,.012),'#c3152f',.62,.9,-.48,{rx:-.3,d:.03});k.add(cyl(.03,.92),'#c8694a',1.0,.08,-.385);
  for(const s of[-1,1]){k.add(box(.04,.44,.34,.015),'#2f7f79',s*1.1,.36,.02);k.add(raw(.03,.36,.26),'#ffd38a',s*1.112,.4,.02,{glow:.9});k.add(raw(.036,.36,.018),'#2f7f79',s*1.114,.4,.02)}
  for(let i=0;i<16;i++)k.add(blobs[i%3],pick(['#5f9450','#7db35e','#4f8445']),1.12,.12+i*.055,-.26+.05*Math.sin(i*1.3),{s:.05+rnd()*.03,d:i*.003});
  const n=13,w=2.2/n,R=.44;for(let i=0;i<n;i++){const x=-1.1+w*(i+.5),c=i%2?'#fff4e4':'#c3152f';k.add(new RoundedBoxGeometry(w,.026,.46,2,.012).translate(0,0,.23),c,x,.9,.36,{rx:R,d:.03,even:1});k.add(tag(w,.17,w*.44,.026),c,x,.9-.46*Math.sin(R)-.045,.35+.46*Math.cos(R),{d:.04,even:1})}
  k.pop();
  // Cajas de fruta
  [['#a5122c',.031,5,4],['#f08a24',.041,4,3],['#f6cb3a',.039,4,3],['#8db840',.041,4,3]].forEach(([c,r,nx,nz],i)=>{k.push(-1.36+i*.34,0,.17);
    k.add(box(.29,.13,.2,.01),'#a06a3e',0,0,0);const a=.42,put=(g,col,x,y,z,o={})=>{const cy=Math.cos(a),sy=Math.sin(a);k.add(g,col,x,.15+y*cy-z*sy,z*cy+y*sy,{rx:a,...o})};
    put(box(.31,.02,.25,.006),'#c98f58',0,-.02,0);for(const q of[-1,1]){put(box(.31,.075,.016,.006),'#dba66c',0,0,q*.12);put(box(.016,.075,.25,.006),'#dba66c',q*.15,0,0)}
    for(let X=0;X<nx;X++)for(let Z=0;Z<nz;Z++)put(ball(r,14),c,(X-(nx-1)/2)*.265/nx+(rnd()-.5)*.008,.052+rnd()*.02,(Z-(nz-1)/2)*.21/nz,{d:.05});
    put(tag(.1,.07,.015,.012),'#fff4e4',.06,.03,.13,{d:.06});k.pop()});
  // Pizarra
  k.push(.42,0,.55,-.12);for(const q of[-1,1])k.add(box(.24,.38,.02,.008),'#a06a3e',0,0,q*.05,{rx:-q*.16});k.add(box(.19,.29,.02,.006),'#2b3a35',0,.045,.052,{rx:-.16});for(let i=0;i<4;i++)bar(k,[.12,.09,.13,.07][i],.014,i?'#fff4e4':'#ef8f7c',-.0,.27-i*.05,.044+i*.008,{rx:-.16});k.pop();
  // Bicicleta de reparto
  k.push(1.02,0,.5,.12);const M='#2f7f79';for(const x of[-.25,.25]){k.add(torus(.165,.014),'#2b1a20',x,.18,0);k.add(torus(.15,.006),'#e8dccb',x,.18,0);for(let i=0;i<6;i++)k.add(rod([-.145*Math.cos(i*PI/6),-.145*Math.sin(i*PI/6),0],[.145*Math.cos(i*PI/6),.145*Math.sin(i*PI/6),0],.0025,5),'#e8dccb',x,.18,0)}
  [[[-.25,.18,0],[-.1,.4,0]],[[-.25,.18,0],[-.03,.17,0]],[[-.03,.17,0],[-.12,.45,0]],[[-.03,.17,0],[.18,.41,0]],[[-.1,.4,0],[.18,.41,0]],[[.25,.18,0],[.17,.5,0]]].forEach(([a,b])=>k.add(rod(a,b,.012),M));
  k.add(box(.13,.03,.07,.014),'#7a3a22',-.125,.455,0);k.add(rod([.15,.52,-.1],[.15,.52,.1],.01),'#3b2a35');k.add(rod([.17,.5,0],[.15,.52,0],.01),'#3b2a35');
  k.add(box(.22,.14,.22,.03),'#c98f58',.31,.33,0);k.add(box(.24,.025,.24,.01),'#dba66c',.31,.46,0);for(let i=0;i<3;i++)k.add(box(.228,.012,.228,.005),'#a87443',.31,.355+i*.034,0);k.pop();
  tree(k,1.48,-.5,1.45);tree(k,1.12,-.7,.95,'#86b35f');for(let i=0;i<5;i++)k.push(.98+i*.17,0,-.28-(i%2)*.06).add(blobs[i%3],pick(['#5f9450','#7db35e']),0,.07,0,{s:.11}).pop();
  lamp(k,1.66,.1);pot(k,-.35,.02,1,'#5f9450','#f7a3b2');pot(k,.33,-.0,1,'#7db35e','#ffe08a');pot(k,-1.6,-.05,1.5,'#5f9450');
  person(k,.1,.2,'#fff4e4',1.25,.4);person(k,-.72,.6,'#2f7f79',1.2,3.4);person(k,-1.05,.62,'#f2c25e',1.05,2.8);
  // Interfaz flotante: el pedido
  k.push(1.12,1.55,.15,.1);k.add(tag(.86,.42,.1,.07),'#fffaf2',0,0,0,{bob:.03});k.add(ball(.085),'#f08a24',-.28,.02,.09,{bob:.03,d:.04});k.add(blobs[0],'#5f9450',-.27,.115,.09,{s:[.035,.014,.02],bob:.03,d:.04});bar(k,.34,.055,'#3b0a14',.06,.07,.07,{bob:.03,d:.04});bar(k,.22,.04,'#e3c6b2',0,-.03,.07,{bob:.03,d:.04});
  k.add(tag(.17,.17,.084,.035),'#7fb08a',.3,-.05,.065,{bob:.03,d:.07});k.add(rod([-.035,0,0],[-.01,-.025,0],.01),'#fffaf2',.3,-.05,.105,{bob:.03,d:.08});k.add(rod([-.01,-.025,0],[.042,.035,0],.01),'#fffaf2',.3,-.05,.105,{bob:.03,d:.08});k.pop();
  k.push(-1.6,1.35,.35,.1);k.add(tag(.34,.34,.17,.07),'#a5122c',0,0,0,{bob:.04});k.add(box(.17,.035,.03,.015),'#fff4e4',0,-.0175,.08,{bob:.04,d:.03});k.add(box(.035,.17,.03,.015),'#fff4e4',0,-.085,.08,{bob:.04,d:.03});k.pop();
}

/* ───────── 2 · La ciudad ───────── */
const XR=z=>.35+.16*Math.sin(z*2.4);
const rounded=(P,r=.13)=>{const o=[];P.forEach((p,i)=>{if(!i||i===P.length-1)return o.push(new V3(p[0],0,p[1]));const b=new V2(...p),a=new V2(...P[i-1]).sub(b).normalize().multiplyScalar(r).add(b),c=new V2(...P[i+1]).sub(b).normalize().multiplyScalar(r).add(b);for(let k=0;k<=8;k++){const t=k/8,x=(1-t)*(1-t)*a.x+2*t*(1-t)*b.x+t*t*c.x,y=(1-t)*(1-t)*a.y+2*t*(1-t)*b.y+t*t*c.y;o.push(new V3(x,0,y))}});return o};
const bridgeY=x=>.045+.075*Math.exp(-Math.pow((x-.35)/.2,4));
export const ROUTE=(()=>{const c=new THREE.CatmullRomCurve3(rounded([[-1.6,.44],[-.82,.44],[-.82,-.44],[-.205,-.44],[-.205,0],[.82,0],[.82,.44],[1.52,.44]]),false,'centripetal');const q=c.getSpacedPoints(420);q.forEach(v=>v.y=bridgeY(v.x)*(Math.abs(v.z)<.1?1:0)+(Math.abs(v.z)<.1?0:.045));return q})();
const near=(x,z)=>{let d=9,i=0;ROUTE.forEach((v,k)=>{const e=Math.hypot(v.x-x,v.z-z);if(e<d){d=e;i=k}});return[d,i/(ROUTE.length-1)]};
function city(k){
  const COL=['#f4b8a6','#f7d488','#9cc7a4','#ef8f7c','#fff1dc','#8fb8dc','#e5a6b8','#f2c9a0'],ROOF=['#a5122c','#c8694a','#2f7f79','#8f3a4a','#5a6fb0'];
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){
    const x=-1.64+i*.41,z=-.66+j*.44;if(Math.abs(x)>1.66)continue;
    if(Math.abs(x-XR(z))<.33){for(const q of[-1,1])if(rnd()<.75){const tx=XR(z)+q*.21;if(near(tx,z)[0]>.13)k.push(tx,0,z+(rnd()-.5)*.2).add(blobs[1],'#6fa05a',0,.07,0,{s:.055,lit:near(tx,z)[1]}).add(cyl(.01,.05),'#7a4a2c',0,0,0,{lit:near(tx,z)[1]}).pop()}continue}
    const park=(i===0&&j===3)||(i===1&&j===3)||(i===7&&j===1),[,L]=near(x,z);
    const edge=Math.abs(x)>1.5&&Math.abs(z)>.5;
    k.push(x,0,z);k.add(box(edge?.24:.31,.03,edge?.26:.34,.012),park?'#8fc07a':'#fff6ea',edge?-Math.sign(x)*.03:0,0,edge?-Math.sign(z)*.03:0,{lit:L});k.pop();
    if(park){for(let q=0;q<8;q++){const a=x+(rnd()-.5)*.22,b=z+(rnd()-.5)*.24;if(near(a,b)[0]<.15)continue;k.push(a,.03,b).add(cyl(.009,.06),'#7a4a2c',0,0,0,{lit:L}).add(blobs[q%3],pick(['#5f9450','#7db35e','#6fa05a']),0,.1,0,{s:.05+rnd()*.03,lit:L,d:.03}).pop()}continue}
    for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){
      const bx=x+a*.076,bz=z+b*.083,[d,l]=near(bx,bz);
      if(Math.abs(bx)>1.68||Math.abs(bz)>.8||(Math.abs(bx)>1.55&&Math.abs(bz)>.62))continue;
      if(d<.17){if(rnd()<.8)k.push(bx,.03,bz).add(blobs[1],'#6fa05a',0,.045,0,{s:.034,lit:l}).pop();continue}
      const h=.14+rnd()*.3+(b<0?.12:0)+(j===0?.16:0),w=.135,c=pick(COL),r=pick(ROOF),t=rnd();
      k.push(bx,.03,bz);k.add(box(w,h,w+.012,.008),c,0,0,0,{lit:l});
      if(t<.55)k.add(prism(w+.03,.075,w+.036,.006),r,0,h-.002,0,{lit:l,d:.03,ry:rnd()<.5?PI/2:0});
      else{k.add(box(w+.02,.02,w+.03,.007),'#fff6ea',0,h,0,{lit:l,d:.03});if(t<.8)k.add(box(.05,.035,.05,.006),r,.02,h+.02,0,{lit:l,d:.04});else k.add(blobs[0],'#7db35e',-.02,h+.04,.01,{s:.03,lit:l,d:.04})}
      for(let y=.045;y<h-.05;y+=.068)for(const q of[-1,1]){k.add(raw(.024,.034,.004),'#ffd07a',q*.032,y,(w+.012)/2,{lit:l,glow:rnd()<.8?1.1:.15});k.add(raw(.004,.034,.024),'#ffd07a',-w/2,y,q*.032,{lit:l,glow:rnd()<.8?1.1:.15});k.add(raw(.004,.034,.024),'#ffd07a',w/2,y,q*.032,{lit:l,glow:rnd()<.8?1.1:.15})}
      k.pop()}
  }
  // Torre del reloj y cúpula
  {const L=near(-.51,-.22)[1];k.push(-.51,.03,-.22);k.add(box(.17,.72,.17,.012),'#fff1dc',0,0,0,{lit:L});k.add(box(.21,.04,.21,.012),'#a5122c',0,.72,0,{lit:L,d:.03});k.add(lathe([[0,0],[.1,0],[.07,.1],[.02,.24],[0,.26]],4),'#a5122c',0,.76,0,{lit:L,d:.05,ry:PI/4});for(let q=0;q<4;q++)k.push(0,0,0,q*PI/2,1,true).add(cyl(.055,.012,.055,.003),'#ffe9b8',0,.6,.085,{rx:PI/2,lit:L,glow:1.2}).add(rod([0,0,0],[0,.034,0],.004,5),'#3b0a14',0,.6,.1,{lit:L}).add(rod([0,0,0],[.022,-.01,0],.004,5),'#3b0a14',0,.6,.1,{lit:L}).pop();k.pop()}
  {const L=near(1.23,.0)[1];k.push(1.23,.03,-.2);k.add(cyl(.15,.22,.15,.01,36),'#fff1dc',0,0,0,{lit:L});for(let q=0;q<12;q++)k.add(cyl(.013,.2),'#f7d488',.155*Math.cos(q*TAU/12),0,.155*Math.sin(q*TAU/12),{lit:L});k.add(cyl(.18,.03,.18,.008,36),'#fff6ea',0,.2,0,{lit:L,d:.03});k.add(new THREE.SphereGeometry(.14,30,14,0,TAU,0,PI/2),'#2f7f79',0,.23,0,{lit:L,d:.04});k.add(cyl(.02,.09,.005),'#e5b85c',0,.365,0,{lit:L,d:.05});k.pop()}
  // Puente
  k.push(.35,0,0);const L=.62;for(let q=0;q<13;q++){const x=-.24+q*.04;k.add(box(.044,.03,.16,.004),'#fff1dc',x,bridgeY(.35+x)-.03,0,{lit:L});for(const s of[-1,1])k.add(box(.01,.05,.01,.003),'#a5122c',x,bridgeY(.35+x),s*.075,{lit:L})}for(const s of[-1,1])k.add(tube(Array.from({length:9},(_,q)=>[-.24+q*.06,bridgeY(.11+q*.06)+.052,s*.075]),.007),'#a5122c',0,0,0,{lit:L});k.pop();
  for(const[x,z,s]of[[-1.25,-.5,1],[.75,-.62,.8]]){k.push(x,1.18,z,0,s);[[0,0,0,.14],[.14,-.02,.02,.1],[-.14,-.03,0,.105],[.03,.07,-.02,.1]].forEach(([a,b,c,r])=>k.add(blobs[0],'#ffffff',a,b,c,{s:r,lit:-1,bob:.03}));k.pop()}
}

/* ───────── 3 · El museo ───────── */
function column(k,x,z,h,r=.05){const g=new THREE.CylinderGeometry(r*.84,r,h,64,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),a=Math.atan2(Z,X),f=1-.09*Math.pow(Math.abs(Math.sin(a*8)),.6);p.setX(i,X*f);p.setZ(i,Z*f)}g.computeVertexNormals();
  k.add(g.translate(0,h/2,0),'#fdf0dc',x,.03,z);k.add(box(r*2.6,.03,r*2.6,.008),'#fdf0dc',x,0,z);k.add(torus(r*1.02,.012,TAU,24),'#fdf0dc',x,.038,z,{rx:PI/2});k.add(cyl(r*.9,.03,r*1.25,.006),'#fdf0dc',x,h+.025,z);k.add(box(r*2.7,.03,r*2.7,.008),'#fdf0dc',x,h+.05,z)}
function dino(k){
  const B='#fff3dc',S=new THREE.CatmullRomCurve3([[-.98,.3],[-.72,.43],[-.42,.52],[-.1,.57],[.18,.54],[.38,.62],[.5,.82],[.56,1.04],[.68,1.16]].map(a=>new V3(a[0],a[1],0)));
  k.add(new THREE.TubeGeometry(S,90,.012,8),B);const n=46;
  for(let i=0;i<n;i++){const u=i/(n-1),p=S.getPointAt(u),t=S.getTangentAt(u),a=Math.atan2(t.y,t.x),r=.011+.022*Math.exp(-Math.pow((u-.45)/.24,2));k.add(ball(r,10),B,p.x,p.y,0,{s:[.75,1,1],rz:a});k.add(rod([0,0,0],[-.012,r*2.1,0],r*.28,5),B,p.x,p.y,0,{rz:a})}
  for(let i=0;i<9;i++){const u=.36+i*.026,p=S.getPointAt(u),R=.105+.055*Math.sin(PI*(i+.8)/9.5);for(const s of[-1,1])k.add(torus(R,.0095,PI*.8,20),B,p.x,p.y-R*.96,0,{ry:s*PI/2+(s<0?0:0),rz:0,s:[.72,1,1]})}
  const leg=(x,y,z,f)=>{k.add(rod([x,y,z],[x+f*.05,y*.52,z*1.15],.019),B);k.add(ball(.027,10),B,x+f*.05,y*.52,z*1.15);k.add(rod([x+f*.05,y*.52,z*1.15],[x-f*.015,.05,z*1.15],.015),B);for(const q of[-1,0,1])k.add(rod([x-f*.015,.03,z*1.15],[x+.055,.014,z*1.15+q*.025],.01,6),B)};
  leg(-.3,.5,.1,1);leg(-.3,.5,-.1,-1);leg(.17,.47,.1,-1);leg(.17,.47,-.1,1);k.add(ball(.05,14),B,-.3,.52,0,{s:[1.3,.8,2.1]});k.add(ball(.04,14),B,.17,.49,0,{s:[1,1,2.4]});
  k.push(.68,1.16,0,0,1,true);k.add(ball(.075,18),B,.05,.01,0,{s:[1.35,.72,.8],rz:-.2});k.add(ball(.04,14),B,.155,-.02,0,{s:[1.2,.62,1],rz:-.2});k.add(rod([-.02,-.04,0],[.15,-.085,0],.014),B,0,0,0,{s:[1,1,2.2]});for(const s of[-1,1])k.add(ball(.021,12),'#4a2340',.06,.025,s*.05);for(let i=0;i<4;i++)k.add(ball(.008,6),B,.1+i*.024,-.052-i*.004,.022);k.pop();
}
function museum(k){
  k.push(-.72,0,-.46);
  for(let i=0;i<4;i++)k.add(box(2.02-i*.05,.055,.84-i*.07,.01),'#f6e4cf',0,i*.05,.03-i*.012);
  k.push(0,.205,0,0,1,true);k.add(box(1.66,.62,.4,.02),'#8c2742',0,0,-.13);k.add(box(.3,.46,.03,.012),'#ffcf86',0,0,.075,{glow:.9});k.add(box(.36,.5,.02,.01),'#5e142c',0,0,.068);
  for(let i=0;i<5;i++){k.add(box(.17,.4,.03,.012),'#fdf0dc',-.62+i*.31,.11,-.335);k.add(raw(.11,.32,.02),'#ffcf86',-.62+i*.31,.15,-.345,{glow:.8});k.add(torus(.07,.014,PI,16),'#fdf0dc',-.62+i*.31,.5,-.335)}
  for(let i=0;i<6;i++)column(k,-.8+i*.32,.2,.56,.048);for(const x of[-.8,.8])column(k,x,-.05,.56,.048);
  [['#f2c25e',-.48],['#2f7f79',.48]].forEach(([c,x])=>{k.add(box(.19,.44,.014,.006),c,x,.14,.083);bar(k,.1,.02,'#fff3dc',x,.46,.095);k.add(ball(.04,14),'#fff3dc',x,.35,.092,{s:[1,1,.3]})});
  k.add(box(1.86,.1,.62,.012),'#fdf0dc',0,.635,.0,{d:.03});k.add(box(1.92,.03,.68,.01),'#f6e4cf',0,.73,.0,{d:.035});for(let i=0;i<17;i++)k.add(raw(.04,.05,.012),'#e8a79a',-.8+i*.1,.66,.312,{d:.035});
  k.add(prism(1.86,.3,.6),'#fdf0dc',0,.755,0,{d:.05});k.add(prism(1.5,.21,.02,.004),'#8c2742',0,.785,.312,{d:.055});k.add(ball(.062,18),'#e5b85c',0,.86,.32,{s:[1,1,.4],d:.06});for(const s of[-1,1])for(let q=0;q<3;q++)k.add(ball(.034-q*.007,12),'#fdf0dc',s*(.14+q*.12),.835-q*.012,.32,{s:[1.5,1,.4],d:.06});
  k.pop();
  k.push(0,.95,-.2,0,1,true);k.add(cyl(.33,.22,.33,.01,40),'#fdf0dc',0,0,0,{d:.06});for(let i=0;i<16;i++)k.add(box(.05,.13,.02,.006),'#8c2742',.33*Math.sin(i*TAU/16),.05,.33*Math.cos(i*TAU/16),{ry:i*TAU/16,d:.065});k.add(cyl(.37,.035,.37,.01,40),'#f6e4cf',0,.21,0,{d:.07});k.add(new THREE.SphereGeometry(.32,40,20,0,TAU,0,PI/2),'#5aa39b',0,.24,0,{d:.08});for(let i=0;i<12;i++)k.add(torus(.322,.008,PI/2,16),'#7dbdb4',0,.24,0,{ry:i*TAU/12,d:.08});k.add(cyl(.06,.09,.05),'#fdf0dc',0,.555,0,{d:.09});k.add(lathe([[.065,0],[.05,.04],[.01,.09],[0,.13]],20),'#e5b85c',0,.645,0,{d:.1});k.pop();
  k.pop();
  // Esqueleto sobre su peana
  k.push(.94,0,.28,-.06);k.add(box(1.62,.09,.52,.025),'#5e2748');k.add(box(1.54,.02,.44,.008),'#7c3a60',0,.085,0);k.push(.02,.1,0,0,.94,true);dino(k);k.pop();k.add(tag(.26,.1,.02,.02),'#fff3dc',-.2,.045,.26);bar(k,.16,.016,'#5e2748',-.2,.055,.28);bar(k,.1,.014,'#c79aac',-.2,.03,.28);k.pop();
  // Pedestal de la cereza y catenaria
  k.push(-.62,0,.5);k.add(box(.34,.04,.34,.012),'#fdf0dc');k.add(box(.27,.3,.27,.015),'#fdf0dc',0,.03,0);k.add(box(.34,.04,.34,.012),'#fdf0dc',0,.32,0);k.add(lathe([[0,0],[.12,0],[.145,.025],[.12,.05],[.06,.045],[0,.035]],28),'#8c2742',0,.355,0);k.pop();
  const post=[[-1.02,.42],[-.95,.78],[-.3,.78],[-.22,.42]];post.forEach(([x,z])=>k.push(x,0,z).add(cyl(.04,.015),'#e5b85c').add(cyl(.011,.22),'#e5b85c').add(ball(.022,12),'#e5b85c',0,.23,0).pop());
  for(let i=0;i<3;i++){const[a,b]=[post[i],post[i+1]];k.push((a[0]+b[0])/2,0,(a[1]+b[1])/2).add(tube([[a[0]-(a[0]+b[0])/2,.2,a[1]-(a[1]+b[1])/2],[0,.12,0],[b[0]-(a[0]+b[0])/2,.2,b[1]-(a[1]+b[1])/2]],.011),'#a5122c',0,0,0,{d:.05}).pop()}
  // Ánfora
  k.push(.52,0,-.62);k.add(box(.24,.3,.24,.012),'#fdf0dc');k.push(0,.3,0,0,1,true);k.add(lathe([[0,0],[.05,0],[.045,.02],[.075,.08],[.11,.17],[.1,.25],[.05,.31],[.04,.37],[.06,.39],[.05,.395],[.03,.37],[0,.36]],32),'#d0693f');for(const[y,r]of[[.1,.086],[.2,.1115],[.27,.09]])k.add(torus(r,.007,TAU,32),'#3b1a22',0,y,0,{rx:PI/2});for(const s of[-1,1])k.add(torus(.055,.011,PI,16),'#d0693f',s*.065,.3,0,{rz:s>0?-PI/2:PI/2,s:[1,1.0,1]});k.pop();k.pop();
  person(k,-1.32,.62,'#f2c25e',1.2,1.9);person(k,-1.2,.34,'#2f7f79',1.05,1.6);person(k,.02,.72,'#a5122c',1.2,-2);person(k,.08,.5,'#4a5fa8',.95,-1.8);person(k,1.62,.72,'#ef8f7c',1.15,-2.6);person(k,-1.62,-.0,'#7fb08a',1.1,.4);
  tree(k,1.55,-.62,.95,'#8fae78');tree(k,1.15,-.72,.75,'#7aa06b');
}

/* ───────── 4 · El festival ───────── */
const NEON=['#ff5a7a','#ffc857','#57d9c7','#b48cff','#ff9b54'];
function tent(k,x,z,s,c){k.push(x,0,z,.3,s);const n=12;for(let i=0;i<n;i++){const col=i%2?'#fff0dc':c;k.add(new THREE.LatheGeometry([[.3,.26],[.24,.33],[.12,.45],[.03,.6],[.008,.66]].map(a=>new V2(...a)),4,i*TAU/n,TAU/n),col,0,0,0,{even:1,d:.03});k.add(new THREE.LatheGeometry([[.265,0],[.265,.27]].map(a=>new V2(...a)),3,i*TAU/n,TAU/n),i%2?c:'#fff0dc',0,0,0,{even:1});k.add(ball(.026,8),'#ffd98a',.305*Math.sin((i+.5)*TAU/n),.25,.305*Math.cos((i+.5)*TAU/n),{glow:1.2,d:.04})}k.add(cyl(.006,.14),'#fff0dc',0,.64,0,{d:.05});k.add(prism(.09,.13,.01,.002),c,.045,.74,0,{rz:-PI/2,d:.06});k.pop()}
function festival(k){
  // Escenario
  k.push(-.82,0,-.5);k.add(box(1.5,.15,.66,.02),'#3a1a4c');k.add(box(1.44,.02,.6,.006),'#5b2c6e',0,.145,0);for(let i=0;i<15;i++)k.add(ball(.014,8),NEON[i%5],-.7+i*.1,.12,.335,{glow:2.2});
  k.add(box(1.24,.72,.04,.015),'#1d0c2c',0,.18,-.27,{d:.03});for(let i=0;i<17;i++){const h=.1+.42*Math.pow(Math.abs(Math.sin(i*.62+.4)*Math.cos(i*.27)),.8);k.add(box(.045,h,.02,.01),NEON[i%5],-.56+i*.07,.54-h/2,-.24,{glow:1.5,d:.05,even:1})}
  for(const x of[-.72,.72]){for(const[a,b]of[[-.03,-.03],[.03,-.03],[-.03,.03],[.03,.03]])k.add(rod([x+a,.15,.22+b],[x+a,1.12,.22+b],.0065,6),'#d9cfe6',0,0,0,{d:.03});for(let i=0;i<8;i++)k.add(rod([x-.03,.17+i*.12,.25],[x+.03,.29+i*.12,.25],.0045,5),'#d9cfe6',0,0,0,{d:.03})}
  for(const y of[1.09,1.15])for(const z of[.19,.25])k.add(rod([-.75,y,z],[.75,y,z],.0065,6),'#d9cfe6',0,0,0,{d:.05});for(let i=0;i<14;i++)k.add(rod([-.72+i*.103,i%2?1.09:1.15,.25],[-.617+i*.103,i%2?1.15:1.09,.25],.0045,5),'#d9cfe6',0,0,0,{d:.05});
  for(let i=0;i<5;i++){k.add(cyl(.035,.07,.028),'#241232',-.52+i*.26,1.02,.22,{d:.06});k.add(ball(.03,12),NEON[i],-.52+i*.26,1.02,.22,{glow:3,d:.06})}
  for(const x of[-.62,.62])for(let i=0;i<3;i++){k.add(box(.19,.17,.16,.012),'#1d0c2c',x,.165+i*.175,.17);k.add(cyl(.062,.012,.05,.003),'#6d5a80',x,.25+i*.175,.25,{rx:PI/2})}
  k.push(0,.165,0,0,1,true);person(k,-.2,.1,'#ff5a7a',1.35,0);person(k,.2,.08,'#57d9c7',1.35,0);person(k,0,.17,'#ffc857',1.45,0);
  k.add(rod([-.27,.14,.2],[-.08,.24,.2],.009),'#c98f58');k.add(ball(.045,14),'#c3152f',-.24,.155,.2,{s:[1,.85,.4]});k.add(rod([.07,0,.25],[.03,.3,.24],.006),'#d9cfe6');k.add(ball(.018,10),'#d9cfe6',.03,.31,.24);
  for(const[x,y,r,h]of[[.42,.02,.075,.09],[.34,.1,.045,.06],[.5,.1,.045,.06]])k.add(cyl(r,h,r,.006),'#c3152f',x,y,-.05);for(const x of[.3,.55])k.add(cyl(.06,.008,.06,.002),'#e5b85c',x,.26,-.07,{rz:.15});k.pop();k.pop();
  tent(k,.42,-.62,.82,'#ff5a7a');tent(k,1.52,.42,.8,'#57a9c7');
  // Puesto
  k.push(.72,0,.52,-.25);k.add(box(.36,.2,.2,.012),'#a5122c');k.add(box(.4,.02,.24,.008),'#fff0dc',0,.2,0);for(const x of[-.17,.17])k.add(rod([x,.2,.08],[x,.42,.08],.006,6),'#fff0dc');for(let i=0;i<6;i++){k.add(new RoundedBoxGeometry(.07,.014,.28,2,.006),i%2?'#fff0dc':'#ffc857',-.175+i*.07,.44,.02,{rx:.25,even:1})}for(let i=0;i<5;i++)k.add(cyl(.018,.045,.022,.003,10),NEON[i],-.12+i*.06,.22,.06,{glow:.5});person(k,0,-.12,'#fff0dc',1.2);k.pop();
  // Guirnaldas de luces
  const P=[[-1.68,.55,.62],[-.72,.62,.78],[.2,.6,.74],[1.1,.62,.7],[1.72,.55,.05]];P.forEach(([x,h,z])=>k.push(x,0,z).add(cyl(.012,h,.008),'#d9cfe6').pop());
  for(let i=0;i<4;i++){const a=P[i],b=P[i+1],N=11;for(let q=0;q<=N;q++){const u=q/N,x=mix(a[0],b[0],u),z=mix(a[2],b[2],u),y=mix(a[1],b[1],u)-.16*4*u*(1-u)*.8;k.push(x,0,z);if(q&&q<N)k.add(ball(.019,8),NEON[(q+i)%5],0,y-.02,0,{glow:3.2,d:.05});if(q<N){const v=(q+1)/N;k.add(rod([0,y,0],[mix(a[0],b[0],v)-x,mix(a[1],b[1],v)-.512*v*(1-v),mix(a[2],b[2],v)-z],.003,4),'#d9cfe6',0,0,0,{d:.05})}k.pop()}}
  // Soporte de la noria
  k.push(1.12,0,-.42);k.add(box(.62,.05,.34,.02),'#3a1a4c');for(const z of[-.13,.13])for(const s of[-1,1])k.add(rod([s*.24,.04,z],[0,.8,z],.016),'#fff0dc');k.pop();
  // Aviso flotante
  k.push(-1.42,1.5,.35,.1);k.add(tag(.8,.34,.1,.06),'#fffaf2',0,0,0,{bob:.03,glow:.18});k.add(tag(.18,.18,.05,.03),'#a5122c',-.26,0,.055,{bob:.03,d:.04,glow:.3});k.add(lathe([[0,.1],[.018,.095],[.036,.07],[.042,.02],[.058,0],[0,0]],20),'#ffe08a',-.26,-.045,.095,{bob:.03,d:.05,glow:.5,s:[1,1,.5]});k.add(ball(.014,8),'#ffe08a',-.26,-.055,.1,{bob:.03,d:.05,glow:.5});bar(k,.36,.05,'#3b0a14',.08,.05,.06,{bob:.03,d:.04});bar(k,.26,.036,'#d9b7c4',.03,-.045,.06,{bob:.03,d:.04});k.pop();
}

/* ───────── 5 · Asoma: de un lugar lejano al salón de casa ───────── */
const OAK=['#c98f55','#bd8248','#b0753d','#c48a50'];
function asoma(k){
  // Salón
  k.push(.72,0,-.8);k.add(box(2.12,1.7,.08,.02),'#86ab95');k.add(box(2.14,.1,.12,.015),'#fff6ea');k.add(box(2.16,.05,.13,.015),'#fff6ea',0,1.68,0,{d:.03});for(let i=0;i<9;i++)k.add(box(.02,.36,.095,.006),'#7a9f89',-.96+i*.24,.1,.0);k.add(box(2.12,.03,.11,.01),'#fff6ea',0,.45,0);k.pop();
  // Marco de roble con ingletes
  k.push(.5,1.06,-.755,0,1,true);const Wd=1.42,Hd=.98,g=.13;
  const bar4=[[[-Wd/2,Hd/2],[Wd/2,Hd/2],[Wd/2-g,Hd/2-g],[-Wd/2+g,Hd/2-g]],[[Wd/2,Hd/2],[Wd/2,-Hd/2],[Wd/2-g,-Hd/2+g],[Wd/2-g,Hd/2-g]],[[Wd/2,-Hd/2],[-Wd/2,-Hd/2],[-Wd/2+g,-Hd/2+g],[Wd/2-g,-Hd/2+g]],[[-Wd/2,-Hd/2],[-Wd/2,Hd/2],[-Wd/2+g,Hd/2-g],[-Wd/2+g,-Hd/2+g]]];
  bar4.forEach((P,i)=>{const h=new THREE.Shape(P.map(a=>new V2(a[0]*.988,a[1]*.985)));k.add(new THREE.ExtrudeGeometry(h,{depth:.08,bevelSize:.007,bevelThickness:.014,bevelSegments:3}),OAK[i],0,0,0,{d:.04,even:1});
    const flat=i%2===0,L=flat?Wd:Hd;for(let q=0;q<9;q++){const o=-g*.38+q%5*g*.19,len=L*(.16+rnd()*.3),a=(rnd()-.5)*(L-g*2.6-len),y=(i===0||i===1?1:-1)*((flat?Hd:Wd)/2-g/2)+o;k.add(flat?rod([a-len/2,y,.0945],[a+len/2,y+(rnd()-.5)*.012,.0945],.0022,4):rod([y,a-len/2,.0945],[y+(rnd()-.5)*.012,a+len/2,.0945],.0022,4),'#8a5528',0,0,0,{d:.04,even:1})}});
  k.add(box(Wd-g*1.7,Hd-g*1.7,.03,.004),'#20140f',0,-(Hd-g*1.7)/2,.02,{d:.04});k.pop();
  // Alfombra, butaca, mesita, lámpara, planta
  k.push(.72,0,.12);k.add(cyl(.62,.018,.62,.006,56),'#f3d9a8');k.add(cyl(.52,.021,.52,.004,56),'#d9694f');k.add(cyl(.45,.024,.45,.004,56),'#f3d9a8');k.pop();
  k.push(1.3,0,.24,-.95,1);const S='#d1573f';k.add(box(.5,.17,.46,.05),S,0,.06,0);k.add(box(.4,.1,.4,.045),'#e2775c',0,.18,.02);k.add(box(.52,.46,.15,.065),S,0,.1,-.2);for(const x of[-.25,.25])k.add(box(.12,.3,.46,.055),S,x,.06,.01);for(const x of[-.19,.19])for(const z of[-.17,.17])k.add(cyl(.018,.07,.026),'#7a4a2c',x,0,z);k.pop();
  k.push(1.62,0,-.48);k.add(cyl(.12,.03,.12,.01),'#3b2a35');k.add(cyl(.013,1.12),'#3b2a35');k.add(lathe([[.17,0],[.11,.24],[.1,.24],[.16,0]],36),'#ffe2ae',0,.98,0,{glow:1.9,d:.04});k.add(ball(.05),'#fff0cf',0,1.06,0,{glow:3,d:.04});k.pop();
  k.push(-.12,0,-.56);k.add(lathe([[0,0],[.1,0],[.13,.2],[.12,.2],[.095,.18],[0,.18]],28),'#fff6ea');for(let i=0;i<11;i++){const a=i*2.4,t=.25+.05*(i%4),h=.42+rnd()*.34,x=Math.cos(a)*t,z=Math.sin(a)*t*.7;k.add(tube([[0,.18,0],[x*.3,h*.8,z*.3],[x,h,z]],.007,14,5),'#4f8445',0,0,0,{d:.02});k.add(ball(.075,16),pick(['#5f9450','#4f8445','#7db35e']),x,h,z,{s:[1.05,.2,.7],ry:-a,rz:-.35,d:.04})}k.pop();
  k.push(.14,0,.46);k.add(cyl(.16,.025,.16,.01,36),'#b0753d',0,.24,0);for(let i=0;i<3;i++)k.add(rod([Math.cos(i*2.1)*.05,.24,Math.sin(i*2.1)*.05],[Math.cos(i*2.1)*.12,.01,Math.sin(i*2.1)*.12],.011),'#8a5528');k.add(cyl(.036,.055,.044,.006),'#fff6ea',.03,.266,.02);k.add(torus(.02,.006,TAU,16),'#fff6ea',.08,.296,.02);k.pop();
  // Quien recibe las fotos: moño blanco y brazos en alto
  k.push(.36,0,-.2,PI+.25,1.7);k.add(lathe([[0,0],[.056,0],[.062,.012],[.056,.06],[.043,.12],[.032,.16],[.014,.178],[0,.18]],22),'#5a6fb0');k.add(ball(.042,18),'#f3c9a5',0,.208,0);k.add(new THREE.SphereGeometry(.046,18,10,0,TAU,0,PI*.55),'#f4f0ea',0,.212,-.006,{rx:-.4});k.add(ball(.024,14),'#f4f0ea',0,.262,-.012);for(const x of[-1,1])k.add(rod([x*.034,.14,0],[x*.075,.225,.025],.0115),'#5a6fb0');k.pop();
  // Gato
  k.push(.98,.022,.36,-.6);k.add(ball(.085,20),'#f0a24e',0,.06,0,{s:[1.35,.8,.9]});k.add(ball(.052,18),'#f0a24e',.11,.085,.02);for(const z of[-.024,.03])k.add(new THREE.ConeGeometry(.018,.035,10),'#d9832e',.115,.137,z);k.add(tube([[-.1,.04,0],[-.17,.03,.05],[-.12,.03,.12],[-.02,.03,.12]],.016,18),'#d9832e');for(let i=0;i<3;i++)k.add(torus(.07,.007,PI,14),'#d9832e',-.05+i*.04,.062,0,{ry:PI/2,s:[1,1,1]});k.pop();
  // La playa lejana
  k.push(-1.5,0,-.42);k.add(tube([[0,0,0],[.05,.35,0],[.02,.7,.02],[.1,1.02,.03]],.034,34,10),'#a8743f');for(let i=0;i<9;i++)k.add(torus(.034,.006,TAU,12),'#8a5a2e',[.02,.035,.047,.05,.045,.035,.028,.03,.05][i],.08+i*.1,.005,{rx:PI/2});
  for(let i=0;i<8;i++){const a=i*TAU/8+.2,c=Math.cos(a),z=Math.sin(a);for(let q=0;q<5;q++){const e=(q+.6)/5;k.add(ball(.1,14),i%2?'#5f9a3f':'#7db35e',.1+c*e*.42,1.05+.1*Math.sin(e*2.6)-.2*e*e,.03+z*e*.42,{s:[1,.16,.46*(1.15-e*.8)],ry:-a,rz:.35-e*1.1,d:.03+q*.008})}}for(let i=0;i<3;i++)k.add(ball(.038,12),'#7a4a2c',.1+Math.cos(i*2.1)*.045,1.0,.03+Math.sin(i*2.1)*.045);k.pop();
  k.push(-.98,0,-.5,.2);k.add(cyl(.013,.68),'#fff6ea',0,0,0,{rz:-.14});for(let i=0;i<10;i++)k.add(new THREE.LatheGeometry([[.36,0],[.27,.085],[.14,.14],[.01,.16]].map(a=>new V2(...a)),4,i*TAU/10,TAU/10),i%2?'#fff6ea':'#d1573f',.09,.58,0,{rz:-.14,even:1,d:.03});k.add(box(.26,.014,.5,.006),'#4aa3b8',.02,0,.3);for(let i=0;i<4;i++)k.add(box(.262,.016,.05,.004),'#fff6ea',.02,0,.12+i*.12);k.pop();
  k.push(-1.42,0,.62);k.add(cyl(.085,.07,.07),'#e9c58c');k.add(cyl(.05,.07,.04),'#e9c58c',0,.07,0);for(let i=0;i<5;i++)k.add(box(.022,.025,.022,.004),'#e9c58c',Math.cos(i*1.26)*.06,.068,Math.sin(i*1.26)*.06);k.add(rod([0,.14,0],[0,.22,0],.003,5),'#7a4a2c');k.add(prism(.05,.05,.006,.001),'#a5122c',.028,.2,0,{rz:-PI/2});k.pop();
  // Quien viaja: apunta con el móvil
  k.push(-1.16,0,.34,1.2,1.7);k.add(lathe([[0,0],[.05,0],[.056,.012],[.052,.05],[.043,.12],[.032,.16],[.014,.178],[0,.18]],22),'#f2b53c');k.add(ball(.042,18),'#e8b189',0,.208,0);k.add(new THREE.SphereGeometry(.045,18,9,0,TAU,0,PI*.52),'#3a1c14',0,.213,-.006,{rx:-.35});k.add(cyl(.075,.008,.075,.003),'#fff0cf',0,.235,-.006,{rx:-.16});k.add(cyl(.042,.035,.036,.008),'#fff0cf',0,.24,-.007,{rx:-.16});for(const x of[-1,1])k.add(rod([x*.034,.14,0],[x*.03,.165,.075],.0105),'#f2b53c');k.add(tag(.085,.05,.01,.012),'#2b1420',0,.172,.082);k.add(tag(.074,.04,.007,.006),'#bfe6ff',0,.172,.076,{glow:1.5});k.pop();
  for(const[x,z,s]of[[-1.2,-.62,.8]]){k.push(x,1.5,z,0,s);[[0,0,0,.14],[.14,-.02,.02,.1],[-.14,-.03,0,.105]].forEach(([a,b,c,q])=>k.add(ball(1,18),'#ffffff',a,b,c,{s:[q,q*.86,q],bob:.03}));k.pop()}
}

/* ───────── 6 · Miette ───────── */
function miette(k){
  const pin=(x,z,c,s=1)=>{k.push(x,0,z,0,s);k.add(lathe([[0,0],[.012,.02],[.05,.13],[.083,.2],[.09,.25],[.075,.305],[.04,.335],[0,.345]],28),c);k.add(ball(.042,14),'#fffaf2',0,.25,.062,{s:[1,1,.7]});k.pop()};
  pin(-1.45,-.45,'#ef6f8c');pin(-1.0,-.68,'#f2a33c',.85);pin(1.5,.5,'#ef6f8c',.9);pin(-1.55,.42,'#f2a33c',.75);pin(1.62,-.6,'#ef6f8c',.8);pin(.42,-.72,'#f2a33c',.8);
  for(const[x,z,h,c]of[[-1.2,-.15,.2,'#fff4e8'],[-1.02,-.2,.26,'#fbd3cd'],[-.55,-.72,.24,'#fff4e8'],[-.35,-.74,.3,'#fbd3cd'],[1.3,-.7,.26,'#fff4e8'],[1.12,-.72,.2,'#fbd3cd'],[1.62,.0,.22,'#fff4e8'],[-1.62,-.05,.18,'#fbd3cd']]){k.push(x,0,z);k.add(box(.15,h,.14,.01),c);k.add(prism(.17,.08,.165,.006),'#8fa3c4',0,h,0,{ry:PI/2,d:.03});for(let y=.05;y<h-.05;y+=.07)for(const q of[-1,1])k.add(raw(.024,.036,.004),'#ffcf86',q*.034,y,.072,{glow:.6});k.pop()}
  for(const[x,z]of[[-1.3,.6],[-1.12,.7],[1.2,.7],[1.35,.76],[.6,.75]])k.push(x,0,z).add(cyl(.012,.08),'#7a4a2c').add(blobs[0],'#9cc79a',0,.13,0,{s:.075,d:.03}).pop();
}

/* ───────── Suelo: dibuja el terreno de cada mundo ───────── */
const GROUND=`
 float ln(float d,float w){return 1.-smoothstep(w*.6,w,abs(d));}
 vec3 pat(float id,vec2 p){
  float n=fbm(vec3(p*5.,3.));vec3 c=${lin('#fff3e6')};
  if(id<.5)return c;
  if(id<1.5){vec2 g=abs(fract(p/.185)-.5);float e=smoothstep(.5,.47,max(g.x,g.y));float t=h31(vec3(floor(p/.185),1.));c=mix(${lin('#d9b48c')},mix(${lin('#f3d8b2')},${lin('#f9e6c8')},t),e);return c*(.94+.12*n);}
  if(id<2.5){float r=abs(p.x-.35-.16*sin(p.y*2.4));c=${lin('#d8d3d0')}*(.95+.1*n);vec3 w=mix(${lin('#4aa3cf')},${lin('#8fd0ea')},smoothstep(.45,.62,fbm(vec3(p*vec2(16.,7.),uT*.25))));c=mix(c,${lin('#fff6ea')},smoothstep(.185,.18,r));return mix(c,w,smoothstep(.155,.15,r));}
  if(id<3.5){vec2 q=floor(p/.23);float m=mod(q.x+q.y,2.);float v=smoothstep(.02,.0,abs(fbm(vec3(p*4.,m*7.))-.47));c=mix(${lin('#f7e9ee')},${lin('#c9a5cc')},m);return mix(c,c*.86,v*.6);}
  if(id<4.5){float g=fbm(vec3(p*22.,1.));c=mix(${lin('#1d4a44')},${lin('#2f6b55')},smoothstep(.3,.7,g));float path=smoothstep(.13,.1,abs(p.y-.42-.06*sin(p.x*3.)))+smoothstep(.1,.08,abs(p.x-.18))*step(p.y,.42);return mix(c,${lin('#8a5f7d')}*(.85+.3*n),clamp(path,0.,1.)*.8);}
  if(id<5.5){float e=.05*sin(p.y*5.)+.03*(n-.5);float sea=smoothstep(-1.5+e,-1.52+e,p.x+.28*p.y);
   vec3 sa=mix(${lin('#fbeac6')},${lin('#f3d9a6')},smoothstep(.35,.7,fbm(vec3(p*9.,2.))))*(.97+.05*sin(p.x*34.+p.y*16.+14.*n));vec3 wa=mix(${lin('#3fa9c4')},${lin('#8fdbe4')},smoothstep(.45,.62,fbm(vec3(p*vec2(14.,8.),uT*.3))));float fo=smoothstep(.07,.0,abs(p.x+.28*p.y+1.5-e-.02*sin(uT*1.2)));
   c=mix(mix(sa,wa,sea),vec3(1.,.98,.94),fo*.9);
   float row=floor(p.y/.105),x=p.x/.62+h31(vec3(row,3.,1.));float g=max(smoothstep(.47,.5,abs(fract(p.y/.105)-.5)),smoothstep(.492,.5,abs(fract(x)-.5)));vec3 wo=mix(${lin('#c98d55')},${lin('#e0ad76')},h31(vec3(row,floor(x),5.)))*(.9+.2*fbm(vec3(p.x*4.,p.y*50.,2.)));wo*=1.-.35*g;
   c=mix(c,wo,smoothstep(-.372,-.368,p.x));return mix(c,${lin('#fff6ea')},smoothstep(.022,.018,abs(p.x+.37)));}
  {vec2 q=mat2(.92,-.39,.39,.92)*p;float s=max(ln(fract(q.x/.44)-.5,.05),ln(fract(q.y/.36)-.5,.06));c=mix(${lin('#fbd9d4')},${lin('#fff6ee')},clamp(s,0.,1.));float r=abs(p.y-.1-.3*sin(p.x*1.6+.6));c=mix(c,${lin('#fff6ee')},smoothstep(.165,.16,r));c=mix(c,${lin('#a9d6e8')},smoothstep(.13,.125,r));return c;}
 }`;
const POP=`
 float ordw(vec2 p,float a0,float rad){return mix(fract((atan(p.y+1e-5,p.x+1e-5)-a0)/6.2831853),length(p)/2.1,rad);}`;

/* Deja respirar al navegador: cada pocos milisegundos cede el turno, para que el móvil responda mientras se construye */
let turno=performance.now();
const ceder=()=>globalThis.scheduler?.yield?scheduler.yield():new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
export const pausa=async()=>{if(performance.now()-turno<6)return;await ceder();turno=performance.now()};

export async function createWorlds({patch,phys,phone,FW,FH,FR,fontsReady,lite}){
  DET=lite?.62:1;const uT={value:0},A0={value:0};
  const root=new THREE.Group();root.matrixAutoUpdate=false; // ejes del mundo -> ejes del móvil: x→y, y→z, z→x
  root.matrix.makeBasis(new V3(0,1,0),new V3(0,0,1),new V3(1,0,0)).setPosition(0,0,.034);phone.add(root);

  const toy=(u,city,x={})=>{const ORD=x.ord||'ordw(aPiv.xz,uA0,uRad)';
    const vpars=`attribute vec3 aPiv;attribute vec4 aFx;varying vec4 vFx;${POP}
     float popS(){float i=clamp((uIn-${ORD}-aFx.x)/.2,0.,1.)-1.;float o=clamp((uOut-ordw(aPiv.xz,uA0,0.))/.07,0.,1.);return max(0.,1.+2.7*i*i*i+1.7*i*i)*(1.-o*o);}`;
    const vert=`vFx=aFx;transformed=aPiv+(transformed-aPiv)*popS();transformed.y+=aFx.w*sin(uT*1.3+aPiv.x*3.);${x.vert||''}`;
    const m=patch(phys({vertexColors:true,roughness:.46,clearcoat:lite?0:.35,clearcoatRoughness:.3}),{uniforms:u,vpars,vert,pars:'varying vec4 vFx;',
      color:`diffuseColor.rgb*=.92+.16*fbm(vO*5.);`+(city?`float lt=vFx.z<0.?1.:smoothstep(vFx.z-.015,vFx.z+.03,uRoute);float lu=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(mix(vec3(lu),${lin('#dfe9ee')},.62)*.92,diffuseColor.rgb,lt);`:`float lt=1.;`),
      rough:lite?'':`roughnessFactor+=.12*(fbm(vO*9.)-.5);`,normal:lite?'':`normal=bump(normal,fbm(vO*26.),.0012);`,emis:`totalEmissiveRadiance+=vColor*vFx.y*uGlow*lt;`});
    if(city){const k=m.customProgramCacheKey;m.customProgramCacheKey=()=>'city'+k()}
    const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
    d.onBeforeCompile=s=>{Object.assign(s.uniforms,u);const U=Object.keys(u).map(k=>`uniform float ${k};`).join('');s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${U}${vpars}`).replace('#include <begin_vertex>',`#include <begin_vertex>\n${vert}`)};
    d.customProgramCacheKey=()=>'toydepth'+(x.key||'')+Object.keys(u).length;m.userData.depth=d;return m};
  const mk=(glow,city)=>{const u={uIn:{value:0},uOut:{value:-1},uRad:{value:0},uA0:A0,uT,uGlow:{value:glow}};if(city)u.uRoute={value:0};return u};
  const fixed=g=>toy({uIn:{value:3},uOut:{value:-1},uRad:{value:0},uA0:A0,uT:{value:0},uGlow:{value:g}});
  const ord=(x,z,rad)=>{if(rad)return Math.hypot(x,z)/2.1;const a=(Math.atan2(z,x)-A0.value)/TAU;return a-Math.floor(a)};
  const pop=(u,x,z,d=0)=>{const i=cl((u.uIn.value-ord(x,z,u.uRad.value)-d)/.2),o=cl((u.uOut.value-ord(x,z,0))/.07);return Math.max(1e-4,bk(i)*(1-o*o))};
  const make=async(build,glow,isCity)=>{const u=mk(glow,isCity),g=new THREE.Group(),k=new Kit();build(k);await pausa();const m=k.mesh(toy(u,isCity));g.add(m);root.add(g);return{g,u,mesh:m,tick(){}}};
  const W=[];for(const a of[[shop,.42],[city,.5,true],[museum,.45],[festival,1.5],[asoma,.55],[miette,.4]]){W.push(await make(...a));await pausa()}

  // Ciudad: la ruta se dibuja detrás de la cereza y los sitios aparecen al pasar
  {const w=W[1],lift=ROUTE.map(v=>v.clone().setY(v.y+.012)),N=lift.length-1;
    class Path extends THREE.Curve{getPoint(t,o=new V3()){const i=cl(t)*N,n=Math.min(N-1,Math.floor(i));return o.lerpVectors(lift[n],lift[n+1],i-n)}getPointAt(t,o){return this.getPoint(t,o)}}
    const tg=new THREE.TubeGeometry(new Path(),N,.024,10),tot=tg.index.count;
    const r=new THREE.Mesh(tg,phys({color:'#d3122f',roughness:.3,clearcoat:1,emissive:'#d3122f',emissiveIntensity:.55}));r.castShadow=true;r.frustumCulled=false;w.g.add(r);
    const pm=fixed(.5),pins=[[.17,-1.12,.6,'#a5122c'],[.5,-.05,-.62,'#2f7f79'],[.93,1.42,.2,'#f2a33c']].map(([at,x,z,c])=>{const k=new Kit();k.add(lathe([[0,0],[.014,.03],[.06,.18],[.1,.27],[.108,.33],[.09,.4],[.05,.437],[0,.45]],30),c);k.add(ball(.052),'#fffaf2',0,.33,.075,{s:[1,1,.7]});const m=k.mesh(pm);m.position.set(x,.03,z);w.g.add(m);return{at,m,x,z}});
    const k=new Kit();k.add(tag(.84,.36,.1,.06),'#fffaf2');k.add(tag(.19,.19,.095,.03),'#a5122c',-.27,0,.055);k.add(lathe([[0,0],[.008,.012],[.034,.07],[.04,.1],[.03,.13],[0,.14]],20),'#fffaf2',-.27,-.07,.09,{s:[1,1,.5]});bar(k,.38,.055,'#3b0a14',.08,.055,.06);bar(k,.28,.038,'#c9d9e2',.03,-.045,.06);const card=k.mesh(pm);w.g.add(card);
    w.tick=(t,p)=>{const q=w.route||0;w.u.uRoute.value=q>=1?2:q;const s=pop(w.u,0,0);r.visible=s>.5;tg.setDrawRange(0,Math.floor(tot*q/60)*60);r.scale.setScalar(w.u.uOut.value>.4?.0001:1);
      pins.forEach(o=>{const a=bk(seg(q,o.at-.01,o.at+.07));o.m.scale.setScalar(Math.max(1e-4,a*pop(w.u,o.x,o.z)));o.m.position.y=.03+.02*Math.sin(t*2+o.x*4)*a});
      card.position.set(.95,1.32+.03*Math.sin(t*1.2),.1);card.rotation.y=.1;card.scale.setScalar(Math.max(1e-4,bk(seg(q,.52,.62))*pop(w.u,.95,.1)))}}

  await pausa();
  // Museo: saludos en varios idiomas
  {const w=W[2],fm=fixed(.12),B=[['Hola',-1.62,1.5,.2,'#fffaf2','#3b0a14'],['Bonjour',.32,1.5,-.1,'#a5122c','#fff4e4'],['Hello',1.2,1.72,.1,'#fffaf2','#3b0a14'],['Ciao',.28,.98,.25,'#f2c25e','#3b0a14']].map(([s,x,y,z,c,ink],i)=>{
      const W0=.2+s.length*.095,H=.3,k=new Kit();k.add(tag(W0,H,.13,.06),c,0,0,0,{even:1});k.add(new THREE.ConeGeometry(.05,.12,20),c,-W0*.22,-.18,.03,{rz:PI+.35,s:[1,1,.6],even:1});const m=k.mesh(fm);
      const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*H/W0);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
      const paint=()=>{const g=cv.getContext('2d');g.clearRect(0,0,512,cv.height);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';let f=cv.height*.66;g.font=`800 ${f}px "Bricolage Grotesque",sans-serif`;const mw=g.measureText(s).width;if(mw>430){f*=430/mw;g.font=`800 ${f}px "Bricolage Grotesque",sans-serif`}g.fillText(s,256,cv.height*.53);tex.needsUpdate=true};paint();fontsReady.then(paint);
      const f=new THREE.Mesh(new THREE.PlaneGeometry(W0-.06,H-.05),phys({map:tex,transparent:true,depthWrite:false,roughness:.46}));f.position.z=.0605;m.add(f);w.g.add(m);return{m,x,y,z,i}});
    w.tick=(t)=>B.forEach(o=>{o.m.position.set(o.x,o.y+.035*Math.sin(t*1.1+o.i*1.7),o.z);o.m.rotation.set(0,.12,.04*Math.sin(t*.9+o.i));o.m.scale.setScalar(pop(w.u,o.x,o.z,.03+o.i*.02))})}

  await pausa();
  // Festival: noria, público, focos y fuegos artificiales
  {const w=W[3],fm=fixed(1.5),k=new Kit(),R=.6,NC=10;
    for(const z of[-.085,.085]){k.add(torus(R,.014,TAU,72),'#fff0dc',0,0,z);k.add(torus(R*.72,.008,TAU,60),'#ff5a7a',0,0,z);for(let i=0;i<NC;i++){const a=i*TAU/NC;k.add(rod([0,0,z],[R*Math.cos(a),R*Math.sin(a),z],.007,6),'#fff0dc');for(let q=1;q<6;q++)k.add(ball(.0135,8),NEON[(i+q)%5],R*q/6*Math.cos(a),R*q/6*Math.sin(a),z*1.16,{glow:2.4})}for(let i=0;i<30;i++){const a=(i+.5)*TAU/30;k.add(ball(.016,8),NEON[i%5],R*Math.cos(a),R*Math.sin(a),z*1.2,{glow:2.6})}}
    k.add(cyl(.055,.3,.055,.01),'#ffc857',0,0,-.15,{rx:PI/2,glow:.4});const wheel=k.mesh(fm);const hub=new THREE.Group();hub.position.set(1.12,.82,-.42);hub.add(wheel);w.g.add(hub);
    const ck=new Kit();ck.add(box(.13,.09,.12,.03),'#ffffff',0,-.13,0,{even:1});ck.add(raw(.1,.03,.124),'#ffe0a0',0,-.075,0,{glow:.9});ck.add(box(.15,.025,.14,.012),'#ffffff',0,-.04,0,{even:1});ck.add(rod([0,-.02,-.08],[0,-.02,.08],.006,6),'#d9cfe6');
    const cg=mergeOne(ck),cabins=Array.from({length:NC},(_,i)=>{const m=new THREE.Mesh(tint(cg,NEON[i%5]),fm);m.castShadow=true;m.frustumCulled=false;m.customDepthMaterial=fm.userData.depth;hub.add(m);return m});
    // Público
    const NP=64,pk=new Kit();pk.add(lathe([[0,0],[.045,0],[.05,.012],[.045,.06],[.036,.12],[.012,.15],[0,.152]],14),'#ffffff',0,0,0,{even:1});for(const s of[-1,1])pk.add(rod([s*.035,.11,0],[s*.055,.2,.01],.009,6),'#ffffff',0,0,0,{even:1});
    const pg=mergeOne(pk),hg=ball(.036,12);const body=new THREE.InstancedMesh(pg,phys({roughness:.55,clearcoat:.2}),NP),head=new THREE.InstancedMesh(hg,phys({roughness:.5}),NP);body.castShadow=head.castShadow=true;body.frustumCulled=head.frustumCulled=false;pg.deleteAttribute('color');w.g.add(body,head);
    const C=Array.from({length:NP},(_,i)=>{const r=Math.floor(i/13),c=i%13;body.setColorAt(i,new THREE.Color(pick(CLOTH)));head.setColorAt(i,new THREE.Color(pick(SKIN)));return{x:-1.55+c*.122+(r%2)*.06+(rnd()-.5)*.04,z:.0+r*.115+(rnd()-.5)*.03,f:rnd()*6,v:4+rnd()*2}});
    const m4=new M4(),q0=new THREE.Quaternion(),v=new V3(),s3=new V3();
    // Haces de luz
    const beamM=c=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color(c)},o:{value:1}},vertexShader:'varying float h;varying vec3 n,e;void main(){h=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying float h;varying vec3 n,e;uniform vec3 c;uniform float o;void main(){float f=pow(clamp(abs(dot(normalize(n),normalize(e))),0.,1.),1.6);gl_FragColor=vec4(c*f*pow(clamp(h,0.,1.),1.7)*o*.55,1.);}'});
    const bg=new THREE.CylinderGeometry(.02,.2,1.15,36,1,true).translate(0,-.575,0),beams=NEON.map((c,i)=>{const b=new THREE.Mesh(bg,beamM(c));b.position.set(-1.34+i*.26,1.03,-.28);b.renderOrder=5;w.g.add(b);return b});
    // Fuegos
    const NB=5,NQ=54,fire=new THREE.InstancedMesh(new THREE.SphereGeometry(.013,8,6),new THREE.MeshBasicMaterial(),NB*NQ);fire.frustumCulled=false;w.g.add(fire);const col=new THREE.Color();
    const D=Array.from({length:NQ},(_,i)=>{const y=1-2*(i+.5)/NQ,a=i*2.39996;return new V3(Math.sqrt(1-y*y)*Math.cos(a),y,Math.sqrt(1-y*y)*Math.sin(a))});
    const BP=[[-1.2,2.0,-.7],[.2,2.25,-.8],[1.5,2.05,-.6],[-.4,1.85,-.9],[.9,2.4,-.9]];
    w.tick=(t)=>{const s=pop(w.u,1.12,-.42,.03);hub.scale.setScalar(s);const a=t*.22+w.p*7;wheel.rotation.z=a;cabins.forEach((m,i)=>{const b=a+i*TAU/NC;m.position.set(R*Math.cos(b),R*Math.sin(b),0);m.rotation.z=.09*Math.sin(t*1.5+i)});
      C.forEach((c,i)=>{const s=pop(w.u,c.x,c.z,.04),j=Math.abs(Math.sin(t*c.v*.7+c.f))*.055*s;q0.setFromAxisAngle(v.set(0,0,1),.12*Math.sin(t*c.v*.7+c.f));m4.compose(v.set(c.x,j,c.z),q0,s3.setScalar(s));body.setMatrixAt(i,m4);m4.compose(v.set(c.x-.17*Math.sin(.12*Math.sin(t*c.v*.7+c.f))*s,j+.18*s,c.z),q0,s3.setScalar(s));head.setMatrixAt(i,m4)});body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=true;
      const on=pop(w.u,-.82,-.5,.05)*(w.u.uIn.value>1.1?1:0);beams.forEach((b,i)=>{b.material.uniforms.o.value=on*(.75+.25*Math.sin(t*2+i));b.rotation.set(-.62+.16*Math.sin(t*.9+i*1.3),0,.42*Math.sin(t*.7+i*1.1))});
      const live=w.u.uIn.value>1.2&&w.u.uOut.value<.05;for(let b=0;b<NB;b++){const T=t*.42+b*.41,ph=T-Math.floor(T),n=Math.floor(T),e=1-Math.pow(1-ph,2.6),rad=.42+.12*((n*7+b*3)%3);for(let i=0;i<NQ;i++){const d=D[i],o=b*NQ+i;s3.setScalar(live?Math.max(1e-4,(1-ph)*(1-ph)*1.25*seg(ph,.0,.16)):1e-4);m4.compose(v.set(BP[b][0]+d.x*e*rad,BP[b][1]+d.y*e*rad-.28*ph*ph,BP[b][2]+d.z*e*rad),q0.identity(),s3);fire.setMatrixAt(o,m4);fire.setColorAt(o,col.set(NEON[(b+n)%5]).multiplyScalar(4.5*(1-ph*.7)*(.15+.85*seg(ph,.02,.2))))}}
      fire.instanceMatrix.needsUpdate=true;fire.instanceColor.needsUpdate=true}}

  await pausa();
  // Asoma: las fotos vuelan de la playa al marco y vuelve un corazón
  {const w=W[4],CW=640,CH=404,cvs=()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;return c},tx=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
    const sky=(g,a)=>{const q=g.createLinearGradient(0,0,0,CH);a.forEach((c,i)=>q.addColorStop(i/(a.length-1),c));g.fillStyle=q;g.fillRect(0,0,CW,CH)},disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    const land=(g,y,a,f,o,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,CH);for(let x=0;x<=CW;x+=6)g.lineTo(x,y+a*Math.sin(x*f+o)+a*.45*Math.sin(x*f*2.1+o*2));g.lineTo(CW,CH);g.fill()};
    const halo=(g,x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=q;g.fillRect(0,0,CW,CH)};
    const PIC=[
      g=>{sky(g,['#5f9cc4','#a9c4cf','#f3cfae']);halo(g,435,125,230,'rgba(255,232,160,.95)');disc(g,435,125,48,'#fff3cf');land(g,265,14,.009,2,'#8b93bd');land(g,300,18,.008,.5,'#4a8b87');land(g,352,12,.011,3,'#1f5550')},
      g=>{sky(g,['#4fb3d9','#a5dcec','#fdf0d2']);halo(g,150,90,190,'rgba(255,250,215,.95)');disc(g,150,90,36,'#fffbe6');g.fillStyle='#2f9dbb';g.fillRect(0,205,CW,CH);g.fillStyle='#63c3d3';g.fillRect(0,262,CW,CH);g.fillStyle='#fffdf5';for(let i=0;i<9;i++)g.fillRect(40+i*71,222+(i*37)%46,44,4);land(g,318,9,.012,1,'#fff6e2');land(g,328,9,.012,1,'#f0cd8d');g.fillStyle='#fffdf5';g.beginPath();g.moveTo(420,215);g.lineTo(420,120);g.lineTo(482,212);g.fill();g.fillStyle='#d1573f';g.beginPath();g.moveTo(410,215);g.lineTo(410,140);g.lineTo(368,212);g.fill();g.beginPath();g.moveTo(360,221);g.lineTo(492,221);g.lineTo(470,242);g.lineTo(382,242);g.fill()},
      g=>{sky(g,['#3f4f94','#c47ba0','#ffc38a']);disc(g,330,196,50,'#fff0c4');const mt=(x,y,s,c,n)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-s,CH);g.lineTo(x,y);g.lineTo(x+s,CH);g.fill();if(n){const k=.26,H=CH-y;g.fillStyle='#fff4ee';g.beginPath();g.moveTo(x,y);g.lineTo(x+s*k,y+H*k);g.lineTo(x+s*k*.4,y+H*k*.8);g.lineTo(x,y+H*k*1.2);g.lineTo(x-s*k*.45,y+H*k*.8);g.lineTo(x-s*k,y+H*k);g.fill()}};mt(180,95,270,'#6a5f9c',1);mt(500,125,250,'#54508c',1);mt(330,240,230,'#3b3f78',0);land(g,352,10,.013,1,'#232a56')},
      g=>{sky(g,['#ffd9a0','#ffb59c']);halo(g,320,170,300,'rgba(255,250,225,.9)');g.lineCap='round';g.strokeStyle='#6d8234';g.lineWidth=11;g.beginPath();g.moveTo(322,190);g.quadraticCurveTo(326,92,398,48);g.stroke();g.fillStyle='#6fa04a';g.beginPath();g.moveTo(396,50);g.quadraticCurveTo(450,0,520,54);g.quadraticCurveTo(452,92,396,50);g.fill();const q=g.createRadialGradient(270,215,10,320,265,130);q.addColorStop(0,'#f0465c');q.addColorStop(1,'#8f0f24');g.fillStyle=q;g.beginPath();g.ellipse(320,268,122,112,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(262,222,26,15,-.6,0,7);g.fill();for(const x of[284,360])disc(g,x,262,10,'#2b0610');g.strokeStyle='#2b0610';g.lineWidth=8;g.beginPath();g.arc(322,276,30,.35,2.8);g.stroke()}];
    const pics=PIC.map(f=>{const c=cvs();f(c.getContext('2d'));return c}),live=cvs(),lt=tx(live),lg=live.getContext('2d');
    const screen=new THREE.Mesh(new THREE.PlaneGeometry(1.17,.73),phys({map:lt,roughness:.22,clearcoat:.6,clearcoatRoughness:.08,emissive:'#ffffff',emissiveMap:lt,emissiveIntensity:.5}));w.g.add(screen);
    let shown=-1;const show=v=>{v=Math.round(v*24)/24;if(v===shown)return;shown=v;const i=Math.min(3,Math.floor(v)),f=v-i;lg.globalAlpha=1;lg.drawImage(pics[i],0,0);if(f&&i<3){lg.globalAlpha=f;lg.drawImage(pics[i+1],0,0);lg.globalAlpha=1}lg.fillStyle='#fffdf6';lg.shadowColor='rgba(0,0,0,.45)';lg.shadowBlur=10;lg.font='800 54px "Bricolage Grotesque",sans-serif';lg.fillText('18:30',34,CH-34);lg.shadowBlur=0;lt.needsUpdate=true};fontsReady.then(()=>shown=-1);
    const cm=fixed(.1),cards=[1,2,3].map(i=>{const k=new Kit();k.add(tag(.46,.33,.03,.022),'#fffaf2',0,0,0,{even:1});const m=k.mesh(cm),t=tx(pics[i]),f=new THREE.Mesh(new THREE.PlaneGeometry(.41,.26),phys({map:t,roughness:.4,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.22}));f.position.set(0,.01,.0315);m.add(f);w.g.add(m);return m});
    const hs=new THREE.Shape();hs.moveTo(0,-.2);hs.bezierCurveTo(-.36,.02,-.24,.27,-.09,.21);hs.bezierCurveTo(-.03,.19,0,.14,0,.1);hs.bezierCurveTo(0,.14,.03,.19,.09,.21);hs.bezierCurveTo(.24,.27,.36,.02,0,-.2);
    const hg=new THREE.ExtrudeGeometry(hs,{depth:.07,bevelSize:.035,bevelThickness:.035,bevelSegments:6,curveSegments:20}).translate(0,0,-.035),hm=phys({color:'#e84f5c',roughness:.22,clearcoat:1,clearcoatRoughness:.06,emissive:'#e84f5c',emissiveIntensity:.28}),hearts=Array.from({length:9},()=>{const m=new THREE.Mesh(hg,hm);m.castShadow=true;w.g.add(m);return m}),rest=new THREE.Mesh(hg,hm);rest.castShadow=true;w.g.add(rest);
    const ST=[.02,.3,.58],LEN=.27,A=new V3(-1.02,.36,.42),Z=new V3(.5,1.06,-.62),smooth=x=>x*x*(3-2*x);
    w.tick=(t,p)=>{const q=seg(p,2.515,2.7),s=pop(w.u,.5,-.75,.04);screen.position.set(.5,1.06,-.7);screen.scale.setScalar(s);let v=0;
      cards.forEach((c,i)=>{const e=seg(q,ST[i],ST[i]+LEN),k=smooth(e);c.visible=e>0&&e<1;v+=seg(q,ST[i]+LEN*.86,ST[i]+LEN*1.08);c.position.lerpVectors(A,Z,k);c.position.y+=.62*Math.sin(PI*k);c.position.z+=.42*Math.sin(PI*k);c.rotation.set(-.12*Math.sin(PI*k),.5*(1-k)-.15*Math.sin(PI*k),.32*Math.sin(TAU*k));c.scale.setScalar(Math.max(1e-4,mix(.12,1.25,seg(e,0,.3))*mix(1,2.1,seg(e,.55,1))*pop(w.u,-1.16,.34)))});show(v);
      hearts.forEach((m,n)=>{const i=Math.floor(n/3),j=n%3,e=seg(q,ST[i]+LEN*1.0+j*.03,ST[i]+LEN*1.0+j*.03+.24),k=smooth(e);m.visible=e>0&&e<1;m.position.set(mix(.36,-1.14,k)+.05*Math.sin(k*9+j*2),mix(.62,.72,k)+(.55+.13*j)*Math.sin(PI*k),mix(-.1,.36,k)+.12*(j-1));m.rotation.set(0,.4*Math.sin(t*2+n),.25*Math.sin(k*8+j));m.scale.setScalar(Math.max(1e-4,(.34+.1*j)*Math.sin(PI*Math.min(1,k*1.02))**.4))});
      const b=bk(seg(q,ST[0]+LEN+.2,ST[0]+LEN+.3))*pop(w.u,-1.16,.34),beat=1+.09*Math.pow(Math.max(0,Math.sin(t*3.2)),6);rest.visible=b>.01;rest.position.set(-1.14,.86+.025*Math.sin(t*1.4),.34);rest.rotation.y=.25*Math.sin(t*.9)-.05;rest.scale.setScalar(Math.max(1e-4,b*.62*beat))}}

  await pausa();
  // Miette: las mascotas reales, troqueladas en cartón, y el icono de la app
  {const w=W[5],L=new THREE.TextureLoader(),items=[];
    const standee=(src,h,x,z,ry,d)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;w.g.add(g);items.push({g,x,z,d,sway:1});
      const im=new Image();im.onload=()=>{const pad=26,cv=document.createElement('canvas'),W0=cv.width=im.width+pad*2,H0=cv.height=im.height+pad*2,c=cv.getContext('2d');
        const wh=document.createElement('canvas');wh.width=W0;wh.height=H0;const q=wh.getContext('2d');for(let r=6;r<=20;r+=7)for(let a=0;a<36;a++)q.drawImage(im,pad+Math.cos(a*TAU/36)*r,pad+Math.sin(a*TAU/36)*r);q.globalCompositeOperation='source-in';q.fillStyle='#fffaf2';q.fillRect(0,0,W0,H0);
        c.drawImage(wh,0,0);c.drawImage(im,pad,pad);const tx=s=>{const t=new THREE.CanvasTexture(s);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t},tf=tx(cv),tb=tx(wh);
        const geo=new THREE.PlaneGeometry(h*W0/H0,h).translate(0,h/2+.01,0),mf=phys({map:tf,alphaTest:.5,roughness:.6,side:2,emissive:'#fff',emissiveMap:tf,emissiveIntensity:.16}),mb=phys({map:tb,alphaTest:.5,roughness:.8,side:2});
        for(let i=0;i<7;i++){const m=new THREE.Mesh(geo,i?mb:mf);m.position.z=-i*.007;m.castShadow=m.receiveShadow=true;g.add(m)}
        const b=new THREE.Mesh(box(h*.42,.035,.2,.015),phys({color:'#fffaf2',roughness:.5}));b.position.z=-.02;b.castShadow=b.receiveShadow=true;g.add(b)};im.src=src};
    standee('/assets/gustave.webp',1.42,.72,-.2,.05,.05);standee('/assets/miette.webp',1.08,-.35,.22,.16,.02);
    const k=new Kit();k.add(slab(.5,.5,.115,.09,.02,16),'#fffaf2');const tile=k.mesh(fixed(.1)),ic=L.load('/assets/miette-icon.webp');ic.colorSpace=THREE.SRGBColorSpace;ic.anisotropy=8;
    const sg=new THREE.ShapeGeometry(shape(.46,.46,.1),16),sp=sg.attributes.position,su=sg.attributes.uv;for(let i=0;i<sp.count;i++)su.setXY(i,sp.getX(i)/.46+.5,sp.getY(i)/.46+.5);
    const f=new THREE.Mesh(sg,phys({map:ic,roughness:.35,clearcoat:.8,emissive:'#fff',emissiveMap:ic,emissiveIntensity:.15}));f.position.z=.0915;tile.add(f);w.g.add(tile);
    w.tick=t=>{items.forEach(o=>{o.g.scale.setScalar(pop(w.u,o.x,o.z,o.d));o.g.rotation.z=.025*Math.sin(t*1.4+o.x*3)});tile.position.set(-1.38,1.2+.03*Math.sin(t*1.2),.12);tile.rotation.set(0,.06+.12*Math.sin(t*.6),0);tile.scale.setScalar(pop(w.u,-1.38,.12,.05))}}

  function mergeOne(k){return k.geo()}
  function tint(g,c){const h=g.clone(),a=h.attributes.color,q=new THREE.Color(c);for(let i=0;i<a.count;i++)if(a.getX(i)>.99&&a.getY(i)>.99&&a.getZ(i)>.99)a.setXYZ(i,q.r,q.g,q.b);return h}

  /* ───────── Cielo: el muro de apps, las ramas, las nubes y el humo ───────── */
  await pausa();
  const sky=await(async()=>{
    const TILE=.8,PIT=.98,ink='#3b0a14',cream='#fff6ea';
    const poly=(pts,d=.05)=>{const h=new THREE.Shape(pts.map(a=>new V2(...a)));return new THREE.ExtrudeGeometry(h,{depth:d,bevelSize:.014,bevelThickness:.014,bevelSegments:3})};
    const heart=(()=>{const h=new THREE.Shape();h.moveTo(0,-.2);h.bezierCurveTo(-.36,.02,-.24,.27,-.09,.21);h.bezierCurveTo(-.03,.19,0,.14,0,.1);h.bezierCurveTo(0,.14,.03,.19,.09,.21);h.bezierCurveTo(.24,.27,.36,.02,0,-.2);return new THREE.ExtrudeGeometry(h,{depth:.06,bevelSize:.02,bevelThickness:.02,bevelSegments:4,curveSegments:16})})();
    const star=poly(Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,R=i%2?.105:.23;return[Math.cos(a)*R,Math.sin(a)*R]}));
    const SYM=[
      (k,c)=>k.add(heart,c),
      (k,c)=>{k.add(ball(.075),c,-.11,-.13,.04,{s:[1.15,.9,.6]});k.add(ball(.075),c,.13,-.09,.04,{s:[1.15,.9,.6]});k.add(rod([-.04,-.12,.04],[-.04,.15,.04],.02),c);k.add(rod([.2,-.08,.04],[.2,.2,.04],.02),c);k.add(rod([-.04,.16,.04],[.2,.21,.04],.034),c)},
      (k,c)=>{k.add(ball(.125,24),c,0,0,.02,{s:[1,1,.6]});for(let i=0;i<8;i++){const a=i*TAU/8;k.add(rod([Math.cos(a)*.18,Math.sin(a)*.18,.03],[Math.cos(a)*.24,Math.sin(a)*.24,.03],.022),c)}},
      (k,c,b)=>{k.add(tag(.46,.32,.11,.07),c,0,.03);k.add(new THREE.ConeGeometry(.06,.14,16),c,-.1,-.16,.03,{rz:PI+.4,s:[1,1,.6]});for(const x of[-.11,0,.11])k.add(ball(.027),b,x,.03,.075)},
      (k,c)=>k.add(star,c),
      (k,c,b)=>{k.add(slab(.46,.3,.07,.08,.018,10),c,0,-.02);k.add(tag(.16,.08,.03,.07),c,0,.15);k.add(torus(.085,.022),b,0,-.02,.085);k.add(ball(.05),b,0,-.02,.07,{s:[1,1,.6]})},
      (k,c,b)=>{for(const q of[-1,1])k.add(tag(.21,.32,.03,.06),c,q*.11,0,.0,{ry:-q*.22});for(let i=0;i<3;i++)for(const q of[-1,1])k.add(rod([q*.06,.08-i*.075,.075],[q*.16,.08-i*.075,.095],.008,6),b)},
      (k,c)=>{k.add(lathe([[0,-.17],[.1,-.17],[.13,-.14],[.155,.1],[.14,.1],[.12,-.12],[0,-.13]],28),c,-.03,0,.07,{s:[1,1,.55]});k.add(torus(.075,.022,PI,20),c,.13,-.02,.06,{rz:-PI/2});for(const x of[-.09,.03])k.add(tube([[x,.14,.06],[x+.03,.18,.06],[x-.01,.22,.06],[x+.02,.26,.06]],.012,16),c)},
      (k,c,b)=>{k.add(lathe([[0,-.24],[.02,-.2],[.1,-.03],[.145,.07],[.14,.15],[.09,.215],[0,.235]],28),c,0,0,.05,{s:[1,1,.6]});k.add(ball(.055),b,0,.09,.125,{s:[1,1,.5]})},
      (k,c)=>k.add(poly([[.06,.25],[-.15,-.03],[-.02,-.03],[-.07,-.25],[.15,.05],[.02,.05]]),c),
      (k,c)=>[.14,.25,.19,.36].forEach((h,i)=>k.add(tag(.085,h,.03,.06),c,-.18+i*.12,-.18+h/2)),
      (k,c,b)=>{k.add(cyl(.21,.06,.21,.014,36),c,0,0,0,{rx:PI/2});k.add(rod([0,0,.07],[0,.12,.07],.014),b);k.add(rod([0,0,.07],[.085,-.04,.07],.014),b)},
      (k,c,b)=>{k.add(torus(.19,.03,PI*.8,28),c,0,.02,.03,{rz:PI+PI*.1});for(const x of[-.09,.09])k.add(ball(.034),c,x,.11,.04,{s:[1,1.4,.7]})},
      (k,c)=>{k.add(poly([[-.27,-.16],[-.07,.17],[.05,-.01],[.12,.08],[.27,-.16]]),c);k.add(ball(.05),c,.16,.17,.03,{s:[1,1,.6]})},
      (k,c)=>{for(let i=0;i<9;i++)k.add(tag(.1,.1,.03,.06),c,(i%3-1)*.145,(Math.floor(i/3)-1)*.145)},
      (k,c,b)=>{k.add(ball(.13,24),c,0,-.05,.04,{s:[1,1.12,.6]});for(const[x,y]of[[-.16,.08],[-.06,.17],[.06,.17],[.16,.08]])k.add(ball(.05),c,x,y,.04,{s:[1,1.25,.7]})}];
    const PAIR=[['#a5122c','#ffe3d3'],['#f2c25e',ink],['#2f7f79','#fdeecd'],['#fff4e4','#d0342c'],['#ef8f7c','#fff6ea'],['#4a5fa8','#fbd9d4'],['#f08a24','#fff6ea'],['#7fb08a','#fff6ea'],['#c9a5cc',ink],['#fff4e4','#2f7f79'],['#8f1027','#f2c25e'],['#8fb8dc','#fff6ea']];
    const u={uIn:{value:0},uOut:{value:-1},uRad:{value:0},uA0:A0,uT,uGlow:{value:.4},uPulse:{value:-1}};
    const mat=toy(u,false,{key:'sky',ord:'length(aPiv.xy)/5.6',vert:`{float d=length(aPiv.xy);float w=uPulse*7.-d;transformed.z+=uPulse<0.?0.:-.3*exp(-w*w*2.2)*exp(-d*.28)*step(.3,d);transformed.z+=.03*sin(uT*.9+aPiv.x*1.3+aPiv.y*1.9)*step(.3,d);}`});
    const wall=new THREE.Group(),k=new Kit();let n=0;const bend=x=>.035*x*x;
    for(let j=3;j>=-3;j--)for(let i=-3;i<=5;i++){await pausa();if(!i&&!j)continue;if(i===-3&&j<1)continue;
      const x=i*PIT,y=j*PIT,q=(i*5+j*3+60)%PAIR.length,[a,b]=PAIR[q];k.push(x,y,bend(x),-.07*x);k.add(slab(TILE,TILE,.21,.17,.035,10),a);k.push(0,0,.165,0,1,true);SYM[(n++*5+(j+3)*3)%SYM.length](k,b,a);k.pop();k.pop()}
    k.push(0,0,0);k.add(slab(TILE+.06,TILE+.06,.23,.05,.02,16),'#8fc2aa',0,0,-.03);k.pop();
    await pausa();
    const tiles=k.mesh(mat);tiles.castShadow=!lite;wall.add(tiles);
    // La ficha de Cerise: lisa, para que la cereza haga de dibujo
    const icon=new THREE.Mesh(slab(TILE,TILE,.21,.17,.035,20),phys({color:cream,roughness:.32,clearcoat:.8,clearcoatRoughness:.12}));icon.castShadow=icon.receiveShadow=true;wall.add(icon);
    await pausa();
    // Ramas que crecen desde la ficha
    const bark=phys({color:'#7a4a2c',roughness:.6}),br=[],leaves=[],flowers=[],fruits=[];
    [[.42,3.4,.35],[.98,3.0,-.3],[2.2,2.9,.42],[3.3,2.3,-.5],[4.55,2.5,.4],[5.6,3.2,-.4],[.0,4.3,-.35]].forEach(([a,L,w],bi)=>{
      const pts=Array.from({length:9},(_,i)=>{const e=i/8,R=.08+(L+.2)*e,A=a+w*Math.sin(e*3.4)*(.35+.65*e),x=Math.cos(A)*R,y=Math.sin(A)*R;return new V3(x,y,bend(x)+mix(.12,.24,cl(e*3))+.09*Math.sin(e*7+bi)*cl(e*3)+.1*e)});
      const c=new THREE.CatmullRomCurve3(pts),N=110,g=new THREE.TubeGeometry(c,N,.04,8),p=g.attributes.position,v=new V3(),o=new V3();
      for(let i=0;i<=N;i++){c.getPointAt(i/N,o);const f=mix(1,.22,Math.pow(i/N,.8))*(1+.12*Math.sin(i*.9));for(let q=0;q<=8;q++){const m=i*9+q;v.fromBufferAttribute(p,m).sub(o).multiplyScalar(f).add(o);p.setXYZ(m,v.x,v.y,v.z)}}g.computeVertexNormals();
      const m=new THREE.Mesh(g,bark);m.castShadow=true;m.frustumCulled=false;wall.add(m);br.push({g,n:g.index.count,N});
      for(let i=2;i<Math.round(L*7);i++){const e=i/(L*7),q=c.getPointAt(e),t=c.getTangentAt(e),s=i%2?1:-1,A=Math.atan2(t.y,t.x)+s*(.75+rnd()*.4),sz=.24*mix(1.1,.7,e)*(.8+rnd()*.4);leaves.push({p:q,q:new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd()-.5)*.8,-.35-rnd()*.4,A,'ZYX')),e,s:sz});
        if(i%6===3&&e>.2)flowers.push({p:q.clone().add(new V3((rnd()-.5)*.14,(rnd()-.5)*.14,.08)),q:new THREE.Quaternion().setFromEuler(new THREE.Euler((rnd()-.5)*.6,(rnd()-.5)*.6,rnd()*6)),e,s:.85+rnd()*.4});
        if(i%7===5&&e>.25&&e<.95)fruits.push({p:q.clone().add(new V3(0,0,.05)),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,(rnd()-.5)*.3)),e,s:.9+rnd()*.3})}});
    await pausa();
    const inst=(g,m,L)=>{const o=new THREE.InstancedMesh(g,m,L.length);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;wall.add(o);return o};
    const lg=new THREE.PlaneGeometry(1,1,14,6),lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const a=lp.getX(i)+.5,w=lp.getY(i)*2,wd=.3*Math.pow(Math.sin(PI*Math.pow(a,.8)),.85);lp.setXYZ(i,a,w*wd,.2*Math.abs(w)*wd+.22*Math.sin(a*2.6)-.12*a)}lg.computeVertexNormals();
    await pausa();
    const lm=inst(lg,phys({color:'#5f9a3f',roughness:.42,clearcoat:.4,side:2}),leaves);leaves.forEach((_,i)=>lm.setColorAt(i,new THREE.Color(pick(['#ffffff','#d9f0b0','#c4e6a0','#f2ffd0']))));
    await pausa();
    const fk=new Kit();for(let i=0;i<5;i++){const a=i*TAU/5;fk.add(ball(.05,12),'#ffd3dc',Math.cos(a)*.062,Math.sin(a)*.062,0,{s:[1,1,.38],even:1})}fk.add(ball(.026,10),'#f2b53c',0,0,.016,{even:1});const fm=inst(mergeOne(fk),phys({vertexColors:true,roughness:.5}),flowers);
    const ck=new Kit();for(const q of[-1,1]){ck.add(ball(.078,18),'#b0122c',q*.075,-.27-(q>0?.03:0),.03,{even:1});ck.add(tube([[0,0,0],[q*.03,-.1,.02],[q*.07,-.2-(q>0?.03:0),.03]],.008,10,6),'#6d8234',0,0,0,{even:1})}const cm=inst(mergeOne(ck),phys({vertexColors:true,roughness:.22,clearcoat:1,clearcoatRoughness:.06}),fruits);
    const m4=new M4(),s3=new V3(),q4=new THREE.Quaternion(),e4=new THREE.Euler();
    await pausa();
    // Nubes
    const softG=det=>{const g=new THREE.IcosahedronGeometry(1,det);g.deleteAttribute('uv');g.deleteAttribute('normal');const h=mergeVertices(g,1e-4),p=h.attributes.position,v=new V3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(1+.035*Math.sin(v.x*5+1)*Math.sin(v.y*5.5)*Math.sin(v.z*5+2));p.setXYZ(i,v.x,v.y,v.z)}h.computeVertexNormals();return h},soft=softG(lite?3:6);
    const cp=new Kit();[[0,0,0,1],[.95,-.16,.1,.72],[-.95,-.2,0,.76],[.25,.42,-.1,.7],[-.45,.28,.25,.6],[1.55,-.32,0,.42],[-1.5,-.36,.1,.46],[.62,.1,.45,.55],[-.7,-.08,.5,.5],[.1,-.3,.6,.55],[-.02,.66,-.1,.5]].forEach(([x,y,z,q],i)=>cp.add(soft,'#ffffff',x,y,z,{s:[q,q*.86,q*.9],even:1}));
    await pausa();
    const cg=mergeOne(cp);cg.deleteAttribute('color');const CL=[];
    for(let i=0;i<30;i++){const y=mix(8,15.5,i/29),sd=i%2?1:-1,front=i%5===0;CL.push([7+sd*mix(front?3.4:2.2,8.5,rnd()),y,front?mix(4.5,6.5,rnd()):mix(-7,1.5,rnd()),mix(.45,1.15,rnd())])}
    for(let i=0;i<16;i++)CL.push([1.5+i*.9+rnd()*.5,16.1+rnd()*.7,mix(-3.4,.3,rnd()),mix(.6,1.1,rnd())]);for(let i=0;i<5;i++)CL.push([-2+rnd()*3,18.5+i*1.1,-7-rnd()*3,.8+rnd()*.6]);
    const clouds=new THREE.InstancedMesh(cg,phys({color:'#ffffff',roughness:.9,emissive:'#fff3ea',emissiveIntensity:.3}),CL.length);clouds.frustumCulled=false;clouds.castShadow=false;
    await pausa();
    // Humo del despegue
    const NP=120,puffs=new THREE.InstancedMesh(softG(lite?3:4),phys({color:'#fff8f0',roughness:.9,emissive:'#ffe9dc',emissiveIntensity:.26}),NP);puffs.castShadow=true;puffs.frustumCulled=false;
    const PF=Array.from({length:NP},(_,i)=>({b:i/NP,a:rnd()*TAU,v:.4+rnd(),r:.7+rnd()*.7,w:rnd()*6}));
    await pausa();
    // Llama
    const flame=new THREE.Group(),fg=lathe([[0,0],[.13,-.02],[.2,-.14],[.19,-.3],[.11,-.62],[.04,-.86],[0,-.95]],28);
    const f1=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:new THREE.Color('#ff5a1f').multiplyScalar(2)})),f2=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:new THREE.Color('#ffd45a').multiplyScalar(2.6)}));f2.scale.set(.58,.6,.58);f2.position.z=.09;flame.add(f1,f2);
    return{wall,icon,clouds,puffs,flame,u,
      tick(t,o){
        wall.visible=o.wall>0;u.uIn.value=o.wall*1.4;u.uPulse.value=o.pulse;
        if(wall.visible){const G=o.grow;br.forEach((b,i)=>b.g.setDrawRange(0,Math.floor(b.N*cl(G*1.15-i*.02))*48));
          const put=(m,L,w,sway)=>{m.visible=G>.01;L.forEach((l,i)=>{const s=bk(seg(G*1.15,l.e*.86+w,l.e*.86+w+.13))*l.s;q4.copy(l.q);if(sway)q4.multiply(new THREE.Quaternion().setFromEuler(e4.set(0,.12*Math.sin(t*1.3+i),.07*Math.sin(t*1.1+i*2))));m4.compose(l.p,q4,s3.setScalar(Math.max(1e-4,s)));m.setMatrixAt(i,m4)});m.instanceMatrix.needsUpdate=true};
          put(lm,leaves,0,1);put(fm,flowers,.08,1);put(cm,fruits,.12,1)}
        clouds.visible=o.sky;if(o.sky){let n=0;CL.forEach(([x,y,z,s],i)=>{if(Math.abs(y-o.eye)>(z>3?4.4:6.8)*o.span)return;m4.compose(new V3(x+.25*Math.sin(t*.12+i),y+.05*Math.sin(t*.5+i),z),q4.setFromEuler(e4.set(0,Math.sin(i*7)*.5,0)),s3.set(s,s,s));clouds.setMatrixAt(n++,m4)});clouds.count=n;clouds.instanceMatrix.needsUpdate=true}
        puffs.visible=o.smoke>0&&o.smoke<2.2;if(puffs.visible){PF.forEach((f,i)=>{const a=o.smoke-f.b*1.05,g=cl(a/.5);let s=0;const B=o.exhaust(f.b);if(a>0){s=f.r*(.12+.5*Math.pow(g,.6))*(1-cl((a-.55)/.75));const low=cl(1-(B.y-.6)/2.2),R=mix(.1+.2*f.v,.2,low)+f.v*(mix(.55,2.4,low))*(1-Math.exp(-a*3));s3.set(B.x+Math.cos(f.a)*R,Math.max(.12+s*.5,B.y-(1-low)*a*1.2+low*.35*a*f.v),B.z+Math.sin(f.a)*R*.8)}else s3.set(0,-9,0);m4.compose(s3,q4.setFromEuler(e4.set(f.w+a*2,f.w,0)),new V3().setScalar(Math.max(1e-4,s)));puffs.setMatrixAt(i,m4)});puffs.instanceMatrix.needsUpdate=true}
        flame.visible=o.flame>.01;if(flame.visible){const j=1+.12*Math.sin(t*31)+.08*Math.sin(t*47);flame.scale.set(o.flame*(1+.05*Math.sin(t*39)),o.flame*j,o.flame)}
      }}})();

  // Suelo líquido
  const gu={uT,uA:{value:0},uB:{value:0},uW:{value:0},uRad:{value:0},uA0:A0,uHit:{value:-1}};
  const pg=new THREE.PlaneGeometry(FW-.05,FH-.05,70,130),pp=pg.attributes.position,hx=(FW-.05)/2,hy=(FH-.05)/2,rr=FR-.025;
  for(let i=0;i<pp.count;i++){let x=pp.getX(i),y=pp.getY(i);const cx=hx-rr,cy=hy-rr,dx=Math.abs(x)-cx,dy=Math.abs(y)-cy;if(dx>0&&dy>0){const m=Math.max(dx,dy),d=Math.hypot(dx,dy),k=m/d;x=Math.sign(x)*(cx+dx*k);y=Math.sign(y)*(cy+dy*k);pp.setXY(i,x,y)}}
  const ground=new THREE.Mesh(pg,patch(phys({color:'#ffffff',roughness:.42,clearcoat:.45,clearcoatRoughness:.2}),{uniforms:gu,
    vpars:`float wv(vec2 p){float h=uHit;if(h<0.)return 0.;float d=length(p);float f=h*2.6;return sin(d*13.-h*24.)*.075*exp(-h*2.2)*smoothstep(f,f-.4,d)*exp(-d*.55)*smoothstep(0.,.02,h);}`,
    vnorm:`{float e=.012;vec2 p=position.xy;float a=wv(p);objectNormal=normalize(vec3(a-wv(p+vec2(e,0.)),a-wv(p+vec2(0.,e)),e));}`,
    vert:`transformed.z+=wv(position.xy)*smoothstep(0.,.18,min(${hx.toFixed(3)}-abs(position.x),${hy.toFixed(3)}-abs(position.y)));`,
    pars:POP+GROUND,
    color:`vec2 gp=vec2(vO.y,vO.x);float od=ordw(gp,uA0,uRad)+.03*(fbm(vec3(gp*4.,1.))-.5);float sw=smoothstep(od,od+.012,uW);diffuseColor.rgb=mix(pat(uA,gp),pat(uB,gp),sw);`}));
  ground.position.z=.0325;ground.receiveShadow=true;ground.frustumCulled=false;phone.add(ground);

  return{W,root,ground,gu,A0,uT,sky,tick(t,p){uT.value=t;W.forEach((w,i)=>{const u=w.u;w.g.visible=u.uIn.value>.0001&&u.uOut.value<1.08;w.p=p;if(w.g.visible)w.tick(t,p)})}};
}

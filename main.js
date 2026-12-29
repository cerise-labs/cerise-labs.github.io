import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { createWorlds, slab, shape, ROUTE } from './mundos.js?v=4';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

/* ───────── Textos ───────── */
const T = {
  es:{cta:'Cuéntanos tu idea',h1:'Apps pequeñas, ideas dulces.',p1:'Cerise Labs diseña y desarrolla apps a medida para iPhone y Android.',hint:'Sigue la cereza',h2:'Todo empieza con un café.',p2:'Cuéntanos tu idea y lo que de verdad importa. Gratis y sin compromiso.',h3:'Luego, un trazo.',p3:'Cerise Labs dibuja las pantallas contigo y te da un precio claro, sin sorpresas.',h4:'Y el papel cobra vida.',p4:'Ves tu app en tu propio móvil desde muy pronto, y la ajustamos sobre la marcha.',h5:'¿Y dentro? Lo que quieras.',p5:'Una app puede ser muchos mundos. Aquí van unos ejemplos.',h6:'Tu tienda, en el bolsillo.',p6:'Apps a medida para tu tienda, tu café o tu marca: fáciles de usar y agradables de abrir.',h7:'Tu barrio, en un mapa.',p7:'Mapas propios, rutas a pie y un aviso discreto al pasar cerca de un lugar que importa.',h8:'Un museo que habla tu idioma.',p8:'Apps para turistas y público internacional, en todos los idiomas que necesites.',h9:'Tu evento, siempre a mano.',p9:'El programa, el plano y los avisos de tu festival, en el móvil de cada asistente.',h10:'París, miga a miga.',p10:'Los panes y pasteles premiados de París, reunidos en un mapa. En 8 idiomas y con dos mascotas que abren el apetito.',see:'Ver Paris Bakery Map',h11:'Lista para despegar.',p11:'Fichas, capturas, formularios de privacidad y revisión: Cerise Labs lleva tu app hasta la App Store y Google Play.',h12:'Y la cuidamos para que crezca.',p12:'Móviles nuevos, versiones nuevas del sistema, ideas nuevas: tu app sigue funcionando y creciendo.',h13:'¿Y la tuya?',p13:'El próximo café es contigo. La primera charla es gratis y sin compromiso, y solemos responder en menos de dos días.',foot:'© 2026 Cerise Labs · Hecho con paciencia, café y cerezas.',by:'Una app de Cerise Labs',hA:'Estás lejos. Tu foto, no.',pA:'Haces una foto y aparece en el marco de quienes más quieres. No tienen que tocar nada. Y si les encanta, te vuelve un corazón.',copy:'o escríbenos a',copied:'Copiado',subject:'Proyecto de app',title:'Desarrollo de apps a medida para iPhone y Android | Cerise Labs',serv:'Servicios'},
  en:{cta:'Tell us your idea',h1:'Small apps, sweet ideas.',p1:'Cerise Labs designs and builds custom iPhone and Android apps.',hint:'Follow the cherry',h2:'It all starts with a coffee.',p2:'Tell us your idea and what really matters. Free and without commitment.',h3:'Then, a line.',p3:'Cerise Labs draws the screens with you and gives you a clear price, with no surprises.',h4:'And paper comes to life.',p4:'You see your app on your own phone very early, and we adjust as we go.',h5:'And inside? Anything you like.',p5:'An app can be many worlds. Here are a few examples.',h6:'Your shop, in a pocket.',p6:'Custom apps for your shop, your café or your brand: easy to use and a pleasure to open.',h7:'Your neighbourhood, on a map.',p7:'Custom maps, walking routes and a gentle alert when someone passes a place that matters.',h8:'A museum that speaks your language.',p8:'Apps for tourists and international visitors, in every language you need.',h9:'Your event, always at hand.',p9:'The programme, the map and the alerts for your festival, on every visitor’s phone.',h10:'Paris, crumb by crumb.',p10:'The award-winning breads and pastries of Paris, all on one map. In 8 languages, with two mascots that make you hungry.',see:'See Paris Bakery Map',h11:'Ready for lift-off.',p11:'Store listings, screenshots, privacy forms and review: Cerise Labs takes your app all the way to the App Store and Google Play.',h12:'And we help it keep growing.',p12:'New phones, new system versions, new ideas: your app keeps working and keeps growing.',h13:'And yours?',p13:'The next coffee is with you. The first chat is free, with no commitment, and we usually answer within two days.',foot:'© 2026 Cerise Labs · Made with patience, coffee and cherries.',by:'An app by Cerise Labs',hA:'You’re far away. Your photo isn’t.',pA:'Take a photo and it appears in the frame of the people you love most. They don’t have to touch a thing. And if they love it, a heart comes back to you.',copy:'or write to us at',copied:'Copied',subject:'App project',title:'Custom iPhone and Android app development | Cerise Labs',serv:'Services'},
  fr:{cta:'Parlez-nous de votre idée',h1:'Des petites apps, des idées gourmandes.',p1:'Cerise Labs conçoit et développe des apps iPhone et Android sur mesure.',hint:'Suivez la cerise',h2:'Tout commence par un café.',p2:'Racontez-nous votre idée et ce qui compte vraiment. Gratuit et sans engagement.',h3:'Puis, un trait.',p3:'Cerise Labs dessine les écrans avec vous et vous donne un prix clair, sans surprise.',h4:'Et le papier prend vie.',p4:'Vous voyez votre app sur votre téléphone très tôt, et nous ajustons au fur et à mesure.',h5:'Et dedans ? Tout ce que vous voulez.',p5:'Une app peut être plusieurs mondes. En voici quelques exemples.',h6:'Votre boutique, dans la poche.',p6:'Des apps sur mesure pour votre boutique, votre café ou votre marque : simples à utiliser, agréables à ouvrir.',h7:'Votre quartier, sur une carte.',p7:'Des cartes à votre image, des balades à pied et une alerte discrète près des lieux qui comptent.',h8:'Un musée qui parle votre langue.',p8:'Des apps pour les touristes et le public international, dans toutes les langues qu’il vous faut.',h9:'Votre événement, à portée de main.',p9:'Le programme, le plan et les alertes de votre festival, sur le téléphone de chaque visiteur.',h10:'Paris, miette par miette.',p10:'Les pains et pâtisseries primés de Paris, réunis sur une carte. En 8 langues, avec deux mascottes qui mettent en appétit.',see:'Voir Paris Bakery Map',h11:'Prête à décoller.',p11:'Fiches, captures d’écran, formulaires de confidentialité et validation : Cerise Labs emmène votre app jusqu’à l’App Store et Google Play.',h12:'Et nous en prenons soin.',p12:'Nouveaux téléphones, nouvelles versions du système, nouvelles idées : votre app continue de fonctionner et de grandir.',h13:'Et la vôtre ?',p13:'Le prochain café est avec vous. Le premier échange est gratuit et sans engagement, et nous répondons en général sous deux jours.',foot:'© 2026 Cerise Labs · Fait avec patience, café et cerises.',by:'Une app de Cerise Labs',hA:'Vous êtes loin. Pas votre photo.',pA:'Vous prenez une photo et elle apparaît dans le cadre de ceux que vous aimez. Ils n’ont rien à toucher. Et si elle leur plaît, un cœur vous revient.',copy:'ou écrivez-nous à',copied:'Copié',subject:'Projet d’app',title:'Création d’apps mobiles sur mesure iPhone et Android | Cerise Labs',serv:'Services'}
};
const HOME={en:'/',es:'/es/',fr:'/fr/'},SERV={en:'/services/',es:'/es/servicios/',fr:'/fr/services/'}; // cada idioma tiene su dirección (las genera seo.py)
function setLang(l){
  document.documentElement.lang=l;
  document.querySelectorAll('a[href^="mailto:"]').forEach(a=>a.href='mailto:hello@ceriselabs.app?subject='+encodeURIComponent(T[l].subject));
  document.title=T[l].title;document.querySelectorAll('[data-serv]').forEach(a=>a.href=SERV[l]);document.querySelectorAll('[data-app]').forEach(a=>a.href='https://parisbakerymap.com'+HOME[l]);
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T[l][e.dataset.t]);
  document.querySelectorAll('[data-lang]').forEach(b=>b.dataset.lang===l?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  try{localStorage.setItem('lang',l)}catch{}
}
let saved;try{saved=localStorage.getItem('lang')}catch{}
const own=location.pathname.match(/^\/(es|fr)\//)?.[1];
setLang(own?own:T[saved]?saved:T[navigator.language.slice(0,2)]?navigator.language.slice(0,2):'en');
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();setLang(b.dataset.lang);history.replaceState(null,'',HOME[b.dataset.lang]+location.search)});

/* Copiar la dirección, para quien no tiene el correo configurado */
{const b=document.getElementById('copy'),s=b.querySelector('span'),a=b.querySelector('b');let w;
b.onclick=async()=>{
  try{await navigator.clipboard.writeText(a.textContent)}
  catch{const r=document.createRange();r.selectNodeContents(a);const g=getSelection();g.removeAllRanges();g.addRange(r);return} // si el navegador no deja copiar, queda seleccionada
  s.textContent=T[document.documentElement.lang].copied;clearTimeout(w);w=setTimeout(()=>s.textContent=T[document.documentElement.lang].copy,2200)}}

/* ───────── Utilidades ───────── */
const {Vector3:V3,Vector2:V2}=THREE;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
const seg=(p,a,b)=>cl((p-a)/(b-a));
const ss=t=>t*t*(3-2*t);
const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const back=t=>{const c=1.4;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
let _s=7;const rnd=()=>{_s=(_s*16807)%2147483647;return _s/2147483647};
const col=h=>new THREE.Color(h);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEV0=/^(127\.0\.0\.1|localhost)$/.test(location.hostname);
const Q=new URLSearchParams(location.search);
const LITE=matchMedia('(pointer:coarse)').matches||innerWidth<800||Q.has('ligera'); // móviles y tabletas: misma escena, menos trabajo

const canvas=document.getElementById('stage');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}
catch(e){document.body.classList.add('nogl');throw e}
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.toneMapping=THREE.NoToneMapping;
const scene=new THREE.Scene();
const BG=col('#f7ab94');
scene.background=BG;scene.fog=new THREE.Fog(BG,16,42);
const camera=new THREE.PerspectiveCamera(30,1,.1,80);

/* ───────── Ruido compartido ───────── */
const NOISE=`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
${LITE?'float fbm(vec3 p){return .66*n3(p)+.31*n3(p*2.03+7.1);}':'float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}'}
float speck(vec3 p,float k){vec3 i=floor(p-.5);float m=0.;for(int x=0;x<=1;x++)for(int y=0;y<=1;y++)for(int z=0;z<=1;z++){vec3 c=i+vec3(x,y,z);float r=h31(c+3.7);if(r>k){vec3 o=vec3(h31(c+11.),h31(c+23.),h31(c+37.));float d=length(p-c-o);float s=.12+.3*h31(c+51.);m=max(m,1.-smoothstep(s*.7,s,d));}}return m;}`;
/* Inyecta GLSL en un material físico: color, rugosidad, relieve y emisión a partir de la posición local */
function patch(mat,{uniforms={},pars='',color='',rough='',normal='',emis='',vpars='',vert='',vnorm=''}){
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms);
    const U=Object.entries(uniforms).map(([k,u])=>`uniform ${u.value.isTexture?'sampler2D':u.value.isVector2?'vec2':u.value.isColor?'vec3':'float'} ${k};`).join('\n');
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;varying vec2 vQ;\n${U}\n${vpars}`)
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\n${vnorm}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\nvO=position;vQ=uv;\n${vert}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;varying vec2 vQ;\n${U}\n${NOISE}\n${pars}
      vec3 bump(vec3 N,float h,float k){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);vec3 r1=cross(dy,N),r2=cross(N,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-k*g);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\n${color}`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n${rough}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n${normal}`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n${emis}`);
  };
  mat.customProgramCacheKey=()=>color+rough+normal+emis+vert+vnorm;
  return mat;
}
const phys=o=>new THREE.MeshPhysicalMaterial(o);
const mesh=(g,m,cast=true,recv=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=recv;return o};

/* ───────── Luz: ventana de mañana ───────── */
{
  const env=new THREE.Scene();env.background=col('#c98672').multiplyScalar(.5);
  const box=(c,i,p,s)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...s),new THREE.MeshBasicMaterial({color:col(c).multiplyScalar(i)}));m.position.set(...p);m.lookAt(0,0,0);env.add(m)};
  box('#fff1dc',15,[-7,6,-3],[2.3,4.6,.1]);box('#fff1dc',15,[-5.2,6,-5.4],[2.3,4.6,.1]);
  box('#ffd9c4',3,[8,4,5],[5,5,.1]);box('#ffe9d9',2.2,[0,10,2],[9,6,.1]);box('#ff9f86',1.6,[2,2,-10],[14,4,.1]);
  const pm=new THREE.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(env,.02).texture;scene.environmentIntensity=.78;
}
let goboT;
const goboC=document.createElement('canvas');
function gobo(white=0){
  // Lienzo pequeño a propósito: al ampliarse deja la penumbra suave de una ventana real
  const c=goboC;c.width=c.height=112;const g=c.getContext('2d');
  g.fillStyle='#565050';g.fillRect(0,0,112,112);g.fillStyle='#fff';
  g.save();g.translate(56,56);g.rotate(.16);
  for(const x of[-41,1.5])for(const y of[-45,-13,19])g.fillRect(x,y,39,28.5);
  g.restore();
  g.fillStyle='rgba(74,62,62,.8)';
  for(let i=0;i<15;i++){const a=.35+i*.085,r=20+i*5.2;g.save();g.translate(112-Math.cos(a)*r,2+Math.sin(a)*r*.8);g.rotate(a*2.2+(i%2?1.1:-.5));g.beginPath();g.ellipse(0,0,8.5,3.1,0,0,7);g.fill();g.restore()}
  if(white){g.fillStyle=`rgba(255,255,255,${white})`;g.fillRect(0,0,112,112)}
  if(white||goboT){goboT.needsUpdate=true;return goboT}
  const t=goboT=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t;
}
const sun=new THREE.SpotLight('#ffe2bf',4.6,0,.47,.6,0);
sun.position.set(-9,12.5,-6.5);sun.target.position.set(2.6,0,.8);sun.map=gobo();
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.near=6;sun.shadow.camera.far=30;sun.shadow.bias=-.0006;sun.shadow.normalBias=.045;sun.shadow.radius=3.2;
scene.add(sun,sun.target);
const rim=new THREE.DirectionalLight('#ffb59c',.55);rim.position.set(7,4,-8);scene.add(rim);
const fill=new THREE.HemisphereLight('#ffe9d8','#d98a74',.95);scene.add(fill);

/* ───────── Mesa ───────── */
const tu={tA:{value:col('#e08f7b')},tB:{value:col('#e08f7b')},tR:{value:0},tO:{value:new V2(7,1.9)},tK:{value:0},tBG:{value:BG}};
const table=mesh(new THREE.PlaneGeometry(120,120).rotateX(-Math.PI/2),patch(phys({color:'#e08f7b',roughness:.62,clearcoat:LITE?0:.12,clearcoatRoughness:.5}),{
  uniforms:tu,color:`float td=length(vO.xz-tO)+.7*(fbm(vec3(vO.xz*.9,7.))-.5);diffuseColor.rgb=mix(tB,tA,smoothstep(tR-.12,tR,td));diffuseColor.rgb+=.16*exp(-pow((td-tR+.1)/.22,2.))*step(.05,tR);float fa=tK*smoothstep(3.,12.,length(vO.xz-tO));diffuseColor.rgb*=1.-fa;float tt=fbm(vec3(vO.xz*.55,1.));float tf=fbm(vec3(vO.xz*7.,3.));diffuseColor.rgb*=.9+.2*tt+.07*(tf-.5);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.25+.03,speck(vec3(vO.xz*9.,.5),.93)*.6);`,
  emis:`totalEmissiveRadiance+=tBG*fa;`,
  rough:LITE?'':`roughnessFactor=clamp(roughnessFactor+.22*(fbm(vec3(vO.xz*3.,9.))-.5),.1,1.);`,
  normal:`normal=bump(normal,fbm(vec3(vO.xz*11.,2.)),.012);`}),false);
table.material.envMap=scene.environment;table.material.envMapIntensity=.78;scene.add(table);
/* Sombra de contacto: oscurece donde un objeto toca la mesa */
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(60,8,12,.95)');r.addColorStop(.45,'rgba(60,8,12,.55)');r.addColorStop(1,'rgba(60,8,12,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
function blob(x,z,sx,sz,o=.6,y=.004){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,opacity:o,depthWrite:false}));m.position.set(x,y,z);m.scale.set(sx,1,sz);m.renderOrder=1;scene.add(m);return m}

/* ───────── Taza y plato ───────── */
const mkGlaze=c=>patch(phys({color:c,roughness:.3,clearcoat:.75,clearcoatRoughness:.14,side:THREE.DoubleSide}),{
  color:`float sp=speck(vO*13.,.86);float s2=speck(vO*27.+4.,.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.13,.07),max(sp*.72,s2*.5));
   diffuseColor.rgb*=.95+.1*fbm(vO*3.);float rim=smoothstep(1.375,1.43,vO.y+.02*n3(vO*9.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.12,.05),rim*.85);`,
  normal:`normal=bump(normal,fbm(vO*vec3(3.,16.,3.)),.012);`});
const glaze=mkGlaze('#f6ead8');
const cup=new THREE.Group();scene.add(cup);
const H=1.42,cupR=y=>.47+.56*Math.pow(cl(y/H,.0001),.52);
{
  const pts=[],W=.075;
  pts.push(new V2(0,.12));
  for(let i=0;i<=26;i++){const y=mix(.12,H-.03,i/26);pts.push(new V2(cupR(y)-W-.12*Math.pow(1-i/26,8),y))}
  for(let i=1;i<=8;i++){const a=Math.PI*i/9;pts.push(new V2(cupR(H)-W/2-Math.cos(a)*W/2,H-.03+Math.sin(a)*W*.55))}
  for(let i=26;i>=0;i--){const y=mix(.09,H-.03,i/26);pts.push(new V2(cupR(y),y))}
  pts.push(new V2(.5,.05),new V2(.49,.0),new V2(.42,0),new V2(.4,.05),new V2(0,.05));
  const body=mesh(new THREE.LatheGeometry(pts,128),glaze);cup.add(body);
  const curve=new THREE.CatmullRomCurve3([[.9,1.12],[1.18,1.2],[1.42,1.04],[1.44,.78],[1.2,.52],[.79,.4]].map(([x,y])=>new V3(x,y,0)));
  const hg=new THREE.TubeGeometry(curve,80,.088,20);const hp=hg.attributes.position;
  for(let i=0;i<hp.count;i++)hp.setZ(i,hp.getZ(i)*1.55);hg.computeVertexNormals();
  const handle=mesh(hg,glaze);handle.rotation.y=Math.PI*1.16;cup.add(handle);
  const sp=[[0,.07],[.55,.07],[.62,.1],[1.1,.13],[1.56,.24],[1.6,.27],[1.62,.25],[1.58,.2],[1.12,.06],[.8,.0],[.7,0],[.66,.03],[0,.03]].map(a=>new V2(...a));
  const sg=new THREE.LatheGeometry(new THREE.SplineCurve(sp).getPoints(110),128);
  scene.add(mesh(sg,glaze));cup.position.y=.075;cup.userData={body:body.geometry,handle:hg,saucer:sg};
  blob(.12,.1,4.1,4.1,.62);blob(0,0,1.5,1.5,.4,.155);
}
const LEVEL=.075+1.2,COFR=cupR(1.2)-.072;

/* ───────── Café: ondas, crema y dibujo ───────── */
const cu={uT:{value:0},uHit:{value:-1},uHit2:{value:-1},uArt:{value:0},uSwirl:{value:0}};
const mkCoffee=cu=>patch(phys({color:'#1c0803',roughness:.13,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.15}),{uniforms:cu,
  vpars:`float wv(vec2 p,float h){if(h<0.)return 0.;float d=length(p);float f=h*3.4;return sin(d*17.-h*26.)*.05*exp(-h*2.6)*smoothstep(f,f-.35,d)*(1.-.35*d);}
   float ht(vec2 p){return wv(p,uHit)+wv(p,uHit2)+.0035*sin(p.x*7.+uT*1.1)*sin(p.y*6.-uT*.9)-(uHit>=0.?.22*exp(-dot(p,p)*9.)*exp(-uHit*7.):0.);}`,
  vnorm:`{vec2 p=position.xz;float e=.012;float h0=ht(p);objectNormal=normalize(vec3(h0-ht(p+vec2(e,0.)),e,h0-ht(p+vec2(0.,e))));}`,
  vert:`transformed.y+=ht(position.xz);`,
  pars:`float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
   float milk;float art(vec2 p){float a=uSwirl*2.6*exp(-dot(p,p)*1.6);p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;p+=.035*(vec2(fbm(vec3(p*5.,1.)),fbm(vec3(p*5.,8.)))-.5)*(1.+uSwirl*6.);
    float ph=rr(p,vec2(.3,.54),.09);float s=1.-smoothstep(-.012,.012,ph);
    float inn=1.-smoothstep(-.012,.012,rr(p,vec2(.25,.485),.055));s-=inn;
    s+=1.-smoothstep(-.01,.01,min(length(p-vec2(-.075,.0))-.082,length(p-vec2(.075,.03))-.082));
    float st=min(abs(length(p-vec2(-.25,-.02))-.19)+step(p.y,-.2)*0.,9.);
    vec2 a1=p-vec2(-.075,-.05),b1=vec2(.105,-.2);float h1=clamp(dot(a1,b1)/dot(b1,b1),0.,1.);float l1=length(a1-b1*h1-vec2(-.03*sin(h1*3.14),0.));
    vec2 a2=p-vec2(.075,-.03),b2=vec2(-.045,-.22);float h2=clamp(dot(a2,b2)/dot(b2,b2),0.,1.);float l2=length(a2-b2*h2-vec2(.025*sin(h2*3.14),0.));
    s+=1.-smoothstep(.008,.022,min(l1,l2));s+=1.-smoothstep(-.01,.01,rr(p-vec2(0.,.33),vec2(.14,.026),.026));return clamp(s,0.,1.);}`,
  color:`vec2 cp=vO.xz;float cr=length(cp)/${COFR.toFixed(3)};float ca=atan(cp.y,cp.x);
   float w=fbm(vec3(cp*3.2+.35*vec2(fbm(vec3(cp*2.,uT*.03)),fbm(vec3(cp*2.4,4.-uT*.03))),2.));
   float cream=smoothstep(.76,1.,cr+.3*(w-.5)+.12*(fbm(vec3(cp*15.,3.))-.5))+.55*smoothstep(.56,.74,w)*smoothstep(.2,.9,cr);
   float bub=speck(vec3(cp*19.,1.),.9)*smoothstep(.72,.96,cr);
   milk=art(cp)*uArt;
   vec3 crema=mix(vec3(.42,.17,.05),vec3(.66,.35,.13),w);
   diffuseColor.rgb=mix(diffuseColor.rgb,crema,clamp(cream,0.,1.)*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.44,.2),bub*.6);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.83,.66)*(.93+.12*fbm(vec3(cp*26.,1.))),milk);`,
  rough:`roughnessFactor=mix(roughnessFactor,.42,max(milk,clamp(cream,0.,1.)*.6));`});
const coffeeMat=mkCoffee(cu);
const cg=new THREE.RingGeometry(0,COFR,160,90).rotateX(-Math.PI/2);
const coffee=mesh(cg,coffeeMat,false);coffee.position.y=LEVEL;scene.add(coffee);

/* ───────── Salpicadura ───────── */
const liquid=patch(phys({color:'#5b230a',roughness:.06,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.7,side:THREE.DoubleSide}),{
  emis:`{float th=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=mix(vec3(.07,.017,.002),vec3(.42,.125,.02),pow(th,1.7));}`});
/* La corona es líquido de verdad: cientos de gotas que se funden en una sola superficie */
const CS=1,crown=new MarchingCubes(LITE?76:96,liquid,false,false,90000);
crown.position.set(0,LEVEL+.62,0);crown.scale.setScalar(CS);crown.castShadow=true;crown.frustumCulled=false;scene.add(crown);
const FG=Array.from({length:15},(_,i)=>({a:(i+(rnd()-.5)*.7)/15*Math.PI*2,h:mix(.35,1,rnd()),r:mix(.036,.052,rnd()),l:mix(.1,.34,rnd())}));
const wave=a=>1+.13*Math.sin(a*4+1)+.09*Math.sin(a*7+2);
const milk=phys({color:'#fff1e2',roughness:.16,clearcoat:1,clearcoatRoughness:.04,emissive:'#fff1e2',emissiveIntensity:.08});
function ball(x,y,z,r){const q=1/(2*CS),R=r*q;crown.addBall(x*q+.5,(y-.62)*q+.5,z*q+.5,R*R*125,45)}
let ct=-1;
function setCrown(t){
  crown.visible=t>0&&t<1;if(!crown.visible||Math.abs(t-ct)<(LITE?.012:.002))return;ct=t;crown.reset();
  const g=Math.sin(Math.PI*Math.pow(t,.6)),R=mix(.26,.6,Math.pow(t,.55)),H0=.34*g,thin=mix(1,.88,t);
  const rows=Math.max(2,Math.ceil(H0/.034)),n=110;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2,h=H0*wave(a);for(let k=0;k<=rows;k++){const e=k/rows,r=R+.2*e*e*g+.012*Math.sin(a*5+t*6);ball(Math.cos(a)*r,e*h-.03,Math.sin(a)*r,(k===rows?.04:.034)*thin+.008*(1-e))}}
  FG.forEach(f=>{const h0=H0*wave(f.a),L=.54*f.h*g,c=Math.cos(f.a),sn=Math.sin(f.a),m=Math.ceil(L/.026)+1;
    for(let k=0;k<=m;k++){const e=k/m,r=R+.2*g+.34*L*e+.1*L*e*e,neck=1-.42*Math.sin(Math.PI*Math.pow(e,1.4));ball(c*r,h0-.05+L*e,sn*r,f.r*mix(1.05,.62,e)*neck*thin)}
    const rt=R+.2*g+.44*L;ball(c*rt,h0-.05+L,sn*rt,f.r*1.25);
    const up=L+f.l*Math.pow(t,.8)*1.5;if(g>.3)ball(c*(rt+.35*(up-L)),h0+up,sn*(rt+.35*(up-L)),f.r*.95*cl((g-.3)*4))});
  crown.update();
}
const ND=120,drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,20,14),liquid,ND);drops.castShadow=true;drops.frustumCulled=false;scene.add(drops);
const DD=Array.from({length:ND},(_,i)=>{const second=i>=72,a=second?-.75+rnd()*.95:rnd()*Math.PI*2,v=second?mix(.5,2.3,rnd()):mix(.12,.62,rnd());
  return{second,a,v,vy:second?mix(2,4.2,rnd()):mix(2.1,4.6,rnd()),r:mix(.01,.05,Math.pow(rnd(),2.8)),d:rnd()*.1,r0:second?.2:.5}});
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),UP=new V3(0,1,0),tv=new V3(),ts=new V3(),vv=new V3();
function setDrops(t1,t2){
  DD.forEach((d,i)=>{
    const t=((d.second?t2:t1)-d.d)*2.7;let s=d.r;
    if(t<=0){M4.makeScale(0,0,0);drops.setMatrixAt(i,M4);return}
    const G=5.2,c=Math.cos(d.a),sn=Math.sin(d.a);
    const at=q=>[(d.r0+d.v*q),LEVEL+.05+d.vy*q-G*q*q/2];
    let[r,y]=at(t),vy=d.vy-G*t;
    const floorAt=r=>r<COFR?LEVEL-.08:r<1.62?mix(.17,.33,seg(r,1.05,1.6)):.012;
    let land=false;
    if(vy<0&&y<floorAt(r)){land=true;let lo=d.vy/G,hi=t;for(let k=0;k<14;k++){const m=(lo+hi)/2,[a,b]=at(m);b<floorAt(a)?hi=m:lo=m}[r,y]=at(hi)}
    tv.set(c*r,y,sn*r);
    if(land){const inside=r<COFR;ts.set(s*1.7,s*.28,s*1.5).multiplyScalar(inside?0:1);QT.identity()}
    else{vv.set(c*d.v,vy,sn*d.v);const L=vv.length();QT.setFromUnitVectors(UP,vv.normalize());const k=1+L*.16;ts.set(s/Math.sqrt(k),s*k,s/Math.sqrt(k))}
    M4.compose(tv,QT,ts);drops.setMatrixAt(i,M4);
  });drops.instanceMatrix.needsUpdate=true;
}

/* ───────── Cereza ───────── */
const CR=.36;
function cherryGeo(){
  const g=new THREE.SphereGeometry(1,128,96),p=g.attributes.position,v=new V3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=Math.acos(cl(v.y,-1,1)),th=Math.atan2(v.z,v.x);
    let r=1-.36*Math.exp(-Math.pow(a/.36,2))+.045*Math.exp(-Math.pow((a-.85)/.4,2))-.03*Math.exp(-Math.pow((Math.PI-a)/.3,2));
    r-=.032*Math.exp(-Math.pow(th/.13,2))*Math.sin(a);
    v.multiplyScalar(r);p.setXYZ(i,v.x*1.05,v.y*.97,v.z*1.0)}
  const m=mergeVertices((g.deleteAttribute('uv'),g.deleteAttribute('normal'),g),1e-4);m.computeVertexNormals();
  m.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(m.attributes.position.count*2),2));return m;
}
const skin=patch(phys({color:'#9c0a1e',roughness:.3,clearcoat:1,clearcoatRoughness:.045,envMapIntensity:1.2}),{
  color:`float cv=fbm(vO*2.1);diffuseColor.rgb=mix(vec3(.2,.002,.012),vec3(.62,.012,.03),smoothstep(.2,.75,cv));diffuseColor.rgb*=mix(1.,.35,smoothstep(.72,.5,length(vO))*step(0.,vO.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.22,.13),speck(vO*11.,.84)*.32);`,
  emis:`{float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);totalEmissiveRadiance+=vec3(.3,.012,.022)*fr+vec3(.05,.0,.004);}`});
const stemM=patch(phys({color:'#6d8234',roughness:.52,clearcoat:.25}),{color:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.12,.03),smoothstep(1.7,2.35,vO.y)*.9+.3*fbm(vO*8.));`});
const leafM=patch(phys({color:'#5f8a37',roughness:.42,clearcoat:.4,clearcoatRoughness:.3,side:THREE.DoubleSide,sheen:.4,sheenColor:col('#d9f07a')}),{
  color:`float mid=abs(vQ.y-.5);float vein=smoothstep(.03,.0,abs(fract((vQ.x*7.-mid*5.))-.5)*.35)*.5+smoothstep(.022,.0,mid);diffuseColor.rgb=mix(diffuseColor.rgb*(.82+.35*fbm(vO*5.)),vec3(.62,.75,.3),clamp(vein,0.,1.)*.45);`,
  emis:`totalEmissiveRadiance+=vec3(.02,.045,.004);`});
const cGeo=cherryGeo();
function makeCherry(leaf=true){
  const g=new THREE.Group();g.add(mesh(cGeo,skin));
  const cv=new THREE.CatmullRomCurve3([[0,.6,0],[.03,1.05,0],[.16,1.6,.03],[.45,2.15,.06],[.62,2.36,.08]].map(a=>new V3(...a)));
  const sg=new THREE.TubeGeometry(cv,70,.042,14),sp=sg.attributes.position;
  for(let i=0;i<=70;i++){const c=cv.getPointAt(i/70),k=1+1.5*Math.pow(i/70,16)+.7*Math.exp(-i/4);for(let j=0;j<=14;j++){const n=i*15+j;tv.fromBufferAttribute(sp,n).sub(c).multiplyScalar(k).add(c);sp.setXYZ(n,tv.x,tv.y,tv.z)}}
  sg.computeVertexNormals();g.add(mesh(sg,stemM));
  if(leaf){
    const lg=new THREE.PlaneGeometry(1,1,40,16),lp=lg.attributes.position;
    for(let i=0;i<lp.count;i++){const u=lp.getX(i)+.5,w=lp.getY(i)*2,wd=.36*Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.85)*(1+.035*Math.sin(u*70)*Math.abs(w));
      lp.setXYZ(i,u*1.35,.24*Math.abs(w)*wd+.3*Math.sin(u*2.5)-.32*u*u+.03*Math.sin(u*9)*w,w*wd)}
    lg.computeVertexNormals();const l=mesh(lg,leafM);l.position.copy(cv.getPointAt(.93));l.rotation.set(.35,2.5,.1);g.add(l);
  }
  g.scale.setScalar(CR);return g;
}
const cherry=makeCherry();scene.add(cherry);
const cBlob=blob(0,0,1,1,.7,.03);

/* ───────── Atrezo desenfocado ───────── */
{
  const a=makeCherry(false),b=makeCherry(true);a.position.set(-3.5,.345,-4.0);a.rotation.set(.25,1,-.2);b.position.set(-2.6,.345,-4.5);b.rotation.set(-.15,3.2,.22);scene.add(a,b);blob(-3.5,-4.0,1,1,.6);blob(-2.6,-4.5,1,1,.6);
  const bean=new THREE.SphereGeometry(1,28,20),bp=bean.attributes.position;
  for(let i=0;i<bp.count;i++){let x=bp.getX(i),y=bp.getY(i),z=bp.getZ(i);if(y>0)y=y*.55-.24*Math.exp(-Math.pow((z+.1*Math.sin(x*3))/.12,2));bp.setXYZ(i,x*.17,y*.1,z*.115)}
  bean.computeVertexNormals();
  const spots=[[1.9,-1.7],[2.25,-1.45],[2.05,-2.2],[2.7,-2.05],[-1.7,-1.9],[-1.25,-2.2],[2.45,-2.6],[7.9,-1.6],[8.3,-1.1],[1.55,2.5],[-1.95,-2.4],[3.0,-1.35]];
  const im=new THREE.InstancedMesh(bean,phys({color:'#4a1f0e',roughness:.4,clearcoat:.5,clearcoatRoughness:.3}),spots.length);im.castShadow=im.receiveShadow=true;
  spots.forEach(([x,z],i)=>{QT.setFromEuler(new THREE.Euler((rnd()-.5)*.6,rnd()*6,(rnd()-.5)*.6));M4.compose(tv.set(x,.075,z),QT,ts.setScalar(1.05+rnd()*.3));im.setMatrixAt(i,M4);blob(x,z,.46,.42,.5)});scene.add(im);
}

/* ───────── Papel y boceto ───────── */
const PAPER=new THREE.Group();PAPER.position.set(5.1,.012,.55);PAPER.rotation.y=-.12;scene.add(PAPER);
const PW=4.3,PH=5.3,FW=1.85,FH=3.7,FR=.34;
const E=[ // x,y,w,h,r,color,altura
  {x:-.55,y:1.38,w:.36,h:.36,r:.18,c:'#d8344f',z:.1},
  {x:.17,y:1.46,w:.82,h:.12,r:.06,c:'#5a1a28',z:.05},{x:.02,y:1.28,w:.52,h:.09,r:.045,c:'#d9b7a6',z:.04},
  {x:0,y:.5,w:1.5,h:1.12,r:.16,c:'#f3b9b0',z:.1,art:1},
  {x:-.53,y:-.46,w:.44,h:.44,r:.12,c:'#f2c25e',z:.12},{x:0,y:-.46,w:.44,h:.44,r:.12,c:'#9cc7a4',z:.12},{x:.53,y:-.46,w:.44,h:.44,r:.12,c:'#ef8f7c',z:.12},
  {x:-.2,y:-.92,w:1.1,h:.1,r:.05,c:'#d9b7a6',z:.04},
  {x:0,y:-1.36,w:1.5,h:.4,r:.2,c:'#a5122c',z:.14}];
const rrPts=(x,y,w,h,r,n=10)=>{const o=[];[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([sx,sy,q])=>{for(let i=0;i<=n;i++){const a=(q+i/n)*Math.PI/2;o.push([x+sx*(w/2-r)+Math.cos(a)*r,y+sy*(h/2-r)+Math.sin(a)*r])}});o.push(o[0].slice());return o};
function resample(pts,step=.025){const o=[];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(d/step));for(let k=0;k<n;k++)o.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)])}o.push(pts.at(-1));return o}
let frame=resample(rrPts(0,0,FW,FH,FR));{const k=Math.floor(frame.length*.36);frame=[...frame.slice(k),...frame.slice(1,k+1)]}
const strokes=[];
E.forEach(e=>{strokes.push(rrPts(e.x,e.y,e.w,e.h,e.r-.001));if(e.art){strokes.push([[-.7,.2],[-.42,.56],[-.2,.34],[.1,.72],[.45,.28],[.7,.46]]);strokes.push(rrPts(.42,.82,.2,.2,.0999))}});
strokes.push([[-.3,-1.36],[.26,-1.36],[.14,-1.27],[.26,-1.36],[.14,-1.45]]);
const wob=(s,k)=>resample(s,.03).map(([x,y],i)=>[x+.011*Math.sin(i*.31+k*2)+.004*Math.sin(i*1.3+k),y+.011*Math.sin(i*.27+k*5)+.004*Math.cos(i*1.1+k)]);
const wst=strokes.map(wob);
const penPath=[];wst.forEach((s,k)=>{if(k){const a=wst[k-1].at(-1),b=s[0];for(let i=1;i<7;i++)penPath.push([mix(a[0],b[0],i/7),mix(a[1],b[1],i/7),.22*Math.sin(Math.PI*i/7)])}s.forEach(q=>penPath.push([q[0],q[1],0]))});
const S=2048,SX=S/PW*.0+S/PH;// misma escala en ambos ejes
const mk=()=>{const c=document.createElement('canvas');c.width=Math.round(PW*SX);c.height=S;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,S);g.lineCap=g.lineJoin='round';return[c,g]};
const PX=([x,y])=>[(x+PW/2)*SX,(PH/2-y)*SX];
const[cC,gC]=mk(),[cT,gT]=mk();
gC.globalCompositeOperation=gT.globalCompositeOperation='lighten';
const line=(g,a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...PX(a));g.lineTo(...PX(b));g.stroke()};
for(let i=0;i<frame.length-1;i++){const f=i/(frame.length-1),w=(.075+.018*Math.sin(i*.13)+.012*Math.sin(i*.41))*SX*(1-.35*f);line(gC,frame[i],frame[i+1],w,'#f00');line(gT,frame[i],frame[i+1],w+14,`rgb(${Math.round(255*(1-f)*.98+3)},0,0)`)}
{let n=0;for(let i=0;i<penPath.length-1;i++){const a=penPath[i],b=penPath[i+1],f=i/(penPath.length-1);if(a[2]||b[2])continue;line(gC,a,b,.022*SX*(1+.3*Math.sin(i*.2)),'#0f0');line(gT,a,b,.022*SX+10,`rgb(0,${Math.round(255*(1-f)*.98+3)},0)`)}}
const tx=c=>{const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
const pu={uC:{value:tx(cC)},uTm:{value:tx(cT)},uTrail:{value:0},uPen:{value:0},uFade:{value:0}};
const pg=new THREE.PlaneGeometry(PW,PH,60,70).rotateX(-Math.PI/2),pp=pg.attributes.position;
for(let i=0;i<pp.count;i++){const x=pp.getX(i)/(PW/2),z=pp.getZ(i)/(PH/2),c=Math.max(0,(x+z*.8)-1.05),d=Math.max(0,(-x-z*.8)-1.2);pp.setY(i,.42*c*c*1.4+.3*d*d*1.6+.006)}pg.computeVertexNormals();
const paperMat=patch(phys({color:'#fbf3e6',roughness:.86,side:THREE.DoubleSide,sheen:.25,sheenColor:col('#ffe9d2')}),{uniforms:pu,
  color:`float fb=fbm(vec3(vO.xz*vec2(38.,9.),1.));diffuseColor.rgb*=.965+.06*fb;
   vec3 cov=texture2D(uC,vQ).rgb,tm=1.-texture2D(uTm,vQ).rgb;
   float on1=smoothstep(uTrail+.004,uTrail-.004,tm.r)*step(.0001,uTrail);float on2=smoothstep(uPen+.004,uPen-.004,tm.g)*step(.0001,uPen);
   float gr=fbm(vec3(vO.xz*24.,2.));float body=smoothstep(.3,.7,cov.r+.35*(gr-.5));float edge=body*(1.-smoothstep(.75,1.,texture2D(uC,vQ,3.5).r));
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.55,.27,.12),vec3(.2,.06,.02),clamp(edge*1.6+.3*gr,0.,1.)),body*on1*(1.-uFade)*.94);
   float pen=cov.g*smoothstep(.12,.6,n3(vec3(vO.xz*90.,3.))+.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.035,.055),pen*on2*(1.-uFade)*.92);`,
  rough:`roughnessFactor=mix(roughnessFactor,.32,body*on1*(1.-uFade));`,
  normal:`normal=bump(normal,fbm(vec3(vO.xz*30.,5.)),.006);`});
PAPER.add(mesh(pg,paperMat));
{const b=mesh(new THREE.PlaneGeometry(PW,PH).rotateX(-Math.PI/2),phys({color:'#f3dccb',roughness:.9}));b.position.set(-.16,-.006,.1);b.rotation.y=.07;PAPER.add(b)}

/* Lápiz */
const pencil=new THREE.Group();{
  const L=3.1,r=.085;const body=mesh(new THREE.CylinderGeometry(r,r,L,6),phys({color:'#a5122c',roughness:.28,clearcoat:.9,clearcoatRoughness:.12,flatShading:true}));body.position.y=.36+L/2;
  const wood=mesh(new THREE.CylinderGeometry(r*.98,.022,.32,24),phys({color:'#e8bd8b',roughness:.7}));wood.position.y=.2;
  const lead=mesh(new THREE.CylinderGeometry(.022,.004,.05,12),phys({color:'#26101a',roughness:.4}));lead.position.y=.025;
  const fer=mesh(new THREE.CylinderGeometry(r*1.04,r*1.04,.24,32),phys({color:'#d9b072',metalness:1,roughness:.25}));fer.position.y=.36+L+.1;
  const er=mesh(new THREE.CapsuleGeometry(r*.92,.12,8,24),phys({color:'#f1a7a0',roughness:.75}));er.position.y=.36+L+.27;
  pencil.add(body,wood,lead,fer,er);PAPER.add(pencil)}
const penRest={p:new V3(1.72,.1,1.9),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,.16,'YXZ'))};
const penWrite=new THREE.Quaternion().setFromEuler(new THREE.Euler(.55,0,-.62));

/* ───────── El móvil que nace del boceto ───────── */
const phone=new THREE.Group();PAPER.add(phone);
const fadeMats=[];const fm=o=>{const m=phys({transparent:true,emissive:o.color,emissiveIntensity:0,...o});fadeMats.push(m);return m};
const shell=mesh(slab(FW+.13,FH+.13,FR+.065,.2,.05),fm({color:'#5c0c1c',roughness:.24,metalness:.35,clearcoat:1,clearcoatRoughness:.08}));shell.position.z=-.19;
const glass=mesh(slab(FW,FH,FR,.03,.01),fm({color:'#fff3e6',roughness:.34,clearcoat:.7,clearcoatRoughness:.12}));
phone.add(shell,glass);
const isl=mesh(slab(.46,.13,.065,.03,.012),fm({color:'#2b060d',roughness:.2,clearcoat:1}));isl.position.set(0,1.71,.02);phone.add(isl);
const parts=E.map((e,i)=>{const g=new THREE.Group();const m=mesh(slab(e.w,e.h,e.r,e.z,.022),fm({color:e.c,roughness:.38,clearcoat:.55,clearcoatRoughness:.2}));g.add(m);
  if(e.art){
    const hill=(pts,c,z)=>{const s=new THREE.Shape();s.moveTo(-.58,-.52);s.quadraticCurveTo(-.72,-.52,-.72,-.38);s.lineTo(-.72,pts[0]);s.bezierCurveTo(-.4,pts[1],-.2,pts[2],.05,pts[3]);s.bezierCurveTo(.3,pts[4],.5,pts[5],.72,pts[6]);s.lineTo(.72,-.38);s.quadraticCurveTo(.72,-.52,.58,-.52);const h=mesh(new THREE.ExtrudeGeometry(s,{depth:.03,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:24}),fm({color:c,roughness:.45,clearcoat:.3}));h.position.set(0,0,z);h.scale.set(.97,.97,1);g.add(h)};
    hill([-.06,.36,.3,-.02,-.2,.3,.12],'#e27466',.1);hill([-.3,-.02,-.25,-.24,-.2,.1,-.2],'#7fb08a',.16);
    const sunb=mesh(new THREE.SphereGeometry(.13,40,28),fm({color:'#f6c550',roughness:.35,clearcoat:.8}));sunb.position.set(.42,.32,.16);g.add(sunb)}
  if(i===4||i===5||i===6){const k=mesh(i===4?new THREE.TorusGeometry(.085,.032,20,48):i===5?new THREE.SphereGeometry(.095,36,24):new RoundedBoxGeometry(.16,.16,.08,5,.03),fm({color:'#fff3e6',roughness:.35,clearcoat:.7}));k.position.z=.15;if(i===6)k.rotation.z=.78;g.add(k)}
  if(i===8){const a=mesh(slab(.42,.06,.03,.03,.01),fm({color:'#fff3e6',roughness:.4}));a.position.z=.14;g.add(a)}
  g.position.set(e.x,e.y,0);phone.add(g);return g});

/* ───────── Coreografía ───────── */
const A={drop:.1,hit:.235,art:.31,out:.455,land:.55,lapEnd:.715,pen0:.7,pen1:.83,lift:.825,end:.97};
const cP=new V3(),cQ=new THREE.Quaternion(),eu=new THREE.Euler();
const paperToWorld=(x,y,h)=>PAPER.localToWorld(tv.set(x,h,-y)).clone();
function poseCherry(p,t){
  const f0=[frame[0][0],frame[0][1]];PAPER.updateMatrixWorld();
  let vis=true,lean=0,spin=0,tilt=0,yB=-9;
  const idle=reduce?0:t;
  if(p<A.hit){const k=seg(p,A.drop,A.hit),bob=.05*Math.sin(idle*1.3)*(1-k);cP.set(0,mix(4.35,LEVEL+.05,k*k)+bob,0);spin=idle*.25*0+.5*Math.sin(idle*.5)*(1-k)+p*9;tilt=-.24*(1-k)+.06*Math.sin(idle*.9)*(1-k)}
  else if(p<A.out){const k=seg(p,A.hit,A.hit+.03);cP.set(0,mix(LEVEL+.05,LEVEL-1.15,ss(k)),0);spin=A.hit*9;vis=k<1}
  else if(p<A.land){const k=seg(p,A.out,A.land),d=paperToWorld(f0[0],f0[1],CR*.96+.02);cP.set(mix(0,d.x,k),mix(LEVEL-.45,d.y,k)+4*2.5*k*(1-k),mix(0,d.z,k));tilt=-Math.PI*2*ss(cl(k*1.05));spin=A.hit*9*(1-k)}
  else if(p<A.lapEnd+.001){const k=ss(seg(p,A.land,A.lapEnd)),i=k*(frame.length-1),n=Math.floor(i),a=frame[n],b=frame[Math.min(n+1,frame.length-1)];const w=paperToWorld(mix(a[0],b[0],i-n),mix(a[1],b[1],i-n),CR*.96+.02);cP.copy(w);spin=k*17;const sp=Math.sin(Math.PI*seg(p,A.land,A.lapEnd));lean=.34*sp;yB=.034}
  else{const k=seg(p,A.lapEnd,A.lapEnd+.055),a=paperToWorld(frame.at(-1)[0],frame.at(-1)[1],CR*.96+.02),b=paperToWorld(-1.72,-1.5,CR*.96+.02),k2=eio(seg(p,A.lift+.03,A.end));
    cP.lerpVectors(a,b,ss(k));cP.y+=.7*4*k*(1-k)*.5;yB=k2>0?-9:.034;spin=17+k*2;
    if(k2>0){const q=paperToWorld(-.42,-.55,3.75);const an=Math.PI*2*k2,o=Math.sin(Math.PI*k2);cP.lerp(q,k2);cP.x-=.5*o;cP.z+=.7*o;cP.y+=.06*Math.sin(idle*1.2)*k2;spin+=k2*6;tilt=-.2*k2}}
  cherry.visible=vis;cherry.position.copy(cP);
  eu.set(lean*Math.cos(spin*.7),spin,tilt+lean*Math.sin(spin*.7),'ZYX');cherry.quaternion.setFromEuler(eu);
  cBlob.visible=yB>0;cBlob.position.set(cP.x+.04,yB,cP.z+.03);
}
function posePhone(p,t){
  const k=seg(p,A.lift,A.end),on=k>0;phone.visible=on;pu.uFade.value=ss(seg(p,A.lift+.005,A.lift+.05));if(!on)return;
  const up=eio(cl(k*1.12)),bob=reduce?0:Math.sin(t*.9)*.03;
  phone.scale.setScalar(1);phone.position.set(up*1.55,.03+up*2.45+bob*up,up*1.1);
  phone.rotation.set(mix(-Math.PI/2,-.1,up),mix(0,-.28,up)+.03*Math.sin(t*.6)*up,mix(0,.05,up)+.55*Math.sin(Math.PI*up)*.18);
  const op=ss(seg(k,0,.1));fadeMats.forEach(m=>{m.opacity=op;m.transparent=op<1;m.depthWrite=op>.5;m.emissiveIntensity=.34*ss(seg(k,.25,.8))});
  shell.scale.z=mix(.05,1,ss(seg(k,.05,.35)));
  parts.forEach((g,i)=>{const a=seg(k,.06+i*.045,.42+i*.045),out=Math.sin(Math.PI*seg(k,.12+i*.03,.92))*(.55+.16*((i*5)%4));g.scale.z=mix(.03,1,back(a));g.position.z=.022+out;g.rotation.y=out*.12*(i%2?1:-1)});
}
function posePencil(p){
  const k=seg(p,A.pen0,A.pen1),a=ss(seg(p,A.pen0-.025,A.pen0+.012)),b=ss(seg(p,A.pen1-.004,A.pen1+.035)),w=a*(1-b);
  const i=seg(p,A.pen0+.012,A.pen1)*(penPath.length-1),n=Math.floor(i),A1=penPath[n],B1=penPath[Math.min(n+1,penPath.length-1)],f=i-n;
  tv.set(mix(A1[0],B1[0],f),.02+mix(A1[2],B1[2],f),-mix(A1[1],B1[1],f));
  pencil.position.lerpVectors(penRest.p,tv,w);pencil.position.y+=.9*4*w*(1-w)*.6;
  pencil.quaternion.slerpQuaternions(penRest.q,penWrite,w);
  pu.uPen.value=i/(penPath.length-1);
}

/* ───────── Escena 2: el móvil se tumba, la cereza cae en la pantalla y brotan los mundos ───────── */
const SH=.34,END=3.74+SH,SC2=2.64+SH,I=new V3(7,1.35,1.9),TR=[[1.44,1.57],[1.76,1.89],[2.06,2.19],[2.38,2.5],[2.38+SH,2.5+SH]],ACT=[[1.275,1.425],[1.585,1.745],[1.905,2.05],[2.205,2.365],[2.515,2.705],[2.515+SH,SC2]];
const FRONT=1.2;let yawBase=-.42; // la cereza espera delante y la isla gira: lo que pasa por ella se transforma
const worlds=createWorlds({patch,phys,phone,FW,FH,FR,lite:LITE,fontsReady:document.fonts.load('800 40px "Bricolage Grotesque"').catch(()=>{})});
const spot1=new THREE.PointLight('#ff4f8a',0,4,1.8),spot2=new THREE.PointLight('#ffc56e',0,4,1.8);spot1.position.set(-.8,.8,.35);spot2.position.set(1.1,.7,.25);worlds.root.add(spot1,spot2);
const MOOD=[
 {bg:'#f7ab94',tb:'#e08f7b',so:[-6,10.5,7],sc:'#ffe2bf',si:4.6,hs:'#ffe9d8',hg:'#d98a74',hi:.95,en:.78,ri:.55},
 {bg:'#fbd27c',tb:'#f0b955',so:[-6,10.5,7],sc:'#ffeccb',si:4.4,hs:'#fff3da',hg:'#e8b45c',hi:.95,en:.66,ri:.5},
 {bg:'#a9d8e8',tb:'#7fc0d6',so:[-3,12,6.5],sc:'#fff6e8',si:4.2,hs:'#eef9ff',hg:'#7fb8cc',hi:1.0,en:.6,ri:.4},
 {bg:'#d9bbe6',tb:'#c39ad6',so:[-9.5,6.8,6],sc:'#ffd2a0',si:4.8,hs:'#f6e8ff',hg:'#b68ac9',hi:.85,en:.6,ri:.7},
 {bg:'#33102f',tb:'#4a173c',so:[6,10,-3.5],sc:'#e0b4e8',si:1.7,hs:'#b07ab8',hg:'#4a1636',hi:.55,en:.24,ri:.3},
 {bg:'#c3dcc4',tb:'#9cc3a4',so:[-8.5,8,6.5],sc:'#ffe0ae',si:4.5,hs:'#fff6e2',hg:'#8fb596',hi:.92,en:.62,ri:.5},
 {bg:'#fbc6cb',tb:'#f3a5ae',so:[-6,10.5,7],sc:'#fff0de',si:4.2,hs:'#fff2ee',hg:'#eda0aa',hi:.95,en:.68,ri:.5},
 {bg:'#bfe4d2',tb:'#e08f7b',so:[-6,9,8],sc:'#fff1da',si:4.0,hs:'#ffffff',hg:'#9fd0b8',hi:1.05,en:.68,ri:.5},
 {bg:'#f7ab94',tb:'#e08f7b',so:[-6,9,8],sc:'#ffe2bf',si:4.6,hs:'#ffe9d8',hg:'#d98a74',hi:.95,en:.78,ri:.55}
].map(m=>({...m,bg:col(m.bg),tb:col(m.tb),sc:col(m.sc),hs:col(m.hs),hg:col(m.hg),so:new V3(...m.so)}));
const flatQ=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(0,0,1),new V3(1,0,0),new V3(0,1,0)));
const wipe=(p,i)=>eio(seg(p,...TR[i]))+.36*ss(seg(p,TR[i][1]-.035,TR[i][1]+.03));
const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),v1=new V3();
/* ───────── Escena 3: despegue, tiendas, ramas y vuelta a la mesa ───────── */
const back1=t=>t<=0?0:back(t);
const C=new V3(7,20.4,0),QC=new V3(-2.5,0,2.3),FT=new V3(-1.62,1.0,1.35);
const flyY=p=>{const u=Math.pow(seg(p,2.8,2.985),1.45);return I.y+1.95-.16*Math.sin(Math.PI*seg(p,2.755,2.805))+(C.y-I.y-1.95)*u*u*(3-2*u)};
const REST=new V3(QC.x-.62,.52,QC.z+1.14),OFF=new V3(C.x,C.y-.1,C.z+1.35);
function fallPos(p){const u=seg(p,3.4,3.53),b=seg(p,3.53,3.565),b2=seg(p,3.565,3.585),o=new V3().lerpVectors(OFF,REST,ss(u));o.y=mix(OFF.y,REST.y,Math.pow(u,1.7))+.55*4*b*(1-b)+.12*4*b2*(1-b2);return o}
const sky=worlds.sky;scene.add(sky.wall,sky.clouds,sky.puffs);sky.wall.position.copy(C);phone.add(sky.flame);sky.flame.position.set(0,-1.9,-.09);
// La segunda taza: la tuya
const cup2=new THREE.Group(),cu2={uT:cu.uT,uHit:{value:-1},uHit2:{value:-1},uArt:{value:0},uSwirl:{value:0}};
const glaze2=mkGlaze('#8fbfe0'),cof2=mesh(cg,mkCoffee(cu2),false);
{const b=mesh(cup.userData.body,glaze2),h=mesh(cup.userData.handle,glaze2),sa=mesh(cup.userData.saucer,glaze);b.position.y=h.position.y=.075;h.rotation.y=-.75;cup2.add(b,h,sa,cof2);cup2.position.copy(QC);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,opacity:.6,depthWrite:false}));m.scale.set(4.1,1,4.1);m.position.set(.12,.004,.1);m.renderOrder=1;cup2.add(m)}
scene.add(cup2);
const stream=mesh(new THREE.CylinderGeometry(.062,.05,1,20,40).translate(0,.5,0),liquid);stream.frustumCulled=false;scene.add(stream);
{const p=stream.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),f=1+.16*Math.sin(y*31)*(1-y*.6),a=y*9;p.setX(i,p.getX(i)*f+.012*Math.sin(a));p.setZ(i,p.getZ(i)*f+.012*Math.cos(a*1.2))}stream.geometry.computeVertexNormals()}
const steamM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:cu.uT,o:{value:0},s:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float t,o;${NOISE}
 void main(){vec2 p=v;p.x+=.16*(fbm(vec3(v.y*2.2-t*.22,t*.08,2.))-.47)*v.y*2.;float w=mix(.13,.3,v.y);float b=exp(-pow((p.x-.5)/w,2.)*2.);float n=fbm(vec3(p.x*5.5,p.y*3.-t*.42,t*.09));float a=b*smoothstep(.34,.72,n)*smoothstep(0.,.16,v.y)*smoothstep(1.,.35,v.y);gl_FragColor=vec4(1.,.95,.9,a*o*.62);}`});
const steam=[[0,0,0],[QC.x,0,QC.z]].map(([x,,z])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,2.7).translate(0,1.25,0),steamM);m.position.set(x,1.25,z);m.renderOrder=6;scene.add(m);return m});
const upQ=new THREE.Quaternion();
function poseLaunch(p,t){
  const k=eio(seg(p,2.665,2.765)),mo=seg(p,2.968,3.02),sh=reduce?0:.012*seg(p,2.775,2.8)*(1-seg(p,2.94,2.97));
  upQ.setFromEuler(eu.set(-.04,-.2*(1-seg(p,2.8,2.95))+Math.PI/2*eio(seg(mo,.1,.62)),.02*Math.sin(t*.7)));upQ.premultiply(q2.copy(PAPER.quaternion).invert());
  phone.quaternion.slerp(upQ,k);
  v1.set(mix(I.x,C.x,seg(p,2.8,2.96))+sh*Math.sin(t*61),mix(I.y,flyY(p),k)+(reduce?0:.02*Math.sin(t*.9))*(1-seg(p,2.76,2.8)),mix(I.z,C.z+1.6,ss(seg(p,2.85,2.97)))+sh*Math.sin(t*53));PAPER.worldToLocal(v1);phone.position.lerp(v1,k);
  const e=eio(seg(mo,0,.62));phone.scale.set(mix(1,.41,e),mix(1,.21,e)*(1-.045*Math.sin(Math.PI*seg(p,2.755,2.805))),mix(1,.8,e));phone.visible=mo<.62;
  // La ficha termina el giro que empezó el móvil y encaja en su hueco
  const a=seg(p,2.999,3.03),q=seg(p,3.02,3.062);sky.icon.visible=mo>=.62;sky.icon.rotation.y=-Math.PI/2*(1-ss(a));sky.icon.position.set(0,0,mix(1.6,0,q*q*q)-.05*Math.sin(Math.PI*seg(p,3.062,3.08)));
}
const iconPt=(x,y,z)=>sky.wall.localToWorld(sky.icon.localToWorld(new V3(x,y,z)).sub(sky.wall.position));
function poseCherry3(p,t){
  const idle=reduce?0:t,m=seg(p,2.968,3.02);let sc=.3,spin,tilt=0;
  const from=toWorld(ROLE[5].f(1)),k=ss(seg(p,2.67,2.77));
  if(p<3){const top=phone.localToWorld(new V3(0,1.915+.02+.27/phone.scale.y,-.09));cP.lerpVectors(from,top,k);cP.y+=1.3*4*k*(1-k)*(p<2.77?1:0);sc=mix(ROLE[5].r,.3,k);spin=1.5+k*8;tilt=.25*(1-k)+.05*Math.sin(idle*1.3)*k+.04*Math.sin(idle*37)*seg(p,2.775,2.8)*(1-seg(p,2.94,2.97))}
  if(p>=2.985){sky.wall.updateMatrixWorld(true);const q=ss(seg(p,2.99,3.045)),f=sky.icon.getWorldPosition(new V3());const top=new V3(f.x,f.y+.68,f.z),fr=new V3(f.x,f.y-.07,f.z+.36);cP.lerpVectors(top,fr,q);cP.z+=.5*Math.sin(Math.PI*q);sc=mix(.3,.25,q);spin=mix(9.5,12.35,q);tilt=.1*q}
  if(p>3.33){const d=ss(seg(p,3.355,3.4)),w=Math.sin(seg(p,3.33,3.37)*18)*.16*(1-d);tilt=.1+w;if(p<3.4){cP.lerp(OFF,d);cP.y+=.16*Math.sin(Math.PI*d);sc=mix(.25,CR,d)}
    else{cP.copy(fallPos(p));sc=CR;const u=seg(p,3.4,3.565);spin=12.35+u*4;tilt=mix(.1,Math.PI*4+.34,ss(u))}}
  cherry.visible=true;cherry.position.copy(cP);cherry.scale.setScalar(sc);cherry.quaternion.setFromEuler(eu.set(0,spin,tilt,'ZYX'));
  cBlob.visible=p>3.5;if(p>3.5){const h=cl((cP.y-REST.y)/1.6);cBlob.position.set(REST.x+.03,.2,REST.z+.03);cBlob.scale.set(1+h,1,1+h);cBlob.material.opacity=.7*(1-h)}
}
function poseFinale(p,t){
  const sm=p<2.775?0:p<2.95?seg(p,2.775,2.95)*1.05:1.05+seg(p,2.95,3.08)*1.3;
  sky.tick(reduce?1:t,{wall:p>2.86&&p<3.52?seg(p,2.9,2.99):0,pulse:p<3.05?-1:seg(p,3.05,3.17)*1.3,grow:ss(seg(p,3.12,3.33)),sky:p>2.8&&p<3.54,span:W/Hh<1?1.45:1,eye:p<3.3?Math.min(flyY(p),C.y):fallPos(p).y,smoke:sm,flame:back1(seg(p,2.77,2.795))*(1-ss(seg(p,2.945,2.968))),exhaust:b=>{const q=2.775+b*.175;return v1.set(mix(I.x,C.x,seg(q,2.8,2.96)),flyY(q)-2.25,mix(I.z,C.z+1.6,ss(seg(q,2.85,2.97)))).clone()}});
  const on=p>3.42;cup2.visible=on;stream.visible=false;steam.forEach(m=>m.visible=p>3.5);if(!on)return;
  const f=seg(p,3.565,3.67),lv=mix(.16,1.16,Math.pow(f,.8)),head=seg(p,3.545,3.57),tail=seg(p,3.665,3.685);
  cof2.visible=f>0;cof2.position.y=.075+lv;const cs=(cupR(lv)-.074)/COFR;cof2.scale.set(cs,1,cs);
  const pour=head>0&&tail<1;cu2.uHit.value=pour&&head>=1?.16+.12*((reduce?0:t*.9)%1):p>=3.685?.3+seg(p,3.685,3.74)*1.3:-1;
  if(pour){const y0=.075+lv-.03,Y=9;const bot=mix(Y,y0,head*head),top=mix(Y,y0,tail*tail);stream.visible=true;stream.position.set(QC.x,bot,QC.z);stream.scale.set(1,Math.max(.001,top-bot),1);stream.rotation.y=reduce?0:t*7}
  steamM.uniforms.o.value=ss(seg(p,3.56,3.7));steam.forEach((m,i)=>{m.lookAt(camera.position.x,m.position.y,camera.position.z)});
}
/* Lo que había en la mesa se hunde en ella */
const props=scene.children.filter(o=>o.isMesh||o.isGroup||o.isInstancedMesh).filter(o=>![table,PAPER,cherry,cBlob,crown,cup2,stream,sky.wall,sky.clouds,sky.puffs,...steam].includes(o)).concat(PAPER.children.filter(o=>o!==phone&&o!==pencil)).map(o=>({o,y:o.position.y,op:o.material?.map===blobTex?o.material.opacity:0,d:o.parent===PAPER?1.6:o===drops?4:Math.hypot(o.position.x-I.x,o.position.z-I.z)}));
function poseIsland(p,t){
  const z=p-SH;
  const back=seg(z,3.34,3.4);props.forEach(({o,y,op,d})=>{const k=ss(seg(p,1.04+d*.007,1.1+d*.007))*(1-back);o.position.y=y-(op?0:2.3)*k;o.visible=k<1;if(op)o.material.opacity=op*(1-k)});
  {const k=ss(seg(p,1.045,1.1))*(1-back);pencil.position.y-=.6*k;pencil.visible=k<1}
  const k=eio(seg(p,1.03,1.17)),bob=reduce?0:Math.sin(t*.8)*.025;
  [...parts,isl].forEach((g,i)=>{const m=p<2?1-ss(seg(p,1.04+i*.006,1.09+i*.006)):Math.max(0,back1(seg(z,2.715+i*.005,2.765+i*.005)));if(g===isl)g.scale.setScalar(Math.max(m,1e-4));else{g.scale.x=g.scale.y=Math.max(m,1e-4);g.scale.z*=Math.max(m,1e-4)}g.visible=m>.001});
  if(p>1.03)glass.material.emissiveIntensity*=1-ss(seg(p,1.04,1.1))+ss(seg(z,2.75,2.8));
  worlds.ground.visible=p>1.095&&z<2.75;
  let yaw=yawBase+.1*Math.sin((p-1.2)*9);for(let i=0;i<5;i++)yaw+=Math.PI*2*eio(seg(p,...TR[i]));
  if(k>0){
    q1.setFromAxisAngle(UP,yaw).multiply(q2.setFromEuler(eu.set(.02*Math.sin(t*.7)*(reduce?0:1),0,.018*Math.sin(t*.6+1)*(reduce?0:1)))).multiply(flatQ);
    q1.premultiply(q2.copy(PAPER.quaternion).invert());phone.quaternion.slerp(q1,k);
    v1.copy(I);v1.y+=bob;PAPER.worldToLocal(v1);phone.position.lerp(v1,k);phone.position.y+=.35*Math.sin(Math.PI*k);
  }
  worlds.A0.value=FRONT+yawBase;
  const s0=seg(p,1.228,1.345);
  worlds.W.forEach((w,i)=>{const u=w.u;u.uRad.value=i?0:1;u.uIn.value=i?wipe(p,i-1):1.36*(1-Math.pow(1-s0,1.5));u.uOut.value=i<5?wipe(p,i)*1.0:1.12*seg(z,2.645,2.71);if(i&&p<TR[i-1][0])u.uIn.value=0});
  let g=worlds.gu,n=0;while(n<5&&p>TR[n][0])n++;
  if(!n){g.uA.value=0;g.uB.value=1;g.uRad.value=1;g.uW.value=s0>0?1.3*s0:-1}else{g.uA.value=n;g.uB.value=n+1;g.uRad.value=0;g.uW.value=wipe(p,n-1)}
  if(z>2.645){g.uA.value=6;g.uB.value=0;g.uRad.value=0;g.uW.value=1.1*seg(z,2.645,2.7)}
  g.uHit.value=p<1.2?-1:seg(p,1.2,1.36)*1.6;
  if(z>2.64)poseLaunch(z,t);
  worlds.W[1].route=ss(seg(p,ACT[1][0]+.01,ACT[1][1]-.008));
  phone.updateWorldMatrix(true,false);worlds.root.updateWorldMatrix(false,false);
  worlds.tick(reduce?1:t,p);
}
/* Papel de la cereza en cada mundo, en coordenadas de la isla */
const hop=(P,u,h)=>{const f=cl(u)*(P.length-1),n=Math.min(P.length-2,Math.floor(f)),k=f-n,a=P[n],b=P[n+1];return[mix(a[0],b[0],k),mix(a[1],b[1],k)+h*4*k*(1-k),mix(a[2],b[2],k)]};
const ROLE=[
 {r:.17,f:u=>hop([[-1.25,.95,.18],[-.68,.95,.18],[-.08,.95,.18],[.48,.95,.18],[1.33,.6,.46]],u*1.12,.4),s:u=>-u*9},
 {r:.12,f:u=>{const v=ROUTE[Math.round(worlds.W[1].route*(ROUTE.length-1))];return[v.x,v.y+.125,v.z]},s:u=>-worlds.W[1].route*26},
 {r:.155,f:()=>[-.62,.55,.5],s:u=>u*3},
 {r:.15,f:u=>hop([[-1.4,.36,.3],[-1.0,.36,.12],[-.62,.36,.34],[-.24,.36,.14],[-.7,.36,.3]],u,.5),s:u=>-u*12},
 {r:.15,f:u=>hop([[-.74,.15,.46],[-.74,.15,.46],[-.2,.15,.52],[.42,.15,.5],[1.3,.4,.3]],u*1.05,.34),s:u=>-u*8},
 {r:.17,f:()=>[.32,.165,.6],s:u=>u*1.5}];
const toWorld=a=>worlds.root.localToWorld(new V3(...a));
function poseCherry2(p,t){
  const idle=reduce?0:t,bob=.05*Math.sin(idle*1.4);cBlob.visible=false;
  const port=W/Hh<1,S=new V3(I.x+Math.cos(FRONT)*(port?1.2:2.45),I.y+.75+bob,I.z+Math.sin(FRONT)*2.45);
  let sc=CR,spin=0,tilt=0,vis=true;
  if(p<1.21){
    const a=ss(seg(p,1.02,1.15)),f=seg(p,1.165,1.205);cP.copy(cherry.position);v1.set(I.x,I.y+2.75+bob*(1-f),I.z);cP.lerp(v1,a);cP.y+=.5*Math.sin(Math.PI*a);cP.y-=f*f*3.2;
    sc=mix(CR,.3,a);spin=23+a*5+p*3;tilt=-.2*(1-a);vis=cP.y>I.y-.25;
  }else{
    let i=0;while(i<5&&p>(TR[i][0]+TR[i][1])/2)i++;const R=ROLE[i],u=seg(p,...ACT[i]),here=toWorld(R.f(u));sc=R.r;spin=R.s(u);cP.copy(here);
    if(i===0&&p<ACT[0][0]){const k=seg(p,1.222,ACT[0][0]);v1.copy(I);v1.y-=.1;cP.lerpVectors(v1,here,ss(k));cP.y+=2.1*4*k*(1-k)*(1-.35*k);cP.z+=1.5*4*k*(1-k);vis=k>0;spin=-6*(1-k)*2;tilt=-6.283*(1-ss(k))}
    if(i>0){const k=ss(seg(p,TR[i-1][1]-.035,ACT[i][0]));if(k<1){cP.lerpVectors(S,here,k);cP.y+=.7*4*k*(1-k);spin+=(1-k)*8;tilt=.3*(1-k)}}
    if(i<5){const k=ss(seg(p,ACT[i][1],TR[i][0]+.04));if(k>0){cP.lerpVectors(here,S,k);cP.y+=.8*4*k*(1-k);spin-=k*8;sc=mix(R.r,mix(R.r,ROLE[i+1].r,.5),k);tilt=.3*k}}
  }
  cherry.visible=vis;cherry.position.copy(cP);cherry.scale.setScalar(sc);
  cherry.quaternion.setFromEuler(eu.set(0,spin,tilt+.08*Math.sin(idle*.9),'ZYX'));
  if(p>ACT[1][0]&&p<ACT[1][1]){const v=ROUTE,n=Math.round(worlds.W[1].route*(v.length-1)),a=v[Math.max(0,n-2)],b=v[Math.min(v.length-1,n+2)];v1.set(b.z-a.z,0,a.x-b.x).normalize().transformDirection(worlds.root.matrixWorld);cherry.quaternion.setFromAxisAngle(v1,-worlds.W[1].route*30)}
}
let gK=0;const cA=new THREE.Color(),MID=col('#ffdf95');
function ambience(p,t){
  const z=p-SH;
  const dn=ss(seg(z,3.4,3.5)),lift=z<3.3?flyY(z)-flyY(2.8):fallPos(z).y-I.y,k=ss(seg(p,1.04,1.18))*(1-dn),gk=Math.round(k*24)/24;if(gk!==gK){gK=gk;gobo(gk)}
  const m=[seg(p,1.205,1.33),...TR.map(([a,b])=>seg(p,a+.01,b+.02)),seg(z,2.82,2.92),seg(z,3.39,3.5)];let i=0;while(i<7&&m[i]>=1)i++;
  const A=MOOD[i],B=MOOD[i+1],w=m[i],e=ss(w),L=(n)=>mix(A[n],B[n],e);
  tu.tA.value.copy(A.tb);tu.tB.value.copy(B.tb);tu.tR.value=w>=1?90:w<=0?0:.2+46*Math.pow(w,2.4);if(i>5){tu.tA.value.lerp(B.tb,e);tu.tR.value=0}
  if(i>5){const f=ss(w);BG.lerpColors(A.bg,MID,f);BG.lerp(cA.lerpColors(MID,B.bg,f),f)}else BG.lerpColors(A.bg,B.bg,ss(seg(w,.15,1)));scene.fog.color.copy(BG);
  sun.color.lerpColors(A.sc,B.sc,e);sun.intensity=L('si');fill.color.lerpColors(A.hs,B.hs,e);fill.groundColor.lerpColors(A.hg,B.hg,e);fill.intensity=L('hi');scene.environmentIntensity=L('en');rim.intensity=L('ri');
  const x0=z>3?FT.x+.4:mix(1.9,4.3,ss(seg(p,.45,.6))),z0=z>3?1.4:.8,IX=mix(I.x,FT.x,z>3.3?ss(seg(z,3.38,3.5)):0);
  sun.target.position.set(mix(x0,IX,k),mix(0,I.y+lift,k),mix(z0,z>2.9&&z<3.38?0:I.z,k));v1.lerpVectors(A.so,B.so,e);
  sun.position.set(sun.target.position.x+mix(-11.2+(reduce?0:.05*Math.sin(t*.5)),v1.x,k),mix(12.5,I.y+lift+v1.y,k),mix(z0-7.3,I.z+v1.z,k));sun.shadow.normalBias=mix(.045,.022,k);sun.angle=mix(.47,.7,k);sun.penumbra=mix(.6,1,k);table.material.envMapIntensity=L('en')*mix(1,.3,k);tu.tK.value=k;rim.color.lerpColors(A.hs,B.hs,e);finM.uniforms.gl.value=mix(mix(.5,.2,k),.55,ss(seg(p,2.1,2.2))*(1-ss(seg(p,2.38,2.46))));
  const n=ss(seg(p,2.14,2.2))*(1-ss(seg(p,2.38,2.42)));spot1.intensity=n*(2.6+.5*Math.sin(t*3));spot2.intensity=n*2.2;
  document.body.classList.toggle('dark',p>2.12&&p<2.43);document.body.classList.toggle('end',z>3.575);document.body.classList.toggle('busy',z>2.83&&z<3.5);
}

/* Cámara: un único plano. sx/sy desplazan el sujeto en el encuadre para dejar sitio al texto */
const K=[
 {p:0,   c:[3.1,4.9,7.2], t:[0,4.35,0], f:24, sx:.2, sy:-.02, a:1.5},
 {p:.1,  c:[2.7,4.6,6.9], t:[0,4.0,0], f:25, sx:.17,sy:0, a:1.5},
 {p:.19, c:[2.0,3.1,5.9], t:[0,2.0,0], f:29, sx:.03,sy:0, a:1.1},
 {p:.25, c:[1.5,2.55,4.5],t:[0,1.45,0],f:29, sx:0,  sy:0, a:1.3},
 {p:.295,c:[.5,3.3,3.9],  t:[0,1.35,0],f:29, sx:.02,sy:0, a:1.0},
 {p:.35, c:[.05,5.6,1.75],t:[0,1.2,0], f:29, sx:.2, sy:0, a:.5},
 {p:.44, c:[-.25,5.2,1.5],t:[0,1.2,0], f:29, sx:.2, sy:0, a:.5},
 {p:.5,  c:[-1.2,4.6,6.6],t:[1.5,2.2,0],f:33, sx:0, sy:0, a:.8},
 {p:.56, c:[2.0,3.7,6.6], t:[4.4,.5,.5],f:32, sx:.1,sy:0, a:.9},
 {p:.64, c:[3.6,5.3,6.3], t:[5.0,.1,.5],f:33, sx:.2,sy:0, a:.6},
 {p:.76, c:[4.2,6.3,5.4], t:[5.1,.1,.55],f:34,sx:.2,sy:0, a:.45},
 {p:.84, c:[4.6,5.4,7.2], t:[5.1,.9,.5],f:33, sx:.12,sy:0,a:.6},
 {p:.91, c:[4.6,3.9,10], t:[5.9,2.2,.9],f:30,sx:.12,sy:0,a:.9},
 {p:1,   c:[5.0,3.1,12],t:[6.65,2.62,1.6],f:25,sx:.19,sy:0,a:1.7}];
/* Desde aquí la cámara orbita la isla: azimut, elevación, distancia y altura de la mirada */
const orb=(p,az,el,d,ly,f,sx,a)=>K.push({p,c:[I.x+d*Math.sin(az)*Math.cos(el),I.y+ly+d*Math.sin(el),I.z+d*Math.cos(az)*Math.cos(el)],t:[I.x,I.y+ly,I.z],f,sx,sy:0,a});
orb(1.12,-.12,.5,10.6,.2,27,.17,1);orb(1.2,-.12,.62,8.8,.2,28,.17,.9);orb(1.27,-.14,.42,9.9,.6,28,.18,.9);
orb(1.36,-.18,.25,9.2,.74,28,.19,.9);orb(1.44,-.02,.24,8.9,.74,28,.19,.9);orb(1.505,0,.42,10.8,.5,28,.18,.7);
orb(1.6,-.1,.64,9.2,.26,28,.19,.9);orb(1.75,.1,.5,8.5,.34,28,.19,.9);orb(1.825,0,.36,10.8,.6,28,.18,.7);
orb(1.92,-.14,.22,9.3,.76,28,.19,.9);orb(2.05,.06,.19,8.9,.78,28,.19,.9);orb(2.125,0,.36,10.8,.6,28,.18,.7);
orb(2.22,-.14,.17,9.9,.92,28,.19,.8);orb(2.37,.06,.22,9.3,.86,28,.19,.8);orb(2.44,0,.36,10.8,.6,28,.18,.7);
orb(2.535,-.1,.2,9.2,.74,28,.19,.9);orb(2.7,.06,.16,8.5,.8,28,.19,.9);orb(2.78,0,.36,10.8,.6,28,.18,.7);
orb(2.54+SH,-.1,.26,9.2,.6,28,.19,.9);orb(SC2,.02,.22,8.8,.62,28,.19,.9);
/* Escena 3: la cámara sigue al móvil hasta el cielo y a la cereza de vuelta a la mesa */
const at=(p,c,t,f,sx,a)=>K.push({p:p+SH,c,t,f,sx,sy:0,a});
at(2.735,[I.x-.9,2.9,I.z+12.2],[I.x,2.85,I.z],28,.19,1);
at(2.8,[I.x-1.3,1.75,I.z+11.8],[I.x,3.15,I.z],28,.19,1);
for(let p=2.825;p<2.99;p+=.0275){const y=flyY(p-.006)+.35,e=seg(p,2.8,3);at(p,[I.x-1.3+.9*e,Math.max(1.8,y-.9+1.1*e),mix(I.z+11.8,C.z+12.2,e)],[mix(I.x,C.x,e),y,mix(I.z,C.z,e)],28,.19,1)}
at(3.04,[C.x-.25,C.y+.1,C.z+9.4],[C.x,C.y,C.z],28,.19,1.1);
at(3.1,[C.x-.5,C.y+.15,C.z+11.2],[C.x,C.y,C.z],28,.18,.9);
at(3.24,[C.x-.9,C.y+.1,C.z+12.3],[C.x,C.y-.05,C.z],28,.18,.8);
at(3.36,[C.x-.4,C.y-.1,C.z+11.6],[C.x,C.y-.15,C.z],28,.18,.8);
for(let p=3.395;p<3.53;p+=.0225){const f=fallPos(p-.006),e=ss(seg(p,3.37,3.55));at(p,[mix(C.x-.4,FT.x+1.6,e),mix(f.y+.3,4.1,ss(seg(p,3.47,3.55))),mix(C.z+11.6,FT.z+11.3,e)],[mix(f.x,FT.x,ss(seg(p,3.47,3.55))),mix(f.y,FT.y,ss(seg(p,3.47,3.55))),mix(f.z,FT.z,e)],mix(28,27,e),mix(.12,.2,e),.9)}
at(3.56,[FT.x+1.5,4.2,FT.z+11.2],[FT.x,FT.y,FT.z],27,.2,1);
at(3.74,[FT.x+.5,3.55,FT.z+10.4],[FT.x,FT.y,FT.z],27,.2,1.2);
const flat=K.map(k=>[...k.c,...k.t,k.f,k.sx,k.sy,k.a]);
const cam=new Float32Array(10);
function camAt(p){ // Hermite monótono por componente: continuo y sin rebasarse
  let i=0;while(i<K.length-2&&p>K[i+1].p)i++;
  const h=K[i+1].p-K[i].p,t=cl((p-K[i].p)/h);
  for(let c=0;c<10;c++){
    const d=j=>j<0||j>=K.length-1?0:(flat[j+1][c]-flat[j][c])/(K[j+1].p-K[j].p);
    const m=j=>{const a=d(j-1),b=d(j);return a*b<=0?0:2*a*b/(a+b)};
    const t2=t*t,t3=t2*t;cam[c]=(2*t3-3*t2+1)*flat[i][c]+(t3-2*t2+t)*h*m(i)+(-2*t3+3*t2)*flat[i+1][c]+(t3-t2)*h*m(i+1);
  }
}

/* ───────── Postproceso: profundidad de campo, brillo y grano ───────── */
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;const qs=new THREE.Scene();qs.add(quad);const qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
let rtS,rtD;
const dofM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:VS,uniforms:{tC:{value:null},tZ:{value:null},px:{value:new V2()},n:{value:.1},f:{value:80},foc:{value:8},ap:{value:1},mx:{value:16},stp:{value:1.25}},fragmentShader:`
 varying vec2 v;uniform sampler2D tC,tZ;uniform vec2 px;uniform float n,f,foc,ap,mx,stp;
 float lin(vec2 u){float d=texture2D(tZ,u).x*2.-1.;return 2.*n*f/(f+n-d*(f-n));}
 float coc(float z){return min(abs(1./foc-1./z)*foc*ap*mx*1.35,1.*mx);}
 void main(){float cz=lin(v),cs=coc(cz);vec3 c=min(texture2D(tC,v).rgb,vec3(12.));float tot=1.,r=stp;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*.8;
  for(float a=j;r<mx;a+=2.39996323){vec2 u=v+vec2(cos(a),sin(a))*px*r;vec3 s=min(texture2D(tC,u).rgb,vec3(12.));float z=lin(u),k=coc(z);if(z>cz)k=clamp(k,0.,cs*2.);float m=smoothstep(r-.5,r+.5,k);c+=mix(c/tot,s,m);tot+=1.;r+=stp/r;}
  gl_FragColor=vec4(c/tot,1.);}`});
const finM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:VS,uniforms:{tC:{value:null},tm:{value:0},asp:{value:1},gl:{value:.5},px:{value:new V2()}},fragmentShader:`
 varying vec2 v;uniform sampler2D tC;uniform float tm,asp,gl;uniform vec2 px;
 vec3 neutral(vec3 c){float s=.8-.04,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float dd=1.-s;float np=1.-dd*dd/(p+dd-s);c*=np/p;float g=1.-1./(d*(p-np)+1.);return mix(c,vec3(np),g);}
 vec3 glow(vec2 u){vec3 s=vec3(0.);for(int l=3;l<7;l++){float L=float(l),k=exp2(L);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*px*k;s+=max(textureLod(tC,u+o,L).rgb-.85,0.);}}return s/16.;}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+tm)*43758.5453);}
 vec3 T(vec2 u){return textureLod(tC,u,0.).rgb;}
 float L(vec3 c){c=c/(1.+c);return dot(c,vec3(.299,.587,.114));}
 // Suavizado de bordes
 vec3 aa(vec2 u){vec3 m=T(u);float M=L(m),a=L(T(u+px*vec2(-1.,-1.))),b=L(T(u+px*vec2(1.,-1.))),c=L(T(u+px*vec2(-1.,1.))),d=L(T(u+px));float mn=min(M,min(min(a,b),min(c,d))),mx=max(M,max(max(a,b),max(c,d)));if(mx-mn<.018)return m;
  vec2 D=vec2((c+d)-(a+b),(a+c)-(b+d));float s=1./(min(abs(D.x),abs(D.y))+max((a+b+c+d)*.03,.006));D=clamp(D*s,-8.,8.)*px;vec3 A=.5*(T(u-D/6.)+T(u+D/6.)),B=A*.5+.25*(T(u-D*.5)+T(u+D*.5));float l=L(B);return(l<mn||l>mx)?A:B;}
 void main(){vec3 c=aa(v);c+=glow(v)*gl;vec2 q=(v-.5)*vec2(min(asp,1.6),1.);c*=1.-.24*smoothstep(.4,1.1,length(q));c=neutral(c*1.12);
  c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy)-.5)*.022;gl_FragColor=vec4(c,1.);}`});
/* Niveles de calidad. Se baja primero lo que menos se nota: desenfoque, luego sombras y al final nitidez.
   d nitidez · mx tamaño del desenfoque · st paso entre muestras · sh sombras · ev cada cuántas imágenes se rehacen con la escena quieta · aa suavizado */
const LEVELS=LITE?[
 {d:1.5,mx:.7,st:2.4,sh:1024,ev:3,aa:2},{d:1.5,mx:.45,st:2.8,sh:1024,ev:3,aa:2},{d:1.5,mx:0,st:3,sh:1024,ev:4,aa:2},
 {d:1.5,mx:0,st:3,sh:768,ev:5,aa:2},{d:1.25,mx:0,st:3,sh:768,ev:5,aa:2},{d:1,mx:0,st:3,sh:512,ev:6,aa:0}]:[
 {d:1.312,mx:1,st:1.5,sh:2048,ev:2,aa:4},{d:1.312,mx:.75,st:2.4,sh:2048,ev:2,aa:4},{d:1.312,mx:.45,st:2.8,sh:1024,ev:3,aa:4},
 {d:1.15,mx:0,st:3,sh:1024,ev:4,aa:4},{d:1,mx:0,st:3,sh:1024,ev:4,aa:0}];
let W=1,Hh=1,dpr=1,level=DEV0&&Q.has('nivel')?Math.min(LEVELS.length-1,+Q.get('nivel')):0;
function setLevel(n){
  const a=LEVELS[level],b=LEVELS[n];level=n;
  if(a.sh!==b.sh){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(b.sh,b.sh)}
  if(a.d!==b.d||a.aa!==b.aa)resize();else blur();
}
function blur(){const l=LEVELS[level];dofM.uniforms.mx.value=cl(Math.round(Hh*dpr)/64,9,24)*l.mx;dofM.uniforms.stp.value=l.st}
function resize(){
  W=innerWidth;Hh=canvas.clientHeight||innerHeight;dpr=Math.min(devicePixelRatio||1,LEVELS[level].d);
  renderer.setPixelRatio(dpr);renderer.setSize(W,Hh,false);const w=Math.round(W*dpr),h=Math.round(Hh*dpr);
  rtS?.dispose();rtS?.depthTexture?.dispose();rtD?.dispose();
  rtS=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:LEVELS[level].aa,depthTexture:new THREE.DepthTexture(w,h,THREE.UnsignedIntType)});
  rtD=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false});
  dofM.uniforms.tC.value=rtS.texture;dofM.uniforms.tZ.value=rtS.depthTexture;dofM.uniforms.px.value.set(1/w,1/h);blur();
  finM.uniforms.tC.value=rtD.texture;finM.uniforms.px.value.set(1/w,1/h);finM.uniforms.asp.value=W/Hh;camera.aspect=W/Hh;
}
/* En móvil la barra del navegador aparece y desaparece al hacer scroll: el lienzo mide la pantalla grande y no se rehace */
addEventListener('resize',()=>{if(innerWidth!==W||Math.abs(canvas.clientHeight-Hh)>1)resize()});sun.shadow.mapSize.setScalar(LEVELS[level].sh);renderer.shadowMap.autoUpdate=false;resize();

/* ───────── Bucle ───────── */
const chaps=[...document.querySelectorAll('.chap')].map(e=>({e,a:+e.dataset.in,b:+e.dataset.out,v:+(e.dataset.outV??e.dataset.out)}));
const look=new V3(),mouse=new V2(),ms=new V2();
if(!reduce&&matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>mouse.set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5));
const DEV=DEV0; // ayudas de prueba, solo en local
const goal=()=>DEV&&window.__p!=null?window.__p:DEV&&Q.has('p')?+Q.get('p'):END*cl(scrollY/(document.documentElement.scrollHeight-innerHeight));
let P=goal();
function update(p,t){
  poseCherry(Math.min(p,1),t);cherry.scale.setScalar(CR);posePencil(Math.min(p,1));posePhone(Math.min(p,1),t);poseIsland(p,t);poseFinale(p-SH,t);if(p-SH>2.66)poseCherry3(p-SH,t);else if(p>1.02)poseCherry2(p,t);
  pu.uTrail.value=p<A.land?0:ss(seg(p,A.land,A.lapEnd))*1.01;
  if(p<1.1){crown.material=liquid;crown.position.set(0,LEVEL+.62,0);crown.scale.setScalar(CS);setCrown(seg(p,A.hit,A.hit+.075))}else{crown.material=milk;crown.scale.setScalar(CS*1.25);crown.position.set(I.x,I.y+.05+.62*1.25,I.z);setCrown(seg(p,1.2,1.265))}if(p<A.hit)drops.visible=false;else if(p<1.15)setDrops(p<A.hit?0:seg(p,A.hit,A.hit+.115),p<A.out+.004?0:seg(p,A.out+.004,A.out+.1));
  cu.uT.value=reduce?0:t;cu.uHit.value=p<A.hit?-1:seg(p,A.hit,A.hit+.14)*1.5;cu.uHit2.value=p<A.out?-1:seg(p,A.out,A.out+.12)*1.5;
  cu.uArt.value=ss(seg(p,A.art,A.art+.045))*(1-ss(seg(p,A.out-.008,A.out+.012)));cu.uSwirl.value=1-ss(seg(p,A.art,A.art+.07));
  ambience(p,t);
  camAt(p);const por=W/Hh<1;yawBase=por?-1.02:-.42;const wide=cl((W/Hh-1)/.6);
  camera.position.set(cam[0],cam[1],cam[2]);look.set(cam[3],cam[4],cam[5]);if(por){const d=.42*ss(seg(p-SH,3.42,3.55));look.x-=d;camera.position.x-=d}
  const dist=camera.position.distanceTo(look);
  if(por)camera.position.sub(look).multiplyScalar(mix(mix(1.12,1.42,ss(seg(p,.03,.16)))+.3*ss(seg(p,1.04,1.18))+.16*ss(seg(p-SH,3.42,3.55)),1.05,cl((W/Hh-.45)/.55))).add(look);
  ms.lerp(mouse,.05);camera.position.x+=ms.x*.05*dist;camera.position.y-=ms.y*.035*dist;
  camera.up.set(0,1,0);camera.lookAt(look);camera.fov=cam[6];
  camera.setViewOffset(W,Hh,por?0:-cam[7]*W*mix(.75,1,wide),por?Hh*(cam[7]>.1?.16:.04):cam[8]*Hh,W,Hh);
  camera.updateProjectionMatrix();
  dofM.uniforms.foc.value=camera.position.distanceTo(look);dofM.uniforms.ap.value=cam[9];
  chaps.forEach(({e,a,b,v})=>{if(por)b=v;const o=ss(seg(p,a,a+.03))*(1-ss(seg(p,b,b+.025)));e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';e.style.transform=`translateY(${(1-ss(seg(p,a,a+.03)))*36-ss(seg(p,b,b+.025))*36}px)`});
}
const pass=(m,rt)=>{quad.material=m;renderer.setRenderTarget(rt);renderer.render(qs,qc)};
function draw(t){renderer.setRenderTarget(rtS);renderer.render(scene,camera);pass(dofM,rtD);finM.uniforms.tm.value=reduce?0:t%7;pass(finM,null)}
/* Sombras: con la escena quieta no hace falta rehacerlas en cada imagen */
let shP=-1,shN=0,still=0;const shSun=new V3();
function shadows(p){
  if(Math.abs(p-shP)>2e-5||sun.position.distanceToSquared(shSun)>1e-4||++shN>=LEVELS[level].ev){renderer.shadowMap.needsUpdate=true;shP=p;shN=0;shSun.copy(sun.position)}
}
/* Ajuste automático: apunta a 60 por segundo, o a lo que permita la pantalla (30 en ahorro de batería) */
let last=0,base=1/60,win=[],calm=30;
function adapt(dt){
  if(calm>0){calm--;return}
  if(dt>.25)return; // parón suelto: aviso del sistema, cambio de pestaña…
  win.push(dt);if(win.length<40)return;
  const avg=win.reduce((a,b)=>a+b)/win.length;win=[];
  if(avg>Math.max(base,1/60)*1.2&&level<LEVELS.length-1){setLevel(level+1);calm=20}
}
function loop(ms0){
  requestAnimationFrame(loop);
  const t=ms0/1000,raw=t-last,dt=Math.min(.1,raw),g=goal();
  still=Math.abs(g-P)<2e-5?still+raw:0;
  if(LITE&&still>2&&raw<1/40)return; // en reposo, el móvil dibuja la mitad: menos calor y batería
  last=t;P=reduce||DEV&&window.__p!=null?g:P+(g-P)*(1-Math.exp(-dt*5.5));
  update(P,t);shadows(P);draw(t);
  if(still<1&&!document.hidden){adapt(raw);meter?.add(P,raw)}else{win=[];calm=Math.max(calm,8)}
}
/* ───────── ?medir: resumen de fluidez por escena. No envía nada a ningún sitio ───────── */
const meter=Q.has('medir')?(()=>{
  const N=[['Cereza',0],['Café',.2],['Papel',.5],['Móvil',.84],['Entrada',1.05],['Tienda',1.27],['Ciudad',1.5],['Museo',1.82],['Festival',2.12],['Asoma',2.44],['Miette',2.78],['Despegue',3.0],['Muro',3.33],['Caída',3.7],['Final',3.88]],D=N.map(()=>[]);
  const el=document.createElement('div');el.id='medir';document.body.append(el);let n=0,buf=[],done=false;
  const gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),gpu=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  const f=a=>Math.round(1/(a.reduce((p,c)=>p+c)/a.length)),worst=a=>Math.round(1/[...a].sort((p,c)=>c-p)[Math.floor(a.length*.05)]);
  const info=()=>`${innerWidth}×${innerHeight} · x${devicePixelRatio} · pantalla ${Math.round(1/base)}/s · calidad ${LEVELS.length-level}/${LEVELS.length}${LITE?' ligera':''}`;
  const table=()=>{const rows=N.map(([a],i)=>D[i].length>8?[a,f(D[i]),worst(D[i])]:[a,'–','–']);
    el.className='fin';el.innerHTML='<b>Fluidez por escena</b><p></p><table><tr><th>Escena</th><th>Media</th><th>Peor momento</th></tr></table><small></small><button type="button">Repetir</button>';
    el.querySelector('p').textContent=info();el.querySelector('small').textContent='Imágenes por segundo. '+gpu;const tb=el.querySelector('table');
    rows.forEach(([a,b,c])=>{const tr=tb.insertRow();[a,b,c].forEach(v=>tr.insertCell().textContent=v);if(b<45)tr.className='mal'});
    el.querySelector('button').onclick=()=>{D.forEach(d=>d.length=0);done=false;el.className='';scrollTo(0,0)}};
  return{add(p,dt){if(done||dt>.25)return;let i=N.length-1;while(i&&p<N[i][1])i--;D[i].push(dt);buf.push(dt);if(++n%20===0){el.textContent=`${N[i][0]} · ${f(buf)}/s · calidad ${LEVELS.length-level}/${LEVELS.length}`;buf=[]}if(p>END-.015){done=true;table()}}};
})():null;
/* Ritmo real de la pantalla, medido sin dibujar nada */
const cadence=()=>new Promise(ok=>{const a=[];let l=0;const k=n=>{if(l)a.push(n-l);l=n;a.length<24?requestAnimationFrame(k):ok(cl(a.slice(4).sort((x,y)=>x-y)[8]/1000,1/144,1/28))};requestAnimationFrame(k)});
if(DEV)window.__dbg={scene,camera,renderer,K,flat,update,draw,A,setLevel,LITE,get level(){return level},get base(){return base}};
renderer.compileAsync(scene,camera).then(()=>{for(const p of[2.56,2.68,2.95,3.04,3.19,3.29,3.37,3.54,3.79,3.94,4.06,.26,.5,.78,.829,.9,1,1.08,1.18,1.23,1.4,1.5,1.7,1.82,1.98,2.12,2.3,2.44,2.6,P]){update(p,0);renderer.shadowMap.needsUpdate=true;draw(0)}window.__ready=1;document.body.classList.remove('nogl');document.getElementById('loader').classList.add('done');cadence().then(b=>{base=b;requestAnimationFrame(loop)})}).catch(e=>{document.body.classList.add('nogl');console.error(e)});

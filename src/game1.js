<script>
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TOUCH=matchMedia('(pointer:coarse)').matches;
const PHONE=TOUCH&&Math.min(screen.width,screen.height)<700;if(PHONE)document.body.classList.add('phone');

/* ---------- Rendu cel-shading, nuit gothique ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:2));
renderer.setSize(innerWidth,innerHeight);
$('stage').appendChild(renderer.domElement);
const scene=new THREE.Scene();
/* ---------- Ciel : dôme dégradé, nuit étoilée, lune (on peut lever les yeux) ---------- */
scene.background=new THREE.Color(0x0c0824);
const sky=new THREE.Group();scene.add(sky);
{const geo=new THREE.SphereGeometry(320,32,20),pos=geo.attributes.position,cols=[];
 const stops=[[-.05,0xc8506a],[.08,0x6a2a78],[.25,0x2a1658],[.55,0x0c0824],[1,0x05030f]],c=new THREE.Color(),c2=new THREE.Color();
 for(let i=0;i<pos.count;i++){const y=pos.getY(i)/320;let j=0;while(j<stops.length-2&&y>stops[j+1][0])j++;
   const[a0,ca]=stops[j],[a1,cb]=stops[j+1],k=Math.max(0,Math.min(1,(y-a0)/(a1-a0)));c.set(ca).lerp(c2.set(cb),k);cols.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 sky.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false})));
 // étoiles : deux couches qui scintillent en décalé, plus nombreuses vers le zénith
 const mk=(n,size,col)=>{const p=[];for(let i=0;i<n;i++){const u=Math.pow(Math.random(),.6),th=Math.random()*6.283,y=.06+u*.94,r=Math.sqrt(1-y*y);p.push(Math.cos(th)*r*300,y*300,Math.sin(th)*r*300)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
   const m=new THREE.Points(g,new THREE.PointsMaterial({color:col,size,sizeAttenuation:false,transparent:true,fog:false,depthWrite:false}));sky.add(m);return m};
 sky.userData.stars=[mk(900,1.6,0xffffff),mk(500,2.4,0xfff1c8),mk(120,3.4,0xc8d8ff)];
 // voie lactée : une bande de petites étoiles
 {const p=[];for(let i=0;i<1400;i++){const a=Math.random()*6.283,w=(Math.random()+Math.random()-1)*.12,v=new THREE.Vector3(Math.cos(a),w,Math.sin(a)).normalize();
   v.applyAxisAngle(new THREE.Vector3(1,0,.3).normalize(),1.1);if(v.y<.05)v.y=-v.y+.05;v.normalize().multiplyScalar(298);p.push(v.x,v.y,v.z)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  sky.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xd8c8ff,size:1.2,sizeAttenuation:false,transparent:true,opacity:.55,fog:false,depthWrite:false})))}
 // lune, dans la direction de la lumière lunaire, avec un halo
 const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');
 let gr=x.createRadialGradient(128,128,40,128,128,128);gr.addColorStop(0,'rgba(216,208,255,.55)');gr.addColorStop(1,'rgba(216,208,255,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);
 x.fillStyle='#f4eedc';x.beginPath();x.arc(128,128,44,0,6.283);x.fill();x.fillStyle='rgba(150,140,170,.35)';
 for(const[cx,cy,r]of[[112,116,9],[140,138,12],[122,148,6],[146,108,5]]){x.beginPath();x.arc(cx,cy,r,0,6.283);x.fill()}
 const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),fog:false,depthWrite:false,transparent:true}));
 moon.position.set(-20,30,-10).normalize().multiplyScalar(290);moon.scale.setScalar(70);sky.add(moon)}
scene.fog=new THREE.Fog(0x2a1a4a,70,200);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,0.1,500);if(innerWidth<innerHeight){camera.fov=Math.min(85,60/Math.max(.62,innerWidth/innerHeight)**.55);camera.updateProjectionMatrix()}
const fovFit=()=>{camera.fov=camera.aspect<1?Math.min(85,60/Math.max(.62,camera.aspect)**.55):60};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;fovFit();camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.5:2));renderer.setSize(innerWidth,innerHeight)});

scene.add(new THREE.AmbientLight(0xa898ff,0.42));
const moonL=new THREE.DirectionalLight(0xd8d0ff,0.85);moonL.position.set(-20,30,-10);scene.add(moonL);

// ombrage en 3 paliers nets
const gradientMap=new THREE.DataTexture(new Uint8Array([70,70,70,255,165,165,165,255,255,255,255,255]),3,1);
gradientMap.minFilter=gradientMap.magFilter=THREE.NearestFilter;gradientMap.needsUpdate=true;
const toonMats={},flatMats={},outMats={};
const toonMat=c=>toonMats[c]||(toonMats[c]=new THREE.MeshToonMaterial({color:c,gradientMap}));
const flatMat=c=>flatMats[c]||(flatMats[c]=new THREE.MeshBasicMaterial({color:c}));
// contour noir épais : coque inversée gonflée le long des normales (marche aussi en instancié)
const outMat=t=>outMats[t]||(outMats[t]=new THREE.ShaderMaterial({uniforms:{t:{value:t}},side:THREE.BackSide,
  vertexShader:'uniform float t;void main(){vec4 p=vec4(position+normal*t,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}',
  fragmentShader:'void main(){gl_FragColor=vec4(.08,.06,.12,1.);}'}));
function toon(geo,color,t=.045){const m=new THREE.Mesh(geo,toonMat(color));if(t)m.add(new THREE.Mesh(geo,outMat(t)));return m}
function flat(geo,color,t=0){const m=new THREE.Mesh(geo,flatMat(color));if(t)m.add(new THREE.Mesh(geo,outMat(t)));return m}
function at(o,x,y,z){o.position.set(x,y,z);return o}
// géométries partagées : on ne recrée jamais deux fois la même (sinon la mémoire de la carte graphique gonfle à chaque chauve)
const GC=new Map();function G(K,...a){let m=GC.get(K);if(!m)GC.set(K,m={});const k=a.join();return m[k]||(m[k]=new K(...a))}
const sph=(r,w=16,h=12)=>G(THREE.SphereGeometry,r,w,h),cyl=(a,b,h,s=14)=>G(THREE.CylinderGeometry,a,b,h,s),cap=(r,l)=>G(THREE.CapsuleGeometry,r,l,4,12),box=(x,y,z)=>G(THREE.BoxGeometry,x,y,z);
const blobGeo=new THREE.CircleGeometry(1,20),blobMat=new THREE.MeshBasicMaterial({color:0x15101f,transparent:true,opacity:.3,depthWrite:false});
function blob(r){const b=new THREE.Mesh(blobGeo,blobMat);b.rotation.x=-Math.PI/2;b.position.y=.03;b.scale.setScalar(r);return b}
// objets répétés : un seul appel de dessin (+ un pour le contour)
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
function inst(geo,color,list,t=0,basic=false){
  const m=new THREE.InstancedMesh(geo,basic?flatMat(color):toonMat(color),list.length);
  list.forEach((o,i)=>{_e.set(o.rx||0,o.ry||0,o.rz||0,o.ord||'XYZ');_q.setFromEuler(_e);_s.set(o.sx||o.s||1,o.sy||o.s||1,o.sz||o.s||1);_m4.compose(_v.set(o.x,o.y,o.z),_q,_s);m.setMatrixAt(i,_m4)});
  scene.add(m);
  if(t){const o=new THREE.InstancedMesh(geo,outMat(t),list.length);o.instanceMatrix=m.instanceMatrix;scene.add(o)}
  return m;
}
function label(txt,w,h,font,col='#fffaf0',bg=null){
  const cv=document.createElement('canvas');cv.width=w*64;cv.height=h*64;const c=cv.getContext('2d');
  if(bg){c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height)}
  c.fillStyle=col;c.font=font;c.textAlign='center';c.textBaseline='middle';c.lineWidth=6;c.strokeStyle='#15101f';
  c.strokeText(txt,cv.width/2,cv.height/2+2);c.fillText(txt,cv.width/2,cv.height/2+2);
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));
}

const C={ink:0x15101f,yl:0xffd23f,pk:0xff4f8b,cy:0x3ad7ff,vi:0x6b4cff,gr:0x4fd6a8,wh:0xfffaf0,or:0xff8a3d,red:0xff3b3b,skin:0xffcfa8,
  stone:0x7d7396,stoneD:0x5e5578,roof:0x2b1f4a,wood:0x7a4a2a,path:0xcdbd9c};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- Le parcours : route, pont-levis, trois chemins, donjon ---------- */
// x vers la droite, z vers le donjon. Les chauves arrivent de z=-84, passent le pont-levis
// au-dessus des douves (z -67 à -57), entrent par la porte, puis prennent un des trois chemins.
const WX=42,WZ0=-56.5,WZ1=56.5;
const ENTRY=[[0,-84],[0,-46]],EXIT=[[0,40],[0,47]];
const BRANCHES=[
  {name:'le chemin des Tombes',pts:[[0,-46],[-12,-46],[-30,-40],[-30,-26],[-14,-20],[-14,-8],[-32,-2],[-32,14],[-16,20],[-16,32],[-6,36],[0,40]]},
  {name:'l\'allée des Zigzags',pts:[[0,-46],[0,-38],[-6,-32],[6,-26],[-6,-18],[6,-10],[-6,-2],[6,6],[-6,14],[6,22],[0,30],[0,40]]},
  {name:'le tour des Remparts',pts:[[0,-46],[16,-46],[32,-40],[32,-24],[16,-24],[16,-10],[32,-10],[32,6],[16,6],[16,20],[30,24],[22,34],[6,36],[0,40]]},
  // 4e chemin : les chauves arrivent par la poterne de l'est (sans pont-levis) et rejoignent le tour des Remparts
  {name:'la poterne de l\'Est',side:1,pts:[[84,-10],[42,-10],[32,-10],[32,6],[16,6],[16,20],[30,24],[22,34],[6,36],[0,40]]}
];
const SIDE_B=3;
function mkPath(pts){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,L,len:L[L.length-1]}}
const PATHS=BRANCHES.map(b=>mkPath(b.side?[...b.pts,EXIT[1]]:[ENTRY[0],...b.pts,EXIT[1]]));
const BRIDGE_D=16.4; // distance où commence le pont (z≈-67.6)
function pathAt(P,d){
  d=Math.max(0,Math.min(P.len,d));let i=1;while(i<P.L.length-1&&P.L[i]<d)i++;
  const a=P.pts[i-1],b=P.pts[i],sl=P.L[i]-P.L[i-1]||1,k=(d-P.L[i-1])/sl,dx=(b[0]-a[0])/sl,dz=(b[1]-a[1])/sl;
  return{x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,dx,dz};
}
// segments dans la cour (pour les pièges, les socles et le décor)
const SEGS=[[0,-55.5,0,-46]];
for(const b of BRANCHES)for(let i=1;i<b.pts.length;i++)SEGS.push([...b.pts[i-1],...b.pts[i]]);
SEGS.push([0,40,0,47]);
function segPt(x,z,s){const dx=s[2]-s[0],dz=s[3]-s[1],l2=dx*dx+dz*dz||1;const k=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/l2));return[s[0]+dx*k,s[1]+dz*k]}
function nearestPathPt(x,z){let best=null;for(const s of SEGS){const[px,pz]=segPt(x,z,s),d=Math.hypot(px-x,pz-z);if(!best||d<best.d)best={x:px,z:pz,d}}return best}
const distPath=(x,z)=>nearestPathPt(x,z).d;

/* ---------- Sol, chemins pavés ---------- */
{const g=new THREE.Mesh(new THREE.CircleGeometry(220,48),toonMat(0x27423a));g.rotation.x=-Math.PI/2;scene.add(g);
 const court=new THREE.Mesh(new THREE.PlaneGeometry(WX*2,WZ1-WZ0),toonMat(0x4e4766));court.rotation.x=-Math.PI/2;at(court,0,.01,(WZ0+WZ1)/2);scene.add(court);
 const flags=[];for(let i=0;i<240;i++){const x=(rnd()-.5)*80,z=WZ0+1+rnd()*(WZ1-WZ0-2);if(distPath(x,z)>2)flags.push({x,y:.015,z,rx:-Math.PI/2,rz:rnd(),sx:1.2+rnd(),sy:1+rnd()*.8})}
 inst(new THREE.PlaneGeometry(1,1),0x5a5276,flags);
 const tufts=[];for(let i=0;i<70;i++){const a=rnd()*6.28,r=50+rnd()*120;tufts.push({x:Math.cos(a)*r,y:.01,z:Math.sin(a)*r,rx:-Math.PI/2,s:2+rnd()*4})}
 inst(new THREE.CircleGeometry(1,12),0x213a33,tufts);}
function strip(a,b,w,y,color){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),toonMat(color));m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,Math.atan2(dx,dz),0);at(m,(a[0]+b[0])/2,y,(a[1]+b[1])/2);scene.add(m)}
function joint(p,r,y,color){const m=new THREE.Mesh(new THREE.CircleGeometry(r,20),toonMat(color));m.rotation.x=-Math.PI/2;at(m,p[0],y,p[1]);scene.add(m)}
{const segs=[[[0,-84],[0,-67.4]],...SEGS.map(s=>[[s[0],s[1]],[s[2],s[3]]])];
 // bandes et jointures des chemins en instancié : 4 appels de dessin au lieu de plusieurs centaines
 const band=(w,y)=>segs.map(([a,b])=>({x:(a[0]+b[0])/2,y,z:(a[1]+b[1])/2,rx:-Math.PI/2,ry:Math.atan2(b[0]-a[0],b[1]-a[1]),ord:'YXZ',sx:w,sy:Math.hypot(b[0]-a[0],b[1]-a[1]),sz:1}));
 const pts=[];for(const[a,b]of segs)pts.push(a,b);
 const jn=(r,y)=>pts.map(p=>({x:p[0],y,z:p[1],rx:-Math.PI/2,s:r}));
 const pl=new THREE.PlaneGeometry(1,1),ci=new THREE.CircleGeometry(1,20);
 inst(pl,C.ink,band(3.3,.03));inst(ci,C.ink,jn(1.65,.031));inst(pl,C.path,band(2.7,.045));inst(ci,C.path,jn(1.35,.046));
 const stones=[];for(const[a,b]of segs){const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<l;d+=1.4){const k=d/l;stones.push({x:a[0]+(b[0]-a[0])*k+(rnd()-.5)*1.8,y:.055,z:a[1]+(b[1]-a[1])*k+(rnd()-.5)*1.8,rx:-Math.PI/2,s:.22+rnd()*.18})}}
 inst(new THREE.CircleGeometry(1,8),0xa8977a,stones);}

/* ---------- Le château des chats ---------- */
function catRoof(r,h,y,col=C.roof){const g=new THREE.Group();g.add(at(toon(new THREE.ConeGeometry(r,h,16),col,.09),0,y+h/2,0));
  for(const s of[-1,1]){const e=toon(new THREE.ConeGeometry(r*.32,r*.8,8),col,.06);at(e,s*r*.45,y+h*.55,0);e.rotation.z=-s*.35;g.add(e);
    const ei=flat(new THREE.ConeGeometry(r*.17,r*.5,8),C.pk);at(ei,s*r*.45,y+h*.52,r*.13);ei.rotation.z=-s*.35;g.add(ei)}
  // yeux jaunes qui luisent dans le toit
  for(const s of[-1,1])g.add(at(flat(sph(r*.1,8,6),C.yl),s*r*.22,y+h*.18,r*.78));
  return g}
const merlons=[];
function wall(x0,z0,x1,z1,h=5.5,th=1.8){
  const l=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);
  const w=toon(box(th,h,l),C.stone,.08);w.rotation.y=a;at(w,(x0+x1)/2,h/2,(z0+z1)/2);scene.add(w);
  for(let d=1.2;d<l-.6;d+=2.4){const k=d/l;merlons.push({x:x0+(x1-x0)*k,y:h+.45,z:z0+(z1-z0)*k,ry:a})}
}
function keepTower(x,z,r,h,col=C.stone){const g=new THREE.Group();
  g.add(at(toon(cyl(r,r*1.06,h,18),col,.08),0,h/2,0));
  g.add(at(toon(cyl(r*1.15,r*1.15,.6,18),C.stoneD,.06),0,h,0));
  g.add(catRoof(r*1.2,r*1.6,h+.3));
  g.add(at(flat(box(.6,1.1,.1),C.yl,.04),0,h*.62,r+.02));
  at(g,x,0,z);scene.add(g);return g}
// remparts (porte au milieu de la façade)
wall(-WX,WZ0,-3.2,WZ0);wall(3.2,WZ0,WX,WZ0);wall(-WX,WZ1,WX,WZ1);wall(-WX,WZ0,-WX,WZ1);wall(WX,WZ0,WX,-13);wall(WX,-7,WX,WZ1);
inst(box(1.9,.9,1.1),C.stone,merlons.map(m=>({...m})),.05);
for(const[x,z]of[[-WX,WZ0],[WX,WZ0],[-WX,WZ1],[WX,WZ1],[-WX,0],[WX,0]])keepTower(x,z,3.2,9);
for(const s of[-1,1])keepTower(s*4.6,WZ0,2.3,8.2,0x8a80a6);
// poterne de l'Est : deux tourelles, un linteau et une enseigne
for(const z of[-14.6,-5.4])keepTower(WX,z,1.9,7.4,0x8a80a6);
scene.add(at(toon(box(2.2,1.6,6.4),C.stoneD,.07),WX,5.3,-10));
{const s=label('POTERNE',4,.8,'bold 40px Bangers, Impact','#ff8a3d','#3b1f5e');s.rotation.y=Math.PI/2;at(s,WX+1.15,5.3,-10);scene.add(s)}
// linteau, herse et enseigne de la porte
scene.add(at(toon(box(7,1.8,2.2),C.stoneD,.07),0,5.4,WZ0));
{const hs=new THREE.Group();for(let i=-2;i<=2;i++)hs.add(at(flat(box(.14,1.2,.14),C.ink),i*1.1,0,0));hs.add(at(flat(box(5.4,.14,.14),C.ink),0,-.3,0));at(hs,0,4,WZ0-.6);scene.add(hs);
 const sign=label('CHÂTEAU DES CHATS',6.4,1,'bold 44px Bangers, Impact','#ffd23f','#3b1f5e');at(sign,0,5.4,WZ0-1.15);sign.rotation.y=Math.PI;scene.add(sign)}
// douves
{const water=new THREE.Mesh(new THREE.PlaneGeometry(110,9.4),toonMat(0x1f5f6e));water.rotation.x=-Math.PI/2;at(water,0,.06,-62.4);scene.add(water);
 for(const z of[-67.2,-57.6])scene.add(at(flat(box(110,.16,.3),C.ink),0,.1,z));
 const rip=[];for(let i=0;i<40;i++)rip.push({x:(rnd()-.5)*100,y:.08,z:-66+rnd()*7,rx:-Math.PI/2,sx:1+rnd()*2,sy:.18});
 inst(new THREE.CircleGeometry(1,12),0x3f97a6,rip,0,true);
 // un nénuphar pour rire
 for(let i=0;i<8;i++){const n=flat(new THREE.CircleGeometry(.7,12,0,5.4),0x4fd6a8);n.rotation.x=-Math.PI/2;at(n,(rnd()<.5?-1:1)*(6+rnd()*40),.09,-65+rnd()*5);scene.add(n)}}
// pont-levis : charnière côté château, il se lève quand il n'y a pas de vague
const bridge=new THREE.Group();at(bridge,0,.35,-57.6);scene.add(bridge);
{const deck=toon(box(4.6,.4,9.8),0x9b6a3a,.07);at(deck,0,0,-4.9);bridge.add(deck);
 for(let i=1;i<9;i++)bridge.add(at(flat(box(4.62,.42,.08),0x5a3218),0,0,-i*1.08));
 for(const s of[-1,1])bridge.add(at(toon(box(.25,.5,9.8),0x5a3218,.04),s*2.2,.35,-4.9));}
const chains=[-1,1].map(s=>{const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0x15101f}));scene.add(l);return{l,s}});
let bridgeAng=1.3,bridgeHold=0;
function bridgeTick(dt,up){
  bridgeAng+=((up?1.3:0)-bridgeAng)*Math.min(1,dt*2.2);bridge.rotation.x=bridgeAng;
  const tip=new THREE.Vector3();
  for(const c of chains){tip.set(c.s*2.1,.3,-9.6);bridge.localToWorld(tip);const p=c.l.geometry.attributes.position;p.setXYZ(0,tip.x,tip.y,tip.z);p.setXYZ(1,c.s*2.6,5.6,WZ0-1.2);p.needsUpdate=true}
}
// donjon : là où dorment les perruques
{const k=new THREE.Group();
 k.add(at(toon(box(20,7,7),0x6f6390,.09),0,3.5,52.8));
 for(let i=-9;i<=9;i+=2.2)k.add(at(toon(box(1.4,.9,1.4),0x6f6390,.05),i,7.45,49.6));
 k.add(at(flat(box(3.4,4.6,.2),0x15101f),0,2.3,49.2));
 {const ar=flat(new THREE.CircleGeometry(1.7,20,0,Math.PI),0x15101f);ar.rotation.y=Math.PI;k.add(at(ar,0,4.6,49.08))}
 k.add(at(flat(box(2.8,4.2,.1),0x8a2b3f),0,2.1,49.05));
 scene.add(k);
 keepTower(0,53.5,4,15,0x6f6390);
 for(const s of[-1,1])keepTower(s*10.5,50.5,2.4,10,0x6f6390);
 // rosace en vitrail
 const rose=new THREE.Group();const cols=[C.pk,C.yl,C.cy,C.vi,C.gr,C.or];
 for(let i=0;i<12;i++){const s=flat(new THREE.CircleGeometry(1.6,4,i/12*6.283,6.283/12),cols[i%6]);rose.add(s)}
 rose.add(flat(new THREE.CircleGeometry(.5,12),C.yl));rose.add(at(flat(new THREE.RingGeometry(1.6,1.85,24),C.ink),0,0,-.01));
 at(rose,0,10.5,49.45);rose.rotation.y=Math.PI;scene.add(rose);
 // perruques sur leurs présentoirs
 for(const s of[-1,1]){scene.add(at(toon(cyl(.1,.1,1.6,6),C.wood),s*3.4,.8,47.6));const w=toon(sph(.55,12,8),s<0?C.pk:C.yl);w.scale.y=.6;at(w,s*3.4,1.8,47.6);scene.add(w)}
 const sign=label('LES PERRUQUES',5.6,.9,'bold 40px Bangers, Impact','#ffd23f','#3b1f5e');at(sign,0,5.6,49.3);sign.rotation.y=Math.PI;scene.add(sign);}
// panneau d'entrée des chauves, sur la route
{const arch=new THREE.Group();for(const s of[-1.9,1.9])arch.add(at(toon(cyl(.18,.22,3.4,8),C.wood),s,1.7,0));
 arch.add(at(toon(box(4.6,.7,.25),0x9b6a3a),0,3.3,0));const lab=label('ENTRÉE DES CHAUVES',4.3,.6,'40px Bangers, Impact');at(lab,0,3.3,.14);arch.add(lab);
 // crâne de chat (en bois, promis) au sommet
 arch.add(at(toon(sph(.45,12,10),0xe8e0d0,.04),0,4,0));for(const s of[-1,1])arch.add(at(toon(new THREE.ConeGeometry(.16,.35,6),0xe8e0d0,.03),s*.28,4.4,0));
 at(arch,0,0,-82);scene.add(arch);}

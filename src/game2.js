
/* ---------- Socles des tours, le long des trois chemins ---------- */
const PADS=[];
let pawTex;{const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');c.fillStyle='#9c90bd';
 c.beginPath();c.ellipse(32,38,13,11,0,0,7);c.fill();for(const[x,y]of[[15,24],[26,15],[38,15],[49,24]]){c.beginPath();c.ellipse(x,y,6,7,0,0,7);c.fill()}pawTex=new THREE.CanvasTexture(cv)}
const padBase=cyl(1.05,1.15,.22,20),padRimGeo=new THREE.TorusGeometry(1.05,.09,8,28),pawGeo=new THREE.PlaneGeometry(1.1,1.1),pawMat=new THREE.MeshBasicMaterial({map:pawTex,transparent:true});
const bonusFx=[];
function tryPad(x,z,bonus=false){
  if(Math.abs(x)>38.5||z<-53.5||z>44.5||(Math.abs(x)<7&&z>41))return;
  if(distPath(x,z)<2.75)return;
  for(const p of PADS)if(Math.hypot(p.x-x,p.z-z)<4.6)return;
  const g=new THREE.Group();
  g.add(at(toon(padBase,bonus?0x8a5cf0:0xd9d2ea,.05),0,.11,0));
  const rim=flat(padRimGeo,C.yl);rim.rotation.x=Math.PI/2;rim.position.y=.24;g.add(rim);
  const paw=new THREE.Mesh(pawGeo,pawMat);paw.rotation.x=-Math.PI/2;paw.position.y=.235;g.add(paw);
  if(bonus){
    // socle runique : un cristal qui flotte et un halo, pour qu'on le repère de loin
    const halo=new THREE.Mesh(G(THREE.RingGeometry,1.25,1.7,32),new THREE.MeshBasicMaterial({color:0xc08cff,transparent:true,opacity:.6,depthWrite:false}));halo.rotation.x=-Math.PI/2;halo.position.y=.06;g.add(halo);
    const cr=toon(G(THREE.OctahedronGeometry,.45),0xd7b8ff,.04);cr.scale.y=1.6;at(cr,0,2.2,0);g.add(cr);
    const st=label('BONUS',1.8,.5,'bold 34px Bangers, Impact','#ffd23f');at(st,0,1.2,0);g.add(st);
    bonusFx.push({cr,halo,st});
  }
  at(g,x,0,z);scene.add(g);
  PADS.push({i:PADS.length,x,z,g,rim,used:false,bonus});
}
// socles bonus au milieu de la cour : +40 % de dégâts, +2 de portée, tir 20 % plus rapide
for(const[x,z]of[[-10,-14],[11,-17],[-10,24],[11,13]])tryPad(x,z,true);
function nearestFreePad(x,z,max=3.6){let best=null,bd=max;for(const p of PADS)if(!p.used){const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best=p}}return best}
// pose libre : partout dans la cour, sauf sur les chemins et dans les murs. Les tours ont une hitbox mais peuvent se toucher.
const TR=1;
function canBuild(x,z){
  if(Math.abs(x)>39-TR||z<WZ0+3.2||z>45||(Math.abs(x)<8&&z>40))return false;
  if(distPath(x,z)<1.7+TR)return false;
  for(const t of towers)if(Math.hypot(t.x-x,t.z-z)<TR*2-.05)return false;
  for(const p of PADS)if(!p.used&&Math.hypot(p.x-x,p.z-z)<2.1)return false;
  return true;
}
const freePad=(x,z)=>({i:-1,x:+x.toFixed(2),z:+z.toFixed(2),free:true,used:false,g:{visible:false}});
// où irait une tour posée maintenant : un socle bonus tout proche, sinon juste devant le héros (ou collée au plus près)
function buildSpot(){
  const h=hero.position,fx=h.x+Math.sin(hero.rotation.y)*2.3,fz=h.z+Math.cos(hero.rotation.y)*2.3;
  const b=nearestFreePad(fx,fz,2.6)||nearestFreePad(h.x,h.z,2.2);if(b)return b;
  if(canBuild(fx,fz))return freePad(fx,fz);
  for(let r=.35;r<=1.8;r+=.35)for(let a=0;a<16;a++){const x=fx+Math.sin(a/16*6.283)*r,z=fz+Math.cos(a/16*6.283)*r;if(canBuild(x,z)&&Math.hypot(x-h.x,z-h.z)>1.3)return freePad(x,z)}
  return null;
}
const padRef=p=>p.free?[p.x,p.z]:p.i;
const padFrom=r=>Array.isArray(r)?freePad(r[0],r[1]):PADS[r];

/* ---------- Décor gothique (rigolo quand même) ---------- */
const HERO0=[8,-42];
function freeSpot(minPath=3.2,minPad=2.6){
  for(let k=0;k<60;k++){const x=(rnd()-.5)*78,z=WZ0+3+rnd()*(WZ1-WZ0-8);
    if(Math.abs(x)<12&&z>42)continue;if(Math.hypot(x-HERO0[0],z-HERO0[1])<4)continue;
    if(distPath(x,z)<minPath)continue;if(PADS.some(p=>Math.hypot(p.x-x,p.z-z)<minPad))continue;return[x,z]}
  return null;
}
const pumpkins=[],flames=[],candles=[];
function tomb(x,z){const g=new THREE.Group(),r=rnd();
  if(r<.4){g.add(at(toon(box(.9,1.1,.3),0x9aa3c4),0,.55,0));const t=toon(cyl(.45,.45,.3,14),0x9aa3c4);t.rotation.x=Math.PI/2;g.add(at(t,0,1.1,0));
    const rip=label('R.I.P',.8,.35,'bold 30px Bangers, Impact','#4a4466');at(rip,0,.85,.16);g.add(rip)}
  else if(r<.7){g.add(at(toon(box(.22,1.7,.22),0x8a93b8),0,.85,0));g.add(at(toon(box(.9,.22,.22),0x8a93b8),0,1.25,0))}
  else{g.add(at(toon(box(1.2,.5,2),0x7e86a8),0,.25,0));g.add(at(toon(box(1,.15,1.8),0x9aa3c4),0,.55,0))}
  g.add(blob(.9));g.rotation.y=rnd()-.5;g.rotation.z=(rnd()-.5)*.25;at(g,x,0,z);scene.add(g)}
function fence(x,z,n=4){const g=new THREE.Group();for(let i=0;i<n;i++){g.add(at(flat(cyl(.05,.05,1.3,5),C.ink),i*.45,.65,0));g.add(at(flat(new THREE.ConeGeometry(.09,.2,4),C.ink),i*.45,1.35,0))}
  g.add(at(flat(box(n*.45,.07,.07),C.ink),(n-1)*.225,1.05,0));g.add(at(flat(box(n*.45,.07,.07),C.ink),(n-1)*.225,.35,0));g.rotation.y=rnd()*3;at(g,x,0,z);scene.add(g)}
function pumpkin(x,z){const g=new THREE.Group();const p=toon(sph(.6,14,10),C.or);p.scale.y=.75;at(p,0,.45,0);g.add(p);g.add(at(toon(cyl(.06,.08,.3,6),0x3d8f3d),0,.9,0));
  const face=new THREE.Group();for(const s of[-1,1])face.add(at(flat(new THREE.ConeGeometry(.11,.18,3),C.yl),s*.2,.55,.5));
  const mouth=flat(new THREE.CircleGeometry(.22,10,Math.PI,Math.PI),C.yl);at(mouth,0,.38,.53);face.add(mouth);g.add(face);pumpkins.push(face);
  g.rotation.y=rnd()*6;at(g,x,0,z);scene.add(g)}
function deadTree(x,z,s=1,ol=.045){const g=new THREE.Group();g.add(at(toon(cyl(.25,.45,4,8),0x3a2a4e,ol),0,2,0));
  for(let i=0;i<4;i++){const b=toon(cyl(.07,.15,1.8,6),0x3a2a4e,ol);b.position.set(0,2.2+i*.5,0);b.rotation.z=(i%2?1:-1)*(.7+rnd()*.4);b.rotation.y=rnd()*6;b.translateY(.8);g.add(b)}
  g.add(blob(1.2));g.scale.setScalar(s);at(g,x,0,z);scene.add(g)}
function flame(parent,x,y,z,s=1){const f=new THREE.Group();f.add(flat(new THREE.ConeGeometry(.3*s,.8*s,8),C.or));f.add(at(flat(new THREE.ConeGeometry(.16*s,.5*s,8),C.yl),0,-.08*s,.05*s));at(f,x,y,z);parent.add(f);flames.push(f);return f}
const lights=[];
function brazier(x,z,light){const g=new THREE.Group();g.add(at(toon(cyl(.12,.18,1.6,6),C.ink,.02),0,.8,0));g.add(at(toon(cyl(.55,.3,.45,10),0x3b3550,.04),0,1.75,0));flame(g,0,2.3,0,1.3);g.add(blob(.6));at(g,x,0,z);scene.add(g);
  if(light){const l=new THREE.PointLight(0xff9a4a,1.3,18,1.6);l.position.set(x,3,z);scene.add(l);lights.push(l)}}
function candleSet(x,z){const g=new THREE.Group();for(let i=0;i<3;i++){const h=.4+rnd()*.5,cx=(rnd()-.5)*.6,cz=(rnd()-.5)*.6;g.add(at(toon(cyl(.08,.08,h,8),0xfff4e6,0),cx,h/2,cz));flame(g,cx,h+.12,cz,.3)}at(g,x,0,z);scene.add(g)}
function fishBones(x,z){const g=new THREE.Group();g.add(at(toon(box(1.4,.06,.08),0xe8e0d0,.02),0,.05,0));for(let i=-2;i<=2;i++){const r=toon(box(.06,.06,.6-Math.abs(i)*.06),0xe8e0d0,.02);at(r,i*.22,.05,0);g.add(r)}
  const h=toon(new THREE.ConeGeometry(.28,.5,3),0xe8e0d0,.02);h.rotation.z=Math.PI/2;at(h,.9,.08,0);g.add(h);g.rotation.y=rnd()*6;at(g,x,0,z);scene.add(g)}
function gargoyle(x,z,ry){const g=new THREE.Group();g.add(at(toon(box(1.4,1.2,1.4),C.stoneD,.05),0,.6,0));const c=makeCat(0x8d88a3,[],C.red);c.scale.setScalar(.8);at(c,0,1.2,0);g.add(c);
  for(const s of[-1,1]){const w=toon(new THREE.ConeGeometry(.5,1.3,3),0x5e5578,.03);w.rotation.z=s*1.1;at(w,s*.7,2.3,-.2);g.add(w)}g.rotation.y=ry;at(g,x,0,z);scene.add(g)}
function banner(x,y,z,ry){const cv=document.createElement('canvas');cv.width=128;cv.height=256;const c=cv.getContext('2d');
  c.fillStyle='#4b1f6e';c.beginPath();c.moveTo(0,0);c.lineTo(128,0);c.lineTo(128,256);c.lineTo(64,210);c.lineTo(0,256);c.fill();
  c.fillStyle='#ffd23f';c.beginPath();c.arc(64,100,34,0,7);c.fill();c.beginPath();c.moveTo(34,84);c.lineTo(38,40);c.lineTo(58,70);c.fill();c.beginPath();c.moveTo(94,84);c.lineTo(90,40);c.lineTo(70,70);c.fill();
  c.strokeStyle='#15101f';c.lineWidth=6;for(const ex of[50,78]){c.beginPath();c.moveTo(ex-7,92);c.lineTo(ex+7,106);c.moveTo(ex+7,92);c.lineTo(ex-7,106);c.stroke()}
  c.beginPath();c.moveTo(48,120);c.quadraticCurveTo(64,112,80,120);c.stroke();
  c.lineWidth=8;c.strokeStyle='#15101f';c.strokeRect(4,4,120,0);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,side:THREE.DoubleSide}));
  m.rotation.y=ry;at(m,x,y,z);scene.add(m);const bar=flat(cyl(.06,.06,2.3,6),C.ink);bar.rotation.z=Math.PI/2;bar.rotation.y=ry;at(bar,x,y+2,z);scene.add(bar)}
{
 for(let i=0;i<26;i++){const p=freeSpot();if(p)tomb(...p)}
 for(let i=0;i<7;i++){const p=freeSpot(3.6);if(p){fence(...p,4+(rnd()*3|0))}}
 for(let i=0;i<12;i++){const p=freeSpot();if(p)pumpkin(...p)}
 for(let i=0;i<9;i++){const p=freeSpot(4);if(p)deadTree(...p,.8+rnd()*.4)}
 for(let i=0;i<10;i++){const p=freeSpot(2.4,2);if(p)candleSet(...p)}
 for(let i=0;i<8;i++){const p=freeSpot(2.4,2);if(p)fishBones(...p)}
 const bz=[[-4,-44],[24,-30],[-22,-12],[24,-2],[-24,26],[10,30],[-8,10],[38,40]];
 bz.forEach(([x,z],i)=>{const p=distPath(x,z)<2.4?freeSpot(2.4,2.2):[x,z];if(p)brazier(...p,i<5)});
 brazier(-4.5,45.5,true);brazier(4.5,45.5,false);
 for(const s of[-1,1])gargoyle(s*7,-52.5,0);
 for(const x of[-30,-16,16,30])banner(x,3,WZ0+1.05,0);
 for(const x of[-6,6])banner(x,4.5,49.1,Math.PI);
 // dehors : forêt morte et cimetière le long de la route
 for(let i=0;i<34;i++){const a=rnd()*6.28,r=55+rnd()*70,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<7&&z<-50)continue;if(Math.abs(x)<46&&z>-70&&z<60)continue;deadTree(x,z,1+rnd()*.8,0)}
 for(let i=0;i<22;i++){const x=(rnd()<.5?-1:1)*(4+rnd()*20),z=-70-rnd()*20;tomb(x,z)}
 for(let i=0;i<6;i++)pumpkin((rnd()<.5?-1:1)*(3+rnd()*6),-72-rnd()*12);
 brazier(-3,-70,true);brazier(3,-70,false);
}
// lune, étoiles, brume, chauves-souris
{const moon=flat(new THREE.CircleGeometry(16,32),0xfff3c4);at(moon,-60,80,-170);moon.lookAt(0,0,0);scene.add(moon);moon.material=new THREE.MeshBasicMaterial({color:0xfff3c4,fog:false});
 for(const[x,y,r]of[[-4,3,2.6],[5,-4,1.8],[3,6,1.2],[-6,-5,1.4]]){const c=new THREE.Mesh(new THREE.CircleGeometry(r,16),new THREE.MeshBasicMaterial({color:0xe8d9a0,fog:false}));c.position.set(x,y,.1);moon.add(c)}
 const halo=new THREE.Mesh(new THREE.CircleGeometry(24,32),new THREE.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.12,fog:false}));halo.position.z=-.2;moon.add(halo);
 const pts=[];for(let i=0;i<400;i++){const a=rnd()*6.28,e=.15+rnd()*1.2,r=260;pts.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
 scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xfffaf0,size:2,sizeAttenuation:false,fog:false})));}
const mists=[];{const mg=new THREE.CircleGeometry(1,20);for(let i=0;i<16;i++){const m=new THREE.Mesh(mg,new THREE.MeshBasicMaterial({color:0xd8ccff,transparent:true,opacity:.09,depthWrite:false}));m.rotation.x=-Math.PI/2;m.scale.set(5+rnd()*5,3+rnd()*3,1);at(m,(rnd()-.5)*90,.4+rnd()*.3,-60+rnd()*110);scene.add(m);mists.push(m)}}
const bats=[];
{const wg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,-.2),new THREE.Vector3(0,0,.25),new THREE.Vector3(1,.15,0)]);wg.computeVertexNormals();
 const wm=new THREE.MeshBasicMaterial({color:0x221a33,side:THREE.DoubleSide});
 for(let i=0;i<16;i++){const g=new THREE.Group();g.add(flat(sph(.25,8,6),0x221a33));for(const s of[-1,1])g.add(at(flat(new THREE.ConeGeometry(.07,.18,4),0x221a33),s*.1,.22,0));
   const w=[-1,1].map(s=>{const m=new THREE.Mesh(wg,wm);m.scale.set(s*1.1,1,1);g.add(m);return m});
   for(const s of[-1,1])g.add(at(flat(sph(.04,6,4),C.red),s*.08,.04,.22));
   const keep=i<8;scene.add(g);bats.push({g,w,cx:keep?0:(rnd()-.5)*60,cz:keep?53:-40+rnd()*80,r:keep?8+rnd()*8:6+rnd()*10,h:keep?14+rnd()*8:9+rnd()*6,sp:(.4+rnd()*.5)*(rnd()<.5?-1:1),ph:rnd()*6})}}

/* ---------- Robe-cape : tissu souple qui suit le mouvement (animCat), dos brodé ---------- */
const CAPE_U=14,CAPE_V=9,capeMats={};
function capeShape(pos,{t=0,m=0,r=0,turn=0,lift=0}){
  for(let iv=0,i=0;iv<=CAPE_V;iv++)for(let iu=0;iu<=CAPE_U;iu++,i++){
    const v=iv/CAPE_V,v2=v*v,a=(.5-iu/CAPE_U)*3.9,back=Math.max(0,Math.cos(a)),R=.36+.5*Math.pow(v,.6)+Math.cos(a*7)*.05*v;
    const w=Math.sin(t*9-v*5+a*1.6)*v2*(.02+.06*m+.07*r);
    pos.setXYZ(i,Math.sin(a)*R+turn*v2*.4,1.52-1.36*v+v2*((.1*m+.34*r)*back+lift*.55)+(iv===CAPE_V&&iu%2?.13:0),-Math.cos(a)*R-.02-back*(v2*(.22*m+.42*r)+w))}
}
const capeRest=(()=>{const g=new THREE.PlaneGeometry(1,1,CAPE_U,CAPE_V);capeShape(g.attributes.position,{});g.computeVertexNormals();return g})();
// dessin du dos : lune et tête de chat brodées, coutures et galon à la couleur des yeux du chat
function capeMat(eye){
  if(capeMats[eye])return capeMats[eye];
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;const c=cv.getContext('2d'),k='#'+eye.toString(16).padStart(6,'0');
  c.fillStyle='#4a1030';c.fillRect(0,0,512,256);c.fillStyle='#3a0a26';for(let i=0;i<7;i++)c.fillRect(i*73+20,0,30,256);
  c.fillStyle='#1d0716';c.fillRect(0,212,512,44);c.fillStyle=k;c.fillRect(0,206,512,7);c.fillRect(0,0,9,256);c.fillRect(503,0,9,256);
  for(let i=0;i<14;i++){c.beginPath();c.moveTo(i*36.6+18,220);c.lineTo(i*36.6+26,231);c.lineTo(i*36.6+18,242);c.lineTo(i*36.6+10,231);c.fill()}
  c.save();c.translate(256,128);c.scale(.8,1);
  c.beginPath();c.arc(0,0,60,0,7);c.fill();c.fillStyle='#2a0819';c.beginPath();c.arc(0,-6,51,0,7);c.fill();
  c.fillStyle=k;c.beginPath();c.ellipse(0,8,32,27,0,0,7);c.fill();for(const s of[-1,1]){c.beginPath();c.moveTo(s*31,2);c.lineTo(s*29,-36);c.lineTo(s*7,-16);c.fill()}
  c.fillStyle='#2a0819';for(const s of[-1,1]){c.beginPath();c.ellipse(s*13,6,6,9,0,0,7);c.fill()}c.beginPath();c.moveTo(-5,18);c.lineTo(5,18);c.lineTo(0,25);c.fill();c.restore();
  const map=new THREE.CanvasTexture(cv);
  return capeMats[eye]=[new THREE.MeshToonMaterial({map,gradientMap,side:THREE.FrontSide}),new THREE.MeshToonMaterial({color:0x9a1848,gradientMap,side:THREE.BackSide})]}
function makeCape(eye){const g=new THREE.Group(),ms=capeMat(eye).map(m=>new THREE.Mesh(capeRest,m));g.add(...ms);return{g,ms,t:Math.random()*6,turn:0,lift:0}}
function animCape(g,u,dt){
  const c=u.cape;if(!c||dt<=0)return;
  if(!c.geo){c.geo=capeRest.clone();for(const m of c.ms)m.geometry=c.geo;c.y=g.position.y;c.ry=g.rotation.y}
  let d=g.rotation.y-c.ry;d=Math.atan2(Math.sin(d),Math.cos(d));const vy=(g.position.y-c.y)/dt,k=Math.min(1,dt*9);c.ry=g.rotation.y;c.y=g.position.y;
  c.t+=dt;c.turn+=(Math.max(-1,Math.min(1,d/dt/7))-c.turn)*k;c.lift+=(Math.max(-.15,Math.min(1,-vy/9))-c.lift)*k;
  capeShape(c.geo.attributes.position,{t:c.t,m:u.mv,r:u.rn*u.mv,turn:c.turn,lift:c.lift});c.geo.attributes.position.needsUpdate=true;c.geo.computeVertexNormals()}

/* ---------- Chats gothiques (formes rondes) ---------- */
function makeCat(col,accs,eye=C.yl){
  const g=new THREE.Group();g.add(blob(.65));const goth=accs.includes('gcape'),cr=goth?0x6b5f80:0xfff4e6;
  g.add(at(toon(cap(.38,.5),col),0,.85,0));
  const belly=toon(sph(.28),goth?0x4a3f5c:0xfff4e6,.03);belly.scale.set(1,1.2,.5);at(belly,0,.8,.27);g.add(belly);
  const head=at(new THREE.Group(),0,1.78,0);g.add(head);
  const hd=toon(sph(.46,18,14),col);hd.scale.set(1.1,.92,1);head.add(hd);
  for(const s of[-1,1]){const e=toon(new THREE.ConeGeometry(.2,.42,10),col);at(e,s*.3,.42,0);e.rotation.z=-s*.25;head.add(e);
    const ei=flat(new THREE.ConeGeometry(.1,.22,8),goth?0x8a1040:C.pk);at(ei,s*.3,.4,.07);ei.rotation.z=-s*.25;head.add(ei)}
  const mz=toon(sph(.2,12,10),cr,.03);mz.scale.set(1.2,.8,.8);at(mz,0,-.12,.38);head.add(mz);
  head.add(at(flat(sph(.06,8,6),goth?0x2a0f1a:C.pk),0,-.06,.53));
  for(const s of[-1,1]){const e=flat(sph(.11,12,10),eye,.025);e.scale.set(.8,1.1,.5);at(e,s*.18,.07,.38);head.add(e);const pu=flat(sph(.045,8,6),C.ink);if(goth)pu.scale.set(.45,1.5,1);head.add(at(pu,s*.18,.06,.44))}
  if(goth)for(const s of[-1,1]){const f=flat(G(THREE.ConeGeometry,.03,.1,6),0xffffff);f.rotation.x=Math.PI;head.add(at(f,s*.07,-.24,.43))}
  // pieds et bras séparés (bras sur pivot d'épaule) pour l'animation de marche (animCat)
  const feet=[],arms=[];
  for(const s of[-1,1]){const f=toon(cap(.13,.2),col);at(f,s*.2,.22,0);g.add(f);feet.push(f);const sh=at(new THREE.Group(),s*.4,1.22,0);g.add(sh);arms.push(sh);const a=toon(cap(.1,.35),col);at(a,s*.08,-.22,0);a.rotation.z=s*.35;sh.add(a)}
  g.rotation.order='YXZ';Object.assign(g.userData,{feet,arms,head,ph:0});
  // avec la robe-cape, la queue sort sous l'ourlet : le dos brodé reste visible
  const tail=new THREE.Group();at(tail,0,goth?.2:.6,goth?-.5:-.35);g.userData.tailX=tail.rotation.x=goth?-.7:0;g.add(tail);
  const t1=toon(cap(.08,.7),col);at(t1,0,.35,-.18);t1.rotation.x=-.6;tail.add(t1);
  tail.add(at(toon(sph(.12),col),0,.72,-.42));
  g.userData.tail=tail;
  for(const a of accs){
    if(a==='tophat'){head.add(at(toon(cyl(.52,.52,.05,18),C.ink,.03),0,.38,0));head.add(at(toon(cyl(.26,.31,.8,16),0x15111d,.03),0,.8,0));head.add(at(flat(cyl(.32,.32,.12,16),0x8a1040),0,.47,0));
      const f=toon(G(THREE.ConeGeometry,.07,.55,6),0x5a2a78,.02);f.rotation.z=-.5;head.add(at(f,.3,.75,-.05))}
    if(a==='gcrown'){const cr=toon(cyl(.3,.27,.14,10),0x8c8c9e,.03);at(cr,0,.44,0);head.add(cr);for(let i=0;i<7;i++){const r=i/7*Math.PI*2,sp=toon(G(THREE.ConeGeometry,.06,.3,5),0x8c8c9e,.02);head.add(at(sp,Math.sin(r)*.27,.62,Math.cos(r)*.27))}head.add(at(flat(sph(.07,8,6),0xff2e4d),0,.5,.29))}
    if(a==='gcape'){const c=makeCape(eye);g.add(c.g);g.userData.cape=c;
      const col=new THREE.Mesh(G(THREE.CylinderGeometry,.58,.34,.5,14,1,true,Math.PI*.35,Math.PI*1.3),new THREE.MeshToonMaterial({color:0x5a1030,gradientMap,side:THREE.DoubleSide}));at(col,0,1.55,-.03);col.rotation.y=Math.PI;g.add(col)}
    if(a==='skull'){const sk=toon(sph(.11,10,8),0xf2ecdc,.02);at(sk,0,1.2,.36);g.add(sk);for(const s of[-1,1])g.add(at(flat(sph(.03,6,4),C.ink),s*.04,1.21,.46));
      const ch=flat(G(THREE.TorusGeometry,.3,.015,4,20,Math.PI),0xc9c9d6);ch.rotation.z=Math.PI;at(ch,0,1.42,.12);ch.rotation.x=-.5;g.add(ch)}
    if(a==='lantern'){const L=new THREE.Group();at(L,.62,.55,.12);g.add(L);L.add(at(flat(cyl(.012,.012,.3,4),C.ink),0,.28,0));L.add(at(toon(box(.22,.06,.22),0x15111d,.02),0,.12,0));
      L.add(at(flat(box(.16,.2,.16),0xffc94d),0,-.02,0));L.add(at(toon(box(.22,.05,.22),0x15111d,.02),0,-.14,0));L.add(at(toon(G(THREE.ConeGeometry,.15,.12,4),0x15111d,.02),0,.2,0));g.userData.lantern=L}
    if(a==='hat'){head.add(at(toon(cyl(.5,.5,.06,18),C.ink,.03),0,.38,0));head.add(at(toon(cyl(.27,.3,.55,16),C.ink,.03),0,.67,0));head.add(at(flat(cyl(.31,.31,.09,16),C.pk),0,.47,0))}
    if(a==='collar'){const c=toon(new THREE.TorusGeometry(.33,.07,8,18),C.ink,.025);c.rotation.x=Math.PI/2;at(c,0,1.38,0);g.add(c);for(let i=0;i<6;i++){const r=i/6*Math.PI*2;const sp=flat(new THREE.ConeGeometry(.06,.16,8),0xe0e6ff,.02);at(sp,Math.sin(r)*.4,1.38,Math.cos(r)*.4);sp.lookAt(Math.sin(r)*3,1.38,Math.cos(r)*3);sp.rotateX(Math.PI/2);g.add(sp)}}
    if(a==='cape'){const c=new THREE.Mesh(new THREE.ConeGeometry(.72,1.35,16,1,true,Math.PI*.55,Math.PI*.9),new THREE.MeshToonMaterial({color:0x8a1040,gradientMap,side:THREE.DoubleSide}));at(c,0,.95,-.04);c.rotation.y=Math.PI;g.add(c)}
    if(a==='bow')for(const s of[-1,1]){const b=toon(new THREE.ConeGeometry(.15,.26,10),C.pk,.025);b.rotation.z=s*Math.PI/2;at(b,.25+s*.13,.42,.1);head.add(b)}
    if(a==='glasses')for(const s of[-1,1]){const r=toon(new THREE.TorusGeometry(.13,.035,8,16),C.ink,0);at(r,s*.18,.07,.46);head.add(r)}
    if(a==='crown'){const cr=toon(cyl(.3,.26,.22,12),C.yl,.03);at(cr,0,.46,0);head.add(cr);for(let i=0;i<5;i++){const r=i/5*Math.PI*2;head.add(at(flat(sph(.06,8,6),C.pk),Math.sin(r)*.29,.6,Math.cos(r)*.29))}}
    if(a==='veil'){const v=new THREE.Mesh(new THREE.SphereGeometry(.55,16,10,0,Math.PI*2,0,Math.PI*.45),new THREE.MeshBasicMaterial({color:0x2a1840,transparent:true,opacity:.55,side:THREE.DoubleSide}));at(v,0,.05,-.05);head.add(v)}
    if(a==='fangs')for(const s of[-1,1]){const f=flat(new THREE.ConeGeometry(.035,.12,6),0xffffff);f.rotation.x=Math.PI;at(f,s*.07,-.24,.45);head.add(f)}
  }
  return g;
}
// marche / course du chat : k = 0 (arrêt) à 1 (marche), run = course (pas plus longs, penché en avant)
function animCat(g,dt,k,run){const u=g.userData;if(!u.feet)return;
  u.mv=(u.mv||0)+((k?1:0)-(u.mv||0))*Math.min(1,dt*10);u.rn=(u.rn||0)+((run?1:0)-(u.rn||0))*Math.min(1,dt*8);
  const m=u.mv,r=u.rn;u.ph+=dt*(11+r*7)*(k?1:0);const sn=Math.sin(u.ph),st=(.2+r*.12)*m;
  for(let i=0;i<2;i++){const s=i?-1:1,f=u.feet[i];f.position.z=s*sn*st;f.position.y=.22+Math.max(0,s*Math.cos(u.ph))*(.12+r*.14)*m;f.rotation.x=-s*sn*.6*m;
    u.arms[i].rotation.x=-s*sn*(.7+r*.5)*m;u.arms[i].rotation.z=-(i?-1:1)*r*.35*m}
  g.rotation.x=r*.28*m+Math.sin(u.ph*2)*.03*m;u.head.rotation.z=Math.sin(u.ph)*.06*m;u.head.position.y=1.78-Math.abs(Math.cos(u.ph))*.05*m;
  if(u.tail)u.tail.rotation.x=u.tailX-r*(u.tailX?.2:.6)*m;
  animCape(g,u,dt)}
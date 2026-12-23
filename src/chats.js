/* ---------- Chats des tours : chacun est solidaire de son objet et s'en sert sans arrêt ----------
   rig (tourne vers la cible) = chat + objets, dans le même repère ; les mains (reach) vont chercher l'objet, donc elles tombent toujours dessus.
   Repère d'un chat : pieds à y=0, épaules (±0,4 ; 1,22 ; 0), museau vers +z, taille réelle ×CS. */
const CS=.72,HX=.16,HY=.43,ARM_MAX=.92;
/* fusion : toutes les pièces fixes d'un groupe en un seul appel de dessin par matière (géométrie gardée en mémoire par clé) */
const FUSED=new Map(),vMats={};
const vMat=(m)=>{const k=(m.isMeshToonMaterial?'t':'b')+m.side;return vMats[k]||(vMats[k]=m.isMeshToonMaterial?new THREE.MeshToonMaterial({vertexColors:true,gradientMap,side:m.side}):new THREE.MeshBasicMaterial({vertexColors:true,side:m.side}))};
const vOut=outMat(1e-9);
function fuse(root,key,keep=[]){
  const L=[],stay=new Set(keep),ready=FUSED.get(key);
  const walk=(o,M)=>{for(const c of[...o.children]){if(stay.has(c))continue;c.updateMatrix();const W=ready?null:new THREE.Matrix4().multiplyMatrices(M,c.matrix);
    if(c.visible)walk(c,W);if(c.isMesh&&c.visible&&!ready)L.push([c,W]);o.remove(c)}};
  walk(root,new THREE.Matrix4());
  let out=ready;
  if(!out){
    const B=new Map();
    for(const[m,W]of L){const a=m.material,line=a.isShaderMaterial,plain=!line&&!a.transparent&&!a.map&&(a.isMeshToonMaterial||a.isMeshBasicMaterial),mat=line?vOut:plain?vMat(a):a;
      let b=B.get(mat);if(!b)B.set(mat,b={p:[],n:[],c:[],u:[],i:[],line,plain,map:!!a.map});
      const g=m.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,n0=b.p.length/3,nm=new THREE.Matrix3().getNormalMatrix(W),v=new THREE.Vector3(),n=new THREE.Vector3(),t=line?a.uniforms.t.value:0;
      for(let i=0;i<P.count;i++){n.fromBufferAttribute(N,i);v.fromBufferAttribute(P,i).addScaledVector(n,t).applyMatrix4(W);b.p.push(v.x,v.y,v.z);n.applyMatrix3(nm).normalize();b.n.push(n.x,n.y,n.z,0);
        if(plain)b.c.push(a.color.r*255,a.color.g*255,a.color.b*255,255);if(b.map)b.u.push(U.getX(i),U.getY(i))}
      const I=g.index,k=I?I.count:P.count,flip=W.determinant()<0,ix=j=>n0+(I?I.getX(j):j);
      for(let j=0;j<k;j+=3)flip?b.i.push(ix(j),ix(j+2),ix(j+1)):b.i.push(ix(j),ix(j+1),ix(j+2))}
    out=[...B].map(([mat,b])=>{const g=new THREE.BufferGeometry(),A=(k,a,s)=>g.setAttribute(k,new THREE.BufferAttribute(a,s));
      A('position',new Float32Array(b.p),3);A('normal',new Int8Array(b.n.map(x=>Math.round(x*127))),4);g.attributes.normal.normalized=true;
      if(b.plain){A('color',new Uint8Array(b.c.map(Math.round)),4);g.attributes.color.normalized=true}if(b.map)A('uv',new Float32Array(b.u),2);
      g.setIndex(b.i);g.computeBoundingSphere();return[g,mat]});
    FUSED.set(key,out)}
  for(const[g,m]of out){const o=new THREE.Mesh(g,m);o.matrixAutoUpdate=false;root.add(o)}
  return root}
// chat d'une tour : 5 morceaux mobiles (corps, tête, 2 bras, queue) au lieu d'une cinquantaine de pièces
function fuseCat(cat,key){
  cat.children[0].visible=false;// l'ombre reste sur le socle, même quand le chat s'envole
  const u=cat.userData,W=u.wings||[],mob=[u.head,...u.arms,u.tail,...W];if(u.rotor)mob.push(u.rotor);
  if(u.lantern){u.lantern.rotation.x=-u.tailX;u.tail.add(at(u.lantern,0,.42,-.42))}// les mains sont prises : la lanterne pend à la queue
  fuse(cat,key,mob);mob.forEach((m,i)=>fuse(m,key+'|'+i));return cat}

/* ---------- Petits outils d'animation ---------- */
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_h=new THREE.Vector3(),_iq=new THREE.Quaternion();
const sin=Math.sin,cos=Math.cos,abs=Math.abs,ph=(c,T)=>((c%T)+T)%T/T,clamp01=x=>x<0?0:x>1?1:x;
const ramp=(p,a,b)=>{const x=clamp01((p-a)/(b-a));return x*x*(3-2*x)},bump=(p,a,b)=>p<=a||p>=b?0:sin((p-a)/(b-a)*Math.PI),mix=(a,b,k)=>a+(b-a)*k;
// pose la main i (0 = gauche, 1 = droite) sur un point du repère des objets ; le bras s'étire un peu s'il le faut
function reach(o,i,x,y,z){
  const cat=o.cat,sh=cat.userData.arms[i];
  _a.set(x,y,z).addScaledVector(cat.position,-1/CS).applyQuaternion(_iq.copy(cat.quaternion).invert()).sub(sh.position);
  const d=_a.length()||1e-6,k=Math.max(.35,Math.min(ARM_MAX,Math.sqrt(Math.max(0,d*d-HX*HX)))/HY);
  _h.set((i?1:-1)*HX,-HY*k,0).normalize();sh.quaternion.setFromUnitVectors(_h,_a.divideScalar(d));sh.scale.set(1,k,1);
  o.gap=Math.max(o.gap,abs(d-Math.hypot(HX,HY*k)))}
// oriente un objet allongé (axe +y, origine au pied) de a vers b
function aim2(m,ax,ay,az,bx,by,bz){m.position.set(ax,ay,az);m.quaternion.setFromUnitVectors(UP_,_b.set(bx-ax,by-ay,bz-az).normalize());return m}
function link(m,ax,ay,az,bx,by,bz){aim2(m,ax,ay,az,bx,by,bz);m.scale.y=Math.hypot(bx-ax,by-ay,bz-az)}
// point de la tête (repère de la tête) vers le repère des objets
const hp=(o,x,y,z)=>_h.clone().set(x,y,z).applyEuler(o.H.rotation).add(o.H.position);

/* ---------- Pièces ---------- */
const WOOD=0x8b5a32,DARK=0x2a2433,STEEL=0xb0b8c8,GOLD=0xffc21a,BONE=0xeeeadf,SKIN=0xf2b98a;
const cone=(r,h,n=8)=>G(THREE.ConeGeometry,r,h,n),torus=(r,w,a=6.3)=>G(THREE.TorusGeometry,r,w,6,18,a),octa=r=>G(THREE.OctahedronGeometry,r),disc=r=>G(THREE.CircleGeometry,r,16);
const rotd=(m,x,y=0,z=0)=>{m.rotation.set(x,y,z);return m};
// manche dont le pied est à l'origine
const rod=(r,l,c,t=.02)=>at(toon(cyl(r,r,l,6),c,t),0,l/2,0);
function miniBald(g,s=1){const b=new THREE.Group();b.scale.setScalar(s);g.add(b);
  b.add(at(toon(cap(.16,.16),0x4f6fd8,.025),0,.2,0));b.add(at(toon(sph(.2,12,9),SKIN,.025),0,.56,0));
  for(const x of[-1,1]){b.add(at(flat(sph(.05,8,6),0xffffff),x*.08,.59,.17));b.add(at(flat(sph(.025,6,4),C.ink),x*.08,.59,.215));b.add(at(rotd(toon(cap(.05,.14),SKIN,.02),0,0,x*2.4),x*.22,.42,0))}
  b.add(at(flat(sph(.045,8,6),0x7a2030),0,.47,.18));b.add(at(rotd(flat(box(.2,.03,.03),0x6b3e1c),.2),0,.68,.16));return g}
const skullM=(g,s=1)=>{g.add(at(toon(sph(.17*s,10,8),BONE,.02),0,0,0));g.add(at(toon(box(.16*s,.1*s,.14*s),BONE,.02),0,-.15*s,.04*s));for(const x of[-1,1])g.add(at(flat(sph(.045*s,6,4),C.ink),x*.07*s,.01,.14*s))};

/* ---------- Une occupation par chat : b construit (S = pièce fixe, N = pièce mobile), f anime ----------
   f(o,c,a,t) : c = secondes, a = 1 juste après un tir puis retombe à 0, p = pièces mobiles, H = tête */
const ACT={
  // dribble avec sa pelote, d'une patte à l'autre
  griffe:{b({N}){const g=N('ball');g.add(toon(sph(.25,14,10),C.pk,.03));for(let i=0;i<3;i++)g.add(rotd(flat(torus(.252,.014),0xb02a62),i*1.05,i*.8))},
    f(o,c,a){const p=c*1.7,q=p%1,s=(p|0)%2?1:-1,x=mix(s,-s,q)*.26,y=.27+abs(cos(q*Math.PI))*.78+a*.5;at(o.p.ball,x,y,.74);o.p.ball.rotation.set(c*5,0,x*3);
      for(const i of[0,1]){const m=i?1:-1,k=m===s?1-ramp(q,0,.45):ramp(q,.55,1);o.R(i,m*.27,mix(1.42,1.27,k)+a*.3,.58)}
      o.H.rotation.set(.3-(y-.27)*.25,x*.8,0);o.cat.position.y=abs(sin(p*Math.PI))*.04}},
  // toilette devant son miroir : patte à la bouche, puis derrière l'oreille
  siamois:{b({N}){const g=N('mir');g.add(at(toon(cyl(.035,.045,.34,8),GOLD,.02),0,-.1,0));g.add(at(toon(torus(.2,.04),GOLD,.02),0,.26,0));g.add(at(flat(disc(.19),0xbff4ff),0,.26,.005));g.add(at(rotd(flat(disc(.19),C.vi),0,Math.PI),0,.26,-.005))},
    f(o,c,a){const q=ph(c,1.5),k=.5-.5*cos(q*6.283);at(o.p.mir,-.42,1.32+a*.15,.55+a*.2);o.p.mir.rotation.set(-.15,2.75+a*.35,.1);o.R(0,-.42,1.24+a*.15,.55+a*.2);
      const w=hp(o,mix(.1,.47,k),mix(-.2,.22,k),mix(.5,.26,k));o.H.rotation.set(.08*k,-.3,-.22*k);o.R(1,w.x,w.y,w.z)}},
  // sculpte le buste d'un chauve au marteau et au burin
  gargouille:{b({S,N}){S(toon(box(.5,.5,.4),0x8a84a0,.03),0,.25,.72);S(toon(sph(.24,12,9),0xc4bfd6,.03),0,.74,.72);S(toon(box(.14,.16,.14),0xc4bfd6,.02),0,.72,.95);
      const h=N('ham');h.add(rod(.03,.36,WOOD));h.add(at(rotd(toon(cyl(.09,.09,.26,8),STEEL,.02),0,0,1.571),0,.38,0));N('chi').add(rod(.03,.36,STEEL))},
    f(o,c,a){const k=abs(sin(c*5.5)),hit=1-k;aim2(o.p.chi,-.13,.93,.7,-.3,1.25,.56);o.R(0,-.23,1.12,.62);
      const x=.16+k*.22,y=1.16+k*.06+a*.3;at(o.p.ham,x,y,.5);o.p.ham.rotation.set(.15,0,mix(1.4,.55,k));o.R(1,x,y,.5);o.H.rotation.set(.3-a*.4,-.1,-.12*sin(c*1.3));o.cat.position.y=a*.12-hit*.012}},
  // jongle avec trois crânes
  fantome:{b({N}){for(let i=0;i<3;i++)skullM(N('s'+i),.85)},
    f(o,c,a){let hl=1.12,hr=1.12;for(let i=0;i<3;i++){const q=(c*.75+i/3)%1,m=o.p['s'+i];if(q<.72){const k=q/.72;at(m,mix(.42,-.42,k),1.28+4.4*k*(1-k)*(1+a*.3),.6);if(k<.15)hr=1.12+k;if(k>.88)hl=1.12+(1-k)}else{const k=(q-.72)/.28;at(m,mix(-.42,.42,k),1.28-.16*sin(k*Math.PI),.62)}m.rotation.set(0,sin(c+i)*.4,c*3+i)}
      o.R(0,-.42,hl,.56);o.R(1,.42,hr,.56);o.H.rotation.set(-.16,sin(c*4.7)*.12,0)}},
  // fait des ronds avec son bâton et tient un sort dans l'autre patte
  sorcier:{b({N},T){const g=N('st');g.add(at(toon(cyl(.045,.045,1.5,6),0x5a3d2b,.02),0,-.2,0));g.add(at(toon(sph(.17,12,8),T.col,.03),0,.66,0));for(let i=0;i<3;i++)g.add(at(rotd(toon(cone(.04,.2,4),0x5a3d2b,.015),sin(i*2.1)*.5,0,-cos(i*2.1)*.5),cos(i*2.1)*.12,.52,sin(i*2.1)*.12));
      for(let i=0;i<3;i++)N('e'+i).add(flat(octa(.08-i*.015),i%2?0xffffff:C.yl))},
    f(o,c,a){const w=c*2.6,x=.62+cos(w)*.07,z=.42+sin(w)*.07;at(o.p.st,x,1.12,z);o.p.st.rotation.set(.12+sin(w)*.2+a*.6,0,cos(w)*-.18);o.R(1,x,1.12,z);
      const lx=-.52,ly=1.2+sin(c*1.7)*.07;o.R(0,lx,ly,.5);for(let i=0;i<3;i++){const e=c*4+i*2.09;at(o.p['e'+i],lx+cos(e)*.19,ly+.32+sin(e*1.5)*.1,.52+sin(e)*.19);o.p['e'+i].rotation.y=e}
      o.H.rotation.set(-.04,-.25+sin(c*1.3)*.2,.06*sin(w))}},
  // touille sa marmite, goûte des yeux
  chaudron:{b({S,N},T){S(toon(G(THREE.SphereGeometry,.42,16,10,0,6.3,Math.PI*.33,Math.PI*.67),DARK,.03),0,.46,.76);S(rotd(toon(torus(.4,.045),0x4a4358,.02),1.571),0,.67,.76);S(rotd(flat(disc(.39),T.col),-1.571),0,.655,.76);
      for(let i=0;i<4;i++)S(flat(cone(.09,.24,6),i%2?0xffd23f:0xff7a1a),sin(i*1.57+.7)*.4,.1,.76+cos(i*1.57+.7)*.36);const l=N('cu');l.add(rod(.035,.95,0xa06a3a));for(let i=0;i<3;i++)N('b'+i).add(toon(sph(.09,8,6),T.col,.02))},
    f(o,c,a){const w=c*(3+a*5),bx=cos(w)*.2,bz=.76+sin(w)*.17,tx=cos(w)*.1,tz=.5+sin(w)*.06;aim2(o.p.cu,bx,.56,bz,tx,1.42,tz);const P=k=>[mix(bx,tx,k),mix(.56,1.42,k),mix(bz,tz,k)];o.R(1,...P(.9));o.R(0,...P(.66));
      for(let i=0;i<3;i++){const q=ph(c*.8+i*.37,1),m=o.p['b'+i];at(m,sin(i*2.4)*.22,.66+q*.6,.78+cos(i*2.4)*.17);m.scale.setScalar(.2+sin(q*Math.PI)*.9)}
      o.H.rotation.set(.32,cos(w)*.12,cos(w)*.06);o.cat.rotation.y=cos(w)*.08}},
  // encoche, bande son arc et décoche en continu
  archer:{b({N}){const g=N('bow'),m=rotd(toon(torus(.5,.035,Math.PI),WOOD,.02),0,-1.571,-1.571);m.rotation.order='YXZ';m.scale.y=.6;g.add(at(m,0,0,-.3));for(const k of['s0','s1'])N(k).add(at(flat(cyl(.012,.012,1,4),0xffffff),0,.5,0));
      const a=N('arr');a.add(rod(.02,.75,0xf5e0b0,.012));a.add(at(toon(cone(.06,.14,4),STEEL,.012),0,.8,0));for(const r of[0,1.571])a.add(at(rotd(flat(box(.14,.14,.01),C.red),0,r),0,.07,0))},
    f(o,c,a){const q=a>0?.9:ph(c,1.7),pull=ramp(q,.3,.62)*(q<.8?1:0),y=1.3,bx=-.33,bz=.82,nz=bz-.3-pull*.3;o.cat.rotation.y=.45;o.H.rotation.set(0,-.4,0);
      at(o.p.bow,bx,y,bz);o.R(0,bx,y,bz-.03);link(o.p.s0,bx,y+.5,bz-.3,bx,y,nz);link(o.p.s1,bx,y-.5,bz-.3,bx,y,nz);
      const g=ramp(q,.08,.3)*(q<.8?1:0),out=q>=.8;const hx=out?mix(bx,.35,ramp(q,.8,1)):mix(.35,bx,g),hy=out?mix(y,1.62,ramp(q,.8,1)):mix(1.62,y,g),hz=out?mix(nz,-.15,ramp(q,.8,1)):mix(-.15,nz,g);o.R(1,hx,hy,hz);
      const fly=out?(q-.8)*14:0;o.p.arr.visible=q>.04&&fly<1.6;if(out)aim2(o.p.arr,bx,y,nz+fly,bx,y,nz+9);else aim2(o.p.arr,hx,hy,hz,mix(hx,bx,g)+(1-g)*.3,y+(1-g)*2,bz+.6*g)}},
  // fait tournoyer ses deux nunchakus
  ninja:{b({N}){for(const k of['a0','a1','b0','b1']){const g=N(k);g.add(rod(.05,.34,k[0]==='a'?0x8a1a2a:0xb8323f));g.add(at(toon(cyl(.056,.056,.05,8),GOLD,.012),0,.32,0))}for(const k of['c0','c1'])N(k).add(at(toon(cyl(.018,.018,1,5),0xd8dce8,.012),0,.5,0))},
    f(o,c,a){const w=c*(7+a*8);for(const i of[0,1]){const s=i?1:-1,f=w*(i?1:-1)+i*1.2,x=s*(.62+.06*sin(w*.5)),y=1.28+.2*sin(c*2.3+i*2),z=.5+.08*cos(c*2.3+i),dx=i?.12*sin(f):cos(f)*.8,dy=sin(f+(i?0:.4)),dz=i?cos(f):.35,L=Math.hypot(dx,dy,dz),ux=dx/L,uy=dy/L,uz=dz/L;
        const ex=x+s*.05,ey=y+.17,ez=z+.12;aim2(o.p['a'+i],ex-(ex-x)*2,ey-(ey-y)*2,ez-(ez-z)*2,ex,ey,ez);link(o.p['c'+i],ex,ey,ez,ex+ux*.17,ey+uy*.17,ez+uz*.17);aim2(o.p['b'+i],ex+ux*.51,ey+uy*.51,ez+uz*.51,ex+ux*.17,ey+uy*.17,ez+uz*.17);o.R(i,x,y,z)}
      o.cat.position.y=abs(sin(c*4))*.06;o.cat.rotation.y=sin(c*2)*.12;o.H.rotation.set(0,-sin(c*2)*.12,0)}},
  // déguste son jus de tomate pendant que son cercueil grince
  vampire:{b({S,N}){S(toon(box(.75,1.75,.12),0x3a2430,.03),0,.88,-1.02);S(flat(box(.6,1.55,.02),0x8a1040),0,.88,-.95);const l=N('lid');at(l,-.38,.88,-.93);l.add(at(toon(box(.75,1.75,.08),0x4a2e3c,.03),.375,0,0));l.add(at(flat(box(.07,.7,.02),0xc9a26a),.375,.1,.06));l.add(at(flat(box(.36,.07,.02),0xc9a26a),.375,.25,.06));
      const g=N('cup');g.add(at(toon(cyl(.13,.07,.2,10),GOLD,.02),0,.16,0));g.add(at(rotd(flat(disc(.11),0xb3123a),-1.571),0,.262,0));g.add(at(toon(cyl(.025,.025,.16,6),GOLD,.015),0,0,0));g.add(at(toon(cyl(.09,.09,.03,10),GOLD,.015),0,-.08,0))},
    f(o,c,a){const q=ph(c,3.4),k=ramp(q,.1,.3)-ramp(q,.62,.8);const x=mix(.5,.14,k),y=mix(1.12,1.36,k),z=mix(.5,.7,k);at(o.p.cup,x,y,z);o.p.cup.rotation.set(-.75*k,0,mix(sin(c*3)*.12,0,k));o.R(1,x,y,z);
      const f=sin(c*1.8)*.5+.5;o.R(0,-.72-a*.1,mix(.95,1.35,f)+a*.3,.32);o.H.rotation.set(-.22*k,-.12*(1-k),0);o.p.lid.rotation.y=-(.12+abs(sin(c*.9))*.75)}},
  // joue de l'orgue à deux pattes, les tuyaux sautent en rythme
  orgue:{b({S,N}){S(toon(box(1,.85,.26),0x4a3040,.03),0,.43,.84);S(toon(box(1,.09,.36),0x6b4454,.03),0,.9,.68);for(let i=0;i<8;i++)S(flat(box(.1,.04,.24),0xfff4e6),-.42+i*.12,.96,.66);for(let i=0;i<5;i++)S(flat(box(.05,.05,.13),C.ink),-.36+i*.18,.99,.72);
      for(let i=0;i<7;i++){const h=.95+(3-abs(3-i))*.33,g=i%2?'t1':'t0',m=toon(cyl(.09,.09,h,8),0xc9a26a,.02);N(g).add(at(m,-.6+i*.2,.15+h/2,-.82));N(g).add(at(flat(box(.08,.12,.02),C.ink),-.6+i*.2,.45,-.725))}S(toon(box(1.45,.22,.34),0x4a3040,.03),0,.11,-.82)},
    f(o,c,a){const w=c*6;for(const i of[0,1]){const s=i?1:-1,k=abs(sin(w*.5+i*1.571));o.R(i,s*(.24+.14*sin(c*1.9+i)),1.03+k*.17+a*.25,.6);o.p['t'+i].position.y=(1-k)*.09+a*.12}o.H.rotation.set(.1+sin(w)*.12-a*.35,sin(c*1.9)*.25,sin(c*.95)*.12);o.cat.rotation.z=sin(c*1.9)*.05}},
  // charge son canon croquette par croquette, une allumette dans l'autre patte
  canon:{b({S,N}){for(const s of[-1,1])S(rotd(toon(cyl(.3,.3,.09,14),0x6b4a2a,.03),0,0,1.571),s*.36,.3,.8);S(rotd(toon(cyl(.05,.05,.7,6),0x3a3a44,.02),0,0,1.571),0,.42,.8);S(toon(sph(.3,10,8),0xc9a26a,.03),.85,.24,.3);S(toon(cyl(.17,.24,.2,10),0xc9a26a,.02),.85,.52,.3);S(rotd(flat(disc(.16),0x6b4a2a),-1.571),.85,.625,.3);
      const g=N('gun');g.add(at(rotd(toon(cyl(.23,.3,1.05,14),0x33333f,.03),1.2),0,.12,.25));g.add(at(rotd(toon(cyl(.27,.27,.12,14),0x4a4a58,.02),1.2),0,.29,.7));g.add(at(rotd(flat(disc(.2),C.ink),-.37),0,.325,.765));g.add(at(toon(cyl(.13,.15,.12,10),GOLD,.02),0,.3,-.08));
      N('kib').add(toon(sph(.1,8,6),0xb07a42,.02));const m=N('mat');m.add(rod(.022,.32,0xf5e0b0,.012));N('fl').add(flat(cone(.07,.2,6),0xff8a1a))},
    f(o,c,a){const q=ph(c,1.9),k=ramp(q,.25,.55)-ramp(q,.75,1);at(o.p.gun,0,.45,.72-a*.2);o.p.gun.rotation.x=sin(c*3)*.015-a*.15;
      const x=mix(.68,.12,k),y=mix(.98,1.0,k)+bump(k,0,1)*.2,z=mix(.42,.62,k);o.R(1,x,y,z);o.p.kib.visible=q>.22&&q<.78;const d=ramp(q,.62,.76);at(o.p.kib,mix(x-.03,0,d),mix(y-.1,.72,d),mix(z+.06,.64,d));
      const lx=-.5,ly=1.18+sin(c*2)*.05;aim2(o.p.mat,lx,ly-.04,.5,lx+.12-a*.1,ly+1,.95);o.R(0,lx,ly,.5);at(o.p.fl,lx+.035,ly+.3,.64);o.p.fl.scale.set(1,.8+sin(c*17)*.25,1);o.H.rotation.set(.15,mix(.45,-.05,k),0)}},
  // roule une boule de neige, la lance et la rattrape
  givre:{b({S,N},T){for(const[x,z,h]of[[-.85,-.35,1.7],[.9,-.3,1.3],[-.6,-.75,1.1]]){const m=toon(octa(.2),T.col,.03);m.scale.y=h*1.5;S(m,x,.25*h,z)}S(toon(sph(.4,12,6),0xf4fbff,.02),0,-.06,.75).scale.y=.45;N('ball').add(toon(sph(.25,12,9),0xffffff,.03))},
    f(o,c,a){const q=ph(c,2.8),s=mix(.35,1,ramp(q,0,.6))*(1-ramp(q,.93,1)*.65),up=bump(q,.64,.92),w=c*8,r=s*.25,k=q<.62?1:0;at(o.p.ball,0,1.12+up*1.15+a*.3,.66);o.p.ball.scale.setScalar(s);o.p.ball.rotation.set(w,0,w*.6);
      for(const i of[0,1]){const m=i?1:-1;o.R(i,m*(r+.05+up*.16),1.12+sin(w+i*Math.PI)*.1*k-up*.08,.62+cos(w+i*Math.PI)*.07*k)}o.H.rotation.set(.18-up*.5,0,sin(c*2.2)*.06)}},
  // sculpte sa citrouille : la lame scie, la bougie vacille
  citrouille:{b({S,N},T){S(toon(cyl(.32,.38,.3,9),0x5a3d2b,.03),0,.15,.78);S(toon(sph(.4,14,9),T.col,.03),0,.62,.78).scale.y=.82;S(toon(cyl(.05,.07,.18,6),0x3d6b2a,.02),0,1,.84).rotation.x=.2;
      const g=N('glow');for(const s of[-1,1])g.add(at(rotd(flat(cone(.09,.16,3),0xffe07a),.1,s*.35),s*.15,.7,1.15));g.add(at(rotd(flat(G(THREE.CircleGeometry,.17,10,Math.PI,Math.PI),0xffe07a),.15),0,.59,1.19));
      const k=N('knife');k.add(at(toon(cyl(.04,.04,.2,6),0x5a3d2b,.02),0,0,0));k.add(at(toon(box(.02,.34,.09),STEEL,.015),0,.26,0))},
    f(o,c,a){const s=sin(c*9)*.07,x=.3,y=1.13+s+a*.3,z=.62;at(o.p.knife,x,y,z);o.p.knife.rotation.set(2.5,0,.75);o.R(1,x,y,z);o.R(0,-.27,.98,.68);o.p.glow.position.z=abs(sin(c*11)*sin(c*3.1))*.02;o.p.glow.scale.y=1;o.H.rotation.set(.3,-.12+sin(c*1.1)*.15,s*1.2)}},
  // fait sauter ses pièces une à une dans le coffre
  banque:{b({S,N}){S(toon(box(.8,.36,.46),WOOD,.03),0,.2,.8);S(flat(box(.1,.14,.02),GOLD),0,.3,1.05);const pile=S(toon(sph(.34,12,8),GOLD,.02),0,.36,.8);pile.scale.set(1,.45,.6);const l=N('lid');at(l,0,.4,1.03);l.add(at(rotd(toon(G(THREE.CylinderGeometry,.23,.23,.8,12,1,false,0,Math.PI),WOOD,.03),0,0,1.571),0,0,-.23));l.rotation.x=1.9;
      for(const k of['c0','c1']){const g=N(k);g.add(rotd(toon(cyl(.12,.12,.035,14),GOLD,.02),1.571));g.add(at(flat(disc(.07),0xffe9a0),0,0,.02))}},
    f(o,c,a){for(const i of[0,1]){const s=i?1:-1,q=ph(c+i*.7,1.4),k=clamp01((q-.3)/.6),hy=1.05+bump(q,.15,.45)*.2;o.R(i,s*.42,hy,.55);const m=o.p['c'+i];m.visible=q<.92;at(m,mix(s*.42,s*.08,k),k?mix(hy+.12,.5,k)+k*(1-k)*3.2:hy+.12,mix(.6,.8,k));m.rotation.set(k*14,0,0)}
      o.p.lid.rotation.x=1.9+sin(c*4.5)*.05;o.H.rotation.set(.22+sin(c*4.5)*.06,sin(c*2.25)*.22,0)}},
  // dirige devant son pupitre, à quatre temps
  chef:{b({S,N}){S(toon(cyl(.03,.03,.75,6),DARK,.02),0,.38,.95);S(toon(cyl(.2,.24,.05,10),DARK,.02),0,.03,.95);const g=new THREE.Group();g.add(toon(box(.62,.4,.04),DARK,.02));g.add(at(flat(box(.5,.32,.01),0xfff4e6),0,.02,-.03));S(rotd(g,.5),0,.85,.95);N('bat').add(rod(.018,.6,0xffffff,.012))},
    f(o,c,a){const w=c*4.2,x=.6+cos(w)*.2,y=1.42+sin(w*2)*.26+a*.2,z=.45+sin(w)*.06;o.R(1,x,y,z);aim2(o.p.bat,x,y-.03,z,x-.2+cos(w)*.35,y+.75+sin(w*2)*.3,z+.55);o.R(0,-.62-sin(c*2.1)*.12,1.3+cos(c*2.1)*.28,.45);o.H.rotation.set(sin(w*2)*.1,cos(w)*.22,cos(c*2.1)*.12);o.cat.position.y=abs(sin(w))*.03}},
  // inspire, gonfle les joues et souffle dans son cor
  souffleur:{b({S,N},T){S(toon(cyl(.06,.09,2,6),0x5a3d2b,.02),-.85,1,-.55);const f=N('fan');at(f,-.85,2.02,-.42);f.add(toon(sph(.13,10,8),C.yl,.02));for(let i=0;i<4;i++){const a=new THREE.Group();a.rotation.z=i*1.571;f.add(a);a.add(at(rotd(toon(box(.26,.62,.05),i%2?0xf5f0ff:T.col,.02),0,.35),.06,.46,0))}N('puff').add(new THREE.Mesh(torus(.3,.04),windMat))},
    f(o,c,a,t,dt){const q=a>0?.6:ph(c,2.6),i=ramp(q,0,.38)-ramp(q,.42,.5),b=ramp(q,.42,.5)-ramp(q,.85,1);o.H.rotation.set(-.2*i+.08*b+sin(c*38)*.012*b,0,0);o.H.scale.setScalar(1+.07*i);o.cat.position.y=.03*i;
      for(const k of[0,1]){const v=hp(o,k?.13:-.13,-.2,.72);o.R(k,v.x,v.y,v.z)}const e=clamp01((q-.45)/.45),v=hp(o,0,-.16,1.25+e*.9);o.p.puff.visible=e>0&&e<1;o.p.puff.position.copy(v);o.p.puff.scale.setScalar(.6+e*1.3);o.p.fan.rotation.z+=dt*(2.5+b*16)}},
  // donne la becquée à trois oisillons
  corbeaux:{b({S,N}){S(rotd(toon(torus(.42,.13),0x6b4a2a,.03),1.571),0,.42,.78);S(rotd(flat(disc(.4),0x3d2b1f),-1.571),0,.4,.78);S(toon(cyl(.12,.2,.4,6),0x4a3424,.03),0,.18,.78);
      for(let i=0;i<3;i++){const g=N('o'+i);g.add(toon(sph(.14,10,8),0x25202e,.02));g.add(at(toon(sph(.11,10,8),0x25202e,.02),0,.17,0));for(const s of[-1,1])g.add(at(flat(sph(.03,6,4),0xffffff),s*.06,.2,.085));g.add(at(rotd(toon(cone(.06,.13,4),0xffb52e,.012),-.25),0,.31,-.02))}N('ver').add(rotd(toon(torus(.08,.025,4.2),0xff8fa8,.012),0,0,.5))},
    f(o,c,a){const n=Math.floor(c/1.1),q=ph(c,1.1),i=((n%3)+3)%3,k=bump(q,.1,.8),x=(i-1)*.23;for(let j=0;j<3;j++){const e=j===i?k:0;at(o.p['o'+j],(j-1)*.24,.5+abs(sin(c*6+j*2))*.05+e*.1,.78+(j===1?.1:-.04));o.p['o'+j].rotation.set(0,0,sin(c*5+j)*.1)}
      const h=[mix(.4,x,k),mix(1.35,1.13,k),mix(.5,.7,k)];o.R(1,...h);o.p.ver.visible=q<.5;at(o.p.ver,h[0],h[1]-.16,h[2]+.03);o.R(0,-.38,.9+sin(c*3)*.03,.6);o.H.rotation.set(.3,x*.8,0)}},
  // resserre les boulons de sa fusée ; une neuve arrive après chaque tir
  fusee:{b({S,N},T){S(toon(cyl(.36,.42,.1,10),0x4a4a58,.03),0,.05,.8);const r=N('ro');r.add(at(toon(cyl(.2,.2,.72,12),T.col,.03),0,.55,0));r.add(at(toon(cone(.2,.36,12),0xf5f0ff,.02),0,1.09,0));r.add(at(rotd(toon(torus(.2,.03),0xf5f0ff,.012),1.571),0,.72,0));r.add(at(flat(sph(.08,10,8),0x9fe8ff),0,.7,.15));for(let i=0;i<3;i++){const f=toon(box(.05,.26,.2),0xf5f0ff,.02);f.position.set(sin(i*2.09)*.25,.25,cos(i*2.09)*.25);f.rotation.y=i*2.09;r.add(f)}
      const w=N('cle');w.add(rod(.03,.32,STEEL));w.add(at(toon(torus(.07,.03,4.4),STEEL,.015),0,.37,0));N('fl').add(rotd(flat(cone(.12,.26,8),C.or),Math.PI))},
    f(o,c,a){const w=sin(c*6)*.5,k=1-a;at(o.p.ro,0,.12-a*.5,.8);o.p.ro.scale.setScalar(Math.max(.05,k));o.p.ro.rotation.y=c*.4;at(o.p.fl,0,.12,.8);o.p.fl.scale.setScalar(.5+abs(sin(c*13))*.5+a*1.5);
      const bx=.2,by=.86,bz=.74,hx=bx+.3*cos(w+.5),hy=by+.3*sin(w+.5)+.02,hz=.56;aim2(o.p.cle,hx,hy,hz,bx,by,bz);o.R(1,hx,hy,hz);o.R(0,-.24,1.08,.68);o.H.rotation.set(.22,.12+w*.12,w*.12)}},
  // xylophone en os
  squelette:{b({S,N}){for(let i=0;i<6;i++){const m=toon(cap(.055,.5-i*.055),BONE,.02);S(rotd(m,1.571),-.42+i*.168,.86,.74)}for(const s of[-1,1]){S(rotd(toon(cyl(.03,.03,1.05,6),0x5a3d2b,.02),0,0,1.571),0,.78,.74+s*.13);S(toon(cyl(.04,.05,.78,6),0x5a3d2b,.02),s*.48,.39,.74)}const k=new THREE.Group();skullM(k);S(k,0,.42,.9);for(const n of['m0','m1']){const g=N(n);g.add(rod(.025,.4,BONE));g.add(at(toon(sph(.07,8,6),BONE,.015),0,.42,0))}},
    f(o,c,a){for(const i of[0,1]){const s=i?1:-1,k=abs(sin(c*6+i*1.571)),x=s*.2+sin(c*1.7+i*.6)*.13,hx=s*.36+sin(c*1.7+i*.6)*.08,hy=1.16+k*.12+a*.2,hz=.46;o.R(i,hx,hy,hz);aim2(o.p['m'+i],hx,hy,hz,x,.92+k*.34,.8)}o.H.rotation.set(.22,sin(c*1.7)*.3,sin(c*6)*.06);o.cat.position.y=abs(sin(c*3))*.03}},
  // coucou... BOUH ! et son épouvantail danse derrière
  epouvantail:{b({S,N}){S(toon(cyl(.05,.05,1.2,6),0x6b4a2a,.02),0,.6,-.85);const g=N('sc');at(g,0,1.1,-.85);g.add(at(toon(cyl(.045,.045,1.6,6),0x6b4a2a,.02),0,.65,0));g.add(at(rotd(toon(cyl(.045,.045,1.7,6),0x6b4a2a,.02),0,0,1.571),0,.65,0));g.add(at(toon(cyl(.24,.34,.6,8),0x8a3a3a,.03),0,.5,0));for(const s of[-1,1])g.add(at(toon(cone(.12,.3,6),0xe8c27a,.02),s*.85,.58,0));g.add(at(toon(sph(.27,10,8),0xe8c27a,.03),0,1.42,0));g.add(at(toon(cone(.4,.45,10),0x3d2b1f,.03),0,1.78,0));for(const s of[-1,1])g.add(at(flat(sph(.045,6,4),C.ink),s*.1,1.46,.24))},
    f(o,c){const q=ph(c,2.5),h=ramp(q,0,.14)-ramp(q,.56,.62),j=bump(q,.56,.82),w=q>.58&&q<.95?sin(c*22)*.07:0;o.cat.position.y=j*.2;for(const i of[0,1]){const s=i?1:-1,b=ramp(q,.56,.64)-ramp(q,.88,1),y0=o.cat.position.y/CS;o.R(i,mix(mix(s*.55,s*.19,h),s*.92,b),y0+mix(mix(1.15,1.76,h),1.92,b)+w*s,mix(mix(.4,.55,h),.25,b))}
      o.H.rotation.set(.2*h-.15*j,0,w);o.p.sc.rotation.set(0,sin(c*1.6)*.35,sin(c*3.2)*.08+w*2)}},
  // aiguise sa hache sur la meule, étincelles comprises
  bourreau:{b({S,N}){for(const s of[-1,1]){S(rotd(toon(box(.07,.8,.09),0x5a3d2b,.02),.3),s*.16,.32,.68);S(rotd(toon(box(.07,.8,.09),0x5a3d2b,.02),-.3),s*.16,.32,.92)}const m=N('me');at(m,0,.62,.8);m.add(rotd(toon(cyl(.32,.32,.17,18),0x9a96a8,.03),0,0,1.571));for(let i=0;i<4;i++)m.add(at(flat(box(.175,.05,.05),0x6f6a80),0,sin(i*1.57)*.24,cos(i*1.57)*.24));
      const h=N('ha');h.add(rod(.04,1.05,0x5a3d2b));h.add(at(rotd(toon(cyl(.3,.3,.05,14,1),STEEL,.02),1.571),.1,.9,0));h.add(at(toon(box(.14,.2,.09),DARK,.02),0,.9,0));const e=N('et');for(let i=0;i<7;i++)e.add(at(flat(octa(.035),i%2?0xffe07a:0xff8a1a),sin(i*2.4)*.16,abs(sin(i*1.7))*.22,.1+i*.05))},
    f(o,c,a){const s=sin(c*3.4)*.09;o.p.me.rotation.x=c*9;const hx=.62+s,hy=1.12+a*.35,hz=.48,bx=-.28+s,by=1.16+a*.35,bz=.74;aim2(o.p.ha,hx+.06,hy-.005,hz-.02,bx,by,bz);o.p.ha.rotateY(-1.5);o.R(1,hx-.02,hy,hz+.01);o.R(0,mix(hx,bx,.72)-.04,mix(hy,by,.72)+.04,mix(hz,bz,.72)-.02);
      at(o.p.et,0,.95,.84);o.p.et.visible=a<.1&&abs(cos(c*3.4))>.25;o.p.et.rotation.z=c*31%6;o.p.et.scale.setScalar(.7+c*13%1);o.H.rotation.set(.3,-.1-s,s)}},
  // astique le canon de son fusil, puis épaule et vise
  sniper:{b({N}){const g=N('fu');g.add(at(toon(box(.11,.17,.5),0x6b4a2a,.02),0,-.03,-.1));g.add(at(rotd(toon(cyl(.035,.045,1.15,8),0x2a2a33,.02),1.571),0,.03,.68));g.add(at(rotd(toon(cyl(.06,.06,.09,8),0x2a2a33,.02),1.571),0,.03,1.25));g.add(at(rotd(toon(cyl(.06,.06,.34,10),0x4a4a58,.02),1.571),0,.15,.12));g.add(at(flat(disc(.05),0x9fe8ff),0,.15,.295));N('ch').add(toon(sph(.13,8,6),0xfff4e6,.02))},
    f(o,c,a){const q=a>0?.8:ph(c,4.6),v=ramp(q,.56,.66)-ramp(q,.93,1),x=.12,y=mix(1.08,1.34,v),z=.5-a*.12;at(o.p.fu,x,y,z);o.p.fu.rotation.set(mix(.12,0,v)-a*.12,0,0);o.R(1,x+.03,y-.06,z-.03);const e=mix(z+.12+(sin(c*7)*.5+.5)*.18,z+.16,v);o.R(0,x-.06,y+.03,e);o.p.ch.visible=v<.5;at(o.p.ch,x,y+.03,e+.03);
      o.H.rotation.set(mix(.25,.12,v),mix(.1,-.02,v),mix(sin(c*1.7)*.08,-.18,v))}},
  // mouline sa mitrailleuse
  mitrailleur:{b({S,N}){for(let i=0;i<3;i++){const a=i*2.09;S(aim2(wrapRod(.98,.035,0x3a3a44),sin(a)*.38,0,.86+cos(a)*.32,0,.9,.82))}S(toon(box(.3,.26,.34),0x4a4a58,.03),0,.95,.72);S(rotd(toon(cyl(.035,.035,.26,6),WOOD,.02),0,0,1.571),-.24,1.0,.62);S(toon(box(.24,.3,.2),0x6b7a4a,.03),0,1.2,.78);
      const b=N('ca');at(b,0,.95,1.2);for(let i=0;i<5;i++)b.add(at(rotd(toon(cyl(.045,.045,.75,6),0x2a2a33,.02),1.571),sin(i*1.257)*.11,cos(i*1.257)*.11,0));b.add(at(rotd(toon(cyl(.17,.17,.06,12),STEEL,.02),1.571),0,0,.2));const m=N('ma');at(m,.2,.98,.66);m.add(at(toon(box(.04,.18,.04),STEEL,.015),.02,.08,0));m.add(at(rotd(toon(cyl(.035,.035,.16,6),WOOD,.02),0,0,1.571),.11,.16,0))},
    f(o,c,a,t,dt){o.w=(o.w||c*5)+dt*(a>0?26:5);const w=o.w;o.p.ca.rotation.z=w;o.p.ma.rotation.x=w;o.R(1,.33,.98+cos(w)*.16,.66+sin(w)*.16);o.R(0,-.32,1.02,.6);const v=a*sin(c*60)*.03;o.cat.position.z=-abs(v);o.H.rotation.set(.12,v*2,sin(w)*.05)}},
  // essaie d'attraper ses feux follets
  follet:{b({N},T){for(let i=0;i<3;i++){const g=N('w'+i);g.add(flat(sph(.13,10,8),T.col));g.add(at(flat(cone(.1,.26,8),T.col),0,.15,0));g.add(at(flat(sph(.07,8,6),0xffffff),0,-.01,.07))}},
    f(o,c,a){const W=(i,c)=>i<2?[(i?1:-1)*.45+sin(c*2.1+i*2)*.2,1.42+sin(c*2.9+i)*.28,.62+cos(c*2.1+i)*.08]:[sin(c*1.6)*.9,2.05+sin(c*3)*.2,cos(c*1.6)*.9];for(let i=0;i<3;i++){const v=W(i,c);at(o.p['w'+i],v[0],v[1]+a*.3,v[2]);o.p['w'+i].scale.setScalar(.9+sin(c*9+i)*.12+a*.5);if(i<2){const u=W(i,c-.1);o.R(i,u[0],u[1]-.2,u[2]-.05)}}
      o.H.rotation.set(-.08+sin(c*2.9)*.12,sin(c*2.1)*.3,0);o.cat.position.y=abs(sin(c*2.9))*.06}},
  // renvoie l'aiguille du métronome d'une patte à l'autre
  metronome:{b({S,N}){S(rotd(toon(G(THREE.CylinderGeometry,.16,.42,1.05,4),0x7a4a2a,.03),0,.785),0,.53,.98);S(toon(box(.72,.1,.6),0x5a3218,.03),0,.05,.94);for(let i=0;i<4;i++)S(flat(box(.16-i*.02,.02,.01),GOLD),0,.3+i*.18,1.27-i*.045);const g=N('ai');at(g,0,.2,.6);g.add(rod(.022,1.15,STEEL,.015));g.add(at(toon(cyl(.13,.1,.16,6),GOLD,.02),0,.85,0))},
    f(o,c){const w=c*Math.PI*1.6,r=sin(w)*.5;o.p.ai.rotation.z=-r;const x=sin(r)*.85,y=.2+cos(r)*.85;for(const i of[0,1]){const s=i?1:-1,k=ramp(s*sin(w),.35,.95);o.R(i,mix(s*.62,x+s*.12,k),mix(1.22,y,k),.56)}o.H.rotation.set(.15,sin(w)*.3,-sin(w)*.12);o.cat.rotation.z=-sin(w)*.05}},
  // scrute l'horizon à la longue-vue, l'autre patte en visière
  vigie:{b({N}){const g=N('lu');for(let i=0;i<3;i++)g.add(at(rotd(toon(cyl(.075+i*.03,.07+i*.03,.32,12),i%2?0x5a3d2b:GOLD,.02),1.571),0,0,.14+i*.28));g.add(at(flat(disc(.125),0x9fe8ff),0,0,.865))},
    f(o,c){const q=ph(c,7),s=sin(c*.9);o.turn=s*.75;o.H.rotation.set(-.05+sin(c*.6)*.05,0,.05);o.H.position.y=1.74;const e=hp(o,.19,.07,.44),h=hp(o,.21,.0,.58);o.p.lu.position.copy(e);o.p.lu.rotation.copy(o.H.rotation);o.R(1,h.x,h.y-.03,h.z);
      const w=ramp(q,.62,.68)-ramp(q,.9,.97),v=hp(o,-.38,.24,.4);o.R(0,mix(v.x,-.85+sin(c*12)*.12,w),mix(v.y,1.9,w),mix(v.z,.2,w))}},
  // tricote une écharpe sans fin
  mentor:{b({N},T){for(const k of['n0','n1']){const g=N(k);g.add(rod(.022,.62,STEEL,.013));g.add(at(toon(sph(.05,8,6),C.red,.013),0,0,0))}const e=N('ec');for(let i=0;i<5;i++)e.add(at(toon(box(.4,.2,.06),i%2?0xf5f0ff:T.col,.018),0,-.1-i*.2,0));const b=N('pe');b.add(toon(sph(.2,12,9),T.col,.03));for(let i=0;i<3;i++)b.add(rotd(flat(torus(.202,.012),0x7a4ac0),i*1.05,i*.8));N('fi').add(at(flat(cyl(.012,.012,1,4),T.col),0,.5,0))},
    f(o,c){const w=c*7,k=sin(w)*.05,y=1.12;for(const i of[0,1]){const s=i?1:-1,hx=s*.34,hy=y+s*k,hz=.5;o.R(i,hx,hy,hz);aim2(o.p['n'+i],hx+s*.07,hy-.03,hz-.03,-s*.12,y+.22-s*k,.74)}const L=ph(c,14),g=.25+.72*(L<.9?L/.9:1-(L-.9)/.1);at(o.p.ec,0,y+.08,.7);o.p.ec.scale.y=g;o.p.ec.rotation.x=sin(c*1.5)*.05;
      const bx=.72+sin(c*1.1)*.12;at(o.p.pe,bx,.2,.62);o.p.pe.rotation.z=-bx*5;link(o.p.fi,bx,.34,.62,.12,y+.18,.72);o.H.rotation.set(.32+sin(w*.5)*.03,sin(c*.8)*.1,sin(c*.8)*.08)}},
  // s'entraîne : parade du bouclier, coups d'épée dessus
  gardien:{b({N}){const b=N('bo');b.add(rotd(toon(cyl(.42,.42,.07,18),0x4f7fd8,.03),1.571));b.add(toon(torus(.41,.05),GOLD,.02));const e=toon(octa(.16),0xf5f0ff,.02);e.scale.set(1,1.5,.5);b.add(at(e,0,0,.08));const s=N('ep');s.add(rod(.035,.2,0x5a3d2b));s.add(at(toon(box(.3,.05,.08),GOLD,.02),0,.2,0));s.add(at(toon(box(.1,.75,.03),0xe6ecf5,.02),0,.6,0));s.add(at(rotd(toon(cone(.07,.16,4),0xe6ecf5,.015),0,.785),0,1.04,0))},
    f(o,c){const q=ph(c,3),k=ramp(q,.45,.55)-ramp(q,.9,1),t=bump(ph(q-.55,.17),0,1)*(q>.55&&q<.89?1:0),y=1.02+sin(c*2)*.04;at(o.p.bo,-.32,y,.72+k*.03-t*.03);o.p.bo.rotation.set(0,-.15,0);o.R(0,-.32,y+.02,.66);
      const w=c*4,x=mix(.62+cos(w)*.12,.45,k),hy=mix(1.35+sin(w)*.16,1.1,k),z=mix(.45,.62,k);o.R(1,x,hy,z);aim2(o.p.ep,x+.02,hy-.1,z,mix(x+cos(w)*.35,mix(.1,-.25,1-t),k),mix(hy+1,mix(1.7,1.3,1-t),k),mix(z+.45,.95,k));o.H.rotation.set(.05,mix(sin(c*1.3)*.25,-.15,k),0);o.cat.position.y=t*.03}},
  // stationnaire sur son jetpack, une vrille de temps en temps
  reacteur:{b({N},T){const g=N('je');g.add(at(toon(box(.55,.62,.24),0x4a4a58,.03),0,.95,0));for(const s of[-1,1]){g.add(at(toon(cyl(.15,.17,.7,10),T.col,.03),s*.24,.9,-.18));g.add(at(toon(sph(.15,10,8),0xf5f0ff,.02),s*.24,1.26,-.18));g.add(at(toon(cyl(.17,.12,.12,10),DARK,.02),s*.24,.5,-.18));g.add(at(rotd(toon(cyl(.03,.03,1,6),STEEL,.015),1.571),s*.56,.9,.46))
        g.add(at(rotd(toon(cyl(.03,.03,.36,6),STEEL,.015),0,0,1.571),s*.42,.9,-.03))}const f=N('fl');for(const s of[-1,1]){f.add(at(rotd(flat(cone(.14,.6),0xff8a1a),Math.PI),s*.24,-.3,0));f.add(at(rotd(flat(cone(.08,.38),0xffe07a),Math.PI),s*.24,-.18,.04))}
      for(const k of['k0','k1']){N(k).add(at(toon(cyl(.035,.04,.2,6),0x2a2433,.015),0,.06,0));o_knob(N(k))}},
    f(o,c,a){const z=o.cat.userData.cape||o.cape?-.86:-.52,q=ph(c,6.5),s=ramp(q,.8,.97);at(o.p.je,0,0,z);at(o.p.fl,0,.44,z-.18);o.p.fl.scale.y=.75+abs(sin(c*21))*.35+a*.8;o.lift=.42+sin(c*2.1)*.12+bump(q,.78,1)*.5;o.turn=s*6.283;o.roll=sin(c*1.3)*.13;
      const L=z+.96;for(const i of[0,1]){const x=i?.56:-.56,r=sin(c*1.3)*.25,zz=Math.max(.32,L);at(o.p['k'+i],x,.9,zz-.03);o.p['k'+i].rotation.set(-.1+a*.3,0,-r);o.R(i,x+r*.1,1.02,zz-.03)}o.H.rotation.set(-.05,-sin(c*1.3)*.25,-sin(c*1.3)*.1)}},
  // prépare sa montgolfière : tire sur le brûleur, elle gonfle, décolle, puis redescend
  montgolfichat:{b({S,N},T){S(toon(G(THREE.CylinderGeometry,.95,.8,.55,14,1,true),0xa06a3a,.03),0,.3,0);S(rotd(toon(torus(.95,.06),0x7a4a22,.02),1.571),0,.58,0);S(rotd(toon(torus(.88,.03),0x7a4a22,.015),1.571),0,.32,0);S(toon(cyl(.78,.78,.05,14),0x7a4a22,.02),0,.03,0);
      for(let i=0;i<4;i++){const a=i*1.571+.785;S(aim2(wrapRod(2.58),sin(a)*.92,.58,cos(a)*.92,sin(a)*.42,3.1,cos(a)*.42))}for(let i=0;i<4;i++)S(toon(sph(.15,8,6),0xc9a26a,.02),sin(i*1.571)*1.02,.3,cos(i*1.571)*1.02);
      S(rotd(toon(torus(.42,.04),0x4a4a58,.02),1.571),0,3.1,0);S(rotd(toon(cyl(.03,.03,.84,6),0x4a4a58,.015),0,0,1.571),0,3.1,0);S(toon(cyl(.13,.17,.2,10),0x4a4a58,.02),0,3.15,0);
      const e=N('en');at(e,0,3.2,0);e.add(at(toon(sph(1.2,20,14),T.col,.05),0,1.45,0));for(let i=0;i<4;i++){const m=toon(G(THREE.SphereGeometry,1.215,4,12,i*1.571,.785),0xf5f0ff,0);e.add(at(m,0,1.45,0))}e.add(at(toon(G(THREE.CylinderGeometry,.92,.42,.75,16,1,true),T.col,.04),0,.42,0));N('fl').add(at(flat(cone(.17,.62),0xff8a1a),0,.3,0)).add(at(flat(cone(.09,.4),0xffe07a),0,.22,.06));N('co').add(at(flat(cyl(.016,.016,1,4),0xfff4e6),0,.5,0));N('po').add(toon(sph(.07,8,6),C.red,.015))},
    f(o,c,a){const q=ph(c,9),pu=q<.52?.5-.5*cos(q/.52*6.283*4):a,g=ramp(q,0,.5)-ramp(q,.8,1),up=ramp(q,.5,.62)-ramp(q,.8,.94);o.lift=up*.5+sin(c*1.7)*.04*up;o.roll=sin(c*1.3)*.03*up;
      const s=mix(.62,1,g),w=sin(c*5)*.03*(1-g);o.p.en.scale.set(s+w,mix(.6,1,g)-w,s-w);o.p.en.rotation.z=sin(c*1.1)*.05*(1.2-g);at(o.p.fl,0,3.2,0);o.p.fl.scale.setScalar(.15+pu*1.1+sin(c*31)*.05);
      const y=1.86-pu*.22;at(o.p.po,.42,y+.02,.42);link(o.p.co,.42,y,.42,.1,3.1,.05);o.R(1,.42,y,.42);const v=ramp(q,.55,.6)-ramp(q,.78,.82);o.R(0,mix(-.62,-.78,v),mix(.72,1.85+sin(c*11)*.1,v),mix(.6,.25,v));o.H.rotation.set(mix(-.28,.1,v)*(q<.8?1:.2),mix(.1,sin(c)*.4,v),0)}},
  // dévore un gros livre, page après page
  erudit:{b({S,N}){const B=[C.red,0x3a6ac8,0x4fae4a,GOLD];for(let i=0;i<4;i++){S(rotd(toon(box(.42,.13,.32),B[i],.025),0,i*.5),.85,.07+i*.13,-.15);S(rotd(flat(box(.4,.08,.325),0xfff4e6),0,i*.5),.855,.07+i*.13,-.15)}const b=N('li');for(const s of[-1,1]){const g=new THREE.Group();g.rotation.z=s*.22;b.add(g);g.add(at(toon(box(.4,.04,.52),0x6b2a3a,.025),s*.2,0,0));g.add(at(flat(box(.37,.05,.48),0xfff4e6),s*.19,.04,0));for(let i=0;i<4;i++)g.add(at(flat(box(.26,.01,.025),0x9a90a8),s*.19,.068,-.15+i*.1))}const p=N('pa');p.add(at(new THREE.Mesh(box(.36,.012,.47),flatMat(0xffffff)),.18,0,0))},
    f(o,c){const q=ph(c,2.4),k=ramp(q,.62,.95),x=.02,y=1.12,z=.66;at(o.p.li,x,y,z);o.p.li.rotation.x=.45;at(o.p.pa,x,y+.06,z);o.p.pa.rotation.set(.45,0,0);o.p.pa.rotateZ(mix(.22,Math.PI-.22,k));o.p.pa.visible=k>0&&k<1;o.R(0,-.36,y+.06,z-.08);
      const f=q>.55?1-ramp(q,.95,1):0,g=ramp(q,.5,.62)*f;o.R(1,mix(.4,mix(.3,-.05,k),g),mix(y+.06,y+.2+bump(k,0,1)*.15,g),z-.08);o.H.rotation.set(.38,-.25+ph(c,.8)*.45*(q<.6?1:.3),0)}}
};
const wrapRod=(l,r=.022,c=0x3a2a1a)=>{const g=new THREE.Group();g.add(rod(r,l,c,.014));return g};
const o_knob=g=>g.add(at(toon(sph(.06,8,6),C.red,.015),0,.18,0));
// catapulte : le chat pêche un mini-chauve dans le panier, l'installe dans la cuillère et lui tapote le crâne ; sans cible, le chauve s'échappe et tout recommence
ACT.catapulte={
  b({rig,N,cat}){
    const F=(m,x,y,z)=>{rig.add(at(m,x,y-.48,z));return m};
    F(toon(box(1.9,.32,2),0x6b4226,.05),0,.3,-.1);for(const s of[-1,1]){F(toon(box(.2,1.25,.22),WOOD,.04),.2+s*.42,1,.5);F(rotd(toon(box(.14,1,.14),WOOD,.03),-.75),.2+s*.42,.75,.22);for(const z of[-.8,.62])F(rotd(toon(cyl(.32,.32,.14,12),0x5a3218,.04),0,0,1.571),s*1.02,.32,z)}
    F(rotd(toon(cyl(.08,.08,1.05,8),0x5a3218,.03),0,0,1.571),.2,1.5,.5);
    F(toon(G(THREE.CylinderGeometry,.27,.21,.36,12,1,true),0xc9a26a,.03),-.62,.64,.12);F(rotd(toon(torus(.27,.04),0xa07a3a,.02),1.571),-.62,.82,.12);
    for(const[x,z]of[[-.73,.2],[-.52,.2]]){const g=new THREE.Group();miniBald(g,.58);F(g,x,.5,z)}
    const arm=N('arm',rig);at(arm,.2,1.02,.5);arm.add(at(toon(box(.15,.15,1.6),0xa06a3a,.035),0,0,-.45));arm.add(at(toon(G(THREE.SphereGeometry,.29,12,8,0,6.3,Math.PI/2,Math.PI/2),WOOD,.035),0,.2,-1.22));arm.add(at(toon(box(.32,.3,.3),0x5e5578,.03),0,-.05,.4));
    miniBald(N('mb'),.95);at(cat,-.45,0,-.68)},
  f(o,c,a,t){
    const cd=t.cd||0,rate=t.rate||2;let arm=-.3,take=0,car=0,pat=0,esc=0,see=1;
    if(cd>0){const L=clamp01(1-cd/rate);arm=a>0?-.3+sin(Math.min(1,(1-a)*2.2)*1.571)*2.1:-.3+1.8*(1-ramp(L,.1,.35));take=bump(L,.15,.5);car=ramp(L,.42,.72);see=L>.32?1:0;pat=ramp(L,.75,.85)}
    else{const q=ph(-cd,5.5);pat=q<.34?1:q>.92?1:0;esc=q>=.34&&q<.48?(q-.34)/.14:0;take=bump(q,.48,.72);car=q<.34?1:q<.48?1-esc:ramp(q,.64,.88)}
    o.p.arm.rotation.x=arm;
    // cuillère et panier dans le repère du chat
    const cy=(1.02+1.22*sin(arm))/CS,cz=(.5-1.22*cos(arm))/CS,cx=.2/CS,cu=cy,bx=-.58/CS,by=.34/CS,bz=.06/CS,arc=esc?sin(esc*Math.PI)*1.1:sin(car*Math.PI)*.35;
    const x=mix(bx,cx,car),y=mix(by,cu,car)+arc,z=mix(bz,cz,car),m=o.p.mb;m.visible=see>0;at(m,x,y+(pat?abs(sin(c*9))*.04:0),z);m.rotation.set(esc*6.283,mix(0,-1.2,car),sin(c*11)*.12);
    const hold=!esc&&!pat&&car>0&&car<1;o.cat.rotation.y=mix(1.57,.75,take)+(1-car)*-.25;o.H.rotation.set(.22,esc?-.5*esc:0,sin(c*2)*.06);
    const top=y+.72;if(hold||take>.3&&!esc){o.R(0,x-.1,top-.08,z+.12);const k=ramp(car,.35,.6);o.R(1,mix(-.05,x-.12,k),mix(1.15,top-.14,k),mix(-.95,z-.16,k))}
    else{const k=abs(sin(c*4.5));o.R(1,mix(-.05,.1,pat),mix(1.15,1.64+k*.12,pat),-.95);o.R(0,-.05,1.12+(esc?.3:0)+(1-k)*.06*pat,-.5)}}};

/* ---------- Montage et boucle ---------- */
function makeRig(type,cat,catY,key){
  const rig=new THREE.Group(),P=new THREE.Group(),o={rig,P,p:{},gap:0,turn:0,lift:0,roll:0,cat,get H(){return this.cat.userData.head}};
  at(rig,0,catY,0);P.scale.setScalar(CS);rig.add(cat,P);
  const N=(k,par=P)=>{if(!o.p[k])par.add(o.p[k]=new THREE.Group());return o.p[k]},S=(m,x=m.position.x,y=m.position.y,z=m.position.z)=>{P.add(at(m,x,y,z));return m};
  o.R=(i,x,y,z)=>reach(o,i,x,y,z);
  ACT[type].b({S,N,P,rig,cat},TOWERS[type]);
  const mob=Object.values(o.p);fuse(rig,type+'|rig',[cat,P,...mob]);fuse(P,type+'|P',mob);for(const k in o.p)fuse(o.p[k],type+'|'+k);
  o.base=cat.position.clone();return o}
// une image d'animation : remet le chat à zéro, puis joue son occupation
function animTower(t,dt,now){
  const o=t.act,cat=t.cat,u=cat.userData,c=now*.001+t.id*1.37,a=t.anim>0?Math.min(1,t.anim/.3):0;
  o.cat=cat;o.gap=o.turn=o.lift=o.roll=0;cat.position.copy(o.base);cat.rotation.set(0,0,0);u.head.position.set(0,1.78,0);u.head.scale.setScalar(1);
  ACT[t.type].f(o,c,a,t,dt);
  u.tail.rotation.z=sin(c*3)*.5;
  if(t.spec==='air'){o.lift+=.5+sin(c*3)*.14;if(u.wings)for(const w of u.wings)w.rotation.z=w.userData.s*sin(c*9)*(w.userData.k||.4);if(u.rotor)u.rotor.rotation.y+=dt*22}
  if(t.type==='fantome')o.lift+=.25+sin(c*3)*.18;
  if(t.purr>0)o.roll+=sin(now*.02)*.12;
  let d=(t.yaw||0)-(t.yc||0);d=Math.atan2(sin(d),cos(d));t.yc=(t.yc||0)+d*Math.min(1,dt*12);
  o.rig.rotation.set(0,t.yc+o.turn,o.roll);o.rig.position.y=t.catY+o.lift}
const faceTo=(t,x,z)=>{t.yaw=Math.atan2(x-t.x,z-t.z)};
// hors du champ : rien ; loin : une image sur trois
const _f=new THREE.Vector3();let animN=0;
function animTowers(dt,now){
  animN++;camera.getWorldDirection(_f);const cp=camera.position;
  towers.forEach((t,i)=>{const x=t.x-cp.x,z=t.z-cp.z;t.adt=(t.adt||0)+dt;if(t.frozen>0)return;
    if(x*_f.x+(3-cp.y)*_f.y+z*_f.z<-3)return;if(x*x+z*z>1600&&(animN+i)%3)return;
    animTower(t,t.adt,now);t.adt=0})}

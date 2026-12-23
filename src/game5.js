
/* ---------- Boucle ---------- */
let paused=false,last=performance.now(),shownE=-1,TS=1,wasWave=false,jumpY=0,jumpV=0,heroBob=0,heroRun=false,heroMv=0;const seenK=new Set();
const tmp=new THREE.Vector3();
function dropParas(e,nb){
  const p=e.g.position;let best=null;
  PATHS.forEach((P,b)=>{for(let d=20;d<P.len-10;d+=2){const q=pathAt(P,d),dd=Math.hypot(q.x-p.x,q.z-p.z);if(!best||dd<best.dd)best={b,d,dd}}});
  const ks=nb?Array.from({length:nb},(_,j)=>['classique','lunettes','moine'][j%3]):S.wave>=6?['ninja','culturiste','classique','lunettes']:['classique','classique','lunettes','ninja'];
  ks.forEach((k,j)=>{const n=makeBaldie(k,{b:best.b,d:best.d+j*1.3});n.fall=1.6;moveEnemy(n,0);
    const ch=new THREE.Mesh(G(THREE.SphereGeometry,1.1,12,8,0,6.3,0,1.3),toonMat([C.pk,C.yl,C.cy,C.wh][j%4]));ch.position.y=3.4;n.g.add(ch);n.chute=ch});
  e.dropped=true;announce((nb?'Le zeppelin s\'écrase : ses passagers sautent sur ':'Parachutistes ! L\'avion largue des chauves sur ')+BRANCHES[best.b].name+'.');
}
function bossPower(e,kind,p){
  const nm=KNAME[e.kind].split(' (')[0].replace(/^./,c=>c.toUpperCase());
  if(kind==='down'){e.bT=6;const l=towers.filter(t=>t.lv>1&&!guarded(t)&&Math.hypot(t.x-p.x,t.z-p.z)<7).sort((a,b)=>b.lv-a.lv).slice(0,2);
    if(!l.length)return;ringFx(p.x,p.z,7,C.pk);for(const t of l){const n=relevel(t,t.lv-1);burst(n.x,3,n.z,C.pk,10);floatTxt(`niv. ${n.lv}`,n.x,n.z)}
    announce(`${nm} rétrograde ${l.length>1?'2 tours':TOWERS[l[0].type].name} !`);sendTowers();save();return}
  if(kind==='wreck'){
    if(!e.wT){let b=null,bd=6;for(const t of towers){const d=Math.hypot(t.x-p.x,t.z-p.z);if(d<bd&&!guarded(t)){bd=d;b=t}}
      if(!b){e.bT=1;return}e.wT=b;e.bT=1.6;ringFx(b.x,b.z,1.8,C.red);ringFx(b.x,b.z,1.2,C.red);toast(`${nm} lève sa masse sur ${TOWERS[b.type].name} !`);return}
    const t=e.wT;e.wT=null;e.bT=10;if(!towers.includes(t)||guarded(t)||Math.hypot(t.x-p.x,t.z-p.z)>8)return;
    removeTower(t);poof(t.x,t.z);burst(t.x,1.5,t.z,0x8a8aa0,16);announce(`${nm} a rasé ${TOWERS[t.type].name} !`);sendTowers();save();return}
  if(kind==='meteor'){
    if(!e.mz){const l=towers.filter(t=>Math.hypot(t.x-p.x,t.z-p.z)<15);if(!l.length){e.bT=2;return}const t=l[Math.random()*l.length|0];
      e.mz={x:t.x,z:t.z};e.bT=1.4;ringFx(t.x,t.z,3.5,0xff7a1a);const m=toon(G(THREE.DodecahedronGeometry,.9),0x6a3a2a,.05);at(m,t.x,24,t.z);scene.add(m);fx.push({m,v:new THREE.Vector3(0,-11,0),life:1.4,max:1.4,keep:1});return}
    const z=e.mz;e.mz=null;e.bT=7;burst(z.x,1,z.z,0xff7a1a,18);ringFx(z.x,z.z,3.5,0xff4f1a);let n=0;
    for(const t of towers)if(Math.hypot(t.x-z.x,t.z-z.z)<=3.5&&!guarded(t)){petrify(t,4);n++}
    if(n)toast(`Météorite ! ${n} tour${n>1?'s':''} assommée${n>1?'s':''} 4 s.`)}
}
function petrify(t,s){
  if(!(t.frozen>0)){if(!t.stone){t.stone=new THREE.Mesh(G(THREE.CylinderGeometry,1.25,1.4,TOWERS[t.type].top+1.6,10),new THREE.MeshToonMaterial({color:0x9a96a8,gradientMap,transparent:true,opacity:.62}));t.stone.position.y=(TOWERS[t.type].top+1.6)/2}t.g.add(t.stone)}
  t.frozen=Math.max(t.frozen||0,s);
}
function moveEnemy(e,dt){
  if(e.fly){
    if(e.slow>0){e.slow-=dt;if(e.slow<=0)e.hair.visible=false}
    e.d+=e.speed*(e.slow>0?.6:1)*dt;const k=Math.min(1,e.d/e.flen);
    e.g.position.x=e.x0+(e.x1-e.x0)*k;e.g.position.z=e.z0+(e.z1-e.z0)*k;e.rem=e.flen-e.d;
    if(e.flyH)e.g.position.y=e.flyH+Math.sin(e.t*2+e.id)*.3;
    if(!e.dropped&&k>.42)dropParas(e);
    return;
  }
  const P=PATHS[e.b];
  if(e.slow>0){e.slow-=dt;if(e.slow<=0)e.hair.visible=false}
  if(e.stuck>0)e.stuck-=dt;
  let f=e.slow>0?.45:1;
  const p=e.g.position;
  e.haunt=false;
  for(const t of towers)if((t.type==='fantome'||t.fx==='scare')&&Math.hypot(p.x-t.x,p.z-t.z)<=t.range){f=Math.min(f,t.slowF);if(has(t.fx?'effroi':'hantise'))e.haunt=true}
  if(e.poison>0){e.poison-=dt;e.hp-=e.pdmg*dt;if(Math.random()<dt*5)burst(p.x,1.4,p.z,0x5bd35a,1)}
  if(e.sticky>0){e.sticky-=dt;f=Math.min(f,.55)}
  if(e.burn>0){e.burn-=dt;e.hp-=8*dt;if(Math.random()<dt*6)burst(p.x,1.6,p.z,C.or,1)}
  for(const tr of traps)if(!e.under&&Math.hypot(p.x-tr.x,p.z-tr.z)<tr.r){
    if(tr.kind==='potion')f=Math.min(f,TRAPS.potion.slow);
    else if(tr.charges>0&&!tr.caught.has(e.id)){tr.caught.add(e.id);tr.charges--;e.stuck=1.5;burst(p.x,1,p.z,0xffffff,5)}
  }
  if(e.stuck>0)f=0;
  if(e.fall>0){e.fall-=dt;f=0;if(e.fall<=0&&e.chute){e.g.remove(e.chute);e.chute=null;poof(p.x,p.z)}}
  const E=ENEMIES[e.kind];
  if(E.regen&&e.hp>0)e.hp=Math.min(e.max,e.hp+e.max*E.regen*dt);
  if(E.dash){e.dashT-=dt;if(e.dashT<=0){e.dashT=2.6;e.dashing=.5;poof(p.x,p.z)}if(e.dashing>0){e.dashing-=dt;f*=3.2}}
  let nd=e.d+e.speed*f*dt;
  // bourrasque : il recule sur son propre chemin
  if(e.push>0&&!e.under){const s=Math.min(e.push,(4+e.push*5)*dt);e.push-=s;nd=Math.max(0,e.d-s)}
  if(bridgeAng>.15&&e.d<=BRIDGE_D&&!BRANCHES[e.b].side)nd=Math.min(nd,BRIDGE_D-.2);
  // mineur : il plonge sous terre, file 22 m sous le chemin et ressort plus loin
  if(E.dig&&!e.dug&&nd>=e.digAt){e.under=true;e.dug=true;e.digEnd=nd+22;e.g.visible=false;poof(p.x,p.z);burst(p.x,.5,p.z,0x6b4226,12)}
  if(e.under){nd=e.d+e.speed*2.4*dt;if(Math.random()<dt*8)burst(p.x,.2,p.z,0x6b4226,1);if(nd>=e.digEnd){e.under=false;e.g.visible=true;burst(p.x,.6,p.z,0x6b4226,16);poof(p.x,p.z)}}
  // mini-boss : pouvoirs (hôte seulement)
  if(E.boss2&&host()&&e.d>BRIDGE_D-4){e.bT=(e.bT??3)-dt;if(e.bT<=0)bossPower(e,E.boss2,p)}
  // gorgone : son regard change les tours proches en pierre
  if(E.freeze&&host()&&e.d>BRIDGE_D-4){e.freezeT-=dt;if(e.freezeT<=0){e.freezeT=5;let n=0;for(const t of towers)if(Math.hypot(t.x-p.x,t.z-p.z)<6.5){petrify(t,2.5);n++}if(n){ringFx(p.x,p.z,6.5,0x7dffb0);burst(p.x,2,p.z,0x7dffb0,10)}}}
  // Chauver-moi : à mi-vie, il appelle au secours et soigne les chauves autour de lui (une fois)
  if(E.sos&&host()&&!e.sosd&&e.hp>0&&e.hp<e.max*.5){e.sosd=1;for(const o of enemies)if(!o.fly&&Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<8)o.hp=Math.min(o.max,o.hp+o.max*E.sos);ringFx(p.x,p.z,8,0xffffff);burst(p.x,2,p.z,0x7ad7ff,14);floatTxt('CHAUVEZ-MOI !',p.x,p.z)}
  // sphynx traître : câlin aux chats qu'il frôle, ils ronronnent au lieu de tirer (une fois par tour)
  if(E.purr&&host()){for(const t of towers)if(!(t.purr>0)&&Math.hypot(t.x-p.x,t.z-p.z)<3.2&&!(e.hug||(e.hug=new Set())).has(t)){e.hug.add(t);t.purr=E.purr;burst(t.x,2.5,t.z,C.pk,10);floatTxt('Ronron traître !',t.x,t.z)}}
  e.d=nd;e.rem=P.len-e.d;
  const q=pathAt(P,e.d);
  p.x=q.x+q.dz*e.lat;p.z=q.z-q.dx*e.lat;
  let r=Math.atan2(q.dx,q.dz)-e.g.rotation.y;r=Math.atan2(Math.sin(r),Math.cos(r));e.g.rotation.y+=r*Math.min(1,dt*8);
}
function loop(now){
  requestAnimationFrame(loop);
  const dt=Math.min(.05,(now-last)/1000)*TS*(paused?0:1);last=now;
  const p=readPad();
  const sim=running||(NET.mode==='coop'&&NET.online&&NET.peers.length>1&&!running);
  // ambiance : chauves-souris, brume, flammes
  for(const b of bats){const a=now*.001*b.sp+b.ph;b.g.position.set(b.cx+Math.cos(a)*b.r,b.h+Math.sin(a*2.3)*1.2,b.cz+Math.sin(a)*b.r);b.g.rotation.y=-a+(b.sp>0?0:Math.PI);const fl=Math.sin(now*.025+b.ph)*.9;b.w[0].rotation.z=fl;b.w[1].rotation.z=-fl}
  for(const m of mists){m.position.x+=dt*.6;if(m.position.x>50)m.position.x=-50}
  for(let i=0;i<flames.length;i++){const f=flames[i];f.scale.y=1+Math.sin(now*.02+i*1.7)*.18;f.scale.x=f.scale.z=1+Math.sin(now*.017+i)*.08}
  for(let i=0;i<lights.length;i++)lights[i].intensity=1.2+Math.sin(now*.013+i*2)*.15;
  for(const tr of traps)if(tr.g.userData.bub)tr.g.userData.bub.forEach((b,i)=>{b.position.y=.15+((now*.0006+i*.33)%1)*.5;b.scale.setScalar(1-((now*.0006+i*.33)%1)*.7)});
  for(const b of bonusFx){b.cr.position.y=2.2+Math.sin(now*.003)*.25;b.cr.rotation.y+=dt*1.5;b.halo.material.opacity=.45+Math.sin(now*.004)*.2;b.st.quaternion.copy(camera.quaternion)}
  // pont-levis
  if(bridgeHold>0)bridgeHold-=dt;
  bridgeTick(dt,bridgeUp());
  if(running){
    const hdt=TS>1?dt/TS:dt; // le chat garde sa vitesse normale même en accéléré
    let mx_=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x+p.x,mz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0)+joy.y+p.y;
    mx_*=INV.move;mz*=INV.move;
    yaw+=(((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*1.8*hdt-p.r*2.2*hdt)*INV.camx;
    const l=Math.hypot(mx_,mz);
    if(l>.05){
      if(l>1){mx_/=l;mz/=l}
      const sn=Math.sin(yaw),cs=Math.cos(yaw),wx=mx_*cs+mz*sn,wz=-mx_*sn+mz*cs;
      const spd=9*(keys.ShiftLeft||keys.ShiftRight?1.75:1);
      hero.position.x=Math.max(-39.5,Math.min(39.5,hero.position.x+wx*spd*hdt));
      hero.position.z=Math.max(-54.5,Math.min(47,hero.position.z+wz*spd*hdt));
      for(const t of towers){const dx=hero.position.x-t.x,dz=hero.position.z-t.z,d=Math.hypot(dx,dz);if(d<1.35&&d>1e-4){hero.position.x=t.x+dx/d*1.35;hero.position.z=t.z+dz/d*1.35}}
      let d=Math.atan2(wx,wz)-hero.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));hero.rotation.y+=d*Math.min(1,hdt*12);
      const run=!!(keys.ShiftLeft||keys.ShiftRight);heroRun=run;heroMv=l;
      heroBob=jumpY>0?0:Math.abs(Math.sin(hero.userData.ph))*(run?.22:.12);
    }else{heroBob*=.8;heroMv=0}
    animCat(hero,hdt,jumpY>0?0:heroMv,heroRun);
    // saut (Espace)
    if(jumpY>0||jumpV>0){jumpV-=24*hdt;jumpY=Math.max(0,jumpY+jumpV*hdt);if(jumpY===0)jumpV=0}
    hero.position.y=heroBob+jumpY;
    hero.userData.tail.rotation.z=Math.sin(now*.004)*.4;
    // l'énergie ne se recharge que pendant une vague
    if(wasWave&&!waveActive){let n=0;while(hand.length<HAND&&(draw.length||discard.length)){drawCard();n++}if(n){renderHand();toast(`Nouveau tirage : ${n} carte${n>1?'s':''} en main.`)}}
    wasWave=waveActive;
    if(waveActive)energy=Math.min(EMAX,energy+dt*.75*(has('elan')?1.3:1));
    const ei=Math.floor(energy);
    $('enBar').style.width=energy/EMAX*100+'%';
    if(ei!==shownE){shownE=ei;$('enTxt').textContent=`Énergie ${ei} / ${EMAX}${waveActive?'':' · recharge pendant les vagues'}`;renderHand()}
    // socles et pièges : on voit où la carte choisie se poserait
    // (rien ne s'affiche au sol tant qu'aucune carte n'est choisie)
    const at_=aim!==null?aimTarget():null,aimT=at_&&TOWERS[hand[aim]],aimTr=at_&&TRAPS[hand[aim]];
    for(const pd of PADS)if(!pd.used){const on=!!aimT&&pd===at_.pad;pd.rim.scale.setScalar(on?1.15+Math.sin(now*.01)*.06:1);pd.rim.material=flatMat(on?C.pk:C.yl)}
    ghost.visible=!!aimT;showChev(aimT&&aimT.fx==='knock',at_&&at_.x,at_&&at_.z,aimT&&aimT.range,now);
    if(aimT){showGhost(hand[aim],at_.ok);ghostRing.material.color.set(at_.ok?C.wh:0xff3b3b);ghost.position.set(at_.x,0,at_.z);ghostRing.scale.setScalar(aimT.range);ghostFill.scale.setScalar(aimT.range)}
    trapGhost.visible=!!aimTr;
    if(aimTr){trapGhost.material.color.set(at_.ok?C.gr:0xff3b3b);trapGhost.position.x=at_.x;trapGhost.position.z=at_.z;trapGhost.scale.setScalar(aimTr.r)}
    tutoTick(dt,now);
  }
  for(const o of others.values()){
    const g=o.g,k=Math.min(1,dt*10),dx=o.tx-g.position.x,dz=o.tz-g.position.z;
    g.position.x+=dx*k;g.position.z+=dz*k;
    let d=o.tr-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*k;
    const mv=Math.hypot(dx,dz)*k/Math.max(dt,1e-3);animCat(g,dt,mv>.5?1:0,mv>11);g.position.y=mv>.5?Math.abs(Math.sin(g.userData.ph))*.15:0;
    g.userData.tail.rotation.z=Math.sin(now*.004+3)*.4;
  }
  if(sim){
    if(host()){
      if(spawnQueue.length){spawnT-=dt;if(spawnT<=0){const q=spawnQueue.shift(),k=q.k;makeBaldie(k,{b:q.b});spawnT=(k==='bebe'?.35:.8)*(OPT.hard?.6:1);if(!seenK.has(k)){seenK.add(k);if(k!=='classique')announce(`Nouveau : ${KNAME[k]} !`)}}}
      for(let i=enemies.length-1;i>=0;i--){
        const e=enemies[i];
        if(e.hp<=0){poof(e.g.position.x,e.g.position.z);if(e.lastT&&towers.includes(e.lastT))gainXp(e.lastT,e);S.gold+=e.gold+(has('butin')?2:0);
          if(ENEMIES[e.kind].drop)dropParas(e,ENEMIES[e.kind].drop);const sp=ENEMIES[e.kind].split;if(sp)for(let j=0;j<sp;j++){const n=makeBaldie('bebe',{b:e.b,d:Math.max(0,e.d-j*.8)});moveEnemy(n,0)}
          removeEnemy(i);continue}
        moveEnemy(e,dt);
        if(e.rem<=0){
          S.lives-=BIG.has(e.kind)||e.kind==='avion'?5:1;burst(e.g.position.x,2,e.g.position.z,C.red,10);removeEnemy(i);
          if(S.lives<=0){
            if(duel()){S.lives=0;if(!D.over){send({t:'dlost'});endDuel(false,'Les chauves ont pris toutes tes perruques.')}}
            else if(OPT.hard){S.lives=0;clearSave();const msg=`Les chauves ont pris toutes les perruques. Vous avez tenu ${S.wave-1} vague${S.wave>2?'s':''} en mode difficile.`;send({t:'gameover',s:msg});endDuel(false,msg)}
            else{S.lives=10;announce('Toutes les perruques sont parties ! On en recoud 10, tranquille.')}
          }
        }
      }
      // les pièges s'usent pendant que les chauves passent
      let gone=false;
      for(let i=traps.length-1;i>=0;i--){const tr=traps[i];if(enemies.length)tr.life-=dt;if(tr.life<=0||(tr.kind==='toile'&&tr.charges<=0)){poof(tr.x,tr.z);removeTrap(i);gone=true}}
      if(gone)sendTowers();
      if(waveActive&&!spawnQueue.length&&!enemies.length){
        waveActive=false;const bonus=15+S.income+towers.filter(t=>t.fx==='bank').reduce((a,t)=>a+(has('interets')?Math.min(40,Math.floor(S.gold*.05)):0),0);S.gold+=bonus;$('wave').disabled=false;save();onWaveCleared();
        if(duel()){send({t:'dclear'});toast(`Vague ${S.wave} repoussée ! +${bonus} or.`)}
        else announce(`Vague ${S.wave} repoussée ! +${bonus} or. Le pont-levis remonte.`);
        shownE=-1;
      }
    }else for(const e of enemies){const k=Math.min(1,dt*10),dx=e.tx-e.g.position.x,dz=e.tz-e.g.position.z;e.g.position.x+=dx*k;e.g.position.z+=dz*k;if(Math.hypot(dx,dz)>.02)e.g.rotation.y=Math.atan2(dx,dz)}
    for(const e of enemies){
      e.t+=dt;const st=e.stuck>0;
      if(e.kind==='avion'){e.g.position.y=8+Math.sin(e.t*1.5)*.4;e.g.rotation.z=Math.sin(e.t*.9)*.12;if(e.prop)e.prop.rotation.z+=dt*30}
      else if(e.fall>0)e.g.position.y=e.fall*4;
      else{const mv=!st&&!e.fly;e.ph+=dt*(mv?e.speed*2.4:0);const sn=Math.sin(e.ph);
        e.g.position.y=st||e.fly?e.g.position.y*(e.fly?1:0):Math.abs(sn)*(e.big?.08:.14);e.g.rotation.z=st?Math.sin(e.t*30)*.12:sn*(e.big?.05:.07);
        if(!e.fly)for(let i=0;i<2;i++){const s=i?-1:1,l=e.legs[i];l.position.z=s*sn*.22;l.position.y=.2+Math.max(0,s*Math.cos(e.ph))*.14}
        for(let i=0;i<e.arms.length;i++)e.arms[i].rotation.x=-(i?-1:1)*sn*(e.big?.45:.7)}
      // clignement des yeux
      if(e.eyes){e.blink-=dt;const bl=e.blink<0?.15:1;if(e.blink<-.13)e.blink=2+Math.random()*3;for(const y of e.eyes)y.scale.y=bl}
      // les gros chauves respirent et brandissent le poing de temps en temps
      if(e.big){e.body.scale.set(1+Math.sin(e.t*2.2)*.05,1,1+Math.sin(e.t*2.2)*.05);e.fist-=dt;
        if(e.fist<1&&e.arms[1]){const k=Math.sin(Math.max(0,e.fist)*Math.PI);e.arms[1].rotation.x=-2.7*k;e.arms[1].rotation.z=.3*k;if(e.fist<0){e.fist=4+Math.random()*4;e.arms[1].rotation.z=0}}}
      e.fg.scale.x=Math.max(0,e.hp/e.max);e.fg.position.x=-(1-e.fg.scale.x)/2;
      e.bar.quaternion.copy(camera.quaternion);e.bar.quaternion.premultiply(_q.copy(e.g.quaternion).invert());
      e.flash-=dt;e.skin.emissiveIntensity=e.flash>0?.6:0;
    }
    if(picked&&!towers.includes(picked)||regarde())picked=null;
    near=null;let nd=regarde()?0:2.8;
    for(const t of towers){
      if(t.fx==='bank'&&host()&&waveActive){t.bankC-=dt;if(t.bankC<=0){t.bankC=t.bankI;const bg=Math.round(t.bankG*power(t));S.gold+=bg;burst(t.x,3,t.z,C.yl,8);floatTxt(`+${bg} or`,t.x,t.z)}}
      if(t.frozen>0){t.frozen-=dt;if(t.frozen<=0){t.g.remove(t.stone);poof(t.x,t.z)}}
      else if(t.purr>0){t.purr-=dt;t.cat.rotation.z=t.purr>0?Math.sin(now*.02)*.12:0;if(Math.random()<dt*3)burst(t.x,2.6,t.z,C.pk,1)}
      else{t.cd-=dt;if(t.cd<=0){const b0=t.dmg,r0=t.range,A=aura(t),F=affinity(t.type,t.x,t.z,t);t.dmg*=(1+A.dmg)*(1+F.m)*(t.spec==='air'?1.5:t.spec==='ground'?1.35:1);t.range*=1+A.range;curT=t;const fired=towerFire(t);curT=null;if(fired)t.cd=t.rate/(1+A.rate);t.dmg=b0;t.range=r0}}
      if(t.prop&&t.fx==='wisp')t.prop.children.forEach((w,i)=>{w.position.y=.6+i*.25+Math.sin(now*.004+i*2)*.2});
      if(t.prop&&(t.fx==='buff'||t.fx==='stun')&&t.anim>0)t.prop.rotation.z=Math.sin(t.anim*30)*.25;
      if(t.prop&&t.prop.userData.fan)t.prop.userData.fan.rotation.z+=dt*(t.anim>0?22:2.5);
      if(t.fx==='crow')crowTick(t,dt,now);
      if(t.spec==='air'){const u=t.cat.userData;t.cat.position.y=t.catY+.5+Math.sin(now*.003+t.x)*.14;// il plane au-dessus de sa tour
        if(u.wings)for(const w of u.wings)w.rotation.z=w.userData.s*Math.sin(now*.009+t.x)*(w.userData.k||.4);if(u.rotor)u.rotor.rotation.y+=dt*22}
      t.cat.userData.tail.rotation.z=Math.sin(now*.003+t.x)*.5;
      if(t.mutG){t.mutG.rotation.y+=dt*1.5}if(t.crown){t.crown.rotation.y+=dt*1.2;t.crown.position.y=TOWERS[t.type].top+1.6+Math.sin(now*.003)*.15}
      if(t.vis)for(const g of t.vis)if(g.userData.spin){g.rotation.y+=dt*1.2;g.position.y=Math.sin(now*.003+t.z)*.12}
      if(t.type==='fantome')t.cat.position.y=t.catY+.25+Math.sin(now*.003+t.x)*.25;
      if(t.anim>0){t.anim-=dt;if(t.arm)t.arm.rotation.x=-Math.sin(Math.max(0,t.anim)/.5*Math.PI)*1.6;if(t.type==='gargouille')t.cat.scale.setScalar(.72*(1+Math.max(0,t.anim)*.6))}
      const d=Math.hypot(t.x-hero.position.x,t.z-hero.position.z);if(d<nd){nd=d;near=t}}
    if(picked)near=picked;
    for(const t of towers){
      t.ring.material.opacity=t===near?.7:t.type==='fantome'?.45:.3;
    }
    for(let i=shots.length-1;i>=0;i--){
      const s=shots[i];s.m.rotation.x+=dt*8;
      if(s.lob){s.k+=dt/s.T;const k=Math.min(1,s.k);s.m.position.lerpVectors(s.from,s.to,k);s.m.position.y+=Math.sin(k*Math.PI)*5;
        if(k>=1){ringFx(s.to.x,s.to.z,s.r,s.col||C.pk);burst(s.to.x,.8,s.to.z,s.col||C.pk,10);curT=s.src;for(const e of enemies)if(!e.fly&&Math.hypot(e.g.position.x-s.to.x,e.g.position.z-s.to.z)<=s.r){hit(e,s.dmg);if(s.fire)e.burn=3}curT=null;if(s.fire)burst(s.to.x,.8,s.to.z,C.or,8);scene.remove(s.m);shots.splice(i,1)}
        continue}
      if(!byId.has(s.e.id)){scene.remove(s.m);shots.splice(i,1);continue}
      s.e.head.getWorldPosition(tmp);const d=tmp.sub(s.m.position);const len=d.length();
      if(len<.45){curT=s.src;shotHit(s);curT=null;scene.remove(s.m);shots.splice(i,1);continue}
      s.m.position.addScaledVector(d.normalize(),Math.min(len,22*dt));if(s.m.geometry.type==="ConeGeometry")s.m.quaternion.setFromUnitVectors(UPV,d);
    }
    $('sWave').textContent=S.wave;$('sLives').textContent=S.lives;$('sGold').textContent=S.gold;$('buyBtn').classList.toggle('off',S.gold<BUY_COST);
    drawMini();
  }
  duelTick(dt);
  // texte d'aide contextuel
  if(running){
    let html='';
    const sv=near?` · ${TOUCH?'':'<kbd>R</kbd> '}vendre ${sellValue(near)} or`:'';
    if(aim!==null){const ak=hand[aim],ag=TOWERS[ak]&&aimTarget(),af=ag?affTxt(affinity(ak,ag.x,ag.z,null)):'';
      html=`${TOUCH?'Touche':'Clique'} le terrain pour poser « ${CARDS[ak].name} »${af?` · ici : ${af}`:''}${TOUCH?'':' · <kbd>clic droit</kbd> annule · même touche = devant le chat'}`}
    else if(near&&!(tuto&&!STEPS[tuto.i].target))html=`${TOUCH?'':'<kbd>E</kbd> '}Améliorer ${TOWERS[near.type].name} → niv. ${near.lv+1} (${upCost(near)} or)${sv}<small>${near.fx==='bank'?` · produit ${near.bankG} or / ${near.bankI} s`:PASSIVE.has(near.fx)?'':`${near.fx==='knock'?` · repousse de ${String(+knockDist(near).toFixed(1)).replace('.',',')} m`:''} · rang ${near.rank}${near.mut?' · '+MUTS[near.mut].name:` (${near.xp}/${xpNeed(near.rank)} xp)`}`}${(()=>{const a=affTxt(affinity(near.type,near.x,near.z,near));return a?' · affinités '+a:''})()}${specOpts(near).length?` · ${TOUCH?'':'<kbd>T</kbd> '}spécialité : ${near.spec?`${SPECN[near.spec]} « ${skinName(near.type,near.spec)} »`:'aucune'} (${SPEC_COST} or pour changer)`:''}</small>`.replace('<small> · ','<small>').replace('<small></small>','');
    else if(S.wave<3&&!tuto&&!waveActive&&!duel()&&!$('toast').classList.contains('on')){// conseil des premières vagues
      const k=hand.some(k=>TOWERS[k]&&energy>=CARDS[k].cost);
      if(!towers.length&&k)html=`Choisis une carte <b>Tour</b>, puis ${TOUCH?'touche':'clique'} près d'un chemin`;
      else if(towers.length)html=`${k?'Pose d\'autres tours, ou lance':'Prêt ? Lance'} la vague${TOUCH?'':' avec <kbd>N</kbd>'}`}
    $('prompt').style.display=html?'block':'none';$('promptTxt').innerHTML=html;
    $('upbtn').style.visibility=near?'visible':'hidden';$('prompt').classList.toggle('nb',!near);
    $('sellbtn').style.visibility=near?'visible':'hidden';$('specbtn').style.visibility=near&&specOpts(near).length?'visible':'hidden';
  }
  netTick(dt);
  for(let i=fx.length-1;i>=0;i--){
    const f=fx[i];f.life-=dt;
    if(f.v){f.v.y-=12*dt;f.m.position.addScaledVector(f.v,dt);if(!f.keep)f.m.scale.setScalar(Math.max(.01,f.life/.7));f.m.rotation.y+=dt*10}
    if(f.grow){const k=f.life/f.max;f.m.scale.setScalar(.4+(1-k)*1.3);f.m.position.y+=dt*1.5}
    if(f.wind){const k=1-f.life/f.max;f.m.position.addScaledVector(f.wind,dt);if(f.puff)f.m.scale.setScalar(.5+k*f.puff);else f.m.scale.y=Math.max(.05,f.life/f.max)}
    if(f.ring){const k=1-f.life/f.max;f.m.scale.setScalar(.5+k*f.ring)}
    if(f.float){f.m.position.y+=dt*1.6;f.m.quaternion.copy(camera.quaternion);f.m.material.opacity=Math.min(1,f.life/f.max*2)}
    if(f.beam)f.m.scale.x=f.m.scale.z=f.life/f.max;
    if(f.life<=0){scene.remove(f.m);fx.splice(i,1)}
  }
  const hx=hero.position.x,hz=hero.position.z;
  // pitch > 0 : la caméra descend près du sol et lève les yeux vers le ciel étoilé
  const up=Math.max(0,pitch),dn=Math.max(0,-pitch),camY=Math.max(1.1,(4.6+camDist*.32)*(1-up*.62)+dn*camDist*1.6);
  const cd=camDist*(1-up*.45)*(1-dn*.35);// pitch < 0 : vue de haut pour voir loin
  camera.position.lerp(tmp.set(hx+Math.sin(yaw)*cd,camY,hz+Math.cos(yaw)*cd),running?Math.min(1,(paused?.016:dt)*8):1);
  sky.position.set(camera.position.x,0,camera.position.z);
  sky.userData.stars.forEach((s,i)=>s.material.opacity=.75+Math.sin(now*.0017*(i+1)+i*2)*.25);
  if(cine){cineTick(dt,now);renderer.render(scene,camera);return}
  if(running){camera.position.x=Math.max(-40,Math.min(40,camera.position.x));camera.position.z=Math.max(-54.8,Math.min(54,camera.position.z))}
  camera.lookAt(hx,1.6+up*up*cd*2.2,hz);
  if(!running)yaw+=dt*.15;
  renderer.render(scene,camera);
}

function begin(){
  if(running)return;
  $('title').style.display='none';running=true;updateNet();musStart();
  if(OPT.hard&&host()&&!duel()&&S.wave===0){S.lives=10;toast('Mode difficile : 10 perruques, et à zéro c\'est perdu.')}
  if(!hand.length){draw=shuffle((OPT.deck?START_DECK:DECK).slice());for(let i=0;i<HAND;i++)drawCard();
    // première main : toujours au moins une tour
    if(!hand.some(k=>TOWERS[k])){const j=draw.findIndex(k=>TOWERS[k]);if(j>=0){draw.push(hand[0]);hand[0]=draw.splice(j,1)[0]}}}
  yaw=0;renderHand();shownE=-1;// on commence face au pont-levis
  if(duel())return;
  let seen=false;try{seen=localStorage.getItem('cqp-tuto')==='1'}catch{}
  if(NET.mode==='solo'&&!seen&&!tuto)setTimeout(()=>{if(!tuto&&running)tutoStart()},400);
  else toast(host()?'Pose quelques tours (presque partout dans la cour), puis lance la vague quand tu veux.':'Tu as rejoint la partie : tes cartes, l\'or commun.');
}
/* ---------- Histoire (on peut la passer) ---------- */
const STORY=[
  {t:'Le Château des Chats',x:'Il était une fois, au sommet d\'une colline brumeuse, le Château des Chats. Dans son donjon dort un trésor unique au monde : la plus grande collection de perruques jamais tricotée par des pattes de chat.'},
  {t:'Le peuple des Chauves',x:'De l\'autre côté des douves vit le peuple des Chauves : moines, papys, culturistes, ninjas, bébés… et même un PDG. Ils n\'ont qu\'un rêve : remettre des cheveux sur leurs crânes tout lisses.'},
  {t:'Le Grand Crâne Lisse',x:'Leur chef, le Grand Crâne Lisse, a juré de piquer toutes nos perruques. Chaque nuit, ses troupes traversent le pont-levis et se faufilent par trois chemins. On raconte même qu\'ils ont construit des avions…'},
  {t:'Les chats gothiques',x:'Heureusement, les chats gothiques veillent. Pose des tours près des chemins (les socles violets donnent un bonus), tends des toiles d\'araignée et des mares de potion sur les chemins, et remonte le pont-levis quand ça chauffe.'},
  {t:'À toi de jouer',x:'Je suis Madame Ronronne, gardienne du château. Ce soir, c\'est toi qui commandes la défense. Bonne chance… et garde tes poils !'}
];
// La « vidéo » : une cinématique jouée en direct dans le château, plan par plan.
let storyI=0,storyThen=null,cine=null;
const SHOT_T=9;
const lerp3=(a,b,k)=>new THREE.Vector3(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);
function actor(kind,b,d,speed){const e=kind==='avion'?makePlane({x:-12,z:-84}):makeBaldie(kind,{b});enemies.splice(enemies.indexOf(e),1);byId.delete(e.id);e.d=d;e.cs=speed;cine.actors.push(e);return e}
const SHOTS=[
  {cam:[[-46,32,-78],[38,22,-44]],look:[[0,6,25],[0,4,30]]},
  {cam:[[9,3.6,-64],[6,2.6,-69]],look:[[0,2,-80],[0,1.6,-78]],
   go(){['classique','papy','culturiste','bebe','moine','ninja','pdg','lunettes'].forEach((k,i)=>actor(k,i%3,i*1.6-4,2.2))}},
  {cam:[[11,6.5,-40],[4,4.5,-47]],look:[[0,3,-62],[0,3.5,-62]],bridgeDown:true,
   go(){actor('boss',1,6,2.4);actor('classique',0,9,2.4);actor('motard',2,4,2.4);actor('avion',0,0,7)}},
  {cam:[[-16,7.5,-34],[14,7.5,-34]],look:[[-4,1,-48],[4,1,-48]],bridgeDown:true,
   go(){const ps=[[-5,-44],[5,-46],[-8,-40],[9,-40]].map(([x,z])=>{for(let r=0;r<6;r+=.5)for(let a=0;a<8;a++){const X=x+Math.sin(a*.785)*r,Z=z+Math.cos(a*.785)*r;if(canBuild(X,Z))return freePad(X,Z)}return null});['siamois','catapulte','griffe','fantome'].forEach((k,i)=>{if(ps[i])cine.towers.push(placeTower(k,ps[i]))});
     ['classique','lunettes','moine','classique','ninja'].forEach((k,i)=>actor(k,i%3,26+i*1.8,1.6))}},
  {cam:[[0,2.6,37.5],[0,2.1,40.6]],look:[[0,2,44],[0,1.8,44]],
   go(){const c=makeCat(0x2e2640,['crown','veil','cape','collar']);at(c,0,0,44);c.rotation.y=Math.PI;scene.add(c);cine.props.push(c);cine.ronronne=c}}
];
function cineClear(){if(!cine)return;for(const e of cine.actors)scene.remove(e.g);for(const t of cine.towers)removeTower(t);for(const p of cine.props)scene.remove(p);cine.actors=[];cine.towers=[];cine.props=[];cine.ronronne=null}
function showStory(then){
  storyThen=then;storyI=0;cine={t:0,actors:[],towers:[],props:[],fire:0};
  $('title').style.display='none';$('hud').style.display='none';$('story').style.display='grid';storyGo();
}
function storyGo(){
  cineClear();const s=STORY[storyI],sh=SHOTS[storyI];cine.t=0;cine.bridgeDown=!!sh.bridgeDown;sh.go?.();
  $('sTitle').textContent=s.t;$('sTxt').textContent=s.x;$('sDots').textContent=`${storyI+1} / ${STORY.length}`;$('sNext').textContent=storyI===STORY.length-1?'C\'est parti ! ▸':'Suivant ▸';
}
function storyEnd(){
  if(!cine)return;cineClear();cine=null;$('story').style.display='none';$('hud').style.display='';
  if(!running)$('title').style.display='grid';
  try{localStorage.setItem('cqp-story','1')}catch{}const f=storyThen;storyThen=null;f?.();
}
function cineTick(dt,now){
  cine.t+=dt;const k=Math.min(1,cine.t/SHOT_T),e=k*k*(3-2*k),sh=SHOTS[storyI];
  camera.position.copy(lerp3(sh.cam[0],sh.cam[1],e));camera.lookAt(lerp3(sh.look[0],sh.look[1],e));
  $('sBar').style.width=k*100+'%';
  for(const a of cine.actors){
    a.d+=a.cs*dt;a.t+=dt;a.bar.visible=false;
    if(a.fly){const q=Math.min(1,a.d/a.flen);a.g.position.set(a.x0+(a.x1-a.x0)*q,8+Math.sin(a.t*1.5)*.4,a.z0+(a.z1-a.z0)*q);a.prop.rotation.z+=dt*30;continue}
    if(a.d<0)continue;
    const P=PATHS[a.b];if(cine.bridgeDown===false&&a.d>BRIDGE_D-.2)a.d=BRIDGE_D-.2;
    const q=pathAt(P,a.d);a.g.position.set(q.x+q.dz*a.lat,Math.abs(Math.sin(a.t*6))*.14,q.z-q.dx*a.lat);a.g.rotation.y=Math.atan2(q.dx,q.dz);
  }
  // plan 4 : les tours tirent pour de faux
  if(cine.towers.length){cine.fire-=dt;if(cine.fire<=0){cine.fire=.45;const t=cine.towers[Math.random()*cine.towers.length|0],tg=cine.actors[Math.random()*cine.actors.length|0];
    if(tg){const to=tg.head.getWorldPosition(new THREE.Vector3());t.cat.lookAt(to.x,t.catY,to.z);beam(new THREE.Vector3(t.x,TOWERS[t.type].top,t.z),to);burst(to.x,to.y,to.z,C.yl,5)}}}
  if(cine.ronronne){cine.ronronne.position.y=Math.abs(Math.sin(now*.006))*.2;cine.ronronne.userData.tail.rotation.z=Math.sin(now*.005)*.6}
  if(k>=1&&storyI<STORY.length-1&&cine.t>SHOT_T+1.5){storyI++;storyGo()}
}
$('sNext').addEventListener('click',()=>{if(++storyI>=STORY.length)storyEnd();else storyGo()});
$('sSkip').addEventListener('click',storyEnd);
$('goStory').addEventListener('click',()=>showStory(null));

/* ---------- Retour au menu ---------- */
// copier le lien du réseau (presse-papiers, ou sélection à l'ancienne si le navigateur refuse)
function copyTxt(s,b){const ok=()=>{const o=b.textContent;b.textContent='Copié !';setTimeout(()=>b.textContent=o,1500)};
  const old=()=>{const t=document.createElement('textarea');t.value=s;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();try{document.execCommand('copy');ok()}catch{}t.remove()};
  if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(s).then(ok,old);else old()}
function askQuit(){if(!running&&!D.over)return;$('quitP').textContent=regarde()?'Tu arrêtes de regarder ce duel.':duel()?'Tu abandonnes le duel : ton adversaire gagne.':NET.mode==='coop'?'Tu quittes la partie coop (les autres continuent).':'Ta partie est sauvegardée à la fin de chaque vague : tu pourras la continuer depuis l\'écran titre.';$('quit').style.display='grid'}
/* ---------- Menu de partie : reprendre, wiki, tuto, musique, quitter ---------- */
let menuPaused=false;
for(const id of['wikiBtn','tutoBtn','musBtn'])$('gmenuL').appendChild($(id));
{const q=document.createElement('button');q.id='gmQuit';q.className='btn';q.textContent='Quitter la partie';$('gmenuL').appendChild(q);q.addEventListener('click',()=>{menuClose();askQuit()})}
for(const c of $('ctlInv').querySelectorAll('input')){c.checked=INV[c.dataset.k]===-1;
  c.addEventListener('change',()=>{INV[c.dataset.k]=c.checked?-1:1;try{localStorage.setItem('cqp-inv',JSON.stringify(INV))}catch{}if(c.matches(':hover'))c.blur()})}
$('ctlInv').addEventListener('keydown',e=>{if(e.code==='Space')e.stopPropagation()});// sinon Espace fait sauter le chat au lieu de cocher
$('gmenuL').insertBefore($('ctlInv'),$('gmQuit'));{const c=$('cmds').cloneNode(true);c.removeAttribute('id');$('gmenuL').insertBefore(c,$('gmQuit'))}
function menuOpen(){if(!running)return;$('gmenu').style.display='grid';menuPaused=!paused&&(NET.mode==='solo'||host())&&!duel();if(menuPaused)setPause(true);$('pauseOv').style.display='none'}
function menuClose(){$('gmenu').style.display='none';if(menuPaused){menuPaused=false;setPause(false)}}
$('menuBtn').addEventListener('click',menuOpen);$('gmResume').addEventListener('click',menuClose);
$('gmenu').addEventListener('click',e=>{if(e.target.id==='gmenu')menuClose()});
for(const id of['wikiBtn','tutoBtn'])$(id).addEventListener('click',()=>menuClose(),true);
/* ---------- Pause : solo, hôte en coop, et l'un ou l'autre en 1 contre 1 (pour les deux) ---------- */
function setPause(on,local=true){
  if(!running||local&&regarde())return;
  if(local&&NET.mode==='coop'&&NET.online&&!host()){toast('Seul l\'hôte peut mettre la partie en pause.');return}
  paused=on;$('pauseOv').style.display=on?'grid':'none';$('pauseBtn').textContent=on?'Reprendre':'Pause';
  if(local&&NET.online&&(duel()||NET.mode==='coop'))send({t:'pause',on:on?1:0});
  if(on)for(const k in keys)keys[k]=false;
}
$('pauseBtn').addEventListener('click',()=>setPause(!paused));
$('moreBtn').addEventListener('click',()=>document.body.classList.toggle('more'));
for(const id of['tutoBtn','menuBtn','wikiBtn'])$(id).addEventListener('click',()=>document.body.classList.remove('more'));$('pauseOv').addEventListener('click',()=>setPause(false));
addEventListener('keydown',e=>{if(e.code==='KeyP'&&running)setPause(!paused)});
/* ---------- Vitesse du jeu ×1 / ×2 / ×3 : solo et hôte en coop (pas en 1 contre 1) ---------- */
function setSpeed(v){TS=v;$('speedBtn').textContent='×'+v;$('speedBtn').classList.toggle('fast',v>1)}
function cycleSpeed(){
  if(!running||TS===0)return;
  if(duel()){toast('Pas d\'accélération en 1 contre 1.');return}
  if(NET.mode==='coop'&&NET.online&&!host()){toast('Seul l\'hôte peut accélérer la partie.');return}
  setSpeed(TS>=3?1:TS+1);
  if(NET.mode==='coop'&&NET.online)send({t:'speed',v:TS});
}
$('speedBtn').addEventListener('click',cycleSpeed);
addEventListener('keydown',e=>{if(e.code==='KeyV'&&running&&!e.repeat)cycleSpeed()});
/* ---------- Wiki : tout est lu dans les données du jeu ---------- */
const SPEC={regen:e=>`Se soigne de ${e.regen*100} % de sa vie par seconde`,armor:e=>`Armure : ne prend que ${e.armor*100} % des dégâts`,split:e=>`Battu, il lâche ${e.split} bébés chauves`,dash:()=>'Fonce par à-coups',fly:()=>'Vole : seules les tours anti-avion le touchent',dig:()=>'Creuse un tunnel : invisible et intouchable un moment',stealth:()=>'Furtif : les tours ne le visent qu\'à moins de 4,5 m',freeze:()=>'Change les tours proches en pierre 2,5 s, toutes les 5 s',drop:e=>`Abattu, il lâche ${e.drop} chauves sur le chemin`,sos:e=>`Une fois à mi-vie : soigne de ${e.sos*100} % les chauves à moins de 8 m (lui compris)`,purr:e=>`Câlin traître : chaque chat qu'il frôle arrête de tirer ${String(e.purr).replace('.',',')} s`,boss2:e=>({down:'Mini-boss : toutes les 6 s, fait perdre 1 niveau à 2 tours proches',wreck:'Mini-boss : toutes les 10 s, détruit la tour la plus proche',meteor:'Mini-boss : toutes les 7 s, une météorite assomme les tours d\'une zone 4 s'})[e.boss2]+'. Le chat gardien protège de ce pouvoir.'};
const FXD={chain:'Éclair en chaîne',poison:'Poison',arrow:'Flèche',multi:'3 cibles',vamp:'Gagne de l\'or',stun:'Fige',cannon:'Explosion',frost:'Glace',pumpkin:'Explosion + feu',bank:'Or en continu',buff:'Renforce les tours',knock:'Repousse',crow:'Corbeaux en vol',rocket:'Fusée explosive',pierce:'Traverse une file',scare:'Ralentit (aura)',exec:'Achève',snipe:'Tir d\'élite',gatling:'Rafale',wisp:'Brûle (aura)',tempo:'Soutien : cadence',scope:'Soutien : portée',mentor:'Soutien des soutiens',guard:'Protège des mini-boss',study:'Soutien : XP',jet:'Anti-aérien rapide',flak:'Explosions en l\'air'};
let wikiTS=1,wikiTab='e';
function wikiRender(){
  const card=(c,t,st,d,extra='')=>`<div class="wk" style="--c:${c}"><b>${t}</b><div class="st">${st.map(x=>`<span>${x}</span>`).join('')}</div>${d||''}${extra}</div>`;
  let h='';
  if(wikiTab==='e')h=KINDS.map(k=>{const E=ENEMIES[k],sp=Object.keys(SPEC).filter(s=>E[s]).map(s=>SPEC[s](E));
    return card(hex(E.shirt),KNAME[k].split(/[:(!]/)[0].replace(/^l[ea'] ?|^l’/,''),[`${E.hp} vie`,`vitesse ${E.speed}`,`${E.gold} or`],KNAME[k],sp.length?`<ul>${sp.map(x=>`<li>${x}</li>`).join('')}</ul>`:'')}).join('');
  else if(wikiTab==='t')h=Object.keys(TOWERS).map(k=>{const T=TOWERS[k],c=CARDS[k],pk=Object.entries(PERKS).filter(([,p])=>p.t===k);
    return card(c.col,T.name+(AIR.has(k)?' (anti-avion)':''),[`${c.cost} énergie`,T.dmg?`${T.dmg} dégâts`:'pas de tir',`portée ${T.range}`,T.rate<50?`${T.rate} s`:'',T.fx?FXD[T.fx]:''].filter(Boolean),c.d.replace(/^Socle : /,'')+`<div><i>Famille : ${FAMN[FAMOF[k]]||'aucune'}</i>${DUO.filter(d=>d.includes(k)).map(d=>` · copain : ${TOWERS[d[0]===k?d[1]:d[0]].name}`).join('')}${HATE.filter(d=>d[0]===k).map(d=>` · déteste : ${TOWERS[d[1]].name}`).join('')}</div>${SKINS[k]?`<div><i>Tenues</i> : ciel « ${skinName(k,'air')} », sol « ${skinName(k,'ground')} »</div>`:T.only==='ground'?'<div><i>Sol uniquement</i>, pas de spécialisation</div>':''}${T.fx==='knock'?'<div>Recul : 3 m, +1,2 m par niveau (16 m au plus). Les boss ne reculent pas.</div>':''}`,
      pk.length?`<ul>${pk.map(([,p])=>`<li><i>${p.name}</i> : ${p.d}</li>`).join('')}</ul>`:'')}).join('')+card('#ffd23f','Niveaux',['E pour améliorer','R pour vendre','T : ciel ou sol'],'Pas de niveau maximum. Jusqu\'au niveau 3 : +60 % de dégâts par niveau, ensuite +30 %. Le prix monte à chaque niveau. Les socles violets BONUS donnent +40 % de dégâts, +2 de portée et un tir plus rapide. Expérience : chaque chauve achevé fait monter le rang de la tour (+4 % de dégâts par rang). Au rang 10, mutation au choix : feu, glace, poison, zone, dégâts ou cadence.');
  else if(wikiTab==='a')h=card('#ffd23f','Comment ça marche',[`à moins de ${AFF_R} m`],'Chaque chat regarde ses voisins. Même famille : +10 % de dégâts chacun. Copains : +25 %. Famille rivale : −15 %. Chat détesté : −30 %. Total entre −50 % et +60 %. Les chats de soutien ne se battent pas : ils renforcent les tours dans leur portée, et le vieux mentor les rend 50 % plus forts.')+
    Object.keys(FAM).map(f=>card(FAMCOL[f],FAMN[f],[RIVAL[f]?`rivale : ${FAMN[RIVAL[f]]}`:'pas de rivale'],FAM[f].split(' ').map(k=>TOWERS[k].name).join(', '))).join('')+
    card('#4fd6a8','Copains',[`+25 %`],DUO.map(d=>`${TOWERS[d[0]].name} + ${TOWERS[d[1]].name}`).join('<br>'))+card('#ff4f8b','Ils ne se supportent pas',[`−30 %`],HATE.map(d=>`${TOWERS[d[0]].name} déteste ${TOWERS[d[1]].name} : ${d[2]}`).join('<br>'));
  else if(wikiTab==='c')h=Object.keys(CARDS).filter(k=>!TOWERS[k]).map(k=>{const c=CARDS[k];return card(c.col,c.name,[`${c.cost} énergie`,TRAPS[k]?'Piège':'Sort'],c.d)}).join('');
  else h=Object.entries(PERKS).map(([k,p])=>card(p.t==='*'?'#c08cff':CARDS[p.t].col,p.name+(has(k)?' ✓':''),[p.t==='*'?'Tout le château':TOWERS[p.t]?TOWERS[p.t].name:CARDS[p.t].name],p.d)).join('')+card('#ffd23f','Comment les obtenir',['Deck à construire'],'Toutes les 3 vagues, tu choisis 2 cartes ou 1 amélioration. Elle reste pour toute la partie.');
  $('wikiL').innerHTML=h;for(const b of $('wikiTabs').querySelectorAll('[data-t]'))b.classList.toggle('on',b.dataset.t===wikiTab);
}
function wikiOpen(){wikiTS=TS||1;if(NET.mode==='solo'&&!duel())TS=0;wikiRender();$('wiki').style.display='grid'}
function wikiClose(){$('wiki').style.display='none';if(TS===0)TS=wikiTS}
$('wikiBtn').addEventListener('click',wikiOpen);$('wikiX').addEventListener('click',wikiClose);
$('wikiTabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){wikiTab=b.dataset.t;wikiRender()}});
$('wiki').addEventListener('click',e=>{if(e.target.id==='wiki')wikiClose()});
$('quitNo').addEventListener('click',()=>$('quit').style.display='none');
$('quitYes').addEventListener('click',()=>location.reload());
addEventListener('keydown',e=>{if(e.code==='Escape'&&cine){storyEnd();return}if(e.code==='Escape'&&$('wiki').style.display==='grid'){wikiClose();return}if(e.code==='Escape'&&aim!==null){unaim();return}if(e.code==='Escape'){if($('quit').style.display==='grid')$('quit').style.display='none';else if($('gmenu').style.display==='grid')menuClose();else if(running)menuOpen()}});

const MODE_TXT={solo:'Solo',coop:'Coop (le mode difficile et les améliorations de tours sont ceux de l\'hôte ; chacun construit son deck)',duel:'1 contre 1 (chacun ses options, pas de mode difficile)',invite:'partie en ligne sur invitation (le mode difficile est celui de l\'hôte)'};
let pendingMode='solo';
function showSetup(m){pendingMode=m;$('setupMode').textContent='Mode : '+MODE_TXT[m];try{$('oDeck').checked=localStorage.getItem('cqp-deck')==='1';$('oHard').checked=localStorage.getItem('cqp-hard')==='1'}catch{}
  // en duel, chacun simule ses vagues : un seul joueur en difficile serait injuste
  $('oHard').disabled=m==='duel';$('oHardL').classList.toggle('off',m==='duel');if(m==='duel')$('oHard').checked=false;
  $('setup').style.display='grid'}
$('setupBack').addEventListener('click',()=>$('setup').style.display='none');
$('setupGo').addEventListener('click',()=>{OPT.deck=$('oDeck').checked;OPT.hard=$('oHard').checked&&!$('oHard').disabled;try{localStorage.setItem('cqp-deck',OPT.deck?'1':'0');if(!$('oHard').disabled)localStorage.setItem('cqp-hard',OPT.hard?'1':'0')}catch{}$('setup').style.display='none';
  if(pendingMode==='solo'){NET.mode='solo';begin()}else if(pendingMode==='invite')connectPartie('coop');else if(pendingMode==='coop')runCoop();else runDuel()});
// première partie : directement le jeu, avec le tutoriel ; les options viennent ensuite
$('go').addEventListener('click',()=>{let vu=false;try{vu=localStorage.getItem('cqp-tuto')==='1'}catch{}if(vu)showSetup('solo');else{NET.mode='solo';begin()}});
// bouton « Continuer » si une partie solo est sauvegardée
{const d=readSave(),b=$('goLoad');if(d){b.style.display='';b.textContent=`Continuer · vague ${d.S.wave}${d.OPT.deck?' · deck':''}${d.OPT.hard?' · difficile':''}`}
 b.addEventListener('click',()=>{if(loadSave()){$('setup').style.display='none';begin();renderHand();toast(`Partie reprise : vague ${S.wave} terminée, prépare la suivante.`)}})}
$('goCoop').addEventListener('click',()=>showSetup('coop'));
$('goDuel').addEventListener('click',()=>showSetup('duel'));
function runCoop(){if(PORTF)connectPartie('coop');else if(!connectNet('coop'))$('modeInfo').textContent='La coop marche quand le jeu est lancé avec lancer.bat (pas depuis l\'aperçu).';else $('modeInfo').textContent='Connexion…'}
function runDuel(){if(PORTF)connectPartie('duel');else if(!connectNet('duel'))$('modeInfo').textContent='Le 1 contre 1 marche quand le jeu est lancé avec lancer.bat (pas depuis l\'aperçu).';else $('modeInfo').textContent='Connexion…'}
if(!CAN_NET){$('goCoop').disabled=$('goDuel').disabled=true;$('modeInfo').textContent='Coop et 1 contre 1 : seulement sur PC, avec JOUER.bat.'}

// lien d'invitation du portfolio : les options, puis le salon
if(PORTF){$('modeInfo').textContent='Coop et 1 contre 1 : en ligne, avec ton compte du site.';enLigne.then(E=>{if(E.invitation)showSetup('invite')}).catch(()=>{})}

(CAN_NET&&!PORTF?fetch('/info'):Promise.reject()).then(r=>r.json()).then(d=>{
  const ip=(d.ips||[])[0];if(!ip)return;
  lanUrl=`http://${ip}:${d.port}`;const url=esc(lanUrl);
  const cp=`<b class="ip">${url}</b> <button class="btn cpy" type="button">Copier</button>`;
  $('lan').innerHTML=`Réseau : un ami sur le même Wi-Fi ouvre ${cp}`;
  const inv=$('invite');inv.innerHTML=`Inviter : ${cp}`;inv.style.display='block';
  for(const b of document.querySelectorAll('.cpy'))b.addEventListener('click',e=>{e.stopPropagation();copyTxt(lanUrl,b)});
}).catch(()=>{});

function start(d){
  if(d&&d.S){S=d.S;restoreSeen();for(const t of S.towers||[]){const pd=padFrom(t.p);if(pd&&!pd.used)restoreXp(placeTower(t.t,pd,t.lv),t.rk,t.xp,t.mut)}if(d.started)begin()}
  requestAnimationFrame(loop);
}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
/* ---------- Musique : 3 morceaux gothiques de 5 minutes, joués en direct par Web Audio (aucun fichier) ---------- */
const MUS={ctx:null,on:true,vol:.45,track:-1,step:0,next:0,timer:null,master:null,rev:null,noise:null,steps:0,seq:null};
try{MUS.on=localStorage.getItem('cqp-music')!=='0'}catch{}
const mtof=n=>440*Math.pow(2,(n-69)/12);
function rng32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function musInit(){
  if(MUS.ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  const c=new AC();MUS.ctx=c;
  const m=c.createGain();m.gain.value=MUS.on?MUS.vol:0;const comp=c.createDynamicsCompressor();m.connect(comp);comp.connect(c.destination);MUS.master=m;
  const len=c.sampleRate*2.8|0,buf=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
  const cv=c.createConvolver();cv.buffer=buf;const rg=c.createGain();rg.gain.value=.5;cv.connect(rg);rg.connect(m);MUS.rev=cv;
  const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;MUS.noise=nb;
  return true;
}
function mOut(node,wet){node.connect(MUS.master);if(wet){const s=MUS.ctx.createGain();s.gain.value=wet;node.connect(s);s.connect(MUS.rev)}}
// une note : oscillateur(s) -> filtre -> enveloppe
function mNote(types,n,t,dur,vol,o={}){
  const c=MUS.ctx,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.cut||4000;f.Q.value=o.q||.7;f.connect(g);
  const a=o.a??.01,r=o.r??.2;
  if(o.pluck){g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+o.pluck)}
  else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setValueAtTime(vol,t+Math.max(a,dur));g.gain.exponentialRampToValueAtTime(.0008,t+Math.max(a,dur)+r)}
  const end=t+(o.pluck||dur+r)+.05;
  types.forEach((ty,i)=>{const os=c.createOscillator();os.type=ty;os.frequency.value=mtof(n+(o.oct?o.oct[i]||0:0));os.detune.value=(o.det||0)*(i%2?1:-1);os.connect(f);os.start(t);os.stop(end)});
  mOut(g,o.wet??.25);
}
function mNoise(t,vol,dec,type,freq){const c=MUS.ctx,s=c.createBufferSource();s.buffer=MUS.noise;const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=c.createGain();
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dec);s.connect(f);f.connect(g);mOut(g,.12);s.start(t,Math.random()*.5);s.stop(t+dec+.05)}
function mKick(t,vol){const c=MUS.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.18);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+.35);o.connect(g);mOut(g,.05);o.start(t);o.stop(t+.4)}
function mTimp(n,t,vol){const c=MUS.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(mtof(n)*1.04,t);o.frequency.exponentialRampToValueAtTime(mtof(n),t+.12);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+1.1);o.connect(g);mOut(g,.3);o.start(t);o.stop(t+1.2);mNoise(t,vol*.25,.08,'lowpass',900)}
const INS={
  organ:(n,t,d,v)=>mNote(['square','sine','triangle'],n,t,d,v*.55,{oct:[0,12,-12],cut:2200,a:.03,r:.25,wet:.35}),
  harpsi:(n,t,d,v)=>mNote(['sawtooth','square'],n,t,d,v*.5,{oct:[0,12],cut:3200,pluck:.55,det:4,wet:.25}),
  pizz:(n,t,d,v)=>mNote(['triangle'],n,t,d,v,{cut:1800,pluck:.22,wet:.2}),
  bass:(n,t,d,v)=>mNote(['triangle','square'],n,t,d,v*.7,{oct:[0,0],cut:520,a:.01,r:.12,wet:.05}),
  tuba:(n,t,d,v)=>mNote(['sawtooth'],n,t,d,v*.6,{cut:420,q:3,a:.03,r:.1,wet:.08}),
  bell:(n,t,d,v)=>{mNote(['sine'],n,t,d,v*.6,{pluck:1.8,wet:.45});mNote(['sine'],n+19,t,d,v*.2,{pluck:.7,wet:.45});mNote(['sine'],n+28,t,d,v*.1,{pluck:.35,wet:.45})},
  choir:(n,t,d,v)=>mNote(['sawtooth','sawtooth'],n,t,d,v*.28,{cut:950,q:1.5,a:.5,r:.7,det:9,wet:.5}),
  celesta:(n,t,d,v)=>mNote(['sine','triangle'],n,t,d,v*.45,{oct:[0,12],pluck:.6,wet:.4})
};
// accord d'un degré de la gamme : fondamentale, tierce, quinte (en demi-tons MIDI)
const deg=(T,d,oct=0)=>{const s=T.scale,k=((d%7)+7)%7;return T.root+s[k]+12*(Math.floor(d/7)+oct)};
const TRACKS=[
  {name:'La Valse des Chauves',bpm:168,beats:3,root:50,scale:[0,2,3,5,7,8,11],seed:11,
   prog:{A:[0,3,4,0,5,3,4,4],B:[5,1,4,0,3,6,4,4],C:[0,0,3,3,5,5,4,4],intro:[0,0,3,4,0,0,3,4],bridge:[3,3,0,0,1,1,4,4]},
   play(T,bar,st,ch,sec,lv,t,sd,v){
     const b=Math.floor(st/2),off=st%2;
     if(!off&&b===0)INS.bass(deg(T,ch,-1),t,sd*1.6,.5*v);
     if(!off&&b>0&&lv>0)for(const k of[0,2,4])INS.harpsi(deg(T,ch+k,1),t,sd,.12*v);
     if(sec==='intro'&&!off&&b===0)INS.choir(deg(T,ch,1),t,sd*6,.5*v);
     if(lv>=2&&!off&&b===0)INS.choir(deg(T,ch+2,1),t,sd*6,.35*v);
     if(lv>=3&&!off&&b===0)mTimp(deg(T,ch,-1),t,.35*v);
     if(lv>=1&&off&&b===2)mNoise(t,.04*v,.05,'highpass',7000);
   },mel:'harpsi',mel2:'celesta'},
  {name:'La Toccata des Gouttières',bpm:126,beats:4,root:57,scale:[0,2,3,5,7,8,11],seed:23,
   prog:{A:[0,0,5,5,3,3,4,4],B:[0,6,5,4,3,2,1,4],C:[5,3,0,4,5,3,4,4],intro:[0,0,0,0,4,4,4,4],bridge:[3,4,5,4,3,4,6,4]},
   play(T,bar,st,ch,sec,lv,t,sd,v){
     const arp=[0,2,4,7,4,2,4,2],b=Math.floor(st/2);
     if(lv>=1||sec==='intro')INS.organ(deg(T,ch+arp[st%8],sec==='intro'?0:1),t,sd*.9,.16*v);
     if(st%4===0)INS.bass(deg(T,ch,-1),t,sd*3.6,.55*v);
     if(st===0)INS.choir(deg(T,ch,0),t,sd*7.5,(lv>=2?.6:.35)*v);
     if(lv>=2&&st%4===0)mKick(t,.5*v);
     if(lv>=2&&st%8===4)mNoise(t,.18*v,.16,'bandpass',1800);
     if(lv>=3&&st%2===1)mNoise(t,.05*v,.04,'highpass',8000);
   },mel:'organ',mel2:'bell'},
  {name:'La Marche des Crânes Lisses',bpm:108,beats:4,root:52,scale:[0,1,4,5,7,8,10],seed:37,
   prog:{A:[0,0,1,0,5,4,1,0],B:[3,3,0,0,5,5,1,1],C:[0,5,3,1,0,5,1,0],intro:[0,0,0,0,1,1,0,0],bridge:[5,5,4,4,3,3,1,1]},
   play(T,bar,st,ch,sec,lv,t,sd,v){
     const b=Math.floor(st/2),off=st%2;
     if(!off)INS.tuba(deg(T,ch+(b%2?4:0),-1),t,sd*.8,.5*v);
     if(lv>=1&&off)INS.pizz(deg(T,ch+(b%2?2:4),0),t,sd,.18*v);
     if(!off&&b===0){mTimp(deg(T,ch,-2),t,.4*v)}
     if(lv>=2&&(st===6||st===7||(lv>=3&&st===3)))mNoise(t,.12*v,.1,'bandpass',2200);
     if(sec==='intro'&&st===0)INS.bell(deg(T,ch,1),t,sd,.4*v);
     if(lv>=3&&st===0)INS.choir(deg(T,ch+2,0),t,sd*7.5,.4*v);
   },mel:'bell',mel2:'pizz'}
];
const SEC_LV={intro:0,A:1,B:2,A2:2,bridge:1,C:3,outro:0};
// plan du morceau : sections de 8 mesures jusqu'à 5 minutes, et des motifs de mélodie tirés au sort (toujours les mêmes)
function musPlan(T){
  const barSec=T.beats*60/T.bpm,bars=Math.round(300/barSec),nsec=Math.max(3,Math.floor(bars/8));
  const cyc=['A','B','A2','bridge','C','B','C','A2'],secs=['intro'];for(let i=1;i<nsec-1;i++)secs.push(cyc[(i-1)%cyc.length]);secs.push('outro');
  const r=rng32(T.seed),spb=T.beats*2,mot={};
  for(const k of['A','B','C','bridge']){const m=[];for(let i=0;i<spb*2;i++){const dens=k==='C'?.75:k==='bridge'?.35:.55;
    m.push(r()<dens||i===0?[0,2,4,1,3,5,7,-1][r()*8|0]+(k==='B'?2:0):null)}mot[k]=m}
  mot.A2=mot.A.map((x,i)=>x===null?(i%3===1?4:null):x);
  return{barSec,bars:secs.length*8,secs,mot,spb};
}
function musStep(time){
  const T=TRACKS[MUS.track],P=MUS.seq,sd=60/T.bpm/2,st=MUS.step%P.spb,bar=Math.floor(MUS.step/P.spb);
  const si=Math.min(P.secs.length-1,Math.floor(bar/8)),sec=P.secs[si],pk=sec==='outro'||sec==='intro'?(sec==='outro'?'A':'intro'):sec==='A2'?'A':sec;
  const prog=T.prog[pk]||T.prog.A,ch=prog[bar%8];
  let lv=SEC_LV[sec];if(waveActive&&lv>0)lv=Math.min(3,lv+1);
  let v=1;if(sec==='outro')v=Math.max(0,1-(bar%8)/8);if(sec==='intro')v=Math.min(1,.4+(bar%8)/10);
  T.play(T,bar,st,ch,sec,lv,time,sd,v);
  const m=P.mot[sec==='A2'?'A2':sec==='outro'?'A':sec];
  if(m&&sec!=='intro'){const x=m[(bar%2)*P.spb+st];if(x!==null&&x!==undefined)INS[lv>=2?T.mel2:T.mel](deg(T,ch+x,1),time,sd*1.6,(lv>=2?.28:.22)*v)}
}
function musPump(){
  const c=MUS.ctx;if(!c)return;
  while(MUS.next<c.currentTime+.3){
    if(MUS.track<0||MUS.step>=MUS.seq.bars*MUS.seq.spb){musNext();MUS.next=Math.max(MUS.next,c.currentTime)+1.2;continue}
    musStep(MUS.next);MUS.next+=60/TRACKS[MUS.track].bpm/2;MUS.step++;
  }
}
function musNext(){MUS.track=(MUS.track+1)%TRACKS.length;MUS.step=0;MUS.seq=musPlan(TRACKS[MUS.track]);if(MUS.on&&running)toast(`Musique : ${TRACKS[MUS.track].name}`)}
function musStart(){
  if(!musInit())return;const c=MUS.ctx;if(c.state==='suspended')c.resume();
  if(!MUS.timer){if(MUS.track<0){MUS.track=Math.random()*3|0;MUS.step=0;MUS.seq=musPlan(TRACKS[MUS.track]);toast(`Musique : ${TRACKS[MUS.track].name}`)}MUS.next=c.currentTime+.2;MUS.timer=setInterval(musPump,60)}
  musVol();
}
function musVol(){if(MUS.master)MUS.master.gain.setTargetAtTime(MUS.on?MUS.vol:0,MUS.ctx.currentTime,.2);$('musBtn').textContent=MUS.on?'Musique':'Musique coupée';$('musBtn').classList.toggle('off',!MUS.on)}
function musToggle(){MUS.on=!MUS.on;try{localStorage.setItem('cqp-music',MUS.on?'1':'0')}catch{}if(MUS.on)musStart();else musVol()}
$('musBtn').addEventListener('click',musToggle);
addEventListener('keydown',e=>{if(e.code==='KeyM'&&running)musToggle()});
window.__cqp={net:m=>send(m),SKINS,arm,unaim,loop,seenK,knockDist,save,loadSave,spawnQueue:()=>spawnQueue,setAim:(x,z)=>{mouse.set(x,z)},makeBaldie,specialize,setSpec,canHit,renderHand,affinity,aura,bossPower,relevel,menuOpen,menuClose,placeTower,freePad,get paused(){return paused},onWaveCleared,gainXp,applyMut,get pickOpen(){return pickOpen},MUS,musPlan,TRACKS,scene,canBuild,buildSpot,upgrade,TOWERS,S:()=>S,enemies,towers,traps,PADS,PATHS,hero,doAct,begin,startWave,get waveActive(){return waveActive},get energy(){return energy},set energy(v){energy=v},hand,play,camera,setYaw:v=>yaw=v,setCam:v=>camDist=v,setTS:v=>TS=v,renderer,makeBaldie};
}
</script>
</body>
</html>

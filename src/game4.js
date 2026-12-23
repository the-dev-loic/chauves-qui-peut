
/* ---------- Effets cartoon ---------- */
const starGeo=new THREE.OctahedronGeometry(.16),puffGeo=sph(.35,10,8);
function burst(x,y,z,col,n){for(let i=0;i<n;i++){const m=toon(starGeo,col,.03);at(m,x,y,z);scene.add(m);fx.push({m,v:new THREE.Vector3((Math.random()-.5)*6,Math.random()*5+1,(Math.random()-.5)*6),life:.7,spin:1})}}
function poof(x,z){for(let i=0;i<6;i++){const m=toon(puffGeo,0xffffff,.04);at(m,x+(Math.random()-.5)*1.2,.8+Math.random(),z+(Math.random()-.5)*1.2);scene.add(m);fx.push({m,grow:1,life:.45,max:.45})}burst(x,1.5,z,C.yl,8)}
function floatTxt(s,x,z){const m=label(s,3.2,1,'bold 44px Bangers, Impact','#ffd23f');at(m,x,4,z);m.material.depthTest=false;m.renderOrder=5;scene.add(m);fx.push({m,float:1,life:1.2,max:1.2})}
function ringFx(x,z,r,col){const m=toon(G(THREE.TorusGeometry,1,.15,8,32),col,.05);m.rotation.x=Math.PI/2;at(m,x,.3,z);scene.add(m);fx.push({m,ring:r,life:.5,max:.5})}
function beam(a,b){const d=b.clone().sub(a),len=d.length(),m=flat(cyl(.09,.09,1,8),C.cy,.04);m.scale.y=len;m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());scene.add(m);fx.push({m,life:.12,max:.12,beam:1})}
let tt=0;
function toast(s){const t=$('toast');t.textContent=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)}

/* ---------- Cartes et actions ---------- */
const bridgeUp=()=>cine?!cine.bridgeDown:host()?(bridgeHold>0||(!waveActive&&!enemies.length&&!spawnQueue.length)):bridgeNet;
function doAct(a,k,p,id){
  if(a==='tower'){const pad=padFrom(p);if(!TOWERS[k]||!pad||pad.used||(pad.free&&!canBuild(pad.x,pad.z)))return;placeTower(k,pad);burst(pad.x,1,pad.z,C.yl,12);sendTowers()}
  else if(a==='trap'){if(!TRAPS[k]||!Array.isArray(p))return;const q=nearestPathPt(+p[0]||0,+p[1]||0);placeTrap(k,q.x,q.z);burst(q.x,.6,q.z,C.wh,8);sendTowers()}
  else if(a==='pelote'){
    if(!enemies.length)return;
    const tgt=enemies.reduce((u,v)=>v.rem<u.rem?v:u);const{x:px,z:pz}=tgt.g.position;
    ringFx(px,pz,4.5,C.or);burst(px,1,pz,C.or,24);if(!duel())send({t:'fx',k:'pelote',x:px,z:pz});
    for(const e of enemies)if(Math.hypot(e.g.position.x-px,e.g.position.z-pz)<4.5)hit(e,70);
  }
  else if(a==='lotion'){for(const e of enemies){e.slow=5;e.hair.visible=true}announce('Repousse express ! Les chauves s\'admirent et ralentissent.')}
  else if(a==='pontlevis'){bridgeHold=6;announce('On remonte le pont-levis ! Les chauves attendent devant les douves.')}
  else if(a==='ronron'){S.lives+=3;announce('Ronron… +3 perruques.')}
  else if(a==='wave')startWave();
  else if(a==='up'){const t=towers.find(t=>t.id===id);if(t)upgrade(t)}
  else if(a==='perk'){if(PERKS[k]&&!has(k)){S.perks.push(k);if(k==='remparts')S.lives+=6;towers.forEach(perkTower);sendTowers();announce(`Amélioration : ${PERKS[k].name} !`)}}
  else if(a==='sell'){const t=towers.find(t=>t.id===id);if(t)sell(t,1)}
  else if(a==='spec'){const t=towers.find(t=>t.id===id);if(t)specialize(t)}
}
function act(a,k,p){if(host())doAct(a,k,p);else send({t:'act',to:'host',a,k,p})}
/* ---------- Visée à la souris : touche 1-6 (ou clic sur la carte) puis clic sur le terrain ---------- */
let aim=null;const mouse=new THREE.Vector2(),ray=new THREE.Raycaster(),groundPl=new THREE.Plane(new THREE.Vector3(0,1,0),0),_mp=new THREE.Vector3();
function cursorGround(){ray.setFromCamera(mouse,camera);return ray.ray.intersectPlane(groundPl,_mp)?_mp:null}
// cible sous le curseur pour la carte visée : socle bonus, place libre, ou point du chemin pour un piège
const aimG={x:0,z:0};
function aimTarget(){
  if(aim===null||!hand[aim])return null;const k=hand[aim],m=TOUCH?aimG:cursorGround();if(!m)return null;
  if(TOWERS[k]){const b=nearestFreePad(m.x,m.z,2.2);if(b)return{pad:b,x:b.x,z:b.z,ok:true};return{pad:canBuild(m.x,m.z)?freePad(m.x,m.z):null,x:m.x,z:m.z,ok:canBuild(m.x,m.z)}}
  if(TRAPS[k]){const q=nearestPathPt(m.x,m.z);return{q,x:q.d<=2.5?q.x:m.x,z:q.d<=2.5?q.z:m.z,ok:q.d<=2.5}}
  return null;
}
function arm(i){
  const k=hand[i];if(!k)return;
  if(!TOWERS[k]&&!TRAPS[k]){unaim();play(i);return}
  if(aim===i){if(!TOUCH)play(i);return}// au téléphone il faut appuyer sur Valider// même touche deux fois : on pose devant le chat, comme avant
  if(energy<CARDS[k].cost){toast(waveActive?'Pas assez d\'énergie : elle se recharge pendant la vague.':'Pas assez d\'énergie : elle ne se recharge que pendant les vagues.');return}
  aim=sel=i;renderer.domElement.style.cursor='crosshair';renderHand();
  if(TOUCH){// sur téléphone : aperçu devant le chat, on le déplace au doigt, puis Valider
    const f=new THREE.Vector3(0,0,-1).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);aimG.x=hero.position.x+f.x*3;aimG.z=hero.position.z+f.z*3;
    if(TRAPS[k]){const q=nearestPathPt(aimG.x,aimG.z);aimG.x=q.x;aimG.z=q.z}
    document.body.classList.add('aiming');toast(`${CARDS[k].name} : touche ou glisse sur le terrain pour placer, puis Valider.`)}
  else toast(`${CARDS[k].name} : clique où la poser. Clic droit ou Échap pour annuler.`);
}
function unaim(){document.body.classList.remove('aiming');if(aim===null)return;aim=null;sel=-1;renderer.domElement.style.cursor='';renderHand()}
function aimClick(){const t=aimTarget();if(!t)return;
  if(!t.ok){toast(TOWERS[hand[aim]]?'Pas ici : pas sur un chemin, ni dans un mur, ni dans une autre tour.':'Un piège se pose sur un chemin.');return}
  const i=aim;unaim();play(i,t)}
function play(i,tg){
  if(!running)return;
  const k=hand[i];if(!k)return;const c=CARDS[k];
  if(energy<c.cost){toast(waveActive?'Pas assez d\'énergie : elle se recharge pendant la vague.':'Pas assez d\'énergie : elle ne se recharge que pendant les vagues.');return}
  if(TOWERS[k]){const pad=tg?tg.pad:buildSpot();if(!pad){toast('Pas de place ici : pas sur un chemin, ni dans un mur, ni dans une autre tour.');return}act('tower',k,padRef(pad));tutoEvt('tower')}
  else if(TRAPS[k]){const q=tg?tg.q:nearestPathPt(hero.position.x,hero.position.z);if(q.d>4){toast('Approche-toi d\'un chemin pour poser un piège.');return}act('trap',k,[+q.x.toFixed(2),+q.z.toFixed(2)]);tutoEvt('trap')}
  else{if((k==='pelote'||k==='lotion')&&!enemies.length){toast('Aucun chauve à viser.');return}act(k)}
  if(aim!==null){aim=null;renderer.domElement.style.cursor='';document.body.classList.remove('aiming')}
  energy-=c.cost;discard.push(hand.splice(i,1)[0]);sel=-1;
  renderHand();save();
}
// Image d'une carte : la vraie tour, prise en photo une seule fois ; un dessin simple pour les pièges et les sorts.
const DESSINS={
  toile:'<path d="M32 6v52M8 18l48 28M56 18L8 46M32 18l13 7v14l-13 7-13-7V25z"/>',
  potion:'<path d="M25 8h14M28 8v14L14 46q-3 10 8 10h20q11 0 8-10L36 22V8M19 40h26"/>',
  pontlevis:'<path d="M10 56V14h44v42M20 56V32q12-14 24 0v24M10 14V8h8v6M46 14V8h8v6M20 44h24"/>',
  pelote:'<circle cx="30" cy="36" r="19"/><path d="M14 27q16-3 32 16M16 48q8-19 26-25M42 20l8-12 6 8"/>',
  lotion:'<path d="M20 26h24v30H20zM26 26v-9h12v9M32 17V9H20M27 37q5-6 10 0t-5 12q-6-3-5-12"/>',
  ronron:'<path d="M32 55Q5 36 13 20q9-13 19 2 10-15 19-2 8 16-19 35zM22 32h5M37 32h5M29 39l3 2 3-2"/>'};
const photos={};let studio=null;
function photo(k){
  if(photos[k])return photos[k];
  const N=192;
  if(!studio){const s=new THREE.Scene(),l=new THREE.DirectionalLight(0xffffff,.75);l.position.set(3,6,8);s.add(new THREE.AmbientLight(0xffffff,.6),l);
    studio={s,cam:new THREE.PerspectiveCamera(28,1,.1,60),rt:new THREE.WebGLRenderTarget(N,N),px:new Uint8Array(N*N*4),cv:document.createElement('canvas')};studio.cv.width=studio.cv.height=N}
  const{s,cam,rt,px,cv}=studio,m=towerModel(k,1).g;s.add(m);m.position.set(0,0,0);m.updateMatrixWorld(true);
  const b=new THREE.Box3();m.traverse(o=>{if(o.isMesh&&o.visible&&!o.material.isShaderMaterial&&o.geometry!==ringGeo&&o.geometry!==blobGeo)b.expandByObject(o)});
  const c=b.getCenter(new THREE.Vector3()),t=b.getSize(new THREE.Vector3()),r=Math.max(t.y,Math.min(t.x,t.y*1.2),1.5)*.56;
  cam.position.set(c.x+r*1.1,c.y+r*1.2,c.z+r*4);cam.lookAt(c);
  const col=renderer.getClearColor(new THREE.Color()),al=renderer.getClearAlpha();
  renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(s,cam);renderer.readRenderTargetPixels(rt,0,0,N,N,px);
  renderer.setRenderTarget(null);renderer.setClearColor(col,al);s.remove(m);
  const x=cv.getContext('2d'),im=x.createImageData(N,N);for(let y=0;y<N;y++)im.data.set(px.subarray(y*N*4,(y+1)*N*4),(N-1-y)*N*4);x.putImageData(im,0,0);
  return photos[k]=cv.toDataURL();
}
const cardImg=k=>TOWERS[k]?`<img class="im" alt="" draggable="false" src="${photo(k)}">`:`<svg class="im" viewBox="0 0 64 64" aria-hidden="true">${DESSINS[k]||''}</svg>`;
function renderHand(){
  const hint=tuto&&STEPS[tuto.i].card;
  $('hand').innerHTML=hand.map((k,i)=>{const c=CARDS[k];return`<button class="card r-${c.r}${i===sel?' sel':''}${i===aim?' aim':''}${energy<c.cost?' off':''}${hint===k?' hint':''}" style="--c:${c.col}" data-i="${i}"><span class="cost">${c.cost}</span><span class="top">${c.name}</span>${cardImg(k)}${famTag(k)}<span class="d">${cardTxt(k)}</span><span class="k kb">${i+1}</span></button>`}).join('');
}
function buyCard(){
  if(!running||regarde())return;
  if(S.gold<BUY_COST){toast(`Il faut ${BUY_COST} or pour acheter une carte.`);return}
  if(host())S.gold-=BUY_COST;else send({t:'buy',to:'host'});
  gainCard(randCard(),`Carte achetée (${BUY_COST} or)`);
}
$('buyBtn').addEventListener('click',buyCard);
addEventListener('keydown',e=>{if(e.code==='KeyB'&&running&&!e.repeat)buyCard()});
$('hand').addEventListener('click',e=>{const b=e.target.closest('.card');if(b)arm(+b.dataset.i)});

/* ---------- Vagues ---------- */
// à partir de la vague 3, un chauve sur quatre arrive par la poterne de l'Est
function pickBranch(){return S.wave>=3&&Math.random()<.25?SIDE_B:Math.random()*3|0}
// chaque type rejoint les vagues à partir d'un certain numéro, avec un poids
const WAVE_POOL=[['classique',1,10],['lunettes',2,5],['bebe',2,4],['moine',3,3],['papy',3,3],['ninja',4,3],['culturiste',5,2],['motard',6,2],['pdg',7,1.5],['mineur',4,2.5],['furtif',5,2.5],['gorgone',6,1.5],['chauvesouris',3,2.5],['jetpack',4,2],['zeppelin',8,.8],['chauvermoi',5,2],['sphynx',4,2.5]];
// chauves déjà annoncés : gardés dans la sauvegarde et envoyés aux invités, pour ne pas les réannoncer en reprenant une partie
function restoreSeen(){
  if(Array.isArray(S.seen)){for(const k of S.seen)seenK.add(k);return}
  const w=S.wave;for(const p of WAVE_POOL)if(p[1]<=w)seenK.add(p[0]);// ancienne sauvegarde : on déduit de la vague
  if(w>=(OPT.hard?3:OPT.deck?4:5))seenK.add('boss');if(w>=(OPT.hard?2:6))seenK.add('avion');if(w>=5)for(const k of['proviseur','demolisseur','astronome'])seenK.add(k)}
function startWave(){
  if(waveActive)return;
  S.wave++;waveActive=true;
  let n=6+S.wave*3+(NET.mode==='coop'?Math.max(0,NET.peers.length-1)*2:0);if(OPT.hard)n=Math.round(n*1.6);if(OPT.deck)n=Math.round(n*1.3);
  // une vague sur trois, tout le monde prend le même chemin
  const one=S.wave%3===0?(S.wave>=3&&Math.random()<.25?SIDE_B:Math.random()*3|0):-1;
  const POOL=WAVE_POOL.filter(p=>S.wave>=p[1]);
  const tot=POOL.reduce((a,p)=>a+p[2],0);
  for(let i=0;i<n;i++){let r=Math.random()*tot,k='classique';for(const p of POOL){r-=p[2];if(r<=0){k=p[0];break}}
    const b=one>=0?one:pickBranch();spawnQueue.push({k,b});if(k==='bebe'||k==='chauvesouris')spawnQueue.push({k,b},{k,b})}
  // avions : vague 6 puis toutes les 3 vagues ; en mode difficile dès la vague 2, une vague sur deux, de plus en plus nombreux
  const planes=OPT.hard?(S.wave>=2&&S.wave%2===0?1+Math.floor(S.wave/4):0):(S.wave>=6&&S.wave%3===0?1+Math.floor(S.wave/9):0);
  for(let i=0;i<planes;i++)spawnQueue.splice(Math.floor(spawnQueue.length*(i+1)/(planes+1)),0,{k:'avion',b:0});
  if(S.wave%(OPT.hard?3:OPT.deck?4:5)===0){spawnQueue.push({k:'boss',b:pickBranch()});announce(`Vague ${S.wave} : le Grand Crâne Lisse arrive !`)}
  // mini-boss : une vague impaire sur deux à partir de la 5 (deux à partir de la 15)
  else if(S.wave>=5&&S.wave%2===1){const MB=['proviseur','demolisseur','astronome'],ks=[];for(let i=0;i<(S.wave>=15?2:1);i++){const k=MB[Math.random()*3|0];ks.push(k);spawnQueue.splice(Math.floor(spawnQueue.length*(.4+i*.3)),0,{k,b:pickBranch()})}
    announce(`Vague ${S.wave} : mini-boss ! ${ks.map(k=>KNAME[k].split(' (')[0]).join(' et ')} arrive${ks.length>1?'nt':''}.`)}
  else if(one>=0)announce(`Vague ${S.wave} : ${n} chauves, tous par ${BRANCHES[one].name} !`);
  else announce(`Vague ${S.wave} : ${n} chauves en approche. On baisse le pont-levis !`);
  spawnT=1.6;$('wave').disabled=true;
}
const askWave=()=>{
  if(!running||waveActive||regarde())return;
  if(duel()){if(D.oppClear&&!D.ready){D.ready=true;send({t:'dready'});toast('Prêt ! On attend l\'adversaire.')}return}
  if(!towers.length&&S.wave===0&&hand.some(k=>TOWERS[k]&&energy>=CARDS[k].cost)){toast('Pose d\'abord une tour : choisis une carte « Tour », puis un endroit près d\'un chemin.');return}
  act('wave');tutoEvt('wave');
};
$('wave').addEventListener('click',askWave);

/* ---------- Combat ---------- */
/* ---------- Expérience des tours : le dernier coup avant la mort d'un chauve donne de l'XP ; au rang 10, mutation au choix ---------- */
let curT=null,hitIn=false;
const MUT_RANK=10,xpNeed=r=>3+r;
const MUTS={
  feu:{name:'Feu',col:0xff7a1a,d:'Ses coups enflamment les chauves et font 25 % de dégâts en plus.'},
  glace:{name:'Glace',col:0x8fe3ff,d:'Ses coups ralentissent fort, et gèlent parfois sur place.'},
  poison:{name:'Poison',col:0x5bd35a,d:'Ses coups empoisonnent : dégâts pendant 4 s.'},
  zone:{name:'Zone',col:0xb26bff,d:'Chaque coup éclabousse les chauves autour (50 % des dégâts).'},
  degats:{name:'Dégâts',col:0xff3b3b,d:'+60 % de dégâts.'},
  cadence:{name:'Cadence',col:0xffd23f,d:'Tire 40 % plus vite.'}
};
function hit(e,d){
  if(e.under)return;
  e.flash=.12;const t=curT;if(t)e.lastT=t;if(!host())return;
  const m=t&&t.mut;if(m==='feu')d*=1.25;
  e.hp-=d*(ENEMIES[e.kind].armor||1)*(e.haunt?1.3:1);
  if(!m||hitIn)return;
  if(m==='feu')e.burn=Math.max(e.burn||0,3);
  else if(m==='glace'){e.sticky=Math.max(e.sticky||0,1.8);if(!e.fly&&Math.random()<.15)e.stuck=Math.max(e.stuck,1)}
  else if(m==='poison'){e.poison=4;e.pdmg=Math.max(e.poison>0&&e.pdmg||0,t.dmg*.35)}
  else if(m==='zone'){hitIn=true;const p=e.g.position;for(const o of enemies)if(o!==e&&!o.fly&&Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<2.4)hit(o,d*.5);hitIn=false}
}
function gainXp(t,e){
  if(PASSIVE.has(t.fx))return;
  t.xp+=Math.max(1,Math.round(ENEMIES[e.kind].gold/5*(1+aura(t).xp)));
  while(t.xp>=xpNeed(t.rank)){t.xp-=xpNeed(t.rank);t.rank++;t.dmg*=1.04;burst(t.x,3.4,t.z,C.cy,6);
    if(t.rank===MUT_RANK&&!t.mut){t.mutReady=1;announce(`${TOWERS[t.type].name} atteint le rang ${MUT_RANK} : mutation au choix à la fin de la vague !`)}}
}
function mutVis(t){
  if(t.mutG)t.g.remove(t.mutG);const M=MUTS[t.mut],g=new THREE.Group();
  const r=toon(G(THREE.TorusGeometry,1.05,.09,8,28),M.col,.03);r.rotation.x=Math.PI/2;r.position.y=.12;g.add(r);
  const top=visTop(t)+1.5;for(let i=0;i<3;i++){const s=flat(G(THREE.OctahedronGeometry,.17),M.col);s.position.set(Math.sin(i*2.09)*.6,top,Math.cos(i*2.09)*.6);g.add(s)}
  g.userData.spinMut=1;t.mutG=g;t.g.add(g);
}
function applyMut(t,k,quiet){
  if(!MUTS[k]||t.mut)return;t.mut=k;t.mutReady=0;
  if(k==='degats')t.dmg*=1.6;if(k==='cadence')t.rate*=.6;
  mutVis(t);
  if(!quiet){burst(t.x,2.5,t.z,MUTS[k].col,20);ringFx(t.x,t.z,2,MUTS[k].col);announce(`Mutation ! ${TOWERS[t.type].name} : ${MUTS[k].name}.`);sendTowers();save()}
}
function restoreXp(t,rk,xp,mut){if(!t)return;rk=rk|0;for(let i=1;i<rk;i++)t.dmg*=1.04;t.rank=Math.max(1,rk);t.xp=xp|0;if(mut)applyMut(t,mut,true);else if(t.rank>=MUT_RANK)t.mutReady=1}
// les chauves à portée, du plus avancé au moins avancé
const inRange=t=>enemies.filter(e=>canHit(t,e)&&Math.hypot(e.g.position.x-t.x,e.g.position.z-t.z)<=t.range).sort((a,b)=>a.rem-b.rem);
const ballGeo=sph(.2,10,8),yarnGeo=sph(.32,10,8);
const PASSIVE=new Set(['bank','buff','scare','tempo','scope','mentor','guard','study']);
/* ---------- Affinités : chaque chat aime sa famille et ses copains, déteste ses rivaux ---------- */
const FAM={ciel:'reacteur montgolfichat',magie:'sorcier chaudron follet citrouille fantome',armes:'archer sniper mitrailleur canon fusee catapulte',ombre:'ninja vampire bourreau squelette corbeaux',
  pierre:'givre gargouille orgue souffleur',salon:'griffe siamois',soutien:'banque chef epouvantail metronome vigie mentor gardien erudit'};
const FAMN={ciel:'Ciel',magie:'Magie',armes:'Armes',ombre:'Ombre',pierre:'Pierre et givre',salon:'Chats de salon',soutien:'Soutien'};
const FAMOF={};for(const f in FAM)for(const k of FAM[f].split(' '))FAMOF[k]=f;
// une couleur de carte par famille
const FAMCOL={ciel:'#7ff0c0',magie:'#8f8cff',armes:'#ff7a5c',ombre:'#8f8aa8',pierre:'#7fd8f0',salon:'#c49be0',soutien:'#ffd23f'};
// noms à jeux de mots
const PUN={catapulte:'Chatapulte',gargouille:'Gargouchat',fantome:'Fantômiaou',sorcier:'Abracadachat',chaudron:'Chatudron empoisonné',archer:'Archat',ninja:'Ninjamiaou',
  vampire:'Chatcula',orgue:'Orgue miaoulant',givre:'Chat-glaçon',citrouille:'Citrouminou',chef:'Chef d\'orchatstre',souffleur:'Souffle-matou',corbeaux:'Nid de corbeaux du Minou',
  fusee:'Chatpollo',squelette:'Squelechat',epouvantail:'Épouvanchat',bourreau:'Bourreminou',sniper:'Tireur de félite',mitrailleur:'Miaoutrailleuse',follet:'Feu félin',
  metronome:'Métrominou',reacteur:'Chat-réacteur',montgolfichat:'Montgolfichat',vigie:'Vigiminet',mentor:'Vieux matou mentor',gardien:'Gardichat',erudit:'Érudichat',banque:'Banque à croquettes',canon:'Canon à croquettes'};
for(const k in PUN){if(TOWERS[k])TOWERS[k].name=PUN[k];if(CARDS[k])CARDS[k].name=PUN[k]}
for(const k in FAMOF)if(CARDS[k])CARDS[k].col=FAMCOL[FAMOF[k]];
const famTag=k=>`<span class="fam"><em>${TOWERS[k]?'Tour':TRAPS[k]?'Piège':'Sort'}</em>${FAMOF[k]?`<i> · ${FAMN[FAMOF[k]]}</i>`:''}</span>`;
const cardTxt=k=>CARDS[k].d.replace(/^Socle : ./,s=>s.slice(-1).toUpperCase());
const RIVAL={magie:'armes',armes:'magie',ombre:'salon',salon:'ombre',pierre:'ombre'};
const DUO=[['sorcier','chaudron'],['archer','corbeaux'],['ninja','bourreau'],['givre','gargouille'],['canon','fusee'],['griffe','siamois'],['vampire','squelette'],['citrouille','follet'],['sniper','vigie'],['reacteur','montgolfichat'],['corbeaux','reacteur']];
const HATE=[['corbeaux','epouvantail','l\'épouvantail lui fait peur'],['follet','souffleur','le souffleur l\'éteint'],['siamois','mitrailleur','trop de bruit'],['vampire','citrouille','l\'odeur de citrouille'],['chef','mitrailleur','ça casse le rythme']];
const AFF_R=5;
const isDuo=(a,b)=>DUO.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a));
const isHate=(a,b)=>HATE.some(([x,y])=>x===a&&y===b);
// bonus/malus de dégâts selon les voisins (tour posée ou emplacement visé)
function affinity(type,x,z,self){
  let m=0,am=0,ri=0;const f=FAMOF[type];
  for(const o of towers){if(o===self||Math.hypot(o.x-x,o.z-z)>AFF_R)continue;const g=FAMOF[o.type];
    if(isDuo(type,o.type)){m+=.25;am++}else if(f&&f!=='soutien'&&g===f){m+=.1;am++}
    if(isHate(type,o.type)){m-=.3;ri++}else if(RIVAL[f]&&RIVAL[f]===g){m-=.15;ri++}}
  return{m:Math.max(-.5,Math.min(.6,m)),am,ri};
}
const affTxt=F=>F.am||F.ri?`${F.m>=0?'+':'−'}${Math.round(Math.abs(F.m)*100)} % (${F.am} ami${F.am>1?'s':''}, ${F.ri} rival${F.ri>1?'s':''})`:'';
// soutien : chaque tour passive renforce ses voisines (le mentor renforce les tours de soutien)
const power=o=>1+.5*towers.filter(m=>m.fx==='mentor'&&m!==o&&!(m.frozen>0)&&Math.hypot(m.x-o.x,m.z-o.z)<=m.range).length;
function aura(t){const A={dmg:0,rate:0,range:0,xp:0};
  for(const o of towers){if(o===t||!PASSIVE.has(o.fx)||o.frozen>0||Math.hypot(o.x-t.x,o.z-t.z)>o.range)continue;const pw=power(o);
    if(o.fx==='buff')A.dmg=Math.max(A.dmg,(has('symphonie')?.5:.3)*pw);else if(o.fx==='tempo')A.rate=Math.max(A.rate,.25*pw);
    else if(o.fx==='scope')A.range=Math.max(A.range,.25*pw);else if(o.fx==='study')A.xp=Math.max(A.xp,.6*pw)}
  return A}
/* ---------- Spécialisation ciel / sol (touche T ou bouton) ---------- */
const SPEC_COST=60,SPECN={air:'Ciel',ground:'Sol'};
// chats du sol : ils ne touchent jamais ce qui vole, donc pas de spécialisation
for(const k of['gargouille','fantome','orgue','souffleur','follet','catapulte','canon','citrouille','squelette'])TOWERS[k].only='ground';
const specOpts=t=>PASSIVE.has(t.fx)||TOWERS[t.type].only?[]:[0,'air','ground'];
function setSpec(t,sp){t.spec=specOpts(t).includes(sp)?sp:0;if(t.specG){t.g.remove(t.specG);t.specG=null}
  gothCat(t,t.tier||0);t.lvl.position.y=t.spec==='air'?1.35:0;if(t.spec!=='ground')return;
  const g=new THREE.Group();t.specG=g;t.g.add(g);// sacs de sable au pied de la tour
  for(let i=0;i<9;i++){const a=i*.698,b=toon(cap(.15,.42),i%2?0xb8975a:0xa58448,.03);b.rotation.set(0,a,Math.PI/2);g.add(at(b,Math.sin(a)*1.3,.3,Math.cos(a)*1.3))}}
function specialize(t){const o=specOpts(t);if(!o.length){toast('Cette tour ne peut pas se spécialiser.');return}
  if(!host()){send({t:'act',to:'host',a:'spec',id:t.id});return}
  if(S.gold<SPEC_COST){toast(`Il faut ${SPEC_COST} or pour changer de spécialisation.`);return}
  S.gold-=SPEC_COST;const nx=o[(o.indexOf(t.spec||0)+1)%o.length];setSpec(t,nx);burst(t.x,2.5,t.z,nx==='air'?C.cy:0x8a5a32,12);
  announce(`${TOWERS[t.type].name} : ${nx==='air'?`devient ${skinName(t.type,nx)}, spécialité Ciel (ne vise que ce qui vole, +50 % de dégâts)`:nx==='ground'?`devient ${skinName(t.type,nx)}, spécialité Sol (ne vise que le sol, +35 % de dégâts)`:'plus de spécialisation'}.`);sendTowers();save()}
const guarded=t=>towers.some(o=>o.fx==='guard'&&Math.hypot(o.x-t.x,o.z-t.z)<=o.range*power(o));
const UPV=new THREE.Vector3(0,1,0);
function shotHit(s){
  const e=s.e,p=s.m.position;
  if(s.splash){ringFx(p.x,p.z,s.splash,s.col||C.or);burst(p.x,p.y,p.z,s.col||C.or,8);for(const o of enemies)if(Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<=s.splash)hit(o,s.dmg)}
  else if(s.airSplash){ringFx(p.x,p.z,s.airSplash,C.or);burst(p.x,p.y,p.z,C.or,10);for(const o of enemies)if(o.fly&&Math.hypot(o.g.position.x-p.x,o.g.position.z-p.z)<=s.airSplash)hit(o,s.dmg)}
  else hit(e,s.dmg*(s.airMul&&e.fly?s.airMul:1));
  if(s.sticky)e.sticky=1.5;
  if(s.poison){for(const o of has('contagion')?enemies.filter(o=>Math.hypot(o.g.position.x-e.g.position.x,o.g.position.z-e.g.position.z)<2.4):[e]){o.poison=4;o.pdmg=s.poison}}
  if(s.burn)e.burn=3;
  if(s.frost){e.sticky=Math.max(e.sticky||0,2);if(Math.random()<(has('blizzard')?.5:.25)&&!e.fly){e.stuck=Math.max(e.stuck,1.2);burst(p.x,p.y,p.z,0xdff6ff,6)}}
  burst(p.x,p.y,p.z,s.col||C.wh,3);
}
function shoot(t,e,geo,col,o){const m=toon(geo,col,.035);m.position.set(t.x,TOWERS[t.type].top,t.z);scene.add(m);shots.push({src:curT,m,e,dmg:t.dmg,col,...o})}
/* ---------- Souffleur : recul le long du chemin, de plus en plus fort avec le niveau ---------- */
const knockDist=t=>Math.min(16,3+(t.lv-1)*1.2)*(has('tornade')?2:1);
const windGeo=cap(.05,1),windMat=new THREE.MeshBasicMaterial({color:0xdff4ff,transparent:true,opacity:.8,depthWrite:false});
function streak(x,y,z,v,life){const m=new THREE.Mesh(windGeo,windMat);at(m,x,y,z);m.quaternion.setFromUnitVectors(UP_,_v.copy(v).normalize());scene.add(m);fx.push({m,wind:v,life,max:life})}
// la bourrasque sort du cor en anneaux qui s'élargissent
function gust(t,bp){const y=TOWERS[t.type].top+.1,v=new THREE.Vector3(bp.x-t.x,1-y,bp.z-t.z),L=v.length();v.multiplyScalar(1/.45);
  for(let i=0;i<3;i++){const m=new THREE.Mesh(G(THREE.TorusGeometry,.5,.07,6,20),windMat);m.position.set(t.x,y,t.z).addScaledVector(v,i*.05);m.lookAt(bp.x,1,bp.z);scene.add(m);fx.push({m,wind:v,puff:1+L*.2,life:.45-i*.05,max:.45})}}
// traits de vent sur le chauve, dans le sens contraire de sa marche
function windBack(e){const r=e.g.rotation.y,p=e.g.position,v=new THREE.Vector3(-Math.sin(r)*9,0,-Math.cos(r)*9);
  for(let i=0;i<4;i++)streak(p.x+(Math.random()-.5)*1.4,.5+i*.45,p.z+(Math.random()-.5)*1.4,v,.35+Math.random()*.2)}
/* ---------- Corbeaux : ils tournent dans la zone du nid et piquent sur les chauves ---------- */
const crowN=t=>Math.min(8,3+(t.lv>>1)),_c=new THREE.Vector3();
function crowMesh(){
  const g=new THREE.Group(),K=0x1d1d28;g.rotation.order='YXZ';
  const b=toon(sph(.2,10,8),K,.03);b.scale.set(.9,.8,1.7);g.add(b);g.add(at(toon(sph(.15,10,8),K,.03),0,.12,.36));
  const k=toon(G(THREE.ConeGeometry,.06,.26,6),0xffb52e,.015);k.rotation.x=Math.PI/2;g.add(at(k,0,.1,.58));
  for(const s of[-1,1])g.add(at(flat(sph(.035,6,4),C.red),s*.09,.17,.46));
  const q=toon(box(.22,.03,.36),K,.02);g.add(at(q,0,.03,-.45));
  const w=[-1,1].map(s=>{const o=at(new THREE.Group(),s*.1,.06,.02),m=new THREE.Mesh(WINGS.crow,dblMat(0x2f2c42));m.rotation.x=-Math.PI/2;m.scale.set(s*1.05,1.2,1);o.add(m);g.add(o);return o});
  g.scale.setScalar(1.05);g.traverse(o=>o.raycast=()=>{});// un corbeau ne gêne pas le clic sur les tours
  return{g,w}}
function crowTick(t,dt,now){
  const L=t.crows||(t.crows=[]),top=TOWERS[t.type].top;
  while(L.length<crowN(t)){const{g,w}=crowMesh();at(g,0,top,0);t.g.add(g);L.push({m:g,w,a:L.length*2.4,e:null,dmg:0})}
  L.forEach((c,i)=>{
    const p=c.m.position,R=t.range*(.3+.28*(i%3));let sp=9;c.a+=dt*5/R;
    if(c.e&&(!byId.has(c.e.id)||c.e.under||Math.hypot(c.e.g.position.x-t.x,c.e.g.position.z-t.z)>t.range+4))c.e=null;
    if(c.e){c.e.head.getWorldPosition(_c);_c.x-=t.x;_c.z-=t.z;sp=17}
    else _c.set(Math.sin(c.a)*R,top+1.2+i%3*.6+Math.sin(now*.002+i)*.4,Math.cos(c.a)*R);
    _c.sub(p);const len=_c.length();
    if(c.e&&len<.6+sp*dt){curT=t;hit(c.e,c.dmg);curT=null;burst(t.x+p.x,p.y,t.z+p.z,0x2f2c42,4);c.e=null;return}
    if(len>.01){const y=Math.atan2(_c.x,_c.z)-c.m.rotation.y,pit=-Math.asin(Math.max(-1,Math.min(1,_c.y/len)))*(sp>9?.9:.4);
      c.m.rotation.y+=Math.atan2(Math.sin(y),Math.cos(y))*Math.min(1,dt*9);c.m.rotation.x+=(pit-c.m.rotation.x)*Math.min(1,dt*9);p.addScaledVector(_c,Math.min(1,sp*dt/len))}
    const f=sp>9?.9+Math.sin(now*.03+i)*.15:Math.sin(now*(.014+i%3*.002)+i*2)*.65;c.w[0].rotation.z=-f;c.w[1].rotation.z=f})
}
function towerFire2(t,best,l){
  const T=TOWERS[t.type],bp=best.g.position,from=new THREE.Vector3(t.x,T.top,t.z),fx=t.fx;
  t.anim=.3;
  if(fx==='chain'){let a=from,cur=best;const done=new Set();for(let n=0;n<(has('orage')?6:4)&&cur;n++){done.add(cur);const to=cur.head.getWorldPosition(new THREE.Vector3());beam(a,to);hit(cur,t.dmg*(1-n*.15));burst(to.x,to.y,to.z,T.col,3);a=to;
    let nx=null,nd=4.5;for(const e of enemies){if(done.has(e))continue;const d=Math.hypot(e.g.position.x-cur.g.position.x,e.g.position.z-cur.g.position.z);if(d<nd){nd=d;nx=e}}cur=nx}}
  else if(fx==='poison')shoot(t,best,ballGeo,T.col,{poison:t.dmg,dmg:t.dmg*.5});
  else if(fx==='arrow')shoot(t,best,G(THREE.ConeGeometry,.08,.5,6),has('enflammees')?C.or:0xc8a24a,{burn:has('enflammees')});
  else if(fx==='multi')l.slice(0,3).forEach(e=>shoot(t,e,G(THREE.OctahedronGeometry,.18),0xb0b8c8));
  else if(fx==='vamp'){const to=best.head.getWorldPosition(new THREE.Vector3());beam(from,to);hit(best,t.dmg);burst(to.x,to.y,to.z,T.col,4);if(host())S.gold+=has('festin')?3:1}
  else if(fx==='stun'){ringFx(t.x,t.z,t.range,T.col);for(const e of l)if(!e.fly){hit(e,t.dmg);e.stuck=Math.max(e.stuck,.8)}}
  else if(fx==='cannon'||fx==='pumpkin'){const m=toon(fx==='cannon'?yarnGeo:sph(.36,12,8),fx==='cannon'?0x6b4a2a:0xff7a1a,.04);m.position.copy(from);scene.add(m);
    shots.push({src:curT,m,lob:1,from:from.clone(),to:new THREE.Vector3(bp.x,.4,bp.z),k:0,T:.8,dmg:t.dmg,r:T.splash+(t.lv-1)*.4+(fx==='cannon'&&has('rebond')?1.8:0),fire:fx==='pumpkin',col:T.col})}
  else if(fx==='frost')shoot(t,best,G(THREE.OctahedronGeometry,.2),0xdff6ff,{frost:1});
  else if(fx==='knock'){const D=knockDist(t);gust(t,bp);for(const e of l)if(!e.fly){hit(e,t.dmg);if(!BIG.has(e.kind)&&!(e.fall>0)){if(host())e.push=Math.max(e.push||0,D);windBack(e)}}}
  else if(fx==='crow'){const air=l.find(e=>e.fly)||best,p=air.g.position,c=(t.crows||[]).filter(c=>!c.e).sort((a,b)=>Math.hypot(t.x+a.m.position.x-p.x,t.z+a.m.position.z-p.z)-Math.hypot(t.x+b.m.position.x-p.x,t.z+b.m.position.z-p.z))[0];
    if(!c)return false;c.e=air;c.dmg=t.dmg*(air.fly?3:1)}
  else if(fx==='jet'){shoot(t,best,sph(.12,8,6),0x5ab0ff,{})}
  else if(fx==='flak'){shoot(t,best,sph(.2,8,6),0xff9a3d,{airSplash:T.splash+(t.lv-1)*.3})}
  else if(fx==='rocket'){const air=l.find(e=>e.fly)||best;shoot(t,air,G(THREE.ConeGeometry,.12,.45,8),0xe84a4a,{splash:T.splash+(t.lv-1)*.3})}
  else if(fx==='pierce'){const dx=bp.x-t.x,dz=bp.z-t.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,R=t.range+3;
    beam(from,new THREE.Vector3(t.x+ux*R,1.2,t.z+uz*R));
    for(const e of enemies){if(e.fly)continue;const ex=e.g.position.x-t.x,ez=e.g.position.z-t.z,along=ex*ux+ez*uz;if(along<0||along>R)continue;if(Math.abs(ex*uz-ez*ux)<1.1)hit(e,t.dmg)}}
  else if(fx==='exec'){const v=l.filter(e=>!e.fly).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]||best,to=v.head.getWorldPosition(new THREE.Vector3());beam(from,to);
    if(v.hp<v.max*(has('guillotine')?.4:.25)&&!BIG.has(v.kind)){v.lastT=t;if(host())v.hp=0;burst(to.x,to.y,to.z,C.red,12)}else hit(v,t.dmg)}
  else if(fx==='snipe'){const to=best.head.getWorldPosition(new THREE.Vector3());beam(from,to);hit(best,t.dmg);if(has('perforant'))enemies.filter(o=>o!==best&&!o.fly&&Math.hypot(o.g.position.x-bp.x,o.g.position.z-bp.z)<3.5).slice(0,2).forEach(o=>hit(o,t.dmg*.6));burst(to.x,to.y,to.z,C.yl,8)}
  else if(fx==='gatling')shoot(t,best,ballGeo,0xb08a6a);
  else if(fx==='wisp'){ringFx(t.x,t.z,t.range,T.col);for(const e of l)if(!e.fly){e.lastT=t;e.burn=Math.max(e.burn||0,(1.6+t.lv*.4)*(has('bleues')?2:1))}}
  return true;
}
function towerFire(t){
  if(PASSIVE.has(t.fx))return false;
  let best=null;
  for(const e of enemies){if(!canHit(t,e))continue;const d=Math.hypot(e.g.position.x-t.x,e.g.position.z-t.z);if(d<=t.range&&(!best||e.rem<best.rem))best=e}
  if(!best)return false;
  const T=TOWERS[t.type],bp=best.g.position;
  faceTo(t,bp.x,bp.z);
  if(t.fx)return towerFire2(t,best,inRange(t));
  const from=new THREE.Vector3(t.x,T.top,t.z);
  if(t.type==='siamois'){const tg=has('percant')?inRange(t).slice(0,2):[best];for(const e of tg){const to=e.head.getWorldPosition(new THREE.Vector3());beam(from,to);hit(e,t.dmg);burst(to.x,to.y,to.z,C.wh,4)}}
  else if(t.type==='griffe'){const l=inRange(t),tg=has('double')?[l[0],l[1]||l[0]]:[best];tg.forEach((e,i)=>{const m=toon(ballGeo,has('colle')?0x7bd35a:0xb08a6a,.035);m.position.copy(from);m.position.x+=i*.4;scene.add(m);shots.push({src:curT,m,e,dmg:t.dmg,sticky:has('colle')})})}
  else if(t.type==='catapulte'){
    t.anim=.3;
    const m=fuse(miniBald(new THREE.Group(),1.15),'mini-chauve');m.position.copy(from);scene.add(m);
    shots.push({src:curT,m,lob:1,from:from.clone(),to:new THREE.Vector3(bp.x,.4,bp.z),k:0,T:.75,dmg:t.dmg,r:T.splash+(t.lv-1)*.4,fire:has('feu')});
  }
  else if(t.type==='gargouille'){
    ringFx(t.x,t.z,t.range,0xb9b0dc);t.anim=.3;
    for(const e of enemies)if(!e.fly&&Math.hypot(e.g.position.x-t.x,e.g.position.z-t.z)<=t.range){hit(e,t.dmg);if(has('petrif'))e.stuck=Math.max(e.stuck,.7)}
  }
  else if(t.type==='fantome'){
    for(const e of enemies)if(!e.fly&&Math.hypot(e.g.position.x-t.x,e.g.position.z-t.z)<=t.range){hit(e,t.dmg)}
    if(Math.random()<.5)burst(bp.x,1.8,bp.z,0x9fe8ff,2);
  }
  return true;
}

/* ---------- Tutoriel guidé ---------- */
const K=TOUCH?{move:'le joystick en bas à gauche',cam:'glisse ton doigt sur l\'écran',card:'touche la carte qui clignote, touche le bord d\'un chemin, puis Valider',up:'le bouton Améliorer',wave:'le bouton « Lancer la vague »'}
               :{move:'ZQSD (ou WASD)',cam:'glisse avec la souris ou utilise ← →',card:'clique la carte qui clignote, puis clique au bord d\'un chemin',up:'la touche E',wave:'la touche N ou le bouton « Lancer la vague »'};
const giveCard=(k,en)=>()=>{if(!hand.includes(k)){if(hand[0])discard.push(hand[0]);hand[0]=k}energy=Math.max(energy,en);renderHand()};
const STEPS=[
  {txt:()=>`Des chauves veulent voler nos perruques ! Pour bouger, utilise ${K.move}.`,done:d=>d.moved>4},
  {txt:()=>`Pour regarder autour de toi, ${K.cam}.`,done:d=>d.turned>1.2},
  {txt:()=>`Pose ta première tour : ${K.card}. Le cercle blanc montre jusqu'où elle tire.`,card:'griffe',prep:giveCard('griffe',3),target:()=>{const q=nearestPathPt(hero.position.x,hero.position.z);return q.d>4?q:null},done:d=>d.tower},
  {txt:()=>'Encore une ! Chaque carte coûte de l\'énergie (le rond bleu). Elle ne remonte que pendant les vagues.',card:'gargouille',prep:giveCard('gargouille',4),done:d=>d.tower},
  {txt:()=>`Tes tours sont prêtes. Lance la vague avec ${K.wave}.`,wave:1,done:d=>d.wave||waveActive},
  {txt:()=>'Tes chats tirent tout seuls. Pour les aider, joue la « Pelote explosive » : elle frappe le chauve le plus avancé.',card:'pelote',prep:giveCard('pelote',3),done:()=>!waveActive},
  {txt:()=>`Gagné ! Avec l'or, améliore une tour : approche-toi et utilise ${K.up}.`,prep:()=>{S.gold=Math.max(S.gold,30)},target:()=>towers.reduce((b,t)=>!b||Math.hypot(t.x-hero.position.x,t.z-hero.position.z)<Math.hypot(b.x-hero.position.x,b.z-hero.position.z)?t:b,null),done:d=>d.up},
  {txt:()=>'Tu sais jouer ! Deux astuces : les pièges se posent sur les chemins, et les socles violets rendent une tour plus forte.',end:1,done:()=>false}
];
let tuto=null;
function tutoStart(){if(!running)begin();tuto={i:-1};tutoGo(0);$('tuto').style.display='block'}
function tutoGo(i){
  if(i>=STEPS.length)return tutoEnd();
  const s=STEPS[i];tuto={i,d:{moved:0,turned:0},px:hero.position.x,pz:hero.position.z,yaw};
  $('tStep').textContent=`${i+1} / ${STEPS.length}`;$('tTxt').textContent=s.txt();$('tNext').textContent=s.end?'Jouer !':'Passer';$('tQuit').style.display=s.end?'none':'';
  s.prep?.();$('wave').classList.toggle('hint',!!s.wave);renderHand();
}
function tutoEnd(){tuto=null;$('tuto').style.display='none';arrow.visible=false;$('wave').classList.remove('hint');renderHand();try{localStorage.setItem('cqp-tuto','1')}catch{}}
function tutoEvt(k){if(tuto)tuto.d[k]=1}
function tutoTick(dt,now){
  if(!tuto)return;
  const s=STEPS[tuto.i],d=tuto.d;
  d.moved+=Math.hypot(hero.position.x-tuto.px,hero.position.z-tuto.pz);tuto.px=hero.position.x;tuto.pz=hero.position.z;
  d.turned+=Math.abs(yaw-tuto.yaw);tuto.yaw=yaw;
  const tg=s.target?.();arrow.visible=!!tg;
  if(tg){arrow.position.set(tg.x,(tg.type?5.2:2.4)+Math.sin(now*.006)*.3,tg.z);arrow.rotation.y+=dt*2}
  if(s.done(d))tutoGo(tuto.i+1);
}
$('tNext').addEventListener('click',()=>tuto&&tutoGo(tuto.i+1));
$('tQuit').addEventListener('click',tutoEnd);
$('tutoBtn').addEventListener('click',tutoStart);
$('goTuto').addEventListener('click',()=>{NET.mode='solo';updateNet();tutoStart()});

/* ---------- Entrées ---------- */
const keys={};
// contrôles inversés (menu de partie) : 1 normal, -1 inversé, gardé d'une partie à l'autre
const INV={camx:1,camy:1,move:1};
try{const d=JSON.parse(localStorage.getItem('cqp-inv'))||{};for(const k in INV)if(d[k]===-1)INV[k]=-1}catch{}
let near=null;
addEventListener('keydown',e=>{
  keys[e.code]=true;if(!running||pickOpen)return;
  if(/^(Digit|Numpad)[1-6]$/.test(e.code))arm(+e.code.slice(-1)-1);
  if(e.code==='Space'){e.preventDefault();if(jumpY===0&&!e.repeat)jumpV=8.5}
  if(e.code==='KeyN')askWave();
  if(e.code==='KeyE'&&near)upgrade(near);
  if(e.code==='KeyR'&&near)sell(near);
  if(e.code==='KeyT'&&near)specialize(near);
});
addEventListener('keyup',e=>keys[e.code]=false);
// fenêtre quittée (Alt+Tab…) : on relâche tout, sinon le chat continue d'avancer tout seul
const releaseAll=()=>{for(const k in keys)keys[k]=false;drag=null};
addEventListener('blur',()=>releaseAll());document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});
$('upbtn').addEventListener('click',()=>near&&upgrade(near));
$('sellbtn').addEventListener('click',()=>near&&sell(near));$('specbtn').addEventListener('click',()=>near&&specialize(near));
let drag=null;
// téléphone, carte visée : le doigt déplace l'aperçu au lieu de tourner la caméra
function aimFinger(e){const r=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);const m=cursorGround();if(m){aimG.x=m.x;aimG.z=m.z}}
addEventListener('pointermove',e=>{if(TOUCH&&aim!==null&&drag&&e.pointerId===drag.id){aimFinger(e);e.stopImmediatePropagation()}});
$('placeOk').addEventListener('click',()=>aimClick());$('placeNo').addEventListener('click',()=>unaim());
// clic gauche ou droit : on tourne la caméra. Le menu du clic droit est bloqué, sinon il avale
// le relâchement des touches et du bouton, et le chat avance ou tourne tout seul ensuite.
addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===2)picked=null;if(aim!==null&&e.button===2){unaim();return}drag={id:e.pointerId,x:e.clientX,x0:e.clientX,y0:e.clientY,b:e.button};try{renderer.domElement.setPointerCapture(e.pointerId)}catch{}});
addEventListener('pointermove',e=>{const r=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);if(drag&&e.pointerId===drag.id){if(e.pointerType==='mouse'&&!e.buttons){drag=null;return}const sens=e.pointerType==='touch'?1.6:1;yaw-=(e.clientX-drag.x)*.008*sens*INV.camx;drag.x=e.clientX;if(drag.y!=null)pitch=Math.max(-.9,Math.min(1.25,pitch+(e.clientY-drag.y)*.005*sens*INV.camy));drag.y=e.clientY}});
const dragEnd=e=>{if(drag&&e.pointerId===drag.id){const click=e.type==='pointerup'&&drag.b===0&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<7;drag=null;
  if(TOUCH&&aim!==null&&e.type==='pointerup'){aimFinger(e);return}
  if(click&&running){const r=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);if(aim!==null)aimClick();else pickTower()}}};
// clic sur une tour : on la sélectionne (améliorer E / vendre R, ou les boutons) ; clic ailleurs : on la lâche
let picked=null;
function pickTower(){ray.setFromCamera(mouse,camera);const hit=ray.intersectObjects(towers.map(t=>t.g),true).find(h=>h.object.visible&&!(h.object.material&&h.object.material.transparent&&h.object.geometry.type==='RingGeometry'));
  let t=null;if(hit){let o=hit.object;while(o&&!towers.some(x=>x.g===o))o=o.parent;t=towers.find(x=>x.g===o)||null}
  if(!t){const m=cursorGround();if(m){let bd=1.6;for(const x of towers){const d=Math.hypot(x.x-m.x,x.z-m.z);if(d<bd){bd=d;t=x}}}}
  picked=t;if(t){ringFx(t.x,t.z,1.4,C.yl)}}
addEventListener('pointerup',dragEnd);addEventListener('pointercancel',dragEnd);
// deux doigts : on zoome (pincer)
const pts=new Map();let pinch0=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;pts.set(e.pointerId,e);if(pts.size===2){const[a,b]=[...pts.values()];pinch0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);drag=null}});
addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,e);if(pts.size===2&&pinch0){const[a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);camDist=Math.max(6,Math.min(24,camDist*pinch0/d));pinch0=d;drag=null}});
const pinchEnd=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch0=0};addEventListener('pointerup',pinchEnd);addEventListener('pointercancel',pinchEnd);
renderer.domElement.addEventListener('wheel',e=>{camDist=Math.max(6,Math.min(24,camDist+e.deltaY*.01))},{passive:true});
const joy={x:0,y:0,id:null};const jEl=$('joy'),jKnob=jEl.firstElementChild;
function joyMove(e){const r=jEl.getBoundingClientRect();let dx=(e.clientX-r.left-60)/45,dy=(e.clientY-r.top-60)/45;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=dx;joy.y=dy;jKnob.style.transform=`translate(${dx*35}px,${dy*35}px)`}
jEl.addEventListener('pointerdown',e=>{joy.id=e.pointerId;jEl.setPointerCapture(e.pointerId);joyMove(e)});
jEl.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)joyMove(e)});
const jEnd=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;jKnob.style.transform=''}};
jEl.addEventListener('pointerup',jEnd);jEl.addEventListener('pointercancel',jEnd);
// pas de manette : clavier-souris et tactile seulement
const readPad=()=>({x:0,y:0,r:0});

/* ---------- Minimap ---------- */
const mini=$('mini'),mx=mini.getContext('2d');
const hex=c=>'#'+c.toString(16).padStart(6,'0');
function drawMini(){
  const w=mini.width,h=mini.height,sx=v=>(v+46)/92*w,sz=v=>(v+86)/146*h;
  mx.clearRect(0,0,w,h);
  mx.fillStyle='#4e4766';mx.fillRect(sx(-WX),sz(WZ0),sx(WX)-sx(-WX),sz(WZ1)-sz(WZ0));
  mx.fillStyle='#1f5f6e';mx.fillRect(0,sz(-67),w,sz(-57.6)-sz(-67));
  mx.strokeStyle='#7d7396';mx.lineWidth=2;mx.strokeRect(sx(-WX),sz(WZ0),sx(WX)-sx(-WX),sz(WZ1)-sz(WZ0));
  mx.strokeStyle='#cdbd9c';mx.lineWidth=3;mx.lineJoin='round';
  for(const P of PATHS){mx.beginPath();P.pts.forEach(([x,z],i)=>i?mx.lineTo(sx(x),sz(z)):mx.moveTo(sx(x),sz(z)));mx.stroke()}
  if(bridgeUp()){mx.fillStyle='#1f5f6e';mx.fillRect(sx(-3),sz(-67),sx(3)-sx(-3),sz(-57.6)-sz(-67))}
  mx.fillStyle='#6f6390';mx.fillRect(sx(-10),sz(49),sx(10)-sx(-10),sz(56)-sz(49));
  mx.lineWidth=1.2;for(const p of PADS)if(!p.used){mx.strokeStyle=p.bonus?'#c08cff':'#ffd23f';mx.lineWidth=p.bonus?2.5:1.2;mx.beginPath();mx.arc(sx(p.x),sz(p.z),p.bonus?3.2:2.2,0,7);mx.stroke()}
  for(const t of traps){mx.fillStyle=t.kind==='toile'?'#ffffff':'#6fc24a';mx.beginPath();mx.arc(sx(t.x),sz(t.z),2.5,0,7);mx.fill()}
  for(const t of towers){mx.fillStyle=hex(TOWERS[t.type].col);mx.fillRect(sx(t.x)-3,sz(t.z)-3,6,6)}
  mx.fillStyle='#ffcfa8';for(const e of enemies){mx.beginPath();mx.arc(sx(e.g.position.x),sz(e.g.position.z),2.2,0,7);mx.fill()}
  for(const[id,o]of others){mx.fillStyle=PCSS[(id-1)%4];mx.beginPath();mx.arc(sx(o.g.position.x),sz(o.g.position.z),3.5,0,7);mx.fill()}
  mx.fillStyle=PCSS[NET.slot];mx.strokeStyle='#15101f';mx.lineWidth=2;mx.beginPath();mx.arc(sx(hero.position.x),sz(hero.position.z),4,0,7);mx.fill();mx.stroke();
}

/* ---------- Sauvegarde légère ---------- */
function save(){S.seen=[...seenK];S.towers=towers.map(t=>({id:t.id,t:t.type,p:padRef(t.pad),lv:t.lv,rk:t.rank,xp:t.xp,mut:t.mut||0,sp:t.spec||0}));if(!waveActive)persist()}
/* ---------- Sauvegarde solo : enregistrée entre les vagues, « Continuer » sur l'écran titre ---------- */
const SAVE_KEY='cqp-save';
function persist(){
  if(NET.mode!=='solo'||!running||duel()||tuto)return;
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({v:1,S,OPT,hand,draw,discard,energy,date:Date.now()}))}catch{}
}
function readSave(){try{const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');return d&&d.v===1&&d.S?d:null}catch{return null}}
function clearSave(){try{localStorage.removeItem(SAVE_KEY)}catch{}}
function loadSave(){
  const d=readSave();if(!d)return false;
  OPT.deck=!!d.OPT.deck;OPT.hard=!!d.OPT.hard;NET.mode='solo';
  S=d.S;S.perks=S.perks||[];restoreSeen();hand.splice(0,hand.length,...(d.hand||[]));draw=d.draw||[];discard=d.discard||[];energy=d.energy??6;
  for(const o of S.towers||[]){const pd=padFrom(o.p);if(pd&&!pd.used){const t=placeTower(o.t,pd,o.lv,o.id);restoreXp(t,o.rk,o.xp,o.mut);if(o.sp)setSpec(t,o.sp);if(o.id>tid)tid=o.id}}
  return true;
}
window.claude?.hot?.snapshot?.(()=>({S,started:running&&NET.mode==='solo'}));

/* ---------- Deck à construire : choix de cartes et améliorations ---------- */
let pickOpen=false;const pickQ=[];
// carrousel du choix (téléphone en portrait) : flèches, points, et retour à la 1re carte à chaque ouverture
function pickNav(){const L=$('pickL'),n=L.children.length;L.scrollLeft=0;$('pickN').innerHTML='<i></i>'.repeat(n);
  const idx=()=>Math.round(L.scrollLeft/(L.children[0]?L.children[0].offsetWidth+64:1));
  const upd=()=>{const i=idx();[...$('pickN').children].forEach((d,j)=>{d.classList.toggle('on',j===i);d.classList.toggle('sel',!!(L.children[j]&&L.children[j].classList.contains('sel')))});$('pickPrev').disabled=i<=0;$('pickNext').disabled=i>=n-1};
  const go=d=>{const c=L.children[Math.max(0,Math.min(n-1,idx()+d))];if(c)L.scrollTo({left:c.offsetLeft-32,behavior:'smooth'})};
  L.onscroll=upd;$('pickPrev').onclick=()=>go(-1);$('pickNext').onclick=()=>go(1);L.onpointerup=()=>setTimeout(upd);upd()}
function onWaveCleared(){
  // mutations des tours arrivées au rang 10 (choisies par l'hôte en coop)
  if(host())for(const t of towers)if(t.mutReady&&!t.mut&&!pickQ.includes('mut:'+t.id))pickQ.push('mut:'+t.id);
  if(OPT.deck){
    if(S.wave%PICK_EVERY===0)pickQ.push('cards');
    // toutes les 5 vagues, en plus : une amélioration spéciale (choisie par l'hôte en coop)
    if(S.wave%5===0&&host()&&perkPool().length)pickQ.push('perk');
  }
  if(!pickOpen&&pickQ.length)nextPick();
}
// améliorations proposées : celles des tours qu'on a (deck ou terrain), plus les améliorations du château
function perkPool(){const own=new Set([...hand,...draw,...discard,...towers.map(t=>t.type)]);return Object.keys(PERKS).filter(k=>!has(k)&&(PERKS[k].t==='*'||own.has(PERKS[k].t)))}
function mutPick(id){
  const t=towers.find(t=>t.id===id);if(!t||t.mut)return nextPick();
  pickOpen=true;let ch=-1;const opts=shuffle(Object.keys(MUTS)).slice(0,3),T=TOWERS[t.type];
  $('pickT').textContent='Mutation !';
  $('pickP').textContent=`${T.name} (niveau ${t.lv}) a atteint le rang ${MUT_RANK} en éliminant des chauves. Choisis sa mutation :`;
  $('pickL').innerHTML=opts.map((k,i)=>{const M=MUTS[k];return`<button class="card perk" style="--c:${hex(M.col)}" data-i="${i}"><span class="cost">M</span><span class="top">${M.name}</span><span class="d">${M.d}</span><span class="k">${T.name}</span></button>`}).join('');pickNav();
  const ok=$('pickOk');ok.disabled=true;ok.textContent='Choisir';
  $('pickL').onclick=e=>{const b=e.target.closest('.card');if(!b)return;ch=+b.dataset.i;for(const c of $('pickL').children)c.classList.toggle('sel',+c.dataset.i===ch);ok.disabled=false;ok.textContent=`Muter : ${MUTS[opts[ch]].name}`};
  ok.onclick=()=>{if(ch<0)return;const t2=towers.find(x=>x.id===id);if(t2)applyMut(t2,opts[ch]);nextPick()};
  $('pick').style.display='grid';
}
function nextPick(){
  const kind=pickQ.shift();if(!kind){pickOpen=false;$('pick').style.display='none';persist();return}
  if(kind.startsWith('mut:'))return mutPick(+kind.slice(4));
  pickOpen=true;let chosen=[];
  const sp=kind==='perk',cards=sp?[]:(()=>{const a=[];while(a.length<3){const k=randCard();if(!a.includes(k))a.push(k)}return a})(),perks=shuffle(perkPool()).slice(0,sp?3:2);
  const opts=[...cards.map(k=>({k,card:1})),...perks.map(k=>({k}))];
  $('pickT').textContent=sp?'Amélioration spéciale !':'Récompense !';
  $('pickP').textContent=sp?`Vague ${S.wave} : toutes les 5 vagues, choisis 1 amélioration en plus.`:`Vague ${S.wave} repoussée. Garde 2 cartes pour ton deck, ou 1 amélioration (violette).`;
  $('pickL').innerHTML=opts.map((o,i)=>{
    if(o.card){const c=CARDS[o.k];return`<button class="card r-${c.r}" style="--c:${c.col}" data-i="${i}"><span class="cost">${c.cost}</span><span class="top">${c.name}</span>${famTag(o.k)}<span class="d">${cardTxt(o.k)}</span></button>`}
    const pk=PERKS[o.k],g=pk.t==='*',col=g?'#c08cff':CARDS[pk.t].col,who=g?'Tout le château':TOWERS[pk.t]?TOWERS[pk.t].name:CARDS[pk.t].name;
    return`<button class="card perk" style="--c:${col}" data-i="${i}"><span class="cost">+</span><span class="top">${pk.name}</span><span class="d">${pk.d}</span><span class="k">${who}</span></button>`}).join('');pickNav();
  const ok=$('pickOk');ok.disabled=true;ok.textContent='Choisir';
  const valid=()=>chosen.length===2&&chosen.every(i=>opts[i].card)||chosen.length===1&&!opts[chosen[0]].card;
  $('pickL').onclick=e=>{const b=e.target.closest('.card');if(!b)return;const i=+b.dataset.i;
    if(!opts[i].card)chosen=chosen.includes(i)?[]:[i];
    else{chosen=chosen.filter(j=>opts[j].card);chosen=chosen.includes(i)?chosen.filter(j=>j!==i):[...chosen,i].slice(-2)}
    for(const c of $('pickL').children)c.classList.toggle('sel',chosen.includes(+c.dataset.i));
    ok.disabled=!valid();ok.textContent=valid()?(chosen.length===2?'Garder ces 2 cartes':'Prendre cette amélioration'):'Choisir'};
  ok.onclick=()=>{if(!valid())return;
    if(chosen.length===2){for(const i of chosen)discard.push(opts[i].k);while(hand.length<HAND&&(draw.length||discard.length))drawCard();renderHand();toast(`${chosen.map(i=>CARDS[opts[i].k].name).join(' et ')} rejoignent ton deck (${hand.length+draw.length+discard.length} cartes).`)}
    else{const k=opts[chosen[0]].k;act('perk',k);if(!host()&&!has(k))S.perks.push(k)} // l'invité la retient tout de suite, sans attendre l'hôte
    nextPick()};
  $('pick').style.display='grid';
}

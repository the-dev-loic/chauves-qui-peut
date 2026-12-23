
/* ---------- Joueurs ---------- */
const PCOL=[0x241d30,0x3b2c45,0x2c2a3a,0x40384e],PEYE=[0xff2e4d,0xc86bff,0x6dffb0,0xffb52e],PACC=[['tophat','gcape','skull','lantern'],['gcrown','veil','gcape','skull'],['tophat','gcape','lantern'],['gcrown','gcape','skull','lantern']];
const PCSS=['#6b4cff','#ff4f8b','#e09a00','#2fae84'];
let hero=makeCat(PCOL[0],PACC[0],PEYE[0]);at(hero,...[HERO0[0],0,HERO0[1]]);scene.add(hero);
function dressHero(slot){const p=hero.position.clone(),r=hero.rotation.y;scene.remove(hero);hero=makeCat(PCOL[slot],PACC[slot],PEYE[slot]);hero.position.copy(p);hero.rotation.y=r;scene.add(hero)}
const others=new Map();
let yaw=0,camDist=11,pitch=0;

/* ---------- Données ---------- */
const TOWERS={
  griffe:{name:'Arbre à chat',range:7,dmg:12,rate:.65,col:0x8a5cc9,top:3.6},
  siamois:{name:'Tour siamoise',range:12,dmg:38,rate:1.6,col:0x3ad7ff,top:3.6},
  catapulte:{name:'Catapulte à pelotes',range:11,dmg:30,rate:2.2,col:0xff8a3d,top:2.6,splash:2.8},
  gargouille:{name:'Chat gargouille',range:4.8,dmg:15,rate:1.3,col:0xa49cc8,top:3.4},
  fantome:{name:'Chat fantôme',range:5.5,dmg:5,rate:.5,col:0x9fe8ff,top:3,slow:.55}
};
const TRAPS={
  toile:{name:'Toile d\'araignée',r:1.7,charges:6,life:60},
  potion:{name:'Mare de potion',r:2.1,slow:.4,life:40}
};
const KINDS=['classique','lunettes','moine','boss','motard','bebe','papy','culturiste','pdg','ninja','avion','mineur','furtif','gorgone','proviseur','demolisseur','astronome','jetpack','zeppelin','chauvesouris','chauvermoi','sphynx'];
const BIG=new Set(['boss','proviseur','demolisseur','astronome']);
const AIR=new Set(['griffe','siamois']);// seules ces tours touchent ce qui vole
// furtif : visible seulement de près ; mineur : intouchable sous terre
// spécialisation : 'air' = ne vise que ce qui vole, 'ground' = que le sol (T.only pour les tours nées ainsi)
const canHit=(t,e)=>{if(e.under)return false;const fl=ENEMIES[e.kind].fly,sp=t.spec||TOWERS[t.type].only;
  if(sp==='air'&&!fl)return false;if(sp==='ground'&&fl)return false;if(fl&&!AIR.has(t.type)&&sp!=='air')return false;
  return!ENEMIES[e.kind].stealth||Math.hypot(e.g.position.x-t.x,e.g.position.z-t.z)<=4.5};
const ENEMIES={
  classique:{hp:40,speed:3.6,gold:5,shirt:0x3fa9f5,size:1},
  lunettes:{hp:26,speed:5.6,gold:6,shirt:0xff8a3d,size:.9},
  moine:{hp:120,speed:2.3,gold:10,shirt:0x8a5a32,size:1.15},
  boss:{hp:700,speed:1.6,gold:70,shirt:0x2b2b3a,size:1.9},
  motard:{hp:170,speed:4.6,gold:12,shirt:0x26232e,size:1.05},
  bebe:{hp:14,speed:6.2,gold:2,shirt:0x9fd8ff,size:.6},
  papy:{hp:90,speed:1.8,gold:9,shirt:0xc8a878,size:.95,regen:.05},
  culturiste:{hp:220,speed:2.2,gold:16,shirt:0xff3b3b,size:1.3,armor:.6},
  pdg:{hp:110,speed:2.8,gold:14,shirt:0x34344a,size:1.1,split:3},
  ninja:{hp:60,speed:3.6,gold:10,shirt:0x1a1a24,size:.95,dash:1},
  avion:{hp:170,speed:3.4,gold:30,shirt:0xd94f4f,size:1,fly:1},
  mineur:{hp:85,speed:2.6,gold:11,shirt:0x8a6a3a,size:1,dig:1},
  furtif:{hp:70,speed:3.2,gold:12,shirt:0x2a2438,size:.95,stealth:1},
  gorgone:{hp:140,speed:2.3,gold:16,shirt:0x2f6b5a,size:1.05,freeze:1},
  proviseur:{hp:900,speed:1.7,gold:45,shirt:0x6b2d2d,size:1.6,boss2:'down'},
  demolisseur:{hp:1200,speed:1.5,gold:55,shirt:0xe0a020,size:1.75,boss2:'wreck'},
  astronome:{hp:800,speed:1.9,gold:45,shirt:0x2d3a7a,size:1.55,boss2:'meteor'},
  jetpack:{hp:60,speed:5,gold:9,shirt:0x4a90d9,size:.9,fly:1,flyH:4.5},
  zeppelin:{hp:520,speed:1.5,gold:40,shirt:0x9a7ad0,size:1.2,fly:1,flyH:7,drop:5},
  chauvesouris:{hp:40,speed:4.3,gold:6,shirt:0x3a2a4a,size:.85,fly:1,flyH:3.4},
  chauvermoi:{hp:110,speed:2.7,gold:13,shirt:0xe8e4f0,size:1,sos:.4},
  sphynx:{hp:65,speed:4.4,gold:12,shirt:0x2a2438,size:.85,purr:2.5}
};
const KNAME={classique:'le chauve classique',lunettes:'le chauve à lunettes (rapide)',moine:'le moine (costaud)',boss:'le Grand Crâne Lisse',motard:'le motard (rapide et costaud)',
  bebe:'le bébé chauve : minuscule et très rapide',papy:'papy chauve : lent, mais il se soigne tout seul',culturiste:'le culturiste : ses muscles encaissent 40 % des coups',
  pdg:'le PDG chauve : battu, il lâche 3 bébés chauves',ninja:'le ninja chauve : il fonce par à-coups',
  mineur:'le chauve mineur : il creuse un tunnel et ressort bien plus loin sur le chemin',
  furtif:'le chauve furtif : presque invisible, les tours ne le voient que de tout près',
  gorgone:'la gorgone chauve : son regard change les chats en pierre quelques secondes',
  proviseur:'le Proviseur chauve (mini-boss) : il fait redescendre d\'un niveau les chats autour de lui',
  demolisseur:'le Démolisseur chauve (mini-boss) : il rase une tour proche, d\'un grand coup de masse',
  astronome:'l\'Astronome chauve (mini-boss) : il fait tomber des météorites qui assomment les tours',
  jetpack:'le chauve à jetpack : il vole vite, droit vers le donjon',
  zeppelin:'le zeppelin chauve : lent et costaud, abattu il lâche 5 chauves sur le chemin',
  chauvesouris:'la chauve-souris (un vrai chauve, avec des ailes) : arrive en nuée de 3',
  chauvermoi:'le Chauver-moi : drapeau blanc, larmes de crocodile. À mi-vie il hurle « Chauvez-moi ! » et soigne tous les chauves autour de lui',
  sphynx:'le sphynx traître : un chat sans poils passé chez les chauves. En passant, il fait un câlin aux chats, qui ronronnent au lieu de tirer',
  avion:'l\'avion des chauves ! Il survole tout et largue des parachutistes. Seules les tours anti-avion l\'atteignent'};
const CARDS={
  griffe:{name:'Arbre à chat',cost:3,col:'#ff6f91',d:'Socle : boules de poils en rafale. Anti-avion.'},
  siamois:{name:'Tour siamoise',cost:5,col:'#3ad7ff',d:'Socle : longue portée, gros dégâts. Anti-avion.'},
  catapulte:{name:'Catapulte',cost:6,col:'#ff8a3d',d:'Socle : pelotes qui écrasent un groupe.'},
  gargouille:{name:'Chat gargouille',cost:4,col:'#b9b0dc',d:'Socle : cri de pierre sur tout ce qui l\'entoure.'},
  fantome:{name:'Chat fantôme',cost:4,col:'#9fe8ff',d:'Socle : glace et ralentit les chauves proches.'},
  toile:{name:'Toile d\'araignée',cost:2,col:'#e6e0f2',d:'Chemin : colle 6 chauves 1,5 s.'},
  potion:{name:'Mare de potion',cost:3,col:'#7bd35a',d:'Chemin : ralentit tout ce qui passe, 40 s.'},
  pontlevis:{name:'Pont-levis',cost:3,col:'#c08a50',d:'Remonte le pont 6 s : les chauves attendent.'},
  pelote:{name:'Pelote explosive',cost:2,col:'#ffb347',d:'Explose sur le chauve le plus avancé.'},
  lotion:{name:'Lotion capillaire',cost:4,col:'#4fd6a8',d:'Les cheveux repoussent : tous ralentis 5 s.'},
  ronron:{name:'Ronron',cost:1,col:'#ffd23f',d:'Le donjon recoud 3 perruques.'}
};
const DECK=['griffe','griffe','griffe','siamois','siamois','catapulte','catapulte','gargouille','gargouille','fantome','fantome','toile','toile','potion','pontlevis','pelote','pelote','lotion','ronron'];
/* ---------- 20 tours de plus : données (fx = comportement, p = décor) ---------- */
const TOWERS2={
  sorcier:{name:'Chat sorcier',range:8,dmg:18,rate:1.4,col:0x9b5cff,fx:'chain',p:'staff',air:1,cost:5,d:'Éclair qui saute sur 4 chauves.'},
  chaudron:{name:'Chaudron empoisonné',range:7,dmg:9,rate:1.6,col:0x5bd35a,fx:'poison',p:'cauldron',cost:4,d:'Poison : 9 dégâts par seconde pendant 4 s.'},
  archer:{name:'Chat archer',range:10,dmg:16,rate:.9,col:0xc8a24a,fx:'arrow',p:'bow',air:1,cost:3,d:'Flèches précises, touche aussi les avions.'},
  ninja:{name:'Chat ninja',range:7.5,dmg:10,rate:.8,col:0x3b3b55,fx:'multi',p:'shuriken',cost:4,d:'Lance 3 shurikens sur 3 chauves.'},
  vampire:{name:'Chat vampire',range:6.5,dmg:14,rate:1,col:0xb3123a,fx:'vamp',p:'coffin',cost:5,d:'Chaque morsure rapporte 1 or.'},
  orgue:{name:'Orgue hanté',range:5,dmg:8,rate:2.6,col:0x7a6a9a,fx:'stun',p:'organ',cost:5,d:'Accord lugubre : fige les chauves autour 0,8 s.'},
  canon:{name:'Canon à croquettes',range:12,dmg:55,rate:3,col:0x4a4a58,fx:'cannon',p:'cannon',splash:3.6,cost:7,d:'Énorme explosion de croquettes.'},
  givre:{name:'Chat givré',range:8,dmg:12,rate:1.1,col:0x8fe3ff,fx:'frost',p:'crystal',cost:4,d:'Ralentit, et 1 fois sur 4 gèle 1,2 s.'},
  citrouille:{name:'Citrouille explosive',range:9,dmg:24,rate:2.4,col:0xff7a1a,fx:'pumpkin',p:'pumpkin',splash:2.6,cost:5,d:'Citrouilles qui explosent et enflamment.'},
  banque:{name:'Banque à croquettes',range:2,dmg:0,rate:99,col:0xffd23f,fx:'bank',p:'chest',cost:4,d:'+8 or toutes les 10 s pendant les vagues. Amélioration : vitesse ou or.'},
  chef:{name:'Chat chef d\'orchestre',range:6,dmg:0,rate:99,col:0xf5f0ff,fx:'buff',p:'baton',cost:5,d:'Ne tire pas : tours proches +30 % de dégâts.'},
  souffleur:{name:'Chat souffleur',range:5.5,dmg:6,rate:2.2,col:0x7fc8ff,fx:'knock',p:'horn',cost:4,d:'Repousse les chauves en arrière sur leur chemin, plus loin à chaque niveau.'},
  corbeaux:{name:'Nid de corbeaux',range:11,dmg:14,rate:.7,col:0x2a2433,fx:'crow',p:'nest',air:1,cost:4,d:'De vrais corbeaux tournent dans sa zone et piquent sur les chauves. Triple dégâts sur ce qui vole.'},
  fusee:{name:'Lance-fusées',range:13,dmg:40,rate:2.6,col:0xe84a4a,fx:'rocket',p:'rocket',air:1,splash:2.6,cost:6,d:'Fusées à tête chercheuse, explosent en groupe.'},
  squelette:{name:'Chat squelette',range:10,dmg:22,rate:1.5,col:0xeeeadf,fx:'pierce',p:'bones',cost:5,d:'Lance un os qui traverse toute une file.'},
  epouvantail:{name:'Épouvantail',range:6,dmg:0,rate:99,col:0xb58a4a,fx:'scare',p:'scarecrow',slow:.45,cost:4,d:'Ne tire pas : les chauves autour ralentissent fort.'},
  bourreau:{name:'Chat bourreau',range:5.5,dmg:30,rate:1.8,col:0x2b1d2e,fx:'exec',p:'axe',cost:6,d:'Achève d\'un coup un chauve sous 25 % de vie.'},
  sniper:{name:'Chat tireur d\'élite',range:20,dmg:95,rate:3.2,col:0x5a7a4a,fx:'snipe',p:'rifle',air:1,cost:6,d:'Portée immense, un tir très puissant.'},
  mitrailleur:{name:'Chat mitrailleur',range:7,dmg:4,rate:.16,col:0x9a9aa8,fx:'gatling',p:'gatling',air:1,cost:5,d:'Une pluie de boules de poils.'},
  follet:{name:'Feu follet',range:5,dmg:0,rate:1,col:0x6dffb0,fx:'wisp',p:'wisps',cost:4,d:'Brûle tous les chauves autour.'},
  metronome:{name:'Chat métronome',range:6,dmg:0,rate:99,col:0xd9a441,fx:'tempo',p:'organ',cost:4,d:'Ne tire pas : les tours proches tirent 25 % plus vite.'},
  vigie:{name:'Chat vigie',range:6,dmg:0,rate:99,col:0x6ac1b8,fx:'scope',p:'rifle',cost:4,d:'Ne tire pas : les tours proches voient 25 % plus loin.'},
  mentor:{name:'Vieux chat mentor',range:6,dmg:0,rate:99,col:0xb98cff,fx:'mentor',p:'staff',cost:5,d:'Ne tire pas : les tours de soutien proches sont 50 % plus efficaces.'},
  gardien:{name:'Chat gardien',range:6,dmg:0,rate:99,col:0xe6e6f0,fx:'guard',p:'crystal',cost:5,d:'Ne tire pas : protège les tours proches des pouvoirs des mini-boss.'},
  reacteur:{name:'Chat à réacteur',range:10,dmg:24,rate:.8,col:0x5ab0ff,fx:'jet',p:'jetpack',air:1,only:'air',cost:4,d:'Vole sur son jetpack : ne vise que ce qui vole, mais très vite.'},
  montgolfichat:{name:'Montgolfichat',range:12,dmg:34,rate:2,col:0xff9a3d,fx:'flak',p:'balloon',air:1,only:'air',splash:3.2,cost:5,d:'Obus qui explosent en l\'air : dégâts de zone sur tout ce qui vole.'},
  erudit:{name:'Chat érudit',range:6,dmg:0,rate:99,col:0x8a6a3a,fx:'study',p:'baton',cost:4,d:'Ne tire pas : les tours proches gagnent 60 % d\'XP en plus.'}
};
for(const[k,T]of Object.entries(TOWERS2)){TOWERS[k]={top:3.6,...T};CARDS[k]={name:T.name,cost:T.cost,col:'#'+T.col.toString(16).padStart(6,'0'),d:'Socle : '+T.d+(T.air?' Anti-avion.':'')};if(T.air)AIR.add(k);DECK.push(k)}
/* ---------- Rareté des cartes : commune, rare, épique, légendaire ---------- */
const RAR={c:{name:'Commune',col:'#c9c3d6',w:60},r:{name:'Rare',col:'#3ad7ff',w:27},e:{name:'Épique',col:'#b26bff',w:10},l:{name:'Légendaire',col:'#ffb000',w:3}};
const RARITY={rare:'siamois catapulte potion pontlevis ninja givre vampire corbeaux follet squelette chef metronome vigie erudit reacteur',
  epic:'lotion sorcier orgue citrouille fusee bourreau mitrailleur banque mentor gardien montgolfichat',legend:'canon sniper'};
for(const k in CARDS)CARDS[k].r='c';
for(const[r,ks]of[['r',RARITY.rare],['e',RARITY.epic],['l',RARITY.legend]])for(const k of ks.split(' '))CARDS[k].r=r;
// carte au hasard, pondérée par la rareté
function randCard(){const ks=Object.keys(CARDS),tot=ks.reduce((a,k)=>a+RAR[CARDS[k].r].w,0);let x=Math.random()*tot;for(const k of ks){x-=RAR[CARDS[k].r].w;if(x<=0)return k}return ks[0]}
const BUY_COST=100;
// donne une carte au joueur : en main si possible, sinon dans la pioche
function gainCard(k,why){const inH=hand.length<HAND;if(inH)hand.push(k);else discard.push(k);renderHand();toast(`${why} : « ${CARDS[k].name} » (${RAR[CARDS[k].r].name})${inH?'':' dans ta pioche, ta main est pleine'}.`)}
const SENDS=[
  {k:'bebe',n:5,cost:12,inc:1,label:'5 bébés'},
  {k:'classique',n:3,cost:15,inc:1,label:'3 classiques'},
  {k:'lunettes',n:3,cost:24,inc:1,label:'3 à lunettes'},
  {k:'moine',n:2,cost:36,inc:2,label:'2 moines'},
  {k:'ninja',n:2,cost:30,inc:2,label:'2 ninjas'},
  {k:'motard',n:1,cost:45,inc:3,label:'1 motard'},
  {k:'culturiste',n:1,cost:50,inc:3,label:'1 culturiste'},
  {k:'pdg',n:1,cost:55,inc:4,label:'1 PDG'},
  {k:'mineur',n:2,cost:34,inc:2,label:'2 mineurs'},
  {k:'furtif',n:2,cost:38,inc:2,label:'2 furtifs'},
  {k:'gorgone',n:1,cost:42,inc:3,label:'1 gorgone'},
  {k:'avion',n:1,cost:80,inc:5,label:'1 avion'},
  {k:'boss',n:1,cost:240,inc:12,label:'Grand Crâne'}
];
const HAND=5,EMAX=10;
// option « Deck à construire »
const OPT={deck:false,hard:false};
const START_DECK=['griffe','gargouille','toile'];const PICK_EVERY=3;
const PERKS={
  double:{t:'griffe',name:'Griffes doubles',d:'Les arbres à chat lancent 2 boules de poils à la fois.'},
  colle:{t:'griffe',name:'Poils collants',d:'Chaque boule de poils ralentit le chauve 1,5 s.'},
  percant:{t:'siamois',name:'Laser perçant',d:'Le laser siamois touche aussi le chauve suivant.'},
  lynx:{t:'siamois',name:'Œil de lynx',d:'Tours siamoises : +5 de portée.'},
  feu:{t:'catapulte',name:'Pelotes en feu',d:'Les pelotes enflamment les chauves : 8 dégâts par seconde pendant 3 s.'},
  ressort:{t:'catapulte',name:'Ressort tendu',d:'Les chatapultes tirent 40 % plus vite.'},
  petrif:{t:'gargouille',name:'Cri pétrifiant',d:'Le cri des gargouchats fige les chauves 0,7 s.'},
  ailes:{t:'gargouille',name:'Ailes de pierre',d:'Gargouchats : +2 de portée et +50 % de dégâts.'},
  glace:{t:'fantome',name:'Froid glacial',d:'Les chats fantômes ralentissent beaucoup plus.'},
  hantise:{t:'fantome',name:'Hantise',d:'Un chauve dans l\'aura d\'un fantôme prend +30 % de dégâts de toutes les tours.'},
  toiles:{t:'toile',name:'Toiles géantes',d:'Les nouvelles toiles sont plus grandes et collent 12 chauves.'},
  orage:{t:'sorcier',name:'Orage',d:'L\'éclair du sorcier saute sur 6 chauves au lieu de 4.'},
  contagion:{t:'chaudron',name:'Contagion',d:'Le poison éclabousse les chauves voisins.'},
  enflammees:{t:'archer',name:'Flèches enflammées',d:'Les flèches mettent le feu aux chauves.'},
  festin:{t:'vampire',name:'Festin',d:'Chaque morsure rapporte 3 or au lieu de 1.'},
  rebond:{t:'canon',name:'Grosses croquettes',d:'L\'explosion du canon est bien plus large.'},
  blizzard:{t:'givre',name:'Blizzard',d:'Le chat givré gèle 1 fois sur 2.'},
  interets:{t:'banque',name:'Intérêts',d:'Chaque banque rapporte aussi 5 % de ton or (max 40) à chaque vague repoussée.'},
  symphonie:{t:'chef',name:'Symphonie',d:'Le chef d\'orchestre donne +50 % de dégâts au lieu de +30 %.'},
  tornade:{t:'souffleur',name:'Tornade',d:'Le souffleur repousse 2 fois plus loin.'},
  guillotine:{t:'bourreau',name:'Guillotine',d:'Le bourreau achève sous 40 % de vie.'},
  perforant:{t:'sniper',name:'Balle perforante',d:'Le tir d\'élite touche aussi 2 chauves derrière.'},
  surchauffe:{t:'mitrailleur',name:'Long canon',d:'Mitrailleurs : +3 de portée.'},
  effroi:{t:'epouvantail',name:'Effroi',d:'Un chauve près d\'un épouvantail prend +30 % de dégâts.'},
  bleues:{t:'follet',name:'Flammes bleues',d:'Les brûlures des feux follets durent 2 fois plus.'},
  butin:{t:'*',name:'Butin',d:'Chaque chauve battu rapporte 2 or de plus.'},
  elan:{t:'*',name:'Élan',d:'L\'énergie se recharge 30 % plus vite pendant les vagues.'},
  remparts:{t:'*',name:'Remparts',d:'Le donjon gagne tout de suite 6 perruques.'}
};
const has=k=>(S.perks||[]).includes(k);
// effets permanents d'une amélioration sur une tour (une seule fois par tour)
// chaque amélioration change l'allure des tours qu'elle touche
const PVIS={double:['claws',0xffffff],colle:['goo',0x7bd35a],percant:['gem',0xc86bff],lynx:['eye',0xffd23f],feu:['flame',0xff7a1a],ressort:['spring',0xc9c9d6],petrif:['rocks',0x8a84a0],ailes:['wings',0x5e5578],
  glace:['ice',0x9fe8ff],hantise:['skulls',0xeeeadf],toiles:['web',0xe6e0f2],orage:['cloud',0x3a3a55],contagion:['goo',0x5bd35a],enflammees:['flame',0xff7a1a],festin:['gold',0xffd23f],rebond:['gem',0xff8a3d],
  blizzard:['ice',0xdff6ff],interets:['gold',0xffd23f],symphonie:['notes',0x15111d],tornade:['swirl',0xdff6ff],guillotine:['blade',0xb0b8c8],perforant:['eye',0xff3b3b],surchauffe:['flame',0xff3b3b],effroi:['skulls',0xeeeadf],bleues:['flame',0x4fa8ff]};
function perkVis(t,k){
  const v=PVIS[k];if(!v)return;const[ty,c]=v,T=TOWERS[t.type],top=T.top,g=new THREE.Group();g.userData.spin=ty==='gem'||ty==='swirl'||ty==='notes'||ty==='cloud';
  const A=(m,x,y,z)=>{g.add(at(m,x,y,z));return m};
  if(ty==='flame')for(const s of[-1,1]){A(flat(G(THREE.ConeGeometry,.2,.6,8),c),s*.75,top-.4,0);A(flat(G(THREE.ConeGeometry,.1,.35,8),0xffe07a),s*.75,top-.45,0)}
  else if(ty==='ice')for(let i=0;i<4;i++){const m=toon(G(THREE.OctahedronGeometry,.28),c,.03);m.scale.y=2;A(m,Math.sin(i*1.57+.8)*.95,.45,Math.cos(i*1.57+.8)*.95)}
  else if(ty==='gem'){const m=toon(G(THREE.OctahedronGeometry,.3),c,.03);m.scale.y=1.5;A(m,0,top+1.6,0)}
  else if(ty==='eye'){A(toon(sph(.26,12,10),0xffffff,.03),0,top-.9,.45);A(flat(sph(.12,10,8),c),0,top-.9,.66);A(flat(sph(.05,8,6),C.ink),0,top-.9,.75)}
  else if(ty==='spring'){for(let i=0;i<4;i++){const m=toon(G(THREE.TorusGeometry,.45,.05,6,18),c,.02);m.rotation.x=Math.PI/2;A(m,0,.6+i*.18,0)}}
  else if(ty==='rocks')for(let i=0;i<5;i++)A(toon(G(THREE.DodecahedronGeometry,.22),c,.03),Math.sin(i*1.26)*1,.2,Math.cos(i*1.26)*1);
  else if(ty==='wings')for(const s of[-1,1]){const w=toon(G(THREE.ConeGeometry,.5,1.6,3),c,.03);w.rotation.z=s*1.2;A(w,s*1.05,top-.6,-.2)}
  else if(ty==='skulls')for(let i=0;i<3;i++){const a=i*2.1;A(toon(sph(.17,10,8),c,.02),Math.sin(a)*1,.3,Math.cos(a)*1);for(const s of[-1,1])A(flat(sph(.04,6,4),C.ink),Math.sin(a)*1.13+s*.06*Math.cos(a),.33,Math.cos(a)*1.13-s*.06*Math.sin(a))}
  else if(ty==='web'){const m=flat(G(THREE.TorusGeometry,.9,.02,4,8),c);m.rotation.x=Math.PI/2;A(m,0,.3,0)}
  else if(ty==='cloud'){for(let i=0;i<4;i++)A(toon(sph(.3,10,8),c,.03),Math.sin(i*1.57)*.35,top+1.7,Math.cos(i*1.57)*.35);A(flat(G(THREE.ConeGeometry,.08,.5,4),C.yl),0,top+1.25,0).rotation.x=Math.PI}
  else if(ty==='goo')for(let i=0;i<5;i++){const m=toon(sph(.16,8,6),c,.02);m.scale.y=1.4;A(m,Math.sin(i*1.26)*.55,top-.15-i%2*.25,Math.cos(i*1.26)*.55)}
  else if(ty==='gold')for(let i=0;i<6;i++)A(flat(cyl(.14,.14,.05,10),c),Math.sin(i)*.9,.08+i%3*.06,Math.cos(i)*.9);
  else if(ty==='notes')for(let i=0;i<3;i++){A(toon(sph(.1,8,6),c,.02),Math.sin(i*2.1)*.8,top+1.2+i*.2,Math.cos(i*2.1)*.8);A(flat(cyl(.015,.015,.35,4),c),Math.sin(i*2.1)*.8+.09,top+1.37+i*.2,Math.cos(i*2.1)*.8)}
  else if(ty==='swirl'){for(let i=0;i<3;i++){const m=flat(G(THREE.TorusGeometry,.5+i*.25,.03,4,24,4.5),c);m.rotation.x=Math.PI/2;A(m,0,top+.6+i*.4,0)}}
  else if(ty==='blade'){A(toon(box(.9,.5,.06),c,.03),0,top+1.3,0);A(toon(box(.08,.9,.08),0x5a3d2b,.02),0,top+.85,0)}
  else if(ty==='claws')for(let i=0;i<3;i++){const m=toon(G(THREE.ConeGeometry,.07,.4,6),c,.02);m.rotation.z=-.4;A(m,.75,top-.5+i*.18,-.1+i*.1)}
  g.add(at(flat(G(THREE.TorusGeometry,1.25,.05,6,30),c),0,.3,0).rotateX(Math.PI/2));
  t.g.add(g);(t.vis=t.vis||[]).push(g);burst(t.x,2.5,t.z,c,12);
}
function perkTower(t){
  t.pk=t.pk||{};
  for(const k of S.perks||[])if(PERKS[k]&&PERKS[k].t===t.type&&!(t.pv||(t.pv={}))[k]){t.pv[k]=1;perkVis(t,k)}const once=(k,f)=>{if(has(k)&&!t.pk[k]){t.pk[k]=1;f()}};
  if(t.type==='siamois')once('lynx',()=>{t.range+=5;t.ring.scale.setScalar(t.range)});
  if(t.type==='catapulte')once('ressort',()=>{t.rate*=.6});
  if(t.type==='gargouille')once('ailes',()=>{t.range+=2;t.dmg*=1.5;t.ring.scale.setScalar(t.range)});
  if(t.type==='fantome')once('glace',()=>{t.slowF=Math.max(.15,t.slowF-.25)});
  if(t.type==='mitrailleur')once('surchauffe',()=>{t.range+=3;t.ring.scale.setScalar(t.range)});
}

let S={wave:0,gold:40,lives:20,income:0,towers:[],perks:[]};
let energy=6,hand=[],draw=[],discard=[],sel=-1;
const towers=[],enemies=[],byId=new Map(),shots=[],fx=[],traps=[];
let spawnQueue=[],spawnT=0,waveActive=false,running=false,eid=0,tid=0,trid=0;

/* ---------- Aperçu de pose ---------- */
const ringGeo=new THREE.RingGeometry(.97,1,72);
const ghost=new THREE.Group();scene.add(ghost);
const ghostRing=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:C.wh,transparent:true,opacity:.8,depthWrite:false}));ghostRing.rotation.x=-Math.PI/2;ghostRing.position.y=.06;ghost.add(ghostRing);
const ghostFill=new THREE.Mesh(blobGeo,new THREE.MeshBasicMaterial({color:C.wh,transparent:true,opacity:.12,depthWrite:false}));ghostFill.rotation.x=-Math.PI/2;ghostFill.position.y=.05;ghost.add(ghostFill);
ghost.visible=false;
// l'aperçu montre la vraie tour, en transparence (rouge si on ne peut pas la poser là)
const ghostBad=new THREE.MeshToonMaterial({color:0xff3b3b,gradientMap,transparent:true,opacity:.6}),ghostM={};
function ghostModel(type){
  if(ghostM[type])return ghostM[type];
  const m=towerModel(type,1).g,mats=new Map();m.userData.ok=true;ghost.add(m);
  m.traverse(o=>{if(!o.isMesh)return;if(o.material.isShaderMaterial){o.visible=false;return}
    let n=mats.get(o.material);if(!n){n=o.material.clone();n.transparent=true;n.opacity=Math.min(n.opacity,.72);mats.set(o.material,n)}o.userData.mat=o.material=n});
  return ghostM[type]=m}
function showGhost(type,ok){
  const m=ghostModel(type);for(const k in ghostM)ghostM[k].visible=k===type;
  if(m.userData.ok!==ok){m.userData.ok=ok;m.traverse(o=>{if(o.userData.mat)o.material=ok?o.userData.mat:ghostBad})}}
// souffleur visé : des chevrons sur les chemins montrent dans quel sens il repousse
const chev=[];{const s=new THREE.Shape();s.moveTo(-.55,-.35);s.lineTo(0,.2);s.lineTo(.55,-.35);s.lineTo(.55,0);s.lineTo(0,.55);s.lineTo(-.55,0);
  const g=new THREE.ShapeGeometry(s);g.rotateX(Math.PI/2);const mt=new THREE.MeshBasicMaterial({color:0xd6f4ff,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide});
  for(let i=0;i<26;i++){const m=new THREE.Mesh(g,mt);m.scale.setScalar(1.3);m.visible=false;scene.add(m);chev.push(m)}}
function showChev(on,x,z,r,now){let n=0;
  if(on)PATHS.forEach((P,b)=>{for(let d=2-(now*.003)%2;d<P.len&&n<chev.length;d+=2){const q=pathAt(P,d);if(Math.hypot(q.x-x,q.z-z)>r||chev.slice(0,n).some(m=>m.userData.b!==b&&Math.hypot(m.position.x-q.x,m.position.z-q.z)<1.2))continue;
    const m=chev[n++];m.userData.b=b;m.visible=true;m.position.set(q.x,.14,q.z);m.rotation.y=Math.atan2(-q.dx,-q.dz)}});
  for(;n<chev.length;n++)chev[n].visible=false}
const trapGhost=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:C.gr,transparent:true,opacity:.9,depthWrite:false}));trapGhost.rotation.x=-Math.PI/2;trapGhost.position.y=.12;trapGhost.visible=false;scene.add(trapGhost);
// flèche du tutoriel
const arrow=new THREE.Group();{const a=toon(new THREE.ConeGeometry(.5,.9,14),C.yl,.06);a.rotation.x=Math.PI;arrow.add(a);arrow.add(at(toon(cyl(.2,.2,.8,12),C.yl,.06),0,.8,0))}
arrow.visible=false;scene.add(arrow);

/* ---------- Réseau : coop (hôte unique) ou duel (chacun son château) ---------- */
const NET={ws:null,id:0,slot:0,isHost:true,online:false,peers:[],mode:'solo'};
const D={vue:'',stats:{},tours:{},perdant:'',side:0,ready:false,oppReady:false,oppClear:true,timer:30,over:false,opp:{l:50,w:0,n:0,inc:0},statT:0};
// sur le portfolio : comptes, salon et relais communs du site (window.EnLigne), au lieu de serveur/
const PORTF=location.pathname.startsWith('/jeux/chauves-qui-peut/');
const CAN_NET=PORTF||/^https?:$/.test(location.protocol)&&!/claude|github\.io/.test(location.host);
const send=m=>{if(partie)envoyerPartie(m);else if(NET.online&&NET.ws.readyState===1)NET.ws.send(JSON.stringify(m))};
const host=()=>NET.isHost;
const duel=()=>NET.mode==='duel';
function updateNet(){
  $('sNet').textContent=NET.mode==='solo'?'solo':duel()?'1 contre 1':!NET.online?'coop (hors ligne)':`coop ${host()?'hôte':'invité'} · ${NET.peers.length} j.`;
  $('sNet').style.color=PCSS[NET.slot];document.body.classList.toggle('net',NET.mode!=='solo');
}
let lanUrl='';
function connectNet(room){
  if(!CAN_NET||NET.ws)return false;
  let ws;try{ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/?room=${room}`)}catch{return false}
  NET.ws=ws;
  ws.onopen=()=>{NET.online=true;updateNet()};
  ws.onclose=()=>{const was=NET.online;NET.online=false;NET.ws=null;NET.peers=[];for(const id of[...others.keys()])dropOther(id);
    if(!running){$('modeInfo').textContent='Impossible de joindre le serveur du jeu. Lance-le avec lancer.bat.';NET.mode='solo';return}
    if(duel()){if(!D.over)endDuel(false,'Connexion au serveur perdue.');return}
    if(was&&!host()){becomeHost();toast('Connexion à l\'hôte perdue : vous continuez en solo.')}updateNet()};
  ws.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch{return}onNet(m)};
  return true;
}
/* ---------- Parties en ligne du portfolio (joueurs connectés, réseaux différents) ---------- */
const enLigne=PORTF?new Promise((ok,non)=>{const s=document.createElement('script');s.src='/jeux/_lib/en-ligne.js';s.onload=()=>ok(window.EnLigne);s.onerror=non;document.head.appendChild(s)}):null;
if(enLigne)enLigne.catch(()=>{});
const MODE_NET={coop:'Coop',duel:'1 contre 1'};
let partie=null,partieOuvre=false,netPause=false;
const noms=new Map(); // pseudo -> numéro (1 à 4 : couleur du chat), donné par l'hôte
const PERTE=new Set(['pos','snap','dstat']); // envoyés sans cesse : une perte est sans effet
const regarde=()=>!!partie&&partie.spectateur; // on regarde un duel sans y jouer
const public_=()=>partie&&!partie.spectateur&&duel()?partie.attente:[]; // ceux qui regardent mon duel
function envoyerPartie(m){if(regarde())return;const o={volatil:PERTE.has(m.t)};if(m.to==='host')o.a=partie.hote;try{partie.envoyer(m,o)}catch(e){console.warn(e)}}
// tout vient d'autres joueurs : on ne garde que les messages permis à leur auteur et bien formés
const DE_HOTE=new Set(['snap','towers','toast','fx','pause','speed','gameover']),DE_TOUS=new Set(['pos','act','buy']),DE_DUEL=new Set(['dready','dclear','dwave','dsend','dstat','dlost','pause']),DE_VUE=new Set(['pos','snap','towers']);
const num=(...v)=>v.every(Number.isFinite),cle=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const padOk=p=>Array.isArray(p)?p.length===2&&num(...p):Number.isInteger(p)&&p>=0&&p<PADS.length;
function messageOk(m,deHote){
  if(duel()){if(!DE_DUEL.has(m.t)&&!(regarde()&&DE_VUE.has(m.t)))return false}
  else if(!(DE_TOUS.has(m.t)||deHote&&DE_HOTE.has(m.t)))return false;
  switch(m.t){
    case 'pos':return num(m.x,m.z,m.r)&&Math.abs(m.x)<200&&Math.abs(m.z)<200;
    case 'act':return(m.k===undefined||cle(CARDS,m.k)||cle(PERKS,m.k))&&(m.p===undefined||padOk(m.p));
    case 'fx':return num(m.x,m.z);
    case 'dwave':return Number.isInteger(m.w)&&m.w===S.wave+1;
    case 'dsend':return Number.isInteger(m.k)&&m.k>=0&&m.k<SENDS.length;
    case 'dstat':return num(m.l,m.w,m.n,m.inc);
    case 'snap':if(!num(m.w,m.g,m.l)||!Array.isArray(m.e))return false;
      m.e=m.e.filter(e=>Array.isArray(e)&&e.length===10&&num(...e)&&KINDS[e[1]]);return true;
    case 'towers':if(!Array.isArray(m.l)||!Array.isArray(m.tr))return false;
      m.l=m.l.filter(t=>Array.isArray(t)&&num(t[0],t[5])&&cle(TOWERS,t[1])&&padOk(t[2])&&t[3]>=1&&t[3]<=500&&(!t[4]||cle(MUTS,t[4])));
      m.tr=m.tr.filter(t=>Array.isArray(t)&&num(t[0],t[2],t[3])&&cle(TRAPS,t[1]));
      if(Array.isArray(m.pk))m.pk=m.pk.filter(k=>cle(PERKS,k));if(!Array.isArray(m.sn))m.sn=[];return true;
  }
  return true;
}
// pause automatique : joueur coupé, ou onglet caché (le navigateur y arrête le jeu)
function pauseNet(on,diffuser){
  if(!running||D.over)return;
  if(on&&!paused){netPause=true;setPause(true,diffuser)}else if(!on&&netPause){netPause=false;setPause(false,diffuser)}}
document.addEventListener('visibilitychange',()=>{if(partie&&host())pauseNet(document.hidden,true)});
async function connectPartie(room){
  if(partieOuvre||partie)return;partieOuvre=true;$('modeInfo').textContent='';
  let p=null;
  try{const E=await enLigne,d=room==='duel';
    p=await E.ouvrir({jeu:'chauves-qui-peut',nom:'Chauves qui peut',mode:MODE_NET[room],min:d?2:1,max:d?2:4,libre:!d,public:d?6:0,options:()=>({hard:OPT.hard})})}
  catch{$('modeInfo').textContent='Le jeu en ligne ne répond pas. Recharge la page.'}
  partieOuvre=false;if(location.search)history.replaceState(null,'',location.pathname);
  if(p)lancerPartie(p);
}
function lancerPartie(p){
  partie=p;NET.online=true;const d=p.mode===MODE_NET.duel;NET.mode=d?'duel':'coop';OPT.hard=!d&&!!(p.options&&p.options.hard);
  const pairs=()=>onNet({t:'peers',ids:p.joueurs.map(j=>noms.get(j)).filter(Boolean)});
  const entrer=()=>{NET.id=noms.get(p.moi);onNet({t:'welcome',id:NET.id,host:p.jeSuisHote,room:NET.mode})};
  // l'hôte donne le plus petit numéro libre à chaque arrivant et envoie la table à tous
  const numeroter=()=>{for(const j of p.joueurs)if(!noms.has(j)){const pris=new Set(noms.values());let n=1;while(pris.has(n))n++;noms.set(j,n)}p.envoyer({t:'ids',l:[...noms]});if(!NET.id)entrer()};
  let passe=0; // messages de la manche déjà joués avant notre arrivée
  const manche=()=>{noms.clear();p.joueurs.forEach((j,i)=>noms.set(j,i+1));passe=p.passe||0;
    if(regarde()){regarder();return}
    entrer();pairs();D.nom=p.joueurs.find(j=>j!==p.moi)||'Adversaire';onNet({t:'duelgo',side:p.joueurs.indexOf(p.moi)});
    if(p.enCours)endDuel(false,'Tu as quitté cette manche. Tu peux jouer la suivante.');else montrer()};
  if(d)manche();else if(!p.enCours){p.joueurs.forEach((j,i)=>noms.set(j,i+1));entrer();pairs()}
  {const inv=$('invite'),b=document.createElement('button');b.className='btn cpy';b.type='button';b.textContent='Copier le lien';
    b.addEventListener('click',e=>{e.stopPropagation();copyTxt(`${location.origin}${location.pathname}?salon=${p.code}`,b)});
    inv.replaceChildren(`Inviter : code ${p.code} `,b);inv.style.display='block'}
  let vus='';
  p.sur('relance',()=>{if(!d)return;viderChateau();manche()})
   .sur('public',l=>{if(!d)return;majFin();const v=l.join();if(v!==vus){for(const j of l)if(!vus.split(',').includes(j))toast(`${j} regarde le duel.`);vus=v;montrer()}})
   .sur('arrivee',()=>{if(d)majFin();if(!d&&p.jeSuisHote){numeroter();pairs();if(TS>1)send({t:'speed',v:TS});if(paused)send({t:'pause',on:1})}})
   .sur('depart',j=>{noms.delete(j);if(!d)toast(`${j} a quitté la partie.`);else pauseNet(false,false);if(d&&regarde()&&!D.over)endDuel(false,`${j} a quitté la partie.`);pairs();majFin()})
   .sur('hote',()=>{if(d)majFin();if(d||!p.jeSuisHote)return;if(NET.id&&!NET.isHost)onNet({t:'promote'});numeroter();pauseNet(false,true);if(paused)setPause(false);pairs()})
   .sur('absent',j=>{if(d)pauseNet(true,false);if(d||j===p.hote)toast(`${j} a perdu la connexion : on l'attend une minute.`)})
   .sur('retour',()=>{if(d)pauseNet(false,false)})
   .sur('coupure',()=>{if(host())pauseNet(true,false)})
   .sur('reprise',()=>{if(host())pauseNet(false,false)})
   .sur('fin',why=>{const vu=regarde();partie=null;NET.online=false;NET.peers=[];$('invite').style.display='none';for(const id of[...others.keys()])dropOther(id);
     if(d){if(!D.over)endDuel(false,why);if(vu)$('endT').textContent='Partie terminée';majFin();return}
     if(D.over)return;if(!host())becomeHost();netPause=false;setPause(false,false);updateNet();toast(`${why} Tu continues en solo.`)})
   .sur('message',(m,de,volatil)=>{const rejeu=d&&!volatil&&passe>0;if(rejeu)passe--;
     if(!m||typeof m!=='object'||typeof m.t!=='string')return;
     if(m.t==='ids'){if(d||de!==p.hote||p.jeSuisHote||!Array.isArray(m.l))return;
       noms.clear();for(const x of m.l)if(Array.isArray(x)&&typeof x[0]==='string'&&Number.isInteger(x[1])&&x[1]>0)noms.set(x[0],x[1]);
       if(!NET.id&&noms.has(p.moi))entrer();pairs();return}
     const from=noms.get(de);if(!from||!NET.id||!messageOk(m,de===p.hote))return;
     m.from=from;m.nom=de;m.rejeu=rejeu;onNet(m)});
}
function onNet(m){
  switch(m.t){
    case 'welcome':NET.id=m.id;NET.mode=m.room;NET.slot=(m.id-1)%4;
      if(m.room==='duel'){NET.isHost=true;$('modeInfo').innerHTML=`En attente d'un adversaire… Il ouvre <b>${esc(lanUrl||location.host)}</b> et choisit « 1 contre 1 ».`}
      else{NET.isHost=m.host;dressHero(NET.slot);begin()}
      updateNet();break;
    case 'full':$('modeInfo').textContent=m.room==='duel'?'Un duel est déjà en cours sur ce PC.':'La partie coop est pleine (4 joueurs).';NET.mode='solo';break;
    case 'peers':NET.peers=m.ids;
      if(duel()){if(!regarde()&&running&&!D.over&&m.ids.length<2)endDuel(true,'Ton adversaire a quitté la partie.');break}
      for(const id of[...others.keys()])if(!m.ids.includes(id))dropOther(id);if(host())sendTowers();updateNet();break;
    case 'promote':becomeHost();toast('L\'hôte est parti : vous prenez le relais.');break;
    case 'pos':{if(duel()&&m.nom!==D.vue)break;let o=others.get(m.from);
      if(!o){const sl=(m.from-1)%4;o={g:makeCat(PCOL[sl],PACC[sl],PEYE[sl]),tx:m.x,tz:m.z,tr:m.r};at(o.g,m.x,0,m.z);scene.add(o.g);others.set(m.from,o);if(!duel())toast(m.nom?`${m.nom} rejoint la défense !`:'Un chat de plus rejoint la défense !')}
      o.tx=m.x;o.tz=m.z;o.tr=m.r;break;}
    case 'act':if(host()&&!duel())doAct(m.a,m.k,m.p,m.id);break;
    case 'snap':if(!host()&&(!duel()||m.nom===D.vue))applySnap(m);break;
    case 'towers':if(duel()){D.tours[m.nom]=m;if(m.nom!==D.vue)break}
      if(!host()){for(const k of m.sn||[])seenK.add(k);if(Array.isArray(m.pk)){S.perks=m.pk.filter(k=>PERKS[k]);towers.forEach(perkTower)}syncTowers(m.l,m.tr||[])}break;
    case 'toast':toast(m.s);break;
    case 'buy':if(host()&&!duel()&&S.gold>=BUY_COST)S.gold-=BUY_COST;break;
    case 'pause':if(NET.mode==='coop'&&host())break;setPause(!!m.on,false);break;
    case 'speed':if(NET.mode==='coop'&&!host()&&!duel())setSpeed(m.v>=1&&m.v<=3?m.v|0:1);break;
    case 'gameover':if(!host())endDuel(false,String(m.s||''));break;
    case 'fx':if(m.k==='pelote'){ringFx(m.x,m.z,4.5,C.or);burst(m.x,1,m.z,C.or,24)}break;
    // duel
    case 'duelgo':D.side=m.side;NET.slot=m.side?1:0;dressHero(NET.slot);startDuel();break;
    case 'dready':D.oppReady=true;break;
    case 'dclear':D.oppClear=true;break;
    case 'dwave':if(duel()&&D.side===1)launchDuelWave(m.w);break;
    case 'dsend':{const s=SENDS[m.k];if(regarde()){if(!m.rejeu)toast(`${m.nom} envoie ${s.label} !`);break}if(!s||!running||D.over)break;for(let i=0;i<s.n;i++)spawnQueue.push({k:s.k,b:pickBranch()});toast(`L'adversaire t'envoie ${s.label} !`);break;}
    case 'dstat':if(regarde())D.stats[m.nom]=m;D.opp={l:m.l,w:m.w,n:m.n,inc:m.inc};renderOpp();break;
    case 'dlost':D.perdant=m.nom;if(!D.over)endDuel(true,'Ton adversaire n\'a plus une seule perruque.');break;
  }
}
function dropOther(id){const o=others.get(id);if(o){scene.remove(o.g);others.delete(id)}}
function becomeHost(){
  NET.isHost=true;
  for(const e of enemies){const E=ENEMIES[e.kind];e.speed=E.speed;e.gold=E.gold;
    // on se raccroche au chemin le plus proche de sa position
    let best=null;PATHS.forEach((P,b)=>{for(let d=0;d<P.len;d+=1){const q=pathAt(P,d),dd=Math.hypot(q.x-e.g.position.x,q.z-e.g.position.z);if(!best||dd<best.dd)best={b,d,dd}}});
    e.b=best.b;e.d=best.d;e.lat=0}
  tid=Math.max(tid,0,...towers.map(t=>t.id));eid=Math.max(eid,0,...enemies.map(e=>e.id));trid=Math.max(trid,0,...traps.map(t=>t.id));
  $('wave').disabled=waveActive;updateNet();
}
function announce(s){toast(s);if(host()&&!duel())send({t:'toast',s})}
function sendTowers(){const pub=public_();if(!host()||duel()&&!pub.length)return;const m={t:'towers',l:towers.map(t=>[t.id,t.type,padRef(t.pad),t.lv,t.mut||0,t.rank,t.spec||0]),tr:traps.map(t=>[t.id,t.kind,+t.x.toFixed(2),+t.z.toFixed(2)]),pk:S.perks,sn:[...seenK]};if(!duel())send(m);else for(const a of pub)try{partie.envoyer(m,{a})}catch(e){console.warn(e)}}
function syncTowers(l,tr){
  const ids=new Set(l.map(t=>t[0]));for(const t of[...towers])if(!ids.has(t.id)){poof(t.x,t.z);removeTower(t)}
  for(const[id,type,pi,lv,mut,rk,sp]of l){let t=towers.find(t=>t.id===id);if(!t){const pd=padFrom(pi);if(pd&&!pd.used){t=placeTower(type,pd,lv,id);burst(pd.x,1,pd.z,C.yl,10)}}else if(t.lv>lv)t=relevel(t,lv);else while(t.lv<lv)upgrade(t,true);if(t){if(rk)t.rank=rk;if(mut&&!t.mut)applyMut(t,mut,true);if((sp||0)!==(t.spec||0))setSpec(t,sp||0)}}
  const keep=new Set(tr.map(t=>t[0]));
  for(let i=traps.length-1;i>=0;i--)if(!keep.has(traps[i].id))removeTrap(i);
  for(const[id,k,x,z]of tr)if(!traps.some(t=>t.id===id))placeTrap(k,x,z,id);
}
function applySnap(m){
  const wasWave=waveActive;S.wave=m.w;S.gold=m.g;S.lives=m.l;waveActive=!!m.wa;if(wasWave&&!waveActive&&!duel())onWaveCleared();bridgeNet=!!m.br;$('wave').disabled=waveActive;
  const seen=new Set();
  for(const[id,ki,x,z,hp,max,h,rem,st,u]of m.e){seen.add(id);let e=byId.get(id);if(!e){e=makeBaldie(KINDS[ki],{id,x,z});seenK.add(KINDS[ki])}e.under=!!u;e.g.visible=!u;e.tx=x;e.tz=z;if(hp<e.hp)e.flash=.12;e.hp=hp;e.max=max;e.hair.visible=!!h;e.slow=h?1:0;e.rem=rem;e.stuck=st?1:0}
  for(let i=enemies.length-1;i>=0;i--){const e=enemies[i];if(!seen.has(e.id)){const p=e.g.position;if(p.z>45)burst(p.x,1.7,p.z,C.red,10);else poof(p.x,p.z);removeEnemy(i)}}
}
let snapT=0,posT=0,bridgeNet=true;
function netTick(dt){
  if(!NET.online)return;
  if(duel()){if(running&&!D.over){D.statT-=dt;if(D.statT<=0){D.statT=.5;send({t:'dstat',l:S.lives,w:S.wave,n:enemies.length+spawnQueue.length,inc:S.income})}if(public_().length){sendPos(dt);sendSnap(dt)}}return}
  sendPos(dt);if(host()&&NET.peers.length>1)sendSnap(dt);
}
function sendPos(dt){posT-=dt;if(posT<=0&&running){posT=.066;send({t:'pos',x:+hero.position.x.toFixed(2),z:+hero.position.z.toFixed(2),r:+hero.rotation.y.toFixed(2)})}}
function sendSnap(dt){snapT-=dt;if(snapT<=0){snapT=.08;
    send({t:'snap',w:S.wave,g:S.gold,l:S.lives,wa:waveActive?1:0,br:bridgeUp()?1:0,e:enemies.map(e=>[e.id,KINDS.indexOf(e.kind),+e.g.position.x.toFixed(2),+e.g.position.z.toFixed(2),Math.ceil(e.hp),Math.ceil(e.max),e.slow>0?1:0,Math.round(e.rem),e.stuck>0?1:0,e.under?1:0])})}}

/* ---------- Duel 1 contre 1 ---------- */
function startDuel(){
  S={wave:0,gold:60,lives:50,income:0,towers:[],perks:[]};energy=6;D.over=false;D.perdant='';D.ready=D.oppReady=false;D.oppClear=true;D.timer=30;
  $('opp').style.display='block';if(!partie)$('invite').style.display='none';renderSends();renderOpp();
  begin();toast('Duel ! Pose tes défenses : la 1re vague part dans 30 s, ou dès que vous êtes prêts tous les deux.');
}
function launchDuelWave(w){S.wave=w-1;D.ready=D.oppReady=false;D.oppClear=false;D.timer=25;startWave()}
function duelTick(dt){
  if(!duel()||!running||D.over||regarde())return;
  const w=$('wave');
  if(waveActive){w.textContent='Vague en cours';w.disabled=true}
  else if(!D.oppClear){w.textContent='L\'adversaire finit sa vague…';w.disabled=true}
  else{D.timer-=dt;const s=Math.max(0,Math.ceil(D.timer));w.disabled=D.ready;w.textContent=D.ready?`Prêt ✓ · ${s} s`:`Prêt ! ▸ ${s} s`;
    if(D.side===0&&(D.timer<=0||(D.ready&&D.oppReady))){const nw=S.wave+1;send({t:'dwave',w:nw});launchDuelWave(nw)}}
  for(const b of $('sends').querySelectorAll('button[data-i]'))b.disabled=!waveActive||S.gold<SENDS[+b.dataset.i].cost;
}
function renderSends(){
  $('sends').style.display='flex';document.body.classList.add('duel');
  $('sends').innerHTML='<div class="h">Envoyer chez l\'adversaire</div>'+SENDS.map((s,i)=>`<button class="btn" data-i="${i}">${s.label}<span>${s.cost} or</span></button>`).join('');
}
$('sends').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const s=SENDS[+b.dataset.i];
  if(!waveActive){toast('On envoie des chauves pendant une vague.');return}
  if(S.gold<s.cost){toast(`Il faut ${s.cost} or.`);return}
  S.gold-=s.cost;S.income+=s.inc;send({t:'dsend',k:+b.dataset.i});toast(`${s.label} envoyés ! Revenu +${s.inc} or par vague.`);renderOpp()});
function renderOpp(){if(regarde()){$('opp').innerHTML=partie.joueurs.map(j=>{const s=D.stats[j];return`${esc(j)} : `+(s?`<b>${s.l}</b> perruques · vague <b>${s.w}</b> · <b>${s.n}</b> chauves chez lui`:'…')}).join('<br>');return}
  $('opp').innerHTML=`${esc(D.nom||'Adversaire')} : <b>${D.opp.l}</b> perruques · vague <b>${D.opp.w}</b> · <b>${D.opp.n}</b> chauves chez lui<br>Ton revenu : <b>+${S.income}</b> or par vague`}
function endDuel(win,why){
  D.over=true;running=false;$('sends').style.display='none';
  $('endT').textContent=win?'Victoire !':'Défaite…';$('endP').textContent=why;$('end').style.display='grid';
  if(partie&&duel()){
    if(regarde()){const g=D.perdant&&partie.joueurs.find(j=>j!==D.perdant);$('endT').textContent=g?`${g} gagne !`:'Manche terminée';if(g)$('endP').textContent=`${D.perdant} n'a plus une seule perruque.`}
    else if(!win)D.perdant=partie.moi}
  majFin();
}
/* ---------- Duel en ligne : regarder la manche, puis jouer la suivante ---------- */
// fin de manche : l'hôte lance la suivante, le perdant laisse sa place à celui qui attend
function majFin(){
  const p=partie,b=$('endNext'),deux=!!p&&duel()&&D.over&&p.joueurs.length===2,suite=p&&p.attente.length?'Manche suivante':'Revanche';
  b.style.display=deux&&p.jeSuisHote?'':'none';b.textContent=suite;
  $('endWait').textContent=!deux?'':p.attente.length&&D.perdant?`${p.attente[0]===p.moi?'Tu prends':p.attente[0]+' prend'} ${D.perdant===p.moi?'ta place':'la place de '+D.perdant}.${p.jeSuisHote?'':` ${p.hote} lance la manche suivante.`}`:p.jeSuisHote?'':`${p.hote} peut lancer la manche suivante.`;
}
$('endNext').addEventListener('click',()=>{if(partie&&partie.jeSuisHote&&D.over)partie.relancer(partie.options,{sort:D.perdant||undefined})});
// montre tout de suite mon château à ceux qui regardent (même en pause)
function montrer(){if(!public_().length||!running||D.over)return;sendTowers();sendPos(9);sendSnap(9)}
function viderVue(){while(enemies.length)removeEnemy(0);for(const t of[...towers])removeTower(t);while(traps.length)removeTrap(0);for(const s of shots.splice(0))scene.remove(s.m);for(const id of[...others.keys()])dropOther(id)}
function viderChateau(){
  viderVue();spawnQueue.length=0;waveActive=false;bridgeHold=0;unaim();picked=near=null;sel=-1;hand.length=0;draw=[];discard=[];pickQ.length=0;pickOpen=false;paused=netPause=menuPaused=false;running=false;seenK.clear();
  for(const id of['pick','pauseOv','end','quit','gmenu','wiki'])$(id).style.display='none';$('pauseBtn').textContent='Pause';at(hero,HERO0[0],0,HERO0[1]);document.body.classList.remove('regarde')}
function regarder(){
  const p=partie;NET.id=3;NET.slot=2;NET.isHost=false;dressHero(2);S={wave:0,gold:0,lives:50,income:0,towers:[],perks:[]};
  D.over=false;D.perdant='';D.stats={};D.tours={};D.vue=p.joueurs[0];
  document.body.classList.add('regarde');$('opp').style.display='block';$('sends').style.display='none';begin();hand.length=0;renderHand();renderOpp();majVue();
  if(p.joueurs.length<2)endDuel(false,'Il manque un joueur : la manche suivante va bientôt commencer.');
}
function majVue(){const a=partie&&partie.joueurs.find(j=>j!==D.vue);$('vueBtn').textContent=a?`Voir le château de ${a}`:'';$('vueT').textContent=`Château de ${D.vue}`;$('vue').style.display=a?'':'none'}
$('vueBtn').addEventListener('click',()=>{const a=regarde()&&partie.joueurs.find(j=>j!==D.vue);if(!a)return;
  viderVue();waveActive=false;S.perks=[];D.vue=a;const t=D.tours[a];if(t)onNet(t);majVue()});
$('endBtn').addEventListener('click',()=>location.reload());

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function drawCard(){if(!draw.length){draw=shuffle(discard);discard=[]}if(draw.length)hand.push(draw.pop())}

/* ---------- Tours ---------- */
const ACC=[['hat'],['bow','veil'],['crown'],['glasses','collar'],['collar','bow'],['hat','glasses'],['fangs','cape'],['veil','fangs']];
const CATC=[0x2e2640,0xf5f0ff,0xffa64d,0x8c8c9e,0x5a3d2b];
const ghostCatMat=new THREE.MeshToonMaterial({color:0xcff4ff,gradientMap,transparent:true,opacity:.6});
function scratchPost(g,T,type){
  g.add(at(toon(cyl(.9,1,.25,16),0x5a3d2b),0,.35,0));
  const post=toon(cyl(.2,.2,2.6,12),0xf1d6a8);at(post,0,1.6,0);g.add(post);
  for(let y=.7;y<2.6;y+=.25){const r=flat(new THREE.TorusGeometry(.205,.025,4,14),0xc9a26a);r.rotation.x=Math.PI/2;r.position.y=y;g.add(r)}
  g.add(at(toon(cyl(.8,.8,.2,18),T.col),0,1.3,0));
  const house=toon(sph(.5,14,10),T.col);house.scale.y=.85;at(house,.6,.85,.1);g.add(house);
  g.add(at(flat(new THREE.CircleGeometry(.22,14),C.ink),.6,.85,.58));
  if(type==='siamois'){g.add(at(toon(cyl(.32,.32,1.2,14),C.cy),-.55,2.2,0));g.add(at(toon(new THREE.ConeGeometry(.42,.7,14),C.vi),-.55,3.15,0))}
  g.add(at(toon(cyl(.9,.9,.2,18),T.col),0,2.9,0));
  g.add(at(flat(cyl(.01,.01,.6,4),C.ink),.75,2.5,0));g.add(at(toon(sph(.12),C.yl,.025),.75,2.18,0));
  return 3;
}
// tours du 2e lot : socle gothique commun + un décor propre à chaque tour
const T2ACC={sorcier:['hat'],chaudron:['veil'],archer:['collar'],ninja:['veil'],vampire:['cape','fangs'],orgue:['crown'],canon:['hat'],givre:['bow'],citrouille:['fangs'],banque:['crown','glasses'],
  chef:['bow','glasses'],souffleur:['collar'],corbeaux:['cape'],fusee:['glasses'],squelette:['fangs'],epouvantail:['hat'],bourreau:['veil','cape'],sniper:['glasses'],mitrailleur:['hat','collar'],follet:['veil']};
const T2CAT={ninja:0x1d1d28,vampire:0x2e2640,squelette:0xf5f0ff,givre:0xdff6ff,bourreau:0x2e2640,epouvantail:0xffa64d};
function genericTower(g,T,type){
  const c=T.col,S2=C.stoneD;
  g.add(at(toon(box(1.6,.4,1.6),S2,.05),0,.2,0));
  g.add(at(toon(cyl(.42,.55,2,8),c,.05),0,1.4,0));
  for(const a of[0,1,2,3]){const sp=toon(G(THREE.ConeGeometry,.14,.5,4),S2,.03);at(sp,Math.sin(a*1.571+.785)*.7,.65,Math.cos(a*1.571+.785)*.7);g.add(sp)}
  g.add(at(toon(cyl(.95,.85,.25,8),S2,.05),0,2.5,0));
  g.add(at(flat(cyl(.9,.9,.04,8),c),0,2.64,0));
  const P=new THREE.Group();at(P,-.62,2.62,.1);g.add(P);
  const add=(m,x,y,z)=>{P.add(at(m,x,y,z));return m};
  switch(T.p){
    case'staff':add(toon(cyl(.05,.05,1.4,6),0x5a3d2b,.02),0,.7,0);add(toon(sph(.18,12,8),c,.03),0,1.45,0);break;
    case'cauldron':{const k=toon(G(THREE.SphereGeometry,.38,14,10,0,6.3,Math.PI*.35,Math.PI*.65),0x2a2433,.03);add(k,0,.4,0);add(flat(G(THREE.CircleGeometry,.32,14),c),0,.6,0).rotation.x=-Math.PI/2;break}
    case'bow':{const b=toon(G(THREE.TorusGeometry,.45,.04,6,16,Math.PI),0x8b5a32,.02);b.rotation.z=Math.PI/2;add(b,0,.7,0);add(flat(cyl(.01,.01,.9,4),0xffffff),.0,.7,0);break}
    case'shuriken':{const m=toon(G(THREE.OctahedronGeometry,.32),0xb0b8c8,.02);m.scale.y=.25;add(m,0,.6,0);break}
    case'coffin':{const m=toon(box(.45,1,.22),0x3a2430,.03);add(m,0,.5,0);add(flat(box(.06,.4,.02),0xc9a26a),0,.6,.12);add(flat(box(.24,.06,.02),0xc9a26a),0,.68,.12);break}
    case'organ':for(let i=0;i<4;i++){add(toon(cyl(.08,.08,.6+i*.25,8),0xc9a26a,.02),-.2+i*.15,.3+i*.12,0)}break;
    case'cannon':{const m=toon(cyl(.2,.26,1.1,12),0x2a2a33,.03);m.rotation.x=Math.PI/2.6;add(m,0,.45,.15);add(toon(cyl(.22,.22,.1,10),0x5a3d2b,.02),.2,.2,0).rotation.z=Math.PI/2;break}
    case'crystal':{const m=toon(G(THREE.OctahedronGeometry,.32),c,.03);m.scale.y=1.8;add(m,0,.6,0);break}
    case'pumpkin':{const m=toon(sph(.36,12,8),c,.03);m.scale.y=.75;add(m,0,.28,0);add(toon(cyl(.04,.05,.18,6),0x3d6b2a,.02),0,.58,0);break}
    case'chest':add(toon(box(.6,.4,.4),0x8b5a32,.03),0,.2,0);add(toon(cyl(.22,.22,.6,10,1),0x8b5a32,.03),0,.4,0).rotation.z=Math.PI/2;for(let i=0;i<4;i++)add(flat(cyl(.08,.08,.03,10),C.yl),-.2+i*.13,.66,0);break;
    case'baton':add(toon(cyl(.03,.03,1,6),0x2a2433,.02),0,.5,0);add(toon(box(.5,.35,.04),0x2a2433,.02),0,1.05,0);break;
    case'horn':{// moulin à vent : les ailes tournent, et s'emballent quand il souffle
      add(toon(cyl(.05,.08,1.5,6),0x5a3d2b,.02),0,.75,-.35);const fan=new THREE.Group();at(fan,0,1.5,-.25);P.add(fan);P.userData.fan=fan;fan.add(toon(sph(.1,10,8),C.yl,.02));
      for(let i=0;i<4;i++){const a=new THREE.Group();a.rotation.z=i*1.571;fan.add(a);const b=toon(box(.2,.5,.04),i%2?0xf5f0ff:c,.02);b.rotation.y=.35;a.add(at(b,.05,.36,0))}break}
    case'nest':{const n=toon(G(THREE.TorusGeometry,.32,.12,6,14),0x6b4a2a,.03);n.rotation.x=Math.PI/2;add(n,0,.15,0);for(let i=0;i<3;i++){const e=toon(sph(.11,8,6),0x8fc8b8,.02);e.scale.y=1.3;add(e,Math.sin(i*2.1)*.15,.24,Math.cos(i*2.1)*.15)}break}
    case'jetpack':{add(toon(box(.5,.6,.3),0x4a4a58,.03),0,.55,-.15);for(const s of[-1,1]){add(toon(cyl(.11,.11,.6,8),c,.03),s*.2,.55,-.32);add(flat(G(THREE.ConeGeometry,.1,.35,8),0xff8a1a),s*.2,.08,-.32).rotation.x=Math.PI}break}
    case'balloon':{add(toon(sph(.55,14,10),c,.04),0,1.5,0);add(toon(box(.35,.25,.35),0x8a5a32,.03),0,.55,0);for(const s of[-1,1])add(toon(cyl(.015,.015,.8,4),0x3a2a1a,.01),s*.15,.95,0);break}
    case'rocket':{const r=toon(cyl(.13,.13,.8,10),c,.03);add(r,0,.6,0);add(toon(G(THREE.ConeGeometry,.13,.3,10),0xf5f0ff,.02),0,1.15,0);add(flat(G(THREE.ConeGeometry,.1,.25,8),C.or),0,.08,0).rotation.x=Math.PI;break}
    case'bones':for(const r of[.5,-.5]){const b=toon(cyl(.05,.05,.8,6),0xeeeadf,.02);b.rotation.z=r;add(b,0,.45,0);add(toon(sph(.09,8,6),0xeeeadf,.02),Math.sin(-r)*.4,.45+Math.cos(r)*.4,0)}break;
    case'scarecrow':add(toon(cyl(.05,.05,1.6,6),0x6b4a2a,.02),0,.8,0);add(toon(cyl(.04,.04,1,6),0x6b4a2a,.02),0,1.1,0).rotation.z=Math.PI/2;add(toon(sph(.2,10,8),0xe8c27a,.02),0,1.55,0);add(toon(G(THREE.ConeGeometry,.3,.35,10),0x3d2b1f,.02),0,1.8,0);break;
    case'axe':add(toon(cyl(.04,.04,1.2,6),0x5a3d2b,.02),0,.6,0);add(toon(box(.05,.4,.35),0xb0b8c8,.02),0,1.1,.15);break;
    case'rifle':{const m=toon(cyl(.04,.05,1.6,8),0x2a2a33,.02);m.rotation.x=Math.PI/2;add(m,0,.4,.3);add(toon(box(.14,.18,.5),0x6b4a2a,.02),0,.35,-.3);break}
    case'gatling':for(let i=0;i<4;i++){const m=toon(cyl(.05,.05,.9,6),0x2a2a33,.02);m.rotation.x=Math.PI/2;add(m,Math.sin(i*1.57)*.1,.4+Math.cos(i*1.57)*.1,.25)}break;
    case'wisps':for(let i=0;i<3;i++){const w=flat(sph(.14,10,8),c);w.userData.wisp=i;add(w,Math.sin(i*2.1)*.35,.6+i*.25,Math.cos(i*2.1)*.35)}break;
  }
  return{catY:2.66,acc:T2ACC[type]||['collar'],col:T2CAT[type],eye:T.air?C.cy:C.yl,P};
}
function dressCat(type,cat){
  if(type==='gargouille')for(const s of[-1,1]){const w=toon(new THREE.ConeGeometry(.45,1.2,3),0x5e5578,.03);w.rotation.z=s*1.1;at(w,s*.65,1.2,-.25);cat.add(w)}
  if(type==='fantome')cat.traverse(o=>{if(o.isMesh){if(o.material.isShaderMaterial||o===cat.children[0])o.visible=false;else if(o.material.isMeshToonMaterial)o.material=ghostCatMat}});
  // souffleur : joues gonflées, cor de cuivre à la bouche et écharpe au vent
  if(type==='souffleur'){const h=cat.userData.head;for(const s of[-1,1]){h.add(at(toon(sph(.17,12,10),0xffb3c4,.02),s*.27,-.14,.34))}
    const horn=toon(G(THREE.LatheGeometry,HORN,18),0xffc21a,.02);horn.rotation.x=Math.PI/2;h.add(at(horn,0,-.16,.5));const inn=flat(G(THREE.CircleGeometry,.3,18),0x6b3e1c);h.add(at(inn,0,-.16,1.2));
    const ec=toon(G(THREE.TorusGeometry,.32,.09,8,18),0x7fc8ff,.02);ec.rotation.x=Math.PI/2;cat.add(at(ec,0,1.4,0));
    for(let i=0;i<3;i++){const b=toon(box(.2,.07,.32),i%2?0xf5f0ff:0x7fc8ff,.02);b.rotation.x=-.25*i;cat.add(at(b,.2,1.42+i*.07,-.45-i*.28))}}
  return cat}
const HORN=[[.05,0],[.06,.25],[.11,.45],[.24,.62],[.4,.72]].map(([x,y])=>new THREE.Vector2(x,y));
/* ---------- Tenues de spécialisation : une dans les airs, une au sol, pour chaque chat spécialisable ----------
   [nom, pelage, coiffe, couleur, équipement, couleur] */
const SKINS={
  griffe:{air:['Aviachat',0xc98a5a,'aviateur',0x7a4524,'avion',0xe8413c],ground:['Chat de chantier',0xffa64d,'casque',0xffc21a,'gilet',0xff7a1a]},
  siamois:{air:['Siamois céleste',0xfdf6ea,'aureole',0xffd23f,'plumes',0xffffff],ground:['Siamois pharaon',0xe8cfa0,'nemes',0xffc21a,'collier',0x2f7fd8]},
  sorcier:{air:['Chat sur balai',0x6a55b8,'pointu',0x2d3a9a,'balai',0xe0b050],ground:['Druichat',0x7a8f5a,'feuilles',0x4fae4a,'barbe',0xf2ecdc]},
  chaudron:{air:['Vapeur volante',0xa8e6a0,'bulles',0x5bd35a,'nuage',0xd8f5d0],ground:['Marmichat',0xf5f0ff,'toque',0xffffff,'tablier',0x5bd35a]},
  archer:{air:['Cupidochat',0xffd0dc,'aureole',0xff4f8b,'plumes',0xffc0d4],ground:['Robin des Toits',0x9a6a42,'robin',0x3f8f45,'carquois',0x8b5a32]},
  ninja:{air:['Ninja cerf-volant',0x35354f,'bandeau',0xe8413c,'cerfvolant',0xe8413c],ground:['Samourachat',0x4a3a3a,'kabuto',0x8a1a2a,'armure',0xa82a34]},
  vampire:{air:['Chat-souris',0x4a3a60,'oreilles',0x2a1a3a,'membrane',0x5a1438],ground:['Fossoyeur',0x5f5a70,'hautdeforme',0x2a2433,'pelle',0x9a9aa8]},
  givre:{air:['Flocon volant',0xdff6ff,'flocon',0x9fe8ff,'glace',0x9fe8ff],ground:['Yétichat',0xf4fbff,'chapka',0x5f8fb0,'fourrure',0xffffff]},
  corbeaux:{air:['Maître corbeau',0x25202e,'bec',0xffb52e,'plumes',0x1d1d28],ground:['Fauconnier',0x9a7a5a,'robin',0x6b3e5a,'armure',0x8b5a32]},
  fusee:{air:['Astrochat',0xf5f0ff,'bulle',0x9fe8ff,'reacteur',0xe84a4a],ground:['Artificier',0xb8894a,'casque',0xe84a4a,'fusees',0xe84a4a]},
  bourreau:{air:['Ange de la mort',0x35303f,'cagoule',0x15111d,'plumes',0x4a4358],ground:['Chevalier de fer',0x8a8a98,'heaume',0xb0b8c8,'armure',0xb0b8c8]},
  sniper:{air:['Parachatutiste',0x8f9a6a,'aviateur',0x4a5a35,'parachute',0x6a8a4a],ground:['Commandochat',0x7a8550,'beret',0x8a1a2a,'buisson',0x4a7a3a]},
  mitrailleur:{air:['Chat-hélico',0xa8a8b8,'aviateur',0x3a3a48,'rotor',0xffc21a],ground:['Tankiste',0x7f8a5a,'casque',0x4f5f3a,'chenilles',0x3a3a40]}
};
const skinName=(type,sp)=>SKINS[type]&&SKINS[type][sp]?SKINS[type][sp][0]:'';
const WINGS={};{const mk=(k,p)=>{const s=new THREE.Shape();s.moveTo(p[0][0],p[0][1]);for(const q of p.slice(1))q.length>2?s.quadraticCurveTo(...q):s.lineTo(...q);WINGS[k]=new THREE.ShapeGeometry(s,8)};
  mk('membrane',[[0,-.2],[.25,.6],[1.55,.75],[1.3,.4,1.45,-.15],[1.15,.15,.95,-.45],[.7,-.05,.45,-.6],[.3,-.2,0,-.2]]);mk('cerfvolant',[[0,-.45],[.15,.5],[1.5,.2]]);mk('crow',[[0,-.2],[.05,.22],[.55,.28],[1,.02],[.75,-.05],[.62,-.2],[.45,-.12],[.32,-.28],[.18,-.16]])}
const dblMats={},dblMat=c=>dblMats[c]||(dblMats[c]=new THREE.MeshToonMaterial({color:c,gradientMap,side:THREE.DoubleSide}));
function skinCat(cat,type,sp){
  const D=SKINS[type]&&SKINS[type][sp];if(!D)return cat;
  const[,,hat,hc,gear,gc]=D,head=cat.userData.head,u=cat.userData;u.wings=[];
  const H=(m,x=0,y=0,z=0)=>{head.add(at(m,x,y,z));return m},B=(m,x=0,y=0,z=0)=>{cat.add(at(m,x,y,z));return m};
  const cone=(r,h,n=8)=>G(THREE.ConeGeometry,r,h,n),tor=(r,w,a=6.3)=>G(THREE.TorusGeometry,r,w,8,20,a),dome=(r,k=1.5)=>G(THREE.SphereGeometry,r,16,8,0,6.3,0,k),flatR=m=>{m.rotation.x=Math.PI/2;return m};
  switch(hat){
    case'aviateur':H(toon(dome(.53,1.35),hc,.03),0,.03,-.04);for(const s of[-1,1]){H(toon(sph(.14,10,8),hc,.02),s*.49,-.08,0);const r=H(toon(tor(.13,.04),0xd9a441,.015),s*.17,.33,.44);r.rotation.x=-.5;const v=H(flat(G(THREE.CircleGeometry,.12,14),0x9fe8ff),s*.17,.33,.455);v.rotation.x=-.5}break;
    case'aureole':flatR(H(flat(tor(.34,.045),hc),0,.86,0));break;
    case'pointu':H(toon(cyl(.62,.62,.05,18),hc,.03),0,.36,0);H(toon(cone(.36,1,12),hc,.03),0,.86,-.03).rotation.x=-.12;for(let i=0;i<4;i++)H(flat(G(THREE.OctahedronGeometry,.07),C.yl),Math.sin(i*1.7)*.24,.62+i*.12,Math.cos(i*1.7)*.24);break;
    case'bulles':for(let i=0;i<5;i++)H(toon(sph(.09+i%3*.04,10,8),hc,.02),Math.sin(i*2.4)*.3,.55+i*.13,Math.cos(i*2.4)*.2);break;
    case'bandeau':flatR(H(toon(tor(.47,.06),hc,.02),0,.2,0));for(const s of[-1,1]){const b=H(toon(box(.1,.5,.03),hc,.02),s*.1,.05,-.62);b.rotation.set(.7,0,s*.3)}break;
    case'oreilles':for(const s of[-1,1]){const e=H(toon(cone(.24,.75,4),hc,.03),s*.36,.55,-.05);e.rotation.z=-s*.3}break;
    case'flocon':for(let i=0;i<3;i++){const b=H(flat(box(.8,.07,.07),hc),0,.95,0);b.rotation.z=i*Math.PI/3}for(let i=0;i<6;i++)H(flat(G(THREE.OctahedronGeometry,.08),0xffffff),Math.cos(i*1.047)*.4,.95+Math.sin(i*1.047)*.4,0);break;
    case'bec':{H(toon(dome(.52,1.3),0x15111d,.03),0,.03,-.03);const b=H(toon(cone(.17,.65,10),hc,.03),0,-.08,.72);b.rotation.x=Math.PI/2+.25;for(let i=0;i<3;i++)H(toon(cone(.08,.4,5),0x15111d,.02),0,.6-i*.04,.12-i*.18).rotation.x=-.5-i*.25;break}
    case'bulle':{const m=new THREE.Mesh(sph(.74,20,14),new THREE.MeshBasicMaterial({color:hc,transparent:true,opacity:.24,depthWrite:false}));H(m,0,.1,0);flatR(H(toon(tor(.46,.09),0xf5f0ff,.03),0,-.42,0));H(flat(cyl(.015,.015,.4,5),C.ink),.3,.95,0);H(flat(sph(.07,8,6),C.red),.3,1.15,0);break}
    case'cagoule':H(toon(dome(.56,1.75),hc,.03),0,.04,-.08);H(toon(cone(.26,.6,10),hc,.03),0,.6,-.28).rotation.x=-.8;break;
    case'casque':H(toon(dome(.54,1.35),hc,.03),0,.1,0);H(toon(cyl(.6,.6,.05,20),hc,.02),0,.2,.05);H(toon(box(.12,.1,.9),hc,.02),0,.62,0);break;
    case'nemes':H(toon(dome(.55,1.5),hc,.03),0,.06,-.04);for(const s of[-1,1])for(let i=0;i<4;i++)H(toon(box(.2,.15,.34),i%2?0x2f7fd8:hc,.02),s*.5,-.08-i*.15,-.02);H(toon(cone(.07,.3,6),0x2f7fd8,.02),0,.5,.46);break;
    case'feuilles':for(let i=0;i<11;i++){const a=i*.571,l=H(toon(cone(.1,.34,4),i%2?hc:0x7bd35a,.02),Math.sin(a)*.46,.34,Math.cos(a)*.42);l.rotation.set(Math.cos(a)*.7,0,-Math.sin(a)*.7)}break;
    case'toque':H(toon(cyl(.33,.33,.35,16),hc,.03),0,.55,0);for(let i=0;i<5;i++)H(toon(sph(.22,10,8),hc,.03),Math.sin(i*1.257)*.2,.85,Math.cos(i*1.257)*.2);break;
    case'robin':{const m=H(toon(cone(.5,.6,4),hc,.03),0,.55,0);m.rotation.y=.785;m.scale.z=.8;const p=H(toon(cone(.06,.75,5),0xe8413c,.02),.32,.72,-.1);p.rotation.set(-.6,0,-.4);break}
    case'kabuto':H(toon(dome(.55,1.45),hc,.03),0,.08,0);flatR(H(toon(cyl(.62,.75,.2,16,1),hc,.02),0,.08,-.12)).rotation.x=.15;for(const s of[-1,1]){const c=H(toon(cone(.08,.7,6),0xffc21a,.02),s*.26,.72,.36);c.rotation.z=-s*.6}H(toon(sph(.1,10,8),0xffc21a,.02),0,.45,.46);break;
    case'hautdeforme':H(toon(cyl(.52,.52,.05,18),hc,.03),0,.38,0);H(toon(cyl(.33,.28,.65,14),hc,.03),0,.7,0);H(flat(cyl(.31,.31,.1,14),0x8a8aa0),0,.47,0);break;
    case'chapka':H(toon(cyl(.42,.47,.4,14),hc,.03),0,.48,0);for(let i=0;i<9;i++)H(toon(sph(.14,8,6),0xffffff,.02),Math.sin(i*.698)*.45,.32,Math.cos(i*.698)*.45);for(const s of[-1,1])H(toon(cap(.12,.25),hc,.02),s*.52,-.05,0);break;
    case'heaume':H(toon(dome(.56,1.7),hc,.03),0,.04,-.04);H(toon(box(.75,.1,.1),hc,.02),0,.3,.45);H(toon(box(.07,.4,.08),hc,.02),0,.1,.53);for(let i=0;i<4;i++)H(toon(sph(.13,8,6),0xe8413c,.02),0,.66-i*.07,-.05-i*.17);break;
    case'beret':{const m=H(toon(sph(.46,14,10),hc,.03),.1,.45,0);m.scale.set(1.15,.38,1.1);m.rotation.z=-.2;H(flat(G(THREE.OctahedronGeometry,.08),C.yl),-.12,.42,.44);break}
  }
  // ailes sur pivot : elles battent (boucle principale)
  const wing=f=>{for(const s of[-1,1]){const w=at(new THREE.Group(),s*.22,1.15,-.36);w.userData.s=s;cat.add(w);u.wings.push(w);f(w,s)}};
  switch(gear){
    case'avion':wing((w,s)=>{w.userData.k=.12;w.add(at(toon(box(1.3,.08,.5),gc,.03),s*.7,-.1,0));w.add(at(flat(box(.14,.09,.51),0xffffff),s*.95,-.1,0))});B(toon(box(.6,.07,.28),gc,.02),0,.75,-.75);B(toon(box(.07,.4,.28),gc,.02),0,.92,-.75);
      flatR(B(toon(tor(.34,.08),0xffffff,.02),0,1.4,0));B(toon(box(.16,.06,.6),0xffffff,.02),.22,1.38,-.55);break;
    case'plumes':wing((w,s)=>{for(let i=0;i<5;i++){const f=toon(sph(.16,8,6),gc,.025);f.scale.set(.75,2.5-i*.22,.35);f.rotation.z=-s*(.75+i*.3);w.add(at(f,s*(.55-i*.03),.42-i*.17,-i*.03))}});break;
    case'membrane':case'cerfvolant':wing((w,s)=>{const m=new THREE.Mesh(WINGS[gear],dblMat(gc));m.scale.set(s,1,1);w.add(m);if(gear==='cerfvolant'){const b=flat(box(1.5,.04,.04),0xf5e0b0);b.rotation.z=s*.13;w.add(at(b,s*.72,.12,.02))}});
      if(gear==='cerfvolant')for(let i=0;i<4;i++)B(flat(G(THREE.OctahedronGeometry,.1),i%2?C.yl:gc),Math.sin(i)*.1,.4-i*.18,-.75-i*.2);break;
    case'glace':wing((w,s)=>{for(let i=0;i<4;i++){const f=toon(G(THREE.OctahedronGeometry,.17),i%2?0xffffff:gc,.025);f.scale.y=3-i*.4;f.rotation.z=-s*(.7+i*.38);w.add(at(f,s*.55,.4-i*.22,0))}});break;
    case'balai':{const m=B(toon(cyl(.05,.05,2.2,8),0x7a4a2a,.02),0,.12,.1);m.rotation.x=Math.PI/2;const q=B(toon(cone(.3,.8,10),gc,.03),0,.12,-1.2);q.rotation.x=Math.PI/2;break}
    case'nuage':for(let i=0;i<7;i++)B(toon(sph(.28+i%2*.08,10,8),gc,.03),Math.sin(i*.9)*.5,-.02,Math.cos(i*.9)*.45);break;
    case'reacteur':B(toon(box(.55,.6,.25),0xd8d8e4,.03),0,.95,-.48);for(const s of[-1,1]){B(toon(cyl(.13,.15,.65,10),gc,.03),s*.24,.9,-.68);const f=B(flat(cone(.13,.5),0xff8a1a),s*.24,.32,-.68);f.rotation.x=Math.PI;const f2=B(flat(cone(.07,.3),0xffe07a),s*.24,.38,-.66);f2.rotation.x=Math.PI}break;
    case'parachute':{const m=B(new THREE.Mesh(dome(1.25,1.2),dblMat(gc)),0,2.75,0);m.scale.y=.75;for(let i=0;i<6;i++){const a=i*1.047,l=flat(cyl(.012,.012,1.75,4),0xf5f0ff);l.position.set(Math.sin(a)*.72,2.25,Math.cos(a)*.72);l.quaternion.setFromUnitVectors(UP_,_v.set(Math.sin(a)*.85,1.5,Math.cos(a)*.85).normalize());cat.add(l)}break}
    case'rotor':{B(toon(cyl(.05,.05,.45,8),0x4a4a58,.02),0,2.6,0);const r=new THREE.Group();B(r,0,2.85,0);r.add(toon(box(2.6,.05,.2),gc,.02));r.add(toon(box(.2,.05,2.6),gc,.02));r.add(toon(sph(.1,8,6),C.red,.02));u.rotor=r;break}
    case'gilet':for(const s of[-1,1])B(toon(box(.16,.72,.06),gc,.02),s*.22,.92,.36);flatR(B(toon(tor(.4,.05),0xf5ff7a,.02),0,.8,0));B(toon(box(.55,.6,.08),gc,.02),0,.95,-.37);break;
    case'collier':for(let i=0;i<2;i++)flatR(B(toon(tor(.33+i*.09,.06),i?gc:0xffc21a,.02),0,1.38-i*.09,0));B(toon(box(.3,.55,.05),0xffc21a,.02),0,.5,.42);break;
    case'barbe':{const m=B(toon(cone(.26,.7,10),gc,.03),0,1.28,.42);m.rotation.x=Math.PI-.15;break}
    case'tablier':B(toon(box(.5,.65,.05),0xffffff,.02),0,.75,.42);B(toon(box(.24,.16,.04),gc,.015),0,.68,.46);B(toon(box(.12,.12,.05),0xffffff,.02),0,.8,-.42);break;
    case'carquois':{const q=B(toon(cyl(.14,.12,.7,10),gc,.03),.12,1.1,-.5);q.rotation.z=-.4;for(let i=0;i<3;i++)B(toon(cone(.06,.25,4),i%2?C.red:0xffffff,.015),.3+i*.05-.05,1.58,-.55+i*.05).rotation.z=-.4;break}
    case'armure':for(const s of[-1,1])for(let i=0;i<2;i++){const p=B(toon(sph(.24-i*.03,10,8),gc,.03),s*(.45+i*.05),1.28-i*.17,0);p.scale.y=.6}B(toon(box(.55,.5,.1),gc,.03),0,.95,.36);B(toon(box(.55,.5,.1),gc,.03),0,.95,-.36);break;
    case'pelle':{const m=B(toon(cyl(.035,.035,1.7,6),0x6b4a2a,.02),.68,.95,.12);m.rotation.z=-.1;B(toon(box(.3,.4,.05),gc,.02),.77,1.85,.12);break}
    case'fourrure':for(let i=0;i<9;i++)B(toon(sph(.17,8,6),gc,.025),Math.sin(i*.698)*.36,1.36,Math.cos(i*.698)*.36);for(let i=0;i<9;i++)B(toon(sph(.13,8,6),gc,.02),Math.sin(i*.698)*.42,.5,Math.cos(i*.698)*.42);break;
    case'fusees':flatR(B(toon(tor(.42,.07),0x5a3218,.02),0,.72,0));for(let i=0;i<5;i++){const a=i*.6-1.2;B(toon(cyl(.07,.07,.3,8),i%2?C.yl:gc,.015),Math.sin(a)*.5,.74,Math.cos(a)*.5);B(toon(cone(.08,.14),0xffffff,.015),Math.sin(a)*.5,.96,Math.cos(a)*.5)}break;
    case'buisson':for(let i=0;i<9;i++){const l=B(toon(cone(.13,.4,4),i%2?gc:0x7a9a3a,.02),Math.sin(i*.698)*.48,.35+i%3*.42,Math.cos(i*.698)*.4-.08);l.rotation.z=-Math.sin(i*.698)*.8}break;
    case'chenilles':for(const s of[-1,1]){const t=B(toon(cap(.2,1),gc,.03),s*.45,.2,0);t.rotation.x=Math.PI/2;for(let i=0;i<3;i++)B(toon(cyl(.13,.13,.06,10),0x8a8a98,.015),s*.66,.2,(i-1)*.42).rotation.z=Math.PI/2}B(toon(box(.8,.3,1),0x5f6f42,.03),0,.35,0);break;
  }
  if(sp==='ground'&&gear!=='chenilles')for(const f of u.feet){const b=toon(cap(.16,.12),0x4a3020,.025);b.rotation.x=Math.PI/2;f.add(at(b,0,-.1,.08))}
  return cat}
const UP_=new THREE.Vector3(0,1,0);
// décor + chat d'une tour, sans la poser (sert aussi à l'aperçu)
function towerModel(type,id){
  const T=TOWERS[type],g=new THREE.Group();
  let catY=3,eye=C.yl,col=CATC[id%CATC.length],acc=ACC[id%ACC.length],arm=null;
  if(type==='griffe'||type==='siamois'){scratchPost(g,T,type);if(type==='siamois'){eye=C.cy;col=0xf3e6d0}}
  else if(type==='catapulte'){
    g.add(at(toon(box(2,.35,1.6),0x6b4226,.05),0,.3,0));
    for(const s of[-1,1]){const f=toon(box(.25,1.6,.25),0x8b5a32,.04);at(f,s*.7,1.2,0);g.add(f)}
    const axle=toon(cyl(.1,.1,1.6,8),0x5a3218,.03);axle.rotation.z=Math.PI/2;g.add(at(axle,0,1.9,0));
    arm=new THREE.Group();at(arm,0,1.9,0);g.add(arm);
    const a=toon(box(.22,.22,2.4),0xa06a3a,.04);at(a,0,0,-.6);arm.add(a);
    const cup=toon(new THREE.SphereGeometry(.42,12,8,0,6.3,Math.PI/2,Math.PI/2),0x8b5a32,.04);at(cup,0,.1,-1.8);arm.add(cup);
    arm.add(at(toon(sph(.3,10,8),C.pk,.03),0,.25,-1.8));
    for(const s of[-1,1]){const w=toon(cyl(.35,.35,.15,12),0x5a3218,.04);w.rotation.z=Math.PI/2;g.add(at(w,s*1.05,.45,.6))}
    catY=.48;acc=['hat','collar'];
  }
  else if(type==='gargouille'){
    g.add(at(toon(box(1.5,.4,1.5),C.stoneD,.05),0,.2,0));
    g.add(at(toon(cyl(.45,.55,2,8),0x8a84a0,.05),0,1.4,0));
    g.add(at(toon(box(1.3,.35,1.3),C.stoneD,.05),0,2.55,0));
    col=0x8d88a3;eye=C.red;acc=['fangs'];catY=2.7;
  }
  else if(type==='fantome'){
    g.add(at(toon(box(1.1,1.3,.35),0x9aa3c4,.05),0,.65,-.5));const t=toon(cyl(.55,.55,.35,14),0x9aa3c4,.05);t.rotation.x=Math.PI/2;g.add(at(t,0,1.3,-.5));
    g.add(at(toon(box(1.4,.15,1.9),0x7e86a8,.04),0,.08,.1));
    catY=1.2;acc=['veil'];
  }
  else{var gx=genericTower(g,T,type);catY=gx.catY;acc=gx.acc;eye=gx.eye;if(gx.col!==undefined)col=gx.col}
  const cat=dressCat(type,makeCat(col,acc,eye));
  cat.scale.setScalar(.72);at(cat,0,catY,type==='catapulte'?.55:0);g.add(cat);
  return{g,cat,catY,arm,P:gx?gx.P:null,cb:{col,acc,eye}}}
function placeTower(type,pad,lv=1,id){
  id=id??++tid;const T=TOWERS[type],{g,cat,catY,arm,P,cb}=towerModel(type,id);
  const ring=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:type==='fantome'?C.cy:C.wh,transparent:true,opacity:.35,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.position.y=.27;ring.scale.setScalar(T.range);g.add(ring);
  const lvl=new THREE.Group();g.add(lvl);
  at(g,pad.x,0,pad.z);scene.add(g);pad.used=true;pad.g.visible=false;
  const t={id,type,pad,x:pad.x,z:pad.z,lv:1,cd:0,g,cat,catY,arm,ring,lvl,range:T.range,dmg:T.dmg,rate:T.rate,slowF:T.slow||1,anim:0,fx:T.fx,prop:P};
  t.rank=1;t.xp=0;t.mut=0;t.cb=cb;
  if(T.fx==='bank'){t.bankI=10;t.bankG=8;t.bankC=10}
  if(pad.bonus){t.dmg*=1.4;t.range+=2;t.rate*=.8;ring.scale.setScalar(t.range);ring.material.color.set(0xc08cff);
    const b=bonusFx.find(b=>b.cr.parent===pad.g);if(b){const halo=b.halo.clone();halo.position.y=.3;g.add(halo)}}
  towers.push(t);for(let i=1;i<lv;i++)upgrade(t,true);perkTower(t);
  return t;
}
// revente : 40 or + 70 % de l'or des améliorations (plus de carte en échange)
const upCost=t=>Math.round(30*t.lv*(t.lv>3?1.25**(t.lv-3):1));
const sellValue=t=>{let g=0;for(let l=1;l<t.lv;l++)g+=Math.round(30*l*(l>3?1.25**(l-3):1));return Math.round(40+g*.7)};
function sell(t,remote){
  if(!host()){send({t:'act',to:'host',a:'sell',id:t.id});return}
  const v=sellValue(t);S.gold+=v;removeTower(t);poof(t.x,t.z);announce(`${TOWERS[t.type].name} vendu : +${v} or.`);sendTowers();save();
}
// apparence par palier : niveaux 4, 7 et 10 (renforcée, fortifiée, légendaire)
const TIERN=['','Renforcé','Fortifié','Légendaire'];
function tierVis(t){
  const tier=t.lv>=10?3:t.lv>=7?2:t.lv>=4?1:0;if((t.tier||0)===tier)return 0;const up=tier>(t.tier||0);t.tier=tier;
  if(t.tierG){t.g.remove(t.tierG);t.tierG=null;t.crown=null}gothCat(t,tier);if(!tier)return 0;
  const T=TOWERS[t.type],G2=new THREE.Group(),c=T.col,top=T.top+.2;t.tierG=G2;t.g.add(G2);
  // palier 1 : grand socle de pierre et 4 fanions aux couleurs de la tour
  G2.add(at(toon(cyl(1.55,1.7,.18,12),C.stoneD,.05),0,.09,0));
  for(let i=0;i<4;i++){const a=i*1.571+.785,x=Math.sin(a)*1.35,z=Math.cos(a)*1.35;G2.add(at(toon(cyl(.04,.04,1.5,5),0x4a3426,.02),x,.9,z));
    const f=flat(box(.05,.32,.45),c);at(f,x,1.45,z+.22*Math.cos(a));f.rotation.y=a;G2.add(f)}
  // palier 2 : cerclage doré et braseros
  if(tier>=2){const r=toon(G(THREE.TorusGeometry,1.62,.08,6,24),0xffc21a,.03);r.rotation.x=Math.PI/2;r.position.y=.2;G2.add(r);
    for(let i=0;i<4;i++){const a=i*1.571,x=Math.sin(a)*1.45,z=Math.cos(a)*1.45;G2.add(at(toon(cyl(.16,.1,.5,6),0x3a3346,.03),x,.45,z));G2.add(at(flat(G(THREE.ConeGeometry,.13,.35,6),0xff8a1a),x,.85,z))}}
  // palier 3 : couronne de cristal qui flotte et tourne, halo violet
  if(tier>=3){const cr=new THREE.Group();for(let i=0;i<5;i++){const a=i/5*6.283,k=flat(G(THREE.OctahedronGeometry,.17),c);at(k,Math.sin(a)*.55,0,Math.cos(a)*.55);k.scale.y=1.8;cr.add(k)}
    cr.add(at(flat(G(THREE.OctahedronGeometry,.26),0xffffff),0,.15,0));at(cr,0,top+1.4,0);G2.add(cr);t.crown=cr;
    const h=new THREE.Mesh(G(THREE.RingGeometry,1.7,2.05,32),new THREE.MeshBasicMaterial({color:0xc08cff,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false}));h.rotation.x=-Math.PI/2;h.position.y=.22;G2.add(h)}
  return up?tier:0}
// le chat devient de plus en plus gothique à chaque palier
const HATS=new Set(['hat','crown','tophat','gcrown']);
function gothCat(t,tier){
  if(!t.cb)return;const{acc,eye}=t.cb,sk=t.spec&&SKINS[t.type]&&SKINS[t.type][t.spec],dark=new THREE.Color(sk?sk[1]:t.cb.col).lerp(new THREE.Color(0x1a1424),(sk?[0,.12,.24,.36]:[0,.35,.6,.8])[tier]).getHex();
  let a=acc.slice();
  if(tier>=1)a.push('gcape');
  if(tier>=2){a=a.filter(x=>!HATS.has(x)&&x!=='cape');a.push('tophat','skull')}
  if(tier>=3){a=a.filter(x=>x!=='tophat');a.push('gcrown','lantern','fangs')}
  // tenue de spécialisation : elle remplace coiffe et accessoires, on garde les signes de palier
  if(sk){a=tier>=2?['skull']:[];if(tier>=1&&t.spec==='ground')a.push('gcape');if(tier>=3)a.push('lantern','fangs')}
  const o=t.cat,n=dressCat(t.type,makeCat(dark,[...new Set(a)],tier>=2?C.red:eye));if(sk)skinCat(n,t.type,t.spec);
  n.scale.copy(o.scale);n.position.copy(o.position);n.position.y=t.catY;n.rotation.copy(o.rotation);t.g.remove(o);t.g.add(n);t.cat=n}
function relevel(t,lv){const{id,type,pad,rank,xp,mut,spec}=t;removeTower(t);const n=placeTower(type,pad,Math.max(1,lv),id);restoreXp(n,rank,xp,mut);if(spec)setSpec(n,spec);return n}
function removeTower(t){const i=towers.indexOf(t);if(i<0)return;towers.splice(i,1);scene.remove(t.g);t.pad.used=false;t.pad.g.visible=true;if(near===t)near=null}
function upgrade(t,free){
  if(!free){
    if(!host()){send({t:'act',to:'host',a:'up',id:t.id});tutoEvt('up');return}
    const cost=upCost(t);if(S.gold<cost){toast(`Il faut ${cost} or pour améliorer.`);return}S.gold-=cost;
  }
  t.lv++;
  if(t.fx==='bank'){const r=Math.abs(Math.sin(t.id*91.7+t.lv*12.9)*43758.5)%1;
    if(r<.5&&t.bankI>2.5){t.bankI=Math.max(2.5,+(t.bankI*.8).toFixed(1));t.up='vitesse'}else{t.bankG+=5;t.up='quantité'}}
  if(t.lv<=3){t.dmg*=1.6;t.rate*=.82;t.range+=1;if(t.type==='fantome'||t.fx==='scare')t.slowF-=.08}
  else{t.dmg*=1.3;t.rate*=.93;t.range+=.4;if(t.type==='fantome'||t.fx==='scare')t.slowF=Math.max(.12,t.slowF-.03)}
  t.ring.scale.setScalar(t.range);
  // étoiles : 2 en ligne jusqu'au niveau 3, puis une couronne qui grandit
  const n=t.lv-1,top=TOWERS[t.type].top+.8,col=t.lv>=10?C.red:t.lv>=6?C.vi:t.lv>=3?C.yl:C.cy;
  t.lvl.clear();for(let i=0;i<n;i++){const st=toon(G(THREE.OctahedronGeometry,.2),col,.03);
    if(n<=2)at(st,(i-.5)*.55,top,0);else{const a=i/n*6.283,r=.45+Math.min(n,12)*.03;at(st,Math.sin(a)*r,top+(i>=12?.4:0),Math.cos(a)*r)}t.lvl.add(st)}
  burst(t.x,2.5,t.z,C.yl,14);const nt=tierVis(t);
  if(!free&&nt)announce(`${TOWERS[t.type].name} passe au palier ${TIERN[nt]} !`);
  else if(!free){announce(`${TOWERS[t.type].name} niveau ${t.lv} !${t.fx==='bank'?` Amélioré : ${t.up} (+${t.bankG} or toutes les ${t.bankI} s).`:''}`);sendTowers();tutoEvt('up')}
  save();
}

/* ---------- Pièges sur les chemins ---------- */
function placeTrap(kind,x,z,id){
  const T=TRAPS[kind],g=new THREE.Group();id=id??++trid;
  if(kind==='toile'){
    const pts=[];for(let i=0;i<8;i++){const a=i/8*6.283;pts.push(0,0,0,Math.cos(a)*T.r,0,Math.sin(a)*T.r)}
    for(const r of[.45,.9,1.35])for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283;pts.push(Math.cos(a)*r,0,Math.sin(a)*r,Math.cos(b)*r,0,Math.sin(b)*r)}
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    const web=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xffffff}));web.position.y=.09;g.add(web);
    const sp=new THREE.Group();sp.add(toon(sph(.28,10,8),C.ink,.03));for(const s of[-1,1])sp.add(at(flat(sph(.06,6,4),C.red),s*.1,.12,.22));
    for(let i=0;i<4;i++)for(const s of[-1,1]){const l=flat(cyl(.03,.03,.6,4),C.ink);l.rotation.z=s*1.1;l.rotation.y=(i-1.5)*.4;at(l,s*.3,.05,(i-1.5)*.15);sp.add(l)}
    at(sp,.3,.25,.2);g.add(sp);
  }else{
    const pu=toon(new THREE.CircleGeometry(T.r,18),0x6fc24a,0);pu.rotation.x=-Math.PI/2;pu.position.y=.08;pu.scale.set(1,.85,1);g.add(pu);
    const rim=flat(new THREE.RingGeometry(T.r,T.r+.12,24),C.ink);rim.rotation.x=-Math.PI/2;rim.position.y=.085;rim.scale.set(1,.85,1);g.add(rim);
    const bt=toon(cyl(.18,.28,.6,10),0x8a5cf0,.03);bt.rotation.z=1.4;at(bt,T.r*.7,.3,0);g.add(bt);
    g.userData.bub=[0,1,2].map(i=>{const b=toon(sph(.15,8,6),0xa8f07a,.02);at(b,(i-1)*.6,.2,(i%2-.5)*.5);g.add(b);return b});
  }
  at(g,x,0,z);scene.add(g);
  const big=kind==='toile'&&has('toiles');if(big)g.scale.setScalar(1.35);
  const tr={id,kind,x,z,g,r:T.r+(big?.6:0),life:T.life,charges:(T.charges||0)*(big?2:1),caught:new Set()};traps.push(tr);return tr;
}
function removeTrap(i){scene.remove(traps[i].g);traps.splice(i,1)}

/* ---------- Chauves ---------- */
function makePlane(o){
  const E=ENEMIES.avion,g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const fu=toon(cap(.7,3.2),0xd94f4f,.06);fu.rotation.x=Math.PI/2;body.add(fu);
  body.add(at(toon(box(6.4,.16,1.3),C.yl,.05),0,-.1,.2));
  body.add(at(toon(box(2.4,.12,.7),C.yl,.04),0,.1,-2.1));
  body.add(at(toon(box(.12,1.1,.8),0xd94f4f,.04),0,.6,-2.2));
  const prop=new THREE.Group();at(prop,0,0,2.45);body.add(prop);prop.add(toon(box(2.4,.18,.06),C.ink,.02));prop.add(at(toon(sph(.22,10,8),C.yl,.03),0,0,0));
  for(const s of[-1,1])body.add(at(toon(cyl(.05,.05,.9,6),C.ink,.02),s*.6,-.8,.8)),body.add(at(toon(cyl(.25,.25,.15,10),C.ink,.03),s*.6,-1.25,.8));
  // le pilote chauve, lunettes d'aviateur et écharpe
  const skin=new THREE.MeshToonMaterial({color:C.skin,gradientMap,emissive:0xffffff,emissiveIntensity:0});
  const head=new THREE.Mesh(sph(.42,16,12),skin);head.add(new THREE.Mesh(head.geometry,outMat(.04)));at(head,0,.75,.5);body.add(head);
  const sh=flat(sph(.12,10,8),0xffffff);sh.scale.set(1.3,.5,1);at(sh,-.12,.3,.15);head.add(sh);
  for(const s of[-1,1])head.add(at(toon(G(THREE.TorusGeometry,.12,.04,8,14),0x8a5a32,.02),s*.15,.05,.38));
  head.add(at(toon(G(THREE.TorusGeometry,.36,.08,8,16),C.wh,.02),0,-.38,0));
  const lab=label('CHAUVES AIRLINES',3.2,.5,'bold 34px Bangers, Impact','#ffd23f');lab.rotation.y=Math.PI/2;at(lab,.72,0,-.4);body.add(lab);
  const hair=new THREE.Group();hair.visible=false;head.add(hair);
  const bar=new THREE.Group();at(bar,0,2.2,0);g.add(bar);
  bar.add(new THREE.Mesh(G(THREE.PlaneGeometry,2.2,.26),flatMat(C.ink)));
  const fg=new THREE.Mesh(G(THREE.PlaneGeometry,2.1,.16),flatMat(C.pk));fg.position.z=.002;bar.add(fg);
  const x0=o&&o.x!=null?o.x:(Math.random()-.5)*50,z0=o&&o.x!=null?o.z:-84,x1=(Math.random()-.5)*10,z1=47;
  at(g,x0,8,z0);g.rotation.y=Math.atan2(x1-x0,z1-z0);scene.add(g);
  const hpMul=hpScale();
  const e={id:o&&o.id?o.id:++eid,g,head,hair,fg,bar,kind:'avion',hp:E.hp*hpMul,max:E.hp*hpMul,speed:E.speed*(OPT.hard?1.15:1),gold:E.gold,slow:0,stuck:0,t:0,flash:0,skin,tx:x0,tz:z0,
    b:0,d:0,lat:0,rem:999,fly:1,x0,z0,x1,z1,flen:Math.hypot(x1-x0,z1-z0),prop,dropped:false};
  enemies.push(e);byId.set(e.id,e);return e;
}
// difficulté : en mode difficile, les points de vie grimpent de 22 % par vague
// mode deck : plus dur (vie qui grimpe vite, plus de chauves) car les récompenses rendent les tours très fortes
function hpScale(){const w=Math.max(0,S.wave-1);return OPT.hard?(OPT.deck?1.3*Math.pow(1.25,w):1.2*Math.pow(1.22,w)):OPT.deck?1.15*Math.pow(1.17,w):1+.18*w}
function makeBaldie(kind,o){
  if(kind==='avion')return makePlane(o);
  const E=ENEMIES[kind],g=new THREE.Group();g.add(blob(.6));
  const body=toon(cap(.42,.55),E.shirt);at(body,0,.85,0);g.add(body);
  if(kind==='boss'){const tie=flat(G(THREE.ConeGeometry,.1,.45,4),C.red,.02);tie.rotation.x=Math.PI;at(tie,0,1.05,.4);g.add(tie)}
  if(kind==='motard'){for(const s of[-1,1])g.add(at(flat(sph(.05,6,4),0xd0d0e0),s*.18,1.15,.4))}
  if(kind==='culturiste'){body.scale.set(1.35,1,1.1);for(const s of[-1,1]){const a=toon(sph(.26,12,10),C.skin);at(a,s*.62,1.15,0);g.add(a);g.add(at(toon(sph(.2,10,8),C.skin),s*.66,.78,.05))}}
  if(kind==='pdg'){const tie=flat(G(THREE.ConeGeometry,.08,.4,4),C.red,.02);tie.rotation.x=Math.PI;at(tie,0,1.05,.42);g.add(tie);g.add(at(toon(box(.55,.4,.14),0x7a4a2a,.03),.6,.55,0))}
  if(kind==='papy'){const cane=toon(cyl(.04,.04,1.5,6),0x5a3218,.02);at(cane,.55,.75,.2);g.add(cane);g.add(at(toon(box(.3,.06,.06),0x5a3218,.02),.45,1.5,.2))}
  if(kind==='bebe'){g.add(at(toon(sph(.3,10,8),0xffffff,.03),0,.45,0))}
  const legs=[],arms=[],big=BIG.has(kind);
  for(const s of[-1,1]){const l=toon(cap(.13,.18),0x2b2b3a);at(l,s*.2,.2,0);g.add(l);legs.push(l)}
  const skin=new THREE.MeshToonMaterial({color:C.skin,gradientMap,emissive:0xffffff,emissiveIntensity:0});
  const head=new THREE.Mesh(sph(.45,20,14),skin);head.add(new THREE.Mesh(head.geometry,outMat(.045)));at(head,0,1.78,0);g.add(head);
  // reflet du crâne : le gag visuel
  const sh=flat(sph(.13,10,8),0xffffff);sh.scale.set(1.3,.5,1);at(sh,-.13,.33,.16);head.add(sh);
  head.add(at(flat(sph(.05,8,6),0xffffff),.05,.4,.05));
  for(const s of[-1,1]){const ear=new THREE.Mesh(sph(.11,8,6),skin);ear.add(new THREE.Mesh(ear.geometry,outMat(.03)));at(ear,s*.45,0,0);head.add(ear)}
  const eyes=[];for(const s of[-1,1]){const ey=flat(sph(.055,8,6),C.ink);at(ey,s*.15,.04,.41);head.add(ey);eyes.push(ey)}
  // bras sur pivot d'épaule (manche de la chemise + main) : ils balancent en marchant
  if(!E.fly&&kind!=='culturiste')for(const s of[-1,1]){const sh=at(new THREE.Group(),s*.47,1.25,0);g.add(sh);arms.push(sh);
    const sl=toon(cap(big?.14:.1,big?.42:.36),E.shirt);at(sl,s*.06,-.28,0);sl.rotation.z=s*.25;sh.add(sl);
    const hd=new THREE.Mesh(sph(big?.17:.12,10,8),skin);hd.add(new THREE.Mesh(hd.geometry,outMat(.03)));at(hd,s*.15,-.62,0);sh.add(hd)}
  // mini-boss et Grand Crâne : sourcils froncés, bouche, ils respirent et brandissent le poing
  if(big){for(const s of[-1,1]){const br=flat(box(.2,.05,.04),C.ink);br.rotation.z=s*-.45;at(br,s*.15,.15,.42);head.add(br)}
    const mo=flat(G(THREE.TorusGeometry,.1,.025,6,12,Math.PI),C.ink);at(mo,0,-.22,.42);head.add(mo)}
  const nose=new THREE.Mesh(sph(.09,8,6),skin);at(nose,0,-.06,.44);head.add(nose);
  if(kind==='classique'){const mu=toon(cap(.06,.25),0x5a3218,.02);mu.rotation.z=Math.PI/2;at(mu,0,-.17,.42);head.add(mu)}
  if(kind==='lunettes')for(const s of[-1,1]){const r=toon(G(THREE.TorusGeometry,.13,.035,8,16),C.ink,0);at(r,s*.16,.05,.42);head.add(r)}
  if(kind==='moine'){const t=toon(G(THREE.TorusGeometry,.42,.1,8,20),0x6b3e1c,.03);t.rotation.x=Math.PI/2;t.position.y=-.03;head.add(t)}
  if(kind==='boss'){for(const s of[-1,1]){const r=toon(G(THREE.TorusGeometry,.15,.04,8,16),C.yl,0);at(r,s*.17,.05,.42);head.add(r)}}
  if(kind==='bebe'){const pc=toon(G(THREE.TorusGeometry,.1,.035,6,12),C.pk,.02);at(pc,0,-.2,.47);head.add(pc);const cu=toon(G(THREE.TorusGeometry,.08,.03,6,10,4.5),0x6b3e1c,.02);at(cu,0,.47,.05);head.add(cu)}
  if(kind==='papy'){for(const s of[-1,1]){head.add(at(toon(sph(.14,8,6),0xf2f2f2,.02),s*.4,.1,-.05))}for(const s of[-1,1]){const r=toon(G(THREE.TorusGeometry,.12,.03,8,14),0xc0c0d0,0);at(r,s*.16,.05,.42);head.add(r)}const mu=toon(cap(.06,.25),0xf2f2f2,.02);mu.rotation.z=Math.PI/2;at(mu,0,-.17,.42);head.add(mu)}
  if(kind==='culturiste'){for(const s of[-1,1])head.add(at(flat(box(.12,.03,.02),C.ink),s*.15,.13,.42))}
  if(kind==='ninja'){const hb=toon(G(THREE.TorusGeometry,.44,.06,8,20),C.red,.02);hb.rotation.x=Math.PI/2;hb.position.y=.12;head.add(hb);const mk=flat(box(.7,.2,.1),0x1a1a24);at(mk,0,-.2,.37);head.add(mk)}
  if(kind==='mineur'){const hm=toon(sph(.48,14,8,0,6.3,0,1.5),0xffd23f,.03);hm.position.y=.06;head.add(hm);head.add(at(flat(sph(.1,8,6),0xfff6b0),0,.32,.36));
    const pk=new THREE.Group();pk.add(toon(cyl(.035,.035,1.1,6),0x5a3218,.02));const bl=toon(G(THREE.ConeGeometry,.06,.7,6),0x9a9aa8,.02);bl.rotation.z=Math.PI/2;at(bl,0,.5,0);pk.add(bl);at(pk,.55,.9,.15);pk.rotation.z=-.5;g.add(pk)}
  if(kind==='furtif'){const hb=toon(G(THREE.TorusGeometry,.44,.06,8,20),0x6b5aa8,.02);hb.rotation.x=Math.PI/2;hb.position.y=.12;head.add(hb);const mk=flat(box(.7,.2,.1),0x15101f);at(mk,0,-.2,.37);head.add(mk)}
  if(kind==='jetpack'){g.add(at(toon(box(.55,.65,.3),0x4a4a58,.03),0,.95,-.45));for(const s of[-1,1]){g.add(at(toon(cyl(.12,.12,.7,8),C.cy,.03),s*.22,.95,-.6));const f=flat(G(THREE.ConeGeometry,.12,.5,8),0xff8a1a);f.rotation.x=Math.PI;g.add(at(f,s*.22,.35,-.6))}}
  if(kind==='zeppelin'){const bl=toon(sph(1.6,16,10),0x9a7ad0,.06);bl.scale.set(1,.7,1.7);g.add(at(bl,0,3.4,0));g.add(at(toon(G(THREE.ConeGeometry,.5,.9,4),0x6b4ab0,.04),0,3.4,-2.6).rotateX(-Math.PI/2));
    g.add(at(toon(cyl(.7,.6,.5,10),0x8a5a32,.04),0,.3,0));for(const s of[-1,1])g.add(at(toon(cyl(.02,.02,2.2,4),0x3a2a1a,.01),s*.55,1.6,0))}
  if(kind==='chauvesouris')for(const s of[-1,1]){const w=toon(G(THREE.ConeGeometry,.55,1.5,3),0x2a1a34,.03);w.rotation.z=s*1.25;g.add(at(w,s*.9,1.1,-.1))}
  if(kind==='proviseur'){head.add(at(toon(box(.95,.08,.95),0x15101f,.02),0,.42,0));head.add(at(toon(cyl(.28,.28,.18,8),0x15101f,.02),0,.33,0));head.add(at(flat(sph(.06,6,4),C.yl),.4,.36,.4))}
  if(kind==='demolisseur'){head.add(at(toon(G(THREE.SphereGeometry,.47,14,8,0,6.3,0,1.5),0xffc21a,.03),0,.08,0));const hm=new THREE.Group();hm.add(toon(cyl(.05,.05,1.3,6),0x5a3218,.02));hm.add(at(toon(box(.42,.3,.3),0x6a6a78,.03),0,.65,0));at(hm,.6,.9,.1);g.add(hm)}
  if(kind==='astronome'){const ht=toon(G(THREE.ConeGeometry,.36,1,10),0x2d3a7a,.03);at(ht,0,.75,0);head.add(ht);for(let i=0;i<3;i++)head.add(at(flat(sph(.05,6,4),C.yl),Math.sin(i*2.1)*.22,.55+i*.15,Math.cos(i*2.1)*.22))}
  if(kind==='gorgone'){for(let i=0;i<8;i++){const a=i/8*Math.PI*2,sn=toon(cap(.05,.3),0x3d8a5a,.02);at(sn,Math.sin(a)*.34,.3,Math.cos(a)*.34);sn.rotation.set(Math.cos(a)*.9,0,-Math.sin(a)*.9);head.add(sn)}
    for(const s of[-1,1])head.add(at(flat(sph(.07,8,6),0x7dffb0),s*.15,.04,.42))}
  if(kind==='chauvermoi'){const fl=new THREE.Group();fl.add(toon(cyl(.035,.035,1.8,6),0x5a3218,.02));const fm=new THREE.Mesh(G(THREE.PlaneGeometry,.8,.5),new THREE.MeshToonMaterial({color:0xffffff,gradientMap,side:THREE.DoubleSide}));at(fm,.4,.65,0);fl.add(fm);at(fl,.6,1.2,.1);g.add(fl);
    for(const s of[-1,1])head.add(at(flat(sph(.06,8,6),0x7ad7ff),s*.15,-.08,.42));const pa=flat(box(.32,.1,.02),0xf2d6b0);pa.rotation.z=.6;at(pa,.18,.3,.33);head.add(pa);const pb=pa.clone();pb.rotation.z=-.6;head.add(pb)}
  if(kind==='sphynx'){skin.color.set(0xe8b8b0);for(const s of[-1,1]){const er=new THREE.Mesh(G(THREE.ConeGeometry,.2,.45,8),skin);at(er,s*.3,.42,0);er.rotation.z=-s*.25;head.add(er);const ei=flat(G(THREE.ConeGeometry,.1,.24,6),C.pk);at(ei,s*.3,.4,.07);ei.rotation.z=-s*.25;head.add(ei);
      const ey=flat(sph(.11,10,8),C.yl);ey.scale.set(.8,1.1,.5);head.add(at(ey,s*.16,.06,.38));const pu=flat(sph(.045,8,6),C.ink);pu.scale.set(.45,1.5,1);head.add(at(pu,s*.16,.05,.44));
      for(const w of[-1,1]){const wh=flat(box(.35,.012,.012),0xffffff);wh.rotation.z=w*.15;at(wh,s*.32,-.12+w*.03,.38);head.add(wh)}}
    for(let i=0;i<3;i++)head.add(at(flat(box(.22-i*.04,.015,.02),0xc08a84),0,.3+i*.06,.33-i*.03));
    const tl=new THREE.Mesh(cap(.06,.8),skin);at(tl,0,.6,-.5);tl.rotation.x=-.8;g.add(tl);g.add(at(flat(sph(.1,8,6),0xffd23f),0,1.15,.38))}
  if(kind==='motard'){const gl=flat(box(.55,.12,.06),C.ink);at(gl,0,.05,.43);head.add(gl);const bd=toon(G(THREE.ConeGeometry,.14,.3,8),0x3a2a1a,.02);bd.rotation.x=Math.PI;at(bd,0,-.36,.34);head.add(bd)}
  const hair=new THREE.Group();hair.visible=false;head.add(hair);
  for(let i=0;i<10;i++){const r=i/10*Math.PI*2;const h=toon(G(THREE.ConeGeometry,.09,.35,8),0x6b3e1c,.02);at(h,Math.sin(r)*.25,.38,Math.cos(r)*.25);h.rotation.set(Math.cos(r)*.6,0,-Math.sin(r)*.6);hair.add(h)}
  const bar=new THREE.Group();at(bar,0,2.6,0);g.add(bar);
  bar.add(new THREE.Mesh(G(THREE.PlaneGeometry,1.08,.2),flatMat(C.ink)));
  const fg=new THREE.Mesh(G(THREE.PlaneGeometry,1,.12),flatMat(C.pk));fg.position.z=.002;bar.add(fg);
  g.scale.setScalar(E.size);
  const b=o&&o.b!=null?o.b:Math.random()*3|0,P=PATHS[b];
  // furtif : matériaux propres et transparents (on ne touche pas aux matériaux partagés)
  if(E.stealth)g.traverse(m=>{if(m.material&&m!==g){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.28}});
  const x=o&&o.x!=null?o.x:P.pts[0][0],z=o&&o.x!=null?o.z:P.pts[0][1];
  at(g,x,0,z);scene.add(g);
  const hpMul=hpScale();
  const e={id:o&&o.id?o.id:++eid,g,head,hair,fg,bar,kind,hp:E.hp*hpMul,max:E.hp*hpMul,speed:E.speed*(.9+Math.random()*.2)*(OPT.hard?1.15:1),gold:E.gold,slow:0,stuck:0,t:Math.random()*6,flash:0,skin,tx:x,tz:z,
    b,d:o&&o.d?o.d:0,lat:(Math.random()-.5)*1.1,rem:P.len,dashT:Math.random()*3,fall:0,freezeT:2+Math.random()*2,digAt:E.dig?(BRANCHES[b].side?P.L[1]+8:BRIDGE_D+20)+Math.random()*6:0};
  // volants : ligne droite au-dessus de tout, du sud vers le donjon (comme l'avion)
  if(E.fly){const x0=o&&o.x!=null?o.x:(Math.random()-.5)*50,z0=o&&o.x!=null?o.z:-84,x1=(Math.random()-.5)*10,z1=47;
    Object.assign(e,{fly:1,x0,z0,x1,z1,flen:Math.hypot(x1-x0,z1-z0),dropped:true,flyH:E.flyH,rem:Math.hypot(x1-x0,z1-z0)});g.position.set(x0,E.flyH,z0);g.rotation.y=Math.atan2(x1-x0,z1-z0)}
  Object.assign(e,{legs,arms,eyes,body,big,ph:Math.random()*6,blink:1+Math.random()*3,fist:3+Math.random()*3});
  enemies.push(e);byId.set(e.id,e);return e;
}
function removeEnemy(i){const e=enemies[i];scene.remove(e.g);e.skin.dispose();enemies.splice(i,1);byId.delete(e.id)}

const {chromium}=require(process.env.HOME+'/cqp/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:1000,height:600},serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:3907/');await p.evaluate(()=>{localStorage.setItem('cqp-story','1');localStorage.setItem('cqp-tuto','1')});await p.reload();await p.waitForTimeout(2000);
for(const s of['#go','#oDeck','#setupGo']){const el=await p.$(s);if(el&&await el.isVisible())await el.click().catch(()=>{});await p.waitForTimeout(700)}
await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const Q=__cqp,o={};
  const es=['jetpack','zeppelin','chauvesouris'].map(k=>Q.makeBaldie(k,{x:0,z:-20}));o.flyY=es.map(e=>+e.g.position.y.toFixed(1));
  let sp=null;for(let x=-6;x<=6&&!sp;x+=1)for(let z=-26;z<=-14&&!sp;z+=1)if(Q.canBuild(x,z))sp=[x,z];
  const rt=Q.placeTower('reacteur',Q.freePad(sp[0],sp[1]));const ground=Q.makeBaldie('classique',{});
  o.reacteur={air:Q.canHit(rt,es[0]),ground:Q.canHit(rt,ground)};
  let sp2=null;for(let x=-12;x<=12&&!sp2;x+=1)for(let z=-30;z<=-10&&!sp2;z+=1)if(Q.canBuild(x,z)&&Math.hypot(x-sp[0],z-sp[1])>3)sp2=[x,z];
  const g=Q.placeTower('gargouille',Q.freePad(sp2[0],sp2[1]));Q.S().gold=500;const a=Q.placeTower('archer',Q.freePad(sp2[0]+3,sp2[1]));
  Q.specialize(a);o.spec1=[a.spec,Q.canHit(a,es[0]),Q.canHit(a,ground)];Q.specialize(a);o.spec2=[a.spec,Q.canHit(a,es[0]),Q.canHit(a,ground)];
  Q.specialize(g);o.gargSpec=g.spec;o.gold=Q.S().gold;
  window._es=es;return o});
console.log(JSON.stringify(r));
await p.waitForTimeout(3000);console.log(await p.evaluate(()=>_es.map(e=>[e.kind,Math.round(e.d),e.hp>0,+e.g.position.z.toFixed(0)])));
// tuer le zeppelin : doit larguer 5 chauves
const n0=await p.evaluate(()=>{_es[1].hp=0;return __cqp.enemies.length});await p.waitForTimeout(800);console.log('enemies',n0,'->',await p.evaluate(()=>__cqp.enemies.length));
await p.screenshot({path:'/tmp/air.png'});await b.close()})();

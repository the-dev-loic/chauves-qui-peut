const {chromium,devices}=require(process.env.HOME+'/cqp/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:3907/');await p.evaluate(()=>{localStorage.setItem('cqp-story','1');localStorage.setItem('cqp-tuto','1')});await p.reload();await p.waitForTimeout(2000);
for(const s of['#go','#oDeck','#setupGo']){const el=await p.$(s);if(el&&await el.isVisible())await el.tap().catch(()=>{});await p.waitForTimeout(700)}
await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const Q=__cqp,out={};const spots=[];
  for(let x=-30;x<=30&&spots.length<40;x+=1.5)for(let z=-40;z<=40&&spots.length<40;z+=1.5)if(Q.canBuild(x,z)&&!spots.some(s=>Math.hypot(s[0]-x,s[1]-z)<2.2))spots.push([x,z]);
  // trouver un groupe de spots proches
  const c0=spots.find(s=>spots.filter(o=>Math.hypot(o[0]-s[0],o[1]-s[1])<4.6).length>=5);const near=spots.filter(o=>Math.hypot(o[0]-c0[0],o[1]-c0[1])<4.6);
  const put=(k,i,lv=1)=>Q.placeTower(k,Q.freePad(near[i][0],near[i][1]),lv);
  const s=put('sorcier',0);const ch=put('chaudron',1);out.duo=Q.affinity('sorcier',s.x,s.z,s).m;
  const a=put('archer',2);out.duoRival=Q.affinity('sorcier',s.x,s.z,s).m;
  const me=put('metronome',3);out.rate=Q.aura(s).rate;const mn=put('mentor',4);out.rateMentor=Q.aura(s).rate;
  const up=Q.relevel(a,3);out.lv3=up.lv;const t2=Q.towers.find(t=>t.id===up.id);
  Q.bossPower({kind:'proviseur'},'down',{x:c0[0],z:c0[1]});out.afterDown=Q.towers.find(t=>t.id===up.id).lv;
  const e={kind:'demolisseur'};const n0=Q.towers.length;Q.bossPower(e,'wreck',{x:c0[0],z:c0[1]});Q.bossPower(e,'wreck',{x:c0[0],z:c0[1]});out.wreck=n0+'->'+Q.towers.length;
  const g=put('gardien',near.length>5?5:0);const n1=Q.towers.length;const e2={kind:'demolisseur'};Q.bossPower(e2,'wreck',{x:c0[0],z:c0[1]});out.guardBlock=!e2.wT?'protégé':'visé';
  const e3={kind:'astronome'};Q.bossPower(e3,'meteor',{x:c0[0],z:c0[1]});Q.bossPower(e3,'meteor',{x:c0[0],z:c0[1]});out.meteorDone=!e3.mz;
  out.spots=near.length;return out});
console.log(JSON.stringify(r));
await p.evaluate(()=>__cqp.menuOpen());await p.waitForTimeout(500);console.log('paused',await p.evaluate(()=>__cqp.paused));await p.screenshot({path:'/tmp/menu.png'});
await p.tap('#wikiBtn');await p.waitForTimeout(400);await p.tap('[data-t="a"]');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/wikiA.png'});
console.log('menu closed',await p.evaluate(()=>document.getElementById('gmenu').style.display));
await b.close()})();

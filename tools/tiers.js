const {chromium}=require(process.env.HOME+'/cqp/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:1000,height:600},serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:3907/');await p.evaluate(()=>{localStorage.setItem('cqp-story','1');localStorage.setItem('cqp-tuto','1')});await p.reload();await p.waitForTimeout(2000);
for(const s of['#go','#oDeck','#setupGo']){const el=await p.$(s);if(el&&await el.isVisible())await el.click().catch(()=>{});await p.waitForTimeout(700)}
await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const Q=__cqp,sp=[];for(let x=-30;x<=30;x+=1)for(let z=-30;z<=30;z+=1)if(Q.canBuild(x,z)&&Q.canBuild(x+4,z)&&Q.canBuild(x+8,z)&&Q.canBuild(x+12,z)&&!sp.length)sp.push([x,z]);
  const [x,z]=sp[0];const L=[1,4,7,10].map((lv,i)=>{const t=Q.placeTower('griffe',Q.freePad(x+i*4,z),lv);return [t.lv,t.tier||0,Q.TOWERS[t.type].name]});
  Q.hero.position.set(x+6,0,z+6);Q.setYaw&&Q.setYaw(0);return {L,x,z,cat:Q.TOWERS.catapulte.name}});
console.log(JSON.stringify(r));await p.waitForTimeout(2500);await p.screenshot({path:'/tmp/tiers.png'});await b.close()})();

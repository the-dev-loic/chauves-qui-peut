const {chromium}=require(process.env.HOME+'/cqp/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage();
const svg=fs.readFileSync(process.env.HOME+'/cqp/site/favicon.svg','utf8');
for(const n of[180,192,512]){await p.setViewportSize({width:n,height:n});
await p.setContent(`<body style="margin:0;background:#1a1236;display:grid;place-items:center;width:${n}px;height:${n}px">${svg.replace('<svg',`<svg width="${n*.78}" height="${n*.78}"`)}</body>`);
await p.screenshot({path:process.env.HOME+`/cqp/site/icon-${n}.png`});}
await b.close()})();

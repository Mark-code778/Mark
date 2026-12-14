// node preview.js [номера сцен...] → preview/scene-NN.png (кадр в конце сцены)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const errs=[];p.on('console',m=>{if(m.type()!=='log')errs.push(m.text())});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve('video.html'));await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
const sc=await p.evaluate(()=>SCENES.map(s=>[s.t0,s.t1]));const want=process.argv.slice(2).map(Number);
require('fs').mkdirSync('preview',{recursive:true});
for(let i=0;i<sc.length;i++){if(want.length&&!want.includes(i+1))continue;
 await p.evaluate(t=>renderAt(t),sc[i][1]-0.06);await p.waitForTimeout(30);
 await p.screenshot({path:`preview/scene-${String(i+1).padStart(2,'0')}.png`});}
console.log(sc.length,'scenes',errs.join('\n'));await b.close();})();

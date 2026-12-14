// node render.js → out/frames/*.jpg + out/events.json (время появления плашек и смен сцен для звуков)
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
const FPS=30,W=3;
(async()=>{const t0=Date.now();fs.rmSync('out/frames',{recursive:true,force:true});fs.mkdirSync('out/frames',{recursive:true});
const b=await chromium.launch();
const pages=await Promise.all(Array.from({length:W},async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});
 await p.goto('file://'+path.resolve('video.html'));await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);return p;}));
const ev=await pages[0].evaluate(()=>{const d=document.createElement('div');return SCENES.map(s=>{d.innerHTML=s.html;
 return {t0:s.t0,els:[...d.querySelectorAll('.el')].filter(e=>e.dataset.anim!=='none').map(e=>({at:+e.dataset.at,anim:e.dataset.anim}))}})});
fs.writeFileSync('out/events.json',JSON.stringify(ev));
const DUR=await pages[0].evaluate(()=>DUR);const N=Math.ceil(DUR*FPS);let done=0;
await Promise.all(pages.map(async(p,k)=>{for(let i=k;i<N;i+=W){await p.evaluate(t=>renderAt(t),i/FPS);
 await p.screenshot({path:`out/frames/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:95});
 if(++done%300===0)console.log(done+'/'+N);}}));
await b.close();console.log('кадров',N,'за',((Date.now()-t0)/1000).toFixed(0),'с');})();

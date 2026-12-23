const {chromium}=require('playwright');const fs=require('fs');
const [,,w,n,fps,out]=process.argv;(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/film/index.html');await p.waitForFunction('window.READY');const N=Math.round(await p.evaluate('END')*fps);fs.mkdirSync(out,{recursive:true});
const c=await p.context().newCDPSession(p);
for(let f=+w;f<N;f+=+n){const t=f/fps;const sp=await p.evaluate(t=>camSpeed(t),t);const k=Math.max(3,Math.min(20,Math.ceil(sp*.55/fps/7)));
 for(let i=0;i<k;i++){await p.evaluate(t=>{seek(t);return new Promise(r=>requestAnimationFrame(()=>r()))},t+(i/k)*.55/fps);
 const r=await c.send('Page.captureScreenshot',{format:'jpeg',quality:96});fs.writeFileSync(`${out}/${String(f).padStart(5,'0')}_${String(i).padStart(2,'0')}.jpg`,Buffer.from(r.data,'base64'))}
 fs.writeFileSync(`${out}/${String(f).padStart(5,'0')}.ok`,'')}
await b.close()})()

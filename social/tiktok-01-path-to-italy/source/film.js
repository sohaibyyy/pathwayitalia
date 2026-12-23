const B=TL.B,T=TL.start,W=TL.words,END=TL.end,HX=540,HY=1180;
const w=(n,re,k=0)=>W[n].filter(x=>re.test(x[0]))[k][1];
/* ---------- path ---------- */
const P=IT.polys[0],N=P.length,cum=[0];for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N];cum.push(cum[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
const LEN=cum[N];const at=s=>{s=((s%LEN)+LEN)%LEN;let lo=0,hi=N;while(hi-lo>1){const m=(lo+hi)>>1;cum[m]<=s?lo=m:hi=m}const f=(s-cum[lo])/(cum[lo+1]-cum[lo]),a=P[lo],b=P[(lo+1)%N];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
const STEP=40,M=Math.round(LEN/STEP),raw=[...Array(M)].map((_,i)=>at(i*LEN/M));
const blur=(arr,r)=>arr.map((_,i)=>{let x=0,y=0,q=0;for(let k=-r;k<=r;k++){const g=Math.exp(-2*(k/r)**2),p=arr[(i+k+arr.length)%arr.length];x+=p[0]*g;y+=p[1]*g;q+=g}return[x/q,y/q]});
const smo=blur(raw,11),wide=blur(raw,26);let ang=[];for(let i=0;i<M;i++){const a=wide[(i-4+M)%M],b=wide[(i+4)%M];let t=Math.atan2(b[1]-a[1],b[0]-a[0]);if(i){while(t-ang[i-1]>Math.PI)t-=2*Math.PI;while(t-ang[i-1]<-Math.PI)t+=2*Math.PI}ang.push(t)}
const lerp=(a,b,f)=>a+(b-a)*f;
const cam=s=>{const u=((s%LEN)+LEN)%LEN/LEN*M,i=Math.floor(u)%M,j=(i+1)%M,f=u-Math.floor(u),turn=Math.floor(s/LEN)*2*Math.PI;let b=ang[j];if(j===0)b+=2*Math.PI;return{x:lerp(smo[i][0],smo[j][0],f),y:lerp(smo[i][1],smo[j][1],f),a:lerp(ang[i],b,f)+turn}};
/* ---------- stations ---------- */
const S=[9150,10550,13200,17250,20300,22900,24850],SHY=1230;
const cues=[0,T.s1,T.s2,T.s3,T.s4,T.s5,T.s6];
const SKY=['#2f4f5a','#b5603c','#223a43','#efe06a','#b5603c','#2f4f5a','#efe06a'];
/* ---------- dom ---------- */
const world=document.getElementById('world'),sky=document.getElementById('sky'),ns='http://www.w3.org/2000/svg';
const h=(p,html,css='',cls='')=>{const d=document.createElement('div');d.className=cls;d.style.cssText=css;d.innerHTML=html;p.appendChild(d);return d};
const pic=(p,src,x,y,wd,css='')=>{const g=h(p,`<img class="st" src="a/${src}" style="position:static;width:${wd}px">`,`left:${x}px;top:${y}px;${css}`);return g};
const place=(d,i)=>{const c=cam(S[i]);d.style.transform=`translate(${c.x-HX}px,${c.y-HY}px) rotate(${c.a}rad)`};
const back=[],front=[];
S.forEach((_,i)=>{const d=h(world,'','','sc');place(d,i);back.push(d)});
const dp=q=>'M'+q.map(a=>a.join(' ')).join('L')+'Z';
// path string that begins at S[0] so the drawn line starts where the camera starts
let rot=[at(S[0])];{const k=cum.findIndex(c=>c>S[0]);for(let i=0;i<N;i++)rot.push(P[(k+i)%N]);}
const svg=document.createElementNS(ns,'svg');svg.setAttribute('width',10);svg.setAttribute('height',10);
svg.innerHTML=`<defs><pattern id="g" width="1024" height="1024" patternUnits="userSpaceOnUse"><image href="a/grain.png" width="1024" height="1024"/></pattern></defs>
<g id="isl">${IT.polys.slice(1).map(q=>`<path d="${dp(q)}" fill="#f7f2e8" stroke="#a04f2e" class="is"/>`).join('')}</g>
<path d="${dp(P)}" fill="#1e1a17" opacity=".22" transform="translate(6,16)" id="lsh"/>
<clipPath id="cl"><path d="${dp(P)}"/></clipPath><path d="${dp(P)}" fill="#d8caae"/><g clip-path="url(#cl)" fill="none" stroke-linejoin="round">${[[1560,'#cdbd9d','#e0d3ba'],[1210,'#d3c5a8','#e9dfcc'],[860,'#ddd1ba','#f7f2e8']].map(([q,e,c])=>`<path d="${dp(P)}" stroke="${e}" stroke-width="${q+14}"/><path d="${dp(P)}" stroke="${c}" stroke-width="${q}"/>`).join('')}</g><path d="${dp(P)}" fill="url(#g)"/>
<path id="trail" d="${dp(P)}" fill="none" stroke="#2b2420" stroke-opacity=".16" stroke-width="5" stroke-dasharray="4 22" stroke-linecap="round"/>
<path id="line" d="M${rot.map(a=>a.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#a04f2e" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>`;
world.appendChild(svg);const line=svg.querySelector('#line'),LL=line.getTotalLength();line.style.strokeDasharray=LL+' '+LL;
S.forEach((_,i)=>{const d=h(world,'','','sc');place(d,i);front.push(d)});
/* ---------- helpers ---------- */
const tl=gsap.timeline({paused:true});
const ln=(p,html,css,cls,t,o={})=>{const d=h(p,`<div>${html}</div>`,css,'ln '+cls);tl.fromTo(d.firstChild,{yPercent:112},{yPercent:0,duration:o.d||.5,ease:'expo.out'},t);return d};
const strip=(p,html,css,cls,t,r=-2,dx=-60)=>{const d=h(p,html,css,'strip '+cls);tl.fromTo(d,{autoAlpha:0,x:dx,rotation:r*3.2,clipPath:'inset(-30% 100% -40% -10%)'},{autoAlpha:1,x:0,rotation:r,clipPath:'inset(-30% -10% -40% -10%)',duration:.42,ease:'power4.out'},t);return d};
const head=(i,n,verb,t,dark)=>{const c=dark?'var(--ink)':'var(--ivory)',nc=dark?'var(--terd)':'var(--yel)';
 const a=ln(front[i],n,`left:76px;top:168px;height:262px;font-size:270px;line-height:232px;color:${nc};padding-right:14px`,'num',t-.12);
 const b=ln(front[i],verb,`left:${76+a.offsetWidth+16}px;top:232px;height:208px;font-size:${verb.length>8?142:172}px;line-height:172px;color:${c};padding-right:20px`,'verb',t+.12);return[a,b]};
const out=(els,t,v={})=>tl.to(els,{autoAlpha:0,duration:.22,ease:'power2.in',...v},t);
const gate=(el,t)=>tl.set(el,{visibility:'hidden'},0).set(el,{visibility:'visible'},Math.max(0.001,t));
const rise=(el,y,t,o={})=>gate(el,t)&&tl.fromTo(el,{y:y,rotation:o.r0||0},{y:0,rotation:o.r||0,duration:o.d||.7,ease:o.e||'back.out(1.25)'},t);
/* ---------- S0 hook ---------- */
{const b=back[0],f=front[0];
 const sun=h(b,'','left:150px;top:560px;width:780px;height:780px;border-radius:50%;background:var(--terd)');h(sun,'','border-radius:50%','grain');
 const ap=h(b,'','left:215px;top:528px;width:650px;height:840px;transform-origin:50% 90%');
 h(ap,`<img class="st" src="a/apollo.png" style="position:static;width:650px">`,'left:0;top:0');
 // mortarboard
 const cap=h(ap,`<svg class="st" width="640" height="330" viewBox="0 0 640 330" style="overflow:visible">
 <g stroke="#fbf7ee" stroke-width="22" stroke-linejoin="round"><path d="M150 176 L150 262 Q318 330 486 250 L486 168Z"/><path d="M18 118 L330 14 L622 104 L318 226Z"/></g>
 <path d="M150 176 L150 262 Q318 330 486 250 L486 168Z" fill="#1f1a17"/><path d="M150 200 L150 262 Q318 330 486 250 L486 190 Q318 262 150 200Z" fill="#2b2420"/>
 <path d="M18 118 L330 14 L622 104 L318 226Z" fill="#2f2824"/><path d="M18 118 L318 226 L622 104 L622 113 L318 237 L18 127Z" fill="#15110f"/>
 <path d="M18 118 L330 14 L622 104 L318 226Z" fill="url(#g)"/>
 <path d="M322 116 Q200 128 92 168 L88 262" fill="none" stroke="#efe06a" stroke-width="9" stroke-linecap="round"/><path d="M74 258 L104 258 L112 344 L64 344Z" fill="#efe06a"/><path d="M76 268H103M84 290V342M94 290V342" stroke="#b9a93b" stroke-width="4"/><ellipse cx="322" cy="116" rx="15" ry="9" fill="#efe06a"/></svg>`,'left:12px;top:-92px;transform-origin:0 0;transform:scale(.92) rotate(-5deg)');
 tl.fromTo(ap,{y:560,rotation:-5},{y:0,rotation:0,duration:.75,ease:'back.out(1.15)'},0);
 tl.fromTo(cap,{y:-1050,rotation:-40,scale:.93},{y:0,rotation:-5,scale:.93,duration:.5,ease:'power3.in'},.42).to(ap,{scaleY:.965,scaleX:1.02,duration:.07},.92).to(ap,{scaleY:1,scaleX:1,duration:.4,ease:'elastic.out(1,.5)'},.99);
 tl.fromTo(sun,{scale:.55},{scale:1,duration:.9,ease:'expo.out'},0);
 const n=h(b,'€157','left:0;width:1080px;text-align:center;top:112px;font-size:440px;color:var(--yel);letter-spacing:-.05em','num');b.insertBefore(n,ap);
 tl.fromTo(n,{scale:1.05,y:24},{scale:1,y:0,duration:.6,ease:'expo.out'},0);
 const a=strip(f,'a year','left:760px;top:520px;font-size:70px','y',w('h1',/^a$/)-.5,4,60);
 const u=strip(f,"at Europe's oldest university",'left:76px;top:1150px;font-size:62px','',T.h2+.3,-2.5);
 const u2=strip(f,'University of Bologna','left:336px;top:1242px;font-size:46px','t',w('h2',/go/),-1.5,60);
 const u3=h(f,'Minimum yearly fee 2026/27.<br>What you pay depends on income.','left:76px;top:1352px;font-size:40px;color:var(--ink);font-weight:600;line-height:1.25;letter-spacing:-.01em','');
 tl.fromTo(u3,{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.35},w('h2',/go/)+.25);
 out([u,u2,u3],T.h3-.16);
 const v1=strip(f,"Here's how.",'left:76px;top:1140px;font-size:112px;font-family:PF;font-weight:900;padding:14px 34px 30px','y',T.h3-.02,-3);
 const v2=strip(f,'6 steps, start to finish','left:256px;top:1296px;font-size:62px','d',w('h3',/six/)-.12,-1.5,60);}
/* ---------- S1 choose ---------- */
{const i=1,t=T.s1,b=back[i],f=front[i];head(i,'1','Choose',t);
 ln(f,'Shortlist degrees taught in English','left:78px;top:440px;height:66px;font-size:51px;color:var(--ivory)','sup',w('s1',/shortlist/i)-.1);
 const sun=h(b,'','left:560px;top:560px;width:430px;height:430px;border-radius:50%;background:var(--yel)');h(sun,'','border-radius:50%','grain');rise(sun,800,t-.2,{d:1.1,e:'expo.out'});
 const D=[['duomo.png',-70,560,600,'Milan',96,1050,.0],['tower.png',500,520,170,'Bologna',430,936,.16],['pisa.png',820,690,232,'Pisa',842,1070,.34],['colosseum.png',400,925,790,'Rome',566,1096,.5]];
 D.forEach(([s,x,y,wd,nm,lx,ly,d],k)=>{const e=pic(b,s,x,y,wd,'transform-origin:50% 100%');rise(e,860,t+.05+d,{d:.75,r0:k%2?5:-5,r:s=='pisa.png'?1.5:0});strip(f,nm,`left:${lx}px;top:${ly}px;font-size:44px;padding:12px 20px 15px`,k==1?'y':'',t+.55+d,k%2?3:-3)});
 const m=w('s1',/^8$/);
 ln(f,'8 to 12 months','left:76px;top:1250px;height:150px;font-size:126px;line-height:126px;color:var(--terd);padding-right:20px','verb',m-.3);
 ln(f,'before you want to start','left:80px;top:1394px;height:66px;font-size:51px;color:var(--ink)','sup',m);}
/* ---------- S2 documents ---------- */
{const i=2,t=T.s2,f=front[i];head(i,'2','Documents',t);
 const rows=(n,wd,y0,g)=>[...Array(n)].map((_,k)=>`<rect x="34" y="${y0+k*g}" width="${wd*(.58+.4*Math.abs(Math.sin(k*2.3+1)))}" height="7" fill="#2b2420" opacity=".22"/>`).join('');
 const doc=(x,y,W_,H_,r,html,t0,fx)=>{const d=h(f,html+'<div class="grain"></div>',`left:${x}px;top:${y}px;width:${W_}px;height:${H_}px`,'paper st2');gate(d,t0-.2);tl.fromTo(d,{y:-1300,x:fx,rotation:r*5},{y:0,x:0,rotation:r,duration:.42,ease:'power3.out'},t0-.2);return d};
 const ttl=(s,c='var(--ink)',z=48,x=32,y=26)=>`<div style="left:${x}px;top:${y}px;font-family:PF;font-weight:900;font-size:${z}px;line-height:1;color:${c};letter-spacing:-.02em">${s}</div>`;
 doc(470,470,540,390,5,`<div style="inset:14px;border:3px solid var(--terb,#b5603c)"></div>${ttl('Diploma','var(--terd)',74,48,52)}<svg width="540" height="390" style="left:0;top:0">${rows(3,360,160,28).replace(/x="34"/g,'x="52"')}<g transform="translate(104 300)"><path d="M-26 20L-40 92L-8 70L6 96L24 24Z" fill="#a04f2e"/><circle r="48" fill="#d2457a"/><circle r="36" fill="none" stroke="#fbf8f1" stroke-width="3"/><path d="M-15 0l10 12l21-24" fill="none" stroke="#fbf8f1" stroke-width="7"/></g></svg>`,w('s2',/diploma/),300);
 doc(556,770,420,470,-4,`${ttl('Transcripts','var(--ink)',62)}<svg width="420" height="470" style="left:0;top:0"><g font-family="MO" font-size="27" fill="#2b2420">${[['Maths','9'],['Economics','8'],['History','9'],['Physics','8'],['English','10']].map(([a,b],k)=>`<text x="34" y="${158+k*58}">${a}</text><text x="384" y="${158+k*58}" text-anchor="end" font-weight="700">${b}</text><path d="M34 ${174+k*58}H386" stroke="#2b2420" stroke-opacity=".2" stroke-width="2"/>`).join('')}</g></svg>`,w('s2',/transcripts/),300);
 doc(60,850,430,400,4,`<div style="inset:0;background:var(--yel)"></div>${ttl('English test','var(--ink)',62)}<svg width="430" height="400" style="left:0;top:0"><g font-family="DM" font-weight="700" font-size="31" fill="#2b2420">${['Reading','Listening','Writing','Speaking'].map((a,k)=>`<text x="34" y="${156+k*60}">${a}</text><rect x="196" y="${134+k*60}" width="196" height="24" fill="#2b2420" opacity=".14"/><rect x="196" y="${134+k*60}" width="${[176,160,150,168][k]}" height="24" fill="#2f4f5a"/>`).join('')}</g></svg>`,w('s2',/English/),-300);
 doc(420,1010,540,350,-3,`${ttl('Motivation letter','var(--ink)',58)}<div style="left:34px;top:112px;font-family:HW;font-size:39px;line-height:52px;color:#2f4f5a;white-space:nowrap">Dear admissions team,<br>I have wanted to study<br>in Italy ever since</div>`,w('s2',/motivation/),300);
 // passport last in z, first in time
 const pp=doc(74,476,360,470,-6,`<div style="inset:0;background:#7c2f2a;border-radius:16px"></div><div style="left:0;width:360px;top:44px;text-align:center;font-family:DM;font-weight:800;font-size:46px;letter-spacing:.06em;color:var(--yel)">PASSPORT</div><img src="a/apollo_id.jpg" style="left:92px;top:122px;width:176px;height:226px;object-fit:cover;border:7px solid #fbf8f1"><div style="left:0;width:360px;top:374px;text-align:center;font-family:MO;font-weight:700;font-size:31px;color:var(--ivory)">APOLLO</div>`,t+.62,-300);pp.style.borderRadius='16px';f.insertBefore(pp,f.children[2]);
 ln(f,'Some need an apostille.','left:78px;top:1392px;height:66px;font-size:51px;color:var(--ink)','sup',w('s2',/English/)+.1);}
/* ---------- S3 apply ---------- */
{const i=3,t=T.s3,f=front[i],b=back[i];head(i,'3','Apply',t,true);
 ln(f,'Direct to each university','left:78px;top:440px;height:66px;font-size:51px;color:var(--ink)','sup',t+.45);
 const cal=h(f,'','left:210px;top:560px;width:660px;height:660px;perspective:1800px;transform-origin:50% 0');
 h(cal,'','left:0;top:0;width:660px;height:640px;background:#cfc3ab;box-shadow:8px 18px 30px rgba(20,18,15,.35)');
 const mon=[['APR',30,'University 4','#2f4f5a'],['MAR',12,'University 3','#a04f2e'],['JAN',22,'University 2','#2f4f5a'],['NOV',9,'University 1','#a04f2e']];
 const pages=mon.map(([m,d,u,c],k)=>{const p=h(cal,`<div style="left:0;top:0;width:660px;height:150px;background:${c}"></div><div style="left:36px;top:34px;font-family:DM;font-weight:900;font-size:92px;line-height:86px;color:var(--ivory);letter-spacing:-.01em">${m}</div><div style="right:34px;top:62px;font-weight:700;font-size:38px;color:var(--ivory);white-space:nowrap">${u}</div>
 <svg width="660" height="620" style="left:0;top:0"><g font-family="DM" font-weight="600" font-size="37" fill="#2b2420" text-anchor="middle">${[...Array(m=='NOV'||m=='APR'?30:31)].map((_,q)=>{const s=[1,0,3,5][k],z=q+s,x=66+(z%7)*88,y=222+Math.floor(z/7)*76;const on=q+1==d;return `<text x="${x}" y="${y}" ${on?'font-weight="900"':'opacity=".62"'}>${q+1}</text>`+(on?`<path class="ring" pathLength="1" d="M${x-40} ${y-10}C${x-46} ${y-56} ${x+30} ${y-64} ${x+44} ${y-24}C${x+52} ${y+16} ${x-6} ${y+36} ${x-36} ${y+8}C${x-52} ${y-14} ${x-30} ${y-48} ${x+6} ${y-54}" fill="none" stroke="#d2457a" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 1"/>`:'')}).join('')}</g></svg><div class="grain"></div>`,`left:0;top:0;width:660px;height:640px;background:#fbf8f1;transform-origin:50% 0;box-shadow:0 2px 0 #d8ccb4`);return p});
 h(cal,`<svg width="660" height="60" style="left:0;top:-30px;overflow:visible">${[90,570].map(x=>`<rect x="${x-9}" y="0" width="18" height="60" rx="9" fill="#2b2420"/><rect x="${x-5}" y="4" width="5" height="50" rx="2.5" fill="#8b7f74"/>`).join('')}</svg>`,'left:0;top:0');
 rise(cal,1500,t-.1,{d:.7,r0:9,r:-2.5,e:'back.out(1.1)'});
 const e=t+1.05,g=(T.s4-.75-e)/4;pages.slice().reverse().forEach((p,k)=>{const tt=e+k*g;tl.fromTo(p.querySelector('.ring'),{strokeDashoffset:1},{strokeDashoffset:0,duration:.26,ease:'power2.out'},tt-.18);if(k<3)tl.to(p,{rotationX:-38,duration:.12,ease:'power2.in'},tt+g-.36).to(p,{x:k%2?-1350:1350,y:-260,rotation:k%2?-46:50,rotationX:0,duration:.46,ease:'power2.in'},tt+g-.25).set(p,{visibility:'hidden'},tt+g+.22)});
 ln(f,'Own portal.','left:76px;top:1262px;height:118px;font-size:98px;line-height:98px;color:var(--ink);padding-right:20px','verb',w('s3',/portal/)-.12);
 ln(f,'Own deadline.','left:76px;top:1368px;height:122px;font-size:98px;line-height:98px;color:var(--terd);padding-right:20px','verb',w('s3',/deadline/)-.12);}
/* ---------- S4 pre-enrol ---------- */
{const i=4,t=T.s4,f=front[i];head(i,'4','Pre-enrol',t);
 ln(f,'Got your offer? Go to Universitaly','left:78px;top:440px;height:70px;font-size:51px;color:var(--ivory)','sup',w('s4',/Pre/i)-.1);
 const d=h(f,`<div style="left:0;top:0;width:800px;height:118px;background:var(--deep)"></div><div style="left:40px;top:30px;font-family:PF;font-weight:900;font-size:56px;line-height:1;color:var(--ivory)">Pre-enrolment</div>
 <img src="a/apollo_id.jpg" style="left:44px;top:160px;width:190px;height:244px;object-fit:cover;box-shadow:0 0 0 3px #d9cdb6">
 ${[['Name','Apollo'],['Degree','Economics, BSc'],['University','Your offer']].map(([a,b],k)=>`<div style="left:274px;top:${158+k*88}px;font-weight:600;font-size:27px;color:var(--soft)">${a}</div><div class="fld ln" style="left:274px;top:${188+k*88}px;height:50px;font-family:MO;font-weight:700;font-size:39px;line-height:46px;white-space:nowrap">${b}</div><div style="left:274px;top:${238+k*88}px;width:480px;height:3px;background:#d9cdb6"></div>`).join('')}
 <div style="left:44px;top:446px;font-weight:600;font-size:27px;color:var(--soft)">Status</div><div class="grain"></div>`,'left:140px;top:600px;width:800px;height:650px','paper');
 tl.fromTo(d,{y:1500,rotation:12},{y:0,rotation:-2,duration:.65,ease:'back.out(1.05)'},t-.05);
 d.querySelectorAll('.fld').forEach((e,k)=>tl.fromTo(e,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.3,ease:'steps(9)'},t+.7+k*.24));
 const hit=w('s4',/Universi/i)+.12;
 const ink=h(d,`<svg width="620" height="170" viewBox="0 0 620 170" style="overflow:visible"><defs><filter id="rough" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.3"/><feComposite in="d" operator="in"/></filter></defs><g filter="url(#rough)"><rect x="8" y="8" width="604" height="150" rx="14" fill="none" stroke="#d2457a" stroke-width="11"/><text x="310" y="112" text-anchor="middle" font-family="DM" font-weight="900" font-size="82" letter-spacing="0" fill="#d2457a">Pre-enrolled</text></g></svg>`,'left:176px;top:456px;transform-origin:0 50%;transform:rotate(-6deg) scale(.94)');
 tl.set(ink,{autoAlpha:0},0).set(ink,{autoAlpha:1},hit);
 const s=h(f,`<svg width="560" height="560" viewBox="0 0 560 560" style="overflow:visible"><g stroke="#fbf7ee" stroke-width="22" stroke-linejoin="round"><path d="M225 80a55 55 0 0 1 110 0c0 60-22 90-22 190h110a30 30 0 0 1 30 30v90H107v-90a30 30 0 0 1 30-30h110c0-100-22-130-22-190z"/></g><path d="M225 80a55 55 0 0 1 110 0c0 60-22 90-22 190h-66c0-100-22-130-22-190z" fill="#8a3f22"/><path d="M243 78a34 34 0 0 1 22-32c-10 40 4 100 0 214h-14c0-92-8-130-8-182z" fill="#c9774f"/><rect x="107" y="270" width="346" height="92" rx="24" fill="#2b2420"/><rect x="107" y="280" width="346" height="14" rx="7" fill="#5a4f47"/><rect x="117" y="362" width="326" height="28" fill="#d2457a"/></svg>`,'left:300px;top:690px;transform-origin:50% 70%');
 gate(s,hit-.54);tl.fromTo(s,{x:900,y:-900,rotation:38,scale:1.35},{x:0,y:-90,rotation:-6,scale:1.2,duration:.42,ease:'power2.out'},hit-.55).to(s,{y:0,scale:1,duration:.11,ease:'power4.in'},hit-.11).to(s,{y:-1500,x:500,rotation:24,scale:1.3,duration:.55,ease:'power3.in'},hit+.14);
 tl.to(d,{y:14,rotation:-2.6,duration:.05},hit).to(d,{y:0,rotation:-2,duration:.5,ease:'elastic.out(1,.4)'},hit+.05);
 ln(f,'The government portal','left:76px;top:1290px;height:92px;font-size:72px;line-height:76px;color:var(--ink);padding-right:20px','verb',w('s4',/government/)-.1);
 ln(f,'for non-EU students','left:78px;top:1380px;height:66px;font-size:51px;color:var(--soft)','sup',w('s4',/government/)+.1);}
/* ---------- S5 visa ---------- */
{const i=5,t=T.s5,f=front[i],b=back[i];head(i,'5','Visa',t);
 ln(f,'Type D student visa, for non-EU','left:78px;top:440px;height:70px;font-size:51px;color:var(--ivory)','sup',w('s5',/student/)-.1);
 const HN=530,HO=HN*6947/10180,by=1180;
 const bar=(x,wd,H_,col,t0,dur)=>{const o=h(b,'',`left:${x}px;top:${by-H_}px;width:${wd}px;height:${H_+80}px;overflow:hidden;box-shadow:8px 6px 22px rgba(20,18,15,.35)`);const inr=h(o,'',`inset:0;background:url(a/notes.jpg) 50% 100%/900px;`);h(o,'',`inset:0;box-shadow:inset 0 0 0 9px #fbf8f1`);tl.fromTo(o,{y:H_+90},{y:0,duration:dur,ease:'power3.out'},t0);return o};
 const vp=h(f,`<div style="inset:0;background:#7c2f2a;border-radius:18px"></div><div style="left:0;width:470px;top:58px;text-align:center;font-weight:800;font-size:60px;letter-spacing:.06em;color:var(--yel)">PASSPORT</div><img src="a/apollo_id.jpg" style="left:122px;top:156px;width:226px;height:286px;object-fit:cover;border:8px solid #fbf8f1"><div style="left:0;width:470px;top:474px;text-align:center;font-family:MO;font-weight:700;font-size:38px;color:var(--ivory)">APOLLO</div><div class="grain"></div>`,'left:300px;top:585px;width:470px;height:560px;border-radius:18px','paper');
 const vd=h(vp,'Type D','left:196px;top:356px;font-size:84px;font-weight:900;padding:20px 30px 26px','strip y');
 const tv=t-.22,td=w('s5',/visa/)-.02,tx=w('s5',/10,180/)-.42;gate(vp,tv);tl.fromTo(vp,{y:1100,rotation:14},{y:0,rotation:-4,duration:.6,ease:'back.out(1.2)'},tv).fromTo(vd,{autoAlpha:0,scale:1.9,rotation:4},{autoAlpha:1,scale:1,rotation:-7,duration:.16,ease:'power3.in'},td-.14).to(vp,{y:-1500,rotation:12,duration:.45,ease:'power3.in'},tx);
 const t1=w('s5',/10,180/),t2=w('s5',/^It$/)-.1;
 const nw=bar(556,400,HN,'',t1-.05,1.5);
 const old=bar(120,340,HO,'',t2+.35,.7);old.children[0].style.filter='grayscale(1) brightness(1.06)';
 const c=h(f,'','left:0;top:0;width:1080px;height:0');const num=h(c,'€0',`right:104px;top:${by-HN-142}px;font-size:128px;color:var(--yel);text-align:right`,'num');
 const o={v:0};window.count=f=>{const u=Math.min(1,Math.max(0,(f-(t1-.05))/1.5));num.textContent='€'+Math.round(10180*(1-(1-u)**4)).toLocaleString('en-GB')};tl.set(num,{autoAlpha:0},0).set(num,{autoAlpha:1},t1-.05).fromTo(o,{v:0},{v:10180,duration:1.5,ease:'power3.out',onUpdate:()=>{}},t1-.05).fromTo(num,{y:HN},{y:0,duration:1.5,ease:'power3.out'},t1-.05);
 strip(f,'2026/27','left:640px;top:1096px;font-size:48px','y',t1+.55,-2);
 const on=ln(f,'€6,947',`left:120px;top:${by-HO-112}px;height:112px;width:340px;text-align:center;font-size:92px;line-height:92px;color:var(--ivory)`,'num',t2+.75);
 strip(f,'2025/26','left:180px;top:1096px;font-size:48px','',t2+.8,2);
 ln(f,'Money you must show','left:76px;top:1262px;height:112px;font-size:84px;line-height:88px;color:var(--ink);padding-right:20px','verb',t1+.9);
 ln(f,'Proof of funds for one year of study','left:78px;top:1376px;height:66px;font-size:51px;color:var(--soft)','sup',t1+1.15);
}
/* ---------- S6 land ---------- */
{const i=6,t=T.s6,f=front[i],b=back[i];head(i,'6','Land',t,true);
 const pl=h(b,`<img class="st" src="a/plane.png" style="position:static;width:560px;transform:scaleX(-1) rotate(-14deg)">`,'left:260px;top:330px');
 tl.fromTo(pl,{x:-1100,y:-160,rotation:6},{x:180,y:40,rotation:2,duration:1.5,ease:'power2.out'},t-.25).to(pl,{x:1300,y:190,duration:1.1,ease:'power1.in'},t+1.25);
 const v=h(f,'','left:40px;top:600px;width:620px;height:600px;transform-origin:50% 95%');
 h(v,`<img class="st" src="a/apollo_s.png" style="position:static;width:290px;transform:rotate(3deg)">`,'left:84px;top:-150px');
 h(v,`<img src="a/suitcase.png" style="position:static;width:180px;transform:rotate(-4deg)">`,'left:-26px;top:112px');
 h(v,`<img src="a/vespa.png" style="position:static;width:580px;transform:scaleX(-1)">`,'left:0;top:-16px');
 gate(v,t+.3);gate(pl,t-.3);tl.fromTo(v,{x:-1000},{x:0,duration:1.15,ease:'power3.out'},t+.35).fromTo(v,{rotation:-3},{rotation:0,duration:.9,ease:'elastic.out(1,.45)'},t+1.2);
 for(let k=0;k<14;k++)tl.to(v,{y:k%2?0:-7,duration:.08,ease:'sine.inOut'},t+.35+k*.08);
 const tc=w('s6',/tax/),card=h(f,`<div style="left:0;top:0;width:450px;height:78px;background:var(--sage)"></div><div style="left:26px;top:17px;font-weight:800;font-size:40px;line-height:1;color:var(--ivory);white-space:nowrap">Codice fiscale</div><div style="left:26px;top:100px;font-weight:700;font-size:44px;letter-spacing:-.02em;white-space:nowrap">Your tax code</div><svg width="450" height="260" style="left:0;top:0">${[...Array(44)].map((_,k)=>`<rect x="${28+k*9}" y="176" width="${[3,6,2,5,3,7][(k*7)%6]}" height="54" fill="#2b2420"/>`).join('')}</svg><div class="grain"></div>`,'left:560px;top:560px;width:450px;height:260px;border-radius:18px;overflow:hidden','paper');
 tl.fromTo(card,{x:760,rotation:24},{x:0,rotation:4,duration:.5,ease:'back.out(1.2)'},tc-.12);
 const rp=w('s6',/residence/);
 ln(f,'Residence permit','left:76px;top:1246px;height:112px;font-size:92px;line-height:92px;color:var(--ink);padding-right:20px','verb',rp-.12);
 const bx=h(f,`<svg width="860" height="110" style="overflow:visible">${[...Array(8)].map((_,k)=>`<g transform="translate(${k*82} 0)"><rect x="4" y="6" width="66" height="66" fill="#fbf8f1" stroke="#2b2420" stroke-width="5"/><path class="tk" pathLength="1" d="M16 42L32 58L70 2" fill="none" stroke="#d2457a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1"/></g>`).join('')}</svg>`,'left:76px;top:1366px');
 tl.fromTo(bx,{autoAlpha:0},{autoAlpha:1,duration:.2},rp+.2);
 const wi=w('s6',/within/);bx.querySelectorAll('.tk').forEach((e,k)=>tl.fromTo(e,{strokeDashoffset:1,opacity:0},{strokeDashoffset:0,opacity:1,duration:.1,ease:'none'},wi-.25+k*.085));
 ln(f,'File within 8 working days','left:78px;top:1454px;height:66px;font-size:51px;color:var(--ink)','sup',rp+.4);}
/* ---------- finale ---------- */
const fin=h(document.body,'','position:absolute;left:0;top:0;width:1080px;height:1920px');
{const e=T.e1,t=e+.55;
 const ttl=h(fin,'<div class="ln verb" style="position:relative;height:150px;font-size:134px;line-height:134px;color:var(--ivory)"><div>That\'s the path.</div></div>','position:absolute;left:0;width:1080px;top:112px;text-align:center');
 tl.fromTo(ttl.querySelector('.ln>div'),{yPercent:115},{yPercent:0,duration:.5,ease:'expo.out'},w('e1',/path/)-.1);
 const o1=h(fin,'<div class="ln" style="position:relative;height:160px;font-family:PF;font-weight:500;font-size:136px;line-height:136px;letter-spacing:-.03em;color:var(--yel)"><div>PathwayItalia</div></div>','position:absolute;left:0;width:1080px;top:112px;text-align:center');
 tl.to(ttl.querySelector('.ln>div'),{yPercent:-115,duration:.3,ease:'power3.in'},T.e2+.5);
 tl.fromTo(o1.querySelector('.ln>div'),{yPercent:115},{yPercent:0,duration:.55,ease:'expo.out'},T.e2+.78);
 const sv=h(fin,'Save this for when you apply','position:absolute;left:76px;top:1430px;font-size:56px','strip y');tl.fromTo(sv,{autoAlpha:0,x:-80,rotation:-8},{autoAlpha:1,x:0,rotation:-2,duration:.42,ease:'power4.out'},T.e2);
 const fo=h(fin,'Follow @pathwayitalia','position:absolute;left:76px;top:1534px;font-size:48px','strip');tl.fromTo(fo,{autoAlpha:0,x:-80,rotation:4},{autoAlpha:1,x:0,rotation:-1,duration:.42,ease:'power4.out'},w('e2',/follow/));
 // pins on the map
 window.PINS=S.slice(1).map((s,k)=>{const d=h(fin,`<div style="width:64px;height:64px;border-radius:50%;background:var(--terd);color:var(--ivory);font:800 38px/62px DM;text-align:center;box-shadow:0 0 0 5px #fbf8f1,0 8px 14px rgba(0,0,0,.3)">${k+1}</div>`,'position:absolute;left:0;top:0;width:0;height:0');const q=d.firstChild;q.style.margin='-32px 0 0 -32px';tl.fromTo(q,{scale:0},{scale:1,duration:.35,ease:'back.out(2)'},e+.75+k*.07);return[d,s]});
}
const rider=h(fin,`<div style="position:absolute;left:-80px;top:-196px;width:160px;height:200px"><img src="a/apollo_s.png" style="position:absolute;left:24px;top:6px;width:80px"><img src="a/vespa.png" style="position:absolute;left:0;top:44px;width:160px;transform:scaleX(-1)"></div>`,'position:absolute;left:0;top:0;width:0;height:0');
tl.set(rider,{autoAlpha:0},0).set(rider,{autoAlpha:1},T.e1+.55);tl.fromTo(rider.firstChild,{scale:0,transformOrigin:'50% 100%'},{scale:.78,duration:.45,ease:'back.out(1.8)'},T.e1+.6);
/* ---------- camera ---------- */
const ez=gsap.parseEase('power3.inOut'),ezo=gsap.parseEase('power2.inOut'),TR=.92,LEAD=.62;
const REV0=T.e1-.34,REVD=1.55;
function track(t){ // -> arc position, travel amount 0..1..0
 let i=0;while(i<6&&t>=cues[i+1]-LEAD)i++;
 const hold=(k,tt)=>{const a=k?cues[k]-LEAD+TR:0,z=k<6?cues[k+1]-LEAD:REV0+REVD;return S[k]-20+40*(tt-a)/(z-a)};
 if(i>0){const t0=cues[i]-LEAD;if(t<t0+TR){const u=(t-t0)/TR,f=ez(u);return{s:lerp(hold(i-1,t0),hold(i,t0+TR),f),z:Math.sin(Math.PI*u)**2,i,f}}}
 return{s:hold(i,t),z:0,i,f:1}}
const hex=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)),mix=(a,b,f)=>`rgb(${hex(a).map((v,k)=>Math.round(lerp(v,hex(b)[k],f))).join()})`;
const FS=.108,FC=[IT.W/2,4550],FY=912;
const textEls=front.flatMap(f=>[...f.querySelectorAll(':scope>.ln,:scope>.strip')]).concat([...front[6].children]).concat([...front[0].children]);
const sts=[...document.querySelectorAll('.st')].map((e,k)=>({e,k,b:e.style.transform||''}));
window.seek=t=>{
 tl.time(Math.min(t,END));count(Math.floor(t*30+1e-4)/30);
 const k=track(t);const c=cam(k.s);let sc=1-.34*k.z,rt=-c.a,px=HX,py=SHY,wx=c.x,wy=c.y;
 let sk=k.f<1?mix(SKY[k.i-1],SKY[k.i],Math.min(1,Math.max(0,(k.f-.25)/.5))):SKY[k.i];
 const r=Math.min(1,Math.max(0,(t-REV0)/REVD)),R=ez(r)*.35+ezo(r)*.65;let head=k.s+(k.i<6?0:0)+430;
 if(r>0){const tgt=Math.round(rt/(2*Math.PI))*2*Math.PI;const fx=540+(wx-FC[0])*FS,fy=FY+(wy-FC[1])*FS;sc=Math.exp(lerp(0,Math.log(FS),R));rt=lerp(rt,tgt,ezo(r));px=lerp(HX,fx,R);py=lerp(SHY,fy,R);sk=mix(SKY[6],'#2f4f5a',Math.min(1,Math.max(0,(r-.3)*4.5)));head=lerp(head,S[0]+LEN+60,ezo(Math.min(1,r*1.12)));
  sc*=1+.012*Math.max(0,t-REV0-REVD)}
 world.style.transform=`translate(${px}px,${py}px) rotate(${rt}rad) scale(${sc}) translate(${-wx}px,${-wy}px)`;sky.style.background=sk;
 line.style.strokeDashoffset=LL-Math.min(LL,Math.max(0,head-S[0]));line.setAttribute('stroke-width',lerp(15,74,R));
 svg.querySelectorAll('.is').forEach(e=>e.setAttribute('stroke-width',lerp(15,74,R)));svg.querySelector('#isl').style.opacity=Math.min(1,Math.max(0,(r-.55)*4));svg.querySelector('#trail').style.opacity=1-Math.min(1,r*3);
 const fade=1-Math.min(1,Math.max(0,(r-.12)*4.5));front.forEach((f,q)=>{f.style.display=(q<=k.i&&q>=k.i-(k.f<1?1:0)&&r<.36)?'':'none';f.style.opacity=fade});back.forEach((f,q)=>{f.style.display=(q<=k.i&&q>=k.i-(k.f<1?1:0)&&r<.36)?'':'none';f.style.opacity=fade});
 PINS.forEach(([d,s])=>{const p=at(s),X=(p[0]-wx)*sc,Y=(p[1]-wy)*sc;d.style.transform=`translate(${px+X*Math.cos(rt)-Y*Math.sin(rt)}px,${py+X*Math.sin(rt)+Y*Math.cos(rt)}px)`});
 {const g=Math.max(0,t-T.e1-.6),ss=S[6]+900+3300*g+350*g*g,c=cam(ss),q=at(ss),X=(q[0]-wx)*sc,Y=(q[1]-wy)*sc;rider.style.transform=`translate(${px+X*Math.cos(rt)-Y*Math.sin(rt)}px,${py+X*Math.sin(rt)+Y*Math.cos(rt)}px) rotate(${c.a+rt}rad)`}
 // hand-placed jitter on the cutouts, held for 1/8 s like stop motion
 const q=Math.floor(t*8);sts.forEach(o=>{const n=Math.sin((q*12.9898+o.k*78.233))*43758.5453,f=n-Math.floor(n)-.5;o.e.style.transform=o.b+` rotate(${f*.9}deg)`});
};
document.fonts.load('900 20px PF').then(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>0)).concat(['700 20px DM','20px HW','700 20px MO','500 20px PF'].map(f=>document.fonts.load(f))))).then(()=>{seek(0);window.READY=1});

window.camSpeed=t=>{const q=x=>{const k=track(x);return k.s};const r=(t-REV0)/REVD;return r>0&&r<1?2600:Math.abs(q(t+.01)-q(t-.01))*50};
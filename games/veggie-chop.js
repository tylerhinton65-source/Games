'use strict';
/* Veggie Chop (games/veggie-chop.js, art in games/veggie-chop-art.js, styles in games/veggie-chop.css, module Vc).
   index.html calls Vc.init({store,go}) once; route() calls Vc.open()/Vc.close().
   Saves (per player via store): tg_veg = {best:{chill,arcade}, top:{chill:[],arcade:[]}, total, chopped, runs, bestKabob, recipes, giants,
   blade, scene, mute, seen:[unlock ids already announced], how, pending (a run that was cut off by closing the app; banked on next open)}.
   Every id/class starts with vc. */
const VC_KEY='tg_veg';
const VC_KB=[0,0,15,40,75,120,180,250,330];            // kabob bonus by veggie count
const VC_RECIPES=[
  {name:'Campfire Kabob',seq:['onion','pepper','onion']},
  {name:'Garden Duo',seq:['carrot','corn']},
  {name:'Shroom Stack',seq:['mushroom','tomato','mushroom']},
  {name:'Picnic Pair',seq:['tomato','zucchini']},
  {name:'Farmers Market',seq:['corn','pepper','eggplant']},
  {name:'Salad Bar',seq:['radish','broccoli']},
  {name:'Grill Night',seq:['zucchini','mushroom','pepper']},
  {name:'Sunday Stew',seq:['carrot','onion','tomato']}
];
const VC_GIANT_MSG={pumpkin:'Giant Pumpkin!',squash:'Giant Squash!',cabbage:'Giant Cabbage!'};
let vcStore=null,vcGo=null,vcEl={},vcSave=null;
let vcCvs=null,vcCtx=null,vcW=0,vcH=0,vcDpr=1,vcTopI=0,vcBotI=0,vcR=32,vcGR=72,vcGrav=800;
let vcOpenNow=false,vcRaf=0,vcLastT=0,vcClock=0,vcSprKey='';
let vcBG=null,vcBGInfo=null,vcLife=null,vcBGKey='';
let vcSpr={};
let vcRun=null,vcAttractT=0,vcPaused=false;
let vcObjs=[],vcPieces=[],vcParts=[],vcSplats=[],vcTexts=[],vcKabobs=[],vcMarks=[],vcSlashes=[],vcQ=[];
let vcTrail=[],vcDown=false,vcStroke=0,vcLastPt=null,vcGrp=null,vcPawD=0;
let vcShake=0,vcFlash=0,vcFlashCol='255,255,255',vcBanner=null;
let vcAC=null,vcMaster=null;

const vcRnd=(a,b)=>a+Math.random()*(b-a);
const vcPick=a=>a[(Math.random()*a.length)|0];
const vcClamp=(v,a,b)=>v<a?a:v>b?b:v;
const vcFmt=n=>(n|0).toLocaleString();
const vcBlade=()=>VC_BLADES.find(b=>b.id===vcSave.blade)||VC_BLADES[0];
const vcScene=()=>VC_SCENES.find(s=>s.id===vcSave.scene)||VC_SCENES[0];
const VC_FONT='ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';

/* ---------- saves ---------- */
function vcDefault(){return{best:{chill:0,arcade:0},top:{chill:[],arcade:[]},total:0,chopped:0,runs:0,bestKabob:0,recipes:0,giants:0,blade:'chef',scene:'garden',mute:false,seen:['chef','garden'],how:0}}
function vcLoad(){
  const d=vcStore.get(VC_KEY,null),s=vcDefault();
  if(d&&typeof d==='object'){Object.assign(s,d);s.best=Object.assign({chill:0,arcade:0},d.best||{});s.top=Object.assign({chill:[],arcade:[]},d.top||{});if(!Array.isArray(s.seen))s.seen=['chef','garden']}
  vcSave=s;
  if(s.pending){const p=s.pending;delete s.pending;vcBank(p.mode,p.score,p.st||{});}
  if(!VC_BLADES.some(b=>b.id===s.blade&&b.pts<=s.total))s.blade='chef';
  if(!VC_SCENES.some(b=>b.id===s.scene&&b.pts<=s.total))s.scene='garden';
}
function vcPersist(){if(vcStore&&vcSave)vcStore.set(VC_KEY,vcSave)}
/* record a finished run: best, top 5, lifetime points, totals. Returns {hi, rank, unlocks} */
function vcBank(mode,score,st){
  const s=vcSave;score=Math.max(0,score|0);s.runs++;
  s.total+=score;s.chopped+=st.chopped|0;s.recipes+=st.recipes|0;s.giants+=st.giants|0;s.bestKabob=Math.max(s.bestKabob,st.bestKabob|0);
  const hi=score>0&&score>(s.best[mode]|0);if(hi)s.best[mode]=score;
  let rank=0;if(score>0){const top=(s.top[mode]||[]).slice();top.push({s:score,d:Date.now()});top.sort((a,b)=>b.s-a.s);s.top[mode]=top.slice(0,5);rank=s.top[mode].findIndex(x=>x.s===score)+1}
  const unlocks=[];for(const b of [...VC_BLADES,...VC_SCENES])if(b.pts<=s.total&&!s.seen.includes(b.id)){s.seen.push(b.id);unlocks.push(b)}
  vcPersist();return{hi,rank,unlocks};
}

/* ---------- sound (light; mute saved) ---------- */
function vcAudio(){if(vcSave&&vcSave.mute)return null;try{if(!vcAC){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;vcAC=new A();vcMaster=vcAC.createGain();vcMaster.gain.value=.5;vcMaster.connect(vcAC.destination)}
  if(vcAC.state!=='running')vcAC.resume();return vcAC}catch(e){return null}}
function vcNoise(ac,dur){const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;return s}
function vcSnd(k){
  const ac=vcAudio();if(!ac)return;const t=ac.currentTime;
  const env=(g,a,peak,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d)};
  const tone=(f0,f1,d,peak,type,delay)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';const st=t+(delay||0);o.frequency.setValueAtTime(f0,st);if(f1)o.frequency.exponentialRampToValueAtTime(f1,st+d);
    g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(peak,st+.01);g.gain.exponentialRampToValueAtTime(.0008,st+d);o.connect(g).connect(vcMaster);o.start(st);o.stop(st+d+.05)};
  if(k==='slice'){const n=vcNoise(ac,.16),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(3800,t);f.frequency.exponentialRampToValueAtTime(900,t+.14);env(g,.005,.32,.15);n.connect(f).connect(g).connect(vcMaster);n.start(t);
    const n2=vcNoise(ac,.12),f2=ac.createBiquadFilter(),g2=ac.createGain();f2.type='lowpass';f2.frequency.value=700;env(g2,.01,.2,.11);n2.connect(f2).connect(g2).connect(vcMaster);n2.start(t+.02)}
  else if(k==='thunk'){tone(180,70,.16,.4,'sine');const n=vcNoise(ac,.08),f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=1200;env(g,.003,.25,.07);n.connect(f).connect(g).connect(vcMaster);n.start(t)}
  else if(k==='boom'){const n=vcNoise(ac,.7),f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(120,t+.6);env(g,.01,.6,.65);n.connect(f).connect(g).connect(vcMaster);n.start(t);tone(90,38,.45,.5,'sine')}
  else if(k==='kabob'){tone(660,0,.12,.16,'triangle');tone(990,0,.2,.16,'triangle',.08)}
  else if(k==='recipe'){[523,659,784,1047].forEach((f,i)=>tone(f,0,.22,.15,'triangle',i*.08))}
  else if(k==='lose'){tone(392,262,.35,.18,'triangle')}
  else if(k==='life'){tone(784,0,.12,.14,'triangle');tone(1175,0,.2,.14,'triangle',.1)}
  else if(k==='giant'){tone(110,0,.3,.22,'triangle');tone(165,0,.3,.16,'triangle',.06)}
}

/* ---------- layout + sprites + background ---------- */
function vcLayout(){
  const r=vcEl.scr.getBoundingClientRect();if(r.width<10||r.height<10)return;
  vcW=r.width;vcH=r.height;vcDpr=Math.min(2,window.devicePixelRatio||1);
  vcCvs.width=Math.round(vcW*vcDpr);vcCvs.height=Math.round(vcH*vcDpr);
  const cs=getComputedStyle(vcEl.scr);vcTopI=parseFloat(cs.paddingTop)||0;vcBotI=parseFloat(cs.paddingBottom)||0;
  vcR=vcClamp(Math.min(vcW,vcH*.62)*.09,26,46);vcGR=vcR*2.15;vcGrav=vcH*.95;
  const key=vcR.toFixed(1)+'|'+vcDpr;if(key!==vcSprKey){vcSprKey=key;vcMakeSprites()}
  vcMakeBG(true);
}
function vcMakeSprites(){
  vcSpr={};
  for(const id of VC_VEG_IDS){const v=VC_VEG[id];if(v.vari)v.vari.forEach((vv,i)=>vcSpr[id+i]=vcSprite(vv.draw,vcR,vcDpr));else vcSpr[id]=vcSprite(v.draw,vcR,vcDpr)}
  for(const id of VC_GIANT_IDS)vcSpr['g_'+id]=vcSprite(VC_GIANT[id].draw,vcGR,vcDpr);
  vcSpr.bomb=vcSprite(vcBombArt,vcR*1.02,vcDpr);
  vcSpr.icons={};for(const id of VC_VEG_IDS){vcSpr.icons[id]=vcSprite(VC_VEG[id].vari?VC_VEG[id].vari[0].draw:VC_VEG[id].draw,13,vcDpr)}
}
function vcMakeBG(force){
  const sc=vcScene(),key=sc.id+'|'+vcW+'x'+vcH+'|'+vcDpr;if(!force&&key===vcBGKey)return;if(key===vcBGKey&&vcBG)return;vcBGKey=key;
  vcBG=vcCv(vcW*vcDpr,vcH*vcDpr);const c=vcBG.getContext('2d');c.scale(vcDpr,vcDpr);
  vcBGInfo=sc.draw(c,vcW,vcH)||{};vcLife=sc.init(vcW,vcH,vcDpr,vcBGInfo);
}

/* ---------- objects ---------- */
function vcInfo(o){const v=o.k==='giant'||o.k==='chunk'?VC_GIANT[o.id]:VC_VEG[o.id];return v.vari?v.vari[o.v]:v}
function vcToss(k,id,opt){
  opt=opt||{};const big=k==='giant',r=big?vcGR:k==='chunk'?vcGR*.42:k==='bomb'?vcR*1.02:vcR;
  const x0=opt.x!=null?opt.x:vcW*vcRnd(.14,.86),y0=vcH+r*.9;
  const g=vcGrav*(big?.5:1);
  const apex=opt.apex!=null?opt.apex:vcClamp(vcH*vcRnd(.16,.42),vcTopI+(vcRun&&vcRun.recipe?120:80)+r*.4,vcH*.6);
  const vy=-Math.sqrt(2*g*(y0-apex)),T=2*-vy/g;
  const xl=opt.xl!=null?opt.xl:vcClamp(x0+vcRnd(-.32,.32)*vcW,vcW*.12,vcW*.88);
  const o={k,id,v:0,x:x0,y:y0,vx:(xl-x0)/T,vy,g,rot:big?vcRnd(-.25,.25):vcRnd(-1,1),vr:vcRnd(-2.2,2.2)*(big?.12:1),r,hits:0,wob:0,cracks:[],prevTouch:false,lastHit:-9,born:vcClock};
  if(k==='veg'){if(VC_VEG[id].vari)o.v=(Math.random()*VC_VEG[id].vari.length)|0;o.spr=vcSpr[id+(VC_VEG[id].vari?o.v:'')];o.base=vcR}
  else if(k==='bomb'){o.spr=vcSpr.bomb;o.base=vcR*1.02;o.vr*=.5}
  else{o.spr=vcSpr['g_'+id];o.base=vcGR}
  if(opt.soft)o.soft=1;
  if(opt.vx!=null){o.vx=opt.vx;o.vy=opt.vy;o.x=opt.x;o.y=opt.y0!=null?opt.y0:o.y}
  vcObjs.push(o);return o;
}
function vcSegDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=vcClamp(t,0,1);return Math.hypot(px-(ax+dx*t),py-(ay+dy*t))}

/* ---------- effects ---------- */
function vcPart(p){if(vcParts.length<420)vcParts.push(Object.assign({g:vcGrav*.9,life:1,max:1,sz:3,rot:0,vr:0,kind:'dot'},p))}
function vcText(txt,x,y,o){const t=Object.assign({txt,x,y,t:0,life:1.1,size:22,col:'#ffffff',vy:-46},o||{});
  // keep new words from landing on top of ones still showing: step down until there is room
  for(let k=0;k<6;k++){const hit=vcTexts.find(u=>u.t<u.life*.7&&Math.abs(u.y-t.y)<(u.size+t.size)*.55&&Math.abs(u.x-t.x)<170);if(!hit)break;t.y=hit.y+(hit.size+t.size)*.6}
  if(vcBanner&&Math.abs(t.y-vcH*.42)<60)t.y=vcH*.42+70;
  vcTexts.push(t)}
function vcBladeFX(x,y,n,ang){
  const b=vcBlade();
  for(let i=0;i<n;i++){const a=ang+vcRnd(-.6,.6)+(Math.random()<.5?Math.PI:0),sp=vcRnd(60,220);const col=vcPick(b.pc);
    if(b.parts==='leaf')vcPart({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-80,g:vcGrav*.25,col,sz:vcRnd(3,5),kind:'leaf',rot:Math.random()*6,vr:vcRnd(-8,8),life:.9,max:.9});
    else if(b.parts==='wood'||b.parts==='chip')vcPart({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,col,sz:vcRnd(2.5,4.5),kind:'sq',rot:Math.random()*6,vr:vcRnd(-10,10),life:.7,max:.7});
    else if(b.parts==='laser')vcPart({x,y,vx:Math.cos(a)*sp*1.6,vy:Math.sin(a)*sp*1.6,g:0,col,sz:2,kind:'streak',life:.35,max:.35});
    else if(b.parts==='paw')vcPart({x,y,vx:Math.cos(a)*sp*.6,vy:Math.sin(a)*sp*.6-40,g:vcGrav*.2,col,sz:5,kind:'paw',rot:a,life:.8,max:.8});
    else vcPart({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,g:vcGrav*.3,col,sz:vcRnd(1.5,3),kind:'spark',life:.45,max:.45})}
}
function vcJuice(x,y,col,flesh,r,n,ang){
  for(let i=0;i<n;i++){const a=Math.random()*VC_TAU,sp=vcRnd(80,340)*(r/vcR)**.5;vcPart({x:x+Math.cos(a)*r*.3,y:y+Math.sin(a)*r*.3,vx:Math.cos(a)*sp+Math.cos(ang)*60,vy:Math.sin(a)*sp-120,col,sz:vcRnd(2,4.6)*(r/vcR)**.4,life:vcRnd(.5,.9),max:.9})}
  for(let i=0;i<Math.ceil(n/3);i++){const a=Math.random()*VC_TAU,sp=vcRnd(60,200);vcPart({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-150,col:flesh,sz:vcRnd(3,5),kind:'sq',rot:Math.random()*6,vr:vcRnd(-9,9),life:.9,max:.9})}
  const blobs=[];for(let i=0;i<7;i++){const a=Math.random()*VC_TAU,d=vcRnd(.1,1.1)*r;blobs.push([Math.cos(a)*d,Math.sin(a)*d*.8,vcRnd(.12,.36)*r])}
  vcSplats.push({x,y,col,blobs,t:0,life:1.6});if(vcSplats.length>14)vcSplats.shift();
}
function vcShakeIt(s){vcShake=Math.max(vcShake,s)}

/* ---------- slicing ---------- */
function vcSlice(o,ang){
  o.dead=1;const info=vcInfo(o),local=ang-o.rot,sc=o.r/o.base;
  const nx=-Math.sin(ang),ny=Math.cos(ang),sp=vcRnd(70,120)*(o.k==='giant'?.7:1);
  for(const side of [-1,1]){const c=vcHalf(o.spr,local,side,info,vcDpr);c.vcSize=o.spr.vcSize;
    vcPieces.push({c,x:o.x+nx*side*o.r*.08,y:o.y+ny*side*o.r*.08,vx:o.vx*.55+nx*side*sp+Math.cos(ang)*40,vy:Math.min(o.vy*.45,60)+ny*side*sp-70,rot:o.rot,vr:o.vr*.6+side*vcRnd(1.5,3.5),sc,t:0,g:o.k==='giant'?.8:1})}
  if(vcPieces.length>40)vcPieces.splice(0,vcPieces.length-40);
  vcJuice(o.x,o.y,info.juice,info.flesh,o.r,o.k==='giant'?30:14,ang);
  vcSlashes.push({x:o.x,y:o.y,a:ang,l:o.r*2.6,t:0});
  vcBladeFX(o.x,o.y,6,ang);
}
function vcHitObj(o,ang,x,y){
  if(o.k==='bomb'){vcBoom(o);return}
  if(o.k==='giant'){vcGiantHit(o,ang);return}
  vcSlice(o,ang);vcSnd('slice');
  if(vcRun){vcRun.st.chopped++;const pts=o.k==='chunk'?15:10;vcAddScore(pts);
    if(o.k==='chunk'&&o.set){o.set.got++;if(o.set.got===o.set.n){const b=Math.round(40*(vcBlade().giant||1));vcAddScore(b);vcText('All the pieces! +'+b,o.x,o.y-30,{col:'#ffe27a',size:20})}}}
  vcAddToGrp(o,x,y);
}
function vcGiantHit(o,ang){
  if(vcClock-o.lastHit<.12)return;
  o.lastHit=vcClock;o.hits++;o.wob=1;
  const need=vcBlade().giantHits||3;
  vcSnd('thunk');vcShakeIt(.12);
  const info=vcInfo(o);vcJuice(o.x,o.y,info.juice,info.flesh,o.r*.55,10,ang);
  vcSlashes.push({x:o.x,y:o.y,a:ang,l:o.r*2.2,t:0});vcBladeFX(o.x,o.y,5,ang);
  // a crack across the giant, in its own (rotating) frame
  const la=ang-o.rot,pts=[];for(let i=-4;i<=4;i++){const d=i/4*o.base*.8;pts.push([Math.cos(la)*d+(-Math.sin(la))*vcRnd(-6,6),Math.sin(la)*d+Math.cos(la)*vcRnd(-6,6)])}o.cracks.push(pts);
  if(vcRun)vcAddScore(5);
  if(o.hits>=need){vcGiantSplit(o,ang);return}
  o.vy=Math.min(o.vy,0)-(o.y>vcTopI+vcH*.3?vcH*.16:vcH*.04);o.vx+=Math.cos(ang)*30;o.vr=vcRnd(-.5,.5);
  vcText(o.hits===1?'Whack!':'Again!',o.x,o.y-o.r-8,{size:18,col:'#fff3c0',life:.6});
}
function vcGiantSplit(o,ang){
  vcSlice(o,ang);vcSnd('giant');vcShakeIt(.25);
  const set={n:4,got:0};
  for(let i=0;i<4;i++){const c=vcToss('chunk',o.id,{x:o.x+vcRnd(-10,10),y0:o.y,vx:(i-1.5)*vcRnd(55,90),vy:-vcH*vcRnd(.75,.95)});c.set=set;c.g=vcGrav*.8;c.vr=vcRnd(-4,4)}
  const b=Math.round(50*(vcBlade().giant||1));
  if(vcRun){vcRun.st.giants++;vcAddScore(b);vcRun.st.chopped++}
  vcText(VC_GIANT_MSG[o.id]+' +'+b,o.x,o.y-o.r*.6,{size:24,col:'#ffd166',life:1.3});
  vcText('Slice the pieces!',o.x,o.y-o.r*.6+26,{size:15,col:'#ffffff',life:1.3});
  vcAddToGrp(o,o.x,o.y);
}
function vcBoom(o){
  o.dead=1;vcSnd('boom');vcShakeIt(.42);vcFlash=.3;vcFlashCol='255,236,200';
  for(let i=0;i<30;i++){const a=Math.random()*VC_TAU,sp=vcRnd(120,420);vcPart({x:o.x,y:o.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,col:vcPick(['#ffd24a','#ff8a2a','#fff3a0','#ff5a2a']),sz:vcRnd(2,4.5),life:.6,max:.6,g:vcGrav*.4})}
  for(let i=0;i<12;i++){const a=Math.random()*VC_TAU,sp=vcRnd(20,90);vcPart({x:o.x+Math.cos(a)*10,y:o.y+Math.sin(a)*10,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-30,g:-30,col:vcPick(['#8a8494','#a8a2b0','#6e6878']),sz:vcRnd(10,20),kind:'smoke',life:vcRnd(.8,1.3),max:1.3})}
  vcSlashes.push({x:o.x,y:o.y,ring:1,t:0,l:o.r*3});
  vcText('POOF!',o.x,o.y-10,{size:34,col:'#ffe27a',life:.9,vy:-30,stroke:'#5a2a10'});
  vcEndGrp();
  if(!vcRun)return;
  vcRun.st.bombs++;
  if(vcRun.mode==='arcade')vcLoseLife(o.x,o.y,true);
  else{const pen=vcBlade().bombHalf?15:30,lost=Math.min(vcRun.score,pen);vcRun.score-=lost;if(lost)vcText('-'+lost,o.x,o.y+28,{size:20,col:'#ff9a8a',life:1})}
}
function vcLoseLife(x,y,bomb){
  const R=vcRun;if(!R||R.over)return;
  if(!bomb){vcMarks.push({x:vcClamp(x,24,vcW-24),y:vcH-vcBotI-40,t:0});if(vcClock-(R.lastLoss||-9)<.6)return} // a whole volley dropping only costs one life
  R.lastLoss=vcClock;R.lives--;R.hurt=1;vcSnd('lose');
  if(R.lives<=0){R.over=true;R.overT=0}
}
function vcAddScore(n){const R=vcRun;if(!R)return;R.score+=n;
  if(R.mode==='arcade'&&R.score>=R.nextLife){R.nextLife+=500;if(R.lives<3){R.lives++;vcSnd('life');vcText('Extra life!',vcW-70,vcTopI+60,{size:18,col:'#ff8aa0',life:1.2,vy:-10})}}}
/* kabob: veggies cut in one stroke, each within .32 s of the last */
function vcAddToGrp(o,x,y){
  if(!vcGrp||vcGrp.stroke!==vcStroke||vcClock-vcGrp.t>.32){vcEndGrp();vcGrp={items:[],t:vcClock,stroke:vcStroke,x,y,done:false}}
  vcGrp.items.push({id:o.id,spr:o.k==='veg'?o.spr:o.spr,giant:o.k==='giant'||o.k==='chunk'});vcGrp.t=vcClock;vcGrp.x=x;vcGrp.y=y;
  const R=vcRun;if(R&&R.recipe&&!vcGrp.done&&vcMatch(vcGrp.items.map(i=>i.id),R.recipe.seq)===R.recipe.seq.length){
    vcGrp.done=true;const b=Math.round(150*(vcBlade().recipe||1));vcAddScore(b);R.st.recipes++;vcSnd('recipe');
    vcBanner={t:0,life:1.8,a:R.recipe.name+'!',b:'Recipe bonus +'+b};R.recipe=null;R.recipeAt=vcClock+1.6;
    for(let i=0;i<24;i++){const a=Math.random()*VC_TAU,sp=vcRnd(100,300);vcPart({x:vcW/2,y:vcH*.4,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-80,col:vcPick(['#ffd166','#7cd992','#ff8a6a','#7cc4ff']),sz:vcRnd(3,5),kind:'sq',rot:Math.random()*6,vr:vcRnd(-9,9),life:1.2,max:1.2,g:vcGrav*.5})}}
}
// how much of the recipe the latest cuts spell out. The cuts must be back to back: a wrong veggie in between starts it over
function vcMatch(items,seq){for(let k=Math.min(items.length,seq.length);k>0;k--){const at=items.length-k;let ok=true;for(let i=0;i<k&&ok;i++)ok=items[at+i]===seq[i];if(ok)return k}return 0}
function vcEndGrp(){
  const G=vcGrp;vcGrp=null;if(!G)return;const n=G.items.length;if(n<2)return;
  const b=Math.round((VC_KB[n]||(330+(n-8)*90))*(vcBlade().kabob||1));
  vcKabobs.push({items:G.items.slice(0,8),x:vcClamp(G.x,90,vcW-90),y:vcClamp(G.y,vcTopI+130,vcH-120),t:0});
  vcSnd('kabob');
  if(vcRun){vcAddScore(b);vcRun.st.bestKabob=Math.max(vcRun.st.bestKabob,n)}
  vcText(n+'-veggie kabob!'+(vcRun?' +'+b:''),vcClamp(G.x,110,vcW-110),vcClamp(G.y,vcTopI+130,vcH-120)-44,{size:n>=4?24:20,col:n>=4?'#ffd166':'#ffffff',life:1.3,stroke:'#3a1a08'});
}

/* ---------- spawning ---------- */
function vcDiff(){const R=vcRun;return R.mode==='arcade'?Math.min(1,R.t/200):Math.min(.45,R.t/420)}
function vcSpawnVolley(){
  const R=vcRun,d=vcDiff(),arc=R.mode==='arcade';
  // a recipe volley: the ingredients go up side by side in order, so one sweep left→right cuts them in order
  if(R.recipe&&vcClock-R.lastRecipeVolley>(arc?7:5)&&Math.random()<.42){R.lastRecipeVolley=vcClock;const seq=R.recipe.seq,n=seq.length,ap=vcH*vcRnd(.3,.42);
    seq.forEach((id,i)=>vcToss('veg',id,{soft:1,x:vcW*(.2+.6*i/(n-1)),xl:vcW*(.2+.6*i/(n-1))+vcRnd(-8,8),apex:ap+vcRnd(-10,10)}));return}
  const max=1+Math.floor(d*3.2)+(Math.random()<.35?1:0),n=1+((Math.random()*max)|0);
  const bombP=R.t<7?0:arc?.07+.13*d:.06+.08*d;let bombs=0,maxB=d<.4?1:2;
  const onScreen=vcObjs.filter(o=>o.k==='veg').length;if(arc&&onScreen>6)return;
  const stagger=Math.random()<.5;
  for(let i=0;i<n;i++){const isB=bombs<maxB&&Math.random()<bombP;if(isB)bombs++;
    const fire=()=>{if(!vcRun||vcRun!==R)return;if(isB)vcToss('bomb','bomb');else vcToss('veg',vcRecipeBias(R))};
    if(stagger&&i)vcQ.push({at:vcClock+i*vcRnd(.14,.24),fn:fire});else fire()}
}
function vcRecipeBias(R){if(R.recipe&&Math.random()<.3)return vcPick(R.recipe.seq);return vcPick(VC_VEG_IDS)}
function vcNewRecipe(R){let r;do{r=vcPick(VC_RECIPES)}while(R.lastRecipe&&r.name===R.lastRecipe&&VC_RECIPES.length>1);R.lastRecipe=r.name;R.recipe=r;R.lastRecipeVolley=vcClock-3}
function vcAttract(dt){vcAttractT-=dt;if(vcAttractT<=0){vcAttractT=vcRnd(1.1,1.8);vcToss('veg',vcPick(VC_VEG_IDS),{apex:vcH*vcRnd(.3,.5)});if(Math.random()<.3)vcToss('veg',vcPick(VC_VEG_IDS),{apex:vcH*vcRnd(.3,.5)})}}

/* ---------- runs ---------- */
function vcStart(mode){
  vcClear();vcPaused=false;
  vcRun={mode,score:0,lives:3,t:0,next:1,nextGiant:mode==='arcade'?22:16,nextLife:500,recipe:null,recipeAt:vcClock+4,lastRecipeVolley:0,over:false,hurt:0,
    st:{chopped:0,bestKabob:0,recipes:0,giants:0,bombs:0}};
  vcShow('hud');
  if(!vcSave.how){vcSave.how=1;vcPersist();vcBanner={t:0,life:2.4,a:'Swipe to slice!',b:mode==='chill'?'Skip the bombs · no game over':'3 lives · skip the bombs'}}
  else vcBanner={t:0,life:1.4,a:mode==='chill'?'Chill':'Arcade',b:'Go!'};
}
function vcClear(){vcObjs=[];vcPieces=[];vcParts=[];vcSplats=[];vcTexts=[];vcKabobs=[];vcMarks=[];vcSlashes=[];vcQ=[];vcTrail=[];vcGrp=null;vcBanner=null;vcShake=0;vcFlash=0}
function vcFinish(){ // end the run → card
  const R=vcRun;if(!R)return;vcEndGrp();vcRun=null;vcPaused=false;vcTexts=[];vcKabobs=[];vcBanner=null;vcObjs=vcObjs.filter(o=>o.k==='veg');
  const res=vcBank(R.mode,R.score,R.st);vcSave.pending=undefined;vcPersist();
  vcShowOver(R,res);
}
function vcQuit(){ // leave mid-run (‹ Games / title): the score still counts
  const R=vcRun;if(!R)return;vcEndGrp();vcRun=null;vcPaused=false;
  if(R.score>0||R.st.chopped)vcBank(R.mode,R.score,R.st);
  delete vcSave.pending;vcPersist();
}

/* ---------- update ---------- */
function vcUpdate(dt){
  vcClock+=dt;
  const R=vcRun;let ts=1;
  if(R){
    if(R.over){R.overT+=dt;ts=.35;if(R.overT>1.1){vcFinish();return}}
    else{
      R.t+=dt;const d=vcDiff();ts=R.mode==='arcade'?1+.28*d:.9;
      R.next-=dt;if(R.next<=0){vcSpawnVolley();R.next=R.mode==='arcade'?1.75-.8*d:1.75-.45*d}
      R.nextGiant-=dt;if(R.nextGiant<=0){R.nextGiant=vcRnd(26,38);const id=vcPick(VC_GIANT_IDS);vcToss('giant',id,{x:vcW*vcRnd(.35,.65),apex:vcH*vcRnd(.26,.34)});
        R.next=Math.max(R.next,2.2);vcText(VC_GIANT_MSG[id],vcW/2,vcH*.55,{size:26,col:'#ffd166',life:1.4,vy:-20,stroke:'#3a1a08'});vcText('Swipe it '+(vcBlade().giantHits||3)+' times',vcW/2,vcH*.55+28,{size:16,life:1.4,vy:-20})}
      if(!R.recipe&&vcClock>=R.recipeAt)vcNewRecipe(R);
    }
    R.hurt=Math.max(0,R.hurt-dt*2);
  }else vcAttract(dt);
  for(let i=vcQ.length-1;i>=0;i--)if(vcClock>=vcQ[i].at){const q=vcQ[i];vcQ.splice(i,1);q.fn()}
  const sdt=dt*ts;
  for(const o of vcObjs){if(o.dead)continue;o.vy+=o.g*sdt;o.x+=o.vx*sdt;o.y+=o.vy*sdt;o.rot+=o.vr*sdt;o.wob=Math.max(0,o.wob-dt*2.5);
    if(o.vy>0&&o.y>vcH+o.r*1.2){o.dead=1;if(R&&!R.over&&R.mode==='arcade'&&o.k==='veg'&&!o.soft)vcLoseLife(o.x,o.y,false)}}
  vcObjs=vcObjs.filter(o=>!o.dead);
  for(const p of vcPieces){p.t+=sdt;p.vy+=vcGrav*p.g*sdt;p.x+=p.vx*sdt;p.y+=p.vy*sdt;p.rot+=p.vr*sdt}
  vcPieces=vcPieces.filter(p=>p.y<vcH+120&&p.t<4);
  for(const p of vcParts){p.life-=dt;p.vy+=p.g*sdt;p.x+=p.vx*sdt;p.y+=p.vy*sdt;p.rot+=p.vr*sdt;if(p.kind==='smoke'){p.sz+=dt*18;p.vx*=.96;p.vy*=.96}}
  vcParts=vcParts.filter(p=>p.life>0);
  for(const s of vcSplats)s.t+=dt;vcSplats=vcSplats.filter(s=>s.t<s.life);
  for(const s of vcTexts){s.t+=dt;s.y+=s.vy*dt}vcTexts=vcTexts.filter(s=>s.t<s.life);
  for(const k of vcKabobs)k.t+=dt;vcKabobs=vcKabobs.filter(k=>k.t<1.5);
  for(const m of vcMarks)m.t+=dt;vcMarks=vcMarks.filter(m=>m.t<1.2);
  for(const s of vcSlashes)s.t+=dt;vcSlashes=vcSlashes.filter(s=>s.t<(s.ring?.4:.2));
  if(vcBanner){vcBanner.t+=dt;if(vcBanner.t>vcBanner.life)vcBanner=null}
  vcShake=Math.max(0,vcShake-dt);vcFlash=Math.max(0,vcFlash-dt);
  const age=vcBlade().id==='laser'?.2:.15;vcTrail=vcTrail.filter(p=>vcClock-p.t<age);
  if(vcGrp&&vcClock-vcGrp.t>.32)vcEndGrp();
}

/* ---------- drawing ---------- */
function vcDrawSpr(c,o){const S=o.spr.vcSize*(o.r/o.base);c.drawImage(o.spr,-S/2,-S/2,S,S)}
function vcDraw(dt){
  const c=vcCtx;c.setTransform(vcDpr,0,0,vcDpr,0,0);
  if(vcBG)c.drawImage(vcBG,0,0,vcW,vcH);
  try{vcScene().life(c,vcW,vcH,vcClock,vcPaused?0:dt,vcLife)}catch(e){}
  c.save();
  if(vcShake>0){const m=vcShake*22;c.translate(vcRnd(-m,m),vcRnd(-m,m))}
  for(const s of vcSplats){const a=(1-s.t/s.life)*.55;c.globalAlpha=a;c.fillStyle=s.col;for(const [x,y,r] of s.blobs){vcEll(c,s.x+x,s.y+y,r,r);c.fill()}}c.globalAlpha=1;
  for(const m of vcMarks){const a=1-m.t/1.2,s=1+Math.min(1,m.t*6)*.2;c.save();c.translate(m.x,m.y);c.scale(s,s);c.globalAlpha=a;c.lineCap='round';
    c.strokeStyle='#5a0a08';c.lineWidth=11;c.beginPath();c.moveTo(-12,-12);c.lineTo(12,12);c.moveTo(12,-12);c.lineTo(-12,12);c.stroke();c.strokeStyle='#ff4a3a';c.lineWidth=6.5;c.stroke();c.restore()}
  for(const p of vcPieces){c.save();c.translate(p.x,p.y);c.rotate(p.rot);const S=p.c.vcSize*p.sc;c.drawImage(p.c,-S/2,-S/2,S,S);c.restore()}
  for(const o of vcObjs){
    c.save();c.translate(o.x,o.y);
    if(o.k==='bomb'){const pl=.5+.5*Math.sin(vcClock*9);c.fillStyle=vcRG(c,0,0,o.r*.5,0,0,o.r*1.7,[[0,`rgba(255,70,50,${.35+pl*.25})`],[1,'rgba(255,60,40,0)']]);c.fillRect(-o.r*1.8,-o.r*1.8,o.r*3.6,o.r*3.6)}
    c.rotate(o.rot);
    if(o.wob>0){const w=Math.sin(vcClock*34)*.09*o.wob;c.scale(1+w,1-w)}
    vcDrawSpr(c,o);
    if(o.cracks.length){const k=o.r/o.base;c.strokeStyle='rgba(60,24,6,.85)';c.lineWidth=3;c.lineJoin='round';for(const cr of o.cracks){c.beginPath();cr.forEach(([x,y],i)=>i?c.lineTo(x*k,y*k):c.moveTo(x*k,y*k));c.stroke()}
      c.strokeStyle='rgba(255,236,190,.55)';c.lineWidth=1.2;for(const cr of o.cracks){c.beginPath();cr.forEach(([x,y],i)=>i?c.lineTo(x*k+1,y*k+1.5):c.moveTo(x*k+1,y*k+1.5));c.stroke()}}
    if(o.k==='bomb'){const k=o.r/50,fx=VC_FUSE[0]*k,fy=VC_FUSE[1]*k;c.globalCompositeOperation='lighter';
      for(let i=0;i<6;i++){const a=Math.random()*VC_TAU,l=vcRnd(4,11);c.strokeStyle=vcPick(['#fff3a0','#ffb43a','#ff7a2a']);c.lineWidth=2;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+Math.cos(a)*l,fy+Math.sin(a)*l);c.stroke()}
      c.fillStyle='#fffbe0';vcEll(c,fx,fy,3.2,3.2);c.fill();c.globalCompositeOperation='source-over';
      if(Math.random()<.5){const ca=Math.cos(o.rot),sa=Math.sin(o.rot);vcPart({x:o.x+fx*ca-fy*sa,y:o.y+fx*sa+fy*ca,vx:vcRnd(-50,50),vy:vcRnd(-90,-20),g:vcGrav*.3,col:'#ffd24a',sz:1.8,kind:'spark',life:.3,max:.3})}}
    c.restore();
    if(o.k==='giant'){const need=vcBlade().giantHits||3;for(let i=0;i<need;i++){const x=o.x+(i-(need-1)/2)*16,y=o.y-o.r-14;c.fillStyle='rgba(20,10,4,.55)';vcEll(c,x,y,6.5,6.5);c.fill();c.fillStyle=i<o.hits?'#6a5a4a':'#ffd166';vcEll(c,x,y,4.6,4.6);c.fill()}}
  }
  for(const s of vcSlashes){const a=1-s.t/(s.ring?.4:.2);c.save();c.translate(s.x,s.y);
    if(s.ring){c.strokeStyle=`rgba(255,240,200,${a*.8})`;c.lineWidth=6*a+1;vcEll(c,0,0,s.l*(1-a*.7),s.l*(1-a*.7));c.stroke()}
    else{c.rotate(s.a);c.fillStyle=`rgba(255,255,255,${a*.9})`;c.beginPath();c.moveTo(-s.l/2,0);c.quadraticCurveTo(0,-4*a-1,s.l/2,0);c.quadraticCurveTo(0,4*a+1,-s.l/2,0);c.fill()}c.restore()}
  for(const p of vcParts){const a=Math.max(0,Math.min(1,p.life/p.max*1.4));c.globalAlpha=p.kind==='smoke'?a*.5:a;c.fillStyle=p.col;
    if(p.kind==='sq'||p.kind==='leaf'){c.save();c.translate(p.x,p.y);c.rotate(p.rot);if(p.kind==='leaf'){vcLeaf(c,-p.sz,0,p.sz,0,p.sz*.5);c.fill()}else c.fillRect(-p.sz/2,-p.sz/2,p.sz,p.sz);c.restore()}
    else if(p.kind==='streak'){c.strokeStyle=p.col;c.lineWidth=2;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);c.stroke()}
    else if(p.kind==='paw'){vcPaw(c,p.x,p.y,p.sz,p.rot)}
    else{vcEll(c,p.x,p.y,p.sz,p.sz);c.fill()}}
  c.globalAlpha=1;
  for(const k of vcKabobs)vcDrawKabob(c,k);
  c.restore();
  vcDrawTrail(c);
  for(const s of vcTexts){const a=Math.min(1,(s.life-s.t)/.35),sc=s.t<.12?.6+s.t/.12*.5:1.1-Math.min(.1,(s.t-.12)*.5);c.save();c.globalAlpha=a;c.translate(s.x,s.y);c.scale(sc,sc);
    c.font=`900 ${s.size}px ${VC_FONT}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=s.stroke||'rgba(30,14,6,.85)';c.lineWidth=Math.max(4,s.size*.22);c.strokeText(s.txt,0,0);c.fillStyle=s.col;c.fillText(s.txt,0,0);c.restore()}
  if(vcRun)vcDrawHUD(c);
  if(vcBanner)vcDrawBanner(c);
  if(vcFlash>0){c.fillStyle=`rgba(${vcFlashCol},${vcFlash*1.4})`;c.fillRect(0,0,vcW,vcH)}
  if(vcRun&&vcRun.hurt>0){c.fillStyle=vcRG(c,vcW/2,vcH/2,vcH*.3,vcW/2,vcH/2,vcH*.75,[[0,'rgba(255,40,30,0)'],[1,`rgba(255,40,30,${vcRun.hurt*.35})`]]);c.fillRect(0,0,vcW,vcH)}
}
function vcPaw(c,x,y,s,a){c.save();c.translate(x,y);c.rotate(a+Math.PI/2);vcEll(c,0,s*.35,s*.62,s*.52);c.fill();for(const [dx,dy] of [[-.62,-.3],[-.22,-.66],[.22,-.66],[.62,-.3]]){vcEll(c,dx*s,dy*s,s*.24,s*.28);c.fill()}c.restore()}
function vcDrawKabob(c,k){
  const n=k.items.length,gap=Math.min(26,vcR*.78),L=n*gap+34,a=Math.min(1,(1.5-k.t)/.4),pop=k.t<.18?.5+k.t/.18*.6:1.1-Math.min(.1,(k.t-.18));
  c.save();c.globalAlpha=a;c.translate(k.x,k.y-k.t*26);c.rotate(-.22);c.scale(pop,pop);
  c.strokeStyle='#6a4424';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-L/2,0);c.lineTo(L/2,0);c.stroke();
  c.strokeStyle='#c8955a';c.lineWidth=2.5;c.beginPath();c.moveTo(-L/2,-.5);c.lineTo(L/2-2,-.5);c.stroke();
  c.fillStyle='#c8955a';c.beginPath();c.moveTo(L/2,-2.5);c.lineTo(L/2+10,0);c.lineTo(L/2,2.5);c.fill();
  k.items.forEach((it,i)=>{const x=-L/2+20+i*gap,sz=(it.giant?gap*1.25:gap*1.45);c.save();c.translate(x,0);c.rotate(i%2?.2:-.2);c.drawImage(it.spr,-sz/2,-sz/2,sz,sz);c.restore()});
  c.restore();
}
function vcDrawTrail(c){
  const T=vcTrail;if(T.length<2)return;const b=vcBlade(),age=b.id==='laser'?.2:.15;
  if(b.id==='laser')c.globalCompositeOperation='lighter';
  c.lineCap='round';c.lineJoin='round';
  for(const pass of [0,1]){for(let i=1;i<T.length;i++){const p0=T[i-1],p1=T[i];const f=1-(vcClock-p1.t)/age;if(f<=0)continue;
    c.strokeStyle=pass?b.core:b.glow;c.lineWidth=pass?b.w*f:b.w*2.6*f+2;c.beginPath();c.moveTo(p0.x,p0.y);c.lineTo(p1.x,p1.y);c.stroke()}}
  c.globalCompositeOperation='source-over';
  const h=T[T.length-1];
  if(b.id==='pizza'&&vcDown){c.save();c.translate(h.x,h.y);c.rotate(vcClock*14);c.fillStyle='rgba(220,226,236,.95)';vcEll(c,0,0,9,9);c.fill();c.strokeStyle='#6a7080';c.lineWidth=1.4;c.stroke();c.fillStyle='#e04a32';vcEll(c,0,0,3,3);c.fill();
    c.strokeStyle='#8a92a2';c.beginPath();for(let i=0;i<4;i++){const a=i*Math.PI/2;c.moveTo(Math.cos(a)*4,Math.sin(a)*4);c.lineTo(Math.cos(a)*8,Math.sin(a)*8)}c.stroke();c.restore()}
}
function vcHeart(c,x,y,s,fill){c.beginPath();c.moveTo(x,y+s*.35);c.bezierCurveTo(x-s*1.1,y-s*.35,x-s*.55,y-s*1.05,x,y-s*.45);c.bezierCurveTo(x+s*.55,y-s*1.05,x+s*1.1,y-s*.35,x,y+s*.35);c.closePath();
  c.fillStyle=fill?'#ff4a62':'rgba(255,255,255,.18)';c.fill();c.lineWidth=2;c.strokeStyle=fill?'#7a0a1a':'rgba(255,255,255,.55)';c.stroke();if(fill){c.fillStyle='rgba(255,255,255,.55)';vcEll(c,x-s*.42,y-s*.45,s*.16,s*.1,-.6);c.fill()}}
function vcDrawHUD(c){
  const R=vcRun,ty=vcTopI+30;
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.font=`900 32px ${VC_FONT}`;c.strokeStyle='rgba(20,10,4,.75)';c.lineWidth=6;c.strokeText(vcFmt(R.score),vcW/2,ty);c.fillStyle='#fff';c.fillText(vcFmt(R.score),vcW/2,ty);
  const best=Math.max(vcSave.best[R.mode]|0,R.score);c.font=`800 12px ${VC_FONT}`;c.lineWidth=3.5;const bt='BEST '+vcFmt(best);c.strokeText(bt,vcW/2,ty+24);c.fillStyle=R.score>(vcSave.best[R.mode]|0)&&R.score>0?'#ffd166':'rgba(255,255,255,.85)';c.fillText(bt,vcW/2,ty+24);
  if(R.mode==='arcade'){for(let i=0;i<3;i++){const x=vcW-24-i*28,y=ty+2,s=11*(i===R.lives&&R.hurt>0?1+R.hurt*.4:1);vcHeart(c,x,y,s,i<R.lives)}}
  else{const x=vcW-14;c.font=`900 12px ${VC_FONT}`;const w=c.measureText('CHILL').width+30;c.fillStyle='rgba(16,110,92,.85)';c.beginPath();c.roundRect(x-w,ty-13,w,26,13);c.fill();
    c.fillStyle='#bff5d8';vcLeaf(c,x-w+8,ty+5,x-w+19,ty-6,4);c.fill();c.fillStyle='#fff';c.textAlign='left';c.fillText('CHILL',x-w+23,ty+1);c.textAlign='center'}
  if(R.recipe){const seq=R.recipe.seq,have=vcGrp&&vcGrp.stroke===vcStroke&&vcDown?vcMatch(vcGrp.items.map(i=>i.id),seq):0,isz=26,gap=14,w=Math.max(seq.length*isz+(seq.length-1)*gap+24,150),x=vcW/2-w/2,y=ty+42;
    c.fillStyle='rgba(18,14,30,.6)';c.beginPath();c.roundRect(x,y,w,52,14);c.fill();c.strokeStyle='rgba(255,209,102,.5)';c.lineWidth=1.5;c.stroke();
    c.font=`900 10px ${VC_FONT}`;c.fillStyle='#ffd166';c.fillText(('Recipe · '+R.recipe.name).toUpperCase(),vcW/2,y+11);
    seq.forEach((id,i)=>{const ix=x+(w-(seq.length*isz+(seq.length-1)*gap))/2+i*(isz+gap)+isz/2,iy=y+33,ic=vcSpr.icons[id],S=ic.vcSize*isz/26*1.0;
      if(i<have){c.fillStyle='rgba(255,209,102,.4)';vcEll(c,ix,iy,15,15);c.fill()}
      c.drawImage(ic,ix-S/2,iy-S/2,S,S);
      if(i<seq.length-1){c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(ix+isz/2+3,iy-4);c.lineTo(ix+isz/2+8,iy);c.lineTo(ix+isz/2+3,iy+4);c.stroke()}});
  }
}
function vcDrawBanner(c){
  const B=vcBanner,a=Math.min(1,B.t/.15,(B.life-B.t)/.35),sc=B.t<.15?.6+B.t/.15*.4:1;
  c.save();c.globalAlpha=Math.max(0,a);c.translate(vcW/2,vcH*.42);c.scale(sc,sc);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.font=`900 ${Math.min(40,vcW*.1)}px ${VC_FONT}`;c.strokeStyle='#3a1a08';c.lineWidth=9;c.strokeText(B.a,0,0);c.fillStyle=vcLG(c,0,-20,0,20,[[0,'#fff3b0'],[1,'#ffb43a']]);c.fillText(B.a,0,0);
  if(B.b){c.font=`800 18px ${VC_FONT}`;c.lineWidth=5;c.strokeText(B.b,0,36);c.fillStyle='#fff';c.fillText(B.b,0,36)}c.restore();
}

/* ---------- input ---------- */
function vcPt(e){const r=vcCvs.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function vcDownH(e){
  if(vcPaused||!vcOpenNow)return;
  e.preventDefault();try{vcCvs.setPointerCapture(e.pointerId)}catch(_){}
  vcAudio();vcDown=true;vcStroke++;const p=vcPt(e);vcLastPt={x:p.x,y:p.y};vcTrail=[{x:p.x,y:p.y,t:vcClock}];
  for(const o of vcObjs)o.prevTouch=false;
}
function vcMoveH(e){
  if(!vcDown||vcPaused)return;e.preventDefault();
  const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  for(const ev of (evs.length?evs:[e]))vcSeg(vcPt(ev));
}
function vcSeg(p){
  const a=vcLastPt;if(!a){vcLastPt=p;return}const dx=p.x-a.x,dy=p.y-a.y,len=Math.hypot(dx,dy);if(len<2)return;
  vcTrail.push({x:p.x,y:p.y,t:vcClock});if(vcTrail.length>40)vcTrail.shift();
  const ang=Math.atan2(dy,dx),hm=.92*(vcBlade().hit||1);
  if(vcBlade().parts==='paw'){vcPawD+=len;if(vcPawD>34){vcPawD=0;vcPart({x:p.x,y:p.y,vx:0,vy:0,g:0,col:'rgba(255,224,160,.9)',sz:6,kind:'paw',rot:ang,life:.7,max:.7})}}
  if(!vcRun||!vcRun.over){
    // a fast swipe can cross several veggies at once: cut them in the order the blade reached them, not the order they were tossed
    const hits=[];
    for(const o of vcObjs){if(o.dead)continue;const hit=vcSegDist(o.x,o.y,a.x,a.y,p.x,p.y)<o.r*hm;
      if(hit&&!(o.k==='giant'&&o.prevTouch))hits.push(o);
      if(o.k==='giant')o.prevTouch=hit}
    if(hits.length>1){const at=o=>(o.x-a.x)*dx+(o.y-a.y)*dy;hits.sort((m,n)=>at(m)-at(n))}
    for(const o of hits)if(!o.dead)vcHitObj(o,ang,p.x,p.y)}
  vcLastPt=p;
}
function vcUpH(e){if(!vcDown)return;vcDown=false;vcLastPt=null;vcEndGrp()}

/* ---------- loop ---------- */
function vcFrame(t){
  vcRaf=0;if(!vcOpenNow)return;
  const dt=Math.min(.05,Math.max(0,(t-(vcLastT||t))/1000));vcLastT=t;
  if(!vcPaused)vcUpdate(dt);
  vcDraw(dt);
  vcRaf=requestAnimationFrame(vcFrame);
}
function vcLoop(){if(!vcRaf&&vcOpenNow){vcLastT=0;vcRaf=requestAnimationFrame(vcFrame)}}

/* ---------- DOM screens ---------- */
const VC_IC={
  pause:'<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4.2" height="15" rx="1.6" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.6" fill="currentColor"/></svg>',
  sndOn:'<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  sndOff:'<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  leaf:'<svg viewBox="0 0 24 24"><path d="M5 19C4 11 9 5 20 4c0 11-6 16-14 15z" fill="#bff5d8"/><path d="M6 18c3-4 7-8 11-11" stroke="#0b6457" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="#ffd0d6"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  trophy:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 3h10v1.6h3.2V7a4.2 4.2 0 0 1-4.3 4.2 5 5 0 0 1-2.6 2.6v2.6H16V20H8v-3.6h2.7v-2.6a5 5 0 0 1-2.6-2.6A4.2 4.2 0 0 1 3.8 7V4.6H7zm-1.4 3.4V7c0 1 .6 1.9 1.5 2.2a6 6 0 0 1-.1-1.1V6.4zm12.8 0h-1.4v1.7c0 .4 0 .8-.1 1.1.9-.3 1.5-1.2 1.5-2.2z"/></svg>'
};
function vcBuildDOM(){
  const s=vcEl.scr;
  s.innerHTML=`<canvas id="vcCv" class="vc-cv"></canvas>
  <button id="vcPause" class="vc-pausebtn" aria-label="Pause" hidden>${VC_IC.pause}</button>
  <div id="vcTitle" class="vc-title">
    <div class="vc-tbar"><button class="vc-btn vc-back" id="vcBack">‹ Games</button><button class="vc-btn vc-ic" id="vcSnd" aria-label="Sound"></button></div>
    <div class="vc-logo"><div class="vc-l1">VEGGIE</div><div class="vc-l2">CHOP</div><div class="vc-tag">Swipe to slice · skip the bombs</div></div>
    <div class="vc-grow"></div>
    <div class="vc-panel">
      <div class="vc-modes">
        <button class="vc-mode vc-chill" data-mode="chill"><span class="vc-mi">${VC_IC.leaf}</span><b>Chill</b><small>No game over</small><i id="vcBestC"></i></button>
        <button class="vc-mode vc-arc" data-mode="arcade"><span class="vc-mi">${VC_IC.heart}</span><b>Arcade</b><small>3 lives · speeds up</small><i id="vcBestA"></i></button>
      </div>
      <div class="vc-row">
        <button class="vc-chip" id="vcBladeBtn"><canvas width="88" height="88"></canvas><span><small>Blade</small><b id="vcBladeName"></b></span></button>
        <button class="vc-chip" id="vcSceneBtn"><canvas width="88" height="88"></canvas><span><small>Scene</small><b id="vcSceneName"></b></span></button>
      </div>
      <div class="vc-foot"><button class="vc-link" id="vcHowBtn">How to play</button><span id="vcLifePts"></span></div>
    </div>
  </div>
  <div class="vc-ov" id="vcPauseOv" hidden><div class="vc-card">
    <h2>Paused</h2><div class="vc-sub" id="vcPauseSub"></div>
    <button class="vc-big vc-go" id="vcResume">Resume</button>
    <button class="vc-big vc-coral" id="vcRestart">Start over</button>
    <button class="vc-big vc-teal" id="vcEnd">End run</button>
    <div class="vc-row2"><button class="vc-small vc-plum" id="vcSnd2"></button><button class="vc-small vc-blue" id="vcGames">‹ Games</button></div>
  </div></div>
  <div class="vc-ov" id="vcOver" hidden><div class="vc-card">
    <div class="vc-endico" id="vcEndIco"></div>
    <h2 id="vcOverH">Nicely played!</h2>
    <div class="vc-score" id="vcOverS">0</div>
    <div class="vc-hi" id="vcOverHi" hidden>${VC_IC.trophy}<span></span></div>
    <div class="vc-stats" id="vcOverSt"></div>
    <div class="vc-unl" id="vcOverU" hidden></div>
    <button class="vc-big vc-go" id="vcAgain">Play again</button>
    <div class="vc-row2"><button class="vc-small vc-coral" id="vcOverBlades">Blades</button><button class="vc-small vc-teal" id="vcOverMenu">Title</button><button class="vc-small vc-blue" id="vcOverGames">‹ Games</button></div>
  </div></div>
  <div class="vc-ov vc-sheetov" id="vcPick" hidden><div class="vc-sheet"><div class="vc-sh"><h3 id="vcPickH">Blades</h3><button class="vc-small" id="vcPickX">Done</button></div><p class="vc-pp" id="vcPickP"></p><div class="vc-grid" id="vcPickG"></div></div></div>
  <div class="vc-ov vc-sheetov" id="vcHow" hidden><div class="vc-sheet"><div class="vc-sh"><h3>How to play</h3><button class="vc-small" id="vcHowX">Got it</button></div>
    <ul class="vc-how">
      <li><b>Swipe</b> through veggies to slice them. 10 points each.</li>
      <li><b>Skip the bombs.</b> In Chill a bomb costs a few points. In Arcade it costs a life.</li>
      <li><b>Kabobs:</b> cut 2 or more veggies in one swipe for a combo bonus.</li>
      <li><b>Recipes:</b> cut the veggies shown at the top, in that order, in one swipe, with nothing else in between. Big bonus! They often fly up side by side: sweep left to right.</li>
      <li><b>Giant veggies</b> take a few swipes. Then slice the pieces for extra points.</li>
      <li><b>Arcade:</b> 3 lives. A veggie that falls back down costs a life. Every 500 points gives one back.</li>
      <li><b>Blades and scenes</b> unlock as your lifetime points add up. Every run counts, Chill too.</li>
    </ul></div></div>`;
  const q=id=>document.getElementById(id);
  Object.assign(vcEl,{cv:q('vcCv'),pause:q('vcPause'),title:q('vcTitle'),pauseOv:q('vcPauseOv'),over:q('vcOver'),pick:q('vcPick'),how:q('vcHow')});
  vcCvs=vcEl.cv;vcCtx=vcCvs.getContext('2d');
  vcCvs.addEventListener('pointerdown',vcDownH);vcCvs.addEventListener('pointermove',vcMoveH);
  ['pointerup','pointercancel'].forEach(t=>vcCvs.addEventListener(t,vcUpH));
  q('vcBack').onclick=()=>vcGo('');
  q('vcSnd').onclick=q('vcSnd2').onclick=()=>{vcSave.mute=!vcSave.mute;vcPersist();vcSyncSnd();if(!vcSave.mute)vcSnd('kabob')};
  vcEl.title.querySelectorAll('.vc-mode').forEach(b=>b.onclick=()=>vcStart(b.dataset.mode));
  q('vcBladeBtn').onclick=()=>vcOpenPick('blade');q('vcSceneBtn').onclick=()=>vcOpenPick('scene');
  q('vcHowBtn').onclick=()=>{vcEl.how.hidden=false};q('vcHowX').onclick=()=>{vcEl.how.hidden=true};
  vcEl.how.addEventListener('click',e=>{if(e.target===vcEl.how)vcEl.how.hidden=true});
  vcEl.pause.onclick=()=>vcSetPause(true);
  q('vcResume').onclick=()=>vcSetPause(false);
  q('vcRestart').onclick=()=>{const m=vcRun.mode;vcQuit();vcEl.pauseOv.hidden=true;vcStart(m)};
  q('vcEnd').onclick=()=>{vcEl.pauseOv.hidden=true;vcPaused=false;vcFinish()};
  q('vcGames').onclick=()=>vcGo('');
  q('vcAgain').onclick=()=>{vcEl.over.hidden=true;vcStart(vcEl.over.dataset.mode||'chill')};
  q('vcOverBlades').onclick=()=>{vcOpenPick('blade')};
  q('vcOverMenu').onclick=()=>{vcEl.over.hidden=true;vcShow('title')};
  q('vcOverGames').onclick=()=>vcGo('');
  q('vcPickX').onclick=()=>{vcEl.pick.hidden=true;vcSyncTitle()};
  vcEl.pick.addEventListener('click',e=>{if(e.target===vcEl.pick){vcEl.pick.hidden=true;vcSyncTitle()}});
  q('vcPickG').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b||b.classList.contains('vc-locked'))return;
    if(vcEl.pick.dataset.kind==='blade')vcSave.blade=b.dataset.id;else{vcSave.scene=b.dataset.id;vcMakeBG(true)}vcPersist();vcFillPick()});
}
function vcSyncSnd(){const h=vcSave.mute?VC_IC.sndOff:VC_IC.sndOn;document.getElementById('vcSnd').innerHTML=h;document.getElementById('vcSnd2').innerHTML=h+(vcSave.mute?'Sound off':'Sound on')}
function vcIconCanvas(cv,kind,id){const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
  if(kind==='blade'){c.scale(cv.width/100,cv.height/100);vcBladeIcon(c,id)}
  else{const sc=VC_SCENES.find(s=>s.id===id);const w=cv.width,h=cv.height;const k=sc._thumb||(sc._thumb=(()=>{const t=vcCv(180,260),tc=t.getContext('2d');sc.draw(tc,180,260);return t})());
    c.save();c.beginPath();c.roundRect(0,0,w,h,w*.14);c.clip();const s=Math.max(w/180,h/260);c.drawImage(k,(w-180*s)/2,(h-260*s)/2,180*s,260*s);c.restore()}}
function vcSyncTitle(){
  const s=vcSave;document.getElementById('vcBestC').textContent=s.best.chill?'Best '+vcFmt(s.best.chill):'New!';
  document.getElementById('vcBestA').textContent=s.best.arcade?'Best '+vcFmt(s.best.arcade):'New!';
  document.getElementById('vcBladeName').textContent=vcBlade().name;document.getElementById('vcSceneName').textContent=vcScene().name;
  vcIconCanvas(document.querySelector('#vcBladeBtn canvas'),'blade',vcBlade().id);vcIconCanvas(document.querySelector('#vcSceneBtn canvas'),'scene',vcScene().id);
  const nxt=[...VC_BLADES,...VC_SCENES].filter(b=>b.pts>s.total).sort((a,b)=>a.pts-b.pts)[0];
  document.getElementById('vcLifePts').textContent=vcFmt(s.total)+' lifetime pts'+(nxt?` · ${nxt.name} at ${vcFmt(nxt.pts)}`:'');
  vcSyncSnd();
}
function vcOpenPick(kind){
  vcEl.pick.dataset.kind=kind;vcEl.pick.hidden=false;
  document.getElementById('vcPickH').textContent=kind==='blade'?'Blades':'Scenes';
  document.getElementById('vcPickP').textContent=`Unlock more with lifetime points (you have ${vcFmt(vcSave.total)}). Every run adds its score.`;
  vcFillPick();
}
function vcFillPick(){
  const kind=vcEl.pick.dataset.kind,list=kind==='blade'?VC_BLADES:VC_SCENES,cur=kind==='blade'?vcSave.blade:vcSave.scene,tot=vcSave.total;
  const g=document.getElementById('vcPickG');g.className='vc-grid'+(kind==='scene'?' vc-grid3':'');
  g.innerHTML=list.map(b=>{const lk=b.pts>tot,pct=Math.min(100,tot/b.pts*100);
    return `<button class="vc-it${b.id===cur?' vc-on':''}${lk?' vc-locked':''}" data-id="${b.id}"><canvas width="${kind==='blade'?120:150}" height="${kind==='blade'?120:210}"></canvas>
    <b>${b.name}</b>${kind==='blade'?`<small>${b.perk}</small>`:''}
    ${lk?`<span class="vc-lk">${VC_IC.lock}${vcFmt(b.pts)} pts</span><span class="vc-bar"><i style="width:${pct.toFixed(1)}%"></i></span>`:b.id===cur?'<span class="vc-use">Using</span>':'<span class="vc-use vc-pickme">Use</span>'}</button>`}).join('');
  g.querySelectorAll('.vc-it').forEach(el=>vcIconCanvas(el.querySelector('canvas'),kind,el.dataset.id));
}
function vcShow(which){
  vcEl.title.hidden=which!=='title';vcEl.pause.hidden=which!=='hud';
  if(which==='title'){vcRun=null;vcSyncTitle();vcObjs=vcObjs.filter(o=>o.k==='veg');vcBanner=null}
}
function vcSetPause(on){
  if(!vcRun)return;vcPaused=on;vcEl.pauseOv.hidden=!on;vcDown=false;vcTrail=[];
  if(on){document.getElementById('vcPauseSub').textContent=(vcRun.mode==='chill'?'Chill':'Arcade')+' · '+vcFmt(vcRun.score)+' pts';
    document.getElementById('vcEnd').textContent=vcRun.mode==='chill'?'Finish & save score':'End run';vcSyncSnd()}
}
function vcShowOver(R,res){
  const o=vcEl.over;o.dataset.mode=R.mode;o.hidden=false;vcEl.pause.hidden=true;
  document.getElementById('vcEndIco').innerHTML=vcIcon().replace('class="ico"','class="vc-endsvg"').replace(/vcI([gabc])/g,'vcE$1');
  document.getElementById('vcOverH').textContent=R.mode==='arcade'?vcPick(['Nicely played!','Great chopping!','What a run!']):vcPick(['Nicely chopped!','Nice and chill.','Good slicing!']);
  document.getElementById('vcOverS').textContent=vcFmt(R.score);
  const hi=document.getElementById('vcOverHi');hi.hidden=!res.hi;if(res.hi)hi.querySelector('span').textContent='New high score!';else if(res.rank){hi.hidden=false;hi.querySelector('span').textContent='#'+res.rank+' in your top 5 · best '+vcFmt(vcSave.best[R.mode])}
  if(!res.hi&&!res.rank){hi.hidden=false;hi.querySelector('span').textContent='Best '+vcFmt(vcSave.best[R.mode])}
  const st=R.st;document.getElementById('vcOverSt').innerHTML=`<div><b>${st.chopped}</b><small>chopped</small></div><div><b>${st.bestKabob||'–'}</b><small>best kabob</small></div><div><b>${st.recipes}</b><small>recipes</small></div><div><b>${st.giants}</b><small>giants</small></div>`;
  const u=document.getElementById('vcOverU');u.hidden=!res.unlocks.length;u.innerHTML=res.unlocks.map(b=>`<div>Unlocked: <b>${b.name}</b>${VC_BLADES.includes(b)?' (blade)':' (scene)'}</div>`).join('');
}

/* ---------- menu tile icon: a tomato sliced in two with a white slash and juice drops ---------- */
function vcIcon(){
  return `<svg class="ico" viewBox="0 0 84 84"><defs>
<radialGradient id="vcIg" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#ffa184"/><stop offset=".45" stop-color="#ee3f28"/><stop offset="1" stop-color="#981510"/></radialGradient>
<clipPath id="vcIa"><path d="M-2 -2H88L-2 88Z"/></clipPath><clipPath id="vcIb"><path d="M88 -2V88H-2Z"/></clipPath><clipPath id="vcIc"><circle cx="42" cy="45" r="24"/></clipPath></defs>
<g fill="#ff3a26"><circle cx="15" cy="58" r="3.4"/><circle cx="21" cy="68" r="2.2"/><circle cx="66" cy="24" r="3"/><circle cx="72" cy="33" r="2"/><circle cx="60" cy="14" r="1.8"/></g>
<g transform="translate(-4.5 -4.5)" clip-path="url(#vcIa)"><circle cx="42" cy="45" r="24" fill="url(#vcIg)" stroke="#5a0e08" stroke-width="2.2"/>
<g clip-path="url(#vcIc)"><path d="M14 72L72 14" stroke="#ffb7a0" stroke-width="9"/><path d="M14 72L72 14" stroke="#fff1e8" stroke-width="2"/><g fill="#ffe6a0"><ellipse cx="34" cy="49" rx="2" ry="1.2" transform="rotate(-45 34 49)"/><ellipse cx="44" cy="39" rx="2" ry="1.2" transform="rotate(-45 44 39)"/><ellipse cx="52" cy="31" rx="2" ry="1.2" transform="rotate(-45 52 31)"/></g></g>
<ellipse cx="32" cy="34" rx="6" ry="3.5" fill="#fff" opacity=".55" transform="rotate(-35 32 34)"/>
<g fill="#2f8a2a" stroke="#1d5a18" stroke-width="1"><path d="M42 22l-11 4 9-1-6 7 8-5 2 8 2-8 8 5-6-7 9 1z"/></g></g>
<g transform="translate(4.5 4.5)" clip-path="url(#vcIb)"><circle cx="42" cy="45" r="24" fill="url(#vcIg)" stroke="#5a0e08" stroke-width="2.2"/>
<g clip-path="url(#vcIc)"><path d="M14 72L72 14" stroke="#ffb7a0" stroke-width="9"/><path d="M14 72L72 14" stroke="#fff1e8" stroke-width="2"/><g fill="#ffe6a0"><ellipse cx="38" cy="50" rx="2" ry="1.2" transform="rotate(-45 38 50)"/><ellipse cx="48" cy="40" rx="2" ry="1.2" transform="rotate(-45 48 40)"/></g></g></g>
<path d="M9 79L77 7" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/><path d="M11 77Q44 40 76 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>`;
}

/* ---------- hooks used by index.html ---------- */
function vcInit(ctx){
  vcStore=ctx.store;vcGo=ctx.go;vcEl.scr=document.getElementById('vc');
  vcBuildDOM();
  window.addEventListener('resize',()=>{if(vcOpenNow){clearTimeout(vcInit._t);vcInit._t=setTimeout(vcLayout,120)}});
  document.addEventListener('visibilitychange',()=>{if(!vcOpenNow)return;if(document.hidden){if(vcRun&&!vcPaused)vcSetPause(true);vcKeep()}else vcLoop()});
  window.addEventListener('pagehide',()=>{if(vcOpenNow)vcKeep()});
  document.addEventListener('keydown',e=>{if(!vcOpenNow||!vcRun)return;if(e.key===' '||e.key==='Escape'||e.key==='p'){vcSetPause(!vcPaused);e.preventDefault()}});
}
/* an unfinished run is written down so it still counts if the app gets closed */
function vcKeep(){if(!vcRun||vcRun.over)return;vcSave.pending={mode:vcRun.mode,score:vcRun.score,st:vcRun.st};vcPersist()}
function vcOpen(){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));
  vcEl.scr.classList.add('on');vcOpenNow=true;
  vcLoad();vcClear();vcRun=null;vcPaused=false;
  vcEl.over.hidden=true;vcEl.pauseOv.hidden=true;vcEl.pick.hidden=true;vcEl.how.hidden=true;
  vcLayout();vcShow('title');vcLoop();
}
function vcClose(){
  if(!vcOpenNow)return;
  vcQuit();vcOpenNow=false;if(vcRaf)cancelAnimationFrame(vcRaf);vcRaf=0;vcClear();
  vcEl.scr.classList.remove('on');
}
function vcStats(){const s=vcStore.get(VC_KEY,null),b=s&&s.best?Math.max(s.best.arcade|0,s.best.chill|0):0;return b?`Best ${vcFmt(b)}`:'New!'}
function vcRow(g){const s=g(VC_KEY,null);if(!s||!s.best)return null;const a=s.best.arcade|0,c=s.best.chill|0;if(!a&&!c)return null;
  return{v:a||c,t:vcFmt(a||c),s:a?(c?`Arcade · Chill ${vcFmt(c)}`:'Arcade'):'Chill'}}

const Vc={init:vcInit,open:vcOpen,close:vcClose,icon:vcIcon,stats:vcStats,row:vcRow,
  _t:{state:()=>({run:vcRun&&{mode:vcRun.mode,score:vcRun.score,lives:vcRun.lives,over:vcRun.over,recipe:vcRun.recipe&&vcRun.recipe.seq,st:vcRun.st},objs:vcObjs.map(o=>({k:o.k,id:o.id,x:o.x,y:o.y,r:o.r,hits:o.hits})),pieces:vcPieces.length,kabobs:vcKabobs.length,save:vcSave,paused:vcPaused,W:vcW,H:vcH}),
    // place a frozen object for tests
    place:(k,id,x,y)=>{const o=vcToss(k,id,{});o.x=x;o.y=y;o.vx=0;o.vy=0;o.g=0;o.vr=0;return vcObjs.length},
    freeze:on=>{vcPaused=!!on},clear:()=>{vcObjs=[];vcQ=[]},setRecipe:i=>{if(vcRun){vcRun.recipe=VC_RECIPES[i];}},
    setTotal:n=>{vcSave.total=n;vcPersist();vcSyncTitle()},hold:()=>{if(vcRun){vcRun.next=1e9;vcRun.nextGiant=1e9;vcRun.recipeAt=1e9}},
    step:(n)=>{for(let i=0;i<(n||1);i++)vcUpdate(1/60)}}};

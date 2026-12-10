/* ================= SUDOKU =================
   In-page game (screen <section id="sdk"> in index.html). Module name: Sdk.
   Classic script, no wrapper: every top-level name starts with sdk / Sdk because all games share one page.
   index.html calls Sdk.init({store,go}) once, then route() calls Sdk.open()/Sdk.close().
   Saves (per player, through store only): tg_sudoku_state, tg_sudoku_best, tg_sudoku_wins. */
'use strict';

const sdkLevels={
  easy:{name:'Easy',clues:38,singles:true},
  medium:{name:'Medium',clues:31,singles:true},
  hard:{name:'Hard',clues:26,singles:false},
  expert:{name:'Expert',clues:0,singles:false}   // 0 = remove every clue that keeps one solution
};
const sdkLevelIds=['easy','medium','hard','expert'];
const sdkWinLines=['Nicely played!','Every number in its place.','Clean solve!','Sharp thinking!'];

/* ---------- board geometry ---------- */
const sdkR=[],sdkC=[],sdkB=[],sdkPeers=[];
for(let i=0;i<81;i++){sdkR[i]=(i/9)|0;sdkC[i]=i%9;sdkB[i]=((sdkR[i]/3)|0)*3+((sdkC[i]/3)|0)}
for(let i=0;i<81;i++){const p=[];for(let j=0;j<81;j++)if(j!==i&&(sdkR[j]===sdkR[i]||sdkC[j]===sdkC[i]||sdkB[j]===sdkB[i]))p.push(j);sdkPeers.push(p)}
const sdkUnits=[];
for(let k=0;k<9;k++){const r=[],c=[],b=[];for(let i=0;i<81;i++){if(sdkR[i]===k)r.push(i);if(sdkC[i]===k)c.push(i);if(sdkB[i]===k)b.push(i)}sdkUnits.push(r,c,b)}
const sdkPop=new Uint8Array(512);for(let m=1;m<512;m++)sdkPop[m]=sdkPop[m>>1]+(m&1);
const sdkDigit=m=>31-Math.clz32(m)+1; // single-bit mask -> 1..9

/* ---------- solver (bitmasks, fewest-candidates-first) ---------- */
// Returns the number of solutions, stopping at `limit`. If `out` is given, the first solution is copied into it.
// With `shuffle`, candidates are tried in random order (used to make a fresh full grid).
function sdkSolve(grid,limit,out,shuffle){
  const a=grid.slice(),rows=new Int16Array(9),cols=new Int16Array(9),boxes=new Int16Array(9);
  for(let i=0;i<81;i++)if(a[i]){const b=1<<(a[i]-1);if((rows[sdkR[i]]|cols[sdkC[i]]|boxes[sdkB[i]])&b)return 0;rows[sdkR[i]]|=b;cols[sdkC[i]]|=b;boxes[sdkB[i]]|=b}
  let count=0;
  const rec=()=>{
    let best=-1,bm=0,bc=10;
    for(let i=0;i<81;i++)if(!a[i]){const m=~(rows[sdkR[i]]|cols[sdkC[i]]|boxes[sdkB[i]])&511,c=sdkPop[m];
      if(c<bc){bc=c;best=i;bm=m;if(c<2)break}}
    if(best<0){if(!count&&out)for(let i=0;i<81;i++)out[i]=a[i];return ++count>=limit}
    if(!bc)return false;
    const ds=[];for(let m=bm;m;m&=m-1)ds.push(m&-m);
    if(shuffle)for(let k=ds.length-1;k>0;k--){const j=Math.random()*(k+1)|0;[ds[k],ds[j]]=[ds[j],ds[k]]}
    const r=sdkR[best],c=sdkC[best],x=sdkB[best];
    for(const b of ds){a[best]=sdkDigit(b);rows[r]|=b;cols[c]|=b;boxes[x]|=b;
      const stop=rec();rows[r]&=~b;cols[c]&=~b;boxes[x]&=~b;if(stop){a[best]=0;return true}}
    a[best]=0;return false;
  };
  rec();return count;
}

// Can the puzzle be finished using only naked and hidden singles? (keeps Easy/Medium friendly; also proves one solution)
function sdkSinglesOK(grid){
  const a=grid.slice();
  for(let changed=true;changed;){
    changed=false;let empty=0;
    const cand=new Int16Array(81);
    for(let i=0;i<81;i++)if(!a[i]){empty++;let m=511;for(const p of sdkPeers[i])if(a[p])m&=~(1<<(a[p]-1));
      if(!m)return false;cand[i]=m}
    if(!empty)return true;
    for(let i=0;i<81;i++)if(!a[i]&&sdkPop[cand[i]]===1){a[i]=sdkDigit(cand[i]);changed=true}
    if(changed)continue;
    for(const u of sdkUnits)for(let d=0;d<9;d++){const b=1<<d;let at=-1,n=0;
      for(const i of u){if(a[i]===d+1){n=-1;break}if(!a[i]&&cand[i]&b){n++;at=i}}
      if(n===1){a[at]=d+1;changed=true}}
  }
  return false;
}

// Make one puzzle for a level. Always exactly one solution. Returns {puz:[81], sol:[81]}.
function sdkMake(lv){
  const L=sdkLevels[lv]||sdkLevels.easy,t0=performance.now();
  let best=null;
  for(let tries=0;tries<12;tries++){
    const sol=new Array(81).fill(0);sdkSolve(new Array(81).fill(0),1,sol,true);
    const puz=sol.slice(),order=[];for(let i=0;i<41;i++)order.push(i);
    for(let k=order.length-1;k>0;k--){const j=Math.random()*(k+1)|0;[order[k],order[j]]=[order[j],order[k]]}
    const ok=g=>L.singles?sdkSinglesOK(g):sdkSolve(g,2)===1;
    let clues=81;
    // remove mirror-image pairs first (classic look), then single cells for the harder levels
    for(const i of order){if(L.clues&&clues<=L.clues)break;const j=80-i;
      const vi=puz[i],vj=puz[j];puz[i]=0;puz[j]=0;
      if(ok(puz))clues-=(i===j?1:2);else{puz[i]=vi;puz[j]=vj}}
    if(!L.singles&&(!L.clues||clues>L.clues)){const rest=[];for(let i=0;i<81;i++)if(puz[i])rest.push(i);
      for(let k=rest.length-1;k>0;k--){const j=Math.random()*(k+1)|0;[rest[k],rest[j]]=[rest[j],rest[k]]}
      for(const i of rest){if(L.clues&&clues<=L.clues)break;const v=puz[i];puz[i]=0;if(ok(puz))clues--;else puz[i]=v}}
    // Hard and Expert should need more than singles; every level should land near its clue count
    const good=(L.singles||!sdkSinglesOK(puz))&&(!L.clues||clues<=L.clues+2);
    const score=(good?0:1000)+clues;
    if(!best||score<best.score)best={puz,sol,score};
    if(good||performance.now()-t0>180)break;
  }
  return{puz:best.puz,sol:best.sol};
}

/* ---------- game state ---------- */
let sdkStore=null,sdkGo=null,sdkEl={},sdkOpenNow=false,sdkCells=[],sdkPadBtns=[];
let sdkLv='easy',sdkGiven=[],sdkSol=[],sdkVal=[],sdkNotes=[],sdkUndo=[],sdkTouched=false,sdkWon=false;
let sdkSel=-1,sdkNoteMode=false,sdkElapsed=0,sdkLastTick=0,sdkPendingLv=null,sdkFlashAt=-1;
let sdkBest={},sdkWins=0,sdkPopAt=-1,sdkGlowUntil=new Float64Array(81),sdkTipSeen=false;

const sdkFmt=s=>{s=Math.max(0,s|0);const m=Math.floor(s/60);return m+':'+String(s%60).padStart(2,'0')};
const sdkPick=a=>a[Math.floor(Math.random()*a.length)];
const sdkOk=i=>sdkVal[i]&&sdkVal[i]===sdkSol[i];

function sdkNewPuzzle(lv){
  if(lv&&sdkLevels[lv])sdkLv=lv;
  const p=sdkMake(sdkLv);
  sdkSol=p.sol;sdkVal=p.puz.slice();sdkGiven=p.puz.map(v=>v>0);sdkNotes=new Array(81).fill(0);
  sdkUndo=[];sdkTouched=false;sdkWon=false;sdkSel=-1;sdkElapsed=0;sdkLastTick=performance.now();sdkSave();
}

/* timer: only counts while this screen is open, the app is in front, and the puzzle isn't solved */
function sdkTick(){const n=performance.now(),dt=n-sdkLastTick;sdkLastTick=n;
  // a gap of more than a few seconds means the phone put the app to sleep: don't count it
  if(sdkOpenNow&&!document.hidden&&!sdkWon&&sdkSol.length&&dt>0&&dt<4000)sdkElapsed+=dt/1000}

function sdkSave(){
  if(!sdkStore)return;
  if(sdkWon||!sdkSol.length){sdkStore.set('tg_sudoku_state',{lv:sdkLv});return}
  sdkStore.set('tg_sudoku_state',{lv:sdkLv,sol:sdkSol.join(''),giv:sdkGiven.map(g=>g?1:0).join(''),val:sdkVal.join(''),
    notes:sdkNotes,el:Math.round(sdkElapsed*10)/10,undo:sdkUndo,touched:sdkTouched});
}
function sdkRestore(){
  const s=sdkStore.get('tg_sudoku_state',null);
  if(s&&sdkLevels[s.lv])sdkLv=s.lv;
  if(!s||typeof s.sol!=='string'||s.sol.length!==81||typeof s.val!=='string'||s.val.length!==81||typeof s.giv!=='string'||s.giv.length!==81)return false;
  const sol=s.sol.split('').map(Number),val=s.val.split('').map(Number),giv=s.giv.split('').map(c=>c==='1');
  if(sol.some(v=>!(v>=1&&v<=9))||val.some(v=>!(v>=0&&v<=9)))return false;
  sdkSol=sol;sdkVal=val;sdkGiven=giv;
  sdkNotes=Array.isArray(s.notes)&&s.notes.length===81?s.notes.map(n=>n&511):new Array(81).fill(0);
  sdkUndo=Array.isArray(s.undo)?s.undo:[];sdkTouched=!!s.touched;sdkElapsed=+s.el||0;sdkWon=false;sdkSel=-1;
  sdkLastTick=performance.now();return true;
}

/* ---------- moves (each one is a list of [cell, old value, old notes] so Undo can put it back) ---------- */
function sdkApply(changes){
  const rec=[];
  for(const [i,v,n] of changes){if(sdkVal[i]===v&&sdkNotes[i]===n)continue;rec.push([i,sdkVal[i],sdkNotes[i]]);sdkVal[i]=v;sdkNotes[i]=n}
  if(!rec.length)return false;
  sdkUndo.push(rec);sdkTouched=true;return true;
}
// placing a correct number also clears it from the notes in its row, column and box
function sdkPlaceChanges(i,d){
  const ch=[[i,d,0]];
  if(d===sdkSol[i]){const b=1<<(d-1);for(const p of sdkPeers[i])if(!sdkVal[p]&&(sdkNotes[p]&b))ch.push([p,0,sdkNotes[p]&~b])}
  return ch;
}
// alt = long press on the number pad: does the opposite of the Notes switch (pencil in when Notes is off, place when it's on)
function sdkInput(d,alt){
  const i=sdkSel;if(sdkWon||i<0||sdkGiven[i]||sdkOk(i))return false;
  if(sdkNoteMode!==!!alt){if(sdkVal[i])return false;sdkApply([[i,0,sdkNotes[i]^(1<<(d-1))]])}
  else if(sdkVal[i]===d)sdkApply([[i,0,sdkNotes[i]]]);
  else{sdkApply(sdkPlaceChanges(i,d));sdkPopAt=i;if(d!==sdkSol[i])sdkBuzz();else sdkGlowUnits(i)}
  sdkAfter();return true;
}
// a row, column or box that just got finished gets a quick warm shimmer across it
function sdkGlowUnits(i){
  const now=performance.now();
  for(const u of sdkUnits){if(!u.includes(i)||!u.every(sdkOk))continue;
    u.forEach((k,n)=>{sdkGlowUntil[k]=now+900;sdkCells[k]&&sdkCells[k].style.setProperty('--sdk-gd',n*40+'ms')})}
}
function sdkErase(){
  const i=sdkSel;if(sdkWon||i<0||sdkGiven[i]||sdkOk(i))return;
  sdkApply([[i,0,0]]);sdkAfter();
}
function sdkUndoMove(){
  if(sdkWon)return;const rec=sdkUndo.pop();if(!rec)return;
  for(let k=rec.length-1;k>=0;k--){const [i,v,n]=rec[k];sdkVal[i]=v;sdkNotes[i]=n}
  sdkSel=rec[0][0];sdkAfter();
}
function sdkHint(){
  if(sdkWon)return;
  let i=sdkSel;
  if(i<0||sdkGiven[i]||sdkOk(i)){
    const open=[];for(let k=0;k<81;k++)if(!sdkOk(k))open.push(k);if(!open.length)return;
    // pick the open square with the fewest possibilities (the one a person would most likely spot next)
    const left=k=>{let m=511;for(const p of sdkPeers[k])if(sdkOk(p))m&=~(1<<(sdkVal[p]-1));return sdkPop[m]};
    const low=Math.min(...open.map(left));i=sdkPick(open.filter(k=>left(k)===low));
  }
  sdkApply(sdkPlaceChanges(i,sdkSol[i]));sdkSel=i;sdkFlashAt=i;sdkGlowUnits(i);sdkAfter();
}
function sdkBuzz(){try{navigator.vibrate&&navigator.vibrate([20,30,20])}catch(e){}}
function sdkAfter(){
  if(sdkVal.every((v,i)=>v===sdkSol[i]))sdkWin();
  sdkSave();sdkRender();
}
function sdkWin(){
  sdkTick();sdkWon=true;sdkSel=-1;
  const t=Math.max(1,Math.round(sdkElapsed)),prev=sdkBest[sdkLv],nb=!prev||t<prev;
  if(nb){sdkBest[sdkLv]=t;sdkStore.set('tg_sudoku_best',sdkBest)}
  sdkWins++;sdkStore.set('tg_sudoku_wins',sdkWins);
  sdkEl.board.classList.add('sdk-solved');
  setTimeout(()=>{if(!sdkOpenNow||!sdkWon)return;
    sdkEl.wTime.textContent=sdkFmt(t);sdkEl.wBest.textContent=sdkFmt(sdkBest[sdkLv]);sdkEl.wLevel.textContent=sdkLevels[sdkLv].name;
    sdkEl.newHi.hidden=!nb;sdkEl.wLine.textContent=sdkPick(sdkWinLines);sdkEl.win.hidden=false;sdkConfetti()},900);
}

/* ---------- drawing ---------- */
function sdkBuild(){
  const bd=sdkEl.board;bd.innerHTML='';sdkCells=new Array(81);
  for(let b=0;b<9;b++){const box=document.createElement('div');box.className='sdk-box';
    for(let k=0;k<9;k++){const i=(((b/3)|0)*3+((k/3)|0))*9+(b%3)*3+(k%3);
      const c=document.createElement('button');c.className='sdk-cell';c.dataset.i=i;c.setAttribute('aria-label',`Row ${sdkR[i]+1} column ${sdkC[i]+1}`);c.style.setProperty('--sdk-d',(sdkR[i]+sdkC[i])*35);
      box.appendChild(c);sdkCells[i]=c}
    bd.appendChild(box)}
  sdkEl.pad.innerHTML='';sdkPadBtns=[];
  for(let d=1;d<=9;d++){const b=document.createElement('button');b.className='sdk-num';b.dataset.d=d;b.innerHTML=`<b>${d}</b><small></small>`;sdkEl.pad.appendChild(b);sdkPadBtns.push(b)}
}
function sdkRender(){
  if(!sdkOpenNow)return;
  const sel=sdkSel,sv=sel>=0?sdkVal[sel]:0,now=performance.now();
  const done=new Array(10).fill(0);for(let i=0;i<81;i++)if(sdkOk(i))done[sdkVal[i]]++;
  for(let i=0;i<81;i++){
    const c=sdkCells[i],v=sdkVal[i];
    let cls='sdk-cell';
    if(sdkGiven[i])cls+=' sdk-given';else if(v)cls+=v===sdkSol[i]?' sdk-mine':' sdk-bad';
    if(i===sel)cls+=' sdk-sel';
    else if(sv&&v===sv)cls+=' sdk-same';
    else if(sel>=0&&(sdkR[i]===sdkR[sel]||sdkC[i]===sdkC[sel]||sdkB[i]===sdkB[sel]))cls+=' sdk-peer';
    if(i===sdkFlashAt)cls+=' sdk-flash';else if(i===sdkPopAt)cls+=' sdk-pop';
    if(sdkGlowUntil[i]>now)cls+=' sdk-glow';
    if(c.className!==cls)c.className=cls;
    let h;
    if(v)h=`<span class="sdk-v">${v}</span>`;
    else if(sdkNotes[i]){h='<span class="sdk-notes">';for(let d=1;d<=9;d++)h+=sdkNotes[i]&(1<<(d-1))?`<i${d===sv?' class="sdk-nh"':''}>${d}</i>`:'<i></i>';h+='</span>'}
    else h='';
    if(c._h!==h){c.innerHTML=h;c._h=h}
  }
  sdkFlashAt=-1;sdkPopAt=-1;
  sdkPadBtns.forEach((b,k)=>{const d=k+1,left=9-done[d];b.classList.toggle('sdk-done',left<=0);b.disabled=left<=0;
    b.classList.toggle('sdk-pick',!!sv&&sv===d);b.querySelector('small').textContent=left>0?left:''});
  sdkEl.notes.classList.toggle('sdk-on',sdkNoteMode);sdkEl.notesTog.textContent=sdkNoteMode?'On':'Off';
  sdkEl.pad.classList.toggle('sdk-pencil',sdkNoteMode);
  sdkEl.undo.disabled=!sdkUndo.length||sdkWon;
  sdkEl.board.classList.toggle('sdk-solved',sdkWon);
  sdkHud();
}
function sdkHud(){
  sdkEl.time.textContent=sdkFmt(sdkElapsed);
  sdkEl.best.textContent=sdkBest[sdkLv]?sdkFmt(sdkBest[sdkLv]):'-:--';
  sdkEl.sub.textContent=sdkLevels[sdkLv].name;sdkEl.scr.dataset.lv=sdkLv;
  sdkEl.seg.querySelectorAll('button').forEach(b=>b.classList.toggle('sdk-on',b.dataset.lv===sdkLv));
}
function sdkLayout(){
  if(!sdkOpenNow)return;
  // the board takes whatever room is left after the tools and number pad (which sit right under it)
  const w=sdkEl.wrap;w.style.setProperty('--sdk-kx','0px');
  const r=w.getBoundingClientRect(),cs=getComputedStyle(w);
  const padY=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+parseFloat(cs.rowGap||0);
  const avail=r.height-padY,s=Math.max(200,Math.floor(Math.min(r.width-16,avail-sdkEl.below.offsetHeight,560)));
  // on tall phones, give some of the spare height to bigger number keys and tool buttons (easier to hit, less empty space)
  const spare=avail-sdkEl.below.offsetHeight-s;w.style.setProperty('--sdk-kx',Math.max(0,Math.min(12,spare*.2))+'px');
  sdkEl.board.style.width=sdkEl.board.style.height=s+'px';
  sdkEl.board.style.setProperty('--sdk-cs',(s/9)+'px');
  sdkEl.below.style.width=s+'px';
}

// one-time tip about holding a number; goes away for good once a hold is used
function sdkTipDone(){if(sdkTipSeen)return;sdkTipSeen=true;sdkStore.set('tg_sudoku_tip',true);if(sdkEl.tip){sdkEl.tip.hidden=true;sdkLayout()}}
function sdkTipShow(){if(sdkEl.tip)sdkEl.tip.hidden=sdkTipSeen}

/* ---------- new game / level switch ---------- */
const sdkInProgress=()=>!sdkWon&&sdkSol.length&&sdkTouched;
function sdkReset(lv){
  sdkEl.win.hidden=true;sdkEl.confirm.hidden=true;
  sdkNewPuzzle(lv);sdkLayout();sdkRender();
}
function sdkAsk(lv){
  if(sdkInProgress()){sdkPendingLv=lv||null;
    sdkEl.cText.textContent=lv&&lv!==sdkLv?`Switch to ${sdkLevels[lv].name}? This puzzle will be cleared.`:'This puzzle will be cleared.';
    sdkEl.confirm.hidden=false}
  else sdkReset(lv);
}

function sdkConfetti(){
  const c=document.getElementById('confetti');if(!c)return;const g=c.getContext('2d');c.hidden=false;
  const dpr=devicePixelRatio||1,CW=c.width=innerWidth*dpr,CH=c.height=innerHeight*dpr;
  const C=['#ffb357','#ffd166','#7be0ff','#5aa9ff','#9dff8a','#fff'];
  const ps=Array.from({length:110},()=>({x:Math.random()*CW,y:-Math.random()*CH*.5,vx:(Math.random()-.5)*4,vy:2+Math.random()*4,r:Math.random()*6+3,a:Math.random()*6,va:(Math.random()-.5)*.3,c:C[Math.random()*C.length|0]}));
  const t0=performance.now();
  (function fr(t){g.clearRect(0,0,CW,CH);
    ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy*dpr;p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.r,-p.r/2,p.r*2,p.r);g.restore()});
    if(t-t0<3000)requestAnimationFrame(fr);else{g.clearRect(0,0,CW,CH);c.hidden=true}})(t0);
}

/* ---------- menu tile icon: a 3x3 grid with a few numbers ---------- */
function sdkIcon(){
  const nums={0:'5',2:'3',4:'7',6:'1',8:'9'},sel=4;let cells='';
  for(let k=0;k<9;k++){const x=13+(k%3)*20,y=13+((k/3)|0)*20;
    cells+=`<rect x="${x}" y="${y}" width="18" height="18" rx="3" fill="${k===sel?'#ffb357':'#fbf8f1'}"/>`;
    if(nums[k])cells+=`<text x="${x+9}" y="${y+14.5}" text-anchor="middle" font-size="14" font-weight="900" font-family="ui-rounded,system-ui,sans-serif" fill="${k===2?'#2f6fd6':'#1d2b4f'}">${nums[k]}</text>`}
  return `<svg class="ico" viewBox="0 0 84 84"><rect x="9" y="9" width="66" height="66" rx="9" fill="#24365e"/>${cells}</svg>`;
}

/* ---------- hooks used by index.html ---------- */
function sdkInit(ctx){
  sdkStore=ctx.store;sdkGo=ctx.go;
  const q=id=>document.getElementById(id);
  sdkEl={scr:q('sdk'),wrap:q('sdkWrap'),board:q('sdkBoard'),below:q('sdkBelow'),pad:q('sdkPad'),seg:q('sdkSeg'),
    time:q('sdkTime'),best:q('sdkBest'),sub:q('sdkSub'),undo:q('sdkUndo'),erase:q('sdkErase'),notes:q('sdkNotes'),notesTog:q('sdkNotesTog'),hint:q('sdkHint'),
    confirm:q('sdkConfirm'),cText:q('sdkCText'),win:q('sdkWin'),wTime:q('sdkWTime'),wBest:q('sdkWBest'),wLevel:q('sdkWLevel'),newHi:q('sdkNewHi'),wLine:q('sdkWLine')};
  const b=sdkStore.get('tg_sudoku_best',{});sdkBest=b&&typeof b==='object'?b:{};
  sdkWins=+sdkStore.get('tg_sudoku_wins',0)||0;
  sdkBuild();
  q('sdkWinIco').innerHTML=sdkIcon().replace('class="ico"','class="endico"');

  sdkEl.board.addEventListener('click',e=>{const c=e.target.closest('.sdk-cell');if(!c||sdkWon)return;const i=+c.dataset.i;sdkSel=sdkSel===i?-1:i;sdkRender()});
  // number pad: tap = place (or note, if Notes is on); hold ~0.4 s = the other one
  let lpT=0,lpBtn=null,lpFired=false;
  const lpEnd=()=>{clearTimeout(lpT);if(lpBtn)lpBtn.classList.remove('sdk-hold');lpBtn=null};
  sdkEl.pad.addEventListener('pointerdown',e=>{const b=e.target.closest('.sdk-num');if(!b||b.disabled)return;
    lpEnd();lpFired=false;lpBtn=b;b.classList.add('sdk-hold');
    lpT=setTimeout(()=>{lpFired=true;const d=+b.dataset.d;lpEnd();
      if(sdkInput(d,true)){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
        b.classList.remove('sdk-held');void b.offsetWidth;b.classList.add('sdk-held');sdkTipDone()}},400)});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>sdkEl.pad.addEventListener(t,lpEnd));
  sdkEl.pad.addEventListener('contextmenu',e=>e.preventDefault());
  sdkEl.pad.addEventListener('click',e=>{const b=e.target.closest('.sdk-num');if(!b)return;if(lpFired){lpFired=false;return}sdkInput(+b.dataset.d)});
  sdkEl.pad.addEventListener('animationend',e=>e.target.classList&&e.target.classList.remove('sdk-held'));
  sdkEl.undo.onclick=sdkUndoMove;
  sdkEl.erase.onclick=sdkErase;
  sdkEl.notes.onclick=()=>{sdkNoteMode=!sdkNoteMode;sdkRender()};
  sdkEl.tip=q('sdkTip');sdkTipSeen=!!sdkStore.get('tg_sudoku_tip',false);
  sdkEl.hint.onclick=sdkHint;
  sdkEl.seg.addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(b&&b.dataset.lv!==sdkLv)sdkAsk(b.dataset.lv)});
  q('sdkBack').onclick=()=>{sdkTick();sdkSave();sdkGo('')};
  q('sdkNew').onclick=()=>sdkAsk();
  q('sdkCYes').onclick=()=>{sdkEl.confirm.hidden=true;sdkReset(sdkPendingLv)};
  q('sdkCNo').onclick=()=>{sdkEl.confirm.hidden=true};
  sdkEl.confirm.addEventListener('click',e=>{if(e.target===sdkEl.confirm)sdkEl.confirm.hidden=true});
  q('sdkWNew').onclick=()=>sdkReset();
  q('sdkWMenu').onclick=()=>{sdkEl.win.hidden=true;sdkGo('')};

  setInterval(()=>{sdkTick();if(sdkOpenNow)sdkEl.time.textContent=sdkFmt(sdkElapsed)},250);
  // leaving the app pauses the clock and saves; coming back starts it again from where it was
  document.addEventListener('visibilitychange',()=>{if(document.hidden){sdkTick();if(sdkOpenNow)sdkSave()}else sdkLastTick=performance.now()});
  window.addEventListener('pagehide',()=>{if(sdkOpenNow){sdkTick();sdkSave()}});
  let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(sdkLayout,120)});
  document.addEventListener('keydown',e=>{
    if(!sdkOpenNow||!sdkEl.confirm.hidden||!sdkEl.win.hidden)return;
    if(e.key>='1'&&e.key<='9')sdkInput(+e.key);
    else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')sdkErase();
    else if(e.key==='n'||e.key==='N'){sdkNoteMode=!sdkNoteMode;sdkRender()}
    else if((e.metaKey||e.ctrlKey)&&e.key==='z')sdkUndoMove();
    else if(e.key.startsWith('Arrow')){const s=sdkSel<0?40:sdkSel,r=sdkR[s],c=sdkC[s];
      const n=e.key==='ArrowUp'?((r+8)%9)*9+c:e.key==='ArrowDown'?((r+1)%9)*9+c:e.key==='ArrowLeft'?r*9+(c+8)%9:r*9+(c+1)%9;
      sdkSel=n;sdkRender();e.preventDefault()}
  });
}
function sdkOpen(){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));
  sdkEl.scr.classList.add('on');sdkOpenNow=true;sdkLastTick=performance.now();sdkTipShow();
  if(!sdkSol.length||sdkWon){sdkEl.win.hidden=true;if(!sdkRestore())sdkNewPuzzle()}
  sdkLayout();sdkRender();
}
function sdkClose(){
  if(!sdkOpenNow)return;sdkTick();sdkSave();sdkOpenNow=false;
  sdkEl.confirm.hidden=true;sdkEl.win.hidden=true;sdkEl.scr.classList.remove('on');
}
function sdkStats(){const w=sdkWins;return w?`${w} win${w>1?'s':''}`:'New!'}
// High Scores row: wins, plus the best time for each level (g reads any player's saves)
function sdkRow(g){
  const w=+g('tg_sudoku_wins',0)||0,b=g('tg_sudoku_best',{})||{};if(!w)return null;
  const short={easy:'Easy',medium:'Med',hard:'Hard',expert:'Exp'};
  const s=sdkLevelIds.filter(k=>b[k]).map(k=>`${short[k]} ${sdkFmt(b[k])}`).join('<br>');
  return{v:w,t:`${w} win${w>1?'s':''}`,s};
}

const Sdk={init:sdkInit,open:sdkOpen,close:sdkClose,icon:sdkIcon,stats:sdkStats,row:sdkRow,make:sdkMake,solve:sdkSolve};

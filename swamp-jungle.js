'use strict';
// Part of Swamp Defense (swamp.html loads this before its main script). See SWAMP.md.
/* ---- ZONE 3: Jungle (Dec 4). Picked in Style → Zone. Same game, new scenery:
   a misty green-gold afternoon under the canopy. Light shafts fall through gaps in the leaves, hazy hills
   step back to a ruined stone temple, a waterfall pours off a cliff into a muddy river, a rope bridge hangs
   between two tall trees, and giant buttress-root trees frame the field. The lane is a red-brown mud path
   (so the pale green zombies stand out) and the swimmer pool is a murky jungle pool.
   The cabin is still the swamp cabin. Live bits are in drawJungleLife() + jungleExtras(). ---- */
const JUNGLE_ZONE=true;
function isJungle(){ return JUNGLE_ZONE&&SET.zone==='jungle'; }

/* ---- plant + scenery helpers (all take a canvas context so the static picture and the live layer share them) ---- */
// banana plant: striped pseudo-stem and broad drooping paddle leaves. sway ≈ -1..1
function jBanana(c,x,y,s,R,sway){ c.save(); c.translate(x,y); c.scale(s,s); sway=sway||0;
  const lx=sway*2.5, th=-42;
  c.fillStyle='#5f6e34'; c.beginPath(); c.moveTo(-3.6,0); c.quadraticCurveTo(-3,th*.5,lx-2.2,th); c.lineTo(lx+2.2,th); c.quadraticCurveTo(3,th*.5,3.6,0); c.fill();
  c.strokeStyle='rgba(40,50,20,.45)'; c.lineWidth=.8; for(let i=1;i<6;i++){ const yy=th*i/6; c.beginPath(); c.moveTo(-3+i*.15+lx*i/6,yy); c.lineTo(2.6-i*.1+lx*i/6,yy-2); c.stroke(); }
  c.fillStyle='rgba(190,200,110,.35)'; c.fillRect(1.2,th+2,1,-th-4);
  c.translate(lx,th);
  for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*.48+(R()-.5)*.12+sway*.07*Math.sin(i*1.9), l=34+R()*12, droop=10+R()*12+Math.abs(i-3)*4+sway*2*Math.sin(i*2.1);
    const ex=Math.cos(a)*l, ey=Math.sin(a)*l*.6+droop;
    c.fillStyle=i%2?'#4f8a3a':'#5e9a44'; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(ex*.45,ey*.2-17,ex,ey); c.quadraticCurveTo(ex*.6,ey*.25+5,0,3); c.fill();
    c.strokeStyle='rgba(200,225,130,.55)'; c.lineWidth=.9; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(ex*.45,ey*.2-17,ex,ey); c.stroke(); // sunlit rim
    c.strokeStyle='rgba(30,60,25,.55)'; c.lineWidth=.7; c.beginPath(); c.moveTo(0,1); c.quadraticCurveTo(ex*.5,ey*.22-6,ex,ey); c.stroke(); // midrib
    // a couple of wind tears
    c.strokeStyle='rgba(40,75,30,.6)'; for(const k of[.45,.7]){ const px=ex*k, py=ey*k*k*.9+(ey*.2-6)*2*k*(1-k); c.beginPath(); c.moveTo(px,py); c.lineTo(px+ex*.04,py-6); c.stroke(); } }
  c.restore(); }
// monstera: heart-shaped split leaves on curving stalks
function jMonstera(c,x,y,s,R,dark){ c.save(); c.translate(x,y); c.scale(s,s);
  const cols=dark?['#22401f','#2a4a26','#1e3a1c']:['#3f7a32','#4a8838','#376e2c'];
  for(let i=0;i<5;i++){ const a=-Math.PI/2+(i-2)*.62+(R()-.5)*.2, d=14+R()*8, lx=Math.cos(a)*d, ly=Math.sin(a)*d*.8, r=8+R()*3;
    c.strokeStyle=dark?'#1e341a':'#3a6a2a'; c.lineWidth=1.1; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(lx*.2,ly*.7,lx,ly); c.stroke();
    c.save(); c.translate(lx,ly); c.rotate(a+.5*Math.sign(Math.cos(a)||1));
    c.fillStyle=cols[i%3]; c.beginPath(); c.moveTo(-r*.25,0); c.bezierCurveTo(-r*.55,-r*.95,r*.6,-r*.95,r*1.1,0); c.bezierCurveTo(r*.6,r*.95,-r*.55,r*.95,-r*.25,0); c.fill();
    if(!dark){ c.strokeStyle='rgba(170,210,110,.45)'; c.lineWidth=.6; c.beginPath(); c.moveTo(-r*.2,0); c.lineTo(r*1.02,0); c.stroke(); }
    c.strokeStyle=dark?'#14260f':'#1f3d1c'; c.lineWidth=1; c.beginPath(); for(const k of[.18,.48,.76]){ const ex=k*r*1.1, ey=r*.66*(1-k*k*.7); c.moveTo(ex+r*.06,ey); c.lineTo(ex+r*.14,r*.2); c.moveTo(ex+r*.06,-ey); c.lineTo(ex+r*.14,-r*.2); } c.stroke();
    c.restore(); }
  c.restore(); }
// fern: arching fronds with little leaflets, one stroke per fern
function jFern(c,x,y,s,R,col){ c.strokeStyle=col||'#4f7f34'; c.lineWidth=.9; c.beginPath();
  for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*.4+(R()-.5)*.2, len=(18+R()*10)*s;
    const ex=x+Math.cos(a)*len, ey=y+Math.sin(a)*len*.75+len*.4, cx=x+Math.cos(a)*len*.6, cy=y+Math.sin(a)*len*.95-4*s;
    c.moveTo(x,y); c.quadraticCurveTo(cx,cy,ex,ey);
    for(let k=1;k<9;k++){ const t=k/9, u=1-t, px=u*u*x+2*u*t*cx+t*t*ex, py=u*u*y+2*u*t*cy+t*t*ey;
      let dx=2*u*(cx-x)+2*t*(ex-cx), dy=2*u*(cy-y)+2*t*(ey-cy); const m=Math.hypot(dx,dy)||1; dx/=m; dy/=m; const ll=(1-t)*4*s+1;
      c.moveTo(px,py); c.lineTo(px-dy*ll+dx*ll*.4,py+dx*ll+dy*ll*.4); c.moveTo(px,py); c.lineTo(px+dy*ll+dx*ll*.4,py-dx*ll+dy*ll*.4); } }
  c.stroke(); }
// mossy rock
function jRock(c,x,y,w,h,R){ c.fillStyle='rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x+1,y+1,w*1.05,h*.35,0,0,TAU); c.fill();
  c.fillStyle='#6b6e60'; c.beginPath(); c.moveTo(x-w,y); c.quadraticCurveTo(x-w*.9,y-h*.9,x-w*.1,y-h); c.quadraticCurveTo(x+w*.8,y-h*.95,x+w,y); c.closePath(); c.fill();
  c.fillStyle='rgba(230,225,180,.18)'; c.beginPath(); c.moveTo(x+w*.1,y-h*.95); c.quadraticCurveTo(x+w*.75,y-h*.85,x+w*.92,y-h*.2); c.lineTo(x+w*.6,y-h*.4); c.fill();
  c.fillStyle='#55782f'; c.beginPath(); c.moveTo(x-w*.85,y-h*.55); c.quadraticCurveTo(x-w*.5,y-h*1.08,x+w*.3,y-h*.98); c.quadraticCurveTo(x+w*.1,y-h*.7,x-w*.85,y-h*.55); c.fill();
  c.fillStyle='#7aa042'; for(let i=0;i<5;i++){ c.beginPath(); c.arc(x-w*.6+R()*w*.9,y-h*(.65+R()*.3),.5+R()*.9,0,TAU); c.fill(); } }
// a row of round tree crowns (a jungle tree line seen from afar)
function jCrowns(c,x0,x1,y0,h,col,step,R,base){ c.fillStyle=col; c.beginPath(); c.moveTo(x0,base); c.lineTo(x0,y0);
  for(let x=x0;x<=x1;x+=step*(.7+R()*.5)){ const r=step*(.55+R()*.35); c.arc(x,y0-R()*h,r,Math.PI,0); }
  c.lineTo(x1,y0); c.lineTo(x1,base); c.closePath(); c.fill(); }
// rolling hill ridge covered in crowns
function jHills(c,base,amp,col,step,R,fq,ph){ c.fillStyle=col; c.beginPath(); c.moveTo(-20,260);
  for(let x=-20;x<=W+20;x+=step){ const yy=base-amp*(.55+.45*Math.sin(x*fq+ph)+.22*Math.sin(x*fq*2.7+ph*1.3)); c.arc(x,yy,step*(.55+R()*.3),Math.PI,0); }
  c.lineTo(W+20,260); c.closePath(); c.fill(); }
function jHaze(c,y0,y1,a){ const g=c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,'rgba(236,226,170,0)'); g.addColorStop(.65,`rgba(236,226,170,${a})`); g.addColorStop(1,`rgba(236,226,170,${a*.6})`); c.fillStyle=g; c.fillRect(-2,y0,W+4,y1-y0); }
// giant rainforest tree: tall trunk off the top of the screen, flared buttress roots, moss and a strangler liana
function jGiantTree(c,x,y,s,R,top){ const w=22*s, tw=14*s;
  // trunk
  let g=c.createLinearGradient(x-w/2,0,x+w/2,0); g.addColorStop(0,'#3a2e22'); g.addColorStop(.55,'#5a4a36'); g.addColorStop(.85,'#8a7552'); g.addColorStop(1,'#6a5840'); c.fillStyle=g;
  c.beginPath(); c.moveTo(x-w/2,y-6*s); c.quadraticCurveTo(x-tw/2-1,y-120*s,x-tw/2,top); c.lineTo(x+tw/2,top); c.quadraticCurveTo(x+tw/2+1,y-120*s,x+w/2,y-6*s); c.closePath(); c.fill();
  c.strokeStyle='rgba(30,22,15,.35)'; c.lineWidth=.8; for(let i=0;i<5;i++){ const xx=x-w*.35+i*w*.17; c.beginPath(); c.moveTo(xx,y-8*s); c.quadraticCurveTo(xx+(R()-.5)*3,(y+top)/2,xx*.9+x*.1,top); c.stroke(); }
  // buttress roots (fins), back ones darker
  for(const [sd,sp,hh,lit] of [[-1,30,46,0],[1,34,52,1],[-1,18,30,0],[1,16,26,1],[0,6,20,0]]){
    const tx=x+sd*w*.3, ty=y-hh*s, fx=x+sd*sp*s, ix=x+sd*(sp-12)*s;
    c.fillStyle=lit?'#6a563c':'#43362a'; c.beginPath(); c.moveTo(tx-2*s,ty); c.quadraticCurveTo(x+sd*w*.55,y-10*s,fx,y+1); c.lineTo(ix,y+2); c.quadraticCurveTo(x+sd*w*.2,y-6*s,tx+2*s,ty+4*s); c.closePath(); c.fill();
    if(lit){ c.strokeStyle='rgba(220,200,140,.35)'; c.lineWidth=1; c.beginPath(); c.moveTo(tx,ty); c.quadraticCurveTo(x+sd*w*.55,y-10*s,fx,y+1); c.stroke(); } }
  // moss
  c.fillStyle='rgba(95,135,55,.55)'; for(let i=0;i<14;i++){ const yy=y-R()*R()*170*s, xx=x+(R()-.6)*w*.7; c.beginPath(); c.ellipse(xx,yy,2+R()*3,1+R()*2,0,0,TAU); c.fill(); }
  // strangler liana spiralling up
  c.strokeStyle='#3a4a26'; c.lineWidth=2*s; c.beginPath(); for(let yy=y-4;yy>top;yy-=4){ const k=Math.sin((y-yy)*.045); c.lineTo(x+k*w*.48,yy); } c.stroke();
  c.strokeStyle='rgba(150,180,90,.35)'; c.lineWidth=.8; c.beginPath(); for(let yy=y-4;yy>top;yy-=4){ const k=Math.sin((y-yy)*.045); c.lineTo(x+k*w*.48+.8,yy-.8); } c.stroke(); }
// distant emergent tree with an umbrella crown
function jEmergent(c,x,y,h,s,R,col,lit){ c.fillStyle=col; c.beginPath(); c.moveTo(x-2.4*s,y); c.quadraticCurveTo(x-1.4*s,y-h*.6,x-1*s,y-h); c.lineTo(x+1*s,y-h); c.quadraticCurveTo(x+1.4*s,y-h*.6,x+2.4*s,y); c.fill();
  c.strokeStyle=col; c.lineWidth=1.2*s; c.beginPath(); c.moveTo(x,y-h+4); c.lineTo(x-12*s,y-h-4*s); c.moveTo(x,y-h+2); c.lineTo(x+13*s,y-h-5*s); c.stroke();
  for(let i=0;i<6;i++){ c.fillStyle=col; c.beginPath(); c.ellipse(x+(i-2.5)*7*s+(R()-.5)*4,y-h-6*s-R()*5*s,9*s+R()*4*s,4.5*s+R()*2*s,0,0,TAU); c.fill(); }
  if(lit){ c.fillStyle=lit; for(let i=0;i<4;i++){ c.beginPath(); c.ellipse(x+(i-1)*7*s+4,y-h-9*s-R()*3*s,6*s,1.6*s,0,0,TAU); c.fill(); } } }

/* ---- static picture (drawn once into the cached background) ---- */
function drawJungleBG(c){
  const R=mulberry(41), top=-OY-2, Wd=W+4, fw=W-L.FX, sx=W*.62, sy=150;
  // misty green-gold sky
  let g=c.createLinearGradient(0,top,0,214); g.addColorStop(0,'#2c4a40'); g.addColorStop(.35,'#6f9478'); g.addColorStop(.72,'#cfcf8e'); g.addColorStop(1,'#efdc9a');
  c.fillStyle=g; c.fillRect(-2,top,Wd,220-top);
  // low sun glowing through the haze
  let sg=c.createRadialGradient(sx,sy,6,sx,sy,190); sg.addColorStop(0,'rgba(255,246,196,.9)'); sg.addColorStop(.25,'rgba(255,236,170,.45)'); sg.addColorStop(1,'rgba(255,230,160,0)'); c.fillStyle=sg; c.fillRect(sx-190,sy-190,380,380);
  c.fillStyle='rgba(255,250,220,.85)'; c.beginPath(); c.arc(sx,sy,15,0,TAU); c.fill();
  // far hills, each one hazier than the one in front
  jHills(c,192,30,'#b6c398',16,R,.011,.4);
  // ruined temple on the far ridge, half swallowed by the forest
  { const tx=L.FX+fw*.2, tb=184; L.jtemple={x:tx,y:tb};
    for(let i=0;i<5;i++){ const w=62-i*11, y=tb-i*7;
      c.fillStyle='#a5aa8e'; c.fillRect(tx-w/2,y-7,w,7); c.fillStyle='#c6c49c'; c.fillRect(tx+w*.18,y-7,w*.32,7); c.fillStyle='rgba(110,115,95,.6)'; c.fillRect(tx-w/2,y-1.2,w,1.2); }
    c.fillStyle='#b4b698'; c.fillRect(tx-4,tb-35,8,35); c.fillStyle='rgba(120,125,100,.5)'; for(let y=tb-33;y<tb;y+=2.4)c.fillRect(tx-4,y,8,.7);
    c.fillStyle='#a8ac90'; c.fillRect(tx-9,tb-47,18,12); c.fillStyle='#c8c69e'; c.fillRect(tx+2,tb-47,7,12); c.fillStyle='#9aa086'; c.fillRect(tx-11,tb-49,22,2.5);
    c.fillStyle='#5f6656'; c.beginPath(); c.moveTo(tx-2.6,tb-35); c.lineTo(tx-2.6,tb-41); c.quadraticCurveTo(tx,tb-44,tx+2.6,tb-41); c.lineTo(tx+2.6,tb-35); c.fill();
    c.fillStyle='#b6c398'; c.fillRect(tx+19,tb-14,12,7); // a broken corner
    c.fillStyle='rgba(120,150,100,.9)'; for(let i=0;i<9;i++){ c.beginPath(); c.ellipse(tx+(R()-.5)*56,tb-R()*30,2+R()*4,1.5+R()*2,0,0,TAU); c.fill(); } // vines and shrubs on the steps
    c.strokeStyle='rgba(110,140,95,.8)'; c.lineWidth=.8; for(let i=0;i<4;i++){ const vx=tx-26+R()*52; c.beginPath(); c.moveTo(vx,tb-14-R()*14); c.quadraticCurveTo(vx+2,tb-6,vx-1,tb); c.stroke(); }
    jCrowns(c,tx-60,tx+60,tb+2,4,'#b6c398',9,R,tb+14); }
  jHaze(c,150,200,.5);
  jHills(c,204,22,'#94ac82',13,R,.017,2.1);
  jHaze(c,176,210,.4);
  jHills(c,214,15,'#759468',11,R,.023,4.2);
  jHaze(c,196,216,.3);
  // two tall trees with a rope bridge slung between them
  { const b1=L.FX+fw*.43, b2=L.FX+fw*.6, by=152, sag=10;
    jEmergent(c,b1,214,84,1,R,'#5c7a56','rgba(220,220,150,.35)'); jEmergent(c,b2,214,92,1.1,R,'#5c7a56','rgba(220,220,150,.35)');
    const bx=t=>b1+(b2-b1)*t, byy=(t,o)=>by+o+Math.sin(t*Math.PI)*sag;
    c.strokeStyle='rgba(70,60,45,.75)'; c.lineWidth=.9; c.beginPath(); for(let i=0;i<=20;i++){ const t=i/20; i?c.lineTo(bx(t),byy(t,0)):c.moveTo(bx(t),byy(t,0)); } c.stroke();
    c.beginPath(); for(let i=0;i<=20;i++){ const t=i/20; i?c.lineTo(bx(t),byy(t,-8)+Math.sin(t*Math.PI)*-2):c.moveTo(bx(t),byy(t,-8)); } c.stroke();
    c.lineWidth=.5; c.beginPath(); for(let i=1;i<20;i++){ const t=i/20; c.moveTo(bx(t),byy(t,-8)-Math.sin(t*Math.PI)*2); c.lineTo(bx(t),byy(t,0)); } c.stroke();
    c.strokeStyle='rgba(95,78,55,.85)'; c.lineWidth=1.6; c.beginPath(); for(let i=1;i<40;i++){ const t=i/40; c.moveTo(bx(t),byy(t,0)); c.lineTo(bx(t),byy(t,0)+1.3); } c.stroke(); }
  // waterfall pouring off a mossy cliff
  { const wx=L.FX+fw*.8, wt=150;
    c.fillStyle='#7d8670'; c.beginPath(); c.moveTo(wx-30,216); c.quadraticCurveTo(wx-26,182,wx-17,wt+2); c.lineTo(wx+15,wt-2); c.quadraticCurveTo(wx+24,184,wx+32,216); c.fill();
    c.fillStyle='rgba(90,98,80,.6)'; c.beginPath(); c.moveTo(wx-30,216); c.quadraticCurveTo(wx-26,182,wx-17,wt+2); c.lineTo(wx-9,wt+4); c.quadraticCurveTo(wx-14,184,wx-16,216); c.fill(); // shadow side
    c.strokeStyle='rgba(70,76,62,.55)'; c.lineWidth=.8; for(let i=0;i<6;i++){ const yy=wt+8+i*10; c.beginPath(); c.moveTo(wx-24+i*.8,yy); c.lineTo(wx-8,yy+2); c.moveTo(wx+8,yy+1); c.lineTo(wx+22-i*.4,yy-1); c.stroke(); }
    c.fillStyle='#6f8f5a'; for(let i=0;i<10;i++){ c.beginPath(); c.ellipse(wx-26+R()*54,wt+4+R()*58,1.5+R()*3,1+R()*1.5,0,0,TAU); c.fill(); }
    jCrowns(c,wx-34,wx+36,wt,5,'#6a8a5e',9,R,wt+8);
    g=c.createLinearGradient(0,wt,0,216); g.addColorStop(0,'rgba(232,244,240,.92)'); g.addColorStop(1,'rgba(205,228,226,.75)'); c.fillStyle=g;
    c.beginPath(); c.moveTo(wx-5,wt+1); c.lineTo(wx+5,wt); c.quadraticCurveTo(wx+6.5,190,wx+6,214); c.lineTo(wx-6,214); c.quadraticCurveTo(wx-6.5,190,wx-5,wt+1); c.fill();
    L.jfall={x:wx,y0:wt+1,y1:214,w:11}; }
  // muddy river behind the lane
  g=c.createLinearGradient(0,210,0,294); g.addColorStop(0,'#d8c88a'); g.addColorStop(.12,'#87905a'); g.addColorStop(.5,'#5a643c'); g.addColorStop(1,'#3e4729'); c.fillStyle=g; c.fillRect(-2,210,Wd,86);
  c.fillStyle='rgba(255,230,150,.32)'; for(let i=0;i<20;i++){ const y=216+i*i*.18; c.fillRect(sx-28+R()*56-i*2.5,y,14+R()*40,1.2); }
  c.strokeStyle='rgba(230,235,200,.16)'; c.lineWidth=1; for(let i=0;i<34;i++){ const x=R()*W, y=228+R()*58; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+7,y-1.6,x+14,y); c.stroke(); }
  // far bank tree line (gap where the waterfall meets the river) + its reflection
  { const wx=L.jfall.x; jCrowns(c,-10,wx-14,220,7,'#4f7046',13,R,228); jCrowns(c,wx+14,W+10,220,7,'#4f7046',13,R,228);
    jCrowns(c,-10,W+10,226,4,'#3e5d38',10,R,231);
    c.fillStyle='rgba(40,62,36,.28)'; c.fillRect(-2,231,Wd,9); c.fillStyle='rgba(40,62,36,.14)'; c.fillRect(-2,240,Wd,6);
    c.fillStyle='rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(wx,215,12,2.6,0,0,TAU); c.fill(); }
  // giant trees framing the field (clear of the fence and the lane)
  jGiantTree(c,L.FX+fw*.1,262,1,R,top);
  jGiantTree(c,W-30,268,1.35,R,top);
  c.fillStyle='#4a4028'; for(const [x,w] of [[L.FX+fw*.1,40],[W-30,52]]){ c.beginPath(); c.ellipse(x,266,w,5,0,0,TAU); c.fill(); }
  // the canopy: leaf clusters across the top with gaps where the light gets through
  const gaps=[150,W*.42,W*.56,W*.71,W*.86];
  L.jshafts=gaps.map((x,i)=>({x,w0:6+i%2*4,w1:26+i*3,sl:-46-i*4}));
  { const cc=['#1e3a26','#284a2e','#1a3322','#2f5434'];
    for(let x=-30;x<=W+30;x+=20+R()*10){ if(gaps.some(gx=>Math.abs(gx-x)<16))continue; const yy=top+8+R()*24;
      c.fillStyle=cc[(R()*4)|0]; c.beginPath(); c.ellipse(x,yy,22+R()*16,12+R()*8,0,0,TAU); c.fill(); }
    c.fillStyle='#1a3322'; c.fillRect(-2,top,Wd,10);
    // backlit rims and a hanging leaf fringe
    c.strokeStyle='rgba(150,190,90,.4)'; c.lineWidth=1; for(let i=0;i<22;i++){ const x=R()*W, yy=top+26+R()*14; c.beginPath(); c.ellipse(x,yy,8+R()*10,4,0,.3,Math.PI-.3); c.stroke(); }
    for(let i=0;i<70;i++){ const x=R()*W; if(gaps.some(gx=>Math.abs(gx-x)<10))continue; const yy=top+24+R()*18; c.fillStyle=R()<.5?'#2a4a2c':'#36603a'; c.save(); c.translate(x,yy); c.rotate((R()-.5)*1.2); c.beginPath(); c.ellipse(0,4,2.2,5,0,0,TAU); c.fill(); c.restore(); } }
  // light shafts falling through the gaps (stop above the lane)
  { const y0=top+30, y1=286; g=c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,'rgba(255,240,180,.2)'); g.addColorStop(.6,'rgba(255,238,170,.08)'); g.addColorStop(1,'rgba(255,238,170,0)'); c.fillStyle=g;
    for(const s of L.jshafts){ c.beginPath(); c.moveTo(s.x-s.w0,y0); c.lineTo(s.x+s.w0,y0); c.lineTo(s.x+s.sl+s.w1,y1); c.lineTo(s.x+s.sl-s.w1,y1); c.closePath(); c.fill(); } }
  // lianas: loops slung between canopy points, and a few hanging straight down
  c.strokeStyle='rgba(40,62,34,.85)'; c.lineWidth=1.3;
  for(const [a,b,sag] of [[L.FX+fw*.02,L.FX+fw*.22,120],[L.FX+fw*.3,L.FX+fw*.5,92],[L.FX+fw*.62,L.FX+fw*.9,128],[40,230,70]]){ c.beginPath(); c.moveTo(a,top+28); c.quadraticCurveTo((a+b)/2,top+28+sag*2,b,top+30); c.stroke(); }
  for(let i=0;i<9;i++){ let x=L.FX+R()*fw; const len=60+R()*110; if(Math.abs(x-L.jtemple.x)<40)x+=80; c.beginPath(); c.moveTo(x,top+28); for(let y=top+28;y<top+28+len;y+=6)c.lineTo(x+Math.sin(y*.08+i)*1.6,y); c.stroke();
    c.fillStyle='#3a5e30'; for(let y=top+40;y<top+28+len;y+=12+R()*8){ c.beginPath(); c.ellipse(x+(R()<.5?-2.5:2.5),y,2.6,1.3,R()*1.5,0,TAU); c.fill(); } }
  // near bank: mossy mud with ferns, monstera, rocks; one dark bush (the jaguar hides in it)
  c.fillStyle='#3e4a26'; c.beginPath(); c.moveTo(-2,292); for(let x=-2;x<=W+4;x+=14)c.lineTo(x,284+Math.sin(x*.05)*2.5+R()*2); c.lineTo(W+4,300); c.lineTo(-2,300); c.fill();
  { const bx=L.FX+fw*.66, by=289; L.jbush={x:bx,y:by-15};
    c.fillStyle='#1a2a16'; c.beginPath(); c.ellipse(bx,by-12,24,15,0,0,TAU); c.fill(); jMonstera(c,bx-12,by,1,R,true); jMonstera(c,bx+12,by,1.05,R,true); jMonstera(c,bx,by+1,.8,R,true); }
  for(const [x,s] of [[L.FX+fw*.04,.8],[L.FX+fw*.36,1],[L.FX+fw*.58,.75],[L.FX+fw*.79,.9],[L.FX+fw*.97,1.1]]) jFern(c,x,290,s,R,R()<.5?'#4f7f34':'#5d8c3a');
  for(const [x,s] of [[L.FX+fw*.14,.9],[L.FX+fw*.44,.8],[L.FX+fw*.83,1]]) jMonstera(c,x,291,s,R);
  for(const [x,w] of [[L.FX+fw*.31,9],[L.FX+fw*.52,6],[L.FX+fw*.74,8],[L.FX+fw*.92,5]]) jRock(c,x,291,w,w*.75,R);
  // the lane: red-brown mud path with leaf litter and roots
  g=c.createLinearGradient(0,288,0,402); g.addColorStop(0,'#7c5a3a'); g.addColorStop(1,'#4c3422'); c.fillStyle=g; c.beginPath(); c.moveTo(-2,296); for(let x=-2;x<=W+4;x+=16)c.lineTo(x,292+Math.sin(x*.04+1)*2.5); c.lineTo(W+4,402); c.lineTo(-2,402); c.fill();
  for(let i=0;i<16;i++){ c.fillStyle='rgba(40,25,14,.26)'; const x=L.HX+R()*(W-L.HX), y=300+R()*95; c.beginPath(); c.ellipse(x,y,14+R()*26,2.5+R()*3,0,0,TAU); c.fill(); }
  for(let i=0;i<4;i++){ const x=L.FX+40+R()*(fw-80), y=304+R()*80, w=30+R()*40; c.strokeStyle='rgba(55,36,22,.55)'; c.lineWidth=2.2; c.beginPath(); c.moveTo(x-w,y+R()*4); c.quadraticCurveTo(x,y-5,x+w,y+3); c.stroke(); c.strokeStyle='rgba(170,130,90,.25)'; c.lineWidth=.8; c.beginPath(); c.moveTo(x-w,y-1); c.quadraticCurveTo(x,y-6,x+w,y+2); c.stroke(); }
  { const lc=['rgba(160,110,50,.45)','rgba(110,120,50,.4)','rgba(175,80,40,.4)','rgba(90,60,30,.4)']; for(let i=0;i<200;i++){ c.fillStyle=lc[i%4]; c.beginPath(); c.ellipse(R()*W,296+R()*104,1.2+R()*1.6,.7,R()*3,0,TAU); c.fill(); } }
  for(let i=0;i<120;i++){ const x=R()*W, y=290+R()*(R()<.7?10:108); c.strokeStyle=R()<.5?'#5d7232':'#6f8a3a'; c.lineWidth=1; c.beginPath(); c.moveTo(x,y); c.lineTo(x+R()*3-1.5,y-3-R()*4); c.stroke(); }
  for(let i=0;i<14;i++){ c.fillStyle=R()<.5?'#8a8574':'#6e6a5c'; c.beginPath(); c.ellipse(L.FX+R()*fw,300+R()*96,1.4+R()*1.6,1+R(),0,0,TAU); c.fill(); }
  // murky jungle pool across the lane (swimmers pop out here)
  const pc=(L.POOL0+L.POOL1)/2, pw=(L.POOL1-L.POOL0)/2;
  c.fillStyle='#3a3020'; c.beginPath(); c.ellipse(pc,342,pw+6,34,0,0,TAU); c.fill();
  g=c.createLinearGradient(0,310,0,375); g.addColorStop(0,'#6c7346'); g.addColorStop(1,'#39432a'); c.fillStyle=g; c.beginPath(); c.ellipse(pc,342,pw,30,0,0,TAU); c.fill();
  c.fillStyle='rgba(255,236,170,.12)'; c.beginPath(); c.ellipse(pc+pw*.25,330,pw*.45,6,0,0,TAU); c.fill();
  c.strokeStyle='rgba(220,230,190,.18)'; c.lineWidth=1; for(let i=0;i<6;i++){ c.beginPath(); c.ellipse(pc+R()*pw-pw/2,330+R()*24,8+R()*14,1.5,0,0,TAU); c.stroke(); }
  for(let i=0;i<5;i++){ const x=pc+(R()-.5)*pw*1.5, y=324+R()*34; c.fillStyle=R()<.5?'#5a8a3a':'#9a8a3a'; c.save(); c.translate(x,y); c.rotate(R()*3); c.beginPath(); c.ellipse(0,0,3.5,1.4,0,0,TAU); c.fill(); c.restore(); }
  for(let i=0;i<6;i++){ const a=R()*TAU; jRock(c,pc+Math.cos(a)*(pw+3),346+Math.sin(a)*31,4+R()*3,3+R()*2,R); }
  drawCabin(c,R);
  return bgCv;
}

/* ---- live layer (every frame, under the zombies): the waterfall pours, the light shafts breathe, and vines
   and banana leaves sway. Everything that moves calls jungleExtras() too. ---- */
// front vines + bananas: shared by the live layer and the zone-picker preview (pass still=true for no sway)
function jungleSway(c,t,still){ const fw=W-L.FX, top=-OY;
  const R=mulberry(63);
  for(const v of [{x:L.FX+fw*.08,len:150,ph:0},{x:L.FX+fw*.34,len:118,ph:1.3},{x:L.FX+fw*.5,len:96,ph:2.6},{x:L.FX+fw*.68,len:170,ph:3.7},{x:L.FX+fw*.93,len:130,ph:5}]){
    const sw=still?0:Math.sin(t*.8+v.ph)*.7+Math.sin(t*2.1+v.ph)*.2, n=Math.ceil(v.len/8), y0=top+24;
    const px=i=>v.x+Math.sin(i*.55+v.ph)*1.8+sw*(i/n)*(i/n)*12;
    c.strokeStyle='#33552a'; c.lineWidth=1.6; c.beginPath(); for(let i=0;i<=n;i++){ const y=y0+i*8; i?c.lineTo(px(i),y):c.moveTo(px(i),y); } c.stroke();
    for(let i=2;i<=n;i+=2){ const y=y0+i*8, sd=i%4?1:-1; c.fillStyle=i%4?'#4f8a3a':'#5e9a44'; c.save(); c.translate(px(i),y); c.rotate(sd*(.9+sw*.15)); c.beginPath(); c.ellipse(sd*3.5,0,3.8,1.7,0,0,TAU); c.fill(); c.restore(); }
    c.fillStyle='#5e9a44'; c.beginPath(); c.ellipse(px(n),y0+n*8+2,1.8,3.4,sw*.2,0,TAU); c.fill(); }
  for(const p of [{x:L.FX+fw*.24,s:.8,ph:.6},{x:L.FX+fw*.49,s:.66,ph:2.2},{x:L.FX+fw*.88,s:.95,ph:4.1}])
    jBanana(c,p.x,293,p.s,R,still?0:Math.sin(t*.7+p.ph)*.6+Math.sin(t*1.8+p.ph)*.18);
}
function jSprites(){ if(JX.spr)return JX.spr; const mk=(r,g,b)=>{ const cv=document.createElement('canvas'); cv.width=cv.height=64; const x=cv.getContext('2d'), gr=x.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,`rgba(${r},${g},${b},1)`); gr.addColorStop(.45,`rgba(${r},${g},${b},.45)`); gr.addColorStop(1,`rgba(${r},${g},${b},0)`); x.fillStyle=gr; x.fillRect(0,0,64,64); return cv; };
  JX.spr={mist:mk(240,238,215),glow:mk(225,255,150)}; return JX.spr; }
function drawJungleLife(){
  const fw=W-L.FX, t=TIME, top=-OY;
  // light shafts slowly brighten and fade
  if(L.jshafts){ const y0=top+28, y1=286;
    if(!JX.shG||JX.shCtx!==ctx||JX.shY!==y0){ JX.shG=ctx.createLinearGradient(0,y0,0,y1); JX.shG.addColorStop(0,'rgba(255,244,190,.18)'); JX.shG.addColorStop(1,'rgba(255,240,180,0)'); JX.shCtx=ctx; JX.shY=y0; }
    ctx.fillStyle=JX.shG;
    for(let i=1;i<L.jshafts.length;i++){ const s=L.jshafts[i], a=Math.max(0,Math.sin(t*.35+i*1.9)); if(a<.02)continue; ctx.globalAlpha=a;
      ctx.beginPath(); ctx.moveTo(s.x-s.w0*.6,y0); ctx.lineTo(s.x+s.w0*.6,y0); ctx.lineTo(s.x+s.sl+s.w1*.6,y1); ctx.lineTo(s.x+s.sl-s.w1*.6,y1); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha=1; }
  // waterfall: streaks pour down, spray and sparkles at the bottom
  const F=L.jfall; if(F){ const len=F.y1-F.y0;
    ctx.save(); ctx.beginPath(); ctx.rect(F.x-F.w/2,F.y0,F.w,len); ctx.clip();
    ctx.strokeStyle='rgba(255,255,255,.6)'; ctx.lineWidth=.9; ctx.beginPath();
    for(let k=0;k<7;k++){ const lx=F.x-F.w/2+1.2+k*(F.w-2.4)/6, seg=5+k%3*3; for(const o of[0,.5]){ const off=(t*62+k*37+o*len)%len; ctx.moveTo(lx,F.y0+off); ctx.lineTo(lx,F.y0+off+seg); } }
    ctx.stroke(); ctx.restore();
    const sp=jSprites().mist; for(let k=0;k<3;k++){ const p=(t*.6+k/3)%1, r=8+p*14; ctx.globalAlpha=.35*(1-p); ctx.drawImage(sp,F.x-r+(k-1)*5,F.y1-r*.55-p*6,r*2,r*1.1); } ctx.globalAlpha=1;
    ctx.fillStyle='#fff'; for(let k=0;k<5;k++){ const a=Math.sin(t*5+k*2.3); if(a<.6)continue; ctx.globalAlpha=(a-.6)*2.2; ctx.fillRect(F.x-9+((k*7.3+Math.floor(t*.8+k))*5.1)%18,F.y1-2-(k*3.7)%6,1.2,1.2); } ctx.globalAlpha=1; }
  jungleExtras(t,fw);
  jungleSway(ctx,t,false);
}

/* ---- Jungle ambience (live, subtle): mist drifting over the hills, ripples on the river, fireflies in the shade,
   butterflies over the bank, a toucan or macaw flying past, a monkey swinging through the treetops, and a
   jaguar's eyes blinking in the dark bush now and then. Each one can be switched off in JUNGLE_FX. ---- */
const JUNGLE_FX={mist:true,ripples:true,fireflies:true,butterflies:true,bird:true,monkey:true,jaguar:true};
const JX={bird:null,birdWait:6,monkey:null,monkeyWait:14,jag:null,jagWait:9,rip:[],ripWait:0,last:0,spr:null};
function jungleExtras(t,fw){
  const dt=Math.min(.05,Math.max(0,t-(JX.last||t))); JX.last=t; const top=-OY;
  // mist banks drifting slowly across the hills and the river
  if(JUNGLE_FX.mist){ const sp=jSprites().mist;
    for(const [y,w,h,v,o,a] of [[176,320,24,5,0,.32],[198,280,20,7,380,.28],[214,360,18,4,160,.24],[238,260,14,9,620,.18]]){
      const x=((t*v+o)%(W+w*2))-w; ctx.globalAlpha=a; ctx.drawImage(sp,x-w/2,y-h/2,w,h); }
    ctx.globalAlpha=1; }
  // rings spreading on the river
  if(JUNGLE_FX.ripples){ JX.ripWait-=dt; if(JX.ripWait<=0&&JX.rip.length<5){ JX.rip.push({x:L.FX+20+Math.random()*(fw-40),y:236+Math.random()*46,a:0}); JX.ripWait=.6+Math.random()*1.4; }
    ctx.lineWidth=.8; for(let i=JX.rip.length-1;i>=0;i--){ const r=JX.rip[i]; r.a+=dt; if(r.a>2.2){ JX.rip.splice(i,1); continue; }
      const k=r.a/2.2, sc=.6+(r.y-236)/46*.6; ctx.strokeStyle=`rgba(235,240,205,${.4*(1-k)})`; ctx.beginPath(); ctx.ellipse(r.x,r.y,(2+k*12)*sc,(.6+k*3)*sc,0,0,TAU); ctx.stroke();
      if(k<.5){ ctx.beginPath(); ctx.ellipse(r.x,r.y,(1+k*5)*sc,(.3+k*1.3)*sc,0,0,TAU); ctx.stroke(); } } }
  // fireflies blinking in the shade along the bank and around the porch
  if(JUNGLE_FX.fireflies){ const sp=jSprites().glow, R=mulberry(9);
    for(let i=0;i<10;i++){ const bx=i<7?L.FX+20+R()*(fw-40):110+R()*110, by=i<7?232+R()*50:226+R()*40;
      const b=Math.max(0,Math.sin(t*1.6+i*2.1)); if(b<.05)continue; const x=bx+Math.sin(t*.4+i)*14, y=by+Math.sin(t*.55+i*1.3)*7;
      ctx.globalAlpha=b*b*.75; ctx.drawImage(sp,x-5,y-5,10,10); ctx.fillStyle='#f6ffc0'; ctx.fillRect(x-.6,y-.6,1.2,1.2); }
    ctx.globalAlpha=1; }
  // butterflies fluttering over the bank (never down in the lane)
  if(JUNGLE_FX.butterflies){ for(const [i,cx,cy,col] of [[0,L.FX+fw*.3,256,'#3aa0f0'],[1,L.FX+fw*.66,248,'#ff9a2a'],[2,180,238,'#ffe04a']]){
      const ph=t*.23+i*2.1, x=cx+Math.sin(ph)*fw*.16+Math.sin(t*.9+i)*10, y=cy+Math.sin(t*.37+i)*16+Math.sin(t*2.3+i)*4, d=Math.cos(ph)>=0?1:-1, f=.25+.75*Math.abs(Math.sin(t*13+i*1.7));
      ctx.save(); ctx.translate(x,y); ctx.scale(d,1); ctx.rotate(-.25);
      ctx.fillStyle=col; for(const sd of[-1,1]){ ctx.beginPath(); ctx.ellipse(sd*2.3*f,-1,2.6*f+.2,2.2,sd*.3,0,TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(sd*1.6*f,1.5,1.7*f+.2,1.4,-sd*.3,0,TAU); ctx.fill(); }
      ctx.fillStyle='rgba(20,20,30,.5)'; for(const sd of[-1,1]){ ctx.beginPath(); ctx.arc(sd*4.2*f,-1.6,.6,0,TAU); ctx.fill(); }
      ctx.strokeStyle='#1e1a16'; ctx.lineWidth=.9; ctx.beginPath(); ctx.moveTo(0,-2.4); ctx.lineTo(0,2.8); ctx.stroke(); ctx.restore(); } }
  // toucan or scarlet macaw flying across the sky
  if(JUNGLE_FX.bird){ if(!JX.bird){ JX.birdWait-=dt; if(JX.birdWait<=0){ const d=Math.random()<.5?1:-1; JX.bird={x:d>0?-30:W+30,y:70+Math.random()*60,d,k:Math.random()<.55?'toucan':'macaw',ph:Math.random()*6}; } }
    if(JX.bird){ const B=JX.bird; B.x+=B.d*72*dt; if(B.x<-40||B.x>W+40){ JX.bird=null; JX.birdWait=20+Math.random()*25; }
      else { const f=Math.sin(t*9+B.ph), y=B.y+Math.sin(t*1.4+B.ph)*5-f*1.2; (B.k==='toucan'?jToucan:jMacaw)(ctx,B.x,y,B.d,f,1); } } }
  // monkey swinging vine to vine along the treetops
  if(JUNGLE_FX.monkey){ if(!JX.monkey){ JX.monkeyWait-=dt; if(JX.monkeyWait<=0){ const d=Math.random()<.5?1:-1; JX.monkey={d,px:d>0?-60:W+60,p:0,n:0}; } }
    if(JX.monkey){ const M=JX.monkey, len=34, A=.85, step=2*len*Math.sin(A);
      M.p+=dt/.95; if(M.p>=1){ M.p-=1; M.px+=M.d*step; M.n++; }
      if((M.d>0&&M.px>W+60)||(M.d<0&&M.px<-60)){ JX.monkey=null; JX.monkeyWait=30+Math.random()*30; }
      else { const a=-M.d*A*Math.cos(M.p*Math.PI), py=top+22+Math.sin(M.n*1.7)*5; jMonkey(ctx,M.px,py,len,a,M.d,t); } } }
  // jaguar eyes glinting in the dark bush, a slow blink or two, then gone
  if(JUNGLE_FX.jaguar&&L.jbush){ if(!JX.jag){ JX.jagWait-=dt; if(JX.jagWait<=0)JX.jag={a:0,dur:6.5}; }
    if(JX.jag){ const J=JX.jag; J.a+=dt; if(J.a>J.dur){ JX.jag=null; JX.jagWait=25+Math.random()*20; }
      else { const al=Math.min(1,J.a/.8,(J.dur-J.a)/.8), m=J.a%2.4, open=(m>1.9&&m<2.08)?.12:1, look=Math.sin(J.a*.8)*1.2, sp=jSprites().glow, bx=L.jbush.x+look, by=L.jbush.y;
        for(const sd of[-1,1]){ const x=bx+sd*3.4; ctx.globalAlpha=.35*al; ctx.drawImage(sp,x-4.5,by-4.5,9,9); ctx.globalAlpha=al;
          ctx.fillStyle='#e2dc5a'; ctx.beginPath(); ctx.ellipse(x,by,1.9,1.15*open,sd*.15,0,TAU); ctx.fill();
          if(open>.5){ ctx.fillStyle='#1a1406'; ctx.fillRect(x-.25,by-1,.5,2); } }
        ctx.globalAlpha=1; } } }
}
/* ---- critters (take a context so the zone preview can draw them too) ---- */
function jToucan(c,x,y,d,f,s){ c.save(); c.translate(x,y); c.scale(d*s,s);
  c.fillStyle='#161616'; c.beginPath(); c.moveTo(-7,-1); c.lineTo(-14,-1.5); c.lineTo(-14,1.8); c.lineTo(-7,1.2); c.fill(); // tail
  c.beginPath(); c.ellipse(0,0,7.5,3.6,-.08,0,TAU); c.fill();
  c.fillStyle='#d9442a'; c.beginPath(); c.ellipse(-5.5,2,1.8,1.1,0,0,TAU); c.fill();
  c.fillStyle='#ffe066'; c.beginPath(); c.ellipse(4.8,.9,2.6,2.3,0,0,TAU); c.fill();
  c.fillStyle='#161616'; c.beginPath(); c.arc(6,-1.2,3,0,TAU); c.fill();
  c.fillStyle='#ff9a2a'; c.beginPath(); c.moveTo(8,-2.8); c.quadraticCurveTo(13.5,-4.2,17.5,-1.2); c.quadraticCurveTo(13,.8,8,.6); c.fill();
  c.fillStyle='#ffd24a'; c.beginPath(); c.moveTo(8,-2.8); c.quadraticCurveTo(13.5,-4.2,17.5,-1.2); c.quadraticCurveTo(13,-2.6,8,-1.6); c.fill();
  c.fillStyle='#d9442a'; c.beginPath(); c.moveTo(15.6,-2); c.quadraticCurveTo(17,-1.8,17.5,-1.2); c.quadraticCurveTo(16.6,-.6,15.6,-.4); c.fill();
  c.fillStyle='#4ab0e0'; c.beginPath(); c.arc(6.8,-1.7,1.1,0,TAU); c.fill(); c.fillStyle='#000'; c.beginPath(); c.arc(7,-1.7,.5,0,TAU); c.fill();
  c.fillStyle='#262626'; c.beginPath(); c.moveTo(-3.5,-1); c.quadraticCurveTo(-1.5,-1-7*f,1.5,-1-10*f); c.quadraticCurveTo(2.5,-1-4*f,3.5,-1); c.fill();
  c.restore(); }
function jMacaw(c,x,y,d,f,s){ c.save(); c.translate(x,y); c.scale(d*s,s);
  c.fillStyle='#c92e26'; c.beginPath(); c.moveTo(-5,-.6); c.lineTo(-21,1.6); c.lineTo(-5,1.6); c.fill();
  c.fillStyle='#2a6ad8'; c.beginPath(); c.moveTo(-8,.6); c.lineTo(-21,1.6); c.lineTo(-8,1.8); c.fill();
  c.fillStyle='#d8342a'; c.beginPath(); c.ellipse(0,0,7,3.3,-.06,0,TAU); c.fill(); c.beginPath(); c.arc(6,-1.2,2.8,0,TAU); c.fill();
  c.fillStyle='#f4ece2'; c.beginPath(); c.ellipse(7,-1.2,1.6,1.4,0,0,TAU); c.fill(); c.fillStyle='#000'; c.beginPath(); c.arc(7.2,-1.4,.5,0,TAU); c.fill();
  c.fillStyle='#e8e0d0'; c.beginPath(); c.moveTo(8.2,-2.4); c.quadraticCurveTo(11.4,-2.6,10.8,.4); c.quadraticCurveTo(9.6,-.6,8.4,0); c.fill(); c.fillStyle='#2a2420'; c.beginPath(); c.moveTo(8.4,0); c.quadraticCurveTo(9.6,.2,10,1.1); c.lineTo(8.4,.9); c.fill();
  c.fillStyle='#2a6ad8'; c.beginPath(); c.moveTo(-4,-1); c.quadraticCurveTo(-1.5,-1-8*f,2,-1-11*f); c.quadraticCurveTo(2.8,-1-4*f,3.8,-1); c.fill();
  c.fillStyle='#ffd23a'; c.beginPath(); c.moveTo(-3,-1); c.quadraticCurveTo(-1,-1-3*f,1,-1-4*f); c.quadraticCurveTo(2,-1-2*f,3,-1); c.fill();
  c.restore(); }
// monkey hanging by one arm from a vine. (px,py)=where the vine is tied in the canopy, a=swing angle
function jMonkey(c,px,py,len,a,d,t){ c.save(); c.translate(px,py);
  c.fillStyle='#24402a'; c.beginPath(); c.ellipse(0,-3,9,4,0,0,TAU); c.fill(); // the leafy knot it hangs from
  c.rotate(-a);
  c.strokeStyle='#3b5428'; c.lineWidth=1.2; c.beginPath(); c.moveTo(0,-2); c.lineTo(0,len); c.stroke();
  c.translate(0,len); c.scale(d,1);
  const kick=Math.sin(t*6)*.6, tail=Math.sin(t*2.4);
  c.strokeStyle='#4a3222'; c.lineCap='round';
  c.lineWidth=1.6; c.beginPath(); c.moveTo(-1.5,15); c.bezierCurveTo(-9,20,-14,11+tail*3,-9,6+tail); c.stroke(); // tail curls
  c.lineWidth=1.8; c.beginPath(); c.moveTo(0,0); c.lineTo(.5,6); c.stroke(); // holding arm
  c.beginPath(); c.moveTo(1,8); c.quadraticCurveTo(5,6,7,2+kick); c.stroke(); // reaching arm
  c.beginPath(); c.moveTo(-1,15); c.lineTo(-2+kick,21); c.moveTo(1.5,15); c.lineTo(3+kick*.5,20.5); c.stroke(); // legs
  c.fillStyle='#5a3e2a'; c.beginPath(); c.ellipse(0,11,4,6,.15,0,TAU); c.fill();
  c.beginPath(); c.arc(3,4.5,3.6,0,TAU); c.fill();
  c.fillStyle='#d8b48a'; c.beginPath(); c.ellipse(4.4,5,2.2,2.4,0,0,TAU); c.fill(); c.beginPath(); c.ellipse(.4,11.5,2,3.4,0,0,TAU); c.fill();
  c.fillStyle='#1a1008'; c.fillRect(4.6,4,.8,.8); c.fillRect(5.8,4.1,.7,.7);
  c.fillStyle='#5a3e2a'; c.beginPath(); c.arc(1,3,1.2,0,TAU); c.fill(); // ear
  c.restore(); }

/* ---- zone picker preview: the cached picture plus the swaying layer and a toucan, at rest.
   Called from zonePreview() right after the background is drawn into the 480×240 thumbnail. ---- */
function jungleZonePreview(g,bg,sy,sh){ const k=480/bg.width*DPR*K; g.setTransform(k,0,0,k,0,(OY*DPR*K-Math.min(sy,bg.height-sh))*480/bg.width);
  jungleSway(g,0,true); jToucan(g,L.FX+(W-L.FX)*.3,110,1,.6,1.4); }

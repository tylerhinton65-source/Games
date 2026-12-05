'use strict';
// Part of Swamp Defense (swamp.html loads this before its main script). See SWAMP.md.
/* ---- ZONE: Volcano Island (Dec 4). Picked in Style → Zone. Same game, new scenery:
   a dusky orange-red sky lit from below, a big volcano with glowing lava streams and a smoke plume, hazy
   ridges of dark rock, two rock pillars with a rope bridge over a glowing chasm, the sea faint at the edges,
   a lava river behind the lane (its glow lights the rocks), steam vents, scorched palms, and a black-sand
   lane kept dark and plain so the zombies stand out. The swimmer pool is a dark hot spring.
   The cabin is still the swamp cabin. Live bits are in drawVolcanoLife() + volcanoExtras(). ---- */
const VOLCANO_ZONE=true;
function isVolcano(){ return VOLCANO_ZONE&&SET.zone==='volcano'; }

/* ---- helpers (all take a canvas context so the static picture and the live layer share them) ---- */
// scorched palm: dark trunk, ragged drooping fronds, mostly burnt brown with a little green left. sway ≈ -1..1
function vPalm(c,x,y,s,R,lean,sway){ c.save(); c.translate(x,y); c.scale(s,s); sway=sway||0;
  const lx=lean*55+sway*3;
  c.strokeStyle='#2a1c18'; c.lineWidth=6.5; c.lineCap='round'; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(lx*.2,-55,lx,-108); c.stroke();
  c.strokeStyle='rgba(255,130,70,.35)'; c.lineWidth=1.4; c.beginPath(); c.moveTo(2.4,-2); c.quadraticCurveTo(lx*.2+2.4,-55,lx+2,-106); c.stroke(); // lava glow on one side
  c.strokeStyle='#3a2820'; c.lineWidth=1.2; for(let i=1;i<11;i++){ const t=i/11, px=lx*t*t, py=-108*t; c.beginPath(); c.moveTo(px-3.2,py); c.lineTo(px+3.2,py-2); c.stroke(); }
  c.translate(lx,-108);
  for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*.48+(R()-.5)*.2+sway*.05*Math.sin(i*1.7), l=30+R()*14, droop=24+R()*12+sway*2*Math.sin(i*2.3);
    const ex=Math.cos(a)*l, ey=Math.sin(a)*l*.5+droop, burnt=R()<.75;
    c.strokeStyle=burnt?'#4a3020':'#3d5a2c'; c.lineWidth=1.3; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(ex*.5,ey*.15-12,ex,ey); c.stroke();
    // ragged leaflets hanging off the rib
    c.lineWidth=.9; c.beginPath(); for(let k=2;k<9;k++){ if(R()<.25)continue; const t=k/9, u=1-t, px=2*u*t*ex*.5+t*t*ex, py=2*u*t*(ey*.15-12)+t*t*ey; c.moveTo(px,py); c.lineTo(px+(R()-.5)*3,py+5+R()*4*(1-t)); } c.stroke(); }
  c.fillStyle='#2a1a14'; for(const [cx,cy] of [[-3,4],[3,5]]){ c.beginPath(); c.arc(cx,cy,2.8,0,TAU); c.fill(); }
  c.restore(); }
// jagged lava rock with its top faces lit by the lava glow. glow 0..1
function vRock(c,x,y,w,h,R,glow){ c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x+1,y+1,w*1.05,h*.3,0,0,TAU); c.fill();
  const n=6, pts=[]; for(let i=0;i<=n;i++){ const t=i/n; pts.push([x-w+t*w*2,y-h*Math.sin(t*Math.PI)*(.6+R()*.5)]); }
  c.fillStyle='#3a2c30'; c.beginPath(); c.moveTo(x-w,y); for(const [px,py] of pts)c.lineTo(px,py); c.lineTo(x+w,y); c.closePath(); c.fill(); c.fillStyle='rgba(15,8,10,.45)'; c.beginPath(); c.moveTo(x-w,y); c.lineTo(x-w*.2,y-h*.35); c.lineTo(x+w,y); c.fill();
  c.strokeStyle=`rgba(255,${120+(glow||0)*40|0},60,${.12+(glow||0)*.38})`; c.lineWidth=.9; c.beginPath(); pts.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py)); c.stroke();
  c.fillStyle='rgba(120,90,100,.18)'; for(let i=0;i<3;i++){ c.beginPath(); c.arc(x-w*.6+R()*w*1.2,y-h*.3*R(),.7,0,TAU); c.fill(); } }
// jagged ridge of dark rock from x0 to x1
function vRidge(c,x0,x1,base,amp,col,step,R,bottom){ c.fillStyle=col; c.beginPath(); c.moveTo(x0,bottom); c.lineTo(x0,base);
  for(let x=x0;x<=x1;x+=step*(.6+R()*.8)){ const h=amp*(.35+R()*.65)+(R()<.12?amp*.6:0); c.lineTo(x,base-h); c.lineTo(x+step*.35,base-h*(.55+R()*.3)); }
  c.lineTo(x1,base); c.lineTo(x1,bottom); c.closePath(); c.fill(); }
function vHaze(c,y0,y1,a){ const g=c.createLinearGradient(0,y0,0,y1); g.addColorStop(0,'rgba(240,120,80,0)'); g.addColorStop(.7,`rgba(240,120,80,${a})`); g.addColorStop(1,`rgba(240,120,80,${a*.5})`); c.fillStyle=g; c.fillRect(-2,y0,W+4,y1-y0); }
// lava river shape (centre line + half width), shared by the picture and the live layer
const vRivY=x=>260+Math.sin(x*.012)*5+Math.sin(x*.031+2)*2, vRivH=x=>8.5+Math.sin(x*.02+1)*2;
// the volcano's slope height at x (for rocks landing on it)
function vFlank(x){ const V=L.volcano; if(!V)return 216; return Math.min(216,V.top+Math.pow(Math.abs(x-V.x)/V.half,1.25)*(216-V.top)); }

/* ---- static picture (drawn once into the cached background) ---- */
function drawVolcanoBG(c){
  const R=mulberry(57), top=-OY-2, Wd=W+4, fw=W-L.FX, vx=L.FX+fw*.55, vt=72, half=300;
  L.volcano={x:vx,top:vt,half};
  // dusky sky glowing orange-red from below
  let g=c.createLinearGradient(0,top,0,216); g.addColorStop(0,'#24172e'); g.addColorStop(.42,'#55263e'); g.addColorStop(.74,'#b2443a'); g.addColorStop(1,'#ee8a4c');
  c.fillStyle=g; c.fillRect(-2,top,Wd,222-top);
  c.fillStyle='#ffe6d0'; for(let i=0;i<26;i++){ const sx=R()*W, sy=top+R()*(70-top); if(Math.abs(sx-vx-80)<140)continue; c.globalAlpha=R()*.4+.1; c.fillRect(sx,sy,1.2,1.2); } c.globalAlpha=1;
  // thin smoky cloud bands lit from below
  for(let i=0;i<7;i++){ const cx=R()*W, cy=40+R()*110, w=50+R()*90; c.fillStyle=`rgba(${120+R()*60|0},${50+R()*30|0},${70+R()*30|0},.3)`; c.beginPath(); c.ellipse(cx,cy,w,5+R()*5,0,0,TAU); c.fill();
    c.fillStyle='rgba(255,140,90,.12)'; c.beginPath(); c.ellipse(cx+w*.1,cy+3,w*.8,2.4,0,0,TAU); c.fill(); }
  // the sea, faint, at the horizon (shows at the edges, past the ridges)
  g=c.createLinearGradient(0,196,0,218); g.addColorStop(0,'#7a3a4a'); g.addColorStop(1,'#43243a'); c.fillStyle=g; c.fillRect(-2,196,Wd,22);
  c.strokeStyle='rgba(255,170,110,.35)'; c.lineWidth=.9; for(let i=0;i<26;i++){ const x=R()*W, y=199+R()*16; c.beginPath(); c.moveTo(x,y); c.lineTo(x+6+R()*10,y); c.stroke(); }
  // the volcano
  { const sm=c.createRadialGradient(vx,vt,4,vx,vt,120); sm.addColorStop(0,'rgba(255,170,90,.55)'); sm.addColorStop(1,'rgba(255,120,70,0)'); c.fillStyle=sm; c.fillRect(vx-120,vt-120,240,240);
    g=c.createLinearGradient(0,vt,0,216); g.addColorStop(0,'#4c2834'); g.addColorStop(.5,'#3c2030'); g.addColorStop(1,'#2e1a28'); c.fillStyle=g;
    c.beginPath(); c.moveTo(vx-half,216); c.quadraticCurveTo(vx-110,170,vx-30,vt+2); c.lineTo(vx-20,vt-2); c.lineTo(vx-11,vt+3); c.lineTo(vx-2,vt); c.lineTo(vx+9,vt+4); c.lineTo(vx+19,vt-3); c.lineTo(vx+30,vt+1); c.quadraticCurveTo(vx+110,168,vx+half,216); c.closePath(); c.fill();
    // gullies down the slopes
    c.strokeStyle='rgba(20,10,18,.4)'; c.lineWidth=1; for(let i=0;i<16;i++){ const sx=vx+(R()-.5)*1.4*half*.6, sy=Math.max(vFlank(sx)+6,vt+20+R()*60), ex=vx+(sx-vx)*1.5+(R()-.5)*20, ey=Math.min(214,sy+30+R()*60); c.strokeStyle=`rgba(20,10,18,${.12+R()*.12})`; c.beginPath(); c.moveTo(sx,sy); c.quadraticCurveTo((sx+ex)/2+(R()-.5)*10,(sy+ey)/2,ex,ey); c.stroke(); }
    // crater rim glowing
    c.strokeStyle='rgba(255,150,70,.8)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(vx-30,vt+2); c.lineTo(vx-20,vt-2); c.lineTo(vx-11,vt+3); c.lineTo(vx-2,vt); c.lineTo(vx+9,vt+4); c.lineTo(vx+19,vt-3); c.lineTo(vx+30,vt+1); c.stroke();
    // lava streams winding down the sides (paths kept for the live glow)
    L.vstreams=[];
    for(const [sx,dir,len] of [[-14,-1,.85],[6,1,.95],[-3,-.25,.6]]){ const pts=[]; let x=vx+sx, y=vt+3;
      for(let i=0;i<26;i++){ const t=i/25; y=vt+3+t*(216-vt-3)*len; x+=dir*(1.1+t*2.6)+Math.sin(i*.9+sx)*2.4; pts.push([x,Math.max(y,vFlank(x)+3)]); } L.vstreams.push(pts);
      const path=()=>{ c.beginPath(); pts.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py)); };
      c.lineCap='round'; c.lineJoin='round';
      c.strokeStyle='rgba(255,90,40,.25)'; c.lineWidth=7; path(); c.stroke();
      c.strokeStyle='#d8481e'; c.lineWidth=2.6; path(); c.stroke();
      c.strokeStyle='#ffc060'; c.lineWidth=1; path(); c.stroke(); }
    // static smoke plume: billows rising and leaning right, lit orange underneath
    const pl={x0:vx-40,x1:vx+230,y0:top,y1:vt}; L.vplume=pl;
    for(let i=0;i<16;i++){ const t=i/15, px=vx+t*t*190+(R()-.5)*14, py=vt-8-t*(vt-top+10), r=12+t*40+R()*8;
      c.fillStyle=`rgba(${58-t*14|0},${40-t*10|0},${54-t*10|0},${.88-t*.25})`; c.beginPath(); c.ellipse(px,py,r,r*.72,0,0,TAU); c.fill();
      c.fillStyle=`rgba(255,120,60,${.22*(1-t)})`; c.beginPath(); c.ellipse(px,py+r*.4,r*.8,r*.28,0,0,TAU); c.fill(); } }
  // hazy ridges of dark rock stepping forward
  vHaze(c,170,214,.35);
  vRidge(c,L.FX-30,W-80,216,26,'#5e2e40',10,R,240);
  vHaze(c,194,222,.35);
  // two rock pillars with a rope bridge over a glowing chasm
  { const p1=L.FX+fw*.16, p2=L.FX+fw*.33, t1=176, t2=170, by=184, sag=9;
    const cg=c.createRadialGradient((p1+p2)/2,236,4,(p1+p2)/2,236,70); cg.addColorStop(0,'rgba(255,140,60,.6)'); cg.addColorStop(1,'rgba(255,100,50,0)'); c.fillStyle=cg; c.fillRect(p1-30,170,p2-p1+60,80);
    const pillar=(x,tp,w)=>{ c.fillStyle='#3a1e2c'; c.beginPath(); c.moveTo(x-w,240); c.lineTo(x-w*.8,tp+20); c.lineTo(x-w*.55,tp+4); c.lineTo(x-w*.1,tp); c.lineTo(x+w*.4,tp+3); c.lineTo(x+w*.7,tp+16); c.lineTo(x+w,240); c.fill();
      c.strokeStyle='rgba(255,120,60,.45)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(x+(x<p2?w*.7:-w*.8),tp+16); c.lineTo(x+(x<p2?w:-w),240); c.stroke();
      c.strokeStyle='rgba(20,10,16,.4)'; c.lineWidth=.8; for(let k=0;k<4;k++){ c.beginPath(); c.moveTo(x-w*.6,tp+14+k*14); c.lineTo(x+w*.6,tp+16+k*14); c.stroke(); } };
    pillar(p1,t1,16); pillar(p2,t2,18);
    const bx=t=>p1+8+(p2-p1-16)*t, byy=(t,o)=>by+o+Math.sin(t*Math.PI)*sag;
    c.strokeStyle='rgba(40,24,22,.95)'; c.lineWidth=.9; c.beginPath(); for(let i=0;i<=20;i++){ const t=i/20; i?c.lineTo(bx(t),byy(t,0)):c.moveTo(bx(t),byy(t,0)); } c.stroke();
    c.beginPath(); for(let i=0;i<=20;i++){ const t=i/20; i?c.lineTo(bx(t),byy(t,-7)-Math.sin(t*Math.PI)*2):c.moveTo(bx(t),byy(t,-7)); } c.stroke();
    c.lineWidth=.5; c.beginPath(); for(let i=1;i<20;i++){ const t=i/20; c.moveTo(bx(t),byy(t,-7)-Math.sin(t*Math.PI)*2); c.lineTo(bx(t),byy(t,0)); } c.stroke();
    c.strokeStyle='#4a3020'; c.lineWidth=1.6; c.beginPath(); for(let i=1;i<36;i++){ const t=i/36; c.moveTo(bx(t),byy(t,0)); c.lineTo(bx(t),byy(t,0)+1.3); } c.stroke();
    c.strokeStyle='rgba(255,140,80,.35)'; c.lineWidth=.6; c.beginPath(); for(let i=0;i<=20;i++){ const t=i/20; i?c.lineTo(bx(t),byy(t,1.4)):c.moveTo(bx(t),byy(t,1.4)); } c.stroke(); } // glow on the underside
  vRidge(c,-10,W+10,226,16,'#3e2030',8,R,250);
  vHaze(c,212,232,.28);
  vRidge(c,-10,W+10,238,10,'#2c1824',7,R,262);
  // a few dead palm trunks on the far plain
  for(const [x,h,l] of [[L.FX+fw*.08,26,3],[L.FX+fw*.46,20,-2],[L.FX+fw*.77,30,4]]){ c.strokeStyle='#20141a'; c.lineWidth=2; c.lineCap='round'; c.beginPath(); c.moveTo(x,242); c.quadraticCurveTo(x+l*.3,242-h*.6,x+l,242-h); c.stroke();
    c.lineWidth=1; c.beginPath(); for(const a of[-2.4,-1.9,-.9,-.4]){ c.moveTo(x+l,242-h); c.lineTo(x+l+Math.cos(a)*7,242-h+Math.sin(a)*3+4); } c.stroke(); }
  // dark rock plain down to the lava river
  g=c.createLinearGradient(0,238,0,256); g.addColorStop(0,'#2a1820'); g.addColorStop(1,'#3a2026'); c.fillStyle=g; c.fillRect(-2,240,Wd,40);
  // the lava river (cools to dark crust near the cabin) with its glow lighting the banks
  { const x0=150; g=c.createLinearGradient(0,224,0,296); g.addColorStop(0,'rgba(255,110,50,0)'); g.addColorStop(.5,'rgba(255,110,50,.4)'); g.addColorStop(1,'rgba(255,110,50,0)'); c.fillStyle=g; c.fillRect(x0,224,Wd-x0,72);
    const band=(k,col)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(x0,vRivY(x0)); for(let x=x0;x<=W+4;x+=8)c.lineTo(x,vRivY(x)-vRivH(x)*k); for(let x=W+4;x>=x0;x-=8)c.lineTo(x,vRivY(x)+vRivH(x)*k); c.closePath(); c.fill(); };
    band(1.25,'#5a1c16'); band(1,'#c8381e'); band(.7,'#ff7a2a'); band(.32,'#ffc860');
    // crust near the cabin end
    const cg2=c.createLinearGradient(x0,0,x0+90,0); cg2.addColorStop(0,'rgba(40,24,26,1)'); cg2.addColorStop(1,'rgba(40,24,26,0)'); c.fillStyle=cg2; c.fillRect(x0-2,236,94,48);
    c.fillStyle='rgba(30,16,18,.7)'; for(let i=0;i<22;i++){ const x=x0+R()*(W-x0), y=vRivY(x)+(R()-.5)*vRivH(x)*1.4; c.beginPath(); c.ellipse(x,y,2+R()*5,.8+R()*1.4,0,0,TAU); c.fill(); }
    c.fillStyle='#2a1a1e'; c.beginPath(); c.ellipse(x0+6,vRivY(x0),16,9,0,0,TAU); c.fill();
    L.vriver={x0}; }
  // near bank: jagged lava rock shelf lit from the river, steam vents with sulphur crust
  c.fillStyle='#261a1e'; c.beginPath(); c.moveTo(-2,296); for(let x=-2;x<=W+4;x+=10)c.lineTo(x,280+Math.sin(x*.07)*2.5+R()*3); c.lineTo(W+4,300); c.lineTo(-2,300); c.fill();
  c.strokeStyle='rgba(255,120,60,.3)'; c.lineWidth=1; c.beginPath(); for(let x=160;x<=W+4;x+=10)c.lineTo(x,281+Math.sin(x*.07)*2.5); c.stroke();
  L.vvents=[];
  for(const x of [L.FX+fw*.38,L.FX+fw*.6,L.FX+fw*.86]){ const y=284; L.vvents.push({x,y:y-5});
    c.fillStyle='#2e2226'; c.beginPath(); c.moveTo(x-12,y+3); c.quadraticCurveTo(x-6,y-6,x-2,y-5); c.lineTo(x+2,y-5); c.quadraticCurveTo(x+6,y-6,x+12,y+3); c.fill();
    c.fillStyle='rgba(220,200,90,.55)'; c.beginPath(); c.ellipse(x,y-4.5,4,1.4,0,0,TAU); c.fill(); c.fillStyle='rgba(200,180,70,.35)'; for(let k=0;k<5;k++){ c.beginPath(); c.arc(x-7+R()*14,y-2+R()*4,.8+R(),0,TAU); c.fill(); }
    c.fillStyle='#120a0c'; c.beginPath(); c.ellipse(x,y-5,1.8,.7,0,0,TAU); c.fill(); }
  for(const [x,w,h] of [[L.FX+fw*.05,8,7],[L.FX+fw*.27,10,8],[L.FX+fw*.49,7,6],[L.FX+fw*.71,11,9],[L.FX+fw*.95,9,8]]) vRock(c,x,290,w,h,R,.8);
  // the lane: black volcanic sand, kept dark and plain so zombies read clearly
  g=c.createLinearGradient(0,288,0,402); g.addColorStop(0,'#3c3236'); g.addColorStop(1,'#231d20'); c.fillStyle=g; c.beginPath(); c.moveTo(-2,296); for(let x=-2;x<=W+4;x+=16)c.lineTo(x,291+Math.sin(x*.04+1)*2.2); c.lineTo(W+4,402); c.lineTo(-2,402); c.fill();
  g=c.createLinearGradient(0,290,0,306); g.addColorStop(0,'rgba(255,120,60,.16)'); g.addColorStop(1,'rgba(255,120,60,0)'); c.fillStyle=g; c.fillRect(-2,290,Wd,16); // the river's glow on the near edge
  for(let i=0;i<16;i++){ c.fillStyle='rgba(10,6,8,.28)'; const x=L.HX+R()*(W-L.HX), y=300+R()*95; c.beginPath(); c.ellipse(x,y,14+R()*26,2.5+R()*3,0,0,TAU); c.fill(); }
  c.fillStyle='rgba(140,120,130,.16)'; for(let i=0;i<240;i++)c.fillRect(R()*W,295+R()*105,1.1,1.1);
  c.fillStyle='rgba(255,150,90,.22)'; for(let i=0;i<14;i++)c.fillRect(R()*W,296+R()*100,.9,.9); // a few glassy glints
  for(let i=0;i<12;i++){ c.fillStyle=R()<.5?'#1a1416':'#2c2428'; const x=L.FX+R()*fw, y=300+R()*96; c.beginPath(); c.moveTo(x-2.5,y); c.lineTo(x-1,y-2.2); c.lineTo(x+2,y-1.6); c.lineTo(x+2.6,y); c.fill(); }
  // dark hot spring across the lane (swimmers pop out here)
  const pc=(L.POOL0+L.POOL1)/2, pw=(L.POOL1-L.POOL0)/2;
  c.fillStyle='#161012'; c.beginPath(); c.ellipse(pc,342,pw+6,34,0,0,TAU); c.fill();
  g=c.createLinearGradient(0,310,0,375); g.addColorStop(0,'#3a3a46'); g.addColorStop(1,'#1c1c26'); c.fillStyle=g; c.beginPath(); c.ellipse(pc,342,pw,30,0,0,TAU); c.fill();
  c.fillStyle='rgba(255,130,70,.12)'; c.beginPath(); c.ellipse(pc-pw*.2,330,pw*.5,5,0,0,TAU); c.fill();
  c.strokeStyle='rgba(220,200,210,.14)'; c.lineWidth=1; for(let i=0;i<6;i++){ c.beginPath(); c.ellipse(pc+R()*pw-pw/2,330+R()*24,8+R()*14,1.5,0,0,TAU); c.stroke(); }
  for(let i=0;i<7;i++){ const a=R()*TAU; vRock(c,pc+Math.cos(a)*(pw+3),347+Math.sin(a)*31,4+R()*3,3+R()*2.5,R,.15); }
  drawCabin(c,R);
  return bgCv;
}

/* ---- live layer (every frame, under the zombies): lava streams pulse, the crater breathes, the river flows with
   drifting crust and heat shimmer, the plume billows, scorched palms rock in the hot wind. ---- */
function vSprites(){ if(VX.spr)return VX.spr; const mk=(r,g,b,mid)=>{ const cv=document.createElement('canvas'); cv.width=cv.height=64; const x=cv.getContext('2d'), gr=x.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,`rgba(${r},${g},${b},1)`); gr.addColorStop(.5,`rgba(${r},${g},${b},${mid})`); gr.addColorStop(1,`rgba(${r},${g},${b},0)`); x.fillStyle=gr; x.fillRect(0,0,64,64); return cv; };
  VX.spr={smoke:mk(62,44,58,.7),warm:mk(220,100,60,.4),glow:mk(255,150,70,.35),steam:mk(235,225,230,.5),flash:mk(255,225,255,.3)}; return VX.spr; }
// front palms: shared by the live layer and the zone-picker preview (still=true for no sway)
function volcanoSway(c,t,still){ const fw=W-L.FX, R=mulberry(88);
  for(const p of [{x:L.FX+fw*.17,s:.72,l:.25,ph:0},{x:L.FX+fw*.66,s:.8,l:-.3,ph:2},{x:W-12,s:1.05,l:-.45,ph:4}])
    vPalm(c,p.x,292,p.s,R,p.l,still?0:Math.sin(t*.6+p.ph)*.5+Math.sin(t*1.7+p.ph)*.15); }
function drawVolcanoLife(){
  const fw=W-L.FX, t=TIME, V=L.volcano, sp=vSprites(); if(!V)return;
  const surge=VX.erupt?Math.max(0,1-VX.erupt.a/2.5):0; // the eruption brightens everything for a moment
  // crater glow breathing
  { const a=.35+.2*Math.sin(t*1.3)+.12*Math.sin(t*3.7)+surge*.6; ctx.globalAlpha=Math.min(1,a); ctx.drawImage(sp.glow,V.x-55,V.top-40,110,70); ctx.globalAlpha=1; }
  // lava streams: the glow pulses and a bright blob slides down each one
  if(L.vstreams){ ctx.lineCap='round'; ctx.lineJoin='round';
    L.vstreams.forEach((pts,j)=>{ ctx.strokeStyle=`rgba(255,${170+surge*60|0},80,${.25+.2*Math.sin(t*1.1+j*2)+surge*.4})`; ctx.lineWidth=1.6; ctx.beginPath(); pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py)); ctx.stroke();
      const k=((t*.12+j*.37)%1)*(pts.length-3)|0; ctx.strokeStyle='rgba(255,235,150,.85)'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(pts[k][0],pts[k][1]); ctx.lineTo(pts[k+1][0],pts[k+1][1]); ctx.lineTo(pts[k+2][0],pts[k+2][1]); ctx.stroke(); }); }
  // plume billows: puffs rise from the crater, swell and drift right
  { const n=9, rise=V.top-(-OY)+20; for(let i=0;i<n;i++){ const p=(t*.045+i/n)%1, x=V.x+p*p*170+Math.sin(t*.3+i*2)*6, y=V.top-6-p*rise, r=10+p*44;
      ctx.globalAlpha=.55*Math.min(1,p*6)*(1-p*.6); ctx.drawImage(sp.smoke,x-r,y-r*.75,r*2,r*1.5);
      if(p<.45){ ctx.globalAlpha=.22*(1-p/.45)*(1+surge); ctx.drawImage(sp.warm,x-r*.8,y-r*.1,r*1.6,r*.8); } }
    ctx.globalAlpha=1; }
  // lava river: bright streaks and dark crust plates drift toward the cabin, heat shimmer rises
  if(L.vriver){ const x0=L.vriver.x0+60, span=W+20-x0;
    ctx.lineWidth=1; for(let i=0;i<14;i++){ const x=x0+((i*61.7-t*14)%span+span)%span, y=vRivY(x)+Math.sin(i*2.7)*vRivH(x)*.45, a=.35+.3*Math.sin(t*2+i);
      ctx.strokeStyle=`rgba(255,240,170,${a})`; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+8+i%3*4,vRivY(x+10)+Math.sin(i*2.7)*vRivH(x)*.45); ctx.stroke(); }
    ctx.fillStyle='rgba(50,22,20,.75)'; for(let i=0;i<7;i++){ const x=x0+((i*97.3-t*9)%span+span)%span, y=vRivY(x)+Math.sin(i*1.9)*vRivH(x)*.5;
      ctx.beginPath(); ctx.moveTo(x-5,y); ctx.lineTo(x-2,y-1.6); ctx.lineTo(x+4,y-1.2); ctx.lineTo(x+6,y+.4); ctx.lineTo(x+1,y+1.5); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle='rgba(255,200,150,.09)'; ctx.lineWidth=1.2; for(let i=0;i<6;i++){ const p=(t*.25+i/6)%1, y=248-p*22, x=x0+30+i*(span-60)/6;
      ctx.globalAlpha=Math.sin(p*Math.PI); ctx.beginPath(); for(let k=0;k<=10;k++){ const xx=x+k*7; ctx.lineTo(xx,y+Math.sin(k*1.3+t*4+i)*1.4); } ctx.stroke(); }
    ctx.globalAlpha=1; }
  volcanoExtras(t,fw);
  volcanoSway(ctx,t,false);
}

/* ---- Volcano ambience (live, subtle): ash drifting down, embers lifting off the lava, steam puffing from the vents,
   a lava bubble popping now and then, a small eruption every 40–80 s (sparks and glowing rocks that land on the
   slopes), a pterodactyl gliding through the smoke, and lightning flickering inside the ash cloud.
   Each one can be switched off in VOLCANO_FX. Particle counts are capped. ---- */
const VOLCANO_FX={ash:true,embers:true,steam:true,bubbles:true,eruption:true,flyer:true,lightning:true};
const VX={erupt:null,eruptWait:20,fly:null,flyWait:10,bolt:null,boltWait:7,bub:null,bubWait:3,steam:[],steamWait:2,last:0,spr:null};
function volcanoExtras(t,fw){
  const dt=Math.min(.05,Math.max(0,t-(VX.last||t))); VX.last=t; const top=-OY, V=L.volcano, sp=vSprites();
  // ash flakes drifting down across the sky
  if(VOLCANO_FX.ash){ const R=mulberry(3), hgt=290-top; ctx.fillStyle='rgba(200,185,190,.45)';
    for(let i=0;i<18;i++){ const sx=R()*W, sp2=6+R()*8, y=top+((R()*hgt+t*sp2)%hgt), x=(sx-t*sp2*.8+Math.sin(t*.7+i)*6)%(W+20); ctx.fillRect(x<0?x+W+20:x,y,1.3,1.1); } }
  // embers lifting off the lava river and fading
  if(VOLCANO_FX.embers&&L.vriver){ const R=mulberry(14), x0=L.vriver.x0+60;
    for(let i=0;i<12;i++){ const p=(t*(.18+R()*.12)+R())%1, bx=x0+R()*(W-x0), x=bx+Math.sin(p*6+i)*8+p*10, y=vRivY(bx)-p*80, a=Math.sin(p*Math.PI);
      ctx.globalAlpha=a*.7; ctx.drawImage(sp.glow,x-3,y-3,6,6); ctx.fillStyle='#ffd890'; ctx.fillRect(x-.5,y-.5,1,1); }
    ctx.globalAlpha=1; }
  // steam puffing from the vents
  if(VOLCANO_FX.steam&&L.vvents){ VX.steamWait-=dt; if(VX.steamWait<=0&&VX.steam.length<12){ const v=L.vvents[(Math.random()*L.vvents.length)|0]; for(let k=0;k<3;k++)VX.steam.push({x:v.x,y:v.y,a:-k*.25,dx:(Math.random()-.3)*6}); VX.steamWait=3+Math.random()*5; }
    for(let i=VX.steam.length-1;i>=0;i--){ const s=VX.steam[i]; s.a+=dt; if(s.a>3){ VX.steam.splice(i,1); continue; } if(s.a<0)continue;
      const k=s.a/3, r=3+k*16; ctx.globalAlpha=.4*(1-k)*Math.min(1,s.a*4); ctx.drawImage(sp.steam,s.x+s.dx*s.a*2-r,s.y-k*40-r,r*2,r*2); }
    ctx.globalAlpha=1; }
  // a lava bubble swells in the river and pops
  if(VOLCANO_FX.bubbles&&L.vriver){ if(!VX.bub){ VX.bubWait-=dt; if(VX.bubWait<=0){ const x=L.vriver.x0+90+Math.random()*(W-L.vriver.x0-110); VX.bub={x,y:vRivY(x)+(Math.random()-.5)*6,a:0}; } }
    if(VX.bub){ const B=VX.bub; B.a+=dt;
      if(B.a<.9){ const r=1+B.a*4; ctx.fillStyle='#ff9a3a'; ctx.beginPath(); ctx.arc(B.x,B.y-r*.4,r,Math.PI,TAU); ctx.fill(); ctx.fillStyle='rgba(255,240,180,.8)'; ctx.beginPath(); ctx.arc(B.x-r*.3,B.y-r*.8,r*.3,0,TAU); ctx.fill(); }
      else if(B.a<1.5){ const k=(B.a-.9)/.6; ctx.fillStyle=`rgba(255,200,100,${1-k})`; for(let d=-2;d<=2;d++){ ctx.beginPath(); ctx.arc(B.x+d*3*k*1.6,B.y-4-k*10*(1-Math.abs(d)*.3)+k*k*12,.9,0,TAU); ctx.fill(); }
        ctx.strokeStyle=`rgba(255,220,140,${.6*(1-k)})`; ctx.lineWidth=.8; ctx.beginPath(); ctx.ellipse(B.x,B.y,3+k*7,1+k*1.6,0,0,TAU); ctx.stroke(); }
      else { VX.bub=null; VX.bubWait=3+Math.random()*5; } } }
  // small eruption: crater flash, sparks and glowing rocks arcing out and landing on the slopes
  if(VOLCANO_FX.eruption&&V){ if(!VX.erupt){ VX.eruptWait-=dt; if(VX.eruptWait<=0){ const ps=[];
        for(let i=0;i<18;i++){ const big=i<5, a=-Math.PI/2+(Math.random()-.5)*1.5, v=(big?55:70)+Math.random()*45; ps.push({x:V.x+(Math.random()-.5)*16,y:V.top,vx:Math.cos(a)*v,vy:Math.sin(a)*v,big,land:0}); }
        VX.erupt={a:0,ps}; } }
    if(VX.erupt){ const E=VX.erupt; E.a+=dt;
      if(E.a<.6){ ctx.globalAlpha=1-E.a/.6; ctx.drawImage(sp.glow,V.x-70,V.top-60,140,90); ctx.globalAlpha=1; }
      let live=0;
      for(const p of E.ps){ if(p.land>0){ p.land-=dt; if(p.land<=0)continue; live++; ctx.globalAlpha=Math.min(1,p.land/1.5); ctx.fillStyle='#ff8a3a'; ctx.beginPath(); ctx.arc(p.x,p.y,p.big?1.6:.8,0,TAU); ctx.fill(); ctx.globalAlpha=1; continue; }
        if(p.land<0)continue; live++;
        p.vy+=60*dt; const ox=p.x, oy=p.y; p.x+=p.vx*dt; p.y+=p.vy*dt;
        if(p.vy>0&&p.y>=vFlank(p.x)-1){ p.y=vFlank(p.x)-1; p.land=p.big?3:1.2; continue; }
        if(p.y>230){ p.land=-1; continue; }
        ctx.strokeStyle=p.big?'rgba(255,130,60,.6)':'rgba(255,200,110,.7)'; ctx.lineWidth=p.big?1.4:.8; ctx.beginPath(); ctx.moveTo(ox-p.vx*.05,oy-p.vy*.05); ctx.lineTo(p.x,p.y); ctx.stroke();
        if(p.big){ ctx.globalAlpha=.6; ctx.drawImage(sp.glow,p.x-5,p.y-5,10,10); ctx.globalAlpha=1; ctx.fillStyle='#3a1a14'; ctx.beginPath(); ctx.arc(p.x,p.y,1.7,0,TAU); ctx.fill(); ctx.fillStyle='#ffb050'; ctx.beginPath(); ctx.arc(p.x+.4,p.y+.4,.9,0,TAU); ctx.fill(); }
        else { ctx.fillStyle='#ffe0a0'; ctx.fillRect(p.x-.5,p.y-.5,1,1); } }
      if(!live&&E.a>1){ VX.erupt=null; VX.eruptWait=40+Math.random()*40; } } }
  // pterodactyl gliding slowly through the smoke
  if(VOLCANO_FX.flyer){ if(!VX.fly){ VX.flyWait-=dt; if(VX.flyWait<=0){ const d=Math.random()<.5?1:-1; VX.fly={x:d>0?-40:W+40,y:60+Math.random()*60,d,ph:Math.random()*6}; } }
    if(VX.fly){ const P=VX.fly; P.x+=P.d*34*dt; if(P.x<-50||P.x>W+50){ VX.fly=null; VX.flyWait=25+Math.random()*25; }
      else { const cyc=(t*.5+P.ph)%3, f=cyc<.8?Math.sin(cyc/.8*TAU):0; vPtero(ctx,P.x,P.y+Math.sin(t*.5+P.ph)*6,P.d,f,1); } } }
  // lightning flickering inside the ash cloud
  if(VOLCANO_FX.lightning&&L.vplume){ if(!VX.bolt){ VX.boltWait-=dt; if(VX.boltWait<=0){ const P=L.vplume, x=V.x+40+Math.random()*130, y=Math.max(top+6,V.top-110)+Math.random()*30, pts=[[x,y]];
        for(let k=0;k<6;k++){ const [lx,ly]=pts[pts.length-1]; pts.push([lx+(Math.random()-.5)*14,ly+5+Math.random()*7]); } VX.bolt={a:0,pts,x:P.x0}; } }
    if(VX.bolt){ const B=VX.bolt; B.a+=dt; if(B.a>.45){ VX.bolt=null; VX.boltWait=8+Math.random()*12; }
      else if(B.a<.08||(B.a>.18&&B.a<.26)){ const [cx,cy]=B.pts[3]; ctx.globalAlpha=.35; ctx.drawImage(sp.flash,cx-45,cy-35,90,70); ctx.globalAlpha=1;
        ctx.strokeStyle='rgba(255,240,255,.85)'; ctx.lineWidth=.9; ctx.beginPath(); B.pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py)); ctx.stroke(); } } }
}
// pterodactyl silhouette, facing +x when d=1. f = wing flap -1..1 (0 = gliding)
function vPtero(c,x,y,d,f,s){ c.save(); c.translate(x,y); c.scale(d*s,s); c.fillStyle='rgba(28,16,24,.88)';
  c.beginPath(); c.moveTo(-9,.5); c.quadraticCurveTo(0,-1.6,7,-.6); c.lineTo(8.5,-1.8); c.lineTo(15,-.6); c.lineTo(8.5,.4); c.quadraticCurveTo(0,2,-9,.5); c.fill(); // body, head, beak
  c.beginPath(); c.moveTo(8,-1.6); c.lineTo(3.5,-4.6); c.lineTo(6.6,-1.4); c.fill(); // crest
  c.beginPath(); c.moveTo(-2,-.6); c.lineTo(-7,-8-f*6); c.lineTo(-17,-5-f*9); c.quadraticCurveTo(-9,-3.5-f*3,-5,.2); c.fill(); // far wing
  c.beginPath(); c.moveTo(2,-.6); c.lineTo(-1,-10-f*7); c.lineTo(-13,-13-f*11); c.quadraticCurveTo(-4,-5-f*4,-2,.4); c.fill(); // near wing
  c.restore(); }

/* ---- zone picker preview: the cached picture plus the palms at rest and a few plume puffs.
   Called from zonePreview() right after the background is drawn into the 480×240 thumbnail. ---- */
function volcanoZonePreview(g,bg,sy,sh){ const k=480/bg.width*DPR*K; g.setTransform(k,0,0,k,0,(OY*DPR*K-Math.min(sy,bg.height-sh))*480/bg.width);
  const V=L.volcano, sp=vSprites(); if(V){ for(let i=0;i<4;i++){ const p=i/4+.1, r=10+p*40; g.globalAlpha=.5; g.drawImage(sp.smoke,V.x+p*p*170-r,V.top-6-p*90-r*.75,r*2,r*1.5); } g.globalAlpha=.6; g.drawImage(sp.glow,V.x-55,V.top-40,110,70); g.globalAlpha=1; }
  volcanoSway(g,0,true); vPtero(g,L.FX+(W-L.FX)*.25,95,1,0,1.4); }

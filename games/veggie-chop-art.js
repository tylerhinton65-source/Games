'use strict';
/* Veggie Chop art (games/veggie-chop-art.js): veggie + bomb sprites, blades, painted scenes.
   Everything is drawn in code (no image files). Every top-level name starts with vc / VC_. Used by games/veggie-chop.js. */
const VC_TAU=Math.PI*2;
function vcMul(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function vcLG(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);for(const s of st)g.addColorStop(s[0],s[1]);return g}
function vcRG(c,x0,y0,r0,x1,y1,r1,st){const g=c.createRadialGradient(x0,y0,r0,x1,y1,r1);for(const s of st)g.addColorStop(s[0],s[1]);return g}
function vcLeaf(c,x0,y0,x1,y1,w){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w,mx=(x0+x1)/2,my=(y0+y1)/2;
  c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mx+nx,my+ny,x1,y1);c.quadraticCurveTo(mx-nx,my-ny,x0,y0);c.closePath()}
function vcEll(c,x,y,rx,ry,a){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),a||0,0,VC_TAU)}
function vcShine(c,x,y,rx,ry,a,al){c.fillStyle=`rgba(255,255,255,${al||.5})`;vcEll(c,x,y,rx,ry,a);c.fill()}
function vcCv(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}

/* ================= VEGGIES (drawn at radius 50 around 0,0) ================= */
function vcPepperArt(col){return c=>{
  const [dk,base,lt]=col;
  c.save();c.rotate(.12);
  c.beginPath();c.moveTo(-30,-24);c.bezierCurveTo(-50,-8,-48,30,-31,41);c.bezierCurveTo(-21,50,-9,43,0,47);c.bezierCurveTo(9,43,21,50,31,41);
  c.bezierCurveTo(48,30,50,-8,30,-24);c.bezierCurveTo(18,-36,-18,-36,-30,-24);c.closePath();
  c.fillStyle=vcLG(c,-48,0,48,0,[[0,dk],[.18,base],[.36,lt],[.5,base],[.68,lt],[.86,base],[1,dk]]);c.fill();
  c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=3;c.beginPath();c.moveTo(-13,-28);c.quadraticCurveTo(-20,8,-9,42);c.moveTo(13,-28);c.quadraticCurveTo(20,8,9,42);c.stroke();
  c.fillStyle=vcLG(c,0,10,0,48,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.25)']]);c.fill();
  vcShine(c,-30,-4,5,15,.15,.55);vcShine(c,4,-12,3,9,0,.4);
  c.fillStyle='#3f8a2c';vcEll(c,0,-29,15,6);c.fill();c.fillStyle='#5aa83a';vcEll(c,0,-31,10,4);c.fill();
  c.strokeStyle='#2f6a20';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(1,-44,11,-50);c.stroke();
  c.strokeStyle='#5fae3c';c.lineWidth=3;c.beginPath();c.moveTo(-1,-33);c.quadraticCurveTo(0,-43,9,-48);c.stroke();
  c.restore()}}
const VC_VEG={
  tomato:{name:'Tomato',flesh:'#ff9c80',juice:'#ff3a26',seeds:'#ffe7a0',draw(c){
    c.fillStyle=vcRG(c,-16,-16,4,0,2,52,[[0,'#ffa184'],[.3,'#f2452c'],[.78,'#c8241a'],[1,'#8c140e']]);vcEll(c,0,3,48,43);c.fill();
    c.strokeStyle='rgba(120,8,4,.25)';c.lineWidth=3;c.beginPath();c.moveTo(-6,-34);c.quadraticCurveTo(-24,2,-10,42);c.moveTo(8,-34);c.quadraticCurveTo(28,2,14,42);c.stroke();
    vcShine(c,-21,-16,11,6,-.6,.5);vcShine(c,-24,-19,4,2.5,-.6,.85);
    c.fillStyle='#2f7d2a';for(let i=0;i<5;i++){const a=-Math.PI/2+i*VC_TAU/5+.3;vcLeaf(c,0,-36,Math.cos(a)*22,-36+Math.sin(a)*9,4);c.fill()}
    c.fillStyle='#4aa23c';vcEll(c,0,-37,6,3);c.fill();
    c.strokeStyle='#2a6a22';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,-37);c.lineTo(3,-47);c.stroke()}},
  carrot:{name:'Carrot',flesh:'#ffb860',juice:'#ff8c1a',draw(c){
    c.save();c.rotate(.55);
    c.strokeStyle='#3c8f2c';c.lineWidth=3;c.lineCap='round';
    for(const [x,y,w] of [[-14,-56,6],[1,-60,7],[14,-54,6]]){c.fillStyle=x?'#4bae36':'#5cc043';vcLeaf(c,0,-28,x,y,w);c.fill();c.beginPath();c.moveTo(0,-28);c.lineTo(x*.8,y*.8+4);c.stroke()}
    c.beginPath();c.moveTo(-17,-27);c.bezierCurveTo(-18,0,-8,30,0,50);c.bezierCurveTo(8,30,18,0,17,-27);c.quadraticCurveTo(0,-35,-17,-27);c.closePath();
    c.fillStyle=vcLG(c,-18,0,18,0,[[0,'#b94e0e'],[.3,'#ff962c'],[.5,'#ffb04c'],[.8,'#ea741a'],[1,'#a8440a']]);c.fill();
    c.strokeStyle='rgba(130,48,4,.45)';c.lineWidth=2;
    for(const [y,w] of [[-16,16],[-4,14],[8,12],[20,9],[32,6]]){c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(-w+4,y+2,-w+8,y);c.moveTo(w-1,y+5);c.quadraticCurveTo(w-5,y+7,w-8,y+5);c.stroke()}
    c.strokeStyle='rgba(255,232,190,.55)';c.lineWidth=4;c.beginPath();c.moveTo(-9,-22);c.quadraticCurveTo(-10,0,-4,24);c.stroke();
    c.restore()}},
  onion:{name:'Onion',flesh:'#f8e6f6',juice:'#e6b4f0',rings:'#d9a8e0',draw(c){
    c.beginPath();c.moveTo(0,-42);c.bezierCurveTo(10,-28,46,-14,44,12);c.bezierCurveTo(42,38,20,46,0,46);c.bezierCurveTo(-20,46,-42,38,-44,12);c.bezierCurveTo(-46,-14,-10,-28,0,-42);c.closePath();
    c.fillStyle=vcRG(c,-14,-4,4,0,8,52,[[0,'#eaa8ec'],[.35,'#b552be'],[.8,'#7a2486'],[1,'#4c1056']]);c.fill();
    c.strokeStyle='rgba(255,215,255,.38)';c.lineWidth=1.8;
    for(const x of [-28,-14,1,16,29]){c.beginPath();c.moveTo(0,-40);c.bezierCurveTo(x*.6,-20,x*1.1,10,x*.5,45);c.stroke()}
    vcShine(c,-22,-2,6,13,.3,.45);
    c.strokeStyle='#c9a26a';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,-41);c.quadraticCurveTo(1,-50,5,-55);c.stroke();
    c.strokeStyle='#e8d8b0';c.lineWidth=1.6;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*2.5,45);c.lineTo(i*4,52+Math.abs(i)%2*3);c.stroke()}}},
  pepper:{name:'Pepper',vari:[
    {flesh:'#ff9e88',juice:'#ff3d2a',seeds:'#fff1c0',draw:vcPepperArt(['#7a0f0c','#d8261c','#ff6a4a'])},
    {flesh:'#fff2a8',juice:'#ffd21a',seeds:'#fffbe0',draw:vcPepperArt(['#9a6200','#f4bd16','#ffe47a'])},
    {flesh:'#d4f2ae',juice:'#7fd04a',seeds:'#f6ffe0',draw:vcPepperArt(['#1d5a12','#3c9e28','#9fe070'])}]},
  eggplant:{name:'Eggplant',flesh:'#f4ead0',juice:'#c9a8f0',seeds:'#c8b88a',draw(c){
    c.save();c.rotate(-.4);
    c.beginPath();c.moveTo(0,-30);c.bezierCurveTo(19,-32,22,-6,26,14);c.bezierCurveTo(31,40,11,52,-4,50);c.bezierCurveTo(-25,48,-31,30,-25,10);c.bezierCurveTo(-19,-8,-17,-30,0,-30);c.closePath();
    c.fillStyle=vcRG(c,-9,4,3,0,10,46,[[0,'#a274d6'],[.3,'#5e2c90'],[.78,'#3a1462'],[1,'#200838']]);c.fill();
    c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-15,-6);c.quadraticCurveTo(-20,18,-10,38);c.stroke();
    vcShine(c,-12,-14,3,5,.2,.7);
    c.fillStyle='#4a8a30';for(const [x,y] of [[-17,-14],[-5,-11],[8,-12],[19,-18]]){vcLeaf(c,0,-33,x,y,5);c.fill()}
    c.fillStyle='#5a9e3a';vcEll(c,0,-31,13,6);c.fill();
    c.strokeStyle='#4e7e32';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(0,-33);c.quadraticCurveTo(0,-44,6,-50);c.stroke();
    c.restore()}},
  corn:{name:'Corn',flesh:'#ffe680',juice:'#fff0a0',draw(c){
    c.save();c.rotate(.5);
    c.save();vcEll(c,0,-2,21,45);c.clip();
    c.fillStyle='#e6b422';c.fillRect(-24,-50,48,100);
    for(let r=0,y=-44;y<44;y+=7,r++)for(let x=-21+(r%2)*3.5;x<22;x+=7){c.fillStyle='#c99212';c.beginPath();c.roundRect(x-3.1,y-3.1,6.6,6.6,2.4);c.fill();
      c.fillStyle=x<-6?'#ffd94a':x>8?'#efbb2a':'#ffe266';c.beginPath();c.roundRect(x-3,y-3.4,6,6,2.2);c.fill();c.fillStyle='rgba(255,255,230,.7)';c.fillRect(x-1.8,y-2.4,2,1.6)}
    c.fillStyle=vcLG(c,-21,0,21,0,[[0,'rgba(120,70,0,.35)'],[.4,'rgba(0,0,0,0)'],[1,'rgba(120,70,0,.4)']]);c.fillRect(-24,-50,48,100);
    c.restore();
    c.fillStyle='#6aa83e';c.beginPath();c.moveTo(-2,50);c.quadraticCurveTo(-36,32,-26,-16);c.quadraticCurveTo(-18,14,4,40);c.closePath();c.fill();
    c.fillStyle='#86c450';c.beginPath();c.moveTo(2,50);c.quadraticCurveTo(38,30,27,-10);c.quadraticCurveTo(16,16,-4,42);c.closePath();c.fill();
    c.strokeStyle='rgba(40,90,20,.5)';c.lineWidth=1.5;c.beginPath();c.moveTo(-6,44);c.quadraticCurveTo(-26,26,-24,-6);c.moveTo(6,44);c.quadraticCurveTo(26,26,24,-2);c.stroke();
    c.strokeStyle='#d9a85a';c.lineWidth=1.6;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*3,-44);c.quadraticCurveTo(i*6,-52,i*9+2,-56);c.stroke()}
    c.restore()}},
  broccoli:{name:'Broccoli',flesh:'#cde8a0',juice:'#9fd36a',draw(c){
    c.beginPath();c.moveTo(-11,8);c.quadraticCurveTo(-8,30,-15,48);c.lineTo(15,48);c.quadraticCurveTo(8,30,11,8);c.closePath();
    c.fillStyle=vcLG(c,-14,0,14,0,[[0,'#86b45a'],[.45,'#c8e69a'],[1,'#7aa64e']]);c.fill();
    c.strokeStyle='#9cc970';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-4,22);c.lineTo(-18,6);c.moveTo(5,20);c.lineTo(19,6);c.stroke();
    const fl=[[-27,-4,16],[27,-4,16],[-12,-20,19],[12,-22,19],[0,-4,18],[-18,10,12],[18,10,12],[0,-34,13]];
    for(const [x,y,r] of fl){c.fillStyle=vcRG(c,x-r*.3,y-r*.4,1,x,y,r,[[0,'#7cc254'],[.6,'#3e8a2e'],[1,'#25601c']]);vcEll(c,x,y,r,r*.92);c.fill()}
    const R=vcMul(7);for(let i=0;i<46;i++){const a=R()*VC_TAU,d=R()*30,x=Math.cos(a)*d*1.1,y=-10+Math.sin(a)*d*.8;c.fillStyle=R()<.5?'rgba(160,220,110,.55)':'rgba(20,70,20,.35)';vcEll(c,x,y,2.6,2.4);c.fill()}
    vcShine(c,-14,-26,6,3.5,-.4,.35)}},
  mushroom:{name:'Mushroom',flesh:'#f6ecdc',juice:'#eadcc4',draw(c){
    c.fillStyle=vcLG(c,-13,0,13,0,[[0,'#d8c6a6'],[.45,'#fbf3e4'],[1,'#cdb894']]);c.beginPath();c.roundRect(-13,0,26,42,[4,4,12,12]);c.fill();
    c.fillStyle='#d9c3a0';vcEll(c,0,8,38,8);c.fill();
    c.strokeStyle='rgba(140,100,60,.5)';c.lineWidth=1.3;for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(i*2,8);c.lineTo(i*5.6,8+(Math.abs(i)<5?5:2));c.stroke()}
    c.beginPath();c.moveTo(-44,6);c.bezierCurveTo(-46,-44,46,-44,44,6);c.quadraticCurveTo(0,14,-44,6);c.closePath();
    c.fillStyle=vcRG(c,-12,-26,3,0,-8,50,[[0,'#d9ab7a'],[.45,'#a8703e'],[.85,'#6e4222'],[1,'#4e2c14']]);c.fill();
    c.fillStyle='rgba(255,236,210,.35)';for(const [x,y,r] of [[-18,-18,4],[8,-24,3],[22,-10,3.4],[-4,-8,2.4],[-28,-4,2.4]]){vcEll(c,x,y,r,r*.8);c.fill()}
    vcShine(c,-16,-24,10,5,-.5,.42)}},
  zucchini:{name:'Zucchini',flesh:'#ecf6c8',juice:'#b8e08a',seeds:'#d8e8a8',draw(c){
    c.save();c.rotate(-.75);
    c.beginPath();c.moveTo(-14,-40);c.bezierCurveTo(-20,-10,-20,30,-10,46);c.quadraticCurveTo(0,54,10,46);c.bezierCurveTo(20,30,20,-10,14,-40);c.quadraticCurveTo(0,-48,-14,-40);c.closePath();
    c.fillStyle=vcLG(c,-19,0,19,0,[[0,'#163e10'],[.3,'#2f7a22'],[.5,'#4a9a32'],[.75,'#2a6a1c'],[1,'#133a0e']]);c.fill();
    c.strokeStyle='rgba(200,240,150,.35)';c.lineWidth=1.4;for(const x of [-10,-3,4,11]){c.beginPath();c.moveTo(x*.8,-40);c.quadraticCurveTo(x*1.3,4,x*.6,48);c.stroke()}
    const R=vcMul(3);c.fillStyle='rgba(210,240,170,.45)';for(let i=0;i<26;i++){vcEll(c,(R()-.5)*26,-34+R()*76,1.2,2.4);c.fill()}
    c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=3.5;c.lineCap='round';c.beginPath();c.moveTo(-9,-30);c.quadraticCurveTo(-12,4,-7,34);c.stroke();
    c.fillStyle='#b9a26a';c.beginPath();c.roundRect(-6,-52,12,13,3);c.fill();c.fillStyle='#d8c48a';c.fillRect(-4,-52,4,12);
    c.fillStyle='#c9b070';vcEll(c,0,49,5,3);c.fill();
    c.restore()}},
  radish:{name:'Radish',flesh:'#ffffff',juice:'#ff7aa8',draw(c){
    c.fillStyle='#4ea83a';for(const [x,y,w] of [[-24,-52,10],[0,-58,10],[24,-50,10]]){vcLeaf(c,0,-18,x,y,w);c.fill()}
    c.strokeStyle='#2f7a24';c.lineWidth=2;for(const [x,y] of [[-24,-52],[0,-58],[24,-50]]){c.beginPath();c.moveTo(0,-18);c.lineTo(x*.85,y*.85+2);c.stroke()}
    c.strokeStyle='#f6f0f2';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(0,36);c.quadraticCurveTo(2,48,-2,56);c.stroke();
    c.fillStyle=vcRG(c,-11,-2,3,0,10,38,[[0,'#ff8cb6'],[.4,'#e8306a'],[.85,'#a8104a'],[1,'#7a0a36']]);vcEll(c,0,10,33,31);c.fill();
    c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(-14,36);c.quadraticCurveTo(0,46,14,36);c.quadraticCurveTo(0,40,-14,36);c.fill();
    vcShine(c,-14,-2,7,4.5,-.6,.55)}}
};
const VC_GIANT={
  pumpkin:{name:'Giant Pumpkin',flesh:'#ffc36a',juice:'#ff9a2a',seeds:'#fff2c8',draw(c){
    // squat pumpkin: 7 ribs, outer ones first, the middle rib last (closest to us)
    for(const k of [-3,3,-2,2,-1,1,0]){const x=k*13.5,rx=k?(Math.abs(k)===3?12:Math.abs(k)===2?15:17):18,ry=34-Math.abs(k)*2;
      c.fillStyle=vcRG(c,x-rx*.3,-4,2,x,6,ry*1.25,[[0,'#ffc062'],[.45,'#f5841e'],[.82,'#c9560c'],[1,'#963c06']]);vcEll(c,x,8,rx,ry);c.fill();
      c.strokeStyle='rgba(110,36,0,.45)';c.lineWidth=1.8;c.stroke()}
    c.fillStyle=vcLG(c,0,-20,0,42,[[0,'rgba(0,0,0,0)'],[1,'rgba(90,20,0,.22)']]);vcEll(c,0,8,48,34);c.fill();
    vcShine(c,-6,-10,4,12,.05,.4);vcShine(c,-30,2,2.5,9,.1,.28);vcShine(c,20,-4,2.5,8,0,.22);
    c.fillStyle='#4f8a2c';vcLeaf(c,2,-24,30,-34,9);c.fill();c.strokeStyle='#2f5a1a';c.lineWidth=1.2;c.beginPath();c.moveTo(2,-24);c.lineTo(28,-33);c.stroke();
    c.strokeStyle='#5a6a24';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(0,-22);c.quadraticCurveTo(1,-36,10,-42);c.stroke();
    c.strokeStyle='#8a9a44';c.lineWidth=3;c.beginPath();c.moveTo(-1,-24);c.quadraticCurveTo(0,-34,8,-40);c.stroke();
    c.strokeStyle='#4f8a2c';c.lineWidth=2;c.beginPath();c.moveTo(-3,-26);c.bezierCurveTo(-16,-36,-24,-24,-14,-22);c.bezierCurveTo(-8,-21,-10,-30,-16,-28);c.stroke()}},
  squash:{name:'Giant Squash',flesh:'#ffd28a',juice:'#ffb04a',seeds:'#fff3d0',draw(c){
    c.save();c.rotate(.35);
    c.beginPath();c.moveTo(-10,-40);c.bezierCurveTo(-14,-14,-34,-2,-34,22);c.bezierCurveTo(-34,46,-14,52,0,52);c.bezierCurveTo(14,52,34,46,34,22);c.bezierCurveTo(34,-2,14,-14,10,-40);c.quadraticCurveTo(0,-46,-10,-40);c.closePath();
    c.fillStyle=vcLG(c,-34,0,34,0,[[0,'#a2702c'],[.3,'#f0c47a'],[.5,'#f8d898'],[.78,'#dca456'],[1,'#94621e']]);c.fill();
    c.strokeStyle='rgba(150,100,40,.35)';c.lineWidth=1.4;for(const x of [-16,0,16]){c.beginPath();c.moveTo(x*.3,-38);c.bezierCurveTo(x*.5,-10,x*1.4,20,x*.9,50);c.stroke()}
    vcShine(c,-16,14,6,14,.15,.4);
    c.fillStyle='#7a6a3a';c.beginPath();c.roundRect(-5,-54,10,15,3);c.fill();
    c.restore()}},
  cabbage:{name:'Giant Cabbage',flesh:'#eaf7cc',juice:'#b8e68a',rings:'#c4e09a',draw(c){
    c.fillStyle=vcRG(c,-12,-12,4,0,0,50,[[0,'#d8f0a8'],[.6,'#8cc864'],[1,'#4e8a34']]);vcEll(c,0,0,46,44);c.fill();
    const lv=[[-1.9,44],[-.9,46],[.2,46],[1.25,45],[2.3,44],[3.3,46],[4.3,45],[5.3,44]];
    for(const [a,r] of lv){c.save();c.rotate(a);c.beginPath();c.moveTo(-26,-6);c.bezierCurveTo(-30,-r*.9,30,-r*.9,26,-6);c.quadraticCurveTo(0,4,-26,-6);c.closePath();
      c.fillStyle=vcLG(c,0,-r,0,0,[[0,'#6fb04a'],[1,'#a6d87a']]);c.fill();c.strokeStyle='rgba(40,90,20,.45)';c.lineWidth=1.6;c.stroke();
      c.strokeStyle='rgba(235,255,210,.6)';c.lineWidth=1.8;c.beginPath();c.moveTo(0,-4);c.lineTo(0,-r*.62);c.moveTo(0,-r*.3);c.lineTo(-9,-r*.5);c.moveTo(0,-r*.3);c.lineTo(9,-r*.5);c.stroke();c.restore()}
    c.fillStyle=vcRG(c,-6,-8,2,0,0,24,[[0,'#f2ffd6'],[1,'#b8e08a']]);vcEll(c,0,-2,22,20);c.fill();
    c.strokeStyle='rgba(90,140,60,.5)';c.lineWidth=1.5;c.beginPath();c.arc(0,-2,14,3.6,5.6);c.moveTo(-8,8);c.quadraticCurveTo(4,2,12,10);c.stroke();
    vcShine(c,-16,-20,8,4,-.6,.35)}}
};
const VC_GIANT_IDS=Object.keys(VC_GIANT);
const VC_VEG_IDS=Object.keys(VC_VEG);

function vcBombArt(c){
  c.fillStyle=vcRG(c,-14,-8,2,0,6,44,[[0,'#7a8094'],[.35,'#2e3240'],[.9,'#101219'],[1,'#07080c']]);vcEll(c,0,6,40,40);c.fill();
  c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=2.5;c.beginPath();c.arc(0,6,37,-1.3,.1);c.stroke();
  vcShine(c,-16,-10,11,7,-.6,.45);vcShine(c,-19,-13,4,2.5,-.6,.9);
  c.fillStyle=vcLG(c,-13,0,13,0,[[0,'#6a6f7c'],[.5,'#b8bcc8'],[1,'#585c68']]);c.beginPath();c.roundRect(-13,-42,26,12,3);c.fill();
  c.fillStyle='#d8dce6';c.fillRect(-10,-41,20,2.5);
  c.strokeStyle='#8a6a3a';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,-42);c.bezierCurveTo(2,-54,14,-52,20,-58);c.stroke();
  c.strokeStyle='#d8b880';c.lineWidth=1.5;c.setLineDash([2,3]);c.beginPath();c.moveTo(0,-42);c.bezierCurveTo(2,-54,14,-52,20,-58);c.stroke();c.setLineDash([])}
const VC_FUSE=[20,-58]; // fuse tip in art units

/* sprite: draw once into a canvas with a soft dark outline + drop shadow so it reads on any background */
function vcSprite(fn,r,dpr){
  const S=Math.ceil(r*2*1.36*dpr),k=r/50*dpr;
  const a=vcCv(S,S),ac=a.getContext('2d');ac.translate(S/2,S/2);ac.scale(k,k);ac.lineJoin='round';fn(ac);
  const s=vcCv(S,S),sc=s.getContext('2d');sc.drawImage(a,0,0);sc.globalCompositeOperation='source-in';sc.fillStyle='rgba(38,20,10,.9)';sc.fillRect(0,0,S,S);
  const o=vcCv(S,S),oc=o.getContext('2d');
  oc.save();oc.shadowColor='rgba(0,0,0,.4)';oc.shadowBlur=7*dpr;oc.shadowOffsetY=4*dpr;oc.globalAlpha=.7;oc.drawImage(s,0,0);oc.restore();
  const w=Math.max(1.2,1.7*dpr);for(let i=0;i<8;i++){const an=i*Math.PI/4;oc.drawImage(s,Math.cos(an)*w,Math.sin(an)*w)}
  oc.drawImage(a,0,0);
  o.vcSize=S/dpr;o.vcRaw=a;return o;
}
/* one half of a sliced sprite: keep the side of the cut line, paint the juicy cut face along it */
function vcHalf(spr,ang,side,info,dpr){
  const S=spr.width,o=vcCv(S,S),c=o.getContext('2d');
  c.translate(S/2,S/2);c.rotate(ang);c.beginPath();c.rect(-S,side>0?0:-S,2*S,S);c.clip();c.rotate(-ang);
  c.drawImage(spr,-S/2,-S/2);
  c.globalCompositeOperation='source-atop';c.rotate(ang);
  const b=S*.1*side;
  c.fillStyle=vcLG(c,0,0,0,b,[[0,info.flesh],[.55,info.flesh],[1,'rgba(255,255,255,0)']]);c.fillRect(-S,Math.min(0,b),2*S,Math.abs(b));
  c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-S,side>0?0:-1.5*dpr,2*S,1.5*dpr);
  if(info.seeds){const R=vcMul(S|0);c.fillStyle=info.seeds;for(let i=0;i<9;i++){vcEll(c,(R()-.5)*S*.5,side*S*(.02+R()*.04),1.6*dpr,1*dpr);c.fill()}}
  if(info.rings){c.strokeStyle=info.rings;c.lineWidth=1.2*dpr;for(let i=1;i<4;i++){c.beginPath();c.ellipse(0,0,S*.09*i,S*.03*i,0,side>0?0:Math.PI,side>0?Math.PI:VC_TAU);c.stroke()}}
  return o;
}

/* ================= BLADES ================= */
// pts = lifetime points to unlock; perk is small on purpose
const VC_BLADES=[
  {id:'chef',name:"Chef's Knife",pts:0,core:'#ffffff',glow:'rgba(150,210,255,.55)',w:7,parts:'spark',pc:['#ffffff','#cfe8ff'],perk:'Classic and sharp. No frills.'},
  {id:'machete',name:'Garden Machete',pts:400,core:'#f0ffe0',glow:'rgba(90,205,70,.6)',w:8,parts:'leaf',pc:['#6cc04a','#a8e070','#3e9a30'],perk:'Wider swing: a little easier to hit.',hit:1.14},
  {id:'pizza',name:'Pizza Cutter',pts:1200,core:'#fff2c0',glow:'rgba(255,120,40,.6)',w:7,parts:'cheese',pc:['#ffd24a','#ff6a3a','#fff0a0'],perk:'Kabob bonus +25%.',kabob:1.25},
  {id:'cleaver',name:'Cleaver',pts:2500,core:'#f4f4f4',glow:'rgba(140,150,175,.65)',w:11,parts:'chip',pc:['#c8ccd6','#8a8f9c'],perk:'Giant veggies split in 2 hits instead of 3.',giantHits:2},
  {id:'axe',name:'Lumberjack Axe',pts:4500,core:'#ffe4c8',glow:'rgba(210,50,40,.6)',w:10,parts:'wood',pc:['#c8874a','#8a5228','#e8b878'],perk:'Giant veggie bonus +50%.',giant:1.5},
  {id:'laser',name:'Laser Blade',pts:7500,core:'#effffe',glow:'rgba(0,235,255,.75)',w:6,parts:'laser',pc:['#7ff8ff','#ffffff','#40c8ff'],perk:'Recipe bonus +25%.',recipe:1.25},
  {id:'bone',name:"Benji's Bone",pts:12000,core:'#fff8e6',glow:'rgba(255,196,90,.65)',w:9,parts:'paw',pc:['#ffe0a0','#f2c070'],perk:'Leaves paw prints. Chill bomb oops costs half.',bombHalf:1}
];
/* blade icons, drawn in a 100×100 box */
function vcBladeIcon(c,id){
  c.save();c.lineJoin='round';c.lineCap='round';
  if(id==='chef'){c.translate(50,50);c.rotate(-.78);
    c.fillStyle=vcLG(c,0,-12,0,10,[[0,'#ffffff'],[.5,'#d0d6e0'],[1,'#8a92a2']]);c.beginPath();c.moveTo(-6,-10);c.lineTo(40,-10);c.quadraticCurveTo(44,-2,34,6);c.quadraticCurveTo(12,12,-6,10);c.closePath();c.fill();
    c.strokeStyle='#5a6070';c.lineWidth=1.5;c.stroke();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.moveTo(-4,7);c.quadraticCurveTo(14,9,32,4);c.stroke();
    c.fillStyle='#2a2a32';c.beginPath();c.roundRect(-40,-7,36,15,5);c.fill();c.fillStyle='#c8ccd6';for(const x of [-32,-22,-12]){vcEll(c,x,0.5,2,2);c.fill()}}
  else if(id==='machete'){c.translate(50,50);c.rotate(-.7);
    c.fillStyle=vcLG(c,0,-14,0,12,[[0,'#f4f8f4'],[.5,'#b8c4bc'],[1,'#6a7a70']]);c.beginPath();c.moveTo(-8,-9);c.quadraticCurveTo(26,-14,44,-12);c.quadraticCurveTo(50,-2,40,8);c.quadraticCurveTo(18,12,-8,9);c.closePath();c.fill();
    c.strokeStyle='#3e4a42';c.lineWidth=1.5;c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;c.beginPath();c.moveTo(-4,6);c.quadraticCurveTo(20,8,38,5);c.stroke();
    c.fillStyle='#2f7a2a';c.beginPath();c.roundRect(-42,-7,36,14,5);c.fill();c.strokeStyle='#1e4e1a';c.lineWidth=2;for(let x=-38;x<-8;x+=6){c.beginPath();c.moveTo(x,-7);c.lineTo(x+4,7);c.stroke()}}
  else if(id==='pizza'){c.translate(50,50);c.rotate(-.6);
    c.fillStyle='#d8382a';c.beginPath();c.roundRect(-44,-7,40,14,6);c.fill();c.fillStyle='#ff6a54';c.fillRect(-40,-5,32,3);
    c.fillStyle='#8a92a2';c.fillRect(-6,-4,18,8);
    c.fillStyle=vcRG(c,18,-6,2,22,0,22,[[0,'#ffffff'],[.6,'#ccd2dc'],[1,'#7a8292']]);vcEll(c,22,0,22,22);c.fill();c.strokeStyle='#5a6070';c.lineWidth=1.5;c.stroke();
    c.fillStyle='#e04a32';vcEll(c,22,0,6,6);c.fill();c.fillStyle='#ffd24a';vcEll(c,22,0,2.5,2.5);c.fill()}
  else if(id==='cleaver'){c.translate(50,50);c.rotate(-.55);
    c.fillStyle='#7a4a24';c.beginPath();c.roundRect(-44,-6,34,12,5);c.fill();c.fillStyle='#c8874a';c.fillRect(-40,-4,26,3);
    c.fillStyle=vcLG(c,0,-22,0,22,[[0,'#f2f4f8'],[.6,'#b8bcc8'],[1,'#7a7e8c']]);c.beginPath();c.roundRect(-12,-22,54,40,4);c.fill();c.strokeStyle='#4e525e';c.lineWidth=1.6;c.stroke();
    c.fillStyle='#2a2e3a';vcEll(c,30,-12,4.5,4.5);c.fill();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.moveTo(-10,15);c.lineTo(40,15);c.stroke()}
  else if(id==='axe'){c.translate(50,50);c.rotate(-.75);
    c.fillStyle=vcLG(c,0,-5,0,5,[[0,'#d8a060'],[1,'#8a5228']]);c.beginPath();c.roundRect(-46,-5,78,10,5);c.fill();
    c.fillStyle='#c8302a';c.beginPath();c.moveTo(16,-8);c.lineTo(30,-8);c.lineTo(30,8);c.lineTo(16,8);c.closePath();c.fill();
    c.fillStyle=vcLG(c,30,0,48,0,[[0,'#6a6e7a'],[.7,'#c8ccd6'],[1,'#ffffff']]);c.beginPath();c.moveTo(28,-10);c.quadraticCurveTo(46,-26,50,-22);c.quadraticCurveTo(44,0,50,22);c.quadraticCurveTo(46,26,28,10);c.closePath();c.fill();
    c.strokeStyle='#3e424e';c.lineWidth=1.5;c.stroke()}
  else if(id==='laser'){c.translate(50,50);c.rotate(-.78);
    c.strokeStyle='rgba(0,230,255,.35)';c.lineWidth=16;c.beginPath();c.moveTo(-2,0);c.lineTo(44,0);c.stroke();
    c.strokeStyle='#5ef0ff';c.lineWidth=8;c.stroke();c.strokeStyle='#ffffff';c.lineWidth=3;c.stroke();
    c.fillStyle=vcLG(c,0,-7,0,7,[[0,'#e8ecf2'],[.5,'#9aa2b2'],[1,'#4a5060']]);c.beginPath();c.roundRect(-40,-7,38,14,3);c.fill();
    c.fillStyle='#2a2e3a';for(const x of [-34,-28,-22]){c.fillRect(x,-7,3,14)}c.fillStyle='#ff4a4a';vcEll(c,-12,0,2.5,2.5);c.fill()}
  else if(id==='bone'){c.translate(50,50);c.rotate(-.6);
    const bone=()=>{c.beginPath();c.roundRect(-28,-7,56,14,6);for(const [x,y] of [[-30,-8],[-30,8],[30,-8],[30,8]]){c.moveTo(x+10,y);c.arc(x,y,10,0,VC_TAU)}};
    c.fillStyle='#d8b878';c.save();c.translate(1.5,2);bone();c.fill();c.restore();
    c.fillStyle='#fff6e0';bone();c.fill();c.fillStyle='rgba(255,255,255,.9)';c.fillRect(-24,-5,40,3);
    c.fillStyle='#c8904a';vcEll(c,0,1.5,4.5,3.8);c.fill();for(const [x,y] of [[-5.5,-4],[-1.8,-6],[1.8,-6],[5.5,-4]]){vcEll(c,x,y,1.6,1.8);c.fill()}}
  c.restore();
}

/* ================= SCENES ================= */
// midpoint-displacement ridge: n+1 heights 0..1
function vcRidge(R,n,rough){const h=new Array(n+1).fill(0);h[0]=R();h[n]=R();
  (function sub(a,b,amp){if(b-a<2)return;const m=(a+b)>>1;h[m]=(h[a]+h[b])/2+(R()-.5)*amp;sub(a,m,amp*rough);sub(m,b,amp*rough)})(0,n,1);
  const lo=Math.min(...h),hi=Math.max(...h);return h.map(v=>(v-lo)/((hi-lo)||1))}
function vcRidgePath(c,W,base,amp,hs,bottom){const n=hs.length-1;c.beginPath();c.moveTo(-4,bottom);for(let i=0;i<=n;i++)c.lineTo(-4+i/n*(W+8),base-hs[i]*amp);c.lineTo(W+4,bottom);c.closePath()}
function vcMountains(c,W,base,amp,hs,cols,snow,rim,snowAt){
  const n=hs.length-1,X=i=>-4+i/n*(W+8),Y=i=>base-hs[i]*amp;
  vcRidgePath(c,W,base,amp,hs,base+amp*.6);c.fillStyle=vcLG(c,0,base-amp,0,base+amp*.2,cols);c.fill();
  // facets: slopes that face away from the low sun (on the right) get a soft shadow strip
  c.save();vcRidgePath(c,W,base,amp,hs,base+amp*.6);c.clip();
  for(let i=0;i<n;i++){const d=hs[i+1]-hs[i];if(Math.abs(d)<.02)continue;c.fillStyle=d>0?`rgba(30,20,60,${Math.min(.22,d*1.6)})`:`rgba(255,220,180,${Math.min(.12,-d*.8)})`;
    c.beginPath();c.moveTo(X(i),Y(i));c.lineTo(X(i+1),Y(i+1));c.lineTo(X(i+1)-amp*.25,base+amp*.6);c.lineTo(X(i)-amp*.25,base+amp*.6);c.closePath();c.fill()}
  if(snow){const R=vcMul(hs.length*7),t=1-snowAt;c.fillStyle=snow;c.beginPath();
    for(let i=0;i<=n;i++){const y=Y(i)-1;i?c.lineTo(X(i),y):c.moveTo(X(i),y)}
    for(let i=n;i>=0;i--){const ex=Math.max(0,hs[i]-t);c.lineTo(X(i),Y(i)+ex*amp*(1.1+R()*.9)+(ex>0?R()*amp*.03:0))}
    c.closePath();c.fill()}
  c.restore();
  if(rim){c.strokeStyle=rim;c.lineWidth=1.4;c.beginPath();for(let i=0;i<=n;i++){i?c.lineTo(X(i),Y(i)):c.moveTo(X(i),Y(i))}c.stroke()}
}
function vcPine(c,x,y,h,col,lit,ratio){const w=h*(ratio||.36);c.fillStyle=col;c.beginPath();c.moveTo(x,y-h);
  for(let i=1;i<=4;i++){const yy=y-h+h*i*.22,ww=w*i/4;c.lineTo(x+ww,yy);c.lineTo(x+ww*.45,yy-h*.03)}
  c.lineTo(x+w*.12,y);c.lineTo(x-w*.12,y);
  for(let i=4;i>=1;i--){const yy=y-h+h*i*.22,ww=w*i/4;c.lineTo(x-ww*.45,yy-h*.03);c.lineTo(x-ww,yy)}c.closePath();c.fill();
  if(lit){c.strokeStyle=lit;c.lineWidth=1;c.beginPath();c.moveTo(x,y-h);for(let i=1;i<=4;i++){const yy=y-h+h*i*.22,ww=w*i/4;c.lineTo(x+ww,yy);c.moveTo(x+ww*.45,yy-h*.03)}c.stroke()}}
function vcCloud(c,x,y,w,top,bot,R){const n=6+(R()*4|0);for(let i=0;i<n;i++){const t=i/(n-1),cx=x-w/2+t*w,r=w*(.12+R()*.1)*(1-Math.abs(t-.5)*.9),cy=y-r*.35;
  c.fillStyle=vcLG(c,0,cy-r,0,cy+r,[[0,top],[1,bot]]);vcEll(c,cx,cy,r*1.3,r);c.fill()}}
/* soft cumulus drawn into its own canvas for the drifting-cloud layer */
function vcCloudSprite(w,dpr,top,bot,seed){const h=w*.5,cv=vcCv(w*dpr,h*dpr),c=cv.getContext('2d');c.scale(dpr,dpr);const R=vcMul(seed);
  vcCloud(c,w/2,h*.75,w*.82,top,bot,R);vcCloud(c,w/2+w*.06,h*.62,w*.5,top,bot,R);cv.vcW=w;cv.vcH=h;return cv}

function vcAspen(c,x,y,h,R,alpha){
  c.save();c.globalAlpha=alpha||1;
  const tw=Math.max(2,h*.045);
  c.fillStyle=vcLG(c,x-tw,0,x+tw,0,[[0,'#9a968c'],[.35,'#f4f0e6'],[1,'#fffbf0']]);c.beginPath();c.moveTo(x-tw,y);c.lineTo(x-tw*.5,y-h*.78);c.lineTo(x+tw*.5,y-h*.78);c.lineTo(x+tw,y);c.closePath();c.fill();
  c.fillStyle='#2e2a28';for(let i=0;i<5;i++){const yy=y-h*(.08+R()*.6);c.beginPath();c.ellipse(x+(R()-.5)*tw*.6,yy,tw*.6,tw*.22,0,0,VC_TAU);c.fill()}
  c.strokeStyle='#d8d2c4';c.lineWidth=Math.max(1,tw*.45);for(let i=0;i<3;i++){const yy=y-h*(.45+i*.12),s=R()<.5?-1:1;c.beginPath();c.moveTo(x,yy);c.lineTo(x+s*h*.12,yy-h*.1);c.stroke()}
  const cx=x,cy=y-h*.7,cw=h*.17,ch=h*.34,cols=['#f2c03a','#e6a524','#f9d660','#d9962a','#c9bd4a'];
  for(let i=0;i<70;i++){const a=R()*VC_TAU,d=Math.sqrt(R()),px=cx+Math.cos(a)*cw*d,py=cy+Math.sin(a)*ch*d,r=h*(.018+R()*.022),back=i<24;
    const lit=(px-cx)/cw*.8+(cy-py)/ch*.5;c.fillStyle=back?'rgba(170,110,30,.9)':lit>.45?'#ffe48a':lit<-.45?'#c88a22':cols[(R()*cols.length)|0];
    c.beginPath();c.ellipse(px,py,r,r*.78,R()*3,0,VC_TAU);c.fill()}
  c.restore();return {x:cx,y:cy,w:cw,h:ch};
}
function vcBarn(c,x,y,s){
  // silo
  const sx=x-s*.52;c.fillStyle=vcLG(c,sx-s*.13,0,sx+s*.13,0,[[0,'#7a7884'],[.6,'#c8c4cc'],[1,'#f0e6d8']]);c.fillRect(sx-s*.13,y-s*.95,s*.26,s*.95);
  c.strokeStyle='rgba(60,56,70,.4)';c.lineWidth=1;for(let i=1;i<7;i++){c.beginPath();c.moveTo(sx-s*.13,y-s*.95+i*s*.13);c.lineTo(sx+s*.13,y-s*.95+i*s*.13);c.stroke()}
  c.fillStyle=vcLG(c,sx-s*.14,0,sx+s*.14,0,[[0,'#6e7890'],[.6,'#c8d0e0'],[1,'#fff4d8']]);c.beginPath();c.ellipse(sx,y-s*.95,s*.14,s*.12,0,Math.PI,VC_TAU);c.fill();
  // side face (in shade, the sun is to the right... front lit)
  const bw=s*.7,bh=s*.48,rx=x+bw/2;
  c.fillStyle='#7a2420';c.beginPath();c.moveTo(x-bw/2-s*.16,y-bh*.92);c.lineTo(x-bw/2,y-bh);c.lineTo(x-bw/2,y);c.lineTo(x-bw/2-s*.16,y-s*.03);c.closePath();c.fill();
  c.fillStyle='#4a1a16';c.beginPath();c.moveTo(x-bw/2-s*.16,y-bh*.92);c.lineTo(x-bw/2-s*.1,y-bh-s*.22);c.lineTo(x-bw/2+s*.02,y-bh-s*.26);c.lineTo(x-bw/2,y-bh);c.closePath();c.fill();
  // front
  c.fillStyle=vcLG(c,x-bw/2,0,rx,0,[[0,'#a62e26'],[.7,'#c8402e'],[1,'#e06a3a']]);c.beginPath();c.moveTo(x-bw/2,y);c.lineTo(x-bw/2,y-bh);c.lineTo(x-bw*.36,y-bh-s*.2);c.lineTo(x,y-bh-s*.32);c.lineTo(x+bw*.36,y-bh-s*.2);c.lineTo(rx,y-bh);c.lineTo(rx,y);c.closePath();c.fill();
  c.strokeStyle='rgba(80,20,14,.35)';c.lineWidth=1;for(let xx=x-bw/2+4;xx<rx;xx+=5){c.beginPath();c.moveTo(xx,y);c.lineTo(xx,y-bh-s*.1);c.stroke()}
  c.strokeStyle='#f6efe2';c.lineWidth=Math.max(1.5,s*.022);c.beginPath();c.moveTo(x-bw/2,y-bh);c.lineTo(x-bw*.36,y-bh-s*.2);c.lineTo(x,y-bh-s*.32);c.lineTo(x+bw*.36,y-bh-s*.2);c.lineTo(rx,y-bh);c.stroke();
  // roof edge glow (golden hour)
  c.strokeStyle='rgba(255,210,140,.8)';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y-bh-s*.32);c.lineTo(x+bw*.36,y-bh-s*.2);c.lineTo(rx,y-bh);c.stroke();
  // doors
  const dw=bw*.44,dh=bh*.72;c.fillStyle='#8e2620';c.fillRect(x-dw/2,y-dh,dw,dh);c.strokeStyle='#f6efe2';c.lineWidth=Math.max(1.2,s*.018);c.strokeRect(x-dw/2,y-dh,dw,dh);
  c.beginPath();c.moveTo(x-dw/2,y-dh);c.lineTo(x,y);c.lineTo(x+dw/2,y-dh);c.moveTo(x-dw/2,y);c.lineTo(x,y-dh);c.lineTo(x+dw/2,y);c.moveTo(x,y-dh);c.lineTo(x,y);c.stroke();
  // loft window
  c.fillStyle='#ffd27a';c.fillRect(x-s*.06,y-bh-s*.12,s*.12,s*.1);c.strokeStyle='#f6efe2';c.strokeRect(x-s*.06,y-bh-s*.12,s*.12,s*.1);
}
function vcFence(c,W,y0,y1,col){ // split-rail fence that runs a bit downhill left→right
  const posts=[];for(let x=-10;x<W+40;x+=W*.13)posts.push(x);
  const yy=x=>y0+(y1-y0)*(x/W);
  for(const x of posts){c.fillStyle='rgba(60,30,20,.25)';c.beginPath();c.ellipse(x-14,yy(x)+3,16,3,0,0,VC_TAU);c.fill()}
  for(const off of [.55,.25]){c.strokeStyle=col;c.lineWidth=4;c.beginPath();posts.forEach((x,i)=>{const y=yy(x)-W*.09*off-(i%2?2:0);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
    c.strokeStyle='rgba(255,214,150,.7)';c.lineWidth=1.2;c.beginPath();posts.forEach((x,i)=>{const y=yy(x)-W*.09*off-(i%2?2:0)-1.6;i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke()}
  for(const x of posts){const y=yy(x);c.fillStyle='#5a3c26';c.fillRect(x-3,y-W*.11,6,W*.11);c.fillStyle='rgba(255,210,140,.6)';c.fillRect(x+1,y-W*.11,2,W*.11)}
}

const VC_SCENES=[
 {id:'garden',name:'Golden Farm',pts:0,
  draw(c,W,H){const R=vcMul(21),hy=H*.6;
   c.fillStyle=vcLG(c,0,0,0,hy,[[0,'#27448a'],[.34,'#6a82c2'],[.6,'#e2a48e'],[.82,'#ffc98a'],[1,'#ffe3a4']]);c.fillRect(0,0,W,hy+4);
   const sx=W*.72,sy=hy-H*.15;
   c.fillStyle=vcRG(c,sx,sy,0,sx,sy,W*1.05,[[0,'rgba(255,240,180,.9)'],[.1,'rgba(255,218,150,.55)'],[.4,'rgba(255,170,120,.16)'],[1,'rgba(255,160,110,0)']]);c.fillRect(0,0,W,hy+4);
   for(let i=0;i<8;i++){const cx=R()*W,cy=H*(.05+R()*.32),w=W*(.3+R()*.4),h=4+R()*8;c.fillStyle=vcLG(c,0,cy-h,0,cy+h,[[0,'rgba(255,236,226,.1)'],[.7,'rgba(255,190,170,.45)'],[1,'rgba(255,214,170,.6)']]);vcEll(c,cx,cy,w/2,h,(R()-.5)*.08);c.fill()}
   c.fillStyle=vcRG(c,sx,sy,0,sx,sy,W*.075,[[0,'#fffdf0'],[.75,'#fff1bc'],[1,'rgba(255,232,170,0)']]);vcEll(c,sx,sy,W*.075,W*.075);c.fill();
   c.save();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const a=Math.PI*.55+i*.16+(R()-.5)*.05,l=H*.9;c.fillStyle='rgba(255,214,150,.045)';c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Math.cos(a-.035)*l,sy+Math.sin(a-.035)*l);c.lineTo(sx+Math.cos(a+.035)*l,sy+Math.sin(a+.035)*l);c.closePath();c.fill()}c.restore();
   vcMountains(c,W,hy-H*.03,H*.2,vcRidge(vcMul(5),48,.56),[[0,'#8e8ec4'],[.7,'#b6a2c4'],[1,'#d9b4b4']],'rgba(244,236,250,.9)','rgba(255,222,180,.7)',.62);
   vcMountains(c,W,hy+H*.005,H*.12,vcRidge(vcMul(9),40,.52),[[0,'#6c6a9c'],[1,'#a48aac']],'rgba(230,222,244,.75)','rgba(255,214,170,.55)',.82);
   const fh=vcRidge(vcMul(13),24,.4);vcRidgePath(c,W,hy+H*.035,H*.05,fh,hy+H*.12);c.fillStyle=vcLG(c,0,hy-H*.02,0,hy+H*.06,[[0,'#56607a'],[1,'#77707e']]);c.fill();
   for(let i=0;i<70;i++){const x=R()*W,t=x/W*24,y=hy+H*.035-fh[Math.round(t)]*H*.05+R()*H*.035;vcPine(c,x,y+4,6+R()*9,R()<.5?'#3e4a5e':'#465268')}
   c.fillStyle=vcLG(c,0,hy-H*.05,0,hy+H*.06,[[0,'rgba(255,214,160,0)'],[.6,'rgba(255,210,160,.35)'],[1,'rgba(255,210,160,0)']]);c.fillRect(0,hy-H*.05,W,H*.11);
   // rolling field
   const fy=hy+H*.045;c.beginPath();c.moveTo(-4,H);c.lineTo(-4,fy+H*.02);for(let x=0;x<=W+8;x+=8)c.lineTo(x,fy+Math.sin(x/W*3.1+.6)*H*.012);c.lineTo(W+4,H);c.closePath();
   c.fillStyle=vcLG(c,0,fy-H*.02,0,fy+H*.16,[[0,'#d6c46a'],[.3,'#a8a84e'],[1,'#6f8a38']]);c.fill();
   c.strokeStyle='rgba(120,110,40,.35)';c.lineWidth=1.2;for(let i=0;i<14;i++){const y=fy+H*.012+i*i*.6*H/852;c.beginPath();c.moveTo(-4,y+H*.01);c.quadraticCurveTo(W*.5,y-H*.006,W+4,y+H*.012);c.stroke()}
   // far aspens behind the barn hill
   for(let i=0;i<7;i++){vcAspen(c,W*(.02+R()*.3),fy+H*.012,H*(.06+R()*.04),R,.75)}
   vcBarn(c,W*.24,fy+H*.05,W*.3);
   c.fillStyle='rgba(60,40,20,.28)';c.beginPath();c.ellipse(W*.1,fy+H*.055,W*.18,H*.008,0,0,VC_TAU);c.fill();
   const crowns=[];
   for(const [px,h,a] of [[.64,.17,.8],[.72,.2,.85],[.98,.19,.85]])crowns.push(vcAspen(c,W*px,fy+H*.04,H*h,R,a));
   for(const [px,h] of [[.78,.3],[.9,.36],[1.02,.32],[.7,.24]])crowns.push(vcAspen(c,W*px,fy+H*.1,H*h,R,1));
   vcFence(c,W,fy+H*.12,fy+H*.15,'#7a5434');
   // garden beds in the foreground
   const gy=fy+H*.17;c.fillStyle=vcLG(c,0,gy,0,H,[[0,'#6a4a2c'],[.4,'#4a311c'],[1,'#2a1a10']]);c.fillRect(0,gy,W,H-gy);
   for(let row=0;row<4;row++){const y=gy+H*(.02+row*row*.022+row*.03),sc=.55+row*.3;
     c.fillStyle=`rgba(${120-row*10},${80-row*6},${44-row*4},.9)`;c.beginPath();c.ellipse(W/2,y+6*sc,W*.62,7*sc,0,0,VC_TAU);c.fill();
     for(let x=-10;x<W+10;x+=W*(.09+.02*row)+R()*4){const s=sc*(.9+R()*.3);const lit=x>W*.55;
       for(let k=0;k<6;k++){const a=-Math.PI/2+(k-2.5)*.42;c.fillStyle=k%2?(lit?'#8cc04a':'#5f9a36'):(lit?'#a8d45a':'#4f8a2e');vcLeaf(c,x,y,x+Math.cos(a)*13*s,y+Math.sin(a)*12*s,4*s);c.fill()}}}
   // soft dark frame so veggies pop
   c.fillStyle=vcLG(c,0,H*.72,0,H,[[0,'rgba(20,10,4,0)'],[1,'rgba(20,10,4,.55)']]);c.fillRect(0,H*.72,W,H*.28);
   c.fillStyle=vcRG(c,W/2,H*.45,H*.3,W/2,H*.45,H*.75,[[0,'rgba(10,6,20,0)'],[1,'rgba(10,6,20,.38)']]);c.fillRect(0,0,W,H);
   return {crowns,hy,sx,sy};
  },
  init(W,H,dpr,info){const R=vcMul(4);
   return {clouds:[0,1,2].map(i=>({x:R()*W,y:H*(.1+i*.09),v:4+R()*5,s:vcCloudSprite(W*(.34+R()*.16),dpr,'rgba(255,246,236,.95)','rgba(244,178,150,.9)',30+i)})),
    birds:[0,1,2,3].map(i=>({x:R()*W,y:H*(.16+R()*.18),v:14+R()*10,p:R()*6,s:.8+R()*.5})),
    leaves:Array.from({length:9},()=>({x:0,y:0,t:-R()*8,vx:0,a:0})),R,info,
    grass:Array.from({length:34},(_,i)=>({x:i/33*W+(R()-.5)*10,h:H*(.03+R()*.035),p:R()*6,c:R()<.5?'#2e4a1c':'#3c5a22'}))}},
  life(c,W,H,t,dt,s){
   for(const k of s.clouds){k.x+=k.v*dt;if(k.x>W+k.s.vcW/2)k.x=-k.s.vcW/2;c.globalAlpha=.75;c.drawImage(k.s,k.x-k.s.vcW/2,k.y-k.s.vcH/2,k.s.vcW,k.s.vcH)}c.globalAlpha=1;
   c.strokeStyle='rgba(50,36,56,.75)';c.lineCap='round';
   for(const b of s.birds){b.x+=b.v*dt;if(b.x>W+20){b.x=-20;b.y=H*(.14+s.R()*.2)}const f=Math.sin(t*7+b.p)*4*b.s,yy=b.y+Math.sin(t*.7+b.p)*6;
     c.lineWidth=1.6;c.beginPath();c.moveTo(b.x-7*b.s,yy-f);c.quadraticCurveTo(b.x-3*b.s,yy-2,b.x,yy);c.quadraticCurveTo(b.x+3*b.s,yy-2,b.x+7*b.s,yy-f);c.stroke()}
   const cr=s.info.crowns;
   for(const l of s.leaves){l.t-=dt;if(l.t<=0&&l.y===0){const k=cr[(s.R()*cr.length)|0];l.x=k.x+(s.R()-.5)*k.w;l.y=k.y+(s.R()-.3)*k.h;l.vx=-12-s.R()*18;l.a=s.R()*6;l.life=0}
     if(l.y){l.life+=dt;l.x+=(l.vx+Math.sin(l.life*2+l.a)*14)*dt;l.y+=(16+Math.sin(l.life*3)*8)*dt;l.a+=dt*3;
       c.save();c.translate(l.x,l.y);c.rotate(l.a);c.scale(1,Math.sin(l.life*4));c.fillStyle='#f2b630';vcEll(c,0,0,4,2.6);c.fill();c.restore();
       if(l.y>H*.95||l.life>9){l.y=0;l.t=1+s.R()*5}}}
   for(const g of s.grass){const sw=Math.sin(t*1.4+g.p+g.x*.01)*g.h*.18;c.strokeStyle=g.c;c.lineWidth=2.4;c.beginPath();c.moveTo(g.x,H+2);c.quadraticCurveTo(g.x+sw*.4,H-g.h*.5,g.x+sw,H-g.h);c.stroke()}
   const p=.5+.5*Math.sin(t*.8);c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,220,150,${.035+p*.03})`;c.beginPath();c.arc(s.info.sx,s.info.sy,W*.22,0,VC_TAU);c.fill();c.globalCompositeOperation='source-over'}},
 {id:'camp',name:'Night Camp',pts:1500,
  draw(c,W,H){const R=vcMul(33),hy=H*.6;
   c.fillStyle=vcLG(c,0,0,0,hy,[[0,'#060a22'],[.45,'#141a46'],[.8,'#2c2c62'],[1,'#4a3a72']]);c.fillRect(0,0,W,hy+4);
   c.save();c.translate(W*.5,H*.3);c.rotate(-.5);for(let i=0;i<14;i++){c.fillStyle='rgba(170,160,255,.045)';vcEll(c,(R()-.5)*W*1.2,(R()-.5)*H*.06,W*(.12+R()*.2),H*(.03+R()*.03));c.fill()}
     c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<260;i++){c.globalAlpha=.2+R()*.5;c.fillRect((R()-.5)*W*1.3,(R()-.5)*H*.1*(R()+.2),.9,.9)}c.restore();c.globalAlpha=1;
   for(let i=0;i<150;i++){const x=R()*W,y=R()*hy*.92;c.globalAlpha=.25+R()*.65;c.fillStyle=R()<.15?'#ffe6c0':R()<.2?'#c8d8ff':'#ffffff';const z=R()<.1?1.8:1.1;c.fillRect(x,y,z,z)}c.globalAlpha=1;
   const mx=W*.24,my=H*.12,mr=W*.055;c.fillStyle=vcRG(c,mx,my,mr,mx,my,mr*5,[[0,'rgba(220,226,255,.35)'],[1,'rgba(220,226,255,0)']]);c.fillRect(0,0,W,hy);
   c.fillStyle=vcRG(c,mx+mr*.3,my-mr*.3,1,mx,my,mr,[[0,'#fffdf2'],[.7,'#f6eed0'],[1,'#d8ccaa']]);vcEll(c,mx,my,mr,mr);c.fill();
   c.fillStyle='rgba(190,176,140,.5)';for(const [x,y,r] of [[-.3,-.2,.22],[.3,.25,.17],[.1,-.45,.1],[-.15,.4,.12]]){vcEll(c,mx+x*mr,my+y*mr,r*mr,r*mr);c.fill()}
   vcMountains(c,W,hy-H*.02,H*.17,vcRidge(vcMul(8),44,.56),[[0,'#2a2c5c'],[1,'#3a3466']],'rgba(170,176,220,.35)','rgba(200,210,255,.45)',.68);
   vcMountains(c,W,hy+H*.02,H*.09,vcRidge(vcMul(12),36,.5),[[0,'#1a1c40'],[1,'#22224a']],null,'rgba(180,190,255,.3)');
   for(let i=0;i<90;i++){const x=R()*W;vcPine(c,x,hy+H*.05+R()*H*.02,H*(.03+R()*.04),'#10132e')}
   const gy=hy+H*.06;c.fillStyle=vcLG(c,0,gy,0,H,[[0,'#1c2a2a'],[.5,'#142020'],[1,'#0a1010']]);c.fillRect(0,gy,W,H-gy);
   c.fillStyle='rgba(120,140,120,.12)';for(let i=0;i<200;i++){c.fillRect(R()*W,gy+R()*(H-gy),1.5,3)}
   // campfire glow on the ground
   const fx=W*.68,fy=H*.82;c.fillStyle=vcRG(c,fx,fy,0,fx,fy,W*.7,[[0,'rgba(255,150,60,.5)'],[.3,'rgba(255,120,40,.18)'],[1,'rgba(255,120,40,0)']]);c.fillRect(0,gy,W,H-gy);
   // tent
   const tx=W*.3,ty=H*.8,ts=W*.3;c.fillStyle='#8a3a1a';c.beginPath();c.moveTo(tx-ts*.6,ty);c.lineTo(tx,ty-ts*.62);c.lineTo(tx+ts*.6,ty);c.closePath();c.fill();
   c.fillStyle=vcLG(c,tx,0,tx+ts*.6,0,[[0,'#d86a2a'],[1,'#ff9a4a']]);c.beginPath();c.moveTo(tx,ty-ts*.62);c.lineTo(tx+ts*.6,ty);c.lineTo(tx+ts*.12,ty);c.closePath();c.fill();
   c.fillStyle='#ffd27a';c.beginPath();c.moveTo(tx-ts*.02,ty-ts*.34);c.lineTo(tx+ts*.2,ty);c.lineTo(tx-ts*.18,ty);c.closePath();c.fill();
   c.fillStyle=vcRG(c,tx,ty-ts*.1,0,tx,ty-ts*.1,ts*.5,[[0,'rgba(255,210,120,.35)'],[1,'rgba(255,210,120,0)']]);c.fillRect(tx-ts*.6,ty-ts*.6,ts*1.2,ts*.7);
   c.strokeStyle='#3a2a20';c.lineWidth=1;c.beginPath();c.moveTo(tx,ty-ts*.62);c.lineTo(tx-ts*.8,ty+4);c.moveTo(tx,ty-ts*.62);c.lineTo(tx+ts*.8,ty+4);c.stroke();
   // fire pit stones + logs
   for(let i=0;i<9;i++){const a=i/9*VC_TAU;c.fillStyle=i%2?'#6a6470':'#827c88';vcEll(c,fx+Math.cos(a)*W*.07,fy+Math.sin(a)*W*.025,W*.022,W*.014);c.fill()}
   c.fillStyle='#4a2a18';c.save();c.translate(fx,fy);c.rotate(.3);c.fillRect(-W*.06,-4,W*.12,8);c.rotate(-.6);c.fillRect(-W*.06,-4,W*.12,8);c.restore();
   // log bench + lantern
   c.fillStyle='#5a3a22';c.beginPath();c.roundRect(W*.48,H*.9,W*.22,H*.022,6);c.fill();c.fillStyle='#8a6040';vcEll(c,W*.7,H*.911,H*.011,H*.011);c.fill();
   // framing pines at the very edges, narrow so the middle stays open
   for(const [x,h,r] of [[-.03,.56,.2],[.07,.36,.22],[.95,.4,.22],[1.04,.6,.2]]){vcPine(c,W*x,H*1.01,H*h,'#070b1e','rgba(150,170,255,.2)',r)}
   // string lights wire
   const L=[];const x0=W*.03,y0=H*.5,x1=W*.97,y1=H*.47,sag=H*.07;c.strokeStyle='#14141c';c.lineWidth=1.4;c.beginPath();
   for(let i=0;i<=40;i++){const t=i/40,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t+Math.sin(t*Math.PI)*sag;i?c.lineTo(x,y):c.moveTo(x,y);if(i%3===1)L.push({x,y:y+3,c:['#ffcf6a','#ff6a5a','#7aff9a','#6ab8ff','#ff9ad8'][L.length%5],p:R()*6})}c.stroke();
   c.fillStyle=vcLG(c,0,H*.75,0,H,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.45)']]);c.fillRect(0,H*.75,W,H*.25);
   return {lights:L,fx,fy,hy};
  },
  init(W,H,dpr,info){const R=vcMul(6);return {R,info,
    tw:Array.from({length:26},()=>({x:R()*W,y:R()*info.hy*.85,p:R()*6,s:.8+R()*1.2})),
    ff:Array.from({length:12},()=>({x:R()*W,y:H*(.62+R()*.32),p:R()*6,v:.4+R()*.6})),sparks:[],shoot:{t:6+R()*8}}},
  life(c,W,H,t,dt,s){
   for(const k of s.tw){const a=.3+.7*Math.abs(Math.sin(t*k.s+k.p));c.fillStyle=`rgba(255,255,255,${a})`;c.fillRect(k.x-.7,k.y-.7,1.6,1.6);if(a>.9){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(k.x-3,k.y-.3,6,.7);c.fillRect(k.x-.3,k.y-3,.7,6)}}
   const sh=s.shoot;sh.t-=dt;if(sh.t<0){if(!sh.on){sh.on=1;sh.x=W*(.3+s.R()*.6);sh.y=H*(.04+s.R()*.15);sh.k=0}sh.k+=dt;const L=sh.k*W*1.2;
     c.strokeStyle=vcLG(c,sh.x,sh.y,sh.x-L*.8,sh.y+L*.35,[[0,'rgba(255,255,255,0)'],[1,`rgba(255,255,255,${Math.max(0,.9-sh.k*1.5)})`]]);c.lineWidth=1.5;c.beginPath();c.moveTo(sh.x-L*.5,sh.y+L*.22);c.lineTo(sh.x-L*.8,sh.y+L*.35);c.stroke();
     if(sh.k>.6){sh.on=0;sh.t=8+s.R()*10}}
   c.globalCompositeOperation='lighter';
   for(const b of s.info.lights){const a=.65+.35*Math.sin(t*2+b.p);c.fillStyle=vcRG(c,b.x,b.y,0,b.x,b.y,11,[[0,b.c],[1,'rgba(0,0,0,0)']]);c.globalAlpha=a*.6;c.fillRect(b.x-11,b.y-11,22,22);c.globalAlpha=1;c.fillStyle=b.c;vcEll(c,b.x,b.y,2.4,3);c.fill()}
   const {fx,fy}=s.info,fl=1+.08*Math.sin(t*9)+.05*Math.sin(t*13.7);
   c.fillStyle=vcRG(c,fx,fy-10,0,fx,fy-10,W*.25*fl,[[0,'rgba(255,170,70,.35)'],[1,'rgba(255,120,40,0)']]);c.fillRect(fx-W*.3,fy-W*.3,W*.6,W*.6);
   for(const [w,h,col,sp] of [[W*.06,W*.15,'#ff6a1a',7],[W*.045,W*.11,'#ffb43a',9],[W*.025,W*.065,'#fff0a0',12]]){const hh=h*(1+.12*Math.sin(t*sp)),sw=Math.sin(t*sp*.7)*w*.25;
     c.fillStyle=col;c.beginPath();c.moveTo(fx-w,fy);c.quadraticCurveTo(fx-w*.9,fy-hh*.5,fx+sw,fy-hh);c.quadraticCurveTo(fx+w*.9,fy-hh*.5,fx+w,fy);c.closePath();c.fill()}
   if(s.R()<dt*8)s.sparks.push({x:fx+(s.R()-.5)*W*.04,y:fy-W*.05,vx:(s.R()-.5)*20,vy:-40-s.R()*50,l:1});
   for(const p of s.sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt*.7;c.fillStyle=`rgba(255,190,90,${Math.max(0,p.l)})`;c.fillRect(p.x,p.y,1.8,1.8)}s.sparks=s.sparks.filter(p=>p.l>0);
   for(const f of s.ff){const x=f.x+Math.sin(t*f.v+f.p)*24,y=f.y+Math.cos(t*f.v*1.3+f.p)*14,a=Math.max(0,Math.sin(t*1.7+f.p));c.fillStyle=`rgba(200,255,120,${a*.35})`;vcEll(c,x,y,6,6);c.fill();c.fillStyle=`rgba(240,255,170,${a})`;vcEll(c,x,y,1.6,1.6);c.fill()}
   c.globalCompositeOperation='source-over'}},
 {id:'beach',name:'Beach Sunset',pts:4000,
  draw(c,W,H){const R=vcMul(55),hy=H*.56;
   c.fillStyle=vcLG(c,0,0,0,hy,[[0,'#2e2466'],[.35,'#8a3f88'],[.65,'#e66a6a'],[.88,'#ffaa6a'],[1,'#ffd08a']]);c.fillRect(0,0,W,hy+2);
   for(let i=0;i<10;i++){const cx=R()*W,cy=H*(.08+R()*.38),w=W*(.3+R()*.5),h=3+R()*7;c.fillStyle=vcLG(c,0,cy-h,0,cy+h,[[0,'rgba(120,60,140,.35)'],[1,'rgba(255,150,140,.55)']]);vcEll(c,cx,cy,w/2,h,(R()-.5)*.06);c.fill()}
   const sx=W*.5,sr=W*.15;c.fillStyle=vcRG(c,sx,hy,0,sx,hy,W*.9,[[0,'rgba(255,220,150,.7)'],[.25,'rgba(255,160,110,.25)'],[1,'rgba(255,140,110,0)']]);c.fillRect(0,0,W,hy);
   c.save();c.beginPath();c.rect(0,0,W,hy);c.clip();c.fillStyle=vcLG(c,0,hy-sr,0,hy,[[0,'#fff6c8'],[1,'#ffb050']]);vcEll(c,sx,hy+sr*.15,sr,sr);c.fill();
   c.fillStyle='rgba(255,140,110,.5)';for(let i=0;i<4;i++){c.fillRect(sx-sr,hy-sr*.12-i*sr*.16,sr*2,1.5+i*.6)}c.restore();
   c.fillStyle='#3a2252';c.beginPath();c.moveTo(W*.68,hy);c.quadraticCurveTo(W*.78,hy-H*.05,W*.86,hy-H*.028);c.quadraticCurveTo(W*.94,hy-H*.04,W*1.02,hy);c.closePath();c.fill();
   c.fillStyle='#4a2a5a';c.beginPath();c.moveTo(-4,hy);c.quadraticCurveTo(W*.1,hy-H*.025,W*.22,hy);c.closePath();c.fill();
   const sy2=hy+H*.18;c.fillStyle=vcLG(c,0,hy,0,sy2,[[0,'#6a4a8a'],[.3,'#4a3c7a'],[1,'#1e4a6e']]);c.fillRect(0,hy,W,sy2-hy+4);
   for(let i=0;i<60;i++){const d=R(),y=hy+3+d*d*(sy2-hy-8),w=(6+R()*30)*(.4+d),x=sx+(R()-.5)*(sr*.6+d*W*.5);c.fillStyle=`rgba(255,${190+R()*50|0},120,${.5-d*.3})`;c.fillRect(x-w/2,y,w,1+d*1.5)}
   c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<40;i++){const y=hy+R()*(sy2-hy);c.fillRect(R()*W,y,6+R()*24,1)}
   c.fillStyle='#2a1a3a';c.beginPath();c.moveTo(W*.3,hy+H*.012);c.lineTo(W*.34,hy+H*.012);c.lineTo(W*.33,hy+H*.018);c.lineTo(W*.31,hy+H*.018);c.closePath();c.fill();c.beginPath();c.moveTo(W*.322,hy+H*.011);c.lineTo(W*.322,hy-H*.03);c.lineTo(W*.345,hy+H*.008);c.closePath();c.fill();
   c.fillStyle=vcLG(c,0,sy2,0,H,[[0,'#c79a72'],[.12,'#e8b884'],[.5,'#d49a62'],[1,'#8a5a36']]);c.beginPath();c.moveTo(-4,H);c.lineTo(-4,sy2);for(let x=0;x<=W+8;x+=8)c.lineTo(x,sy2+Math.sin(x*.03)*3);c.lineTo(W+4,H);c.closePath();c.fill();
   c.fillStyle='rgba(140,90,50,.25)';for(let i=0;i<260;i++){c.fillRect(R()*W,sy2+R()*(H-sy2),1.2,1.2)}
   c.fillStyle='rgba(255,240,220,.25)';for(let i=0;i<14;i++){vcEll(c,R()*W,sy2+H*.03+R()*(H-sy2)*.7,6+R()*10,1.6);c.fill()}
   // umbrella, towel, bucket, sandcastle, shells
   const ux=W*.82,uy=H*.84;c.fillStyle='rgba(80,40,20,.25)';vcEll(c,ux-W*.04,uy+4,W*.16,H*.012);c.fill();
   c.strokeStyle='#e8e0d0';c.lineWidth=3;c.beginPath();c.moveTo(ux,uy+6);c.lineTo(ux-W*.02,uy-H*.12);c.stroke();
   const ax=ux-W*.02,ay=uy-H*.125,ur=W*.15;for(let i=0;i<6;i++){const a0=Math.PI+i*Math.PI/6,a1=a0+Math.PI/6;c.fillStyle=i%2?'#f4f0e8':'#e8402e';c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+Math.cos(a0)*ur,ay+Math.sin(a0)*ur*.45+ur*.18);c.quadraticCurveTo(ax+Math.cos((a0+a1)/2)*ur*.92,ay+Math.sin((a0+a1)/2)*ur*.4+ur*.24,ax+Math.cos(a1)*ur,ay+Math.sin(a1)*ur*.45+ur*.18);c.closePath();c.fill()}
   c.fillStyle='#3a8ac8';c.save();c.translate(W*.58,H*.9);c.rotate(-.12);c.fillRect(-W*.09,-H*.018,W*.18,H*.036);c.fillStyle='#ffd24a';for(let i=0;i<4;i++)c.fillRect(-W*.09+i*W*.05,-H*.018,W*.02,H*.036);c.restore();
   const cx=W*.2,cy=H*.88;c.fillStyle='#d8a870';c.fillRect(cx-W*.06,cy-H*.03,W*.12,H*.03);c.fillRect(cx-W*.035,cy-H*.055,W*.07,H*.026);
   for(let i=0;i<5;i++){c.fillRect(cx-W*.06+i*W*.027,cy-H*.036,W*.013,H*.008)}c.fillStyle='#c89860';c.fillRect(cx-W*.012,cy-H*.014,W*.024,H*.014);
   c.strokeStyle='#5a3a2a';c.lineWidth=1;c.beginPath();c.moveTo(cx,cy-H*.055);c.lineTo(cx,cy-H*.075);c.stroke();c.fillStyle='#e8402e';c.beginPath();c.moveTo(cx,cy-H*.075);c.lineTo(cx+8,cy-H*.07);c.lineTo(cx,cy-H*.066);c.fill();
   c.fillStyle='#ff9a6a';c.save();c.translate(W*.42,H*.95);for(let i=0;i<5;i++){c.rotate(VC_TAU/5);vcLeaf(c,0,0,0,-9,3);c.fill()}c.restore();
   // palms
   const palm=(bx,by,tx,ty,s)=>{c.strokeStyle='#2a1a22';c.lineWidth=9*s;c.lineCap='round';c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo((bx+tx)/2+30*s,(by+ty)/2,tx,ty);c.stroke();
     c.strokeStyle='rgba(255,160,110,.35)';c.lineWidth=2*s;c.beginPath();c.moveTo(bx+4*s,by);c.quadraticCurveTo((bx+tx)/2+33*s,(by+ty)/2,tx+3*s,ty);c.stroke();
     for(let i=0;i<8;i++){const a=-Math.PI+i/7*Math.PI+(i%2?.1:-.05),l=(70+(i%3)*14)*s,ex=tx+Math.cos(a)*l,ey=ty+Math.sin(a)*l*.5+l*.35;
       c.fillStyle='#1e1424';vcLeaf(c,tx,ty,ex,ey,11*s);c.fill();c.strokeStyle='rgba(255,150,110,.25)';c.lineWidth=1;c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo((tx+ex)/2,(ty+ey)/2-10*s,ex,ey);c.stroke()}
     c.fillStyle='#3a2414';for(const [dx,dy] of [[-4,6],[4,7],[0,10]]){vcEll(c,tx+dx*s,ty+dy*s,4*s,4*s);c.fill()}};
   palm(W*.04,H*1.02,W*.16,H*.42,W/393);palm(W*1.02,H*1.0,W*.9,H*.5,W/393*.85);
   c.fillStyle=vcLG(c,0,H*.75,0,H,[[0,'rgba(30,10,20,0)'],[1,'rgba(30,10,20,.45)']]);c.fillRect(0,H*.75,W,H*.25);
   c.fillStyle=vcRG(c,W/2,H*.45,H*.3,W/2,H*.45,H*.75,[[0,'rgba(10,6,20,0)'],[1,'rgba(10,6,20,.35)']]);c.fillRect(0,0,W,H);
   return {hy,sy2,sx,sr};
  },
  init(W,H,dpr,info){const R=vcMul(9);return {R,info,gulls:[0,1,2].map(()=>({x:R()*W,y:H*(.12+R()*.25),v:10+R()*12,p:R()*6})),
    glit:Array.from({length:30},()=>({d:R(),x:(R()-.5),p:R()*6})),crab:{x:W*.3,d:1,t:0}}},
  life(c,W,H,t,dt,s){const {hy,sy2,sx,sr}=s.info;
   c.globalCompositeOperation='lighter';
   for(const g of s.glit){const a=Math.max(0,Math.sin(t*3+g.p)),y=hy+4+g.d*g.d*(sy2-hy-10),x=sx+g.x*(sr*.5+g.d*W*.45);c.fillStyle=`rgba(255,220,160,${a*.7})`;c.fillRect(x-6,y,12+g.d*10,1.4)}
   c.globalCompositeOperation='source-over';
   for(let k=0;k<2;k++){const off=((t*.25+k*.5)%1),y=sy2-2+off*H*.03,al=Math.sin(off*Math.PI)*.7;c.strokeStyle=`rgba(255,250,240,${al})`;c.lineWidth=2;c.beginPath();
     for(let x=-4;x<=W+8;x+=8){const yy=y+Math.sin(x*.05+t*1.3+k)*2.2;x<0?c.moveTo(x,yy):c.lineTo(x,yy)}c.stroke()}
   c.strokeStyle='rgba(40,20,40,.8)';c.lineCap='round';c.lineWidth=1.8;
   for(const g of s.gulls){g.x+=g.v*dt;if(g.x>W+20){g.x=-20;g.y=H*(.1+s.R()*.25)}const f=Math.sin(t*5+g.p)*5,yy=g.y+Math.sin(t*.6+g.p)*8;
     c.beginPath();c.moveTo(g.x-9,yy-f);c.quadraticCurveTo(g.x-4,yy-3,g.x,yy);c.quadraticCurveTo(g.x+4,yy-3,g.x+9,yy-f);c.stroke()}
   const cb=s.crab;cb.t+=dt;cb.x+=cb.d*14*dt*(Math.sin(cb.t*3)>-.2?1:0);if(cb.x>W*.7)cb.d=-1;if(cb.x<W*.08)cb.d=1;const cy=H*.965,bob=Math.abs(Math.sin(cb.t*10))*1.2;
   c.fillStyle='#e8502e';vcEll(c,cb.x,cy-bob,7,4.5);c.fill();c.strokeStyle='#c83a20';c.lineWidth=1.4;for(const s2 of [-1,1]){for(let i=0;i<3;i++){c.beginPath();c.moveTo(cb.x+s2*5,cy-bob+1);c.lineTo(cb.x+s2*(9+i*1.5),cy+3);c.stroke()}vcEll(c,cb.x+s2*9,cy-bob-4,2.8,2.2);c.fillStyle='#ff6a44';c.fill()}
   c.fillStyle='#fff';vcEll(c,cb.x-2,cy-bob-5,1.3,1.3);c.fill();vcEll(c,cb.x+2,cy-bob-5,1.3,1.3);c.fill()}}
];

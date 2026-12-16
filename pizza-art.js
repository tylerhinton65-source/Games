/* Pizza Shop art: customers + Benji the shop mascot, drawn in code on a <canvas> (no images, works offline).
 *
 * HOW TO USE
 *   Load it with a script tag: src="pizza-art.js"
 *   PizzaArt.customer(ctx, 'hank', x, y, {scale:1, mood:'happy', t:seconds, face:1});
 *   PizzaArt.benji(ctx, x, y, {scale:1, mood:'happy', t:seconds});
 *
 *   x,y  = the BOTTOM CENTER of the drawing. Customers are drawn waist-up, so put y on the counter's top edge
 *          and the counter (drawn after) hides nothing — the bust simply ends there. Benji sits, so y = where his paws rest.
 *   Size = a customer is about 230 units tall at scale 1 (head top ~ -205, hats go higher), 120 wide.
 *          Benji is about 120 tall at scale 1.
 *   mood = 'neutral' | 'happy' | 'thrilled' | 'meh' | 'upset'      (customers)
 *          'idle' | 'happy' | 'sad' | 'excited'                     (Benji)
 *   t    = time in seconds (performance.now()/1000). Drives breathing, blinking, tail wags, sparkles, steam.
 *          Leave it out (or pass the same t) for a still picture.
 *   face = 1 or -1 to mirror.
 *
 *   PizzaArt.CUSTOMERS  -> [{id, name, blurb, tip, patience}]  (list for the game's order system; all ids above)
 *   PizzaArt.MOODS      -> ['neutral','happy','thrilled','meh','upset']
 *   PizzaArt.moodFor(stars) -> mood for a 1-5 star result (5 thrilled, 4 happy, 3 neutral, 2 meh, 1 upset)
 *
 * Coordinates are in "art units" with the origin at the bottom center; up is negative y.
 * Nothing here touches the DOM or global state except window.PizzaArt.
 */
(function(root){
'use strict';
const TAU=Math.PI*2;
let c=null; // current context while drawing

/* ---------- tiny helpers ---------- */
function ell(x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),rot||0,0,TAU);c.fill()}
function circ(x,y,r){ell(x,y,r,r)}
function rr(x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else{c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}c.fill()}
function lin(x0,y0,x1,y1,a,b,m){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);if(m)g.addColorStop(.5,m);g.addColorStop(1,b);return g}
function rad(x,y,r,a,b){const g=c.createRadialGradient(x-r*.3,y-r*.45,r*.08,x,y,r*1.15);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function stroke(col,w,fn){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();fn();c.stroke()}
function hex2(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]}
// shade('#rrggbb', +0.3) = 30% toward white, -0.3 = 30% toward black
function shade(h,a){const[r,g,b]=hex2(h),t=a<0?0:255,k=Math.abs(a);const f=v=>Math.round(v+(t-v)*k);return'rgb('+f(r)+','+f(g)+','+f(b)+')'}
function rgba(h,a){const[r,g,b]=hex2(h);return'rgba('+r+','+g+','+b+','+a+')'}
function hash(s){let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))%9973;return h}

/* ---------- body ---------- */
// Torso: shoulders at y≈-80, neck base at -92. w = half-width at the bottom.
function torsoPath(w,kid){
  const sh=kid?40:w, top=kid?-66:-80;
  c.beginPath();
  c.moveTo(-w,0);c.lineTo(-sh-2,top+24);
  c.quadraticCurveTo(-sh,top,-sh+22,top-6);
  c.quadraticCurveTo(-14,top-12,-12,top-12);
  c.lineTo(12,top-12);
  c.quadraticCurveTo(14,top-12,sh-22,top-6);
  c.quadraticCurveTo(sh,top,sh+2,top+24);
  c.lineTo(w,0);c.closePath();
}
function torso(p){
  const w=p.wide?66:(p.kid?44:56), top=p.kid?-66:-80, col=p.shirt;
  // neck
  c.fillStyle=shade(p.skin,-.18);rr(-11,top-30,22,24,8);
  torsoPath(w,p.kid);c.fillStyle=lin(0,top-12,0,0,shade(col,.12),shade(col,-.22));c.fill();
  // arm creases
  c.save();torsoPath(w,p.kid);c.clip();
  stroke(rgba('#000000',.16),2.2,()=>{c.moveTo(-w+16,top+24);c.quadraticCurveTo(-w+20,top+60,-w+18,0);c.moveTo(w-16,top+24);c.quadraticCurveTo(w-20,top+60,w-18,0)});
  if(p.outfit)OUTFIT[p.outfit](p,w,top);
  // soft rim light on the shoulders
  c.fillStyle='rgba(255,255,255,.10)';ell(-w+18,top+6,16,7,-.4);ell(w-18,top+6,16,7,.4);
  c.restore();
  if(p.collar)COLLAR[p.collar](p,top);
  if(p.extra)for(const e of p.extra)EXTRA[e](p,top);
}
const COLLAR={
  tee(p,top){stroke(shade(p.shirt,-.3),2.2,()=>{c.moveTo(-14,top-11);c.quadraticCurveTo(0,top+2,14,top-11)})},
  vneck(p,top){c.fillStyle=shade(p.skin,-.12);c.beginPath();c.moveTo(-12,top-12);c.lineTo(0,top+10);c.lineTo(12,top-12);c.fill();
    stroke(shade(p.shirt,-.28),2.4,()=>{c.moveTo(-13,top-12);c.lineTo(0,top+11);c.lineTo(13,top-12)})},
  collar(p,top){const k=p.collarCol||shade(p.shirt,.15);c.fillStyle=k;
    c.beginPath();c.moveTo(-13,top-13);c.lineTo(-20,top+4);c.lineTo(-2,top+2);c.closePath();c.fill();
    c.beginPath();c.moveTo(13,top-13);c.lineTo(20,top+4);c.lineTo(2,top+2);c.closePath();c.fill();
    stroke(shade(p.shirt,-.35),1.2,()=>{c.moveTo(-13,top-13);c.lineTo(-20,top+4);c.lineTo(-2,top+2);c.moveTo(13,top-13);c.lineTo(20,top+4);c.lineTo(2,top+2)})},
  hoodie(p,top){const k=shade(p.shirt,-.08);c.fillStyle=k;
    c.beginPath();c.moveTo(-30,top-4);c.quadraticCurveTo(-22,top-22,0,top-18);c.quadraticCurveTo(22,top-22,30,top-4);c.quadraticCurveTo(0,top+14,-30,top-4);c.fill();
    stroke(shade(p.shirt,-.35),1.4,()=>{c.moveTo(-24,top-3);c.quadraticCurveTo(0,top+8,24,top-3)});
    stroke('#f4f1ea',2,()=>{c.moveTo(-7,top+4);c.lineTo(-8,top+30);c.moveTo(7,top+4);c.lineTo(8,top+30)});
    c.fillStyle='#d8d4cc';circ(-8,top+31,1.8);circ(8,top+31,1.8)},
  turtle(p,top){c.fillStyle=lin(0,top-22,0,top,shade(p.shirt,.1),shade(p.shirt,-.15));rr(-16,top-24,32,18,7);
    stroke(shade(p.shirt,-.3),1,()=>{for(let y=top-20;y<top-8;y+=4){c.moveTo(-14,y);c.lineTo(14,y)}})}
};
const OUTFIT={
  flannel(p,w,top){c.fillStyle='rgba(40,12,10,.32)';for(let x=-w;x<w;x+=18)c.fillRect(x,top-14,6,120);for(let y=top-8;y<4;y+=18)c.fillRect(-w,y,w*2,6);
    c.fillStyle='rgba(255,240,220,.16)';for(let x=-w+9;x<w;x+=18)c.fillRect(x,top-14,1.6,120);
    stroke(rgba('#000000',.25),1.4,()=>{c.moveTo(0,top-2);c.lineTo(0,2)});c.fillStyle='#f3ead8';for(let y=top+8;y<0;y+=16)circ(2.8,y,1.6)},
  hivis(p,w,top){const v='#ff8a1e';c.fillStyle=lin(0,top,0,0,'#ffa040','#e86e10');
    c.beginPath();c.moveTo(-w+6,0);c.lineTo(-w+4,top+10);c.quadraticCurveTo(-30,top-6,-14,top-8);c.lineTo(-8,0);c.fill();
    c.beginPath();c.moveTo(w-6,0);c.lineTo(w-4,top+10);c.quadraticCurveTo(30,top-6,14,top-8);c.lineTo(8,0);c.fill();
    c.fillStyle='#e9eef0';c.fillRect(-w,top+44,w-8,7);c.fillRect(8,top+44,w,7);
    c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-w,top+45,w-8,1.4);c.fillRect(8,top+45,w,1.4)},
  cardigan(p,w,top){const k=p.cardi||'#9b86c9';c.fillStyle=lin(0,top,0,0,shade(k,.1),shade(k,-.2));
    c.beginPath();c.moveTo(-w-4,0);c.lineTo(-w-4,top-10);c.lineTo(-12,top-12);c.quadraticCurveTo(-6,top+30,-8,0);c.fill();
    c.beginPath();c.moveTo(w+4,0);c.lineTo(w+4,top-10);c.lineTo(12,top-12);c.quadraticCurveTo(6,top+30,8,0);c.fill();
    stroke(shade(k,-.3),1.3,()=>{c.moveTo(-12,top-12);c.quadraticCurveTo(-6,top+30,-8,0);c.moveTo(12,top-12);c.quadraticCurveTo(6,top+30,8,0)});
    c.fillStyle='#f4e9d0';for(let y=top+22;y<0;y+=15)circ(-10,y,2)},
  tweed(p,w,top){const k=p.jacket||'#8a6a48';c.fillStyle=lin(0,top,0,0,shade(k,.08),shade(k,-.22));
    c.beginPath();c.moveTo(-w-4,0);c.lineTo(-w-4,top-10);c.lineTo(-12,top-12);c.lineTo(-4,top+40);c.lineTo(-6,0);c.fill();
    c.beginPath();c.moveTo(w+4,0);c.lineTo(w+4,top-10);c.lineTo(12,top-12);c.lineTo(4,top+40);c.lineTo(6,0);c.fill();
    c.fillStyle=shade(k,-.12);c.beginPath();c.moveTo(-12,top-12);c.lineTo(-24,top+10);c.lineTo(-10,top+20);c.closePath();c.fill();
    c.beginPath();c.moveTo(12,top-12);c.lineTo(24,top+10);c.lineTo(10,top+20);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<60;i++){const x=-w+((i*37)%(w*2)),y=top+((i*53)%90);c.fillRect(x,y,2,1)}
    c.fillStyle='#c94a3a';c.beginPath();c.moveTo(w-28,top+30);c.lineTo(w-22,top+22);c.lineTo(w-16,top+30);c.fill()},
  ranger(p,w,top){c.fillStyle=shade(p.shirt,-.1);rr(-w+14,top+20,26,20,3);rr(w-40,top+20,26,20,3);
    stroke(shade(p.shirt,-.3),1.2,()=>{c.moveTo(-w+14,top+27);c.lineTo(-w+40,top+27);c.moveTo(w-40,top+27);c.lineTo(w-14,top+27);c.moveTo(0,top-2);c.lineTo(0,2)});
    c.fillStyle='#e6c25a';c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,r=i%2?3.4:7;c.lineTo(w-27+Math.cos(a)*r,top+13+Math.sin(a)*r)}c.fill();
    c.fillStyle='#5b7a3a';rr(-w+4,top+8,10,14,3)},
  puffy(p,w,top){stroke(rgba('#000000',.18),2,()=>{for(let y=top+12;y<0;y+=20){c.moveTo(-w,y);c.quadraticCurveTo(0,y+6,w,y)}});
    c.fillStyle='rgba(255,255,255,.12)';for(let y=top+2;y<0;y+=20)ell(-20,y,14,4);
    stroke('#d9d9de',2.4,()=>{c.moveTo(0,top-4);c.lineTo(0,2)});c.fillStyle='#e8e8ee';rr(-3,top+4,6,8,2)},
  denim(p,w,top){stroke('#e4c383',1.1,()=>{c.moveTo(-w+12,top+20);c.lineTo(-10,top+20);c.moveTo(10,top+20);c.lineTo(w-12,top+20);c.moveTo(0,top-2);c.lineTo(0,2)});
    c.fillStyle='#d8dde6';for(let y=top+12;y<0;y+=16)circ(3,y,1.6)},
  polo(p,w,top){c.fillStyle='#ffffff';rr(-2,top-6,4,24,2);c.fillStyle='#e9eef5';circ(0,top+4,1.5);circ(0,top+12,1.5);
    c.fillStyle='#f1c84b';c.fillRect(-w,top+60,w*2,3)},
  stripes(p,w,top){c.fillStyle=p.stripe||'#ffffff';for(let y=top-4;y<0;y+=14)c.fillRect(-w,y,w*2,6)},
  scrubs(p,w,top){c.fillStyle=shade(p.shirt,-.08);rr(-w+16,top+26,22,22,3);stroke(shade(p.shirt,-.3),1,()=>{c.moveTo(-w+16,top+30);c.lineTo(-w+38,top+30)});
    c.fillStyle='#1b2a3a';c.fillRect(-w+22,top+20,2,10);c.fillStyle='#e8524a';c.fillRect(-w+27,top+18,2,12);
    c.fillStyle='#f4f4f4';rr(w-36,top+22,20,12,2);c.fillStyle='#5a7fa8';c.fillRect(w-34,top+30,16,2)},
  silver(p,w,top){stroke('rgba(255,255,255,.5)',1.2,()=>{c.moveTo(-w,top+40);c.lineTo(w,top+40)});
    c.fillStyle='#7cff8a';circ(0,top+22,6);c.fillStyle='#2b8a3a';circ(0,top+22,3.2);c.fillStyle='rgba(124,255,138,.25)';circ(0,top+22,10)}
};
const EXTRA={
  pearls(p,top){for(let i=0;i<13;i++){const a=Math.PI*(.12+i*.76/12);const x=Math.cos(a)*20,y=top-8+Math.sin(a)*12;c.fillStyle='#f6f0e6';circ(x,y,2.6);c.fillStyle='#fff';circ(x-.8,y-.8,.9)}},
  bowtie(p,top){const k='#c0392b';c.fillStyle=k;c.beginPath();c.moveTo(0,top-6);c.lineTo(-12,top-13);c.lineTo(-12,top+1);c.closePath();c.moveTo(0,top-6);c.lineTo(12,top-13);c.lineTo(12,top+1);c.closePath();c.fill();
    c.fillStyle=shade(k,-.25);rr(-3,top-10,6,8,2);c.fillStyle='rgba(255,255,255,.35)';circ(-7,top-8,1.1);circ(7,top-4,1.1);circ(-6,top-3,1.1);circ(8,top-10,1.1)},
  whistle(p,top){stroke('#e23b3b',1.6,()=>{c.moveTo(-12,top-11);c.quadraticCurveTo(-6,top+20,4,top+26);c.moveTo(12,top-11);c.quadraticCurveTo(10,top+14,4,top+26)});
    c.fillStyle=lin(0,top+22,0,top+34,'#f4f4f6','#9aa0aa');rr(-2,top+24,14,8,3);circ(0,top+28,4.4);c.fillStyle='#555';circ(0,top+28,1.6)},
  bandana(p,top){const k=p.bandana||'#c8332b';c.fillStyle=lin(0,top-12,0,top+18,shade(k,.1),shade(k,-.15));
    c.beginPath();c.moveTo(-16,top-12);c.quadraticCurveTo(0,top-4,16,top-12);c.lineTo(0,top+18);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.75)';for(const[x,y]of[[-6,top-4],[5,top-3],[0,top+6],[-2,top+12]])circ(x,y,1)},
  headphones(p,top){} // drawn with the head, see HEADWEAR.phones
};

/* ---------- head, hair, face ---------- */
const HX=0, HY=-138; // head center (kids: same center, body is shorter so head sits lower relative to shoulders)
function headRx(p){return p.kid?37:34}
function headRy(p){return p.kid?38:39}
function ears(p){if(p.alien)return;const rx=headRx(p);c.fillStyle=rad(0,HY,40,p.skin,shade(p.skin,-.15));
  ell(-rx+1,HY+6,6.5,9.5);ell(rx-1,HY+6,6.5,9.5);c.fillStyle=shade(p.skin,-.22);ell(-rx+1,HY+6,3,5.5);ell(rx-1,HY+6,3,5.5);
  if(p.earring){c.fillStyle=p.earring;circ(-rx+1,HY+17,2.4);circ(rx-1,HY+17,2.4)}}
function head(p){const rx=headRx(p),ry=headRy(p);
  c.fillStyle=rad(HX,HY,ry,shade(p.skin,.12),shade(p.skin,-.1));
  c.beginPath();c.moveTo(-rx,HY-4);c.bezierCurveTo(-rx,HY-ry*1.3,rx,HY-ry*1.3,rx,HY-4);
  c.bezierCurveTo(rx,HY+ry*.85,rx*.45,HY+ry,0,HY+ry);c.bezierCurveTo(-rx*.45,HY+ry,-rx,HY+ry*.85,-rx,HY-4);c.fill();
  if(p.freckles){c.fillStyle=rgba('#a0522d',.55);for(const[x,y]of[[-20,-4],[-16,-1],[-23,0],[-18,3],[20,-4],[16,-1],[23,0],[18,3],[-3,-6],[3,-6]])circ(x,HY+12+y,1.1)}
}
// HAIR: back() is drawn before the head, front() after it.
const HAIR={
  none:{back(){},front(){}},
  short:{back(){},front(p){const k=p.hair;c.fillStyle=rad(0,HY-28,40,shade(k,.15),shade(k,-.12));
    c.beginPath();c.moveTo(-35,HY+2);c.bezierCurveTo(-40,HY-52,40,HY-52,35,HY+2);c.quadraticCurveTo(32,HY-16,22,HY-22);
    c.quadraticCurveTo(10,HY-14,4,HY-24);c.quadraticCurveTo(-10,HY-16,-18,HY-24);c.quadraticCurveTo(-30,HY-16,-35,HY+2);c.fill();
    stroke(rgba('#ffffff',.18),1.4,()=>{c.moveTo(-18,HY-38);c.quadraticCurveTo(-4,HY-44,12,HY-40)})}},
  buzz:{back(){},front(p){c.fillStyle=rgba(p.hair,.85);c.beginPath();c.moveTo(-34,HY-4);c.bezierCurveTo(-36,HY-50,36,HY-50,34,HY-4);c.quadraticCurveTo(28,HY-26,0,HY-28);c.quadraticCurveTo(-28,HY-26,-34,HY-4);c.fill()}},
  long:{back(p){const k=p.hair;c.fillStyle=lin(0,HY-40,0,HY+70,shade(k,.05),shade(k,-.2));
    c.beginPath();c.moveTo(-38,HY-10);c.bezierCurveTo(-46,HY-56,46,HY-56,38,HY-10);c.bezierCurveTo(44,HY+30,46,HY+58,40,HY+72);
    c.quadraticCurveTo(24,HY+64,22,HY+40);c.lineTo(-22,HY+40);c.quadraticCurveTo(-24,HY+64,-40,HY+72);c.bezierCurveTo(-46,HY+58,-44,HY+30,-38,HY-10);c.fill()},
    front(p){const k=p.hair;c.fillStyle=rad(0,HY-28,42,shade(k,.18),shade(k,-.1));
    c.beginPath();c.moveTo(-37,HY+16);c.bezierCurveTo(-42,HY-56,40,HY-58,37,HY+14);c.quadraticCurveTo(30,HY-18,8,HY-26);
    c.quadraticCurveTo(-14,HY-10,-30,HY-6);c.quadraticCurveTo(-35,HY+4,-37,HY+16);c.fill();
    stroke(rgba('#ffffff',.22),1.4,()=>{c.moveTo(-20,HY-36);c.quadraticCurveTo(0,HY-46,20,HY-34)})}},
  ponytail:{back(p,t){const k=p.hair,sw=Math.sin((t||0)*2.2)*4;c.fillStyle=lin(0,HY-30,0,HY+50,shade(k,.05),shade(k,-.2));
    c.beginPath();c.moveTo(24,HY-30);c.quadraticCurveTo(58+sw,HY-10,48+sw,HY+40);c.quadraticCurveTo(44+sw,HY+54,36+sw,HY+50);c.quadraticCurveTo(46+sw,HY+10,20,HY-18);c.fill();
    c.fillStyle=shade(k,-.3);circ(26,HY-26,5)},
    front(p){HAIR.short.front(p);const k=p.hair;c.fillStyle=shade(k,.05);c.beginPath();c.moveTo(-35,HY+2);c.quadraticCurveTo(-36,HY-30,-10,HY-36);c.quadraticCurveTo(-26,HY-18,-28,HY+4);c.fill()}},
  bun:{back(p){const k=p.hair;c.fillStyle=rad(0,HY-50,16,shade(k,.2),shade(k,-.1));circ(0,HY-48,15);
    stroke(rgba('#000000',.12),1,()=>{c.arc(0,HY-48,9,.5,2.6);c.moveTo(-8,HY-52);c.quadraticCurveTo(0,HY-58,8,HY-52)})},
    front(p){const k=p.hair;c.fillStyle=rad(0,HY-28,40,shade(k,.2),shade(k,-.08));
    c.beginPath();c.moveTo(-36,HY+4);c.bezierCurveTo(-40,HY-50,40,HY-50,36,HY+4);c.quadraticCurveTo(30,HY-22,0,HY-26);c.quadraticCurveTo(-30,HY-22,-36,HY+4);c.fill();
    for(let i=0;i<7;i++){const a=Math.PI*(1.05+i*.9/6);c.fillStyle=shade(k,i%2?.12:0);circ(Math.cos(a)*33,HY-4+Math.sin(a)*30,7)}}},
  curly:{back(p){const k=p.hair;for(let i=0;i<16;i++){const a=i/16*TAU;c.fillStyle=shade(k,(i%3)*.06-.05);circ(Math.cos(a)*38,HY-10+Math.sin(a)*40,15)}},
    front(p){const k=p.hair;for(let i=0;i<9;i++){const a=Math.PI*(1.0+i/8);c.fillStyle=shade(k,(i%2)*.1);circ(Math.cos(a)*30,HY-12+Math.sin(a)*30,11)}
    c.fillStyle=rgba('#ffffff',.12);circ(-12,HY-44,5);circ(10,HY-46,4)}},
  spiky:{back(){},front(p){const k=p.hair;c.fillStyle=rad(0,HY-30,42,shade(k,.18),shade(k,-.12));c.beginPath();c.moveTo(-36,HY);
    const pts=[[-38,-30],[-30,-34],[-30,-56],[-16,-44],[-8,-64],[2,-46],[16,-62],[18,-42],[34,-50],[30,-30],[40,-20],[36,0]];
    for(const[x,y]of pts)c.lineTo(x,HY+y);c.quadraticCurveTo(28,HY-18,10,HY-20);c.lineTo(4,HY-12);c.lineTo(-4,HY-20);c.quadraticCurveTo(-28,HY-18,-36,HY);c.fill()}},
  tufts:{back(){},front(p){const k=p.hair;
    for(const sd of[-1,1])for(const[x,y,r]of[[33,-6,8],[37,2,7],[31,8,6.5],[36,-14,6],[29,-12,5]]){c.fillStyle=shade(k,(x+y)%3?.0:-.1);circ(sd*x,HY+y,r)}
    c.fillStyle='rgba(255,255,255,.22)';ell(-8,HY-30,12,5,-.3)}}
};
// HATS: drawn last (after the face).
const HEADWEAR={
  trucker(p){const k=p.hatCol||'#d23a2e';
    c.fillStyle=lin(0,HY-56,0,HY-20,shade(k,.15),shade(k,-.15));c.beginPath();c.moveTo(-37,HY-18);c.bezierCurveTo(-40,HY-66,40,HY-66,37,HY-18);c.closePath();c.fill();
    c.fillStyle='#f6f2ea';c.beginPath();c.moveTo(-20,HY-20);c.bezierCurveTo(-22,HY-58,22,HY-58,20,HY-20);c.closePath();c.fill();
    c.fillStyle=k;c.beginPath();c.arc(0,HY-38,9,0,TAU);c.fill();c.fillStyle='#f6c64a';c.beginPath();c.moveTo(-5,HY-42);c.lineTo(5,HY-42);c.lineTo(0,HY-31);c.closePath();c.fill();
    c.fillStyle='#c0392b';circ(-1.5,HY-39,1.2);circ(1.8,HY-37,1);
    c.fillStyle=lin(0,HY-22,0,HY-10,shade(k,-.05),shade(k,-.35));c.beginPath();c.ellipse(0,HY-19,40,10,0,0,Math.PI);c.fill();
    c.fillStyle='rgba(0,0,0,.18)';ell(0,HY-14,30,3)},
  cap(p){const k=p.hatCol||'#2f6fd6';c.fillStyle=lin(0,HY-56,0,HY-18,shade(k,.15),shade(k,-.15));
    c.beginPath();c.moveTo(-37,HY-18);c.bezierCurveTo(-40,HY-66,40,HY-66,37,HY-18);c.closePath();c.fill();
    stroke(shade(k,-.3),1.2,()=>{c.moveTo(0,HY-60);c.lineTo(0,HY-20);c.moveTo(-18,HY-56);c.quadraticCurveTo(-14,HY-38,-14,HY-20);c.moveTo(18,HY-56);c.quadraticCurveTo(14,HY-38,14,HY-20)});
    c.fillStyle=shade(k,-.2);circ(0,HY-61,3.4);
    c.fillStyle=lin(0,HY-22,0,HY-8,shade(k,-.05),shade(k,-.35));c.beginPath();c.ellipse(-6,HY-19,38,11,-.08,0,Math.PI);c.fill()},
  ranger(p){const k='#a8814e';c.fillStyle=lin(0,HY-26,0,HY-12,shade(k,.05),shade(k,-.25));ell(0,HY-20,62,12);
    c.fillStyle=lin(0,HY-76,0,HY-24,shade(k,.18),shade(k,-.05));c.beginPath();c.moveTo(-30,HY-24);c.lineTo(-22,HY-62);c.quadraticCurveTo(0,HY-82,22,HY-62);c.lineTo(30,HY-24);c.closePath();c.fill();
    stroke(shade(k,-.3),1.6,()=>{c.moveTo(-9,HY-66);c.lineTo(-8,HY-56);c.moveTo(9,HY-66);c.lineTo(8,HY-56);c.moveTo(0,HY-72);c.lineTo(0,HY-60)});
    c.fillStyle='#5b3d22';c.fillRect(-30,HY-34,60,8);c.fillStyle='#e6c25a';rr(-5,HY-34,10,8,2);
    c.fillStyle='rgba(255,255,255,.14)';ell(-30,HY-23,20,3)},
  beanie(p,t){const k=p.hatCol||'#f07a2a';c.fillStyle=lin(0,HY-70,0,HY-20,shade(k,.15),shade(k,-.12));
    c.beginPath();c.moveTo(-38,HY-20);c.bezierCurveTo(-42,HY-76,42,HY-76,38,HY-20);c.closePath();c.fill();
    stroke(shade(k,-.2),1.4,()=>{for(let x=-28;x<=28;x+=8){c.moveTo(x,HY-30);c.quadraticCurveTo(x*.8,HY-50,x*.5,HY-64)}});
    c.fillStyle=lin(0,HY-36,0,HY-14,shade(k,.05),shade(k,-.25));rr(-40,HY-36,80,18,8);
    stroke(shade(k,-.32),1,()=>{for(let x=-36;x<=36;x+=5){c.moveTo(x,HY-33);c.lineTo(x,HY-21)}});
    c.fillStyle='#f6f2ea';const b=Math.sin((t||0)*3)*1.2;for(let i=0;i<9;i++){const a=i/9*TAU;circ(Math.cos(a)*7,HY-76+b+Math.sin(a)*6,6)}circ(0,HY-76+b,8)},
  goggles(p){HEADWEAR.beanie(p,p._t);c.fillStyle='#2b2b33';rr(-34,HY-50,68,6,3);
    c.fillStyle='#2b2b33';rr(-30,HY-62,60,22,10);c.fillStyle=lin(-26,HY-60,26,HY-42,'#ffd36b','#c056e0','#ff7a4a');rr(-27,HY-59,54,16,8);
    c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(-20,HY-58);c.lineTo(-12,HY-58);c.lineTo(-18,HY-44);c.lineTo(-24,HY-44);c.fill()},
  hardhat(p){const k='#f5c518';c.fillStyle=lin(0,HY-26,0,HY-12,shade(k,0),shade(k,-.3));ell(0,HY-20,48,10);
    c.fillStyle=rad(0,HY-46,40,shade(k,.35),shade(k,-.12));c.beginPath();c.moveTo(-38,HY-22);c.bezierCurveTo(-40,HY-78,40,HY-78,38,HY-22);c.closePath();c.fill();
    c.fillStyle=shade(k,-.12);rr(-6,HY-66,12,46,5);c.fillStyle='rgba(255,255,255,.35)';ell(-18,HY-50,6,12,.4);
    c.fillStyle='#2a2a2a';rr(-13,HY-40,26,10,3);c.fillStyle='#f5c518';c.font='bold 8px system-ui,sans-serif';c.textAlign='center';c.fillText('LOU',0,HY-32)},
  cowboy(p){const k=p.hatCol||'#8a5a32';
    c.fillStyle=lin(0,HY-30,0,HY-10,shade(k,.05),shade(k,-.3));c.beginPath();c.moveTo(-66,HY-36);c.quadraticCurveTo(-56,HY-14,0,HY-14);c.quadraticCurveTo(56,HY-14,66,HY-36);c.quadraticCurveTo(50,HY-22,0,HY-24);c.quadraticCurveTo(-50,HY-22,-66,HY-36);c.fill();
    c.fillStyle=lin(0,HY-80,0,HY-22,shade(k,.2),shade(k,-.05));c.beginPath();c.moveTo(-30,HY-24);c.quadraticCurveTo(-34,HY-70,-18,HY-76);c.quadraticCurveTo(0,HY-66,18,HY-76);c.quadraticCurveTo(34,HY-70,30,HY-24);c.closePath();c.fill();
    c.fillStyle='#3a2414';c.fillRect(-31,HY-36,62,8);c.fillStyle='#d8d8de';circ(0,HY-32,3.4);
    c.fillStyle='rgba(255,255,255,.12)';ell(-16,HY-58,5,12,.2)},
  visor(p){const k=p.hatCol||'#1f3a6e';c.fillStyle=k;rr(-37,HY-34,74,12,6);c.fillStyle='#f1c84b';c.fillRect(-37,HY-30,74,2);
    c.fillStyle=lin(0,HY-26,0,HY-10,shade(k,-.05),shade(k,-.35));c.beginPath();c.ellipse(0,HY-23,42,12,0,0,Math.PI);c.fill()},
  phones(p){const k='#2c2c34';stroke(k,5,()=>{c.moveTo(-36,HY-4);c.bezierCurveTo(-44,HY-64,44,HY-64,36,HY-4)});
    stroke('#ff5fa2',2,()=>{c.moveTo(-34,HY-20);c.bezierCurveTo(-38,HY-58,38,HY-58,34,HY-20)});
    for(const s of[-1,1]){c.fillStyle=lin(0,HY-10,0,HY+20,'#45454f',k);rr(s>0?32:-44,HY-10,12,26,6);c.fillStyle='#ff5fa2';rr(s>0?40:-46,HY-6,6,18,3)}},
  antenna(p,t){const w=Math.sin((t||0)*3)*.15;c.save();c.translate(0,HY-36);for(const s of[-1,1]){c.save();c.rotate(s*.35+w);stroke('#5fb85a',3,()=>{c.moveTo(0,0);c.quadraticCurveTo(s*4,-20,0,-34)});
    c.fillStyle='#ffe066';circ(0,-36,5.4);c.fillStyle='rgba(255,224,102,.3)';circ(0,-36,10);c.restore()}c.restore()}
};
function glasses(p){if(!p.glasses)return;const ey=HY+2;
  if(p.glasses==='round'){stroke('#3a3a40',2,()=>{c.arc(-13,ey,10,0,TAU);c.moveTo(-3,ey);c.lineTo(3,ey);c.moveTo(23,ey);c.arc(13,ey,10,0,TAU);c.moveTo(-23,ey-2);c.lineTo(-33,ey-4);c.moveTo(23,ey-2);c.lineTo(33,ey-4)});
    c.fillStyle='rgba(255,255,255,.18)';circ(-16,ey-3,4);circ(10,ey-3,4)}
  else if(p.glasses==='cat'){c.fillStyle='rgba(255,255,255,.14)';for(const s of[-1,1]){c.beginPath();c.moveTo(s*3,ey-4);c.lineTo(s*24,ey-9);c.quadraticCurveTo(s*26,ey+8,s*13,ey+8);c.quadraticCurveTo(s*3,ey+7,s*3,ey-4);c.fill()}
    stroke('#7a2a5a',2.4,()=>{for(const s of[-1,1]){c.moveTo(s*3,ey-4);c.lineTo(s*26,ey-11);c.quadraticCurveTo(s*26,ey+8,s*13,ey+8);c.quadraticCurveTo(s*3,ey+7,s*3,ey-4)}c.moveTo(-3,ey-3);c.lineTo(3,ey-3)});
    c.fillStyle='#e8d48a';circ(-24,ey-10,1.6);circ(24,ey-10,1.6)}}
function facialHair(p){const k=p.beardCol||p.hair;
  if(p.beard){c.fillStyle=rad(0,HY+24,40,shade(k,.12),shade(k,-.12));c.beginPath();c.moveTo(-34,HY);c.quadraticCurveTo(-36,HY+40,0,HY+48);c.quadraticCurveTo(36,HY+40,34,HY);
    c.quadraticCurveTo(28,HY+18,14,HY+18);c.quadraticCurveTo(0,HY+12,-14,HY+18);c.quadraticCurveTo(-28,HY+18,-34,HY);c.fill();
    stroke(rgba('#000000',.15),1,()=>{for(let i=-3;i<=3;i++){c.moveTo(i*8,HY+30);c.lineTo(i*8+1,HY+40)}})}
  if(p.mustache){c.fillStyle=shade(k,.05);c.beginPath();c.moveTo(0,HY+14);c.quadraticCurveTo(-10,HY+10,-18,HY+16);c.quadraticCurveTo(-24,HY+18,-26,HY+12);c.quadraticCurveTo(-22,HY+24,-10,HY+21);c.quadraticCurveTo(-3,HY+20,0,HY+18);
    c.quadraticCurveTo(3,HY+20,10,HY+21);c.quadraticCurveTo(22,HY+24,26,HY+12);c.quadraticCurveTo(24,HY+18,18,HY+16);c.quadraticCurveTo(10,HY+10,0,HY+14);c.fill()}}
// mouth goes on top of a beard, so it is drawn after facialHair
function face(p,mood,blink,t){
  const ex=p.alien?15:13, ey=HY+2, es=p.eyeScale||1, dark=p.eyeCol||'#2a1d18', bc=p.browCol||shade(p.hair||'#5a3a22',-.25);
  // blush
  const bl=mood==='thrilled'?.5:mood==='happy'?.32:mood==='upset'?0:.18;
  if(bl){c.fillStyle=rgba('#ff6f7d',bl);ell(-21,HY+16,7,4.4);ell(21,HY+16,7,4.4)}
  if(mood==='upset'){c.save();c.globalAlpha=.25;c.fillStyle=lin(0,HY-36,0,HY+10,'#ff3b2a','rgba(255,59,42,0)');ell(0,HY-12,32,26);c.restore()}
  // eyes
  if(mood==='thrilled'){stroke(dark,3,()=>{for(const s of[-1,1]){c.moveTo(s*ex-6,ey+2);c.quadraticCurveTo(s*ex,ey-8,s*ex+6,ey+2)}})}
  else if(blink){stroke(dark,2.6,()=>{for(const s of[-1,1]){c.moveTo(s*ex-5,ey);c.quadraticCurveTo(s*ex,ey+3,s*ex+5,ey)}})}
  else{
    if(p.alien){for(const s of[-1,1]){c.fillStyle='#14141a';ell(s*ex,ey,7*es*.8,9*es*.8,s*.25);c.fillStyle='#fff';circ(s*ex+2,ey-4,2.6);circ(s*ex-2,ey+3,1.2)}}
    else for(const s of[-1,1]){c.fillStyle=dark;ell(s*ex,ey,4.2*es,5.4*es);c.fillStyle='#fff';circ(s*ex+1.4,ey-2,1.5*es);c.fillStyle='rgba(255,255,255,.5)';circ(s*ex-1.2,ey+2,.7)}
    if(mood==='meh'){c.fillStyle=shade(p.skin,-.02);for(const s of[-1,1]){c.fillRect(s*ex-7,ey-9,14,8)}stroke(dark,2,()=>{for(const s of[-1,1]){c.moveTo(s*ex-6,ey-1);c.lineTo(s*ex+6,ey-1)}})}
  }
  // brows
  if(!p.alien){const by=ey-12;
    stroke(bc,p.bushy?4.4:2.8,()=>{for(const s of[-1,1]){const x=s*ex;
      if(mood==='upset'){c.moveTo(x-s*6,by+3);c.lineTo(x+s*6,by-4)}
      else if(mood==='meh'){c.moveTo(x-6,by+2);c.lineTo(x+6,by+2-s*1)}
      else if(mood==='thrilled'||mood==='happy'){c.moveTo(x-6,by-1);c.quadraticCurveTo(x,by-6,x+6,by-1)}
      else{c.moveTo(x-6,by);c.quadraticCurveTo(x,by-3,x+6,by)}}})}
  // nose
  if(!p.alien){c.fillStyle=shade(p.skin,-.16);ell(0,HY+10,4.6,3.6);c.fillStyle='rgba(255,255,255,.3)';circ(-1.4,HY+8.6,1.3)}
  facialHair(p);
  // mouth
  const my=HY+24-(p.beard?2:0), mc='#5a2626';
  if(mood==='thrilled'){c.fillStyle=mc;c.beginPath();c.moveTo(-12,my-3);c.quadraticCurveTo(0,my-5,12,my-3);c.quadraticCurveTo(10,my+12,0,my+12);c.quadraticCurveTo(-10,my+12,-12,my-3);c.fill();
    c.fillStyle='#fff';c.beginPath();c.moveTo(-10,my-3);c.quadraticCurveTo(0,my-5,10,my-3);c.lineTo(9,my);c.quadraticCurveTo(0,my-1,-9,my);c.fill();
    c.fillStyle='#ff7c86';ell(0,my+8,6,3.4);if(p.kid){c.fillStyle=mc;c.fillRect(2,my-4,3.4,4)}}
  else if(mood==='happy'){c.fillStyle=mc;c.beginPath();c.moveTo(-9,my-2);c.quadraticCurveTo(0,my-1,9,my-2);c.quadraticCurveTo(7,my+7,0,my+7);c.quadraticCurveTo(-7,my+7,-9,my-2);c.fill();
    c.fillStyle='#ff7c86';ell(0,my+4.6,4,2)}
  else if(mood==='meh')stroke(mc,2.4,()=>{c.moveTo(-8,my+1);c.quadraticCurveTo(-3,my-1,1,my+1);c.quadraticCurveTo(5,my+3,8,my)})
  else if(mood==='upset'){c.fillStyle=mc;c.beginPath();c.moveTo(-10,my+5);c.quadraticCurveTo(0,my-6,10,my+5);c.quadraticCurveTo(0,my+1,-10,my+5);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(-7,my+1.6);c.quadraticCurveTo(0,my-3.6,7,my+1.6);c.quadraticCurveTo(0,my-.4,-7,my+1.6);c.fill()}
  else stroke(mc,2.4,()=>{c.moveTo(-7,my);c.quadraticCurveTo(0,my+5,7,my)});
}
function fx(p,mood,t){ // effects drawn above everything
  t=t||0;
  if(mood==='thrilled'){for(let i=0;i<4;i++){const ph=(t*1.3+i*.25)%1,a=i*1.7+1,r=52+ph*18;const x=Math.cos(a)*r,y=HY-10+Math.sin(a)*r*.8,s=(1-ph)*6+2;
    c.fillStyle=i%2?'rgba(255,214,90,'+(1-ph)+')':'rgba(255,255,255,'+(1-ph)+')';c.beginPath();c.moveTo(x,y-s);c.quadraticCurveTo(x,y,x+s,y);c.quadraticCurveTo(x,y,x,y+s);c.quadraticCurveTo(x,y,x-s,y);c.quadraticCurveTo(x,y,x,y-s);c.fill()}}
  if(mood==='upset'){for(let i=0;i<3;i++){const ph=(t*.9+i/3)%1;const x=(i-1)*22+Math.sin(ph*6+i)*4,y=HY-58-ph*34;c.fillStyle='rgba(150,150,162,'+(.7*(1-ph))+')';circ(x,y,5+ph*8);circ(x+5,y+3,4+ph*6)}}
  if(mood==='meh'){const ph=(t*.6)%1;c.fillStyle='rgba(120,190,255,'+(.9-ph*.5)+')';const x=30,y=HY-18+ph*10;c.beginPath();c.moveTo(x,y-7);c.quadraticCurveTo(x+5,y,x,y+3);c.quadraticCurveTo(x-5,y,x,y-7);c.fill()}
}

/* ---------- the cast ---------- */
// Each entry: look (passed to the drawing code) + info the game can use.
// patience: 0..1 how long they'll wait (1 = forever). tip: how generous (1 = normal).
const CAST=[
  {id:'hank', name:'Trucker Hank', blurb:'Hauling freight across I-80. Wants it big and meaty.', tip:1.2, patience:.5,
   look:{skin:'#e9b48e',hair:'#6b4426',beard:true,shirt:'#c8392f',outfit:'flannel',collar:'collar',collarCol:'#b0322a',hat:'trucker',hatCol:'#2d5aa8',hairStyle:'short',bushy:true}},
  {id:'rosa', name:'Grandma Rosa', blurb:'Knows exactly how pizza used to taste. Very particular.', tip:1.4, patience:.9,
   look:{skin:'#c98e64',hair:'#c9c5cf',hairStyle:'bun',glasses:'cat',shirt:'#f2ece4',outfit:'cardigan',cardi:'#9b86c9',collar:'tee',extra:['pearls'],earring:'#f6f0e6'}},
  {id:'dee', name:'Dee', blurb:'Ordering for the whole study group. In a hurry.', tip:.8, patience:.3,
   look:{skin:'#8d5a3b',hair:'#1e1612',hairStyle:'curly',shirt:'#2fa3a0',collar:'hoodie',hat:'phones'}},
  {id:'ruth', name:'Ranger Ruth', blurb:'Just off a 12-mile trail. Starving.', tip:1.1, patience:.6,
   look:{skin:'#f1c7a3',hair:'#b5532a',hairStyle:'ponytail',shirt:'#b9a274',outfit:'ranger',collar:'collar',hat:'ranger',freckles:true}},
  {id:'lou', name:'Big Lou', blurb:'Feeding a work crew. Orders in bulk, tips in bulk.', tip:1.5, patience:.5,
   look:{skin:'#6b4429',hair:'#1c1410',hairStyle:'buzz',mustache:true,shirt:'#7d8590',outfit:'hivis',collar:'tee',hat:'hardhat',wide:true,bushy:true}},
  {id:'ozzie', name:'Professor Ozzie', blurb:'Will tell you the history of mozzarella. At length.', tip:1, patience:1,
   look:{skin:'#f3d2b5',hair:'#eeeeee',hairStyle:'tufts',glasses:'round',mustache:true,beardCol:'#f4f4f4',browCol:'#d8d8d8',shirt:'#e9e4d8',outfit:'tweed',jacket:'#8a6a48',collar:'collar',collarCol:'#ffffff',extra:['bowtie'],bushy:true}},
  {id:'skye', name:'Skye', blurb:'Fresh off the slopes. Pineapple, no question.', tip:.9, patience:.4,
   look:{skin:'#f0c09a',hair:'#f2cd6a',hairStyle:'long',shirt:'#7b4fd0',outfit:'puffy',collar:'turtle',hat:'goggles',hatCol:'#1fb6a8'}},
  {id:'mabel', name:'Mabel', blurb:'Runs cattle up the canyon. Likes it simple and hot.', tip:1.1, patience:.7,
   look:{skin:'#d9a27a',hair:'#8a6a52',hairStyle:'long',shirt:'#5b84b8',outfit:'denim',collar:'collar',collarCol:'#4d74a6',extra:['bandana'],hat:'cowboy'}},
  {id:'brenda', name:'Coach Brenda', blurb:'Team just won. Needs six pizzas, like, now.', tip:1.3, patience:.35,
   look:{skin:'#a8714a',hair:'#2a1a12',hairStyle:'short',shirt:'#203f7a',outfit:'polo',collar:'collar',collarCol:'#2a4d8f',extra:['whistle'],hat:'visor',hatCol:'#203f7a',earring:'#f1c84b'}},
  {id:'tommy', name:'Tommy', blurb:'Spending his own allowance. Extra cheese, please.', tip:.6, patience:.45,
   look:{skin:'#f5cfae',hair:'#d0612a',hairStyle:'spiky',shirt:'#e8483a',outfit:'stripes',stripe:'#ffd84a',collar:'tee',hat:'cap',hatCol:'#2f6fd6',kid:true,freckles:true}},
  {id:'kai', name:'Nurse Kai', blurb:'Coming off a night shift. Just wants something warm.', tip:1, patience:.8,
   look:{skin:'#e3b089',hair:'#22201f',hairStyle:'short',shirt:'#5fb3b0',outfit:'scrubs',collar:'vneck'}},
  {id:'glorp', name:'Glorp', blurb:'From very far away. Orders strange things. Pays in odd coins.', tip:2, patience:.7, rare:true,
   look:{skin:'#8fdc6a',hair:'#5fb85a',hairStyle:'none',shirt:'#b8bfcc',outfit:'silver',collar:'turtle',hat:'antenna',alien:true,eyeScale:1.6,browCol:'#5fb85a'}}
];
const BY_ID={};for(const x of CAST)BY_ID[x.id]=x;

function customer(ctx,id,x,y,o){
  o=o||{};const who=BY_ID[id];if(!who)return;const p=who.look,t=o.t||0,mood=o.mood||'neutral',s=o.scale||1;
  const seed=hash(id);
  // idle life: breathing + a blink every ~3-5 s (each customer on their own rhythm)
  const breathe=Math.sin(t*1.8+seed)*1.2, period=3.2+(seed%17)/10, blink=o.blink!=null?o.blink:(((t+seed*.37)%period)<.13);
  const bounce=mood==='thrilled'?-Math.abs(Math.sin(t*6))*5:0, shake=mood==='upset'?Math.sin(t*28)*.8:0;
  c=ctx;c.save();c.translate(x,y);c.scale(s*(o.face||1),s);
  // soft shadow under the bust (sits on the counter's back wall)
  p._t=t;
  c.save();c.translate(0,0);torso(p);c.restore();
  c.save();c.translate(shake,breathe*.6+bounce);
  if(p.kid)c.translate(0,14);
  const tilt=mood==='meh'?-.06:mood==='happy'?.03:0;c.translate(0,HY);c.rotate(tilt);c.translate(0,-HY);
  (HAIR[p.hairStyle]||HAIR.none).back(p,t);
  ears(p);head(p);
  face(p,mood,blink,t);
  (HAIR[p.hairStyle]||HAIR.none).front(p,t);
  glasses(p);
  if(p.hat)HEADWEAR[p.hat](p,t);
  fx(p,mood,t);
  c.restore();
  c.restore();c=null;
}

/* ---------- Benji, shop mascot (front view, sitting) ----------
 * Same shapes as the menu's Benji (index.html benji()), plus a little chef hat and a red bandana. */
let BJP=null;const BJP_SRC=(()=>{const P=s=>s;return{
  tail:P('M17 -16 Q30 -26 27 -46'),
  body:P('M0 -60 C14 -60 24 -46 23 -28 C22 -10 16 0 0 0 C-16 0 -22 -10 -23 -28 C-24 -46 -14 -60 0 -60Z'),
  chest:P('M-2 -58 C8 -58 11 -48 9 -38 C7 -30 3 -27 -2 -27 C-7 -27 -11 -30 -13 -38 C-15 -48 -12 -58 -2 -58Z'),
  earL:P('M-19 -82 L-20 -88 Q-18 -104 -12 -108 Q-6 -102 -5 -92 L-6 -82Z'),
  earLfold:P('M-12 -108 Q-20 -106 -25 -99 Q-18 -98 -12 -102Z'),
  earLin:P('M-15 -95 Q-13 -101 -11 -103 Q-9 -99 -9 -95Z'),
  earR:P('M3 -82 L2 -93 Q8 -110 15 -116 Q21 -104 20 -90 L18 -82Z'),
  earRin:P('M7 -93 Q11 -104 14.5 -109 Q17 -100 16 -92Z'),
  brow:P('M-12 -92 Q-6 -100 0 -93 Q4 -99 9 -92 Q0 -88 -12 -92Z'),
  jaw:P('M-13 -68 Q-14 -58 -2 -57 Q10 -58 9 -68 Q-2 -63 -13 -68Z'),
  nose:P('M-6.8 -73.5 Q-2 -76.5 2.8 -73.5 Q2.8 -69.5 -2 -68 Q-6.8 -69.5 -6.8 -73.5Z'),
  lip:P('M-8 -66 Q-2 -61 4 -66 Q-2 -63.5 -8 -66Z'),
  tongue:P('M-5.5 -65 Q-6.2 -56 -2 -56 Q2.2 -56 1.5 -65Z')
}})();
function benji(ctx,x,y,o){
  if(!BJP){BJP={};for(const k in BJP_SRC)BJP[k]=new Path2D(BJP_SRC[k])}
  o=o||{};const t=o.t||0,mood=o.mood||'idle',s=o.scale||1;
  const W='#e6cfa2',WD='#d2b47e',L='#e9cf9f',LL='#f5e8cc',DK='#2a1a10',IN='#d9a08a',CH='#f3e6c8';
  c=ctx;c.save();c.translate(x,y);c.scale(s*(o.face||1),s);
  const hop=mood==='excited'?-Math.abs(Math.sin(t*7))*8:mood==='happy'?-Math.abs(Math.sin(t*5))*3:0;
  // shadow
  c.fillStyle='rgba(0,0,0,.22)';ell(0,0,26-hop*.6,4);
  c.translate(0,hop);
  // tail: wag speed by mood, down when sad
  const wag=mood==='sad'?.9:Math.sin(t*(mood==='excited'?22:mood==='happy'?14:5))*(mood==='idle'?.18:.4);
  c.save();c.translate(17,-16);c.rotate(wag);c.translate(-17,16);c.strokeStyle=WD;c.lineWidth=9;c.lineCap='round';c.stroke(BJP.tail);c.fillStyle=W;circ(27,-47,5.5);c.restore();
  c.fillStyle=WD;ell(16,-13,13,13);
  c.fillStyle=W;c.fill(BJP.body);rr(-15,-28,10,26,5);rr(1,-28,10,26,5);
  c.fillStyle=CH;c.fill(BJP.chest);ell(-10,-2,7,4);ell(6,-2,7,4);
  stroke(WD,.8,()=>{for(const[a,b]of[[-10,2],[-13,1.6],[-7,1.6],[6,2],[3,1.6],[9,1.6]]){c.moveTo(a,-3);c.lineTo(a,-3+b)}});
  // red bandana
  c.fillStyle=lin(0,-60,0,-34,'#e0453a','#a82a22');c.beginPath();c.moveTo(-16,-56);c.quadraticCurveTo(-2,-50,12,-56);c.lineTo(-2,-34);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.8)';for(const[a,b]of[[-8,-51],[3,-51],[-3,-44],[-2,-39]])circ(a,b,1);
  // head
  const tilt=mood==='sad'?.12:mood==='idle'?Math.sin(t*.8)*.04:0;
  c.save();c.translate(-2,-60);c.rotate(tilt);c.translate(2,60);
  c.translate(-2,-74);c.scale(1.22,1.22);c.translate(2,74);
  c.save();c.translate(-2,-90);c.scale(.82,.82);c.translate(2,92);
  const droop=mood==='sad';
  c.save();if(droop){c.translate(-12,-84);c.rotate(-.5);c.translate(12,84)}
  c.fillStyle=W;c.strokeStyle=W;c.lineWidth=3;c.lineJoin='round';c.fill(BJP.earL);c.stroke(BJP.earL);
  c.fillStyle=WD;c.strokeStyle=WD;c.lineWidth=2;c.fill(BJP.earLfold);c.stroke(BJP.earLfold);c.fillStyle=IN;c.fill(BJP.earLin);c.restore();
  c.save();if(droop){c.translate(10,-84);c.rotate(.55);c.translate(-10,84)}else if(mood==='excited'){c.translate(10,-84);c.rotate(Math.sin(t*9)*.08);c.translate(-10,84)}
  c.fillStyle=W;c.strokeStyle=W;c.lineWidth=3;c.fill(BJP.earR);c.stroke(BJP.earR);c.fillStyle=IN;c.fill(BJP.earRin);c.restore();
  c.restore();
  c.fillStyle=L;ell(-2,-77,18.5,17.5);
  c.fillStyle=LL;c.fill(BJP.brow);
  stroke(LL,2.4,()=>{if(droop){c.moveTo(-15,-85);c.quadraticCurveTo(-11,-86,-7,-84);c.moveTo(2,-84);c.quadraticCurveTo(6,-86,10,-85)}else{c.moveTo(-15,-84);c.quadraticCurveTo(-11,-86.5,-7,-84.5);c.moveTo(2,-84.5);c.quadraticCurveTo(6,-86.5,10,-83.7)}});
  c.fill(BJP.jaw);ell(-2,-70,10,6.5);
  // eyes
  const per=4.1,blink=o.blink!=null?o.blink:((t%per)<.12);
  if(mood==='happy'||mood==='excited')stroke(DK,1.8,()=>{for(const ex of[-9,5]){c.moveTo(ex-3.4,-78);c.quadraticCurveTo(ex,-83,ex+3.4,-78)}});
  else if(blink)stroke(DK,1.6,()=>{for(const ex of[-9,5]){c.moveTo(ex-3,-79);c.quadraticCurveTo(ex,-77.6,ex+3,-79)}});
  else{c.fillStyle=DK;ell(-9,-79,3.1,3.5);ell(5,-79,3.1,3.5);c.fillStyle='#fff';circ(-8,-80.3,1);circ(6,-80.3,1);
    if(droop){c.fillStyle='rgba(255,255,255,.35)';circ(-9.6,-77.6,.8);circ(4.4,-77.6,.8)}}
  c.fillStyle='#121212';const sn=mood==='idle'?Math.sin(t*9)*.3*(Math.sin(t*.9)>.6?1:0):0;c.save();c.translate(0,sn);c.fill(BJP.nose);c.restore();
  c.fillStyle='#fff';c.globalAlpha=.5;ell(-3.4,-73.6,1.4,.8);c.globalAlpha=1;
  stroke('#3a2a20',1.3,()=>{c.moveTo(-2,-68);c.lineTo(-2,-66)});
  if(droop){stroke('#3a2a20',1.2,()=>{c.moveTo(-7,-63);c.quadraticCurveTo(-2,-66,3,-63)})}
  else{c.fillStyle='#3a2a20';c.fill(BJP.lip);
    const pant=mood==='excited'?1.25+Math.sin(t*14)*.12:mood==='happy'?1.1:1+Math.sin(t*2)*.04;
    c.save();c.translate(-2,-65);c.scale(1,pant);c.translate(2,65);c.fillStyle='#e8768a';c.fill(BJP.tongue);stroke('#c9566b',.9,()=>{c.moveTo(-2,-64);c.lineTo(-2,-59)});c.restore()}
  // chef hat, tipped a little
  c.save();c.translate(-3,-92);c.rotate(-.12+(mood==='excited'?Math.sin(t*7)*.06:0));
  c.fillStyle=lin(0,-4,0,4,'#ffffff','#dcdad4');rr(-11,-5,22,8,3);
  c.fillStyle='#ffffff';circ(-7,-10,7);circ(7,-10,7);circ(0,-15,8.5);c.fillStyle='rgba(0,0,0,.07)';circ(6,-8,5);circ(-8,-8,4);
  stroke('rgba(0,0,0,.12)',.7,()=>{c.moveTo(-4,-4);c.lineTo(-4,2);c.moveTo(3,-4);c.lineTo(3,2)});c.restore();
  c.restore();
  // sad: a little tear; excited: little hearts
  if(mood==='sad'){const ph=(t*.7)%1;c.fillStyle='rgba(120,190,255,'+(1-ph)+')';const tx=-14,ty=-82+ph*16;c.beginPath();c.moveTo(tx,ty-4);c.quadraticCurveTo(tx+3,ty,tx,ty+2);c.quadraticCurveTo(tx-3,ty,tx,ty-4);c.fill()}
  if(mood==='excited'||mood==='happy'){const n=mood==='excited'?3:1;for(let i=0;i<n;i++){const ph=(t*.8+i/3)%1,hx=-24+i*22+Math.sin(ph*6+i)*4,hy=-118-ph*26,k=3.4*(1-ph*.4);
    c.fillStyle='rgba(255,95,120,'+(1-ph)+')';c.beginPath();c.moveTo(hx,hy+k);c.bezierCurveTo(hx-k*2,hy-k*.4,hx-k*.8,hy-k*1.8,hx,hy-k*.6);c.bezierCurveTo(hx+k*.8,hy-k*1.8,hx+k*2,hy-k*.4,hx,hy+k);c.fill()}}
  c.restore();c=null;
}

function moodFor(stars){return stars>=5?'thrilled':stars>=4?'happy':stars>=3?'neutral':stars>=2?'meh':'upset'}

root.PizzaArt={
  customer, benji, moodFor,
  CUSTOMERS:CAST.map(({id,name,blurb,tip,patience,rare})=>({id,name,blurb,tip,patience,rare:!!rare})),
  MOODS:['neutral','happy','thrilled','meh','upset'],
  BENJI_MOODS:['idle','happy','sad','excited'],
  shade
};
})(typeof window!=='undefined'?window:globalThis);

'use strict';
var MC_ART_V='6'; // must match MC_V in mancala.html: bump both on every change
/* Mancala art: scenes, carved boards, stones and friends. Everything is drawn in code (no image files). Names start with mc. */
const MC_TAU=Math.PI*2;
function mcRnd(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mcLG(c,x0,y0,x1,y1,st){const g=c.createLinearGradient(x0,y0,x1,y1);for(const s of st)g.addColorStop(s[0],s[1]);return g}
function mcRG(c,x0,y0,r0,x1,y1,r1,st){const g=c.createRadialGradient(x0,y0,r0,x1,y1,r1);for(const s of st)g.addColorStop(s[0],s[1]);return g}
function mcEll(c,x,y,rx,ry,a){c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),a||0,0,MC_TAU)}
function mcCv(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function mcRR(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

/* ---------- landscape helpers ---------- */
function mcRidge(R,n,rough){const h=new Array(n+1).fill(0);h[0]=R();h[n]=R();
  (function sub(a,b,amp){if(b-a<2)return;const m=(a+b)>>1;h[m]=(h[a]+h[b])/2+(R()-.5)*amp;sub(a,m,amp*rough);sub(m,b,amp*rough)})(0,n,1);
  const lo=Math.min(...h),hi=Math.max(...h);return h.map(v=>(v-lo)/((hi-lo)||1))}
function mcRidgePath(c,W,base,amp,hs,bottom){const n=hs.length-1;c.beginPath();c.moveTo(-4,bottom);for(let i=0;i<=n;i++)c.lineTo(-4+i/n*(W+8),base-hs[i]*amp);c.lineTo(W+4,bottom);c.closePath()}
/* faceted peaks; lit = light comes from the right (1) or left (-1) */
function mcPeaks(c,W,base,amp,hs,cols,o){
  const n=hs.length-1,X=i=>-4+i/n*(W+8),Y=i=>base-hs[i]*amp,bot=base+amp*.5,L=o.lit||1;
  c.save();mcRidgePath(c,W,base,amp,hs,bot);c.fillStyle=mcLG(c,0,base-amp,0,base+amp*.15,cols);c.fill();c.clip();
  for(let i=0;i<n;i++){const d=(hs[i+1]-hs[i])*L;if(Math.abs(d)<.015)continue;c.fillStyle=d>0?`rgba(${o.dark||'20,20,60'},${Math.min(.3,d*2)})`:`rgba(${o.light||'255,230,200'},${Math.min(.2,-d*1.2)})`;
    c.beginPath();c.moveTo(X(i),Y(i));c.lineTo(X(i+1),Y(i+1));c.lineTo(X(i+1)-amp*.22*L,bot);c.lineTo(X(i)-amp*.22*L,bot);c.closePath();c.fill()}
  if(o.snow){const R=mcRnd(n*7+3),t=1-o.snowAt;
    for(const pass of [0,1]){c.fillStyle=pass?o.snow:(o.snowSh||'rgba(150,170,220,.8)');c.beginPath();
      for(let i=0;i<=n;i++){const y=Y(i)-1;i?c.lineTo(X(i),y):c.moveTo(X(i),y)}
      for(let i=n;i>=0;i--){const ex=Math.max(0,hs[i]-t),sh=pass?(((hs[Math.min(n,i+1)]-hs[i])*L>0)?.45:1):1.12;c.lineTo(X(i),Y(i)+(ex*amp*(1.05+R()*.9)+(ex>0?R()*amp*.03:0))*sh)}
      c.closePath();c.fill()}}
  c.restore();
  if(o.rim){c.strokeStyle=o.rim;c.lineWidth=1.3;c.beginPath();for(let i=0;i<=n;i++)i?c.lineTo(X(i),Y(i)):c.moveTo(X(i),Y(i));c.stroke()}
}
/* full, layered pine: boughs get lighter toward the sun side; snow = white tops */
function mcPine(c,x,y,h,col,lit,seed,snow){const R=mcRnd(seed||((x*31+h*7)|0)),w=h*.27,T=Math.max(5,Math.round(h/13));
  c.fillStyle='#3a2618';c.fillRect(x-h*.02,y-h*.1,h*.04,h*.12);
  for(let i=T;i>=1;i--){const f=i/T,yy=y-h+h*.92*f,ww=w*Math.pow(f,.85)*(.88+R()*.2),th=h/T*1.75;
    c.fillStyle=col;c.beginPath();c.moveTo(x,yy-th);c.quadraticCurveTo(x+ww*.35,yy-th*.3,x+ww,yy+(R()-.3)*3);
    const k=5;for(let j=1;j<=k;j++){const px=x+ww-2*ww*j/k;c.quadraticCurveTo(px+ww/k,yy-th*.16-R()*2,px,yy+(R()*.16)*th)}
    c.quadraticCurveTo(x-ww*.35,yy-th*.3,x,yy-th);c.fill();
    c.fillStyle=lit;c.globalAlpha*=.75;c.beginPath();c.moveTo(x,yy-th);c.quadraticCurveTo(x+ww*.35,yy-th*.3,x+ww,yy);c.quadraticCurveTo(x+ww*.5,yy-th*.28,x+ww*.16,yy-th*.1);c.closePath();c.fill();c.globalAlpha/=.75;
    if(snow){c.fillStyle=snow;c.beginPath();c.moveTo(x,yy-th);c.quadraticCurveTo(x+ww*.3,yy-th*.36,x+ww*.86,yy-th*.1);c.quadraticCurveTo(x+ww*.4,yy-th*.3,x+ww*.1,yy-th*.34);c.quadraticCurveTo(x-ww*.4,yy-th*.3,x-ww*.82,yy-th*.1);c.quadraticCurveTo(x-ww*.3,yy-th*.36,x,yy-th);c.fill()}}
}
function mcPuff(c,x,y,w,top,bot,R){const n=7+(R()*4|0);for(let i=0;i<n;i++){const t=i/(n-1),cx=x-w/2+t*w,r=w*(.12+R()*.1)*(1-Math.abs(t-.5)*.9),cy=y-r*.35;c.fillStyle=mcLG(c,0,cy-r,0,cy+r,[[0,top],[1,bot]]);mcEll(c,cx,cy,r*1.3,r);c.fill()}}
function mcCloud(w,dpr,top,bot,seed){const h=w*.5,cv=mcCv(w*dpr,h*dpr),c=cv.getContext('2d');c.scale(dpr,dpr);const R=mcRnd(seed);mcPuff(c,w/2,h*.75,w*.66,top,bot,R);mcPuff(c,w/2+w*.05,h*.6,w*.42,top,bot,R);cv.mW=w;cv.mH=h;return cv}
function mcRock(c,x,y,r,base,hi,sh,seed){const R=mcRnd(seed),n=9,p=[];for(let i=0;i<n;i++){const a=i/n*MC_TAU,k=.82+R()*.3;p.push([x+Math.cos(a)*r*k*1.25,y+Math.sin(a)*r*k*.8])}
  c.fillStyle='rgba(0,0,0,.25)';mcEll(c,x+r*.1,y+r*.62,r*1.35,r*.35);c.fill();
  const path=()=>{c.beginPath();p.forEach((q,i)=>{const b=p[(i+1)%n],m=[(q[0]+b[0])/2,(q[1]+b[1])/2];i?c.quadraticCurveTo(q[0],q[1],m[0],m[1]):c.moveTo((p[n-1][0]+q[0])/2,(p[n-1][1]+q[1])/2),i||c.quadraticCurveTo(q[0],q[1],m[0],m[1])});c.closePath()};
  path();c.fillStyle=mcLG(c,x+r*.6,y-r,x-r*.5,y+r,[[0,hi],[.45,base],[1,sh]]);c.fill();c.save();path();c.clip();
  c.fillStyle='rgba(255,255,255,.16)';c.beginPath();c.moveTo(x-r*.5,y-r*.5);c.lineTo(x+r*.3,y-r*1.1);c.lineTo(x+r*1.4,y-r*.4);c.lineTo(x+r*.5,y-r*.05);c.closePath();c.fill();
  c.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<8;i++){mcEll(c,x+(R()-.5)*r*2,y+(R()-.5)*r*1.4,r*.07,r*.05);c.fill()}c.restore()}
function mcBlade(c,x,y,h,lean,w){c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x+lean*.3,y-h*.6,x+lean,y-h);c.quadraticCurveTo(x+lean*.3+w,y-h*.5,x+w,y);c.closePath();c.fill()}
function mcBloom(c,x,y,r,col,mid){for(let i=0;i<6;i++){const a=i/6*MC_TAU;c.fillStyle=col;mcEll(c,x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.5,r*.46,r*.36,a);c.fill()}c.fillStyle=mid;mcEll(c,x,y,r*.34,r*.28);c.fill()}
function mcFrame(c,W,H,col){c.fillStyle=mcLG(c,0,H*.74,0,H,[[0,`rgba(${col},0)`],[1,`rgba(${col},.5)`]]);c.fillRect(0,H*.74,W,H*.26);
  c.fillStyle=mcRG(c,W/2,H*.45,H*.32,W/2,H*.45,H*.78,[[0,`rgba(${col},0)`],[1,`rgba(${col},.42)`]]);c.fillRect(0,0,W,H)}

/* ---------- scenes: draw() paints the still picture once, life() adds movement every frame ---------- */
const MC_SCENES=[
{id:'den',name:'Game Night',need:0,wood:'oak',table:1,
  draw(c,W,H){const R=mcRnd(77),U=Math.min(W,H*.92),ph=H/6.2;
   for(let k=0;k*ph<H+ph;k++){const y0=k*ph-ph*.3,t=R();c.fillStyle=mcLG(c,0,y0,W,y0+ph,[[0,`hsl(22,${38+t*8}%,${17+t*5}%)`],[.5,`hsl(24,${42+t*6}%,${21+t*5}%)`],[1,`hsl(20,${36+t*8}%,${16+t*4}%)`]]);c.fillRect(0,y0,W,ph);
    const f=.006+R()*.005,o=R()*9;for(let i=0;i<ph/1.6;i++){const y=y0+i*1.6+R();c.strokeStyle=R()<.7?`rgba(20,8,2,${.12+R()*.2})`:`rgba(255,200,140,${.04+R()*.07})`;c.lineWidth=.5+R()*1.2;c.beginPath();for(let x=-6;x<=W+8;x+=12){const yy=y+Math.sin(x*f+i*.06+o)*3.2;x<0?c.moveTo(x,yy):c.lineTo(x,yy)}c.stroke()}
    c.fillStyle='rgba(10,4,0,.7)';c.fillRect(0,y0-1,W,2);c.fillStyle='rgba(255,210,160,.1)';c.fillRect(0,y0+1,W,1.2);
    for(const x of [R()*W*.4,W*.55+R()*W*.4]){c.fillStyle='rgba(10,4,0,.5)';c.fillRect(x,y0,1.6,ph);c.fillStyle='rgba(255,210,160,.08)';c.fillRect(x+1.6,y0,1,ph)}}
   // warm lamp light from above
   c.fillStyle=mcRG(c,W*.5,H*.42,0,W*.5,H*.42,Math.max(W,H)*.7,[[0,'rgba(255,190,110,.32)'],[.45,'rgba(255,160,80,.1)'],[1,'rgba(255,150,70,0)']]);c.fillRect(0,0,W,H);
   // a mug of cocoa, a score pad and a pencil
   const mx=W*.955,my=H*.86,mr=U*.06;c.fillStyle='rgba(0,0,0,.4)';mcEll(c,mx+4,my+6,mr*1.1,mr*1.1);c.fill();c.fillStyle='#e9dcc6';c.beginPath();c.ellipse(mx-mr*1.1,my+mr*.2,mr*.38,mr*.24,-.4,0,MC_TAU);c.lineWidth=mr*.16;c.strokeStyle='#cbb898';c.stroke();
   c.fillStyle=mcRG(c,mx-mr*.3,my-mr*.3,0,mx,my,mr,[[0,'#fff6e6'],[1,'#c9b494']]);mcEll(c,mx,my,mr,mr);c.fill();c.fillStyle=mcRG(c,mx,my,0,mx,my,mr*.8,[[0,'#6a3a1e'],[1,'#3a1c0c']]);mcEll(c,mx,my,mr*.8,mr*.8);c.fill();c.fillStyle='rgba(255,240,220,.5)';mcEll(c,mx-mr*.2,my-mr*.2,mr*.3,mr*.12,-.5);c.fill();
   c.save();c.translate(W*.05,H*.86);c.rotate(-.18);const pw=U*.13,pp=U*.17;c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-pw/2+4,-pp/2+5,pw,pp);c.fillStyle='#f4ecd6';c.fillRect(-pw/2,-pp/2,pw,pp);c.fillStyle='#c0392b';c.fillRect(-pw/2,-pp/2,pw,pp*.1);
   c.strokeStyle='rgba(60,90,160,.35)';c.lineWidth=1;for(let i=1;i<7;i++){c.beginPath();c.moveTo(-pw/2,-pp/2+pp*.1+i*pp*.12);c.lineTo(pw/2,-pp/2+pp*.1+i*pp*.12);c.stroke()}
   c.strokeStyle='rgba(40,30,30,.75)';c.lineWidth=1.3;for(let r=0;r<3;r++)for(let i=0;i<(r?5:4);i++){const x=-pw*.38+i*pw*.1+r*pw*.02,y=-pp/2+pp*(.26+r*.24);c.beginPath();c.moveTo(x,y-pp*.07);c.lineTo(x+1,y+pp*.07);c.stroke()}c.restore();
   c.save();c.translate(W*.12,H*.9);c.rotate(-.9);const L=U*.14;c.fillStyle='rgba(0,0,0,.3)';c.fillRect(2,3,L,U*.012);c.fillStyle='#e8a92a';c.fillRect(0,0,L,U*.012);c.fillStyle='#f0c8a0';c.beginPath();c.moveTo(L,0);c.lineTo(L+U*.025,U*.006);c.lineTo(L,U*.012);c.fill();c.fillStyle='#d98ca0';c.fillRect(-U*.016,0,U*.016,U*.012);c.restore();
   mcFrame(c,W,H,'14,6,2');return{mx,my,mr}},
  init(W,H,dpr,I){return{I}},
  life(c,W,H,t,dt,s){const {mx,my,mr}=s.I;for(let i=0;i<4;i++){const q=(t*.2+i/4)%1;c.fillStyle=`rgba(255,250,240,${.14*(1-q)*Math.min(1,q*5)})`;mcEll(c,mx+Math.sin(q*6+i)*mr*.4,my-q*mr*2.2,mr*(.3+q*.5),mr*(.24+q*.4));c.fill()}
   const f=.5+.5*Math.sin(t*1.3)*Math.sin(t*.7+1);c.fillStyle=`rgba(255,170,90,${.02+.025*f})`;c.fillRect(0,0,W,H)}},
 {id:'lake',name:'Mirror Lake',need:0,wood:'walnut',
  draw(c,W,H,dpr){const R=mcRnd(12),U=Math.min(W,H*.92),hy=H*.44,sy=H*.57;
   c.fillStyle=mcLG(c,0,0,0,hy,[[0,'#1c62b4'],[.4,'#4f9fdc'],[.72,'#a9d8ee'],[.9,'#ffe3bd'],[1,'#ffd09a']]);c.fillRect(0,0,W,hy+2);
   const sx=W*.2,su=hy-H*.1;c.fillStyle=mcRG(c,sx,su,0,sx,su,W*.95,[[0,'rgba(255,250,220,.95)'],[.1,'rgba(255,236,180,.6)'],[.45,'rgba(255,220,170,.16)'],[1,'rgba(255,220,170,0)']]);c.fillRect(0,0,W,hy);
   for(let i=0;i<7;i++){const x=R()*W,y=H*(.04+R()*.22),w=U*(.3+R()*.6);c.fillStyle='rgba(255,255,255,.22)';mcEll(c,x,y,w/2,2+R()*5,(R()-.5)*.06);c.fill()}
   mcPeaks(c,W,hy-H*.03,H*.21,mcRidge(mcRnd(41),44,.55),[[0,'#6f8fc4'],[.6,'#8ea9cf'],[1,'#c4cfe0']],{lit:-1,snow:'#fbfdff',snowSh:'#b4c8ea',snowAt:.62,rim:'rgba(255,244,220,.9)',dark:'40,60,120',light:'255,236,200'});
   mcPeaks(c,W,hy,H*.12,mcRidge(mcRnd(77),36,.5),[[0,'#48689c'],[1,'#7f9ab8']],{lit:-1,snow:'#eef5ff',snowSh:'#9db6dc',snowAt:.4,dark:'24,44,90',light:'255,232,190'});
   c.fillStyle=mcLG(c,0,hy-H*.07,0,hy,[[0,'rgba(255,240,214,0)'],[1,'rgba(255,240,214,.55)']]);c.fillRect(0,hy-H*.07,W,H*.07);
   const fr=mcRidge(mcRnd(5),20,.45);
   for(let i=0;i<170;i++){const x=R()*W,e=Math.pow(Math.abs(x/W-.5)*2,1.5),h=H*(.03+R()*.03+e*.05+fr[(x/W*20)|0]*.012);mcPine(c,x,hy+2,h,R()<.5?'#25564f':'#1f4a48','#4d8a66',i+1)}
   // the lake mirrors everything above the shoreline
   const lh=sy-hy+H*.03,tmp=mcCv(W*dpr,lh*dpr),tc=tmp.getContext('2d');tc.translate(0,lh*dpr);tc.scale(1,-1);tc.drawImage(c.canvas,0,(hy-lh*1.5)*dpr,W*dpr,lh*1.5*dpr,0,0,W*dpr,lh*dpr);
   for(let y=0;y<lh;y+=1.5){const a=Math.sin(y*.9)*(.4+y*.035);c.drawImage(tmp,0,y*dpr,W*dpr,1.5*dpr+1,a,hy+y,W,2)}
   c.fillStyle=mcLG(c,0,hy,0,sy,[[0,'rgba(40,120,160,.16)'],[1,'rgba(14,84,120,.62)']]);c.fillRect(0,hy,W,lh);
   c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.4;c.beginPath();c.moveTo(0,hy+1);c.lineTo(W,hy+1);c.stroke();
   // red canoe
   const cx=W*.5,cy=hy+H*.065,k=U*.13;c.fillStyle='rgba(8,50,80,.4)';mcEll(c,cx,cy+k*.16,k*1.02,k*.13);c.fill();
   c.fillStyle=mcLG(c,0,cy-k*.2,0,cy+k*.16,[[0,'#f2603c'],[1,'#a82a1c']]);c.beginPath();c.moveTo(cx-k,cy-k*.24);c.quadraticCurveTo(cx,cy,cx+k,cy-k*.24);c.quadraticCurveTo(cx+k*.8,cy+k*.17,cx,cy+k*.17);c.quadraticCurveTo(cx-k*.8,cy+k*.17,cx-k,cy-k*.24);c.fill();
   c.strokeStyle='#ffe2b0';c.lineWidth=1.6;c.beginPath();c.moveTo(cx-k,cy-k*.24);c.quadraticCurveTo(cx,cy,cx+k,cy-k*.24);c.stroke();
   // near pines frame the sides
   for(const [px,h] of [[.0,.62],[.07,.44],[.13,.3],[.175,.2],[1,.64],[.94,.46],[.885,.32],[.84,.2]])mcPine(c,W*px,sy+H*.012,H*h,'#123f3a','#3f8a54',(px*100|0)+200);
   // shore
   c.beginPath();c.moveTo(-4,H);c.lineTo(-4,sy+H*.006);for(let x=0;x<=W+8;x+=8)c.lineTo(x,sy+Math.sin(x/W*5+1)*H*.006+Math.sin(x*.09)*1.4);c.lineTo(W+4,H);c.closePath();
   c.fillStyle=mcLG(c,0,sy,0,H,[[0,'#9bc65a'],[.12,'#74ab45'],[.5,'#4c8636'],[1,'#23502a']]);c.fill();
   c.strokeStyle='rgba(255,246,200,.6)';c.lineWidth=2;c.beginPath();for(let x=-4;x<=W+8;x+=8){const y=sy+Math.sin(x/W*5+1)*H*.006+Math.sin(x*.09)*1.4;x<0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
   for(let i=0;i<44;i++)mcRock(c,R()*W,sy+H*.004+R()*5,2+R()*5,'#8d97a6','#dfe5ec','#525c6c',i+3);
   for(let i=0;i<1500;i++){const t=Math.sqrt(R()),y=sy+H*.015+t*(H-sy),x=R()*W;c.fillStyle=['#5f9c3c','#86bd50','#3d7631','#a6d066'][(R()*4)|0];c.globalAlpha=.75;mcBlade(c,x,y,5+t*15,(R()-.5)*8,.8+t*1.1)}c.globalAlpha=1;
   for(const [x,y,r] of [[.03,.8,17],[.085,.74,9],[.975,.72,14],[.93,.92,19],[.02,.97,20]])mcRock(c,W*x,H*y,r,'#8a93a3','#e8edf2','#474f60',(x*99|0)+9);
   const fc=[['#ff6f91','#ffe066'],['#ffffff','#ffc93c'],['#9b7bff','#ffe066'],['#ffb03a','#7a3c10'],['#ff5a4a','#ffe066']];
   for(let i=0;i<110;i++){const t=R(),y=sy+H*.03+t*(H-sy-H*.04),x=R()*W,f=fc[(R()*5)|0],r=3+t*5.5;c.strokeStyle='#2f6a2c';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+1,y+r*2);c.stroke();mcBloom(c,x,y,r,f[0],f[1])}
   mcFrame(c,W,H,'6,24,40');return{hy,sy,sx,su}},
  init(W,H,dpr,I){const R=mcRnd(4);return{I,R,cl:[0,1,2].map(i=>({x:R()*W,y:H*(.08+i*.075),v:3+R()*4,s:mcCloud(Math.min(W,H*.92)*(.5+R()*.3),dpr,'rgba(255,255,255,.96)','rgba(190,214,240,.85)',40+i)})),
    gl:Array.from({length:26},()=>({x:R()*W,y:I.hy+4+R()*(I.sy-I.hy),p:R()*6,w:6+R()*22})),
    bf:[0,1,2].map(i=>({p:R()*9,c:['#ffb13b','#7fc4ff','#ff8fb8'][i]})),
    bd:[0,1,2].map(()=>({x:R()*W,y:H*(.14+R()*.14),v:12+R()*10,p:R()*6}))}},
  life(c,W,H,t,dt,s){
   for(const k of s.cl){k.x+=k.v*dt;if(k.x>W+k.s.mW/2)k.x=-k.s.mW/2;c.globalAlpha=.85;c.drawImage(k.s,k.x-k.s.mW/2,k.y-k.s.mH/2,k.s.mW,k.s.mH)}c.globalAlpha=1;
   c.strokeStyle='rgba(30,50,90,.7)';c.lineWidth=1.6;c.lineCap='round';for(const b of s.bd){b.x+=b.v*dt;if(b.x>W+20)b.x=-20;const f=Math.sin(t*7+b.p)*3.5,y=b.y+Math.sin(t*.7+b.p)*6;c.beginPath();c.moveTo(b.x-6,y-f);c.quadraticCurveTo(b.x-3,y-2,b.x,y);c.quadraticCurveTo(b.x+3,y-2,b.x+6,y-f);c.stroke()}
   for(const g of s.gl){const a=.5+.5*Math.sin(t*1.6+g.p);c.fillStyle=`rgba(255,255,255,${a*.42})`;mcEll(c,g.x+Math.sin(t*.5+g.p)*5,g.y,g.w*(.5+a*.5),.9);c.fill()}
   s.bf.forEach((b,i)=>{const q=t*.22+b.p,x=W*(.5+.52*Math.sin(q*1.3+i)),y=H*(.74+.15*Math.sin(q*2.1+i*2)),f=Math.abs(Math.sin(t*9+b.p));c.save();c.translate(x,y);c.rotate(.3*Math.sin(q*3));c.fillStyle=b.c;for(const d of [-1,1]){mcEll(c,d*4.4*f,-2,4.4*f+.5,4.4,d*.5);c.fill();mcEll(c,d*3.4*f,3,3*f+.4,3,d*-.4);c.fill()}c.fillStyle='#3a2620';mcEll(c,0,0,.9,4.4);c.fill();c.restore()})}},
 {id:'desert',name:'Red Rock Sunset',need:3,wood:'walnut',
  draw(c,W,H){const R=mcRnd(8),U=Math.min(W,H*.92),hy=H*.5;
   c.fillStyle=mcLG(c,0,0,0,hy,[[0,'#2a1a5e'],[.28,'#6a2c86'],[.55,'#cf4a78'],[.78,'#ff8552'],[1,'#ffcf6b']]);c.fillRect(0,0,W,hy+2);
   for(let i=0;i<60;i++){c.fillStyle=`rgba(255,255,255,${.25+R()*.6})`;const r=.4+R()*.9;mcEll(c,R()*W,R()*R()*H*.24,r,r);c.fill()}
   const sx=W*.52,sy=hy-H*.1,sr=U*.15;c.fillStyle=mcRG(c,sx,sy,0,sx,sy,W,[[0,'rgba(255,244,180,.9)'],[.14,'rgba(255,200,110,.6)'],[.5,'rgba(255,120,90,.18)'],[1,'rgba(255,100,90,0)']]);c.fillRect(0,0,W,hy);
   c.fillStyle=mcLG(c,0,sy-sr,0,sy+sr,[[0,'#fffbd8'],[1,'#ffc64a']]);mcEll(c,sx,sy,sr,sr);c.fill();
   for(let i=0;i<9;i++){const y=H*(.1+R()*.3),x=R()*W,w=U*(.5+R()*.9);c.fillStyle=mcLG(c,0,y-5,0,y+5,[[0,'rgba(120,40,120,.28)'],[1,'rgba(255,170,130,.6)']]);mcEll(c,x,y,w/2,2+R()*5,(R()-.5)*.05);c.fill()}
   // mesas, far to near
   const mesa=(base,amp,cols,n,seed,rim)=>{const Q=mcRnd(seed);let x=-W*.15;while(x<W*1.1){const w=U*(.2+Q()*.36),h=amp*(.45+Q()*.55),b=base+2,s=w*.1;
      c.beginPath();c.moveTo(x-s*1.8,b);c.lineTo(x-s*.4,b-h*.42);c.lineTo(x,b-h*.46);c.lineTo(x+s*.15,b-h);const st=4;for(let i=1;i<=st;i++)c.lineTo(x+s*.15+(w-s*.3)*i/st,b-h+(Q()-.5)*amp*.05);c.lineTo(x+w,b-h*.46);c.lineTo(x+w+s*.4,b-h*.42);c.lineTo(x+w+s*1.8,b);c.closePath();
      c.fillStyle=mcLG(c,0,b-h,0,b,cols);c.fill();c.save();c.clip();
      for(let i=1;i<7;i++){c.fillStyle=i%2?'rgba(70,10,50,.14)':'rgba(255,190,120,.16)';c.fillRect(x-s*2,b-h+h*i*.14,w+s*4,h*.06)}
      for(let i=0;i<n;i++){const xx=x+Q()*w;c.fillStyle='rgba(60,10,50,.2)';c.beginPath();c.moveTo(xx,b-h);c.lineTo(xx+2+Q()*5,b-h);c.lineTo(xx+Q()*4,b-h*.4);c.closePath();c.fill()}
      c.fillStyle='rgba(50,10,60,.28)';c.fillRect(x-s*2,b-h,w*.22+s*2,h);c.restore();
      c.strokeStyle=rim;c.lineWidth=1.4;c.beginPath();c.moveTo(x+s*.15,b-h);c.lineTo(x+w-s*.15,b-h);c.lineTo(x+w,b-h*.46);c.stroke();x+=w*(1.2+Q()*.9)}};
   mesa(hy,H*.17,[[0,'#b4527e'],[1,'#e58a78']],4,4,'rgba(255,210,150,.6)');mesa(hy+H*.012,H*.21,[[0,'#9a3560'],[1,'#d2605a']],7,19,'rgba(255,190,120,.7)');
   c.fillStyle=mcLG(c,0,hy-H*.06,0,hy+H*.02,[[0,'rgba(255,190,120,0)'],[1,'rgba(255,190,120,.5)']]);c.fillRect(0,hy-H*.06,W,H*.08);
   // sand
   c.beginPath();c.moveTo(-4,H);c.lineTo(-4,hy+H*.012);for(let x=0;x<=W+8;x+=8)c.lineTo(x,hy+H*.01+Math.sin(x/W*4)*H*.007);c.lineTo(W+4,H);c.closePath();c.fillStyle=mcLG(c,0,hy,0,H,[[0,'#f09a5c'],[.16,'#d9683c'],[.55,'#a63f30'],[1,'#541f30']]);c.fill();
   for(let i=0;i<22;i++){const y=hy+H*.02+i*i*H*.00095;c.strokeStyle=i%2?'rgba(255,200,140,.28)':'rgba(90,20,40,.2)';c.lineWidth=1+i*.09;c.beginPath();c.moveTo(-4,y);c.bezierCurveTo(W*.3,y-H*.012,W*.6,y+H*.014,W+4,y-H*.004);c.stroke()}
   // stone arch on the left
   {const bx=-U*.05,by=hy+H*.12,w=U*.56,h=H*.42;const g=mcLG(c,bx,0,bx+w,0,[[0,'#6e2038'],[.5,'#b0402f'],[1,'#f08a4a']]);
    const P=()=>{c.beginPath();c.moveTo(bx,by);c.bezierCurveTo(bx+w*.02,by-h*.6,bx+w*.1,by-h*1.02,bx+w*.46,by-h);c.bezierCurveTo(bx+w*.82,by-h*1.0,bx+w*.92,by-h*.62,bx+w*.9,by-h*.3);c.bezierCurveTo(bx+w*.9,by-h*.14,bx+w*.97,by-h*.06,bx+w,by);c.lineTo(bx+w*.68,by);c.bezierCurveTo(bx+w*.76,by-h*.12,bx+w*.75,by-h*.3,bx+w*.72,by-h*.45);c.bezierCurveTo(bx+w*.66,by-h*.82,bx+w*.4,by-h*.84,bx+w*.34,by-h*.5);c.bezierCurveTo(bx+w*.3,by-h*.3,bx+w*.34,by-h*.1,bx+w*.4,by);c.closePath()};
    c.fillStyle='rgba(60,10,40,.35)';mcEll(c,bx+w*.4,by+3,w*.62,H*.012);c.fill();P();c.fillStyle=g;c.fill();c.save();P();c.clip();
    for(let i=0;i<13;i++){const y=by-h+i*h*.085;c.strokeStyle=i%3?'rgba(70,12,40,.28)':'rgba(255,200,140,.35)';c.lineWidth=i%3?2.2:3;c.beginPath();c.moveTo(bx-4,y+h*.05);c.bezierCurveTo(bx+w*.3,y-h*.05,bx+w*.6,y+h*.05,bx+w+6,y);c.stroke()}c.restore();
    c.strokeStyle='rgba(255,214,150,.9)';c.lineWidth=2;c.beginPath();c.moveTo(bx+w*.46,by-h);c.bezierCurveTo(bx+w*.82,by-h*1.0,bx+w*.92,by-h*.62,bx+w*.9,by-h*.3);c.stroke()}
   // hoodoos on the right
   const hoo=(x,y,h,s)=>{const Q=mcRnd(s);let yy=y;const n=6;c.fillStyle='rgba(60,10,40,.3)';mcEll(c,x,y+2,h*.2,h*.03);c.fill();for(let i=0;i<n;i++){const hh=h/n*(i===n-1?.95:1.15),w=h*(i===n-1?.2:.15-.012*i+Q()*.035);c.fillStyle=mcLG(c,x-w,0,x+w,0,[[0,i%2?'#7c2a3c':'#8e3038'],[.55,i%2?'#cf5a38':'#e07a44'],[1,i%2?'#f09a58':'#ffbf78']]);mcRR(c,x-w,yy-hh,w*2,hh,h*.04);c.fill();yy-=h/n*.98}};
   hoo(W*.93,hy+H*.1,H*.36,3);hoo(W*.87,hy+H*.085,H*.22,8);hoo(W*.985,hy+H*.13,H*.5,5);
   // sage, yucca, prickly pear
   const sage=(x,y,r)=>{c.fillStyle='rgba(60,10,40,.3)';mcEll(c,x,y+2,r*1.2,r*.25);c.fill();for(let i=0;i<46;i++){const a=-Math.PI*R(),l=r*(.5+R()*.6);c.fillStyle=['#5f7f6a','#86a284','#a9bf98','#4a6656'][(R()*4)|0];mcBlade(c,x+(R()-.5)*r*.7,y,-Math.sin(a)*l,Math.cos(a)*l,1.6)}};
   const yucca=(x,y,r)=>{c.fillStyle='rgba(60,10,40,.3)';mcEll(c,x,y+2,r*1.1,r*.22);c.fill();for(let i=0;i<26;i++){const a=Math.PI*(i+.5)/26,l=r*(.85+R()*.3);c.save();c.translate(x,y);c.rotate(a-Math.PI/2);c.fillStyle=i%2?'#4f8a5a':'#79b46c';c.beginPath();c.moveTo(-2.4,0);c.lineTo(0,-l);c.lineTo(2.4,0);c.closePath();c.fill();c.restore()}};
   const pear=(x,y,s)=>{const pad=(px,py,r,a)=>{c.save();c.translate(px,py);c.rotate(a);c.fillStyle=mcLG(c,-r,0,r,0,[[0,'#2f6b48'],[1,'#7cc070']]);mcEll(c,0,-r*1.1,r*.8,r*1.15);c.fill();c.fillStyle='rgba(255,255,230,.8)';for(let i=0;i<9;i++){mcEll(c,(i%3-1)*r*.4,-r*1.1+((i/3|0)-1)*r*.6,.9,.9);c.fill()}c.restore()};
     c.fillStyle='rgba(60,10,40,.3)';mcEll(c,x,y+2,s*1.8,s*.3);c.fill();pad(x-s*.6,y-s*1.4,s*.7,-.6);pad(x+s*.7,y-s*1.3,s*.75,.55);pad(x,y,s,0);pad(x+s*.1,y-s*1.9,s*.62,.1);for(const [a,b] of [[-1.5,-2.6],[1.5,-2.5],[.2,-3.4]]){mcBloom(c,x+a*s,y+b*s,s*.42,'#ff4fa0','#ffe066')}};
   for(let i=0;i<26;i++)sage(R()*W,hy+H*(.02+R()*.06),5+R()*6);
   sage(W*.06,H*.75,20);yucca(W*.975,H*.78,30);pear(W*.027,H*.88,13);sage(W*.94,H*.86,22);yucca(W*.07,H*.99,32);pear(W*.965,H*.99,14);sage(W*.35,H*.98,18);yucca(W*.62,H*1.0,24);
   for(let i=0;i<28;i++)mcRock(c,R()*W,hy+H*(.09+R()*.4),3+R()*7,'#b4533c','#ffb27a','#5e2234',i+70);
   mcFrame(c,W,H,'30,6,36');return{hy,sx,sy}},
  init(W,H,dpr,I){const R=mcRnd(14);return{I,R,st:Array.from({length:16},()=>({x:R()*W,y:R()*H*.17,p:R()*6})),du:Array.from({length:26},()=>({x:R()*W,y:H*(.45+R()*.5),v:5+R()*13,p:R()*6,r:.7+R()*1.3})),tw:{x:-60,w:3}}},
  life(c,W,H,t,dt,s){
   for(const k of s.st){const a=.4+.6*Math.abs(Math.sin(t*1.1+k.p));c.fillStyle=`rgba(255,255,255,${a})`;mcEll(c,k.x,k.y,1.2,1.2);c.fill()}
   const a=t*.3,hx=W*.35+Math.cos(a)*W*.22,hy=H*.2+Math.sin(a)*H*.03;c.strokeStyle='rgba(50,14,50,.85)';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(hx-10,hy-3);c.quadraticCurveTo(hx-4,hy-3,hx,hy);c.quadraticCurveTo(hx+4,hy-3,hx+10,hy-3);c.stroke();
   for(const d of s.du){d.x+=d.v*dt;if(d.x>W+5)d.x=-5;c.fillStyle=`rgba(255,220,160,${.25+.3*Math.sin(t+d.p)**2})`;mcEll(c,d.x,d.y+Math.sin(t*.8+d.p)*6,d.r,d.r);c.fill()}
   const w=s.tw;if(w.w>0)w.w-=dt;else{w.x+=46*dt;if(w.x>W+40){w.x=-40;w.w=9+s.R()*8}const y=H*.9-Math.abs(Math.sin(w.x*.045))*13;c.fillStyle='rgba(60,10,40,.25)';mcEll(c,w.x,H*.93,12,3);c.fill();c.save();c.translate(w.x,y);c.rotate(w.x*.08);c.lineWidth=1.2;for(let i=0;i<9;i++){c.strokeStyle=i%2?'#8a5a34':'#c99458';mcEll(c,0,0,12,4+i%4*2.4,i*.7);c.stroke()}c.restore()}
   const p=.5+.5*Math.sin(t*.7);c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,180,100,${.03+p*.035})`;mcEll(c,s.I.sx,s.I.sy,H*.26,H*.26);c.fill();c.globalCompositeOperation='source-over'}},
 {id:'aurora',name:'Northern Lights',need:8,wood:'birch',
  draw(c,W,H){const R=mcRnd(31),hy=H*.5;
   c.fillStyle=mcLG(c,0,0,0,hy,[[0,'#040a24'],[.5,'#0b2148'],[.85,'#164a68'],[1,'#2a7280']]);c.fillRect(0,0,W,hy+2);
   for(let i=0;i<240;i++){const r=.3+R()*R()*1.3;c.fillStyle=`rgba(${R()<.2?'190,220,255':'255,255,255'},${.25+R()*.7})`;mcEll(c,R()*W,R()*hy*.9,r,r);c.fill()}
   return{hy}},
  /* painted on top of the moving aurora */
  front(c,W,H){const R=mcRnd(32),U=Math.min(W,H*.92),hy=H*.5;
   mcPeaks(c,W,hy-H*.01,H*.17,mcRidge(mcRnd(23),44,.55),[[0,'#2f5580'],[1,'#3f7a94']],{lit:1,snow:'#d8f2fb',snowSh:'#6fa0c8',snowAt:.85,rim:'rgba(170,255,220,.55)',dark:'4,16,50',light:'150,255,210'});
   mcPeaks(c,W,hy+H*.01,H*.08,mcRidge(mcRnd(66),30,.5),[[0,'#244a70'],[1,'#3a6c88']],{lit:1,snow:'#c4e6f4',snowSh:'#5a8cb4',snowAt:.9,dark:'4,16,50',light:'150,255,210'});
   for(let i=0;i<150;i++){const x=R()*W,e=Math.abs(x/W-.5)*2;mcPine(c,x,hy+H*.022,H*(.035+R()*.035+e*e*.05),'#0f3040','#2c6a6a',i+400,i%2?'rgba(214,240,250,.85)':null)}
   c.beginPath();c.moveTo(-4,H);c.lineTo(-4,hy+H*.02);for(let x=0;x<=W+8;x+=8)c.lineTo(x,hy+H*.016+Math.sin(x/W*4+2)*H*.008);c.lineTo(W+4,H);c.closePath();c.fillStyle=mcLG(c,0,hy,0,H,[[0,'#bfe9ee'],[.14,'#8fc4dc'],[.5,'#5d8fc0'],[1,'#2b4a86']]);c.fill();
   for(let i=0;i<14;i++){const y=hy+H*.035+i*i*H*.0024,x=W*(R()*1.2-.1);c.fillStyle=mcLG(c,0,y-10,0,y+14,[[0,'rgba(235,252,255,.6)'],[1,'rgba(120,170,220,0)']]);mcEll(c,x,y+8,U*(.3+R()*.5),8+i*1.2);c.fill()}
   // cabin with warm windows
   {const x=W*.5,y=hy+H*.085,s=U*.24;c.fillStyle=mcRG(c,x,y-s*.2,0,x,y-s*.2,s*1.9,[[0,'rgba(255,190,90,.55)'],[1,'rgba(255,170,80,0)']]);c.fillRect(x-s*2,y-s*2,s*4,s*3.4);
    c.fillStyle='#7a4a5a';c.fillRect(x+s*.2,y-s*1.06,s*.16,s*.4);c.fillStyle='#f2fbff';mcRR(c,x+s*.17,y-s*1.1,s*.22,s*.09,3);c.fill();
    for(let i=0;i<6;i++){c.fillStyle=mcLG(c,0,y-s*.1*(i+1),0,y-s*.1*i,[[0,'#b5713c'],[1,'#6a3820']]);mcRR(c,x-s*.56,y-s*.1*(i+1),s*1.12,s*.1,s*.04);c.fill()}
    c.fillStyle='#8a4e2a';c.beginPath();c.moveTo(x-s*.5,y-s*.58);c.lineTo(x,y-s*.95);c.lineTo(x+s*.5,y-s*.58);c.closePath();c.fill();
    c.fillStyle='#f4fcff';c.beginPath();c.moveTo(x-s*.72,y-s*.5);c.quadraticCurveTo(x-s*.4,y-s*.82,x,y-s*1.06);c.quadraticCurveTo(x+s*.4,y-s*.82,x+s*.72,y-s*.5);c.quadraticCurveTo(x+s*.66,y-s*.42,x+s*.56,y-s*.48);c.lineTo(x,y-s*.86);c.lineTo(x-s*.56,y-s*.48);c.quadraticCurveTo(x-s*.66,y-s*.42,x-s*.72,y-s*.5);c.fill();
    for(const d of [-.32,.32]){c.fillStyle='#ffd873';c.fillRect(x+d*s-s*.11,y-s*.42,s*.22,s*.2);c.strokeStyle='#4a2614';c.lineWidth=1.6;c.strokeRect(x+d*s-s*.11,y-s*.42,s*.22,s*.2);c.beginPath();c.moveTo(x+d*s,y-s*.42);c.lineTo(x+d*s,y-s*.22);c.moveTo(x+d*s-s*.11,y-s*.32);c.lineTo(x+d*s+s*.11,y-s*.32);c.stroke()}
    c.fillStyle='#a8332a';mcRR(c,x-s*.1,y-s*.4,s*.2,s*.4,s*.03);c.fill();c.strokeStyle='#3f8a4a';c.lineWidth=3;mcEll(c,x,y-s*.28,s*.055,s*.055);c.stroke();
    c.fillStyle='#e6f7fb';mcEll(c,x,y+2,s*.8,s*.07);c.fill()}
   for(const [px,h] of [[.99,.62],[.93,.44],[.88,.28],[.01,.6],[.075,.42],[.13,.26]])mcPine(c,W*px,hy+H*(.09+h*.1),H*h,'#0d2c3e','#2b6f70',(px*100|0)+900,'rgba(226,247,253,.95)');
   for(let i=0;i<12;i++){const x=(R()<.5?R()*.2:.8+R()*.2)*W,y=H*(.68+R()*.3),r=9+R()*15;c.fillStyle='rgba(20,44,90,.35)';mcEll(c,x,y+r*.4,r*1.6,r*.4);c.fill();c.fillStyle=mcLG(c,0,y-r,0,y+r*.5,[[0,'#f4fdff'],[1,'#7fb0da']]);c.beginPath();c.ellipse(x,y+r*.35,r*1.5,r,0,Math.PI,MC_TAU);c.fill()}
   mcFrame(c,W,H,'2,8,34')},
  init(W,H,dpr,I){const R=mcRnd(2);return{I,R,fl:Array.from({length:90},()=>({x:R()*W,y:R()*H,v:14+R()*26,r:.7+R()*1.9,p:R()*6})),tw:Array.from({length:18},()=>({x:R()*W,y:R()*H*.3,p:R()*6}))}},
  back(c,W,H,t,dt,s){const hy=H*.5;for(const k of s.tw){c.fillStyle=`rgba(255,255,255,${.3+.7*Math.abs(Math.sin(t*1.2+k.p))})`;mcEll(c,k.x,k.y,1.3,1.3);c.fill()}
   c.save();c.globalCompositeOperation='lighter';const B=[['70,255,170','40,200,220',.3,.2,0],['90,240,220','110,120,255',.21,.16,2.4],['200,110,255','255,90,180',.14,.13,4.4]];
   for(const [a,b,y0,hh,ph] of B){const n=70,w=W/n+1.2;for(let i=0;i<n;i++){const u=i/n,x=u*W,y=H*(y0+.045*Math.sin(u*5+t*.22+ph)+.02*Math.sin(u*11-t*.31+ph)),I2=.5+.5*Math.sin(u*9+t*.5+ph*2)*Math.sin(u*23-t*.36),h=H*hh*(.65+.5*I2);
     const g=c.createLinearGradient(0,y-h,0,y+H*.02);g.addColorStop(0,`rgba(${b},0)`);g.addColorStop(.5,`rgba(${b},${.1+.12*I2})`);g.addColorStop(.88,`rgba(${a},${.22+.34*I2})`);g.addColorStop(1,`rgba(${a},0)`);c.fillStyle=g;c.fillRect(x,y-h,w,h+H*.02)}}c.restore()},
  life(c,W,H,t,dt,s){const z=Math.min(W,H*.92)*.24,x=W*.5+z*.28,y=H*.585-z*1.1;for(let i=0;i<7;i++){const q=(t*.12+i/7)%1;c.fillStyle=`rgba(210,230,245,${.26*(1-q)})`;mcEll(c,x+Math.sin(q*5+i)*7+q*18,y-q*H*.11,4+q*13,3+q*10);c.fill()}
   c.fillStyle='rgba(255,255,255,.85)';for(const f of s.fl){f.y+=f.v*dt;f.x+=Math.sin(t*.7+f.p)*9*dt;if(f.y>H+4){f.y=-4;f.x=s.R()*W}mcEll(c,f.x,f.y,f.r,f.r);c.fill()}}}
];

/* ---------- carved board ---------- */
const MC_WOOD={
 oak:{a:['#f3c47e','#dd9a4e','#c27a34'],g:'110,56,16',side:'#7a4216',side2:'#4c260a',pit:['#5a2e10','#9a5c28','#d79a56'],hi:'255,240,200',inlay:'#2fb5ae'},
 walnut:{a:['#a4683e','#7e472a','#5c2f1c'],g:'40,14,6',side:'#3c1c0e',side2:'#220e06',pit:['#26100a','#552c1a','#94603a'],hi:'255,214,170',inlay:'#36c8c0'},
 birch:{a:['#f8ecd8','#e6d0b0','#ccae88'],g:'130,92,60',side:'#8e6c4c',side2:'#5a4230',pit:['#6e5138','#a98862','#e2c8a2'],hi:'255,255,245',inlay:'#4a7de0'}};
/* geometry: your bowls (0-5) run left to right along the bottom into your store (6) on the right, then back right to left along the top (7-12) to the other store (13) */
function mcGeom(bw,bh){
  const u=bw/9.2,padX=u*.3,padY=Math.max(17,bh*.085),band=bh*.14,sw=u*1.1,ry=(bh-2*padY-band)/4-1,x0=padX+sw+u*.2,step=(bw-2*x0)/6,rx=step*.452,G={bw,bh,u,rx,ry,padX,padY,band,step,x0,r:Math.min(rx*.315,ry*.3,13),p:[]};
  for(let i=0;i<6;i++){G.p[i]={x:x0+step*(i+.5),y:bh-padY-ry,rx,ry};G.p[7+i]={x:bw-x0-step*(i+.5),y:padY+ry,rx,ry}}
  G.p[6]={x:bw-padX-sw/2,y:bh/2,rx:sw/2,ry:bh/2-padY,store:1};G.p[13]={x:padX+sw/2,y:bh/2,rx:sw/2,ry:bh/2-padY,store:1};return G}
/* evenly spaced points (with direction) around a rounded rectangle, for carved edging */
function mcRRPts(x,y,w,h,r,gap){const S=[[x+r,y,x+w-r,y],[x+w-r,y+r,-Math.PI/2],[x+w,y+r,x+w,y+h-r],[x+w-r,y+h-r,0],[x+w-r,y+h,x+r,y+h],[x+r,y+h-r,Math.PI/2],[x,y+h-r,x,y+r],[x+r,y+r,Math.PI]],P=2*(w+h-4*r)+MC_TAU*r,n=Math.round(P/gap),g=P/n,out=[];let d=0;
  for(const q of S){const arc=q.length===3,L=arc?r*Math.PI/2:Math.hypot(q[2]-q[0],q[3]-q[1]);while(d<L){if(arc){const a=q[2]+d/r;out.push([q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r,a+Math.PI/2])}else{const k=L?d/L:0;out.push([q[0]+(q[2]-q[0])*k,q[1]+(q[3]-q[1])*k,Math.atan2(q[3]-q[1],q[2]-q[0])])}d+=g}d-=L}return out}
/* carved pictures for the middle band; each is a path around 0,0 about 2 units tall */
const MC_CARVE={
 oak:[c=>{c.moveTo(0,-1);for(const [x,y] of [[.42,-.4],[.2,-.4],[.6,.15],[.3,.15],[.78,.72],[.12,.72],[.12,1],[-.12,1],[-.12,.72],[-.78,.72],[-.3,.15],[-.6,.15],[-.2,-.4],[-.42,-.4]])c.lineTo(x,y);c.closePath()},
      c=>{c.moveTo(-1.5,.85);c.lineTo(-.6,-.55);c.lineTo(-.2,.0);c.lineTo(.35,-.95);c.lineTo(1.5,.85);c.closePath();c.moveTo(.35,-.62);c.lineTo(.02,-.05);c.lineTo(.25,.1);c.lineTo(.42,-.12);c.lineTo(.62,.12);c.lineTo(.78,.02);c.closePath()}],
 walnut:[c=>{const q=[[0,-1],[.32,-1],[.32,-.66],[.64,-.66],[.64,-.33],[.96,-.33],[.96,.33],[.64,.33],[.64,.66],[.32,.66],[.32,1]];c.moveTo(0,-1);q.forEach(p=>c.lineTo(...p));q.slice().reverse().forEach(p=>c.lineTo(-p[0],p[1]));c.closePath();c.moveTo(0,-.42);c.lineTo(-.4,0);c.lineTo(0,.42);c.lineTo(.4,0);c.closePath()},
      c=>{c.arc(0,0,.42,0,MC_TAU);for(let i=0;i<8;i++){const a=i/8*MC_TAU,w=.2;c.moveTo(Math.cos(a-w)*.58,Math.sin(a-w)*.58);c.lineTo(Math.cos(a)*1.02,Math.sin(a)*1.02);c.lineTo(Math.cos(a+w)*.58,Math.sin(a+w)*.58);c.closePath()}}],
 birch:[c=>{for(let i=0;i<6;i++){const a=i/6*MC_TAU,C=Math.cos(a),S=Math.sin(a),P=(r,o)=>[C*r-S*o,S*r+C*o],m=(p,f)=>c[f](p[0],p[1]);m(P(.08,-.08),'moveTo');for(const q of [[.42,-.08],[.62,-.34],[.72,-.25],[.6,-.08],[1,-.08],[1,.08],[.6,.08],[.72,.25],[.62,.34],[.42,.08],[.08,.08]])m(P(...q),'lineTo');c.closePath()}},
      c=>{c.moveTo(0,-1);c.lineTo(.6,0);c.lineTo(0,1);c.lineTo(-.6,0);c.closePath();c.moveTo(0,-.5);c.lineTo(-.28,0);c.lineTo(0,.5);c.lineTo(.28,0);c.closePath()}]};
function mcBoard(G,wood,dpr,mine,theirs){const {bw,bh,u}=G,w=MC_WOOD[wood],cv=mcCv(bw*dpr,bh*dpr),c=cv.getContext('2d'),R=mcRnd(wood.length*77),rad=Math.min(u*.62,bh*.2);c.scale(dpr,dpr);
  const D=(a)=>`rgba(${w.g},${a})`,L=(a)=>`rgba(${w.hi},${a})`;
  mcRR(c,0,0,bw,bh,rad);c.save();c.clip();
  // four planks glued side by side, each with its own tone, grain and pores
  const N=4,ph=bh/N;for(let k=0;k<N;k++){const y0=k*ph;c.save();c.beginPath();c.rect(0,y0,bw,ph);c.clip();
    c.fillStyle=mcLG(c,0,y0,bw*.4,y0+ph*2.2,[[0,w.a[0]],[.5,w.a[1]],[1,w.a[2]]]);c.fillRect(0,y0,bw,ph);c.fillStyle=k%2?D(.1):L(.07);c.fillRect(0,y0,bw,ph);
    const kn=[];for(let i=0;i<2;i++)kn.push([bw*(.08+R()*.84),y0+ph*(.3+R()*.4),ph*(.1+R()*.08)]);const f=.008+R()*.006,ph0=R()*9;
    for(let i=0;i<ph/1.25;i++){const y=y0+i*1.25+R();c.strokeStyle=R()<.74?D(.06+R()*.22):L(.06+R()*.13);c.lineWidth=.4+R()*1.2;c.beginPath();
      for(let x=-6;x<=bw+8;x+=9){let dy=Math.sin(x*f+i*.05+ph0)*3.4+Math.sin(x*.031+i*.17)*.8;for(const q of kn){const d=y-q[1],dx=(x-q[0])/(q[2]*3);dy+=Math.sign(d||1)*q[2]*1.2*Math.exp(-dx*dx)*Math.exp(-Math.abs(d)/(q[2]*2))}x<0?c.moveTo(x,y+dy):c.lineTo(x,y+dy)}c.stroke()}
    for(const q of kn){for(let i=5;i>0;i--){c.strokeStyle=D(.55-i*.07);c.lineWidth=.9;mcEll(c,q[0],q[1],q[2]*.34*i,q[2]*.18*i);c.stroke()}c.fillStyle=D(.72);mcEll(c,q[0],q[1],q[2]*.3,q[2]*.16);c.fill()}
    for(let i=0;i<bw*.5;i++){c.fillStyle=R()<.7?D(.16+R()*.25):L(.2);c.fillRect(R()*bw,y0+R()*ph,2+R()*7,.55+R()*.4)}
    c.restore();if(k){c.fillStyle=D(.55);c.fillRect(0,y0-.6,bw,1.2);c.fillStyle=L(.5);c.fillRect(0,y0+.6,bw,.9)}}
  // edges darkened by years of hands
  for(const [lw,al] of [[34,.05],[22,.07],[12,.1]]){c.strokeStyle=D(al*1.6);c.lineWidth=lw;mcRR(c,0,0,bw,bh,rad);c.stroke()}
  c.restore();
  // rope carved all the way around
  const rp=G.padY*.3,rh=G.padY*.2;c.lineWidth=rh*2+2.4;c.strokeStyle=D(.62);mcRR(c,rp,rp,bw-2*rp,bh-2*rp,rad-rp);c.stroke();
  for(const [x,y,a] of mcRRPts(rp,rp,bw-2*rp,bh-2*rp,rad-rp,rh*1.75)){c.save();c.translate(x,y);c.rotate(a-.62);c.fillStyle=mcLG(c,0,-rh*.7,0,rh*.7,[[0,w.a[0]],[.5,w.a[1]],[1,w.side]]);mcEll(c,0,0,rh*1.5,rh*.66);c.fill();c.strokeStyle=L(.55);c.lineWidth=.8;c.beginPath();c.moveTo(-rh*1.0,-rh*.2);c.quadraticCurveTo(0,-rh*.62,rh*1.0,-rh*.2);c.stroke();c.restore()}
  // outer bevel
  c.lineWidth=2.4;c.strokeStyle=mcLG(c,0,0,bw*.3,bh,[[0,L(.95)],[.4,L(.3)],[.65,D(.25)],[1,D(.8)]]);mcRR(c,1.2,1.2,bw-2.4,bh-2.4,rad-1.2);c.stroke();
  const carve=(fn,x,y,k,col)=>{for(const [o,f] of [[1.5,L(.75)],[-.5,D(.5)],[.3,col||D(.78)]]){c.save();c.translate(x,y+o);c.scale(k,k);c.beginPath();fn(c);c.restore();c.fillStyle=f;c.fill('evenodd')}};
  // middle band: two carved rails with a row of little pictures between them
  const y=bh/2,bx0=G.x0+u*.02,bx1=bw-G.x0-u*.02,hh=G.band*.5-2.5;
  for(const s of [-1,1]){c.fillStyle=D(.6);c.fillRect(bx0,y+s*hh-1,bx1-bx0,1.6);c.fillStyle=L(.7);c.fillRect(bx0,y+s*hh+.7,bx1-bx0,1);c.fillStyle=w.inlay;c.globalAlpha=.85;c.fillRect(bx0,y+s*(hh-3.2)-.7,bx1-bx0,1.5);c.globalAlpha=1}
  const k=hh*.56;const half=(bx1-bx0)/2-u*.3;for(const s of [-1,1])for(let i=0;i<5;i++){const x=bw/2+s*(u*.3+half*(i+.5)/5),m=MC_CARVE[wood][i%2];carve(m,x,y,i%2&&wood==='birch'?k*.8:k,wood==='walnut'&&i%2===0?w.inlay:null)}
  // little arrows on the edge show which way the stones travel
  for(const i of [0,1,3,4])for(const s of [1,-1]){const x=(G.p[i].x+G.p[i+1].x)/2,yy=s>0?bh-G.padY*.84-1:G.padY*.84+1,q=u*.05;for(const [o,cl] of [[1.2,L(.8)],[0,s>0?mine:theirs]]){c.strokeStyle=cl;c.lineWidth=2.2;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-q*s,yy-q+o);c.lineTo(x+q*s,yy+o);c.lineTo(x-q*s,yy+q+o);c.stroke()}}
  // scooped bowls
  G.p.forEach((p,i)=>{const own=i<7,col=own?mine:theirs,pr=Math.min(p.rx,p.ry),shp=g=>{p.store?mcRR(c,p.x-p.rx-g,p.y-p.ry-g,2*(p.rx+g),2*(p.ry+g),pr+g):mcEll(c,p.x,p.y,p.rx+g,p.ry+g)};
    // chip-carved notches around the rim
    const nt=p.store?mcRRPts(p.x-p.rx-4,p.y-p.ry-4,2*p.rx+8,2*p.ry+8,pr+4,7.5):Array.from({length:34},(_,j)=>{const a=j/34*MC_TAU;return[p.x+Math.cos(a)*(p.rx+4),p.y+Math.sin(a)*(p.ry+4),Math.atan2(Math.cos(a)*(p.ry+4),-Math.sin(a)*(p.rx+4))]});
    for(const [x,yy,a] of nt){c.save();c.translate(x,yy);c.rotate(a);for(const [o,f] of [[.8,L(.6)],[0,D(.62)]]){c.fillStyle=f;c.beginPath();c.moveTo(-2,1.6+o);c.lineTo(2,1.6+o);c.lineTo(0,-2+o);c.closePath();c.fill()}c.restore()}
    shp(2.4);c.fillStyle=mcLG(c,0,p.y-p.ry,0,p.y+p.ry,[[0,D(.7)],[1,L(.95)]]);c.fill();shp(1);c.fillStyle=col;c.fill();
    c.save();shp(-1.2);c.clip();
    c.fillStyle=mcRG(c,p.x,p.y+p.ry*.4,pr*.1,p.x,p.y,Math.max(p.rx,p.ry)*1.08,[[0,w.pit[2]],[.5,w.pit[1]],[1,w.pit[0]]]);c.fillRect(p.x-p.rx,p.y-p.ry,2*p.rx,2*p.ry);
    // gouge marks left by the chisel, plus the grain showing through
    for(let q=5;q>=1;q--){const n=8+q*4,f=q/5.2;for(let j=0;j<n;j++){const a=(j+q*.5)/n*MC_TAU,x=p.x+Math.cos(a)*p.rx*f,yy=p.y+p.ry*.06+Math.sin(a)*p.ry*f;c.fillStyle=(j+q)%2?L(.05+R()*.08):D(.07+R()*.12);mcEll(c,x,yy,pr*.16,pr*.1,Math.atan2(Math.sin(a)*p.ry,Math.cos(a)*p.rx));c.fill()}}
    for(let q=0;q<10;q++){const yy=p.y-p.ry+(q+R())*p.ry*.2;c.strokeStyle=D(.1+R()*.14);c.lineWidth=.8;c.beginPath();c.moveTo(p.x-p.rx,yy);c.quadraticCurveTo(p.x,yy+p.ry*.13,p.x+p.rx,yy);c.stroke()}
    c.fillStyle=mcLG(c,0,p.y-p.ry,0,p.y-p.ry+pr*1.25,[[0,'rgba(0,0,0,.62)'],[.45,'rgba(0,0,0,.24)'],[1,'rgba(0,0,0,0)']]);c.fillRect(p.x-p.rx,p.y-p.ry,2*p.rx,pr*1.3);
    c.fillStyle=mcLG(c,p.x-p.rx,0,p.x-p.rx*.4,0,[[0,'rgba(0,0,0,.28)'],[1,'rgba(0,0,0,0)']]);c.fillRect(p.x-p.rx,p.y-p.ry,p.rx,2*p.ry);
    c.fillStyle=mcLG(c,0,p.y+p.ry-pr*.55,0,p.y+p.ry,[[0,L(0)],[1,L(.34)]]);c.fillRect(p.x-p.rx,p.y,2*p.rx,p.ry);c.restore()});
  // it folds: a seam down the middle with two brass hinges
  const mx=bw/2;c.fillStyle=D(.85);c.fillRect(mx-.9,0,1.8,bh);c.fillStyle=L(.55);c.fillRect(mx+.9,0,1,bh);
  const brass=(x,yy,ww,h)=>{mcRR(c,x-ww/2,yy-h/2+1.5,ww,h,3);c.fillStyle='rgba(0,0,0,.4)';c.fill();mcRR(c,x-ww/2,yy-h/2,ww,h,3);c.fillStyle=mcLG(c,x-ww/2,yy-h/2,x+ww/2,yy+h/2,[[0,'#fbe6a2'],[.35,'#d6a544'],[.6,'#f4d27c'],[1,'#93651f']]);c.fill();c.strokeStyle='rgba(80,48,8,.8)';c.lineWidth=.9;c.stroke()},screw=(x,yy,r)=>{c.fillStyle=mcRG(c,x-r*.3,yy-r*.3,0,x,yy,r,[[0,'#fff3c8'],[1,'#8a5c1a']]);mcEll(c,x,yy,r,r);c.fill();c.strokeStyle='rgba(60,34,4,.85)';c.lineWidth=.8;c.beginPath();c.moveTo(x-r*.6,yy-r*.5);c.lineTo(x+r*.6,yy+r*.5);c.stroke()};
  for(const yy of [y]){const h=hh*1.35,ww=u*.36;brass(mx,yy,ww,h);c.fillStyle=mcLG(c,mx-3,0,mx+3,0,[[0,'#8a5c1a'],[.4,'#fff0b8'],[1,'#8a5c1a']]);c.fillRect(mx-2.4,yy-h/2-1,4.8,h+2);for(const q of [-1,1])for(const z of [-1,1])screw(mx+q*ww*.32,yy+z*h*.28,2)}
  return cv}

/* ---------- stones: 6 looks per set, drawn at radius 30 around 0,0 ---------- */
function mcGlass(c,d,m,l){ // tumbled sea glass: soft and frosty, only a hint of shine
  c.fillStyle=mcRG(c,-5,-7,2,0,0,30,[[0,l],[.34,m],[.8,m],[1,d]]);c.globalAlpha=1;mcEll(c,0,0,30,30);c.fill();
  c.save();mcEll(c,0,0,30,30);c.clip();c.fillStyle=mcLG(c,0,-4,0,30,[[0,'rgba(0,0,20,0)'],[1,'rgba(0,0,20,.3)']]);c.fillRect(-30,-30,60,60);
  const R=mcRnd(d.length+d.charCodeAt(2));for(let i=0;i<70;i++){c.fillStyle=i%3?'rgba(255,255,255,.1)':'rgba(0,0,20,.08)';mcEll(c,(R()-.5)*58,(R()-.5)*58,.8+R()*1.4,.8+R());c.fill()}
  c.fillStyle=mcRG(c,8,15,0,8,15,17,[[0,'rgba(255,255,255,.2)'],[1,'rgba(255,255,255,0)']]);c.fillRect(-30,-30,60,60);c.restore();
  c.fillStyle=mcRG(c,-10,-13,0,-10,-13,13,[[0,'rgba(255,255,255,.4)'],[.5,'rgba(255,255,255,.14)'],[1,'rgba(255,255,255,0)']]);mcEll(c,-10,-13,12,9,-.6);c.fill()}
function mcPebblePath(c,k){const R=mcRnd(k*13+5),n=8,p=[];for(let i=0;i<n;i++){const a=i/n*MC_TAU,r=26+R()*6;p.push([Math.cos(a)*r*1.06,Math.sin(a)*r*.94])}
  c.beginPath();for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!i){const z=p[n-1];c.moveTo((z[0]+a[0])/2,(z[1]+a[1])/2)}c.quadraticCurveTo(a[0],a[1],m[0],m[1])}c.closePath()}
const MC_STONES=[
 {id:'glass',name:'Sea Glass',need:0,draw(c,k){const C=[['#3a0610','#8a1a2a','#c4646c'],['#3e1e06','#94501a','#cf9658'],['#0a2a1a','#1e6642','#6aa882'],['#08163a','#1f4488','#6a8ec4'],['#220a34','#5a2878','#9c78b4'],['#052a28','#156c64','#5eaa9e']][k];mcGlass(c,...C)}},
 {id:'river',name:'River Rocks',need:1,draw(c,k){const C=[['#7d8a9c','#c6d0dc','#414b5c'],['#b5674a','#eeb090','#63301f'],['#5f8f86','#b0d8cc','#274a46'],['#d8c9ae','#fff8e6','#85745a'],['#4c5672','#98a4c6','#20273c'],['#c08fa2','#f6d4de','#693f52']][k],R=mcRnd(k+50);mcPebblePath(c,k);c.fillStyle=mcRG(c,-9,-12,3,0,2,34,[[0,C[1]],[.5,C[0]],[1,C[2]]]);c.fill();c.save();mcPebblePath(c,k);c.clip();
   for(let i=0;i<34;i++){c.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(20,16,30,.3)';mcEll(c,(R()-.5)*58,(R()-.5)*56,.8+R()*1.5,.7+R()*1.1);c.fill()}
   if(k%2===0){c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3.4;c.beginPath();c.moveTo(-34,6+k);c.bezierCurveTo(-8,-6,8,16,34,0);c.stroke();c.lineWidth=1.2;c.beginPath();c.moveTo(-34,14+k);c.bezierCurveTo(-8,2,8,24,34,8);c.stroke()}
   c.restore();c.fillStyle='rgba(255,255,255,.2)';mcEll(c,-9,-14,10,4.4,-.4);c.fill()}},
 {id:'marble',name:'Cat-Eye Marbles',need:5,draw(c,k){const C=[['#8e1c28','#d8a444'],['#1c4290','#d4dee8'],['#1c5e36','#bfa444'],['#9a4a16','#e6d2a6'],['#4e2478','#3e9ea6'],['#7a1c40','#283a82']][k];
   c.fillStyle=mcRG(c,0,4,4,0,0,30,[[0,'#d8e2e6'],[.65,'#94aebb'],[1,'#3a5464']]);mcEll(c,0,0,30,30);c.fill();c.save();mcEll(c,0,0,29,29);c.clip();c.rotate(k*.9+.4);
   c.fillStyle=mcLG(c,0,-11,0,11,[[0,C[0]],[1,C[0]]]);c.beginPath();c.moveTo(-28,0);c.bezierCurveTo(-12,-22,10,-14,28,0);c.bezierCurveTo(12,20,-10,15,-28,0);c.fill();
   c.fillStyle=C[1];c.beginPath();c.moveTo(-26,0);c.bezierCurveTo(-8,-9,8,-3,26,0);c.bezierCurveTo(8,9,-8,4,-26,0);c.fill();c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=1.5;c.beginPath();c.moveTo(-28,0);c.bezierCurveTo(-12,-22,10,-14,28,0);c.stroke();c.restore();
   c.fillStyle=mcRG(c,-4,-6,12,0,0,30,[[0,'rgba(255,255,255,0)'],[.8,'rgba(40,80,120,.1)'],[1,'rgba(20,50,90,.6)']]);mcEll(c,0,0,30,30);c.fill();c.fillStyle='rgba(255,255,255,.5)';mcEll(c,-11,-14,7,4,-.6);c.fill()}},
 {id:'agate',name:'Desert Agates',need:10,draw(c,k){const C=[['#0f6f78','#27c6bd','#c8fff2','#ffffff'],['#7a1f2a','#e0483a','#ffb48a','#fff2df'],['#4a1f7a','#9a56d8','#e6bfff','#ffffff'],['#7a4a10','#eca62e','#ffe39a','#fffbe8'],['#163a7a','#3f86e6','#b4dcff','#ffffff'],['#8a1f5c','#f0559a','#ffc2dc','#fff4f9']][k];
   const ox=[6,-5,3,-7,5,-2][k],oy=[4,5,-6,-2,-5,6][k];
   const ring=f=>{c.beginPath();for(let i=0;i<=40;i++){const a=i/40*MC_TAU,w=1+(.07*Math.sin(a*3+k)+.05*Math.sin(a*5+k*2))*(1-f*.4),r=29*f*w,x=ox*(1-f)+Math.cos(a)*r*1.04,y=oy*(1-f)+Math.sin(a)*r*.92;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()};
   ring(1);c.fillStyle=C[0];c.fill();[[.9,C[1]],[.78,C[2]],[.72,C[1]],[.6,C[3]],[.54,C[2]],[.42,C[1]],[.3,C[0]],[.2,C[2]]].forEach(([f,col])=>{ring(f);c.fillStyle=col;c.fill()});
   c.save();ring(1);c.clip();c.fillStyle=mcRG(c,-8,-12,4,0,0,33,[[0,'rgba(255,255,255,.34)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(0,0,30,.5)']]);c.fillRect(-34,-34,68,68);c.restore();c.fillStyle='rgba(255,255,255,.35)';mcEll(c,-11,-14,8,4,-.6);c.fill()}},
 {id:'bones',name:"Benji's Biscuits",need:18,draw(c,k){const C=[['#e8b066','#b9762c','#ffe0a8'],['#a5673a','#6b3a1a','#dca070'],['#f2d39a','#c79a52','#fff4d2'],['#d9683e','#963a1c','#ffb08a'],['#7fa84a','#4e7226','#c4e08a'],['#c98fa8','#8f5470','#f6cfe0']][k];
   c.save();c.rotate(-.5+k*.5);const P=()=>{c.beginPath();c.moveTo(-11,-7.5);c.lineTo(11,-7.5);c.arc(18,-11,9.5,2.6,.75+MC_TAU,false);c.arc(18,11,9.5,-.75,-2.6+MC_TAU,false);c.lineTo(-11,7.5);c.arc(-18,11,9.5,-.54,Math.PI+.75,false);c.arc(-18,-11,9.5,Math.PI-.75,.54+MC_TAU,false);c.closePath()};
   P();c.lineJoin='round';c.strokeStyle=C[1];c.lineWidth=4;c.stroke();c.fillStyle=mcLG(c,0,-20,0,20,[[0,C[2]],[.45,C[0]],[1,C[1]]]);c.fill();c.fillStyle='rgba(70,36,10,.5)';for(const [x,y] of [[-6,0],[0,2],[6,0]]){mcEll(c,x,y,1.5,1.5);c.fill()}
   c.fillStyle='rgba(255,255,255,.35)';mcEll(c,-18,-14,4.4,2.4,-.5);c.fill();mcEll(c,17,-15,4.4,2.4,-.2);c.fill();mcEll(c,0,-4.6,8,1.3);c.fill();c.restore()}}
];
function mcStoneSet(id,r,dpr){const S=MC_STONES.find(s=>s.id===id)||MC_STONES[0],out=[];for(let k=0;k<6;k++){const px=r*2.5*dpr,cv=mcCv(px,px),c=cv.getContext('2d');c.translate(px/2,px/2);c.scale(r*dpr/30,r*dpr/30);S.draw(c,k);cv.mS=r*2.5;out.push(cv)}return out}

/* ---------- friends (the same Benji, Gator and Owl as the rest of the app) ---------- */
const MC_DEFS='<linearGradient id="mcGa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86d665"/><stop offset="1" stop-color="#3a8a2c"/></linearGradient><radialGradient id="mcOt" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#b78058"/><stop offset=".55" stop-color="#8c5a36"/><stop offset="1" stop-color="#5f3a20"/></radialGradient><radialGradient id="mcOw" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#c99a6c"/><stop offset=".55" stop-color="#9b6a40"/><stop offset="1" stop-color="#6e4626"/></radialGradient>';
const MC_ART=(()=>{
  const eye=(x,y,r,ol='#1d2a3a')=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r*1.08).toFixed(2)}" fill="#fff" stroke="${ol}" stroke-width="1.1"/><circle cx="${(x+r*.14).toFixed(2)}" cy="${(y+r*.1).toFixed(2)}" r="${(r*.62).toFixed(2)}" fill="#1b2130"/><circle cx="${(x+r*.36).toFixed(2)}" cy="${(y-r*.16).toFixed(2)}" r="${(r*.25).toFixed(2)}" fill="#fff"/><circle cx="${(x-r*.06).toFixed(2)}" cy="${(y+r*.38).toFixed(2)}" r="${(r*.11).toFixed(2)}" fill="#fff" opacity=".85"/>`;
  const blush=(x,y,rx=3.2,ry=1.9)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#ff7fa8" opacity=".55"/>`;
  const shine=(x,y,rx,ry,rot=0,o=.38)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`;
  const S='stroke-linejoin="round" stroke-width="1.6"';
  const benjiHead=()=>{const W='#e6cfa2',WD='#d2b47e',L='#e9cf9f',LL='#f5e8cc',DK='#2a1a10',IN='#d9a08a';
    return `<svg viewBox="-39 -121 74 74"><g transform="translate(-2,-74) scale(1.22) translate(2,74)">
    <g transform="translate(-2,-90) scale(.82) translate(2,92)">
      <path d="M-19 -82 L-20 -88 Q-18 -104 -12 -108 Q-6 -102 -5 -92 L-6 -82Z" fill="${W}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-12 -108 Q-20 -106 -25 -99 Q-18 -98 -12 -102Z" fill="${WD}" stroke="${WD}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-15 -95 Q-13 -101 -11 -103 Q-9 -99 -9 -95Z" fill="${IN}"/>
      <path d="M3 -82 L2 -93 Q8 -110 15 -116 Q21 -104 20 -90 L18 -82Z" fill="${W}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M7 -93 Q11 -104 14.5 -109 Q17 -100 16 -92Z" fill="${IN}"/></g>
    <ellipse cx="-2" cy="-77" rx="18.5" ry="17.5" fill="${L}"/>
    <path d="M-12 -92 Q-6 -100 0 -93 Q4 -99 9 -92 Q0 -88 -12 -92Z" fill="${LL}"/>
    <path d="M-15 -84 q4 -2.5 8 -.5 M2 -84.5 q4 -2 8 .8" stroke="${LL}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M-13 -68 Q-14 -58 -2 -57 Q10 -58 9 -68 Q-2 -63 -13 -68Z" fill="${LL}"/>
    <ellipse cx="-2" cy="-70" rx="10" ry="6.5" fill="${LL}"/>
    <ellipse cx="-9" cy="-79" rx="3.1" ry="3.5" fill="${DK}"/><ellipse cx="5" cy="-79" rx="3.1" ry="3.5" fill="${DK}"/>
    <circle cx="-8" cy="-80.3" r="1" fill="#fff"/><circle cx="6" cy="-80.3" r="1" fill="#fff"/>
    <path d="M-6.8 -73.5 Q-2 -76.5 2.8 -73.5 Q2.8 -69.5 -2 -68 Q-6.8 -69.5 -6.8 -73.5Z" fill="#121212"/>
    <ellipse cx="-3.4" cy="-73.6" rx="1.4" ry=".8" fill="#fff" opacity=".5"/>
    <path d="M-2 -68 v2" stroke="#3a2a20" stroke-width="1.3" stroke-linecap="round"/><path d="M-8 -66 Q-2 -61 4 -66 Q-2 -63.5 -8 -66Z" fill="#3a2a20"/><path d="M-5.5 -65 Q-6.2 -56 -2 -56 Q2.2 -56 1.5 -65Z" fill="#e8768a"/>
    </g></svg>`};
function benjiSit(){ // Benji: cream wheaten terrier, tan face; viewer-left ear folded at tip, viewer-right ear up
  const W='#e6cfa2',WD='#d2b47e',L='#e9cf9f',LL='#f5e8cc',DK='#2a1a10',IN='#d9a08a',CH='#f3e6c8';
  return `
  <path d="M17 -16 Q30 -26 27 -46" stroke="${WD}" stroke-width="9" fill="none" stroke-linecap="round"/>
  <circle cx="27" cy="-47" r="5.5" fill="${W}"/>
  <ellipse cx="16" cy="-13" rx="13" ry="13" fill="${WD}"/>
  <path d="M0 -60 C14 -60 24 -46 23 -28 C22 -10 16 0 0 0 C-16 0 -22 -10 -23 -28 C-24 -46 -14 -60 0 -60Z" fill="${W}"/>
  <rect x="-15" y="-28" width="10" height="26" rx="5" fill="${W}"/><rect x="1" y="-28" width="10" height="26" rx="5" fill="${W}"/>
  <path d="M-2 -58 C8 -58 11 -48 9 -38 C7 -30 3 -27 -2 -27 C-7 -27 -11 -30 -13 -38 C-15 -48 -12 -58 -2 -58Z" fill="${CH}"/>
  <ellipse cx="-10" cy="-2" rx="7" ry="4" fill="${CH}"/><ellipse cx="6" cy="-2" rx="7" ry="4" fill="${CH}"/>
  <path d="M-10 -3 v2 M-13 -3 v1.6 M-7 -3 v1.6 M6 -3 v2 M3 -3 v1.6 M9 -3 v1.6" stroke="${WD}" stroke-width=".8" stroke-linecap="round"/>
  <g transform="translate(-2,-74) scale(1.22) translate(2,74)">
    <g transform="translate(-2,-90) scale(.82) translate(2,92)">
      <path d="M-19 -82 L-20 -88 Q-18 -104 -12 -108 Q-6 -102 -5 -92 L-6 -82Z" fill="${W}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-12 -108 Q-20 -106 -25 -99 Q-18 -98 -12 -102Z" fill="${WD}" stroke="${WD}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-15 -95 Q-13 -101 -11 -103 Q-9 -99 -9 -95Z" fill="${IN}"/>
      <path d="M3 -82 L2 -93 Q8 -110 15 -116 Q21 -104 20 -90 L18 -82Z" fill="${W}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M7 -93 Q11 -104 14.5 -109 Q17 -100 16 -92Z" fill="${IN}"/>
    </g>
    <ellipse cx="-2" cy="-77" rx="18.5" ry="17.5" fill="${L}"/>
    <path d="M-12 -92 Q-6 -100 0 -93 Q4 -99 9 -92 Q0 -88 -12 -92Z" fill="${LL}"/>
    <path d="M-15 -84 q4 -2.5 8 -.5 M2 -84.5 q4 -2 8 .8" stroke="${LL}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M-13 -68 Q-14 -58 -2 -57 Q10 -58 9 -68 Q-2 -63 -13 -68Z" fill="${LL}"/>
    <ellipse cx="-2" cy="-70" rx="10" ry="6.5" fill="${LL}"/>
    <ellipse cx="-9" cy="-79" rx="3.1" ry="3.5" fill="${DK}"/><ellipse cx="5" cy="-79" rx="3.1" ry="3.5" fill="${DK}"/>
    <circle cx="-8" cy="-80.3" r="1" fill="#fff"/><circle cx="6" cy="-80.3" r="1" fill="#fff"/>
    <path d="M-6.8 -73.5 Q-2 -76.5 2.8 -73.5 Q2.8 -69.5 -2 -68 Q-6.8 -69.5 -6.8 -73.5Z" fill="#121212"/>
    <ellipse cx="-3.4" cy="-73.6" rx="1.4" ry=".8" fill="#fff" opacity=".5"/>
    <path d="M-2 -68 v2" stroke="#3a2a20" stroke-width="1.3" stroke-linecap="round"/><path d="M-8 -66 Q-2 -61 4 -66 Q-2 -63.5 -8 -66Z" fill="#3a2a20"/><path d="M-5.5 -65 Q-6.2 -56 -2 -56 Q2.2 -56 1.5 -65Z" fill="#e8768a"/><path d="M-2 -64 v5" stroke="#c9566b" stroke-width=".9" stroke-linecap="round"/>
  </g>`;
}
  return{benjiSit,eye,
    otter:()=>`<svg viewBox="0 0 100 100">
      <ellipse cx="15" cy="44" rx="7" ry="6.5" fill="#8c5a36" stroke="#4a2c14" ${S}/><ellipse cx="85" cy="44" rx="7" ry="6.5" fill="#8c5a36" stroke="#4a2c14" ${S}/>
      <ellipse cx="15" cy="44" rx="3.2" ry="3" fill="#d9a888"/><ellipse cx="85" cy="44" rx="3.2" ry="3" fill="#d9a888"/>
      <path d="M12,56 C12,36 30,26 50,26 C70,26 88,36 88,56 C88,74 72,84 50,84 C28,84 12,74 12,56Z" fill="url(#mcOt)" stroke="#4a2c14" ${S}/>
      <path d="M20,60 C22,48 32,44 40,46 C44,47 47,50 50,50 C53,50 56,47 60,46 C68,44 78,48 80,60 C80,74 66,82 50,82 C34,82 20,74 20,60Z" fill="#f2dcc0"/>
      <circle cx="40" cy="66" r="9.5" fill="#fbecd8"/><circle cx="60" cy="66" r="9.5" fill="#fbecd8"/>
      <circle cx="35" cy="64" r=".9" fill="#a07a5a"/><circle cx="38" cy="68" r=".9" fill="#a07a5a"/><circle cx="65" cy="64" r=".9" fill="#a07a5a"/><circle cx="62" cy="68" r=".9" fill="#a07a5a"/>
      <path d="M42,56 Q50,52 58,56 Q58,61 50,63 Q42,61 42,56Z" fill="#3a2418"/><ellipse cx="47" cy="56" rx="2.2" ry="1" fill="#fff" opacity=".5"/>
      <path d="M50,63 v3 M50,66 q-4,5 -8,2 M50,66 q4,5 8,2" stroke="#3a2418" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M32,64 L10,59 M32,68 L10,70 M68,64 L90,59 M68,68 L90,70" stroke="#fff" stroke-width="1.1" opacity=".9" stroke-linecap="round"/>
      ${shine(40,33,12,3,-10,.28)}${eye(36,46,5,'#2a1608')}${eye(64,46,5,'#2a1608')}${blush(26,58,3.4,2)}${blush(74,58,3.4,2)}</svg>`,
    benji:benjiHead,
    gator:()=>`<svg viewBox="0 0 100 100">
      <path d="M30,30 C34,26 40,25 46,27 M50,28 C54,26 60,27 63,30" stroke="#2e6a22" stroke-width="0" fill="none"/>
      <path d="M14,62 C10,42 20,26 38,24 C50,23 58,30 62,38 L88,44 C97,46 98,56 92,59 L62,62 C60,74 50,82 36,82 C24,82 16,74 14,62Z" fill="url(#mcGa)" stroke="#265c1c" ${S}/>
      <path d="M60,62 L92,59 C96,62 94,68 88,68 L58,72Z" fill="#cfe9a8" stroke="#265c1c" ${S}/>
      <path d="M64,61.4 l2,3.6 l2,-3.6 M71,60.8 l2,3.6 l2,-3.6 M78,60.2 l2,3.5 l2,-3.5 M85,59.6 l1.8,3.2 l1.8,-3.3" fill="#fff" stroke="#fff" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M58,63 Q74,61 92,58.6" stroke="#265c1c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <ellipse cx="90" cy="47" rx="4" ry="3" fill="url(#mcGa)" stroke="#265c1c" stroke-width="1.3"/><ellipse cx="91" cy="47" rx="1.4" ry="1" fill="#1e4a18"/>
      <circle cx="66" cy="47" r="1.5" fill="#2e6a22" opacity=".55"/><circle cx="72" cy="49" r="1.5" fill="#2e6a22" opacity=".55"/><circle cx="78" cy="48" r="1.5" fill="#2e6a22" opacity=".55"/>
      <path d="M16,46 L10,42 L15,51 M14,57 L7,55 L14,62" fill="url(#mcGa)" stroke="#265c1c" stroke-width="1.3" stroke-linejoin="round"/>
      <circle cx="44" cy="26" r="14" fill="url(#mcGa)" stroke="#265c1c" ${S}/>
      <path d="M60,70 Q70,80 80,84" stroke="#e8c56e" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="81.5" cy="84.6" rx="3.4" ry="1.6" fill="#d9a94e" transform="rotate(25 81.5 84.6)"/>
      ${shine(32,38,10,3.4,-30,.35)}${eye(45,26,8.4,'#1e4a18')}${blush(40,62,5,2.8)}</svg>`,
    owl:()=>`<svg viewBox="0 0 100 100">
      <path d="M22,30 L18,8 L36,22Z M78,30 L82,8 L64,22Z" fill="#7a5130" stroke="#4a2e16" ${S}/>
      <ellipse cx="50" cy="56" rx="36" ry="38" fill="url(#mcOw)" stroke="#4a2e16" ${S}/>
      <path d="M30,80 q4,4 8,0 M42,84 q4,4 8,0 M54,84 q4,4 8,0 M66,80 q4,4 8,0 M36,72 q4,4 8,0 M56,72 q4,4 8,0" stroke="#f0d8b0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>
      <circle cx="35" cy="48" r="16" fill="#f5e3c6"/><circle cx="65" cy="48" r="16" fill="#f5e3c6"/>
      <circle cx="35" cy="48" r="10.5" fill="#ffb43a" stroke="#c97a14" stroke-width="1.4"/><circle cx="65" cy="48" r="10.5" fill="#ffb43a" stroke="#c97a14" stroke-width="1.4"/>
      <circle cx="36" cy="49" r="6.4" fill="#1b2130"/><circle cx="66" cy="49" r="6.4" fill="#1b2130"/><circle cx="38.5" cy="46" r="2.3" fill="#fff"/><circle cx="68.5" cy="46" r="2.3" fill="#fff"/>
      <path d="M45,60 L55,60 L50,71Z" fill="#f0a23a" stroke="#b46f12" stroke-width="1.3" stroke-linejoin="round"/>
      ${shine(40,24,10,3,-15,.3)}${blush(24,62,4,2.2)}${blush(76,62,4,2.2)}</svg>`,
  };
})();

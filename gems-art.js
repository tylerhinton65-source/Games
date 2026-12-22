'use strict';
/* Gem Drop art (gems-art.js). Everything is made in code, no image files. Top-level names start with gd / GD_.
   The stones are really ray traced: each one is a solid cut by flat planes, light is bent through it and bounced
   around inside, then tinted by how far it travelled. That runs in a worker so the game never stutters. */
const GD_TAU=Math.PI*2;

/* ---- runs inside the worker (and on the page if workers are blocked), so it must not use anything outside itself ---- */
function gdTracer(){
  const sin=Math.sin,cos=Math.cos,sq=Math.sqrt,PI=Math.PI;
  const norm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
  // outline = hull of circles [x,y,r]; h() is how far the outline reaches in a direction
  const hull=cs=>t=>{let m=-9;for(const c of cs)m=Math.max(m,c[0]*cos(t)+c[1]*sin(t)+c[2]);return m};
  // tiers: [slope, how far in from the edge it starts, height there]
  function cut(o){
    const P=[],h=o.h,ring=(dirs,sl,inn,z,dn)=>{for(const t of dirs){const n=[cos(t)*sin(sl),sin(t)*sin(sl),(dn?-1:1)*cos(sl)],r=h(t)*(1-inn);
      P.push([n[0],n[1],n[2],r*sin(sl)+z*cos(sl)])}};
    P.push([0,0,1,o.top]);
    for(const t of o.dirs)P.push([cos(t),sin(t),0,h(t)]);
    for(const r of o.crown)ring(r[3]||o.dirs,r[0],r[1],r[2]);
    for(const r of o.pav)ring(r[3]||o.dirs,r[0],r[1],r[2],1);
    return P}
  const D=(n,a)=>Array.from({length:n},(_,i)=>(a||0)+i*2*PI/n);
  const d2r=PI/180;
  const GEMS=[
   // 0 ruby: cushion square
   {c:[1,.05,.13],b:[.98,.06,.16],k:1.0,cut:{h:hull([[-.42,-.42,.44],[.42,-.42,.44],[.42,.42,.44],[-.42,.42,.44]]),dirs:D(16),top:.40,
     crown:[[44*d2r,0,.06,D(8)],[30*d2r,.15,.21,D(8,PI/8)]],pav:[[46*d2r,0,.05,D(8)],[40*d2r,.2,.2,D(8,PI/8)]]}},
   // 1 sapphire: pear drop
   {c:[.04,.30,1],b:[.10,.36,1],k:.95,cut:{h:hull([[0,-.22,.70],[0,.90,.05]]),dirs:[...D(16,PI/2)],top:.36,
     crown:[[46*d2r,0,.05,D(8,PI/2)],[33*d2r,.13,.18,D(8,PI/2+PI/8)]],pav:[[48*d2r,0,.05,D(8,PI/2)],[41*d2r,.18,.2,D(8,PI/2+PI/8)]]}},
   // 2 emerald: step cut
   {c:[.02,.86,.34],b:[.05,.80,.36],k:1.05,cut:{h:t=>{const a=[[0,.74],[PI/2,.92],[PI,.74],[3*PI/2,.92]];for(const q of a)if(Math.abs(t-q[0])<.01)return q[1];return .985},dirs:D(8),top:.36,
     crown:[[58*d2r,0,.04],[43*d2r,.10,.15],[26*d2r,.24,.265]],pav:[[60*d2r,0,.04],[48*d2r,.16,.2],[36*d2r,.4,.42]]}},
   // 3 topaz: hexagon
   {c:[1,.66,.05],b:[1,.76,.14],k:.72,cut:{h:t=>{const i=Math.round((t-0)/(PI/6));return i%2?0.985:0.875},dirs:D(12),top:.38,
     crown:[[42*d2r,0,.05,D(6)],[36*d2r,.02,.06,D(6,PI/6)],[24*d2r,.22,.25,D(6,PI/6)]],pav:[[45*d2r,0,.05,D(6)],[40*d2r,.05,.08,D(6,PI/6)]]}},
   // 4 amethyst: trillion
   {c:[.62,.12,1],b:[.66,.20,1],k:1.0,cut:{h:hull([[0,.70,.20],[-.66,-.46,.20],[.66,-.46,.20],[0,-.02,.62]]),dirs:D(18,PI/2),top:.36,
     crown:[[42*d2r,0,.05,D(6,PI/2)],[30*d2r,.14,.18,D(6,PI/2+PI/6)],[44*d2r,0,.05,D(6,PI/2+PI/6)]],pav:[[46*d2r,0,.05,D(3,-PI/2)],[42*d2r,.02,.07,D(6,PI/2+PI/12)],[40*d2r,.1,.12,D(3,PI/2)]]}},
   // 5 diamond: round brilliant
   {c:[.50,.88,1],b:[1.0,1.22,1.42],k:.55,gain:1.45,cut:{h:()=>.93,dirs:D(16,PI/16),top:.36,
     crown:[[34*d2r,.0,.075,D(8)],[41*d2r,0,.04,D(16,PI/16)],[22*d2r,.26,.24,D(8,PI/8)]],pav:[[41*d2r,0,.05,D(8)],[43*d2r,0,.05,D(16,PI/16)]]}},
   // 6 fire opal: kite
   {c:[1,.36,.02],b:[1,.42,.06],k:.95,cut:{h:hull([[0,.86,.08],[0,-.86,.08],[-.80,0,.08],[.80,0,.08]]),dirs:[...D(4,PI/4),...D(4),...D(4,PI/4-.25),...D(4,PI/4+.25)],top:.38,
     crown:[[42*d2r,0,.05,D(4,PI/4)],[40*d2r,.02,.06,D(4)],[24*d2r,.24,.24,D(8,PI/8)]],pav:[[46*d2r,0,.05,D(4,PI/4)],[40*d2r,.1,.1,D(4)]]}},
  ];
  // 7: the prism, a cut ball
  {const P=[],n=46;for(let i=0;i<n;i++){const z=1-(2*i+1)/n,r=sq(1-z*z),a=i*2.399963;P.push([cos(a)*r,sin(a)*r,z,.88])}GEMS.push({c:[1,1,1],b:[.9,.9,1],k:.1,P,prism:1})}
  for(const g of GEMS)if(!g.P)g.P=cut(g.cut);

  const lights=[[norm([-.55,.75,.62]),.80,2.6],[norm([.75,.45,.55]),.90,1.5],[norm([.35,-.85,.45]),.88,1.25],[norm([-.8,-.3,.5]),.93,1.1],[norm([.1,.3,.95]),.965,1.0],[norm([-.2,-.6,-.75]),.90,1.0],[norm([.6,.5,-.6]),.92,.9]];
  function env(x,y,z){let v=.30+.26*(y*.5+.5)+.10*z;
    for(const l of lights){const d=x*l[0][0]+y*l[0][1]+z*l[0][2],a=l[1];if(d>a){let q=(d-a)/(1-a)*2.2;if(q>1)q=1;v+=l[2]*q*q*(3-2*q)}}return v}
  const hue=(h,o)=>{const f=n=>{const k=(n+h*12)%12;return .56-.44*Math.max(-1,Math.min(k-3,9-k,1))};o[0]=f(0);o[1]=f(8);o[2]=f(4)};

  return function render(id,size,frame,frames){
    const g=GEMS[id],P=g.P,N=P.length,out=new Uint8ClampedArray(size*size*4),a=frame/frames*2*PI;
    // small circular rocking for the stones; the prism spins all the way round
    let R;
    if(g.prism){const c=cos(a),s=sin(a),ct=cos(.45),st=sin(.45);R=[c,0,s, st*s,ct,-st*c, -ct*s,st,ct*c]}
    else{const tx=.17*sin(a),ty=.17*cos(a),cx=cos(tx),sx=sin(tx),cy=cos(ty),sy=sin(ty);R=[cy,0,sy, sx*sy,cx,-sx*cy, -cx*sy,sx,cx*cy]}
    // planes turned into view space
    const nx=new Float64Array(N),ny=new Float64Array(N),nz=new Float64Array(N),d=new Float64Array(N);
    for(let i=0;i<N;i++){const p=P[i];nx[i]=R[0]*p[0]+R[1]*p[1]+R[2]*p[2];ny[i]=R[3]*p[0]+R[4]*p[1]+R[5]*p[2];nz[i]=R[6]*p[0]+R[7]*p[1]+R[8]*p[2];d[i]=p[3]}
    const IOR=1.62,e=1/IOR,SS=[[.125,.375],[.375,.875],[.625,.125],[.875,.625]],col=[0,0,0],sc=2.04/size;
    for(let py=0;py<size;py++)for(let px=0;px<size;px++){
      let r=0,gg=0,b=0,al=0;
      for(let s=0;s<4;s++){
        const X=(px+SS[s][0])*sc-1.02,Y=1.02-(py+SS[s][1])*sc;
        // enter: straight down the z axis
        let t0=-1e9,t1=1e9,hi=-1,ok=1;
        for(let i=0;i<N;i++){const dn=-nz[i],q=d[i]-(nx[i]*X+ny[i]*Y+nz[i]*3);if(dn<-1e-9){const t=q/dn;if(t>t0){t0=t;hi=i}}else if(dn>1e-9){const t=q/dn;if(t<t1)t1=t}else if(q<0){ok=0;break}}
        if(!ok||t0>t1||hi<0)continue;
        al++;
        const fx=nx[hi],fy=ny[hi],fz=nz[hi];
        let ox=X,oy=Y,oz=3-t0;
        // mirror shine off the top
        const rz=2*fz*fz-1,rx=2*fz*fx,ry=2*fz*fy,fr=.05+.95*Math.pow(1-fz,5);
        const sp=env(rx,ry,rz),spec=fr*sp+Math.max(0,sp-1.5)*.20;
        // bend in
        const ci=fz,k=sq(1-e*e*(1-ci*ci));
        let dx=(e*ci-k)*fx,dy=(e*ci-k)*fy,dz=-e+(e*ci-k)*fz,dist=0,L=0,w=1,lx=0,ly=0,lz=0;
        for(let bn=0;bn<6;bn++){
          let t=1e9,h=-1;for(let i=0;i<N;i++){const dn=nx[i]*dx+ny[i]*dy+nz[i]*dz;if(dn>1e-6){const q=(d[i]-(nx[i]*ox+ny[i]*oy+nz[i]*oz))/dn;if(q<t){t=q;h=i}}}
          if(h<0)break;if(t<0)t=0;
          ox+=dx*t;oy+=dy*t;oz+=dz*t;dist+=t;
          const c1=nx[h]*dx+ny[h]*dy+nz[h]*dz,s2=IOR*IOR*(1-c1*c1);
          if(s2<1||bn===5){const c2=sq(Math.max(0,1-s2)),q=c2-IOR*c1,ex=IOR*dx+q*nx[h],ey=IOR*dy+q*ny[h],ez=IOR*dz+q*nz[h];
            const f=bn===5?0:.04+.96*Math.pow(1-c2,5);L+=w*(1-f)*env(ex,ey,ez);lx=ex;ly=ey;lz=ez;w*=f;if(w<.12)break}
          dx-=2*c1*nx[h];dy-=2*c1*ny[h];dz-=2*c1*nz[h]}
        let cr=g.c[0],cg=g.c[1],cb=g.c[2],br=g.b[0],bg=g.b[1],bb=g.b[2];
        if(g.prism){hue(((Math.atan2(fy,fx)/(2*PI)+.5+fz*.35+L*.05)%1+1)%1,col);cr=br=col[0]*1.05;cg=bg=col[1]*1.05;cb=bb=col[2]*1.05}
        // tint: the further the light went, the deeper the colour
        const kk=g.k*dist*.55,T=c=>Math.pow(Math.max(.012,c),kk);
        const lam=Math.max(0,fx*-.42+fy*.62+fz*.66),body=.20+.62*lam;
        const glow=Math.max(0,.55-Math.hypot(X-.12,Y+.35))*.5; // light pooling low in the stone
        const f=(tr,bc)=>{let v=L*tr*.92*(g.gain||1)+body*bc*.52+glow*bc+spec;return v<.7?v:.7+.36*(1-Math.exp(-(v-.7)/.36))};
        r+=f(T(cr),br);gg+=f(T(cg),bg);b+=f(T(cb),bb);
      }
      if(al){const i=(py*size+px)*4;out[i]=255*r/al;out[i+1]=255*gg/al;out[i+2]=255*b/al;out[i+3]=al*63.75}
    }
    return out}
}

/* GD.load(size, frames, onFirst, onSprite): sprites arrive one by one; frame 0 of every stone comes first */
const GD_COL=['#ff2a4a','#2f7bff','#17d47c','#ffbe22','#b04bff','#dff3ff','#ff7a1a'];
const GD_DEEP=['#8c0620','#0a2c9c','#04683e','#a85a00','#4c0f9a','#5c8fb8','#a03400'];
const GD_NAMES=['rubies','sapphires','emeralds','topazes','amethysts','diamonds','fire opals'];
function gdCv(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
function gdHex(h,a){const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`}
/* crisp dark edge + soft shadow, so every stone reads on any backdrop */
function gdSprite(buf,size,id){
  const raw=gdCv(size,size);raw.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf),size,size),0,0);
  const pad=Math.round(size*.10),S=size+pad*2,o=gdCv(S,S),c=o.getContext('2d');
  const ed=gdCv(S,S),k=ed.getContext('2d'),w=Math.max(1,size*.017);
  for(let i=0;i<12;i++){const a=i/12*GD_TAU;k.drawImage(raw,pad+Math.cos(a)*w,pad+Math.sin(a)*w)}
  k.globalCompositeOperation='source-in';k.fillStyle=id===7?'#1a1238':gdMix(GD_DEEP[id],'#05030f',id===5?.45:.5);k.fillRect(0,0,S,S);
  c.save();c.shadowColor='rgba(2,2,16,.6)';c.shadowBlur=size*.07;c.shadowOffsetY=size*.045;c.drawImage(ed,0,0);c.restore();
  c.drawImage(raw,pad,pad);
  return o}
function gdMix(a,b,t){const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function gdLoad(size,frames,onSprite){
  const jobs=[];for(let i=0;i<8;i++)jobs.push([i,0]);
  for(const st of[8,4,2,1])for(let f=st;f<frames;f+=st)for(let i=0;i<8;i++)if(!jobs.some(j=>j[0]===i&&j[1]===f))jobs.push([i,f]);
  let dead=false;
  const slow=()=>{const r=gdTracer();let n=0;const step=()=>{if(dead||n>=8)return;const[i,f]=jobs[n++];onSprite(i,f,gdSprite(r(i,size,f,frames).buffer,size,i));setTimeout(step,0)};step()};
  try{
    const u=URL.createObjectURL(new Blob(['const R=('+gdTracer.toString()+')();onmessage=e=>{const[i,f,s,n]=e.data,b=R(i,s,f,n).buffer;postMessage([i,f,b],[b])}'],{type:'text/javascript'}));
    const w=new Worker(u);let n=0,got=false;
    const next=()=>{if(n<jobs.length&&!dead){const[i,f]=jobs[n++];w.postMessage([i,f,size,frames])}else w.terminate()};
    w.onmessage=e=>{got=true;const[i,f,b]=e.data;onSprite(i,f,gdSprite(b,size,i));next()};
    w.onerror=()=>{if(!got){w.terminate();slow()}};
    next();
  }catch(e){slow()}
  return()=>{dead=true}}

/* ================= backdrops: a dark stage, lit from above, with stones out of focus in the distance ================= */
const GD_STAGES=[
  {n:'Midnight',a:'#070a26',b:'#14206b',c:'#2f6bff',d:'#58d0ff',f:'#0a0d33'},
  {n:'Lagoon',a:'#03181f',b:'#07485a',c:'#12a8a8',d:'#8affdf',f:'#042630'},
  {n:'Berry',a:'#1a0620',b:'#5b1257',c:'#e0408e',d:'#ffa9d4',f:'#260a2e'},
  {n:'Ember',a:'#1d0710',b:'#6e1c22',c:'#f0672c',d:'#ffd08a',f:'#2a0b14'},
  {n:'Violet',a:'#0e0728',b:'#36177a',c:'#8a4cff',d:'#d9b8ff',f:'#150b38'}];
function gdRnd(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gdBlur(src,w,h,q){const s=gdCv(Math.max(3,w/q),Math.max(3,h/q)),m=gdCv(s.width*2,s.height*2),k=s.getContext('2d'),l=m.getContext('2d');k.imageSmoothingQuality=l.imageSmoothingQuality='high';
  k.drawImage(src,0,0,s.width,s.height);l.drawImage(s,0,0,m.width,m.height);return m}
function gdStage(W,H,i,sprites){
  const p=GD_STAGES[i%GD_STAGES.length],cv=gdCv(W,H),c=cv.getContext('2d'),R=gdRnd(71+i*13);
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,p.b);g.addColorStop(.5,gdMix(p.a,p.b,.45));g.addColorStop(1,p.a);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.globalCompositeOperation='lighter';
  const blob=(x,y,r,col,al)=>{const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,gdHex(col,al));q.addColorStop(.5,gdHex(col,al*.32));q.addColorStop(1,gdHex(col,0));c.fillStyle=q;c.fillRect(0,0,W,H)};
  blob(W*.5,-H*.05,H*.52,p.c,.62);blob(W*1.05,H*.62,H*.36,p.c,.22);blob(-W*.1,H*.86,H*.34,p.d,.13);
  // shafts of light: drawn small then stretched so the edges go soft
  const ry=gdCv(W/8,H/8),k=ry.getContext('2d');k.scale(1/8,1/8);
  for(let n=0;n<9;n++){const a=-.62+n*.155+(R()-.5)*.08,w=.018+R()*.045,L=H*.95,x=W*.5,y=-H*.14,q=k.createLinearGradient(0,0,0,H*.8);
    q.addColorStop(0,gdHex(p.d,.24+R()*.12));q.addColorStop(1,gdHex(p.d,0));k.fillStyle=q;k.beginPath();k.moveTo(x,y);k.lineTo(x+Math.sin(a-w)*L,y+Math.cos(a-w)*L);k.lineTo(x+Math.sin(a+w)*L,y+Math.cos(a+w)*L);k.fill()}
  c.drawImage(gdBlur(ry,ry.width,ry.height,2),0,0,W,H);
  // round lights
  for(let n=0;n<26;n++){const x=R()*W,y=R()*H,r=W*(.012+R()*R()*.075),al=.05+R()*.11,col=n%3?p.d:p.c;
    const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,gdHex(col,al*.55));q.addColorStop(.86,gdHex(col,al));q.addColorStop(1,gdHex(col,0));c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,GD_TAU);c.fill()}
  c.globalCompositeOperation='source-over';
  // big stones, well out of focus, tucked into the corners
  if(sprites){const T=[[4,.02,.10,.50,.4],[1,.99,.20,.46,-.5],[0,.03,.93,.56,-.35],[3,.98,.90,.50,.5],[2,.90,.02,.26,.2],[6,.12,.76,.20,.9]];
    T.forEach((t,n)=>{const s=sprites[(t[0]+i)%7];if(!s)return;const b=gdBlur(s,s.width,s.height,n<4?9:7),z=W*t[3];c.save();c.globalAlpha=.62;c.translate(W*t[1],H*t[2]);c.rotate(t[4]);c.drawImage(b,-z/2,-z/2,z,z);c.restore()})}
  // quiet the middle and the edges
  g=c.createRadialGradient(W/2,H*.46,H*.22,W/2,H*.46,H*.72);g.addColorStop(0,'rgba(0,0,10,0)');g.addColorStop(1,'rgba(0,0,10,.55)');c.fillStyle=g;c.fillRect(0,0,W,H);
  return cv}
/* the board: smoked glass in a slim polished frame */
function gdBoard(B,n,pad,dpr,i){
  const p=GD_STAGES[i%GD_STAGES.length],S=(B+pad*2+24)*dpr,cv=gdCv(S,S),c=cv.getContext('2d');c.scale(dpr,dpr);c.translate(12,12);
  const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
  const O=B+pad*2,z=B/n;
  c.save();c.shadowColor='rgba(0,0,12,.65)';c.shadowBlur=14*dpr;c.shadowOffsetY=5*dpr;rr(0,0,O,O,18);c.fillStyle=p.f;c.fill();c.restore();
  let g=c.createLinearGradient(0,0,O*.6,O);g.addColorStop(0,gdMix(p.d,'#ffffff',.55));g.addColorStop(.22,p.c);g.addColorStop(.5,gdMix(p.c,p.a,.45));g.addColorStop(.74,p.c);g.addColorStop(1,gdMix(p.d,'#ffffff',.3));rr(0,0,O,O,18);c.fillStyle=g;c.fill();
  rr(1.2,1.2,O-2.4,O-2.4,17);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=.8;c.stroke();
  rr(pad-2,pad-2,B+4,B+4,13);c.fillStyle=gdMix(p.a,'#000008',.25);c.fill();
  c.save();rr(pad-2,pad-2,B+4,B+4,13);c.clip();
  for(let r=0;r<n;r++)for(let k=0;k<n;k++){const x=pad+k*z,y=pad+r*z;g=c.createLinearGradient(0,y,0,y+z);const a=(r+k)%2?.20:.115;g.addColorStop(0,gdHex(p.c,a*.7));g.addColorStop(1,gdHex(p.c,a*1.25));c.fillStyle=g;rr(x+1,y+1,z-2,z-2,z*.17);c.fill()}
  g=c.createLinearGradient(0,pad,0,pad+B*.12);g.addColorStop(0,'rgba(0,0,12,.6)');g.addColorStop(1,'rgba(0,0,12,0)');c.fillStyle=g;c.fillRect(0,0,O,O*.2);
  c.restore();
  return cv}

/* ================= Dig mode: dirt, stone and slate blocks, and the treasure buried in them ================= */
GD_STAGES.push({n:'Mine',a:'#110a0a',b:'#4b2a1a',c:'#d8842c',d:'#ffdc98',f:'#1d110c'});
const GD_ROCK=[null,['#a8693a','#7a4523','#4a2712','#d79a5e'],['#8f9bb4','#626d88','#363e55','#cfd9ec'],['#5a4c86','#3a2f62','#1c1538','#a996ea']];
function gdRock(z,hp,seed,cracked){
  const cv=gdCv(z,z),c=cv.getContext('2d'),R=gdRnd(seed*97+hp*13+5),[m,d,k,l]=GD_ROCK[hp];c.scale(z/100,z/100);
  const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
  rr(1,2,98,97,17);c.fillStyle=k;c.fill();
  rr(1,1,98,92,17);let g=c.createLinearGradient(0,0,0,94);g.addColorStop(0,m);g.addColorStop(1,d);c.fillStyle=g;c.fill();
  c.save();c.clip();
  // lumps: a dark underside with a lit top, so the block looks packed and chunky
  for(let i=0;i<(hp===1?13:8);i++){const x=R()*100,y=8+R()*82,r=(hp===1?7:11)+R()*11,n=hp===1?9:6,a0=R()*6;
    const sh=(dy,s)=>{c.beginPath();for(let q=0;q<n;q++){const a=a0+q/n*GD_TAU,w=r*s*(.82+((q*7+i)%5)*.07);c.lineTo(x+Math.cos(a)*w,y+dy+Math.sin(a)*w*.78)}c.closePath()};
    c.fillStyle=gdHex(k,.55);sh(3.5,1.06);c.fill();g=c.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,gdMix(m,l,.55));g.addColorStop(.5,m);g.addColorStop(1,d);c.fillStyle=g;sh(0,1);c.fill()}
  if(hp===1)for(let i=0;i<16;i++){c.fillStyle=gdHex(i%3?k:l,.5);c.beginPath();c.arc(R()*100,R()*94,1+R()*1.8,0,GD_TAU);c.fill()}
  if(hp===3)for(let i=0;i<3;i++){const x=18+R()*64,y=18+R()*58,h=9+R()*7;c.save();c.translate(x,y);c.rotate(R()*1.6-.8);c.fillStyle='#8f6bff';c.beginPath();c.moveTo(0,-h);c.lineTo(h*.5,-h*.2);c.lineTo(h*.36,h*.7);c.lineTo(-h*.36,h*.7);c.lineTo(-h*.5,-h*.2);c.closePath();c.fill();c.fillStyle='#d3c2ff';c.beginPath();c.moveTo(0,-h);c.lineTo(-h*.5,-h*.2);c.lineTo(-h*.1,h*.7);c.closePath();c.fill();c.restore()}
  g=c.createLinearGradient(0,60,0,94);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=g;c.fillRect(0,0,100,100);
  if(cracked){c.lineCap=c.lineJoin='round';for(const[w,s,o]of[[5,gdHex(k,.95),0],[1.4,gdHex(l,.6),2.2]]){c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(50+o,4);c.lineTo(43+o,26);c.lineTo(56+o,45);c.lineTo(46+o,66);c.lineTo(52+o,92);c.moveTo(56+o,45);c.lineTo(78+o,37);c.lineTo(96+o,48);c.moveTo(43+o,26);c.lineTo(20+o,34);c.lineTo(6+o,26);c.moveTo(46+o,66);c.lineTo(25+o,76);c.stroke()}}
  c.restore();
  rr(2.500,2.500,95,89,15);c.strokeStyle=gdHex(l,.5);c.lineWidth=2.200;c.stroke();
  return cv}

const GD_LOOT={nug:'Gold nugget',coin:'Gold coins',pick:'Extra moves',crown:'Lost Crown',cup:'Golden Goblet',ring:'Signet Ring',mask:'Sun Mask',lamp:'Old Lamp',shell:'Ammonite',key:'Vault Key',egg:'Jeweled Egg'};
const GD_RELICS=['crown','cup','ring','mask','lamp','shell','key','egg'];
/* drawn in a box about 100 wide, centred on 0,0 */
function gdLootArt(c,k){
  const G=(y0,y1,s)=>{const g=c.createLinearGradient(-20,y0,14,y1);(s||[[0,'#fff3b4'],[.3,'#ffd24a'],[.62,'#ef9d1b'],[1,'#a95a08']]).forEach(q=>g.addColorStop(q[0],q[1]));return g};
  const E=(x,y,a,b,r)=>{c.beginPath();c.ellipse(x,y,a,b,r||0,0,GD_TAU)},O='#4a2404';
  const F=(f,w)=>{c.lineWidth=w||5;c.lineJoin='round';c.strokeStyle=O;c.stroke();c.fillStyle=f;c.fill()};
  const poly=(...p)=>{c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));c.closePath()};
  const jew=(x,y,r,col)=>{E(x,y,r,r);F(col,3);c.fillStyle='rgba(255,255,255,.85)';E(x-r*.32,y-r*.36,r*.3,r*.22,-.6);c.fill()};
  const sh=(x,y,a,b,r)=>{c.fillStyle='rgba(255,255,255,.7)';E(x,y,a,b,r);c.fill()};
  c.lineCap='round';
  if(k==='nug'){for(const[x,y,s]of[[-17,10,.8],[16,13,.72],[1,-9,1]]){c.save();c.translate(x,y);c.scale(s,s);poly([-24,6],[-17,-15],[3,-23],[22,-11],[25,9],[8,22],[-14,20]);F(G(-22,22));c.fillStyle='rgba(255,250,205,.75)';poly([-17,-13],[2,-21],[5,-6],[-10,1]);c.fill();c.fillStyle='rgba(140,66,0,.32)';poly([5,-6],[24,8],[8,21],[-3,8]);c.fill();c.restore()}}
  else if(k==='coin'){for(let i=0;i<4;i++){const y=26-i*13,x=(i%2?3:-3);E(x,y+5,29,12);F('#b8690c');E(x,y,29,12);F(G(y-12,y+12))}c.strokeStyle='rgba(150,76,4,.75)';c.lineWidth=2.500;E(3,-13,20,7.500);c.stroke();sh(-10,-17,8,2.500,-.15)}
  else if(k==='pick'){c.save();c.rotate(.7);c.strokeStyle=O;c.lineWidth=15;c.beginPath();c.moveTo(0,-20);c.lineTo(0,38);c.stroke();c.strokeStyle='#c98345';c.lineWidth=9;c.stroke();c.beginPath();c.moveTo(-42,-7);c.quadraticCurveTo(0,-47,42,-7);c.quadraticCurveTo(0,-26,-42,-7);c.closePath();F(G(-36,0,[[0,'#f4fbff'],[.5,'#a9bdd6'],[1,'#5e7090']]),6);c.restore()}
  else if(k==='crown'){poly([-35,24],[-40,-18],[-19,0],[0,-32],[19,0],[40,-18],[35,24]);F(G(-32,26));c.beginPath();c.rect(-35,15,70,14);F(G(14,30));jew(0,22,5.500,'#ff2a4a');jew(-20,22,4.500,'#2f7bff');jew(20,22,4.500,'#17d47c');for(const[x,y]of[[-40,-20],[0,-34],[40,-20]])jew(x,y,5,'#ffd957');sh(-14,2,3,10,.3)}
  else if(k==='cup'){c.beginPath();c.moveTo(-5,8);c.lineTo(-5,26);c.lineTo(-20,35);c.lineTo(20,35);c.lineTo(5,26);c.lineTo(5,8);c.closePath();F(G(8,36));c.beginPath();c.moveTo(-28,-32);c.bezierCurveTo(-28,8,-12,14,0,14);c.bezierCurveTo(12,14,28,8,28,-32);c.closePath();F(G(-32,14));E(0,-32,28,7);F('#8a3f06',4);E(0,-31,22,4);c.fillStyle='#c4183a';c.fill();jew(0,-9,7,'#b04bff');sh(-17,-14,3,11,.12)}
  else if(k==='ring'){c.lineWidth=17;c.strokeStyle=O;E(0,12,24,24);c.stroke();c.lineWidth=11;c.strokeStyle=G(-14,38);c.stroke();poly([-19,-18],[-10,-33],[10,-33],[19,-18],[0,3]);F('#22b7ff');c.fillStyle='rgba(255,255,255,.65)';poly([-19,-18],[-10,-33],[-3,-18]);c.fill();c.fillStyle='rgba(0,30,130,.3)';poly([7,-18],[19,-18],[0,3]);c.fill()}
  else if(k==='mask'){for(let i=0;i<12;i++){c.save();c.rotate(i/12*GD_TAU);poly([-8,-27],[0,-44],[8,-27]);F(G(-44,-27),4);c.restore()}E(0,0,28,30);F(G(-30,30));c.fillStyle='#5b2703';E(-11,-5,6.500,4.500,.2);c.fill();E(11,-5,6.500,4.500,-.2);c.fill();c.fillStyle='#38e8d8';E(-11,-5,2.800,2.800);c.fill();E(11,-5,2.800,2.800);c.fill();c.strokeStyle='#7a3a05';c.lineWidth=3;c.beginPath();c.moveTo(0,-4);c.lineTo(-4,9);c.lineTo(4,9);c.moveTo(-10,17);c.quadraticCurveTo(0,23,10,17);c.stroke();jew(0,-19,4.500,'#ff2a4a');sh(-17,-15,3,7,.7)}
  else if(k==='lamp'){c.strokeStyle=O;c.lineWidth=11;c.beginPath();c.arc(-31,4,11,.6,5.200);c.stroke();c.strokeStyle='#ef9d1b';c.lineWidth=5.500;c.stroke();c.beginPath();c.moveTo(-28,0);c.quadraticCurveTo(0,-17,22,-4);c.quadraticCurveTo(34,-6,45,-19);c.quadraticCurveTo(43,4,25,14);c.quadraticCurveTo(0,29,-20,16);c.closePath();F(G(-16,24));poly([-14,22],[14,22],[21,33],[-21,33]);F(G(20,34));c.beginPath();c.arc(0,-9,14,Math.PI,0);c.closePath();F(G(-24,-8));jew(0,-27,4.500,'#17d47c');sh(-12,0,9,3,-.25)}
  else if(k==='shell'){E(0,2,34,33);F(G(-32,34,[[0,'#ffe9d2'],[.4,'#e9a878'],[1,'#8a4a35']]));c.strokeStyle='rgba(88,36,24,.8)';c.lineWidth=3.500;c.beginPath();for(let i=0;i<70;i++){const a=i*.24,r=33*Math.exp(-i*.038);c.lineTo(Math.cos(a)*r,2+Math.sin(a)*r)}c.stroke();c.lineWidth=2;for(let i=0;i<20;i++){const a=i/20*GD_TAU,r=33*Math.exp(-(a/.24)*.038);c.beginPath();c.moveTo(Math.cos(a)*r*.96,2+Math.sin(a)*r*.96);c.lineTo(Math.cos(a+.1)*r*.5,2+Math.sin(a+.1)*r*.5);c.stroke()}sh(-15,-15,9,3.500,-.7)}
  else if(k==='key'){c.save();c.rotate(.72);c.beginPath();c.rect(-4.500,-8,9,46);F(G(-8,38));c.beginPath();c.rect(4,20,12,6.500);F('#f2a41f',4);c.beginPath();c.rect(4,31,15,6.500);F('#f2a41f',4);c.lineWidth=15;c.strokeStyle=O;E(0,-23,14,14);c.stroke();c.lineWidth=9;c.strokeStyle=G(-38,-8);c.stroke();jew(0,-23,6,'#ff2a4a');c.restore()}
  else if(k==='egg'){c.beginPath();c.moveTo(0,-37);c.bezierCurveTo(26,-32,34,30,0,31);c.bezierCurveTo(-34,30,-26,-32,0,-37);F(G(-37,31,[[0,'#d7fff6'],[.35,'#2fd3c0'],[1,'#07605f']]));c.save();c.clip();c.strokeStyle='#ffcf4a';c.lineWidth=5;for(const y of[-15,12]){c.beginPath();c.moveTo(-36,y);c.quadraticCurveTo(0,y+11,36,y);c.stroke()}c.restore();for(const x of[-13,0,13])jew(x,3+(x?-1:0),4.500,x?'#fff':'#ff2a4a');poly([-15,30],[15,30],[20,39],[-20,39]);F(G(29,40));sh(-11,-20,3.500,9,.35)}
}
const gdLootMade={};
function gdLoot(k,z){z=Math.round(z);const id=k+z;if(gdLootMade[id])return gdLootMade[id];const cv=gdCv(z,z),c=cv.getContext('2d');c.translate(z/2,z/2);c.scale(z/100,z/100);c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=z*.06;c.shadowOffsetY=z*.03;gdLootArt(c,k);c.restore();return gdLootMade[id]=cv}
/* a medal: gold hexagon rim around a stone (or an empty dark setting when locked) */
function gdMedal(c,w,im,on){c.save();c.translate(w/2,w/2);c.scale(w/100,w/100);const hx=r=>{c.beginPath();for(let i=0;i<6;i++){const a=i/6*GD_TAU-Math.PI/2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.lineJoin='round'};
  let g=c.createLinearGradient(-30,-45,30,45);(on?[[0,'#fff4bd'],[.3,'#ffcb45'],[.6,'#d98614'],[1,'#ffdf80']]:[[0,'#5a669c'],[1,'#323b6b']]).forEach(q=>g.addColorStop(...q));
  hx(43);c.strokeStyle=on?'#5b2f05':'#151b40';c.lineWidth=9;c.stroke();c.fillStyle=g;c.fill();c.strokeStyle=g;c.lineWidth=5;c.stroke();hx(34);g=c.createLinearGradient(0,-34,0,34);g.addColorStop(0,on?'#141c58':'#141a3c');g.addColorStop(1,on?'#3550c4':'#1d2550');c.fillStyle=g;c.fill();
  if(im){if(!on){c.globalAlpha=.22}c.drawImage(im,-32,-32,64,64);c.globalAlpha=1}
  if(!on){c.fillStyle='#aebcf5';c.strokeStyle='#aebcf5';c.lineWidth=4;c.beginPath();c.rect(-9,-2,18,14);c.fill();c.beginPath();c.arc(0,-3,6,Math.PI,0);c.stroke()}
  c.restore()}

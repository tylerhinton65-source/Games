'use strict';
/* Jigsaw scenes for Tyler's Games — every picture is drawn in code (SVG, 300×400 portrait), so the app stays tiny.
   To add a batch: push more {id,name,svg()} objects onto JG_SCENES. Ids are saved in progress/best times, so never rename one. */
const JG_SCENES=(()=>{
  const r1=n=>Math.round(n*10)/10;
  const rng=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
  const open=(defs,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400"><defs>${defs}</defs>${body}</svg>`;
  const lin=(id,stops,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`;
  const rad=(id,stops,cx=.5,cy=.5,r=.5)=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}"${a!=null?` stop-opacity="${a}"`:''}/>`).join('')}</radialGradient>`;
  const pineD=(x,y,h,w)=>`M${r1(x)} ${r1(y-h)}L${r1(x+w*.5)} ${r1(y-h*.62)}L${r1(x+w*.28)} ${r1(y-h*.62)}L${r1(x+w*.8)} ${r1(y-h*.3)}L${r1(x+w*.5)} ${r1(y-h*.3)}L${r1(x+w)} ${r1(y-h*.05)}L${r1(x-w)} ${r1(y-h*.05)}L${r1(x-w*.5)} ${r1(y-h*.3)}L${r1(x-w*.8)} ${r1(y-h*.3)}L${r1(x-w*.28)} ${r1(y-h*.62)}L${r1(x-w*.5)} ${r1(y-h*.62)}Z`;
  const pine=(x,y,h,c,trunk='#3a2716',snow)=>{const w=h*.36;let s=`<rect x="${r1(x-h*.035)}" y="${r1(y-h*.08)}" width="${r1(h*.07)}" height="${r1(h*.1)}" fill="${trunk}"/><path d="${pineD(x,y,h,w)}" fill="${c}"/>`;
    if(snow){s+=`<path d="M${r1(x)} ${r1(y-h)}L${r1(x+w*.24)} ${r1(y-h*.8)}L${r1(x+w*.06)} ${r1(y-h*.77)}L${r1(x-w*.1)} ${r1(y-h*.82)}L${r1(x-w*.24)} ${r1(y-h*.8)}Z" fill="${snow}"/>`;
      [[.62,.5],[.3,.8],[.05,1]].forEach(([k,ww])=>{s+=`<path d="M${r1(x-w*ww)} ${r1(y-h*k)}Q${r1(x)} ${r1(y-h*k-h*.05)} ${r1(x+w*ww)} ${r1(y-h*k)}" stroke="${snow}" stroke-width="${r1(h*.035)}" fill="none" stroke-linecap="round"/>`})}
    return s};
  const cloud=(x,y,s,c,o=1)=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})" fill="${c}" opacity="${o}"><ellipse cx="0" cy="0" rx="24" ry="9"/><ellipse cx="-11" cy="-5" rx="12" ry="9"/><ellipse cx="7" cy="-9" rx="13" ry="11"/><ellipse cx="19" cy="-2" rx="10" ry="7"/></g>`;
  const stars=(R,n,x0,y0,w,h,cols=['#fff'])=>{let s='';for(let i=0;i<n;i++){const x=x0+R()*w,y=y0+R()*h,r=.3+R()*R()*1.4;s+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${cols[i%cols.length]}" opacity="${r1(.4+R()*.6)}"/>`}return s};
  const sparkle=(x,y,s,c='#fff')=>`<path d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="${c}"/>`;

  // a standing buck, origin = between the hooves, ~60 tall (Snowy Cabin, Fall Aspens)
  const deer=(x,y,k,sh='#4a2a10')=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="21" ry="3.4" fill="${sh}" opacity=".4"/>
      <path d="M-9 -16L-8 -1M10 -16L9 -1" stroke="#6a3a1c" stroke-width="2.4" stroke-linecap="round"/><path d="M-13 -18L-12.5 -9L-13.5 0M13 -18L13.5 0" stroke="#8a4e27" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <path d="M-17 -22Q-16 -29 -6 -28Q4 -27 9 -29L15 -42L21 -39Q19 -28 16 -20Q12 -14 2 -15Q-8 -13 -13 -15Q-18 -17 -17 -22Z" fill="#9a5a2e"/><path d="M-10 -15.5Q2 -18 12 -16Q6 -13.5 2 -14.5Q-6 -13 -10 -15.5Z" fill="#e0b488"/><path d="M15 -33Q18 -30 17 -24" stroke="#e0b488" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M-17 -24Q-21 -23 -20 -18Q-17 -19 -16 -21Z" fill="#fff"/>
      <path d="M14 -42Q16 -47 21 -45L28 -41Q29 -38.5 26 -38L19 -37Z" fill="#9a5a2e"/><circle cx="28" cy="-40.5" r="1.2" fill="#22140c"/><circle cx="20.5" cy="-42.5" r="1" fill="#111"/><path d="M15 -43Q9 -45 8 -48Q13 -48 17 -45Z" fill="#8a4e27"/>
      <path d="M17 -45Q12 -52 15 -59M14.5 -52L9 -56M19 -45.5Q21 -52 27 -56M22 -51L21 -58" stroke="#5e3a1e" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>`;

  /* ---------- Benji (copied from index.html so this file stands alone): origin = bottom centre, ~115 tall ---------- */
  function benji(){
    const W='#e6cfa2',WD='#d2b47e',L='#e9cf9f',LL='#f5e8cc',DK='#2a1a10',IN='#d9a08a',CH='#f3e6c8';
    return `<path d="M17 -16 Q30 -26 27 -46" stroke="${WD}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="27" cy="-47" r="5.5" fill="${W}"/>
    <ellipse cx="16" cy="-13" rx="13" ry="13" fill="${WD}"/><path d="M0 -60 C14 -60 24 -46 23 -28 C22 -10 16 0 0 0 C-16 0 -22 -10 -23 -28 C-24 -46 -14 -60 0 -60Z" fill="${W}"/>
    <rect x="-15" y="-28" width="10" height="26" rx="5" fill="${W}"/><rect x="1" y="-28" width="10" height="26" rx="5" fill="${W}"/>
    <path d="M-2 -58 C8 -58 11 -48 9 -38 C7 -30 3 -27 -2 -27 C-7 -27 -11 -30 -13 -38 C-15 -48 -12 -58 -2 -58Z" fill="${CH}"/>
    <ellipse cx="-10" cy="-2" rx="7" ry="4" fill="${CH}"/><ellipse cx="6" cy="-2" rx="7" ry="4" fill="${CH}"/>
    <path d="M-10 -3 v2 M-13 -3 v1.6 M-7 -3 v1.6 M6 -3 v2 M3 -3 v1.6 M9 -3 v1.6" stroke="${WD}" stroke-width=".8" stroke-linecap="round"/>
    <g transform="translate(-2,-74) scale(1.22) translate(2,74)"><g transform="translate(-2,-90) scale(.82) translate(2,92)">
      <path d="M-19 -82 L-20 -88 Q-18 -104 -12 -108 Q-6 -102 -5 -92 L-6 -82Z" fill="${W}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-12 -108 Q-20 -106 -25 -99 Q-18 -98 -12 -102Z" fill="${WD}" stroke="${WD}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M-15 -95 Q-13 -101 -11 -103 Q-9 -99 -9 -95Z" fill="${IN}"/>
      <path d="M3 -82 L2 -93 Q8 -110 15 -116 Q21 -104 20 -90 L18 -82Z" fill="${W}" stroke="${W}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M7 -93 Q11 -104 14.5 -109 Q17 -100 16 -92Z" fill="${IN}"/></g>
      <ellipse cx="-2" cy="-77" rx="18.5" ry="17.5" fill="${L}"/><path d="M-12 -92 Q-6 -100 0 -93 Q4 -99 9 -92 Q0 -88 -12 -92Z" fill="${LL}"/>
      <path d="M-15 -84 q4 -2.5 8 -.5 M2 -84.5 q4 -2 8 .8" stroke="${LL}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M-13 -68 Q-14 -58 -2 -57 Q10 -58 9 -68 Q-2 -63 -13 -68Z" fill="${LL}"/><ellipse cx="-2" cy="-70" rx="10" ry="6.5" fill="${LL}"/>
      <ellipse cx="-9" cy="-79" rx="3.1" ry="3.5" fill="${DK}"/><ellipse cx="5" cy="-79" rx="3.1" ry="3.5" fill="${DK}"/>
      <circle cx="-8" cy="-80.3" r="1" fill="#fff"/><circle cx="6" cy="-80.3" r="1" fill="#fff"/>
      <path d="M-6.8 -73.5 Q-2 -76.5 2.8 -73.5 Q2.8 -69.5 -2 -68 Q-6.8 -69.5 -6.8 -73.5Z" fill="#121212"/><ellipse cx="-3.4" cy="-73.6" rx="1.4" ry=".8" fill="#fff" opacity=".5"/>
      <path d="M-2 -68 v2" stroke="#3a2a20" stroke-width="1.3" stroke-linecap="round"/><path d="M-8 -66 Q-2 -61 4 -66 Q-2 -63.5 -8 -66Z" fill="#3a2a20"/><path d="M-5.5 -65 Q-6.2 -56 -2 -56 Q2.2 -56 1.5 -65Z" fill="#e8768a"/><path d="M-2 -64 v5" stroke="#c9566b" stroke-width=".9" stroke-linecap="round"/></g>`;
  }

  /* ---------- 1. Canyon Sunset ---------- */
  function canyon(){
    const R=rng(7);
    const defs=lin('sk',[[0,'#1d2462'],[.3,'#5b3a8e'],[.52,'#c9548d'],[.66,'#f4925a'],[.74,'#ffd27f']])
      +rad('sun',[[0,'#fff7d0'],[.18,'#ffe08a'],[.45,'#ffb35e',.55],[1,'#ff9a50',0]])
      +lin('m1',[[0,'#c06a8a'],[1,'#8e4a77']])+lin('m2',[[0,'#8a3f6c'],[1,'#5f2b5c']])
      +lin('bt',[[0,'#d8653a'],[.6,'#a8432a'],[1,'#7d2c22']])+lin('pl',[[0,'#b4553a'],[1,'#8c3a26']])
      +lin('rk',[[0,'#f09a58'],[.5,'#c55a32'],[1,'#7e321f']],1,1)+lin('rv',[[0,'#ffd08a'],[.4,'#f08a72'],[1,'#7a4a9a']])
      +lin('sl',[[0,'#e8894b'],[1,'#9a3e24']]);
    let b=`<rect width="300" height="400" fill="url(#sk)"/>`+stars(R,40,0,0,300,90,['#fff','#ffe6f0']);
    b+=`<circle cx="200" cy="226" r="70" fill="url(#sun)"/><circle cx="200" cy="226" r="20" fill="#fff0b8"/>`;
    [[60,120,60,.35,'#e6a0c8'],[220,96,50,.3,'#d58fc4'],[120,170,70,.5,'#f7a7a0'],[250,182,46,.55,'#ffc19a'],[40,190,40,.45,'#f7a7a0']].forEach(([x,y,w,o,c])=>{
      b+=`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="3.2" fill="${c}" opacity="${o}"/><ellipse cx="${x+w*.3}" cy="${y-4}" rx="${w*.55}" ry="2.4" fill="${c}" opacity="${o*.8}"/>`});
    b+=`<path d="M0 250V222L14 222L18 214L48 213L52 220L84 222L92 210L132 208L136 218L176 220L180 212L214 211L220 220L250 221L256 212L288 210L292 218L300 218V250Z" fill="url(#m1)"/>`;
    b+=`<path d="M0 262V238L30 236L34 230L70 229L76 238L118 240L124 232L160 231L164 240L210 241L216 234L262 233L268 241L300 240V262Z" fill="url(#m2)"/>`;
    b+=`<rect y="256" width="300" height="144" fill="url(#pl)"/>`;
    for(let i=0;i<70;i++)b+=`<ellipse cx="${r1(R()*300)}" cy="${r1(262+R()*50)}" rx="${r1(1+R()*2)}" ry="${r1(.6+R())}" fill="#5e3a22" opacity=".55"/>`;
    // buttes and a spire
    const butte=(x0,x1,top,lean)=>{let s=`<path d="M${x0} 300L${x0+6} ${top+10}L${x0+12} ${top}L${x1-12} ${top-2}L${x1-6} ${top+8}L${x1} 300Z" fill="url(#bt)"/>`;
      for(let y=top+12;y<296;y+=9+R()*6)s+=`<path d="M${r1(x0+8)} ${r1(y)}L${r1(x1-8)} ${r1(y+lean)}" stroke="#6e2418" stroke-width="${r1(1+R()*1.3)}" opacity=".35"/>`;
      s+=`<path d="M${x0+12} ${top}L${x1-12} ${top-2}L${x1-10} ${top+3}L${x0+11} ${top+5}Z" fill="#f2a06a" opacity=".7"/>`;return s};
    b+=butte(36,118,236,-1)+butte(186,268,252,1);
    b+=`<path d="M138 300L144 266L147 252L152 248L156 254L159 268L164 300Z" fill="url(#bt)"/><path d="M147 252L152 248L156 254L151 256Z" fill="#f2a06a" opacity=".8"/>`;
    // river
    b+=`<path d="M150 300C120 312 130 330 168 340C210 352 220 372 180 400L250 400C280 372 262 346 220 334C186 324 178 312 172 300Z" fill="url(#rv)"/>`;
    b+=`<clipPath id="rvc"><path d="M150 300C120 312 130 330 168 340C210 352 220 372 180 400L250 400C280 372 262 346 220 334C186 324 178 312 172 300Z"/></clipPath><g clip-path="url(#rvc)">`;
    for(let i=0;i<14;i++){const y=306+i*7,x=170+Math.sin(i*.8)*26;b+=`<path d="M${r1(x)} ${y}h${r1(6+R()*12)}" stroke="#fff3d6" stroke-width="1" opacity="${r1(.25+R()*.35)}" stroke-linecap="round"/>`}b+=`</g>`;
    // right slickrock
    b+=`<path d="M210 400C232 370 262 350 300 338V400Z" fill="url(#sl)"/>`;
    for(let i=0;i<6;i++)b+=`<path d="M${r1(236+i*11)} ${r1(372-i*4)}q6 8 2 20" stroke="#7e321f" stroke-width="1.2" fill="none" opacity=".5"/>`;
    // arch on the left
    b+=`<path d="M0 400V346C34 338 80 340 120 352C140 360 150 380 156 400Z" fill="#7e321f"/>`;
    b+=`<path d="M14 356C10 300 22 248 66 244C110 248 122 300 118 356L98 356C98 312 88 282 66 280C44 282 34 312 34 356Z" fill="url(#rk)"/>`;
    b+=`<path d="M16 350C14 300 26 252 64 246C40 256 26 296 24 350Z" fill="#ffc189" opacity=".55"/><path d="M98 354C98 314 90 286 70 280C92 290 102 316 104 354Z" fill="#5e2418" opacity=".35"/>`;
    for(let y=262;y<352;y+=10)b+=`<path d="M${y<300?40-(y-262)*.3:20} ${y}h8" stroke="#8a3a22" stroke-width="1" opacity=".4"/>`;
    // junipers and sage
    const bush=(x,y,s,c1,c2)=>`<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-7" cy="0" r="7" fill="${c1}"/><circle cx="4" cy="-4" r="8" fill="${c2}"/><circle cx="10" cy="2" r="6" fill="${c1}"/><circle cx="0" cy="3" r="6" fill="${c1}"/></g>`;
    b+=bush(244,356,1.3,'#2f4a2e','#46693a')+bush(282,348,1,'#2f4a2e','#46693a')+bush(228,388,1.6,'#3a5a35','#56804a')+bush(132,384,1.2,'#3a5a35','#56804a')+bush(18,384,1.1,'#2f4a2e','#46693a')+bush(76,296,.6,'#3d4f31','#56704a')+bush(270,306,.55,'#3d4f31','#56704a');
    // birds
    [[90,150],[104,142],[116,156]].forEach(([x,y])=>b+=`<path d="M${x-5} ${y-2}q5 -3 5 2q0 -5 5 -2" stroke="#3a1f40" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
    // detail: hoodoos, a hiker under the arch, paintbrush flowers, a lizard, slickrock speckles
    [[128,300,6,20],[194,315,5,16],[134,302,4,12]].forEach(([x,y,w,h])=>b+=`<path d="M${x-w} ${y}L${x-w*.6} ${y-h*.7}Q${x} ${y-h*1.1} ${x+w*.6} ${y-h*.7}L${x+w} ${y}Z" fill="#b5502f"/><ellipse cx="${x}" cy="${y-h*.86}" rx="${w*.9}" ry="${w*.45}" fill="#6e3a2a"/>`);
    b+=`<g transform="translate(70 350)" fill="#3a1a14"><circle cx="0" cy="-15" r="2"/><path d="M-2 -13H2L2.6 -6L1.6 0H.6L0 -5L-.6 0H-1.6L-2.6 -6Z"/><rect x="1.6" y="-12.6" width="2.6" height="5" rx="1"/><path d="M-2.6 -11L-5 -6" stroke="#3a1a14" stroke-width="1"/><path d="M-5 -6V0" stroke="#3a1a14" stroke-width=".8"/></g>`;
    for(let i=0;i<70;i++)b+=`<circle cx="${r1(222+R()*78)}" cy="${r1(350+R()*50)}" r="${r1(.5+R()*.9)}" fill="${R()<.5?'#7e321f':'#f7b07a'}" opacity=".55"/>`;
    const brush=(x,y)=>{let t=`<path d="M${x} ${y}V${y-12}" stroke="#4a6a3a" stroke-width="1.2"/>`;for(let k=0;k<4;k++)t+=`<ellipse cx="${x+(k%2?1.4:-1.4)}" cy="${y-9-k*2.4}" rx="1.8" ry="2.4" fill="${k<2?'#e8463a':'#ff7a3a'}"/>`;return t};
    [[256,360],[262,364],[210,392],[220,396],[146,388],[30,390],[36,394]].forEach(([x,y])=>b+=brush(x,y));
    b+=`<g transform="translate(270 378) rotate(-12)"><path d="M-12 0Q-4 -3 4 -1Q10 0 14 -1Q10 2 4 2Q-4 3 -12 0Z" fill="#3e5a3a"/><path d="M-12 0Q-20 2 -26 -3" stroke="#3e5a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-6 -1l-3 -4M-6 1l-3 4M6 -1l3 -4M6 1l3 4" stroke="#3e5a3a" stroke-width="1.3" stroke-linecap="round"/><circle cx="11" cy="-1" r=".8" fill="#fff"/></g>`;
    return open(defs,b);
  }

  /* ---------- 2. Campfire Night ---------- */
  function campfire(){
    const R=rng(21);
    const defs=lin('sk',[[0,'#060a22'],[.45,'#13205a'],[.7,'#2b3a7a']])
      +rad('gl',[[0,'#ffb04a',.75],[.35,'#ff8a2a',.35],[1,'#ff7a1a',0]])
      +`<filter id="bl" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="7"/></filter>`
      +`<mask id="mn"><circle cx="236" cy="58" r="15" fill="#fff"/><circle cx="243" cy="52" r="13" fill="#000"/></mask>`
      +lin('gr',[[0,'#1f2e2a'],[1,'#121a18']])+lin('tt',[[0,'#f28a3a'],[1,'#c4561c']])+lin('tr',[[0,'#ffffff'],[1,'#d8dde3']]);
    let b=`<rect width="300" height="400" fill="url(#sk)"/>`;
    b+=`<g filter="url(#bl)" transform="rotate(-24 150 120)"><ellipse cx="150" cy="120" rx="200" ry="26" fill="#7f8fd8" opacity=".32"/><ellipse cx="150" cy="122" rx="150" ry="10" fill="#d4dcff" opacity=".35"/></g>`;
    b+=stars(R,170,0,0,300,250,['#ffffff','#fff1d6','#d6e4ff','#ffffff']);
    [[52,40,3.5],[180,28,3],[270,120,2.6],[110,96,2.4],[30,150,2.2]].forEach(([x,y,s])=>b+=sparkle(x,y,s,'#fff8e0'));
    b+=`<circle cx="236" cy="58" r="15" fill="#fff4d2" mask="url(#mn)"/><circle cx="236" cy="58" r="26" fill="#fff4d2" opacity=".08"/>`;
    b+=`<path d="M0 262L36 214L62 230L104 186L146 226L188 198L226 222L268 192L300 210V270H0Z" fill="#26346e"/>`;
    b+=`<path d="M0 270L44 238L84 252L124 228L170 250L214 232L256 250L300 236V280H0Z" fill="#1b2650"/>`;
    // tree line (a clearing in the middle)
    let t='';for(let i=0;i<34;i++){const x=i<17?R()*110-8:190+R()*120,h=50+R()*70;t+=pine(r1(x),r1(276+R()*6),r1(h),'#0c1330','#0c1330')}
    b+=t;
    b+=`<path d="M0 400V278Q150 262 300 278V400Z" fill="url(#gr)"/>`;
    b+=`<ellipse cx="150" cy="346" rx="190" ry="110" fill="url(#gl)"/>`;
    // tent
    b+=`<path d="M22 334L72 262L122 334Z" fill="url(#tt)"/><path d="M72 262L122 334L102 334Z" fill="#9c4416" opacity=".55"/><path d="M60 334L72 290L88 334Z" fill="#ffd77a"/><path d="M60 334L72 290L72 334Z" fill="#ffb84a"/>`;
    b+=`<path d="M72 262L72 252M22 334L8 340M122 334L136 340" stroke="#d9c2a0" stroke-width="1.2"/>`;
    // little travel trailer
    b+=`<rect x="176" y="262" width="112" height="58" rx="16" fill="url(#tr)"/><path d="M176 296H288" stroke="#2f6fa8" stroke-width="7"/><path d="M176 302H288" stroke="#c9443a" stroke-width="2"/>`;
    b+=`<rect x="194" y="272" width="30" height="15" rx="4" fill="#ffd77a"/><path d="M209 272V287" stroke="#c7a057" stroke-width="1.5"/><rect x="246" y="270" width="20" height="46" rx="4" fill="#e3e7ec" stroke="#b8c0c9"/><rect x="250" y="276" width="12" height="9" rx="2" fill="#ffd77a"/>`;
    b+=`<path d="M176 306L160 314H176" fill="#9aa3ad" stroke="#9aa3ad" stroke-width="2"/><circle cx="226" cy="322" r="10" fill="#1a1a1a"/><circle cx="226" cy="322" r="4" fill="#9aa3ad"/>`;
    b+=`<rect x="186" y="256" width="92" height="7" rx="3" fill="#cfd6de"/>`;
    // string lights
    b+=`<path d="M72 262Q130 290 182 264" stroke="#2b2b2b" stroke-width="1" fill="none"/>`;
    const lc=['#ffd34d','#ff6b6b','#7be0ff','#9dff8a'];for(let i=1;i<10;i++){const tt=i/10,x=72+(182-72)*tt,y=262+(1-tt)*(1-tt)*0+2*(1-tt)*tt*28+tt*tt*2;b+=`<circle cx="${r1(x)}" cy="${r1(y+2)}" r="2.6" fill="${lc[i%4]}"/><circle cx="${r1(x)}" cy="${r1(y+2)}" r="6" fill="${lc[i%4]}" opacity=".18"/>`}
    // chairs
    const chair=(x,y,c,f)=>`<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-12 0L-8 -22L10 -22L12 0" fill="none" stroke="#444" stroke-width="1.6"/><rect x="-11" y="-30" width="20" height="16" rx="3" fill="${c}"/><rect x="-13" y="-14" width="24" height="6" rx="2" fill="${c}"/><path d="M-12 0L12 -10M12 0L-12 -10" stroke="#555" stroke-width="1.3"/></g>`;
    b+=chair(96,372,'#3f8a5a',1)+chair(206,376,'#c9443a',-1);
    // fire
    let st='';for(let i=0;i<9;i++){const a=i/9*Math.PI*2;st+=`<ellipse cx="${r1(150+Math.cos(a)*24)}" cy="${r1(364+Math.sin(a)*8)}" rx="7" ry="4.5" fill="${i%2?'#6f747c':'#8a9098'}"/>`}
    b+=st+`<path d="M128 366L172 352M130 352L172 368" stroke="#5a3418" stroke-width="7" stroke-linecap="round"/>`;
    b+=`<path d="M136 360C130 336 146 330 144 310C156 322 162 332 158 344C166 338 164 326 170 320C178 340 170 356 164 362Z" fill="#ff6a1f"/>`;
    b+=`<path d="M142 360C140 344 150 338 150 324C158 336 164 348 158 362Z" fill="#ffa62b"/><path d="M147 361C146 352 151 346 152 338C156 348 158 356 155 362Z" fill="#ffe27a"/>`;
    for(let i=0;i<12;i++)b+=`<circle cx="${r1(140+R()*22)}" cy="${r1(300-R()*60)}" r="${r1(.6+R()*1)}" fill="#ffc04a" opacity="${r1(.4+R()*.6)}"/>`;
    // fireflies + grass
    for(let i=0;i<10;i++){const x=R()*300,y=300+R()*60;b+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="4" fill="#e9ff7a" opacity=".15"/><circle cx="${r1(x)}" cy="${r1(y)}" r="1.3" fill="#f4ffb0"/>`}
    for(let i=0;i<40;i++){const x=R()*300,y=386+R()*16;b+=`<path d="M${r1(x)} ${r1(y)}l-2 -8M${r1(x)} ${r1(y)}l2 -9M${r1(x)} ${r1(y)}l4 -6" stroke="#0e1614" stroke-width="1.2" stroke-linecap="round"/>`}
    // detail: shooting star, lantern, cooler, guitar, marshmallow stick, woodpile
    b+=`<path d="M30 70L92 42" stroke="#fff" stroke-width="1.6" opacity=".55" stroke-linecap="round"/><path d="M70 52L92 42" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="92" cy="42" r="2.4" fill="#fff"/>`;
    b+=`<circle cx="186" cy="282" r="14" fill="#ffcf6a" opacity=".22"/><path d="M186 264V272" stroke="#555" stroke-width="1"/><rect x="181" y="272" width="10" height="14" rx="3" fill="#ffd77a" stroke="#3a3a3a" stroke-width="1.4"/><rect x="180" y="270" width="12" height="3" rx="1" fill="#3a3a3a"/>`;
    b+=`<rect x="244" y="338" width="30" height="20" rx="3" fill="#2f7fd0"/><rect x="244" y="338" width="30" height="7" rx="3" fill="#fff"/><rect x="254" y="335" width="10" height="3" rx="1.5" fill="#ddd"/>`;
    b+=`<g transform="translate(287 350) rotate(-9)"><ellipse cx="0" cy="10" rx="9" ry="11" fill="#c9843e"/><ellipse cx="0" cy="-4" rx="7" ry="8" fill="#c9843e"/><circle cx="0" cy="4" r="3.4" fill="#3a2414"/><rect x="-1.6" y="-36" width="3.2" height="30" fill="#5a3418"/><rect x="-3" y="-42" width="6" height="8" rx="1.4" fill="#3a2414"/></g>`;
    b+=`<path d="M197 367L162 340" stroke="#a0784a" stroke-width="1.6" stroke-linecap="round"/><rect x="157" y="335" width="6" height="7" rx="2" fill="#fff6e6" transform="rotate(-40 160 338)"/>`;
    b+=`<g transform="translate(30 368)">${[[0,0],[12,0],[24,0],[6,-8],[18,-8],[12,-16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5.6" fill="#7a4a24"/><circle cx="${x}" cy="${y}" r="3.4" fill="#c9965a"/><circle cx="${x}" cy="${y}" r="1.2" fill="#9a6a3a"/>`).join('')}</g>`;
    return open(defs,b);
  }

  /* ---------- 3. Snowy Cabin ---------- */
  function cabin(){
    const R=rng(33);
    const defs=lin('sk',[[0,'#1e2858'],[.3,'#4b4f92'],[.52,'#c58fb2'],[.66,'#f2c3a6']])
      +lin('sn',[[0,'#f3f6ff'],[1,'#cdd8f2']])+lin('rf',[[0,'#5a3524'],[1,'#3d2318']])
      +rad('wg',[[0,'#ffd37a',.75],[1,'#ffd37a',0]])+lin('mt',[[0,'#9aa0d4'],[1,'#7378b4']]);
    let b=`<rect width="300" height="400" fill="url(#sk)"/>`+stars(R,40,0,0,300,110);
    b+=cloud(70,150,1.6,'#f2b8c6',.45)+cloud(230,130,1.3,'#e6a7c4',.4)+cloud(160,190,1.1,'#ffd1bd',.5);
    b+=`<path d="M0 238L50 176L86 206L132 150L176 202L214 168L262 210L300 186V250H0Z" fill="url(#mt)"/>`;
    b+=`<path d="M50 176L62 190L56 192L66 204L44 192L38 194ZM132 150L146 168L138 168L150 186L128 172L118 176ZM214 168L226 184L218 184L230 198L208 186L200 188Z" fill="#f4f6ff"/>`;
    b+=`<path d="M0 252L60 222L120 246L180 224L240 244L300 226V262H0Z" fill="#5c6aa6"/>`;
    let t='';for(let i=0;i<26;i++){const x=i<13?R()*96-6:206+R()*100;t+=pine(r1(x),r1(266+R()*10),r1(46+R()*54),'#1f3f3a','#2a1d14','#eef3ff')}
    b+=t;
    b+=`<path d="M0 400V262Q80 250 150 262Q220 274 300 258V400Z" fill="url(#sn)"/>`;
    b+=`<path d="M0 300Q60 290 110 306M180 312Q240 300 300 308" stroke="#b9c6e8" stroke-width="3" fill="none" opacity=".6"/>`;
    // window glow on the snow
    b+=`<ellipse cx="122" cy="346" rx="26" ry="9" fill="url(#wg)"/><ellipse cx="182" cy="346" rx="26" ry="9" fill="url(#wg)"/>`;
    // cabin
    b+=`<rect x="98" y="272" width="110" height="62" fill="#7a4a2b"/>`;
    for(let y=276;y<334;y+=7)b+=`<path d="M98 ${y}H208" stroke="#5b3420" stroke-width="2"/>`;
    for(let y=276;y<334;y+=7)b+=`<circle cx="98" cy="${y+3}" r="3.2" fill="#a8703f" stroke="#5b3420" stroke-width=".8"/><circle cx="208" cy="${y+3}" r="3.2" fill="#a8703f" stroke="#5b3420" stroke-width=".8"/>`;
    b+=`<rect x="180" y="226" width="15" height="34" fill="#8a6050"/><path d="M180 234H195M180 242H195M180 250H195M187 226V234M184 234V242M190 242V250" stroke="#6a4436" stroke-width="1"/><rect x="177" y="222" width="21" height="6" rx="3" fill="#f4f7ff"/>`;
    for(let i=0;i<6;i++)b+=`<circle cx="${r1(190+i*6+Math.sin(i)*4)}" cy="${r1(214-i*14)}" r="${r1(5+i*1.6)}" fill="#e8e6f2" opacity="${r1(.5-i*.07)}"/>`;
    b+=`<path d="M84 276L153 222L222 276Z" fill="url(#rf)"/><path d="M80 278L153 218L226 278L216 280L153 230L90 280Z" fill="#f6f8ff"/><path d="M98 262L153 222L208 262L196 258L153 228L110 258Z" fill="#f6f8ff"/>`;
    [104,122,140,168,186,204].forEach((x,i)=>b+=`<path d="M${x} 277q2 ${4+i%3*2} 4 0" fill="#f6f8ff"/>`);
    b+=`<rect x="110" y="288" width="24" height="20" rx="2" fill="#ffd57a" stroke="#5b3420" stroke-width="3"/><path d="M122 288V308M110 298H134" stroke="#5b3420" stroke-width="2"/>`;
    b+=`<rect x="172" y="288" width="24" height="20" rx="2" fill="#ffd57a" stroke="#5b3420" stroke-width="3"/><path d="M184 288V308M172 298H196" stroke="#5b3420" stroke-width="2"/>`;
    b+=`<rect x="108" y="306" width="28" height="5" rx="2" fill="#f6f8ff"/><rect x="170" y="306" width="28" height="5" rx="2" fill="#f6f8ff"/>`;
    b+=`<rect x="142" y="292" width="22" height="42" rx="2" fill="#4e2c1a"/><circle cx="159" cy="314" r="1.6" fill="#e0b050"/><circle cx="153" cy="301" r="6" fill="none" stroke="#2f7a3f" stroke-width="3"/><path d="M151 306l2 3 2 -3" fill="#d23b33"/>`;
    b+=`<path d="M136 334H170L174 340H132Z" fill="#9a6a44"/>`;
    // path with footprints
    b+=`<path d="M140 340C130 360 110 372 90 400H140C150 376 160 358 166 340Z" fill="#dfe6f8"/>`;
    for(let i=0;i<7;i++){const y=348+i*8,x=150-i*7+(i%2?5:-3);b+=`<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3" fill="#b6c3e6"/>`}
    // fence
    for(let i=0;i<6;i++){const x=6+i*16,y=338+i*4;b+=`<rect x="${x}" y="${y}" width="5" height="26" fill="#6b4a32"/><rect x="${x-1}" y="${y-3}" width="7" height="4" rx="2" fill="#f6f8ff"/>`}
    b+=`<path d="M6 346L96 366M6 356L96 376" stroke="#6b4a32" stroke-width="3"/>`;
    // snowman + sled
    b+=`<ellipse cx="246" cy="372" rx="22" ry="5" fill="#b6c3e6"/><circle cx="246" cy="356" r="17" fill="#fbfcff"/><circle cx="246" cy="330" r="12" fill="#fbfcff"/><circle cx="246" cy="310" r="9" fill="#fbfcff"/>`;
    b+=`<path d="M232 318Q246 326 260 318L262 324Q246 330 230 324Z" fill="#d23b33"/><path d="M254 322L258 340" stroke="#d23b33" stroke-width="5"/><circle cx="243" cy="307" r="1.3" fill="#222"/><circle cx="250" cy="307" r="1.3" fill="#222"/><path d="M246 311l9 2 -9 1Z" fill="#f08a2a"/>`;
    b+=`<rect x="236" y="296" width="20" height="4" rx="1" fill="#222"/><rect x="240" y="286" width="12" height="11" fill="#222"/><path d="M236 334L222 324M256 334L270 322" stroke="#5b3a22" stroke-width="2" stroke-linecap="round"/>`;
    [330,338,346].forEach(y=>b+=`<circle cx="246" cy="${y}" r="1.5" fill="#333"/>`);
    b+=`<g transform="translate(190 380) rotate(-6)"><rect x="0" y="0" width="44" height="7" rx="2" fill="#d23b33"/><path d="M-4 12H44Q50 12 50 6" stroke="#8a8f99" stroke-width="2" fill="none"/><path d="M6 7V12M36 7V12" stroke="#8a8f99" stroke-width="2"/></g>`;
    let fl='';for(let i=0;i<110;i++)fl+=`<circle cx="${r1(R()*300)}" cy="${r1(R()*400)}" r="${r1(.6+R()*1.4)}" fill="#fff" opacity="${r1(.5+R()*.5)}"/>`;
    // detail: Christmas lights on the eaves, icicles, firewood, a deer, a lamp post
    const lc2=['#ff4d4d','#ffd23f','#4dd2ff','#6bff7a','#ff8fe0'];
    for(let i=0;i<=10;i++){const t=i/10,x1=86+(153-86)*t,y1=272+(226-272)*t,x2=153+(220-153)*t,y2=226+(272-226)*t;
      b+=`<circle cx="${r1(x1)}" cy="${r1(y1+3)}" r="2.1" fill="${lc2[i%5]}"/><circle cx="${r1(x1)}" cy="${r1(y1+3)}" r="5" fill="${lc2[i%5]}" opacity=".22"/><circle cx="${r1(x2)}" cy="${r1(y2+3)}" r="2.1" fill="${lc2[(i+2)%5]}"/><circle cx="${r1(x2)}" cy="${r1(y2+3)}" r="5" fill="${lc2[(i+2)%5]}" opacity=".22"/>`}
    for(let i=0;i<16;i++){const x=100+i*7;b+=`<path d="M${x} 272l1.6 ${r1(5+R()*6)}l1.6 ${r1(-5-R()*6)}Z" fill="#e6f2ff"/>`}
    b+=`<g transform="translate(64 334)"><rect x="-4" y="-28" width="34" height="28" fill="#5b3420"/>${[[0,-4],[8,-4],[16,-4],[24,-4],[4,-12],[12,-12],[20,-12],[0,-20],[8,-20],[16,-20],[24,-20]].map(([x,y])=>`<circle cx="${x+1}" cy="${y}" r="4" fill="#a8703f" stroke="#5b3420" stroke-width=".8"/><circle cx="${x+1}" cy="${y}" r="1.4" fill="#7a4a2b"/>`).join('')}<path d="M-6 -28H32V-31H-6Z" fill="#f6f8ff"/></g>`;
    b+=deer(33,304,.78,'#8fa0d0');
    b+=`<circle cx="114" cy="362" r="16" fill="#ffd37a" opacity=".22"/><path d="M114 396V368" stroke="#2a2a30" stroke-width="2.4"/><path d="M108 368H120L118 358H110Z" fill="#2a2a30"/><rect x="110.5" y="359.5" width="7" height="8" fill="#ffe08a"/><path d="M109 358L114 354L119 358Z" fill="#f6f8ff"/>`;
    return open(defs,b+fl);
  }

  /* ---------- 4. Mountain Lake ---------- */
  function lake(){
    const R=rng(44);
    const defs=lin('sk',[[0,'#4fa3e6'],[.4,'#9fd2f4'],[.55,'#e6f5ff']])
      +lin('lk',[[0,'#4b97cf'],[1,'#255f93']])+lin('md',[[0,'#68b552'],[1,'#3f7f37']])
      +lin('mt',[[0,'#7f8fb2'],[1,'#5d6a8c']])
      +`<clipPath id="lc"><rect x="0" y="230" width="300" height="100"/></clipPath>`;
    let b=`<rect width="300" height="400" fill="url(#sk)"/>`;
    b+=cloud(60,70,1.5,'#fff',.95)+cloud(210,46,1.2,'#fff',.9)+cloud(250,110,.9,'#fff',.85)+cloud(120,120,.8,'#fff',.8);
    const mtn=`<path d="M10 232L66 162L90 176L140 92L168 124L188 108L240 168L266 158L300 182V232Z" fill="url(#mt)"/>
      <path d="M140 92L168 124L160 232L118 232ZM188 108L240 168L230 232L196 232Z" fill="#4a5677" opacity=".55"/>
      <path d="M140 92L154 110L146 112L160 128L140 118L130 126L124 118ZM188 108L200 122L194 124L206 138L188 128L180 132ZM66 162L76 174L68 174L60 170Z" fill="#f7faff"/>`;
    let forest='';for(let i=0;i<60;i++){const x=i*5.2-4+R()*3,h=14+R()*18;forest+=pine(r1(x),r1(236+R()*3),r1(h),i%3?'#2c6542':'#22553a','#2a1d14')}
    const hill=`<path d="M0 236Q70 214 140 230Q220 214 300 232V240H0Z" fill="#3f7d48"/>`;
    b+=mtn+hill+forest;
    b+=`<rect y="236" width="300" height="94" fill="url(#lk)"/>`;
    b+=`<g clip-path="url(#lc)" opacity=".42"><g transform="translate(0 474) scale(1 -1)">${mtn}${hill}${forest}</g></g>`;
    for(let i=0;i<28;i++){const y=244+R()*80,x=R()*280;b+=`<path d="M${r1(x)} ${r1(y)}h${r1(8+R()*20)}" stroke="#e8f6ff" stroke-width="1" opacity="${r1(.2+R()*.4)}" stroke-linecap="round"/>`}
    // canoe
    b+=`<ellipse cx="178" cy="290" rx="26" ry="3" fill="#163a5c" opacity=".4"/><path d="M152 282Q178 294 206 282L202 288Q178 296 156 288Z" fill="#d2452f"/><path d="M152 282Q178 290 206 282" stroke="#f08a6a" stroke-width="1.4" fill="none"/>`;
    b+=`<path d="M170 286L186 268" stroke="#8a5a32" stroke-width="2"/><path d="M184 266l6 -6 2 3 -6 5Z" fill="#8a5a32"/><circle cx="175" cy="276" r="4" fill="#f2c39a"/><path d="M171 286Q175 278 180 286Z" fill="#2f6fa8"/><path d="M171 274q4 -6 8 0Z" fill="#f2d23a"/>`;
    // meadow + flowers
    b+=`<path d="M0 400V318Q80 306 150 320Q230 334 300 312V400Z" fill="url(#md)"/>`;
    b+=`<ellipse cx="40" cy="322" rx="18" ry="7" fill="#8a8f99"/><ellipse cx="36" cy="319" rx="10" ry="4" fill="#a9aeb8"/><ellipse cx="212" cy="334" rx="12" ry="5" fill="#8a8f99"/>`;
    const fc=['#8a5cc9','#ffd23f','#e8463a','#ffffff','#ff8fc0','#ffa53b'];
    let fw='';for(let i=0;i<240;i++){const y=326+Math.pow(R(),.8)*74,x=R()*300,s=.6+(y-326)/74*1.6;const c=fc[(R()*fc.length)|0];
      fw+=`<path d="M${r1(x)} ${r1(y)}v${r1(s*4)}" stroke="#2f6b2a" stroke-width="${r1(s*.5)}"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(s*1.3)}" fill="${c}"/>`}
    for(let i=0;i<10;i++){const x=10+R()*280,y=360+R()*34;for(let k=0;k<6;k++)fw+=`<circle cx="${r1(x)}" cy="${r1(y-k*3.2)}" r="${r1(2.2-k*.25)}" fill="${k%2?'#9a6ad8':'#7a4cc0'}"/>`}
    for(let i=0;i<50;i++){const x=R()*300,y=372+R()*28;fw+=`<path d="M${r1(x)} ${r1(y)}l-2 -7M${r1(x)} ${r1(y)}l2 -8" stroke="#2f6b2a" stroke-width="1.1" stroke-linecap="round"/>`}
    // detail: morning mist, a far cabin, ducks, a jumping fish, butterflies
    for(let i=0;i<8;i++)b+=`<ellipse cx="${r1(R()*300)}" cy="${r1(242+R()*10)}" rx="${r1(40+R()*40)}" ry="${r1(3+R()*3)}" fill="#fff" opacity=".18"/>`;
    b+=`<g transform="translate(58 232)"><rect x="0" y="-8" width="14" height="8" fill="#8a5a3a"/><path d="M-2 -7L7 -13L16 -7Z" fill="#5a3a2a"/><rect x="5" y="-5" width="4" height="5" fill="#ffd57a"/></g>`;
    const duck=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 4Q-10 0 0 4M-20 7Q-8 3 2 7" stroke="#d6f0ff" stroke-width="1" fill="none" opacity=".7"/><ellipse cx="0" cy="0" rx="7" ry="3.6" fill="#8a6a4a"/><circle cx="5" cy="-4" r="2.6" fill="#2f7a4a"/><path d="M7 -4l3 .8-3 .8Z" fill="#f2b33a"/><path d="M-6 -1q4 -3 8 0" stroke="#5a4a3a" stroke-width="1" fill="none"/></g>`;
    b+=duck(52,286,1)+duck(78,293,.9)+duck(101,299,.75);
    // a dock running from the grass out over the water: wide up close, narrow at the far end, posts standing in the lake
    { const L=t=>246-t*22,Rr=t=>284-t*38,Y=t=>334-t*44;
      let d=`<path d="M${L(1)-1} ${Y(1)+4}L${L(0)} ${Y(0)+5}H${Rr(0)}L${Rr(1)+1} ${Y(1)+4}Z" fill="#163a5c" opacity=".35"/>`;
      [[1,2.2,9],[.55,2.8,12]].forEach(([t,w,h])=>d+=`<rect x="${r1(L(t)-w/2)}" y="${r1(Y(t))}" width="${w}" height="${h}" fill="#4e321d"/><rect x="${r1(Rr(t)-w/2)}" y="${r1(Y(t))}" width="${w}" height="${h}" fill="#4e321d"/><path d="M${r1(L(t)-4)} ${r1(Y(t)+h)}h8M${r1(Rr(t)-4)} ${r1(Y(t)+h)}h8" stroke="#d6f0ff" stroke-width=".8" opacity=".7" stroke-linecap="round"/>`);
      d+=`<path d="M${L(1)} ${Y(1)}L${L(0)} ${Y(0)}V${Y(0)+3}L${L(1)} ${Y(1)+2}ZM${Rr(1)} ${Y(1)}L${Rr(0)} ${Y(0)}V${Y(0)+3}L${Rr(1)} ${Y(1)+2}Z" fill="#6e4a2c"/><path d="M${L(1)} ${Y(1)}H${Rr(1)}L${Rr(0)} ${Y(0)}H${L(0)}Z" fill="#a8764a"/><path d="M${L(0)} ${Y(0)}H${Rr(0)}V${Y(0)+3}H${L(0)}Z" fill="#6e4a2c"/>`;
      for(let i=1;i<12;i++){const t=1-Math.pow(i/12,1.25);d+=`<path d="M${r1(L(t))} ${r1(Y(t))}H${r1(Rr(t))}" stroke="#7a5230" stroke-width="${r1(.6+(1-t)*.6)}"/>`}
      [[1,1.8,7],[.55,2.4,9]].forEach(([t,w,h])=>[L(t),Rr(t)].forEach(x=>d+=`<rect x="${r1(x-w/2)}" y="${r1(Y(t)-h)}" width="${w}" height="${h+1}" rx=".8" fill="#5a3a22"/><ellipse cx="${r1(x)}" cy="${r1(Y(t)-h)}" rx="${r1(w*.62)}" ry=".8" fill="#8a5f3a"/>`));
      b+=d }
    // a trout mid-leap, clear of the water, with rings and splash under it
    b+=`<g transform="translate(116 268)"><ellipse cx="0" cy="4" rx="17" ry="3.2" fill="none" stroke="#e8f6ff" stroke-width="1" opacity=".6"/><ellipse cx="0" cy="4" rx="9" ry="1.7" fill="none" stroke="#e8f6ff" stroke-width="1.1"/>
      <path d="M-5 3Q-7 -3 -10 -5M0 3V-4M5 3Q6 -2 9 -4" stroke="#e8f6ff" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="-13" cy="-8" r="1.1" fill="#e8f6ff"/><circle cx="12" cy="-7" r="1" fill="#e8f6ff"/><circle cx="-4" cy="-7" r=".9" fill="#e8f6ff"/>
      <g transform="translate(1 -19) rotate(-24)"><path d="M-12 0L-21 -6.5Q-18.5 0 -21 6.5Z" fill="#7d6a3c"/><path d="M-3 -5Q1 -10.5 6 -5.5Z" fill="#7d6a3c"/><path d="M1 5Q0 9 -4 9.5Q-4 6 -3 4.5ZM-8 3Q-10 6.5 -12 6Q-11 4 -11 2Z" fill="#c9834a"/>
      <path d="M-14 0Q-5 -7.5 6 -6Q14 -5 17 0.5Q13 5.5 5 5.8Q-6 6 -14 0Z" fill="#8f7c46"/><path d="M-13 .6Q-4 4 6 3.6Q12 3.6 16.6 1Q13 5.5 5 5.8Q-6 6 -13 .6Z" fill="#f3e3c0"/><path d="M-12 0Q0 -.5 10 .8" stroke="#e8735a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M10 -5Q7.5 0 10 4.8" stroke="#6b5a30" stroke-width=".9" fill="none"/><circle cx="13" cy="-1.6" r="1.5" fill="#fff"/><circle cx="13.3" cy="-1.6" r=".9" fill="#16140e"/>${[[-7,-2.5],[-3,-3.6],[1,-3],[5,-4],[-1,-5]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".7" fill="#4a3f20"/>`).join('')}</g></g>`;
    const bf2=(x,y,c)=>`<g transform="translate(${x} ${y})"><ellipse cx="-3.6" cy="-2" rx="3.6" ry="2.8" fill="${c}"/><ellipse cx="3.6" cy="-2" rx="3.6" ry="2.8" fill="${c}"/><ellipse cx="-2.6" cy="2" rx="2.4" ry="2" fill="${c}"/><ellipse cx="2.6" cy="2" rx="2.4" ry="2" fill="${c}"/><path d="M0 -3.6V3.6" stroke="#222" stroke-width="1.1"/></g>`;
    fw+=bf2(60,346,'#ff9a2e')+bf2(220,356,'#ffd23f')+bf2(150,340,'#5aa8f0');
    return open(defs,b+fw);
  }

  /* ---------- 5. Benji's Meadow ---------- */
  function meadow(){
    const R=rng(55);
    const defs=lin('sk',[[0,'#69b8ef'],[.6,'#c9ecfd']])+rad('sn',[[0,'#fffbe0'],[.3,'#fff2a8'],[1,'#ffe46a',0]])
      +lin('h1',[[0,'#a6d67e'],[1,'#86c060']])+lin('h2',[[0,'#7cc25a'],[1,'#5ea645']])+lin('fg',[[0,'#6cc04a'],[1,'#3f8f32']]);
    let b=`<rect width="300" height="400" fill="url(#sk)"/><circle cx="58" cy="60" r="56" fill="url(#sn)"/><circle cx="58" cy="60" r="18" fill="#fff6bf"/>`;
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;b+=`<path d="M${r1(58+Math.cos(a)*26)} ${r1(60+Math.sin(a)*26)}L${r1(58+Math.cos(a)*40)} ${r1(60+Math.sin(a)*40)}" stroke="#fff3a0" stroke-width="3" stroke-linecap="round" opacity=".7"/>`}
    b+=cloud(190,70,1.5,'#fff')+cloud(260,120,1,'#fff',.9)+cloud(130,130,.9,'#fff',.85);
    b+=`<path d="M0 228Q60 196 130 214Q200 190 300 210V290H0Z" fill="url(#h1)"/>`;
    // farmhouse on the far hill
    b+=`<g transform="translate(222 200)"><rect x="0" y="0" width="26" height="16" fill="#fffaf0"/><path d="M-3 1L13 -10L29 1Z" fill="#c9443a"/><rect x="10" y="7" width="6" height="9" fill="#7a4a2b"/><rect x="3" y="4" width="5" height="4" fill="#7cc6f2"/><rect x="19" y="4" width="5" height="4" fill="#7cc6f2"/><rect x="34" y="-2" width="20" height="18" fill="#b8322b"/><path d="M32 -1L44 -10L56 -1Z" fill="#6a2f2a"/></g>`;
    b+=`<path d="M0 262Q80 230 170 252Q240 236 300 250V300H0Z" fill="url(#h2)"/>`;
    // oak
    b+=`<path d="M44 300L50 236Q46 222 36 214M50 246Q60 230 72 226" stroke="#6b4426" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M42 300L58 300L54 240L48 240Z" fill="#6b4426"/>`;
    [[30,206,26,'#3c8233'],[64,196,30,'#4f9a3f'],[44,180,28,'#5aa846'],[84,214,22,'#3c8233'],[16,222,20,'#4f9a3f'],[60,222,22,'#63b14d'],[40,198,16,'#6fbd55']].forEach(([x,y,r,c])=>b+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`);
    for(let i=0;i<30;i++)b+=`<circle cx="${r1(10+R()*90)}" cy="${r1(170+R()*60)}" r="${r1(2+R()*3)}" fill="#7fca62" opacity=".7"/>`;
    // fence
    for(let i=0;i<12;i++){const x=96+i*18;b+=`<rect x="${x}" y="${270-i*.8}" width="5" height="28" rx="1" fill="#c9a06a"/>`}
    b+=`<path d="M96 278L300 268M96 290L300 280" stroke="#d9b27a" stroke-width="3.5"/>`;
    b+=`<path d="M0 400V286Q100 270 180 288Q240 300 300 284V400Z" fill="url(#fg)"/>`;
    for(let i=0;i<60;i++){const x=R()*300,y=300+R()*100;b+=`<path d="M${r1(x)} ${r1(y)}l-2 -7M${r1(x)} ${r1(y)}l2 -8M${r1(x)} ${r1(y)}l4 -5" stroke="#3a8a2c" stroke-width="1.2" stroke-linecap="round"/>`}
    // flowers: daisies + tulips
    let fl='';for(let i=0;i<46;i++){const x=R()*300,y=304+R()*92;if(Math.abs(x-150)<40&&y<380)continue;const s=.7+(y-300)/100*.8;
      if(i%3===0){fl+=`<path d="M${r1(x)} ${r1(y)}v${r1(8*s)}" stroke="#2f7a2a" stroke-width="1.4"/><path d="M${r1(x-3*s)} ${r1(y)}q${r1(3*s)} ${r1(-7*s)} ${r1(6*s)} 0q${r1(-3*s)} ${r1(4*s)} ${r1(-6*s)} 0Z" fill="${['#e8463a','#ff8fc0','#ffb02e'][i%3===0?(i/3|0)%3:0]}"/>`}
      else{for(let k=0;k<6;k++){const a=k/6*Math.PI*2;fl+=`<ellipse cx="${r1(x+Math.cos(a)*2.4*s)}" cy="${r1(y+Math.sin(a)*2.4*s)}" rx="${r1(1.7*s)}" ry="${r1(1*s)}" transform="rotate(${r1(a*57.3)} ${r1(x+Math.cos(a)*2.4*s)} ${r1(y+Math.sin(a)*2.4*s)})" fill="#fff"/>`}fl+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.4*s)}" fill="#ffc928"/>`}}
    b+=fl;
    // Benji, a ball and butterflies
    b+=`<ellipse cx="152" cy="372" rx="38" ry="7" fill="#2f6f26" opacity=".35"/><g transform="translate(150 370) scale(1.18)">${benji()}</g>`;
    b+=`<ellipse cx="214" cy="374" rx="12" ry="3" fill="#2f6f26" opacity=".35"/><circle cx="214" cy="364" r="10" fill="#e8463a"/><path d="M205 360Q214 356 223 362M206 368Q214 372 222 366" stroke="#fff" stroke-width="2" fill="none"/>`;
    const bf=(x,y,c,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="-5" cy="-3" rx="5" ry="4" fill="${c}"/><ellipse cx="5" cy="-3" rx="5" ry="4" fill="${c}"/><ellipse cx="-4" cy="3" rx="3.5" ry="3" fill="${c}" opacity=".85"/><ellipse cx="4" cy="3" rx="3.5" ry="3" fill="${c}" opacity=".85"/><path d="M0 -5V5" stroke="#2a1a10" stroke-width="1.4" stroke-linecap="round"/></g>`;
    b+=bf(98,318,'#ff9a2e',-14)+bf(222,312,'#5aa8f0',12)+bf(118,214,'#ffd23f',6);
    // detail: a kite, a swing in the oak, apples, a birdhouse, bees
    b+=`<path d="M232 152Q214 230 186 300" stroke="#fff" stroke-width=".8" fill="none" opacity=".8"/><path d="M186 298V309" stroke="#7a4f2c" stroke-width="2.6" stroke-linecap="round"/><path d="M183.5 301H188.5" stroke="#fff" stroke-width="1.2"/><g transform="translate(232 140) rotate(12)"><path d="M0 -16L12 0L0 18L-12 0Z" fill="#e8463a"/><path d="M0 -16L12 0L0 0Z" fill="#ffd23f"/><path d="M0 18L-12 0L0 0Z" fill="#2f7fd0"/><path d="M0 -16V18M-12 0H12" stroke="#fff" stroke-width=".8"/></g>`;
    [[230,166],[226,180],[222,194]].forEach(([x,y],i)=>b+=`<path d="M${x-4} ${y-3}L${x+4} ${y+3}M${x+4} ${y-3}L${x-4} ${y+3}" stroke="${['#ffd23f','#e8463a','#2fb07a'][i]}" stroke-width="2.4" stroke-linecap="round"/>`);
    b+=`<path d="M232 158Q228 176 222 196" stroke="#fff" stroke-width=".6" fill="none"/>`;
    b+=`<path d="M70 230V266M86 232V266" stroke="#d9c49a" stroke-width="1.4"/><rect x="66" y="264" width="24" height="5" rx="2" fill="#b07a4c"/>`;
    [[30,196],[56,184],[78,206],[44,214],[20,224],[66,170],[88,196]].forEach(([x,y])=>b+=`<circle cx="${x}" cy="${y}" r="3.2" fill="#e8323a"/><circle cx="${x-1}" cy="${y-1}" r="1" fill="#fff" opacity=".5"/>`);
    b+=`<g transform="translate(260 262)"><rect x="-8" y="-14" width="16" height="14" fill="#2f7fd0"/><path d="M-11 -13L0 -22L11 -13Z" fill="#e8463a"/><circle cx="0" cy="-7" r="2.6" fill="#1a2a3a"/><path d="M0 -3v3" stroke="#6b4426" stroke-width="1.4"/></g>`;
    const bee=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-3" rx="2.4" ry="1.6" fill="#fff" opacity=".85"/><ellipse cx="0" cy="0" rx="3.4" ry="2.4" fill="#ffc928"/><path d="M-1 -2.2V2.2M1.2 -2.2V2.2" stroke="#2a1a10" stroke-width="1"/></g>`;
    b+=bee(78,334)+bee(240,346)+bee(262,328)+`<path d="M70 340q4 -6 8 -6" stroke="#2a1a10" stroke-width=".6" fill="none" stroke-dasharray="1.5 1.5"/>`;
    return open(defs,b);
  }

  /* ---------- 6. Hot Air Balloons ---------- */
  function balloons(){
    const R=rng(66);
    const defs=lin('sk',[[0,'#5f9fe0'],[.35,'#a4c9ee'],[.62,'#ffc0a6'],[.74,'#ffdcaa']])+rad('sn',[[0,'#fff6d8'],[.25,'#ffe2a0',.8],[1,'#ffcf90',0]]);
    let b=`<rect width="300" height="400" fill="url(#sk)"/><circle cx="60" cy="250" r="80" fill="url(#sn)"/>`;
    b+=cloud(230,200,1.4,'#fff',.55)+cloud(70,170,1,'#fff',.5);
    b+=`<path d="M0 262L40 236L80 250L130 226L180 248L220 230L260 246L300 232V272H0Z" fill="#aaa6cc"/><path d="M0 272L60 252L110 266L170 248L230 264L300 250V284H0Z" fill="#8f93bf"/>`;
    // patchwork valley
    const pal=['#9cc46a','#c9d77a','#7fb05a','#e1cf7a','#a6c96f','#b8d86e','#8cbf63','#d9c86a'];
    let y=278,h=8,row=0;let fields='';
    while(y<400){let x=-10;const sk=(row%2?1:-1)*6;while(x<300){const w=30+R()*50;const c=pal[(R()*pal.length)|0];
      fields+=`<path d="M${r1(x)} ${r1(y)}L${r1(x+w)} ${r1(y)}L${r1(x+w+sk)} ${r1(y+h)}L${r1(x+sk)} ${r1(y+h)}Z" fill="${c}" stroke="#6f9a4a" stroke-width=".6"/>`;
      if(R()<.35){for(let k=0;k<4;k++)fields+=`<path d="M${r1(x+4)} ${r1(y+h*(k+.5)/4)}H${r1(x+w-4)}" stroke="#000" stroke-opacity=".08" stroke-width="${r1(h/9)}"/>`}
      x+=w}
      for(let k=0;k<6;k++){const tx=R()*300;fields+=`<circle cx="${r1(tx)}" cy="${r1(y)}" r="${r1(h*.22)}" fill="#3f7a36"/>`}
      y+=h;h*=1.22;row++}
    b+=fields;
    b+=`<path d="M120 278C140 300 90 320 118 342C136 357 131 372 124 400L162 400C164 382 171 362 150 342C124 322 170 300 132 278Z" fill="#6fb2e0"/><path d="M126 290C140 304 108 318 126 336" stroke="#e8f6ff" stroke-width="1.5" fill="none" opacity=".6"/>`;
    b+=`<g transform="translate(206 318)"><rect x="0" y="0" width="16" height="10" fill="#fffaf0"/><path d="M-2 1L8 -6L18 1Z" fill="#c9443a"/><rect x="22" y="-4" width="14" height="14" fill="#b8322b"/><path d="M20 -3L29 -10L38 -3Z" fill="#6a2f2a"/></g>`;
    // balloons
    let n=0;
    const balloon=(x,y,s,c1,c2,c3)=>{n++;const id='bc'+n;
      return `<g transform="translate(${x} ${y}) scale(${s})"><clipPath id="${id}"><path d="M0 -40C24 -40 34 -22 30 -6C27 8 14 18 8 26L-8 26C-14 18 -27 8 -30 -6C-34 -22 -24 -40 0 -40Z"/></clipPath>
      <g clip-path="url(#${id})"><rect x="-40" y="-50" width="80" height="90" fill="${c1}"/><ellipse cx="0" cy="-6" rx="22" ry="50" fill="${c2}"/><ellipse cx="0" cy="-6" rx="10" ry="50" fill="${c3}"/><ellipse cx="0" cy="-6" rx="3" ry="50" fill="${c2}"/><ellipse cx="0" cy="-6" rx="16" ry="50" fill="none" stroke="#000" stroke-opacity=".12"/><ellipse cx="0" cy="-6" rx="27" ry="50" fill="none" stroke="#000" stroke-opacity=".1"/><path d="M0 -50V40" stroke="#000" stroke-opacity=".1"/>
      <rect x="-40" y="10" width="80" height="6" fill="#000" opacity=".12"/><ellipse cx="-12" cy="-22" rx="8" ry="16" fill="#fff" opacity=".22"/><rect x="-40" y="-50" width="80" height="90" fill="url(#bs)"/></g>
      <path d="M-8 26L-5 34M8 26L5 34" stroke="#5a3a22" stroke-width="1"/><rect x="-6" y="34" width="12" height="9" rx="1.5" fill="#9a6a3a"/><path d="M-6 37H6" stroke="#6e4a2c" stroke-width="1"/></g>`};
    const bs=lin('bs',[[0,'#000',0],[.7,'#000',0],[1,'#000',.22]],1,0);
    b+=balloon(70,92,.62,'#ffd23f','#e8463a','#ffd23f')+balloon(150,58,.42,'#5ab0f0','#ffffff','#5ab0f0')+balloon(250,70,.5,'#7a4cc0','#ffa53b','#7a4cc0');
    b+=balloon(40,200,.38,'#2fb07a','#ffd23f','#2fb07a')+balloon(118,190,.9,'#e8463a','#ffffff','#2f6fa8')+balloon(214,160,1.15,'#ff8fc0','#ffd23f','#5ab0f0');
    b+=balloon(276,236,.34,'#ffa53b','#2f6fa8','#ffa53b');
    [[176,110],[186,104],[196,112]].forEach(([x,y])=>b+=`<path d="M${x-4} ${y-1}q4 -3 4 2q0 -5 4 -2" stroke="#4a4a6a" stroke-width="1.2" fill="none" stroke-linecap="round"/>`);
    // detail: a winding road that goes around the farm, a wooden bridge over the river, and some cows
    b+=`<path d="M300 295C278 296 262 302 258 317C255 338 258 356 240 366C226 374 200 373.5 172 369.5L116 377.5C102 380 94 386 90 400" stroke="#e8dcc0" stroke-width="5" fill="none"/><path d="M300 295C278 296 262 302 258 317C255 338 258 356 240 366C226 374 200 373.5 172 369.5L116 377.5C102 380 94 386 90 400" stroke="#cbbf9e" stroke-width=".8" fill="none" stroke-dasharray="4 4"/>`;
    b+=`<g transform="translate(149 372.8) rotate(-8)"><path d="M-22 8Q0 2 22 8V12Q0 7 -22 12Z" fill="#2f6f9c" opacity=".45"/><rect x="-25" y="-5" width="50" height="10" rx="1" fill="#a8733f"/>${[...Array(12).keys()].map(i=>`<path d="M${-21+i*4} -5V5" stroke="#7d5229" stroke-width=".7"/>`).join('')}
      <path d="M-25 5H25V8H-25Z" fill="#6e4724"/>${[-25,-12.5,0,12.5,25].map(x=>`<path d="M${x} -4V-10M${x} 6V-1" stroke="#5a3819" stroke-width="1.8" stroke-linecap="round"/>`).join('')}<path d="M-26 -8.5H26M-26 .5H26" stroke="#7a4e28" stroke-width="1.7" stroke-linecap="round"/></g>`;
    for(let i=0;i<7;i++){const x=24+R()*70,y=350+R()*30;b+=`<g transform="translate(${r1(x)} ${r1(y)}) scale(${i%2?-1:1} 1)"><path d="M-2.4 1V4M-1 1V4M1.6 1V4M2.8 1V4" stroke="#4a3a34" stroke-width=".7"/><rect x="-3.4" y="-2" width="7" height="3.8" rx="1.4" fill="#fff"/><path d="M-2.6 -2h2.4q.4 2 -1.2 2.2q-1.6 -.2 -1.2 -2.2ZM1 -.4q1.6 -1 2 .6q-.6 1.6 -1.8 1Z" fill="#2a2422"/><path d="M3 -2.4L5.6 -2.6L6 -.6L4.6 .4L3 -.6Z" fill="#2a2422"/><path d="M4.9 -.6L6 -.6L5.2 .4Z" fill="#f0b8a8"/><path d="M-3.4 -1.2L-4 1.4" stroke="#2a2422" stroke-width=".5"/></g>`}
    return open(defs+bs,b);
  }

  /* ---------- 7. Fall Aspens ---------- */
  function aspens(){
    const R=rng(77);
    const defs=lin('sk',[[0,'#5aa9e8'],[.5,'#bfe2f7']])+lin('gd',[[0,'#c98a34'],[1,'#8a5422']])+lin('rd',[[0,'#e2c294'],[1,'#c9a06c']])+lin('tk',[[0,'#fbf8ef'],[1,'#dcd6c6']],1,0);
    let b=`<rect width="300" height="400" fill="url(#sk)"/>`;
    b+=`<path d="M0 210L60 130L100 160L160 96L220 150L260 126L300 150V240H0Z" fill="#8193b0"/><path d="M160 96L176 116L166 116L180 134L158 122L148 128ZM60 130L72 144L62 144Z" fill="#f4f7ff"/>`;
    b+=`<rect y="230" width="300" height="28" fill="#21443a"/>`;
    let ev='';for(let i=0;i<40;i++){const x=R()*310-5,h=26+R()*30;ev+=pine(r1(x),r1(236+R()*12),r1(h),i%2?'#2c5644':'#244a3a','#2a1d14')}
    b+=ev;
    b+=`<path d="M0 400V250Q150 236 300 252V400Z" fill="url(#gd)"/>`;
    // road
    b+=`<path d="M74 400C104 356 186 330 174 298C164 280 130 268 116 252L130 252C150 266 198 280 204 302C214 338 206 366 222 400Z" fill="url(#rd)"/>`;
    b+=`<path d="M118 400C134 362 196 334 183 300M182 400C182 364 206 334 195 302" stroke="#b08a5a" stroke-width="1.4" fill="none" opacity=".6"/>`;
    // trunks
    const xs=[10,34,58,82,104,226,248,270,292,128,212,46];let tr='';
    xs.forEach((x,i)=>{const w=5+R()*4,bot=300+R()*40-(i>8?30:0);tr+=`<path d="M${r1(x-w/2)} -10L${r1(x+w/2)} -10L${r1(x+w*.6)} ${r1(bot)}L${r1(x-w*.6)} ${r1(bot)}Z" fill="url(#tk)"/>`;
      for(let y=10;y<bot;y+=12+R()*18){const o=R();if(o<.5)tr+=`<ellipse cx="${r1(x+(R()-.5)*w*.6)}" cy="${r1(y)}" rx="${r1(w*.3)}" ry="${r1(1+R()*1.6)}" fill="#2a2620"/>`;else tr+=`<path d="M${r1(x-w*.5)} ${r1(y)}l${r1(w*.5)} ${r1(2+R()*2)}" stroke="#3a3428" stroke-width="1.2"/>`}});
    // canopy
    const cc=['#f2b32a','#e88f1f','#ffd34a','#c9721a','#f6c445','#d9a22a','#c9c43a'];let cn='';
    for(let i=0;i<420;i++){const x=R()*300,y=Math.pow(R(),1.4)*220-10,r=4+R()*10;if(x>118&&x<200&&y>150)continue;cn+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${cc[(R()*cc.length)|0]}" opacity="${r1(.75+R()*.25)}"/>`}
    b+=cn+tr;
    for(let i=0;i<60;i++)b+=`<circle cx="${r1(R()*300)}" cy="${r1(R()*120)}" r="${r1(2+R()*5)}" fill="${cc[(R()*cc.length)|0]}" opacity=".9"/>`;
    // leaf litter
    for(let i=0;i<220;i++){const x=R()*300,y=256+R()*144;b+=`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(1.4+R()*2)}" ry="${r1(.8+R())}" transform="rotate(${(R()*180)|0} ${r1(x)} ${r1(y)})" fill="${cc[(R()*cc.length)|0]}" opacity=".85"/>`}
    // red pickup coming up the road toward us
    b+=`<g transform="translate(152 382)"><ellipse cx="0" cy="0" rx="42" ry="5.5" fill="#4a2a10" opacity=".4"/>
      <rect x="-33" y="-17" width="12" height="18" rx="3" fill="#1e1e22"/><rect x="21" y="-17" width="12" height="18" rx="3" fill="#1e1e22"/>
      <path d="M-34 -36V-60M34 -36V-60" stroke="#6e4a2c" stroke-width="3.4" stroke-linecap="round"/><path d="M-34 -56H34M-34 -48H34M-34 -40H34" stroke="#a9774a" stroke-width="4"/>
      ${[[-27,-62],[27,-62],[-17,-67],[17,-67],[0,-69]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="6.5" fill="#ef7d1e"/><ellipse cx="${x}" cy="${y}" rx="3.2" ry="6.5" fill="none" stroke="#b9560e" stroke-width="1"/><path d="M${x} ${y-6}v-3" stroke="#4f7a36" stroke-width="2" stroke-linecap="round"/>`).join('')}
      <path d="M-23 -41L-18 -62Q-17 -66 -12 -66H12Q17 -66 18 -62L23 -41Z" fill="#c9302c"/><path d="M-18 -43L-14 -59Q-13 -61 -11 -61H11Q13 -61 14 -59L18 -43Z" fill="#bfe2f7"/><path d="M-12 -43L-5 -61H2L-5 -43Z" fill="#fff" opacity=".45"/>
      <path d="M-23 -45h-6v-5h5ZM23 -45h6v-5h-5Z" fill="#8e1f1c"/>
      <path d="M-36 -12V-26Q-36 -36 -27 -38L-20 -42H20L27 -38Q36 -36 36 -26V-12Z" fill="#c9302c"/><path d="M-20 -42H20L17 -30H-17Z" fill="#dc4a40"/><path d="M0 -42V-30" stroke="#a02420" stroke-width="1"/>
      <rect x="-17" y="-29" width="34" height="13" rx="3" fill="#3a3a40"/><path d="M-14 -26H14M-14 -22.5H14M-14 -19H14" stroke="#d8dade" stroke-width="1.5"/>
      <circle cx="-26" cy="-24" r="6" fill="#d8dade"/><circle cx="26" cy="-24" r="6" fill="#d8dade"/><circle cx="-26" cy="-24" r="4.4" fill="#fff3b8"/><circle cx="26" cy="-24" r="4.4" fill="#fff3b8"/>
      <rect x="-38" y="-14" width="76" height="7" rx="3" fill="#e6e8ec"/><path d="M-36 -8.5H36" stroke="#9aa0a8" stroke-width="1.2"/><rect x="-8" y="-13" width="16" height="6" rx="1" fill="#f5ecd7" stroke="#8a5422" stroke-width=".8"/></g>`;
    for(let i=0;i<24;i++){const x=R()*300,y=120+R()*200;b+=`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="2.6" ry="1.4" transform="rotate(${(R()*180)|0} ${r1(x)} ${r1(y)})" fill="${cc[i%cc.length]}"/>`}
    // detail: shafts of light, a deer, a fallen log with mushrooms
    for(let i=0;i<4;i++){const x=110+i*40;b+=`<path d="M${x} -10L${x+26} -10L${x+90} 300L${x+60} 300Z" fill="#fff6c8" opacity=".09"/>`}
    b+=deer(250,366,1.35);
    [[231,366,20],[244,367,-15],[262,367,30],[270,365,-25],[252,369,5]].forEach(([x,y,a],i)=>b+=`<ellipse cx="${x}" cy="${y}" rx="3" ry="1.5" transform="rotate(${a} ${x} ${y})" fill="${cc[i%cc.length]}"/>`);
    b+=`<g transform="translate(40 340) rotate(-6)"><rect x="-34" y="-7" width="68" height="14" rx="7" fill="#7a5232"/><ellipse cx="34" cy="0" rx="5" ry="7" fill="#c9a06a"/><circle cx="34" cy="0" r="3" fill="none" stroke="#9a7040" stroke-width=".8"/><path d="M-26 -3H20M-20 3H26" stroke="#5a3a22" stroke-width=".8"/></g>`;
    [[14,336,1],[24,332,.8],[60,330,.9]].forEach(([x,y,s])=>b+=`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-1.2" y="-6" width="2.4" height="6" fill="#f4ead6"/><path d="M-6 -5Q0 -13 6 -5Z" fill="#d8322c"/><circle cx="-2" cy="-7.6" r="1" fill="#fff"/><circle cx="2" cy="-6.4" r=".8" fill="#fff"/></g>`);
    return open(defs,b);
  }

  /* ---------- 8. Red Barn ---------- */
  function barn(){
    const R=rng(88);
    const defs=lin('sk',[[0,'#3a68ad'],[.35,'#8f8fc0'],[.58,'#f0a86a'],[.68,'#ffd98f']])+rad('sn',[[0,'#fff3c4'],[.3,'#ffd27a',.8],[1,'#ffb060',0]])
      +lin('h1',[[0,'#86ab5a'],[1,'#5f8a42']])+lin('h2',[[0,'#6e9c4a'],[1,'#4a7a36']])+lin('bw',[[0,'#c43a30'],[1,'#94251f']])+lin('sl',[[0,'#e2ddd4'],[1,'#b0a99c']],1,0);
    let b=`<rect width="300" height="400" fill="url(#sk)"/><circle cx="214" cy="236" r="80" fill="url(#sn)"/><circle cx="214" cy="236" r="22" fill="#fff0bc"/>`;
    b+=cloud(70,120,1.6,'#f7b98a',.6)+cloud(240,90,1.2,'#e6a2a8',.5)+cloud(160,170,1,'#ffd0a0',.55);
    b+=`<path d="M0 246Q80 222 160 238Q230 220 300 240V300H0Z" fill="url(#h1)"/>`;
    // windmill
    b+=`<g transform="translate(250 196)"><path d="M-6 56L-1 0L1 0L6 56M-5 40H5M-4 24H4M-6 56L4 24M6 56L-4 24" stroke="#6a6a72" stroke-width="1.4" fill="none"/>`;
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2;b+=`<path d="M0 0L${r1(Math.cos(a)*16)} ${r1(Math.sin(a)*16)}" stroke="#7a7a84" stroke-width="2.2"/>`}
    b+=`<circle r="3" fill="#5a5a62"/><path d="M2 0H16L20 -4V4L16 0" fill="#7a7a84"/></g>`;
    // silo
    b+=`<rect x="168" y="188" width="28" height="80" fill="url(#sl)"/><path d="M168 188Q182 168 196 188Z" fill="#7d838e"/>`;for(let y=200;y<268;y+=12)b+=`<path d="M168 ${y}H196" stroke="#8a8478" stroke-width="1"/>`;
    // barn
    b+=`<path d="M56 282V222L70 196L106 182L142 196L156 222V282Z" fill="url(#bw)"/>`;
    for(let x=60;x<156;x+=6)b+=`<path d="M${x} 224V282" stroke="#7d1e19" stroke-width=".8" opacity=".5"/>`;
    b+=`<path d="M50 224L68 194L106 178L144 194L162 224L156 226L141 198L106 184L71 198L56 226Z" fill="#4a4048"/>`;
    b+=`<path d="M56 222L70 196L106 182L142 196L156 222" stroke="#fff" stroke-width="2.4" fill="none"/>`;
    b+=`<rect x="92" y="200" width="28" height="20" fill="#5a1a16" stroke="#fff" stroke-width="2.4"/><path d="M92 200L120 220M120 200L92 220" stroke="#fff" stroke-width="1.8"/>`;
    b+=`<rect x="82" y="238" width="48" height="44" fill="#7d1e19" stroke="#fff" stroke-width="2.6"/><path d="M106 238V282M82 238L106 282M106 238L82 282M130 238L106 282M106 238L130 282" stroke="#fff" stroke-width="1.8"/>`;
    b+=`<rect x="62" y="236" width="12" height="12" fill="#ffe2a0" stroke="#fff" stroke-width="2"/><rect x="138" y="236" width="12" height="12" fill="#ffe2a0" stroke="#fff" stroke-width="2"/>`;
    b+=`<path d="M0 290Q90 270 170 286Q240 298 300 280V320H0Z" fill="url(#h2)"/>`;
    // hay bales
    const hay=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-14" y="-12" width="22" height="22" rx="3" fill="#d9a83a"/><ellipse cx="8" cy="-1" rx="9" ry="11" fill="#f0c454"/><path d="M8 -1m-6 0a6 7 0 1 0 12 0a4 5 0 1 0 -8 0a2 2.5 0 1 0 4 0" stroke="#c99030" stroke-width="1.1" fill="none"/></g>`;
    b+=hay(196,290,1)+hay(226,296,.9)+hay(30,296,.8);
    // white fence
    for(let i=0;i<17;i++){const x=i*18+4;b+=`<rect x="${x}" y="${300+Math.sin(i*.6)*2}" width="4" height="22" fill="#f6f2ea"/>`}
    b+=`<path d="M0 306Q150 300 300 308M0 316Q150 310 300 318" stroke="#f6f2ea" stroke-width="3" fill="none"/>`;
    b+=`<path d="M0 400V318Q150 306 300 320V400Z" fill="#4f8a36"/>`;
    // sunflowers (back rows small, front rows big)
    let sf='';
    const flower=(x,y,s)=>{let t=`<path d="M${r1(x)} ${r1(y)}V${r1(y+40*s)}" stroke="#3a7a2a" stroke-width="${r1(2.4*s)}"/><path d="M${r1(x)} ${r1(y+18*s)}q${r1(10*s)} ${r1(-6*s)} ${r1(14*s)} ${r1(2*s)}q${r1(-8*s)} ${r1(6*s)} ${r1(-14*s)} ${r1(-2*s)}Z" fill="#4f9a36"/><path d="M${r1(x)} ${r1(y+26*s)}q${r1(-10*s)} ${r1(-6*s)} ${r1(-14*s)} ${r1(2*s)}q${r1(8*s)} ${r1(6*s)} ${r1(14*s)} ${r1(-2*s)}Z" fill="#3f8a2e"/>`;
      for(let k=0;k<14;k++){const a=k/14*360;t+=`<ellipse cx="${r1(x)}" cy="${r1(y-9*s)}" rx="${r1(2.6*s)}" ry="${r1(6*s)}" fill="${k%2?'#ffc928':'#ffb21a'}" transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})"/>`}
      return t+`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(5.5*s)}" fill="#6b3b16"/><circle cx="${r1(x-1.4*s)}" cy="${r1(y-1.4*s)}" r="${r1(2.4*s)}" fill="#8a5426"/>`};
    [[324,.42,26],[340,.6,20],[360,.82,14],[384,1.1,10]].forEach(([y,s,step])=>{for(let x=(R()*step)-4;x<310;x+=step+R()*step*.6)sf+=flower(x,y+R()*6,s*(0.9+R()*.2))});
    // detail: a weathervane, chickens, a cat on the hay, swallows
    b+=`<path d="M106 178V158" stroke="#3a3a3a" stroke-width="1.4"/><path d="M98 164H114" stroke="#3a3a3a" stroke-width="1.2"/><path d="M114 164l-3 -2v4Z" fill="#3a3a3a"/><path d="M101 158q2 -6 6 -5l2 -3 1 3q2 1 0 4h-8Z" fill="#3a3a3a"/>`;
    const hen=(x,y,f,c)=>`<g transform="translate(${x} ${y}) scale(${f} 1)"><ellipse cx="0" cy="0" rx="6" ry="4.4" fill="${c}"/><path d="M-5 -2Q-9 -6 -7 0Z" fill="${c}"/><circle cx="5" cy="-4" r="2.8" fill="${c}"/><path d="M4 -7q1 -2 2 0q1 -2 2 0" fill="#e8323a" stroke="#e8323a" stroke-width=".8"/><path d="M7.6 -4l2.4 .8-2.4 .8Z" fill="#f2b33a"/><path d="M-1 4v3M2 4v3" stroke="#e8a23a" stroke-width="1"/></g>`;
    b+=hen(68,287,1,'#fffaf0')+hen(90,288,-1,'#c98a4a')+hen(146,287,1,'#fffaf0')+`<circle cx="77" cy="294" r=".8" fill="#e8c27a"/><circle cx="81" cy="293" r=".8" fill="#e8c27a"/><circle cx="157" cy="294" r=".8" fill="#e8c27a"/>`;
    b+=`<g transform="translate(198 277)"><ellipse cx="0" cy="0" rx="7" ry="4" fill="#3a3a3a"/><circle cx="6" cy="-4" r="3.4" fill="#3a3a3a"/><path d="M4 -7l1 -3 2 2.4M7 -7l2 -2.6 .6 3" fill="#3a3a3a"/><path d="M-7 0q-5 2 -4 7" stroke="#3a3a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="7" cy="-4.6" r=".7" fill="#ffd23f"/></g>`;
    [[40,150],[52,142],[200,120]].forEach(([x,y])=>b+=`<path d="M${x-6} ${y}q3 -4 6 0q3 -4 6 0" stroke="#2a2a3a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
    return open(defs,b+sf);
  }

  /* ---------- 9. Red Rock Desert (drawn from Tyler's photos: striped sandstone domes, silver sagebrush, wispy sky) ---------- */
  function redrock(){
    const R=rng(99);
    const lumpy=(pts,close)=>{let d=`M${r1(pts[0][0])} ${r1(pts[0][1])}`;for(let i=1;i<pts.length-1;i++){const [x,y]=pts[i],[nx,ny]=pts[i+1];d+=`Q${r1(x)} ${r1(y)} ${r1((x+nx)/2)} ${r1((y+ny)/2)}`}const l=pts[pts.length-1];return d+`L${r1(l[0])} ${r1(l[1])}`+(close?'Z':'')};
    const jit=(pts,a)=>pts.map(([x,y],i)=>i===0||i===pts.length-1?[x,y]:[x+(R()-.5)*a,y+(R()-.5)*a]);
    const defs=lin('sk',[[0,'#3a68b4'],[.45,'#6f97d2'],[.7,'#b9cde9']])
      +`<filter id="wb" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3.2"/></filter><filter id="wb2" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="1.3"/></filter>`
      +lin('dm',[[0,'#c56a45'],[.6,'#aa4f33'],[1,'#8a3a26']],1,0)+lin('cl',[[0,'#b05a40'],[1,'#8e4130']])
      +lin('bo',[[0,'#e58a55'],[1,'#b9532f']])+lin('sd',[[0,'#d98050'],[1,'#c9663c']])+lin('sh',[[0,'#000',0],[.6,'#000',0],[1,'#2a0c06',.35]],1,0);
    let b=`<rect width="300" height="400" fill="url(#sk)"/>`;
    let ci='';for(let i=0;i<34;i++){const x=R()*340-20,y=R()*150+4,w=24+R()*56;ci+=`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(w)}" ry="${r1(3+R()*5)}" fill="#fff" opacity="${r1(.14+R()*.3)}" transform="rotate(${r1(-30+R()*16)} ${r1(x)} ${r1(y)})"/>`}
    b+=`<g filter="url(#wb)">${ci}</g>`;
    let c2='';for(let i=0;i<40;i++){const x=R()*300,y=R()*160;c2+=`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(10+R()*18)}" ry="${r1(2+R()*2.5)}" fill="#fff" opacity="${r1(.2+R()*.3)}" transform="rotate(${r1(-26+R()*10)} ${r1(x)} ${r1(y)})"/>`}b+=`<g filter="url(#wb2)">${c2}</g>`;
    // hazy back ridge
    b+=`<path d="${lumpy(jit([[0,220],[30,196],[60,204],[96,186],[140,194],[180,182],[220,190],[262,178],[300,186],[300,250]],8))}V292H0Z" fill="#a0605a" opacity=".7"/>`;
    // striped mass: outline + wavy bands clipped inside
    let cid=0;
    const mass=(outline,top,bot,fill,cream)=>{cid++;const d=lumpy(outline,true);let s=`<clipPath id="rk${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#rk${cid})">`;
      for(let y=top;y<bot;y+=4+R()*5){let p=`M-10 ${r1(y)}`;for(let x=10;x<=320;x+=20)p+=`L${x} ${r1(y+Math.sin(x/40+y)*2.4+(R()-.5)*2.6-(x-150)*.03)}`;
        const k=R(),cr=Math.abs(y-cream)<14&&k<.75;s+=`<path d="${p}" stroke="${cr?'#f1e2d2':k<.5?'#6e2a1c':'#d98a62'}" stroke-width="${r1(cr?2.5+R()*3:.8+R()*1.4)}" fill="none" opacity="${r1(cr?.5+R()*.25:.22+R()*.2)}"/>`}
      for(let i=0;i<16;i++){const x=R()*300,y=top+R()*(bot-top);s+=`<path d="M${r1(x)} ${r1(y)}q${r1(8+R()*8)} ${r1(-6-R()*4)} ${r1(18+R()*10)} ${r1(-4-R()*4)}" stroke="#5e2418" stroke-width=".9" fill="none" opacity=".3"/>`}
      for(let i=0;i<12;i++){const x=R()*300;s+=`<path d="M${r1(x)} ${top-10}Q${r1(x+(R()-.5)*14)} ${r1((top+bot)/2)} ${r1(x+(R()-.5)*10)} ${bot}" stroke="#4e1c12" stroke-width="${r1(.8+R()*.8)}" fill="none" opacity=".22"/>`}
      return s+`<rect x="0" y="0" width="300" height="400" fill="url(#sh)"/></g>`};
    b+=mass(jit([[176,280],[184,232],[200,212],[232,200],[262,196],[290,198],[300,202],[300,280]],10),190,282,'url(#cl)',236);
    b+=mass(jit([[14,284],[22,236],[40,200],[70,176],[104,164],[140,162],[172,170],[196,194],[210,232],[216,284]],12),158,286,'url(#dm)',214);
    // rounded boulders
    const blob=(x,y,w,h)=>{const d=lumpy(jit([[x-w,y],[x-w*1.02,y-h*.55],[x-w*.7,y-h*.95],[x-w*.1,y-h*1.05],[x+w*.5,y-h*.95],[x+w*.95,y-h*.6],[x+w,y]],w*.15),true);
      let s=`<path d="${d}" fill="url(#bo)"/>`;for(let i=1;i<4;i++)s+=`<path d="M${r1(x-w*.85)} ${r1(y-h*i*.24)}Q${r1(x)} ${r1(y-h*i*.24-h*.12)} ${r1(x+w*.85)} ${r1(y-h*i*.24+2)}" stroke="#7e3322" stroke-width="1" fill="none" opacity=".35"/>`;
      return s+`<path d="M${r1(x-w*.6)} ${r1(y-h*.85)}Q${r1(x-w*.1)} ${r1(y-h*1.02)} ${r1(x+w*.3)} ${r1(y-h*.92)}" stroke="#ffc59a" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>`};
    b+=blob(118,288,44,40)+blob(54,290,28,24)+blob(254,288,44,36)+blob(190,292,22,16);
    const jun=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V-4" stroke="#4a3220" stroke-width="2"/><circle cx="-4" cy="-8" r="5" fill="#2f4a32"/><circle cx="3" cy="-11" r="6" fill="#3d5c3c"/><circle cx="6" cy="-6" r="4.5" fill="#2f4a32"/><circle cx="0" cy="-15" r="4" fill="#46683f"/></g>`;
    b+=jun(156,284,1.1)+jun(228,276,1)+jun(286,282,1.3)+jun(28,284,.9)+jun(86,268,.7)+jun(206,262,.6);
    b+=`<path d="M0 400V284Q150 272 300 284V400Z" fill="url(#sd)"/>`;
    for(let i=0;i<60;i++)b+=`<ellipse cx="${r1(R()*300)}" cy="${r1(290+R()*110)}" rx="${r1(2+R()*5)}" ry="${r1(.6+R())}" fill="#b5542e" opacity=".35"/>`;
    // silver sagebrush clumps
    const cols=['#596158','#717a70','#8b9389','#a3aaa0','#bbc1b6','#d3d8cc'];
    const sage=(x,y,s)=>{const w=14*s,h=11*s;let t=`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(w*1.05)}" ry="${r1(h*.3)}" fill="#7a3418" opacity=".3"/><ellipse cx="${r1(x)}" cy="${r1(y-h*.4)}" rx="${r1(w*.9)}" ry="${r1(h*.55)}" fill="#59605a"/>`;
      const n=Math.round(26+40*s);for(let k=0;k<n;k++){const a=Math.PI*(1+R()),r=Math.sqrt(R());const cx=x+Math.cos(a)*w*r,cy=y-h*.35+Math.sin(a)*h*r*.9;
        const lv=Math.min(5,Math.max(0,Math.round((y-cy)/h*3.4+R()*2.4-.6)));t+=`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1((1.3+R()*1.5)*s)}" fill="${cols[lv]}"/>`}
      for(let j=0;j<4;j++){const xx=x+(R()-.5)*w;t+=`<path d="M${r1(xx)} ${r1(y)}l${r1((R()-.5)*6*s)} ${r1(-6*s)}" stroke="#4a4440" stroke-width="${r1(.7*s)}" opacity=".6"/>`}
      return t};
    let sg='';[[294,.32,10],[304,.45,13],[318,.62,17],[336,.85,22],[360,1.15,29],[392,1.6,38]].forEach(([y,s,step])=>{for(let x=-8+R()*step;x<314;x+=step*(.55+R()*.8)){if(R()<.18)continue;sg+=sage(x,y+(R()-.5)*14,s*(.65+R()*.6))}});
    // detail: a raven, a contrail, a lizard on a boulder, a cairn
    b+=`<path d="M10 40L180 6" stroke="#fff" stroke-width="1.4" opacity=".5" stroke-linecap="round"/><path d="M10 44L180 10" stroke="#fff" stroke-width=".8" opacity=".35"/>`;
    b+=`<g transform="translate(232 118)"><path d="M-14 -2Q-6 -10 0 -2Q6 -10 14 -2Q6 -4 0 2Q-6 -4 -14 -2Z" fill="#1c1c22"/></g>`;
    b+=`<g transform="translate(118 250) rotate(-6)"><path d="M-10 0Q-2 -3 6 -1Q10 0 13 -1Q10 2 6 2Q-2 3 -10 0Z" fill="#c9b07a"/><path d="M-10 0Q-18 2 -22 -2" stroke="#c9b07a" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M-4 -1l-3 -4M-4 1l-3 4M5 -1l3 -4M5 1l3 4" stroke="#c9b07a" stroke-width="1.2" stroke-linecap="round"/></g>`;
    b+=`<g transform="translate(60 300)"><ellipse cx="0" cy="0" rx="8" ry="3" fill="#a8743a"/><ellipse cx="0" cy="-4.6" rx="6" ry="2.6" fill="#c9905a"/><ellipse cx="0" cy="-8.6" rx="4" ry="2" fill="#b07a42"/><ellipse cx="0" cy="-11.6" rx="2.6" ry="1.4" fill="#d9a46a"/></g>`;
    return open(defs,b+sg);
  }

  /* ---------- 10. Beach Day ---------- */
  function beach(){
    const R=rng(111);
    const defs=lin('sk',[[0,'#3aa6ee'],[.6,'#a9e2fb']])+rad('sn',[[0,'#fffbe0'],[.3,'#fff3a8',.9],[1,'#ffe46a',0]])
      +lin('oc',[[0,'#1a6fb8'],[.45,'#1f9fd0'],[1,'#3fd6cf']])+lin('sd',[[0,'#f6dfac'],[1,'#e9c27e']])+lin('wt',[[0,'#d9b878'],[1,'#e8cb8e']])
      +lin('tr',[[0,'#a9774a'],[1,'#7a4f2c']],1,0);
    let b=`<rect width="300" height="400" fill="url(#sk)"/><circle cx="238" cy="58" r="60" fill="url(#sn)"/><circle cx="238" cy="58" r="17" fill="#fff8cf"/>`;
    b+=cloud(70,64,1.5,'#fff')+cloud(150,108,1,'#fff',.92)+cloud(270,138,.8,'#fff',.85)+cloud(30,150,.7,'#fff',.8);
    [[118,80],[130,72],[142,84],[186,150],[196,144]].forEach(([x,y])=>b+=`<path d="M${x-5} ${y-1}q5 -4 5 1q0 -5 5 -1" stroke="#2c4a6a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);
    b+=`<rect y="196" width="300" height="104" fill="url(#oc)"/>`;
    // little island with palms on the horizon
    b+=`<path d="M196 198Q214 186 236 190Q252 192 262 198Z" fill="#3f8a5a"/><path d="M220 192q-2 -12 2 -18M240 192q2 -10 -2 -16" stroke="#5a3e24" stroke-width="1.4" fill="none"/><path d="M222 174q-8 -2 -12 3M222 174q8 -3 12 2M222 174q-2 -7 -8 -8M222 174q4 -6 9 -6M238 176q-7 -1 -11 3M238 176q7 -2 11 2M238 176q2 -6 7 -6" stroke="#2f7a46" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    // sailboat
    b+=`<path d="M152 206L182 206L178 212L156 212Z" fill="#fff"/><path d="M167 205V178L181 204Z" fill="#fff"/><path d="M166 205V182L154 204Z" fill="#ff8a5a"/>`;
    for(let i=0;i<70;i++){const y=200+Math.pow(R(),1.3)*90,x=R()*300,w=2+(y-200)/12+R()*6;b+=`<path d="M${r1(x)} ${r1(y)}h${r1(w)}" stroke="#e8fbff" stroke-width="${r1(.6+(y-200)/80)}" opacity="${r1(.25+R()*.45)}" stroke-linecap="round"/>`}
    // wet sand + foam
    b+=`<path d="M0 286Q60 276 120 284Q190 292 300 280V312H0Z" fill="url(#wt)"/>`;
    b+=`<path d="M0 286Q60 276 120 284Q190 292 300 280" stroke="#fff" stroke-width="5" fill="none" opacity=".9"/><path d="M0 292Q70 284 130 291Q200 298 300 288" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/>`;
    for(let i=0;i<20;i++){const x=R()*300;b+=`<circle cx="${r1(x)}" cy="${r1(283+Math.sin(x/40)*4+R()*4)}" r="${r1(1+R()*2)}" fill="#fff" opacity=".8"/>`}
    b+=`<path d="M0 400V304Q80 296 160 306Q230 314 300 302V400Z" fill="url(#sd)"/>`;
    for(let i=0;i<160;i++)b+=`<circle cx="${r1(R()*300)}" cy="${r1(306+R()*94)}" r="${r1(.4+R()*.8)}" fill="${R()<.5?'#c9a060':'#fff6dc'}" opacity=".7"/>`;
    // palm tree
    const tp=t=>[34+Math.sin(t*1.8)*26*t+t*30,372-t*196];let tr=`<path d="M${tp(0)[0]-8} 374${[...Array(11).keys()].map(i=>{const [x,y]=tp(i/10);return `L${r1(x-8+i*.25)} ${r1(y)}`}).join('')}${[...Array(11).keys()].reverse().map(i=>{const [x,y]=tp(i/10);return `L${r1(x+8-i*.25)} ${r1(y)}`}).join('')}Z" fill="url(#tr)"/>`;for(let i=0;i<20;i++){const t=i/20,[x,y]=tp(t);tr+=`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(8.5-t*2.5)}" ry="5.5" fill="url(#tr)"/><path d="M${r1(x-7+t*2)} ${r1(y+3)}q${r1(7-t*2)} 3 ${r1(14-t*4)} 0" stroke="#5e3a1e" stroke-width="1.2" fill="none"/>`}
    b+=`<ellipse cx="40" cy="378" rx="30" ry="6" fill="#c9a060" opacity=".5"/>`+tr;
    b+=[[82,188,'#6b4422'],[98,189,'#5a3818'],[90,193,'#7a4f2c']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/><circle cx="${x-1.5}" cy="${y-1.5}" r="1.3" fill="#fff" opacity=".22"/>`).join('');
    const frond=(x,y,a,l,c)=>{const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l,mx=x+Math.cos(a)*l*.5,my=y+Math.sin(a)*l*.5-l*.22;let s=`<path d="M${x} ${y}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      for(let k=1;k<9;k++){const t=k/9,px=(1-t)*(1-t)*x+2*(1-t)*t*mx+t*t*ex,py=(1-t)*(1-t)*y+2*(1-t)*t*my+t*t*ey,nl=(1-t*.6)*l*.32;s+=`<path d="M${r1(px)} ${r1(py)}l${r1(Math.cos(a+1.1)*nl)} ${r1(Math.sin(a+1.1)*nl+4)}M${r1(px)} ${r1(py)}l${r1(Math.cos(a-1.1)*nl)} ${r1(Math.sin(a-1.1)*nl+4)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`}return s};
    const tx=90,ty=176;[[-2.9,64,'#2f8a3e'],[-2.3,58,'#3fa34a'],[-1.6,46,'#2f8a3e'],[-.9,60,'#3fa34a'],[-.25,66,'#2f8a3e'],[.35,52,'#46b050'],[2.6,48,'#46b050']].forEach(([a,l,c])=>b+=frond(tx,ty,a,l,c));
    // umbrella, towel, ball, sandcastle, bucket, starfish, shells
    b+=`<g transform="rotate(-8 214 362)"><rect x="176" y="346" width="78" height="34" rx="3" fill="#2f7fd0"/><path d="M176 354H254M176 372H254" stroke="#ffd23f" stroke-width="5"/></g>`;
    { // beach umbrella: 8 panels from the apex, scalloped rim, tilted a little
      let u=`<ellipse cx="226" cy="382" rx="44" ry="7" fill="#c9a060" opacity=".45"/><g transform="translate(222 300) rotate(-10)"><path d="M0 0V86" stroke="#f2ece0" stroke-width="3.2" stroke-linecap="round"/><path d="M0 0V86" stroke="#c9bfa8" stroke-width="1" transform="translate(1 0)"/>`;
      const rx=62,ry=10,cy=34,n=8;const pt=k=>{const a=Math.PI*(1-k/n);return[rx*Math.cos(a),cy+ry*Math.sin(a)*.0+(k===0||k===n?4:0)]};
      for(let k=0;k<n;k++){const [x1,y1]=pt(k),[x2,y2]=pt(k+1),mx=(x1+x2)/2;
        u+=`<path d="M0 -6Q${r1(x1*.55)} ${r1(-4+y1*.1)} ${r1(x1)} ${r1(y1)}Q${r1(mx)} ${r1(Math.max(y1,y2)+9)} ${r1(x2)} ${r1(y2)}Q${r1(x2*.55)} ${r1(-4+y2*.1)} 0 -6Z" fill="${k%2?'#fff8ee':'#e23b30'}" stroke="#b8281f" stroke-width=".6" stroke-linejoin="round"/>`}
      u+=`<path d="M-62 38Q0 20 62 38" stroke="#000" stroke-opacity=".08" stroke-width="6" fill="none"/><circle cx="0" cy="-7" r="3.2" fill="#f2ece0"/></g>`;b+=u}
    b+=`<circle cx="270" cy="356" r="13" fill="#fff"/><path d="M270 343A13 13 0 0 1 283 356L270 356Z" fill="#e8463a"/><path d="M270 369A13 13 0 0 1 257 356L270 356Z" fill="#2f7fd0"/><path d="M257 356A13 13 0 0 1 270 343L270 356Z" fill="#ffd23f"/><circle cx="266" cy="350" r="3" fill="#fff" opacity=".6"/>`;
    b+=`<g transform="translate(120 366)"><path d="M-30 14L-26 -6H26L30 14Z" fill="#e3c27e"/><rect x="-22" y="-26" width="14" height="22" fill="#e9cb8a"/><rect x="8" y="-26" width="14" height="22" fill="#e9cb8a"/><rect x="-8" y="-18" width="16" height="14" fill="#dcb874"/>${[-22,-17,-12,8,13,18].map(x=>`<rect x="${x}" y="-30" width="4" height="5" fill="#e9cb8a"/>`).join('')}<path d="M-1 -10a3 3 0 0 1 6 0v6h-6Z" fill="#b9934e"/><path d="M15 -30V-44" stroke="#5a3e24" stroke-width="1.2"/><path d="M15 -44L26 -40L15 -36Z" fill="#e8463a"/></g>`;
    b+=`<g transform="translate(160 388) rotate(12)"><path d="M-9 -12H9L7 4H-7Z" fill="#ffd23f"/><path d="M-8 -12Q0 -24 8 -12" stroke="#e8463a" stroke-width="1.6" fill="none"/></g><path d="M174 392l12 -16" stroke="#2fb07a" stroke-width="3" stroke-linecap="round"/><path d="M184 374l6 -6 3 4 -6 5Z" fill="#2fb07a"/>`;
    const star=(x,y,s,c)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.45:s;d+=(i?'L':'M')+r1(x+Math.cos(a)*r)+' '+r1(y+Math.sin(a)*r)}return `<path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/>`};
    b+=star(64,392,8,'#ff7a4a')+star(112,318,6,'#ff9a6a');
    [[96,330,'#fff4e6'],[140,318,'#ffd9e0'],[290,388,'#fff4e6'],[20,322,'#ffd9e0']].forEach(([x,y,c])=>b+=`<path d="M${x-4} ${y}Q${x} ${y-7} ${x+4} ${y}Z" fill="${c}"/><path d="M${x-2} ${y}l2 -5 2 5" stroke="#c9a080" stroke-width=".6" fill="none"/>`);
    b+=`<g transform="translate(64 344) rotate(-16)"><ellipse rx="5" ry="10" fill="#ff8fc0"/><path d="M-3 -3L0 -6L3 -3" stroke="#fff" stroke-width="1.4" fill="none"/></g><g transform="translate(77 346) rotate(4)"><ellipse rx="5" ry="10" fill="#ff8fc0"/><path d="M-3 -3L0 -6L3 -3" stroke="#fff" stroke-width="1.4" fill="none"/></g>`;
    return open(defs,b);
  }

  /* ---------- 11. Above the Clouds (a little red plane) ---------- */
  function plane(){
    const R=rng(122);
    const defs=lin('sk',[[0,'#2f6fc4'],[.45,'#78aee6'],[.75,'#ffd2a8'],[1,'#ffe6c4']])+rad('sn',[[0,'#fff8dc'],[.25,'#ffe2a6',.85],[1,'#ffc98a',0]])
      +lin('fu',[[0,'#f05a44'],[.55,'#d2402f'],[1,'#9e2a20']])+lin('wg',[[0,'#e94f3b'],[1,'#b8331f']])+lin('mt',[[0,'#8f86b8'],[1,'#6a6597']])
      +rad('pr',[[0,'#fff',.0],[.7,'#fff',.18],[1,'#fff',.35]]);
    let b=`<rect width="300" height="400" fill="url(#sk)"/><circle cx="64" cy="252" r="90" fill="url(#sn)"/><circle cx="64" cy="252" r="22" fill="#fff6d0"/>`;
    for(let i=0;i<14;i++){const x=R()*300,y=20+R()*120;b+=`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(20+R()*30)}" ry="${r1(1.4+R()*2)}" fill="#fff" opacity="${r1(.25+R()*.3)}"/>`}
    // mountain peaks poking through
    b+=`<path d="M150 270L196 196L212 210L232 176L262 222L280 212L300 236V280H150Z" fill="url(#mt)"/><path d="M232 176L244 194L236 196L248 212L230 200L222 206L216 200ZM196 196L204 208L196 210Z" fill="#fff"/>`;
    b+=`<path d="M0 270L30 236L52 250L84 214L112 252V280H0Z" fill="#9d93c2"/><path d="M84 214L94 228L86 228Z" fill="#fff"/>`;
    // sea of clouds, layered
    const puff=(y,cols,n,rmin,rmax)=>{let s='';for(let i=0;i<n;i++){const x=i/(n-1)*330-15+(R()-.5)*14,r=rmin+R()*(rmax-rmin);s+=`<circle cx="${r1(x)}" cy="${r1(y+(R()-.5)*10)}" r="${r1(r)}" fill="${cols[0]}"/><circle cx="${r1(x-r*.25)}" cy="${r1(y-r*.25+(R()-.5)*6)}" r="${r1(r*.7)}" fill="${cols[1]}"/>`}return `<rect x="0" y="${y}" width="300" height="${400-y}" fill="${cols[0]}"/>`+[...Array(n).keys()].map(i=>`<circle cx="${r1((i+.5)/(n-1)*330-15)}" cy="${y+5}" r="${rmin}" fill="${cols[0]}"/>`).join('')+s};
    b+=puff(262,['#f6d6c4','#ffe9dc'],12,16,26)+puff(300,['#fbe6da','#fff3ea'],10,20,32)+puff(344,['#ffffff','#ffffff'],9,24,38);
    for(let i=0;i<20;i++){const x=R()*300,y=330+R()*70;b+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(10+R()*14)}" fill="#f0dfe6" opacity=".45"/>`}
    // a far jet with a contrail
    b+=`<path d="M300 92L210 120" stroke="#fff" stroke-width="2.4" opacity=".75" stroke-linecap="round"/><path d="M300 96L212 123" stroke="#fff" stroke-width="1.2" opacity=".5"/><g transform="translate(206 121) rotate(-17)"><path d="M-6 0H6L8 1L6 2H-6Z" fill="#e6ecf4"/><path d="M-1 1L2 5H4L3 1ZM-1 1L2 -3H4L3 1Z" fill="#c4ccd8"/></g>`;
    // the plane (side-on, banking a touch)
    b+=`<g transform="translate(150 196) rotate(-7)">
      <path d="M-122 18L-96 22" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/><path d="M-150 26L-100 30" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>
      <path d="M-66 -4L-92 -40L-76 -40L-44 -10Z" fill="url(#wg)"/><path d="M-86 -36L-77 -36L-58 -14" stroke="#f5ecd7" stroke-width="3" fill="none"/>
      <path d="M-96 2L-113 -5L-104 -6L-80 0Z" fill="#a52c1e"/>
      <path d="M-101 1C-64 -15 20 -20 66 -14C88 -11 100 -2 100 6C100 14 88 20 66 22C20 26 -62 21 -101 6Q-104 3.5 -101 1Z" fill="url(#fu)"/>
      <path d="M-86 4C-40 6 30 8 98 4" stroke="#f5ecd7" stroke-width="6" fill="none"/><path d="M-86 9C-40 11 30 13 97 9" stroke="#2f4a7a" stroke-width="2" fill="none"/>
      <path d="M40 -15L58 -15L70 -4L44 -4Z" fill="#9fd4f2" stroke="#5a2a20" stroke-width="1.4"/><path d="M53 -15L57 -4" stroke="#5a2a20" stroke-width="1.4"/>
      ${[-36,-20,-4,12,28].map(x=>`<rect x="${x}" y="-9" width="10" height="7" rx="3" fill="#9fd4f2" stroke="#7a2418" stroke-width="1"/>`).join('')}
      <text x="-72" y="0.2" font-family="system-ui,sans-serif" font-size="8" font-weight="900" fill="#f5ecd7" textLength="22" lengthAdjust="spacingAndGlyphs">TG-1</text>
      <path d="M-97 3.5L-70 4.5Q-67 5 -69 7L-92 22Q-94 23.5 -98 23L-110 21.5Q-113 21 -111 18.5Z" fill="url(#wg)" stroke="#8e2417" stroke-width=".9" stroke-linejoin="round"/><path d="M-70 6L-93 21" stroke="#f5ecd7" stroke-width="1.8" stroke-linecap="round"/><path d="M-93 5.5L-106 20" stroke="#8e2417" stroke-width=".9" opacity=".7"/>
      <path d="M-4 -15Q20 -26 74 -22Q80 -21 80 -18Q78 -15 70 -15Q30 -13 -4 -11Z" fill="url(#wg)"/><path d="M-4 -15Q20 -26 74 -22" stroke="#f5ecd7" stroke-width="1.8" fill="none"/><path d="M50 -16L36 14" stroke="#7a2418" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M30 22L26 38M44 22L48 38" stroke="#4a4a52" stroke-width="2.4"/><circle cx="26" cy="40" r="5" fill="#222"/><circle cx="48" cy="40" r="5" fill="#222"/><circle cx="26" cy="40" r="1.8" fill="#aaa"/><circle cx="48" cy="40" r="1.8" fill="#aaa"/>
      <path d="M96 -6C104 -4 108 2 108 6C108 10 104 16 96 18Z" fill="#e3e7ee"/><path d="M108 0L116 6L108 12Z" fill="#c9ced8"/>
      <ellipse cx="114" cy="6" rx="4" ry="30" fill="url(#pr)"/><path d="M114 -22V34" stroke="#3a3a42" stroke-width="2.2" opacity=".35"/>
    </g>`;
    // birds
    [[38,120],[50,112],[62,124]].forEach(([x,y])=>b+=`<path d="M${x-5} ${y-1}q5 -4 5 1q0 -5 5 -1" stroke="#3a4a6a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);
    return open(defs,b);
  }

  /* ---------- 12. Golden Gate ---------- */
  function goldengate(){
    const R=rng(133);
    const defs=lin('sk',[[0,'#2b3a7a'],[.35,'#a35a8a'],[.6,'#f48a5a'],[.75,'#ffc27a']])+rad('sn',[[0,'#fff2c0'],[.3,'#ffcf80',.8],[1,'#ff9a50',0]])
      +lin('wa',[[0,'#e8875e'],[.3,'#9a5a7a'],[1,'#2b3a6a']])+lin('hl',[[0,'#3a3058'],[1,'#22203a']])+lin('tw',[[0,'#d8452f'],[1,'#a52c1e']],1,0)
      +`<filter id="fg" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>`;
    let b=`<rect width="300" height="400" fill="url(#sk)"/><circle cx="196" cy="230" r="80" fill="url(#sn)"/><circle cx="196" cy="232" r="20" fill="#fff0c0"/>`;
    b+=stars(R,26,0,0,300,70);
    [[60,110,70,.4,'#f7a7b8'],[230,90,60,.35,'#e9a0c8'],[150,150,80,.5,'#ffb59a'],[260,170,50,.5,'#ffc8a0']].forEach(([x,y,w,o,c])=>b+=`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="4" fill="${c}" opacity="${o}"/><ellipse cx="${x+w*.3}" cy="${y-5}" rx="${w*.5}" ry="3" fill="${c}" opacity="${o*.8}"/>`);
    // hills both sides
    b+=`<path d="M-10 250Q20 214 60 220Q96 226 136 262H-10Z" fill="url(#hl)"/><path d="M180 262Q236 222 270 226Q290 228 310 240V262Z" fill="url(#hl)"/>`;
    for(let i=0;i<14;i++)b+=`<circle cx="${r1(210+R()*90)}" cy="${r1(244+R()*14)}" r="${r1(.8+R()*.8)}" fill="#ffd27a"/>`;
    // water
    b+=`<rect y="256" width="300" height="144" fill="url(#wa)"/>`;
    for(let i=0;i<60;i++){const y=260+Math.pow(R(),1.2)*140,x=R()*300;b+=`<path d="M${r1(x)} ${r1(y)}h${r1(4+(y-256)/8+R()*8)}" stroke="${y<300?'#ffd8a0':'#e8a080'}" stroke-width="${r1(.6+(y-256)/90)}" opacity="${r1(.25+R()*.4)}" stroke-linecap="round"/>`}
    b+=`<path d="M176 262L216 262L210 400L184 400Z" fill="#ffd8a0" opacity=".14"/>`;
    // fog rolling in
    b+=`<g filter="url(#fg)" opacity=".8"><ellipse cx="40" cy="244" rx="70" ry="12" fill="#fbe2e6"/><ellipse cx="280" cy="246" rx="60" ry="10" fill="#fbe2e6"/></g>`;
    // the bridge: deck, cables, suspenders, towers
    const T1=86,T2=232,top=128,deck=232;
    const cab=(x0,x1,ya,yb,yc)=>`M${x0} ${ya}Q${(x0+x1)/2} ${yc} ${x1} ${yb}`;
    let sus='';for(let x=-6;x<306;x+=6){let y;if(x<T1){const t=(x+20)/(T1+20);y=deck-(deck-top)*t*t*.94}else if(x<=T2){const t=(x-T1)/(T2-T1);y=top+4*(deck-6-top)*t*(1-t)}else{const t=(320-x)/(320-T2);y=deck-(deck-top)*t*t*.94}
      if(Math.abs(x-T1)>4&&Math.abs(x-T2)>4)sus+=`<path d="M${x} ${r1(y)}V${deck}" stroke="#c23a28" stroke-width=".7" opacity=".85"/>`}
    b+=sus;
    b+=`<path d="${cab(T1,T2,top,top,deck+deck-top-12)}" stroke="#b8331f" stroke-width="2.6" fill="none"/><path d="M-20 ${deck}Q40 ${deck-30} ${T1} ${top}M${T2} ${top}Q260 ${deck-30} 320 ${deck}" stroke="#b8331f" stroke-width="2.6" fill="none"/>`;
    const tower=x=>`<path d="M${x-9} ${top-6}L${x-7} 262L${x-2} 262L${x-3} ${top-6}ZM${x+3} ${top-6}L${x+2} 262L${x+7} 262L${x+9} ${top-6}Z" fill="url(#tw)"/>${[top,top+26,top+52,top+80,deck+12].map((y,i)=>`<rect x="${x-9}" y="${y-(i===0?6:0)}" width="18" height="${i===0?8:5}" fill="#c23a28"/>`).join('')}<rect x="${x-10}" y="${top-12}" width="20" height="6" rx="1" fill="#d8452f"/>`;
    b+=tower(T1)+tower(T2);
    b+=`<rect x="-10" y="${deck}" width="320" height="7" fill="#b8331f"/><rect x="-10" y="${deck+7}" width="320" height="3" fill="#7e2418"/>`;
    for(let x=-6;x<306;x+=8)b+=`<path d="M${x} ${deck+7}l4 3 4 -3" stroke="#5e1a12" stroke-width=".7" fill="none"/>`;
    b+=`<rect x="${T1-12}" y="262" width="24" height="5" fill="#5a2a2a"/><rect x="${T2-12}" y="262" width="24" height="5" fill="#5a2a2a"/>`;
    for(let i=0;i<9;i++){const x=10+i*34+R()*10;b+=`<rect x="${r1(x)}" y="${deck-3}" width="5" height="3" rx="1" fill="${['#ffd23f','#fff','#ff6b6b'][i%3]}"/>`}
    // sailboats + foreground rocks + gull
    const sail=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0H14L10 6H-10Z" fill="#f5ecd7"/><path d="M0 -1V-34L14 -2Z" fill="#fff"/><path d="M-1 -1V-28L-12 -2Z" fill="#ffd8b0"/></g>`;
    b+=sail(150,312,1)+sail(60,292,.6)+sail(262,300,.7);
    b+=`<path d="M0 400V352Q30 338 58 348Q86 356 100 374L112 400Z" fill="#2a2238"/><path d="M200 400Q226 360 268 356Q290 356 300 362V400Z" fill="#2a2238"/><path d="M8 356Q30 344 52 352" stroke="#6a4a6a" stroke-width="2" fill="none"/>`;
    b+=`<path d="M232 196q8 -6 12 0q4 -6 12 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    return open(defs,b);
  }

  /* ---------- 13. Eiffel Tower in spring ---------- */
  function eiffel(){
    const R=rng(144);
    const defs=lin('sk',[[0,'#5aa6e8'],[.6,'#cde9fb']])
      +`<pattern id="lt" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#9a7a5e"/><path d="M0 0L10 10M10 0L0 10" stroke="#5e4632" stroke-width=".9"/></pattern>`
      +lin('rf',[[0,'#7d8ea8'],[1,'#5c6b85']])+lin('wl',[[0,'#f3e7d3'],[1,'#e2d2b6']]);
    let b=`<rect width="300" height="400" fill="url(#sk)"/>`;
    b+=cloud(60,70,1.4,'#fff',.95)+cloud(240,50,1.1,'#fff',.9)+cloud(250,140,.8,'#fff',.85)+cloud(40,170,.7,'#fff',.8);
    // far skyline
    b+=`<path d="M0 300V262H20V252H34V266H52V246H64V258H90V270H210V256H226V244H240V262H262V250H280V266H300V340H0Z" fill="#a9b8cf"/>`;
    // the tower
    b+=`<rect x="148.6" y="18" width="2.8" height="16" fill="#4a3626"/><rect x="144" y="34" width="12" height="10" rx="1" fill="#6b5240"/>`;
    // each section: lattice fill, horizontal braces every few px, heavy girders up the edges
    const sect=(x0t,x1t,yt,x0b,x1b,yb,step)=>{let t=`<path d="M${x0t} ${yt}H${x1t}L${x1b} ${yb}H${x0b}Z" fill="url(#lt)"/>`;
      for(let y=yt+step;y<yb-2;y+=step){const k=(y-yt)/(yb-yt),xl=x0t+(x0b-x0t)*k,xr=x1t+(x1b-x1t)*k;t+=`<path d="M${r1(xl)} ${r1(y)}H${r1(xr)}" stroke="#4a3626" stroke-width="1.6"/>`}
      return t+`<path d="M${x0t} ${yt}L${x0b} ${yb}M${x1t} ${yt}L${x1b} ${yb}" stroke="#3a2a1e" stroke-width="3" stroke-linecap="round"/>`};
    const deck=(x,y,w,h)=>{let t=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#5a4332"/><path d="M${x} ${y}H${x+w}" stroke="#2e2218" stroke-width="1.6"/>`;
      for(let xx=x+(w%6)/2;xx<x+w-5;xx+=6)t+=`<path d="M${xx} ${y+h}a3 3 0 0 1 6 0" stroke="#2e2218" stroke-width="1" fill="none"/>`;return t+`<path d="M${x} ${y+h*.4}H${x+w}" stroke="#c9a88a" stroke-width=".7" opacity=".6"/>`};
    b+=sect(146,154,44,126,174,168,16)+deck(120,166,60,8);
    b+=sect(124,176,174,100,200,258,14)+deck(92,256,116,10);
    b+=`<path d="M98 266H202L246 380H210Q150 298 90 380H54Z" fill="url(#lt)"/>`;
    for(let y=280;y<378;y+=14){const k=(y-266)/114,xl=98-44*k,xr=202+44*k;if(y<339)b+=`<path d="M${r1(xl)} ${y}H${r1(xr)}" stroke="#4a3626" stroke-width="1.6"/>`;else{const w=120*Math.sqrt(Math.max(0,.25-(380-y)/164));b+=`<path d="M${r1(xl)} ${y}H${r1(150-w)}M${r1(150+w)} ${y}H${r1(xr)}" stroke="#4a3626" stroke-width="1.6"/>`}}
    b+=`<path d="M98 266L54 380M202 266L246 380M90 380Q150 298 210 380" stroke="#3a2a1e" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    // Paris rooftops in front (the base hides behind them)
    let bl='';let x=-6;let i=0;
    while(x<306){const w=40+R()*30,top=316+R()*16,rh=14+R()*6;
      bl+=`<rect x="${r1(x)}" y="${r1(top)}" width="${r1(w)}" height="${r1(400-top)}" fill="url(#wl)" stroke="#cdbd9e" stroke-width=".8"/>`;
      bl+=`<path d="M${r1(x-2)} ${r1(top)}L${r1(x+5)} ${r1(top-rh)}H${r1(x+w-5)}L${r1(x+w+2)} ${r1(top)}Z" fill="url(#rf)"/>`;
      for(let d=x+10;d<x+w-10;d+=13)bl+=`<rect x="${r1(d)}" y="${r1(top-rh+4)}" width="7" height="8" rx="3" fill="#e9eef6" stroke="#4a5670" stroke-width="1"/>`;
      for(let c=0;c<1+R()*2;c++){const cx=x+8+R()*(w-16);bl+=`<rect x="${r1(cx)}" y="${r1(top-rh-8)}" width="8" height="9" fill="#c4704a"/>${[0,3,6].map(o=>`<rect x="${r1(cx+o)}" y="${r1(top-rh-11)}" width="2" height="4" fill="#9a4a2a"/>`).join('')}`}
      for(let wy=top+8;wy<400;wy+=17)for(let wx=x+6;wx<x+w-8;wx+=11)bl+=`<rect x="${r1(wx)}" y="${r1(wy)}" width="6" height="10" fill="${R()<.25?'#ffe1a0':'#6a7c96'}"/><path d="M${r1(wx-1)} ${r1(wy+10)}h8" stroke="#2a2a2a" stroke-width="1.2"/>`;
      x+=w;i++}
    b+=bl;
    // cherry blossom trees at the sides
    const pk=['#ffc4d6','#ff9fbf','#ffd9e4','#f7b0c8'];
    const bloom=(cx,cy,n,rr)=>{const Q=rng(cx*7+3);
      let s=`<path d="M${cx-5} 400Q${cx-3} ${cy+rr} ${cx-2} ${cy+14}H${cx+2}Q${cx+3} ${cy+rr} ${cx+5} 400Z" fill="#5a3a2a"/><path d="M${cx} ${cy+rr+8}Q${cx-8} ${cy+rr-6} ${cx-20} ${cy+8}M${cx} ${cy+rr+14}Q${cx+8} ${cy+rr} ${cx+21} ${cy+8}M${cx} ${cy+rr-8}Q${cx+6} ${cy+rr-14} ${cx+9} ${cy+12}" stroke="#5a3a2a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      // a full layer of blossom low in the crown, so every branch ends inside the pink
      for(let k=0;k<54;k++){const a=k/46*Math.PI*2,d=k>45?.2:k%2?.82:.5;s+=`<circle cx="${r1(cx+Math.cos(a)*rr*d)}" cy="${r1(cy+6+Math.sin(a)*rr*.74*d)}" r="${r1(8+Q()*4)}" fill="${pk[(Q()*4)|0]}"/>`}
      for(let k=0;k<n;k++){const a=R()*Math.PI*2,d=Math.sqrt(R())*rr;s+=`<circle cx="${r1(cx+Math.cos(a)*d)}" cy="${r1(cy+Math.sin(a)*d*.8)}" r="${r1(4+R()*6)}" fill="${['#ffc4d6','#ff9fbf','#ffd9e4','#f7b0c8'][k%4]}"/>`}return s};
    b+=bloom(10,300,70,40)+bloom(292,292,70,42);
    // iron balcony railing with geraniums
    b+=`<rect x="0" y="372" width="300" height="5" fill="#1c1c22"/><rect x="0" y="396" width="300" height="4" fill="#1c1c22"/>`;
    for(let xx=4;xx<300;xx+=12)b+=`<path d="M${xx} 377V396" stroke="#1c1c22" stroke-width="2"/><path d="M${xx} 384q6 -6 12 0q-6 6 -12 0" stroke="#1c1c22" stroke-width="1.2" fill="none"/>`;
    for(let k=0;k<3;k++){const bx=30+k*100;b+=`<rect x="${bx}" y="360" width="44" height="12" rx="2" fill="#a8562f"/>`;for(let f=0;f<9;f++){const fx=bx+4+f*4.6,fy=354-R()*6;b+=`<circle cx="${r1(fx)}" cy="${r1(fy+4)}" r="4" fill="#3f8a3a"/><circle cx="${r1(fx)}" cy="${r1(fy)}" r="${r1(2.6+R())}" fill="${R()<.7?'#e8323a':'#ff6b7a'}"/>`}}
    [[100,150],[112,142]].forEach(([x,y])=>b+=`<path d="M${x-5} ${y-1}q5 -4 5 1q0 -5 5 -1" stroke="#3a4a6a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);
    return open(defs,b);
  }

  return [
    {id:'redrock',name:'Red Rock Desert',svg:redrock},
    {id:'canyon',name:'Canyon Sunset',svg:canyon},
    {id:'campfire',name:'Campfire Night',svg:campfire},
    {id:'cabin',name:'Snowy Cabin',svg:cabin},
    {id:'lake',name:'Mountain Lake',svg:lake},
    {id:'meadow',name:"Benji's Meadow",svg:meadow},
    {id:'balloons',name:'Balloon Morning',svg:balloons},
    {id:'aspens',name:'Fall Aspens',svg:aspens},
    {id:'barn',name:'Red Barn',svg:barn},
    {id:'beach',name:'Beach Day',svg:beach},
    {id:'plane',name:'Above the Clouds',svg:plane},
    {id:'goldengate',name:'Golden Gate',svg:goldengate},
    {id:'eiffel',name:'Eiffel Tower',svg:eiffel}
  ];
})();
if(typeof module!=='undefined')module.exports=JG_SCENES;

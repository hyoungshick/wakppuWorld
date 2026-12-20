// ════════ 왁스 종류: 깨지는 느낌이 저마다 다르다 ════════
// thin(기본): 유리처럼 바삭 / choco: 겉이 깨지고 속이 흘러나옴 / slime: 길게 늘어나다 터짐 / marble: 속 구슬이 쏟아져 다른 왁스를 깸 / rainbow: 둘레 왁스까지 연쇄로 깨짐
'use strict';
const WMAT={
  choco:{col:'#8a5a3c',fill:'#ffb9c9'}, slime:{col:'#bfeedd',fill:'#7fdcb8'}, marble:{col:'#e6ecfb',fill:'#a9bfee'}, rainbow:{col:'#fff3fb',fill:'#ffd0ea'} };
const WMIX=[null,{choco:0.3,rainbow:0.05},{slime:0.32,rainbow:0.05},{marble:0.32,rainbow:0.06},{choco:0.16,slime:0.18,rainbow:0.06},{marble:0.2,choco:0.1,rainbow:0.1}];
function assignMats(L){ if(!L||L.id==='s11'||(L.id==='play'||L.id==='tut')) return; const mix=WMIX[L.world||1]; if(!mix) return; const R=rngOf('mat'+L.id);
  for(const o of waxes){ if(o.mat||o.boss||o.hero||o.kind||o.hidden||o.capture) continue; if(o.type!=='block'&&o.type!=='orb') { continue; } let r=R(), acc=0;
    for(const k in mix){ acc+=mix[k]; if(r<acc){ o.mat=k; o.col=WMAT[k].col; o.fill=WMAT[k].fill; o.top=null; if(k==='choco') o.loot=(o.loot||0)+1; break; } } } }
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); assignMats(LEVELS[id]); }; }

// ───────── 생김새
{ const _dw=drawWax; drawWax=function(o){ if(o.mat==='slime'&&o.str>0){ o.str=Math.max(0,o.str-1/60*2.2); const k=Math.sin(o.str*Math.PI)*0.35, p0=o.pop; o.pop=p0*(1+k*0.1); ctx.save(); ctx.translate(o.x,o.y); ctx.scale(1+k,1-k*0.5); ctx.translate(-o.x,-o.y); _dw(o); ctx.restore(); o.pop=p0; } else _dw(o);
    if(!o.mat) return; const hw=o.w/2, hh=o.h/2; ctx.save(); ctx.translate(o.x,o.y);
    ctx.beginPath(); if(o.round) ctx.arc(0,0,o.r,0,TAU); else ctx.roundRect(-hw,-hh,o.w,o.h,12); ctx.clip();
    if(o.mat==='choco'){ ctx.fillStyle='#fff6ea'; ctx.beginPath(); ctx.moveTo(-hw,-hh); ctx.lineTo(hw,-hh); ctx.lineTo(hw,-hh+hh*0.5); for(let i=5;i>=0;i--){ const x=-hw+o.w*i/5; ctx.quadraticCurveTo(x+o.w/10,-hh+hh*(0.5+0.45*((i+((o.ph*3)|0))%2)),x,-hh+hh*0.45); } ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.25)'; ctx.fillRect(-hw*0.7,-hh*0.2,hw*0.25,hh*0.9); }
    else if(o.mat==='slime'){ ctx.fillStyle='rgba(255,255,255,.35)'; for(const q of (o.sd||[]).slice(0,4)){ ctx.beginPath(); ctx.arc(q[0]*o.w*0.8,q[1]*o.h*0.8+Math.sin(T*2+q[0]*9)*3,4+q[3]*4,0,TAU); ctx.fill(); }
      ctx.fillStyle='rgba(120,220,180,.35)'; ctx.beginPath(); ctx.ellipse(0,hh,hw*0.9,hh*0.5+Math.sin(T*3+o.ph)*3,0,0,TAU); ctx.fill(); }
    else if(o.mat==='marble'){ const cs=['#ff9fc8','#8fd0ff','#ffe58a','#b7a2ff','#9ff0cf']; (o.sd||[]).slice(0,5).forEach((q,i)=>{ const x=q[0]*o.w*0.7, y=q[1]*o.h*0.7, r=Math.min(hw,hh)*0.26; const g=ctx.createRadialGradient(x-r*0.3,y-r*0.3,1,x,y,r); g.addColorStop(0,'#fff'); g.addColorStop(1,cs[i%5]); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); }); }
    else if(o.mat==='rainbow'){ const cs=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff']; ctx.globalAlpha=0.75; const bw=(o.w+o.h)/5; for(let i=0;i<7;i++){ ctx.fillStyle=cs[i%5]; ctx.beginPath(); const x=-hw-o.h+i*bw+((T*30)%bw); ctx.moveTo(x,hh); ctx.lineTo(x+bw*0.55,hh); ctx.lineTo(x+bw*0.55+o.h,-hh); ctx.lineTo(x+o.h,-hh); ctx.fill(); } ctx.globalAlpha=1;
      ctx.fillStyle='rgba(255,255,255,'+(0.25+0.2*PULSE)+')'; ctx.fillRect(-hw,-hh,o.w,o.h); }
    ctx.restore();
    if(o.mat==='rainbow'&&Math.sin(T*4+o.ph)>0.9){ ctx.fillStyle='#fff'; star5(ctx,o.x+hw*0.6,o.y-hh*0.7,7,2.4); ctx.fill(); } }; }

// ───────── 금 갈 때: 슬라임은 쭉 늘어난다
crackStage=(function(_cs){ return function(o,ix,iy){ _cs(o,ix,iy); if(o.mat==='slime'){ o.str=1; if(AC){ const t=AC.currentTime; tone(t,0.22,'sine',180,420,0.14); } } }; })(crackStage);

// ───────── 깨질 때
shatter=(function(_sh){ return function(o,ix,iy,bvx,bvy,opt){ const m=o.mat, n0=shards.length; const r=_sh(o,ix,iy,bvx,bvy,opt); bvx=bvx||0; bvy=bvy||0;
  if(!m){ // 얇은 왁스: 유리처럼 가볍고 바삭하게
    if((o.type==='block'||o.type==='orb')&&AC&&!(opt&&opt.quiet)){ const t=AC.currentTime; for(let i=0;i<5;i++) tone(t+Math.random()*0.09,0.02,'triangle',rnd(3200,6200),0,0.05); }
    return r; }
  if(m==='choco'){ for(let i=n0;i<shards.length;i++) shards[i].col=i%3?'#8a5a3c':'#6f452c';
    for(let k=0;k<16;k++) parts.push({x:o.x+rnd(-o.w,o.w)*0.3,y:o.y+rnd(-o.h,o.h)*0.2,vx:rnd(-90,90)+bvx*0.15,vy:rnd(-60,120),life:2.8,max:2.8,col:k%2?'#ffb9c9':'#ffd9a8',size:rnd(6,11),g:900,goo:true});
    sndGoo(1.1); if(AC){ const t=AC.currentTime; noise(t,0.05,'lowpass',500,1,0.3); tone(t+0.04,0.18,'sine',220,140,0.14); } }
  else if(m==='slime'){ for(let i=shards.length-1;i>=n0;i--) shards.splice(i,1);
    for(let k=0;k<22;k++){ const a=rnd(TAU), sp=rnd(120,420); parts.push({x:o.x,y:o.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-120,life:1.6,max:1.6,col:k%2?'#7fdcb8':'#bfeedd',size:rnd(6,13),g:1300,goo:true}); }
    sndPop(6); sndGoo(1.2); if(AC){ const t=AC.currentTime; tone(t,0.12,'sine',520,160,0.2); } }
  else if(m==='marble'){ const cs=['#ff9fc8','#8fd0ff','#ffe58a','#b7a2ff','#9ff0cf'], dir=Math.sign(bvx)||1;
    for(let k=0;k<7;k++){ const a=-Math.PI/2+dir*(0.25+k*0.2)+rnd(-0.1,0.1), sp=rnd(480,700), q=7; const P=[]; for(let j=0;j<8;j++) P.push([Math.cos(j/8*TAU)*q,Math.sin(j/8*TAU)*q]);
      shards.push({pts:P,x:o.x,y:o.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,ang:0,va:rnd(-10,10),life:rnd(2.5,3.5),col:cs[k%5],alpha:1,rest:false,rad:q,chain:1,src:o,mine:true}); }
    if(AC){ const t=AC.currentTime; for(let i=0;i<7;i++) tone(t+i*0.03+Math.random()*0.02,0.03,'sine',rnd(1500,2600),rnd(1200,1600),0.09); } }
  else if(m==='rainbow'){ const R=190; bursts.push({x:o.x,y:o.y,t:0,r:R,ring:true,gold:true}); const cs=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff'];
    for(let k=0;k<20;k++){ const a=k/20*TAU; parts.push({x:o.x,y:o.y,vx:Math.cos(a)*rnd(260,420),vy:Math.sin(a)*rnd(260,420),life:0.7,max:0.7,col:cs[k%5],size:rnd(5,9),star:true}); }
    if(AC){ const q=qt(); [0,4,7,11,14].forEach((n,i)=>bell(n,q+i*S16*0.5,0.12)); }
    const near=waxes.filter(x=>x.alive&&x!==o&&!x.boss&&!x.vault&&!x.hero&&!x.kind&&x.type!=='plate'&&x.type!=='cage'&&x.type!=='soldier'&&Math.hypot(x.x-o.x,x.y-o.y)<R+Math.max(x.w,x.h)/2);
    near.forEach((x,i)=>{ x.rb=T+0.09*(i+1); RBQ.push(x); }); }
  return r; }; })(shatter);
const RBQ=[];
function stepRainbow(){ for(let i=RBQ.length-1;i>=0;i--){ const x=RBQ[i]; if(!x.alive){ RBQ.splice(i,1); continue; } if(T>=x.rb){ RBQ.splice(i,1); x.hp=0; shatter(x,x.x,x.y,0,-160); } } }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepRainbow(); }; }

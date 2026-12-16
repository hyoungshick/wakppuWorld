// ════════ 손그림 스티커 그림체 (시안) ════════
// 크레용으로 그은 듯 살짝 떨리는 갈색 외곽선, 작은 콩알 눈, 아주 작은 입, 크고 흐린 볼터치.
// 적도 같은 그림체로, 화났을 때는 눈썹만 살짝 기울인다(화났지만 귀엽게).
// 선은 1초에 6번 살짝 달라진다(손그림 애니메이션의 선 떨림).
'use strict';
let ART_STICKER=true;
try{ const q=new URLSearchParams(location.search).get('art'); if(q==='old') ART_STICKER=false; }catch(_){ }
const INK='#5b4a44';
function seedRand(n){ const x=Math.sin(n*12.9898)*43758.5453; return x-Math.floor(x); }
// 손으로 그은 둥근 외곽선: 두 번 긋고, 시작점이 살짝 어긋난다
function sketchRing(r,w,sx,sy){ const f=Math.floor(T*6); sx=sx||1; sy=sy||1;
  ctx.save(); ctx.strokeStyle=INK; ctx.lineCap='round'; ctx.lineJoin='round';
  for(let p=0;p<2;p++){ ctx.globalAlpha=p?0.35:0.85; ctx.lineWidth=(w||Math.max(1.4,r*0.055))*(p?0.7:1); ctx.beginPath();
    const a0=seedRand(f*3+p)*TAU, n=28, over=p?0.08:0.14;
    for(let i=0;i<=n;i++){ const a=a0+i/n*(TAU+over), j=1+(seedRand(f*7+i*3+p*11)-0.5)*0.035+(p?0.012:0);
      const x=Math.cos(a)*r*j*sx, y=Math.sin(a)*r*j*sy; i?ctx.lineTo(x,y):ctx.moveTo(x,y); }
    ctx.stroke(); }
  ctx.restore(); }
// 얼굴: 콩알 눈, 작은 입, 큰 볼터치
const _eyesOld=eyes;
eyes=function(x,y,r,mode,lookx,looky,blink){ if(!ART_STICKER) return _eyesOld.apply(this,arguments);
  if(mode==='dizzy'||mode==='manic') return _eyesOld.apply(this,arguments);
  const ex=r*0.36, ey=r*0.12, er=Math.max(1.8,r*0.075), lx=(lookx||0)*r*0.06, ly=(looky||0)*r*0.04;
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  // 볼터치
  if(mode!=='shock'){ ctx.fillStyle='rgba(255,150,165,'+(mode==='angry'?0.32:0.48)+')'; for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(x+s*r*0.5+lx,y+ey+r*0.24+ly,r*0.15,r*0.085,0,0,TAU); ctx.fill(); } }
  ctx.fillStyle=INK; ctx.strokeStyle=INK; ctx.lineWidth=Math.max(1.4,r*0.06);
  for(const s of [-1,1]){ const cx=x+s*ex+lx, cy=y+ey+ly;
    if(mode==='happy'||mode==='proud'){ ctx.beginPath(); ctx.arc(cx,cy+er,er*1.6,Math.PI*1.15,Math.PI*1.85); ctx.stroke(); continue; }
    if(mode==='sleep'||blink){ ctx.beginPath(); ctx.moveTo(cx-er*1.4,cy); ctx.lineTo(cx+er*1.4,cy); ctx.stroke(); continue; }
    if(mode==='squeeze'){ ctx.beginPath(); ctx.moveTo(cx-s*er*1.3,cy-er*1.2); ctx.lineTo(cx+s*er*0.8,cy); ctx.lineTo(cx-s*er*1.3,cy+er*1.2); ctx.stroke(); continue; }
    if(mode==='wink'&&s>0){ ctx.beginPath(); ctx.arc(cx,cy+er,er*1.6,Math.PI*1.15,Math.PI*1.85); ctx.stroke(); continue; }
    const k=mode==='shock'?1.5:1; ctx.beginPath(); ctx.ellipse(cx,cy,er*k,er*1.2*k,0,0,TAU); ctx.fill();
    if(mode==='angry'){ ctx.lineWidth=Math.max(1.3,r*0.05); ctx.beginPath(); ctx.moveTo(cx-s*er*2.2,cy-er*3.2); ctx.lineTo(cx+s*er*0.9,cy-er*2.1); ctx.stroke(); ctx.lineWidth=Math.max(1.4,r*0.06); }
    if(mode==='worried'){ ctx.lineWidth=Math.max(1.3,r*0.05); ctx.beginPath(); ctx.moveTo(cx-s*er*0.8,cy-er*2.4); ctx.lineTo(cx+s*er*1.8,cy-er*3.1); ctx.stroke(); ctx.lineWidth=Math.max(1.4,r*0.06); } }
  // 입
  const mx=x+lx, my=y+ey+r*0.22+ly, m=r*0.055; ctx.lineWidth=Math.max(1.3,r*0.05); ctx.beginPath();
  const ma=PROTAG&&typeof mouthAmt==='function'?mouthAmt():0;
  if(ma>0){ ctx.fillStyle='#8a4a50'; ctx.ellipse(mx,my+m*0.6,m*1.6,m*2.2*ma,0,0,TAU); ctx.fill(); }
  else if(mode==='shock'){ ctx.ellipse(mx,my+m*0.6,m*1.1,m*1.4,0,0,TAU); ctx.stroke(); }
  else if(mode==='happy'||mode==='proud'){ ctx.fillStyle='#8a4a50'; ctx.arc(mx,my-m*0.2,m*1.6,0,Math.PI); ctx.closePath(); ctx.fill(); }
  else if(mode==='angry'||mode==='pout'){ ctx.moveTo(mx-m*1.6,my+m*0.6); ctx.quadraticCurveTo(mx-m*0.8,my-m*0.4,mx,my+m*0.3); ctx.quadraticCurveTo(mx+m*0.8,my-m*0.4,mx+m*1.6,my+m*0.6); ctx.stroke(); }
  else if(mode==='sleep'){ ctx.arc(mx,my,m*0.8,0,TAU); ctx.stroke(); }
  else { ctx.moveTo(mx-m*1.6,my); ctx.quadraticCurveTo(mx-m*0.8,my+m*1.3,mx,my); ctx.quadraticCurveTo(mx+m*0.8,my+m*1.3,mx+m*1.6,my); ctx.stroke(); }   // ω 모양
  ctx.restore(); PROTAG=false; };
// 왁뿌볼과 속살 방울, 적의 몸, 구한 친구 둘레에 손그림 선
drawBall=(function(_d){ return function(dt){ _d.apply(this,arguments); if(!ART_STICKER) return; const b=ball; if(state!=='shell'&&state!=='reshell'&&state!=='trapped') return;
  ctx.save(); ctx.translate(b.x,b.y); ctx.scale(1+b.sq*0.06,1-b.sq*0.06); sketchRing(b.r+1.5,Math.max(1.8,b.r*0.05)); ctx.restore(); }; })(drawBall);
waxBody=(function(_w){ return function(o){ const r=_w.apply(this,arguments); if(ART_STICKER) sketchRing(o.r*1.0); return r; }; })(waxBody);

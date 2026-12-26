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
let LIDK=1;   // 눈꺼풀: 1이면 다 뜬 눈(jelly.js가 깜빡일 때 줄인다)
eyes=function(x,y,r,mode,lookx,looky,blink){ if(!ART_STICKER) return _eyesOld.apply(this,arguments);
  if(mode==='dizzy'||mode==='manic') return _eyesOld.apply(this,arguments);
  const pt=PROTAG, ex=r*(pt?0.35:0.36), ey=r*0.12, er=Math.max(1.8,r*(pt?0.098:0.075)), lx=(lookx||0)*r*0.06, ly=(looky||0)*r*0.04;
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  // 볼터치
  if(mode!=='shock'){ ctx.fillStyle=pt?'rgba(255,112,142,'+(mode==='shy'?0.8:mode==='happy'||mode==='proud'?0.72:0.6)+')':'rgba(255,150,165,'+(mode==='angry'?0.32:0.48)+')'; for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(x+s*r*0.5+lx,y+ey+r*0.24+ly,r*0.15,r*0.085,0,0,TAU); ctx.fill(); } }
  ctx.fillStyle=INK; ctx.strokeStyle=INK; ctx.lineWidth=Math.max(1.4,r*0.06);
  for(const s of [-1,1]){ const cx=x+s*ex+lx, cy=y+ey+ly;
    if(mode==='happy'||mode==='proud'){ ctx.beginPath(); ctx.arc(cx,cy+er,er*1.6,Math.PI*1.15,Math.PI*1.85); ctx.stroke(); continue; }
    if(mode==='sleep'||blink){ ctx.beginPath(); if(pt) ctx.arc(cx,cy-er*0.55,er*1.25,Math.PI*0.18,Math.PI*0.82); else { ctx.moveTo(cx-er*1.4,cy); ctx.lineTo(cx+er*1.4,cy); } ctx.stroke(); continue; }
    if(mode==='squeeze'){ ctx.beginPath(); ctx.moveTo(cx-s*er*1.3,cy-er*1.2); ctx.lineTo(cx+s*er*0.8,cy); ctx.lineTo(cx-s*er*1.3,cy+er*1.2); ctx.stroke(); continue; }
    if(mode==='wink'&&s>0){ ctx.beginPath(); ctx.arc(cx,cy+er,er*1.6,Math.PI*1.15,Math.PI*1.85); ctx.stroke(); continue; }
    const k=mode==='shock'?1.5:1; ctx.beginPath(); ctx.ellipse(cx,cy,er*k*(PROTAG?2-LIDK*1:1),er*(pt?1.32:1.2)*k*(PROTAG?Math.max(0.2,LIDK):1),0,0,TAU); ctx.fill();
    // 주인공의 눈에는 반짝임 둘: 큰 것은 위, 작은 것은 아래. 눈을 거의 감았을 때는 뺀다
    if(pt&&LIDK>0.6){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(cx-er*0.26*k,cy-er*0.5*k,er*0.4*k,0,TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx+er*0.34*k,cy+er*0.5*k,er*0.2*k,0,TAU); ctx.fill(); ctx.fillStyle=INK; }
    if(mode==='angry'){ ctx.lineWidth=Math.max(1.3,r*0.05); ctx.beginPath(); ctx.moveTo(cx-s*er*2.2,cy-er*3.2); ctx.lineTo(cx+s*er*0.9,cy-er*2.1); ctx.stroke(); ctx.lineWidth=Math.max(1.4,r*0.06); }
    if(mode==='worried'){ ctx.lineWidth=Math.max(1.3,r*0.05); ctx.beginPath(); ctx.moveTo(cx-s*er*0.8,cy-er*2.4); ctx.lineTo(cx+s*er*1.8,cy-er*3.1); ctx.stroke(); ctx.lineWidth=Math.max(1.4,r*0.06); } }
  // 입
  const mx=x+lx, my=y+ey+r*0.22+ly, m=r*0.055; ctx.lineWidth=Math.max(1.3,r*0.05); ctx.beginPath();
  const ma=PROTAG&&typeof mouthAmt==='function'?mouthAmt():0;
  if(ma>0){ ctx.fillStyle='#8a4a50'; const mw=m*1.6*Math.max(1,ma*0.8), mh=m*2.2*ma, cy=my+m*0.6*Math.max(1,ma*1.1); ctx.ellipse(mx,cy,mw,mh,0,0,TAU); ctx.fill(); if(ma>1.2){ ctx.save(); ctx.clip(); ctx.fillStyle='#ff9aa8'; ctx.beginPath(); ctx.ellipse(mx,cy+mh*0.75,mw*0.8,mh*0.5,0,0,TAU); ctx.fill(); ctx.restore(); } }
  else if(mode==='shock'){ ctx.ellipse(mx,my+m*0.6,m*1.1,m*1.4,0,0,TAU); ctx.stroke(); }
  else if(mode==='happy'||mode==='proud'){ ctx.fillStyle='#8a4a50'; ctx.arc(mx,my-m*0.2,m*1.6,0,Math.PI); ctx.closePath(); ctx.fill(); }
  else if(mode==='angry'||mode==='pout'){ ctx.moveTo(mx-m*1.6,my+m*0.6); ctx.quadraticCurveTo(mx-m*0.8,my-m*0.4,mx,my+m*0.3); ctx.quadraticCurveTo(mx+m*0.8,my-m*0.4,mx+m*1.6,my+m*0.6); ctx.stroke(); }
  else if(mode==='sleep'){ ctx.arc(mx,my,m*0.8,0,TAU); ctx.stroke(); }
  else { ctx.moveTo(mx-m*1.6,my); ctx.quadraticCurveTo(mx-m*0.8,my+m*1.3,mx,my); ctx.quadraticCurveTo(mx+m*0.8,my+m*1.3,mx+m*1.6,my); ctx.stroke(); }   // ω 모양
  ctx.restore(); PROTAG=false; };
// 왁뿌볼과 속살 방울, 적의 몸, 구한 친구 둘레에 손그림 선
drawBall=(function(_d){ return function(dt){ _d.apply(this,arguments); if(!ART_STICKER) return; const b=ball; if(state!=='shell'&&state!=='reshell'&&state!=='trapped'||isHalf()) return;
  ctx.save(); ctx.translate(b.x,b.y); ballSquash(b.r); sketchRing(b.r+1.5,Math.max(1.8,b.r*0.05)); ctx.restore(); }; })(drawBall);
waxBody=(function(_w){ return function(o){ const r=_w.apply(this,arguments); if(ART_STICKER) sketchRing(o.r*1.0); return r; }; })(waxBody);

// ───── 캐릭터를 그리는 동안에만: 광택 그라데이션을 납작한 파스텔 한 색으로, 선은 크레용처럼 두 번
let STK=0;
(function(){ const P=CanvasRenderingContext2D.prototype, fsD=Object.getOwnPropertyDescriptor(P,'fillStyle'), ssD=Object.getOwnPropertyDescriptor(P,'strokeStyle');
  const flatOf=g=>{ const S=g.__stops; if(!S||!S.length) return null; if(S.some(x=>/,\s*0?\.?0+\s*\)$|transparent/.test(String(x[1])))) return null;  /* 빛 번짐(끝이 투명)은 그대로 둔다 */ let best=S[0], bd=9; for(const s of S){ const d=Math.abs(s[0]-0.5); if(d<bd){ bd=d; best=s; } } return best[1]; };
  const wrapG=orig=>function(){ const g=orig.apply(this,arguments); if(STK>0&&ART_STICKER){ g.__stops=[]; const add=g.addColorStop.bind(g); g.addColorStop=function(o,c){ g.__stops.push([o,c]); add(o,c); }; } return g; };
  P.createRadialGradient=wrapG(P.createRadialGradient); P.createLinearGradient=wrapG(P.createLinearGradient);
  Object.defineProperty(P,'fillStyle',{ configurable:true, get(){ return fsD.get.call(this); }, set(v){ if(STK>0&&ART_STICKER&&v&&v.__stops){ const f=flatOf(v); if(f){ fsD.set.call(this,f); return; } } fsD.set.call(this,v); } });
  Object.defineProperty(P,'strokeStyle',{ configurable:true, get(){ return ssD.get.call(this); }, set(v){ if(STK>0&&ART_STICKER&&v&&v.__stops){ const f=flatOf(v); if(f){ ssD.set.call(this,f); return; } } ssD.set.call(this,v); } });
  const st=P.stroke; P.stroke=function(){ st.apply(this,arguments); if(STK>0&&ART_STICKER&&this.lineWidth<=6&&!this.__in){ this.__in=true; const a=this.globalAlpha; this.save(); this.globalAlpha=a*0.45; const j=0.7; this.translate(j,-j*0.6); st.apply(this,arguments); this.restore(); this.__in=false; } };
})();
const stk=f=>function(){ STK++; try{ return f.apply(this,arguments); } finally { STK--; } };
drawBall=stk(drawBall); drawDrop=stk(drawDrop); drawFoe=stk(drawFoe); cuteFace=stk(cuteFace); drawWaxWave=stk(drawWaxWave); drawBoulder=stk(drawBoulder);
if(typeof bkMallang==='function') bkMallang=stk(bkMallang);
if(typeof drawAcc==='function') drawAcc=stk(drawAcc);
// 보스: 판을 불러올 때 그리기 함수를 감싼다
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); const B=MECH.boss; if(B&&B.draw&&!B.draw.__stk){ B.draw=stk(B.draw); B.draw.__stk=true; } return r; }; })(startLevel);

// ───── 적의 얼굴과 몸: 콩알 눈, 기운 눈썹, 꼬불한 입, 볼터치. 광택은 빼고 선은 따뜻한 갈색으로
const _mFace=mFace;
mFace=function(o,x,y,s,opt){ if(!ART_STICKER) return _mFace.apply(this,arguments); opt=opt||{}; const f=focus(), lx=clamp((f.x-o.x)/260,-1,1)*s*0.03, hurt=o.pop>1.07, sep=s*(opt.sep||0.36), er=Math.max(2.2,s*0.095);
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.fillStyle='rgba(255,150,165,.35)';
  if(!opt.one) for(const sg of [-1,1]){ ctx.beginPath(); ctx.ellipse(x+sg*sep*1.25,y+s*0.2,s*0.13,s*0.075,0,0,TAU); ctx.fill(); }
  ctx.fillStyle=INK; ctx.strokeStyle=INK; ctx.lineWidth=Math.max(1.3,s*0.05);
  for(const sg of (opt.one?[0]:[-1,1])){ const cx=x+sg*sep+lx, cy=y; const e=er*(opt.one?1.6:1);
    if(hurt){ ctx.beginPath(); ctx.moveTo(cx-(sg||1)*e*1.3,cy-e*1.2); ctx.lineTo(cx+(sg||1)*e*0.8,cy); ctx.lineTo(cx-(sg||1)*e*1.3,cy+e*1.2); ctx.stroke(); continue; }
    ctx.beginPath(); ctx.ellipse(cx,cy,e,e*1.2,0,0,TAU); ctx.fill();
    ctx.beginPath(); if(opt.one){ ctx.moveTo(cx-e*2.2,cy-e*2.6); ctx.lineTo(cx,cy-e*1.8); ctx.lineTo(cx+e*2.2,cy-e*2.6); } else { ctx.moveTo(cx+sg*e*2.2,cy-e*3); ctx.lineTo(cx-sg*e*0.9,cy-e*2); } ctx.stroke(); }
  const my=y+s*(opt.my||0.36), m=s*0.06; ctx.beginPath();
  if(opt.mouth==='grin'||opt.mouth==='open'){ ctx.fillStyle='#8a4a50'; ctx.ellipse(x,my,m*1.8,m*1.3,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(x-m*0.9,my-m*1.1); ctx.lineTo(x-m*0.3,my-m*1.1); ctx.lineTo(x-m*0.6,my-m*0.2); ctx.fill(); }
  else { ctx.moveTo(x-m*1.8,my+m*0.6); ctx.quadraticCurveTo(x-m*0.9,my-m*0.5,x,my+m*0.3); ctx.quadraticCurveTo(x+m*0.9,my-m*0.5,x+m*1.8,my+m*0.6); ctx.stroke(); }
  ctx.restore(); };
const _waxShine=waxShine; waxShine=function(){ if(!ART_STICKER) return _waxShine.apply(this,arguments); };
// 적마다 제 색이 있다(몸, 그다음 부분 순서). 주인공들의 맑은 색과 섞이지 않게 과일과 과자 색으로
const FOE_COL={grunt:['#ff9d92'],hopper:['#ffb566'],spiky:['#a9cf6e'],cannon:['#8fa0dc','#a9b8ee'],snail:['#cfe58c'],thrower:['#ff9a6e'],roller:['#d79be0'],bomber:['#7d6f92'],stomper:['#b4a4f0'],ghost:['#ded3fb'],guard:['#f1ecff','#ffd98a'],flyer:['#e7a6d6'],soldier:['#ffc08f']};
let FOEP=null;
drawMonster=(function(_d){ return function(o){ const C=FOE_COL[o.kind]; FOEP=C?{C,i:0}:null; try{ return _d.apply(this,arguments); } finally { FOEP=null; } }; })(drawMonster);
const _body=body; body=function(path,c1,c2,x,y,r){ if(!ART_STICKER) return _body.apply(this,arguments); if(FOEP&&c1!=='#ff9a8a') c1=FOEP.C[Math.min(FOEP.i++,FOEP.C.length-1)]; path(); ctx.fillStyle=c1; ctx.fill();
  if(FOEP){ const R=r||30; ctx.save(); path(); ctx.clip(); ctx.fillStyle='rgba(110,40,90,.13)'; ctx.beginPath(); ctx.ellipse(R*0.25,R*1.05,R*1.7,R*0.75,0,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(-R*0.42,-R*0.62,R*0.3,R*0.13,-0.6,0,TAU); ctx.fill(); ctx.restore(); }
  else { ctx.fillStyle='rgba(120,90,80,.08)'; path(); ctx.fill(); } path(); ctx.strokeStyle=INK; ctx.lineWidth=2.1; ctx.stroke(); };
// 캐릭터를 그리는 동안 아주 진한 선은 따뜻한 갈색으로
(function(){ const P=CanvasRenderingContext2D.prototype, fs=Object.getOwnPropertyDescriptor(P,'fillStyle'), ss=Object.getOwnPropertyDescriptor(P,'strokeStyle');
  const map=v=>(STK>0&&ART_STICKER&&(v==='#3a2430'||v==='#3a2d36'||v===M_INK))?INK:v;
  Object.defineProperty(P,'fillStyle',{configurable:true,get(){ return fs.get.call(this); },set(v){ fs.set.call(this,map(v)); }});
  Object.defineProperty(P,'strokeStyle',{configurable:true,get(){ return ss.get.call(this); },set(v){ ss.set.call(this,map(v)); }}); })();
drawMonster=stk(drawMonster);
// 추격 괴물 등에서 쓰는 얼굴도 같은 그림체로
const _cuteFace=cuteFace;
cuteFace=function(x,y,s,mood,look){ if(!ART_STICKER) return _cuteFace.apply(this,arguments); eyes(x,y,26*s,mood==='angry'?'angry':mood==='happy'?'happy':mood==='sleep'?'sleep':mood==='shock'?'shock':'',look||0,0,false); };

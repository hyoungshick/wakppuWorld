// ════════ 속도감: 질주 발판과 바람 ════════
// 긴 내리막 앞마다 질주 발판을 놓아, 밟으면 단숨에 최고 속도로 달린다. 빠르게 달릴 때는 화면에 바람 줄기가 흐른다.
'use strict';
const DASH=[]; const SPD={t:0};
function dashPad(x,w){ const p={x,w:w||170,t:9}; DASH.push(p); return p; }
resetMech=(function(_r){ return function(){ _r(); DASH.length=0; SPD.t=0; }; })(resetMech);
function sndDash(){ if(!AC) return; const t=AC.currentTime; noise(t,0.4,'bandpass',1100,0.7,0.15); tone(t,0.3,'sine',300,980,0.13); bell(9,t+0.05,0.07); }
// 되돌아가는 중(왼쪽으로 구르거나 왼쪽을 누르는 중)이면 밀지 않는다. 전에는 방향을 가리지 않고 오른쪽으로 튕겨서, 지나친 친구에게 돌아갈 수 없었다
function dashBack(b){ return b.vx<-20||!!press&&press.wx<b.x-20&&b.vx<260; }
function stepDash(dt){ if(SPD.t>0) SPD.t-=dt; if(state!=='shell'&&state!=='flesh') return; const bs=state==='shell'?[ball]:drops;
  for(const p of DASH){ p.t+=dt; if(p.t<0.6) continue; let hit=false;
    for(const b of bs){ if(b.x<p.x||b.x>p.x+p.w||b.frz>0||b.stick||b.y<gY(b.x)-b.r-34||dashBack(b)) continue; b.vx=Math.min(1900,Math.max(b.vx+450,1300)); hit=true; sparkle(b.x,b.y,6); }
    if(hit){ p.t=0; SPD.t=1.3; sndDash(); } } }
function drawDash(x0,x1){ for(const p of DASH){ if(p.x+p.w<x0||p.x>x1) continue; const hot=p.t<0.6?1-p.t/0.6:0;
    ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.strokeStyle='rgba(255,226,138,'+(0.55+hot*0.4)+')'; ctx.lineWidth=9; ctx.beginPath(); for(let x=p.x;x<=p.x+p.w;x+=14) ctx.lineTo(x,gY(x)-3); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=2; ctx.beginPath(); for(let x=p.x;x<=p.x+p.w;x+=14) ctx.lineTo(x,gY(x)-6); ctx.stroke();
    const n=3, ph=(T*1.6)%1; for(let i=0;i<n;i++){ const k=(i+ph)/n, x=p.x+18+k*(p.w-36), y=gY(x)-30, a=Math.sin(k*Math.PI);
      ctx.strokeStyle='rgba(255,170,70,'+(0.25+0.7*a+hot*0.2)+')'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(x-9,y-12); ctx.lineTo(x+5,y); ctx.lineTo(x-9,y+12); ctx.stroke();
      ctx.strokeStyle='rgba(255,250,225,'+(0.3+0.6*a)+')'; ctx.lineWidth=2; ctx.stroke(); }
    ctx.restore(); } }
// 바람 줄기: 빠를수록 짙어진다
function drawWind(){ if(titleOn||stage.cleared||(typeof BOOK!=='undefined'&&BOOK.on)||(state!=='shell'&&state!=='flesh')) return; const f=focus(), sp=Math.abs(f.vx||0);
  const a=Math.max(clamp((sp-950)/650,0,1)*0.75,clamp(SPD.t/1.3,0,1)); if(a<0.03) return; const dir=(f.vx||1)>=0?1:-1;
  ctx.save(); ctx.lineCap='round'; for(let i=0;i<16;i++){ const h1=hsh(i*3.7+1), h2=hsh(i*9.1+2), len=70+h2*170, v=900+h1*1100, y=H*(0.06+0.9*hsh(i*5.3+4)), u=((T*v+h2*3000)%(W+len*2));
    const x=dir>0?W+len-u:-len+u; ctx.strokeStyle='rgba(255,255,255,'+(a*(0.16+0.3*h1))+')'; ctx.lineWidth=1.5+h2*2; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+dir*len,y); ctx.stroke(); }
  ctx.restore(); }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepDash(dt); }; }
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ drawDash(x0,x1); _mf(x0,x1); }; }
{ const _ms=drawMechScreen; drawMechScreen=function(){ drawWind(); _ms(); }; }

// 손으로 짠 길에도: 긴 내리막이 시작되는 평지마다 발판을 놓는다. 벽, 틈, 기믹 구역, 낭떠러지 앞은 피한다
function autoDash(L){ if(!L||L.boss||!LV||(LV.id==='play'||LV.id==='tut')) return; const far=x=>DASH.every(p=>Math.abs(p.x-x)>2400);
  for(let x=700;x<LEN-1800;x+=56){ const y=gB(x); if(gB(x+700)-y<105||Math.abs(y-gB(x-170))>26||!far(x-170)) continue; const cx=x-170;
    let ok=true; for(let dx=0;dx<=1300;dx+=70) if(gB(cx+dx)-y>330||y-gB(cx+dx)>60){ ok=false; break; }
    if(ok) for(const r of rocks) if(r.x+r.w>cx-40&&r.x<cx+1100&&r.h<1400){ ok=false; break; }
    if(ok) for(const z of MECH.zones) if(z.x1>cx-80&&z.x0<cx+1100){ ok=false; break; }
    if(!ok) continue;
    // 발판 위에 왁스, 적, 샘, 왁스 덩이가 겹치면 조금씩 뒤로 물려 빈 평지를 찾는다
    const busy=c=>{ const a=c-60, b=c+230; for(const o of waxes) if(o.alive&&!o.float&&o.x>a&&o.x<b) return true; for(const s of returnSpots()) if(s.x>a-60&&s.x<b+40) return true;
      for(const o of (typeof FOES!=='undefined'?FOES:[])) if(o.x>a-40&&o.x<b+40) return true; for(const o of WG.lumps) if(o.x>a&&o.x<b) return true; for(const o of friends) if(o.x>a&&o.x<b) return true; return false; };
    let at=null; for(let back=0;back<=660;back+=110){ const c=cx-back; if(c<(LV.start||0)+320||Math.abs(gB(c)-gB(c+170))>30||gB(c+back+700)-gB(c)<90) break; if(!busy(c)){ at=c; break; } }
    if(at!=null&&(LV.M.nodash||[]).some(q=>at>q[0]&&at<q[1])) at=null;   /* 밟고 튀는 장면에서는 저절로 놓인 빠른 길이 뜀을 밀어 올려 머리 위를 지나치게 한다 */
    if(at!=null){ dashPad(at); x+=2400; } } }
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); try{ autoDash(LEVELS[id]); }catch(_){ } }; }

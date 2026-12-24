// ════════ 깨는 맛: 이어서 깰수록 더 크고 높게 바삭거리고, 끝나면 모은 만큼 돌려받는다 ════════
// 1) 바삭 사다리: 연속 격파마다 깨지는 소리가 한 음씩 올라가고 아래에 묵직한 소리가 깔린다. 다섯 번마다 화음과 큰 고리가 터진다
// 2) 톡톡톡: 껍질에 금이 번지는 동안 더 톡톡 치면 칠 때마다 높은 소리가 나고, 세 번이면 '와자작!' 더 넓게 터진다
// 3) 연속 상: 연속이 끝나는 순간, 다섯 번마다 말랑이 하나를 돌려준다(최대 넷)
'use strict';
Object.assign(I18N.ko,{crunchBig:'와자작!',crunchPay:n=>n+'연속 상!'}); Object.assign(I18N.en,{crunchBig:'CRUNCH!',crunchPay:n=>n+' combo bonus!'});
const JOY={last:0,top:0,t:-9,taps:0};
loadLevel=(function(_l){ return function(){ Object.assign(JOY,{last:0,top:0,t:-9,taps:0}); return _l.apply(this,arguments); }; })(loadLevel);
// 음계를 따라 오르는 비율(도레미솔라). 두 옥타브까지 오르고 그 위에서는 맴돈다
const LADDER=[1,1.122,1.26,1.498,1.682], ladder=n=>{ const i=Math.min(9,Math.max(0,n-1)); return LADDER[i%5]*(i>=5?2:1); };
function crunchLayer(n,big){ if(!AC||!hasS('fx_crack0')) return; const v=Math.min(1,0.45+n*0.05), k=ladder(n);
  fxPlay('fx_flake',3*v,0.8+0.25*k,0.012); fxPlay('fx_crack0',1.05*v,0.72+0.42*k,0.02); if(big||n%2===0) fxPlay('fx_thud',0.7*v,0.8);
  if(n>=3) for(let i=0;i<Math.min(5,2+(n>>2));i++) fxPlay('fx_flake',2*v*(1-i*0.13),0.9+0.3*k+Math.random()*0.2,0.05+i*0.034+Math.random()*0.012);
  if(n>=10) tuned('fx_glock',(n-10)%5+5,0,0.07,1); }
shatter=(function(_s){ return function(o,ix,iy,bvx,bvy,opt){ const c0=combo, r=_s.apply(this,arguments); if(opt&&opt.quiet||combo<=c0) return r; const n=combo; sndAt(o.x,()=>crunchLayer(n,o.type==='thick')); JOY.top=n; JOY.t=T;
  if(n%5===0){ if(AC){ const q=qt(), b=[0,2,4][(n/5-1)%3]; [b,b+2,b+4].forEach((d,i)=>tuned('fx_marimba',d+3,q+i*0.03,0.16)); } bursts.push({x:o.x,y:o.y,t:0,r:90+Math.min(n,25)*5,ring:true,gold:true}); sparkle(o.x,o.y,8+n/2); shake=Math.max(shake,5+Math.min(6,n/4)); vib([12,10,22]); } return r; }; })(shatter);
function joyPay(){ const n=JOY.top; JOY.top=0; const k=Math.min(4,Math.floor(n/5)); if(k<1||state!=='shell'||stage.cleared||titleOn||T-JOY.t>4) return; const f=ball;
  for(let i=0;i<k;i++) runLater(i*0.09,()=>{ if(state!=='shell') return; pickups.push({x:f.x+(i-(k-1)/2)*26,y:f.y-f.r-16,vx:f.vx*0.9+(i-(k-1)/2)*70,vy:-330,free:true,t:0,ph:i,alive:true}); if(AC) tuned('fx_glock',4+i*2,0,0.09,1); });
  bubble(tr('crunchPay',n),1.1); }
startSelfBurst=(function(_s){ return function(){ const was=!!ball.crumb, r=_s.apply(this,arguments); if(!was){ JOY.taps=0; return r; } JOY.taps++; const n=JOY.taps, b=ball;
  if(AC){ fxPlay('fx_crack0',0.6,[1,1.26,1.6][Math.min(2,n-1)]); fxPlay('fx_flake',1.4,1.2+n*0.12,0.02); tuned('fx_marimba',2+n*2,0,0.12); } for(let i=0;i<3+n;i++) flake(b.x+rnd(-1,1)*b.r*0.8,b.y-b.r*0.5,rnd(-190,190),-rnd(120,300),rnd(3,6)); JEL.v+=2.2; vib(8+n*5); if(n===3) setFace('proud',0.5); return r; }; })(startSelfBurst);
burstShell=(function(_b){ return function(byHit){ const big=!byHit&&JOY.taps>=3; JOY.taps=0; if(!big) return _b.apply(this,arguments); const k=SKIN.burst; SKIN.burst=k*1.25; try{ return _b.apply(this,arguments); } finally{ SKIN.burst=k; const f=focus(); bursts.push({x:f.x,y:f.y,t:0,r:230,ring:true,gold:true}); shake=Math.max(shake,9); if(AC){ fxPlay('fx_crack2',0.9,0.9); fxPlay('fx_burst',0.6,1.1,0.03); } bubble(tr('crunchBig'),0.9); } }; })(burstShell);
step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(JOY.last>=5&&combo===0) joyPay(); else if(combo===0) JOY.top=0; JOY.last=combo; return r; }; })(step);

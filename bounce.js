// ════════ 저스트 바운스: 착지하는 순간 떼면 더 세게 튄다 ════════
// 공중에서 땅을 누른 채 내려오다가, 닿는 순간 떼면 다음 발사가 강해진다.
//  완벽(닿은 뒤 0.12초 안): 떨어지던 힘을 거의 그대로 되돌려 튄다(꾹 오래 누른 발사보다 높게), 앞으로 1.15배. 좋음(0.28초 안): 앞으로 속도 유지(1.05배).
//  완벽 세 번 연속(실제 발사 기준): 착지한 자리에서 둥근 충격파가 둘레 왁스를 깨고, 박자에 맞춘 팡파르.
// 초보는 몰라도 진행에 지장이 없고, 숙련자는 기록 단축과 연쇄 파괴의 핵심 기술로 쓴다.
'use strict';
Object.assign(I18N.ko,{jbPerfect:'완벽한 착지!',jbGood:'좋은 착지',jbChain:'바운스 3연속!',jbHint:'내려올 때 땅을 누르고 있다가, 닿는 순간 떼 봐!'});
Object.assign(I18N.en,{jbPerfect:'Just bounce!',jbGood:'Good landing',jbChain:'Bounce x3!',jbHint:'Hold while falling, then let go the moment you land!'});
const JB={landT:-9,airVy:0,wasOn:true,pending:0,pendT:-9,streak:0,airT:0,used:true,early:null,starT:-9};
// 판정은 착지 한 번에 한 번만 한다(used). 보너스와 연출은 실제로 땅을 떠날 때 준다.
// 착지 0.08초 전에 미리 뗀 것도 완벽으로 받아 준다(입력 버퍼). 착지 뒤 0.28초 안에 떼지 않으면 연속이 끊긴다.
function jbLaunched(m){ const f=focus(); if(m.perfect){ JB.streak++; JB.starT=T; JUDGE.push({x:f.x,y:f.y-80,t:0,k:'jbPerfect'});
    if(AC){ const t=AC.currentTime; bell(7+Math.min(JB.streak,4),t,0.13); bell(11+Math.min(JB.streak,4),t+0.05,0.1); tone(t,0.1,'square',400,900,0.04); } vib(14); shake=Math.max(shake,4);
    for(let i=0;i<12;i++){ const a=i/12*TAU; parts.push({x:ball.x+Math.cos(a)*ball.r,y:ball.y+ball.r,vx:Math.cos(a)*300,vy:Math.sin(a)*120-80,life:0.45,max:0.45,col:i%2?'#ffd65a':'#fff',size:rnd(4,8),g:200,star:true}); }
    if(JB.streak>=3){ JB.streak=0; jbChain(f.x,f.y); } }
  else { JB.streak=0; JUDGE.push({x:f.x,y:f.y-80,t:0,k:'jbGood'}); if(AC) bell(5,AC.currentTime,0.09); } }
stepMech=(function(_s){ return function(dt){ _s(dt); if(!LV||state!=='shell'){ if(!JB.wasOn||JB.pending||JB.streak||!JB.used) resetBounce(); return; } const b=ball;
  if(!b.on){ JB.airT+=dt; JB.airVy=Math.max(JB.airVy,b.vy); }
  if(b.on&&!JB.wasOn){ if(JB.airT>0.35&&JB.airVy>380){ JB.landT=T; JB.landVy=JB.airVy; JB.used=false; if(press&&JB.airT>0.5) hintOnce('jb',tr('jbHint'));
      // 미리 뗀 입력: 착지 0.08초 전 안이면 지금 완벽 발사로 처리
      const early=JB.early;
      JB.early=null;
      // 방향과 세기를 보존한다. 충돌 때 적용한 perfect 보너스는 중복 적용하지 않는다.
      if(early&&T-early.t<=0.08&&!press&&!b.frz) doRelease({wx:b.x+early.off,depth:early.depth,buffered:true});
    }
    JB.airT=0; JB.airVy=0; }
  // 착지한 뒤 판정 시간 안에 떼지 않음: 연속 끊김
  if(!JB.used&&T-JB.landT>0.28){ JB.used=true; JB.streak=0; }
  // 판정 뒤 실제로 땅을 떠나는 순간 보너스와 연출(발사는 땅이 되튀며 몇 프레임에 걸쳐 일어나서, 떠날 때 곱한다)
  if(JB.pending){ if(T-JB.pendT>=0.6){ JB.pending=0; JB.streak=0; }
    else if(b.vy<-200&&!b.on&&gY(b.x)-(b.y+b.r)>14){ const m=JB.pending; JB.pending=0; b.vy*=m.up; b.vx*=m.fw; if(m.perfect){ b.vy=Math.min(b.vy,-Math.min(1900,Math.max(1500,(JB.landVy||0)*1.05))); b.launchT=Math.max(b.launchT||0,0.8); } jbLaunched(m); } }
  JB.wasOn=b.on; }; })(stepMech);
doRelease=(function(_dr){ return function(p){ const wasShell=state==='shell', dtl=T-JB.landT, air=wasShell&&!ball.on; const dn=_dr(p);
  if(!wasShell||dn<0.25) return dn;
  if(air&&JB.airT>0.3){
    const off=p.wx-ball.x;
    JB.early=(!REL.fired&&ball.vy>0&&!ball.frz&&Math.abs(off)<330)?{t:T,off,depth:p.depth}:null;
    return dn;
  }
  if(JB.used) return dn;
  JB.used=true;
  if(!REL.fired){ JB.streak=0; return dn; }
  if(dtl<0.12){ JB.pending={up:1.25,fw:1.15,perfect:true}; JB.pendT=T; }
  else if(dtl<0.28){ JB.pending={up:1,fw:1.05,perfect:false}; JB.pendT=T; }
  else JB.streak=0;
  return dn; }; })(doRelease);
// 연속 표시: 몸 둘레에 작은 별 세 개, 채운 만큼 노랗게
function jbStars(){ if(state!=='shell'||!JB.streak) return; const b=ball, R=b.r+22;
  for(let i=0;i<3;i++){ const a=-Math.PI/2+(i-1)*0.55, x=b.x+Math.cos(a)*R, y=b.y+Math.sin(a)*R-4, on=i<JB.streak, pop=on&&i===JB.streak-1?Math.max(0,1-(T-JB.starT)*4):0, s=(on?7:5)*(1+pop*0.6);
    ctx.save(); ctx.translate(x,y); ctx.rotate(T*1.5); ctx.fillStyle=on?'#ffd65a':'rgba(255,255,255,.45)'; ctx.strokeStyle='rgba(91,74,68,.8)'; ctx.lineWidth=1.6; ctx.beginPath();
    for(let k=0;k<10;k++){ const rr=k%2?s*0.45:s, aa=k/10*TAU; ctx.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
drawBall=(function(_d){ return function(){ const r=_d.apply(this,arguments); try{ jbStars(); }catch(e){} return r; }; })(drawBall);
// 세 번 연속: 둥근 충격파
function jbChain(x,y){ const R=260; bursts.push({x,y,t:0,r:R,ring:true,gold:true}); shake=Math.max(shake,12); stop(0.06); vib([20,30,40]); let n=0;
  for(const o of waxes){ if(!o.alive||o.boss||o.type==='plate'||o.type==='cage'&&o.hidden&&false) continue; const d=Math.hypot(o.x-x,o.y-y), half=o.round?o.r:Math.max(o.w||0,o.h||0)/2; if(d>R+half) continue; o.hp-=2; n++; if(o.hp<=0) shatter(o,o.x,o.y,(o.x-x)/d*300,-260,{quiet:n>2}); else crackStage(o,o.x,o.y); }
  JUDGE.push({x,y:y-130,t:0,k:'jbChain'});
  if(AC){ const t=AC.currentTime, bp=beatNow(), w=(Math.ceil(bp*2)-bp*2)*BEAT/2; [0,4,7,12].forEach((n2,i)=>{ bell(n2+2,t+w+i*BEAT/4,0.14); }); noise(t,0.2,'lowpass',300,0.7,0.25); } }
function resetBounce(){
  Object.assign(JB,{landT:-9,airVy:0,wasOn:true,pending:0,streak:0,airT:0,used:true,early:null,starT:-9});
}
resetMech=(function(_r){ return function(){ _r(); resetBounce(); }; })(resetMech);

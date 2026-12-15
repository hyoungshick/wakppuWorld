// ════════ 저스트 바운스: 착지하는 순간 떼면 더 세게 튄다 ════════
// 공중에서 땅을 누른 채 내려오다가, 닿는 순간 떼면 다음 발사가 강해진다.
//  완벽(닿은 뒤 0.12초 안): 떨어지던 힘을 거의 그대로 되돌려 튄다(꾹 오래 누른 발사보다 높게), 앞으로 1.15배. 좋음(0.28초 안): 앞으로 속도 유지(1.05배).
//  완벽 세 번 연속: 착지한 자리에서 둥근 충격파가 둘레 왁스를 깨고, 박자에 맞춘 팡파르.
// 초보는 몰라도 진행에 지장이 없고, 숙련자는 기록 단축과 연쇄 파괴의 핵심 기술로 쓴다.
'use strict';
Object.assign(I18N.ko,{jbPerfect:'완벽한 착지!',jbGood:'좋은 착지',jbChain:'바운스 3연속!',jbHint:'내려올 때 땅을 누르고 있다가, 닿는 순간 떼 봐!'});
Object.assign(I18N.en,{jbPerfect:'Just bounce!',jbGood:'Good landing',jbChain:'Bounce x3!',jbHint:'Hold while falling, then let go the moment you land!'});
const JB={landT:-9,airVy:0,wasOn:true,pending:0,pendT:-9,streak:0,airT:0};
stepMech=(function(_s){ return function(dt){ _s(dt); if(!LV||state!=='shell'){ JB.wasOn=true; return; } const b=ball;
  if(!b.on){ JB.airT+=dt; JB.airVy=Math.max(JB.airVy,b.vy); }
  if(b.on&&!JB.wasOn){ if(JB.airT>0.35&&JB.airVy>380){ JB.landT=T; JB.landVy=JB.airVy; if(press&&JB.airT>0.5) hintOnce('jb',tr('jbHint')); } JB.airT=0; JB.airVy=0; }
  // 땅을 떠나는 순간 보너스를 준다(발사는 땅이 되튀며 몇 프레임에 걸쳐 일어나서, 떠날 때 곱한다)
  if(JB.pending&&T-JB.pendT<0.6&&b.vy<-200&&!b.on&&gY(b.x)-(b.y+b.r)>14){ const m=JB.pending; b.vy*=m.up; b.vx*=m.fw; if(m.perfect){ b.vy=Math.min(b.vy,-Math.min(1900,Math.max(1500,(JB.landVy||0)*1.05))); b.launchT=Math.max(b.launchT||0,0.8); } JB.pending=0;
    if(m.perfect){ for(let i=0;i<12;i++){ const a=i/12*TAU; parts.push({x:b.x+Math.cos(a)*b.r,y:b.y+b.r,vx:Math.cos(a)*300,vy:Math.sin(a)*120-80,life:0.45,max:0.45,col:i%2?'#ffd65a':'#fff',size:rnd(4,8),g:200,star:true}); } } }
  JB.wasOn=b.on; }; })(stepMech);
doRelease=(function(_dr){ return function(p){ const wasShell=state==='shell', dtl=T-JB.landT; const dn=_dr(p);
  if(!wasShell||dn<0.25||dtl<0||dtl>0.6){ if(dtl>0.6) JB.streak=0; return dn; }
  const f=focus();
  if(dtl<0.12){ JB.pending={up:1.25,fw:1.15,perfect:true}; JB.pendT=T; JB.streak++; JUDGE.push({x:f.x,y:f.y-80,t:0,k:'jbPerfect'});
    if(AC){ const t=AC.currentTime; bell(7+Math.min(JB.streak,4),t,0.13); bell(11+Math.min(JB.streak,4),t+0.05,0.1); tone(t,0.1,'square',400,900,0.04); } vib(14); shake=Math.max(shake,4);
    if(JB.streak%3===0) jbChain(f.x,f.y); }
  else if(dtl<0.28){ JB.pending={up:1,fw:1.05,perfect:false}; JB.pendT=T; JUDGE.push({x:f.x,y:f.y-80,t:0,k:'jbGood'}); if(AC) bell(5,AC.currentTime,0.09); }
  else JB.streak=0;
  return dn; }; })(doRelease);
// 세 번 연속: 둥근 충격파
function jbChain(x,y){ const R=260; bursts.push({x,y,t:0,r:R,ring:true,gold:true}); shake=Math.max(shake,12); stop(0.06); vib([20,30,40]); let n=0;
  for(const o of waxes){ if(!o.alive||o.boss||o.type==='plate'||o.type==='cage'&&o.hidden&&false) continue; const d=Math.hypot(o.x-x,o.y-y), half=o.round?o.r:Math.max(o.w||0,o.h||0)/2; if(d>R+half) continue; o.hp-=2; n++; if(o.hp<=0) shatter(o,o.x,o.y,(o.x-x)/d*300,-260,{quiet:n>2}); else crackStage(o,o.x,o.y); }
  JUDGE.push({x,y:y-130,t:0,k:'jbChain'});
  if(AC){ const t=AC.currentTime, bp=beatNow(), w=(Math.ceil(bp*2)-bp*2)*BEAT/2; [0,4,7,12].forEach((n2,i)=>{ bell(n2+2,t+w+i*BEAT/4,0.14); }); noise(t,0.2,'lowpass',300,0.7,0.25); } }
resetMech=(function(_r){ return function(){ _r(); Object.assign(JB,{landT:-9,airVy:0,wasOn:true,pending:0,streak:0,airT:0}); }; })(resetMech);

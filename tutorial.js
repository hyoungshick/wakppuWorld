// ════════ 1-1에서 해 보며 배우기 ════════
// 굴러서는 못 넘는 벽 앞에서 '누르기, 떼기'를 반드시 한 번씩 해 보게 한다. 실패해도 그 자리에서 다시 하면 된다.
'use strict';
Object.assign(I18N.en,{tSkill:'Tap here to use your skill!'});
Object.assign(I18N.ko,{tSkill:'여기를 눌러 스킬을 써 봐!'});
LEVELS.s11.build=(function(_b){ return function(){ _b();
  // 첫 벽: 굴러서는 못 넘는다. 벽 앞을 꾹 눌렀다 떼면 뛰어넘는다
  // 턱은 낮게: 살짝만 눌렀다 떼어도 넘는다
  wall(3240,Math.min(gY(3240),gY(3284))-78,378,44,{teach:1});
  // 두 번째 턱은 조금 더 높다. 깊게 누를수록 높이 뜬다
  wall(3860,Math.min(gY(3860),gY(3904))-104,404,44,{teach:2});
  arc(3180,3340,3,140,40); arc(3800,3960,3,170,40); }; })(LEVELS.s11.build);
{ const L=LEVELS.s11; L.lift=[2330,4000]; (L.marks=L.marks||[]).push([3000,'wall']); }
// 벽 앞에서는 손가락 힌트가 사라지지 않게: 실제로 벽을 넘을 때까지 보여 준다
drawHint=(function(_dh){ return function(){ if(LV&&LV.id==='s11'&&state==='shell'&&!titleOn&&!stage.cleared&&!press){ const f=focus();
      for(const k of rocks){ if(!k.teach||k.passed) continue; if(f.x>k.x+k.w){ k.passed=true; if(!stats.launched) stats.launched=true; sparkle(f.x,f.y,8); continue; }
        if(f.x>k.x-420&&f.x<k.x){ const s=w2s(Math.min(k.x-60,f.x+110),gY(Math.min(k.x-60,f.x+110))+70); const t=(T*0.8)%1, down=t<0.65, lift=t>=0.65?(t-0.65)/0.35:0;
          ctx.save(); ctx.translate(s[0],s[1]-lift*26); const kk=down?0.9:1.08; ctx.fillStyle='rgba(255,255,255,'+(down?0.6:0.35)*(1-lift)+')'; ctx.strokeStyle='rgba(120,108,94,'+0.5*(1-lift)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,20*kk,0,TAU); ctx.fill(); ctx.stroke();
          if(lift>0){ ctx.beginPath(); ctx.moveTo(0,-30); ctx.lineTo(0,-52); ctx.moveTo(-7,-45); ctx.lineTo(0,-52); ctx.lineTo(7,-45); ctx.stroke(); } ctx.restore(); return; } } }
    return _dh(); }; })(drawHint);
// 스킬 버튼을 처음 쓸 수 있게 되면 한 번 짚어 준다
{ let tip=null; function skillTip(){ /* 놀고 있을 때만 보여 주고, 결과나 멈춤 화면으로 넘어가면 바로 치운다 */ const away=titleOn||paused||stage.cleared||uiEl.hidden||(state!=='shell'&&state!=='flesh'); if(tip&&away){ tip.remove(); tip=null; } if(away||PROG.seen.skillTip||!SK.ready||SK.g<1||skEl.hidden) return; PROG.seen.skillTip=1; saveProg(); tip=document.createElement('div'); tip.textContent=tr('tSkill');
    Object.assign(tip.style,{position:'fixed',right:'calc(100px + env(safe-area-inset-right))',bottom:'calc(34px + env(safe-area-inset-bottom))',background:'#fffdf8',border:'2px solid '+SKIN.ring,borderRadius:'14px',padding:'7px 12px',font:'800 13px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif',color:'#5d4f66',zIndex:3,boxShadow:'0 4px 0 rgba(80,60,90,.12)',pointerEvents:'none',transition:'opacity .4s'});
    document.body.appendChild(tip); const mine=tip; setTimeout(()=>{ mine.style.opacity=0; setTimeout(()=>{ mine.remove(); if(tip===mine) tip=null; },500); },4200); }
  (function loop(){ try{ skillTip(); }catch(_){ } requestAnimationFrame(loop); })(); }

// 낮은 턱 도움: 앞에 넘을 만한 턱이 있으면, 누른 깊이가 조금 모자라도 턱 위까지는 올려 준다 (땅의 턱에 주던 도움을 돌 턱에도 준다)
ledgeAssist=(function(_la){ return function(b,px,k,dn){ k=_la(b,px,k,dn); if(dn<0.25||k[1]===0) return k;
    // 파인 자리 한가운데에 앉아 있으면 방향이 애매하다: 그럴 때는 앞(오른쪽)의 턱을 넘는 쪽으로 본다
    const dir=Math.abs(px-b.x)>80?Math.sign(px-b.x):1; let W0=null, D=1e9;
    for(const r of rocks){ if(r.low||r.gate||r.bgate||r.key||r.candle||r.pan||r.bridge||r.ledge||r.h>1400||MECH.sticky.includes(r)) continue;
      const dx=dir>0?r.x-b.x:b.x-(r.x+r.w); if(dx<-r.w||dx>280||dx>=D) continue; const hg=gB(dir>0?r.x-12:r.x+r.w+12)-r.y; if(hg<34||hg>150) continue; W0=r; D=dx; }
    if(!W0) return k; const km=Math.max(0.4,typeof kickMul==='function'?kickMul(b):1), rise=Math.max(40,b.y-W0.y)+b.r*1.6+30, need=Math.sqrt(2*G*rise)*1.25, tA=need/G;   // 파인 땅을 빠져나오며 잃는 만큼 더 준다
    const vx=Math.max(220,(Math.max(0,D)+W0.w*0.5)/tA-dir*b.vx);
    b.hopW={k:W0,dir,t:1.1};
    return [dir*vx/km,Math.min(k[1],-need/km)]; }; })(ledgeAssist);
// 턱을 넘는 동안에는 옆면에 부딪혀도 뒤로 튕기지 않고 타고 올라 넘어간다
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); const bs=state==='shell'?[ball]:state==='flesh'?drops:[];
    for(const b of bs){ const h=b.hopW; if(!h) continue; h.t-=dt; const past=h.dir>0?b.x>h.k.x+h.k.w+b.r:b.x<h.k.x-b.r; if(h.t<=0||past||(b.vy>0&&b.y>h.k.y+b.r)){ b.hopW=null; continue; }
      if(h.dir*b.vx<240) b.vx=h.dir*260; } }; }

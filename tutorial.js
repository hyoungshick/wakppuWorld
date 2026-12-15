// ════════ 1-1에서 해 보며 배우기 ════════
// 굴러서는 못 넘는 벽 앞에서 '누르기, 떼기'를 반드시 한 번씩 해 보게 한다. 실패해도 그 자리에서 다시 하면 된다.
'use strict';
Object.assign(I18N.en,{tSkill:'Tap here to use your skill!'});
Object.assign(I18N.ko,{tSkill:'여기를 눌러 스킬을 써 보세요!'});
LEVELS.s11.build=(function(_b){ return function(){ _b();
  // 첫 벽: 굴러서는 못 넘는다. 벽 앞을 꾹 눌렀다 떼면 뛰어넘는다
  wall(3240,Math.min(gY(3240),gY(3284))-165,465,44,{teach:1});
  // 두 번째 벽은 조금 더 높다. 깊게 누를수록 높이 뜬다
  wall(3860,Math.min(gY(3860),gY(3904))-185,485,44,{teach:2});
  arc(3180,3340,3,230,40); arc(3800,3960,3,250,40); }; })(LEVELS.s11.build);
{ const L=LEVELS.s11; L.lift=[2330,4000]; L.story.wall={en:['The road was blocked by a wall too high to roll over. Press the ground in front, then let go!'],ko:['굴러서는 못 넘는 벽이 길을 막고 있었습니다. 앞의 땅을 꾹 눌렀다가 떼어 보세요!']};
  (L.marks=L.marks||[]).push([3000,'wall']); }
// 벽 앞에서는 손가락 힌트가 사라지지 않게: 실제로 벽을 넘을 때까지 보여 준다
drawHint=(function(_dh){ return function(){ if(LV&&LV.id==='s11'&&state==='shell'&&!titleOn&&!stage.cleared&&!press){ const f=focus();
      for(const k of rocks){ if(!k.teach||k.passed) continue; if(f.x>k.x+k.w){ k.passed=true; if(!stats.launched) stats.launched=true; sparkle(f.x,f.y,8); continue; }
        if(f.x>k.x-420&&f.x<k.x){ const s=w2s(Math.min(k.x-60,f.x+110),gY(Math.min(k.x-60,f.x+110))+70); const t=(T*0.8)%1, down=t<0.65, lift=t>=0.65?(t-0.65)/0.35:0;
          ctx.save(); ctx.translate(s[0],s[1]-lift*26); const kk=down?0.9:1.08; ctx.fillStyle='rgba(255,255,255,'+(down?0.6:0.35)*(1-lift)+')'; ctx.strokeStyle='rgba(120,108,94,'+0.5*(1-lift)+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,0,20*kk,0,TAU); ctx.fill(); ctx.stroke();
          if(lift>0){ ctx.beginPath(); ctx.moveTo(0,-30); ctx.lineTo(0,-52); ctx.moveTo(-7,-45); ctx.lineTo(0,-52); ctx.lineTo(7,-45); ctx.stroke(); } ctx.restore(); return; } } }
    return _dh(); }; })(drawHint);
// 스킬 버튼을 처음 쓸 수 있게 되면 한 번 짚어 준다
{ let tip=null; function skillTip(){ if(PROG.seen.skillTip||!SK.ready||SK.g<1||skEl.hidden) return; PROG.seen.skillTip=1; saveProg(); tip=document.createElement('div'); tip.textContent=tr('tSkill');
    Object.assign(tip.style,{position:'fixed',right:'calc(100px + env(safe-area-inset-right))',bottom:'calc(34px + env(safe-area-inset-bottom))',background:'#fffdf8',border:'2px solid '+SKIN.ring,borderRadius:'14px',padding:'7px 12px',font:'800 13px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif',color:'#5d4f66',zIndex:3,boxShadow:'0 4px 0 rgba(80,60,90,.12)',pointerEvents:'none',transition:'opacity .4s'});
    document.body.appendChild(tip); setTimeout(()=>{ tip.style.opacity=0; setTimeout(()=>tip.remove(),500); },4200); }
  (function loop(){ try{ skillTip(); }catch(_){ } requestAnimationFrame(loop); })(); }

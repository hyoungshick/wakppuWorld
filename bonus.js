// ════════ 보너스 판: 한 월드의 도장 12개를 모두 모으면 열린다 ════════
// 몬스터 없이 60초 동안 질주 발판, 부스트 고리, 반짝 조각, ? 상자로 가득한 내리막을 달린다. 모은 조각 수가 기록으로 남는다.
'use strict';
worldOf=(function(_w){ return function(id){ const m=/^x(\d)$/.exec(id||''); return m?+m[1]:_w(id); }; })(worldOf);
const BONUS_NAME={1:{en:'Bonus: Candy Slide',ko:'보너스: 사탕 미끄럼틀'},2:{en:'Bonus: Swamp Splash',ko:'보너스: 늪 물놀이'},3:{en:'Bonus: Marble Rush',ko:'보너스: 구슬 질주'},4:{en:'Bonus: Bouncy Woods Run',ko:'보너스: 통통 숲 달리기'},5:{en:'Bonus: Keyboard Highway',ko:'보너스: 건반 고속도로'}};
Object.assign(I18N.en,{bxLock:n=>'Bonus stage: collect all 12 stamps ('+n+'/12)',bxOpen:'Bonus stage is open!',bxTime:'Time',bxGot:n=>'Bonus: '+n+' shards',bxBest:n=>'Best '+n,bxStart:'Shards collected!'});
Object.assign(I18N.ko,{bxLock:n=>'도장 12개를 모두 모으면 보너스 판이 열려 ('+n+'/12)',bxOpen:'보너스 판이 열렸어!',bxTime:'남은 시간',bxGot:n=>'반짝 조각 '+n+'개!',bxBest:n=>'최고 '+n+'개',bxStart:'반짝 조각을 최대한 모아!'});
for(let w=1;w<=5;w++){ const id='x'+w;
  defStage(id,BONUS_NAME[w],{start:420,lift:[0,0],tap:null,respawn:false,bonus:true,
    terrain(){ const t=TB(480); t.flat(800).mark('go'); for(let i=0;i<7;i++){ t.mark('d'+i).down(1000+i*60,130+i*8).flat(220).mark('u'+i).up(320,70).flat(260); } t.mark('end').flat(1100); return t; },
    build(M){ spring(300); GL(420,760,4);
      for(let i=0;i<7;i++){ const d=M['d'+i], u=M['u'+i]; dashPad(d+40,180); GA(d+300,d+900,8,70,50);
        for(let k=0;k<3;k++){ const x=u+380+k*150; RINGS.push({x,y:gY(x)-100-Math.sin(k/2*Math.PI)*80,t:0,hit:0}); }
        GA(u+120,u+600,6,220,110); if(i%2===1) itemBox(u+700,190); if(i%3===2) for(let k=0;k<4;k++) orb(d+500+k*120,120,26,{loot:2}); } } });
}
// 시간과 모은 수
const BX={on:false,t:0,got:0,n0:0};
{ const el=document.createElement('div'); el.id='bxclock'; el.style.cssText='position:fixed;right:calc(12px + env(safe-area-inset-right));top:calc(62px + env(safe-area-inset-top));z-index:3;pointer-events:none;font:900 13px/1 system-ui,sans-serif;color:#5d4a40;background:#fffaf2;border:2px solid rgba(93,74,64,.16);border-radius:999px;padding:6px 12px;box-shadow:0 3px 0 rgba(93,74,64,.10);display:none;font-variant-numeric:tabular-nums'; document.body.appendChild(el); BX.el=el; }
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); BX.on=!!(LEVELS[id]&&LEVELS[id].bonus); BX.t=60; BX.got=0; BX.el.style.display='none'; if(BX.on){
    const run=RUN;
    setTimeout(()=>{ if(run===RUN&&!titleOn&&!stage.cleared) showNote(tr('bxStart'),2200); },600);
  } }; }
{ const _sp=stepPickups; stepPickups=function(dt){ if(BX.on&&stage.cleared) return; let n0=0; if(BX.on) for(const p of pickups) if(p.alive) n0++; _sp(dt); if(BX.on){ let n1=0; for(const p of pickups) if(p.alive) n1++; if(n1<n0) BX.got+=n0-n1; } }; }
step=(function(_s){ return function(dt){ _s(dt); if(!BX.on||titleOn||stage.cleared||state==='trapped') return; BX.t-=dt; if(tickSeconds(BX.t)<=0){ BX.t=0; clearStage(); } }; })(step);
drawMechScreen=(function(_d){ return function(){ _d(); const show=BX.on&&!titleOn&&!uiEl.hidden; BX.el.style.display=show?'block':'none'; if(!show) return; const s=Math.ceil(tickSeconds(BX.t));
  BX.el.textContent='⏱ '+s+'  ✦ '+BX.got; BX.el.style.color=s<=10?'#e0605a':'#5d4a40'; }; })(drawMechScreen);
clearStage=(function(_c){ return function(){ if(BX.on&&!stage.cleared){ const w=LV.world, run=RUN, got=BX.got;
      const best=Math.max(PROG.bonus[w]||0,got); PROG.bonus[w]=best; saveProg();
      setTimeout(()=>{ if(run===RUN&&!titleOn) showNote(tr('bxGot',got)+'  '+tr('bxBest',best),3200); },700); } return _c.apply(this,arguments); }; })(clearStage);
// 결과 화면의 '다음'은 지도로
{ const _sr=showResult; showResult=function(){ const r=_sr.apply(this,arguments); if(LV&&LV.bonus){ const nb=document.getElementById('bNext'); if(nb) nb.style.display='none'; } return r; }; }
// 지도: 월드 아래에 보너스 판 단추(잠김이면 도장 수, 열리면 바로 시작)
renderMap=(function(_r){ return function(w){ const out=_r.apply(this,arguments); const map=document.getElementById('map'); if(!map) return out; let b=document.getElementById('mBonus'); if(!b){ b=document.createElement('button'); b.id='mBonus'; map.appendChild(b);
      const css=document.createElement('style'); css.textContent='#mBonus{position:absolute;right:calc(14px + env(safe-area-inset-right));top:calc(62px + env(safe-area-inset-top));max-width:calc(50vw - 14px - env(safe-area-inset-right));box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:2px solid rgba(93,74,64,.16);border-radius:999px;padding:7px 16px;background:#fffaf2;color:#8a7a6a;font:800 12px/1 system-ui,sans-serif;box-shadow:0 3px 0 rgba(93,74,64,.10);z-index:3}#mBonus.on{background:linear-gradient(#ffe27a,#ffbf4a);color:#6a4320;border-color:#e8a53a;animation:bxPulse 1.4s ease-in-out infinite}@keyframes bxPulse{50%{transform:scale(1.06)}}'; document.head.appendChild(css); }
    const cw=+(document.querySelector('#map .wt.on')||{}).dataset?.w||MAPW||1, n=worldStamps(cw), open=n>=12||UNLOCK_ALL, best=(PROG.bonus||{})[cw];
    b.className=open?'on':''; b.textContent=open?'★ '+nm(BONUS_NAME[cw])+(best?'  ('+tr('bxBest',best)+')':''):'☆ '+tr('bxLock',n);
    b.onclick=()=>{ if(!open){ sndTock&&sndTock(1); return; } audioInit(); document.getElementById('map').hidden=true; startLevel('x'+cw); }; return out; }; })(renderMap);
// 도장이 12개가 되는 순간 알려 준다
{ const _cs=clearStage; clearStage=function(){ const w=LV&&LV.world, run=RUN, before=w?worldStamps(w):0;
    const r=_cs.apply(this,arguments);
    if(w&&!LV.bonus&&before<12&&worldStamps(w)>=12){
      setTimeout(()=>{ if(run===RUN&&!titleOn) showNote('★ '+tr('bxOpen'),3200); },1600);
    }
    return r; }; }
// 목표 카드: 보너스 판은 출구, 시간, 모은 수만
Object.assign(I18N.en,{bxGoal1:'Grab as many shards as you can',bxGoal2:'60 seconds'}); Object.assign(I18N.ko,{bxGoal1:'반짝 조각 최대한 모으기',bxGoal2:'60초 안에'});
goalsHTML=(function(_g){ return function(id,live){ if(!(LEVELS[id]&&LEVELS[id].bonus)) return _g(id,live); const best=(PROG.bonus||{})[LEVELS[id].world]||0;
  return [[GI.exit,tr('gExit'),''],[GI.chal,tr('bxGoal1'),best?tr('bxBest',best):''],[GI.hid,tr('bxGoal2'),'']].map(r=>'<div class="gr"><i>'+r[0]+'</i><span>'+r[1]+'</span><b>'+r[2]+'</b></div>').join(''); }; })(goalsHTML);
stageTitle=(function(_t){ return function(id){ return LEVELS[id]&&LEVELS[id].bonus?nm(LEVELS[id].name):_t(id); }; })(stageTitle);

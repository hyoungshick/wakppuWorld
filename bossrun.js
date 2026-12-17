// ════════ 보스 앞 질주 구간 ════════
// 보스전은 보스만 바로 나오지 않는다. 그 월드의 지형을 끝까지 달려 성문에 닿으면 'BOSS!'와 함께 보스 무대로 넘어간다.
// 보스 무대에 한 번 닿으면, 지도로 나가기 전까지 다시 하기는 보스 무대에서 시작한다(체크포인트).
'use strict';
const BOSSRUN={};
for(let w=1;w<=5;w++){ const bid='b'+w, rid=bid+'r'; EXT_W=w; EXT_ID=rid;
  const tb=TB(560); tb.flat(900); extTB(tb,3000); tb.flat(500).up(260,70).flat(1000);
  const M=tb.M; LEVELS[rid]=Object.assign({world:w,name:BOSSNAME[bid],len:Math.ceil(tb.x+800),cps:cpsOf(tb,800),start:420,exit:Math.round(tb.x-520),respawn:false,burst:true,lift:[0,0],tap:null,music:MUSIC[w],M,run:bid,
    build:()=>{ fillExt(M,w); }}); }
startLevel=(function(_s){ return function(id){ if(LEVELS[id+'r']&&!BOSSRUN[id]&&!window.__qaDirectBoss) return _s(id+'r'); return _s(id); }; })(startLevel);
openMap=(function(_o){ return function(w){ for(const k in BOSSRUN) delete BOSSRUN[k]; return _o(w); }; })(openMap);
placeHidden=(function(_p){ return function(L){ if(L&&L.run) return; return _p(L); }; })(placeHidden);
{ const st=document.createElement('style'); st.textContent=`#bossban{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:7}
#bossban b{font:900 clamp(56px,20vh,140px)/1 system-ui,-apple-system,sans-serif;color:#fff2c2;-webkit-text-stroke:10px #7a2e3e;paint-order:stroke fill;letter-spacing:.06em;animation:bossban 1.4s cubic-bezier(.2,1.4,.4,1) both}
@keyframes bossban{0%{transform:scale(2.4) rotate(-8deg);opacity:0}25%{transform:scale(1) rotate(-4deg);opacity:1}80%{transform:scale(1.05) rotate(-4deg);opacity:1}100%{transform:scale(.9) rotate(-4deg);opacity:0}}`; document.head.appendChild(st); }
clearStage=(function(_c){ return function(){ if(LV&&LV.run){ if(stage.cleared) return; stage.cleared=true; const bid=LV.run, run=RUN; BOSSRUN[bid]=true;
    cancelPress();
    const el=document.createElement('div'); el.id='bossban'; el.innerHTML='<b>BOSS!</b>'; document.body.appendChild(el); setTimeout(()=>el.remove(),1500);
    shake=Math.max(shake,10); vib([30,40,60]); if(AC){ const q=AC.currentTime; tone(q,0.5,'sawtooth',110,55,0.12); tone(q+0.12,0.5,'square',165,82,0.08); }
    setTimeout(()=>{
      if(RUN!==run||titleOn||!stage.cleared||!LV||LV.id!==bid+'r') return;
      startLevel(bid);
      // 성문 통과 후 배너가 떠 있는 동안에는 이전 판이 끝나 있어 자동 일시정지가 적용되지 않는다.
      if(document.hidden||!document.hasFocus()) setPause(true);
    },1300); return; } return _c.apply(this,arguments); }; })(clearStage);

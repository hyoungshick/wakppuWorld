// ════════ 월드별 난이도 조정: 3월드가 2월드보다 쉽던 것을 2월드와 4월드 사이로 올린다 ════════
// 검증(사람 모델 자동 플레이)에서 3월드는 한 판 40초 남짓, 맞는 횟수 0.1회로 2월드(100초, 3회)보다 훨씬 쉬웠다.
const WTUNE={3:{pool:['roller','spiky','bomber','cannon','thrower'],extraFoe:1.3,springEvery:6,mixTwice:true}};
for(const [w,t] of Object.entries(WTUNE)){ if(t.pool){ MPOOL[w]=t.pool; WFOES[w]=t.pool.slice(); } }
// 섞기 구간: 샘 간격을 6조각으로 늘리고, 조각마다 몬스터를 하나 더, 열에 셋은 둘 더 세운다
fillExt=(function(_f){ return function(M,w){ const t=WTUNE[w]; if(!t) return _f(M,w);
  const R=rngOf('fill'+w+(M.ext?M.ext.length:0)); for(const [x0] of (M.ext||[])) spring(x0+40);
  let n=0; for(const p of (M.pieces||[])){ if(n>0&&n%t.springEvery===0&&p.k!=='tunnel'&&p.k!=='mine'&&p.k!=='pit') spring(p.x0+60); PIECES[p.k].fill(p,w,R); n++;
    if(n>1&&R()<0.45+0.08*w) foeOf(w,p.x1+70,R);
    for(let e=0;e<2;e++) if(n>1&&R()<t.extraFoe-e&&!/tunnel|mine|pit/.test(p.k)){ const x=p.x0+(p.x1-p.x0)*(e?0.7+0.15*R():0.25+0.25*R());
      // 낮은 틈(말랑이로만 지나는 곳) 둘레에는 세우지 않는다: 껍질 없이 지나는 자리에 몬스터가 있으면 빠져나갈 수 없다
      if(!returnSpots().some(s=>Math.abs(s.x-x)<220)&&!waxes.some(o=>o.alive&&!o.float&&Math.abs(o.x-x)<140)&&!rocks.some(k=>k.low&&Math.abs(k.x-x)<500)&&!waxes.some(o=>o.alive&&(o.hard||o.type==='thick')&&x-o.x>0&&x-o.x<450)) foeOf(w,x,R); } } }; })(fillExt);
// 손으로 만든 앞부분의 병사도 더 많이 몬스터로 바꾼다
mixFoes=(function(_m){ return function(w,id){ _m(w,id); const t=WTUNE[w]; if(t&&t.mixTwice) _m(w,id+'+'); }; })(mixFoes);

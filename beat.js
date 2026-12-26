// ════════ 박자 배우기: 언제 떼면 되는지를 눈으로 보여 준다 ════════
// 누르고 있으면 고리가 다음 박자에 맞춰 줄어들어 몸에 닿는다. 닿는 순간 떼면 좋아! 또는 완벽!
// 맞추면 더 멀리 뛴다.
// 연습 마당의 박자 자리에서는 늘 보이고, 다른 판에서는 박자를 다섯 번 맞출 때까지만 보인다.
'use strict';
const BEATLESSON={hits:0,k:0,fly:0,last:0};
Object.assign(I18N.ko,{nowBeat:'지금!'});
Object.assign(I18N.en,{nowBeat:'Now!'});
loadLevel=(function(_l){ return function(){ BEATLESSON.hits=BEATLESSON.k=BEATLESSON.fly=BEATLESSON.last=0; return _l.apply(this,arguments); }; })(loadLevel);
function inBeatLesson(){ if(!LV||LV.id!=='tut'||stage.cleared||titleOn) return false; const x=focus().x; return x>PRAC.beat[0]-100&&x<PRAC.beat[1]; }
function beatHelp(){ return inBeatLesson()||(!titleOn&&LV&&!LV.boss&&LV.id!=='tut'&&LV.id!=='s11'&&((PROG.seen||{}).beatOk||0)<5); }
step=(function(_s){ return function(dt){ const on=FV.on; _s(dt); const B=BEATLESSON; if(B.hits>B.last){ B.last=B.hits; B.fly=1; } B.fly=Math.max(0,B.fly-dt*1.7); B.k+=((inBeatLesson()?1:0)-B.k)*Math.min(1,dt*4); if(!on&&FV.on&&LV&&LV.id==='tut') story('fever'); }; })(step);
drawHUD=(function(_h){ return function(){ const r=_h.apply(this,arguments); if(titleOn||!LV||stage.cleared) return r; const B=BEATLESSON, u=typeof hudU==='function'?hudU():1;
  // 줄어드는 고리
  const bd=state==='shell'?ball:state==='flesh'?drops[0]:null;
  if(press&&bd&&bd.gT<=0.13&&!(bd.frz>0)&&Math.abs(press.wx-bd.x)<330&&beatHelp()){ const f=bd, p=w2s(f.x,f.y), q=beatNow(), fr=q-Math.floor(q), R=(f.r||30)*S*cam.z, er=Math.abs(beatErr())*BEAT, hot=er<beatWin()*0.9, k=1-fr;
    ctx.save(); ctx.lineWidth=hot?7:4.5; ctx.strokeStyle=hot?'rgba(255,170,50,.98)':'rgba(255,255,255,'+(0.35+0.6*fr)+')'; ctx.beginPath(); ctx.arc(p[0],p[1],R+4+(hot?0:k*R*1.9),0,TAU); ctx.stroke(); ctx.strokeStyle='rgba(120,80,40,.35)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(p[0],p[1],R+4,0,TAU); ctx.stroke();
    if(hot&&press.depth/DMAX>0.2){ ctx.font='900 19px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='alphabetic'; ctx.lineWidth=5; ctx.strokeStyle='#fffaf0'; ctx.strokeText(tr('nowBeat'),p[0],p[1]-R-18); ctx.fillStyle='#e8801c'; ctx.fillText(tr('nowBeat'),p[0],p[1]-R-18); } ctx.restore(); }
  return r; }; })(drawHUD);

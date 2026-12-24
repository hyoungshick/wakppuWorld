// ════════ 멈추지 않는 게임: 값 하나가 깨져도 번지지 않고, 오류가 나도 다음 프레임은 돈다 ════════
// 월드 3의 구슬이 지형 끝을 넘어가며 좌표가 깨졌고(NaN), 그 구슬이 주인공의 속도와 카메라를 물들여 화면이 서 버린 일이 있었다.
// 1) 물리 한 걸음마다 움직이는 것들의 값을 본다. 깨진 물건은 치우고, 주인공과 카메라는 마지막으로 멀쩡했던 값으로 되돌린다
// 2) 그리다가 오류가 나면 그 프레임만 버린다(frame은 다음 프레임을 먼저 예약한다). 같은 오류는 한 번만 콘솔에 남긴다
'use strict';
const FAULT={run:0,n:0,seen:{},fixed:0,ok:null};
const fin=Number.isFinite, HKEY=['x','y','vx','vy','r'];
function faultCaught(e){ FAULT.n++; FAULT.run++; const k=String(e&&e.message).slice(0,120); if(!FAULT.seen[k]){ FAULT.seen[k]=1; console.error('frame',e); } SMO.off(); for(let i=0;i<64;i++) ctx.restore(); acc=0; healState(); }
function heroOK(o){ for(const k of HKEY) if(!fin(o[k])) return false; return true; }
function healHero(){ const o=FAULT.ok; if(!o) return; if(!heroOK(ball)){ FAULT.fixed++; const g=o.ball; ball.x=g[0]; ball.y=g[1]; ball.vx=0; ball.vy=0; ball.r=g[2]; if(!fin(ball.ang)) ball.ang=0; }
  for(let i=drops.length-1;i>=0;i--) if(!heroOK(drops[i])){ FAULT.fixed++; if(drops.length>1) drops.splice(i,1); else { const q=drops[i], g=o.drop||[o.ball[0],o.ball[1],24]; q.x=g[0]; q.y=g[1]; q.vx=q.vy=0; if(!fin(q.r)) q.r=g[2]; } } }
function healCam(){ if(fin(cam.x)&&fin(cam.y)&&fin(cam.z)&&cam.z>0) return; const f=focus(), o=FAULT.ok; FAULT.fixed++; cam.x=f.x; cam.y=f.y-60; cam.z=o&&o.z||1; if(typeof GOALFX!=='undefined'){ GOALFX.zf=1; GOALFX.punch=0; } if(!fin(shake)) shake=0; }
function healState(){ healHero(); healCam(); for(const L of [parts,shards,pickups,friends,PROJ,SHOTS,MECH.marbles,MECH.drips]) if(L) for(let i=L.length-1;i>=0;i--){ const o=L[i]; if(o&&typeof o.x==='number'&&!(fin(o.x)&&fin(o.y)&&(o.vx===undefined||fin(o.vx))&&(o.vy===undefined||fin(o.vy)))){ L.splice(i,1); FAULT.fixed++; } } }
loadLevel=(function(_l){ return function(){ FAULT.ok=null; return _l.apply(this,arguments); }; })(loadLevel);
{ let k=0; step=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(!LV) return r; const bad=!heroOK(ball)||drops.some(q=>!heroOK(q)); if(bad||++k%30===0) healState(); if(!bad){ const q=drops[0], o=FAULT.ok||(FAULT.ok={ball:[0,0,0],drop:null,z:1}); o.ball[0]=ball.x; o.ball[1]=ball.y; o.ball[2]=ball.r; o.drop=q?[q.x,q.y,q.r]:null; if(fin(cam.z)&&cam.z>0) o.z=cam.z; } return r; }; })(step); }
render=(function(_r){ return function(dt){ healCam(); return _r.apply(this,arguments); }; })(render);

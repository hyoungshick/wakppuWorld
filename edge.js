// ════════ 땅의 외곽선: 주인공과 적에게는 진한 선이 있는데 땅만 흰 테두리라 턱의 경계가 배경에 묻혔다 ════════
// 월드의 땅 색을 짙게 한 선을 윗면에 두른다. 평지는 가늘게, 가파른 턱과 구덩이 옆은 두껍게 해서 막히는 곳이 먼저 보인다.
// 색은 월드마다 하나(EDGE_INK)이고 벽과 턱이 같은 색을 쓴다. 인물의 선보다는 옅어서 주인공이 여전히 앞에 보인다.
'use strict';
const EDGE_INK=['','#a34a68','#23837a','#4a57ab','#55893a','#6248a6'];
function edgeInk(){ return EDGE_INK[clamp((LV&&LV.world)||1,1,5)]; }
function edgeWide(i){ const s=Math.abs(surf(Math.min(N-1,i+2))-surf(Math.max(0,i-2)))/(4*DX); return 3.8+3.6*clamp((s-0.18)/0.6,0,1); }
drawTerrain=(function(_t){ return function(x0,x1){ _t.apply(this,arguments); const i0=clamp(Math.floor(x0/DX)-1,1,N-2), i1=clamp(Math.ceil(x1/DX)+1,1,N-2); if(i1<=i0) return; const U=[], D=[]; let w=edgeWide(i0);
  // 선의 두께를 자리마다 달리해야 하므로 선이 아니라 가는 띠로 칠한다
  for(let i=i0;i<=i1;i++){ w+=(edgeWide(i)-w)*0.35; const dx=2*DX, dy=surf(i+1)-surf(i-1), L=Math.hypot(dx,dy), nx=dy/L, ny=-dx/L, x=i*DX, y=surf(i)-1; U.push(x+nx*w*0.75,y+ny*w*0.75); D.push(x-nx*w*0.25,y-ny*w*0.25); }
  ctx.save(); ctx.fillStyle=edgeInk(); ctx.beginPath(); ctx.moveTo(U[0],U[1]); for(let k=2;k<U.length;k+=2) ctx.lineTo(U[k],U[k+1]); for(let k=D.length-2;k>=0;k-=2) ctx.lineTo(D[k],D[k+1]); ctx.closePath(); ctx.fill(); ctx.restore(); }; })(drawTerrain);

// ════════ 땅의 외곽선: 주인공과 적에게는 진한 선이 있는데 땅만 흰 테두리라 턱의 경계가 배경에 묻혔다 ════════
// 월드의 땅 색을 짙게 한 선을 윗면에 두른다. 평지는 가늘게, 가파른 턱과 구덩이 옆은 두껍게 해서 막히는 곳이 먼저 보인다.
// 색은 월드마다 하나(EDGE_INK)이고 벽과 턱이 같은 색을 쓴다. 인물의 선보다는 옅어서 주인공이 여전히 앞에 보인다.
'use strict';
const EDGE_INK=['','#8f3357','#155a52','#36419a','#3f6f26','#4b3390'];
function edgeInk(){ return EDGE_INK[clamp((LV&&LV.world)||1,1,5)]; }
function edgeWide(i){ const s=Math.abs(surf(Math.min(N-1,i+2))-surf(Math.max(0,i-2)))/(4*DX); return 5+3.4*clamp((s-0.18)/0.6,0,1); }
drawTerrain=(function(_t){ return function(x0,x1){ _t.apply(this,arguments); const i0=clamp(Math.floor(x0/DX)-1,1,N-2), i1=clamp(Math.ceil(x1/DX)+1,1,N-2); if(i1<=i0) return; const U=[], D=[]; let w=edgeWide(i0);
  // 선의 두께를 자리마다 달리해야 하므로 선이 아니라 가는 띠로 칠한다
  for(let i=i0;i<=i1;i++){ w+=(edgeWide(i)-w)*0.35; const dx=2*DX, dy=surf(i+1)-surf(i-1), L=Math.hypot(dx,dy), nx=dy/L, ny=-dx/L, x=i*DX, y=surf(i)-1; U.push(x+nx*w*0.75,y+ny*w*0.75); D.push(x-nx*w*0.25,y-ny*w*0.25); }
  ctx.save(); ctx.fillStyle=edgeInk(); ctx.beginPath(); ctx.moveTo(U[0],U[1]); for(let k=2;k<U.length;k+=2) ctx.lineTo(U[k],U[k+1]); for(let k=D.length-2;k>=0;k-=2) ctx.lineTo(D[k],D[k+1]); ctx.closePath(); ctx.fill(); ctx.restore(); }; })(drawTerrain);

// ───────── 밟는 자리: 땅의 맨 위에 두툼한 겉켜를 한 겹 깐다. 색은 그 월드 땅의 테두리 색이고, 아랫자락은 물결지고, 그 밑에 짙은 그늘이 져서 단단히 얹힌 것으로 보인다
// 전에는 땅의 위와 속이 모두 배경과 비슷하게 옅어서, 늪에서는 물 위를 구르는 것처럼 보였다. 이제 월드마다 배경보다 땅이 확실히 짙다
const CRUST={h:24,low:['','#ffd3dc','#5fc47f','#b9c8fb','#78bd47','#cdbcf7']};
drawTerrain=(function(_t){ return function(x0,x1){ const i0=clamp(Math.floor(x0/DX)-1,1,N-2), i1=clamp(Math.ceil(x1/DX)+1,1,N-2); _t.apply(this,arguments); if(i1<=i0) return; const w=clamp((LV&&LV.world)||1,1,5), G=AW.ground, H0=CRUST.h, wave=i=>H0+Math.sin(i*0.62)*4+Math.sin(i*0.27+1)*3;
  const band=(a,b,c)=>{ ctx.fillStyle=c; ctx.beginPath(); for(let i=i0;i<=i1;i++) ctx.lineTo(i*DX,surf(i)+a(i)); for(let i=i1;i>=i0;i--) ctx.lineTo(i*DX,surf(i)+b(i)); ctx.closePath(); ctx.fill(); };
  ctx.save(); band(()=>4,i=>wave(i)+9,'rgba(40,16,50,.2)'); band(()=>2,wave,CRUST.low[w]); band(()=>2,i=>H0*0.5+Math.sin(i*0.4)*1.5,G.rim); 
  ctx.restore(); }; })(drawTerrain);

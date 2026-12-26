// ════════ 깜짝: 처음 만나는 보스는 숨겨 두고, 친구를 바꾸면 그 자리에서 짠 하고 바뀐다 ════════
'use strict';
// ───── 1. 지도 끝의 보스: 만나기 전에는 굳은 왁스 고치 속에서 두 눈만 깜빡인다. 이름도 ???로 둔다.
// 한 번 마주치면(이름이 화면에 뜬 순간) 그때부터 지도에 제 모습과 이름으로 나타난다
function bossKnown(id){ return !!(stBits(id)&1||PROG.seen&&PROG.seen['met_'+id]); }
rigMeet=(function(_m){ return function(B){ const r=_m.apply(this,arguments); if(B.met!=null&&LV&&/^b\d$/.test(LV.id)&&!bossKnown(LV.id)){ (PROG.seen=PROG.seen||{})['met_'+LV.id]=1; saveProg(); } return r; }; })(rigMeet);
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); if(id==='b5'&&!bossKnown('b5')) duringRun(4500,()=>{ (PROG.seen=PROG.seen||{}).met_b5=1; saveProg(); }); return r; }; })(startLevel);
const MYST=['',['#fff0dd','#f3cdb4'],['#d9f5dd','#97d5b4'],['#e6ebff','#aab9ee'],['#ffe3ee','#f0b0cd'],['#efe6ff','#bda6ec']];
function wmMystery(w,x,y,s){ const t=WM.t, C=MYST[w], beat=(t*0.42+w*0.3)%1, sh=beat<0.16?Math.sin(beat/0.16*Math.PI*5)*(1-beat/0.16):0; s*=0.92; x=Math.min(x,W-62*s); ctx.save(); ctx.translate(x,y+5*s); ctx.scale(s,s); ctx.lineJoin='round'; ctx.lineCap='round';
  ctx.fillStyle='rgba(90,60,90,.18)'; ctx.beginPath(); ctx.ellipse(0,1,48,9,0,0,TAU); ctx.fill(); ctx.rotate(sh*0.07); ctx.scale(1+Math.sin(t*1.8)*0.02+sh*0.03,1-Math.sin(t*1.8)*0.02-sh*0.03);
  // 녹았다 굳은 왁스 고치
  const P=()=>{ ctx.beginPath(); ctx.moveTo(-46,0); ctx.bezierCurveTo(-56,-30,-42,-78,0,-84); ctx.bezierCurveTo(42,-78,56,-30,46,0); for(let i=0;i<5;i++){ const q=46-i*18.4; ctx.quadraticCurveTo(q-3,7+(i%2)*3,q-9.2,2); ctx.quadraticCurveTo(q-14,-2,q-18.4,0); } ctx.closePath(); };
  rgFill(P,C[0],0,-36,46,{w:3.4,light:0.75,dark:'rgba(110,60,120,.2)'}); ctx.save(); P(); ctx.clip(); ctx.fillStyle=C[1]; for(const [q,l,wd] of [[-34,34,9],[-15,18,8],[14,22,8],[33,40,10]]){ ctx.beginPath(); ctx.roundRect(q-wd/2,-90,wd,l+16,wd/2); ctx.fill(); } ctx.restore();
  // 어두운 틈과 반짝이는 두 눈: 두리번거리다가 가끔 깜빡인다
  const H=()=>{ ctx.beginPath(); ctx.moveTo(-28,-34); ctx.bezierCurveTo(-26,-56,-8,-58,0,-54); ctx.bezierCurveTo(12,-60,28,-52,28,-34); ctx.bezierCurveTo(26,-18,10,-15,0,-18); ctx.bezierCurveTo(-12,-14,-27,-18,-28,-34); ctx.closePath(); }; H(); ctx.fillStyle='#3a2846'; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.stroke();
  const lx=Math.sin(t*0.9)*5, bl=(t*0.37+w*0.2)%1>0.94?0.12:1; for(const q of [-1,1]){ const g=ctx.createRadialGradient(q*10+lx,-36,1,q*10+lx,-36,12); g.addColorStop(0,'rgba(255,226,120,.75)'); g.addColorStop(1,'rgba(255,226,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(q*10+lx,-36,12,0,TAU); ctx.fill(); ctx.fillStyle='#ffe58a'; ctx.beginPath(); ctx.ellipse(q*10+lx,-36,4.4,6*bl,0,0,TAU); ctx.fill(); if(bl===1){ ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(q*10+lx+1.3,-38.5,1.6,0,TAU); ctx.fill(); } }
  // 두근두근 물음표
  ctx.translate(0,-100+Math.sin(t*3)*3); ctx.rotate(Math.sin(t*2.2)*0.12); ctx.font='900 30px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=7; ctx.strokeStyle=M_INK; ctx.strokeText('?',0,0); ctx.fillStyle='#ffd23f'; ctx.fillText('?',0,0); ctx.restore(); }

// ───── 2. 친구를 바꾸는 순간: 결과 화면과 지도에 서 있는 주인공이 빛과 함께 새 친구로 바뀐다
const TADA=0.75;
function tadaScale(t){ if(!(t<TADA)) return 1; const u=t/TADA; return u<0.18?1-u/0.18*0.75:1+Math.sin((u-0.18)/0.82*Math.PI*2.5)*0.28*(1-u)*(u<0.3?(u-0.18)/0.12:1); }
function tadaBack(x,y,r,t,col){ if(!(t<TADA)) return; const u=t/TADA, k=1-u; ctx.save(); ctx.translate(x,y); ctx.fillStyle=col; for(let i=0;i<12;i++){ const a=i*TAU/12+u*0.9; ctx.globalAlpha=0.5*k; ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,r*(1.4+u*1.5),a,a+0.24); ctx.fill(); } ctx.globalAlpha=k; ctx.strokeStyle='#fff'; ctx.lineWidth=r*0.3*k; ctx.beginPath(); ctx.arc(0,0,r*(0.8+u*1.7),0,TAU); ctx.stroke(); ctx.fillStyle='#ffe58a'; for(let i=0;i<8;i++){ const a=i*TAU/8+0.3; star5(ctx,Math.cos(a)*r*(0.9+u*1.8),Math.sin(a)*r*(0.9+u*1.8),r*0.26*k+0.1,r*0.11*k+0.05); ctx.fill(); } ctx.restore(); }
function friendTada(id){ const c=COMPS[id]; if(!c) return; if(COMPID!==id) setComp(id); if(RES.cel) RES.cel.tada=0; ball.face=''; if(AC){ const o=SKIN; SKIN=c; say('yahoo',true); SKIN=o; fxPlay('fx_dash',0.6,1.3); [0,2,4,7,9].forEach((n,i)=>tuned('fx_glock',n,i*0.06,0.13)); } vib([14,20,40]); const el=document.getElementById('rcel'); if(el&&RES.on){ burstAt(el,1); fxConfetti(60); } }

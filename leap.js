// ════════ 뛰어라: 이 게임의 조작은 점프다 ════════
// 길을 막아 세우는 문과 문지기를 넣어 보았더니 답답했고, 몬스터는 굴러가다 저절로 부서져서 있으나 마나였다(2026-12-26). 그래서 바꾸었다
//  규칙    왁스는 굴러서 부수고, 몬스터는 빠르게(금빛일 때) 들이받거나 위에서 밟는다. 느리게 부딪히면 다친다. 가시가 있는 것은 어떻게 해도 아프니 뛰어넘는다
//  길      길을 막는 것은 모두 한 번 뛰면 넘는 높이다. 대신 구덩이, 징검다리, 솟구치는 촛농이 있어서 뛸 때를 골라야 한다
//  손맛    몬스터 쪽으로 떼면 머리 위로, 구덩이 앞에서 떼면 건너편으로 조금 거들어 준다(거리만 맞춰 준다. 언제 뛸지는 손가락이 정한다)
'use strict';
Object.assign(I18N.ko,{stompIt:'위에서 밟아!',leapIt:'뛰어넘어!',clashSlow:'더 빠르게!',clashSide:'가시는 뛰어넘어!'});
Object.assign(I18N.en,{stompIt:'Stomp it!',leapIt:'Jump over it!',clashSlow:'Faster!',clashSide:'Jump over spikes!'});
const LEAP={every:2900,chain:1500,step:300,up:-640,upHold:-840,inv:1.3}, JETS=[], LEAPS=[];
// 월드별 난이도는 이 표 하나로 정한다. 앞에서 뒤로 갈수록 모든 줄이 어려워진다
//  every 점프 구간 간격, cap 판마다 새로 놓는 점프 구간 수, pit 구덩이 폭, isl 두 구덩이 사이 섬, plate 징검다리 폭, jet 촛농이 솟는 주기, vent 원래 있던 구덩이 가운데 촛농이 솟는 것의 몫, shot 탄을 쏘는 몬스터 사이, gap 몬스터 사이, mob 길이 1,000마다 몬스터 수, spike 가시 몬스터의 몫, pace 몬스터 빠르기
const HARD=[null,
  {every:4600,cap:3,pit:175,isl:460,plate:220,jet:3.1,vent:0,shot:20000,gap:760,mob:0.42,spike:0,   pace:0.8},
  {every:3700,cap:4,pit:215,isl:400,plate:195,jet:2.8,vent:0.2,shot:9000,gap:640,mob:0.55,spike:0.2,pace:0.95},
  {every:3000,cap:5,pit:272,isl:345,plate:175,jet:2.5,vent:0.55,shot:6000,gap:540,mob:0.72,spike:0.38,pace:1.1},
  {every:2400,cap:6,pit:308,isl:310,plate:155,jet:2.25,vent:0.8,shot:4200,gap:450,mob:0.86,spike:0.5,pace:1.26},
  {every:2000,cap:8,pit:342,isl:280,plate:140,jet:2.05,vent:1,shot:3000,gap:380,mob:1.0,spike:0.6,pace:1.42}];
const hard=()=>HARD[LV&&LV.world]||HARD[1];
const spikyTop=o=>o.kind==='spiky';
// ───────── 몬스터를 만났을 때. 돌려주는 값이 있으면 다른 충돌 규칙은 보지 않는다
function foeMeet(o,b,h){ if(o.phs==='fly'||o.dead) return ''; const top=h.ny<-0.3&&b.vy>-120||b.y+b.r*0.35<o.y-(o.r||30)*0.55&&b.vy>60, ix=b.x-h.nx*b.r, iy=b.y-h.ny*b.r;
  if(FV.on||ITEM.act.star||b.slam&&top||puActive('giant')){ o.hp=0; shatter(o,ix,iy,b.vx,b.vy-120); if(b.slam) b.slam=false; return 'done'; }
  if(top&&!spikyTop(o)){ stompFoe(o,b,ix,iy); return 'done'; }
  if(!spikyTop(o)&&!tailBody()&&Math.max(ATK.pw,attackPow(b))>CHARGE){ chargeFoe(o,b,ix,iy); return 'done'; }
  if(damageImmune(b)) return 'pass';                       // 막 다친 뒤에는 몸이 깜박이며 그냥 지나간다
  foeHurt(o,b,h); if(o.phs==='roll'){ o.phs='dizzy'; o.t=0; } b.inv=Math.max(b.inv,LEAP.inv); return 'done'; }
// 들이받기: 금빛일 때 부딪히면 깨고 지나간다. 대신 속도가 줄어서, 줄지어 선 것을 한 번에 다 쓸지는 못한다
function chargeFoe(o,b,ix,iy){ o.pop=0.6; o.hp=0; if(o.kind==='bomber') shatter(o,ix,iy,Math.sign(b.vx||1)*420,-320); else shatter(o,ix,iy,b.vx*0.5,-160); b.vx*=0.66; bursts.push({x:o.x,y:o.y,t:0,r:78,ring:true,gold:true}); stop(0.04); vib([12,12]); sndPong(1); }
function stompFoe(o,b,ix,iy){ const n=(comboT>0?combo:0)+1; o.pop=0.6; o.hp=0; if(o.kind==='bomber') shatter(o,ix,iy,Math.sign(b.vx||1)*380,-300); else shatter(o,ix,iy,b.vx*0.3,-120);
  b.vy=press?LEAP.upHold:LEAP.up; b.on=false; b.gT=0.14; b.sq=0.45; b.launchT=0.5; b.dashed=false; bursts.push({x:o.x,y:o.y-(o.r||30)*0.6,t:0,r:84,ring:true,gold:true}); stop(0.045); vib([14,16]); sndPong(1); if(AC) tuned('fx_marimba',Math.min(10,1+n),0,0.2); }
// 말랑이도 밟는다: 작은 몸이라도 위에서 내려앉으면 이긴다
function fleshMeet(q,o,h){ if(!(h.ny<-0.3&&q.vy>-120)||spikyTop(o)||o.phs==='fly') return false; o.hp=0; shatter(o,q.x,q.y+q.r,q.vx*0.3,-120,{quiet:true}); q.vy=LEAP.up; q.on=false; q.gT=0.14; q.sq=0.6; q.inv=Math.max(q.inv,0.2); sndPong(1); vib(14); return true; }
hitVerdict=(function(_v){ return function(o,b,h){ if(o.type==='soldier'&&!o.boss) return FV.on||!spikyTop(o)&&(h.ny<-0.3||Math.hypot(b.vx,b.vy)*(1+(arguments[3]||b.size||0)*0.02)*(arguments[4]?1.45:1)*SKIN.pw>CHARGE&&!tailBody())?'ok':'hurt'; return _v.apply(this,arguments); }; })(hitVerdict);
// ───────── 뛰는 거리를 거들기
ledgeAssist=(function(_l){ return function(b,px,k,dn){ const r=_l.apply(this,arguments); if(!LV||LV.boss||!(dn>=0.25)||r[1]===0||RD.on) return r; const m=BEATM[beatGrade(dn)]*kickMul(b), s=Math.sign(px-b.x)||1, vx=(b.vx||0)+r[0]*m, vy=Math.min(b.vy||0,0)+r[1]*m; if(vx*s<120||vy>-200) return r;
  // 낮은 벽: 벽 쪽으로 제대로 뛰면 몸이 아무리 커도 넘을 만큼 솟는다(커진 몸은 무거워서 낮게 뛰어 위로 넘지 못했다)
  for(const k of rocks){ if(!k.low||k.w>140) continue; const near=s>0?k.x-b.x-b.r:b.x-b.r-k.x-k.w, cx=k.x+k.w/2-b.x; if(near<-6||near>330) continue; const V=Math.max(330,Math.min(620,Math.abs(vx))), half=(k.w/2+b.r)/V, need=b.y+b.r-k.y+38+G*half*half/2; if(need<20||need>330) continue; const up=Math.sqrt(2*G*need); if(-vy<up*0.55) break; b.hopLow={k,s,t:0.9}; const v=Math.min(V,Math.abs(cx)/(up/G)); return [(s*v-(b.vx||0))/m,Math.min(r[1],(-up-Math.min(b.vy||0,0))/m)]; }
  const fall=y=>{ const D=vy*vy+2*G*(y-b.y); return D>0?(-vy+Math.sqrt(D))/G:0; }; let best=null, bd=1e9;
  for(const o of waxes){ if(!o.alive||o.type!=='soldier'||o.boss||spikyTop(o)||o.phs==='up') continue; const dx=o.x-b.x; if(dx*s<130||dx*s>720) continue; const t=fall(o.y-(o.r||30)-b.r*0.8); if(!t) continue; const off=Math.abs(vx*t-dx); if(off<90+Math.abs(vx*t)*0.24&&off<bd){ bd=off; best=dx/t; } }
  if(best==null){ const t=fall(b.y), lx=b.x+vx*t; for(const p of PITS) if(s>0?lx>p.a-10&&lx<p.b+b.r+24&&b.x<p.a+30:lx<p.b+10&&lx>p.a-b.r-24&&b.x>p.b-30){ const want=((s>0?p.b+b.r+46:p.a-b.r-46)-b.x)/t; if(Math.abs(want)<Math.abs(vx)*1.55+140) best=want; break; } }
  return best==null?r:[(best-(b.vx||0))/m,r[1]]; }; })(ledgeAssist);
// 낮은 벽을 넘는 동안의 뒷밀기. 실제로 날 때와 궤적을 미리 그릴 때(sight.js)가 같은 식을 쓴다
function hopStep(b,dt,ground){ const o=b.hopLow; if(!o) return; o.t-=dt; if(o.t<=0||o.t<0.75&&ground||o.s*(b.x-o.k.x-o.k.w/2)>o.k.w/2+b.r) b.hopLow=null; else if(b.y+b.r<o.k.y+4&&b.vx*o.s<340) b.vx=o.s*340; }
stepBall=(function(_s){ return function(dt){ const r=_s.apply(this,arguments); if(ball.hopLow) hopStep(ball,dt,shellStanding(ball)); return r; }; })(stepBall);
// ───────── 솟구치는 촛농: 구덩이에서 끓어오르다가(예고) 높이 솟았다 떨어진다
const JET={get per(){ return hard().jet; },warn:0.55,air:1.15,h:330,r:25};
function jetY(j){ const u=((T+j.ph)%JET.per)/JET.per*JET.per; if(u<JET.per-JET.air) return {warn:clamp((u-(JET.per-JET.air-JET.warn))/JET.warn,0,1),y:null}; const v=(u-(JET.per-JET.air))/JET.air; return {warn:0,y:j.top+90-Math.sin(v*Math.PI)*(JET.h+90),up:v<0.5,v}; }
stepMech=(function(_s){ return function(dt){ _s.apply(this,arguments); if(!JETS.length||titleOn) return; const f=focus(); for(const j of JETS){ if(Math.abs(j.x-f.x)>1100) continue; const q=jetY(j); if(q.warn>0&&!j.said){ j.said=true; sndAt(j.x,()=>sndGoo(0.8)); } if(q.y!=null&&j.said){ j.said=false; sndAt(j.x,()=>{ if(AC) tone(AC.currentTime,0.3,'sine',180,520,0.1); }); } if(q.y==null) continue; if(Math.random()<dt*26) parts.push({x:j.x+rnd(-14,14),y:q.y+16,vx:rnd(-30,30),vy:rnd(40,120),life:0.45,max:0.45,col:'#ffb35c',size:rnd(5,10),g:500});
  if(state==='shell'){ if(Math.hypot(ball.x-j.x,ball.y-q.y)<ball.r+JET.r-6&&!damageImmune(ball)){ window.LASTHIT={k:'drip',t:T}; hurtShell(Math.sign(ball.x-j.x)||1,j.x,q.y); ball.inv=Math.max(ball.inv,LEAP.inv); ball.vx=Math.max(ball.vx,320); } } else if(state==='flesh') for(const d of drops) if(d.inv<=0&&Math.hypot(d.x-j.x,d.y-q.y)<d.r+JET.r-6){ window.LASTHIT={k:'drip',t:T}; hurtFlesh(d,1); break; } } }; })(stepMech);
function drawJet(j){ const q=jetY(j); if(q.warn>0){ ctx.save(); for(let i=0;i<5;i++){ const a=T*9+i*1.3; ctx.fillStyle=i%2?'#ffd27a':'#ff9a3d'; ctx.globalAlpha=q.warn; ctx.beginPath(); ctx.arc(j.x+(i-2)*15,j.top+34-Math.abs(Math.sin(a))*34*q.warn,6+5*q.warn,0,TAU); ctx.fill(); } ctx.restore(); return; } if(q.y==null) return;
  const R=JET.r*1.16; ctx.save(); ctx.translate(j.x,q.y); const g=ctx.createRadialGradient(0,0,R*0.4,0,0,R*2.3); g.addColorStop(0,'rgba(255,190,90,.65)'); g.addColorStop(1,'rgba(255,170,70,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R*2.3,0,TAU); ctx.fill(); if(!q.up) ctx.scale(1,-1); ctx.beginPath(); ctx.arc(0,0,R,Math.PI,0,false); ctx.bezierCurveTo(R,R*0.9,R*0.3,R*1.2,0,R*2.1); ctx.bezierCurveTo(-R*0.3,R*1.2,-R,R*0.9,-R,0); ctx.closePath(); ctx.fillStyle='#ff9a3d'; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.stroke(); ctx.fillStyle='#ffd87a'; ctx.beginPath(); ctx.arc(0,R*0.05,R*0.62,0,TAU); ctx.fill(); if(!q.up) ctx.scale(1,-1); rgFace(0,q.up?-2:2,R*1.35,'angry',{ph:0.3}); ctx.restore(); }
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); for(const j of JETS) if(j.x>x0-80&&j.x<x1+80) drawJet(j); }; })(drawMechFront);
// ───────── 점프 구간 놓기
loadLevel=(function(_l){ return function(){ JETS.length=0; LEAPS.length=0; return _l.apply(this,arguments); }; })(loadLevel);
// 뒤 월드는 장치가 빽빽해서, 앞 월드와 같은 여유를 요구하면 오히려 점프 구간이 거의 놓이지 않는다. 그래서 여유(m)를 월드에 따라 좁힌다
function leapFree(a,b){ const C=MECH.chase, M=LV.M||{}, w=LV.world, m=w>=4?0.55:w===3?0.75:1, dark=C&&C.kind==='dark'; if(a<LV.start+1500||b>LV.exit-1300) return false; if(C&&!dark&&C.kind!=='rise'&&b>C.x0-300&&a<C.x1+500||C&&C.kind==='rise'&&b>C.x0-300&&a<C.x1+200) return false;
  if(PITS.some(p=>p.b>a-620*m&&p.a<b+620*m)||COLL.some(c=>c.b>a-300&&c.a<b+300)||onRideWay(a-420*m,b+420*m)||rocks.some(k=>!k.plat&&k.x+k.w>a-250*m&&k.x<b+330*m&&k.y<gY(k.x)+60&&k.y+k.h>gY((a+b)/2)-520)) return false;
  if(MECH.drips.some(h=>h.x>a-160&&h.x<b+160)||DASH.length&&DASH.every(d=>d.x>a-420&&d.x<b+60)) return false;   // 떨어지는 촛농 밑은 비우고, 판의 마지막 빠른 길은 지우지 않는다
  if(typeof NOOK!=='undefined'&&NOOK.list.some(n=>n.shelf.x+n.shelf.w>a-140&&n.up.a<b+140)) return false;
  if(returnSpots().some(s=>s.x>a-(w>=4?170:230)&&s.x<b+(w>=4?170:230))||MECH.keys.some(k=>k.x+k.w/2>a-480&&k.x-k.w/2<b+150)||TOY.on&&TOY.on.x1>a-200&&TOY.on.x0<b+200||MECH.scales.some(s=>s.x>a-300&&s.x<b+300||s.gate.x>a-300&&s.gate.x<b+300)||MECH.launchers.some(q=>q.x>a-300&&q.x<b+300)||(MECH.sticky||[]).some(q=>q.x>a-400&&q.x<b+800)||MECH.zones.some(z=>(z.x1??z.b)>a-60&&(z.x0??z.a)<b+60&&z.type==='ice')||M.trap&&M.trap>a-900&&M.trap<b+900) return false;
  if(waxes.some(o=>o.alive&&o.x>a-120&&o.x<b+160&&(o.vault||o.type==='cage'||o.type==='plate'&&o.friend||o.hidden||o.hard))) return false; const g=gY(a-60); for(let x=a-160;x<=b+260;x+=30) if(Math.abs(gY(x)-g)>40+w*13) return false; return true; }
function leapCarve(a,b){ const i0=Math.ceil(a/DX), i1=Math.floor(b/DX); for(let i=i0;i<=i1;i++) base[i]+=1500; for(const o of waxes) if(o.alive&&!o.float&&o.x>a-60&&o.x<b+60&&o.type!=='soldier'){ if(o.type==='plate') setPlateLock(o,0); o.alive=false; o.gone=true; } for(let i=DASH.length-1;i>=0;i--) if(DASH[i].x>a-420&&DASH[i].x<b+60) DASH.splice(i,1); for(const p of pickups) if(!p.free&&p.x>a-30&&p.x<b+30&&p.y>gY(a-60)-90) p.alive=false; }
function leapClear(a,b){ for(const o of FOES.slice()) if(o.alive&&o.x>a&&o.x<b){ o.alive=false; o.gone=true; o.nodraw=true; FOES.splice(FOES.indexOf(o),1); const j=waxes.indexOf(o); if(j>=0) waxes.splice(j,1); } for(const o of waxes) if(o.alive&&o.type==='soldier'&&o.x>a&&o.x<b){ o.alive=false; o.gone=true; } }
// 모양마다 배우는 것이 다르다. w: 월드
const LEAPSET={ one:h=>h.pit, jet:h=>h.pit+20, foe:h=>h.pit, stones:h=>2*h.plate+3*(h.pit*0.62), twin:h=>2*h.pit*0.94+h.isl };
const LEAPORD={1:['one','foe','jet','twin','stones'],2:['jet','stones','foe','twin','one'],3:['twin','jet','foe','one','stones'],4:['stones','jet','twin','foe','jet'],5:['jet','twin','stones','foe','twin']};
function leapMake(kind,a,w){ const H=hard(), L=Math.round(LEAPSET[kind](H)), b=a+L, y=gY(a-60), P={kind,a,b}; leapClear(a-330,b+300); const foes=['grunt','hopper'][LEAPS.length%2];
  if(kind==='twin'){ const g=Math.round(H.pit*0.94), m0=a+g, m1=m0+H.isl; leapCarve(a,m0); leapCarve(m1,b); makeFoe('grunt',(m0+m1)/2); P.pits=[[a,m0],[m1,b]]; GA(a-70,(m0+m1)/2,6,70,120,y); GA((m0+m1)/2,b+70,6,70,120,y); }
  else { leapCarve(a,b); P.pits=[[a,b]];
    if(kind==='stones'){ const n=2, W=H.plate, gap=(L-n*W)/(n+1); for(let i=0;i<n;i++){ const x=a+gap+i*(W+gap); plat(x,y-14-i*26,W,w>1?{ay:14+w*13,per:3.2,ph:i*0.5}:{}); GA(x+20,x+W-20,3,90,10,y); } if(w>=3) JETS.push({x:a+gap*0.5,top:y,ph:0.4}); }
    else GA(a-70,b+70,7,60,150,y);
    if(kind==='jet') JETS.push({x:(a+b)/2,top:y,ph:(LEAPS.length*0.7)%JET.per});
    if(kind==='foe') makeFoe(foes,b+330); }
  LEAPS.push(P); }
function placeLeaps(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.bonus) return; const w=LV.world, first=LV.id==='s11', L=LV.exit-LV.start, have=PITS.length, H=hard(), want=first?2:Math.min(H.cap,Math.max(H.cap-2,Math.round(L/H.every)-have)), ord=first?['one','jet']:LEAPORD[w]; let k=first?0:+LV.id[2]-1, x0=LV.start+(first?L*0.5:1700);
  const gap=(LV.exit-1500-x0)/want; for(let i=0;i<want;i++){ const c=x0+gap*(i+0.45); let done=false; for(let q=0;q<ord.length&&!done;q++){ const kind=ord[(k+q)%ord.length], W1=LEAPSET[kind](H); for(let d=0;d<gap*0.62&&!done;d+=60) for(const s of d?[1,-1]:[1]){ const a=Math.round((c+s*d)/DX)*DX; if(!leapFree(a,a+W1)) continue; leapMake(kind,a,w); findPits(); done=true; break; } } if(done) k++; } }
// 이어 밟기: 뛸 일이 없는 길에 졸병 셋을 튀어 오르는 거리(LEAP.step)만큼 띄워 세운다. 첫 놈을 밟으면 다음 놈 머리 위로 떨어진다. 월드가 갈수록 가운데나 끝에 가시가 섞인다
function placeChains(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.bonus) return; const w=LV.world, C=MECH.chase, st=LEAP.step; let k=+LV.id[2], n=0; const busy=x=>MECH.drips.some(h=>Math.abs(h.x-x)<160)||DASH.some(d=>x>d.x-80&&x<d.x+d.w+80)||FOES.some(o=>o.alive&&Math.abs(o.x-x)<460)||waxes.some(o=>o.alive&&o.type==='soldier'&&Math.abs(o.x-x)<460)||PITS.some(p=>p.b>x-420&&p.a<x+420)||onRideWay(x-200,x+200)||returnSpots().some(s=>x-s.x>-200&&x-s.x<560)||FBALLS.some(o=>Math.abs(o.x-x)<420)||TOY.on&&x>TOY.on.x0-200&&x<TOY.on.x1+200||rocks.some(k=>k.x+k.w>x-190&&k.x<x+190&&k.y<gY(k.x)-30)||(MECH.sticky||[]).some(q=>Math.abs(q.x-x)<420)||MECH.keys.some(q=>Math.abs(q.x-x)<260)||LV.M&&LV.M.trap&&Math.abs(LV.M.trap-x)<900||Math.abs(gY(x+90)-gY(x-90))>46;
  const put=(x,kind)=>{ for(const o of waxes) if(o.alive&&!o.float&&!o.vault&&o.type!=='cage'&&o.type!=='ibox'&&o.type!=='soldier'&&!o.friend&&o.type!=='plate'&&Math.abs(o.x-x)<70){ o.alive=false; o.gone=true; } if(DASH.some(d=>x>d.x-60&&x<d.x+d.w+60)||MECH.drips.some(h=>Math.abs(h.x-x)<70)) return; const o=makeFoe(kind,x); o.range=0; o.prange=0; return o; };
  let run=0, x0=0; for(let x=LV.start+(LV.id==='s11'?(LV.exit-LV.start)*0.55:1500);x<LV.exit-900;x+=60){ if(busy(x)||C&&C.kind!=='rise'&&x>C.x0-200&&x<C.x0+1500){ run=0; continue; } if(!run) x0=x; run+=60; if(run<LEAP.chain-900) continue; const len=run>=2*st+60?3:run>=st+60?2:1; if(x-x0<(len-1)*st) continue; if(len<3&&!busy(x+60)&&x+60<LV.exit-900) continue; for(let i=0;i<len;i++) put(x0+30+i*st,w>=3&&i===0&&k%4===1?'hopper':'grunt'); k++; n++; run=0; x+=700; } return n; }
// 몬스터는 하나씩 또렷하게: 옆에서 부딪히면 다치므로, 한 번에 읽고 뛸 수 있는 만큼만 둔다(밟고 이어 뛰는 행진은 그대로 둔다)
function thinFoes(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.id==='s53') return; const A=waxes.filter(o=>o.alive&&o.type==='soldier'&&!o.boss&&!o.hero&&!o.capture).sort((a,b)=>a.x-b.x); const G0=hard().gap; let last=-1e9, pair=0; for(const o of A){ const d=o.x-last; if(d>=G0||d>=170&&pair<1&&o.kind!=='spiky'){ pair=d>=G0?0:pair+1; last=o.x; continue; } o.alive=false; o.gone=true; o.nodraw=true; const i=FOES.indexOf(o); if(i>=0) FOES.splice(i,1); } }
// 원래 있던 구덩이에도 촛농이 솟는다. 탈것이나 발판으로 건너는 넓은 것은 그대로 둔다
function ventPits(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.bonus) return; let need=0; for(const p of PITS){ const W=p.b-p.a, x=(p.a+p.b)/2; if(W<190||W>480||JETS.some(j=>j.x>p.a-200&&j.x<p.b+200)||onRideWay(p.a-40,p.b+40)||rocks.some(k=>(k.plat||k.plank)&&k.x+k.w>p.a&&k.x<p.b)||LEAPS.some(q=>q.a<p.b&&q.b>p.a&&q.kind!=='one')) continue; need+=hard().vent; if(need<1) continue; need-=1; JETS.push({x,top:p.top,ph:(JETS.length*0.7)%JET.per}); } }
// 몬스터 수: 판 길이에 맞춘 수(mob)가 되게 모자라면 빈 평지에 세우고, 넘치면 붙어 선 것부터 뺀다. 군단의 행렬(5-3)은 그대로 둔다
const CREW={1:['grunt','hopper'],2:['snail','hopper','grunt'],3:['roller','thrower','stomper','bomber'],4:['cannon','snail','stomper','flyer'],5:['thrower','guard','cannon','bomber','stomper']};
function evenFoes(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.bonus||LV.id==='s53') return; const w=LV.world, want=Math.round((LV.exit-LV.start)/1000*hard().mob), live=()=>waxes.filter(o=>o.alive&&o.type==='soldier'&&!o.boss&&!o.hero&&!o.capture).sort((a,b)=>a.x-b.x); let A=live(), k=+LV.id[2];
  while(A.length>want+1){ let bi=-1, bd=1e9; for(let i=1;i<A.length;i++) if(!A[i].keep&&A[i].x-A[i-1].x<bd){ bd=A[i].x-A[i-1].x; bi=i; } if(bi<0) break; const o=A[bi]; o.alive=false; o.gone=true; o.nodraw=true; const i=FOES.indexOf(o); if(i>=0) FOES.splice(i,1); A.splice(bi,1); }
  for(let pass=0;pass<9&&A.length<want;pass++){ const X=[LV.start+1500,...A.map(o=>o.x),LV.exit-700], G=[]; for(let i=1;i<X.length;i++) if(X[i]-X[i-1]>900) G.push([X[i]-X[i-1],(X[i]+X[i-1])/2]); G.sort((a,b)=>b[0]-a[0]); let n=0; for(const [g,x] of G){ if(A.length+n>=want) break; let q=k; while(SHOOTS[CREW[w][q%CREW[w].length]]&&!shotRoom(x)) q++; if(tnPut(CREW[w],x,q)){ k=q+1; n++; } } if(!n) break; A=live(); } }
// 가시의 몫: 월드마다 정한 비율이 될 때까지 졸병을 고르게 가시 촛농으로 바꾼다. 가시끼리 붙거나 구덩이에 내려앉을 자리에는 두지 않는다
const SPIKABLE={stomper:1,grunt:1,hopper:1,snail:1,roller:1,guard:1};
function spikeFoes(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.bonus) return; const p=hard().spike, A=FOES.filter(o=>o.alive&&!o.boss&&!o.hero&&!o.capture).sort((a,b)=>a.x-b.x); let need=0; const ok=o=>SPIKABLE[o.kind]&&!o.keep&&!PITS.some(q=>o.x>q.a-200&&o.x<q.b+300)&&!returnSpots().some(s=>o.x-s.x>-120&&o.x-s.x<380)&&!onRideWay(o.x-60,o.x+60)&&!A.some(q=>q!==o&&q.alive&&spikyTop(q)&&Math.abs(q.x-o.x)<360);
  for(const o of A.slice()){ need+=p; if(spikyTop(o)){ need-=1; continue; } if(need<1||!ok(o)) continue; need-=1; o.alive=false; o.gone=true; o.nodraw=true; FOES.splice(FOES.indexOf(o),1); const i=waxes.indexOf(o); if(i>=0) waxes.splice(i,1); const n=makeFoe('spiky',o.x); n.range=0; n.prange=0; A.push(n); } }
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); const live=BORN.live; BORN.live=false; try{ thinFoes(); placeLeaps(); ventPits(); placeChains(); evenFoes(); spikeFoes(); } finally{ BORN.live=live; } return r; }; })(startLevel);
// ───────── 금빛 혜성: 들이받으면 이기는 빠르기라는 표시. 보드를 타든 벽을 타든 같은 모양으로 보이게 맨 바깥에서 그린다
drawBall=(function(_d){ return function(){ const k=ATK.k, b=ball; if(ctx!==SKATE_CTX||titleOn||state!=='shell'||k<0.05||tailBody()||FV.on||ITEM.act.star) return _d.apply(this,arguments);
  const r=b.r, a=Math.atan2(b.vy,b.vx), L=r*(2.5+0.35*Math.sin(T*21))*k; ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(a);
  for(const [q,len,c] of [[1.36,1,'#ff9d2e'],[1.22,0.8,'#ffd23f'],[1.1,0.58,'#fff3b0']]){ const R=r*q; ctx.globalAlpha=k*0.92; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(0,0,R,-Math.PI/2,Math.PI/2); for(let i=0;i<3;i++){ const y0=R-i*R*2/3, y1=y0-R*2/3, ym=(y0+y1)/2, tip=-L*len*(i===1?1:0.62+0.14*Math.sin(T*17+i*2)); ctx.quadraticCurveTo(tip*0.45,y0,tip,ym); ctx.quadraticCurveTo(tip*0.45,y1,i===2?0:-R*0.72,y1); } ctx.closePath(); ctx.fill(); }
  ctx.restore(); return _d.apply(this,arguments); }; })(drawBall);
// ───────── 머리 위 표시: 처음 배우는 동안에만. 초록 별은 지금 들이받으면 이긴다, 초록 화살표는 느리니 위에서 밟으라는 뜻, 빨간 가위표는 가시라 뛰어넘으라는 뜻
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(titleOn||!LV||stage.cleared||state!=='shell'&&state!=='flesh'||LV.world!==1&&LV.id!=='tut') return; const f=focus(); for(const o of waxes){ if(!o.alive||o.type!=='soldier'||o.boss||o.x<x0||o.x>x1) continue; const d=o.x-f.x; if(d<-120||d>640) continue; const bad=spikyTop(o), y=o.y-(o.r||30)*1.5-26-(bad?0:Math.abs(Math.sin(T*5))*12); ctx.save(); ctx.translate(o.x,y); ctx.lineJoin=ctx.lineCap='round'; for(const [w,c] of [[13,'#fff'],[6.5,bad?'#e5484d':'#2fb36a']]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); if(bad){ ctx.moveTo(-9,-9); ctx.lineTo(9,9); ctx.moveTo(9,-9); ctx.lineTo(-9,9); } else if(attackOn()&&!tailBody()){ for(let i=0;i<=10;i++){ const a=i/10*TAU-Math.PI/2, q=i%2?5:13; ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q); } } else { ctx.moveTo(-12,-6); ctx.lineTo(0,7); ctx.lineTo(12,-6); } ctx.stroke(); } ctx.restore(); } }; })(drawMechFront);

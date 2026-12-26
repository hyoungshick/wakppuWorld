// ════════ 뛰어라: 이 게임의 조작은 점프다 ════════
// 길을 막아 세우는 문과 문지기를 넣어 보았더니 답답했고, 몬스터는 굴러가다 저절로 부서져서 있으나 마나였다(2026-12-26). 그래서 바꾸었다
//  규칙    왁스는 굴러서 부수고, 몬스터는 위에서 밟는다. 밟으면 다시 튀어 오른다. 옆에서 부딪히면 다친다. 가시가 있는 것은 밟을 수 없으니 뛰어넘는다
//  길      길을 막는 것은 모두 한 번 뛰면 넘는 높이다. 대신 구덩이, 징검다리, 솟구치는 촛농이 있어서 뛸 때를 골라야 한다
//  손맛    몬스터 쪽으로 떼면 머리 위로, 구덩이 앞에서 떼면 건너편으로 조금 거들어 준다(거리만 맞춰 준다. 언제 뛸지는 손가락이 정한다)
'use strict';
Object.assign(I18N.ko,{stompIt:'위에서 밟아!',leapIt:'뛰어넘어!',clashSlow:'위에서 밟아!',clashSide:'뛰어넘어!'});
Object.assign(I18N.en,{stompIt:'Stomp it!',leapIt:'Jump over it!',clashSlow:'Stomp from above!',clashSide:'Jump over it!'});
const LEAP={every:2900,chain:1500,step:300,up:-640,upHold:-840,inv:1.3}, JETS=[], LEAPS=[];
const spikyTop=o=>o.kind==='spiky'||o.kind==='ghost'&&!((o.shy||0)>0.6);
// ───────── 몬스터를 만났을 때. 돌려주는 값이 있으면 다른 충돌 규칙은 보지 않는다
function foeMeet(o,b,h){ if(o.phs==='fly'||o.dead) return ''; const top=h.ny<-0.3&&b.vy>-120||b.y+b.r*0.35<o.y-(o.r||30)*0.55&&b.vy>60, ix=b.x-h.nx*b.r, iy=b.y-h.ny*b.r;
  if(FV.on||ITEM.act.star||b.slam&&top||puActive('giant')){ o.hp=0; shatter(o,ix,iy,b.vx,b.vy-120); if(b.slam) b.slam=false; return 'done'; }
  if(top&&!spikyTop(o)){ stompFoe(o,b,ix,iy); return 'done'; }
  if(damageImmune(b)) return 'pass';                       // 막 다친 뒤에는 몸이 깜박이며 그냥 지나간다
  foeHurt(o,b,h); if(o.phs==='roll'){ o.phs='dizzy'; o.t=0; } b.inv=Math.max(b.inv,LEAP.inv); return 'done'; }
function stompFoe(o,b,ix,iy){ const n=(comboT>0?combo:0)+1; o.pop=0.6; o.hp=0; if(o.kind==='bomber') shatter(o,ix,iy,Math.sign(b.vx||1)*380,-300); else shatter(o,ix,iy,b.vx*0.3,-120);
  b.vy=press?LEAP.upHold:LEAP.up; b.on=false; b.gT=0.14; b.sq=0.45; b.launchT=0.5; b.dashed=false; bursts.push({x:o.x,y:o.y-(o.r||30)*0.6,t:0,r:84,ring:true,gold:true}); stop(0.045); vib([14,16]); sndPong(1); if(AC) tuned('fx_marimba',Math.min(10,1+n),0,0.2); }
// 말랑이도 밟는다: 작은 몸이라도 위에서 내려앉으면 이긴다
function fleshMeet(q,o,h){ if(!(h.ny<-0.3&&q.vy>-120)||spikyTop(o)||o.phs==='fly') return false; o.hp=0; shatter(o,q.x,q.y+q.r,q.vx*0.3,-120,{quiet:true}); q.vy=LEAP.up; q.on=false; q.gT=0.14; q.sq=0.6; q.inv=Math.max(q.inv,0.2); sndPong(1); vib(14); return true; }
hitVerdict=(function(_v){ return function(o,b,h){ if(o.type==='soldier'&&!o.boss) return FV.on||h.ny<-0.3&&!spikyTop(o)?'ok':'hurt'; return _v.apply(this,arguments); }; })(hitVerdict);
// 빠르면 금빛으로 빛나던 표시는 뜻이 없어졌다
step=(function(_s){ return function(){ const r=_s.apply(this,arguments); ATK.k=0; return r; }; })(step);
// ───────── 뛰는 거리를 거들기
ledgeAssist=(function(_l){ return function(b,px,k,dn){ const r=_l.apply(this,arguments); if(!LV||LV.boss||!(dn>=0.25)||r[1]===0||RD.on) return r; const m=BEATM[beatGrade(dn)]*kickMul(b), s=Math.sign(px-b.x)||1, vx=(b.vx||0)+r[0]*m, vy=Math.min(b.vy||0,0)+r[1]*m; if(vx*s<120||vy>-200) return r;
  // 낮은 벽: 벽 쪽으로 제대로 뛰면 몸이 아무리 커도 넘을 만큼 솟는다(커진 몸은 무거워서 낮게 뛰어 위로 넘지 못했다)
  for(const k of rocks){ if(!k.low||k.w>140) continue; const near=s>0?k.x-b.x-b.r:b.x-b.r-k.x-k.w, cx=k.x+k.w/2-b.x; if(near<-6||near>330) continue; const V=Math.max(330,Math.min(620,Math.abs(vx))), half=(k.w/2+b.r)/V, need=b.y+b.r-k.y+16+G*half*half/2; if(need<20||need>330) continue; const up=Math.sqrt(2*G*need); if(-vy<up*0.55) break; b.hopLow={k,s,t:0.9}; const v=Math.min(V,Math.abs(cx)/(up/G)); return [(s*v-(b.vx||0))/m,Math.min(r[1],(-up-Math.min(b.vy||0,0))/m)]; }
  const fall=y=>{ const D=vy*vy+2*G*(y-b.y); return D>0?(-vy+Math.sqrt(D))/G:0; }; let best=null, bd=1e9;
  for(const o of waxes){ if(!o.alive||o.type!=='soldier'||o.boss||spikyTop(o)||o.phs==='up') continue; const dx=o.x-b.x; if(dx*s<130||dx*s>720) continue; const t=fall(o.y-(o.r||30)-b.r*0.8); if(!t) continue; const off=Math.abs(vx*t-dx); if(off<90+Math.abs(vx*t)*0.24&&off<bd){ bd=off; best=dx/t; } }
  if(best==null){ const t=fall(b.y), lx=b.x+vx*t; for(const p of PITS) if(s>0?lx>p.a-10&&lx<p.b+b.r+24&&b.x<p.a+30:lx<p.b+10&&lx>p.a-b.r-24&&b.x>p.b-30){ const want=((s>0?p.b+b.r+46:p.a-b.r-46)-b.x)/t; if(Math.abs(want)<Math.abs(vx)*1.55+140) best=want; break; } }
  return best==null?r:[(best-(b.vx||0))/m,r[1]]; }; })(ledgeAssist);
stepBall=(function(_s){ return function(dt){ const b=ball, r=_s.apply(this,arguments), o=b.hopLow; if(o){ o.t-=dt; if(o.t<=0||o.t<0.75&&shellStanding(b)||o.s*(b.x-o.k.x-o.k.w/2)>o.k.w/2+b.r) b.hopLow=null; else if(b.y+b.r<o.k.y+4&&b.vx*o.s<340) b.vx=o.s*340; } return r; }; })(stepBall);
// ───────── 솟구치는 촛농: 구덩이에서 끓어오르다가(예고) 높이 솟았다 떨어진다
const JET={per:2.5,warn:0.55,air:1.15,h:330,r:25};
function jetY(j){ const u=((T+j.ph)%JET.per)/JET.per*JET.per; if(u<JET.per-JET.air) return {warn:clamp((u-(JET.per-JET.air-JET.warn))/JET.warn,0,1),y:null}; const v=(u-(JET.per-JET.air))/JET.air; return {warn:0,y:j.top+90-Math.sin(v*Math.PI)*(JET.h+90),up:v<0.5,v}; }
stepMech=(function(_s){ return function(dt){ _s.apply(this,arguments); if(!JETS.length||titleOn) return; const f=focus(); for(const j of JETS){ if(Math.abs(j.x-f.x)>1100) continue; const q=jetY(j); if(q.warn>0&&!j.said){ j.said=true; sndAt(j.x,()=>sndGoo(0.8)); } if(q.y!=null&&j.said){ j.said=false; sndAt(j.x,()=>{ if(AC) tone(AC.currentTime,0.3,'sine',180,520,0.1); }); } if(q.y==null) continue; if(Math.random()<dt*26) parts.push({x:j.x+rnd(-14,14),y:q.y+16,vx:rnd(-30,30),vy:rnd(40,120),life:0.45,max:0.45,col:'#ffb35c',size:rnd(5,10),g:500});
  if(state==='shell'){ if(Math.hypot(ball.x-j.x,ball.y-q.y)<ball.r+JET.r-6&&!damageImmune(ball)){ window.LASTHIT={k:'drip',t:T}; hurtShell(Math.sign(ball.x-j.x)||1,j.x,q.y); ball.inv=Math.max(ball.inv,LEAP.inv); ball.vx=Math.max(ball.vx,320); } } else if(state==='flesh') for(const d of drops) if(d.inv<=0&&Math.hypot(d.x-j.x,d.y-q.y)<d.r+JET.r-6){ window.LASTHIT={k:'drip',t:T}; hurtFlesh(d,1); break; } } }; })(stepMech);
function drawJet(j){ const q=jetY(j); if(q.warn>0){ ctx.save(); for(let i=0;i<5;i++){ const a=T*9+i*1.3; ctx.fillStyle=i%2?'#ffd27a':'#ff9a3d'; ctx.globalAlpha=q.warn; ctx.beginPath(); ctx.arc(j.x+(i-2)*15,j.top+34-Math.abs(Math.sin(a))*34*q.warn,6+5*q.warn,0,TAU); ctx.fill(); } ctx.restore(); return; } if(q.y==null) return;
  const R=JET.r*1.16; ctx.save(); ctx.translate(j.x,q.y); const g=ctx.createRadialGradient(0,0,R*0.4,0,0,R*2.3); g.addColorStop(0,'rgba(255,190,90,.65)'); g.addColorStop(1,'rgba(255,170,70,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R*2.3,0,TAU); ctx.fill(); if(!q.up) ctx.scale(1,-1); ctx.beginPath(); ctx.arc(0,0,R,Math.PI,0,false); ctx.bezierCurveTo(R,R*0.9,R*0.3,R*1.2,0,R*2.1); ctx.bezierCurveTo(-R*0.3,R*1.2,-R,R*0.9,-R,0); ctx.closePath(); ctx.fillStyle='#ff9a3d'; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.stroke(); ctx.fillStyle='#ffd87a'; ctx.beginPath(); ctx.arc(0,R*0.05,R*0.62,0,TAU); ctx.fill(); if(!q.up) ctx.scale(1,-1); rgFace(0,q.up?-2:2,R*1.35,'angry',{ph:0.3}); ctx.restore(); }
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); for(const j of JETS) if(j.x>x0-80&&j.x<x1+80) drawJet(j); }; })(drawMechFront);
// ───────── 점프 구간 놓기
loadLevel=(function(_l){ return function(){ JETS.length=0; LEAPS.length=0; return _l.apply(this,arguments); }; })(loadLevel);
function leapFree(a,b){ const C=MECH.chase, M=LV.M||{}; if(a<LV.start+1500||b>LV.exit-1300) return false; if(C&&C.kind!=='rise'&&b>C.x0-300&&a<C.x1+500||C&&C.kind==='rise'&&b>C.x0-300&&a<C.x1+200) return false;
  if(PITS.some(p=>p.b>a-620&&p.a<b+620)||COLL.some(c=>c.b>a-300&&c.a<b+300)||onRideWay(a-420,b+420)||rocks.some(k=>k.x+k.w>a-250&&k.x<b+330&&k.y<gY(k.x)+60&&k.y+k.h>gY((a+b)/2)-520)) return false;
  if(typeof NOOK!=='undefined'&&NOOK.list.some(n=>n.shelf.x+n.shelf.w>a-140&&n.up.a<b+140)) return false;
  if(returnSpots().some(s=>s.x>a-230&&s.x<b+230)||MECH.keys.some(k=>k.x>a-260&&k.x<b+260)||TOY.on&&TOY.on.x1>a-200&&TOY.on.x0<b+200||MECH.scales.some(s=>s.x>a-300&&s.x<b+300||s.gate.x>a-300&&s.gate.x<b+300)||MECH.launchers.some(q=>q.x>a-300&&q.x<b+300)||(MECH.sticky||[]).some(q=>q.x>a-400&&q.x<b+800)||MECH.zones.some(z=>(z.x1??z.b)>a-60&&(z.x0??z.a)<b+60&&z.type==='ice')||M.trap&&M.trap>a-900&&M.trap<b+900) return false;
  if(waxes.some(o=>o.alive&&o.x>a-120&&o.x<b+160&&(o.vault||o.type==='cage'||o.type==='plate'&&o.friend||o.hidden||o.hard))) return false; const g=gY(a-60); for(let x=a-160;x<=b+260;x+=30) if(Math.abs(gY(x)-g)>46) return false; return true; }
function leapCarve(a,b){ const i0=Math.ceil(a/DX), i1=Math.floor(b/DX); for(let i=i0;i<=i1;i++) base[i]+=1500; for(const o of waxes) if(o.alive&&!o.float&&o.x>a-60&&o.x<b+60&&o.type!=='soldier'){ if(o.type==='plate') setPlateLock(o,0); o.alive=false; o.gone=true; } for(let i=DASH.length-1;i>=0;i--) if(DASH[i].x>a-420&&DASH[i].x<b+60) DASH.splice(i,1); for(const p of pickups) if(!p.free&&p.x>a-30&&p.x<b+30&&p.y>gY(a-60)-90) p.alive=false; }
function leapClear(a,b){ for(const o of FOES.slice()) if(o.alive&&o.x>a&&o.x<b){ o.alive=false; o.gone=true; o.nodraw=true; FOES.splice(FOES.indexOf(o),1); const j=waxes.indexOf(o); if(j>=0) waxes.splice(j,1); } for(const o of waxes) if(o.alive&&o.type==='soldier'&&o.x>a&&o.x<b){ o.alive=false; o.gone=true; } }
// 모양마다 배우는 것이 다르다. w: 월드
const LEAPSET={
  one:w=>({w:210+w*22}), jet:w=>({w:250+w*14}), foe:w=>({w:220+w*18}), stones:w=>({w:700+w*40}), twin:w=>({w:2*(205+w*12)+360}) };
const LEAPORD={1:['one','foe','jet','twin','stones'],2:['jet','stones','foe','twin','one'],3:['twin','jet','foe','one','stones'],4:['stones','jet','twin','foe','jet'],5:['jet','twin','stones','foe','twin']};
function leapMake(kind,a,w){ const L=LEAPSET[kind](w).w, b=a+L, y=gY(a-60), P={kind,a,b}; leapClear(a-330,b+300); const foes=['grunt','hopper'][LEAPS.length%2];
  if(kind==='twin'){ const g=205+w*12, m0=a+g, m1=m0+360; leapCarve(a,m0); leapCarve(m1,b); makeFoe('grunt',(m0+m1)/2); P.pits=[[a,m0],[m1,b]]; GA(a-70,(m0+m1)/2,6,70,120,y); GA((m0+m1)/2,b+70,6,70,120,y); }
  else { leapCarve(a,b); P.pits=[[a,b]];
    if(kind==='stones'){ const n=2, gap=(L-n*190)/(n+1); for(let i=0;i<n;i++){ const x=a+gap+i*(190+gap); plat(x,y-14-i*26,190,w>1?{ay:26+w*7,per:3.2,ph:i*0.5}:{}); GA(x+30,x+160,3,90,10,y); } if(w>=3) JETS.push({x:a+gap*0.5,top:y,ph:0.4}); }
    else GA(a-70,b+70,7,60,150,y);
    if(kind==='jet') JETS.push({x:(a+b)/2,top:y,ph:(LEAPS.length*0.7)%JET.per});
    if(kind==='foe') makeFoe(foes,b+330); }
  LEAPS.push(P); }
function placeLeaps(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.bonus) return; const w=LV.world, first=LV.id==='s11', L=LV.exit-LV.start, have=PITS.length, want=first?2:Math.max(2,Math.round(L/LEAP.every)-have), ord=first?['one','jet']:LEAPORD[w]; let k=first?0:+LV.id[2]-1, x0=LV.start+(first?L*0.5:1700);
  const gap=(LV.exit-1500-x0)/want; for(let i=0;i<want;i++){ const c=x0+gap*(i+0.45); let done=false; for(let q=0;q<ord.length&&!done;q++){ const kind=ord[(k+q)%ord.length], W1=LEAPSET[kind](w).w; for(let d=0;d<gap*0.62&&!done;d+=60) for(const s of d?[1,-1]:[1]){ const a=Math.round((c+s*d)/DX)*DX; if(!leapFree(a,a+W1)) continue; leapMake(kind,a,w); findPits(); done=true; break; } } if(done) k++; } }
// 이어 밟기: 뛸 일이 없는 길에 졸병 셋을 튀어 오르는 거리(LEAP.step)만큼 띄워 세운다. 첫 놈을 밟으면 다음 놈 머리 위로 떨어진다. 월드가 갈수록 가운데나 끝에 가시가 섞인다
function placeChains(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.bonus) return; const w=LV.world, C=MECH.chase, st=LEAP.step; let k=+LV.id[2], n=0; const busy=x=>FOES.some(o=>o.alive&&Math.abs(o.x-x)<460)||waxes.some(o=>o.alive&&o.type==='soldier'&&Math.abs(o.x-x)<460)||PITS.some(p=>p.b>x-420&&p.a<x+420)||onRideWay(x-200,x+200)||returnSpots().some(s=>x-s.x>-200&&x-s.x<560)||FBALLS.some(o=>Math.abs(o.x-x)<420)||TOY.on&&x>TOY.on.x0-200&&x<TOY.on.x1+200||rocks.some(k=>k.x+k.w>x-190&&k.x<x+190&&k.y<gY(k.x)-30)||(MECH.sticky||[]).some(q=>Math.abs(q.x-x)<420)||MECH.keys.some(q=>Math.abs(q.x-x)<260)||LV.M&&LV.M.trap&&Math.abs(LV.M.trap-x)<900||Math.abs(gY(x+90)-gY(x-90))>46;
  const put=(x,kind)=>{ for(const o of waxes) if(o.alive&&!o.float&&!o.vault&&o.type!=='cage'&&o.type!=='ibox'&&o.type!=='soldier'&&!o.friend&&o.type!=='plate'&&Math.abs(o.x-x)<70){ o.alive=false; o.gone=true; } for(let i=DASH.length-1;i>=0;i--) if(x>DASH[i].x-60&&x<DASH[i].x+DASH[i].w+60) DASH.splice(i,1); const o=makeFoe(kind,x); o.range=0; o.prange=0; return o; };
  let run=0, x0=0; for(let x=LV.start+(LV.id==='s11'?(LV.exit-LV.start)*0.55:1500);x<LV.exit-900;x+=60){ if(busy(x)||C&&C.kind!=='rise'&&x>C.x0-200&&x<C.x0+1500){ run=0; continue; } if(!run) x0=x; run+=60; if(run<LEAP.chain-900) continue; const len=run>=2*st+60?3:run>=st+60?2:1; if(x-x0<(len-1)*st) continue; if(len<3&&!busy(x+60)&&x+60<LV.exit-900) continue; for(let i=0;i<len;i++) put(x0+30+i*st,w>=2&&len===3&&i===(k%2?1:2)&&k%3!==0?'spiky':w>=3&&i===0&&k%4===1?'hopper':'grunt'); k++; n++; run=0; x+=700; } return n; }
// 몬스터는 하나씩 또렷하게: 옆에서 부딪히면 다치므로, 한 번에 읽고 뛸 수 있는 만큼만 둔다(밟고 이어 뛰는 행진은 그대로 둔다)
function thinFoes(){ if(!LV||!/^s\d\d$/.test(LV.id)||LV.id==='s53') return; const A=waxes.filter(o=>o.alive&&o.type==='soldier'&&!o.boss&&!o.hero&&!o.capture).sort((a,b)=>a.x-b.x); let last=-1e9, pair=0; for(const o of A){ const d=o.x-last; if(d>=520||d>=170&&pair<1&&o.kind!=='spiky'){ pair=d>=520?0:pair+1; last=o.x; continue; } o.alive=false; o.gone=true; o.nodraw=true; const i=FOES.indexOf(o); if(i>=0) FOES.splice(i,1); } }
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); const live=BORN.live; BORN.live=false; try{ thinFoes(); placeLeaps(); placeChains(); } finally{ BORN.live=live; } return r; }; })(startLevel);
// ───────── 머리 위 표시: 처음 배우는 동안에만. 초록 화살표는 밟을 수 있다, 빨간 가위표는 밟으면 아프다
drawMechFront=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(titleOn||!LV||stage.cleared||state!=='shell'&&state!=='flesh'||LV.world!==1&&LV.id!=='tut') return; const f=focus(); for(const o of waxes){ if(!o.alive||o.type!=='soldier'||o.boss||o.x<x0||o.x>x1) continue; const d=o.x-f.x; if(d<-120||d>640) continue; const bad=spikyTop(o), y=o.y-(o.r||30)*1.5-26-(bad?0:Math.abs(Math.sin(T*5))*12); ctx.save(); ctx.translate(o.x,y); ctx.lineJoin=ctx.lineCap='round'; for(const [w,c] of [[13,'#fff'],[6.5,bad?'#e5484d':'#2fb36a']]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); if(bad){ ctx.moveTo(-9,-9); ctx.lineTo(9,9); ctx.moveTo(9,-9); ctx.lineTo(-9,9); } else { ctx.moveTo(-12,-6); ctx.lineTo(0,7); ctx.lineTo(12,-6); } ctx.stroke(); } ctx.restore(); } }; })(drawMechFront);

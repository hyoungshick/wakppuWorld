// ════════ 스케이트보드: 가장 빠르게 구를 때 발밑에 보드가 나타난다 ════════
// 보이고 들리는 것만 더한다. 빠르기, 충돌, 뛰는 높이는 그대로다.
//  나타남  땅에서 SKATE.on보다 빠르게 모두 0.09초 넘게 달리면 발밑에서 톡 튀어나오고, 두 발을 딛고 팔을 벌려 앞으로 기운다
//  달림    바퀴(작은 왁뿌볼)가 구르고, 땅의 기울기를 따라 눕고, 바퀴 뒤로 불꽃과 바람줄이 남는다
//  뛰기    떠 있는 동안 보드가 발밑에서 한 바퀴 돌고 내려앉을 때 다시 발에 붙는다
//  묘기    떠 있는 동안 묘기를 하나씩 바꿔 가며 한다: 킥플립, 한 바퀴 돌기, 보드 잡기, 오래 뜨면 공중제비. 발판 위에서는 불꽃을 튀기며 미끄러진다
//  똑딱이  조금 느려지면 앞코를 좌우로 까딱까딱 흔들며 나아간다
//  브레이크 더 느려지면 몸을 뒤로 젖히고 뒷코를 끌며 연기를 낸다. 다 멈추면 보드를 차올려 사라지게 한다. 벽에 부딪히면 보드만 튕겨 나간다
'use strict';
const SKATE={brk:-1,tk:0,tp:0,trick:'',tdone:false,spin:0,wh:0,said:-9,nt:0,rail:0,chain:0,mine:false,wob:0,pop:null,on:1080,off:430,k:0,v:0,ride:false,t:0,hold:0,air:0,flip:0,rot:0,tilt:0,dir:1,lost:null,tick:0,n:0,last:-9};
const SKATE_CTX=ctx;   // 카드와 지도에 쓰는 얼굴 그림(heroArt)에는 보드를 넣지 않는다
loadLevel=(function(_l){ return function(){ Object.assign(SKATE,{brk:-1,tk:0,tp:0,trick:'',tdone:false,spin:0,wh:0,said:-9,nt:0,rail:0,chain:0,mine:false,wob:0,pop:null,k:0,v:0,ride:false,t:0,hold:0,air:0,flip:0,rot:0,tilt:0,dir:1,lost:null,tick:0,n:0,last:-9}); return _l.apply(this,arguments); }; })(loadLevel);
// 판의 색: 몸 색과 겹치지 않게 친구마다 짝이 되는 색
const SKATE_COL={wakppu:'#ff86a4',sparkle:'#7f8df2',torr:'#ffc247',chewy:'#5fcdb0',rainbow:'#ff9fc4'};
function skateCol(){ if(typeof goldBoard==='function'&&goldBoard()) return '#ffd23f'; return SKATE_COL[COMPID]||'#ff86a4'; }
function skateOk(){ const b=ball; return state==='shell'&&!b.cling&&!b.stick&&!b.wk&&!(b.frz>0)&&!ITEM.act.wing&&!stage.cleared&&(b.sqz??1)>0.7; }
Object.assign(I18N.ko,{skN:(n,p)=>'묘기 '+n+'번! +'+p,skOops:'앗, 삐끗!',skHint:'떠 있을 때 톡톡 치면 묘기!'});
Object.assign(I18N.en,{skN:(n,p)=>n+' trick'+(n>1?'s':'')+'! +'+p,skOops:'Whoops!',skHint:'Tap in the air for tricks!'});
Object.assign(I18N.ko,{skKick:'킥플립!',skSpin:'한 바퀴 빙글!',skGrab:'보드 잡기!',skFlip:'공중제비!',skGrind:'레일 타기!'});
Object.assign(I18N.en,{skKick:'Kickflip!',skSpin:'360 spin!',skGrab:'Grab!',skFlip:'Front flip!',skGrind:'Grind!'});
const TRICKS=['kick','spin','grab'], TRICK_T={kick:0.46,spin:0.55,grab:0.6,flip:0.78};
function skateDust(x,y,n,v,cols){ for(let i=0;i<n;i++) parts.push({x:x+rnd(-8,8),y,vx:v*rnd(0.3,1),vy:-rnd(20,150),life:0.5,max:0.5,col:pick(cols||['rgba(255,255,255,.9)','rgba(255,244,230,.85)']),size:rnd(5,11),g:-60}); }
function skateStart(){ const S1=SKATE, b=ball; Object.assign(S1,{chain:0,mine:false,wob:0,ride:true,hold:0,t:0,air:0,flip:0,brk:-1,tk:0,trick:'',tdone:false,spin:0,wh:0,dir:Math.sign(b.vx)||1,lost:null}); if(T-S1.last<2.5){ S1.last=T; return; } S1.last=T; S1.n++;
  const y=gY(b.x)-6; for(let i=0;i<10;i++) parts.push({x:b.x+rnd(-26,26),y,vx:-S1.dir*rnd(40,260)+b.vx*0.5,vy:-rnd(60,260),life:0.5,max:0.5,col:pick(['#fff','#ffe58a',skateCol()]),size:rnd(4,8),g:500,star:i%2===0}); bursts.push({x:b.x,y,t:0,r:84,ring:true}); vib([8,14,10]); setFace('proud',1.1);
  if(AC){ fxPlay('fx_wood',0.5,1.5); fxPlay('fx_snap',0.35,1.2,0.05); tuned('fx_marimba',4,qt(),0.09); tuned('fx_marimba',7,qt()+0.07,0.1); } if(S1.n%3===1) say('yahoo'); }
// neat: 브레이크를 다 걸고 스스로 차올렸다. 아니면 부딪혀 놓쳤다
function skateEnd(neat){ const S1=SKATE, b=ball; S1.ride=false; S1.brk=-1; S1.lost={x:b.x,y:b.y+b.r*0.8,vx:neat?b.vx+S1.dir*20:(b.vx||0)*0.45-S1.dir*70,vy:neat?-560:-300,a:S1.tilt,va:neat?S1.dir*14:-S1.dir*9,t:0,r:b.r,col:skateCol(),neat:!!neat}; if(neat){ S1.last=T; sparkle(b.x,b.y+b.r,6); if(state==='shell') setFace('wink',0.9); if(AC){ fxPlay('fx_wood',0.4,1.7); tuned('fx_marimba',7,qt(),0.07); } } }
function skateBrake(){ const S1=SKATE; S1.brk=0; if(AC){ const t=AC.currentTime, f=noise(t,0.42,'bandpass',2600,5,0.085); if(f&&f.frequency) f.frequency.exponentialRampToValueAtTime(900,t+0.42); fxPlay('fx_wood',0.3,0.9); } }
function skateTrick(){ const S1=SKATE, b=ball, h=Math.max(0,groundLine(b.x)-b.y-b.r), left=(-b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+2*G*h)))/G; if(left<0.3) return; S1.nt=(S1.nt||0)+1; S1.trick=left>0.95&&S1.nt%2===0?'flip':TRICKS[S1.nt%3]; S1.flip=0; S1.tdone=false; if(AC) fxPlay('fx_dash',0.35,1.5); }
// ───── 묘기는 놀이다: 보드를 타고 떠 있을 때 톡 칠 때마다 다른 묘기를 이어 붙인다. 마지막 묘기를 다 돌고 내려앉으면 점수와 조각과 게이지를 얻고, 도는 중에 닿으면 그 줄은 사라진다.
// 아무것도 안 하면 저절로 한 번만 돈다(점수 없음). 그래서 몰라도 손해가 없고, 알면 더 많이 얻는다
function skateTap(){ const S1=SKATE; if(!S1.ride||S1.air<0.05||state!=='shell') return false; if(S1.mine&&S1.trick&&S1.flip<0.5) return true; S1.mine=true; S1.chain++; S1.nt++; S1.trick=S1.chain%4===0?'flip':TRICKS[S1.nt%3]; S1.flip=0; S1.tdone=false; if(AC){ fxPlay('fx_dash',0.4,1.3+S1.chain*0.12); tuned('fx_glock',Math.min(9,S1.chain*2),0,0.1); } vib(8); sparkle(ball.x,ball.y,5); return true; }
function skateBank(clean){ const S1=SKATE, b=ball, n=S1.chain; S1.chain=0; S1.mine=false; if(!n) return; if(!clean){ JUDGE.push({x:b.x,y:b.y-80,t:0,k:'skOops'}); setFace('shock',0.8); S1.wob=1; if(AC) fxPlay('fx_wood',0.5,0.7); return; }
  const p=50*n*(n+1); GSX.trick=(GSX.trick||0)+p; GSX.tricks=(GSX.tricks||0)+n; if(!FV.on&&!(FV.rest>0)){ fever=Math.min(1,fever+0.07*n); feverT=T; } combo=(comboT>0?combo:0)+n; comboT=2.4; S1.pop={n,p,t:0,x:b.x,y:b.y-96}; for(let i=0;i<Math.min(8,n*2);i++) pickups.push({x:b.x,y:b.y-20,vx:b.vx*0.9+rnd(-160,160),vy:-rnd(260,480),free:true,t:0,ph:i,alive:true}); if(n>=3){ confetti(10+n*4); say('yahoo',true); setFace('proud',1.2); shake=Math.max(shake,5); } if(AC) for(let i=0;i<=n;i++) tuned('fx_glock',Math.min(9,2+i*2),qt()+i*0.055,0.12); }
doRelease=(function(_r){ return function(p){ if(p&&(p.hold||0)<0.22&&SKATE.ride&&SKATE.air>0.05&&!p.buffered&&skateTap()) return 0; return _r.apply(this,arguments); }; })(doRelease);
function skateStep(dt){ const S1=SKATE, b=ball, sp=Math.abs(b.vx||0), ok=skateOk(), rail=!b.on&&b.rockT===T, near=b.on||rail||b.gT<0.07||gY(b.x)-b.y-b.r<14;   // 잔물결 같은 땅에서 살짝 뜨는 것은 달리는 중으로 친다
  if(!S1.ride){ S1.hold=!ok||sp<700?0:sp>S1.on?S1.hold+(near?dt:0):Math.max(0,S1.hold-dt); if(S1.hold>0.09&&near) skateStart(); }
  else { S1.t+=dt; const back=(b.vx||0)*S1.dir<-60; if(!ok||back||S1.air>2.4) skateEnd(false); else if(S1.brk>=0){ S1.brk+=dt; if(sp>760||!near) S1.brk=-1; else if(S1.brk>0.5) skateEnd(true); } else if(near&&sp<S1.off) skateBrake(); }
  S1.wob*=Math.exp(-dt*3.5); if(S1.pop&&(S1.pop.t+=dt)>1.2) S1.pop=null;
  S1.v+=((S1.ride?1:0)-S1.k)*420*dt; S1.v*=Math.exp(-dt*22); S1.k=clamp(S1.k+S1.v*dt,0,1.25); if(!S1.ride){ S1.k=0; S1.v=0; }
  if(S1.ride){ const g=rail?0:Math.atan2(gY(b.x+30)-gY(b.x-30),60), y=b.y+b.r*0.96; S1.rot=(S1.rot+b.vx*dt/(b.r*0.24))%(TAU*40);
    const tk=near&&S1.brk<0&&sp<1000&&!rail?clamp((1000-sp)/170,0,1):0; S1.tk+=(tk-S1.tk)*Math.min(1,dt*8); const o=Math.floor(S1.tp/Math.PI); S1.tp=(S1.tp+dt*TAU*(1.5+sp/900))%(TAU*40); if(S1.tk>0.5&&Math.floor(S1.tp/Math.PI)!==o){ skateDust(b.x+S1.dir*b.r*0.7,y,1,-S1.dir*80); if(AC) fxPlay('fx_tock',0.17,o%2?1.35:1.75); }
    S1.wh+=((near&&sp>1650&&S1.brk<0?1:0)-S1.wh)*Math.min(1,dt*6);
    if(near){ if(S1.air>0.22){ if(AC) fxPlay('fx_wood',0.42,1.25); if(S1.trick&&(S1.tdone||S1.flip>0.7)){ bursts.push({x:b.x,y,t:0,r:120,ring:true,gold:true}); sparkle(b.x,y,12); skateDust(b.x,y,5,-S1.dir*120); setFace('happy',0.8); vib([10,16]); if(AC){ tuned('fx_glock',5,qt(),0.09); tuned('fx_glock',8,qt()+0.06,0.09); }
          if(!S1.chain&&(T-S1.said>3.2||T<S1.said)){ S1.said=T; JUDGE.push({x:b.x,y:b.y-80,t:0,k:{kick:'skKick',spin:'skSpin',grab:'skGrab',flip:'skFlip'}[S1.trick]}); } }
          if(S1.chain) skateBank(!S1.trick||S1.tdone||S1.flip>0.7); }
      S1.air=0; S1.flip=0; S1.trick=''; S1.tdone=false; const tilt=g-S1.dir*(S1.brk>=0?0.4*Math.min(1,S1.brk*9):0.2*S1.wh); S1.tilt+=(tilt-S1.tilt)*Math.min(1,dt*20); const bx=b.x-S1.dir*b.r*0.8;
      if(S1.brk>=0){ if(Math.random()<dt*70) skateDust(bx,y,1,S1.dir*200); if(Math.random()<dt*40) parts.push({x:bx,y:y-2,vx:S1.dir*rnd(80,300),vy:-rnd(30,160),life:0.3,max:0.3,col:pick(['#ffd65a','#ff9a4a']),size:rnd(3,5),g:700,star:true}); }
      else if(Math.random()<dt*(rail?120:sp>1000?34:12)) parts.push({x:bx,y:y-3,vx:-S1.dir*rnd(40,rail?420:240),vy:-rnd(30,rail?260:190),life:0.36,max:0.36,col:pick(['#ffd65a','#fff3c4','#ffab5c']),size:rnd(2.5,rail?7:5),g:700,star:true});
      if(rail){ S1.rail=(S1.rail||0)+dt; if(S1.rail>0.16&&S1.rail-dt<=0.16&&(T-S1.said>3.2||T<S1.said)){ S1.said=T; JUDGE.push({x:b.x,y:b.y-80,t:0,k:'skGrind'}); if(AC) noise(AC.currentTime,0.3,'bandpass',3400,7,0.05); } } else S1.rail=0;
      S1.tick+=sp*dt; if(S1.tick>330){ S1.tick=0; if(AC) fxPlay('fx_tick',0.16,0.75+(sp/6000)); } }
    else { S1.air+=dt; S1.rail=0; if(!S1.mine&&S1.air>0.2&&S1.air-dt<=0.2) skateTrick(); if(S1.air>0.3&&S1.air-dt<=0.3&&LV&&/^s/.test(LV.id)) hintOnce('skateTrick',tr('skHint')); if(S1.trick){ S1.flip=Math.min(1,S1.flip+dt/TRICK_T[S1.trick]); if(S1.flip>=1&&!S1.tdone){ S1.tdone=true; if(S1.mine) S1.trick=''; } }
      S1.tilt+=(clamp(b.vy/2600,-0.32,0.3)*S1.dir-S1.tilt)*Math.min(1,dt*9); } }
  const L=S1.lost; if(L){ L.t+=dt; L.vy+=1500*dt; L.x+=L.vx*dt; L.y+=L.vy*dt; L.a+=L.va*dt; const g=gY(L.x)-10; if(L.y>g&&L.vy>0){ if(L.neat){ skateDust(L.x,g-10,3,40,['#fff','#ffe58a',L.col]); S1.lost=null; return; } L.y=g; L.vy*=-0.45; L.va*=0.5; } if(L.t>0.9) S1.lost=null; } }
stepMech=(function(_s){ return function(dt){ _s(dt); if(!titleOn&&LV) skateStep(dt); }; })(stepMech);
// 판: 왁스를 굳혀 만든 양끝이 들린 판. (0,0)은 판 윗면 가운데, 바퀴 밑이 r*0.46
function drawBoard(r,col,rot,sy){ const w=r*1.2, h=r*0.2; ctx.lineJoin='round'; ctx.lineCap='round';
  ctx.save(); ctx.scale(1,sy); const under=sy<0; ctx.strokeStyle=INK; ctx.lineWidth=Math.max(2.4,r*0.08);
  for(const q of [-1,1]){ ctx.fillStyle='#cfd3e6'; ctx.beginPath(); ctx.roundRect(q*w*0.56-r*0.08,h*0.6,r*0.16,r*0.12,3); ctx.fill(); ctx.stroke(); ctx.save(); ctx.translate(q*w*0.56,r*0.31); ctx.rotate(rot); ctx.fillStyle='#fff6e6'; ctx.beginPath(); ctx.arc(0,0,r*0.17,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(0,0,r*0.075,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(91,74,68,.55)'; ctx.lineWidth=Math.max(1.2,r*0.035); ctx.beginPath(); ctx.moveTo(-r*0.11,0); ctx.lineTo(r*0.11,0); ctx.stroke(); ctx.restore(); ctx.strokeStyle=INK; ctx.lineWidth=Math.max(2.4,r*0.08); }
  const deck=()=>{ ctx.beginPath(); ctx.moveTo(-w*1.12,-r*0.2); ctx.quadraticCurveTo(-w*0.96,0,-w*0.7,0); ctx.lineTo(w*0.7,0); ctx.quadraticCurveTo(w*0.96,0,w*1.12,-r*0.2); ctx.quadraticCurveTo(w*1.2,-r*0.09,w*1.1,h*0.1); ctx.quadraticCurveTo(w*0.98,h,w*0.7,h); ctx.lineTo(-w*0.7,h); ctx.quadraticCurveTo(-w*0.98,h,-w*1.1,h*0.1); ctx.quadraticCurveTo(-w*1.2,-r*0.09,-w*1.12,-r*0.2); ctx.closePath(); };
  deck(); ctx.fillStyle=col; ctx.fill(); ctx.save(); deck(); ctx.clip(); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.fillRect(-w*1.3,-r*0.24,w*2.6,r*0.29); ctx.fillStyle='rgba(255,255,255,.9)'; for(const q of [-0.42,0,0.42]) ctx.fillRect(q*w-r*0.05,-r*0.3,r*0.1,r*0.6); ctx.restore(); deck(); ctx.stroke(); if(under){ ctx.fillStyle='#ffe58a'; star5(ctx,0,h*0.5,r*0.13,r*0.055); ctx.fill(); }
  ctx.restore(); }
const skEase=u=>u*u*(3-2*u);
drawBall=(function(_d){ return function(){ const S1=SKATE, b=ball, k=Math.min(1,S1.k); if(ctx!==SKATE_CTX||!S1.ride||k<0.02||state!=='shell') return _d.apply(this,arguments); const r=b.r, lift=r*0.46*k, cx=b.x, cy=b.y+r*0.98, dir=S1.dir, tr=S1.air>0?S1.trick:'', u=skEase(S1.flip), hump=Math.sin(S1.flip*Math.PI), fast=clamp((Math.abs(b.vx)-900)/300,0,1);
  // 무지개 꼬리: 가장 빠를 때 앞바퀴를 들고 달린다
  ctx.save(); ctx.lineCap='round'; if(S1.wh>0.05){ const C=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff']; C.forEach((c,i)=>{ ctx.strokeStyle=c; ctx.globalAlpha=0.75*S1.wh; ctx.lineWidth=r*0.17; ctx.beginPath(); for(let q=0;q<=8;q++){ const x=cx-dir*(r*0.8+q*r*0.55*S1.wh); ctx.lineTo(x,cy-r*1.35+i*r*0.17+Math.sin(T*14-q*0.8)*q*r*0.035); } ctx.stroke(); }); ctx.globalAlpha=1; }
  for(let i=0;i<4;i++){ const v=(T*3.2+i*0.27)%1, L=r*(0.7+0.9*hsh(i*7+S1.n)); ctx.strokeStyle='rgba(255,255,255,'+0.75*k*fast*(1-v)+')'; ctx.lineWidth=3.4-i*0.5; const x=cx-dir*(r*1.25+v*r*1.5), y=cy-r*(0.1+i*0.42); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-dir*L,y); ctx.stroke(); } ctx.restore();
  const sw=Math.sin(S1.tp), tk=S1.tk, brk=S1.brk>=0?Math.min(1,S1.brk*8):0;
  ctx.save(); if(tr==='flip'){ ctx.translate(cx,cy-lift-r*0.6); ctx.rotate(dir*u*TAU); ctx.translate(-cx,-cy+lift+r*0.6); }
  // 몸: 앞으로 기울고, 브레이크에서는 뒤로 젖히고, 똑딱일 때는 좌우로 까딱인다
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(S1.tilt*(brk?0.15:0.7)+dir*(0.1*fast-0.24*brk-(tr==='grab'?0.3*hump:0))+sw*0.15*tk+Math.sin(T*22)*0.3*S1.wob); if(tr==='spin'){ const c=Math.cos(u*TAU); ctx.scale(Math.abs(c)<0.3?0.3*(c<0?-1:1):c,1); } ctx.translate(-cx+sw*r*0.08*tk,-cy-lift-(tr==='kick'?r*0.16*hump:0)); const q=_d.apply(this,arguments); ctx.restore();
  // 보드: 몸 둘레의 빛무리에 묻히지 않게 몸보다 나중에 그린다
  ctx.save(); ctx.translate(cx,cy-lift); let sx=Math.min(1.12,S1.k), sy=1; if(tr==='kick'){ ctx.translate(0,r*0.42*hump); const f=Math.cos(u*TAU); sy=Math.abs(f)<0.12?0.12*(f<0?-1:1):f; } else if(tr==='spin'){ const c=Math.cos(u*TAU); sx*=Math.abs(c)<0.24?0.24*(c<0?-1:1):c; } else if(tr==='grab'){ ctx.translate(0,-r*0.12*hump); ctx.rotate(-dir*0.42*hump); }
  ctx.rotate(S1.tilt); if(tk>0.02){ ctx.rotate(-dir*0.17*tk*Math.max(0,sw)); sx*=1-0.24*tk*Math.abs(sw); } if(brk){ ctx.translate(0,-r*0.1*brk); } ctx.scale(sx,1); drawBoard(r,skateCol(),S1.rot,sy); ctx.restore(); ctx.restore();
  return q; }; })(drawBall);
// 보드 위에서는 발을 구르지 않는다: 두 발은 벌려 딛고, 팔은 벌려 균형을 잡는다
const skating=b=>b===ball&&SKATE.ride&&SKATE.k>0.3&&ctx===SKATE_CTX&&state==='shell';
heroFeet=(function(_f){ return function(b,r,on,y0){ if(!skating(b)) return _f.apply(this,arguments); const up=SKATE.air>0.1?-r*0.07:0, L=LIMB[COMPID][1]||0.8; for(const s of [-1,1]) heroNub(s*r*0.46,y0-r*0.1+up,r*0.25*L,r*0.15*L,0); }; })(heroFeet);
heroPose=(function(_p){ return function(b,on){ if(!skating(b)) return _p.apply(this,arguments); const S1=SKATE, w=Math.sin(T*9)*0.07, d=S1.dir, h=Math.sin(S1.flip*Math.PI); let L=[-1.08,-0.2+w], R=[1.08,-0.2-w]; if(d>0) L[1]-=0.22; else R[1]-=0.22; if(S1.tk>0.05){ const q=Math.sin(S1.tp)*0.42*S1.tk; L[1]+=q; R[1]-=q; } if(S1.brk>=0){ L=[-1.1,d>0?0.1:-0.55]; R=[1.1,d>0?-0.55:0.1]; } if(S1.air>0.1){ if(S1.trick==='grab'){ const G1=d>0?R:L; G1[0]*=1-0.25*h; G1[1]+=(0.95-G1[1])*h; (d>0?L:R)[1]=-0.75*h-0.2; } else if(S1.trick==='flip'){ L=[-0.8,0.45]; R=[0.8,0.45]; } else { L[1]-=0.4; R[1]-=0.4; } } return [L,R]; }; })(heroPose);
drawMechFront=(function(_d){ return function(){ _d.apply(this,arguments); const Q=SKATE.pop; if(Q){ const k=Math.max(1,0.75/(S*cam.z)), a=clamp((1.2-Q.t)/0.35,0,1), z=(Q.t<0.12?0.5+Q.t/0.12*0.7:1.2-Math.min(0.2,(Q.t-0.12)*2))*(1+Math.min(5,Q.n)*0.08); ctx.save(); ctx.globalAlpha=a; ctx.translate(focus().x,focus().y-focus().r-(58+Q.t*46)*k); ctx.scale(z*k,z*k); ctx.rotate(-0.05); ctx.font='900 30px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.lineJoin='round'; ctx.lineWidth=9; ctx.strokeStyle='#5b2d6e'; const tx=tr('skN',Q.n,Q.p); ctx.strokeText(tx,0,0); ctx.fillStyle=Q.n>=4?'#ffe14d':Q.n>=2?'#ffb1d4':'#fff'; ctx.fillText(tx,0,0); ctx.restore(); }
  const L=SKATE.lost; if(!L) return; ctx.save(); ctx.globalAlpha*=clamp((0.9-L.t)/0.35,0,1); ctx.translate(L.x,L.y); ctx.rotate(L.a); drawBoard(L.r,L.col,SKATE.rot,1); ctx.restore(); }; })(drawMechFront);

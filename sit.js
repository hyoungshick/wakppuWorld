// ════════ 앉아서 타기 ════════
// 예전에는 탈것 앞판까지 다 그린 다음에 주인공을 그려서, 썰매나 기차 위에 공이 얹힌 것처럼 보였다.
// 이제 앉는 탈것은 네 겹으로 그린다: 탈것의 뒤쪽 → 몸 → 탈것의 앞쪽(몸의 아랫부분을 덮는다) → 붙잡은 손.
//  다리는 앞으로 뻗거나 양옆으로 걸치고, 손은 고삐나 난간을 잡는다. 덜컹하면 엉덩이가 살짝 떴다가 내려앉는다
//  몸 크기는 반짝이 수에 따라 달라지므로 탈것도 몸에 맞춰 커지고, 앉는 높이도 그때그때 맞춘다
'use strict';
// lean 등을 기댄 정도, legs [엉덩이x,y,발x,y] 먼 다리와 가까운 다리, hands 손 자리(몸 반지름 단위). 오른쪽을 볼 때 기준
const SEAT={
  sled:{lean:-0.17,legs:[[0.6,0.66,1.24,0.42],[0.56,0.86,1.2,0.66]],hands:[[1.08,-0.06],[1.0,0.16]]},
  slide:{lean:-0.3,legs:[[0.6,0.6,1.14,0.46],[0.5,0.82,1.12,0.72]],hands:null},
  spoon:{lean:-0.1,legs:[[0.6,0.6,1.08,0.4],[0.52,0.84,1.04,0.62]],hands:[[0.95,0.1],[-0.9,0.3]]},
  train:{lean:-0.04,legs:null,hands:[[0.56,0.84],[-0.5,0.86]]},
  fly:{lean:0.1,legs:[null,[-0.06,0.86,0.12,1.2]],hands:[[1.06,0.2],[0.88,0.36]]}
};
const SIT={y:0,v:0,pvy:0}; loadLevel=(function(_l){ return function(){ Object.assign(SIT,{y:0,v:0,pvy:0}); return _l.apply(this,arguments); }; })(loadLevel);
// 나선 미끄럼틀에서 어느 쪽을 보고 도는가: 1 오른쪽, 0 정면, -1 왼쪽
const seatF=()=>RD.on&&RD.on.skin==='slide'?Math.cos(RD.k):1;
const seatHands=Q=>Q&&Q.hands&&!(RD.on.skin==='train'&&RD.h>6)?Q.hands:null;   // 기차에서 뛰어오르면 난간을 놓는다
const sitOn=()=>{ const r=RD.on; return r&&!RD.fly&&ctx===SKATE_CTX&&SEAT[r.skin]&&RD.t>RD_HOP*0.72?SEAT[r.skin]:null; };
const rideFit=()=>clamp(ball.r/36,0.86,1.45);                 // 몸에 맞춘 탈것의 크기
// 길에서 잰 몸 가운데의 높이: 엉덩이가 늘 자리에 닿게 한다
function sitLift(r,q){ const v=rideFit(); return r.skin==='sled'?19*v+q*1.08-60:r.skin==='train'?79*v+q*0.84-97:r.skin==='marble'?q-32:0; }
function spoonSeat(r,p){ const S1=r.big?1.5:1.15, a=0.42*p; return {S1,a,x:r.x+92*S1-104*S1*Math.cos(a),y:gY(r.x)-46*S1+104*S1*Math.sin(a)}; }
// 엉덩이의 덜컹임
stepMech=(function(_s){ return function(dt){ _s.apply(this,arguments); const on=RD.on&&SEAT[RD.on.skin]; if(!on&&Math.abs(SIT.y)<0.1) return; const b=ball, j=on?clamp((b.vy-SIT.pvy),-260,260):0; SIT.pvy=b.vy; if(on&&RD.t>RD_HOP) SIT.v-=j*0.32; SIT.v+=(-SIT.y*300-SIT.v*15)*dt; SIT.y=clamp(SIT.y+SIT.v*dt,-b.r*0.2,b.r*0.07); }; })(stepMech);
heroFeet=(function(_f){ return function(b){ if(b===ball&&sitOn()) return; const r=b===ball&&ctx===SKATE_CTX?RD.on:null; if(!r||r.skin!=='marble'||RD.t<RD_HOP) return _f.apply(this,arguments); const R=arguments[1], y0=arguments[3], up=RD.h>2;   /* 구슬 위에서는 종종걸음으로 뒷걸음질 치며 균형을 잡는다 */
  for(const s of [-1,1]){ const a=-RD.s/17+(s>0?Math.PI:0); heroNub(up?s*R*0.42:s*R*0.16+Math.cos(a)*R*0.36,y0-(up?-R*0.08:Math.max(0,Math.sin(a))*R*0.26),R*0.25,R*0.16,up?s*0.4:-Math.max(0,Math.sin(a))*0.5); } }; })(heroFeet);
handAt=(function(_h){ return function(i,b){ const Q=b===ball?sitOn():null; if(seatHands(Q)) return; return _h.apply(this,arguments); }; })(handAt);
function sitLeg(q,r,k){ if(!q) return; const kick=Math.sin(T*8+k*2)*0.025, F=seatF(), D=(1-Math.abs(F))*0.3, x0=(q[0]*F+(k?0.24:-0.24)*(1-Math.abs(F)))*r, y0=q[1]*r, x1=(q[2]*F+(k?0.3:-0.3)*(1-Math.abs(F)))*r, y1=(q[3]+kick+D)*r; ctx.lineCap='round'; const P=()=>{ ctx.beginPath(); ctx.moveTo(x0,y0); ctx.quadraticCurveTo((x0+x1)/2,Math.min(y0,y1)-r*0.02,x1,y1); }; ctx.strokeStyle=skinInk(0.8); ctx.lineWidth=r*0.3; P(); ctx.stroke(); ctx.strokeStyle=SKIN.g[1]; ctx.lineWidth=r*0.24; P(); ctx.stroke(); const down=q[3]>0.9; heroNub(x1+r*(down?0.05:0.04)*F,y1-(down?0:r*0.06),r*(down?0.25:0.17),r*(down?0.16:0.25),down?0.1:0.2*F); }
const sitFrame=()=>{ const b=ball; ctx.translate(b.x,b.y+SIT.y); ctx.rotate(RB.rot); ctx.scale((1+RB.k*0.8)*RB.s,(1-RB.k)*RB.s); };
drawBall=(function(_d){ return function(){ const r=ctx===SKATE_CTX&&state==='shell'&&!RD.fly?RD.on:null, own=r&&RIDE_FRONT[r.skin]; if(!own&&!sitOn()) return _d.apply(this,arguments); const Q=sitOn(), b=ball, in_=RD.t>RD_HOP*0.5||r.skin==='tube'; if(own&&!in_) RIDE_ART[r.skin](r,true);
  if(!Q){ const q=r.skin==='tube'?suckDraw(_d,arguments):_d.apply(this,arguments); if(own&&in_) RIDE_ART[r.skin](r,true); return q; }
  if(Q.legs){ ctx.save(); sitFrame(); sitLeg(Q.legs[0],b.r,0); ctx.restore(); }
  ctx.save(); ctx.translate(0,SIT.y); try{ _d.apply(this,arguments); } finally{ ctx.restore(); }
  if(Q.legs){ ctx.save(); sitFrame(); sitLeg(Q.legs[1],b.r,1); ctx.restore(); }
  if(own){ ctx.save(); RIDE_ART[r.skin](r,true); ctx.restore(); }
  if(seatHands(Q)){ ctx.save(); sitFrame(); const o=b.r*0.17*LIMB[COMPID][0], w=Math.sin(T*9)*0.02; Q.hands.forEach((h,i)=>{ const z=i?1.2:1; if(r.skin==='sled') sitRein(h,b.r); heroNub(h[0]*b.r,(h[1]+w)*b.r,o*z,o*0.92*z,0.3); }); ctx.restore(); } }; })(drawBall);
// 앞쪽 그림을 몸 다음에 그리는 탈것. 타고 있는 동안에는 이쪽에서만 그린다
const RIDE_FRONT={sled:1,train:1,spoon:1,tube:1};
drawMechFront=(function(_d){ return function(){ const r=RD.on, own=r&&!RD.fly&&state==='shell'&&RIDE_FRONT[r.skin]&&ctx===SKATE_CTX, k=r&&RIDE_ART[r.skin]; if(!own) return _d.apply(this,arguments); RIDE_ART[r.skin]=function(q,fr){ if(q===r&&fr) return; return k.apply(this,arguments); }; try{ return _d.apply(this,arguments); } finally{ RIDE_ART[r.skin]=k; } }; })(drawMechFront);

// ───────── 수정 썰매: 등받이와 방석, 말려 올라간 코, 두 줄의 날
const sledAt=r=>{ const on=mine(r), gone=!on&&r.off!=null, p=on?railAt(r,RD.s):gone?railAt(r,r.len-4):railAt(r,40), a=Math.atan2(p.ty,p.tx), v=on?rideFit()*1.06:1.12, lift=on?RD.h*0.84:0; return {x:p.x-p.nx*58+p.nx*lift,y:p.y-p.ny*58+p.ny*lift,a,v,on}; };
const sledRun=(dx,dy,c)=>{ const P=[[-62,-7],[-56,-1],[56,-1],[78,-8],[90,-26],[84,-40]].map(q=>[q[0]+dx,q[1]+dy]), go=()=>{ ctx.beginPath(); ctx.moveTo(P[0][0],P[0][1]); ctx.quadraticCurveTo(P[1][0],P[1][1],P[1][0]+14,P[1][1]); ctx.lineTo(P[2][0],P[2][1]); ctx.bezierCurveTo(P[3][0],P[3][1],P[4][0],P[4][1],P[5][0],P[5][1]); }; ctx.strokeStyle=M_INK; ctx.lineWidth=9; go(); ctx.stroke(); ctx.strokeStyle=c; ctx.lineWidth=4.4; go(); ctx.stroke(); };
RIDE_ART.sled=function(r,fr){ const Q=sledAt(r); ctx.save(); ctx.translate(Q.x,Q.y); ctx.rotate(Q.a); ctx.scale(Q.v,Q.v); ctx.lineCap='round'; ctx.lineJoin='round';
  if(!fr){ sledRun(7,-6,'#b9cdf6'); for(const q of [-34,34]){ ctx.strokeStyle=M_INK; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(q+6,-20); ctx.lineTo(q+8,-8); ctx.stroke(); }
    // 등받이와 방석
    rgFill(()=>{ ctx.beginPath(); ctx.moveTo(-40,-14); ctx.bezierCurveTo(-54,-30,-66,-58,-60,-74); ctx.bezierCurveTo(-54,-86,-38,-82,-34,-68); ctx.bezierCurveTo(-30,-48,-26,-28,-20,-14); ctx.closePath(); },'#ff8fb6',-46,-48,28,{w:3.4}); ctx.fillStyle='#fff3f8'; ctx.beginPath(); ctx.ellipse(-46,-56,7,17,-0.16,0,TAU); ctx.fill(); rgFill(()=>{ ctx.beginPath(); ctx.roundRect(-44,-27,86,18,9); },'#fff0c9',0,-18,30,{w:3});
    if(Q.on&&RD.h<3) for(let i=0;i<8;i++){ const u=(T*4+i/8)%1; ctx.fillStyle='rgba(238,248,255,'+0.95*(1-u)+')'; ctx.beginPath(); ctx.arc(-60-u*96,-2-Math.sin(u*Math.PI)*(20+i*5),9*(1-u*0.5),0,TAU); ctx.fill(); } }
  else { const side=()=>{ ctx.beginPath(); ctx.moveTo(-58,-46); ctx.bezierCurveTo(-46,-36,-22,-29,8,-29); ctx.bezierCurveTo(36,-29,54,-36,62,-50); ctx.bezierCurveTo(68,-64,86,-66,91,-54); ctx.bezierCurveTo(94,-44,84,-38,78,-43); ctx.bezierCurveTo(80,-24,62,-10,46,-10); ctx.lineTo(-42,-10); ctx.bezierCurveTo(-56,-14,-62,-32,-58,-46); ctx.closePath(); }; rgFill(side,'#ff9fc0',0,-20,46,{w:3.8,light:0.55});
    ctx.strokeStyle='#fff3f8'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(-50,-37); ctx.bezierCurveTo(-38,-28,-16,-22.5,8,-22.5); ctx.bezierCurveTo(34,-22.5,52,-27,62,-38); ctx.stroke(); [[-32,12],[-8,15],[16,13]].forEach(([x,h],i)=>crystal(x,-11,h,5.4,0,i)); for(const q of [-36,36]){ ctx.strokeStyle=M_INK; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(q,-11); ctx.lineTo(q+2,-2); ctx.stroke(); ctx.strokeStyle='#ffd27a'; ctx.lineWidth=3.6; ctx.stroke(); } sledRun(0,0,'#ffffff'); }
  ctx.restore(); };
// 고삐: 썰매 코에서 손까지 살짝 늘어진다
function sitRein(h,r){ const Q=sledAt(RD.on), n=[Q.x+Math.cos(Q.a)*82*Q.v+Math.sin(Q.a)*52*Q.v,Q.y+Math.sin(Q.a)*82*Q.v-Math.cos(Q.a)*52*Q.v], dx=n[0]-ball.x, dy=n[1]-ball.y-SIT.y, c=Math.cos(-RB.rot), s=Math.sin(-RB.rot), x=(dx*c-dy*s)/((1+RB.k*0.8)*RB.s), y=(dx*s+dy*c)/((1-RB.k)*RB.s); ctx.lineCap='round'; for(const [col,w] of [[M_INK,5.4],['#ffd27a',2.8]]){ ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(h[0]*r,h[1]*r); ctx.quadraticCurveTo((h[0]*r+x)/2,Math.max(h[1]*r,y)+r*0.16,x,y); ctx.stroke(); } }
// ───────── 장난감 기차: 가운데 칸 안에 들어앉는다. 칸의 앞 벽이 몸을 가리고, 두 손은 난간에 걸친다
RIDE_ART.train=(function(_t){ return function(r,fr){ const on=mine(r); if(!fr) return _t.apply(this,arguments); const gone=!on&&r.off!=null, p=on?railAt(r,RD.s):gone?railAt(r,r.len-1):railAt(r,0), v=on?rideFit():1; ctx.save(); ctx.translate(p.x,p.y+26); ctx.rotate(Math.atan2(p.ty,p.tx)); ctx.translate(0,(on?Math.sin(T*24+1)*1.6:0)+71); ctx.scale(v,v); ctx.translate(0,-71); ctx.lineJoin='round';
  rgFill(()=>{ ctx.beginPath(); ctx.moveTo(-58,-12); ctx.quadraticCurveTo(0,-4,58,-12); ctx.lineTo(48,50); ctx.lineTo(-48,50); ctx.closePath(); },'#ffd27a',0,20,40,{w:3.6,light:0.5}); ctx.beginPath(); ctx.moveTo(-62,-13); ctx.quadraticCurveTo(0,-4,62,-13); ctx.lineCap='round'; ctx.strokeStyle=M_INK; ctx.lineWidth=12; ctx.stroke(); ctx.strokeStyle='#ff8fa8'; ctx.lineWidth=6.5; ctx.stroke(); star5(ctx,0,24,15,6.6); ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.6; ctx.stroke();
  const s=on?RD.s:gone?r.len:0; for(const q of [-28,28]){ rdEll(q,56,15,15,'#fff6e6',3.2); const w=s/15+1; ctx.beginPath(); ctx.moveTo(q,56); ctx.lineTo(q+Math.cos(w)*12,56+Math.sin(w)*12); ctx.stroke(); } ctx.restore(); }; })(RIDE_ART.train);

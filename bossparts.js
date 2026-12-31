// ════════ 결합형 보스: 여러 부위가 따로 움직이고 따로 부서진다 ════════
// 부위마다 스프링으로 따라붙어 출렁이고, 부위가 하나 부서질 때마다 보스의 움직임이 바뀐다.
// 공격마다 예고(bp.tele)와 틈(bp.win)을 기록해 두어, 검증 도구가 사람이 반응할 시간이 있는지 잰다.
for(const k of ['b1','b2','b3','b4']) delete BOSSART[k];

const BPLOG={tele:[],win:[],hits:0,hurts:0,hurtsAll:0};   // 예고 시간과 틈의 길이(초), 검증용
function bpTele(s){ BPLOG.tele.push(+s.toFixed(2)); }
function bpWin(s){ BPLOG.win.push(+s.toFixed(2)); }
{ const _hs=hurtShell; hurtShell=function(){ BPLOG.hurtsAll++; if(LV&&LV.boss) BPLOG.hurts++; return _hs.apply(this,arguments); }; }
{ const _hf=hurtFlesh; hurtFlesh=function(){ BPLOG.hurtsAll++; if(LV&&LV.boss) BPLOG.hurts++; return _hf.apply(this,arguments); }; }

// 부딪는 방향의 속도 × 무게: 본편과 같은 충격량
// 보스 부위는 덜 세게 쳐도 들어간다(필요한 세기를 약 25% 낮춤). 조준 예측(play.js)도 같은 배율을 쓴다
const BOSS_JK=1.35;
function bpJ(b,h){ const vn=b.vx*h.nx+b.vy*h.ny; return Math.max(0,-vn)*(1+b.size*0.02)*(b.launchT>0&&!b.on?1.45:1)*SKIN.pw*BOSS_JK; }
function bpPart(o){ const p=addWax(bossBase(Object.assign({type:'boss',round:true,float:true,thr:1e9,hp:1},o))); p.cr=[]; p.vx=0; p.vy=0; p.flash=0; return p; }
function bpSpring(p,tx,ty,k,d,dt){ p.vx+=((tx-p.x)*k-p.vx*d)*dt; p.vy+=((ty-p.y)*k-p.vy*d)*dt; { const v=Math.hypot(p.vx,p.vy); if(v>2600){ p.vx*=2600/v; p.vy*=2600/v; } }   /* 멀리 있는 팔이 눈에 보이지 않는 속도로 끌려오지 않게 */ p.x+=p.vx*dt; p.y+=p.vy*dt; }
function bpOuch(b,h){ solid(b,h,0.6); if(b.inv<=0) hurtShell(h.nx>=0?1:-1,b.x-h.nx*b.r,b.y-h.ny*b.r); return 'done'; }
function bpNope(p,b,h){ nope(b,h); p.flash=1; if(typeof bossWhy==='function') bossWhy(p,b,h); return 'done'; }
function bpBreak(B,p,big){ p.alive=false; BPLOG.hits++; if(p.round) shardsCircle(p.x,p.y,p.r,p.col,p.x,p.y,0,-200); else shardsRect(p,p.x,p.y,0,-200); bossHit(B,p.x,p.y,big); }
function bpCrack(B,p,b,h){ BPLOG.hits++; addCrack(p,b.x-h.nx*b.r,b.y-h.ny*b.r); bossHit(B,b.x-h.nx*b.r,b.y-h.ny*b.r,false); p.flash=1; }
function bpStars(x,y,r){ ctx.fillStyle='#ffe07a'; ctx.strokeStyle=M_INK; ctx.lineWidth=2; for(let i=0;i<4;i++){ const a=T*4+i*TAU/4; star5(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r*0.35,9,4); ctx.fill(); ctx.stroke(); } }
function bpGlow(x,y,r,k){ if(k<=0) return; ctx.strokeStyle='rgba(255,90,70,'+(0.35+0.5*k*(0.5+0.5*Math.sin(T*24)))+')'; ctx.lineWidth=6; ctx.setLineDash([10,8]); ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
function bpFlash(p){ if(p.flash>0){ ctx.strokeStyle='rgba(255,255,255,'+p.flash+')'; ctx.lineWidth=8; ctx.beginPath(); ctx.arc(p.x,p.y,(p.r||40)+6,0,TAU); ctx.stroke(); p.flash=Math.max(0,p.flash-0.05); } }
function bpCracks(p){ ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=2.5; for(const l of p.cr){ ctx.beginPath(); ctx.moveTo(p.x+l[0][0],p.y+l[0][1]); for(let i=1;i<l.length;i++) ctx.lineTo(p.x+l[i][0],p.y+l[i][1]); ctx.stroke(); } }
function bpShadow(x,w,k){ const y=gY(x); ctx.fillStyle='rgba(90,40,60,'+(0.18+0.25*k)+')'; ctx.beginPath(); ctx.ellipse(x,y-2,w,w*0.18,0,0,TAU); ctx.fill(); }
// 지금 화면에 보이는 세계 x 범위
function bpView(){ const a=w2s(cam.x,0)[0], k=w2s(cam.x+100,0)[0]-a; if(!(k>0)) return [-1e9,1e9]; return [cam.x-(W/2)/k*100,cam.x+(W/2)/k*100]; }
function bpRedef(id,build){ const L=LEVELS[id]; L.build=()=>{ build(L.M); fillExt(L.M,L.world); }; }

// ════════ 보스의 세기 ════════
// 박자표 하나로 정한다. 그림(bossrig.js)과 움직임이 같은 예고 시간을 쓴다. 예고는 0.5초보다 짧지 않게, 틈은 1.4초보다 짧지 않게 둔다
const BT={eye:0.85,charge:720,dizzy:1.9,arm:0.6,armStuck:1.8,open:2.5,hand:0.62,sweep:0.58,clap:0.56,sweepV:1080,handStuck:1.75,tired:1.45,clapStuck:1.6};
// 땅울림: 내려찍거나 내려앉으면 땅이 솟구쳐 양옆으로 달려간다. 뛰어넘어야 한다. 전에는 고리 그림만 있고 아프지 않았다
const BWAVE=[];
function bossWave(x,o){ o=o||{}; for(const s of o.dir?[o.dir]:[-1,1]) BWAVE.push({x:x+s*(o.from||60),s,v:o.v||470,t:0,life:o.life||1.15,h:o.h||54,hit:false}); }
function waveH(w){ return w.h*Math.min(1,w.t/0.12)*clamp((w.life-w.t)/0.3,0,1); }
stepMech=(function(_s){ return function(dt){ _s.apply(this,arguments); if(!BWAVE.length) return; const B=MECH.boss; if(!B||B.dead||B.phase&&B.phase!=='fight'||stage.cleared){ BWAVE.length=0; return; }
  for(let i=BWAVE.length-1;i>=0;i--){ const w=BWAVE[i]; w.t+=dt; w.x+=w.s*w.v*dt; if(w.t>w.life||w.x<60||w.x>LEN-60){ BWAVE.splice(i,1); continue; } const h=waveH(w), y=gY(w.x); if(Math.random()<dt*40) parts.push({x:w.x+rnd(-16,16),y:y-h*0.6,vx:-w.s*rnd(20,140),vy:-rnd(60,230),life:0.45,max:0.45,col:CRUST.low[clamp(LV.world||1,1,5)],size:rnd(5,11),g:900});
    if(w.hit||h<20) continue; const meet=q=>Math.abs(q.x-w.x)<q.r*0.6+20&&y-(q.y+q.r)<h*0.72; if(state==='shell'){ if(meet(ball)&&!damageImmune(ball)&&ball.inv<=0){ w.hit=true; hurtShell(w.s,ball.x-w.s*ball.r,ball.y+ball.r*0.5); } } else if(state==='flesh') for(const q of drops) if(q.inv<=0&&meet(q)){ w.hit=true; hurtFlesh(q,w.s); break; } } }; })(stepMech);
loadLevel=(function(_l){ return function(){ BWAVE.length=0; return _l.apply(this,arguments); }; })(loadLevel);
drawMechFront=(function(_d){ return function(){ _d.apply(this,arguments); for(const w of BWAVE){ const h=waveH(w), y=gY(w.x), W0=clamp((LV&&LV.world)||1,1,5); if(h<2) continue; ctx.save(); ctx.translate(w.x,y+3); ctx.scale(w.s,1); ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(-58,0); ctx.quadraticCurveTo(-22,-h*0.35,2,-h*0.95); ctx.quadraticCurveTo(12,-h*1.25,34,-h*1.02); ctx.quadraticCurveTo(18,-h*0.82,20,-h*0.5); ctx.quadraticCurveTo(24,-h*0.15,40,0); ctx.closePath(); ctx.fillStyle=CRUST.low[W0]; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=4; ctx.stroke(); ctx.strokeStyle='#fff'; ctx.lineWidth=5; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(-18,-h*0.42); ctx.quadraticCurveTo(0,-h*0.9,18,-h*1.0); ctx.stroke(); ctx.restore(); } }; })(drawMechFront);
// 큰 공격(돌진, 내려찍기, 덮치기)은 세 칸이다. 성한 껍질은 그래도 한 번에 깨지지 않는다(rules.js)
function bpSmash(b,h){ return withHit(3,()=>bpOuch(b,h)); }

// ───────── 1. 풍선 대장: 풍선 셋, 곤돌라, 대장, 방패가 한 몸으로 난다 ─────────
// 하늘: 높이 떠서 탄을 부채꼴로 흩뿌리다가 낮게 내려와 스쳐 지나간다. 낮을 때 아래에서 쏘아 풍선을 하나씩 터뜨린다.
// 하나 터질 때마다 배가 기울고, 오르내림이 빨라지고, 탄이 많아진다.
// 땅: 추락한 대장은 방패를 앞세워 돌진한다. 질주로 방패를 깨거나 등 뒤를 치고, 벽에 부딪혀 넘어지면 마구 친다.
bpRedef('b1',M=>{ spring(300); spring(3300); GL(600,1000,4); GL(2600,3000,4);
  const cx=1800, gy0=gY(cx);
  const gon=bpPart({round:false,w:230,h:64,x:cx,y:gy0-185,col:'#e8b47c'});
  const gen=bpPart({r:66,x:cx,y:gy0-247,col:'#f3e6d4',hp:1});   /* 보스 체력은 짧고 굵게: 풍선 셋, 방패, 본체 한 번 */
  const shield=bpPart({r:54,x:cx+90,y:gy0-230,col:'#c0574c'});
  const offs=[[-200,-140],[0,-205],[200,-140]];
  const balloons=offs.map(([dx,dy],i)=>bpPart({r:54,x:cx+dx,y:gon.y+dy,col:['#f6c6cf','#ffd96e','#c4dbf5'][i],dx,dy}));
  const B={o:gen,gon,gen,shield,balloons,ph:'air',t:0,sx:cx,sy:gon.y,svx:0,svy:0,tilt:0,bomb:2.2,bombT:0,cy:null,side:1,swing:0,swingT:0,shellCol:'#f6e7d2',
    left(){ return [balloons.filter(p=>p.alive).length+(shield.alive?1:0)+Math.max(0,gen.hp),5]; },
    step(dt){ if(B.dead) return; B.t+=dt; const f=focus(); const popped=balloons.filter(p=>!p.alive).length;
      if(B.ph==='air'){
        // 하늘의 리듬: 높이 떠서 탄을 흩뿌린다 -> 내리꽂듯 내려온다 -> 낮게 스치며 쉰다(풍선을 치기 좋은 때) -> 다시 오른다.
        // 높을 때는 피하고, 낮게 내려왔을 때 뛰어올라 풍선을 터뜨린다. 풍선이 터질수록 리듬이 빨라지고 탄이 많아진다.
        B.cy=B.cy||{ph:'hi',t:0,alt:0,shot:0}; const C=B.cy; C.t+=dt; const fast=1+popped*0.18, last=popped>=2;
        const HI={hi:2.2/fast,dive:0.65,lo:Math.max(1.5,2.3-popped*0.35),up:0.7};
        if(C.t>HI[C.ph]){ C.ph={hi:'dive',dive:'lo',lo:'up',up:'hi'}[C.ph]; C.t=0; C.shot=0; if(C.ph==='dive'){ sndBoing(0.6); C.dir=Math.sign(f.x-B.sx)||1; C.x0=B.sx; } }
        const altT={hi:0,dive:1,lo:1,up:0}[C.ph]; C.alt+=(altT-C.alt)*Math.min(1,dt*(C.ph==='dive'?4.5:C.ph==='up'?2.2:3));
        // 좌우: 높을 때는 주인공 위로 따라오고, 내려올 때는 주인공 쪽으로 내리꽂은 뒤 그대로 가로질러 스쳐 지나간다(옆에서 풍선을 칠 틈)
        const tx=C.ph==='dive'||C.ph==='lo'?clamp(C.x0+C.dir*(260+700*Math.min(1,(C.ph==='lo'?C.t/HI.lo:0)+0.15)),900,2700):clamp(f.x,900,2700), ty=gY(B.sx)-(300-(last?185:168)*C.alt)+Math.sin(T*1.7)*12;
        B.svx+=(clamp((tx-B.sx)/240,-1,1)*(240+popped*75)-B.svx)*Math.min(1,dt*2.6); B.sx+=B.svx*dt; B.sy+=(ty-B.sy)*Math.min(1,dt*(C.ph==='dive'?5:2));
        const tl=balloons.reduce((a,p,i)=>a+(p.alive?0:(i-1)*0.22),0)+(popped===1&&!balloons[1].alive?0.18:0); B.tilt+=(tl+B.svx*0.0004-B.tilt)*Math.min(1,dt*3);
        gon.x=B.sx; gon.y=B.sy; gen.x=B.sx+Math.sin(B.tilt)*-50; gen.y=B.sy-62;
        // 마지막 하나 남은 풍선은 곤돌라 위에 숨지 않고 밧줄을 늘여 양옆으로 크게 흔들리며 내려온다(옆에서 뛰어올라 칠 수 있게)
        for(const p of balloons){ if(!p.alive) continue; const c=Math.cos(B.tilt), s=Math.sin(B.tilt), dx=last?Math.sin(T*1.3)*220:p.dx, dy=last?p.dy*0.72:p.dy; bpSpring(p,B.sx+dx*c-dy*s+Math.sin(T*2+p.dx)*10,B.sy+dx*s+dy*c,55,5,dt); }
        B.side=Math.sign(f.x-gen.x)||1; bpSpring(shield,gen.x+B.side*84,gen.y+16,160,14,dt);
        // 탄: 높이 떠 있을 때만. 곤돌라 바닥이 빨갛게 깜박인 뒤(예고) 주인공 쪽으로 부채꼴로 흩뿌린다.
        // 한 번은 주인공을 겨누고, 다음 번은 주인공 양옆을 막는다(가만히 있으면 맞고, 움직이면 피할 틈이 있다)
        const volleys=popped?3:2, at=k=>0.35+k*(HI.hi-0.5)/volleys;
        if(C.ph==='hi'&&C.shot<volleys&&!B.bombT&&C.t>at(C.shot)){ B.bombT=0.5; bpTele(0.5); }
        if(B.bombT){ B.bombT-=dt; if(B.bombT<=0){ B.bombT=0; const k=C.shot++, n=popped>=2?4:3, aim=Math.atan2(f.y-(gon.y+40),f.x-gon.x), spread=0.3, off=k%2?spread*0.5:0, sp=430+popped*35;
          for(let i=0;i<n;i++){ const a=aim+(i-(n-1)/2)*spread+off; shoot(gon.x,gon.y+40,Math.cos(a)*sp,Math.sin(a)*sp,'pellet'); }
          puff(gon.x,gon.y+44,5,'rgba(255,230,200,.9)',140,0.35,5,80); shake=Math.max(shake,3); } }
        // 낮게 스칠 때는 배 밑에서 촛농 폭탄을 떨어뜨린다. 배 바로 밑이 아니라 옆에서 뛰어올라야 한다
        if(C.ph==='lo'&&C.shot<1+popped&&C.t>0.35+C.shot*0.5){ C.shot++; shoot(gon.x,gon.y+42,B.svx*0.35,40,'blob'); puff(gon.x,gon.y+44,4,'rgba(255,230,200,.9)',120,0.3,5,80); }
        if(popped>=3){ B.ph='fall'; B.t=0; B.svy=0; story('crash'); } }
      else if(B.ph==='fall'){ B.svy+=G*1.2*dt; B.sy+=B.svy*dt; gon.x=B.sx; gon.y=B.sy; gen.x=B.sx; gen.y=B.sy-62; shield.x=gen.x+B.side*84; shield.y=gen.y+16; B.tilt*=0.95;
        if(gon.y+gon.h/2>=gY(gon.x)){ shockwave(gon.x,340); bossWave(gon.x,{from:150}); bpBreak(B,gon,true); BPLOG.hits--; gen.y=gY(gen.x)-gen.r; B.ph='eye'; B.t=0; B.vx=0; bpTele(1.1); } }
      else { const gy=gY(gen.x);
        if(B.ph==='eye'){ gen.y=gy-gen.r-Math.abs(Math.sin(B.t*9))*6; B.side=Math.sign(f.x-gen.x)||B.side;
          if(Math.abs(f.x-gen.x)<190&&!B.swing&&B.t>0.3&&B.t<BT.eye+0.6){   /* 바짝 붙어 있어도 한두 번 휘두르고는 돌진한다. 끝없이 휘두르면 때릴 틈(어지러움)이 영영 오지 않았다 */ B.swing=0.55; B.swingT=0; bpTele(0.55); }
          if(B.t>BT.eye&&!B.swing){ B.ph='charge'; B.t=0; B.dir=B.side; sndBoing(1); } }
        else if(B.ph==='charge'){ gen.x+=B.dir*BT.charge*dt; gen.y=gy-gen.r-Math.abs(Math.sin(B.t*14))*14; if(Math.random()<dt*20) puff(gen.x-B.dir*50,gy,2,'rgba(240,220,200,.9)',90,0.4,6,100);
          if(gen.x<860||gen.x>2740||B.t>1.9){ gen.x=clamp(gen.x,860,2740); B.t=0; shockwave(gen.x+B.dir*70,180); bossWave(gen.x,{dir:-B.dir}); // 두 번 이어 들이받는다: 첫 번째는 벽을 차고 곧장 돌아서고, 두 번째에야 어지러워한다
            B.chain=(B.chain||0)+1; if(B.chain%2){ B.ph='eye'; B.t=BT.eye-0.55; bpTele(0.55); } else { B.ph='dizzy'; bpWin(BT.dizzy); } } }
        else if(B.ph==='dizzy'){ gen.y=gy-gen.r; if(B.t>BT.dizzy){ B.ph='eye'; B.t=0; bpTele(BT.eye); } }
        if(B.swing){ B.swingT+=dt; if(B.swingT>B.swing&&B.swingT<B.swing+0.25){ const sx=gen.x+B.side*140, sy=gen.y-10; const fp=focus(); if(Math.hypot(fp.x-sx,fp.y-sy)<70+28){ if(state==='shell'&&ball.inv<=0) hurtShell(B.side,sx,sy); else if(state==='flesh') for(const d of drops) if(d.inv<=0&&Math.hypot(d.x-sx,d.y-sy)<80){ hurtFlesh(d,B.side); break; } } }
          if(B.swingT>B.swing+0.4){ B.swing=0; } }
        bpSpring(shield,gen.x+B.side*84,gen.y+10,220,16,dt); gen.harm=B.ph==='charge'; shield.harm=B.ph==='charge'; } },
    draw(){ if(B.dead) return; ctx.save(); const air=B.ph==='air'||B.ph==='fall';
      // 밧줄과 풍선
      for(const p of balloons){ if(!p.alive) continue; ctx.strokeStyle='#7a5a44'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(p.x,p.y+p.r); ctx.quadraticCurveTo((p.x+gon.x)/2+Math.sin(T*3+p.dx)*8,(p.y+gon.y)/2+20,gon.x+p.dx*0.6,gon.y-gon.h/2); ctx.stroke(); }
      for(const p of balloons){ if(!p.alive) continue; body(()=>{ ctx.beginPath(); ctx.ellipse(p.x,p.y,p.r*0.92,p.r,0,0,TAU); },'#fffaf2',p.col,p.x,p.y,p.r); ctx.fillStyle=p.col; ctx.beginPath(); ctx.moveTo(p.x-8,p.y+p.r-2); ctx.lineTo(p.x+8,p.y+p.r-2); ctx.lineTo(p.x,p.y+p.r+10); ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(p.x-p.r*0.35,p.y-p.r*0.45,p.r*0.2,p.r*0.1,-0.6,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(90,40,60,.55)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(p.x-p.r*0.4,p.y+p.r*0.1); ctx.lineTo(p.x-p.r*0.15,p.y+p.r*0.25); ctx.lineTo(p.x+p.r*0.15,p.y+p.r*0.05); ctx.lineTo(p.x+p.r*0.4,p.y+p.r*0.2); ctx.stroke();
        if(air&&(focus().y>p.y+p.r)) { ctx.strokeStyle='rgba(255,210,90,'+(0.35+0.35*PULSE)+')'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(p.x,p.y+p.r*0.55,p.r*0.55,0.2,Math.PI-0.2); ctx.stroke(); ctx.setLineDash([]); } bpFlash(p); }
      // 곤돌라
      if(gon.alive){ ctx.save(); ctx.translate(gon.x,gon.y); ctx.rotate(B.tilt*0.6); body(()=>{ ctx.beginPath(); ctx.moveTo(-gon.w/2,-gon.h/2); ctx.lineTo(gon.w/2,-gon.h/2); ctx.lineTo(gon.w/2-26,gon.h/2); ctx.lineTo(-gon.w/2+26,gon.h/2); ctx.closePath(); },'#f0c48e','#a8703c',0,0,gon.h);
        ctx.strokeStyle='rgba(90,50,30,.45)'; ctx.lineWidth=2; for(let i=-3;i<=3;i++){ ctx.beginPath(); ctx.moveTo(i*30,-gon.h/2+4); ctx.lineTo(i*26,gon.h/2-4); ctx.stroke(); }
        ctx.fillStyle=B.bombT?'rgba(255,80,60,'+(0.6+0.4*Math.sin(T*30))+')':'#5a3a2a'; rr(-30,gon.h/2-10,60,12,5); ctx.fill(); ctx.restore(); }
      // 대장: 투구, 견장, 콧수염, 성난 얼굴
      const g=gen, s=B.side, dz=B.ph==='dizzy';
      if(!air){ ctx.strokeStyle=M_INK; ctx.lineWidth=12; ctx.lineCap='round'; for(const k of [-1,1]){ ctx.beginPath(); ctx.moveTo(g.x+k*28,g.y+g.r*0.6); ctx.lineTo(g.x+k*30+Math.sin(B.t*(B.ph==='charge'?28:6)+k)*12,g.y+g.r+4); ctx.stroke(); } }
      body(()=>{ ctx.beginPath(); ctx.ellipse(g.x,g.y,g.r*1.02,g.r*0.94,0,0,TAU); },'#fffaf2',B.ph==='charge'?'#f3b9a0':'#e9d6bc',g.x,g.y,g.r); bpCracks(g);
      for(const k of [-1,1]){ ctx.fillStyle='#ffd65a'; ctx.beginPath(); ctx.ellipse(g.x+k*g.r*0.86,g.y+g.r*0.02,g.r*0.3,g.r*0.13,k*0.35,0,TAU); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.5; ctx.stroke(); }
      body(()=>{ ctx.beginPath(); ctx.moveTo(g.x-g.r*0.82,g.y-g.r*0.42); ctx.quadraticCurveTo(g.x,g.y-g.r*1.45,g.x+g.r*0.82,g.y-g.r*0.42); ctx.closePath(); },'#e25a5a','#8a2e3e',g.x,g.y-g.r*0.8,g.r*0.5);
      ctx.fillStyle='#ffd65a'; ctx.beginPath(); ctx.moveTo(g.x,g.y-g.r*1.1); ctx.quadraticCurveTo(g.x-s*30,g.y-g.r*1.7,g.x-s*60,g.y-g.r*1.45+Math.sin(T*5)*6); ctx.quadraticCurveTo(g.x-s*20,g.y-g.r*1.35,g.x,g.y-g.r*1.1); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2; ctx.stroke();
      g.pop=bossHurtFace()?1.2:1; mFace(g,g.x+s*4,g.y-g.r*0.12,g.r*0.95,{mouth:B.ph==='charge'?'open':null,skin:'#f6ead8'}); g.pop=1;
      ctx.strokeStyle='#5d4a40'; ctx.lineWidth=7; ctx.lineCap='round'; for(const k of [-1,1]){ ctx.beginPath(); ctx.moveTo(g.x+k*6,g.y+g.r*0.2); ctx.quadraticCurveTo(g.x+k*g.r*0.32,g.y+g.r*0.1,g.x+k*g.r*0.5,g.y+g.r*0.24+Math.sin(T*3)*3); ctx.stroke(); }
      if(dz) bpStars(g.x,g.y-g.r*1.25,g.r*0.8);
      // 칼: 휘두르기 전에 칼날이 빨갛게 번쩍인다
      { const ax=g.x-s*g.r*0.95, ay=g.y+g.r*0.15, k=B.swing?clamp(B.swingT/B.swing,0,1):0, sw=B.swing&&B.swingT>B.swing?clamp((B.swingT-B.swing)/0.2,0,1):0, ang=-s*(0.9+k*0.6)+s*sw*2.6;
        ctx.save(); ctx.translate(B.swing?g.x+s*g.r*0.95:ax,ay); ctx.rotate(B.swing?ang:-s*0.4+Math.sin(T*3)*0.1); ctx.fillStyle=B.swing&&!sw?'#ffb0a0':'#e9eef8'; ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-6,0); ctx.lineTo(-4,-120); ctx.quadraticCurveTo(0,-134,6,-118); ctx.lineTo(6,0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ffcf5a'; ctx.fillRect(-16,-4,32,10); ctx.strokeRect(-16,-4,32,10); ctx.restore();
        if(sw>0&&sw<1){ ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=10; ctx.beginPath(); ctx.arc(g.x+s*g.r*0.95,ay,118,-Math.PI/2-0.9,-Math.PI/2+0.9); ctx.stroke(); } }
      // 방패: 늘 주인공 쪽을 막는다
      if(shield.alive){ const p=shield; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.sin(T*2)*0.08); body(()=>{ ctx.beginPath(); ctx.moveTo(-p.r*0.85,-p.r*0.9); ctx.lineTo(p.r*0.85,-p.r*0.9); ctx.quadraticCurveTo(p.r*0.95,p.r*0.4,0,p.r*1.05); ctx.quadraticCurveTo(-p.r*0.95,p.r*0.4,-p.r*0.85,-p.r*0.9); ctx.closePath(); },'#e86a62','#8a2e3e',0,0,p.r);
        ctx.fillStyle='#ffd65a'; star5(ctx,0,-p.r*0.05,p.r*0.4,p.r*0.17); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2; ctx.stroke(); ctx.restore(); bpCracks(p); bpFlash(p); }
      bpFlash(g); if(B.ph==='eye'&&B.t>BT.eye-0.5) bpGlow(g.x,g.y,g.r+16,(B.t-BT.eye+0.5)/0.5);
      ctx.restore(); }};
  for(const p of balloons) p.onHit=(b,h)=>{ if(B.dead||B.ph!=='air') return 'done'; const J=bpJ(b,h);
    if(J>160){ bpBreak(B,p,false); solid(b,h,0.5); b.vy=Math.min(b.vy,-380); sndBoing(1); return 'done'; } return bpNope(p,b,h); };
  gon.onHit=(b,h)=>{ solid(b,h,0.5); sndTock(1); return 'done'; };
  shield.onHit=(b,h)=>{ if(B.dead) return 'done'; const J=bpJ(b,h); if(B.ph!=='air'&&J>600){ bpBreak(B,shield,false); solid(b,h,0.6); b.vy=Math.min(b.vy,-500); return 'done'; } return B.ph==='charge'?bpSmash(b,h):bpNope(shield,b,h); };
  gen.onHit=(b,h)=>{ if(B.dead) return 'done'; const J=bpJ(b,h); if(B.ph==='air'||B.ph==='fall') return bpNope(gen,b,h);
    const back=Math.sign(b.x-gen.x)!==B.side, open=B.ph==='dizzy'||!shield.alive||back;
    if(open&&J>(B.ph==='dizzy'?180:260)){ gen.hp--; bpCrack(B,gen,b,h); solid(b,h,0.75); b.vy=Math.min(b.vy,-520); if(gen.hp<=0){ bossHit(B,gen.x,gen.y,true); bossDefeat(B,'sparkle'); } else if(B.ph!=='dizzy'){ B.ph='eye'; B.t=-0.4; gen.x+=(Math.sign(gen.x-b.x)||1)*60; } else { B.ph='eye'; B.t=0; bpTele(1.1); } return 'done'; }
    return B.ph==='charge'?bpSmash(b,h):bpNope(gen,b,h); };
  // 조준 예측이 실제 판정과 같은 규칙을 쓰도록: ok 깨짐 / weak 힘이 모자람 / guard 막힘 / hurt 내가 다침
  for(const p of balloons) p.can=(J,h)=>B.ph!=='air'?'guard':J>160?'ok':'weak';
  gon.can=()=>'guard';
  shield.can=J=>B.ph==='air'?'guard':J>600?'ok':B.ph==='charge'?'hurt':'weak';
  gen.can=(J,h,b)=>{ if(B.ph==='air'||B.ph==='fall') return 'guard'; const back=Math.sign(b.x-gen.x)!==B.side, open=B.ph==='dizzy'||!shield.alive||back; if(!open) return B.ph==='charge'?'hurt':'guard'; return J>(B.ph==='dizzy'?180:260)?'ok':'weak'; };
  MECH.boss=B; at(700,()=>story('air')); });

// ───────── 2. 큰 슬랑이: 출렁이는 몸, 두 팔, 몸속의 핵 ─────────
// 두 팔이 번갈아 내리찍고, 땅에 박힌 동안 세게 치면 팔이 끊어져 작은 슬랑이가 된다.
// 팔이 다 끊기면 뛰어올라 덮치고, 입을 벌릴 때 핵을 친다. 핵이 맞을 때마다 몸이 떨어져 나와 작은 슬랑이가 된다.
bpRedef('b2',M=>{ spring(300); spring(3300); /* 싸움터 양끝에 있던 녹색 벽은 없앴다: 껍질을 잃으면 벽 너머의 샘으로 돌아갈 수 없었다. 보스는 lim()으로 제자리를 지킨다 */ GL(700,1000,3); GL(2600,2900,3);
  const cx=2200, o=bpPart({r:160,x:cx,y:gY(cx)-150,col:'#c9b2e6',hp:2}); o.harm=true;
  const N=18, nodes=[]; for(let i=0;i<N;i++){ const a=i/N*TAU; nodes.push({a,x:cx+Math.cos(a)*160,y:o.y+Math.sin(a)*150,vx:0,vy:0}); }
  const arms=[-1,1].map(s=>{ const f=bpPart({r:44,x:cx+s*260,y:o.y,col:'#b9a0ea',hp:1}); f.harm=true; f.s=s; f.st='idle'; f.t=0; return f; });
  const B={o,nodes,arms,ph:'arms',t:0,vx:0,vy:0,open:0,next:1.6,turn:0,squash:1,shellCol:'#d8c6f0',
    left(){ return [arms.reduce((n,a)=>n+(a.alive?a.hp:0),0)+Math.max(0,o.hp),4]; },
    // 양쪽 녹색 벽 안쪽에서만 움직인다. 팔이 남아 있으면 팔 길이만큼 더 띄운다
    // 벽 바로 옆에 붙지 않게 몸 옆으로 껍질이 내려앉을 자리를 남긴다
    lim(){ const L=620, Rw=3040, m=o.r*1.25+(arms.some(a=>a.alive)?150:230); return [L+m,Rw-m]; },
    // 쫓아갈 자리: 벽 밖(입구 쪽)에 있으면 따라가 벽을 막지 않고 가운데로 돌아간다
    tx(f){ return f.x>620&&f.x<3040?f.x:1830; },
    hint(){ if(B.ph==='arms') return arms.some(a=>a.alive&&a.st==='stuck')?'b2Hit':'b2Arms'; if(B.ph==='open') return 'b2Core'; return 'b2Dodge'; },
    step(dt){ if(B.dead) return; B.t+=dt; const f=focus(); const gy=gY(o.x), R=o.r;
      // 몸: 가운데 점은 움직임을 따르고, 둘레 점들은 스프링으로 늦게 따라와 출렁인다
      if(B.ph==='arms'){ o.x+=clamp(B.tx(f)-o.x,-120*dt,120*dt); { const [l,r]=B.lim(); o.x=clamp(o.x,l,r); } o.y=gy-R*0.92; B.squash+=(1-B.squash)*dt*4;
        B.next-=dt; const live=arms.filter(a=>a.alive);
        if(B.next<=0&&live.length&&live.every(a=>a.st==='idle')){ const a=live[B.turn++%live.length]; a.st='wind'; a.t=0; a.tx=clamp(clamp(f.x,o.x-560,o.x+560),690,2970); bpTele(BT.arm); B.next=1.3; /* 두 팔이 다 있으면 반 박 뒤에 다른 팔이 이어 찍는다 */ if(live.length>1){ const q=live[B.turn%live.length]; q.st='wind'; q.t=-0.55; q.tx=clamp(clamp(f.x+(f.vx||0)*0.5,o.x-560,o.x+560),690,2970); } }
        if(!live.length){ B.ph='creep'; B.t=0; story('core'); } }
      else if(B.ph==='creep'){ const sp=[0,340,270][o.hp]||270, W0=B.combo<0?0.55:1.25;   /* 핵이 깨질수록 빨라진다 */ o.x+=clamp(B.tx(f)-o.x,-sp*dt,sp*dt); { const [l,r]=B.lim(); o.x=clamp(o.x,l,r); } o.y=gy-R*0.92; B.open=Math.max(0,B.open-dt*3); B.squash+=((B.t>W0-0.5?0.8:1)-B.squash)*dt*6;
        if(B.t>W0){ B.ph='hop'; B.t=0; B.vx=clamp((B.tx(f)-o.x)*0.95,-860,860); B.vy=-1080; sndBoing(1); } if(B.t>W0-0.5&&!B.tl){ B.tl=1; bpTele(0.5); } }
      else if(B.ph==='hop'){ B.tl=0; B.vy+=G*dt; o.x+=B.vx*dt; o.y+=B.vy*dt; { const [l,r]=B.lim(); o.x=clamp(o.x,l,r); } B.squash=0.9; if(B.vy>0&&o.y>=gY(o.x)-R*0.92){ o.y=gY(o.x)-R*0.92; shockwave(o.x,300); bossWave(o.x,{from:R*0.9,v:520}); B.squash=1.3; sndGoo(1); B.t=0;
          // 이어 덮치기: 한 번(핵이 하나 남으면 두 번) 더 뛴 다음에야 입을 벌린다
          B.hops=(B.hops||0)+1; if(B.hops<(o.hp<2?3:2)){ B.ph='creep'; B.combo=-1; } else { B.hops=0; B.combo=0; B.ph='open'; bpWin(BT.open); } } }
      else if(B.ph==='open'){ B.open=Math.min(1,B.open+dt*4); B.squash+=(1-B.squash)*dt*5; if(B.t>BT.open){ B.ph='creep'; B.t=0; } }
      if(state==='shell'&&B.ph==='hop'&&B.vy>0&&!damageImmune(ball)&&Math.hypot(ball.x-o.x,ball.y-o.y)<R+ball.r-10){
        const dir=Math.sign(ball.x-o.x)||1;
        withHit(3,()=>hurtShell(dir,ball.x,ball.y-ball.r));
        ball.vy=-900; ball.vx=dir*500;
      }
      for(const n of nodes){ const tx=o.x+Math.cos(n.a)*R*(2-B.squash)*1.0, ty=o.y+Math.sin(n.a)*R*0.92*B.squash+(Math.sin(n.a)>0?0:Math.sin(T*5+n.a*3)*5); n.vx+=((tx-n.x)*160-n.vx*9)*dt; n.vy+=((ty-n.y)*160-n.vy*9)*dt; n.x+=n.vx*dt; n.y+=n.vy*dt; const gyn=gY(n.x); if(n.y>gyn){ n.y=gyn; n.vy=0; } }
      // 팔: 쉬다가, 손을 높이 들어 겨누고(예고), 내리찍고, 땅에 박혀 버둥대다가, 돌아온다
      for(const a of arms){ if(!a.alive) continue; a.t+=dt; const hx=o.x+a.s*(R+70), hy=o.y-R*0.1;
        if(a.st==='idle') bpSpring(a,hx+Math.sin(T*2+a.s)*20,hy+Math.cos(T*2.4+a.s)*24,60,8,dt);
        else if(a.st==='wind'){ a.tx=clamp(a.tx+clamp(f.x-a.tx,-220*dt,220*dt),690,2970); bpSpring(a,a.tx,gY(a.tx)-430,110,12,dt); if(a.t>BT.arm){ a.st='slam'; a.t=0; a.vy=900; a.vx=0; } }
        else if(a.st==='slam'){ a.vy+=G*2*dt; a.y+=a.vy*dt; a.x+=(a.tx-a.x)*Math.min(1,dt*10); if(a.y+a.r>=gY(a.x)){ a.y=gY(a.x)-a.r*0.6; a.st='stuck'; a.t=0; shockwave(a.x,190); bossWave(a.x,{life:0.8}); sndThud(1); bpWin(BT.armStuck); } }
        else if(a.st==='stuck'){ a.x+=Math.sin(B.t*40)*1.2; if(a.t>BT.armStuck){ a.st='back'; a.t=0; } }
        else if(a.st==='back'){ bpSpring(a,hx,hy,50,8,dt); if(a.t>0.8) a.st='idle'; }
        a.harm=a.st==='slam'||a.st==='wind'; a.x=clamp(a.x,620+a.r+8,3040-a.r-8); } },   /* 주먹도 녹색 벽을 넘지 않는다 */
    draw(){ if(B.dead) return; const R=o.r; ctx.save();
      // 팔은 몸 뒤에서 뻗어 나온 굵은 젤리 줄기
      for(const a of arms){ if(!a.alive) continue; const bx=o.x+a.s*R*0.7, by=o.y-R*0.05, mx=(bx+a.x)/2+a.s*30, my=Math.min(by,a.y)-60;
        ctx.strokeStyle=M_INK; ctx.lineCap='round'; ctx.lineWidth=46; ctx.beginPath(); ctx.moveTo(bx,by); ctx.quadraticCurveTo(mx,my,a.x,a.y); ctx.stroke(); ctx.strokeStyle='rgba(185,160,234,1)'; ctx.lineWidth=40; ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(bx,by-10); ctx.quadraticCurveTo(mx,my-10,a.x,a.y-14); ctx.stroke(); }
      // 몸: 둘레 점을 부드럽게 이은 젤리
      ctx.beginPath(); for(let i=0;i<N;i++){ const p=nodes[i], q=nodes[(i+1)%N]; const mx=(p.x+q.x)/2, my=(p.y+q.y)/2; if(i===0){ const z=nodes[N-1]; ctx.moveTo((z.x+p.x)/2,(z.y+p.y)/2); } ctx.quadraticCurveTo(p.x,p.y,mx,my); } ctx.closePath();
      const gg=ctx.createLinearGradient(0,o.y-R,0,o.y+R); gg.addColorStop(0,'rgba(205,185,245,.95)'); gg.addColorStop(1,'rgba(140,105,215,.95)'); ctx.fillStyle=gg; ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(o.x-R*0.42,o.y-R*0.5,R*0.24,R*0.1,-0.5,0,TAU); ctx.fill();
      // 몸속의 핵(굳은 왁스)과 그 안에서 잠든 친구
      const cy=o.y+R*0.22, armsOn=arms.some(a=>a.alive), coreA=armsOn?0.35:B.ph==='open'?1:0.7; ctx.save(); ctx.globalAlpha*=coreA; if(B.ph==='open'){ const cg=ctx.createRadialGradient(o.x,cy,10,o.x,cy,110); cg.addColorStop(0,'rgba(255,236,150,'+(0.55*B.open)+')'); cg.addColorStop(1,'rgba(255,236,150,0)'); ctx.fillStyle=cg; ctx.beginPath(); ctx.arc(o.x,cy,110,0,TAU); ctx.fill(); } ctx.fillStyle='#e9dccc'; ctx.beginPath(); ctx.arc(o.x,cy,44,0,TAU); ctx.fill(); ctx.strokeStyle='#b9a58c'; ctx.lineWidth=3; ctx.stroke(); for(let i=0;i<3-o.hp;i++){ ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(o.x-30+i*20,cy-28); ctx.lineTo(o.x-20+i*20,cy); ctx.lineTo(o.x-30+i*20,cy+24); ctx.stroke(); }
      ctx.globalAlpha*=0.5; eyes(o.x,cy-6,34,'sleep',0,0,false); ctx.restore();
      if(armsOn){ ctx.fillStyle='rgba(150,115,220,.45)'; ctx.beginPath(); ctx.arc(o.x,cy,50,0,TAU); ctx.fill(); }   // 팔이 남아 있는 동안 핵은 젤리 속에 잠겨 있다
      // 슬라임 뿔과 성난 얼굴
      for(const s of [-1,1]){ ctx.save(); ctx.translate(o.x+s*R*0.5,o.y-R*0.78*B.squash); ctx.rotate(s*(0.45+Math.sin(T*2+s)*0.15)); body(()=>{ ctx.beginPath(); ctx.moveTo(-R*0.12,0); ctx.quadraticCurveTo(-R*0.05,-R*0.5,R*0.02,-R*0.56); ctx.quadraticCurveTo(R*0.1,-R*0.45,R*0.12,0); ctx.closePath(); },'#d3c1f5','#8a6ed6',0,-R*0.3,R*0.3); ctx.restore(); }
      o.pop=bossHurtFace()?1.2:1; mFace(o,o.x,o.y-R*0.45,R*0.8,{mouth:B.open>0.3?'open':'grin',skin:'#cdb8f0',my:0.5}); o.pop=1;
      if(B.open>0){ ctx.strokeStyle='rgba(255,230,120,'+(0.8*B.open)+')'; ctx.lineWidth=4; ctx.setLineDash([8,8]); ctx.lineDashOffset=-T*30; ctx.beginPath(); ctx.arc(o.x,cy,60,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
      if(B.tl) bpGlow(o.x,o.y,R+20,0.8);
      // 주먹: 겨눌 때 땅에 그림자, 박혀 있을 때 금빛 테두리(지금 쳐!)
      for(const a of arms){ if(!a.alive) continue; if(a.st==='wind'){ bpShadow(a.tx,60,Math.max(0,a.t)/BT.arm); bpGlow(a.x,a.y,a.r+14,a.t/BT.arm); }
        body(()=>{ ctx.beginPath(); ctx.ellipse(a.x,a.y,a.r*1.1,a.r*(a.st==='stuck'?0.8:1),0,0,TAU); },'#d6c6f6','#8e72d8',a.x,a.y,a.r);
        ctx.strokeStyle=M_INK; ctx.lineWidth=3; for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.moveTo(a.x+i*16,a.y-a.r*0.6); ctx.lineTo(a.x+i*14,a.y-a.r*0.15); ctx.stroke(); }
        if(a.st==='stuck'){ ctx.strokeStyle='rgba(255,200,90,'+(0.5+0.4*PULSE)+')'; ctx.lineWidth=4; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(a.x,a.y,a.r+12,0,TAU); ctx.stroke(); ctx.setLineDash([]); } bpCracks(a); bpFlash(a); }
      ctx.restore(); }};
  for(const a of arms) a.can=J=>a.st!=='stuck'?(a.st==='slam'?'hurt':'guard'):J>280?'ok':'weak';
  for(const a of arms) a.onHit=(b,h)=>{ if(B.dead) return 'done'; const J=bpJ(b,h);
    if(a.st==='stuck'&&J>280&&a.hp>1){ a.hp--; bpCrack(B,a,b,h); solid(b,h,0.6); b.vy=Math.min(b.vy,-520); a.st='back'; a.t=0; return 'done'; }
    if(a.st==='stuck'&&J>280){ bpBreak(B,a,false); solid(b,h,0.6); b.vy=Math.min(b.vy,-520); hopper(a.x); sndGoo(1); return 'done'; }
    return a.st==='slam'?bpSmash(b,h):bpNope(a,b,h); };
  // 표식은 입이 열렸는지만 본다. 궤적, 실제 충돌, 실패 안내는 같은 접촉 위치와 충격량을 쓴다.
  o.markState=()=>B.ph==='open'?'ok':'guard';
  o.can=(J,h,b)=>{
    if(B.ph!=='open') return 'guard';
    if(Math.hypot(b.x-o.x,b.y-(o.y+o.r*0.22))>=44+b.r+130) return 'high';
    return J>240?'ok':'weak';
  };
  o.onHit=(b,h)=>{ if(B.dead) return 'done'; const verdict=o.can(bpJ(b,h),h,b);
    if(verdict==='ok'){ o.hp--; BPLOG.hits++; solid(b,h,0.9); b.vy=-700; bossHit(B,b.x,b.y,o.hp<=0); o.r*=0.9;
      if(o.hp<=0) bossDefeat(B,'torr'); else { hopper(clamp(o.x+(Math.sign(o.x-b.x)||1)*260,900,2700)); B.ph='hop'; B.t=0; B.vx=(Math.sign(o.x-b.x)||1)*500; B.vy=-900; } return 'done'; }
    solid(b,h,0.95); b.vy=Math.min(b.vy,-380); sndSquish(0.8); if(typeof bossWhy==='function') bossWhy(o,b,h,verdict); for(const n of nodes){ const d=Math.hypot(n.x-b.x,n.y-b.y); if(d<120){ n.vx-=h.nx*300; n.vy-=h.ny*300; } } return 'done'; };
  MECH.boss=B; at(600,()=>story('tip')); });

// ───────── 3. 구슬 뱀: 구슬 마디가 저마다 따로 따라오고, 매듭을 깨면 그 자리에서 두 마리로 갈라진다 ─────────
// 뱀은 화면에서 그냥 사라지지 않는다. 늘 이 순서로만 보이고 감춰진다:
//   run(땅 위) → dive(머리를 들었다가 땅에 처박고, 온몸이 그 구멍으로 빨려 들어간다) → under(흙 둔덕이 땅속 길을 따라 움직이다 한곳에서 부푼다. S.wait>0) → rise(그 자리를 뚫고 솟아 다시 run)
// 땅속 마디는 땅 선 아래로 잘라 그리고, 부딪히지도 맞지도 않는다.
const SNK={hop:-560,deep:46,travel:1.25,swell:0.95,lo:620,hi:2980,near:400,far:580};
function snkSoil(x,n,sp){ const y=gY(x); puff(x,y-6,n,'#c9c4f6',sp,0.6,11,1100); puff(x,y-6,Math.ceil(n/2),'#8d8ad8',sp*0.9,0.7,9,1300); puff(x,y-4,Math.ceil(n/3),'rgba(255,255,255,.75)',sp*0.6,0.7,14,-60); }
function snkRumble(v){ if(typeof fxPlay==='function'&&hasS('fx_thud')){ fxPlay('fx_thud',0.45*v,0.55); if(hasS('fx_creak')) fxPlay('fx_creak',0.25*v,0.6); } else sndThud(0.5*v); }
// 어디로 나올지: 플레이어에게서 알맞게 떨어진, 되도록 화면 안의 자리. 다른 뱀과 겹치지 않는 쪽
function snkExit(S,all){ const f=focus(), vw=bpView(), room=Math.min(f.x-vw[0],vw[1]-f.x)-150, d=clamp(room,SNK.near,SNK.far); let best=null, bs=-1e9;
  for(const s of [-1,1]){ let x=clamp(f.x+s*d,SNK.lo,SNK.hi); x=x>f.x?Math.max(x,460+S.segs.length*46):Math.min(x,3240-S.segs.length*46);   /* 온몸이 나올 만큼 앞이 트인 자리 */ if(Math.sign(x-f.x)!==s&&Math.abs(x-f.x)<SNK.near) continue; let v=Math.abs(x-f.x); if(x>vw[0]+60&&x<vw[1]-60) v+=200; if(s===-S.dir) v+=40; for(const o of all) if(o!==S&&Math.abs((o.wait>0?o.ex:o.x)-x)<320) v-=300; if(v>bs){ bs=v; best=x; } } return best==null?clamp(f.x>1800?f.x-900:f.x+900,SNK.lo,SNK.hi):best; }
// 어느 쪽으로 달릴지: 플레이어 쪽. 다만 벽에 몰린 플레이어에게 잇달아 달려들면 빠져나올 틈이 없으니, 두 번에 한 번은 트인 쪽으로 달아나며 길을 열어 준다
function snkDir(B,S,f){ const to=Math.sign(f.x-S.x)||S.dir, wall=f.x<900?-1:f.x>2800?1:0; if(wall&&to===wall){ B.pin=!B.pin; if(!B.pin) return -to; } else if(!wall) B.pin=false; return to; }
function snkHole(x,w,open){ const y=gY(x); ctx.save(); ctx.translate(x,y); ctx.fillStyle='#4f4c96'; ctx.beginPath(); ctx.ellipse(0,1,w*open,w*0.24*open,0,0,TAU); ctx.fill(); ctx.restore(); }
function snkLip(x,w,open){ const y=gY(x); ctx.save(); ctx.translate(x,y); ctx.lineWidth=2.5; ctx.strokeStyle=M_INK;
  for(let i=0;i<7;i++){ const a=Math.PI*(0.04+0.92*i/6), px=Math.cos(a)*w*1.12*open, py=Math.sin(a)*w*0.26*open+2, q=(12+(i*7)%7)*open; ctx.fillStyle=i%2?'#948ee0':'#c3bdf8'; ctx.beginPath(); ctx.ellipse(px,py,q*1.25,q*0.85,0,0,TAU); ctx.fill(); ctx.stroke(); } ctx.restore(); }
function snkMound(x,k,shake){ const jx=shake?Math.sin(T*46)*3*k:0, w=78+26*k, h=26+34*k; ctx.save(); ctx.translate(x+jx,gY(x)+3); const g=ctx.createLinearGradient(0,-h,0,0); g.addColorStop(0,'#a49df0'); g.addColorStop(1,'#5f58ba'); ctx.fillStyle=g; ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-w,0); ctx.quadraticCurveTo(-w*0.45,-h*0.25,-w*0.3,-h*0.8); ctx.quadraticCurveTo(0,-h*1.3,w*0.3,-h*0.8); ctx.quadraticCurveTo(w*0.45,-h*0.25,w,0); ctx.fill(); ctx.stroke();
  ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(-6,-h*0.98); ctx.lineTo(3,-h*0.6); ctx.lineTo(-5,-h*0.3); if(k>0.4){ ctx.moveTo(3,-h*0.6); ctx.lineTo(16,-h*0.38); ctx.moveTo(-w*0.35,-h*0.55); ctx.lineTo(-w*0.24,-h*0.25); } ctx.stroke(); ctx.restore(); }
bpRedef('b3',M=>{ spring(300); spring(3300); GL(700,1000,3); GL(2600,2900,3);
  const KN=[5,10,15], segs=[]; for(let i=0;i<16;i++){ const knot=KN.includes(i); const p=bpPart({hp:1,r:i===0?34:knot?32:26,x:3800+i*44,y:gY(3600)-40,col:knot?'#efe2cf':['#9ec4f2','#c4dbf5','#b7a6f0','#e7f1ff'][i%4]}); p.knot=knot; p.harm=!knot; segs.push(p); }
  const B={o:segs[15],segs,knots:3,snakes:[{segs:segs.slice(),trail:[],dir:-1,x:2600,mode:'under',ex:null,from:3300,holes:[],speed:265,wait:SNK.travel+SNK.swell+0.5,t:0,leap:0,ly:0,lvy:0,spit:2.5,spitT:0}],shellCol:'#efe2cf',
    left(){ return [B.segs.reduce((a,p)=>a+(p.knot&&p.alive?p.hp:0),0),3]; },
    step(dt){ if(B.dead) return; const f=focus();
      for(const S of B.snakes){ const H=S.segs[0];
        for(const q of S.holes) q.t+=dt; S.holes=S.holes.filter(q=>q.live||q.t<q.end+0.5);
        // 땅속: 둔덕이 나올 자리까지 간 뒤 부풀어 오르고(예고), 다 부풀면 뚫고 솟는다
        // 한 번에 한 마리씩만 솟는다: 다른 뱀이 부풀거나 솟는 동안에는 땅속에서 차례를 기다린다
        if(S.wait>0&&S.wait<=SNK.swell+0.05&&!S.go){ if(B.snakes.some(o=>o!==S&&(o.mode==='rise'||o.wait>0&&o.go))) S.wait=SNK.swell+0.05+dt; else { S.go=true; if(S.ex!=null&&Math.abs(S.ex-f.x)<SNK.near-60){ S.from=S.ex; S.ex=null; S.wait=SNK.swell+0.35; } } }
        if(S.wait>0){ if(S.ex==null){ S.ex=snkExit(S,B.snakes); bpTele(SNK.swell); } S.wait-=dt; const u=clamp(1-(S.wait-SNK.swell)/SNK.travel,0,1), e=u*u*(3-2*u); S.mx=lerp(S.from,S.ex,e); S.mk=clamp(1-S.wait/SNK.swell,0,1);
          for(const p of S.segs){ p.x=S.mx; p.y=gY(S.mx)+500; } S.dust=(S.dust||0)-dt; if(S.dust<=0&&S.wait<SNK.swell+SNK.travel){ S.dust=S.mk>0?0.09:0.07; snkSoil(S.mx+rnd(-24,24),2+S.mk*3,120+S.mk*160); if((S.rn=(S.rn||0)+1)%4===0) sndAt(S.mx,()=>snkRumble(0.5+S.mk*0.6)); }
          if(S.wait<=0){ S.wait=0; S.go=false; S.mode='rise'; S.x=S.ex; S.dir=snkDir(B,S,f); S.t=0; S.leap=2; S.lvy=-1000; S.ly=70; S.spitT=0; S.spit=Math.max(S.spit,1.6); const hy=gY(S.x)-28; S.trail=[]; for(let d=70;d<900;d+=6) S.trail.push([S.x,hy+d]);
            S.segs.forEach((p,k)=>{ p.x=S.x; p.y=hy+70+k*44; }); S.holes.push({x:S.x,t:0,live:true,end:0,up:true}); snkSoil(S.x,16,420); shake=Math.max(shake,12); vib([20,30,20]); sndAt(S.x,()=>{ sndThud(1); snkRumble(1); },true); }
          continue; }
        S.t+=dt;
        // 파고들기: 머리를 들었다가 땅에 처박는다. 땅에 닿은 뒤에는 곧장 아래로 끌고 내려가 온몸이 같은 구멍으로 들어간다
        if(S.mode==='dive'){ if(S.hx==null){ S.dvy+=G*1.1*dt; S.dy+=S.dvy*dt; S.x+=S.dir*S.speed*0.75*dt; if(S.dy>=28){ S.hx=S.x; S.holes.push({x:S.x,t:0,live:true,end:0}); snkSoil(S.x,16,380); shake=Math.max(shake,9); sndAt(S.x,()=>{ sndThud(1); snkRumble(1); },true); } }
          else { S.dy+=Math.max(S.speed*1.35,430)*dt; S.dust=(S.dust||0)-dt; if(S.dust<=0){ S.dust=0.1; snkSoil(S.hx+rnd(-18,18),3,210); if((S.rn=(S.rn||0)+1)%3===0) sndAt(S.hx,()=>snkRumble(0.6)); } } }
        for(const q of S.holes) if(q.live&&!q.up&&S.segs.every(p=>p.y-p.r>gY(p.x))){ q.live=false; q.end=q.t; S.wait=SNK.travel+SNK.swell; S.mode='under'; S.from=S.hx; S.mx=S.hx; S.mk=0; S.ex=null; S.hx=null; S.dy=0; S.leap=0; S.ly=0; }
        for(const q of S.holes) if(q.live&&q.up){ if(q.t>0.3&&S.segs.every(p=>p.y+p.r*0.3<gY(p.x))){ q.live=false; q.end=q.t; if(S.mode==='rise') S.mode='run'; } else if((S.dust=(S.dust||0)-dt)<=0){ S.dust=0.11; snkSoil(q.x+rnd(-18,18),3,230); } }
        if(S.mode==='rise'&&!S.holes.some(q=>q.live&&q.up)) S.mode='run';   // 솟는 중인지는 열린 구멍이 정한다
        if(S.wait>0) continue;
        // 머리: 땅을 따라 구르다가, 멈칫(예고)한 뒤 높이 뛰어올라 덮친다
        if(S.leap===1){ S.rear=(S.rear||0)+dt; if(S.rear>0.55){ S.leap=2; S.lvy=-980; S.ly=0; } }
        else if(S.mode!=='dive'){ S.x+=S.dir*S.speed*(S.mode==='rise'&&S.leap?0.75:1)*dt; }
        if(S.leap===2){ S.lvy+=G*1.1*dt; S.ly+=S.lvy*dt; if(S.ly>=0&&S.lvy>0){ S.ly=0; S.leap=0; if(S.mode==='rise'){ snkSoil(S.x,8,240); sndAt(S.x,()=>sndThud(0.7),true); } else shockwave(S.x,160); } }
        if(S.mode==='run'&&!S.leap&&S.t>3.4&&Math.abs(f.x-S.x)<520&&Math.sign(f.x-S.x)===S.dir&&S.x+S.dir*560>300&&S.x+S.dir*560<3300){ S.leap=1; S.rear=0; S.t=0; bpTele(0.55); }
        const hy=gY(S.x)-28-Math.abs(Math.sin(S.t*5))*(S.leap||S.mode==='dive'?0:30)+S.ly+(S.mode==='dive'?S.dy:0)-(S.leap===1?18+Math.sin(S.rear*40)*4:0);
        if(S.leap!==1) S.trail.unshift([S.x,hy]); else S.trail[0]=[S.x,hy]; if(S.trail.length>900) S.trail.pop();
        let acc=0,j=0; for(let s=0;s<S.segs.length;s++){ const want=s*44; while(j<S.trail.length-1&&acc<want){ acc+=Math.hypot(S.trail[j+1][0]-S.trail[j][0],S.trail[j+1][1]-S.trail[j][1]); j++; } const tp=S.trail[Math.min(j,S.trail.length-1)]||[S.x,hy]; const p=S.segs[s]; p.x+=(tp[0]-p.x)*Math.min(1,dt*30); p.y+=(tp[1]-p.y)*Math.min(1,dt*30); }
        // 침: 입이 빛난 뒤 구슬을 뱉는다
        S.spit-=dt; if(S.mode==='run'&&S.spit<=0&&!S.spitT&&Math.sign(f.x-S.x)===S.dir&&!S.leap){ S.spitT=0.5; bpTele(0.5); }
        if(S.spitT){ S.spitT-=dt; if(S.spitT<=0){ S.spitT=0; S.spit=2.6+Math.random(); shoot(H.x+S.dir*30,H.y-6,S.dir*560,-270,'pellet'); if(B.knots<3) shoot(H.x+S.dir*30,H.y-6,S.dir*380,-330,'pellet'); /* 매듭이 하나 깨지면 두 발씩 뱉는다 */ } }
        // 파고들 때: 플레이어를 지나쳐 화면 가장자리에 다다랐거나 무대 끝에 왔을 때. 화면 밖으로 달아나지 않고 보이는 곳에서 파고든다
        const vw=bpView(), past=Math.sign(f.x-S.x)!==S.dir&&Math.abs(f.x-S.x)>170;
        if(S.mode==='run'&&!S.leap&&S.t>0.9&&(S.dir<0?S.x<460||past&&S.x<vw[0]+240:S.x>3240||past&&S.x>vw[1]-240)){ S.mode='dive'; S.hx=null; S.dy=0; S.dvy=SNK.hop; S.spitT=0; } }
      { const up=p=>p.y-p.r*0.5<gY(p.x); B.o=B.segs.find(p=>p.knot&&p.alive&&up(p))||B.segs.find(p=>p.knot&&p.alive)||B.segs[0]; } },
    draw(){ if(B.dead) return; ctx.save();
      for(const S of B.snakes) for(const q of S.holes) snkHole(q.x,72,q.live?Math.min(1,q.t/0.12):Math.max(0,1-(q.t-q.end)/0.5));
      for(const S of B.snakes) if(S.wait>0&&S.ex!=null&&S.wait<SNK.swell+SNK.travel){ snkMound(S.mx,S.mk,S.mk>0); if(S.mk>0) bpGlow(S.ex,gY(S.ex)-20,64,S.mk); }
      // 땅 선 위만 그린다: 땅속에 있는 마디는 흙에 가려진다
      { const vw=bpView(), a=Math.max(-2000,vw[0]-200), b=Math.min(LEN+2000,vw[1]+200); ctx.beginPath(); ctx.moveTo(a,-9000); for(let x=a;x<=b;x+=40) ctx.lineTo(x,gY(x)+4); ctx.lineTo(b,gY(b)+4); ctx.lineTo(b,-9000); ctx.closePath(); ctx.save(); ctx.clip(); }
      for(const S of B.snakes){ if(S.wait>0) continue; const P=S.segs;
        ctx.strokeStyle='#f6a9c5'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(P[0].x,P[0].y); for(const p of P) ctx.lineTo(p.x,p.y); ctx.stroke();
        for(let s=P.length-1;s>=0;s--){ const p=P[s];
          if(p.knot){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(T*2); body(()=>{ ctx.beginPath(); ctx.arc(0,0,p.r,0,TAU); },'#fff6e6','#e9d6bc',0,0,p.r); ctx.strokeStyle='#e98aae'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-18,-14); ctx.quadraticCurveTo(10,0,-18,14); ctx.moveTo(18,-14); ctx.quadraticCurveTo(-10,0,18,14); ctx.stroke(); ctx.restore(); ctx.strokeStyle='rgba(255,200,90,'+(0.5+0.4*PULSE)+')'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(p.x,p.y,p.r+10,0,TAU); ctx.stroke(); ctx.setLineDash([]); bpFlash(p); continue; }
          body(()=>{ ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,TAU); },'#ffffff',p.col,p.x,p.y,p.r); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(p.x-p.r*0.35,p.y-p.r*0.35,p.r*0.22,0,TAU); ctx.fill();
          if(s>0){ ctx.fillStyle='#fff6dd'; ctx.strokeStyle=M_INK; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(p.x-7,p.y-p.r+3); ctx.lineTo(p.x,p.y-p.r-12); ctx.lineTo(p.x+7,p.y-p.r+3); ctx.closePath(); ctx.fill(); ctx.stroke(); } bpFlash(p); }
        // 머리: 뿔, 성난 외눈 둘, 송곳니, 혀
        const Hd=P[0], d=S.dir; body(()=>{ ctx.beginPath(); ctx.ellipse(Hd.x+d*6,Hd.y,Hd.r*1.15,Hd.r*0.95,0,0,TAU); },'#a9c8f4','#5f86c8',Hd.x,Hd.y,Hd.r);
        for(const s of [-1,1]){ ctx.save(); ctx.translate(Hd.x-d*8+s*12,Hd.y-Hd.r*0.8); ctx.rotate(-d*0.5+s*0.25); ctx.fillStyle='#fff6dd'; ctx.beginPath(); ctx.moveTo(-7,4); ctx.lineTo(0,-30); ctx.lineTo(7,4); ctx.closePath(); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=2.5; ctx.stroke(); ctx.restore(); }
        Hd.pop=bossHurtFace()?1.2:1; mFace(Hd,Hd.x+d*10,Hd.y-8,Hd.r*1.1,{slit:true,glow:'#fff3a8',mouth:S.spitT||S.leap===1?'open':null,skin:'#9cbcec'}); Hd.pop=1;
        if(S.spitT){ ctx.fillStyle='rgba(255,140,90,'+(0.5+0.5*Math.sin(T*30))+')'; ctx.beginPath(); ctx.arc(Hd.x+d*30,Hd.y+8,10,0,TAU); ctx.fill(); }
        if(S.leap===1) bpGlow(Hd.x,Hd.y,Hd.r+16,S.rear/0.55);
        const tg=Math.max(0,Math.sin(T*5)); if(tg>0.2&&!S.spitT){ ctx.strokeStyle='#e0505a'; ctx.lineWidth=4; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(Hd.x+d*30,Hd.y+10); ctx.lineTo(Hd.x+d*(30+24*tg),Hd.y+12); ctx.lineTo(Hd.x+d*(38+28*tg),Hd.y+4); ctx.moveTo(Hd.x+d*(30+24*tg),Hd.y+12); ctx.lineTo(Hd.x+d*(38+28*tg),Hd.y+20); ctx.stroke(); } }
      ctx.restore(); for(const S of B.snakes) for(const q of S.holes) snkLip(q.x,72,q.live?Math.min(1,q.t/0.12):Math.max(0,1-(q.t-q.end)/0.5));
      ctx.restore(); }};
  const sunk=p=>p.y>gY(p.x)+p.r*0.2;   // 땅속 마디
  const stomp=(b,h)=>h.ny<-0.4&&b.vy>-100;
  for(const p of segs) p.can=(J,h,b)=>{ const S=B.snakes.find(s=>s.segs.includes(p)); if(!S||S.wait>0||sunk(p)) return 'move'; if(!p.knot) return stomp(b,h)?'bounce':'hurt'; return J>220?'ok':'weak'; };
  for(const p of segs) p.onHit=(b,h)=>{ if(B.dead) return 'done'; const S=B.snakes.find(s=>s.segs.includes(p)); if(!S||S.wait>0||sunk(p)) return 'done'; const J=bpJ(b,h);
    if(p.knot){ if(J>220&&p.hp>1){ p.hp--; bpCrack(B,p,b,h); solid(b,h,0.6); b.vy=Math.min(b.vy,-560); S.speed+=15; return 'done'; } if(J>220){ B.knots--; bpBreak(B,p,B.knots<=0); solid(b,h,0.6); b.vy=Math.min(b.vy,-560);
        if(B.knots<=0){ for(const q of B.segs) if(q.alive) shardsCircle(q.x,q.y,q.r,q.col,q.x,q.y,0,-300); bossDefeat(B,'chewy'); return 'done'; }
        const i=S.segs.indexOf(p), rest=S.segs.slice(i+1); S.segs=S.segs.slice(0,i); S.speed+=30;
        if(rest.length){ const H=rest[0]; H.r=34; H.harm=true; const tr=[]; for(let k=0;k<rest.length-1;k++){ const a=rest[k], c=rest[k+1]; const n=Math.max(1,Math.round(Math.hypot(c.x-a.x,c.y-a.y)/6)); for(let m=0;m<n;m++) tr.push([lerp(a.x,c.x,m/n),lerp(a.y,c.y,m/n)]); }
          // 갈라진 뒤쪽이 아직 땅속이면 땅속에서 따로 자리를 잡고 솟는다. 파고드는 중이었으면 뒤쪽은 땅 위에 남아 제 갈 길을 간다
          const under=sunk(H); for(const q of S.holes) if(q.live&&q.up&&!under&&rest.some(sunk)){ q.live=false; q.end=q.t; }
          const hs=!under&&rest.some(sunk)?[{x:rest[rest.length-1].x,t:0.2,live:true,end:0,up:true}]:[];
          const air=under?0:H.y-(gY(H.x)-28), fall=air<-50;   // 공중에서 갈라졌으면 그 높이에서 떨어진다
          B.snakes.push({segs:rest,trail:tr,mode:under?'under':hs.length?'rise':'run',ex:null,from:H.x,holes:hs,hx:null,dy:0,dvy:0,dir:S.dir,x:H.x,speed:S.speed-60,wait:under?SNK.travel+SNK.swell:0,t:2.6,leap:under?0:fall?2:1,rear:0,ly:fall?air:0,lvy:0,spit:1.5,spitT:0}); bpTele(0.55); story('split'); }
        return 'done'; } return bpNope(p,b,h); }
    if(b.aimO&&b.aimO.knot&&b.vy<0) return 'done';   // 매듭을 겨누고 뛰어오르는 동안에는 앞을 막은 마디에 걸리지 않는다
    if(stomp(b,h)){ const i=S.segs.indexOf(p), k=[S.segs[i-1],S.segs[i+1]].find(q=>q&&q.knot&&q.alive&&!sunk(q)); if(k&&J>200) return k.onHit(b,h);   // 매듭 바로 옆을 밟아도 매듭이 풀린다
      solid(b,h,0.2); b.vy=-760; sndPong(1); p.flash=0.6; return 'done'; }
    return S.leap===2&&S.mode==='run'&&S.segs.indexOf(p)<2?bpSmash(b,h):bpOuch(b,h); };   // 머리로 덮칠 때가 가장 아프다
  MECH.boss=B; at(600,()=>story('tip')); });

// ───────── 4. 왕말랑이: 튕기는 몸, 왕관, 따로 노는 커다란 두 손 ─────────
// 손이 내리찍기, 바닥 쓸기, 손뼉을 번갈아 쓴다. 땅에 박히거나 손뼉 뒤 어지러울 때 세게 치면 금이 간다(손마다 두 번).
// 두 손이 다 부서지면 왕관을 감싼 빛이 꺼지고, 배를 밟고 뛰어올라 왕관을 부순다.
bpRedef('b4',M=>{ spring(300); spring(3300); GL(700,1000,3); GL(2600,2900,3);
  const cx=1900, body0=bpPart({r:190,x:cx,y:gY(cx)-190,col:'#f6a9c5'}); body0.bounceFlesh=true;
  const crown=bpPart({round:false,x:cx,y:body0.y-body0.r-30,w:170,h:80,col:'#fbe9b8',hp:3});
  const hands=[-1,1].map(s=>{ const p=bpPart({r:60,x:cx+s*330,y:body0.y-40,col:'#fff2f6',hp:1}); p.s=s; p.st='idle'; p.t=0; return p; });
  const B={o:crown,body:body0,crown,hands,t:0,vy:0,hop:3,next:2,turn:0,shellCol:'#fbe9b8',
    left(){ return [hands.reduce((a,p)=>a+(p.alive?p.hp:0),0)+Math.max(0,crown.hp),5]; },
    step(dt){ if(B.dead) return; B.t+=dt; const f=focus(), body=body0, gy=gY(body.x), live=hands.filter(p=>p.alive);
      B.shut=Math.max(0,(B.shut||0)-dt); B.hop-=dt; if(B.hop<=0&&body.y>=gy-body.r-1){ if(B.rage>0){ B.rage--; if(B.rage>0) runLater(0.01,()=>{ B.hop=1.05; }); } B.vy=-760; B.hop=live.length?3.4:2.3-(3-crown.hp)*0.3; sndBoing(1); }
      B.vy+=G*dt; body.y+=B.vy*dt; if(body.y>gy-body.r){ if(B.vy>400){ shockwave(body.x,320); bossWave(body.x,{from:body.r*0.8,v:500,life:1.3}); } body.y=gy-body.r; B.vy=0; }
      body.x+=clamp(f.x-body.x,-(live.length?120:170)*dt,(live.length?120:170)*dt); body.x=clamp(body.x,1000,2600); crown.x=body.x; crown.y=body.y-body.r-30+Math.sin(T*4)*3;
      // 다음 공격 고르기: 둘 다 있으면 셋에 한 번 손뼉
      B.next-=dt; if(B.next<=0&&live.length&&live.every(p=>p.st==='idle')){ const n=B.turn++;
        if(live.length===2&&n%3===2){ for(const p of live){ p.st='clapw'; p.t=0; } B.cy=f.y; B.cx=f.x; bpTele(BT.clap); }
        else { const p=live[n%live.length], use=(p,slam,wait)=>{ if(slam){ p.st='wind'; p.tx=f.x; bpTele(BT.hand); } else { p.st='sweepw'; p.from=f.x<body.x?2850:750; bpTele(BT.sweep); } p.t=-(wait||0); }; use(p,n%2===0);
          // 이어치기: 첫 바퀴가 지나면 다른 손이 다른 공격으로 뒤따른다
          if(live.length===2&&n>=2) use(live[(n+1)%2],n%2!==0,0.75); }
        B.next=live.length===2?1.5:0.9; }
      for(const p of hands){ if(!p.alive) continue; p.t+=dt; const hx=body.x+p.s*330, hy=body.y-40;
        if(p.st==='idle') bpSpring(p,hx+Math.sin(T*1.8+p.s)*24,hy+Math.cos(T*2.2+p.s)*30,45,7,dt);
        else if(p.st==='wind'){ p.tx+=clamp(f.x-p.tx,-260*dt,260*dt); bpSpring(p,p.tx,gY(p.tx)-440,100,12,dt); if(p.t>BT.hand){ p.st='slam'; p.t=0; p.vy=1000; } }
        else if(p.st==='slam'){ p.vy+=G*2.2*dt; p.y+=p.vy*dt; p.x+=(p.tx-p.x)*Math.min(1,dt*10); if(p.y+p.r>=gY(p.x)){ p.y=gY(p.x)-p.r*0.7; p.st='stuck'; p.t=0; shockwave(p.x,220); bossWave(p.x,{life:0.9}); sndThud(1); bpWin(BT.handStuck); } }
        else if(p.st==='stuck'){ if(p.t>BT.handStuck){ p.st='back'; p.t=0; } }
        else if(p.st==='sweepw'){ bpSpring(p,p.from,gY(p.from)-55,90,12,dt); if(p.t>BT.sweep&&(Math.abs(p.y-gY(p.x)+55)<70||p.t>BT.sweep+0.6)){ /* 손이 바닥에 닿은 다음에 쓴다 */ p.st='sweep'; p.t=0; p.sv=(p.from<1800?1:-1)*BT.sweepV; } }
        else if(p.st==='sweep'){ p.x+=p.sv*dt; /* 쓸기 속도는 따로 둔다. 스프링이 vx를 고쳐 쓰면 손이 바닥에서 영영 멈춘다 */ p.y+=(gY(p.x)-55+Math.sin(p.t*20)*4-p.y)*Math.min(1,dt*14); if(p.x<700||p.x>2900){ p.st='tired'; p.t=0; bpWin(BT.tired); } }
        else if(p.st==='tired'){ p.y+=(gY(p.x)-p.r*0.8-p.y)*Math.min(1,dt*6); if(p.t>BT.tired){ p.st='back'; p.t=0; } }
        else if(p.st==='clapw'){ bpSpring(p,B.cx+p.s*400,B.cy-10,100,12,dt); if(p.t>BT.clap){ p.st='clap'; p.t=0; } }
        else if(p.st==='clap'){ p.x+=(B.cx+p.s*52-p.x)*Math.min(1,dt*14); p.y+=(B.cy-10-p.y)*Math.min(1,dt*14);
          if(p.t>0.28&&p.s>0){ shockwave(B.cx,120); bursts.push({x:B.cx,y:B.cy,t:0,r:120,ring:true}); sndThud(1); for(const q of hands) if(q.alive&&q.st==='clap'){ q.st='dizzy'; q.t=0; } bpWin(BT.clapStuck); } }
        else if(p.st==='dizzy'){ p.y+=Math.sin(p.t*8)*0.6; if(p.t>BT.clapStuck){ p.st='back'; p.t=0; } }
        else if(p.st==='back'){ bpSpring(p,hx,hy,45,8,dt); if(p.t>0.9) p.st='idle'; }
        p.harm=p.st==='slam'||p.st==='sweep'||p.st==='clap'; }
      if(!live.length&&!B.bare){ B.bare=true; story('crown'); }
      if(B.t>5&&live.length===0&&Math.random()<dt*0.12&&waxes.filter(o=>o.alive&&o.frost).length<2){ frost(clamp(f.x+(Math.random()<0.5?-500:500),900,2700),{range:40}); } },
    draw(){ if(B.dead) return; const bd=body0, r=bd.r; ctx.save();
      // 망토
      ctx.save(); ctx.translate(bd.x,bd.y); body2(()=>{ ctx.beginPath(); ctx.moveTo(-r*0.7,-r*0.75); ctx.quadraticCurveTo(-r*1.4,r*0.2,-r*1.2,r*1.0); ctx.lineTo(r*1.2,r*1.0); ctx.quadraticCurveTo(r*1.4,r*0.2,r*0.7,-r*0.75); ctx.closePath(); },'#e25a78','#9a2e4c');
      ctx.fillStyle='#fffaf2'; ctx.fillRect(-r*1.22,r*0.9,r*2.44,r*0.13); ctx.fillStyle=M_INK; for(let i=0;i<9;i++){ ctx.beginPath(); ctx.arc(-r*1.1+i*r*0.275,r*0.96,3.5,0,TAU); ctx.fill(); } ctx.restore();
      ctx.save(); ctx.translate(bd.x,bd.y); const sq=B.vy===0?1.04:0.96; ctx.scale(sq,1/sq);
      body2(()=>{ ctx.beginPath(); ctx.arc(0,0,r,0,TAU); },'#ffc3d6','#e77fa6'); ctx.fillStyle='#ffe2ee'; ctx.beginPath(); ctx.ellipse(0,r*0.3,r*0.6,r*0.5,0,0,TAU); ctx.fill();
      ctx.strokeStyle='rgba(230,140,180,.7)'; ctx.lineWidth=3; ctx.setLineDash([10,10]); ctx.beginPath(); ctx.ellipse(0,r*0.3,r*0.6+4*PULSE,r*0.5+4*PULSE,0,0,TAU); ctx.stroke(); ctx.setLineDash([]);
      const fb={x:bd.x,y:bd.y,pop:bossHurtFace()?1.2:1}; mFace(fb,0,-r*0.35,r*0.75,{mouth:hands.some(p=>p.st==='clapw'||p.st==='wind'||p.st==='sweepw')?'open':'grin',skin:'#ffd0e0'});
      ctx.strokeStyle='#7a4a3a'; ctx.lineWidth=10; ctx.lineCap='round'; for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*6,-r*0.02); ctx.quadraticCurveTo(s*r*0.25,-r*0.1,s*r*0.38,0+Math.sin(T*3)*4); ctx.stroke(); } ctx.restore();
      // 왕관: 손이 남아 있으면 빛의 막이 감싼다
      if(crown.alive){ ctx.save(); ctx.translate(crown.x,crown.y); ctx.fillStyle='#fbe9b8'; ctx.beginPath(); ctx.moveTo(-85,40); ctx.lineTo(-85,-10); ctx.lineTo(-50,-45); ctx.lineTo(-20,-5); ctx.lineTo(0,-55); ctx.lineTo(20,-5); ctx.lineTo(50,-45); ctx.lineTo(85,-10); ctx.lineTo(85,40); ctx.closePath(); ctx.fill(); ctx.strokeStyle=M_INK; ctx.lineWidth=3; ctx.stroke();
        for(const [x,c] of [[-50,'#7fc4f2'],[0,'#e25a78'],[50,'#8ad6a0']]){ ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,12,11,0,TAU); ctx.fill(); ctx.stroke(); }
        ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; for(const l of crown.cr){ ctx.beginPath(); ctx.moveTo(l[0][0],l[0][1]); for(let i=1;i<l.length;i++) ctx.lineTo(l[i][0],l[i][1]); ctx.stroke(); }
        if(!B.bare||B.shut>0){ ctx.fillStyle='rgba(200,230,255,'+(0.22+0.1*PULSE)+')'; ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(0,-6,118,82,0,0,TAU); ctx.fill(); ctx.stroke(); }
        else { ctx.strokeStyle='rgba(255,200,90,'+(0.4+0.4*PULSE)+')'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.strokeRect(-95,-62,190,112); ctx.setLineDash([]); }
        if(crown.flash>0){ ctx.strokeStyle='rgba(255,255,255,'+crown.flash+')'; ctx.lineWidth=8; ctx.strokeRect(-100,-66,200,120); crown.flash-=0.05; } ctx.restore(); }
      // 손: 장갑 낀 커다란 손. 예고 때 빨갛게, 박혔을 때 금빛
      for(const p of hands){ if(!p.alive) continue; const k=Math.max(0,p.st==='wind'?p.t/BT.hand:p.st==='sweepw'?p.t/BT.sweep:p.st==='clapw'?p.t/BT.clap:0);
        if(p.st==='wind') bpShadow(p.tx,70,k);
        ctx.save(); ctx.translate(p.x,p.y); const fist=p.st==='slam'||p.st==='stuck'||p.st==='wind', ang=p.st==='sweep'||p.st==='sweepw'||p.st==='tired'?-p.s*Math.PI/2:p.st==='clap'||p.st==='clapw'||p.st==='dizzy'?p.s*Math.PI/2:0; ctx.rotate(ang+Math.sin(T*2+p.s)*0.08);
        const R=p.r; body(()=>{ ctx.beginPath(); if(fist){ rr(-R,-R*0.85,R*2,R*1.7,R*0.6); } else { ctx.ellipse(0,0,R,R*0.9,0,0,TAU); } },'#ffffff','#e8dde8',0,0,R);
        if(!fist){ for(let i=0;i<4;i++){ const fx=-R*0.6+i*R*0.4; body(()=>{ ctx.beginPath(); ctx.ellipse(fx,-R*0.95,R*0.17,R*0.38,0,0,TAU); },'#ffffff','#e8dde8',fx,-R,R*0.4); } body(()=>{ ctx.beginPath(); ctx.ellipse(-p.s*R*0.95,-R*0.1,R*0.35,R*0.18,p.s*0.6,0,TAU); },'#ffffff','#e8dde8',0,0,R*0.3); }
        else { ctx.strokeStyle=M_INK; ctx.lineWidth=2.5; for(let i=1;i<4;i++){ ctx.beginPath(); ctx.moveTo(-R+i*R*0.5,-R*0.85); ctx.lineTo(-R+i*R*0.5,-R*0.35); ctx.stroke(); } }
        ctx.fillStyle='#e25a78'; ctx.fillRect(-R*0.55,R*0.68,R*1.1,R*0.3); ctx.strokeStyle=M_INK; ctx.lineWidth=2.5; ctx.strokeRect(-R*0.55,R*0.68,R*1.1,R*0.3); ctx.restore();
        if(k>0) bpGlow(p.x,p.y,R+16,k);
        if(p.st==='stuck'||p.st==='tired'||p.st==='dizzy'){ ctx.strokeStyle='rgba(255,200,90,'+(0.5+0.4*PULSE)+')'; ctx.lineWidth=4; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(p.x,p.y,R+14,0,TAU); ctx.stroke(); ctx.setLineDash([]); if(p.st==='dizzy') bpStars(p.x,p.y-R-10,R*0.7); }
        bpCracks(p); bpFlash(p); }
      ctx.restore(); }};
  body0.onHit=(b,h)=>{ if(B.dead||T<(b.toHigh||0)) return 'done'; const J=bpJ(b,h); solid(b,h,0.3); const s=Math.sign(b.x-body0.x)||1; b.vy=-1350*SKIN.kick; b.vx=s*260+(b.vx*0.2);
    // 왕관의 빛이 꺼진 뒤에 배를 세게 들이받으면 왕관 위로 솟아오른다(전에는 늘 바깥으로 튕겨 내서 왕관에 닿을 길이 없었다)
    if(B.bare&&!(B.shut>0)&&crown.alive&&J>150&&state==='shell'){ const V=aimVel(b,crown); b.vx=V[0]; b.vy=V[1]; b.toHigh=T+V[2]+0.1; } b.launchT=1.2; sndBoing(1); sndPong(1); bursts.push({x:b.x,y:b.y+b.r,t:0,r:90,ring:true}); vib([10,10,20]); return 'done'; };
  for(const p of hands) p.can=J=>!(p.st==='stuck'||p.st==='tired'||p.st==='dizzy')?(p.harm?'hurt':'guard'):J>260?'ok':'weak';
  for(const p of hands) p.onHit=(b,h)=>{ if(B.dead) return 'done'; const J=bpJ(b,h), weak=p.st==='stuck'||p.st==='tired'||p.st==='dizzy';
    if(weak&&J>260){ p.hp--; if(p.hp<=0){ bpBreak(B,p,false); } else { bpCrack(B,p,b,h); p.st='back'; p.t=0; } solid(b,h,0.6); b.vy=Math.min(b.vy,-520); return 'done'; }
    return p.harm?bpSmash(b,h):bpNope(p,b,h); };
  crown.can=J=>!B.bare||B.shut>0?'guard':J>200?'ok':'weak'; body0.can=()=>'bounce';
  crown.onHit=(b,h)=>{ if(B.dead) return 'done'; const J=bpJ(b,h); if(!B.bare||B.shut>0) return bpNope(crown,b,h);
    if(J>200){ crown.hp--; BPLOG.hits++; addCrack(crown,b.x-h.nx*b.r,b.y-h.ny*b.r); solid(b,h,0.6); b.vy=Math.min(b.vy,-500); bossHit(B,crown.x,crown.y,crown.hp<=0); if(crown.hp<=0) bossDefeat(B,'rainbow'); else { B.shut=2.6; B.hop=0.55; B.rage=2; bpTele(0.55); b.vx=(Math.sign(b.x-body0.x)||-1)*620; b.vy=-560; b.toHigh=T+0.6; } return 'done'; }   /* 맞으면 머리를 털어 멀리 떨구고, 왕관을 감싼 채 연달아 쿵쿵 뛴다. 피하고 나면 다시 열린다 */
    solid(b,h,0.5); return 'done'; };
  MECH.boss=B; at(600,()=>story('tip')); });

// 체력 표시: 결합형 보스는 남은 부위 수를 센다
bossLeft=(function(_b){ return function(){ const B=MECH.boss; if(B&&B.left) return B.left(); return _b(); }; })(bossLeft);
{ const _ll=loadLevel; loadLevel=function(id){ BPLOG.hurtsAll=0; if(LEVELS[id]&&LEVELS[id].boss){ BPLOG.tele=[]; BPLOG.win=[]; BPLOG.hits=0; BPLOG.hurts=0; } _ll(id); }; }
Object.defineProperty(window.__g,'BPLOG',{get(){ return BPLOG; }});

// ════════ 입체로 도는 몸 ════════
// 예전에는 방향을 바꿔도 얼굴이 늘 정면이고 껍질만 납작한 원판처럼 돌았다. 이제 몸을 하나의 공으로 보고, 바라보는 각도(yaw)를 스프링으로 이어서 돌린다.
//  얼굴      공의 겉면에 붙어 있다. 돌아서면 먼 쪽 눈은 좁아지며 넘어가고, 가까운 쪽 눈이 앞으로 온다. 오른쪽에서 왼쪽으로 돌 때는 반드시 정면을 거친다
//  머리 장식 돌아선 쪽으로 옮겨 가며 늦게 따라온다
//  손        가까운 손은 몸 앞에, 먼 손은 몸 뒤에 있다. 달리면 앞뒤로 흔든다
//  껍질      빛은 제자리에 있고, 굳은 촛농 자국이 공의 앞뒤를 돌아 나온다. 테두리 무늬도 함께 돌아선다
//  돌아서는 동안 몸이 살짝 홀쭉해졌다가 말랑하게 되돌아온다. 보이는 것만 다루고 판정은 그대로다
'use strict';
const YAW={a:0,v:0,top:0,tv:0,k:0,kv:0}, YAW_MAX=0.5;
loadLevel=(function(_l){ return function(){ Object.assign(YAW,{a:0,v:0,top:0,tv:0,k:0,kv:0}); return _l.apply(this,arguments); }; })(loadLevel);
// 누구를 그리는 중인가: YF는 초상을 찍을 때의 각도(없으면 null), FYAW는 주인공이 아닌 얼굴(구한 친구, 왁스 병정)의 각도
let YF=null, FYAW=0;
const yawOn=()=>YF!=null||ctx===SKATE_CTX&&!titleOn;          // 초상은 정해 준 각도로 찍는다
const yawNow=()=>YF!=null?YF:yawOn()?YAW.a:0;
function yawWant(){ const f=focus(), c=ball.cling||ball.stick; if(state!=='shell'&&state!=='flesh') return 0; if(state==='shell'&&c) return -c.s*0.75;
  const vx=f.vx||0; if(Math.abs(vx)>26) return clamp(vx/170,-1,1)*YAW_MAX; if(press&&Math.abs(press.wx-f.x)>40) return Math.sign(press.wx-f.x)*0.36; return 0; }
function stepYaw(dt){ const w=yawWant(); let n=Math.max(1,Math.ceil(dt*120)); const h=dt/n; while(n--){ YAW.v+=((w-YAW.a)*210-YAW.v*19)*h; YAW.a+=YAW.v*h; YAW.tv+=((YAW.a-YAW.top)*150-YAW.tv*10)*h; YAW.top+=YAW.tv*h; const q=clamp(Math.abs(YAW.v)*0.022,0,0.17); YAW.kv+=((q-YAW.k)*420-YAW.kv*16)*h; YAW.k+=YAW.kv*h; } }
stepMech=(function(_s){ return function(dt){ _s.apply(this,arguments); stepYaw(dt); }; })(stepMech);
// 공 겉면의 가로 자리 u(-1~1)가 yaw만큼 돌았을 때의 자리와 폭
function onBall(u,a){ const q=Math.asin(clamp(u,-0.98,0.98))+a; return [Math.sin(q),Math.max(0,Math.cos(q))/Math.max(0.2,Math.cos(q-a))]; }
// 얼굴을 세 조각(왼눈과 볼, 입, 오른눈과 볼)으로 나눠 저마다 공 위의 제자리에 놓는다
eyes=(function(_e){ return function(x,y,r,mode,lx,ly,blink){ const a=PROTAG?yawNow():FYAW; if(Math.abs(a)<0.02) return _e.apply(this,arguments); const R=r*0.93, B=0.165; let out;
  for(const [u,x0,x1] of [[-0.42,-1.2,-B],[0,-B,B],[0.42,B,1.2]]){ const [p,w]=onBall(u*0.92,a*0.86); if(w<0.12) continue; ctx.save(); ctx.translate(x+p*R,y); ctx.transform(w,0,0,1,0,0); ctx.translate(-u*r,0); ctx.beginPath(); ctx.rect(x0*r,-r*1.4,(x1-x0)*r,r*2.8); ctx.clip(); try{ out=_e(0,0,r,mode,(lx||0)*0.25,ly,blink); } finally{ ctx.restore(); } }
  return out; }; })(eyes);
// 머리 위 표식: 몸보다 조금 늦게 따라오며 기운다
charTop=(function(_c){ return function(r){ const a=YF!=null?YF:yawOn()?YAW.top:0; if(Math.abs(a)<0.01) return _c.apply(this,arguments); ctx.save(); ctx.translate(Math.sin(a)*r*0.2,r*0.05*(1-Math.cos(a))); ctx.rotate((YF!=null?0:(YAW.top-YAW.a)*-0.5)+a*0.1); ctx.scale(1-0.14*Math.abs(a),1); const q=_c.apply(this,arguments); ctx.restore(); return q; }; })(charTop);
shellRim=(function(_s){ return function(id,r){ const a=yawNow(); if(Math.abs(a)<0.02) return _s.apply(this,arguments); ctx.save(); ctx.translate(Math.sin(a)*r*0.03,0); ctx.scale(1-(1-Math.cos(a))*0.62,1); const q=_s.apply(this,arguments); ctx.restore(); return q; }; })(shellRim);
// 굳은 촛농 자국: 비스듬한 축을 따라 공의 앞뒤를 돈다. 가운데로 올 때는 옅어져 얼굴을 가리지 않는다
const WAXP=[[0.2,0.75],[1.15,1.5],[2.0,1.0],[2.9,1.9],[3.7,0.85],[4.6,1.45],[5.5,2.2]].map(([lon,al])=>[Math.sin(al)*Math.cos(lon),Math.sin(al)*Math.sin(lon),Math.cos(al)]);
function waxSpots(r,ang,front){ const t=0.72, a=yawNow(), ca=Math.cos(ang), sa=Math.sin(ang), ct=Math.cos(t), st=Math.sin(t), cy=Math.cos(a), sy=Math.sin(a);
  for(let i=0;i<WAXP.length;i++){ const p=WAXP[i], x=p[0]*ca-p[1]*sa, y0=p[0]*sa+p[1]*ca, y=y0*ct-p[2]*st, z0=y0*st+p[2]*ct, X=x*cy+z0*sy, z=-x*sy+z0*cy; if((z>=0)!==front) continue; const d=Math.hypot(X,y), k=clamp((d-0.5)/0.32,0,1), al=(front?0.92:0.3)*k; if(al<0.03) continue; const q=0.15+0.035*(i%3), w=q*Math.max(0.3,Math.abs(z)*0.75+0.25);
    ctx.save(); ctx.globalAlpha*=al; ctx.translate(X*r*0.95,y*r*0.95); ctx.rotate(Math.atan2(y,X)); ctx.fillStyle=front?'#fff6e2':'#e9d6b4'; ctx.beginPath(); ctx.ellipse(0,0,w*r,q*r*1.25,0,0,TAU); ctx.fill(); if(front){ ctx.strokeStyle='rgba(150,120,90,.45)'; ctx.lineWidth=1.3; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.beginPath(); ctx.ellipse(-w*r*0.2,-q*r*0.45,w*r*0.35,q*r*0.3,0,0,TAU); ctx.fill(); } ctx.restore(); } }
// 빛: 껍질이 굴러도 하늘 쪽에 머문다. 아래에는 그늘이 고인다
function waxLight(r){ ctx.save(); ctx.lineCap='round'; ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=r*0.1; ctx.beginPath(); ctx.arc(0,0,r*0.86,-2.5,-1.8); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(Math.cos(-1.5)*r*0.86,Math.sin(-1.5)*r*0.86,r*0.05,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(120,70,90,.16)'; ctx.lineWidth=r*0.2; ctx.beginPath(); ctx.arc(0,0,r*0.88,0.35,Math.PI-0.75); ctx.stroke(); ctx.restore(); }
// 손의 깊이: 돌아선 반대쪽 손이 보는 사람에게 가깝다
const nearHand=()=>{ const a=yawNow(); return a>0.16?0:a<-0.16?1:-1; };
function handAt(i,b,r,o){ const a=yawNow(), s=i?1:-1, k=Math.abs(a)/YAW_MAX, near=nearHand()===i, up=HERO.hy[i]<-0.3, run=b.on&&Math.abs(b.vx||0)>60?Math.sin(HERO.ph+(i?Math.PI:0))*0.26*k:0; let x=HERO.hx[i]; if(k>0.02&&!(b.cling||b.stick)) x=near?x*(1-(up?0.18:0.36)*k)+run:x*(1-0.12*k)-run*0.5; const z=near?1+0.2*k:1-0.16*k; heroNub(x*r*1.02*o,(HERO.hy[i]+(near&&!up?0.1*k:0))*r*o,r*0.17*LIMB[COMPID][0]*z,r*0.15*LIMB[COMPID][0]*z); }
function heroFront(b,r){ if(titleOn) return; const i=nearHand(); if(i>=0) handAt(i,b,r,1+0.06*Math.min(2,b.overK||0)); }
// 돌아서는 동안 홀쭉해졌다가 출렁이며 돌아온다
drawBall=(function(_d){ return function(){ const k=YF==null&&yawOn()?YAW.k:0, b=ball; if(Math.abs(k)<0.006) return _d.apply(this,arguments); ctx.save(); ctx.translate(b.x,b.y+b.r); ctx.transform(1,0,-YAW.v*0.012,1,0,0); ctx.scale(1-k,1+k*0.55); ctx.translate(-b.x,-b.y-b.r); try{ return _d.apply(this,arguments); } finally{ ctx.restore(); } }; })(drawBall);
drawDrop=(function(_d){ return function(q){ const k=YF==null&&yawOn()&&q===drops[0]?YAW.k:0; if(Math.abs(k)<0.006) return _d.apply(this,arguments); ctx.save(); ctx.translate(q.x,q.y+q.r); ctx.scale(1-k,1+k*0.55); ctx.translate(-q.x,-q.y-q.r); try{ return _d.apply(this,arguments); } finally{ ctx.restore(); } }; })(drawDrop);
// ───────── 다른 캐릭터도 같은 규칙으로 돈다
// 구한 친구는 가는 쪽을, 왁스 병정은 다가오는 주인공을 본다. 몬스터는 jelly.js의 foeTurn이 몸과 얼굴을 함께 돌린다
const lookAt=(o,far)=>{ const f=focus(), d=f.x-o.x; return Math.abs(d)<(far||620)?clamp(d/220,-1,1)*0.46:0; };
drawWax=(function(_d){ return function(o){ if(!o||titleOn||o.type!=='soldier'||o.kind||o.nodraw) return _d.apply(this,arguments); const k=FYAW; o.yw=(o.yw||0)+(lookAt(o)-(o.yw||0))*0.12; FYAW=o.yw; try{ return _d.apply(this,arguments); } finally{ FYAW=k; } }; })(drawWax);

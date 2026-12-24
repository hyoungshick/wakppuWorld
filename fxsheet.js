// ════════ 구운 이펙트: 폭발, 먼지, 왁스 터짐, 땅 울림, 되입기 빛 ════════
// Eteru-ThreeJS-VFX(Apache-2.0)의 3D 효과를 게임 색으로 바꿔 16장짜리 투명 그림으로 구웠다(tools/vfx/README.md).
// 게임 안에서는 3D를 돌리지 않는다. 그림 한 장에서 칸을 골라 그릴 뿐이라 휴대폰에서도 가볍다.
// 그림을 아직 못 읽었거나 화질이 낮은 단계(QL.lv 2 이상)면 fxSheet가 false를 돌려주고, 부른 쪽은 예전 그림을 그대로 쓴다.
'use strict';
// 칸 크기(cw, ch), 칸 안의 기준점(ax, ay: 땅이나 폭발의 가운데), 보여 주는 시간(초), 서서히 나타나고 사라지는 비율
const FXS={ blast:{cw:224,ch:203,ax:0.5,ay:0.52,dur:0.62,in:0,out:0.25}, dust:{cw:200,ch:114,ax:0.5,ay:0.76,dur:0.55,in:0,out:0.4},
  pop:{cw:224,ch:161,ax:0.5,ay:0.55,dur:0.5,in:0,out:0.3}, quake:{cw:256,ch:248,ax:0.5,ay:0.72,dur:0.85,in:0.04,out:0.35},
  violet:{cw:256,ch:248,ax:0.5,ay:0.72,dur:0.85,in:0.04,out:0.35}, heal:{cw:200,ch:193,ax:0.5,ay:0.87,dur:1.15,in:0.12,out:0.35} };
const FXQ=[], FXMAX=6;
for(const k in FXS){ const q=FXS[k]; q.img=new Image(); q.img.onload=()=>{ q.ok=q.img.naturalWidth===q.cw*4&&q.img.naturalHeight===q.ch*4; }; q.img.src='vfx/'+k+'.webp'; }
// x, y에 w 너비로 튼다. opt: flip 좌우 뒤집기, a 진하기, follow 따라갈 물체
function fxSheet(k,x,y,w,opt){ const q=FXS[k]; if(!q||!q.ok||QL.lv>1||titleOn) return false; const near=FXQ.find(e=>e.k===k&&e.t<0.09&&Math.hypot(e.x-x,e.y-y)<w*0.35); if(near){ near.w=Math.max(near.w,w); return true; }
  FXQ.push(Object.assign({k,x,y,w,t:0,a:1,flip:FXQ.length%2>0},opt)); if(FXQ.length>FXMAX) FXQ.shift(); return true; }
step=(function(_s){ return function(dt){ for(let i=FXQ.length-1;i>=0;i--) if((FXQ[i].t+=dt)>=FXS[FXQ[i].k].dur) FXQ.splice(i,1); return _s.apply(this,arguments); }; })(step);
loadLevel=(function(_l){ return function(){ FXQ.length=0; return _l.apply(this,arguments); }; })(loadLevel);
drawMechFront=(function(_d){ return function(){ _d.apply(this,arguments); for(const e of FXQ){ const q=FXS[e.k], u=e.t/q.dur, f=Math.min(15,Math.floor(u*16)), h=e.w*q.ch/q.cw, a=e.a*(q.in&&u<q.in?u/q.in:1)*(u>1-q.out?(1-u)/q.out:1);
    if(e.x+e.w<cam.x-W/(S*cam.z)||e.x-e.w>cam.x+W/(S*cam.z)) continue; ctx.save(); ctx.globalAlpha*=clamp(a,0,1); ctx.translate(e.follow?e.follow.x:e.x,e.y); if(e.flip) ctx.scale(-1,1);
    ctx.drawImage(q.img,f%4*q.cw+1,(f>>2)*q.ch+1,q.cw-2,q.ch-2,-e.w*q.ax,-h*q.ay,e.w,h); ctx.restore(); } }; })(drawMechFront);

// ───────── 어디에 쓰는가
// 폭탄과 폭발. 구운 그림이 나오면 monsters.js의 별 모양 폭발은 그리지 않는다
boom=(function(_b){ return function(x,y,R){ const r=_b.apply(this,arguments); if(fxSheet('blast',x,y,R*2.5)) BLAST.length=0; return r; }; })(boom);
// 보스가 내려찍는 충격
shockwave=(function(_w){ return function(x,R){ const r=_w.apply(this,arguments); fxSheet(LV&&LV.world===3?'violet':'quake',x,gY(x),clamp(R*1.5,220,460)); return r; }; })(shockwave);
// 구슬 뱀이 땅을 파고들고 뚫고 나올 때
snkSoil=(function(_s){ return function(x,n){ const r=_s.apply(this,arguments); if(n>=16) fxSheet('violet',x,gY(x)+4,330); return r; }; })(snkSoil);
// 두꺼운 왁스가 깨질 때, 내 껍질이 터질 때
shatter=(function(_s){ return function(o,ix,iy,bvx,bvy,opt){ const big=o&&(o.type==='thick'||(o.w||0)>=110||(o.h||0)>=110), x=o&&o.x, y=o&&o.y, r=_s.apply(this,arguments); if(big&&!(opt&&opt.quiet)) fxSheet('pop',x,y,clamp(Math.max(o.w||0,o.h||0,(o.r||0)*2)*3,280,460)); return r; }; })(shatter);
burstShell=(function(_b){ return function(byHit){ const x=ball.x,y=ball.y,w=clamp(ball.r*8,300,520), r=_b.apply(this,arguments); if(!byHit&&state!=='shell') fxSheet('pop',x,y,w); return r; }; })(burstShell);
bossDefeat=(function(_b){ return function(B){ const live=B&&!B.dead,x=B&&B.o&&B.o.x,y=B&&B.o&&B.o.y, r=_b.apply(this,arguments); if(live) fxSheet('pop',x,y,620); return r; }; })(bossDefeat);
// 높은 데서 쿵 내려앉을 때 먼지, 샘에서 껍질을 다시 입을 때 빛
{ let on=true, fall=0, was=''; stepMech=(function(_s){ return function(dt){ _s(dt); if(titleOn||!LV) return; const b=state==='shell'?ball:null, g=b&&(b.on||b.gT<0.03);
    if(b){ if(g&&!on&&fall>620) fxSheet('dust',b.x,b.y+b.r*0.9,clamp(b.r*4.2+fall*0.1,220,380)); on=g; fall=g?0:Math.max(0,b.vy||0); } else { on=true; fall=0; }
    if(state==='reshell'&&was!=='reshell'&&reshell&&reshell.sp) fxSheet('heal',reshell.sp.x,springY(reshell.sp)+6,240,{flip:false}); was=state; }; })(stepMech); }

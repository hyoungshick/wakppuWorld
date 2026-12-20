// ════════ 1-1 금 간 아침: 뒷부분을 네 장면으로 다시 짜기 ════════
// 앞부분(깨어나기, 굴리기, 턱 넘기, 점프로 숨은 친구, 약 9,600까지)은 그대로 두고, 그 뒤를 고조와 마무리가 있는 장면으로 바꾼다.
//  가. 연쇄 격파 언덕: 긴 내리막에 박자 간격의 왁스. 속도를 살리면 10연속 격파(이 판의 도전)가 자연스럽게 된다
//  나. 롤러코스터 골짜기: 깊이 떨어졌다가 가파르게 솟아 하늘로 날아오른다. 공중에 반짝이 길, 높은 곳에 숨은 친구, 마을 불빛이 보인다
//  다. 왁스 요새: 내리막 끝의 큰 요새. 빠르게 들이받으면 여러 겹이 한꺼번에 무너지고 친구들이 쏟아져 나온다
//  라. 마을 어귀: 노래꾼이 줄지어 선 내리막을 따라 출구로
'use strict';
{ const L=LEVELS.s11, KEEP=9950;
  const cps=CPS_11.filter(p=>p[0]<=KEEP);
  cps.push(
    // 가. 연쇄 격파 언덕
    [10400,740],[12600,960],[12900,962],[13300,884],[13650,880],
    // 나. 롤러코스터 골짜기
    [13800,900],[14500,1280],[14900,1290],[15200,1110],[15330,1010],[15360,1004],[15520,1150],[16300,1180],[17000,1190],
    // 다. 왁스 요새
    [18200,1240],[19300,1244],[19700,1190],[20000,1186],
    // 라. 마을 어귀
    [20400,1200],[22000,1330],[23400,1332]);
  L.cps=cps; L.len=23400; L.exit=22900; L.marks=[[3000,'wall'],[15100,'view']];
  L.build=(function(_b){ return function(){ _b();
    // 뒷부분의 옛 물건을 걷어 낸다
    const cut=x=>x>KEEP-150; for(const o of waxes.slice()) if(cut(o.x)){ o.alive=false; const i=waxes.indexOf(o); if(i>=0) waxes.splice(i,1); }
    for(let i=springs.length-1;i>=0;i--) if(cut(springs[i].x)) springs.splice(i,1);
    for(let i=pickups.length-1;i>=0;i--) if(cut(pickups[i].x)) pickups.splice(i,1);
    for(let i=rocks.length-1;i>=0;i--){ const r=rocks[i]; if(r.x>KEEP-150&&r.h<1400) rocks.splice(i,1); }
    // 가. 연쇄 격파 언덕: 박자(약 0.33초)마다 하나씩. 공중 왁스는 한 번씩 섞어 리듬을 준다
    springs.push({x:10150});
    for(let i=0;i<9;i++){ const x=10700+i*230; if(i%3===2) orb(x,96,30); else block(x,52,62); }
    GA(10500,12700,14,52,30);
    soldier(13150,{range:20}); soldier(13480,{range:30});   // 오르막 끝의 둘: 처음엔 속도로, 다음엔 쏘아서
    // 나. 롤러코스터 골짜기
    springs.push({x:13600});
    GA(13900,14450,6,50,20); dashPad(14560,220); for(let k=0;k<3;k++){ const x=14560+k*130; RINGS.push({x,y:gY(x)-86-Math.sin(k/2*Math.PI)*40,t:0,hit:0}); }
    GA(15400,15560,3,190,40); GA(15700,15900,3,200,60);                       // 하늘의 반짝이 길
    cage(15625,300,{y:gY(15625)-300});                 // 높이 날아야 닿는 숨은 친구
    itemBox(16050,60);
    orb(16450,110,30,{loot:2}); orb(16700,150,30);
    // 숙련자 경로 1: 골짜기 바닥에서 제때 쏘면 공중 왁스를 연달아 깨며 높이 난다
    for(let i=0;i<4;i++){ const xx=15360+i*120; orb(xx,0,24,{float:true,y:gY(15340)-200-i*45,loot:i===3?1:0}); }
    // 숙련자 경로 2: 요새 앞 공중 발사대에 닿으면 지붕 위 사탕 계단으로. 지붕 끝에서 요새를 위에서 내리찍는다
    launcher(17720,160,-40,1350); { const HS=[330,310,292,276]; for(let i=0;i<4;i++){ const px=18150+i*260; plat(px,gY(px)-HS[i],230,{col:['#ffd9e4','#fff0c9','#dff3e4','#e6defa'][i%4]}); } }
    GA(18160,19150,8,0,30,gY(18600)-390); orb(18700,0,30,{float:true,y:gY(18700)-420,loot:3});
    // 다. 왁스 요새: 내리막에서 붙은 속도로 들이받는다
    springs.push({x:17150});
    GA(17300,18100,8,46,20);
    tower(18500,5,64,46); thick(18760,120,160,3,{friend:2,loot:3,col:'#f3e0c8'}); tower(19020,4,60,44);
    orb(18620,260,32,{loot:1}); orb(18900,300,32); soldier(19200,{range:24});
    // 라. 마을 어귀
    springs.push({x:19850});
    GA(20100,22500,16,46,24); for(let k=0;k<3;k++){ const x=21000+k*150; RINGS.push({x,y:gY(x)-90-Math.sin(k/2*Math.PI)*60,t:0,hit:0}); }
    orb(21800,120,30,{friend:1});
  }; })(L.build); }

// ════════ 1-1 첫 장면: 멀리 산꼭대기의 큰 초를 한 번 비춘다 ════════
// 시작 이야기의 큰 초가 지금도 저기서 온 나라의 왁스를 빨아들이고 있다는 것을 처음부터 보여 준다(마지막 보스가 저 초다).
// 처음 한 번만, 판 이름 카드가 지나간 뒤에 약 5초. 화면 위아래가 살짝 닫히고, 나머지는 어두워지며 큰 초만 밝게 커진다.
// 땅 곳곳에서 왁스 방울이 큰 초 쪽으로 빨려 올라간다. 화면을 누르면 바로 끝난다.
Object.assign(I18N.ko,{gcName:'큰 초'}); Object.assign(I18N.en,{gcName:'The Great Candle'});
const GCS={on:false,t:0,d:5.2,b:0,p:null};
function gcEase(){ const t=GCS.t; if(t<0) return 0; if(t<0.9) return fxEase(t/0.9); if(t>GCS.d-0.8) return fxEase(Math.max(0,(GCS.d-t)/0.8)); return 1; }
function gcEnd(){ if(GCS.on&&GCS.t>=0&&GCS.t<GCS.d-0.8) GCS.t=GCS.d-0.8; }
loadLevel=(function(_l){ return function(id){ GCS.on=false; GCS.b=0; GCS.p=null; const r=_l.apply(this,arguments);
  if(id==='s11'&&!(PROG.seen&&PROG.seen.gc)&&!(navigator.webdriver&&!window.__gcTest)){ GCS.on=true; GCS.t=-1.9; PROG.seen=PROG.seen||{}; PROG.seen.gc=1; saveProg(); }
  return r; }; })(loadLevel);
step=(function(_s){ return function(dt){ _s(dt); if(!GCS.on) return; if(titleOn||!LV||LV.id!=='s11'){ GCS.on=false; GCS.b=0; return; }
  const was=GCS.t; GCS.t+=dt; if(was<0.4&&GCS.t>=0.4) say('wow',true); GCS.b=gcEase(); if(GCS.t>=GCS.d){ GCS.on=false; GCS.b=0; } }; })(step);
// 비추는 동안 누르면 껍질을 깨지 않고 장면만 끝낸다
breakOut=(function(_b){ return function(){ if(GCS.on&&GCS.t>-0.2&&GCS.t<GCS.d-0.8){ gcEnd(); return; } return _b.apply(this,arguments); }; })(breakOut);
// 큰 초를 그 자리(아랫부분)를 중심으로 키워 그린다
drawGreatCandle=(function(_d){ return function(k,hz){ const b=GCS.b; const s=(0.42+0.13*((LV&&LV.world)||1))*Math.min(1.2,Math.max(0.6,S*1.5)), tx=W*0.8-cam.x*0.012*k, by=hz+30*s;
  if(b<=0.001){ GCS.p=null; return _d(k,hz); } const z=1+0.5*b; GCS.p={x:tx,y:by,s:s*z};
  ctx.save(); ctx.translate(tx,by); ctx.scale(z,z); ctx.translate(-tx,-by); _d(k,hz);
  // 비출 때는 몸을 또렷하게 덧칠하고 불꽃 둘레를 크게 밝힌다
  ctx.globalAlpha=b; ctx.fillStyle='#f3d2c4'; ctx.strokeStyle='rgba(150,90,80,.7)'; ctx.lineWidth=2/z; ctx.beginPath(); ctx.roundRect(tx-16*s,by-250*s,32*s,96*s,9*s); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#f3d2c4'; for(const [dx,h] of [[-10,30],[4,48],[11,22]]){ ctx.beginPath(); ctx.roundRect(tx+dx*s-2.5*s,by-250*s,5*s,h*s,2.5*s); ctx.fill(); }
  const fy=by-266*s, g=ctx.createRadialGradient(tx,fy,1,tx,fy,90*s); g.addColorStop(0,'rgba(255,200,120,.75)'); g.addColorStop(1,'rgba(255,200,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(tx,fy,90*s,0,TAU); ctx.fill();
  ctx.fillStyle='rgba(255,170,90,.95)'; ctx.beginPath(); ctx.ellipse(tx,fy,9*s,16*s,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff4cf'; ctx.beginPath(); ctx.ellipse(tx,fy+4*s,4*s,8*s,0,0,TAU); ctx.fill();
  ctx.restore(); }; })(drawGreatCandle);
drawMechScreen=(function(_d){ return function(){ _d.apply(this,arguments); const b=GCS.b, P=GCS.p; if(!GCS.on||b<=0.001||!P||titleOn) return;
  const cx=P.x, cy=P.y-160*P.s, R=200*P.s;
  ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0);
  // 큰 초만 밝게: 둘레를 어둡게 덮는다
  const g=ctx.createRadialGradient(cx,cy,R*0.45,cx,cy,R*1.25); g.addColorStop(0,'rgba(60,30,40,0)'); g.addColorStop(1,'rgba(60,30,40,'+0.5*b+')');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  // 왁스 방울이 땅에서 큰 초로 빨려 올라간다
  for(let i=0;i<22;i++){ const u=((GCS.t*0.42+i*0.137)%1), sx=W*(0.05+0.62*((i*0.379)%1)), sy=H*(0.78+0.12*((i*0.61)%1)), mx=(sx+cx)/2, my=Math.min(sy,cy)-H*0.18;
    const x=(1-u)*(1-u)*sx+2*(1-u)*u*mx+u*u*cx, y=(1-u)*(1-u)*sy+2*(1-u)*u*my+u*u*(P.y-40*P.s), r=(4.5-2.5*u)*Math.min(1.4,W/700);
    ctx.globalAlpha=b*Math.min(1,u*5)*(1-u*0.6); ctx.fillStyle='#fff0cf'; ctx.strokeStyle='rgba(214,150,80,.9)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha=1;
  // 위아래 띠
  const bar=H*0.085*b; ctx.fillStyle='rgba(40,24,30,.9)'; ctx.fillRect(0,0,W,bar); ctx.fillRect(0,H-bar,W,bar);
  // 이름표
  const fs=Math.round(Math.max(16,Math.min(26,W/34))); ctx.font='900 '+fs+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  const lx=Math.min(W-90,Math.max(90,cx)), ly=Math.min(H-bar-fs*1.4,P.y-120*P.s); ctx.globalAlpha=Math.min(1,Math.max(0,(GCS.t-0.6)*2))*b;
  const tw=ctx.measureText(tr('gcName')).width+fs*1.4; ctx.fillStyle='rgba(255,248,236,.95)'; ctx.beginPath(); ctx.roundRect(lx-tw/2,ly-fs*0.85,tw,fs*1.7,fs*0.85); ctx.fill();
  ctx.fillStyle='#b8501c'; ctx.fillText(tr('gcName'),lx,ly+1);
  ctx.restore(); }; })(drawMechScreen);

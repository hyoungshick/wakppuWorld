// ════════ 판 늘리기: 판마다 뒤에 이어지는 구간 ════════
// 재어 보니(2026-12-27) 한 판이 봇으로 20~50초였다. 횡스크롤 게임의 보통 판(1~3분)보다 짧아서, 판마다 두세 구간에서 많게는 여섯 구간을 잇는다.
//  - 한 월드 안에서는 같은 구간을 되풀이하지 않는다. 앞에는 그 판에서 배운 것, 끝에는 시원한 것을 둔다
//  - 구간은 stages.js의 SCENES와 같은 꼴이다(tb 땅, fill 물건). 구덩이 폭과 몬스터는 월드에 맞춘다. 가시와 탄은 leap.js가 난이도 표대로 더 놓는다
// stages.js보다 먼저 불러온다
'use strict';
const LPIT=[0,170,205,245,280,310], lpit=()=>LPIT[EXT_W||1];
const LFOE=[null,['grunt','hopper'],['snail','hopper','grunt'],['roller','grunt','bomber'],['snail','hopper','stomper'],['guard','stomper','bomber']];
const lfoe=(w,i,x)=>{ const k=LFOE[w][i%LFOE[w].length]; return k==='stomper'?stomper(x,240):makeFoe(k,x); };
// 뒤 월드의 구간에는 뛰어넘을 가시를 처음부터 넣어 둔다
const lspike=x=>{ const o=spiky(x); o.range=0; o.prange=0; return o; };
// 볼링 핀: 가운데가 n층인 왁스 피라미드
const pins=(x,n)=>{ for(let k=0;k<n*2-1;k++) tower(x+k*78,n-Math.abs(k-n+1),50,40); };
// 낮은 담: 굴러서는 막히고 한 번 뛰면 넘는다. 넘은 자리에 부술 것을 두면 '넘고 부수고'의 박자가 된다. 담 둘레의 왁스는 걷어 낸다
function fence(x,h){ const g=gY(x); for(const o of waxes) if(o.alive&&!o.float&&o.type!=='plate'&&Math.abs(o.x-x)<(o.w||60)/2+70){ o.alive=false; o.gone=true; } rocks.push({x:x-21,y:g-(h||58),w:42,h:(h||58)+240,fence:true}); }   // 밑동은 땅이 가장 깊이 패여도 드러나지 않게 깊이 묻는다. 얕으면 말랑한 몸이 밑에 낀다
const LCOL=[null,'#ffe3b8','#bfe6c8','#d6e2ff','#ffe6f1','#e2d6fb'];
Object.assign(TWISTS,{
  // 옴폭 골짜기 셋: 내려다보며 뛰면 바닥의 몬스터를 밟고 건너편으로 튀어 오른다
  dips:{tb:t=>{ t.flat(300); for(let i=0;i<3;i++) t.down(320,120).flat(280).up(320,120).flat(200); t.flat(160); }, fill:(x,w)=>{ spring(x+110); const y=gY(x+200); for(let i=0;i<3;i++){ const c=x+300+i*1120+460; lfoe(w,i,c); GA(c-330,c+330,6,90,90,y); orb(c+40,300,28,{loot:i===2?2:0,friend:i===1?1:0}); } }},
  // 언덕 위 포대: 꼭대기에서 쏘는 놈에게 비탈을 오르며 다가가 밟는다
  hillguns:{tb:t=>{ t.flat(420).up(440,120).flat(320).down(440,120).flat(460).up(440,140).flat(320).down(440,140).flat(320); }, fill:(x,w)=>{ spring(x+110); for(const [d,k] of [[1020,'thrower'],[2700,w>1?'cannon':'thrower']]){ const o=makeFoe(k,x+d); o.keep=true; GA(x+d-620,x+d-120,5,60,30); orb(x+d,230,28,{loot:1}); } if(w>=4) lspike(x+1740); else block(x+1760,52,62); GL(x+3000,x+3380,4); if(w>=5) lspike(x+3440); }},
  // 징검섬: 구덩이 셋 사이의 섬. 한 섬에는 밟을 놈이 있다
  islets:{tb:t=>{ const P=lpit(); t.flat(420); t.pit(P); t.flat(430); t.pit(P); t.flat(430); t.pit(P); t.flat(480); }, fill:(x,w)=>{ const P=LPIT[w], y=gY(x+200); spring(x+130); for(let i=0;i<3;i++){ const a=x+420+i*(P+430); GA(a-70,a+P+70,6,80,130,y); } lfoe(w,0,x+420+P*2+430+235); orb(x+420+P+200,190,28,{loot:1}); if(w>=5) lspike(x+420+P*3+860+330); }},
  // 도약대: 긴 내리막에서 속도를 모아 끝에서 날아오른다. 내려앉는 곳에는 와르르 무너질 더미
  skijump:{tb:t=>{ t.flat(260).down(1400,270).flat(120).up(220,100).flat(40).to(60,250).flat(420).down(700,70).flat(420); }, fill:(x,w)=>{ spring(x+100); dashPad(x+190,160); for(let i=0;i<4;i++) block(x+520+i*270,52,60); GL(x+420,x+1500,8,44); const e=x+2040, y=gY(e-20); for(let k=0;k<3;k++) RINGS.push({x:e+150+k*150,y:y-150-Math.sin(k/2*Math.PI)*50,t:0,hit:0}); GA(e+60,e+560,6,150,80,y); orb(e+330,0,30,{float:true,y:y-290,loot:3,friend:1}); tower(e+820,4,58,42); tower(e+920,5,58,42); block(e+1020,56,70); }},
  // 1-1 뛰어내려 와르르: 몬스터를 밟으며 세 턱을 오르고, 벼랑 끝에서 뛰어내려 아래 탑 넷을 한꺼번에 무너뜨린다
  plunge:{tb:t=>{ t.flat(300); for(let i=0;i<3;i++) t.step(84).flat(300); t.flat(140).to(60,330).flat(1400).down(700,130).flat(1500); }, fill:(x,w)=>{ spring(x+120); for(let i=0;i<3;i++){ const s=x+300+i*420; GA(s-80,s+190,4,120,40); if(i){ const o=makeFoe('grunt',s+290); o.range=0; o.keep=true; } else block(s+290,54,60); }
    const e=x+1700, y=gY(e-30); for(let k=0;k<3;k++) RINGS.push({x:e+150+k*150,y:y-110+k*k*26,t:0,hit:0}); GA(e+40,e+520,6,150,40,y);
    [[250,4],[400,6],[550,7],[700,5]].forEach(([d,n])=>tower(e+60+d,n,58,42)); orb(e+470,0,32,{float:true,y:y-70,loot:3,friend:2}); thick(e+930,96,130,2,{friend:2,loot:3,col:'#f3e0c8'}); 
    // 마무리: 셋을 이어 밟고, 세 번째에 튀어 오른 힘으로 마지막 탑을 덮친다
    for(let i=0;i<3;i++){ const o=makeFoe('grunt',e+2360+i*LEAP.step); o.range=0; o.keep=true; } GA(e+2300,e+3260,9,170,50); tower(e+3330,5,58,42); tower(e+3430,3,58,42); }},
  // 1-2 담장 넘기: 담과 왁스가 번갈아 온다. 넘고, 부수고, 넘고, 밟고. 간격이 점점 짧아져 마지막에는 숨 돌릴 틈이 없다
  fences:{tb:t=>{ t.flat(3500); }, fill:(x,w)=>{ spring(x+110); let c=x+560; [560,520,480,440,410,0].forEach((g,i)=>{ if(i%2){ const o=makeFoe('grunt',c+g*0.5+20); o.range=0; o.keep=true; } else if(g) tower(c+g*0.5,2+(i>>1),50,42); fence(c); GA(c-120,c+140,4,96,60); c+=g; }); [[300,3],[380,5],[460,4]].forEach(([d,n])=>tower(c+d,n,52,42)); orb(c+380,300,30,{loot:3,friend:2}); }},
  // 1-3 성문 들이받기: 포장 비탈에서 붙은 속도를 살려, 포장이 끊긴 자리의 몬스터를 밟고 튀어 올라 성문을 부순다. 문은 갈수록 두껍다
  gatecrash:{tb:t=>{ t.flat(260); for(let i=0;i<3;i++) t.down(620,110).flat(620); t.flat(200); }, fill:(x,w)=>{ spring(x+110); dashPad(x+190,150); for(let i=0;i<3;i++){ const a=x+260+i*1240; plateRun(a+40,a+560); GL(a+80,a+560,4,40); { const o=makeFoe('grunt',a+790); o.range=0; o.keep=true; } GA(a+690,a+1010,5,110,70); thick(a+1000,80+i*10,110+i*26,2+i,{friend:1+i,loot:1+i}); if(i===1) spring(a+1160); } tower(x+3990-140,4,54,42); }},
  // 2-1 밟고 벽 넘기: 벽 앞의 몬스터를 밟고 튀어 오르면 왁스 벽을 훌쩍 넘어 뒤에 선 탑을 덮친다. 속도가 붙었으면 그대로 뚫어도 된다. 벽은 갈수록 높고 두껍다(깨지지 않는 벽으로 했더니 빠르게 날아온 공이 되튕겨 흐름이 끊겼다)
  stompwall:{tb:t=>{ t.flat(2020); t.pit(195); t.flat(865); t.pit(195); t.flat(1325); }, fill:(x,w)=>{ spring(x+110); let c=x+620; [[80,2,760],[96,3,1060],[112,4,1060],[128,5,0]].forEach(([h,n,g],i)=>{ const o=makeFoe('grunt',c); o.range=0; o.keep=true; thick(c+225,46,h,1+i,{friend:i===1||i===3?1:0,loot:1,col:'#bfe6c8'}); GA(c-30,c+400,5,150,130); tower(c+430,n,52,42); if(i>1) tower(c+520,n-1,52,42); if(i===1||i===2) GA(c+590,c+890,5,90,80); if(i===1) spring(c+1060-150,{keep:true}); c+=g; }); orb(c+760,190,30,{loot:3,friend:2}); (LV.M.noleap=LV.M.noleap||[]).push([x+300,x+4500]); }},
  // 2-1 벽 둘을 올라 통통 늪으로: 끈적한 벼랑 둘을 오른 다음 꼭대기에서 뛰어내리면, 통통 바닥이 떨어진 높이만큼 되돌려 준다. 튀어 오를 때마다 왁스가 터진다
  walldive:{tb:t=>{ t.flat(560).to(14,-190).flat(520).to(14,-200).flat(560).to(60,390).flat(2300); }, fill:(x,w)=>{ spring(x+120); cliffWall(x+574); cliffWall(x+1108); for(const d of [900,1440]){ const o=makeFoe('grunt',x+d); o.range=0; o.keep=true; } spring(x+1190,{keep:true}); const e=x+1668, y=gY(e-40), g=gY(e+300);
    for(let k=0;k<3;k++) RINGS.push({x:e+140+k*140,y:y-90+k*k*34,t:0,hit:0}); zone('bouncy',e+90,e+1750); [[430,150],[800,250],[1130,330],[1460,240]].forEach(([d,h],i)=>{ orb(e+d,h,30,{loot:i===2?3:1,friend:i===2?1:0}); GA(e+d-120,e+d+120,3,h+60,40,g); }); tower(e+1900,5,58,42); tower(e+2000,4,58,42); (LV.M.noleap=LV.M.noleap||[]).push([x+200,x+4000]); }},
  // 2-2 졸병 징검다리: 섬마다 졸병이 하나씩. 밟고 튀면 다음 섬의 졸병 머리 위다. 끝까지 이어 밟으면 땅에 한 번도 닿지 않는다
  stompisle:{tb:t=>{ t.flat(620); for(const n of [3,4]){ for(let i=0;i<n;i++){ t.pit(225); t.flat(215); } t.pit(225); t.flat(n===3?760:900); } }, fill:(x,w)=>{ spring(x+130); let a=x+620; const y=gY(x+200); for(const n of [3,4]){ { const o=makeFoe('grunt',a-120); o.range=0; o.keep=true; } for(let i=0;i<n;i++){ const o=makeFoe('grunt',a+225+100+i*440); o.range=0; o.keep=true; GA(a+i*440-60,a+i*440+250,4,130,60,y); } const b=a+n*440+225; GA(b-245,b+70,4,130,60,y); [[330,n],[420,n+1]].forEach(([d,m])=>tower(b+d,m,54,42)); orb(b+400,340,30,{loot:3,friend:1}); if(n===3) spring(b+190,{keep:true}); a=b+760; } }},
  // 2-3 층층 뚫기: 무거워진 몸으로 턱 셋을 오르고, 벼랑에서 떨어져 왁스 바닥을 한 층, 두 층, 세 층 뚫고, 앞의 몬스터를 밟아 구덩이를 건넌다. 오른쪽 틈은 말랑이가 내려가는 길이다
  floors:{tb:t=>{ t.flat(360); for(let i=0;i<3;i++) t.step(120).flat(190).step(120).flat(190).step(130).flat(330).to(50,330+i*80).flat(720),t.pit(235),t.flat(275); t.flat(200); }, fill:(x,w)=>{ spring(x+120); for(let i=0;i<3;i++){ const a=x+360+i*2350, e=a+1070+50, g=gY(e+300), top=gY(e-120); GA(a-80,a+980,8,70,60); for(let L=0;L<=i;L++) for(let k=0;k<6;k++) block(e+80+k*72,50,24,{lift:140+L*140}); GA(e+60,e+430,4,0,0,top-60); GA(e+640,e+960,5,110,80); { const o=makeFoe(i===1?'hopper':'grunt',e+600); o.range=0; o.keep=true; } if(i<2) spring(e+1020,{keep:true}); orb(a+900,210,28,{friend:i===1?1:0,loot:i}); } (LV.M.noleap=LV.M.noleap||[]).push([x+100,x+7500]); }},
  // 3-1 구슬 볼링: 얼음 비탈을 미끄러져 핀처럼 쌓인 왁스에 온몸을 던진다. 첫 판은 굴러서, 둘째는 구덩이를 뛰어넘으며, 셋째는 몬스터를 밟고 솟아 구덩이 너머로 덮친다
  bowling:{tb:t=>{ t.flat(300).down(620,190).flat(1000).down(620,190).flat(170); t.pit(280); t.flat(1060).down(620,190).flat(330); t.pit(260); t.flat(1240); }, fill:(x,w)=>{ spring(x+120); const a=x+300, b=a+1620, c=b+620+170+280+1060; for(const q of [a,b,c]){ zone('ice',q,q+600); GL(q+60,q+580,5,44); }
    pins(a+620+300,3); pins(b+1070+250,3); spring(b+1070+860,{keep:true}); { const o=makeFoe('grunt',c+620+210); o.range=0; o.keep=true; } GA(c+840,c+1300,6,150,110,gY(c+900)); pins(c+620+590+210,4); orb(c+620+590+440,470,30,{loot:3,friend:2}); (LV.M.noleap=LV.M.noleap||[]).push([x+100,x+6700]); }},
  // 3-2 내리막 이어 밟기: 긴 비탈에 졸병이 줄지어 서 있고 사이에 가시와 구덩이가 있다. 한 번 밟으면 그것들을 넘어 비탈 아래 다음 머리 위로 떨어지고, 끝에 선 폭탄을 밟으면 폭탄이 앞질러 날아가 왁스 벽을 날려 버린다
  downstomp:{tb:t=>{ t.flat(520).down(1620,391); t.pit(280); t.down(750,249).flat(1500); }, fill:(x,w)=>{ spring(x+120); const a=x+520, D=470; for(let i=0;i<5;i++){ const o=makeFoe('grunt',a+110+i*D); o.range=0; o.keep=true; GA(o.x+70,o.x+D-70,4,150,60); if(i===1) lspike(a+110+(i+0.5)*D); }
    const e=a+2650; { const o=makeFoe('bomber',e+70); o.keep=true; } [[430,3],[510,4],[590,5]].forEach(([d,n])=>tower(e+d,n,54,42)); thick(e+700,70,150,3,{friend:3,loot:3}); [[800,5],[880,3]].forEach(([d,n])=>tower(e+d,n,54,42)); (LV.M.noleap=LV.M.noleap||[]).push([x+100,x+4650]); }},
  // 3-3 내려꽂기: 벼랑 끝의 졸병을 밟고 골짜기를 날아, 한 층 낮은 건너편의 왁스 탑을 꼭대기부터 짓뭉갠다. 골짜기도 탑도 갈수록 커진다
  plungetowers:{tb:t=>{ t.flat(820); for(const L of [280,320,360]) t.to(26,1500).flat(L-52).to(26,-1500+120).flat(L===360?1100:930); }, fill:(x,w)=>{ spring(x+130); let a=x+820; [280,320,360].forEach((L,i)=>{ const o=makeFoe('grunt',a-125); o.range=0; o.keep=true; const y=gY(a-60), b=a+L; GA(a-60,b+130,5,150,70,y); for(let k=0;k<3+i;k++) tower(b+200+k*82,3+i-Math.abs(k-1),54,42); if(i<2) spring(b+610,{keep:true}); else orb(b+330,460,30,{loot:3,friend:1}); a=b+930; }); (LV.M.noleap=LV.M.noleap||[]).push([x+100,x+4850]); }},
  // 3-4 끊어지는 다리 셋: 발밑에서 무너지는 다리를 달리며 왁스를 톡톡 터뜨린다. 둘째와 셋째 다리는 가운데가 이미 끊겨 있어 뛰어야 한다. 다리를 건너면, 섬의 졸병을 밟고 솟아 문을 부수면 다시 다리다
  bridges:{tb:t=>{ t.flat(420); for(let i=0;i<3;i++){ t.pit(560+i*70); t.flat(i<2?760:900); } }, fill:(x,w)=>{ spring(x+130); let a=x+420; for(let i=0;i<3;i++){ const L=560+i*70, ey=gY(a-12), b=a+L; for(const [p,q] of [[[2,558]],[[2,230],[425,628]],[[2,190],[405,510]]][i]){ plankBridge(a+p,a+q,ey); if(!i) for(let x=p+60;x<q-20;x+=122) orb(a+x,0,20,{float:true,y:ey-46,loot:x>400?1:0}); else GA(a+p+30,a+q-30,3,40,0,ey); if(q<L-40) GA(a+q-30,a+q+190,4,0,60,ey-90); } { const o=makeFoe('grunt',b+170); o.range=0; o.keep=true; } GA(b+120,b+430,4,140,90); thick(b+420,64,110+i*22,2+i,{friend:1+i,loot:1+i}); if(i===2) [[530,4],[612,5],[694,3]].forEach(([d,n])=>tower(b+d,n,54,42)); else spring(b+560,{keep:true}); a=b+760; } (LV.M.noleap=LV.M.noleap||[]).push([x+100,x+4300]); }},
  // 물결 언덕: 마루마다 떠오르고 골마다 밟는다. 박자를 타면 끝까지 땅에 닿지 않는다
  swells:{tb:t=>{ t.flat(260).waves(5,600,95).flat(300); }, fill:(x,w)=>{ spring(x+110); for(let i=0;i<5;i++){ const c=x+260+i*600; if(i===3&&w>=5) lspike(c+580); else if(i===1||i===3) lfoe(w,i,c+580); orb(c+300,150+i*22,28,{loot:i===4?2:0}); GA(c+180,c+470,3,70,40); } }},
  // 두 층 길: 구름을 이어 달리면 위쪽 보물, 떨어지면 몬스터가 있는 아래 길
  twotier:{tb:t=>{ t.flat(2700); }, fill:(x,w)=>{ spring(x+110); const y=gY(x+500); cloud(x+330,y-115,190,{col:LCOL[w]}); for(let i=0;i<4;i++) cloud(x+600+i*450,y-225-(i%2)*45,320,{col:LCOL[w],ay:w>=3&&i%2?30:0,per:3.2}); GA(x+620,x+2240,13,300,40,y); orb(x+1500,430,30,{loot:3,friend:1}); lfoe(w,1,x+950); lfoe(w,2,x+1750); if(w>=4){ lspike(x+1350); lspike(x+2200); } GL(x+700,x+2300,8,42); road(x+600,x+2270,y-170); }},
  // 오르고 미끄러지기: 턱 넷을 뛰어오른 다음 한 번에 쏟아져 내려온다
  stairslide:{tb:t=>{ t.flat(300); for(let i=0;i<4;i++) t.step(80+i*8).flat(270); t.down(1300,368).flat(300); }, fill:(x,w)=>{ spring(x+120); for(let i=0;i<4;i++){ const s=x+300+i*390; GA(s-90,s+150,3,120,30); if(i===3&&(w>=5||w===3)) lspike(s+290).keep=true; else if(i%2) lfoe(w,i,s+280); } const p=x+300+4*390; dashPad(p+60,160); for(let i=0;i<4;i++) block(p+420+i*230,50,60); GL(p+300,p+1250,7,44); orb(p+1380,150,30,{friend:1}); }},
  // 도미노 탑: 점점 높아지는 탑을 속도로 줄줄이 무너뜨린다
  dominoes:{tb:t=>{ t.flat(300).down(600,90).flat(1500).flat(260); }, fill:(x,w)=>{ spring(x+100); dashPad(x+220,180); for(let i=0;i<5;i++) tower(x+980+i*265,2+i,54,42); GL(x+400,x+2200,10,44); orb(x+2350,260,30,{loot:3}); if(w>=3) lspike(x+2520).keep=true; if(w===3) (LV.M.noleap=LV.M.noleap||[]).push([x,x+2300]); /* 빠른 길을 지우고 구덩이를 파지 않게 */ }},
  // 허들: 낮은 덩이와 몬스터를 번갈아 넘고 밟는다. 간격이 일정해서 박자가 생긴다
  hurdles:{tb:t=>{ t.flat(2700); }, fill:(x,w)=>{ spring(x+110); for(let i=0;i<5;i++){ const c=x+560+i*420; if(w>=4&&i===2) lspike(c); else if(i%2) lfoe(w,i,c); else thick(c,64,54,2,{friend:0,loot:1}); GA(c-150,c+150,4,110,70); } orb(x+2560,170,30,{friend:1}); }},
  // 통통 길: 튀는 바닥에서 뛸수록 높이. 위로 갈수록 왁스가 크다
  trampoline:{tb:t=>{ t.flat(2500); }, fill:(x,w)=>{ spring(x+110); const y=gY(x+500); zone('bouncy',x+380,x+2000); for(let i=0;i<5;i++) orb(x+560+i*300,170+i*60,26+i*2,{loot:i===4?3:0}); GA(x+480,x+1950,10,150,170,y); flyer(x+1350,300); GL(x+2080,x+2400,3); }},
  // 화약고: 폭탄을 두꺼운 벽 쪽으로 꾀어 터뜨리면 벽이 한 번에 무너진다. 힘으로도 부술 수 있다
  powder:{tb:t=>{ t.flat(2700); }, fill:(x,w)=>{ spring(x+110); for(let i=0;i<3;i++){ const c=x+720+i*680; makeFoe('bomber',c-150); thick(c+90,80,76,3,{friend:i===2?1:0,loot:1+i}); block(c+190,50,58); GA(c-60,c+260,4,130,50); } if(w>=4) lspike(x+2560); }}
});
// 판마다 잇는 구간. 짧던 판일수록 많이 잇는다
const LONGER={
  s12:['fences','skijump'], s13:['gatecrash','dominoes'], s14:['swells','twotier','hurdles'],
  s21:['islets','walldive'], s22:['hillguns','swells'], s23:['driplane','hurdles'], s24:['ledges3','crumble','uphillarmy','skiffs','smashdown'],
  s31:['skijump'], s32:['dips','islets2','smashdown'], s33:['twotier','rollerhill','swells'], s34:['stairslide','ferry','islets','dominoes'],
  s41:['trampoline','islets','stairslide','skijump'], s42:['twotier','bouncepits','swells','dominoes'], s43:['hillguns','dips','crumble','smashdown'], s44:['hurdles','lift','uphillarmy'],
  s51:['islets','hillguns','skijump'], s52:['twotier','ferry','stairslide','dominoes'], s53:['powder','uphillarmy'], s54:['swells','islets2','hurdles','smashdown']
};
// 이름만 다른 것: 같은 월드에서 겹치지 않게 조금 바꾼 구간
TWISTS.lilyhop2={tb:t=>{ t.flat(420); t.pit(620); t.flat(460); }, fill:(x,w)=>{ spring(x+130); const a=x+420, y=gY(a-20); for(let i=0;i<3;i++) plat(a+30+i*200,y-8-(i%2)*24,160,{ay:22,per:3,ph:i*0.3,col:'#a5dcb4'}); GA(a,a+620,7,120,50,y); orb(a+310,250,28,{float:true,y:y-270,loot:2}); }};
TWISTS.islets2={tb:t=>{ t.flat(420); t.pit(300); t.flat(360); t.pit(560); t.flat(480); }, fill:(x,w)=>{ spring(x+130); const y=gY(x+200), b=x+1080; GA(x+360,x+780,6,80,140,y); plat(b+170,y-20,210,{ay:36,per:3,col:LCOL[w]}); GA(b,b+560,7,110,50,y); orb(b+280,250,28,{float:true,y:y-290,loot:2}); }};

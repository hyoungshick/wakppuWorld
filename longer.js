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
  // 물결 언덕: 마루마다 떠오르고 골마다 밟는다. 박자를 타면 끝까지 땅에 닿지 않는다
  swells:{tb:t=>{ t.flat(260).waves(5,600,95).flat(300); }, fill:(x,w)=>{ spring(x+110); for(let i=0;i<5;i++){ const c=x+260+i*600; if(i===3&&w>=5) lspike(c+580); else if(i===1||i===3) lfoe(w,i,c+580); orb(c+300,150+i*22,28,{loot:i===4?2:0}); GA(c+180,c+470,3,70,40); } }},
  // 두 층 길: 구름을 이어 달리면 위쪽 보물, 떨어지면 몬스터가 있는 아래 길
  twotier:{tb:t=>{ t.flat(2700); }, fill:(x,w)=>{ spring(x+110); const y=gY(x+500); cloud(x+330,y-115,190,{col:LCOL[w]}); for(let i=0;i<4;i++) cloud(x+600+i*450,y-225-(i%2)*45,320,{col:LCOL[w],ay:w>=3&&i%2?30:0,per:3.2}); GA(x+620,x+2240,13,300,40,y); orb(x+1500,430,30,{loot:3,friend:1}); lfoe(w,1,x+950); lfoe(w,2,x+1750); if(w>=4){ lspike(x+1350); lspike(x+2200); } GL(x+700,x+2300,8,42); road(x+600,x+2270,y-170); }},
  // 오르고 미끄러지기: 턱 넷을 뛰어오른 다음 한 번에 쏟아져 내려온다
  stairslide:{tb:t=>{ t.flat(300); for(let i=0;i<4;i++) t.step(80+i*8).flat(270); t.down(1300,368).flat(300); }, fill:(x,w)=>{ spring(x+120); for(let i=0;i<4;i++){ const s=x+300+i*390; GA(s-90,s+150,3,120,30); if(i===3&&w>=5) lspike(s+290); else if(i%2) lfoe(w,i,s+280); } const p=x+300+4*390; dashPad(p+60,160); for(let i=0;i<4;i++) block(p+420+i*230,50,60); GL(p+300,p+1250,7,44); orb(p+1380,150,30,{friend:1}); }},
  // 도미노 탑: 점점 높아지는 탑을 속도로 줄줄이 무너뜨린다
  dominoes:{tb:t=>{ t.flat(300).down(600,90).flat(1500).flat(260); }, fill:(x,w)=>{ spring(x+100); dashPad(x+220,180); for(let i=0;i<5;i++) tower(x+980+i*265,2+i,54,42); GL(x+400,x+2200,10,44); orb(x+2350,260,30,{loot:3}); if(w>=4) lspike(x+2520); }},
  // 허들: 낮은 덩이와 몬스터를 번갈아 넘고 밟는다. 간격이 일정해서 박자가 생긴다
  hurdles:{tb:t=>{ t.flat(2700); }, fill:(x,w)=>{ spring(x+110); for(let i=0;i<5;i++){ const c=x+560+i*420; if(w>=4&&i===2) lspike(c); else if(i%2) lfoe(w,i,c); else thick(c,64,54,2,{friend:0,loot:1}); GA(c-150,c+150,4,110,70); } orb(x+2560,170,30,{friend:1}); }},
  // 통통 길: 튀는 바닥에서 뛸수록 높이. 위로 갈수록 왁스가 크다
  trampoline:{tb:t=>{ t.flat(2500); }, fill:(x,w)=>{ spring(x+110); const y=gY(x+500); zone('bouncy',x+380,x+2000); for(let i=0;i<5;i++) orb(x+560+i*300,170+i*60,26+i*2,{loot:i===4?3:0}); GA(x+480,x+1950,10,150,170,y); flyer(x+1350,300); GL(x+2080,x+2400,3); }},
  // 화약고: 폭탄을 두꺼운 벽 쪽으로 꾀어 터뜨리면 벽이 한 번에 무너진다. 힘으로도 부술 수 있다
  powder:{tb:t=>{ t.flat(2700); }, fill:(x,w)=>{ spring(x+110); for(let i=0;i<3;i++){ const c=x+720+i*680; makeFoe('bomber',c-150); thick(c+90,80,76,3,{friend:i===2?1:0,loot:1+i}); block(c+190,50,58); GA(c-60,c+260,4,130,50); } if(w>=4) lspike(x+2560); }}
});
// 판마다 잇는 구간. 짧던 판일수록 많이 잇는다
const LONGER={
  s12:['dips','skijump'], s13:['stairslide','dominoes'], s14:['swells','twotier','hurdles'],
  s21:['stairslide','islets','trampoline','dominoes'], s22:['twotier','hillguns','skijump'], s23:['swells','hurdles','driplane','dips'], s24:['ledges3','crumble','uphillarmy','lilyhop2','smashdown'],
  s31:['hillguns','skijump'], s32:['dips','powder','smashdown'], s33:['islets','twotier','rollerhill','swells'], s34:['stairslide','ferry','hurdles','dominoes'],
  s41:['trampoline','islets','stairslide','skijump'], s42:['twotier','bouncepits','swells','dominoes'], s43:['hillguns','dips','crumble','smashdown'], s44:['hurdles','lift','uphillarmy'],
  s51:['islets','hillguns','skijump'], s52:['twotier','ferry','stairslide','dominoes'], s53:['powder','uphillarmy'], s54:['swells','islets2','hurdles','smashdown']
};
// 이름만 다른 것: 같은 월드에서 겹치지 않게 조금 바꾼 구간
TWISTS.lilyhop2={tb:t=>{ t.flat(420); t.pit(620); t.flat(460); }, fill:(x,w)=>{ spring(x+130); const a=x+420, y=gY(a-20); for(let i=0;i<3;i++) plat(a+30+i*200,y-8-(i%2)*24,160,{ay:22,per:3,ph:i*0.3,col:'#a5dcb4'}); GA(a,a+620,7,120,50,y); orb(a+310,250,28,{float:true,y:y-270,loot:2}); }};
TWISTS.islets2={tb:t=>{ t.flat(420); t.pit(300); t.flat(360); t.pit(560); t.flat(480); }, fill:(x,w)=>{ spring(x+130); const y=gY(x+200), b=x+1080; GA(x+360,x+780,6,80,140,y); plat(b+170,y-20,210,{ay:36,per:3,col:LCOL[w]}); GA(b,b+560,7,110,50,y); orb(b+280,250,28,{float:true,y:y-290,loot:2}); }};

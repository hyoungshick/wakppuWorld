'use strict';
// ════════════════════════════════════════════════════════════════════════════
// 왁뿌 스테이지: 월드 다섯 곳의 일반 스테이지 20개와 보스 5종, 월드 지도, 엔딩.
// 스테이지는 기믹 하나를 소개하고, 변주하고, 앞선 기믹과 섞는 세 구간으로 짠다.
// ════════════════════════════════════════════════════════════════════════════

// ───────── 말 (월드, 스테이지, 동료, 지도)
Object.assign(I18N.en,{next:'Next',map:'Map',boss:'Boss',locked:'Locked',bossLock:n=>'Collect '+n+' more stamps to open',wclear:'World Clear!',bossT:'BOSS',noFall:'No Respawn',fast:'Under 2:00',theEnd:'The End',thanks:'Thank you for playing',swap:'Friend swap',
  w1:'Wax Hill',w2:'Slime Swamp',w3:'Marble Valley',w4:'Mallang Forest',w5:'Click Tower',pick:'Who rides along?'});
Object.assign(I18N.ko,{next:'다음',map:'지도',boss:'보스',locked:'잠김',bossLock:n=>'도장 '+n+'개를 더 모으면 열린다',wclear:'월드 클리어',bossT:'보스',noFall:'다시 시작 없이',fast:'2분 안에',theEnd:'끝',thanks:'함께해 주셔서 고맙습니다',swap:'동료 교대',
  w1:'왁스 언덕',w2:'슬라임 늪',w3:'구슬 골짜기',w4:'말랑이 숲',w5:'딸깍 탑',pick:'누구와 함께 갈까?'});
const L2=(en,ko)=>({en:[].concat(en),ko:[].concat(ko)});
function nm(o){ return o?(o[LANG]||o.en):''; }

const ORDER=[['s11','s12','s13','s14','b1'],['s21','s22','s23','s24','b2'],['s31','s32','s33','s34','b3'],['s41','s42','s43','s44','b4'],['s51','s52','s53','s54','b5']];
const MUSIC=[null,'bgm_w1','bgm_w2','bgm_w3','bgm_w4','bgm_w5'];
const BOSS_COMP={b1:'sparkle',b2:'torr',b3:'chewy',b4:'rainbow'};
function worldOf(id){ for(let w=0;w<5;w++) if(ORDER[w].includes(id)) return w+1; return 1; }
function nextOf(id){ for(let w=0;w<5;w++){ const i=ORDER[w].indexOf(id); if(i>=0) return i<4?ORDER[w][i+1]:(w<4?ORDER[w+1][0]:null); } return null; }

// 스테이지 등록
function defStage(id,name,o){ const w=worldOf(id); EXT_W=w; EXT_ID=id; const tb=o.terrain(); const cps=cpsOf(tb,800);
  LEVELS[id]=Object.assign({world:w,name,len:Math.ceil(tb.x+800),cps,start:o.start||420,exit:o.boss?null:Math.round(tb.x-420),respawn:false,burst:true,lift:[0,0],tap:null,music:MUSIC[w],M:tb.M,build:()=>o.build(tb.M,tb)},o);
  LEVELS[id].build=()=>{ o.build(tb.M,tb); fillExt(tb.M,w); }; delete LEVELS[id].terrain; }
function cluster0(x){ tower(x-40,2,50,40); orb(x+50,150,28); }
function ringArc(x,n,up,amp,gap){ const y0=gY(x); for(let k=0;k<n;k++){ const xx=x+k*(gap||150); RINGS.push({x:xx,y:y0-up-Math.sin(n>1?k/(n-1)*Math.PI:0)*(amp||60),t:0,hit:0}); } }
// 높은 고원: 벽 위로 이어지는 평평한 길. 끝에서 떨어지면 아래 왁스를 내리꽂아 부순다
function plateau(x,h,w,sticky){ const gy=gY(x); if(sticky) stickyWall(x,gy-h,h+60,60); const k={x:x+(sticky?60:0),y:gy-h,w,h:h+60}; rocks.push(k); return k; }
// ════════ 실력 구간: 판 주제에 맞춘 시험 장면 ════════
// 지형은 terrain에서 .sc([...])로 잇고, 물건은 build가 끝난 뒤 저절로 채운다. 장면마다 들어가는 곳에 샘이 있다.
const SCENES={
  // 오르막 행렬: 굳덩이가 비탈을 내려온다. 오르막에서는 속도로 못 부수니 꾹 눌러 넘어야 한다
  uphillarmy:{tb:t=>{ t.flat(260).up(1100,170).flat(260).up(900,130).flat(300); }, fill:(x,w)=>{ spring(x+120);
    const ks=w===5?[0,1,0,1]:null; [700,1000,1600,1900].forEach((d,i)=>{ if(ks&&ks[i]) foeW(5,x+d,i); else soldier(x+d,{range:60,ph:i*0.3}); orb(x+d,270,28,{loot:i===3?1:0}); }); GL(x+300,x+2500,10,44); }},
  // 턱 계단: 점점 높아지는 턱. 턱마다 바로 뒤에 굳덩이가 지킨다
  ledges3:{tb:t=>{ t.flat(400).step(95).flat(380).step(115).flat(380).step(135).flat(420).down(900,345); }, fill:(x,w)=>{ spring(x+150);
    [520,1020,1520].forEach((d,i)=>{ const k=soldier(x+d+170,{range:18}); GA(x+d-120,x+d+60,3,150+i*30,30); }); orb(x+1900,220,30,{friend:1}); GL(x+2000,x+2700,5); }},
  // 깨부수기 비탈: 두꺼운 문과 굳덩이가 번갈아. 속도를 잃으면 다음 문에서 막힌다
  smashdown:{tb:t=>{ t.flat(200).down(2300,330).flat(250); }, fill:(x,w)=>{ spring(x+80); dashPad(x+220,160);
    for(let i=0;i<6;i++){ const xx=x+600+i*330; if(i%2===0) thick(xx,70,110,2,{friend:i===4?1:0,loot:1}); else soldier(xx,{range:14}); } GL(x+400,x+2500,12,40); }},
  // 촛농 빗길: 느린 땅 위로 물방울이 엇박으로 떨어진다. 멈췄다 가기를 맞춰야 한다
  driplane:{tb:t=>{ t.flat(2400); }, fill:(x,w)=>{ spring(x+100); zone('slow',x+400,x+2200);
    for(let i=0;i<7;i++) dripper(x+420+i*260,300,2,(i%2)*0.5); soldier(x+1300,{range:40}); GL(x+300,x+2300,11,40); orb(x+1900,230,30,{loot:2}); }},
  // 끈적 쌍벽: 두 벽을 연달아. 두 번째 벽의 샘을 지난 뒤 물방울
  stickyduo:{tb:t=>{ t.flat(2300); }, fill:(x,w)=>{ spring(x+100);
    const W=(xx,h)=>{ const gy=gY(xx); stickyWall(xx,gy-h,h+60,60); rocks.push({x:xx+60,y:gy-h,w:260,h:h+60}); spring(xx+190,{y:gy-h}); };
    W(x+500,270); W(x+1350,350); dripper(x+1820,520,2,0.3); soldier(x+1000,{range:30}); orb(x+1100,330,30,{friend:1}); GL(x+1750,x+2250,4); spring(x+2200); }},
  // 얼음 골짜기: 미끄러운 내리막 끝에 골짜기 셋. 골짜기 사이 좁은 땅에는 가시
  icepits:{tb:t=>{ t.flat(200).down(800,130).flat(260); t.pit(220); t.flat(420); t.pit(280); t.flat(420); t.pit(340); t.flat(440); }, fill:(x,w)=>{ spring(x+100); zone('ice',x+200,x+700); waxField(x+760,x+1180,8,14);
    // 골짜기마다 떠 있는 왁스 디딤돌: 딛고 튀면 건넌다
    const P=[[x+1260,220,[110,130]],[x+1900,280,[120,150]],[x+2600,340,[120,160,140]]];
    for(const [a,L,ups] of P){ const by=gY(a-30); ups.forEach((u,i)=>orb(a+L*(i+1)/(ups.length+1),u,30,{float:true,y:by-u-12})); GA(a,a+L,3,220,60,by); }
    spring(x+1590); spring(x+2290); spiky(x+3080,{range:30}); orb(x+2770,330,30,{loot:2,float:true,y:gY(x+2600)-340}); }},
  // 구르는 언덕: 오르막 위에서 구슬이 굴러 내려오고 굴렁쇠가 기다린다
  rollerhill:{tb:t=>{ t.flat(250).up(1500,230).flat(400).down(700,120); }, fill:(x,w)=>{ spring(x+120); chute(x+1700,2.8,5,90);
    roller(x+800); roller(x+1250); spiky(x+1900,{range:60}); orb(x+1100,260,30,{friend:1}); GL(x+300,x+2600,11,44); }},
  // 통통 골짜기: 골짜기 사이 땅이 통통 바닥. 튀어 오르는 박자를 맞춰 건넌다
  bouncepits:{tb:t=>{ t.flat(420); t.pit(240); t.flat(380); t.pit(300); t.flat(380); t.pit(360); t.flat(460); }, fill:(x,w)=>{ spring(x+120);
    const P=[[x+420,240,[120,140]],[x+1040,300,[130,160]],[x+1720,360,[130,170,150]]]; spring(x+1000-60); spring(x+1680-60);
    for(const [a,L,ups] of P){ zone('bouncy',a-260,a-20); const by=gY(a-30); ups.forEach((u,i)=>orb(a+L*(i+1)/(ups.length+1),u,30,{float:true,y:by-u-12})); GA(a,a+L,3,280,90,by); }
    flyer(x+900,300); flyer(x+1600,320); cage(x+1900,430,{y:gY(x+1720)-430}); }},
  // 서리 행렬: 굳은 내리막이라 눌러 쏠 수 없다. 서리 병정을 속도로 부숴야 한다
  frostline:{tb:t=>{ t.flat(250).down(2300,300).flat(250); }, fill:(x,w)=>{ spring(x+100); zone('cold',x+300,x+2600);
    for(let i=0;i<5;i++) frost(x+600+i*400,{range:20,ph:i*0.2}); flyer(x+1400,240); GL(x+350,x+2500,12,40); }},
  // 박자 건반: 올라가는 건반 사이사이에 박자 문
  beatstairs:{tb:t=>{ t.flat(2600); }, fill:(x,w)=>{ spring(x+100);
    for(let i=0;i<6;i++) keycap(x+400+i*124,124,60+i*55); beatGate(x+1300,70,380,2,0); for(let i=0;i<4;i++) keycap(x+1500+i*124,124,330-i*70); beatGate(x+2150,70,360,1,0.5);
    orb(x+1100,560,30,{friend:1}); GA(x+400,x+1150,6,330,110); foeW(5,x+2400,1); }},
  // ── 구멍과 발판 (pits.js)
  // 출렁 발판: 구멍 위 발판들이 물결처럼 오르내린다. 속도를 살려 물결을 타고 건넌다. 느리면 틈으로 빠진다
  ferry:{tb:t=>{ t.flat(320); t.pit(1020); t.flat(420); }, fill:(x,w)=>{ spring(x+130); const a=x+320, ey=gY(a-12);
    for(let i=0;i<4;i++) plat(a+4+i*256,ey-40,170,{ay:44,per:2.4,ph:i*0.18}); GA(a+60,a+1000,8,130,60,ey); orb(a+520,260,28,{float:true,y:ey-260,loot:1}); }},
  // 긴 출렁 발판: 가운데 하트 왁스
  ferry2:{tb:t=>{ t.flat(320); t.pit(1740); t.flat(420); }, fill:(x,w)=>{ spring(x+130); const a=x+320, ey=gY(a-12);
    // 틈이 넓어 느리게 구르면 빠진다. 속도를 살리거나 뛰어서 건넌다
    for(let i=0;i<6;i++) plat(a+16+i*294,ey-2,222,{ay:20,per:2.4,ph:i*0.16}); heart(a+870,0,{y:ey-300}); GA(a+60,a+1700,13,130,60,ey); }},
  // 흔들 나룻배: 옆으로 오가는 발판 넷. 틈이 벌어졌다 좁아졌다 한다. 서두르면 빠지고, 때를 보거나 힘차게 뛰면 건넌다
  skiffs:{tb:t=>{ t.flat(340); t.pit(1240); t.flat(520); }, fill:(x,w)=>{ spring(x+130); const a=x+340, ey=gY(a-12);
    for(let i=0;i<4;i++) plat(a+40+i*300,ey,240,{ax:22,per:3.2,ph:i%2?0.5:0,col:i%2?'#ffd0dc':'#d9e6ff'}); GA(a+60,a+1200,10,110,70,ey); orb(a+620,240,28,{float:true,y:ey-240,loot:1}); }},
  // 오르는 발판: 좁은 구멍 속 승강기를 타고 높은 땅으로
  lift:{tb:t=>{ t.flat(320); t.to(26,1500).flat(280); t.to(26,-1500-280); t.flat(520); }, fill:(x,w)=>{ spring(x+130); const a=x+320, ey=gY(a-12);
    plat(a+12,ey-140,304,{ay:140,call:true}); GA(a+40,a+280,3,120,30,ey-280); orb(x+700,90,30,{friend:1}); spring(x+900); }},
  // 무너지는 다리: 밟는 대로 음계를 울리며 무너진다. 다리 위 공중 왁스를 깨며 달린다
  crumble:{tb:t=>{ t.flat(300); t.pit(1100); t.flat(420); }, fill:(x,w)=>{ spring(x+120); const a=x+300, ey=gY(a-12);
    plankBridge(a+2,a+1098,ey); GA(a+60,a+1040,10,60,20,ey); orb(a+420,140,28,{float:true,y:ey-150}); orb(a+760,150,28,{float:true,y:ey-160,loot:1}); }},
  // 긴 무너지는 다리: 중간에 쉬는 발판 하나
  crumble2:{tb:t=>{ t.flat(300); t.pit(1800); t.flat(420); }, fill:(x,w)=>{ spring(x+120); const a=x+300, ey=gY(a-12);
    plankBridge(a+2,a+760,ey); plat(a+880,ey,200,{ax:60,per:3}); plankBridge(a+1140,a+1798,ey); GA(a+60,a+1740,15,60,20,ey); heart(a+980,0,{y:ey-260});
    for(let i=0;i<4;i++) orb(a+250+i*420,140+(i%2)*30,28,{float:true,y:ey-150-(i%2)*30}); }},
  // 무너지는 대교: 올라서는 순간 뒤에서부터 다리가 무너지고 큰 사탕 바위가 굴러온다. 멈추면 깔린다
  collapse:{tb:t=>{ t.flat(200).down(800,120).flat(120); t.to(26,1500).flat(2600); t.to(26,-1500+76); t.flat(520); }, fill:(x,w)=>{ spring(x+110); const a=x+1120, ey=gY(a-12);
    collapseBridge(a,2600,ey,2,{v:620+w*30,acc:110,vmax:980+w*40});
    for(let i=0;i<6;i++){ const xx=a+300+i*380; orb(xx,0,28,{float:true,y:ey+((xx-a)/68)*2-120-(i%2)*40,loot:i===5?2:0}); }
    GA(a+100,a+2500,18,70,30,ey+38); heart(a+2400,0,{y:ey+72-300}); spring(a+2600+300); }},
  // 하늘길: 땅길은 두꺼운 왁스와 굳덩이로 느리지만, 도약대에서 세게 쏘아 오르면(또는 저스트 바운스) 사탕 발판 위로 지나간다.
  // 위에는 고리와 왁스 덩이, 끝에서 아래 성채를 내리찍는다. 숙련자는 빨라지고 더 많이 얻는다.
  skyline:{tb:t=>{ t.flat(220).down(560,150).up(240,110).flat(60).flat(2100).down(400,60).flat(300); }, fill:(x,w)=>{ spring(x+110); dashPad(x+260,160);
    const k=x+1130, gy=gY(k+200), top=gy-170;
    // 공중 발사대: 땅에서 160 높이에 떠 있다. 굴러가면 밑으로 지나가고, 쏘아 올라 닿으면 사탕 계단 꼭대기로 쏘아 준다
    launcher(k-120,165,-56,1400); const HS=[270,250,232,216,200,186,172]; for(let i=0;i<7;i++){ const px=k+140+i*262; plat(px,gy-HS[i],236,{col:['#ffd9e4','#fff0c9','#dff3e4','#e6defa'][i%4]}); }
    for(let i=0;i<3;i++){ const xx=k+700+i*560; RINGS.push({x:xx,y:top-150-Math.sin(i/2*Math.PI)*40,t:0,hit:0}); }
    GA(k+160,k+2000,16,0,40,top-120); orb(k+1150,0,30,{float:true,y:top-200,loot:3}); orb(k+1650,0,30,{float:true,y:top-170,friend:1});
    // 땅길: 느리게 만드는 것들
    // 발판 아래는 구조 샘 자동 배치에서 제외된다. 적을 지날 때마다 다음 벽 앞에서 껍질을 되찾을 수 있게 한다.
    // 샘을 이미 썼어도 가장 큰 속살이 벽을 넘어 발판 아래로 지나갈 틈을 남긴다.
    thick(k+420,80,65,4,{friend:1,loot:1}); foeW(w,k+800,0); spring(k+980,{rescue:true});
    thick(k+1150,80,30,4,{friend:1}); foeW(w,k+1550,1); spring(k+1750,{rescue:true});
    // 마지막 벽은 발판 끝에서 큰 젤리 하나가 지나갈 만큼 띄운다.
    thick(k+2260,90,120,4,{friend:2,loot:2});
    GL(k+300,k+2100,10,40); }}
};
Object.assign(SCENES,TWISTS);   // twists.js: 판마다 하나뿐인 장면
{ const _TB=TB; TB=function(y){ const o=_TB(y); o.sc=function(list){ for(const k of list){ const x0=o.x; SCENES[k].tb(o); (o.M.scenes=o.M.scenes||[]).push({k,x0,x1:o.x}); } return o; }; return o; }; }
// 월드별 괴물 하나: 순서대로 돌아가며 놓는다
function foeW(w,x,i){ const P={3:['roller','spiky','bomber','thrower'],4:['flyer','snail','spiky','cannon'],5:['stomper','guard','bomber','thrower']}[w]||['grunt']; const k=P[(i||0)%P.length]; const f=window[k]; if(k==='flyer') return flyer(x,210); if(k==='stomper') return stomper(x,240); return typeof f==='function'?f(x):soldier(x,{range:30}); }
function hid(x,up){ return cage(x,up||0); }
function GL(x0,x1,n,up){ arc(x0,x1,n,up==null?46:up,0); }
function GA(x0,x1,n,up,peak,base){ const k0=pickups.length; arc(x0,x1,n,up,peak); if(base!=null) for(let i=k0;i<pickups.length;i++){ const p=pickups[i]; p.base=base; p.y=base-p.home[1]; } }
function spring(x,extra){ const s=Object.assign({x},extra||{}); springs.push(s); return s; }
// 납작하게 늘어난 속살만 지나가는 낮은 틈
function roof(x,w){ const gy=gY(x); rocks.push({x,y:gy-430,w,h:430-46,low:true,house:true}); }
// 둥글게 선 왁스: 한가운데서 터뜨리면 한꺼번에 무너진다. 가운데 바닥에는 표시를 그린다
function plaza(x){ const P={x}; (window.PLAZAS=window.PLAZAS||[]).push(P);
  block(x-170,50,60); tower(x-100,3,46,38); orb(x-40,170,28,{friend:1}); orb(x+45,190,28,{loot:1}); tower(x+105,3,46,38); block(x+170,50,60); orb(x-130,230,26); orb(x+130,240,26,{friend:1}); }
function lowGap(x,w){ w=w||40; const gy=gY(x); rocks.push({x:x-w/2,y:gy-760,w,h:760-46,low:true}); }
// 터뜨리기 자리: 가운데서 톡 쳐서 터뜨리면 둘레가 한꺼번에 부서진다
function cluster(x,big){ tower(x-110,3,52,40); orb(x,150,30,{friend:1}); orb(x+115,175,28,{loot:1}); block(x+100,48,58); if(big){ orb(x-60,250,28,{friend:1}); block(x-210,50,64); } }

// ════════ 월드 1 왁스 언덕: 바삭 ════════
LEVELS.s11.world=1; LEVELS.s11.name={en:'Cracked Morning',ko:'금 간 아침'}; LEVELS.s11.music='bgm_w1'; LEVELS.s11.burst=false;

defStage('s12',{en:'Village Back Road',ko:'마을 뒷길'},{
  terrain(){ const t=TB(560); t.flat(900).down(500,70).flat(500).mark('g1').flat(700).mark('sp1').flat(500).down(700,110).flat(500).mark('c1').flat(800).mark('sp2').flat(300)
    .up(500,70).flat(300).mark('g2').flat(500).waves(2,1000,60).mark('c2').flat(900).mark('sp3').flat(300).down(900,150).flat(400).mark('g3').flat(450).mark('sp4').flat(400)
    .mark('c3').flat(1100).step(70).flat(700).mark('g4').flat(500).mark('sp5').flat(300).down(1300,190).flat(600).mark('c4').flat(1500)
    // 골목 리듬: 틈과 샘이 번갈아 온다. 틈 사이 간격이 점점 짧아진다
    .mark('a1').down(800,40).mark('a2').down(650,30).mark('a3').down(520,30).mark('a4').flat(500).sc(['crumble','rooftops'])
    // 터뜨리기 광장: 내리막을 타고 내려와 둥글게 선 왁스 한가운데서 터뜨린다
    .mark('pz0').down(1300,190).flat(150).mark('pz').flat(1000)
    // 굴뚝 굴: 길고 낮은 지붕 아래는 속살만 지나간다
    .mark('tn').down(1100,50).mark('tn1').flat(300)
    // 마을로 내려가는 길
    .mark('fin').down(1600,210).flat(400).waves(1,900,50).flat(1100); return t; },
  tap:null, lift:[0,0],
  build(M){ spring(300); GL(500,880,4);
    // 첫 틈: 껍질은 못 지나가고 속살만 지나간다. 바로 뒤에 샘
    lowGap(M.g1+200,40); GL(M.g1-300,M.g1+100,3); spring(M.sp1); soldier(M.sp1+500,{range:30});
    // 터뜨리기 자리
    cluster(M.c1); GL(M.c1-400,M.c1-150,3); spring(M.sp2);
    lowGap(M.g2+150,44); spring(M.g2+450); GL(M.g2+300,M.g2+600,3); block(M.g2+800,56,70); spring(M.g2+1020); soldier(M.g2+1200,{range:40}); orb(M.g2+1500,190,32,{loot:1}); hid(M.g2+1500,330);
    spring(M.c2-650); cluster(M.c2,true); spring(M.sp3); GL(M.c2+300,M.c2+700,4);
    soldier(M.sp3+600,{range:30}); lowGap(M.g3+200,40); spring(M.g3+330); GL(M.g3+300,M.g3+500,2); spring(M.sp4);
    cluster(M.c3); tower(M.c3+500,4,58,42); orb(M.c3+620,240,30); hid(M.c3+760,0); thick(M.c3+760,100,120,2,{friend:0,loot:1});
    GL(M.c3+900,M.c3+1300,4); lowGap(M.g4+160,40); spring(M.sp5); soldier(M.sp5+400,{range:30}); soldier(M.sp5+800,{range:30,ph:0});
    GL(M.sp5+300,M.sp5+1500,8); cluster(M.c4,true); GL(M.c4+300,M.c4+900,5); soldier(M.c4+1000,{range:24});
    // 골목 리듬
    for(const k of ['a1','a2','a3']){ const x=M[k]; lowGap(x+180,40); waxField(x+230,x+560,8,14); spring(x+600); GL(x-140,x+120,3); }
    soldier(M.a4+200,{range:24}); spring(M.a4+420);
    // 터뜨리기 광장
    GA(M.pz0+100,M.pz0+1200,10,50,30); plaza(M.pz+380); soldier(M.pz+860,{range:20});
    // 굴뚝 굴
    roof(M.tn+80,1000); waxField(M.tn+180,M.tn+1000,10,12); hid(M.tn+1190,0); spring(M.tn1+120);
    // 마을로
    GA(M.fin+150,M.fin+1500,12,60,40); dashPad(M.fin+40,200); orb(M.fin+1900,130,30,{friend:1}); orb(M.fin+2150,170,30,{loot:2}); cluster(M.fin+2700);
    LEVELS.s12.tap=[M.c1-180,M.c1+60]; }
});

defStage('s13',{en:'Paved Road',ko:'포장된 길'},{
  terrain(){ const t=TB(560); t.flat(800).down(600,90).mark('p1').down(900,60).flat(400).mark('sp1').flat(500).mark('t1').flat(700).down(500,80).mark('p2').flat(900).up(300,40).mark('sp2').flat(500)
    .mark('t2').flat(600).waves(1,900,70)
    // 포장 비탈: 내리막을 덮은 포장 길을 단숨에 긁어 내려간다. 중간 턱에서 튀어 오르면 공중 반짝이
    .mark('p3').down(900,110).mark('k3').up(160,40).flat(60).down(1100,150).mark('p3e').flat(400).mark('sp3').flat(500)
    // 삼중 성문: 내리막마다 두꺼운 문. 부딪히면 속도가 줄어, 다음 내리막에서 다시 붙여야 한다
    .mark('g0').down(700,110).mark('gA').flat(500).down(800,120).mark('gB').flat(500).down(1000,170).mark('gC').flat(700).mark('sp4').flat(300).sc(['uphillarmy','skyline','highpave','smashdown'])
    // 마을 앞 포장 광장
    .mark('f0').down(1300,150).mark('f1').flat(1600).mark('f2').flat(900); return t; },
  build(M){ spring(300); GL(500,800,3);
    plateRun(M.p1,M.p1+700); GL(M.p1,M.p1+700,5,40); at(M.p1-200,()=>story('pave'));
    spring(M.sp1); thick(M.t1,96,150,3,{friend:2}); GL(M.t1-300,M.t1-100,2); soldier(M.t1+500,{range:30});
    plateRun(M.p2,M.p2+800); orb(M.p2+400,150,32); GL(M.p2+100,M.p2+700,4,40); spring(M.sp2);
    thick(M.t2,96,150,3,{friend:2}); tower(M.t2+300,3,56,42); orb(M.t2+420,200,30,{loot:1}); hid(M.t2+700,300);
    // 포장 비탈
    plateRun(M.p3,M.k3-40); plateRun(M.k3+230,M.p3e); GL(M.p3,M.k3-60,6,40); GA(M.k3+80,M.k3+600,6,180,90); orb(M.k3+420,250,30,{loot:1}); hid(M.k3+700,330);
    spring(M.sp3); soldier(M.sp3+320,{range:26});
    // 삼중 성문: 문이 갈수록 두꺼워진다
    GL(M.g0+100,M.g0+600,4,40); thick(M.gA+60,80,120,2,{friend:1,loot:1});
    plateRun(M.gA+300,M.gA+1200); GL(M.gA+400,M.gA+1200,5,40); thick(M.gB+60,96,150,3,{friend:2,loot:2}); orb(M.gB+330,170,30);
    plateRun(M.gB+300,M.gB+1400); GL(M.gB+400,M.gB+1400,6,40); thick(M.gC+80,116,190,4,{friend:3,loot:3}); tower(M.gC+330,3,56,42); orb(M.gC+450,230,30,{friend:1});
    spring(M.sp4);
    // 포장 광장
    plateRun(M.f0+100,M.f1+1300); GA(M.f0+200,M.f0+1200,8,60,40); dashPad(M.f0+20,180);
    for(let k=0;k<3;k++){ const x=M.f1+300+k*150; RINGS.push({x,y:gY(x)-90-Math.sin(k/2*Math.PI)*60,t:0,hit:0}); }
    hid(M.f1+900,0); thick(M.f1+900,90,110,2,{friend:0}); cluster(M.f2+200); }
});

defStage('s14',{en:'Wax Slide',ko:'촛농 내리막'},{
  terrain(){ const t=TB(420); t.flat(900).mark('sp0').flat(400).mark('ch').down(1400,180).flat(200).down(1400,170).mark('sp1').flat(300).down(1500,180).flat(200).mark('kick').up(200,80).flat(30).down(700,190).mark('land').down(800,90).mark('st').flat(250).drop(120).flat(320).drop(120).flat(320).drop(140).mark('st1').flat(250).down(1500,180).mark('sp2').flat(300)
    .down(1600,200).flat(200).mark('kick2').up(180,70).flat(30).down(800,200).mark('land2').down(1500,160).sc(['sledrun','crumble2']).mark('end').flat(300).up(600,130).mark('top').flat(500).mark('sp3').flat(300)
    // 언덕 위에서 촛농이 굳는 것을 내려다보고, 마을까지 내리막
    .down(1400,180).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); GL(500,1100,4);
    chase('wave',M.ch,M.end,{v:600,acc:12,vmax:920,lag:850});
    // 박자 간격의 연쇄 왁스
    let x=M.ch+400; for(let i=0;i<9;i++,x+=360){ if(i%3===2) orb(x,110,30); else block(x,52,64); }
    GL(M.ch+300,M.sp1,12); spring(M.sp1); hid(M.sp1+1200,360); orb(M.sp1+1050,190,30); orb(M.sp1+1150,270,30);
    x=M.sp1+400; for(let i=0;i<10;i++,x+=380){ if(i%4===3) soldier(x,{range:20}); else if(i%2) orb(x,110,30,{loot:i%3?0:1}); else block(x,52,64); }
    GL(M.sp1+300,M.sp2,14); spring(M.sp2);
    x=M.sp2+400; for(let i=0;i<9;i++,x+=360){ if(i%3===1) orb(x,120,30); else block(x,52,70); }
    GL(M.sp2+300,M.end,12); hid(M.end-300,0); thick(M.end-300,90,110,2,{friend:0});
    // 도약대: 촛농에 쫓기며 하늘로. 공중 고리와 반짝이
    for(let i=waxes.length-1;i>=0;i--){ const o=waxes[i]; if(!o.float&&o.x>M.kick-200&&o.x<M.kick+40) waxes.splice(i,1); } dashPad(M.kick-170,140); for(let k=0;k<4;k++){ const x=M.kick+260+k*140; RINGS.push({x,y:gY(M.kick)-150-Math.sin(k/3*Math.PI)*70,t:0,hit:0}); }
    GA(M.land,M.land+700,5,50,20);
    // 촛농 계단: 계단을 뛰어내릴 때마다 아래 단의 왁스를 깬다
    for(let k=0;k<3;k++){ const x=M.st+250+k*440+190; block(x,52,64); orb(x+90,120,28,{loot:k===2?1:0}); } GA(M.st,M.st1,8,90,40);
    // 두 번째 도약대: 더 높이. 꼭대기에 숨은 친구
    for(let k=0;k<3;k++){ const x=M.kick2+240+k*150; RINGS.push({x,y:gY(M.kick2)-160-Math.sin(k/2*Math.PI)*60,t:0,hit:0}); } hid(M.kick2+390,300); GA(M.land2,M.land2+1200,8,50,20);
    // 언덕 위: 한숨 돌리고 마을로
    GA(M.end+300,M.top,5,50,30); spring(M.sp3); GA(M.sp3+300,M.fin,10,50,30); dashPad(M.sp3+260,180); soldier(M.fin+300,{range:24}); cluster(M.fin+800); }
});

// ════════ 월드 2 슬라임 늪: 찐득 ════════
defStage('s21',{en:'Sticky Wall',ko:'끈적한 벽'},{
  terrain(){ const t=TB(600); t.flat(1000).mark('w1').flat(900).mark('sp1').flat(600).mark('w2').flat(1000).mark('sp2').flat(500).down(600,80).mark('w3').flat(1200).mark('sp3').flat(500).mark('w4').flat(1300).mark('sp4').flat(600).mark('w5').flat(1300).mark('sp5').flat(1500).sc(['lift','chimney'])
    // 끈적 탑: 높은 벽에 붙어 올라 하늘길을 달리고, 끝에서 뛰어내려 아래 왁스를 내리꽂는다
    .mark('tw').flat(1400).mark('dropx').flat(900).mark('sp6').flat(300)
    .down(1300,160).mark('fin').flat(1300); return t; },
  build(M){ spring(300); GL(500,900,3);
    // 첫 벽: 껍질로는 못 넘는 높은 벽. 톡 쳐서 속살이 되어 붙어 오른다. 벽 위에 샘
    const wall1=(x,h,top)=>{ const gy=gY(x); stickyWall(x,gy-h,h+60,60); rocks.push({x:x+60,y:gy-h,w:260,h:h+60}); if(top) spring(x+190,{y:gy-h}); return gy-h; };
    at(M.w1-500,()=>story('wall')); wall1(M.w1,240); GL(M.w1-200,M.w1-40,2); orb(M.w1+190,gY(M.w1)-gY(M.w1)+300,28);
    spring(M.sp1); soldier(M.sp1+400,{range:40});
    wall1(M.w2,280); hid(M.w2+190,340); GL(M.w2+400,M.w2+900,4); spring(M.sp2);
    cluster(M.sp2+350); wall1(M.w3,300); orb(M.w3-150,360,30,{loot:2}); GL(M.w3+400,M.w3+1100,5); spring(M.sp3);
    wall1(M.w4,330); spring(M.w4+520); orb(M.w4-160,380,30,{friend:1}); hid(M.w4+190,430);
    GL(M.w4+700,M.w4+1200,4); spring(M.sp4); soldier(M.sp4+250,{range:30}); soldier(M.sp4+420,{range:30,ph:0});
    wall1(M.w5,320); spring(M.w5+520); GL(M.w5+500,M.w5+1200,5); spring(M.sp5); waxField(M.sp5+90,M.sp5+300,9,10); tower(M.sp5+400,3,56,42); GL(M.sp5+200,M.sp5+1100,6);
    { const gy=gY(M.tw), H=440; const ledge=plateau(M.tw,H,1300,true); spring(M.tw+200,{y:ledge.y}); GA(M.tw+260,M.tw+1300,10,0,50,gy-H-50); cage(M.tw+700,H+210,{y:gy-H-210}); spring(M.tw+1100,{y:ledge.y});
      orb(M.tw-150,420,30,{loot:2});
      // 내리꽂는 자리: 높이에서 떨어진 충격으로 한꺼번에 깨진다
      spring(M.dropx+60); thick(M.dropx+240,100,130,3,{friend:2,loot:2}); orb(M.dropx+120,200,30,{friend:1}); orb(M.dropx+380,230,30,{loot:1}); spring(M.dropx+560); }
    spring(M.sp6); dashPad(M.sp6+200,180); GA(M.sp6+400,M.fin,9,50,30); ringArc(M.fin+200,3,90,50); spring(M.fin+550); cluster(M.fin+900); }
});

defStage('s22',{en:'Wax Rain',ko:'촛농 비'},{
  terrain(){ const t=TB(600); t.flat(900).mark('d1').flat(1500).mark('sp1').flat(400).mark('slow1').flat(1200).mark('sp2').flat(400).down(500,60).mark('d2').flat(1800).mark('sp3').flat(400).up(400,50).mark('slow2').flat(1400).mark('sp4').flat(300)
    .mark('d3').flat(2000).mark('sp5').flat(400).down(800,100).flat(1600).sc(['umbrellas'])
    // 뒤쫓는 소나기: 긴 내리막. 촛농이 뒤에서부터 차례로 떨어진다. 멈추지 말고 달려야 한다
    .mark('rn').down(2600,300).mark('rn1').flat(300)
    // 처마 밑: 지붕 아래로는 비가 안 온다. 속살로 지나며 한숨 돌린다
    .mark('eav').down(1400,70).mark('sp6').flat(200);
    // 늪 괴물의 목구멍: 꿀꺽 삼켰다가 발사대로 뱉어 낸다
    t.mark('gu'); PIECES.gulp.tb(t); (t.M.pieces=t.M.pieces||[]).push({k:'gulp',x0:t.M.gu,x1:t.x}); t.mark('gu1').down(1000,120).mark('fin').flat(1300); return t; },
  build(M){ spring(300); GL(500,880,3); at(M.d1-400,()=>story('drip'));
    for(let i=0;i<4;i++) dripper(M.d1+250+i*330,300,2,i*0.25); GL(M.d1+100,M.d1+1400,8,40);
    spring(M.sp1); zone('slow',M.slow1,M.slow1+900); GL(M.slow1,M.slow1+900,6,40); soldier(M.slow1+1050,{range:30}); spring(M.sp2);
    for(let i=0;i<5;i++) dripper(M.d2+200+i*320,280+((i%2)*60),2,(i%2)*0.5); zone('slow',M.d2+500,M.d2+1100); GL(M.d2,M.d2+1700,10,40); hid(M.d2+900,420);
    spring(M.sp3); zone('slow',M.slow2,M.slow2+1200); for(let i=0;i<3;i++) dripper(M.slow2+250+i*380,300,1,i*0.33); GL(M.slow2,M.slow2+1200,7,40); spring(M.sp4);
    for(let i=0;i<6;i++) dripper(M.d3+200+i*300,260+(i%3)*50,2,i*0.17); soldier(M.d3+900,{range:40}); GL(M.d3,M.d3+1900,11,40); hid(M.d3+1950,0); thick(M.d3+1950,90,110,2,{friend:0});
    spring(M.sp5); cluster(M.sp5+700); GL(M.sp5+300,M.sp5+2200,9); soldier(M.sp5+1700,{range:30});
    // 뒤쫓는 소나기: 박자가 조금씩 늦어지는 물방울이 줄지어 있다
    dashPad(M.rn-240,200); for(let i=0;i<9;i++) dripper(M.rn+200+i*270,300+(i%2)*40,1,0.08*i); GA(M.rn+100,M.rn1,14,50,40); ringArc(M.rn1-500,3,110,50);
    // 처마 밑
    roof(M.eav+80,900); waxField(M.eav+160,M.eav+960,9,12); spring(M.eav+1180); hid(M.eav+1350,320);
    spring(M.sp6); GA(M.gu1+100,M.fin,6,50,30); orb(M.fin+400,140,30,{friend:1}); cluster(M.fin+900); }
});

defStage('s23',{en:'Swamp Scales',ko:'늪 위의 저울'},{
  terrain(){ const t=TB(600); t.flat(1000).mark('s1').flat(900).mark('sp1').flat(500).mark('s2').flat(1100).mark('sp2').flat(400).down(500,60).mark('s3').flat(1000).mark('w1').flat(900).mark('sp3').flat(500).mark('s4').flat(1100).mark('sp4').flat(1600)
    // 쌍둥이 저울: 첫 저울을 연 무게로 굴러가며 더 모아야 다음 저울이 열린다
    .sc(['driplane','ferry','stickyduo','seesaws']).mark('tA').flat(1300).mark('tB').flat(1300).mark('sp5').flat(300)
    // 무거워진 몸으로 내리막을 굴러 마을 왁스를 짓뭉갠다
    .down(1600,220).mark('fin').flat(1400); return t; },
  build(M){ spring(300); GA(500,980,8,46,40); at(M.s1-300,()=>story('heavy'));
    GL(M.s1-620,M.s1-90,7,40); scale(M.s1,6,M.s1+500,260); thick(M.s1+760,90,120,2,{friend:2});
    spring(M.sp1); GA(M.sp1+100,M.sp1+500,6,50,30); GL(M.s2-520,M.s2-90,6,40); scale(M.s2,9,M.s2+600,300); GL(M.s2+700,M.s2+1000,3); hid(M.s2+300,330);
    spring(M.sp2); dripper(M.sp2+300,280,2,0); GA(M.sp2+100,M.s3-100,6,50,30); GL(M.s3-520,M.s3-90,6,40); scale(M.s3,11,M.s3+520,300);
    stickyWall(M.w1,gY(M.w1)-300,360,56); rocks.push({x:M.w1+56,y:gY(M.w1)-300,w:240,h:360}); orb(M.w1+180,520,30,{friend:1}); spring(M.sp3); zone('slow',M.sp3+100,M.sp3+400);
    GA(M.sp3+100,M.s4-100,6,50,30); GL(M.s4-520,M.s4-90,6,40); scale(M.s4,13,M.s4+550,320); hid(M.s4+800,0); thick(M.s4+800,96,120,3,{friend:0});
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+300,M.sp4+1500,7);
    // 쌍둥이 저울: 저울 사이 길에 왁스 덩이가 넉넉하다
    GL(M.tA-560,M.tA-90,7,40); scale(M.tA,14,M.tA+560,320); GA(M.tA+640,M.tB-120,10,46,40); orb(M.tA+900,150,30,{loot:3}); scale(M.tB,17,M.tB+560,340); hid(M.tB+300,360);
    spring(M.sp5); dashPad(M.sp5+180,180); GA(M.sp5+300,M.fin,10,50,30); tower(M.fin+300,4,58,42); thick(M.fin+600,100,130,3,{friend:2,loot:2}); cluster(M.fin+1000,true); }
});

defStage('s24',{en:'Rising Swamp',ko:'차오르는 늪'},{
  terrain(){ const t=TB(1900); t.flat(900).mark('sp0').flat(300).mark('ch');
    for(let i=1;i<=4;i++){ t.flat(300).step(100).flat(320).mark('a'+i).flat(300).mark('b'+i).flat(220).cliff(225+i*6).flat(120).mark('top'+i).flat(420); }
    t.mark('end').flat(500).mark('sp4').flat(1000).sc(['lilyhop']).flat(800); return t; },
  pitY:3400,
  build(M){ spring(300); spring(M.sp0); hid(140,0); GL(500,1100,4);
    chase('rise',M.ch,M.end,{v:40,acc:0.8,vmax:58,lag:860});
    for(let i=1;i<=4;i++){ cliffWall(M['cliff'+i]); spring(M['top'+i]); GA(M['a'+i]-250,M['a'+i]+250,5,60,40); if(i%2) soldier(M['a'+i]+120,{range:16}); else dripper(M['a'+i]+150,260,2,0); orb(M['b'+i],220,28,{loot:1}); }
    hid(M.a2+60,330); hid(M.top3+260,0);
    spring(M.sp4); cluster(M.sp4+500); GL(M.sp4+200,M.sp4+1100,6); }
});

// ════════ 월드 3 구슬 골짜기: 또르르 ════════
defStage('s31',{en:'Marble Slope',ko:'구슬 비탈'},{
  terrain(){ const t=TB(420); t.flat(900).mark('sp0').flat(300).mark('i1').down(1500,200).flat(300).mark('pit1').down(300,140).up(300,140).flat(400).mark('sp1').flat(400).mark('i2').down(1600,220).flat(200)
    .mark('pit2').down(350,160).up(350,160).flat(300).mark('sp2').flat(400).mark('i3').down(1800,240).flat(400).mark('sp3').flat(400).waves(2,1000,80).flat(1200)
    // 구슬 슬라럼: 양쪽에서 구슬이 쏟아지는 긴 얼음 비탈
    .sc(['rollerhill','halfpipe','collapse']).mark('sl').down(2600,330).flat(300).mark('sp4').flat(300)
    // 얼음 도약: 얼음 내리막 끝 도약대로 큰 골짜기를 건넌다
    .mark('ij').down(1300,200).up(200,90).flat(30).mark('ijp'); t.pit(640); t.mark('ijl').flat(400).mark('sp5').flat(300).sc(['icepits']).down(1000,120).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); at(M.i1-300,()=>story('marble'));
    zone('ice',M.i1,M.i1+1500); chute(M.i1+50,3.2,7,60); GL(M.i1+100,M.i1+1400,8,40); soldier(M.pit1+300,{range:10}); soldier(M.pit1+650,{range:20});
    spring(M.sp1); zone('ice',M.i2,M.i2+1600); chute(M.i2+50,2.8,8,60); block(M.i2+700,52,64); block(M.i2+1100,52,64); soldier(M.pit2+350,{range:12}); hid(M.pit2+350,300); GL(M.i2+100,M.i2+1500,9,40);
    spring(M.sp2); zone('ice',M.i3,M.i3+1800); chute(M.i3+50,2.4,9,70); for(let i=0;i<4;i++) soldier(M.i3+400+i*350,{range:16}); GL(M.i3+100,M.i3+1700,10,40); orb(M.i3+1900,150,30,{loot:2});
    spring(M.sp3); cluster(M.sp3+500); GL(M.sp3+200,M.sp3+2200,9); hid(M.sp3+2600,0); thick(M.sp3+2600,90,110,2,{friend:0});
    // 구슬 슬라럼
    zone('ice',M.sl,M.sl+2600); chute(M.sl+80,1.6,8,120); chute(M.sl+1300,1.9,7,120); for(let i=0;i<6;i++) foeW(3,M.sl+400+i*370,i); GL(M.sl+100,M.sl+2500,14,40);
    spring(M.sp4);
    // 얼음 도약
    zone('ice',M.ij,M.ij+1300); dashPad(M.ij+80,200); GA(M.ijp+40,M.ijl-40,7,200,120,gY(M.ijp)); ringArc(M.ijp+120,4,150,60,130); cage(M.ijp+320,330,{y:gY(M.ijp)-330});
    spring(M.sp5); GA(M.sp5+200,M.fin,8,50,30); foeW(3,M.fin+300,1); cluster(M.fin+800,true); }
});

defStage('s32',{en:'Marble Avalanche',ko:'구슬 사태'},{
  terrain(){ const t=TB(440); t.flat(900).mark('sp0').flat(300).mark('a1').down(1200,160).flat(700).mark('sp1').flat(300).mark('a2').down(1300,170).flat(300).up(300,40).flat(500).mark('sp2').flat(300)
    .mark('a3').down(1500,190).flat(800).mark('sp3').flat(300).mark('a4').down(1300,170).flat(400).waves(1,900,70).flat(1300).mark('sp4').flat(200);
    // 구슬 사태: 아주 긴 내리막에 구슬이 폭포처럼 쏟아진다
    t.mark('av'); PIECES.avalanche.tb(t); (t.M.pieces=t.M.pieces||[]).push({k:'avalanche',x0:t.M.av,x1:t.x}); t.mark('av1').flat(300).mark('sp5').flat(300).sc(['icepits','cascade']).down(1200,150).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); at(M.a1-300,()=>story('wick'));
    zone('ice',M.a1,M.a1+1200); chute(M.a1+40,2.6,8,60); wick(M.a1+1450,-1); wick(M.a1+1750,-1); GL(M.a1,M.a1+1100,7,40);
    spring(M.sp1); zone('ice',M.a2,M.a2+1300); chute(M.a2+40,2.4,9,60); wick(M.a2+1450,-1); wick(M.a2+1700,-1); soldier(M.a2+2000,{range:20}); orb(M.a2+1600,230,30,{loot:1}); hid(M.a2+1600,380); GL(M.a2,M.a2+1200,8,40);
    spring(M.sp2); zone('ice',M.a3,M.a3+1500); chute(M.a3+40,2.2,10,70); for(let i=0;i<4;i++) wick(M.a3+1600+i*170,-1,{range:14}); GL(M.a3,M.a3+1400,9,40);
    spring(M.sp3); zone('ice',M.a4,M.a4+1300); chute(M.a4+40,2.2,10,70); wick(M.a4+1450,-1); wick(M.a4+1650,1); cluster(M.a4+2300,true); GL(M.a4,M.a4+2600,12,44); hid(M.a4+2900,0); thick(M.a4+2900,90,110,2,{friend:0});
    spring(M.sp4); hid(M.av+2950,330);
    spring(M.sp5); dashPad(M.sp5+180,180); GA(M.sp5+300,M.fin,8,50,30); wick(M.fin+300,-1); foeW(3,M.fin+600,2); foeW(3,M.av+3150,0); foeW(3,M.av+3350,1); cluster(M.fin+1000,true); }
});

defStage('s33',{en:'Valley Crossing',ko:'골짜기 건너기'},{
  terrain(){ const t=TB(560); t.flat(900).mark('sp0').flat(300).down(500,60).up(120,30).mark('p1');
    // 골짜기는 조금씩 넓어지되 한 번에 건널 수 있는 폭으로 둔다
    t.pit(320); t.flat(400).mark('sp1').flat(300).down(400,60).up(120,30).mark('p2'); t.pit(420); t.flat(400).mark('sp2').flat(300).down(500,70).up(120,30).mark('p3'); t.pit(500);
    t.flat(450).mark('sp3').flat(300).down(500,70).up(120,30).mark('p4'); t.pit(580); t.flat(500).mark('sp4').flat(1400).sc(['gondolas'])
    // 대협곡: 발사대가 쏘아 주면 하늘을 날아 넓은 골짜기를 건넌다
    .mark('cn').flat(500).mark('cnp'); t.pit(1300); t.mark('cnl').flat(500).mark('sp5').flat(300)
    // 마지막 징검다리: 작은 골짜기 셋을 연달아
    .mark('q1'); t.pit(280); t.flat(320).mark('q2'); t.pit(330); t.flat(320).mark('q3'); t.pit(380); t.flat(400).mark('sp6').flat(300).down(1000,120).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); GL(500,1100,5); at(M.p1-300,()=>story('air'));
    const span=(x,w,n,ups)=>{ const by=gY(x); for(let i=0;i<n;i++){ const xx=x+w*(i+1)/(n+1), up=ups[i%ups.length]; orb(xx,up,30,{float:true,y:by-up-12,friend:i===((n/2)|0)?1:0}); } GA(x,x+w,Math.max(3,n+1),220,60,by); };
    span(M.p1,320,2,[120,150]); spring(M.sp1); soldier(M.sp1+300,{range:20});
    span(M.p2,420,3,[130,170,140]); cage(M.p2+210,300,{y:gY(M.p2)-300}); spring(M.sp2);
    span(M.p3,500,3,[130,170,150]); rocks.push({x:M.p3+205,y:gY(M.p3)+10,w:90,h:30}); spring(M.sp3); soldier(M.sp3+300,{range:20});
    span(M.p4,580,4,[140,180,160,190]); rocks.push({x:M.p4+260,y:gY(M.p4)+20,w:70,h:30}); cage(M.p4+290,290,{y:gY(M.p4)-290}); spring(M.sp4);
    cluster(M.sp4+500,true); GL(M.sp4+200,M.sp4+1200,6);
    // 대협곡
    launcher(M.cn+300,64,-48,1900); GA(M.cnp+80,M.cnl-80,10,330,200,gY(M.cnp)); ringArc(M.cnp+300,5,300,90,170); cage(M.cnp+650,520,{y:gY(M.cnp)-520}); orb(M.cnp+950,300,30,{float:true,y:gY(M.cnp)-312,friend:1});
    spring(M.sp5); foeW(3,M.sp5+200,0);   // 징검다리의 좁은 발판 위에는 적을 두지 않는다
    // 징검다리
    span(M.q1,280,2,[120,150]); spring(M.q2-160); span(M.q2,330,2,[130,160]); spring(M.q3-160); span(M.q3,380,2,[130,160]); spring(M.sp6); dashPad(M.sp6+160,180); GA(M.sp6+200,M.fin,8,50,30); foeW(3,M.fin+300,3); cluster(M.fin+800,true); }
});

defStage('s34',{en:'Falling Bridge',ko:'무너지는 다리'},{
  // 1-4와 다른 전개: 얼음 구슬 비탈을 미끄러져 내려가다 발판이 무너지는 다리를 건넌다. 굴러오는 바위는 없다
  terrain(){ const t=TB(560); t.flat(900).mark('sp0').flat(300).mark('ch').down(1200,150).mark('m1').flat(200).down(900,170).flat(300).mark('sp1').flat(500)
    .mark('br').flat(300); t.pit(1300); t.flat(420).mark('sp1b').flat(200).mark('m2').down(1100,180).flat(300).sc(['icehops']).mark('end').flat(300).mark('trap').flat(900).mark('sp2').flat(400).up(500,60).flat(600)
    // 다리 너머: 구슬 언덕을 넘어 마을로
    .mark('h1').waves(2,1100,90).mark('sp3').flat(300).down(1300,170).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); GL(500,1100,5);
    chase('wave',M.ch,M.end,{v:480,acc:8,vmax:700,lag:1100});
    // 얼음 비탈: 미끄러지며 박자에 맞춰 왁스를 깬다
    zone('ice',M.m1,M.m1+900); let x=M.ch+500; for(let i=0;i<7;i++,x+=360){ if(i%3===2) orb(x,120,30); else block(x,52,64); }
    GL(M.ch+200,M.sp1,12); spring(M.sp1);
    // 무너지는 다리: 판자를 밟으면 뒤에서부터 떨어진다. 가운데 흔들 발판에서 한 번 숨을 고른다
    { const a=M.br+300, ey=gY(a-12); plankBridge(a+2,a+560,ey); plat(a+680,ey,190,{ax:50,per:3}); plankBridge(a+930,a+1298,ey); GA(a+60,a+1240,11,60,20,ey); orb(a+775,170,28,{float:true,y:ey-170,friend:1}); }
    spring(M.sp1b); zone('ice',M.m2,M.m2+1100); hid(M.m2+520,330); GL(M.m2+100,M.m2+1000,8); roller(M.m2+1250);
    at(M.trap,()=>captureHero(M.trap)); spring(M.sp2); cluster(M.sp2+600); GL(M.sp2+200,M.sp2+1100,6);
    chute(M.h1+60,1.8,6,120); for(let i=0;i<4;i++) foeW(3,M.h1+350+i*480,i); GA(M.h1,M.h1+2200,12,60,40); spring(M.sp3); dashPad(M.sp3+180,180); GA(M.sp3+300,M.fin,8,50,30); hid(M.fin+300,0); thick(M.fin+300,90,110,2,{friend:0}); cluster(M.fin+900,true); }
});

// ════════ 월드 4 말랑이 숲: 쫀득 ════════
defStage('s41',{en:'Bouncy Woods',ko:'튕기는 숲'},{
  terrain(){ const t=TB(600); t.flat(900).mark('sp0').flat(300).mark('b1').flat(700).mark('ledge1').flat(900).mark('sp1').flat(300).mark('b2').flat(500).waves(2,900,60).mark('sp2').flat(300).mark('b3').flat(700).mark('ledge2').flat(1100).mark('sp3').flat(300).mark('b4').flat(1400).mark('sp4').flat(1600).sc(['cloudsteps'])
    // 트램펄린 숲: 긴 통통 바닥. 높이 튀어 공중 반짝이를 모으고, 위에서 탑을 내리찍는다
    .mark('tr').flat(1700).mark('sp5').flat(300).down(1300,160).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); at(M.b1-200,()=>story('bounce'));
    zone('bouncy',M.b1,M.ledge1-6); wall(M.ledge1,gY(M.ledge1)-190,300,210); orb(M.ledge1+130,520,30,{friend:1}); GA(M.b1+100,M.ledge1+200,6,300,120);
    spring(M.sp1); zone('bouncy',M.b2,M.b2+400); orb(M.b2+200,420,30); orb(M.b2+330,520,30,{loot:2}); hid(M.b2+260,640); GL(M.b2+500,M.sp2,6);
    spring(M.sp2); zone('bouncy',M.b3,M.ledge2-6); wall(M.ledge2,gY(M.ledge2)-200,330,230); soldier(M.ledge2+600,{range:30}); GA(M.b3+100,M.ledge2+250,7,380,100); tower(M.ledge2+800,4,56,42);
    spring(M.sp3); zone('bouncy',M.b4,M.b4+1200); for(let i=0;i<4;i++) orb(M.b4+150+i*280,350+(i%2)*120,30,{friend:i===2?1:0}); hid(M.b4+1300,0); thick(M.b4+1300,90,110,2,{friend:0});
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+200,M.sp4+1300,7);
    zone('bouncy',M.tr,M.tr+1550); GA(M.tr+100,M.tr+1500,14,320,260); tower(M.tr+500,5,56,42); tower(M.tr+1050,5,56,42); orb(M.tr+780,560,30,{loot:2}); orb(M.tr+1300,500,30,{friend:1}); cage(M.tr+780,700,{y:gY(M.tr)-700});
    spring(M.sp5); dashPad(M.sp5+180,180); GA(M.sp5+300,M.fin,8,50,30); foeW(4,M.fin+300,1); cluster(M.fin+800,true); }
});

defStage('s42',{en:'Squishy Launchers',ko:'스퀴시 발사대'},{
  terrain(){ const t=TB(600); t.flat(1000).mark('l1').flat(300); const a=t.x; t.pit(900); t.flat(400).mark('sp1').flat(400).mark('f1').flat(900).mark('sp2').flat(300).mark('l2').flat(200); t.pit(1100);
    t.flat(400).mark('sp3').flat(300).mark('f2').flat(800).mark('l3').flat(200); t.pit(1300); t.flat(500).mark('sp4').flat(1400).mark('sp5').flat(200);
    // 왕 도약: 통통 바닥에서 발사대로 하늘 끝까지
    t.mark('mj'); PIECES.megajump.tb(t); (t.M.pieces=t.M.pieces||[]).push({k:'megajump',x0:t.M.mj,x1:t.x}); t.mark('mj1').flat(300).sc(['bouncepits','relay']).mark('sp6').flat(300).down(1200,150).mark('fin').flat(1300); t.M.pa=a; return t; },
  build(M){ spring(300); GL(500,900,3);
    launcher(M.l1+150,50,-45,1560); GA(M.l1+300,M.l1+1100,6,320,80,gY(M.l1)); spring(M.sp1);
    at(M.f1-400,()=>story('frost')); frost(M.f1+200); frost(M.f1+600,{ph:1}); GL(M.f1,M.f1+800,5);
    spring(M.sp2); launcher(M.l2+80,50,-45,1400); launcher(M.l2+650,200,-42,1400,M.l2); cage(M.l2+700,480,{y:gY(M.l2)-480}); GA(M.l2+200,M.l2+1300,7,300,90,gY(M.l2));
    spring(M.sp3); frost(M.f2+200); frost(M.f2+450,{ph:2}); soldier(M.f2+700,{range:20});
    launcher(M.l3+80,50,-45,1400); launcher(M.l3+620,200,-42,1400,M.l3); launcher(M.l3+1120,200,-45,1400,M.l3); GA(M.l3+200,M.l3+1500,8,300,90,gY(M.l3)); orb(M.l3+900,520,30,{friend:1,float:true,y:gY(M.l3)-520});
    spring(M.sp4); cluster(M.sp4+600,true); frost(M.sp4+1100); GL(M.sp4+200,M.sp4+1300,7); hid(M.sp4+1300,260);
    spring(M.sp5); spring(M.sp6); dashPad(M.sp6+180,180); GA(M.sp6+300,M.fin,8,50,30); frost(M.fin+300); foeW(4,M.fin+600,2); cluster(M.fin+1000,true); }
});

defStage('s43',{en:'Cold Ground',ko:'식은 땅'},{
  terrain(){ const t=TB(600); t.flat(900).mark('sp0').flat(200).mark('c1').flat(1400).mark('sp1').flat(300).mark('c2').flat(400).down(600,90).flat(700).mark('sp2').flat(300).mark('c3').flat(300).waves(2,1000,80).flat(400).mark('sp3').flat(300).mark('c4').flat(1700).mark('sp4').flat(1400).sc(['frostline','lanterns','skiffs'])
    // 촛불 내리막: 식은 비탈 세 칸. 칸마다 촛불을 켜야 땅이 말랑해진다
    .mark('k1').down(900,110).mark('k2').down(900,110).mark('k3').down(900,110).mark('sp5').flat(300)
    // 불 켜진 마을 길
    .mark('fin').flat(400).waves(1,900,60).flat(1200); return t; },
  dark:false,
  build(M){ spring(300); spring(M.sp0);
    const cold=(x0,x1,cx)=>{ zone('cold',x0,x1); candle(cx,x0,x1); };
    cold(M.c1+150,M.c1+1400,M.c1+150); at(M.c1-300,()=>story('candle')); GL(M.c1+300,M.c1+1300,7); frost(M.c1+800);
    spring(M.sp1); cold(M.c2+100,M.c2+1700,M.c2+100); GL(M.c2+200,M.c2+1600,8); block(M.c2+1000,52,64); hid(M.c2+1200,320); orb(M.c2+1100,180,30);
    spring(M.sp2); cold(M.c3+100,M.c3+2400,M.c3+100); frost(M.c3+700); frost(M.c3+1500,{ph:1}); GA(M.c3+200,M.c3+2300,12,60,40); at(M.c3+1200,()=>story('why'));
    spring(M.sp3); cold(M.c4+100,M.c4+900,M.c4+100); cold(M.c4+950,M.c4+1700,M.c4+950); soldier(M.c4+600,{range:30}); orb(M.c4+1300,200,30,{friend:1}); GL(M.c4+200,M.c4+1600,9); hid(M.c4+1750,0); thick(M.c4+1750,90,110,2,{friend:0});
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+200,M.sp4+1200,6);
    for(const [i,k] of ['k1','k2','k3'].entries()){ const x=M[k]; cold(x+40,x+880,x+40); GL(x+120,x+820,5); if(i===1) frost(x+520,{ph:1}); else foeW(4,x+520,i); orb(x+700,170+i*40,30,{loot:i===2?2:0}); }
    hid(M.k2+300,340); spring(M.sp5); dashPad(M.fin+60,180); GA(M.fin,M.fin+2000,10,50,30); ringArc(M.fin+400,3,110,50); foeW(4,M.fin+1500,3); cluster(M.fin+2100,true); }
});

defStage('s44',{en:'Fading Fire',ko:'꺼져 가는 불'},{
  terrain(){ const t=TB(500); t.flat(900).mark('sp0').flat(300).mark('ch').down(1200,120).flat(400).waves(2,900,70).mark('sp1').flat(300).down(1300,130).flat(300).up(400,60).flat(500).mark('sp2').flat(300).down(1400,140).waves(2,900,60).mark('st').flat(200).drop(110).flat(320).drop(110).flat(320).drop(120).flat(200).mark('kk').up(180,70).flat(30).down(900,190).down(1200,120).sc(['frostline','crumble2','lampway']).mark('end').flat(400).mark('sp3').flat(600)
    // 어둠을 벗어나 불빛 쪽으로
    .up(500,80).mark('top').flat(400).down(1300,170).mark('fin').flat(1300); return t; },
  dark:true,
  build(M){ spring(300); spring(M.sp0); GL(500,1100,5);
    chase('dark',M.ch,M.end,{v:520,acc:9,vmax:780,lag:1000});
    for(let x=M.ch+300;x<M.end;x+=700) candle(x,null,null);
    let x=M.ch+500; for(let i=0;i<14;i++,x+=420){ if(i%4===3) frost(x,{range:10}); else if(i%2) orb(x,120,30); else block(x,52,66); }
    GL(M.ch+200,M.st,16); for(let k=0;k<3;k++){ const x=M.st+200+k*440+200; block(x,52,64); } ringArc(M.kk+240,4,160,60,140); GA(M.kk+100,M.end,9,60,40); spring(M.sp1); spring(M.sp2); hid(M.sp1+700,380); orb(M.sp1+600,200,30); hid(M.sp2+900,0); thick(M.sp2+900,90,110,2,{friend:0});
    spring(M.sp3); cluster(M.sp3+500); GL(M.sp3+200,M.sp3+700,4); candle(M.top,null,null); GA(M.top+100,M.fin,8,50,30); dashPad(M.top+420,180); frost(M.fin+300); cluster(M.fin+800,true); }
});

// ════════ 월드 5 딸깍 탑: 딸깍 ════════
defStage('s51',{en:'Keycap Stairs',ko:'키캡 계단'},{
  terrain(){ const t=TB(620); t.flat(900).mark('sp0').flat(300).mark('k1').flat(1300).mark('sp1').flat(300).mark('k2').flat(1500).mark('sp2').flat(300).mark('k3').flat(1700).mark('sp3').flat(300).mark('k4').flat(1600).mark('sp4').flat(1500).sc(['uphillarmy','piano','beatstairs','lift','ledges3'])
    // 건반 내리막: 낮은 건반이 줄지어 있어, 굴러 내려가면 음계가 울린다
    .mark('pk').down(2500,300).mark('sp5').flat(300)
    // 건반 탑: 점점 높아지는 건반을 올라 꼭대기에서 뛰어내린다
    .mark('kt').flat(1700).mark('sp6').flat(300).down(1000,120).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); at(M.k1-300,()=>story('key'));
    const stairs=(x,n,h0,dh)=>{ const ks=[]; for(let i=0;i<n;i++) ks.push(keycap(x+i*124,124,h0+i*dh)); return ks; };
    stairs(M.k1+100,4,60,70); GL(M.k1,M.k1+700,4,240); orb(M.k1+500,480,30,{friend:1}); soldier(M.k1+1000,{range:30});
    spring(M.sp1); stairs(M.k2+100,5,70,70); hid(M.k2+800,560); GA(M.k2+100,M.k2+900,6,300,60); tower(M.k2+1200,3,56,42);
    spring(M.sp2); stairs(M.k3+100,3,80,90); stairs(M.k3+800,3,80,90); orb(M.k3+650,420,30,{loot:2}); soldier(M.k3+1500,{range:20}); GA(M.k3+100,M.k3+1400,9,320,60);
    spring(M.sp3); stairs(M.k4+100,6,60,60); orb(M.k4+1000,560,30,{friend:1}); hid(M.k4+1300,0); thick(M.k4+1300,90,110,2,{friend:0});
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+200,M.sp4+1300,7);
    for(let i=0;i<16;i++) keycap(M.pk+200+i*134,124,34+(i%2)*14); GA(M.pk+100,M.pk+2400,12,140,40); foeW(5,M.pk+1300,1);
    spring(M.sp5); stairs(M.kt+100,7,60,62); GA(M.kt+100,M.kt+900,7,320,140); cage(M.kt+840,560,{y:gY(M.kt)-560}); tower(M.kt+1250,4,56,42); orb(M.kt+1420,190,30,{friend:1});
    spring(M.sp6); dashPad(M.sp6+180,180); GA(M.sp6+300,M.fin,8,50,30); foeW(5,M.fin+300,0); cluster(M.fin+800,true); }
});

defStage('s52',{en:'Beat Switches',ko:'박자 스위치'},{
  terrain(){ const t=TB(620); t.flat(900).mark('sp0').flat(300).mark('g1').flat(1400).mark('sp1').flat(300).mark('g2').flat(1600).mark('sp2').flat(300).mark('g3').flat(1800).mark('sp3').flat(300).mark('g4').flat(1600).mark('sp4').flat(1500).sc(['ferry2','beatbridge'])
    // 박자 질주: 내리막에 문이 줄지어 박자마다 차례로 열린다. 박자에 맞춰 달리면 한 번도 안 멈춘다
    .mark('bw').down(2600,280).mark('sp5').flat(300)
    // 마지막 박자 문과 건반
    .mark('bf').flat(1400).mark('sp6').flat(300).down(1000,120).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); at(M.g1-300,()=>story('beat'));
    beatGate(M.g1+300,70,300,2,0); beatGate(M.g1+800,70,300,2,0.5); GL(M.g1,M.g1+1300,7);
    spring(M.sp1); beatGate(M.g2+300,70,320,2,0); beatGate(M.g2+700,70,320,2,0.5); beatGate(M.g2+1100,70,320,1,0); orb(M.g2+900,300,30,{friend:1}); GL(M.g2,M.g2+1500,8); hid(M.g2+1450,320);
    spring(M.sp2); for(let i=0;i<4;i++) beatGate(M.g3+250+i*350,70,330,2,i*0.25); soldier(M.g3+1650,{range:20}); GL(M.g3,M.g3+1700,9); dripper(M.g3+700,330,2,0.5);
    spring(M.sp3); for(let i=0;i<3;i++) beatGate(M.g4+250+i*400,70,340,1,i%2?0.5:0); keycap(M.g4+1400,120,90); orb(M.g4+1400,420,30,{loot:2}); hid(M.g4+1500,0); thick(M.g4+1500,90,110,2,{friend:0}); GL(M.g4,M.g4+1300,7);
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+200,M.sp4+1300,7);
    for(let i=0;i<6;i++) beatGate(M.bw+300+i*380,70,330,1,(i*0.25)%1); GL(M.bw,M.bw+2600,14,40); orb(M.bw+1500,260,30,{loot:2}); hid(M.bw+2200,330);
    spring(M.sp5); beatGate(M.bf+300,70,340,2,0); keycap(M.bf+600,120,90); keycap(M.bf+724,120,150); beatGate(M.bf+1000,70,360,2,0.5); orb(M.bf+724,330,30,{friend:1}); foeW(5,M.bf+1250,2);
    spring(M.sp6); dashPad(M.sp6+180,180); GA(M.sp6+300,M.fin,8,50,30); cluster(M.fin+800,true); }
});

defStage('s53',{en:'The Army\'s March',ko:'군단의 행렬'},{
  terrain(){ const t=TB(500); t.flat(900).mark('sp0').flat(300).mark('a1').down(2600,260).flat(500).mark('sp1').flat(300).mark('a2').down(2600,240).flat(500).mark('sp2').flat(300).mark('a3').down(2600,240).flat(600).mark('sp3').flat(1500).sc(['collapse','siege']).mark('sp4').flat(200);
    // 행렬 한가운데: 군단이 박자에 맞춰 행진하는 광장
    t.mark('pd'); PIECES.parade.tb(t); (t.M.pieces=t.M.pieces||[]).push({k:'parade',x0:t.M.pd,x1:t.x}); t.mark('pd1').flat(300).mark('sp5').flat(300).down(1200,150).mark('fin').flat(1300); return t; },
  build(M){ spring(300); spring(M.sp0); at(M.a1-300,()=>story('march'));
    const line=(x0,n,gap,kinds)=>{ for(let i=0;i<n;i++){ const x=x0+i*gap, k=kinds[i%kinds.length]; if(k==='s') soldier(x,{range:12,ph:0}); else if(k==='w') wick(x,-1,{range:8}); else if(k==='f') frost(x,{range:10}); else if(k==='o') orb(x,110,30); else block(x,50,60); } };
    line(M.a1+300,12,200,['s','s','o','s','b']); GL(M.a1,M.a1+2600,14,40);
    spring(M.sp1); line(M.a2+300,12,200,['s','f','o','s','w','b']); GL(M.a2,M.a2+2600,14,40); hid(M.a2+1300,330); orb(M.a2+1200,200,30);
    spring(M.sp2); line(M.a3+300,13,190,['s','w','s','f','o','s']); dripper(M.a3+800,320,2,0); dripper(M.a3+1600,320,2,0.5); GL(M.a3,M.a3+2600,14,40); hid(M.a3+2700,0); thick(M.a3+2700,90,110,2,{friend:0});
    spring(M.sp3); cluster(M.sp3+600,true); GL(M.sp3+200,M.sp3+1300,7); hid(M.sp3+1300,320);
    spring(M.sp4); spring(M.sp5); dashPad(M.sp5+180,180); GA(M.sp5+300,M.fin,8,50,30); line(M.fin+200,5,200,['s','s','o','s','b']); cluster(M.fin+1300,true); }
});

defStage('s54',{en:'Wax Falls',ko:'촛농 폭포'},{
  terrain(){ const t=TB(2200); t.flat(900).mark('sp0').flat(300).mark('ch')
    .flat(200).step(120).flat(300).mark('z1').flat(500).step(120).flat(200).mark('sp1').flat(350).step(120).flat(300).mark('z2').flat(600).step(130).flat(200).mark('sp2').flat(350)
    .step(120).flat(300).mark('z3').flat(500).step(130).flat(200).mark('sp3').flat(350).step(120).flat(300).mark('z4').flat(600).step(130).flat(200).mark('sp4b').flat(350)
    // 더 높이: 동료 넷의 힘을 한 번씩 더, 이번에는 섞어서
    .step(120).flat(300).mark('z5').flat(600).step(130).flat(200).mark('sp5b').flat(350).step(120).flat(300).mark('z6').flat(700).step(130).flat(200).mark('sp6b').flat(350)
    .step(130).flat(300).mark('z7').flat(600).step(140).flat(200).mark('sp7b').flat(350).step(130).flat(300).mark('z8').flat(700).step(140).flat(200).mark('end').flat(500).mark('sp4').flat(1000).sc(['waxlifts','skiffs']).flat(700); return t; },
  pitY:3800,
  build(M){ spring(300); spring(M.sp0); hid(140,0); GL(500,1100,5);
    chase('rise',M.ch,M.end,{v:55,acc:1,vmax:105,lag:700});
    spring(M.sp1,{comp:'torr'}); spring(M.sp2,{comp:'sparkle'}); spring(M.sp3,{comp:'chewy'});
    // 구간마다 그 동료의 성질이 필요하다: 두꺼운 벽(또르), 여럿 한꺼번에(반짝이), 높은 곳(쫀득이), 두 번 금(무지개)
    thick(M.z1+200,90,150,2,{friend:1}); dripper(M.z1+350,260,2,0);
    thick(M.z2+250,90,150,2,{friend:2}); cluster(M.z2+100);
    zone('bouncy',M.z3,M.z3+400); orb(M.z3+250,420,30,{friend:1}); stickyWall(M.z3+520,gY(M.z3)-200,260,50);
    thick(M.z4+250,100,160,3,{friend:3}); dripper(M.z4+100,260,1,0);
    spring(M.sp4b,{comp:'rainbow'}); thick(M.z5+150,90,150,2,{friend:1}); for(let i=0;i<3;i++) dripper(M.z5+300+i*150,260,1,i*0.33);
    spring(M.sp5b,{comp:'sparkle'}); cluster(M.z6+120); cluster(M.z6+460,true); frost(M.z6+650,{range:10});
    spring(M.sp6b,{comp:'chewy'}); stickyWall(M.z7+300,gY(M.z7)-260,320,50); zone('bouncy',M.z7,M.z7+250); orb(M.z7+150,430,30,{friend:1});
    spring(M.sp7b,{comp:'torr'}); thick(M.z8+200,100,170,3,{friend:3,loot:2}); thick(M.z8+460,90,150,2,{friend:2}); dripper(M.z8+330,280,1,0.5);
    GL(M.ch,M.end,26,40); hid(M.z2+500,380); hid(M.end-200,0);
    spring(M.sp4,{comp:'rainbow'}); cluster(M.sp4+500,true); GL(M.sp4+200,M.sp4+1100,6); }
});

// ════════ 보스 ════════
function arenaTB(){ const t=TB(640); t.flat(500).mark('l').down(300,40).flat(2400).mark('r').up(300,40).flat(500); return t; }
const BOSSNAME={b1:{en:'Balloon General',ko:'풍선 대장'},b2:{en:'Great Slurp',ko:'큰 슬랑이'},b3:{en:'Marble Serpent',ko:'구슬 뱀'},b4:{en:'King Mallang',ko:'왕말랑이'},b5:{en:'The Great Candle',ko:'큰 초'}};
function defBoss(id,o){ defStage(id,BOSSNAME[id],Object.assign({boss:true,terrain:arenaTB,start:420},o)); }
function bossBase(o){ o.boss=true; o.nodraw=true; return o; }
function shockwave(x,R){ bursts.push({x,y:gY(x),t:0,r:R,ring:true}); puff(x,gY(x),14,'rgba(255,252,244,.9)',300,0.6,8,200); shake=Math.max(shake,12); sndThud(1); vib([20,30,20]);
  if(state==='shell'&&ball.on&&Math.abs(ball.x-x)<R) hurtShell(Math.sign(ball.x-x)||1,ball.x,ball.y+ball.r);
  if(state==='flesh') for(const q of drops) if(q.on&&Math.abs(q.x-x)<R){ hurtFlesh(q,Math.sign(q.x-x)||1); break; } }
let BOSS_HIT=-9; function bossHurtFace(){ return T-BOSS_HIT<0.5; }
function bossHit(B,ix,iy,big){ BOSS_HIT=T;  stop(big?0.12:0.08); shake=Math.max(shake,big?16:10); sndCrack(big?2:1,1); vib(big?[30,20,50]:[18,14,24]); bursts.push({x:ix,y:iy,t:0,r:big?160:90,ring:true,gold:big}); puff(ix,iy,12,'rgba(255,252,244,.95)',260,0.55,7,200); sparkle(ix,iy,big?18:8);
  for(let k=0;k<(big?14:6);k++){ const q=rnd(6,13); pushShard([[-q,-q*0.6],[q,-q*0.4],[q*0.5,q],[-q*0.7,q*0.6]],ix+rnd(-20,20),iy+rnd(-20,20),B.shellCol||'#f3e6d4',B.o.x,B.o.y,rnd(-300,300),-rnd(100,400),0.95); }
  combo=(comboT>0?combo+1:1); comboT=2; fever=Math.min(1,fever+0.25); feverT=T; if(AC) bell(Math.min(combo+2,9),qt(),0.18); say(big?'yahoo':'giggle'); }
function nope(b,h){ solid(b,h,0.7); sndTock(1); b.inv=Math.max(b.inv,0.15); puff(b.x-h.nx*b.r,b.y-h.ny*b.r,5,'rgba(255,255,255,.9)',140,0.3,4,0); }
// 마지막 일격 때 기록을 확정한다. 뒤따르는 연출과 결과창은 이 기록을 다시 쓴다.
function recordBossWin(){
  if(stage.bossWin) return;
  const elapsed=tickSeconds(T-stage.t0), sec=Math.round(elapsed);
  const got=[true,stage.noFall,elapsed<120];
  stage.bossWin={got,sec,flags:saveBest(got,sec)};
  if(typeof plogEnd==='function') plogEnd(true);
}
function bossDefeat(B,comp){ if(B.dead) return; B.dead=true;
  // 승리 연출 중에도 속살 충돌과 조준은 waxes를 읽는다. 사라진 방패, 몸통, 마디도 함께 끈다.
  for(const o of waxes) if(o.boss) o.alive=false;
  const x=B.o.x, y=B.o.y;
  confetti(60); bursts.push({x,y,t:0,r:260,ring:true,gold:true}); sparkle(x,y,40); stop(0.2); shake=Math.max(shake,22); sndBurst(); vib([40,30,80]);
  if(comp){ if(!PROG.comps.includes(comp)) PROG.comps.push(comp); saveProg(); const c=COMPS[comp]; friends.push({x,y,vx:0,vy:-520,r:34,col:c.in,t:0,hops:0,sq:0,sung:false,notes:[0,2,4,7,9].slice(0,4)}); stage.cols.push(c.in); }
  recordBossWin();
  story('defeat'); const run=RUN; runLater(comp?3.6:2,()=>{
    if(RUN!==run||titleOn||!LV||!LV.boss||stage.cleared) return;
    if(paused){ stage.bossWin.pending=true; return; }
    clearStage();
  }); }

// 1. 풍선 대장: 땅에 내려앉을 때 돌진, 떠 있을 때 아래에서 쏘아 맞히기, 어지러울 때 아무렇게나
defBoss('b1',{music:'bgm_boss',
  build(M){ spring(300); spring(3300); GL(600,1000,4); GL(2600,3000,4);
    const cx=1800, o=addWax(bossBase({type:'boss',round:true,float:true,x:cx,y:gY(cx)-380,r:150,thr:1e9,col:'#f3e6d4',fill:'#ffd96e'}));
    const B={o,layer:0,hits:0,ph:'float',t:0,vx:0,spawn:0,shellCol:'#f6e7d2',cols:['#f2d7c0','#f6c6cf','#ffd96e'],
      step(dt){ if(B.dead) return; B.t+=dt; const f=focus(), gy=gY(o.x);
        if(B.ph==='float'){ const hy=B.layer>=2?gy-230:gy-400; o.y+=(hy+Math.sin(T*2)*18-o.y)*Math.min(1,dt*2.5); const tx=clamp(f.x,800,2800); o.x+=clamp(tx-o.x,-180*dt,180*dt);
          B.spawn-=dt; if(B.spawn<=0&&B.layer<2){ B.spawn=6; const s=soldier(o.x,{range:30}); s.x0=o.x; s.y=gy-s.r; }
          if(B.layer<1&&B.t>3.2){ B.ph='drop'; B.t=0; B.vy=0; } if(B.layer>=2&&B.t>2.8){ B.ph='swoop'; B.t=0; } }
        else if(B.ph==='drop'){ B.vy=(B.vy||0)+G*1.3*dt; o.y+=B.vy*dt; if(o.y+o.r>=gy){ o.y=gy-o.r; B.ph='ground'; B.t=0; shockwave(o.x,280); } }
        else if(B.ph==='ground'){ o.y=gy-o.r*(1-0.06*Math.sin(B.t*18)*Math.exp(-B.t*4)); if(B.t>2.1){ B.ph='float'; B.t=0; } }
        else if(B.ph==='swoop'){ o.x+=Math.sign(f.x-o.x)*420*dt; o.y=gy-230+Math.sin(B.t*6)*40; if(B.t>1.6){ B.ph='float'; B.t=0; } }
        if(state==='shell'&&B.ph==='drop'&&Math.hypot(ball.x-o.x,ball.y-o.y)<o.r+ball.r) hurtShell(Math.sign(ball.x-o.x)||1,ball.x,ball.y-ball.r); },
      draw(){ if(B.dead) return; ctx.save(); ctx.translate(o.x,o.y); const sq=B.ph==='ground'?1+0.08*Math.exp(-B.t*3):1; ctx.scale(sq,1/sq);
        ctx.strokeStyle='rgba(120,100,80,.5)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(0,o.r); ctx.quadraticCurveTo(20,o.r+60,0,o.r+110); ctx.stroke();
        for(let k=2;k>=B.layer;k--){ const rr=o.r*(1-k*0.13); ctx.fillStyle=B.cols[k]; ctx.beginPath(); ctx.arc(0,0,rr,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=4; ctx.stroke(); }
        ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-o.r*0.4,-o.r*0.5,o.r*0.22,o.r*0.11,-0.6,0,TAU); ctx.fill();
        if(B.layer<2){ ctx.fillStyle='#c0574c'; ctx.beginPath(); ctx.moveTo(-40,-o.r*0.86); ctx.lineTo(40,-o.r*0.86); ctx.lineTo(18,-o.r*1.12); ctx.lineTo(-18,-o.r*1.12); ctx.closePath(); ctx.fill(); ctx.fillStyle='#ffd65a'; ctx.beginPath(); ctx.arc(0,-o.r*1.0,7,0,TAU); ctx.fill(); }
        EYE_DULL=true; eyes(0,-o.r*0.15,o.r*0.9,bossHurtFace()?'squeeze':B.layer>=2?'dizzy':B.ph==='ground'?'shock':'angry',0,0,false); EYE_DULL=false;
        if(B.layer<2&&B.ph!=='ground'){ ctx.strokeStyle='#5d4a40'; ctx.lineWidth=7; ctx.lineCap='round'; for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*6,o.r*0.12); ctx.quadraticCurveTo(s*o.r*0.3,o.r*0.04,s*o.r*0.42,o.r*0.16+Math.sin(T*3)*3); ctx.stroke(); } }   // 대장 수염
        if(B.layer>=2){ ctx.fillStyle='#ffe07a'; for(let i=0;i<5;i++){ const a=T*3+i*TAU/5; ctx.beginPath(); ctx.arc(Math.cos(a)*o.r*0.7,-o.r*0.9+Math.sin(a)*12,6,0,TAU); ctx.fill(); } }
        ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=2.5; for(const l of o.cr){ ctx.beginPath(); ctx.moveTo(l[0][0],l[0][1]); for(let i=1;i<l.length;i++) ctx.lineTo(l[i][0],l[i][1]); ctx.stroke(); }
        ctx.restore(); }};
    o.onHit=(b,h,pw)=>{ const vn=b.vx*h.nx+b.vy*h.ny; if(B.dead) return 'done'; if(vn>-60){ solid(b,h,0.3); return 'done'; }
      const need=['dash','below','any'][B.layer]; const ok=need==='dash'?(b.dash&&B.ph==='ground'):need==='below'?(h.ny>0.35&&b.vy<-120):pw>200;
      if(!ok){ nope(b,h); return 'done'; }
      B.hits++; addCrack(o,b.x-h.nx*b.r,b.y-h.ny*b.r); solid(b,h,0.75); b.vy=Math.min(b.vy,-520); bossHit(B,b.x-h.nx*b.r,b.y-h.ny*b.r,B.hits>=2);
      if(B.hits>=2){ B.hits=0; B.layer++; o.cr=[]; o.r*=0.9; if(B.layer>=3) bossDefeat(B,'sparkle'); else { story('l'+(B.layer+1)); B.ph='float'; B.t=0; } }
      return 'done'; };
    MECH.boss=B; at(700,()=>story('l1')); }});

// 2. 큰 슬랑이: 뛰어올라 덮치고, 입을 벌리면 몸속의 굳은 핵이 보인다
defBoss('b2',{music:'bgm_boss',
  build(M){ spring(300); spring(3300); const gl=gY(560); stickyWall(560,gl-520,600,60); const gr=gY(3040); stickyWall(3040,gr-520,600,60); GL(700,1000,3); GL(2600,2900,3);
    const cx=2200, o=addWax(bossBase({type:'boss',round:true,x:cx,r:170,thr:1e9,col:'#c9b2e6',fill:'#a184e6'})); o.y=gY(cx)-o.r*0.85; o.harm=true;
    const B={o,core:3,ph:'creep',t:0,vx:0,vy:0,open:0,shellCol:'#d8c6f0',
      step(dt){ if(B.dead) return; B.t+=dt; const f=focus(); const gy=gY(o.x); const spd=[0,120,160,210][B.core]||210;
        if(B.ph==='creep'){ o.x+=clamp(f.x-o.x,-spd*dt,spd*dt); o.y=gy-o.r*0.85+Math.sin(T*6)*4; B.open=Math.max(0,B.open-dt*3); if(B.t>2.2){ B.ph='hop'; B.t=0; B.vx=clamp((f.x-o.x)*0.9,-700,700); B.vy=-1050; sndBoing(1); } }
        else if(B.ph==='hop'){ B.vy+=G*dt; o.x+=B.vx*dt; o.y+=B.vy*dt; o.x=clamp(o.x,800,2800); if(B.vy>0&&o.y>=gY(o.x)-o.r*0.85){ o.y=gY(o.x)-o.r*0.85; shockwave(o.x,300); B.ph='open'; B.t=0; sndGoo(1); } }
        else if(B.ph==='open'){ B.open=Math.min(1,B.open+dt*4); if(B.t>2.3){ B.ph='creep'; B.t=0; } }
        if(state==='shell'&&B.ph==='hop'&&B.vy>0&&Math.hypot(ball.x-o.x,ball.y-o.y)<o.r+ball.r-10){ hurtShell(Math.sign(ball.x-o.x)||1,ball.x,ball.y-ball.r); ball.vy=-900; ball.vx=(Math.sign(ball.x-o.x)||1)*500; } },
      draw(){ if(B.dead) return; ctx.save(); ctx.translate(o.x,o.y); const w=1+0.05*Math.sin(T*6), sq=B.ph==='hop'?0.9:1.08;
        ctx.fillStyle='rgba(161,132,230,.85)'; ctx.beginPath(); ctx.ellipse(0,0,o.r*w*sq,o.r*0.9/sq,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=4; ctx.stroke();
        ctx.fillStyle='rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-o.r*0.4,-o.r*0.5,o.r*0.25,o.r*0.12,-0.5,0,TAU); ctx.fill();
        const cy=o.r*0.22; ctx.fillStyle='#e9dccc'; ctx.beginPath(); ctx.arc(0,cy,46,0,TAU); ctx.fill(); ctx.strokeStyle='#b9a58c'; ctx.lineWidth=3; ctx.stroke();
        for(let i=0;i<3-B.core;i++){ ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(-30+i*20,cy-30); ctx.lineTo(-20+i*20,cy); ctx.lineTo(-30+i*20,cy+25); ctx.stroke(); }
        ctx.globalAlpha=0.5; eyes(0,cy-6,36,'sleep',0,0,false); ctx.globalAlpha=1;
        EYE_DULL=true; eyes(0,-o.r*0.45,o.r*0.8,bossHurtFace()?'squeeze':B.ph==='open'?'shock':'angry',clamp((focus().x-o.x)/400,-1,1),0,false); EYE_DULL=false;
        if(B.open>0){ ctx.fillStyle='rgba(90,50,120,'+(0.85*B.open)+')'; ctx.beginPath(); ctx.ellipse(0,-o.r*0.05,o.r*0.45*B.open,o.r*0.2*B.open,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,230,120,'+(0.8*B.open)+')'; ctx.lineWidth=4; ctx.setLineDash([8,8]); ctx.lineDashOffset=-T*30; ctx.beginPath(); ctx.arc(0,cy,60,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
        ctx.restore(); }};
    o.onHit=(b,h,pw)=>{ if(B.dead) return 'done'; const cy=o.y+o.r*0.22, dc=Math.hypot(b.x-o.x,b.y-cy);
      if(B.ph==='open'&&pw>260&&dc<46+b.r+70){ B.core--; solid(b,h,0.9); b.vy=-700; bossHit(B,b.x,b.y,B.core<=0); if(B.core<=0) bossDefeat(B,'torr'); else { B.ph='hop'; B.t=0; B.vx=(Math.sign(o.x-b.x)||1)*500; B.vy=-900; } return 'done'; }
      solid(b,h,0.95); b.vy=Math.min(b.vy,-380); sndSquish(0.8); return 'done'; };
    MECH.boss=B; at(600,()=>story('tip')); }});

// 3. 구슬 뱀: 굴러오는 구슬 줄을 뛰어넘고, 지나간 꼬리의 왁스 매듭을 부순다
defBoss('b3',{music:'bgm_boss',
  build(M){ spring(300); spring(3300); GL(700,1000,3); GL(2600,2900,3);
    const knot=addWax(bossBase({type:'boss',round:true,x:3600,r:40,thr:1e9,col:'#efe2cf',fill:'#f6a9c5'})); knot.y=gY(3600)-60;
    const B={o:knot,knots:3,dir:-1,x:3700,t:0,trail:[],segs:14,gap:46,speed:300,wait:1.2,shellCol:'#efe2cf',
      step(dt){ if(B.dead) return; if(B.wait>0){ B.wait-=dt; knot.alive=false; return; } knot.alive=true; B.t+=dt;
        B.x+=B.dir*B.speed*dt; const hy=gY(B.x)-26-Math.abs(Math.sin(B.t*5))*34; B.trail.unshift([B.x,hy]); if(B.trail.length>600) B.trail.pop();
        const pts=B.pts=[]; let acc=0,j=0; for(let s=0;s<B.segs;s++){ const want=s*B.gap; while(j<B.trail.length-1&&acc<want){ acc+=Math.hypot(B.trail[j+1][0]-B.trail[j][0],B.trail[j+1][1]-B.trail[j][1]); j++; } pts.push(B.trail[Math.min(j,B.trail.length-1)]); }
        const tail=pts[pts.length-1]; knot.x=tail[0]-B.dir*40; knot.y=tail[1]-10;
        for(let s=0;s<pts.length;s++){ const p=pts[s], r=s===0?34:26;
          if(state==='shell'){ const dx=ball.x-p[0], dy=ball.y-p[1]; if(dx*dx+dy*dy<(r+ball.r)**2){ if(dy<-r*0.4&&ball.vy>0){ ball.vy=-760; ball.y=p[1]-r-ball.r; sndPong(1); } else if(ball.inv<=0){ hurtShell(Math.sign(dx)||1,ball.x-dx*0.3,ball.y-dy*0.3); } } }
          else if(state==='flesh'){ for(const q of drops){ const dx=q.x-p[0], dy=q.y-p[1]; if(dx*dx+dy*dy<(r+q.r)**2&&q.inv<=0){ hurtFlesh(q,Math.sign(dx)||1); break; } } } }
        if((B.dir<0&&tail[0]<300)||(B.dir>0&&tail[0]>3300)){ B.dir*=-1; B.x=B.dir>0?-300:3900; B.trail=[]; B.wait=1.4; } },
      draw(){ if(B.dead||!B.pts||B.wait>0) return; const P=B.pts; for(let s=P.length-1;s>=0;s--){ const p=P[s], r=s===0?34:26; ctx.fillStyle=s===0?'#7fa6dc':['#9ec4f2','#c4dcf9','#b7a6f0','#e7f1ff'][s%4]; ctx.beginPath(); ctx.arc(p[0],p[1],r,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(70,90,130,.45)'; ctx.lineWidth=2; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(p[0]-r*0.35,p[1]-r*0.35,r*0.25,0,TAU); ctx.fill(); }
        EYE_DULL=true; eyes(P[0][0],P[0][1]-4,34,bossHurtFace()?'squeeze':'angry',B.dir,0,false); EYE_DULL=false;
        ctx.strokeStyle='#f6a9c5'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(P[P.length-1][0],P[P.length-1][1]); ctx.lineTo(knot.x,knot.y); ctx.stroke();
        if(knot.alive){ ctx.save(); ctx.translate(knot.x,knot.y); ctx.fillStyle='#efe2cf'; ctx.beginPath(); ctx.arc(0,0,knot.r,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.stroke(); ctx.strokeStyle='#e98aae'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-20,-16); ctx.quadraticCurveTo(10,0,-20,16); ctx.moveTo(20,-16); ctx.quadraticCurveTo(-10,0,20,16); ctx.stroke(); ctx.strokeStyle='rgba(255,200,90,'+(0.5+0.4*PULSE)+')'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(0,0,knot.r+10,0,TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); } }};
    knot.onHit=(b,h,pw)=>{ if(B.dead||B.wait>0) return 'done'; const vn=b.vx*h.nx+b.vy*h.ny; if(pw>200&&vn<-40){ B.knots--; solid(b,h,0.6); b.vy=Math.min(b.vy,-560); bossHit(B,knot.x,knot.y,B.knots<=0);
        if(B.knots<=0) bossDefeat(B,'chewy'); else { B.speed+=70; B.dir*=-1; B.x=B.dir>0?-300:3900; B.trail=[]; B.wait=1.6; } } else solid(b,h,0.5); return 'done'; };
    MECH.boss=B; at(600,()=>story('tip')); }});

// 4. 왕말랑이: 튕겨 내는 배를 발판 삼아 머리 위의 왁스 왕관을 부순다
defBoss('b4',{music:'bgm_boss',
  build(M){ spring(300); spring(3300); GL(700,1000,3); GL(2600,2900,3);
    const cx=1900, body=addWax(bossBase({type:'boss',round:true,x:cx,r:190,thr:1e9,col:'#f6a9c5'})); body.y=gY(cx)-body.r;
    const crown=addWax(bossBase({type:'boss',x:cx,w:170,h:80,thr:1e9,col:'#fbe9b8',fill:'#c6a7f3',hp:3})); crown.y=body.y-body.r-30; crown.cr=[];
    const B={o:crown,body,hp:3,t:0,vy:0,hop:2.5,shellCol:'#fbe9b8',
      step(dt){ if(B.dead) return; B.t+=dt; const f=focus(); const gy=gY(body.x);
        B.hop-=dt; if(B.hop<=0&&body.y>=gy-body.r-1){ B.vy=-760; B.hop=3.4-(3-B.hp)*0.5; sndBoing(1); }
        B.vy+=G*dt; body.y+=B.vy*dt; if(body.y>gy-body.r){ if(B.vy>400) shockwave(body.x,320); body.y=gy-body.r; B.vy=0; }
        body.x+=clamp(f.x-body.x,-90*dt,90*dt); body.x=clamp(body.x,900,2700); crown.x=body.x; crown.y=body.y-body.r-30+Math.sin(T*4)*3;
        if(B.t>5&&Math.random()<dt*0.15&&waxes.filter(o=>o.alive&&o.frost).length<2){ frost(clamp(f.x+(Math.random()<0.5?-500:500),700,2900),{range:40}); } },
      draw(){ if(B.dead) return; ctx.save(); ctx.translate(body.x,body.y); const sq=B.vy===0?1.04:0.96; ctx.scale(sq,1/sq);
        ctx.fillStyle='#f6a9c5'; ctx.beginPath(); ctx.arc(0,0,body.r,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=5; ctx.stroke();
        ctx.fillStyle='#ffe2ee'; ctx.beginPath(); ctx.ellipse(0,body.r*0.3,body.r*0.6,body.r*0.5,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(230,140,180,.6)'; ctx.lineWidth=3; ctx.setLineDash([10,10]); ctx.beginPath(); ctx.ellipse(0,body.r*0.3,body.r*0.6+4*PULSE,body.r*0.5+4*PULSE,0,0,TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-body.r*0.45,-body.r*0.5,body.r*0.2,body.r*0.1,-0.5,0,TAU); ctx.fill();
        EYE_DULL=true; { const [l,mx]=bossLeft(); eyes(0,-body.r*0.35,body.r*0.75,bossHurtFace()?'squeeze':'angry',clamp((focus().x-body.x)/400,-1,1),0,false); } EYE_DULL=false; ctx.restore();
        if(crown.alive){ ctx.save(); ctx.translate(crown.x,crown.y); ctx.fillStyle='#fbe9b8'; ctx.beginPath(); ctx.moveTo(-85,40); ctx.lineTo(-85,-10); ctx.lineTo(-50,-45); ctx.lineTo(-20,-5); ctx.lineTo(0,-55); ctx.lineTo(20,-5); ctx.lineTo(50,-45); ctx.lineTo(85,-10); ctx.lineTo(85,40); ctx.closePath(); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=4; ctx.stroke();
          ctx.fillStyle='rgba(198,167,243,.7)'; ctx.beginPath(); ctx.arc(0,10,22,0,TAU); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; for(const l of crown.cr){ ctx.beginPath(); ctx.moveTo(l[0][0],l[0][1]); for(let i=1;i<l.length;i++) ctx.lineTo(l[i][0],l[i][1]); ctx.stroke(); }
          ctx.strokeStyle='rgba(255,200,90,'+(0.4+0.4*PULSE)+')'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.strokeRect(-95,-62,190,112); ctx.setLineDash([]); ctx.restore(); } }};
    body.onHit=(b,h)=>{ if(B.dead) return 'done'; solid(b,h,0.3); const s=Math.sign(b.x-body.x)||1; b.vy=-1350*SKIN.kick; b.vx=s*260+(b.vx*0.2); b.launchT=1.2; sndBoing(1); sndPong(1); bursts.push({x:b.x,y:b.y+b.r,t:0,r:90,ring:true}); vib([10,10,20]); return 'done'; };
    body.harm=false; body.bounceFlesh=true;
    crown.onHit=(b,h,pw)=>{ if(B.dead) return 'done'; const vn=b.vx*h.nx+b.vy*h.ny; if(pw>220&&vn<-40){ B.hp--; addCrack(crown,b.x-h.nx*b.r,b.y-h.ny*b.r); solid(b,h,0.6); b.vy=Math.min(b.vy,-500); bossHit(B,crown.x,crown.y,B.hp<=0); if(B.hp<=0) bossDefeat(B,'rainbow'); } else solid(b,h,0.5); return 'done'; };
    MECH.boss=B; at(600,()=>story('tip')); }});

// 5. 큰 초: 다섯 동료를 번갈아 써서 왁스 겹을 부수고, 심지를 드러낸 뒤 이름이 든 마지막 덩이를 부순다
defBoss('b5',{music:'bgm_final',
  terrain(){ const t=TB(660); t.flat(500).mark('l').down(300,40).flat(3200).mark('r').up(300,40).flat(500); return t; },
  build(M){ const cx=2350, gy=gY(cx);
    for(const [x,c] of [[360,'wakppu'],[1000,'torr'],[1600,'sparkle'],[3100,'chewy'],[3700,'rainbow']]) if(PROG.comps.includes(c)||c==='wakppu'||UNLOCK_ALL) spring(x,{comp:c});
    launcher(1250,60,-62,1450); launcher(3450,60,-118,1450); GL(700,1000,3); GL(3300,3600,3);
    const body={x:cx-110,y:gy-980,w:220,h:1040,candle:true}; rocks.push(body);
    const ring=(y,need,hp,col)=>{ const o=addWax(bossBase({type:'boss',x:cx,w:340,h:84,thr:1e9,col,hp})); o.y=gy-y; o.need=need; o.cr=[]; o.ring=true; return o; };
    const rings=[ring(60,'torr',1,'#e7dcc9'),ring(240,'sparkle',1,'#efe3cf'),ring(470,'chewy',1,'#f3e8d6'),ring(700,'rainbow',1,'#f6ecdc'),ring(900,'wakppu',1,'#f9f1e4')];   /* 겹마다 한 번 */
    const B={o:rings[0],rings,body,cx,phase:'rings',t:0,drop:2,lump:null,shard:null,shellCol:'#efe3cf',
      step(dt){ B.t+=dt; const f=focus();
        if(B.phase==='rings'){ B.drop-=dt; if(B.drop<=0){ B.drop=1.3; const x=f.x+rnd(-260,260); MECH.hot.push({x,y:gy-1100,vy:200,r:12,life:4}); }
          if(rings.every(o=>!o.alive)){ B.phase='wick'; B.t=0; story('wick'); } }
        if(B.phase==='wick'){ if(B.t>4.2&&!B.why){ B.why=true; story('why'); } if(B.t>9){ B.phase='wait'; story('tap'); LV.tap=[0,1e9]; stats.scattered=false; } }
        // 마지막 겹을 터뜨려 깼다면 이미 쓴 샘에 의존하지 않고 마지막 입력을 준비한다.
        if(B.phase==='wait'&&state==='flesh') toShell(f.x,curSize());
        if(B.phase==='name'){ B.nameT=(B.nameT||0)+dt; if(B.nameT>4.0) startEnding(B); }
        if(B.shard){ const s=B.shard; s.t+=dt; const k=Math.min(1,s.t/0.9), e=k*k*(3-2*k); s.x=lerp(s.x0,cx,e); s.y=lerp(s.y0,gy-1030,e)-Math.sin(k*Math.PI)*260;
          if(k>=1){ B.shard=null; finaleName(B); } } },
      draw(){ const sh=MECH.ending?clamp((MECH.ending.t-12)/3,0,0.88):0, top=gy-980*(1-sh); ctx.save();
        const g=ctx.createLinearGradient(cx-110,0,cx+110,0); g.addColorStop(0,'#efe3cf'); g.addColorStop(0.5,'#fff8ec'); g.addColorStop(1,'#e2d3bb'); ctx.fillStyle=g; rr(cx-110,top,220,gy+60-top,30); ctx.fill(); ctx.strokeStyle='rgba(160,130,100,.5)'; ctx.lineWidth=3; ctx.stroke();
        for(let i=0;i<5;i++){ ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(cx-60+i*30,top+20+Math.sin(i)*10,10,30+i*6,0,0,TAU); ctx.fill(); }
        ctx.strokeStyle='#5d554b'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(cx,top); ctx.lineTo(cx,top-40); ctx.stroke();
        const lit=B.phase==='ending'||B.phase==='name'; const fs=lit?1+Math.min(1,B.t/2)*3:(B.phase==='rings'?0.35:0.25), fl=1+Math.sin(T*13)*0.15;
        if(lit){ const gg=ctx.createRadialGradient(cx,top-60,5,cx,top-60,300*fs); gg.addColorStop(0,'rgba(255,200,110,.6)'); gg.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(cx,top-60,300*fs,0,TAU); ctx.fill(); }
        ctx.fillStyle='#ffb74d'; ctx.beginPath(); ctx.ellipse(cx,top-52*fs,9*fs*fl,18*fs*fl,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff1b8'; ctx.beginPath(); ctx.ellipse(cx,top-46*fs,4*fs,8*fs,0,0,TAU); ctx.fill();
        if(B.lump){ ctx.fillStyle='#f3e6d4'; ctx.beginPath(); ctx.arc(cx+22,top-30,26,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.stroke(); ctx.strokeStyle='rgba(255,200,90,'+(0.4+0.5*PULSE)+')'; ctx.setLineDash([5,6]); ctx.beginPath(); ctx.arc(cx+22,top-30,36,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
        if(B.phase==='rings') eyes(cx,top+300,120,'sleep',0,0,false); else if(sh<0.6) eyes(cx,top+Math.min(300,(gy-top)*0.4),120,B.phase==='ending'?'happy':bossHurtFace()?'squeeze':'worried',0,0,false);
        for(const o of rings){ if(!o.alive) continue; ctx.save(); ctx.translate(o.x,o.y); const c=COMPS[o.need]; ctx.fillStyle=o.col; rr(-o.w/2,-o.h/2,o.w,o.h,30); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=4; ctx.stroke();
          ctx.fillStyle=c.in; ctx.globalAlpha=0.85; for(let i=-2;i<=2;i++){ if(!i) continue; ctx.beginPath(); ctx.arc(i*60,0,13,0,TAU); ctx.fill(); } ctx.globalAlpha=1; if(typeof drawEmblem==='function') drawEmblem(o.need,0,0,30); /* 이 겹을 깰 수 있는 친구의 표식 */
          if(o.flash>0){ ctx.strokeStyle='rgba(255,255,255,'+o.flash+')'; ctx.lineWidth=8; rr(-o.w/2-6,-o.h/2-6,o.w+12,o.h+12,34); ctx.stroke(); o.flash-=0.04; }
          ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; for(const l of o.cr){ ctx.beginPath(); ctx.moveTo(l[0][0],l[0][1]); for(let i=1;i<l.length;i++) ctx.lineTo(l[i][0],l[i][1]); ctx.stroke(); } ctx.restore(); }
        if(B.shard){ ctx.fillStyle='#fbefd9'; ctx.save(); ctx.translate(B.shard.x,B.shard.y); ctx.rotate(T*12); ctx.beginPath(); ctx.moveTo(-10,-6); ctx.lineTo(12,-4); ctx.lineTo(4,10); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.restore(); }};
    // 조준 예측과 약점 표시가 쓰는 판정(onHit와 같은 조건: 힘, 부딪는 방향, 토르는 돌진): 맞는 친구일 때만 열린다(반짝이와 무지개는 터뜨려서 깬다)
    for(const o of rings) o.can=(J,h,b,pw)=>{ if(COMPID!==o.need) return 'guard'; if(o.need==='sparkle'||o.need==='rainbow') return 'bounce'; const vn=b.vx*h.nx+b.vy*h.ny; return (o.need!=='torr'||b.dash)&&(pw==null||pw>230)&&vn<-40?'ok':'weak'; };
    for(const o of rings){ o.onHit=(b,h,pw)=>{ const vn=b.vx*h.nx+b.vy*h.ny; const ok=COMPID===o.need&&o.need!=='sparkle'&&o.need!=='rainbow'&&pw>230&&vn<-40&&(o.need!=='torr'||b.dash);
        if(ok){ o.hp--; addCrack(o,b.x-h.nx*b.r,b.y-h.ny*b.r); solid(b,h,0.6); b.vy=Math.min(b.vy,-480); bossHit(B,b.x,b.y,o.hp<=0); if(o.hp<=0) ringBreak(B,o); }
        else { nope(b,h); o.flash=1; } return 'done'; };
      o.onBurst=(dist)=>{ if((o.need==='sparkle'&&COMPID==='sparkle')||(o.need==='rainbow'&&COMPID==='rainbow')){ o.hp-=o.need==='rainbow'?2:1; addCrack(o,o.x+rnd(-80,80),o.y); bossHit(B,o.x,o.y,o.hp<=0); if(o.hp<=0) ringBreak(B,o); } else o.flash=1; }; }
    B.lump=true; MECH.boss=B; at(500,()=>story('tip')); }});
function ringBreak(B,o){ o.alive=false; shardsRect(o,o.x,o.y,0,-200); confetti(16); sndCrack(2,1.1); sndTinkle(); }
// 마지막 입력: 스스로 껍질을 터뜨리면 튄 조각이 이름이 든 마지막 왁스 덩이에 가 닿는다
function finaleBurst(){ const B=MECH.boss; if(!B||B.phase!=='wait') return false; B.phase='shard';
  // 마지막 입력과 엔딩 사이에 앱을 닫아도 도장과 엔딩이 같은 저장에 남도록 한다.
  PROG.ended=true; recordBossWin(); B.shard={x0:ball.x,y0:ball.y,x:ball.x,y:ball.y,t:0}; return true; }
function finaleName(B){ B.lump=false; B.phase='name'; B.t=0; const cx=B.cx, y=gY(cx)-1010;
  bursts.push({x:cx,y,t:0,r:200,ring:true,gold:true}); sparkle(cx,y,40); sndCrack(1,1); stop(0.25); shake=Math.max(shake,14); vib([30,40,30,40,120]);
  // 이름의 노래: 처음 듣는데도 한 번도 잊은 적이 없는 노래
  if(AC){ if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.3); playSting('sting_name'); ensureS('bgm_ending'); }
  B.nameT=0; }

// ════════ 3-4의 갇힘과 구출: 동료가 되어 왁뿌볼을 가둔 껍질을 세 번 부순다 ════════
function captureHero(x){ if(state!=='shell'&&state!=='flesh') return; const keep=curSize(), prev=COMPID, hx=x+60;
  if(state==='flesh') toShell(hx,keep); ball.x=hx; ball.vx=0; ball.vy=0; story('caught'); shake=Math.max(shake,14); sndCrack(2,1); vib([40,30,60]); if(press){ press=null; pressStop(); }
  const cage=addWax({type:'thick',x:hx,w:200,h:200,hp:3,thr:280,friend:0,loot:0,col:'#efe4d4',hero:true}); cage.y=gY(hx)-cage.h/2;
  // 갇힘 연출 중에는 그림만 보인다. 동료가 오기 전에는 어떤 공격도 우리를 부수지 못한다.
  waxes.splice(waxes.indexOf(cage),1);
  const helper=PROG.comps.includes('torr')?'torr':(PROG.comps.includes('sparkle')?'sparkle':'wakppu');
  const C=MECH.captured={cage,keep,prev,x:hx,t:0,ph:'caught',helper};
  cage.onBreak=()=>{ if(MECH.captured===C){ C.ph='freed'; C.t=0; } }; }
Object.assign(I18N.ko,{rescueBack:'← 친구를 가둔 왁스를 깨 줘!'});
Object.assign(I18N.en,{rescueBack:'← Break the wax to free your friend!'});
function stepCapture(dt){ const C=MECH.captured;
  // 부활이 끝나기 전에 동료 전환으로 껍질을 만들면 사망 처리와 제한 시간 초기화가 끊긴다.
  if(!C||state==='respawn') return; C.t+=dt;
  if(C.ph==='caught'){ C.cage.y=gY(C.x)-C.cage.h/2; if(state==='shell'){ ball.x=C.x; ball.y=C.cage.y; ball.vx=ball.vy=0; } if(C.t>1.8){
    // 동료가 도착한 프레임에 갇힌 주인공의 남은 탄이나 파편이 우리를 부수지 않게 한다.
    SHOTS.length=0; for(const s of shards) s.chain=0;
    C.ph='rescue'; waxes.push(C.cage); story('rescue'); setComp(C.helper,true); toShell(C.x-650,10); ball.vx=240; } }
  else if(C.ph==='rescue'&&(state==='shell'||state==='flesh')){
    // 우리를 뛰어넘어도 다음 샘이 체크포인트가 되기 전에 구출 목표로 돌려보낸다.
    const b=state==='shell'?ball:drops[0];
    if(b&&b.x>C.x+220&&!C.warned){ C.warned=true; bubble(tr('rescueBack'),2.4); }
    if(b&&b.x<C.x+140) C.warned=false;
    if(b&&b.x>C.x+520&&b.vx>=0){
      b.vx=-Math.max(620,Math.abs(b.vx)*0.75); b.vy=Math.min(b.vy,-180);
      sparkle(b.x,b.y,8); sndBoing(0.6); vib(10);
    }
  }
  else if(C.ph==='freed'&&C.t>0.4){ MECH.captured=null; story('freed'); setComp(C.prev,true); toShell(C.x,C.keep); ball.vy=-320; } }

// ════════ 엔딩: 불을 살리고, 큰 초가 집집의 작은 등불로 나뉘고, 잔치가 열린다 ════════
const ENDING=L2(['Chorong. The name it had forgotten had been carried all the way here in the candle wax.','The friends sang the name, and then the whole land sang it. The empty bar of the song was finally filled.','Granny Candle-Stub came and passed her little flame to the Great Candle\'s wick.','After a long while, the Great Candle split itself into many little candles.','Every Mallang carried one home. That night, a light came on in every house.','The land was brighter and warmer than it had ever been with one big fire.','At the party, Chorong\'s new shell had a crack again. Through it, the light inside glowed like a lantern.'],
  ['초롱. 잊어버렸던 그 이름이 촛농에 묻어 여기까지 실려 와 있었던 것입니다.','친구들이 그 이름을 따라 불렀고, 온 나라의 말랑이가 따라 불렀습니다. 비어 있던 노래의 한 마디가 채워졌습니다.','몽당초 할멈이 다가와 제 작은 불을 큰 초의 심지에 옮겨 주었습니다.','큰 초는 오래 생각한 끝에 스스로 수많은 작은 초로 나뉘었습니다.','말랑이들은 작은 초를 하나씩 안고 집으로 돌아갔고, 그날 밤 집집마다 불이 켜졌습니다.','큰 불 하나가 있던 때보다 나라는 더 밝고 따뜻했습니다.','잔치에서 다시 입은 초롱의 껍질에는 이번에도 금이 하나 가 있었고, 그 틈으로 속의 빛이 등불처럼 새어 나왔습니다.']);
function startEnding(B){ B.phase='ending'; B.t=0; PROG.ended=true; saveProg(); if(press){ press=null; pressStop(); } uiEl.hidden=true; rescueEl.hidden=true;
  const lines=ENDING[LANG]||ENDING.en; capQ=[]; capQ.push(...lines); clearTimeout(capTimer); capEl.textContent=capQ.shift(); capEl.style.opacity=1; capTimer=setTimeout(capNext,5200);
  playSting('bgm_ending',true); if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.5); say('wow',true);
  const E=MECH.ending={t:0,cands:[],lights:[],done:false};
  E.step=dt=>{ E.t+=dt; if(E.t>12&&!E.split){ E.split=true; for(let i=0;i<70;i++){ const a=rnd(Math.PI*1.05,Math.PI*1.95); E.cands.push({x:B.cx+rnd(-80,80),y:gY(B.cx)-rnd(200,900),vx:Math.cos(a)*rnd(200,600)*(Math.random()<0.5?-1:1),vy:Math.sin(a)*rnd(300,700),t:0}); } shake=Math.max(shake,10); sndTinkle(); confetti(80); }
    for(const c of E.cands){ c.t+=dt; c.vy+=500*dt; c.x+=c.vx*dt; c.y+=c.vy*dt; const gy=gY(clamp(c.x,0,LEN)); if(c.y>gy-14){ c.y=gy-14; c.vx*=0.7; c.vy=0; } }
    if(E.t>20&&E.lights.length<40&&Math.random()<dt*8) E.lights.push({x:rnd(-1,1),y:rnd(0.25,0.55),t:0});
    for(const l of E.lights) l.t+=dt;
    if(E.t>34&&!E.done){ E.done=true; showEndCard(); } };
  E.draw=()=>{ for(const c of E.cands){ ctx.save(); ctx.translate(c.x,c.y); ctx.fillStyle='#f6ead6'; rr(-6,-14,12,16,3); ctx.fill(); const fl=1+Math.sin(T*12+c.x)*0.15; ctx.fillStyle='#ffb74d'; ctx.beginPath(); ctx.ellipse(0,-20,3.5*fl,6*fl,0,0,TAU); ctx.fill(); ctx.restore(); } };
  E.screen=()=>{ const k=clamp((E.t-18)/4,0,1); if(k<=0) return; ctx.fillStyle='rgba(40,28,60,'+(0.35*k)+')'; ctx.fillRect(0,0,W,H);
    for(const l of E.lights){ const x=W/2+l.x*W*0.48, y=H*l.y+Math.sin(l.t*2+l.x*9)*3, a=Math.min(1,l.t*2); const g=ctx.createRadialGradient(x,y,1,x,y,26); g.addColorStop(0,'rgba(255,200,110,'+(0.9*a)+')'); g.addColorStop(1,'rgba(255,200,110,0)'); ctx.fillStyle=g; ctx.fillRect(x-26,y-26,52,52); ctx.fillStyle='rgba(255,236,190,'+a+')'; ctx.beginPath(); ctx.arc(x,y,2.4,0,TAU); ctx.fill(); } };
  MECH.finale={step:E.step,draw:E.draw}; }
function endFocus(){ const B=MECH.boss; const t=MECH.ending.t; return {x:B.cx,y:gY(B.cx)-lerp(700,420,clamp((t-14)/6,0,1)),vx:0,vy:0}; }
function showEndCard(){ capQ=[]; capNext(true); const el=document.getElementById('endcard'); el.hidden=false; document.getElementById('endT').textContent=tr('theEnd'); document.getElementById('endS').textContent=tr('thanks'); }

// ════════ 진행, 결과, 다음 스테이지 ════════
loadBest=function(){ const id=LV?LV.id:'s11', s=PROG.st[id]||{}; return {v:s.b||0,t:s.t||0}; };
saveBest=function(got,sec){ const id=LV.id, o=loadBest(); const now=o.v|(got[0]?1:0)|(got[1]?2:0)|(got[2]?4:0), best=!o.t||sec<o.t; PROG.st[id]={b:now,t:best?sec:o.t}; saveProg(); showBest(); return {newBits:now&~o.v,best:best&&!!o.t,first:!o.v}; };
showBest=function(){ let n=0,tot=0; for(const w of ORDER) for(const id of w){ if(id[0]==='b') continue; tot+=3; n+=nStamps(stBits(id)); } const e=document.getElementById('best11'); if(e) e.textContent=n+'/'+tot; };
function worldStamps(w){ let n=0; for(const id of ORDER[w-1]) if(id[0]!=='b') n+=nStamps(stBits(id)); return n; }
function unlocked(id){ if(UNLOCK_ALL) return true; const w=worldOf(id), i=ORDER[w-1].indexOf(id);
  if(w>1&&!(stBits(ORDER[w-2][4])&1)) return false;
  if(i===0) return true; if(i===4) return !!(stBits(ORDER[w-1][3])&1);   // 보스는 그 월드의 마지막 판을 깨면 바로 열린다(도장 개수로 막지 않는다)
  return !!(stBits(ORDER[w-1][i-1])&1); }
buildRoute=function(){ const w=LV.world||1, ids=ORDER[w-1]; let h='';
  ids.forEach((id,i)=>{ const done=!!(stBits(id)&1), cur=id===LV.id, nx=!done&&unlocked(id); if(i) h+='<div class="ln'+(done?' done':'')+'"></div>'; h+='<div class="nd'+(done||cur?' done':nx?' next':'')+(i===4?' boss':'')+'">'+(i===4?'<svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 18l2-10 4 5 2-8 2 8 4-5 2 10z" fill="'+(done?'#e0860f':'#c9b9a2')+'"/></svg>':w+'-'+(i+1))+'</div>'; });
  const need=Math.max(0,7-worldStamps(w)); h+='<small>'+(LV.boss?nm(BOSSNAME[LV.id]):tr('stamps')+' '+worldStamps(w)+'/12')+'</small>'; document.getElementById('route').innerHTML=h; };
{ // 결과 화면의 버튼: 다음, 다시 하기, 지도
  const bt=document.getElementById('rbtns'); const nx=document.createElement('button'); nx.className='main'; nx.id='bNext'; nx.innerHTML='<i class="nx"></i><span data-t="next">Next</span>'; bt.insertBefore(nx,bt.firstChild);
  document.getElementById('bAgain').classList.remove('main');
  nx.onclick=()=>{ const n=nextOf(LV.id); if(LV.id==='b5') { openMap(); return; } if(n&&unlocked(n)) startLevel(n); else openMap(); };
  document.getElementById('bAgain').onclick=()=>startLevel(LV.id);
  const tt=document.getElementById('bToTitle'); tt.querySelector('span').dataset.t='map'; tt.onclick=()=>openMap(); }
const _showResult=showResult;
showResult=function(got,sec){ _showResult(got,sec);
  const lab=LV.boss?[nm(BOSSNAME[LV.id]),tr('noFall'),tr('fast')]:null;
  document.querySelector('#st0 b').textContent=lab?lab[0]:tr('goal');
  if(lab){ document.getElementById('st1l').textContent=lab[1]; document.getElementById('st2l').textContent=lab[2]; }
  document.querySelector('#rleft .rname, .rname').textContent=LV.boss?tr('bossT')+' · '+nm(LV.name):stageTitle(LV.id);
  const n=nextOf(LV.id), nb=document.getElementById('bNext'); nb.style.display=(LV.id==='b5'||!n||!unlocked(n))?'none':''; };
const _clearStage=clearStage;
clearStage=function(){
  if(LV.id==='b5') return;
  if(LV.boss){
    recordBossWin();
    stage.maxSize=stage.bossWin.got[1]?20:1;
    stage.hidden=stage.bossWin.got[2]?3:0;
  }
  _clearStage();
};

// ════════ 스테이지 불러오기에 기믹 붙이기 ════════
const _loadLevel=loadLevel;
loadLevel=function(id){ resetMech(); const L=LEVELS[id]; TH=THEMES[L.world||1]||THEMES[1]; if(!L.lift) L.lift=[0,0];
  if(LV&&LV.music!==L.music&&bgm) stopBgm();
  _loadLevel(id); MECH.pitY=L.pitY||1600;
  if(L.boss) LV.tap=null;
  if(id!=='s11'&&(id!=='play'&&id!=='tut')){ setComp(PROG.sel&&PROG.comps.includes(PROG.sel)?PROG.sel:'wakppu'); toShell(L.start,1); stage.wore=true; } else setComp('wakppu');
  stage.noFall=true; story('start'); if(AC){ startBgm(); if(id==='b5') ensureS('sting_name'); } };
bgmKey=function(){ let n=''; try{ n=new URLSearchParams(location.search).get('bgm')||''; }catch(_){ } if(n&&MANI&&MANI.sounds['bgm_w'+n]) return 'bgm_w'+n; return (LV&&LV.music)?LV.music:'bgm_w1'; };

// 터뜨리기: 동료와 기믹을 반영한 판으로 바꾼다
const _burstShell=burstShell;
burstShell=function(byHit,ix,iy){ if(!byHit&&finaleBurst()){ /* 마지막 입력 */ }
  if(!byHit&&MECH.boss){ const R=(150+ball.size*4)*SKIN.burst; for(const o of waxes){ if(!o.alive||!o.onBurst) continue; const dd=Math.hypot(o.x-ball.x,o.y-ball.y); if(dd<R+Math.max(o.w||0,o.h||0)/2) o.onBurst(dd); } }
  _burstShell(byHit,ix,iy); };
// 다시 시작에 기믹 반영: 쫓기는 구간의 기록 지점과 크기 유지
const _respawnFlag=()=>{};

// ════════ 월드 지도 ════════
(function(){ const css=document.createElement('style'); css.textContent=`
#map{position:fixed;inset:0;background:linear-gradient(#fbf6ee,#f1e8da);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.2vh;z-index:5}
#map[hidden]{display:none}
#map .mtop{position:absolute;top:calc(10px + env(safe-area-inset-top));left:0;right:0;display:flex;justify-content:center;gap:10px}
#map .wt{width:46px;height:46px;border-radius:50%;border:3px solid #eadbc4;background:#fffaf0;font:900 18px/1 system-ui;color:#8a7a68;box-shadow:0 4px 0 rgba(150,120,90,.18);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;position:relative}
#map .wt.on{background:linear-gradient(#ffe39a,#f6c95a);border-color:#e2b34c;color:#5d4a2a;transform:scale(1.12)}
#map .wt.lk{opacity:.45}
#map .wname{font:900 clamp(24px,6vh,40px)/1 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#fff8ea;text-shadow:0 -3px 0 #e9862f,0 3px 0 #e9862f,3px 0 0 #e9862f,-3px 0 0 #e9862f,2px 2px 0 #e9862f,-2px 2px 0 #e9862f,2px -2px 0 #e9862f,-2px -2px 0 #e9862f,0 7px 0 #c4672a;margin-top:5vh}
#map .path{display:flex;align-items:center;gap:0}
#map .nd2{width:clamp(66px,17vh,92px);height:clamp(66px,17vh,92px);border-radius:50%;border:4px solid #fffaf0;box-shadow:0 6px 0 rgba(150,120,90,.25),0 10px 20px rgba(120,100,80,.15);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;padding:0;font:900 clamp(17px,4.2vh,24px)/1 system-ui;color:#5d554b;position:relative}
#map .nd2 .st{display:flex;gap:2px}#map .nd2 .st i{width:9px;height:9px;border-radius:50%;background:rgba(120,100,80,.2)}#map .nd2 .st i.on{background:#e8705f;box-shadow:0 0 0 1.5px #fff}
#map .nd2.lk{filter:grayscale(.8);opacity:.55}#map .nd2.cur{animation:tpulse .952s ease-in-out infinite}
#map .nd2.boss{width:clamp(80px,21vh,112px);height:clamp(80px,21vh,112px)}
#map .ln2{width:clamp(14px,4vw,40px);height:8px;background:repeating-linear-gradient(90deg,#d9c7ad 0 8px,transparent 8px 14px)}
#map .comps{display:flex;gap:10px;align-items:center;background:rgba(255,250,240,.9);border:2px solid #eadbc4;border-radius:999px;padding:6px 10px}
#map .cp{width:42px;height:42px;border-radius:50%;border:3px solid #fffaf0;box-shadow:0 3px 0 rgba(150,120,90,.2);cursor:pointer;padding:0;position:relative}
#map .cp.on{outline:3px solid #f5a524;outline-offset:2px}
#map .cp::after{content:"";position:absolute;left:9px;top:8px;width:12px;height:6px;border-radius:50%;background:rgba(255,255,255,.7);transform:rotate(-25deg)}
#map .cpn{font:800 12px/1.2 system-ui;color:#7a6e60;min-width:110px;text-align:left}
#map .back{position:absolute;left:calc(16px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));width:46px;height:46px;border-radius:50%;border:3px solid #eadbc4;background:#fffaf0;box-shadow:0 4px 0 rgba(150,120,90,.18);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
#map .lock{position:absolute;right:-4px;top:-4px;width:24px;height:24px;border-radius:50%;background:#fffaf0;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 0 rgba(0,0,0,.1)}
#map .hint{font:700 12px/1.3 system-ui;color:#9a8f80;min-height:16px}
#endcard{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(40,28,60,.55);z-index:6}
#endcard[hidden]{display:none}
#endcard h1{margin:0;font:900 clamp(40px,12vh,90px)/1 system-ui;color:#fff3d6;text-shadow:0 0 30px rgba(255,190,100,.8)}
#endcard p{margin:0;font:700 15px/1.4 system-ui;color:#ffe7c2}
#endcard small{font:800 11px/1 system-ui;letter-spacing:.3em;color:rgba(255,231,194,.6)}
.rbtns .nx,#rbtns .nx{display:inline-block;width:0;height:0;border-left:11px solid #5d554b;border-top:7px solid transparent;border-bottom:7px solid transparent;margin-right:2px}
`; document.head.appendChild(css);
  const m=document.createElement('div'); m.id='map'; m.hidden=true; m.innerHTML='<button class="back" id="mBack" aria-label="Back"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M15 5l-7 7 7 7" fill="none" stroke="#5d554b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="mtop" id="mTop"></div><div class="wname" id="mName"></div><div class="path" id="mPath"></div><div class="hint" id="mHint"></div><div class="comps" id="mComps"></div>';
  document.body.appendChild(m);
  const e=document.createElement('div'); e.id='endcard'; e.hidden=true; e.innerHTML='<h1 id="endT">The End</h1><p id="endS"></p><small>HERSOFT</small><div class="card" style="padding:12px;margin-top:10px;background:transparent;border:0;box-shadow:none"><button class="main" id="endMap"><span data-t="map">Map</span></button></div>';
  document.body.appendChild(e); document.getElementById('endMap').onclick=()=>{ e.hidden=true; openMap(5); };
  document.getElementById('mBack').onclick=()=>{ m.hidden=true; toTitle(); };
})();
let MAPW=1;
const WCOL=[null,['#fbe3c4','#f6c995'],['#dcebc9','#b6d39b'],['#d9e4f6','#a9c1e8'],['#f8dbe5','#efb2c8'],['#e6defa','#c7b6ef']];
function openMap(w){ clearRunNote(); hideResult(); titleOn=true; uiEl.hidden=true; rescueEl.hidden=true; titleEl.hidden=true; paused=false; pauseEl.hidden=true; capQ=[]; capNext(); stopSting(); setTimeout(mixBgm,0);
  if(!w){ w=1; for(let k=1;k<=5;k++) if(unlocked(ORDER[k-1][0])) w=k; }
  MAPW=w; renderMap(); document.getElementById('map').hidden=false; }
function renderMap(){ const w=MAPW; let h='';
  for(let k=1;k<=5;k++){ const lk=!unlocked(ORDER[k-1][0]); h+='<button class="wt'+(k===w?' on':'')+(lk?' lk':'')+'" data-w="'+k+'">'+k+'</button>'; }
  document.getElementById('mTop').innerHTML=h; document.getElementById('mName').textContent=tr('w'+w);
  let p=''; let cur=null; ORDER[w-1].forEach((id,i)=>{ const b=stBits(id), lk=!unlocked(id), boss=i===4; if(!lk&&!(b&1)&&!cur) cur=id;
    if(i) p+='<div class="ln2"></div>';
    const c=WCOL[w]; p+='<button class="nd2'+(boss?' boss':'')+(lk?' lk':'')+(id===cur?' cur':'')+'" data-id="'+id+'" style="background:radial-gradient(circle at 35% 30%,#fffdf7,'+c[0]+' 55%,'+c[1]+')">'
      +(boss?'<svg width="34" height="34" viewBox="0 0 24 24"><path d="M4 18l2-10 4 5 2-8 2 8 4-5 2 10z" fill="'+((b&1)?'#e0860f':'#8a7a68')+'"/></svg>':'<span>'+w+'-'+(i+1)+'</span>')
      +(boss?'':'<div class="st">'+[0,1,2].map(j=>'<i class="'+(b>>j&1?'on':'')+'"></i>').join('')+'</div>')
      +(lk?'<span class="lock"><svg width="14" height="14" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2" fill="#8a7a68"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#8a7a68" stroke-width="2.4"/></svg></span>':'')+'</button>'; });
  document.getElementById('mPath').innerHTML=p;
  const need=Math.max(0,7-worldStamps(w)); document.getElementById('mHint').textContent='';
  let cp=''; for(const id of COMP_ORDER){ if(!PROG.comps.includes(id)&&!UNLOCK_ALL) continue; const c=COMPS[id]; cp+='<button class="cp'+(PROG.sel===id?' on':'')+'" data-c="'+id+'" style="background:radial-gradient(circle at 35% 30%,'+c.g[0]+','+c.g[1]+' 60%,'+c.g[2]+')" aria-label="'+nm(c.name)+'"></button>'; }
  const sc=COMPS[PROG.sel]||COMPS.wakppu; cp+='<div class="cpn"><b>'+nm(sc.name)+'</b><br>'+nm(sc.desc)+'</div>';
  const cbox=document.getElementById('mComps'); cbox.innerHTML=cp; cbox.style.display=(PROG.comps.length>1||UNLOCK_ALL)?'':'none';
  for(const b of document.querySelectorAll('#mTop .wt')) b.onclick=()=>{ const k=+b.dataset.w; if(!b.classList.contains('lk')){ MAPW=k; renderMap(); } };
  for(const b of document.querySelectorAll('#mPath .nd2')) b.onclick=()=>{ const id=b.dataset.id; if(!unlocked(id)){ sndTock(1); b.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:240}); return; } document.getElementById('map').hidden=true; startLevel(id); };
  for(const b of document.querySelectorAll('#mComps .cp')) b.onclick=()=>{ PROG.sel=b.dataset.c; saveProg(); renderMap(); if(AC){ const q=qt(); bell(4,q,0.14); } }; }

// 처음 화면의 시작: 처음이면 1-1 바로, 아니면 지도
document.getElementById('bS11').onclick=()=>{ audioInit(); const any=Object.keys(PROG.st).length>0; if(!any) startLevel('s11'); else openMap(); };
const _toTitle=toTitle; toTitle=function(){ document.getElementById('map').hidden=true; document.getElementById('endcard').hidden=true; _toTitle(); };
{ const h=document.getElementById('bHome'); h.onclick=()=>{ setPause(false); openMap(LV&&LV.world); }; }

// ════════ 시작 ════════
loadLevel('s11'); applyLang(); showBest(); requestAnimationFrame(()=>fitCard('tcard'));
// step은 뒤에서 아이템과 링 등의 처리를 덧붙이므로 QA도 매번 실제 게임 루프의 함수를 읽는다.
Object.defineProperties(window.__g,Object.getOwnPropertyDescriptors({get step(){return step;},burstShell:(a,b,c)=>burstShell(a,b,c),MECH,LEVELS,ORDER,PROG,setComp,get COMPID(){return COMPID;},openMap,startLevel:id=>startLevel(id),unlocked,captureHero,finaleBurst,get rocks(){return rocks;}}));

// ════════ 보스 체력 표시: 가운데 위, 이름과 남은 겹 ════════
function bossLeft(){ const B=MECH.boss; if(!B) return [0,1];
  if(LV.id==='b1') return [Math.max(0,6-(B.layer*2+B.hits)),6]; if(LV.id==='b2') return [B.core,3]; if(LV.id==='b3') return [B.knots,3]; if(LV.id==='b4') return [B.hp,3];
  if(LV.id==='b5'){ const n=B.rings.reduce((a,o)=>a+(o.alive?Math.max(0,o.hp):0),0); return [n+(B.lump?1:0),6]; } return [0,1]; }
function drawBossHUD(u,Tp){ const [l,mx]=bossLeft(); const tw=clamp(W*0.32,180,340*u), tx=W/2-tw/2, ty=Tp+12*u, th=14*u;
  otext(nm(BOSSNAME[LV.id]),W/2,ty-1*u,13*u,'#7a5a3a','center');
  panel(tx,ty+8*u,tw,th); const k=l/mx; ctx.fillStyle=k>0.34?'#f08a5c':'#e8605a'; rr(tx+2,ty+8*u+2,Math.max(0,(tw-4)*k),th-4,(th-4)/2); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=1.5; for(let i=1;i<mx;i++){ const x=tx+tw*i/mx; ctx.beginPath(); ctx.moveTo(x,ty+8*u+3); ctx.lineTo(x,ty+8*u+th-3); ctx.stroke(); } }

// ════════ HERSOFT 로고: GlobeRun과 같은 시작 화면 ════════
// 1. 소리 켜기 (한 번 누르면 소리가 풀린다)  2. 검은 화면에 HERSOFT PRESENTS와 종소리  3. 처음 화면
(function(){ const css=document.createElement('style'); css.textContent=`
#hsIntro{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:#000;cursor:pointer;transition:opacity .7s ease}
#hsIntro.out{opacity:0;pointer-events:none}
#hsIntro .gate{position:absolute;text-align:center;color:#e2e8f0}
#hsIntro .gate svg{width:34px;height:34px;opacity:.85;animation:hsBlink 1.6s ease-in-out infinite}
#hsIntro .gate b{display:block;margin-top:8px;font:900 15px/1 'Black Han Sans','Arial Black',system-ui,sans-serif;letter-spacing:.4em;padding-left:.4em}
#hsIntro .gate small{display:block;margin-top:6px;font:700 10px/1 system-ui,sans-serif;letter-spacing:.15em;color:#94a3b8}
#hsIntro .ident{position:absolute;text-align:center;display:none}
#hsIntro.id .gate{display:none}#hsIntro.id .ident{display:block;animation:hsIdent 2.6s ease both}
#hsIntro .brand{font:900 clamp(11px,1.6vw,15px)/1 'Black Han Sans','Arial Black',system-ui,sans-serif;letter-spacing:.7em;padding-left:.7em;background:linear-gradient(90deg,#64748b,#f8fafc 45%,#fde68a 50%,#f8fafc 55%,#64748b);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hsSheen 2.4s ease-in-out both}
#hsIntro .presents{margin-top:5px;font:800 7px/1 system-ui,sans-serif;letter-spacing:.7em;padding-left:.7em;color:#94a3b8}
#hsIntro .copy{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;font:700 10px/1 system-ui,sans-serif;color:rgba(226,232,240,.6);letter-spacing:.08em}
@keyframes hsIdent{0%{opacity:0;transform:scale(.96)}20%{opacity:1}78%{opacity:1}100%{opacity:0;transform:scale(1.02)}}
@keyframes hsSheen{from{background-position:100% 0}to{background-position:0 0}}
@keyframes hsBlink{50%{opacity:.25}}`; document.head.appendChild(css);
  let skip=false; try{ const q=new URLSearchParams(location.search); skip=q.has('notitle')||q.has('unlock')||!!location.hash||!!window.__qaSkipTitle; }catch(_){ }
  if(skip) return;
  const el=document.createElement('div'); el.id='hsIntro';
  el.innerHTML='<div class="gate"><svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="#e2e8f0"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/></svg><b>TAP TO START</b><small>소리를 켜고 즐기세요 · Sound on</small></div>'
    +'<div class="ident"><div class="brand">HERSOFT</div><div class="presents">PRESENTS</div></div><div class="copy">© '+new Date().getFullYear()+' HERSOFT</div>';
  document.body.appendChild(el);
  let stage=0, t1=0, done=false;
  const finish=()=>{ if(done) return; done=true; el.classList.add('out'); setTimeout(()=>el.remove(),750); if(AC) setTimeout(mixBgm,0); };
  // 순서: HERSOFT 로고가 저절로 나왔다 사라지고, 타이틀의 TAP TO START를 눌러 시작한다 (소리는 그 첫 탭에서 켜진다)
  stage=1; t1=performance.now(); el.classList.add('id'); setTimeout(()=>{ if(stage===1) finish(); },2700);
  el.addEventListener('click',e=>{ e.stopPropagation(); if(performance.now()-t1>600) finish(); });
  // 종소리: 빠르게 오르는 벨 아르페지오가 반짝이는 화음으로 피어나 울린다 (GlobeRun과 같은 소리)
  function hsChime(){ if(!AC||!sndOn) return; const ctx=AC, t0=ctx.currentTime+0.02;
    const len=Math.floor(ctx.sampleRate*3.4), buf=ctx.createBuffer(2,len,ctx.sampleRate); for(let ch=0;ch<2;ch++){ const d=buf.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6); }
    const verb=ctx.createConvolver(); verb.buffer=buf; const wet=ctx.createGain(); wet.gain.value=0.55; verb.connect(wet).connect(sfx);
    const out=ctx.createGain(); out.gain.value=0.9; out.connect(sfx); out.connect(verb);
    const bellF=(f,at,dur,amp)=>{ const car=ctx.createOscillator(), mod=ctx.createOscillator(), mg=ctx.createGain(), g=ctx.createGain(); car.type='sine'; mod.type='sine'; car.frequency.value=f; mod.frequency.value=f*3.5;
      mg.gain.setValueAtTime(f*1.6,at); mg.gain.exponentialRampToValueAtTime(f*0.05,at+dur*0.6); mod.connect(mg).connect(car.frequency);
      g.gain.setValueAtTime(0.0001,at); g.gain.linearRampToValueAtTime(amp,at+0.006); g.gain.exponentialRampToValueAtTime(0.0005,at+dur); car.connect(g).connect(out); car.start(at); mod.start(at); car.stop(at+dur+0.05); mod.stop(at+dur+0.05); };
    [659.25,830.61,987.77,1318.51,1661.22].forEach((f,i)=>bellF(f,t0+i*0.075,1.6,0.11-i*0.008));
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.Q.value=0.7; lp.frequency.setValueAtTime(500,t0+0.35); lp.frequency.exponentialRampToValueAtTime(3800,t0+1.2); lp.frequency.exponentialRampToValueAtTime(1200,t0+2.8);
    const pg=ctx.createGain(); pg.gain.setValueAtTime(0.0001,t0+0.32); pg.gain.linearRampToValueAtTime(0.07,t0+0.6); pg.gain.setValueAtTime(0.07,t0+1.5); pg.gain.exponentialRampToValueAtTime(0.0005,t0+3.0); lp.connect(pg).connect(out);
    [329.63,493.88,659.25,739.99,830.61].forEach(f=>{ [-6,6].forEach(c=>{ const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.value=f; o.detune.value=c; o.connect(lp); o.start(t0+0.3); o.stop(t0+3.05); }); });
    bellF(1975.53,t0+0.42,2.2,0.06); bellF(2637.02,t0+0.5,2.0,0.035);
    const n=ctx.createBufferSource(); n.buffer=noiseBuf; n.loop=true; const hp=ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=6000; const ng=ctx.createGain(); ng.gain.setValueAtTime(0.0001,t0+0.3); ng.gain.linearRampToValueAtTime(0.03,t0+0.55); ng.gain.exponentialRampToValueAtTime(0.0003,t0+2.2); n.connect(hp).connect(ng).connect(out); n.start(t0+0.3); n.stop(t0+2.3);
    if(titleSrc) titleSrc.g.gain.setValueAtTime(0.0001,ctx.currentTime); }
})();

// 실력 구간 채우기: 모든 판의 build 뒤에 붙인다
for(const id in LEVELS){ const L=LEVELS[id]; if(!L.M||!L.M.scenes) continue; const w=L.world||+id[1]; L.build=(function(_b){ return function(M){ _b.apply(this,arguments); for(const S of (L.M.scenes||[])) SCENES[S.k].fill(S.x0,w); }; })(L.build); }

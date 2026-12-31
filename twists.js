// ════════ 판마다 하나뿐인 장면: 그 판에서 배운 것을 비틀고, 윗길과 아랫길로 갈라진다 ════════
// 이전에는 똑같은 하늘길 장면이 여덟 판에, 출렁 발판과 무너지는 다리가 일곱 판에 되풀이되어 판의 기억이 흐려졌다.
// 이제 그 자리에 판의 주제로만 만든 장면이 온다. 장면마다 길이 둘이다.
//   윗길: 뛰어올라 발판을 이어 달린다. 빠르고 왁스가 많고, 떨어지면 아랫길로 이어진다(다시 하지 않는다)
//   아랫길: 판의 기술을 차근차근 쓰며 지나간다. 안전하고, 숨은 친구나 왁스 덩이가 있다
// stages.js보다 먼저 불러온다. 지형(tb)은 그때 쓰이고, 물건(fill)은 판이 열릴 때 놓인다.
'use strict';
const ROADS=[], SEE=[], KEYB=[], BPLAT=[];
// 통과 발판: 아래에서는 지나가고 위에서는 딛는다
function cloud(x,y,w,o){ const k=plat(x,y,w,o); k.oneway=true; if(o&&o.umb) k.umb=true; return k; }
// 윗길 표시: 이 구간을 발판 높이로 절반 넘게 지나면 윗길을 완주한 것이다
// up을 주면 고정된 높이 대신 그 자리 땅에서 잰 높이로 본다(비탈용)
function road(x0,x1,y,up){ const r={x0,x1,y,up,on:0,all:0,lx:null,done:false}; ROADS.push(r); return r; }
// 시소 발판: 한쪽에 앉으면 그쪽이 내려가고 반대쪽이 올라온다
function seesaw(x,y,w,gap){ const A=cloud(x,y,w,{col:'#bfe9d6'}), B=cloud(x+w+gap,y,w,{col:'#ffe3b0'}); SEE.push({A,B,y,off:0,v:0,x:x+w+gap/2}); }
// 건반 발판: 밟으면 음이 난다
function pianoRow(x,y,notes,w,step){ notes.forEach((n,i)=>{ const k=cloud(x+i*(w+6),y-(n%5)*step,w,{col:i%2?'#fff':'#efe6ff'}); KEYB.push({k,n,on:false,t:9}); }); }
// 박자 발판: 두 빛깔이 두 박마다 번갈아 단단해진다. 사라지기 반 박 전에 깜빡인다
function beatPlat(x,y,w,ph){ const k=cloud(x,y,w,{col:ph?'#ffb3c8':'#a9d8ff'}); BPLAT.push({k,ph,on:true}); }

// 지붕 위 굴뚝: 지붕 한가운데 서 있어서, 뛰어 넘으면 같은 지붕 위 왁스를 부수며 내려앉는다(끝에 두면 못 넘었을 때 골목에 빠진다)
function fence0(x,top){ rocks.push({x:x-18,y:top-54,w:36,h:56,fence:true}); }
const TWISTS={
  // 낮은 틈 안에는 새장이나 왁스 덩이를 두지 않는다: 속살은 깨지 못해 갇힌다
  // 1-2 낮은 틈과 터뜨리기 → 지붕 위와 처마 밑. 껍질이면 지붕을 달리고, 터뜨리면 집 안을 기어간다
  rooftops:{tb:t=>{ t.flat(250).up(264,144).to(14,144).flat(2472); }, fill:(x,w)=>{ spring(x+80); dashPad(x+130,120); const gy=gY(x+600), HS=[150,190,226,226], H=226;   // 비탈을 타고 첫 지붕으로 그대로 올라선다. 지붕이 한 칸씩 높아진다(모두 236이던 때는 첫 집 벽에 거듭 되튕겼다)
    for(let i=0;i<4;i++){ const hx=x+520+i*580, W1=420, h=HS[i]; rocks.push({x:hx,y:gy-h,w:W1,h:h-46,low:true,house:true}); waxField(hx+40,hx+W1-40,8,12);
      if(!i) for(let k=0;k<3;k++) block(hx+100+k*110,46,50,{lift:h}); else { fence0(hx+205,gy-h); block(hx+376,46,50,{lift:h}); /* 굴뚝 곁과 머리 위에는 왁스를 두지 않는다. 커진 말랑이는 반지름이 56이고 왁스를 깨지 못해 갇혔다 */ } if(i<3){ RINGS.push({x:hx+W1+80,y:gy-h-120,t:0,hit:0}); orb(hx+W1+80,h+60,26,{friend:i===1?1:0}); /* 집 사이 골목(폭 160)은 비워 둔다. 골목에 왁스가 떠 있으면 떨어진 말랑이가 그 위에 끼어 나오지 못한다 */ } }
    cage(x+2780,0,{y:gy-26,hidden:false,thr:120}); GA(x+560,x+2700,16,H+90,60,gy); orb(x+2850,H+120,30,{loot:3}); spring(x+2900,{keep:true}); road(x+1100,x+2680,gy-H+60); }},
  // 1-3 포장 길과 두꺼운 문 → 아래는 속도를 붙여 문을 뚫고, 위는 끊기지 않는 포장 다리
  highpave:{tb:t=>{ t.flat(220).down(1000,170).up(220,110).flat(80).flat(2150).down(400,60).flat(280); }, fill:(x,w)=>{ spring(x+110); dashPad(x+250,170); const k=x+1520, gy=gY(k+300), y=gy-250;
    plateRun(x+420,x+900); [0,560,1120,1680].forEach((d,i)=>{ cloud(k+d,y-(i%2)*36,400,{col:'#f1e4cd'}); if(i<3) RINGS.push({x:k+d+480,y:y-120,t:0,hit:0}); }); GA(k+40,k+2050,18,0,30,y-70);
    [430,1080,1730].forEach((d,i)=>{ plateRun(k+d-350,k+d-150); thick(k+d,70,74,2+i,{friend:1,loot:1}); }); for(const d of [250,1550]){ const o=makeFoe('grunt',k+d); o.range=0; o.keep=true; } (LV.M.noleap=LV.M.noleap||[]).push([x,x+4400]); orb(k+1900,330,30,{loot:3}); road(k,k+2080,y+20); }},
  // 2-1 끈적한 벽 → 마주 보는 두 벽을 번갈아 차며 오르는 굴뚝. 못 오르면 벽 밑의 틈으로
  chimney:{tb:t=>{ t.flat(3000); }, fill:(x,w)=>{ spring(x+110); const a=x+640, gy=gY(a), H=320; stickyWall(a,gy-H-190,180,54); stickyWall(a+330,gy-H,H-170,60);   /* 바닥 틈으로 들어가는 속살은 붙잡지 않는다 */
    cloud(a-190,gy-120,170,{col:'#d8f3e2'}); cloud(a+60,gy-215,130,{col:'#d8f3e2'});   // 몸이 커도 디딤판 둘을 딛고 오를 수 있다
    rocks.push({x:a+390,y:gy-H,w:1150,h:H-46,low:true,house:true}); waxField(a+440,a+1700,18,14); cage(a+1640,0,{y:gy-28,hidden:false,thr:120});
    GA(a+120,a+320,6,240,220,gy); spring(a+470,{y:gy-H,keep:true}); GA(a+520,a+1480,12,50,40,gy-H); for(let i=0;i<3;i++) block(a+720+i*220,52,60,{lift:H}); orb(a+1660,H-60,30,{loot:3,friend:1}); thick(a+1760,96,110,2,{friend:1,loot:1}); spring(a+1960,{keep:true}); road(a+390,a+1540,gy-H+20); }},
  // 2-2 촛농 비 → 버섯 우산. 우산 밑은 안 젖고, 우산 위는 빠르지만 비를 맞는다
  umbrellas:{tb:t=>{ t.flat(2900); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+500); for(let i=0;i<5;i++){ const ux=x+420+i*460; cloud(ux,gy-240-(i%2)*46,250,{col:['#ff9db0','#ffc46b','#8fd9c0','#a9b8ff','#ff9db0'][i],umb:true}); dripper(ux+125,470,2,(i%2)*0.5); if(i<4) dripper(ux+355,400,2,0.25+(i%2)*0.5); }
    GA(x+440,x+2500,16,330,40,gy); GL(x+420,x+2560,12,40); soldier(x+1200,{range:26}); snail(x+2100); orb(x+2650,300,30,{loot:3}); spring(x+2780); road(x+420,x+2510,gy-190); }},
  // 2-3 저울 → 시소. 가만히 앉으면 가라앉는다. 가라앉기 전에 올라오는 쪽으로 건너뛴다
  seesaws:{tb:t=>{ t.flat(3000); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+600); zone('slow',x+700,x+2300); for(let i=0;i<3;i++) seesaw(x+480+i*680,gy-270,230,110); GA(x+480,x+2380,16,350,50,gy);
    GL(x+640,x+2300,10,40); dripper(x+1100,520,2,0); snail(x+1650); waxField(x+1850,x+2150,6,14); orb(x+1500,470,30,{loot:2,friend:1}); orb(x+2650,300,30,{loot:3}); thick(x+2560,86,100,2,{friend:1}); spring(x+2850); road(x+480,x+2390,gy-120); }},
  // 3-1 구슬 비탈 → 반달 비탈 셋. 바닥에는 구슬이 고이고, 속도를 살리면 입술에서 입술로 날아 넘는다
  halfpipe:{tb:t=>{ t.flat(240); for(let i=0;i<3;i++) t.down(430,230).flat(60).up(430,230).flat(120); t.flat(320); }, fill:(x,w)=>{ spring(x+110); dashPad(x+130,120); const y=gY(x+200); for(let i=0;i<3;i++){ const a=x+240+i*1040; zone('ice',a,a+380); chute(a+30,3.4,4,40); cloud(a+350,y-70,220,{col:'#dfe8ff'}); GA(a+30,a+900,8,110,80,y); GA(a+200,a+720,6,40,-20); orb(a+460,120,28,{friend:1,loot:i}); RINGS.push({x:a+800,y:y-110,t:0,hit:0}); }
    spiky(x+240+1040+460,{range:40}); spring(x+240+3120+120); orb(x+240+3120+260,190,30,{loot:2}); road(x+300,x+240+3000,y+70); }},
  // 3-2 구슬 사태 → 구슬이 층층이 떨어지는 계단. 첫 단에서 곧게 뻗은 다리로 계단을 통째로 건너뛴다
  cascade:{tb:t=>{ t.flat(420); for(let i=0;i<4;i++) t.drop(120).flat(440); t.flat(420); }, fill:(x,w)=>{ spring(x+110); dashPad(x+200,150); const y=gY(x+300), a=x+420; chute(x+330,2.4,6,50);
    for(let i=0;i<4;i++){ const sx=a+i*560+330; cloud(a+60+i*540,y-50+i*22,370,{col:'#d6e2ff'}); if(i%2) wick(sx,-1,{range:16}); else { block(sx,52,62); orb(sx+80,130,26,{loot:i===2?1:0}); } } GA(a+60,a+2200,16,60,30,y); GL(a,a+2200,12,40);
    const e=a+2240; tower(e+120,5,56,42); orb(e+230,260,30,{loot:3,friend:1}); spring(e+430); road(a+60,a+2150,y+90); (LV.M.noleap=LV.M.noleap||[]).push([x+100,x+3080]); }},
  // 4-1 튕기는 숲 → 구름 계단. 튕길수록 높은 구름에 닿는다. 가장 높은 길 끝에 하트
  cloudsteps:{tb:t=>{ t.flat(3100); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+600); zone('bouncy',x+380,x+2560); const C=['#fff','#ffe6f1','#e9f6ff'];
    [[440,190],[760,340],[1120,480],[1520,520],[1920,520],[2320,480]].forEach(([d,h],i)=>cloud(x+d,gy-h,i<2?260:310,{col:C[i%3]})); [[1300,230],[1720,270],[2140,230]].forEach(([d,h],i)=>cloud(x+d,gy-h,190,{col:C[(i+1)%3],ay:36,per:3,ph:i*0.3}));
    GA(x+1150,x+2600,12,570,40,gy); GA(x+420,x+1150,8,260,260,gy); GL(x+420,x+2500,10,44); snail(x+1000); spiky(x+1900,{range:40}); flyer(x+1700,480); orb(x+1650,640,30,{loot:3,friend:1}); spring(x+2860); road(x+1130,x+2600,gy-400); }},
  // 4-2 발사대 → 이어달리기. 발사대가 다음 발사대로 쏘아 준다. 놓치면 통통 바닥에서 다시 튀어 오른다
  relay:{tb:t=>{ t.flat(3500); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+600); zone('bouncy',x+700,x+2900); const P=[[420,110],[1080,430],[1760,520],[2440,430]];
    P.forEach(([d,h],i)=>{ const n=P[i+1]||[3120,150], dx=n[0]-d, dy=n[1]-h, an=i<3?52:38, th=an*Math.PI/180, pw=Math.sqrt(G*dx*dx/(2*Math.cos(th)**2*Math.max(40,dx*Math.tan(th)-dy)))*1.02; launcher(x+d,h,-an,pw); for(let k=1;k<=4;k++){ const u=k/5, tt=u*dx/(pw*Math.cos(th)); glit(x+d+u*dx,h+pw*Math.sin(th)*tt-G*tt*tt/2); } });
    GL(x+740,x+2860,12,44); spiky(x+1400,{range:40}); snail(x+2100); orb(x+1100,250,28,{loot:1}); orb(x+1780,300,28,{loot:1}); tower(x+3080,4,56,42); orb(x+3190,210,30,{loot:3,friend:1}); spring(x+3320); road(x+700,x+2900,gy-190); }},
  // 4-3 식은 땅 → 초를 이어 밝히기. 언 턱 앞의 초를 켜야 땅이 녹아 눌러 쏠 수 있다. 위로는 얼음 구름
  lanterns:{tb:t=>{ t.flat(520); for(let i=0;i<3;i++) t.step(120).flat(560); t.down(500,360).flat(320); }, fill:(x,w)=>{ spring(x+110); const y=gY(x+300);
    for(let i=0;i<3;i++){ const a=x+(i?520+i*680-440:300), b=x+520+i*680; zone('cold',a,b); candle(a+(i?90:60),a,b); if(i) frost(b-160,{range:14}); block(b+230,50,58); GA(b-60,b+180,4,190,40); }
    for(let i=0;i<4;i++) cloud(x+640+i*480,y-430-i*70,300,{col:'#e4f1ff'}); GA(x+660,x+2300,14,60,30,y-520); orb(x+2420,420,30,{loot:3,friend:1}); spring(x+2960); road(x+640,x+2360,y-380); }},
  // 5-1 키캡 → 공중 피아노. 건반을 밟고 달리면 노래가 된다
  piano:{tb:t=>{ t.flat(3000); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+600); keycap(x+420,124,90); pianoRow(x+560,gy-300,[0,2,4,7,4,2,5,7,9,7,5,4,2,4,7,9],116,15); GA(x+580,x+2480,18,400,40,gy);
    stomper(x+1000,240); guard(x+1500); stomper(x+2000,240); GL(x+700,x+2400,11,44); orb(x+1250,130,28,{loot:1}); orb(x+2640,320,30,{loot:3,friend:1}); spring(x+2840); road(x+560,x+2500,gy-230); }},
  // 5-2 박자 스위치 → 번갈아 켜지는 두 빛깔 다리. 아래는 박자 문
  beatbridge:{tb:t=>{ t.flat(3100); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+600); keycap(x+420,124,90); for(let i=0;i<9;i++) beatPlat(x+560+i*222,gy-290-(i%3)*22,214,i%2); GA(x+580,x+2540,18,390,40,gy);
    beatGate(x+900,70,190,2,0); beatGate(x+1500,70,190,2,0.5); beatGate(x+2100,70,190,1,0); GL(x+650,x+2500,11,44); orb(x+1200,120,28,{friend:1}); orb(x+2720,330,30,{loot:3}); spring(x+2900); road(x+560,x+2560,gy-220); }},
  // 5-3 군단의 행렬 → 성벽. 성벽 위를 달려 끝에서 행렬 한가운데로 내리꽂는다. 아래는 정면 돌파
  siege:{tb:t=>{ t.flat(260).up(260,90).flat(80).flat(2300).down(300,90).flat(1000); }, fill:(x,w)=>{ spring(x+110); (LV.M.noleap=LV.M.noleap||[]).push([x+600,x+3700]); const a=x+640, gy=gY(a+200), y=gy-290;
    for(let i=0;i<5;i++){ cloud(a+i*450,y-(i===2?60:0),340,{col:'#d9cdf6'}); if(i<4) RINGS.push({x:a+i*450+395,y:y-130,t:0,hit:0}); } GA(a+20,a+2160,18,70,30,y);
    for(let i=0;i<3;i++){ for(let k=0;k<3;k++) soldier(a+160+i*700+k*90,{range:10,ph:0}); thick(a+480+i*700,66,86,2,{friend:1,loot:1}); } GL(a,a+2200,12,44);
    const e=x+3260; for(let k=0;k<6;k++) soldier(e+k*88,{range:8,ph:0}); orb(e+240,300,30,{loot:3}); spring(x+4080); road(a,a+2140,y+20); }},
  // ── 쫓기는 판(1-4, 2-4, 3-4, 4-4, 5-4)과 골짜기 판(3-3): 그 판의 긴장을 살린 채 길을 둘로 나눈다
  // 1-4 촛농 내리막 → 썰매길. 비탈을 따라 층층이 놓인 발판을 타면 왁스 덩이에 막히지 않는다
  sledrun:{tb:t=>{ t.flat(250).down(2600,300).flat(250); }, fill:(x,w)=>{ spring(x+100); dashPad(x+150,140);
    for(let i=0;i<4;i++){ const a=x+480+i*560, y=gY(a+200)-200; cloud(a,y,400,{col:'#ffe3b8'}); if(i<3) RINGS.push({x:a+480,y:y-60,t:0,hit:0}); block(a+300,52,62); } GA(x+500,x+2560,16,240,30); GL(x+400,x+2700,12,46); orb(x+2760,150,30,{loot:2,friend:1}); road(x+480,x+2540,0,140); }},
  // 2-4 차오르는 늪을 벗어난 뒤 → 숨 고르기. 연잎이 물결처럼 오르내린다
  lilyhop:{tb:t=>{ t.flat(2800); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+500); zone('slow',x+420,x+2300);
    for(let i=0;i<5;i++) cloud(x+400+i*400,gy-(i%2?230:170),250,{col:i%2?'#bfe6a8':'#a5dcb4',ay:34,per:3.6,ph:i*0.2}); GA(x+420,x+2240,14,270,50,gy); GL(x+500,x+2300,10,42); snail(x+1300); dripper(x+1750,440,2,0); orb(x+1000,360,30,{friend:1}); orb(x+2450,280,30,{loot:3}); spring(x+2620); road(x+400,x+2250,gy-95); }},
  // 3-3 골짜기 건너기 → 구름 나룻배. 골짜기 위를 좌우로 오가는 구름을 갈아탄다. 떨어지면 골짜기 바닥의 왁스밭
  gondolas:{tb:t=>{ t.flat(280).down(540,240).flat(1800).up(540,240).flat(280); }, fill:(x,w)=>{ spring(x+110); const y=gY(x+200)-70;
    for(let i=0;i<5;i++) cloud(x+400+i*500,y-(i%2)*40,300,{col:i%2?'#fff':'#dff0ff',ax:i===0||i===4?0:70,per:4.4,ph:i*0.25}); for(let i=0;i<4;i++) RINGS.push({x:x+800+i*500,y:y-150,t:0,hit:0}); GA(x+420,x+2700,16,70,30,y);
    soldier(x+1300,{range:30}); soldier(x+2000,{range:30}); GL(x+840,x+2580,14,44); cage(x+1650,0,{y:gY(x+1650)-28,hidden:false,thr:120}); orb(x+3260,280,30,{loot:3}); road(x+400,x+2700,y+30); }},
  // 3-4 무너지는 다리 → 고드름 징검돌. 짧은 발판을 박자처럼 톡톡 넘거나, 얼음 바닥을 미끄러지며 얼음 병정을 민다
  icehops:{tb:t=>{ t.flat(250).down(2500,280).flat(250); }, fill:(x,w)=>{ spring(x+100); zone('ice',x+300,x+2600);
    for(let i=0;i<6;i++){ const a=x+460+i*370; cloud(a,gY(a+110)-190,240,{col:i%2?'#cfe9ff':'#eef8ff'}); } for(let i=0;i<3;i++) frost(x+900+i*640,{range:12}); GA(x+480,x+2560,16,235,30); GL(x+400,x+2600,12,44); orb(x+2680,150,30,{loot:2,friend:1}); road(x+460,x+2550,0,130); }},
  // 4-4 꺼져 가는 불 → 촛불 길. 촛불마다 그 위 발판이 드러난다
  lampway:{tb:t=>{ t.flat(2800); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+500);
    for(let i=0;i<5;i++){ const a=x+440+i*430; candle(a+150,null,null); cloud(a,gy-(i%2?240:190),310,{col:i%2?'#ffd9a0':'#ffc9b0'}); if(i%2) frost(a+330,{range:10}); } GA(x+460,x+2440,16,285,30,gy); GL(x+400,x+2500,12,44); orb(x+2560,260,30,{loot:3}); spring(x+2660); road(x+440,x+2470,gy-110); }},
  // 5-4 촛농 폭포를 다 오른 뒤 → 승강 발판. 엇갈려 오르내리는 발판을 때맞춰 갈아탄다
  waxlifts:{tb:t=>{ t.flat(3000); }, fill:(x,w)=>{ spring(x+110); const gy=gY(x+500);
    for(let i=0;i<5;i++) cloud(x+420+i*440,gy-250,280,{col:i%2?'#ffd9a8':'#ffc2a0',ay:i?95:50,per:3.8,ph:(i%2)*0.5}); for(let i=0;i<4;i++) dripper(x+780+i*440,480,2,(i%2)*0.5); GA(x+440,x+2440,16,330,60,gy); GL(x+440,x+2500,12,44); orb(x+1300,520,30,{friend:1}); orb(x+2620,300,30,{loot:3}); spring(x+2820); road(x+420,x+2460,gy-120); }},
};

// ───────── 움직임
function resetTwists(){ ROADS.length=SEE.length=KEYB.length=BPLAT.length=0; }
function beatOn(ph){ return (Math.floor(beatNow()/2)+ph)%2===0; }
function stepTwists(dt){ const f=focus(), live=state==='shell'||state==='flesh';
  for(const s of SEE){ const a=riders(s.A).length>0, b=riders(s.B).length>0, tg=a&&!b?1:b&&!a?-1:0; s.v+=((tg?tg*150:-s.off*2.2)-s.v)*Math.min(1,dt*4); const o0=s.off; s.off=clamp(s.off+s.v*dt,-120,120); if((s.off===120||s.off===-120)&&o0!==s.off&&Math.abs(s.x-f.x)<700) sndCreak(); s.A.y0=s.y+s.off; s.B.y0=s.y-s.off; }
  for(const q of KEYB){ const on=riders(q.k).length>0; q.t+=dt; if(on&&!q.on){ q.t=0; if(AC){ tuned('fx_marimba',q.n,qt(),0.24); bell(q.n+7,AC.currentTime,0.07); } sparkle(q.k.x+q.k.w/2,q.k.y,3); } q.on=on; }
  for(const q of BPLAT){ const on=beatOn(q.ph); if(on===q.on) continue; q.on=on; const i=rocks.indexOf(q.k); if(on&&i<0) rocks.push(q.k); if(!on&&i>=0) rocks.splice(i,1); if(Math.abs(q.k.x-f.x)<700&&!q.k.snd) clickSnd(on?1:2); }
  if(live) for(const r of ROADS){ if(r.done) continue; if(f.x<r.x0-60){ r.on=r.all=0; r.lx=null; continue; } if(f.x>r.x1){ if(r.all>0){ r.done=true; const k=r.on/Math.max(1,r.x1-r.x0); if(k>0.5) roadDone(r); } continue; }
    if(r.lx!=null&&f.x>r.lx){ const d=Math.min(60,f.x-r.lx); r.all+=d; if(f.y<(r.up!=null?gY(f.x)-r.up:r.y)) r.on+=d; } r.lx=r.lx==null?f.x:Math.max(r.lx,f.x); }
  // 우산에 닿은 촛농은 거기서 튄다
  for(let i=MECH.hot.length-1;i>=0;i--){ const h=MECH.hot[i]; for(const k of PLATS) if(k.umb&&h.x>k.x&&h.x<k.x+k.w&&h.y>k.y-10&&h.y<k.y+40){ puff(h.x,k.y,5,'rgba(255,226,180,.9)',110,0.35,4,300); MECH.hot.splice(i,1); break; } } }
function roadDone(r){ const f=focus(); PROG.road=PROG.road||{}; const first=!PROG.road[LV.id]; PROG.road[LV.id]=1; saveProg(); showNote('↑ '+tr(first?'roadFirst':'roadAgain'),1700); if(AC) [2,4,7,9,11].forEach((n,i)=>tuned('fx_glock',n,AC.currentTime+i*0.06,0.09,1)); sparkle(f.x,f.y,14); vib([10,20,16]);
  for(let i=0;i<(first?5:3);i++) runLater(0.08+i*0.08,()=>{ const q=focus(); if(state==='shell') pickups.push({x:q.x+rnd(-20,20),y:q.y-q.r-20,vx:(q.vx||0)*0.9+(i-2)*60,vy:-rnd(260,360),free:true,t:0,ph:i,alive:true}); }); }

// ───────── 그림: 발판 끝의 뭉게, 우산 대와 물방울무늬, 시소 받침, 건반과 박자 발판의 빛
function drawTwists(x0,x1){ ctx.save();
  for(const k of PLATS) if(k.umb&&k.x<x1&&k.x+k.w>x0){ const cx=k.x+k.w/2, gy=gY(cx); ctx.fillStyle='#fff3e0'; ctx.strokeStyle='rgba(90,70,80,.35)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-13,k.y+16); ctx.quadraticCurveTo(cx-9,(k.y+gy)/2,cx-20,gy+4); ctx.lineTo(cx+20,gy+4); ctx.quadraticCurveTo(cx+9,(k.y+gy)/2,cx+13,k.y+16); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  for(const s of SEE) if(s.x>x0-400&&s.x<x1+400){ const gy=gY(s.x), a=[s.A.x+s.A.w/2,s.A.y+16], b=[s.B.x+s.B.w/2,s.B.y+16], p=[s.x,s.y+74]; ctx.strokeStyle='#8a6f55'; ctx.lineWidth=11; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(s.x,gy); ctx.stroke(); ctx.strokeStyle='#b8926b'; ctx.lineWidth=9; ctx.beginPath(); ctx.moveTo(a[0],a[1]+34); ctx.lineTo(p[0],p[1]); ctx.lineTo(b[0],b[1]+34); ctx.stroke(); ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(a[0],a[1]+34); ctx.moveTo(b[0],b[1]); ctx.lineTo(b[0],b[1]+34); ctx.stroke(); ctx.fillStyle='#ffd36e'; ctx.beginPath(); ctx.arc(p[0],p[1],10,0,TAU); ctx.fill(); }
  ctx.restore(); }
function drawTwistsFront(x0,x1){ ctx.save();
  for(const k of PLATS) if(k.umb&&k.x<x1&&k.x+k.w>x0){ const cx=k.x+k.w/2; ctx.fillStyle=k.col; ctx.strokeStyle='rgba(90,70,80,.35)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(k.x-8,k.y+24); ctx.quadraticCurveTo(k.x+4,k.y-7,cx,k.y-8); ctx.quadraticCurveTo(k.x+k.w-4,k.y-7,k.x+k.w+8,k.y+24); ctx.quadraticCurveTo(cx,k.y+38,k.x-8,k.y+24); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.75)'; for(const [u,v,q] of [[0.2,13,9],[0.42,5,11],[0.64,12,8],[0.83,9,9]]){ ctx.beginPath(); ctx.ellipse(k.x+k.w*u,k.y+v,q*1.3,q*0.7,0,0,TAU); ctx.fill(); } }
  for(const q of KEYB){ const k=q.k; if(k.x>x1||k.x+k.w<x0) continue; if(q.t<0.5) glowAt(k.x+k.w/2,k.y+6,k.w*0.75,46,'255,214,120',0.7*(1-q.t/0.5)); ctx.fillStyle='rgba(120,90,170,.5)'; ctx.beginPath(); ctx.roundRect(k.x+k.w/2-4,k.y+8,8,10,3); ctx.fill(); }
  const fr=(beatNow()/2)%1; for(const q of BPLAT){ const k=q.k; if(k.x>x1||k.x+k.w<x0) continue; const warn=q.on&&fr>0.72; ctx.globalAlpha=q.on?(warn?0.45+0.45*Math.abs(Math.sin(fr*40)):0.9):0.5; ctx.strokeStyle=q.ph?'#ff6f97':'#4aa3ea'; ctx.lineWidth=3; ctx.setLineDash(q.on?[]:[10,9]); ctx.beginPath(); ctx.roundRect(k.x+2,k.y+1,k.w-4,24,11); ctx.stroke(); }
  ctx.setLineDash([]); ctx.restore(); }
// 다른 파일이 모두 불려 온 뒤 이어 붙인다
function installTwists(){
  Object.assign(I18N.ko,{roadFirst:'윗길을 찾았다!',roadAgain:'윗길 완주!'}); Object.assign(I18N.en,{roadFirst:'High road found!',roadAgain:'High road!'});
  resetMech=(function(_r){ return function(){ _r(); resetTwists(); }; })(resetMech);
  stepMech=(function(_s){ return function(dt){ _s(dt); if(LV) stepTwists(dt); }; })(stepMech);
  drawMechBack=(function(_d){ return function(x0,x1){ _d(x0,x1); drawTwists(x0,x1); }; })(drawMechBack);
  drawProps=(function(_d){ return function(){ const r=_d.apply(this,arguments); const k=W/2/(S*cam.z)+80; drawTwistsFront(cam.x-k,cam.x+k); return r; }; })(drawProps);
}

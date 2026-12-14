'use strict';
// ════════════════════════════════════════════════════════════════════════════
// 왁뿌 스테이지: 월드 다섯 곳의 일반 스테이지 20개와 보스 5종, 월드 지도, 엔딩.
// 스테이지는 기믹 하나를 소개하고, 변주하고, 앞선 기믹과 섞는 세 구간으로 짠다.
// ════════════════════════════════════════════════════════════════════════════

// ───────── 말 (월드, 스테이지, 동료, 지도)
Object.assign(I18N.en,{next:'Next',map:'Map',boss:'Boss',locked:'Locked',bossLock:n=>'Collect '+n+' more stamps to open',wclear:'World Clear!',bossT:'BOSS',noFall:'No Respawn',fast:'Under 2:00',theEnd:'The End',thanks:'Thank you for playing',swap:'Friend swap',
  w1:'Wax Hill',w2:'Slime Swamp',w3:'Marble Valley',w4:'Mallang Forest',w5:'Click Tower',pick:'Who rides along?'});
Object.assign(I18N.ko,{next:'다음',map:'지도',boss:'보스',locked:'잠김',bossLock:n=>'도장 '+n+'개를 더 모으면 열립니다',wclear:'월드 클리어',bossT:'보스',noFall:'다시 시작 없이',fast:'2분 안에',theEnd:'끝',thanks:'함께해 주셔서 고맙습니다',swap:'동료 교대',
  w1:'왁스 언덕',w2:'슬라임 늪',w3:'구슬 골짜기',w4:'말랑이 숲',w5:'딸깍 탑',pick:'누구와 함께 갈까요?'});
const L2=(en,ko)=>({en:[].concat(en),ko:[].concat(ko)});
function nm(o){ return o?(o[LANG]||o.en):''; }

const ORDER=[['s11','s12','s13','s14','b1'],['s21','s22','s23','s24','b2'],['s31','s32','s33','s34','b3'],['s41','s42','s43','s44','b4'],['s51','s52','s53','s54','b5']];
const MUSIC=[null,'bgm_w1','bgm_w2','bgm_w3','bgm_w4','bgm_w5'];
const BOSS_COMP={b1:'sparkle',b2:'torr',b3:'chewy',b4:'rainbow'};
function worldOf(id){ for(let w=0;w<5;w++) if(ORDER[w].includes(id)) return w+1; return 1; }
function nextOf(id){ for(let w=0;w<5;w++){ const i=ORDER[w].indexOf(id); if(i>=0) return i<4?ORDER[w][i+1]:(w<4?ORDER[w+1][0]:null); } return null; }

// 스테이지 등록
function defStage(id,name,o){ const w=worldOf(id); const tb=o.terrain(); const cps=cpsOf(tb,800);
  LEVELS[id]=Object.assign({world:w,name,len:Math.ceil(tb.x+800),cps,start:o.start||420,exit:o.boss?null:Math.round(tb.x-420),respawn:false,burst:true,lift:[0,0],tap:null,music:MUSIC[w],M:tb.M,build:()=>o.build(tb.M,tb)},o);
  LEVELS[id].build=()=>{ o.build(tb.M,tb); fillExt(tb.M,w); }; delete LEVELS[id].terrain; }
// 섞기 구간: 언덕, 턱, 물결로 속도를 끊고, 그 월드의 기믹과 병사를 섞어 둔다
function extTB(t,L){ const x0=t.x; let i=0; while(t.x-x0<L){ const k=i%4; if(k===0) t.up(260,70).flat(260).down(260,70).flat(200); else if(k===1) t.flat(200).step(80).flat(380).drop(80).flat(200); else if(k===2) t.waves(2,760,55).flat(240); else t.down(400,60).flat(300).up(300,60).flat(200); i++; }
  (t.M.ext=t.M.ext||[]).push([x0,t.x]); return t; }
function fillExt(M,w){ for(const [x0,x1] of (M.ext||[])){ spring(x0+120); spring((x0+x1)/2|0); let n=0;
    for(let x=x0+420;x<x1-250;x+=360,n++){ const r=n%6;
      if(r===0) block(x,52,64); else if(r===1) orb(x,120+(n%2)*50,30,{loot:n%4===1?1:0}); else if(r===3) cluster0(x); else if(r===5) block(x,54,80);
      else { if(w===1) soldier(x,{range:24}); else if(w===2) (n%2?dripper(x,280,2,(n%4)*0.25):soldier(x,{range:20})); else if(w===3) (n%2?wick(x,-1,{range:12}):soldier(x,{range:20})); else if(w===4) (n%2?frost(x,{range:20}):soldier(x,{range:20})); else (n%2?beatGate(x,70,260,2,(n%4)*0.25):soldier(x,{range:20})); } }
    GL(x0+200,x1-150,Math.max(4,((x1-x0)/220)|0),46);
    if(w===3) zone('ice',x0+200,x0+700); if(w===4) zone('bouncy',x1-700,x1-300); if(w===2) zone('slow',x0+900,x0+1300); } }
function cluster0(x){ tower(x-40,2,50,40); orb(x+50,150,28); }
function hid(x,up){ return cage(x,up||0); }
function GL(x0,x1,n,up){ arc(x0,x1,n,up==null?46:up,0); }
function GA(x0,x1,n,up,peak,base){ const k0=pickups.length; arc(x0,x1,n,up,peak); if(base!=null) for(let i=k0;i<pickups.length;i++){ const p=pickups[i]; p.base=base; p.y=base-p.home[1]; } }
function spring(x,extra){ const s=Object.assign({x},extra||{}); springs.push(s); return s; }
// 납작하게 늘어난 속살만 지나가는 낮은 틈
function lowGap(x,w){ w=w||40; const gy=gY(x); rocks.push({x:x-w/2,y:gy-760,w,h:760-46,low:true}); }
// 터뜨리기 자리: 가운데서 톡 쳐서 터뜨리면 둘레가 한꺼번에 부서진다
function cluster(x,big){ tower(x-110,3,52,40); orb(x,150,30,{friend:1}); orb(x+115,175,28,{loot:1}); block(x+100,48,58); if(big){ orb(x-60,250,28,{friend:1}); block(x-210,50,64); } }

// ════════ 월드 1 왁스 언덕: 바삭 ════════
LEVELS.s11.world=1; LEVELS.s11.name={en:'Cracked Morning',ko:'금 간 아침'}; LEVELS.s11.music='bgm_w1'; LEVELS.s11.burst=false;

defStage('s12',{en:'Village Back Road',ko:'마을 뒷길'},{
  terrain(){ const t=TB(560); t.flat(900).down(500,70).flat(500).mark('g1').flat(700).mark('sp1').flat(500).down(700,110).flat(500).mark('c1').flat(800).mark('sp2').flat(300)
    .up(500,70).flat(300).mark('g2').flat(500).waves(2,1000,60).mark('c2').flat(900).mark('sp3').flat(300).down(900,150).flat(400).mark('g3').flat(450).mark('sp4').flat(400)
    .mark('c3').flat(1100).step(70).flat(700).mark('g4').flat(500).mark('sp5').flat(300).down(1300,190).flat(600).mark('c4').flat(1500); extTB(t,5000); t.flat(900); return t; },
  tap:null, lift:[0,0],
  story:{start:L2('The village was empty. Wax had paved its back road shut.','마을은 텅 비어 있었고, 뒷길은 왁스로 덮여 있었습니다.'),tap:L2('Roll straight under a low gap and the shell squishes flat to slip through. You can also tap to pop it.','낮은 틈은 그대로 굴러 들어가면 껍질이 납작하게 눌리며 빠져나갑니다. 톡 쳐서 껍질을 깨도 됩니다.'),
    friend:L2('A shell broke, and a little song rang out.','껍질이 부서지자 짧은 노래가 울렸습니다.'),hidden:L2('A sleeping friend woke up!','잠들어 있던 친구가 깨어났습니다.'),
    exit:L2('The first friends of the village were free again.','마을의 첫 친구들이 다시 자유로워졌습니다.')},
  build(M){ spring(300); hid(160,0); GL(500,880,4);
    // 첫 틈: 껍질은 못 지나가고 속살만 지나간다. 바로 뒤에 샘
    lowGap(M.g1+200,40); GL(M.g1-300,M.g1+100,3); spring(M.sp1); soldier(M.sp1+500,{range:30});
    // 터뜨리기 자리
    cluster(M.c1); GL(M.c1-400,M.c1-150,3); spring(M.sp2);
    lowGap(M.g2+150,44); spring(M.g2+450); GL(M.g2+300,M.g2+600,3); block(M.g2+800,56,70); soldier(M.g2+1200,{range:40}); orb(M.g2+1500,190,32,{loot:1}); hid(M.g2+1500,330);
    cluster(M.c2,true); spring(M.sp3); GL(M.c2+300,M.c2+700,4);
    soldier(M.sp3+600,{range:30}); lowGap(M.g3+200,40); spring(M.g3+330); GL(M.g3+300,M.g3+500,2); spring(M.sp4);
    cluster(M.c3); tower(M.c3+500,4,58,42); orb(M.c3+620,240,30); hid(M.c3+760,0); thick(M.c3+760,100,120,2,{friend:0,loot:1});
    GL(M.c3+900,M.c3+1300,4); lowGap(M.g4+160,40); spring(M.sp5); soldier(M.sp5+400,{range:30}); soldier(M.sp5+800,{range:30,ph:0});
    GL(M.sp5+300,M.sp5+1500,8); cluster(M.c4,true); GL(M.c4+300,M.c4+900,5); soldier(M.c4+1000,{range:24});
    LEVELS.s12.tap=[M.c1-180,M.c1+60]; }
});

defStage('s13',{en:'Paved Road',ko:'포장된 길'},{
  terrain(){ const t=TB(560); t.flat(800).down(600,90).mark('p1').down(900,60).flat(400).mark('sp1').flat(500).mark('t1').flat(700).down(500,80).mark('p2').flat(900).up(300,40).mark('sp2').flat(500)
    .mark('t2').flat(600).waves(1,900,70).down(700,120).mark('p3').down(1200,120).flat(400).mark('sp3').flat(500).mark('t3').flat(500).step(70).flat(700).mark('p4').down(1500,200).flat(500).mark('sp4').flat(400)
    .mark('t4').flat(600).waves(2,1000,80).flat(1400); return t; },
  story:{start:L2('The army had paved the road with hard wax. You can\'t press it.','군단이 깔아 놓은 왁스 길은 딱딱해서 눌리지 않습니다.'),
    pave:L2('Crack the paving to bring the soft ground back.','포장을 깨면 말랑한 땅이 돌아옵니다.'),exit:L2('Behind the paved road, the army\'s march went on toward the swamp.','포장된 길 너머로 군단의 행군로가 늪까지 이어져 있었습니다.')},
  build(M){ spring(300); GL(500,800,3); hid(150,0);
    plateRun(M.p1,M.p1+700); GL(M.p1,M.p1+700,5,40); at(M.p1-200,()=>story('pave'));
    spring(M.sp1); thick(M.t1,96,150,3,{friend:2}); GL(M.t1-300,M.t1-100,2); soldier(M.t1+500,{range:30});
    plateRun(M.p2,M.p2+800); orb(M.p2+400,150,32); GL(M.p2+100,M.p2+700,4,40); spring(M.sp2);
    thick(M.t2,96,150,3,{friend:2}); tower(M.t2+300,3,56,42); orb(M.t2+420,200,30,{loot:1}); hid(M.t2+700,300);
    plateRun(M.p3,M.p3+1100); soldier(M.p3+1250,{range:30}); GL(M.p3,M.p3+1100,7,40); spring(M.sp3);
    thick(M.t3,110,170,3,{friend:3,loot:3}); GL(M.t3-200,M.t3,2); block(M.t3+500,56,80); thick(M.t3+900,80,120,2,{friend:1});
    plateRun(M.p4,M.p4+1400); GL(M.p4,M.p4+1400,9,40); orb(M.p4+700,140,32); hid(M.p4+1450,0); thick(M.p4+1450,90,110,2,{friend:0});
    spring(M.sp4); thick(M.t4,110,170,3,{friend:3}); soldier(M.t4+500,{range:40}); soldier(M.t4+800,{range:40,ph:0}); GL(M.t4+300,M.t4+1700,9); cluster(M.t4+2100); }
});

defStage('s14',{en:'Wax Slide',ko:'촛농 내리막'},{
  terrain(){ const t=TB(420); t.flat(900).mark('sp0').flat(400).mark('ch').down(1400,180).flat(200).down(1400,170).mark('sp1').flat(300).down(1500,180).flat(200).waves(2,900,60).down(1500,180).mark('sp2').flat(300)
    .down(1600,200).flat(200).down(1500,160).mark('end').flat(600).mark('sp3').flat(400).up(500,60).flat(1400); extTB(t,6000); t.flat(900); return t; },
  story:{start:L2('The Great Candle noticed Wakppu Ball.','큰 초가 왁뿌볼을 알아챘습니다.'),chase:L2('Hot wax is pouring down from behind! Keep rolling!','뒤에서 뜨거운 촛농이 밀려옵니다. 멈추지 말고 굴러가세요!'),
    safe:L2('The wave of wax cooled at the bottom of the hill.','촛농 물결은 언덕 아래에서 식어 굳었습니다.'),exit:L2('At the end of the hill, someone big was waiting.','언덕 끝에서 커다란 누군가가 기다리고 있었습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(150,0); GL(500,1100,4);
    chase('wave',M.ch,M.end,{v:400,acc:7,vmax:600,lag:1150});
    // 박자 간격의 연쇄 왁스
    let x=M.ch+400; for(let i=0;i<9;i++,x+=360){ if(i%3===2) orb(x,110,30); else block(x,52,64); }
    GL(M.ch+300,M.sp1,12); spring(M.sp1); hid(M.sp1+1200,360); orb(M.sp1+1050,190,30); orb(M.sp1+1150,270,30);
    x=M.sp1+400; for(let i=0;i<10;i++,x+=380){ if(i%4===3) soldier(x,{range:20}); else if(i%2) orb(x,110,30,{loot:i%3?0:1}); else block(x,52,64); }
    GL(M.sp1+300,M.sp2,14); spring(M.sp2);
    x=M.sp2+400; for(let i=0;i<9;i++,x+=360){ if(i%3===1) orb(x,120,30); else block(x,52,70); }
    GL(M.sp2+300,M.end,12); hid(M.end-300,0); thick(M.end-300,90,110,2,{friend:0});
    spring(M.sp3); soldier(M.sp3+700,{range:30}); GL(M.sp3+300,M.sp3+1500,6); }
});

// ════════ 월드 2 슬라임 늪: 찐득 ════════
defStage('s21',{en:'Sticky Wall',ko:'끈적한 벽'},{
  terrain(){ const t=TB(600); t.flat(1000).mark('w1').flat(900).mark('sp1').flat(600).mark('w2').flat(1000).mark('sp2').flat(500).down(600,80).mark('w3').flat(1200).mark('sp3').flat(500).mark('w4').flat(1300).mark('sp4').flat(600).mark('w5').flat(1300).mark('sp5').flat(1400); extTB(t,5000); t.flat(900); return t; },
  story:{start:L2('In the swamp, everything stuck and slowed down.','늪에서는 무엇이든 달라붙고 느려졌습니다.'),wall:L2('Squish into a sticky wall, then press and let go to climb.','속살로 끈적한 벽에 붙은 채 눌렀다 떼면 위로 뛰어오릅니다.'),
    exit:L2('Sparkle and Wakppu Ball learned to climb walls together.','반짝이와 왁뿌볼은 벽에 붙어 오르는 법을 익혔습니다.')},
  build(M){ spring(300); GL(500,900,3); hid(140,0);
    // 첫 벽: 껍질로는 못 넘는 높은 벽. 톡 쳐서 속살이 되어 붙어 오른다. 벽 위에 샘
    const wall1=(x,h,top)=>{ const gy=gY(x); stickyWall(x,gy-h,h+60,60); rocks.push({x:x+60,y:gy-h,w:260,h:h+60}); if(top) spring(x+190,{y:0}); return gy-h; };
    at(M.w1-500,()=>story('wall')); wall1(M.w1,240); GL(M.w1-200,M.w1-40,2); orb(M.w1+190,gY(M.w1)-gY(M.w1)+300,28);
    spring(M.sp1); soldier(M.sp1+400,{range:40});
    wall1(M.w2,320); hid(M.w2+190,380); GL(M.w2+400,M.w2+900,4); spring(M.sp2);
    cluster(M.sp2+350); wall1(M.w3,300); orb(M.w3-150,360,30,{loot:2}); GL(M.w3+400,M.w3+1100,5); spring(M.sp3);
    wall1(M.w4,430); spring(M.w4+520); orb(M.w4-160,420,30,{friend:1}); hid(M.w4+190,500);
    GL(M.w4+700,M.w4+1200,4); spring(M.sp4); soldier(M.sp4+300,{range:30}); soldier(M.sp4+550,{range:30,ph:0});
    wall1(M.w5,380); spring(M.w5+520); GL(M.w5+500,M.w5+1200,5); spring(M.sp5); tower(M.sp5+400,4,56,42); GL(M.sp5+200,M.sp5+1300,7); cluster(M.sp5+900,true); }
});

defStage('s22',{en:'Wax Rain',ko:'촛농 비'},{
  terrain(){ const t=TB(600); t.flat(900).mark('d1').flat(1500).mark('sp1').flat(400).mark('slow1').flat(1200).mark('sp2').flat(400).down(500,60).mark('d2').flat(1800).mark('sp3').flat(400).up(400,50).mark('slow2').flat(1400).mark('sp4').flat(300)
    .mark('d3').flat(2000).mark('sp5').flat(400).down(800,100).flat(1600); extTB(t,6000); t.flat(900); return t; },
  story:{start:L2('Wax-carrier soldiers hung from the roots, dripping hot wax.','천장에는 촛농이들이 매달려 뜨거운 촛농을 떨어뜨렸습니다.'),drip:L2('Drops fall on the beat. Read the rhythm, or launch up and smash them.','촛농은 박자에 맞춰 떨어집니다. 틈을 보아 지나가거나 아래에서 쏘아 맞히세요.'),
    exit:L2('Past the wax rain, the swamp opened wide.','촛농 비를 지나자 늪이 넓게 펼쳐졌습니다.')},
  build(M){ spring(300); hid(140,0); GL(500,880,3); at(M.d1-400,()=>story('drip'));
    for(let i=0;i<4;i++) dripper(M.d1+250+i*330,300,2,i*0.25); GL(M.d1+100,M.d1+1400,8,40);
    spring(M.sp1); zone('slow',M.slow1,M.slow1+900); GL(M.slow1,M.slow1+900,6,40); soldier(M.slow1+1050,{range:30}); spring(M.sp2);
    for(let i=0;i<5;i++) dripper(M.d2+200+i*320,280+((i%2)*60),2,(i%2)*0.5); zone('slow',M.d2+500,M.d2+1100); GL(M.d2,M.d2+1700,10,40); hid(M.d2+900,420);
    spring(M.sp3); zone('slow',M.slow2,M.slow2+1200); for(let i=0;i<3;i++) dripper(M.slow2+250+i*380,300,1,i*0.33); GL(M.slow2,M.slow2+1200,7,40); spring(M.sp4);
    for(let i=0;i<6;i++) dripper(M.d3+200+i*300,260+(i%3)*50,2,i*0.17); soldier(M.d3+900,{range:40}); GL(M.d3,M.d3+1900,11,40); hid(M.d3+1950,0); thick(M.d3+1950,90,110,2,{friend:0});
    spring(M.sp5); cluster(M.sp5+700); GL(M.sp5+300,M.sp5+2200,9); soldier(M.sp5+1700,{range:30}); }
});

defStage('s23',{en:'Swamp Scales',ko:'늪 위의 저울'},{
  terrain(){ const t=TB(600); t.flat(1000).mark('s1').flat(900).mark('sp1').flat(500).mark('s2').flat(1100).mark('sp2').flat(400).down(500,60).mark('s3').flat(1000).mark('w1').flat(900).mark('sp3').flat(500).mark('s4').flat(1100).mark('sp4').flat(1600); extTB(t,5000); t.flat(900); return t; },
  story:{start:L2('Across the swamp, friends were trapped behind wooden gates.','저울 너머에 갇힌 친구들이 보였습니다.'),scale:L2('The scale tipped and the gate creaked open!','저울이 기울고 문이 삐걱 열렸습니다!'),
    heavy:L2('Only a big shell is heavy enough to tip the scale. Grow first!','큰 껍질만 저울을 누를 수 있습니다. 먼저 몸을 키우세요!'),exit:L2('The scales were tipped, and the gates stayed open.','저울은 기울었고 문은 열린 채로 남았습니다.')},
  build(M){ spring(300); hid(140,0); GA(500,980,8,46,40); at(M.s1-300,()=>story('heavy'));
    scale(M.s1,6,M.s1+500,260); thick(M.s1+760,90,120,2,{friend:2});
    spring(M.sp1); GA(M.sp1+100,M.sp1+500,6,50,30); scale(M.s2,9,M.s2+600,300); GL(M.s2+700,M.s2+1000,3); hid(M.s2+300,330);
    spring(M.sp2); dripper(M.sp2+300,280,2,0); GA(M.sp2+100,M.s3-100,6,50,30); scale(M.s3,11,M.s3+520,300);
    stickyWall(M.w1,gY(M.w1)-300,360,56); rocks.push({x:M.w1+56,y:gY(M.w1)-300,w:240,h:360}); orb(M.w1+180,400,30,{friend:1}); spring(M.sp3); zone('slow',M.sp3+100,M.sp3+400);
    GA(M.sp3+100,M.s4-100,6,50,30); scale(M.s4,13,M.s4+550,320); hid(M.s4+800,0); thick(M.s4+800,96,120,3,{friend:0});
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+300,M.sp4+1500,7); }
});

defStage('s24',{en:'Rising Swamp',ko:'차오르는 늪'},{
  terrain(){ const t=TB(1900); t.flat(900).mark('sp0').flat(300).mark('ch');
    for(let i=1;i<=4;i++){ t.flat(300).step(100).flat(320).mark('a'+i).flat(300).mark('b'+i).flat(220).cliff(240+i*15).flat(120).mark('top'+i).flat(420); }
    t.mark('end').flat(500).mark('sp4').flat(1400); return t; },
  pitY:3400,
  story:{start:L2('Wax began to fill the swamp from below.','왁스가 늪을 메우기 시작했습니다.'),chase:L2('The swamp is rising! Burst your shell and climb the sticky cliffs!','늪이 차오릅니다! 껍질을 터뜨리고 끈적한 절벽을 오르세요!'),safe:L2('High above, the sticky wax could not reach.','높은 곳까지는 끈적한 왁스가 닿지 못했습니다.'),
    exit:L2('Beyond the swamp, a big slurping sound was heard.','늪 너머에서 커다랗게 후루룩 하는 소리가 들렸습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); GL(500,1100,4);
    chase('rise',M.ch,M.end,{v:50,acc:1,vmax:95,lag:640});
    for(let i=1;i<=4;i++){ cliffWall(M['cliff'+i]); spring(M['top'+i]); GA(M['a'+i]-250,M['a'+i]+250,5,60,40); if(i%2) soldier(M['a'+i]+120,{range:16}); else dripper(M['a'+i]+150,260,2,0); orb(M['b'+i],220,28,{loot:1}); }
    hid(M.a2+60,330); hid(M.top3+260,0);
    spring(M.sp4); cluster(M.sp4+500); GL(M.sp4+200,M.sp4+1100,6); }
});

// ════════ 월드 3 구슬 골짜기: 또르르 ════════
defStage('s31',{en:'Marble Slope',ko:'구슬 비탈'},{
  terrain(){ const t=TB(420); t.flat(900).mark('sp0').flat(300).mark('i1').down(1500,200).flat(300).mark('pit1').down(300,140).up(300,140).flat(400).mark('sp1').flat(400).mark('i2').down(1600,220).flat(200)
    .mark('pit2').down(350,160).up(350,160).flat(300).mark('sp2').flat(400).mark('i3').down(1800,240).flat(400).mark('sp3').flat(400).waves(2,1000,80).flat(1500); extTB(t,7000); t.flat(900); return t; },
  story:{start:L2('In the valley, marbles rolled down like a landslide.','골짜기에서는 구슬이 사태처럼 굴러 내렸습니다.'),marble:L2('Press a dip in the ground. The marbles gather there and roll along with you.','땅을 눌러 구덩이를 만들면 구슬이 모여 함께 흘러 내려갑니다.'),
    exit:L2('Torr could roll through anything.','또르는 무거워서 무엇이든 밀고 나갔습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); at(M.i1-300,()=>story('marble'));
    zone('ice',M.i1,M.i1+1500); chute(M.i1+50,3.2,7,60); GL(M.i1+100,M.i1+1400,8,40); soldier(M.pit1+300,{range:10}); soldier(M.pit1+650,{range:20});
    spring(M.sp1); zone('ice',M.i2,M.i2+1600); chute(M.i2+50,2.8,8,60); block(M.i2+700,52,64); block(M.i2+1100,52,64); soldier(M.pit2+350,{range:12}); hid(M.pit2+350,300); GL(M.i2+100,M.i2+1500,9,40);
    spring(M.sp2); zone('ice',M.i3,M.i3+1800); chute(M.i3+50,2.4,9,70); for(let i=0;i<4;i++) soldier(M.i3+400+i*350,{range:16}); GL(M.i3+100,M.i3+1700,10,40); orb(M.i3+1900,150,30,{loot:2});
    spring(M.sp3); cluster(M.sp3+500); GL(M.sp3+200,M.sp3+2200,9); hid(M.sp3+2600,0); thick(M.sp3+2600,90,110,2,{friend:0}); }
});

defStage('s32',{en:'Marble Avalanche',ko:'구슬 사태'},{
  terrain(){ const t=TB(440); t.flat(900).mark('sp0').flat(300).mark('a1').down(1200,160).flat(700).mark('sp1').flat(300).mark('a2').down(1300,170).flat(300).up(300,40).flat(500).mark('sp2').flat(300)
    .mark('a3').down(1500,190).flat(800).mark('sp3').flat(300).mark('a4').down(1300,170).flat(400).waves(1,900,70).flat(1500); extTB(t,7000); t.flat(900); return t; },
  story:{start:L2('Soldiers with pointy wicks guarded the valley in rows.','뾰족한 심지를 든 병사들이 줄지어 길을 지켰습니다.'),wick:L2('Never hit a wick from the front. Come from above, or send the marbles at them!','심지 창을 정면으로 들이받지 마세요. 위에서 맞히거나 구슬을 굴려 보내세요!'),
    exit:L2('Wakppu Ball grew bolder and bolder.','왁뿌볼은 점점 대담해졌습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); at(M.a1-300,()=>story('wick'));
    zone('ice',M.a1,M.a1+1200); chute(M.a1+40,2.6,8,60); wick(M.a1+1450,-1); wick(M.a1+1750,-1); GL(M.a1,M.a1+1100,7,40);
    spring(M.sp1); zone('ice',M.a2,M.a2+1300); chute(M.a2+40,2.4,9,60); wick(M.a2+1450,-1); wick(M.a2+1700,-1); soldier(M.a2+2000,{range:20}); orb(M.a2+1600,230,30,{loot:1}); hid(M.a2+1600,380); GL(M.a2,M.a2+1200,8,40);
    spring(M.sp2); zone('ice',M.a3,M.a3+1500); chute(M.a3+40,2.2,10,70); for(let i=0;i<4;i++) wick(M.a3+1600+i*170,-1,{range:14}); GL(M.a3,M.a3+1400,9,40);
    spring(M.sp3); zone('ice',M.a4,M.a4+1300); chute(M.a4+40,2.2,10,70); wick(M.a4+1450,-1); wick(M.a4+1650,1); cluster(M.a4+2300,true); GL(M.a4,M.a4+2600,12,44); hid(M.a4+2900,0); thick(M.a4+2900,90,110,2,{friend:0}); }
});

defStage('s33',{en:'Valley Crossing',ko:'골짜기 건너기'},{
  terrain(){ const t=TB(560); t.flat(900).mark('sp0').flat(300).down(500,60).up(120,30).mark('p1');
    t.pit(340); t.flat(400).mark('sp1').flat(300).down(400,60).up(120,30).mark('p2'); t.pit(480); t.flat(400).mark('sp2').flat(300).down(500,70).up(120,30).mark('p3'); t.pit(620);
    t.flat(450).mark('sp3').flat(300).down(500,70).up(120,30).mark('p4'); t.pit(760); t.flat(500).mark('sp4').flat(1600); extTB(t,7000); t.flat(900); return t; },
  story:{start:L2('A long valley with no bottom lay ahead.','바닥이 없는 긴 골짜기가 앞을 막았습니다.'),air:L2('Smash wax in mid-air to bounce again. Chain across!','공중에서 왁스를 부수면 다시 튀어 오릅니다. 이어서 건너세요!'),
    exit:L2('Wakppu Ball crossed the valley without touching the ground.','왁뿌볼은 땅에 닿지 않고 골짜기를 건넜습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); GL(500,1100,5); at(M.p1-300,()=>story('air'));
    const span=(x,w,n,ups)=>{ const by=gY(x); for(let i=0;i<n;i++){ const xx=x+w*(i+1)/(n+1), up=ups[i%ups.length]; orb(xx,up,30,{float:true,y:by-up-12,friend:i===((n/2)|0)?1:0}); } GA(x,x+w,Math.max(3,n+1),220,60,by); };
    span(M.p1,340,2,[120,150]); spring(M.sp1); soldier(M.sp1+300,{range:20});
    span(M.p2,480,3,[130,170,140]); cage(M.p2+240,360,{y:gY(M.p2)-360}); spring(M.sp2);
    span(M.p3,620,4,[130,180,150,190]); rocks.push({x:M.p3+300,y:gY(M.p3)+10,w:90,h:30}); spring(M.sp3); soldier(M.sp3+300,{range:20});
    span(M.p4,760,5,[140,190,160,200,150]); rocks.push({x:M.p4+360,y:gY(M.p4)+20,w:70,h:30}); cage(M.p4+380,330,{y:gY(M.p4)-330}); spring(M.sp4);
    cluster(M.sp4+500,true); GL(M.sp4+200,M.sp4+1500,7); }
});

defStage('s34',{en:'Falling Bridge',ko:'무너지는 다리'},{
  terrain(){ const t=TB(560); t.flat(900).mark('sp0').flat(300).mark('ch').down(1400,150).flat(300).down(1400,150).mark('sp1').flat(300).down(1500,160).flat(400).mark('end').flat(300).mark('trap').flat(900).mark('sp2').flat(400).up(500,60).flat(1400); extTB(t,6000); t.flat(900); return t; },
  story:{start:L2('The bridge across the valley started to crumble.','골짜기를 잇는 다리가 무너지기 시작했습니다.'),chase:L2('Run!','달려요!'),safe:L2('...but the army was waiting at the end of the bridge.','하지만 다리 끝에서 군단이 기다리고 있었습니다.'),
    caught:L2('Wakppu Ball was sealed in wax thicker than ever. Not a single crack.','왁뿌볼은 전보다 훨씬 두꺼운 왁스 속에 갇히고 말았습니다. 이번에는 금 하나 없었습니다.'),
    rescue:L2('Then the friends came running. Smash the shell three times!','그때 친구들이 달려왔습니다. 껍질을 세 번 부수세요!'),
    freed:L2('The shell broke on the third hit, but no song rang out. There had never been a name inside.','세 번째에 껍질이 깨졌지만 아무 노래도 울리지 않았습니다. 그 껍질 속에는 처음부터 이름이 없었으니까요.'),
    exit:L2('The friends sat quietly close beside Wakppu Ball.','친구들은 말없이 왁뿌볼 곁에 붙어 앉았습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); GL(500,1100,5);
    chase('wave',M.ch,M.end,{v:430,acc:8,vmax:640,lag:1100});
    let x=M.ch+500; for(let i=0;i<10;i++,x+=380){ if(i%3===0) wick(x,-1,{range:10}); else if(i%3===1) block(x,52,66); else orb(x,120,30); }
    GL(M.ch+200,M.end,14); spring(M.sp1); hid(M.sp1+900,360); orb(M.sp1+800,200,30);
    at(M.trap,()=>captureHero(M.trap)); spring(M.sp2); cluster(M.sp2+600); GL(M.sp2+200,M.sp2+1700,8); }
});

// ════════ 월드 4 말랑이 숲: 쫀득 ════════
defStage('s41',{en:'Bouncy Woods',ko:'튕기는 숲'},{
  terrain(){ const t=TB(600); t.flat(900).mark('sp0').flat(300).mark('b1').flat(700).mark('ledge1').flat(900).mark('sp1').flat(300).mark('b2').flat(500).waves(2,900,60).mark('sp2').flat(300).mark('b3').flat(700).mark('ledge2').flat(1100).mark('sp3').flat(300).mark('b4').flat(1400).mark('sp4').flat(1600); extTB(t,6000); t.flat(900); return t; },
  story:{start:L2('Mallang Forest bounced back wherever you stepped.','말랑이 숲은 밟으면 튕겨 오르는 숲이었습니다.'),bounce:L2('Press the pink ground and let go to fly far higher than usual.','분홍 바닥을 눌렀다 떼면 평소보다 훨씬 높이 튀어 오릅니다.'),
    exit:L2('Chewy bounced the highest of all.','쫀득이가 누구보다 높이 튀어 올랐습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); at(M.b1-200,()=>story('bounce'));
    zone('bouncy',M.b1,M.ledge1-6); wall(M.ledge1,gY(M.ledge1)-240,300,260); orb(M.ledge1+130,520,30,{friend:1}); GA(M.b1+100,M.ledge1+200,6,300,120);
    spring(M.sp1); zone('bouncy',M.b2,M.b2+400); orb(M.b2+200,420,30); orb(M.b2+330,520,30,{loot:2}); hid(M.b2+260,640); GL(M.b2+500,M.sp2,6);
    spring(M.sp2); zone('bouncy',M.b3,M.ledge2-6); wall(M.ledge2,gY(M.ledge2)-270,330,300); soldier(M.ledge2+600,{range:30}); GA(M.b3+100,M.ledge2+250,7,380,100); tower(M.ledge2+800,4,56,42);
    spring(M.sp3); zone('bouncy',M.b4,M.b4+1200); for(let i=0;i<4;i++) orb(M.b4+150+i*280,350+(i%2)*120,30,{friend:i===2?1:0}); hid(M.b4+1300,0); thick(M.b4+1300,90,110,2,{friend:0});
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+200,M.sp4+1500,8); }
});

defStage('s42',{en:'Squishy Launchers',ko:'스퀴시 발사대'},{
  terrain(){ const t=TB(600); t.flat(1000).mark('l1').flat(300); const a=t.x; t.pit(900); t.flat(400).mark('sp1').flat(400).mark('f1').flat(900).mark('sp2').flat(300).mark('l2').flat(200); t.pit(1100);
    t.flat(400).mark('sp3').flat(300).mark('f2').flat(800).mark('l3').flat(200); t.pit(1300); t.flat(500).mark('sp4').flat(1600); t.M.pa=a; extTB(t,6000); t.flat(900); return t; },
  story:{start:L2('Squishy launchers were growing between the trees.','나무 사이에 스퀴시 발사대가 자라 있었습니다.'),frost:L2('Frost soldiers freeze soft jelly. Keep your shell on!','서리 병사에 속살로 닿으면 얼어붙습니다. 껍질을 입고 지나가세요!'),
    exit:L2('Where the frost soldiers passed, the forest had turned white.','서리 병사가 지나간 자리는 하얗게 얼어 있었습니다.')},
  build(M){ spring(300); hid(140,0); GL(500,900,3);
    launcher(M.l1+150,50,-45,1560); GA(M.l1+300,M.l1+1100,6,320,80,gY(M.l1)); spring(M.sp1);
    at(M.f1-400,()=>story('frost')); frost(M.f1+200); frost(M.f1+600,{ph:1}); GL(M.f1,M.f1+800,5);
    spring(M.sp2); launcher(M.l2+80,50,-45,1400); launcher(M.l2+650,200,-42,1400,M.l2); cage(M.l2+700,480,{y:gY(M.l2)-480}); GA(M.l2+200,M.l2+1300,7,300,90,gY(M.l2));
    spring(M.sp3); frost(M.f2+200); frost(M.f2+450,{ph:2}); soldier(M.f2+700,{range:20});
    launcher(M.l3+80,50,-45,1400); launcher(M.l3+620,200,-42,1400,M.l3); launcher(M.l3+1120,200,-45,1400,M.l3); GA(M.l3+200,M.l3+1500,8,300,90,gY(M.l3)); orb(M.l3+900,520,30,{friend:1,float:true,y:gY(M.l3)-520});
    spring(M.sp4); cluster(M.sp4+600,true); frost(M.sp4+1100); GL(M.sp4+200,M.sp4+1500,8); hid(M.sp4+1400,260); }
});

defStage('s43',{en:'Cold Ground',ko:'식은 땅'},{
  terrain(){ const t=TB(600); t.flat(900).mark('sp0').flat(200).mark('c1').flat(1400).mark('sp1').flat(300).mark('c2').flat(400).down(600,90).flat(700).mark('sp2').flat(300).mark('c3').flat(300).waves(2,1000,80).flat(400).mark('sp3').flat(300).mark('c4').flat(1700).mark('sp4').flat(1500); extTB(t,6000); t.flat(900); return t; },
  dark:false,
  story:{start:L2('Deeper in, the forest ground was cold and hard.','숲은 깊이 들어갈수록 땅이 식어서 굳어 있었습니다.'),candle:L2('Light the little candle to warm the ground again.','몽당초에 불을 붙이면 굳은 땅이 다시 말랑해집니다.'),
    why:L2('The forest was cold because the fire at the top had grown small.','숲이 식는 까닭은 꼭대기의 불이 작아졌기 때문이었습니다.'),exit:L2('Warm light spread through the forest again.','숲에 다시 따뜻한 빛이 번졌습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0);
    const cold=(x0,x1,cx)=>{ zone('cold',x0,x1); candle(cx,x0,x1); };
    cold(M.c1+150,M.c1+1400,M.c1+150); at(M.c1-300,()=>story('candle')); GL(M.c1+300,M.c1+1300,7); frost(M.c1+800);
    spring(M.sp1); cold(M.c2+100,M.c2+1700,M.c2+100); GL(M.c2+200,M.c2+1600,8); block(M.c2+1000,52,64); hid(M.c2+1200,320); orb(M.c2+1100,180,30);
    spring(M.sp2); cold(M.c3+100,M.c3+2400,M.c3+100); frost(M.c3+700); frost(M.c3+1500,{ph:1}); GA(M.c3+200,M.c3+2300,12,60,40); at(M.c3+1200,()=>story('why'));
    spring(M.sp3); cold(M.c4+100,M.c4+900,M.c4+100); cold(M.c4+950,M.c4+1700,M.c4+950); soldier(M.c4+600,{range:30}); orb(M.c4+1300,200,30,{friend:1}); GL(M.c4+200,M.c4+1600,9); hid(M.c4+1750,0); thick(M.c4+1750,90,110,2,{friend:0});
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+200,M.sp4+1400,7); }
});

defStage('s44',{en:'Fading Fire',ko:'꺼져 가는 불'},{
  terrain(){ const t=TB(500); t.flat(900).mark('sp0').flat(300).mark('ch').down(1200,120).flat(400).waves(2,900,70).mark('sp1').flat(300).down(1300,130).flat(300).up(400,60).flat(500).mark('sp2').flat(300).down(1400,140).waves(2,900,60).mark('end').flat(400).mark('sp3').flat(1500); extTB(t,4000); t.flat(900); return t; },
  dark:true,
  story:{start:L2('Through the trees, Wakppu Ball looked up at the Great Candle\'s flame for the first time. It was not raging. It was trembling.','나무 사이로 큰 초의 불꽃을 처음 올려다보았습니다. 불꽃은 무섭게 타오르지 않고 가물가물 떨리고 있었습니다.'),
    chase:L2('Darkness is coming from behind! Follow the little candles!','어둠이 뒤에서 밀려옵니다! 몽당초 불빛을 따라 달리세요!'),safe:L2('The little candles held back the dark.','몽당초들이 어둠을 막아 주었습니다.'),exit:L2('Ahead stood a big Mallang wearing a wax crown.','앞에는 왁스 왕관을 쓴 커다란 말랑이가 서 있었습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); GL(500,1100,5);
    chase('dark',M.ch,M.end,{v:420,acc:7,vmax:600,lag:1150});
    for(let x=M.ch+300;x<M.end;x+=700) candle(x,null,null);
    let x=M.ch+500; for(let i=0;i<14;i++,x+=420){ if(i%4===3) frost(x,{range:10}); else if(i%2) orb(x,120,30); else block(x,52,66); }
    GL(M.ch+200,M.end,18); spring(M.sp1); spring(M.sp2); hid(M.sp1+700,380); orb(M.sp1+600,200,30); hid(M.sp2+900,0); thick(M.sp2+900,90,110,2,{friend:0});
    spring(M.sp3); cluster(M.sp3+600); GL(M.sp3+200,M.sp3+1400,7); }
});

// ════════ 월드 5 딸깍 탑: 딸깍 ════════
defStage('s51',{en:'Keycap Stairs',ko:'키캡 계단'},{
  terrain(){ const t=TB(620); t.flat(900).mark('sp0').flat(300).mark('k1').flat(1300).mark('sp1').flat(300).mark('k2').flat(1500).mark('sp2').flat(300).mark('k3').flat(1700).mark('sp3').flat(300).mark('k4').flat(1600).mark('sp4').flat(1500); extTB(t,7000); t.flat(900); return t; },
  story:{start:L2('The tower was stacked with giant keycaps.','탑은 커다란 키캡으로 쌓여 있었습니다.'),key:L2('Press a keycap: click, click. Let go and it pops you up!','키캡을 누르면 딸깍딸깍 들어가고, 떼면 위에 있는 것을 튕겨 올립니다!'),
    exit:L2('Rainbow\'s colors chimed like a keyboard.','무지개의 색이 건반처럼 울렸습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); at(M.k1-300,()=>story('key'));
    const stairs=(x,n,h0,dh)=>{ const ks=[]; for(let i=0;i<n;i++) ks.push(keycap(x+i*124,124,h0+i*dh)); return ks; };
    stairs(M.k1+100,4,60,70); GL(M.k1,M.k1+700,4,240); orb(M.k1+500,480,30,{friend:1}); soldier(M.k1+1000,{range:30});
    spring(M.sp1); stairs(M.k2+100,5,70,70); hid(M.k2+800,560); GA(M.k2+100,M.k2+900,6,300,60); tower(M.k2+1200,3,56,42);
    spring(M.sp2); stairs(M.k3+100,3,80,90); stairs(M.k3+800,3,80,90); orb(M.k3+650,420,30,{loot:2}); soldier(M.k3+1500,{range:20}); GA(M.k3+100,M.k3+1400,9,320,60);
    spring(M.sp3); stairs(M.k4+100,6,60,60); orb(M.k4+1000,560,30,{friend:1}); hid(M.k4+1300,0); thick(M.k4+1300,90,110,2,{friend:0});
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+200,M.sp4+1400,8); }
});

defStage('s52',{en:'Beat Switches',ko:'박자 스위치'},{
  terrain(){ const t=TB(620); t.flat(900).mark('sp0').flat(300).mark('g1').flat(1400).mark('sp1').flat(300).mark('g2').flat(1600).mark('sp2').flat(300).mark('g3').flat(1800).mark('sp3').flat(300).mark('g4').flat(1600).mark('sp4').flat(1500); extTB(t,7000); t.flat(900); return t; },
  story:{start:L2('The whole tower moved to the army\'s march.','탑 전체가 행진곡에 맞춰 움직였습니다.'),beat:L2('The gates rise and fall on the beat. Listen, then roll through.','문은 박자에 맞춰 오르내립니다. 박자를 듣고 지나가세요.'),
    exit:L2('The march grew louder above.','위에서 행진곡이 점점 크게 들렸습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); at(M.g1-300,()=>story('beat'));
    beatGate(M.g1+300,70,300,2,0); beatGate(M.g1+800,70,300,2,0.5); GL(M.g1,M.g1+1300,7);
    spring(M.sp1); beatGate(M.g2+300,70,320,2,0); beatGate(M.g2+700,70,320,2,0.5); beatGate(M.g2+1100,70,320,1,0); orb(M.g2+900,300,30,{friend:1}); GL(M.g2,M.g2+1500,8); hid(M.g2+1450,320);
    spring(M.sp2); for(let i=0;i<4;i++) beatGate(M.g3+250+i*350,70,330,2,i*0.25); soldier(M.g3+1650,{range:20}); GL(M.g3,M.g3+1700,9); dripper(M.g3+700,330,2,0.5);
    spring(M.sp3); for(let i=0;i<3;i++) beatGate(M.g4+250+i*400,70,340,1,i%2?0.5:0); keycap(M.g4+1400,120,90); orb(M.g4+1400,420,30,{loot:2}); hid(M.g4+1500,0); thick(M.g4+1500,90,110,2,{friend:0}); GL(M.g4,M.g4+1300,7);
    spring(M.sp4); cluster(M.sp4+600,true); GL(M.sp4+200,M.sp4+1400,8); }
});

defStage('s53',{en:'The Army\'s March',ko:'군단의 행렬'},{
  terrain(){ const t=TB(500); t.flat(900).mark('sp0').flat(300).mark('a1').down(2600,260).flat(500).mark('sp1').flat(300).mark('a2').down(2600,240).flat(500).mark('sp2').flat(300).mark('a3').down(2600,240).flat(600).mark('sp3').flat(1700); extTB(t,4000); t.flat(900); return t; },
  story:{start:L2('Soldiers climbed the stairs in an endless line.','병사들이 끝없이 줄지어 계단을 오르고 있었습니다.'),march:L2('Chain them all! Every freed friend joins the song.','연달아 풀어 주세요! 풀려난 말랑이들이 뒤따르며 노래가 커집니다.'),
    exit:L2('By the top of the tower, the whole land was singing. Only one bar of the song was missing.','탑을 다 올랐을 때에는 온 나라의 말랑이가 함께 노래하고 있었습니다. 그 노래에는 꼭 한 마디가 비어 있었습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); at(M.a1-300,()=>story('march'));
    const line=(x0,n,gap,kinds)=>{ for(let i=0;i<n;i++){ const x=x0+i*gap, k=kinds[i%kinds.length]; if(k==='s') soldier(x,{range:12,ph:0}); else if(k==='w') wick(x,-1,{range:8}); else if(k==='f') frost(x,{range:10}); else if(k==='o') orb(x,110,30); else block(x,50,60); } };
    line(M.a1+300,12,200,['s','s','o','s','b']); GL(M.a1,M.a1+2600,14,40);
    spring(M.sp1); line(M.a2+300,12,200,['s','f','o','s','w','b']); GL(M.a2,M.a2+2600,14,40); hid(M.a2+1300,330); orb(M.a2+1200,200,30);
    spring(M.sp2); line(M.a3+300,13,190,['s','w','s','f','o','s']); dripper(M.a3+800,320,2,0); dripper(M.a3+1600,320,2,0.5); GL(M.a3,M.a3+2600,14,40); hid(M.a3+2700,0); thick(M.a3+2700,90,110,2,{friend:0});
    spring(M.sp3); cluster(M.sp3+600,true); GL(M.sp3+200,M.sp3+1500,8); hid(M.sp3+1300,320); }
});

defStage('s54',{en:'Wax Falls',ko:'촛농 폭포'},{
  terrain(){ const t=TB(2200); t.flat(900).mark('sp0').flat(300).mark('ch')
    .flat(200).step(120).flat(300).mark('z1').flat(500).step(120).flat(200).mark('sp1').flat(350).step(120).flat(300).mark('z2').flat(600).step(130).flat(200).mark('sp2').flat(350)
    .step(120).flat(300).mark('z3').flat(500).step(130).flat(200).mark('sp3').flat(350).step(120).flat(300).mark('z4').flat(600).step(130).flat(200).mark('end').flat(500).mark('sp4').flat(1200); return t; },
  pitY:3800,
  story:{start:L2('Wax was pouring down the tower like a waterfall.','탑 위에서 촛농이 폭포처럼 쏟아지고 있었습니다.'),chase:L2('Climb against the falls! Switch friends at each spring.','폭포를 거슬러 오르세요! 샘마다 동료가 바뀝니다.'),safe:L2('They reached the door at the very top.','꼭대기 문 앞에 닿았습니다.'),
    exit:L2('Behind the door, the Great Candle was waiting.','문 너머에서 큰 초가 기다리고 있었습니다.')},
  build(M){ spring(300); spring(M.sp0); hid(140,0); GL(500,1100,5);
    chase('rise',M.ch,M.end,{v:55,acc:1,vmax:105,lag:700});
    spring(M.sp1,{comp:'torr'}); spring(M.sp2,{comp:'sparkle'}); spring(M.sp3,{comp:'chewy'});
    // 구간마다 그 동료의 성질이 필요하다: 두꺼운 벽(또르), 여럿 한꺼번에(반짝이), 높은 곳(쫀득이), 두 번 금(무지개)
    thick(M.z1+200,90,150,2,{friend:1}); dripper(M.z1+350,260,2,0);
    thick(M.z2+250,90,150,2,{friend:2}); cluster(M.z2+100);
    zone('bouncy',M.z3,M.z3+400); orb(M.z3+250,420,30,{friend:1}); stickyWall(M.z3+520,gY(M.z3)-200,260,50);
    thick(M.z4+250,100,160,3,{friend:3}); dripper(M.z4+100,260,1,0);
    GL(M.ch,M.end,16,40); hid(M.z2+500,380); hid(M.end-200,0);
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
function bossHit(B,ix,iy,big){ stop(big?0.12:0.08); shake=Math.max(shake,big?16:10); sndCrack(big?2:1,1); vib(big?[30,20,50]:[18,14,24]); bursts.push({x:ix,y:iy,t:0,r:big?160:90,ring:true,gold:big}); puff(ix,iy,12,'rgba(255,252,244,.95)',260,0.55,7,200); sparkle(ix,iy,big?18:8);
  for(let k=0;k<(big?14:6);k++){ const q=rnd(6,13); pushShard([[-q,-q*0.6],[q,-q*0.4],[q*0.5,q],[-q*0.7,q*0.6]],ix+rnd(-20,20),iy+rnd(-20,20),B.shellCol||'#f3e6d4',B.o.x,B.o.y,rnd(-300,300),-rnd(100,400),0.95); }
  combo=(comboT>0?combo+1:1); comboT=2; fever=Math.min(1,fever+0.25); feverT=T; if(AC) bell(Math.min(combo+2,9),qt(),0.18); say(big?'yahoo':'giggle'); }
function nope(b,h){ solid(b,h,0.7); sndTock(1); b.inv=Math.max(b.inv,0.15); puff(b.x-h.nx*b.r,b.y-h.ny*b.r,5,'rgba(255,255,255,.9)',140,0.3,4,0); }
function bossDefeat(B,comp){ if(B.dead) return; B.dead=true; B.o.alive=false; const x=B.o.x, y=B.o.y;
  confetti(60); bursts.push({x,y,t:0,r:260,ring:true,gold:true}); sparkle(x,y,40); stop(0.2); shake=Math.max(shake,22); sndBurst(); vib([40,30,80]);
  if(comp){ if(!PROG.comps.includes(comp)) PROG.comps.push(comp); saveProg(); const c=COMPS[comp]; friends.push({x,y,vx:0,vy:-520,r:34,col:c.in,t:0,hops:0,sq:0,sung:false,notes:[0,2,4,7,9].slice(0,4)}); stage.cols.push(c.in); }
  story('defeat'); setTimeout(()=>{ if(LV&&LV.boss&&!stage.cleared) clearStage(); },comp?3600:2000); }

// 1. 풍선 대장: 땅에 내려앉을 때 돌진, 떠 있을 때 아래에서 쏘아 맞히기, 어지러울 때 아무렇게나
defBoss('b1',{music:'bgm_boss',
  story:{start:L2('The Balloon General blocked the end of the hill, wrapped in three layers of wax.','언덕 끝에서 풍선 대장이 세 겹의 왁스를 두르고 길을 막았습니다.'),l1:L2('When it lands, dash straight into it!','땅에 내려앉을 때 돌진해서 들이받으세요!'),
    l2:L2('Now launch up into its belly from below!','이번에는 아래에서 쏘아 올려 배를 맞히세요!'),l3:L2('It\'s dizzy! Hit it any way you can!','어지러워합니다! 아무렇게나 맞히세요!'),
    defeat:L2('From inside the last layer came a Mallang full of sparkles, singing its name: Sparkle!','마지막 겹 속에서 반짝이를 가득 품은 말랑이가 나와 제 이름을 노래했습니다. 반짝이였습니다.'),
    exit:L2('Sparkle became the first friend to ride inside Wakppu Ball\'s shell. It was warm in there.','반짝이는 왁뿌볼의 첫 동료가 되었습니다. 껍질 안은 따뜻했고 저를 잊지도 않았습니다.')},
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
        eyes(0,-o.r*0.15,o.r*0.9,B.layer>=2?'sleep':(B.ph==='ground'?'shock':'angry'),0,0,false);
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
  story:{start:L2('The Great Slurp of the swamp wanted to swallow everything.','늪의 대장 큰 슬랑이는 무엇이든 삼키려 들었습니다.'),tip:L2('Cling to the walls to dodge. When it opens wide, launch into the hard core!','벽에 붙어 덮치기를 피하고, 입을 크게 벌리면 몸속의 굳은 핵을 쏘아 맞히세요!'),
    defeat:L2('The core cracked, and out rolled a round little Mallang: Torr! Wakppu Ball tried to sing along, but only a breath came out.','핵이 깨지자 구슬처럼 동글동글한 말랑이가 또르르 굴러 나왔습니다. 또르였습니다. 왁뿌볼도 따라 불러 보았지만 이번에도 바람 소리만 났습니다.'),
    exit:L2('Torr joined the journey.','또르가 길동무가 되었습니다.')},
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
        eyes(0,-o.r*0.45,o.r*0.8,B.ph==='open'?'shock':'angry',clamp((focus().x-o.x)/400,-1,1),0,false);
        if(B.open>0){ ctx.fillStyle='rgba(90,50,120,'+(0.85*B.open)+')'; ctx.beginPath(); ctx.ellipse(0,-o.r*0.05,o.r*0.45*B.open,o.r*0.2*B.open,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,230,120,'+(0.8*B.open)+')'; ctx.lineWidth=4; ctx.setLineDash([8,8]); ctx.lineDashOffset=-T*30; ctx.beginPath(); ctx.arc(0,cy,60,0,TAU); ctx.stroke(); ctx.setLineDash([]); }
        ctx.restore(); }};
    o.onHit=(b,h,pw)=>{ if(B.dead) return 'done'; const cy=o.y+o.r*0.22, dc=Math.hypot(b.x-o.x,b.y-cy);
      if(B.ph==='open'&&pw>260&&dc<46+b.r+70){ B.core--; solid(b,h,0.9); b.vy=-700; bossHit(B,b.x,b.y,B.core<=0); if(B.core<=0) bossDefeat(B,'torr'); else { B.ph='hop'; B.t=0; B.vx=(Math.sign(o.x-b.x)||1)*500; B.vy=-900; } return 'done'; }
      solid(b,h,0.95); b.vy=Math.min(b.vy,-380); sndSquish(0.8); return 'done'; };
    MECH.boss=B; at(600,()=>story('tip')); }});

// 3. 구슬 뱀: 굴러오는 구슬 줄을 뛰어넘고, 지나간 꼬리의 왁스 매듭을 부순다
defBoss('b3',{music:'bgm_boss',
  story:{start:L2('At the end of the valley coiled the Marble Serpent, a long string of marbles.','골짜기 끝에는 구슬을 줄줄이 꿴 구슬 뱀이 있었습니다.'),tip:L2('Jump over the marbles, then smash the wax knot on its tail!','굴러오는 구슬 줄을 뛰어넘고, 꼬리의 왁스 매듭을 부수세요!'),
    defeat:L2('The last knot broke. The string holding the marbles was a long, stretched-out Mallang: Chewy!','꼬리의 왁스 매듭을 부수고 보니, 구슬을 꿰고 있던 줄은 길게 늘어난 말랑이 쫀득이였습니다.'),exit:L2('Chewy bounced along with the group.','쫀득이가 통통 튀며 일행에 합류했습니다.')},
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
        eyes(P[0][0],P[0][1]-4,34,'angry',B.dir,0,false);
        ctx.strokeStyle='#f6a9c5'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(P[P.length-1][0],P[P.length-1][1]); ctx.lineTo(knot.x,knot.y); ctx.stroke();
        if(knot.alive){ ctx.save(); ctx.translate(knot.x,knot.y); ctx.fillStyle='#efe2cf'; ctx.beginPath(); ctx.arc(0,0,knot.r,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3; ctx.stroke(); ctx.strokeStyle='#e98aae'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(-20,-16); ctx.quadraticCurveTo(10,0,-20,16); ctx.moveTo(20,-16); ctx.quadraticCurveTo(-10,0,20,16); ctx.stroke(); ctx.strokeStyle='rgba(255,200,90,'+(0.5+0.4*PULSE)+')'; ctx.lineWidth=3; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(0,0,knot.r+10,0,TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); } }};
    knot.onHit=(b,h,pw)=>{ if(B.dead||B.wait>0) return 'done'; const vn=b.vx*h.nx+b.vy*h.ny; if(pw>200&&vn<-40){ B.knots--; solid(b,h,0.6); b.vy=Math.min(b.vy,-560); bossHit(B,knot.x,knot.y,B.knots<=0);
        if(B.knots<=0) bossDefeat(B,'chewy'); else { B.speed+=70; B.dir*=-1; B.x=B.dir>0?-300:3900; B.trail=[]; B.wait=1.6; } } else solid(b,h,0.5); return 'done'; };
    MECH.boss=B; at(600,()=>story('tip')); }});

// 4. 왕말랑이: 튕겨 내는 배를 발판 삼아 머리 위의 왁스 왕관을 부순다
defBoss('b4',{music:'bgm_boss',
  story:{start:L2('King Mallang wore a crown of wax and bounced everything away.','왕말랑이는 왁스 왕관을 쓰고 무엇이든 튕겨 냈습니다.'),tip:L2('Bounce off its belly to reach the crown on top!','튕겨 내는 배를 발판 삼아 머리 위 왕관을 부수세요!'),
    defeat:L2('The crown shattered, and Rainbow flowed out. Now there were five of them.','왕관이 깨지자 그 안에 갇혀 있던 무지개가 흘러나왔습니다. 일행은 다섯이 되었습니다.'),exit:L2('Ahead, the Click Tower rose up to the top of the land.','앞에는 나라 꼭대기까지 이어진 딸깍 탑이 솟아 있었습니다.')},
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
        eyes(0,-body.r*0.35,body.r*0.75,'angry',clamp((focus().x-body.x)/400,-1,1),0,false); ctx.restore();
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
  story:{start:L2('At the top stood the Great Candle, wrapped in layer upon layer of wax, as big as a mountain.','꼭대기의 큰 초는 긁어모은 왁스를 겹겹이 두르고 산처럼 커져 있었습니다.'),
    tip:L2('Each layer gives way to a different friend. Step into a colored spring to switch!','겹마다 부서지는 동료가 다릅니다. 색깔 샘에 들어가 동료를 바꾸세요!'),
    wick:L2('When the thick layers fell, everyone saw it: a tiny flame, bean-sized, about to go out.','두꺼운 겹이 모두 떨어졌을 때 모두가 보았습니다. 심지 끝에서 불꽃이 콩알만 하게 남아 꺼져 가고 있었습니다.'),
    why:L2('The Great Candle had gathered wax so it would never shrink. But that very wax was smothering its fire.','큰 초는 작아지지 않으려고 왁스를 모았지만, 바로 그 왁스가 제 불을 덮어 끄고 있었던 것입니다.'),
    tap:L2('Tap Wakppu Ball. Show what really keeps you safe.','왁뿌볼을 톡 치세요. 지켜 주는 것이 무엇인지 보여 줄 때입니다.')},
  build(M){ const cx=2350, gy=gY(cx);
    for(const [x,c] of [[360,'wakppu'],[1000,'torr'],[1600,'sparkle'],[3100,'chewy'],[3700,'rainbow']]) if(PROG.comps.includes(c)||c==='wakppu'||UNLOCK_ALL) spring(x,{comp:c});
    launcher(1250,60,-62,1450); launcher(3450,60,-118,1450); GL(700,1000,3); GL(3300,3600,3);
    const body={x:cx-110,y:gy-980,w:220,h:1040,candle:true}; rocks.push(body);
    const ring=(y,need,hp,col)=>{ const o=addWax(bossBase({type:'boss',x:cx,w:340,h:84,thr:1e9,col,hp})); o.y=gy-y; o.need=need; o.cr=[]; o.ring=true; return o; };
    const rings=[ring(60,'torr',2,'#e7dcc9'),ring(240,'sparkle',2,'#efe3cf'),ring(470,'chewy',2,'#f3e8d6'),ring(700,'rainbow',2,'#f6ecdc'),ring(900,'wakppu',2,'#f9f1e4')];
    const B={o:rings[0],rings,body,cx,phase:'rings',t:0,drop:2,lump:null,shard:null,shellCol:'#efe3cf',
      step(dt){ B.t+=dt; const f=focus();
        if(B.phase==='rings'){ B.drop-=dt; if(B.drop<=0){ B.drop=1.3; const x=f.x+rnd(-260,260); MECH.hot.push({x,y:gy-1100,vy:200,r:12,life:4}); }
          if(rings.every(o=>!o.alive)){ B.phase='wick'; B.t=0; story('wick'); } }
        if(B.phase==='wick'){ if(B.t>4.2&&!B.why){ B.why=true; story('why'); } if(B.t>9){ B.phase='wait'; story('tap'); LV.tap=[0,1e9]; stats.scattered=false; } }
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
        if(B.phase==='rings') eyes(cx,top+300,120,'sleep',0,0,false); else if(sh<0.6) eyes(cx,top+Math.min(300,(gy-top)*0.4),120,B.phase==='ending'?'happy':'shy',0,0,false);
        for(const o of rings){ if(!o.alive) continue; ctx.save(); ctx.translate(o.x,o.y); const c=COMPS[o.need]; ctx.fillStyle=o.col; rr(-o.w/2,-o.h/2,o.w,o.h,30); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=4; ctx.stroke();
          ctx.fillStyle=c.in; ctx.globalAlpha=0.85; for(let i=-2;i<=2;i++){ ctx.beginPath(); ctx.arc(i*60,0,13,0,TAU); ctx.fill(); } ctx.globalAlpha=1;
          if(o.flash>0){ ctx.strokeStyle='rgba(255,255,255,'+o.flash+')'; ctx.lineWidth=8; rr(-o.w/2-6,-o.h/2-6,o.w+12,o.h+12,34); ctx.stroke(); o.flash-=0.04; }
          ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; for(const l of o.cr){ ctx.beginPath(); ctx.moveTo(l[0][0],l[0][1]); for(let i=1;i<l.length;i++) ctx.lineTo(l[i][0],l[i][1]); ctx.stroke(); } ctx.restore(); }
        if(B.shard){ ctx.fillStyle='#fbefd9'; ctx.save(); ctx.translate(B.shard.x,B.shard.y); ctx.rotate(T*12); ctx.beginPath(); ctx.moveTo(-10,-6); ctx.lineTo(12,-4); ctx.lineTo(4,10); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.restore(); }};
    for(const o of rings){ o.onHit=(b,h,pw)=>{ const vn=b.vx*h.nx+b.vy*h.ny; const ok=COMPID===o.need&&o.need!=='sparkle'&&o.need!=='rainbow'&&pw>230&&vn<-40&&(o.need!=='torr'||b.dash);
        if(ok){ o.hp--; addCrack(o,b.x-h.nx*b.r,b.y-h.ny*b.r); solid(b,h,0.6); b.vy=Math.min(b.vy,-480); bossHit(B,b.x,b.y,o.hp<=0); if(o.hp<=0) ringBreak(B,o); }
        else { nope(b,h); o.flash=1; } return 'done'; };
      o.onBurst=(dist)=>{ if((o.need==='sparkle'&&COMPID==='sparkle')||(o.need==='rainbow'&&COMPID==='rainbow')){ o.hp-=o.need==='rainbow'?2:1; addCrack(o,o.x+rnd(-80,80),o.y); bossHit(B,o.x,o.y,o.hp<=0); if(o.hp<=0) ringBreak(B,o); } else o.flash=1; }; }
    B.lump=true; MECH.boss=B; at(500,()=>story('tip')); }});
function ringBreak(B,o){ o.alive=false; shardsRect(o,o.x,o.y,0,-200); confetti(16); sndCrack(2,1.1); sndTinkle(); }
// 마지막 입력: 스스로 껍질을 터뜨리면 튄 조각이 이름이 든 마지막 왁스 덩이에 가 닿는다
function finaleBurst(){ const B=MECH.boss; if(!B||B.phase!=='wait') return false; B.phase='shard'; B.shard={x0:ball.x,y0:ball.y,x:ball.x,y:ball.y,t:0}; return true; }
function finaleName(B){ B.lump=false; B.phase='name'; B.t=0; const cx=B.cx, y=gY(cx)-1010;
  bursts.push({x:cx,y,t:0,r:200,ring:true,gold:true}); sparkle(cx,y,40); sndCrack(1,1); stop(0.25); shake=Math.max(shake,14); vib([30,40,30,40,120]);
  // 이름의 노래: 처음 듣는데도 한 번도 잊은 적이 없는 노래
  if(AC){ if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.3); playSting('sting_name'); ensureS('bgm_ending'); }
  B.nameT=0; }

// ════════ 3-4의 갇힘과 구출: 동료가 되어 왁뿌볼을 가둔 껍질을 세 번 부순다 ════════
function captureHero(x){ if(state!=='shell'&&state!=='flesh') return; const keep=curSize(), prev=COMPID, hx=x+60;
  if(state==='flesh') toShell(hx,keep); ball.x=hx; ball.vx=0; ball.vy=0; story('caught'); shake=Math.max(shake,14); sndCrack(2,1); vib([40,30,60]); if(press){ press=null; pressStop(); }
  const cage=addWax({type:'thick',x:hx,w:200,h:200,hp:3,thr:280,friend:0,loot:0,col:'#efe4d4',hero:true}); cage.y=gY(hx)-cage.h/2;
  const helper=PROG.comps.includes('torr')?'torr':(PROG.comps.includes('sparkle')?'sparkle':'wakppu');
  const C=MECH.captured={cage,keep,prev,x:hx,t:0,ph:'caught',helper};
  cage.onBreak=()=>{ if(MECH.captured===C){ C.ph='freed'; C.t=0; } }; }
function stepCapture(dt){ const C=MECH.captured; if(!C) return; C.t+=dt;
  if(C.ph==='caught'){ if(state==='shell'){ ball.x=C.x; ball.y=C.cage.y; ball.vx=ball.vy=0; } if(C.t>1.8){ C.ph='rescue'; story('rescue'); setComp(C.helper,true); toShell(C.x-650,10); ball.vx=240; } }
  else if(C.ph==='freed'&&C.t>0.4){ MECH.captured=null; story('freed'); setComp(C.prev,true); toShell(C.x,C.keep); ball.vy=-320; } }

// ════════ 엔딩: 불을 살리고, 큰 초가 집집의 작은 등불로 나뉘고, 잔치가 열린다 ════════
const ENDING=L2(['Chorong. The name that had leaked out through the crack had been carried all the way here in the candle wax.','The friends sang the name, and then the whole land sang it. The empty bar of the song was finally filled.','Granny Candle-Stub came and passed her little flame to the Great Candle\'s wick.','After a long while, the Great Candle split itself into many little candles.','Every Mallang carried one home. That night, a light came on in every house.','The land was brighter and warmer than it had ever been with one big fire.','At the party, Chorong\'s new shell had a crack again. Through it, the light inside glowed like a lantern.'],
  ['초롱. 금 사이로 새어 나갔던 이름이 촛농에 묻어 여기까지 실려 와 있었던 것입니다.','친구들이 그 이름을 따라 불렀고, 온 나라의 말랑이가 따라 불렀습니다. 비어 있던 노래의 한 마디가 채워졌습니다.','몽당초 할멈이 다가와 제 작은 불을 큰 초의 심지에 옮겨 주었습니다.','큰 초는 오래 생각한 끝에 스스로 수많은 작은 초로 나뉘었습니다.','말랑이들은 작은 초를 하나씩 안고 집으로 돌아갔고, 그날 밤 집집마다 불이 켜졌습니다.','큰 불 하나가 있던 때보다 나라는 더 밝고 따뜻했습니다.','잔치에서 다시 입은 초롱의 껍질에는 이번에도 금이 하나 가 있었고, 그 틈으로 속의 빛이 등불처럼 새어 나왔습니다.']);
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
function showEndCard(){ capQ=[]; clearTimeout(capTimer); capEl.style.opacity=0; const el=document.getElementById('endcard'); el.hidden=false; document.getElementById('endT').textContent=tr('theEnd'); document.getElementById('endS').textContent=tr('thanks'); }

// ════════ 진행, 결과, 다음 스테이지 ════════
loadBest=function(){ const id=LV?LV.id:'s11', s=PROG.st[id]||{}; return {v:s.b||0,t:s.t||0}; };
saveBest=function(got,sec){ const id=LV.id, o=loadBest(); const now=o.v|(got[0]?1:0)|(got[1]?2:0)|(got[2]?4:0), best=!o.t||sec<o.t; PROG.st[id]={b:now,t:best?sec:o.t}; saveProg(); showBest(); return {newBits:now&~o.v,best:best&&!!o.t,first:!o.v}; };
showBest=function(){ let n=0,tot=0; for(const w of ORDER) for(const id of w){ if(id[0]==='b') continue; tot+=3; n+=nStamps(stBits(id)); } const e=document.getElementById('best11'); if(e) e.textContent=n+'/'+tot; };
function worldStamps(w){ let n=0; for(const id of ORDER[w-1]) if(id[0]!=='b') n+=nStamps(stBits(id)); return n; }
function unlocked(id){ if(UNLOCK_ALL) return true; const w=worldOf(id), i=ORDER[w-1].indexOf(id);
  if(w>1&&!(stBits(ORDER[w-2][4])&1)) return false;
  if(i===0) return true; if(i===4) return !!(stBits(ORDER[w-1][3])&1)&&worldStamps(w)>=7;
  return !!(stBits(ORDER[w-1][i-1])&1); }
buildRoute=function(){ const w=LV.world||1, ids=ORDER[w-1]; let h='';
  ids.forEach((id,i)=>{ const done=!!(stBits(id)&1), cur=id===LV.id, nx=!done&&unlocked(id); if(i) h+='<div class="ln'+(done?' done':'')+'"></div>'; h+='<div class="nd'+(done||cur?' done':nx?' next':'')+(i===4?' boss':'')+'">'+(i===4?'<svg width="18" height="18" viewBox="0 0 24 24"><path d="M4 18l2-10 4 5 2-8 2 8 4-5 2 10z" fill="'+(done?'#e0860f':'#c9b9a2')+'"/></svg>':w+'-'+(i+1))+'</div>'; });
  const need=Math.max(0,7-worldStamps(w)); h+='<small>'+(LV.boss?nm(BOSSNAME[LV.id]):(need&&!(stBits(ids[4])&1)?tr('bossLock',need):tr('stamps')+' '+worldStamps(w)+'/12'))+'</small>'; document.getElementById('route').innerHTML=h; };
{ // 결과 화면의 버튼: 다음, 다시 하기, 지도
  const bt=document.getElementById('rbtns'); const nx=document.createElement('button'); nx.className='main'; nx.id='bNext'; nx.innerHTML='<i class="nx"></i><span data-t="next">Next</span>'; bt.insertBefore(nx,bt.firstChild);
  document.getElementById('bAgain').classList.remove('main');
  nx.onclick=()=>{ const n=nextOf(LV.id); if(LV.id==='b5') { openMap(); return; } if(n&&unlocked(n)) startLevel(n); else openMap(); };
  document.getElementById('bAgain').onclick=()=>startLevel(LV.id);
  const tt=document.getElementById('bToTitle'); tt.querySelector('span').dataset.t='map'; tt.onclick=()=>openMap(); }
const _showResult=showResult;
showResult=function(got,sec){ _showResult(got,sec);
  const lab=LV.boss?[nm(BOSSNAME[LV.id]),tr('noFall'),tr('fast')]:null;
  if(lab){ document.querySelector('#st0 b').textContent=lab[0]; document.getElementById('st1l').textContent=lab[1]; document.getElementById('st2l').textContent=lab[2]; }
  document.querySelector('#rleft .rname, .rname').textContent=(LV.boss?tr('bossT')+' · ':LV.world+'-'+(ORDER[LV.world-1].indexOf(LV.id)+1)+' ')+nm(LV.name);
  const n=nextOf(LV.id), nb=document.getElementById('bNext'); nb.style.display=(LV.id==='b5'||!n||!unlocked(n))?'none':''; };
const _clearStage=clearStage;
clearStage=function(){ if(LV.boss){ stage.hidden=stage.noFall?3:0; stage.maxSize=Math.max(stage.maxSize,(T-stage.t0)<120?20:1); } if(LV.id==='b5') return; _clearStage(); };

// ════════ 스테이지 불러오기에 기믹 붙이기 ════════
const _loadLevel=loadLevel;
loadLevel=function(id){ resetMech(); const L=LEVELS[id]; TH=THEMES[L.world||1]||THEMES[1]; if(!L.lift) L.lift=[0,0];
  if(LV&&LV.music!==L.music&&bgm) stopBgm();
  _loadLevel(id); MECH.pitY=L.pitY||1600;
  if(L.boss) LV.tap=null;
  if(id!=='s11'&&id!=='play'){ setComp(PROG.sel&&PROG.comps.includes(PROG.sel)?PROG.sel:'wakppu'); toShell(L.start,1); stage.wore=true; } else setComp('wakppu');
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
function openMap(w){ hideResult(); titleOn=true; uiEl.hidden=true; rescueEl.hidden=true; titleEl.hidden=true; paused=false; pauseEl.hidden=true; capQ=[]; capNext(); stopSting(); setTimeout(mixBgm,0);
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
  const need=Math.max(0,7-worldStamps(w)); document.getElementById('mHint').textContent=(stBits(ORDER[w-1][3])&1)&&need&&!unlocked(ORDER[w-1][4])?tr('bossLock',need):'';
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
{ const hs=location.hash.slice(1); if(hs&&LEVELS[hs]){ titleOn=false; titleEl.hidden=true; uiEl.hidden=false; loadLevel(hs); } }
Object.defineProperties(window.__g,Object.getOwnPropertyDescriptors({burstShell:(a,b,c)=>burstShell(a,b,c),MECH,LEVELS,ORDER,PROG,setComp,get COMPID(){return COMPID;},openMap,startLevel:id=>startLevel(id),unlocked,captureHero,finaleBurst,get rocks(){return rocks;}}));

// ════════ 보스 체력 표시: 가운데 위, 이름과 남은 겹 ════════
function bossLeft(){ const B=MECH.boss; if(!B) return [0,1];
  if(LV.id==='b1') return [Math.max(0,6-(B.layer*2+B.hits)),6]; if(LV.id==='b2') return [B.core,3]; if(LV.id==='b3') return [B.knots,3]; if(LV.id==='b4') return [B.hp,3];
  if(LV.id==='b5'){ const n=B.rings.reduce((a,o)=>a+(o.alive?Math.max(0,o.hp):0),0); return [n+(B.lump?1:0),11]; } return [0,1]; }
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
  el.addEventListener('pointerdown',e=>{ e.stopPropagation();
    if(stage===0){ stage=1; t1=performance.now(); audioInit(); el.classList.add('id'); setTimeout(hsChime,120); setTimeout(()=>{ if(stage===1) finish(); },2700); }
    else if(performance.now()-t1>900) finish(); });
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

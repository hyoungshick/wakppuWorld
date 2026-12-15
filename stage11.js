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

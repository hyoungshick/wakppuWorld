// ════════ 놀이기구가 놓이는 자리: 판마다 하나씩, 그 판에만 있는 탈것 ════════
// 여러 판에 되풀이되던 장면(무너지는 다리, 오르막 행렬, 승강기...)을 덜어 낸 자리에 놓는다. 세 토막으로 짠다.
//   숨 고르기  적도 상자도 없는 조용한 길. 샘 하나. 멀리 큰 초가 보인다
//   절정      탈것. 앞에서 짧게 한 번 겪고(작은 것), 곧바로 크게 한 번
//   마무리    내려앉는 자리에 와르르 무너질 더미
// 탈것을 타지 않아도(속살이거나 지나쳤거나) 아래 땅길로 그대로 갈 수 있다. 움직임과 그림은 rides.js
'use strict';
const RIDE_LEAD=900;
const rideLand=(x,o)=>{ pinPile(x+90); GL(x+360,x+620,4); };
Object.assign(TWISTS,{
  // 1-2 풍선 다발: 누르면 두둥실, 떼면 스르르
  r12:{tb:t=>{ t.flat(RIDE_LEAD).down(420,190).flat(1500).up(420,150).flat(800); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideFloat('balloon',a-90,a+2280,gY(a)); GL(a+500,a+1800,7); rideLand(a+2480); }},
  // 1-3 숟가락 대포: 당긴 만큼 멀리
  r13:{tb:t=>{ t.flat(RIDE_LEAD).flat(900).down(700,170).flat(1500); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideSling('spoon',a,a+430,a+560,{up0:120,up1:210}); rideSling('spoon',a+800,a+1500,a+2050,{big:1,up0:220,up1:560}); GL(a+950,a+1500,5); rideLand(a+2230); }},
  // 1-4 회오리 사탕 미끄럼틀
  r14:{tb:t=>{ t.flat(RIDE_LEAD).to(46,470).flat(2270); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD-20, y=gY(a-60), P=[]; for(let i=0;i<=8;i++) P.push([a-60+i*20,y-4-Math.sin(i/8*Math.PI)*26]); const cx=a+280, dy=gY(a+900)-120-y; for(let i=0;i<=96;i++){ const u=i/96, q=Math.PI+u*TAU*2.5; P.push([cx+Math.cos(q)*165,y+u*dy]); } const y2=gY(a+900); for(let i=1;i<=24;i++){ const u=i/24; P.push([cx+165+u*560,y+dy+(y2-4-y-dy)*Math.sin(Math.min(1,u*1.6)*Math.PI/2)-Math.sin(clamp((u-0.5)*2,0,1)*Math.PI/2)*70]); }
    rideRail('slide',a-60,P,{v:720,cx,y0:y,land:a+1400,up:150}); rideLand(a+1480); }},
  // 2-1 개구리 혀 그네
  r21:{tb:t=>{ t.flat(RIDE_LEAD).flat(2500); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideSwing('tongue',[a+180,a+820,a+1500],{land:a+2080}); GL(a+300,a+1700,7); rideLand(a+2140); }},
  // 2-2 꿀꺽 개구리: 삼켰다가 하늘로 뱉는다
  r22:{tb:t=>{ t.flat(RIDE_LEAD).flat(2700); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideSling('frog',a,a+560,a+660,{up0:160,up1:260,hide:1}); rideSling('frog',a+900,a+1600,a+2160,{big:1,up0:260,up1:620,hide:1}); GL(a+1050,a+1700,6); rideLand(a+2260); }},
  // 2-3 잠자리 타기
  r23:{tb:t=>{ t.flat(RIDE_LEAD).down(500,150).waves(2,700,70).up(500,120).flat(800); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideFloat('fly',a-90,a+2350,gY(a),{wave:3.2,v:560}); GL(a+400,a+1900,8); rideLand(a+2560); }},
  // 3-1 두 바퀴 고리
  r31:{tb:t=>{ t.flat(RIDE_LEAD).flat(2700); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD, y=gY(a+600), P=[[a-60,y]]; let px=a; const loop=(cx,R)=>{ P.push([cx-60,y]); for(let i=0;i<=44;i++){ const q=i/44*TAU; P.push([cx+Math.sin(q)*R+q/TAU*120,y-R+Math.cos(q)*R]); } }; loop(a+260,120); loop(a+900,205); loop(a+1520,205); P.push([a+1980,y]);
    rideRail('loop',a-60,P,{v:980,hop:84,land:a+2160,up:120}); rideLand(a+2220); }},
  // 3-2 커다란 구슬 굴리기: 구슬 위에 올라타 앞의 것을 다 깔아뭉갠다
  r32:{tb:t=>{ t.flat(RIDE_LEAD).down(700,110).flat(200).up(300,50).flat(150).down(700,130).flat(1100); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideRail('marble',a,rideAlong(a,a+2050,188),{v:620,crush:78,h:188,land:a+2420,up:170}); for(let i=0;i<8;i++){ const q=a+330+i*215; if(i%3===2) tower(q,3,50,40); else block(q,52,58+(i%2)*16); } rideLand(a+2440); }},
  // 3-3 골짜기를 가로지르는 유리관
  r33:{tb:t=>{ t.flat(RIDE_LEAD).down(420,320).flat(1300).up(420,300).flat(900); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD, y=gY(a-60), P=[[a-70,y-6]]; for(let i=1;i<=80;i++){ const u=i/80; P.push([a-70+u*2300,y-60*Math.min(1,u*6)-Math.sin(u*TAU*2.5)*120*Math.sin(u*Math.PI)]); } rideRail('tube',a-70,P,{v:960,inside:true,land:a+2430,up:120}); GL(a+500,a+1700,6); rideLand(a+2460); }},
  // 3-4 수정 썰매
  r34:{tb:t=>{ t.flat(RIDE_LEAD); for(let i=0;i<3;i++) t.down(620,170).up(150,46).flat(50); t.down(400,90).flat(1100); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideRail('sled',a-40,rideAlong(a-40,a+2700,60,3),{v:900,crush:52,land:a+3080,up:170}); for(let i=0;i<7;i++) block(a+300+i*345,48,62); rideLand(a+3100); }},
  // 4-1 커다란 버섯 네 송이
  r41:{tb:t=>{ t.flat(RIDE_LEAD).flat(3000); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideHop('shroom',[a,a+480,a+980,a+1500,a+2020],[60,110,170,230],a+2520); GL(a+200,a+2000,8); rideLand(a+2560); }},
  // 4-2 쭉쭉 고양이 새총
  r42:{tb:t=>{ t.flat(RIDE_LEAD).flat(2800); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideSling('cat',a+60,a+640,a+760,{up0:140,up1:240}); rideSling('cat',a+1000,a+1720,a+2290,{big:1,up0:220,up1:580}); GL(a+1150,a+1750,6); rideLand(a+2400); }},
  // 4-3 덩굴 그네
  r43:{tb:t=>{ t.flat(RIDE_LEAD).down(300,130).flat(1900).up(300,110).flat(800); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideSwing('vine',[a+120,a+760,a+1420,a+2100],{land:a+2700,y:gY(a-40)-330}); GL(a+400,a+2000,8); rideLand(a+2800); }},
  // 4-4 민들레 홀씨: 꺼져 가는 숲에서 가장 조용하고 높은 자리
  r44:{tb:t=>{ t.flat(RIDE_LEAD).down(500,240).flat(1700).up(500,190).flat(800); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideFloat('puff',a-90,a+2620,gY(a),{v:440,wave:2.4,lift:0.75}); GL(a+600,a+2000,7); rideLand(a+2830); }},
  // 5-1 오선지 레일
  r51:{tb:t=>{ t.flat(RIDE_LEAD).flat(2900); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD, y=gY(a), P=[[a-60,y-4]]; for(let i=1;i<=80;i++){ const u=i/80; P.push([a-60+u*2360,y-4-170*Math.min(1,u*4)-Math.sin(u*TAU*2)*70-Math.sin(u*TAU*3.5)*34*Math.sin(u*Math.PI)]); } rideRail('staff',a-60,P,{v:820,land:a+2600,up:150,notes:1}); GL(a+500,a+2000,8); rideLand(a+2640); }},
  // 5-2 태엽 톱니바퀴
  r52:{tb:t=>{ t.flat(RIDE_LEAD).flat(2900); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideSwing('gear',[a+180,a+860,a+1560,a+2240],{land:a+2800,L:190}); GL(a+400,a+2100,8); rideLand(a+2860); }},
  // 5-3 장난감 기차: 행렬을 뚫고 달린다
  r53:{tb:t=>{ t.flat(RIDE_LEAD).flat(300).down(500,80).up(400,90).flat(200).down(600,90).flat(1500); }, fill:x=>{ spring(x+140); const a=x+RIDE_LEAD; rideRail('train',a,rideAlong(a,a+2450,92),{v:640,crush:215,h:92,land:a+2860,up:190}); for(let i=0;i<7;i++){ const k=i*290; soldier(a+430+k,{range:8,ph:0}).kind='grunt'; if(i%2) block(a+530+k,50,60); } rideLand(a+2900); }}
});

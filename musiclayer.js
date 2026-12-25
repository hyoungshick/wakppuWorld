// ════════ 음악이 플레이에 반응한다 ════════
// 배경 음악 위에 박자에 맞춘 얇은 층을 얹는다. 박자를 맞추라고 강요하지 않고, 잘할수록 음악이 풍성해진다.
//  - 연속 격파(콤보)가 쌓이면: 3부터 하이햇, 8부터 킥, 피버면 박수
//  - 숨은 친구를 구하면: 다음 마디 첫 박에 짧은 가락이 들어온다(구한 수만큼 음이 하나씩 높아진다)
//  - 완벽한 착지: 다음 첫 박에 심벌
//  - 보스 부위를 깰 때마다: 강한 화음과 함께 그 싸움의 층이 한 단계 두꺼워진다
'use strict';
const ML={b8:-1,queue:[],boss:0,rescued:0,lastCombo:0};
function mlHat(t,v){ noise(t,0.03,'highpass',7000,0.8,0.05*v); }
function mlKick(t,v){ tone(t,0.16,'sine',120,45,0.22*v); }
function mlClap(t,v){ noise(t,0.06,'bandpass',1600,1.2,0.09*v); noise(t+0.012,0.05,'bandpass',1800,1.2,0.07*v); }
function mlCym(t){ noise(t,0.5,'highpass',5000,0.6,0.08); }
function mlStab(t,root){ [0,4,7].forEach(n=>bell(root+n,t,0.12)); tone(t,0.25,'sawtooth',SCALE[root%SCALE.length]/4,0,0.05); }
function mlEnqueue(when,fn){ ML.queue.push({when,fn}); }        // when: 'bar' 다음 마디 첫 박, 'beat' 다음 박, '8th' 다음 8분
stepMech=(function(_s){ return function(dt){ _s(dt); if(!AC||!LV||titleOn||paused) return;
  /* 승리한 뒤, 이야기가 나오는 동안, 최종전의 결판 뒤에는 박자 층을 얹지 않는다(엔딩의 '탁탁탁탁'이 이것이었다) */
  if(stage.cleared||MECH.ending||(typeof BOOK!=='undefined'&&BOOK.on)||(MECH.boss&&(MECH.boss.dead||MECH.boss.calm))){ ML.boss=0; ML.queue.length=0; return; }
  const bp=beatNow(), b8=Math.floor(bp*2); if(b8===ML.b8) return; ML.b8=b8;
  const t=AC.currentTime+0.01, onBeat=b8%2===0, beatI=Math.floor(b8/2), onBar=onBeat&&beatI%4===0;
  // 대기 중인 소리
  for(let i=ML.queue.length-1;i>=0;i--){ const q=ML.queue[i]; if(q.when==='8th'||(q.when==='beat'&&onBeat)||(q.when==='bar'&&onBar)){ q.fn(t); ML.queue.splice(i,1); } }
  if(state!=='shell'&&state!=='flesh') return;
  // 콤보와 보스 싸움의 층
  const c=Math.max(typeof combo!=='undefined'?combo:0,ML.boss*3), fev=(typeof fever!=='undefined'&&fever>0.75);
  if(c>=3) mlHat(t,onBeat?1:0.7);
  if(c>=8&&onBeat) mlKick(t,1);
  if((c>=14||fev)&&onBeat&&(beatI%2===1)) mlClap(t,1); }; })(stepMech);
// 숨은 친구: 구한 수만큼 높아지는 가락
spawnFriend=(function(_f){ return function(x,y,k){ const r=_f.apply(this,arguments); ML.rescued++; const base=(ML.rescued%5);
  mlEnqueue('bar',t=>{ [0,2,4,7].forEach((n,i)=>bell(base+n,t+i*BEAT/2,0.12)); }); return r; }; })(spawnFriend);
// 보스 부위가 깨질 때
bossHit=(function(_b){ return function(B,ix,iy,big){ const r=_b.apply(this,arguments); if(big){ ML.boss=Math.min(4,ML.boss+1); mlEnqueue('8th',t=>mlStab(t,ML.boss*2)); } return r; }; })(bossHit);
bpBreak=(function(_b){ return function(B,p,big){ const r=_b.apply(this,arguments); ML.boss=Math.min(4,ML.boss+1); mlEnqueue('8th',t=>mlStab(t,ML.boss*2)); return r; }; })(bpBreak);
// 완벽한 착지: 다음 첫 박에 심벌
// 착지 판정 뒤 실제 발사할 때 한 번만 울린다. 세 번째 성공은 연속 수가 0으로 돌아간다.
{ const launch=jbLaunched; jbLaunched=function(m){ launch(m); if(m.perfect) mlEnqueue('beat',mlCym); }; }
resetMech=(function(_r){ return function(){ _r(); ML.queue.length=0; ML.boss=0; ML.b8=-1; }; })(resetMech);

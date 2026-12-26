// ════════ 어울림: 효과음이 지금 나오는 곡의 한 악기가 되게 ════════
// 재 보니(2026-12-26) 효과음의 음계(SCALE)는 언제나 다장조 다섯 음이었는데 곡의 조는 열 가지였다.
// 그래서 2월드(라장조), 5월드(내림마장조), 질주 곡(마장조)에서는 왁스 깨는 음과 종소리가 반음씩 부딪혔다.
//  1. 곡이 바뀌면 SCALE 열 음을 그 곡의 조(장조면 도레미솔라, 단조면 라도레미솔)로 옮긴다. 음을 내는 곳은 모두 SCALE을 거치므로 따로 고칠 것이 없다
//  2. 음악이 빨라지면 음도 그만큼 높아지므로 효과음도 같이 높인다
//  3. 보스가 화나 음악이 빨라질 때 박자 시계도 같이 빠르게 한다(다른 판은 hurry.js가 한다)
'use strict';
// 조의 으뜸음(0=도)과 단조 여부. music/score.py의 Key와 같다
const TUNE_KEY={bgm_w1:[5],bgm_w2:[2],bgm_w3:[9,1],bgm_w4:[7],bgm_w5:[3],bgm_boss:[0,1],bgm_final:[2,1],bgm_title:[5],bgm_ending:[5],bgm_true:[5],bgm_pop:[5],bgm_jazz:[5],bgm_chip:[5],bgm_dash:[4],bgm_bubble:[2],bgm_samba:[9,1],bgm_march:[10],bgm_chase:[2,1],bgm_boss2:[0,1],bgm_boss3:[4,1],bgm_boss4:[7,1],bgm_credits:[7]};
const HARM={key:'',rate:1,ac:0};
function harmScale(key,rate){ const [root,minor]=TUNE_KEY[key]||[5], deg=minor?[0,3,5,7,10]:[0,2,4,7,9]; let m=60+root; while(m<67) m+=12; while(m>78) m-=12; for(let i=0;i<10;i++) SCALE[i]=440*Math.pow(2,(m+deg[i%5]+12*(i/5|0)-69)/12)*rate; }
function harmTick(){ if(!AC) return; const now=AC.currentTime, d=HARM.ac?Math.min(0.1,Math.max(0,now-HARM.ac)):0; HARM.ac=now; const r=bgm&&bgm.src&&!titleOn&&!stage.cleared?bgm.src.playbackRate.value:1;
  if(LV&&LV.boss&&Math.abs(r-1)>0.002) beat0-=d*(r-1);
  const key=TOUR.on?'bgm_credits':titleOn?'bgm_title':stage.cleared||stingSrc?'bgm_title':bgm?bgm.key:(LV&&LV.music)||'bgm_w1'; if(key!==HARM.key||Math.abs(r-HARM.rate)>0.004){ HARM.key=key; HARM.rate=r; harmScale(key,r); } }
render=(function(_r){ return function(){ harmTick(); return _r.apply(this,arguments); }; })(render);

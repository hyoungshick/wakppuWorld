// ════════ 대사 줄이기 ════════
// 1월드는 대사 없이 소리와 화면으로만 간다. 다른 판도 조작을 설명하는 줄은 빼고(처음 보는 장치는 작은 도움말이 알려 준다),
// 이야기 흐름에 꼭 필요한 짧은 줄만 남긴다.
'use strict';
{ const EXPLAIN=['wall','tap','pave','chase','drip','heavy','marble','wick','air','bounce','frost','candle','key','beat','march','tip','core','crash','split'];
  for(const id of Object.keys(LEVELS)){ const L=LEVELS[id]; if(!L.story) continue;
    if(/^s1\d$/.test(id)){ L.story={}; continue; }
    for(const k of EXPLAIN) delete L.story[k]; } }
// 화면에 보이는 것을 그대로 읊는 줄은 뺀다. 이야기가 움직이는 순간에만 짧고 담담하게 한마디.
{ const KEEP={
  s24:{exit:['Slurp... what was that?','후루룩... 무슨 소리지?']},
  s34:{safe:['...and the army was waiting.','...군단이 기다리고 있었어.'],caught:['Trapped. Thick wax, not one crack.','갇혔어. 금 하나 없는 두꺼운 왁스야.'],
       rescue:['They came back for you. Three hits!','친구들이 돌아왔어. 세 번 두드려!'],freed:['No song this time. There was never a name inside.','이번엔 노래가 없었어. 처음부터 이름이 없었으니까.'],
       exit:['The friends stay close, saying nothing.','친구들이 말없이 곁에 있어 줬어.']},
  s43:{why:['The fire up top is fading. That\'s why it\'s cold.','꼭대기 불이 약해지고 있어. 그래서 숲이 식은 거야.']},
  s44:{start:['The Great Candle\'s flame is shaking.','큰 초의 불꽃이 흔들려.'],exit:['Someone in a wax crown is waiting.','왁스 왕관을 쓴 누군가가 기다리고 있어.']},
  s53:{exit:['The whole land sings. One bar is still missing.','온 나라가 노래해. 그런데 한 마디가 비어 있어.']},
  s54:{exit:['The Great Candle is behind that door.','저 문 너머에 큰 초가 있어.']},
  b1:{defeat:['A Mallang full of sparkles. Sparkle.','반짝이 가루를 잔뜩 품은 말랑이, 반짝이야.']},
  b2:{start:['That slurp was the Great Slurp. It swallows everything!','후루룩 소리의 주인, 큰 슬랑이야. 뭐든 다 삼켜 버려!'],defeat:['Torr rolls out. Wakppu Ball tries to sing along... only a breath.','또르가 굴러 나왔어. 왁뿌볼도 따라 불러 보지만 숨소리만 나.']},
  b3:{defeat:['The string was a stretched-out Mallang. Chewy.','구슬을 꿰던 줄은 길게 늘어난 말랑이, 쫀득이였어.']},
  b4:{defeat:['The crown breaks, and a rainbow spills out. Five of us now.','왕관이 깨지자 무지개가 흘러나왔어. 이제 다섯이야.']},
  b5:{tip:['Each layer breaks for a different friend. Switch at the colored springs.','겹마다 깨는 친구가 달라. 색깔 샘에서 친구를 바꿔.'],
       wick:['Under the wax, a tiny flame is about to go out.','왁스 아래에서 작은 불꽃이 꺼져 가고 있어.'],
       why:['It hoarded wax so it wouldn\'t shrink. The wax smothered its own flame.','작아지기 싫어서 모은 왁스가 오히려 제 불꽃을 덮어 버린 거야.'],
       tap:['This time, break your own shell.','이번엔 네 껍질을 직접 깨.']}};
  for(const id of Object.keys(LEVELS)){ const L=LEVELS[id]; if(!L.story||/^s1\d$/.test(id)||L.bonus) continue; const keep=KEEP[id]||{}; const st={};
    for(const k of Object.keys(keep)) st[k]={en:[keep[k][0]],ko:[keep[k][1]]}; L.story=st; } }

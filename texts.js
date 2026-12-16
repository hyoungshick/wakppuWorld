// ════════ 설명 글 맞추기 ════════
// 게임 안 글은 모두 친구에게 말하듯 반말(~어, ~해)로, 같은 것은 같은 이름으로 부른다.
// 바뀐 규칙(목숨 없음, 반짝이 이중 점프, 출렁 발판, 꿀 왁스 방울)에 맞지 않는 설명을 고친다.
'use strict';
Object.assign(I18N.ko,{
  desc:'말랑한 땅을 꾹 눌러 굴리고, 떼면 쏘아 올려 왁스를 부숴! 가로 화면에 소리를 켜면 더 재미있어.',
  rotate:'휴대폰을 가로로 돌리면 더 넓게 보여',
  novib:'이 기기에서는 진동을 쓸 수 없어',
  nofull:'이 화면에서는 전체 화면을 쓸 수 없어',
  refilled:'왁스를 다시 채웠어!',
  toSpring:'가까운 샘으로 돌아왔어!',
  clear:'판 클리어',
  dashHint:'공중에서 한 번 더 누르면 이중 점프!',
  padTip:'A: 누르고 쏘기  /  스틱: 누를 자리  /  X: 껍질 깨기  /  Y: 스킬',
  trueSub:'친구 60명을 모두 구했어. 이제 초롱이는 왕관을 쓰고 달려!',
  v5:'첫 집에 등불이 켜져',v10:'친구들이 광장에서 뛰어놀아',v20:'음악대가 연주를 시작해',v30:'놀이터가 열려',v45:'마을 축제가 시작돼',v60:'모두 돌아오고, 작은 말랑이가 왕관을 써'});
Object.assign(I18N.en,{
  clear:'Stage clear',
  dashHint:'Tap again in the air: double jump!',
  padTip:'A: press and launch  /  Stick: where to press  /  X: break shell  /  Y: skill'});
// 친구의 힘: 반말로 맞춘다
TRAIT.wakppu.desc={en:TRAIT.wakppu.desc.en,ko:'숨은 친구가 가까우면 등불이 빛나. 벽차기 두 번.'};
TRAIT.sparkle.desc={en:'Light and quick. Tap again in the air to jump once more.',ko:'가볍고 날쌔. 공중에서 한 번 더 누르면 한 번 더 뛰어.'};
TRAIT.torr.desc={en:TRAIT.torr.desc.en,ko:'무거워. 높은 데서 떨어지면 둘레 왁스가 쩍 갈라져. 벽차기 한 번.'};
TRAIT.chewy.desc={en:TRAIT.chewy.desc.en,ko:'끈적이 벽이 아니어도 모든 벽에 찰싹 붙고, 벽차기를 끝없이 해. 높이 튀어.'};
TRAIT.rainbow.desc={en:TRAIT.rainbow.desc.en,ko:'공중에서 계속 누르고 있으면 천천히 미끄러지듯 내려와.'};
// 아이템 설명: 짧고 같은 꼴로
ITEMDEF.star.desc={en:'Unbreakable and faster. Smashes anything',ko:'안 다치고 빨라져. 닿는 건 다 깨져'};
ITEMDEF.boom.desc={en:'Cracks all wax around you',ko:'둘레 왁스를 한꺼번에 깨'};
// 도움말: 지금 장치에 맞게
for(const it of ITEMS){
  if(it.k==='plat'){ it.n=IL2('Bobbing platform','출렁 발판'); it.d=IL2('Press and let go on it to hop to the next one.','발판 위에서 눌렀다 떼면 다음 발판으로 뛰어.'); }
  if(it.k==='plank'){ it.n=IL2('Crumbling bridge','무너지는 다리'); it.d=IL2('It falls behind you. Keep rolling.','지나가면 떨어져. 멈추지 마.'); }
  if(it.k==='collapse'){ it.n=IL2('Collapsing big bridge','무너지는 대교'); it.d=IL2('A boulder is rolling after you. Run!','뒤에서 바위가 굴러와. 달려!'); }
  if(it.k==='spring'){ it.d=IL2('Mends cracks. You restart here.','금이 낫고, 쓰러지면 여기서 다시 해.'); } }

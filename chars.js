// ════════ 캐릭터 개성: 몸 모양, 무늬, 버릇 ════════
// 물리 판정은 그대로 원이고, 그리는 모양과 반응만 동료마다 다르다.
//  초롱   동그란 기본형. 가만히 있으면 두리번거리고, 숨은 친구가 가까우면 머리의 등불이 밝아진다.
//  반짝이 위가 뾰족한 물방울형, 스팽글이 반짝인다. 높이 뛰었다 내리면 빙글 돌고 윙크, 맞으면 뾰로통.
//  또르   넓적하고 묵직한 타원, 속에 구슬이 비친다. 쿵 하고 착지하며 흙먼지, 맞아도 거의 표정이 없다. 눈을 천천히 깜빡인다.
//  쫀득이 키 크고 말랑한 떡 모양. 착지하면 크게 출렁이고, 맞으면 귀로 얼굴을 가린다. 가만히 있으면 두리번두리번 눈치를 본다.
//  무지개 반투명하게 비치는 젤리, 늘 조금 떠 있다. 빠르게 달리면 무지개 꼬리, 멈추면 졸다가 콧방울, 맞으면 어질어질.
'use strict';
const BODY={wakppu:{sx:1,sy:1,lift:0},sparkle:{sx:0.95,sy:1.03,tip:0.32,lift:0.05},torr:{sx:1.2,sy:0.84,lift:-0.07},chewy:{sx:0.9,sy:1.13,lift:0.1},rainbow:{sx:1.03,sy:0.97,wave:0.025,lift:0}};
const CHR={look:0,spin:0,cover:0,air:0,still:0,combo:0,glow:0,trail:[],dust:[]};
function bodyShape(a){ const B=BODY[COMPID]||BODY.wakppu, c=Math.cos(a)/B.sx, s=Math.sin(a)/B.sy; let k=1/Math.sqrt(c*c+s*s);
  if(B.tip){ const up=Math.max(0,-Math.sin(a+0.2)); k*=1+B.tip*Math.pow(up,7); }
  if(B.wave) k*=1+B.wave*Math.sin(3*a+T*1.6)+B.wave*0.6*Math.sin(5*a-T*2.3);
  return k; }
function faceLift(r){ return ((BODY[COMPID]||BODY.wakppu).lift||0)*r; }
function charBlink(ph){ ph=ph||0; if(COMPID==='torr') return ((T*0.18+ph)%1)>0.88;   // 또르: 느릿느릿 길게 감는다
  if(COMPID==='chewy') return ((T*0.85+ph)%1)>0.94;                                   // 쫀득이: 자주, 불안하게
  if(COMPID==='rainbow') return ((T*0.3+ph)%1)>0.9;                                   // 무지개: 졸린 듯 자주 길게
  return ((T*0.37+ph)%1)>0.96; }
function spinAng(){ if(CHR.spin<=0) return 0; const k=1-CHR.spin; return (1-Math.pow(1-k,3))*TAU; }
function hover(r){ return COMPID==='rainbow'?r*(0.1+0.06*Math.sin(T*2.2)):0; }
// 껍질 속 말랑이의 자세
function bodyPose(ri){ const a=spinAng(); if(a) ctx.rotate(a); const h=hover(ri); if(h) ctx.translate(0,-h*0.6); }
// 몸 무늬: 몸 모양 안쪽에만 그린다
function bodyDeco(cx,cy,R,path,fy){ const id=COMPID; if(id==='wakppu') return; ctx.save(); path(); ctx.clip();
  if(id==='sparkle'){ for(let i=0;i<7;i++){ const a=i*2.4+0.5, d=R*(0.3+0.45*((i*0.37)%1)), x=cx+Math.cos(a)*d, y=cy+Math.sin(a)*d*fy, tw=Math.max(0,Math.sin(T*3.2+i*1.9)); if(tw<0.15) continue;
      ctx.fillStyle='rgba(255,255,255,'+(0.35+0.6*tw)+')'; const s=R*0.09*tw; ctx.beginPath(); ctx.moveTo(x,y-s*1.8); ctx.lineTo(x+s*0.45,y-s*0.45); ctx.lineTo(x+s*1.8,y); ctx.lineTo(x+s*0.45,y+s*0.45); ctx.lineTo(x,y+s*1.8); ctx.lineTo(x-s*0.45,y+s*0.45); ctx.lineTo(x-s*1.8,y); ctx.lineTo(x-s*0.45,y-s*0.45); ctx.closePath(); ctx.fill(); } }
  else if(id==='torr'){ const cols=['#7fa6dc','#b9d3f5','#5f88c4','#d7e6fb','#8fb4e6'];   // 속에 비치는 구슬
    for(let i=0;i<6;i++){ const x=cx+R*(-0.62+0.25*i)+Math.sin(T*1.3+i)*R*0.03, y=cy+R*(0.42+0.13*((i*7)%3))*fy, r=R*(0.15+0.03*(i%2));
      ctx.fillStyle=cols[i%5]; ctx.globalAlpha=0.42; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); ctx.globalAlpha=0.6; ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(x-r*0.35,y-r*0.35,r*0.28,0,TAU); ctx.fill(); } ctx.globalAlpha=1; }
  else if(id==='chewy'){ ctx.fillStyle='rgba(255,255,255,.55)'; for(let i=0;i<14;i++){ const a=i*2.17, d=R*0.85*Math.sqrt((i*0.618)%1); ctx.beginPath(); ctx.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d*fy,R*0.022,0,TAU); ctx.fill(); }   // 떡가루
    const g=ctx.createLinearGradient(cx,cy-R,cx,cy+R); g.addColorStop(0,'rgba(255,255,255,.22)'); g.addColorStop(0.45,'rgba(255,255,255,0)'); ctx.fillStyle=g; ctx.fillRect(cx-R*1.5,cy-R*1.3,R*3,R*2.6); }
  else if(id==='rainbow'){ const cols=['255,159,184','255,210,122','159,224,181','143,198,255','199,162,255']; ctx.lineWidth=R*0.2; ctx.lineCap='round';   // 몸속을 흐르는 무지개 띠
    for(let i=0;i<5;i++){ const off=((T*0.25+i*0.2)%1)*R*2.6-R*1.3; ctx.strokeStyle='rgba('+cols[i]+',.3)'; ctx.beginPath(); ctx.moveTo(cx-R*1.4,cy+off+R*0.6); ctx.lineTo(cx+R*1.4,cy+off-R*0.6); ctx.stroke(); }
    ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(cx-R*1.5,cy-R*1.5,R*3,R*3); }
  ctx.restore(); }
// 속살 자세: 무지개는 떠 있고, 반짝이는 빙글 돈다
drawDrop=(function(_d){ return function(q,face){ const a=spinAng(), h=hover(q.r); if(!a&&!h) return _d(q,face); ctx.save(); ctx.translate(q.x,q.y-h); if(a) ctx.rotate(a); ctx.translate(-q.x,-q.y); _d(q,face); ctx.restore(); }; })(drawDrop);

// ───────── 버릇
function charFace(f,t,soft){ if(soft&&ball.faceT>0) return; setFace(f,t); }
function charLand(air,f){ const id=COMPID;
  if(id==='wakppu'){ if(air>0.6) charFace('happy',0.35,true); }
  else if(id==='sparkle'){ if(air>0.5){ CHR.spin=1; charFace('wink',0.9); sparkle(f.x,f.y-10,5); } }
  else if(id==='torr'){ if(air>0.4){ const gy=gY(f.x); for(const s of [-1,1]) CHR.dust.push({x:f.x+s*f.r*0.9,y:gy,dir:s,t:0,k:Math.min(1.4,0.5+air)}); shake=Math.max(shake,2+Math.min(4,air*4)); } }
  else if(id==='chewy'){ if(state==='shell'){ ball.ivy+=ball.r*4; } else for(const q of drops) q.wob=Math.max(q.wob||0,1.8); if(air>0.7&&Math.random()<0.5) charFace('shy',0.5,true); }
  else if(id==='rainbow'){ if(air>0.5) sparkle(f.x,f.y,3); } }
function charHurt(){ const id=COMPID;
  if(id==='sparkle') setFace('pout',1.1);
  else if(id==='torr') setFace('squeeze',0.2);          // 또르는 맞아도 잠깐 질끈 감을 뿐이다
  else if(id==='chewy'){ CHR.cover=1; setFace('squeeze',1.3); }
  else if(id==='rainbow') setFace('dizzy',1.2);
  charLine('hurt'); }
function charBreak(n){ const id=COMPID;
  if(id==='sparkle'&&n%3===0) charFace('wink',0.45,true);
  else if(id==='chewy') charFace('squeeze',0.22,true);
  else if(id==='wakppu'&&n%5===0) charFace('happy',0.3,true);
  if(n===10) charLine('combo'); }
hurtShell=(function(_h){ return function(){ const t0=hud.hurtT; const r=_h.apply(this,arguments); if(hud.hurtT!==t0&&state==='shell') charHurt(); return r; }; })(hurtShell);
hurtFlesh=(function(_h){ return function(){ const t0=hud.hurtT; const r=_h.apply(this,arguments); if(hud.hurtT!==t0) charHurt(); return r; }; })(hurtFlesh);
function charStep(dt){ CHR.spin=Math.max(0,CHR.spin-dt/0.45); CHR.cover=Math.max(0,CHR.cover-dt/1.3);
  for(const d of CHR.dust) d.t+=dt; CHR.dust=CHR.dust.filter(d=>d.t<0.7); for(const p of CHR.trail) p.t+=dt; CHR.trail=CHR.trail.filter(p=>p.t<0.45);
  if(titleOn||!(state==='shell'||state==='flesh')){ CHR.air=0; return; }
  const f=focus(), id=COMPID, onG=(f.gT??0)<0.06, sp=Math.hypot(f.vx||0,f.vy||0);
  if(!onG) CHR.air+=dt; else { if(CHR.air>0.35) charLand(CHR.air,f); CHR.air=0; }
  if(combo>CHR.combo) charBreak(combo); CHR.combo=combo;
  CHR.still=sp<35&&onG&&!press?CHR.still+dt:0;
  // 시선: 초롱은 느긋하게 두리번, 쫀득이는 이쪽저쪽 눈치
  let tg=0; if(CHR.still>1.2){ if(id==='wakppu') tg=Math.sin(T*0.9)*0.9; else if(id==='chewy'){ const s=Math.sin(T*2.1); tg=s>0.3?0.9:s<-0.3?-0.9:0; } }
  CHR.look+=(tg-CHR.look)*Math.min(1,dt*(id==='chewy'?14:4));
  if(CHR.still>2.5&&ball.faceT<=0&&!(typeof IDL!=='undefined'&&IDL.act)){ if(id==='sparkle') setFace('proud',0.3); else if(id==='chewy') setFace('shy',0.3); else if(id==='rainbow'&&CHR.still>3.5) setFace('sleep',0.3); }
  // 초롱의 등불: 숨은 친구에게 가까워질수록 밝아진다
  if(id==='wakppu'){ let n=0; for(const o of waxes) if(o.alive&&o.hidden&&!o.found){ const d=Math.hypot(o.x-f.x,o.y-f.y); n=Math.max(n,clamp(1-(d-160)/560,0,1)); } CHR.glow+=(n-CHR.glow)*Math.min(1,dt*3); } else CHR.glow=0;
  if(id==='rainbow'&&sp>320) CHR.trail.push({x:f.x,y:f.y-hover(f.r),r:f.r,t:0}); if(CHR.trail.length>36) CHR.trail.splice(0,CHR.trail.length-36); }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); charStep(dt); }; }
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); CHR.spin=0; CHR.cover=0; CHR.air=0; CHR.still=0; CHR.combo=0; CHR.trail=[]; CHR.dust=[]; CHR.glow=0; }; }
// 무지개 꼬리(몸 뒤)와 또르의 흙먼지(앞)
{ const _mb=drawMechBack; drawMechBack=function(x0,x1){ _mb(x0,x1); const cols=['#ff9fb8','#ffd27a','#9fe0b5','#8fc6ff','#c7a2ff'];
    for(const p of CHR.trail){ const k=1-p.t/0.45; ctx.globalAlpha=0.32*k; for(let i=0;i<5;i++){ ctx.fillStyle=cols[i]; ctx.beginPath(); ctx.arc(p.x,p.y-p.r*0.5+i*p.r*0.25,p.r*0.16*(0.6+0.4*k),0,TAU); ctx.fill(); } } ctx.globalAlpha=1; }; }
{ const _mf=drawMechFront; drawMechFront=function(x0,x1){ _mf(x0,x1);
    for(const d of CHR.dust){ const k=d.t/0.7; for(let i=0;i<4;i++){ const x=d.x+d.dir*(10+i*16)*k*d.k*1.6, y=d.y-4-i*3-k*10*d.k, r=(9+i*3)*d.k*(0.6+0.6*k); ctx.fillStyle='rgba(255,250,240,'+(0.85*(1-k))+')'; ctx.strokeStyle='rgba(190,160,130,'+(0.5*(1-k))+')'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); ctx.stroke(); } } }; }

// ───────── 머리 장식에 붙는 버릇: 쫀득이 귀 가리기, 초롱 등불 밝기, 무지개 콧방울
drawAcc=(function(_da){ return function(x,y,r,A){
    if(A==='ears'&&CHR.cover>0){ const cv=Math.min(1,CHR.cover*1.6), top=y-r*0.62; ctx.save(); ctx.lineCap='round';
      for(const s of [-1,1]){ ctx.save(); ctx.translate(x+s*r*0.36,top+r*0.07); ctx.rotate(s*(0.4*(1-cv)+2.95*cv)); const L=1+0.8*cv; ctx.fillStyle=SKIN.g[1]; ctx.beginPath(); ctx.ellipse(0,-r*0.2*L,r*0.15,r*0.26*L,0,0,TAU); ctx.fill(); ctx.strokeStyle=skinInk(0.45); ctx.lineWidth=1.4; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(0,-r*0.2*L,r*0.07,r*0.16*L,0,0,TAU); ctx.fill(); ctx.restore(); }
      // 귀 사이로 살짝 엿본다
      if(CHR.cover<0.45){ ctx.fillStyle='#3a2d36'; ctx.beginPath(); ctx.ellipse(x+r*0.05,y+r*0.13,r*0.06,r*0.08,0,0,TAU); ctx.fill(); } ctx.restore(); return; }
    _da(x,y,r,A);
    if(A==='lantern'&&CHR.glow>0.05){ const top=y-r*0.62, ly=top-r*0.52*1.4, g=ctx.createRadialGradient(x,ly,0,x,ly,r*1.3*CHR.glow+r*0.2); g.addColorStop(0,'rgba(255,220,140,'+(0.55*CHR.glow)+')'); g.addColorStop(1,'rgba(255,220,140,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,ly,r*1.3*CHR.glow+r*0.2,0,TAU); ctx.fill(); }
    if(A==='halo'&&ball.face==='sleep'){ const s=r*(0.12+0.1*(0.5+0.5*Math.sin(T*1.8))); ctx.fillStyle='rgba(200,230,255,.55)'; ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(x+r*0.12+s*0.6,y+r*0.32,s,0,TAU); ctx.fill(); ctx.stroke(); } }; })(drawAcc);

// ───────── 말버릇: 동료마다 상황별 대사가 둘씩 있다
//  초롱은 씩씩하고, 반짝이는 자기 이름을 부르며 자랑하고, 또르는 한두 마디, 쫀득이는 말을 더듬고, 무지개는 꿈꾸듯 늘어진다.
const CLINES={
 wakppu:{line:[['I can do it! Let\'s go!','할 수 있어! 가자!'],['Together, let\'s go!','다 같이 가자!']],
  quip:[['Hmm hmm ♪','흠흠 ♪'],['Where\'s my name hiding...?','내 이름은 어디 숨었을까...']],
  cheer:[['Shell on!','껍질 다시 입자!']],
  hurt:[['Ow! I\'m okay!','아얏! 괜찮아!'],['Not yet!','아직이야!']],
  combo:[['Crunchy!','바삭바삭!'],['Keep going!','계속 가자!']],
  rescue:[['Found you! Let\'s go home!','찾았다! 집에 가자!'],['You\'re free now!','이제 자유야!']]},
 sparkle:{line:[['Sparkle\'s here! Dazzling, right?','반짝이 등장! 눈부시지?'],['All eyes on Sparkle!','다들 반짝이만 봐!']],
  quip:[['Nobody\'s watching? Boo.','아무도 안 봐? 칫.'],['Hey! Look this way!','야, 이쪽 좀 봐 봐!']],
  cheer:[['Ta-daa!','짜잔!']],
  hurt:[['My shine!','내 반짝이가!'],['Hmph! That one didn\'t count!','흥! 방금 건 연습이야!']],
  combo:[['Did you see that? Did you?','봤어? 방금 봤지?'],['Sparkle\'s on fire!','반짝이 대활약!']],
  rescue:[['Saved by Sparkle!','반짝이가 구했지롱!'],['Thank me later!','고마운 건 나중에!']]},
 torr:{line:[['...Leave it.','...맡겨.'],['...Let\'s roll.','...가자.']],
  quip:[['...','...'],['...Mm.','...응.']],
  cheer:[['Rolling.','간다.']],
  hurt:[['...Fine.','...괜찮아.'],['...Hm.','...흠.']],
  combo:[['...Good.','...좋아.'],['...More.','...더.']],
  rescue:[['...Got you.','...찾았다.'],['...Go home.','...집에 가.']]},
 chewy:{line:[['U-um... I\'ll do my best!','저, 저기... 열심히 할게!'],['I-I\'ll try not to get in the way...','바, 방해 안 되게 할게...']],
  quip:[['Is... is someone looking?','누, 누가 보고 있어?'],['S-sorry, I\'m just standing here...','미, 미안... 그냥 서 있는 거야...']],
  cheer:[['Hup!','영차!']],
  hurt:[['Eek! S-sorry!','히익! 미, 미안!'],['D-don\'t look!','보, 보지 마!']],
  combo:[['I... I did that?','내, 내가 한 거야?'],['W-wow...!','우, 우와...!']],
  rescue:[['Y-you\'re safe now...','이, 이제 괜찮아...'],['Um... welcome back...','저기... 어서 와...']]},
 rainbow:{line:[['Mm... the clouds are humming...','음... 구름이 노래해...'],['Let\'s float along...','둥실둥실 가 볼까...']],
  quip:[['Zzz... five more minutes...','쿨... 오 분만 더...'],['That cloud looks like cake...','저 구름, 케이크 같아...']],
  cheer:[['Wheee...','둥실...']],
  hurt:[['Whoa... spinny...','어라... 빙글빙글...'],['Huh...? Ow...','응...? 아야...']],
  combo:[['So many colors...','색이 잔뜩이네...'],['Pretty sparkles...','반짝반짝 예쁘다...']],
  rescue:[['Oh... hello, friend...','아... 안녕, 친구...'],['Welcome to the dream...','꿈속에 온 걸 환영해...']]}};
const CLT={};
function charPick(kind){ const L=(CLINES[COMPID]||CLINES.wakppu)[kind]; if(!L) return {en:'',ko:''}; const p=L[(Math.random()*L.length)|0]; return {en:p[0],ko:p[1]}; }
function charLine(kind,force){ if(titleOn||!skOn()) return; if(!force&&(T-(CLT[kind]??-99)<7||T-(CLT._??-99)<2.5||SK.bub)) return; CLT[kind]=CLT._=T; bubble(nm(charPick(kind)),1.6); }
// 숨은 친구를 구하면 한마디
{ let hid=0; const _cs=charStep; charStep=function(dt){ _cs(dt); const n=stage.hidden||0; if(n>hid&&!titleOn) charLine('rescue',true); hid=n; };
  const _ll=loadLevel; loadLevel=function(id){ _ll(id); hid=0; }; }
// 첫 대사, 혼잣말, 스킬 외침을 말버릇 표에서 고른다 (지도 카드는 첫 줄을 쓴다)
for(const id in CLINES){ const c=COMPS[id], L=CLINES[id]; c.line={en:L.line[0][0],ko:L.line[0][1]}; c.quip={en:L.quip[0][0],ko:L.quip[0][1]}; c.cheer={en:L.cheer[0][0],ko:L.cheer[0][1]}; }

// ───────── 목소리: 동료를 고를 때 그 동료의 소리만 불러온다 (96개를 한꺼번에 받지 않는다)
const VO_KEYS=['jump','jump2','yahoo','giggle','ouch','pop','wow','hehe','sad','hey','strain','sleep'];
function ensureVoice(id){ if(!id||id==='wakppu'||typeof ensureS!=='function'||!MANI) return; for(const k of VO_KEYS) ensureS('vo_'+id+'_'+k); }
setComp=(function(_s){ return function(id,fx){ const r=_s(id,fx); ensureVoice(COMPID); return r; }; })(setComp);
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); ensureVoice(COMPID); }; }
{ let t=0; const iv=setInterval(()=>{ if(MANI){ ensureVoice(COMPID); clearInterval(iv); } else if(++t>60) clearInterval(iv); },500); }

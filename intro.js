// ════════ 처음 보는 것 설명: 새 몬스터, 새 장치, 새 땅이 처음 화면에 들어오면 잠깐 멈추고 알려 준다 ════════
// 한 번 본 것은 다시 묻지 않는다(기기에 저장). 설정의 '도움말 다시 보기'로 처음부터 다시 볼 수 있다.
'use strict';
const IL2=(en,ko)=>({en,ko});
const ITEMS=[
  // 장치와 땅
  {k:'spring',n:IL2('Wax spring','샘'),d:IL2('Roll through it to mend a cracked shell. If you go down, you start again from the last spring.','지나가면 금 간 껍질이 낫고, 쓰러지면 마지막으로 지난 샘에서 다시 시작해.'),f:()=>springs.filter(s=>!s.rescue&&!s.comp).map(s=>({x:s.x,y:gY(s.x)-40,r:60}))},
  {k:'rescue',n:IL2('Rescue spring','구조 샘'),d:IL2('Only for a bare Mallang: it puts your shell back on so you can break what\'s ahead.','말랑이가 됐을 때만 껍질을 다시 씌워 줘. 앞을 막은 왁스를 깨고 갈 수 있게.'),f:()=>springs.filter(s=>s.rescue).map(s=>({x:s.x,y:gY(s.x)-40,r:60}))},
  {k:'cage',n:IL2('Hidden friend','숨은 친구'),d:IL2('A friend trapped in wax. Break it open and they go home to the village.','왁스에 갇힌 친구야. 깨서 구해 주면 마을로 돌아가.'),f:()=>waxes.filter(o=>o.alive&&o.type==='cage'&&!o.nodraw).map(o=>({x:o.x,y:o.y,r:o.r+16}))},
  {k:'low',n:IL2('Low gap','낮은 틈'),d:IL2('Just roll in and you squish flat to get through.','그냥 굴러 들어가면 납작하게 눌려서 빠져나가.'),f:()=>rocks.filter(k=>k.low).map(k=>({x:k.x+k.w/2,y:gY(k.x+k.w/2)-40,r:70}))},
  {k:'sticky',n:IL2('Sticky wall','끈적이 벽'),d:IL2('Jump at it and you stick. Tap while stuck to kick off and climb.','뛰어들면 찰싹 붙어. 붙어 있을 때 누르면 벽을 차고 올라가.'),f:()=>MECH.sticky.map(k=>({x:k.x+k.w/2,y:k.y+Math.min(k.h,300)/2,r:80}))},
  {k:'dash',n:IL2('Dash pad','질주 발판'),d:IL2('Roll over it to shoot ahead. Fast enough, you smash even hard wax.','지나가면 쏜살같이 빨라져. 그 속도면 단단한 왁스도 깨.'),f:()=>(typeof DASH!=='undefined'?DASH:[]).map(p=>({x:p.x+(p.w||170)/2,y:gY(p.x+(p.w||170)/2)-10,r:90}))},
  {k:'hard',n:IL2('Hard wax','단단한 왁스'),d:IL2('Striped wax only breaks when you ram it really fast.','줄무늬 왁스는 아주 빠르게 들이받아야만 깨져.'),f:()=>waxes.filter(o=>o.alive&&o.hard).map(o=>({x:o.x,y:o.y,r:Math.max(o.w,o.h)/2+14}))},
  {k:'thick',n:IL2('Thick wax','두꺼운 왁스'),d:IL2('Takes a few hits. Ram it again, or hit it harder to break more at once.','한 번에 안 깨져. 여러 번 들이받거나 더 세게 치면 여러 겹이 한꺼번에 깨져.'),f:()=>waxes.filter(o=>o.alive&&o.type==='thick'&&!o.hard).map(o=>({x:o.x,y:o.y,r:Math.max(o.w,o.h)/2+14}))},
  {k:'plate',n:IL2('Wax paving','왁스 포장 길'),d:IL2('Hard road you can\'t press. Smash it to get soft ground back.','딱딱해서 눌리지 않는 길이야. 깨면 말랑한 땅이 돌아와.'),f:()=>waxes.filter(o=>o.alive&&o.type==='plate').map(o=>({x:o.x,y:o.y,r:70}))},
  {k:'drip',n:IL2('Dripping wax','촛농 방울'),d:IL2('Hot wax drips from above. Watch the drop and roll past between drips.','위에서 뜨거운 촛농이 떨어져. 떨어지는 틈을 보고 지나가.'),f:()=>waxes.filter(o=>o.alive&&o.type==='drip').map(o=>({x:o.x,y:o.y,r:o.r+16}))},
  {k:'z_ice',n:IL2('Slippery ice','미끄러운 얼음'),d:IL2('Hard to stop on. Marbles roll down, so keep moving.','멈추기 어려워. 구슬이 굴러 내려오니 멈추지 말고 가.'),f:()=>zonesOf('ice')},
  {k:'z_bouncy',n:IL2('Bouncy ground','통통 바닥'),d:IL2('Fall onto it and you bounce up high. Use it to get over tall walls.','떨어지면 높이 튀어 올라. 높은 벽은 이걸로 넘어.'),f:()=>zonesOf('bouncy')},
  {k:'z_slow',n:IL2('Sticky swamp','끈적한 늪'),d:IL2('Slows you down. Launch yourself to get across quickly.','들어가면 느려져. 쏘아 올라서 빨리 건너가.'),f:()=>zonesOf('slow')},
  {k:'z_cold',n:IL2('Frozen ground','얼어붙은 땅'),d:IL2('Too cold to press. Light the little candles nearby to melt it.','차가워서 눌리지 않아. 근처 몽당초에 불을 켜면 녹아.'),f:()=>zonesOf('cold')},
  // 몬스터
  ...[['grunt','Ram it hard and it breaks.','세게 들이받으면 깨져.'],
      ['hopper','Hit it while it\'s on the ground. Don\'t be under it when it lands.','땅에 있을 때 쳐. 내려앉을 때 밑에 있으면 아파.'],
      ['spiky','The top is all spikes. Ram it fast from the side.','위는 가시야. 옆에서 빠르게 들이받아.'],
      ['snail','Its head hurts. Hit the shell from above or behind.','머리는 아파. 등껍질을 위나 뒤에서 쳐.'],
      ['roller','It rolls at you. Hit it when it bumps into something and gets dizzy.','굴러서 덤벼. 부딪혀서 어지러울 때 쳐.'],
      ['flyer','It dives at you. Dodge, then launch up into it from below.','내리꽂아. 피한 다음 아래에서 쏘아 올라가 맞혀.'],
      ['stomper','It slams down. Wait for the slam, then hit it from the side.','쿵 내려찍어. 찍고 난 뒤에 옆에서 쳐.'],
      ['guard','Its shield moves with the beat. Hit it when the shield drops, or from behind.','박자에 맞춰 방패를 들어. 방패가 내려갔을 때나 뒤에서 쳐.'],
      ['cannon','It shoots wax pellets at you. Roll fast and you break the pellets. Ram it hard to break it.','촛농 탄을 쏴. 빠르게 구르면 탄이 깨지고, 아주 세게 부딪쳐야 포탑이 깨져.'],
      ['thrower','It lobs embers that leave fire on the ground. Keep moving.','불똥을 던지고, 떨어진 자리에 잠깐 불이 남아. 멈추지 마.'],
      ['bomber','Its fuse lights when you get close. Knock it away and it blows up the wax where it lands.','가까이 가면 심지에 불이 붙어. 쳐서 날리면 날아간 자리에서 터져 둘레 왁스를 깨.'],
      ['ghost','It chases you through walls when you turn away. Roll straight at it and it hides its face. Hit it then.','등을 보이면 벽을 뚫고 쫓아와. 마주 달려가면 얼굴을 가리니까 그때 쳐.']]
    .map(([kind,en,ko])=>({k:'m_'+kind,mon:true,n:IL2(FOEINFO[kind].name.en,FOEINFO[kind].name.ko),d:IL2(en,ko),f:()=>FOES.filter(o=>o.alive&&o.kind===kind).map(o=>({x:o.x,y:o.y,r:(o.r||30)+18,o}))}))];
function zonesOf(t){ const f=focus(); return MECH.zones.filter(z=>z.type===t).map(z=>{ const x=clamp(f.x+160,z.x0+60,z.x1-60); return {x,y:gY(x)-10,r:80}; }); }
const INTRO={on:null,cool:2};
function introSeen(k){ return !!(PROG.seen&&PROG.seen['i_'+k]); }
// 화면 안, 앞쪽에 처음 보이는 것 중 가장 가까운 것
function introScan(){ const f=focus(); for(const it of ITEMS){ if(introSeen(it.k)) continue; let best=null;
    for(const p of it.f()){ const dx=p.x-f.x; if(dx<-80||dx>620||Math.abs(p.y-f.y)>360) continue; if(!best||Math.abs(dx)<Math.abs(best.x-f.x)) best=p; }
    if(best) return {it,p:best}; } return null; }
Object.assign(I18N.en,{inNew:'First time!',inNewMon:'New monster!',inGo:'Tap to continue',inReset:'Show tips again',inResetDone:'Tips will show again'});
Object.assign(I18N.ko,{inNew:'처음 보는 것!',inNewMon:'새 몬스터!',inGo:'눌러서 계속',inReset:'도움말 다시 보기',inResetDone:'도움말을 처음부터 다시 보여 줄게'});
{ const css=document.createElement('style'); css.textContent=`
#intro{position:fixed;inset:0;z-index:25;display:flex;align-items:flex-start;justify-content:center;padding-top:max(92px,14vh);cursor:pointer}
#intro[hidden]{display:none}
#intro .box{pointer-events:none;background:rgba(255,250,242,.96);border-radius:18px;padding:10px 16px 9px;max-width:min(560px,90vw);box-shadow:0 8px 28px rgba(60,40,40,.25);border:3px solid #ffcf7a;animation:inPop .35s cubic-bezier(.2,1.5,.4,1) both;font:600 14px/1.45 system-ui,sans-serif;color:#5d554b}
#intro.mon .box{border-color:#f08a7a}
@keyframes inPop{from{transform:translateY(30px) scale(.8);opacity:0}to{transform:none;opacity:1}}
#intro .tag{font:900 11px/1 system-ui,sans-serif;color:#e0805a;letter-spacing:.08em}
#intro b{display:block;margin:3px 0 2px;font:900 19px/1.15 'Black Han Sans',system-ui,sans-serif;color:#5d4a40}
#intro .go{display:block;margin-top:4px;text-align:right;font:800 11px/1 system-ui,sans-serif;color:#b09a80;animation:hsBlink 1.4s ease-in-out infinite}`; document.head.appendChild(css);
  const ov=document.createElement('div'); ov.id='intro'; ov.hidden=true; ov.innerHTML='<div class="box"><span class="tag"></span><b></b><span class="tx"></span><span class="go"></span></div>'; document.body.appendChild(ov);
  const close=()=>{ if(!INTRO.on||performance.now()-INTRO.t0<450) return; INTRO.on=null; INTRO.cool=1.6; ov.hidden=true; if(AC) bell(7,AC.currentTime,0.08); };
  ov.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); close(); });
  window.addEventListener('keydown',e=>{ if(INTRO.on&&(e.key===' '||e.key==='Enter')) close(); });
  window.introOpen=function(it,p){ INTRO.on={it,p}; INTRO.t0=performance.now(); PROG.seen=PROG.seen||{}; PROG.seen['i_'+it.k]=1; saveProg(); if(press){ press=null; pressStop(); }
    ov.classList.toggle('mon',!!it.mon); ov.querySelector('.tag').textContent=tr(it.mon?'inNewMon':'inNew'); ov.querySelector('b').textContent=nm(it.n); ov.querySelector('.tx').textContent=nm(it.d); ov.querySelector('.go').textContent=tr('inGo'); ov.hidden=false;
    if(AC){ const q=AC.currentTime; bell(it.mon?2:5,q,0.12); bell(it.mon?6:9,q+0.1,0.12); } vib(12); };
  // 설정: 도움말 다시 보기
  const st=document.getElementById('stog'); if(st){ const b=document.createElement('button'); b.id='s_bTips'; b.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#5d554b" stroke-width="2"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.6" fill="none" stroke="#5d554b" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.8" r="1.2" fill="#5d554b"/></svg><span></span>'; st.appendChild(b);
    const sync=()=>{ b.querySelector('span').textContent=tr('inReset'); }; sync(); const _al=applyLang; applyLang=function(){ _al(); sync(); };
    b.onclick=()=>{ for(const k of Object.keys(PROG.seen||{})) if(k.startsWith('i_')) delete PROG.seen[k]; saveProg(); showNote(tr('inResetDone'),1800); }; } }
// 설명이 떠 있는 동안 게임을 멈춘다(그리기는 계속해서 그 물건이 빛나는 모습이 보인다)
step=(function(_s){ return function(dt){ if(INTRO.on) return; return _s(dt); }; })(step);
// 실제 화면에서만 살핀다(자동 테스트 브라우저에서는 띄우지 않는다)
render=(function(_r){ return function(dt){ _r(dt);
    if(INTRO.on||(navigator.webdriver&&!window.__introTest)||window.__qaNoIntro) return; INTRO.cool-=dt||0;
    if(INTRO.cool>0||titleOn||paused||!LV||LV.boss||LV.id==='play'||stage.cleared||MECH.ending||(state!=='shell'&&state!=='flesh')) return;
    if(typeof BOOK!=='undefined'&&BOOK.on) return; const hit=introScan(); if(hit) introOpen(hit.it,hit.p); }; })(render);
// 설명하는 물건 둘레에 반짝이는 고리와 화살표
drawMechFront=(function(_d){ return function(x0,x1){ _d(x0,x1); const I=INTRO.on; if(!I) return; const p=I.p, o=p.o; const x=o?o.x:p.x, y=o?o.y:p.y, r=p.r;
    ctx.save(); const k=0.5+0.5*Math.sin(performance.now()/160); ctx.strokeStyle=I.it.mon?'rgba(240,110,90,'+(0.55+0.4*k)+')':'rgba(255,200,90,'+(0.55+0.4*k)+')'; ctx.lineWidth=6; ctx.setLineDash([12,9]); ctx.lineDashOffset=-performance.now()/30; ctx.beginPath(); ctx.arc(x,y,r+6*k,0,TAU); ctx.stroke(); ctx.setLineDash([]);
    const ay=y-r-30-8*k; ctx.fillStyle=I.it.mon?'#f06e5a':'#ffb84d'; ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x,ay+22); ctx.lineTo(x-16,ay); ctx.lineTo(x-6,ay); ctx.lineTo(x-6,ay-18); ctx.lineTo(x+6,ay-18); ctx.lineTo(x+6,ay); ctx.lineTo(x+16,ay); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }; })(drawMechFront);
window.__g.introScan=()=>{ const h=introScan(); return h&&h.it.k; }; window.__g.INTRO=INTRO;

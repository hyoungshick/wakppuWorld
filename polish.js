// ════════ 다듬기: 목표를 미리 보여 주기, 지도의 스테이지 카드, 구한 친구 표시, 상황별 표정, 언어 일관성 ════════
'use strict';
Object.assign(I18N.en,{panHint:'Roll back onto the scale pan!',gExit:'Reach the exit',gHid:'Rescue hidden friends',gBossA:'No respawn',gBossB:'Under 2 minutes',gBoss:'Defeat the boss',play:'Play',bestT:'Best',chalDone:'Challenge complete!',again2:'Let\'s try again!',goals:'Goals'});
Object.assign(I18N.ko,{panHint:'뒤의 저울 발판에 올라가 봐!',gExit:'출구 도착',gHid:'숨은 친구 구하기',gBossA:'한 번도 안 쓰러지기',gBossB:'2분 안에',gBoss:'보스 물리치기',play:'시작',bestT:'최고 기록',chalDone:'도전 성공!',again2:'다시 해 보자!',goals:'목표'});
// 설정 창의 소리, 진동 글자가 언어를 바꾼 직후에도 따라오게
applyLang=(function(_al){ return function(){ _al(); syncSet(); }; })(applyLang);

// ───────── 목표 세 줄: 스테이지에 들어갈 때, 쉬는 창, 지도 카드에서 같은 모양으로 보여 준다
const PROGK={s11:['combo',10],s12:['burst',5],s22:['fever',2],s31:['combo',15],s34:['fever',2],s41:['combo',12],s42:['burst',4],s51:['fever',2],s53:['combo',20]};
function stageTitle(id){ const L=LEVELS[id], w=L.world||1, i=ORDER[w-1].indexOf(id); const n=nm(L.name)||''; return L.boss?(bossKnown(id)?n:'???'):(/^\d-\d/.test(n)?n:w+'-'+(i+1)+' '+n); }
const GI={exit:'<svg viewBox="0 0 24 24"><path d="M6 3v18" stroke="#8a7a68" stroke-width="2.4" stroke-linecap="round"/><path d="M6 4h11l-3 4 3 4H6z" fill="#f08a7a"/></svg>',
  chal:'<svg viewBox="0 0 24 24"><path d="M12 2.5l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.4l-5.8 3.4 1.5-6.4L2.8 9.1l6.5-.6z" fill="#ffc94a" stroke="#e0a020" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  hid:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" fill="#ffcf5a" stroke="#e0a020" stroke-width="1.2"/><circle cx="9.5" cy="12" r="1.3" fill="#5d4a2a"/><circle cx="14.5" cy="12" r="1.3" fill="#5d4a2a"/><path d="M10 15.5q2 1.6 4 0" stroke="#5d4a2a" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>'};
// live=true면 지금 판의 진행, 아니면 저장된 도장
function goalsHTML(id,live){ const L=LEVELS[id], b=stBits(id), here=live&&LV&&LV.id===id; let rows;
  if(L.boss) rows=[[GI.exit,tr('gBoss'),'',b&1],[GI.chal,tr('gBossA'),'',b&2],[GI.hid,tr('gBossB'),'',b&4]];
  else { const c=chalOf(id), pk=PROGK[id]; let cp=''; if(here&&pk){ const v=pk[0]==='combo'?GSX.maxCombo:pk[0]==='burst'?GSX.burstBest:GSX.fevers; cp=Math.min(v,pk[1])+'/'+pk[1]; }
    const hb=here?(stage.hidBits|0):hidBitsOf(id), hn=pop3(hb);
    rows=[[GI.exit,tr('gExit'),'',b&1],[GI.chal,nm(c.l),cp,(b&2)||(here&&PROGK[id]&&c.t())],[GI.hid,tr('gHid'),hn+'/3',(b&4)||hn>=3]]; }
  return rows.map(r=>'<div class="gr'+(r[3]?' ok':'')+'"><i>'+r[0]+'</i><span>'+r[1]+'</span><b>'+(r[3]?'✓':r[2])+'</b></div>').join(''); }
{ const st=document.createElement('style'); st.textContent=`
.gr{display:flex;align-items:center;gap:8px;font:800 13.5px/1.2 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#5d4f58;padding:4px 0;word-break:keep-all;text-align:left}
.gr i{width:20px;height:20px;flex:none}.gr i svg{width:20px;height:20px;display:block}
.gr span{flex:1}.gr b{font-weight:900;color:#a8988a;min-width:30px;text-align:right}
.gr.ok span{color:#3f9a72}.gr.ok b{color:#3fae7c}
#goalcard{zoom:.9;position:fixed;left:calc(14px + env(safe-area-inset-left));top:calc(92px + env(safe-area-inset-top));transform:translate(-14px,0);opacity:0;z-index:3;pointer-events:none;min-width:250px;max-width:86vw;background:rgba(255,252,246,.95);border-radius:18px;padding:10px 16px 8px;box-shadow:0 5px 0 rgba(90,70,100,.12),0 10px 26px rgba(90,70,100,.16);transition:opacity .35s,transform .35s}
#goalcard.in{opacity:1;transform:translate(0,0)}
#goalcard h4{margin:0 0 4px;font:900 16px/1.2 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#4d3f56;text-align:center}
#pgoals{margin:2px 18px 8px;padding:8px 14px;background:rgba(255,246,230,.9);border-radius:14px}
#mCard{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;background:rgba(80,60,90,.28)}
#mCard[hidden]{display:none}
#mCard .mc{width:min(340px,88vw);background:#fffdf8;border-radius:24px;padding:16px 20px 14px;box-shadow:0 8px 0 rgba(90,70,100,.18),0 16px 40px rgba(90,70,100,.25);animation:mcIn .22s ease-out}
@keyframes mcIn{from{transform:scale(.9);opacity:0}}
#mCard h3{margin:0 0 2px;font:900 20px/1.2 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#4d3f56;text-align:center}
#mCard .bt{font:800 12px system-ui;color:#a8988a;text-align:center;margin-bottom:6px;min-height:14px}
#mCard .go{display:block;width:100%;margin-top:10px;border:0;border-radius:18px;padding:12px;font:900 18px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#fff;background:linear-gradient(#ffb36a,#f08a4a);box-shadow:0 5px 0 #c96a34;cursor:pointer}
#mCard .go:active{transform:translateY(3px);box-shadow:0 2px 0 #c96a34}
#map .path{align-items:center;padding:3vh 0}
#map .nd2:nth-of-type(4n+1){transform:translateY(-2.6vh)}#map .nd2:nth-of-type(4n+3){transform:translateY(2.6vh)}
#map .ln2{transform:rotate(0deg)}
#map .nd2 .nm{position:absolute;top:calc(100% + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;font:800 11px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#5d4f58;background:rgba(255,252,246,.85);border-radius:9px;padding:2px 7px}
#map .nd2{position:relative}
#stog button span{white-space:normal;word-break:keep-all;line-height:1.15;text-align:center;padding:0 3px;max-width:100%}
`; document.head.appendChild(st); }
const goalEl=document.createElement('div'); goalEl.id='goalcard'; document.body.appendChild(goalEl);
let goalTok=0;
function showGoals(id,ms,brief){ const tok=++goalTok; goalEl.innerHTML='<h4>'+stageTitle(id)+'</h4>'+(brief?'':goalsHTML(id,true)); goalEl.classList.add('in'); setTimeout(()=>{ if(tok===goalTok) goalEl.classList.remove('in'); },ms||3200); }
const POL={chalT:0,chalWas:false,resp:[],sadT:-1,lastState:'',cliffT:0};
{ const _ll=loadLevel; loadLevel=function(id){ _ll(id); goalEl.classList.remove('in'); goalTok++; POL.resp=[]; POL.sadT=-1; POL.chalWas=true;
    const first=id==='s11'&&!(stBits('s11')&1); if((id!=='play'&&id!=='tut')&&!first&&!titleOn) duringRun(500,()=>{ if(!BOOK.on) showGoals(id,2200,true); });   /* 시작할 때는 판 이름만. 세 목표는 쉬기 화면과 지도에서 본다 */
    POL.chalWas=!!(LEVELS[id]&&!LEVELS[id].boss&&(id!=='play'&&id!=='tut')&&PROGK[id]&&chalOf(id).t()); }; }
// 쉬는 창에 목표
{ const pc=document.getElementById('pcard'), g=document.createElement('div'); g.id='pgoals'; pc.insertBefore(g,pc.children[1]||null);
  setPause=(function(_sp){ return function(v){ if(v){ goalEl.classList.remove('in'); goalTok++; } if(v&&LV&&(LV.id!=='play'&&LV.id!=='tut')&&!titleOn&&!stage.cleared){ g.innerHTML=goalsHTML(LV.id,true); g.style.display=''; } _sp(v); }; })(setPause); }

// ───────── 지도: 스테이지를 누르면 이름, 목표, 최고 기록이 뜨고 거기서 시작한다
{ const m=document.getElementById('map'), c=document.createElement('div'); c.id='mCard'; c.hidden=true; m.appendChild(c);
  // Dismiss after the click is delivered, not on touch-down (which can expose the button underneath).
  c.addEventListener('click',e=>{ if(e.target===c){ e.stopPropagation(); c.hidden=true; } });
  renderMap=(function(_rm){ return function(){ _rm(); c.hidden=true;
    for(const b of document.querySelectorAll('#mPath .nd2')){ const id=b.dataset.id, L=LEVELS[id]; if(!L) continue; if(!b.classList.contains('lk')){ const s=document.createElement('span'); s.className='nm'; s.textContent=L.boss&&!bossKnown(id)?'???':nm(L.name).replace(/^\d-\d\s*/,''); b.appendChild(s); }
      const old=b.onclick; b.onclick=()=>{ if(!unlocked(id)) return old(); audioInit(); if(AC){ bell(4,qt(),0.12); } const bt=(PROG.st[id]&&PROG.st[id].t)?tr('bestT')+' '+fmtTime(PROG.st[id].t):'';
        c.innerHTML='<div class="mc"><h3>'+stageTitle(id)+'</h3><div class="bt">'+bt+'</div>'+goalsHTML(id,false)+'<button class="go">▶ '+tr('play')+'</button></div>'; c.hidden=false;
        c.querySelector('.go').onclick=()=>{ c.hidden=true; m.hidden=true; startLevel(id); }; }; } }; })(renderMap); }

// ───────── 왁스가 파스텔 배경에 묻히지 않게 가는 테두리. 전에 구한 친구는 흐리게, 아직 못 구한 친구는 빛나게
{ const _dw=drawWax; drawWax=function(o){ if(o.hidden&&o.was){ ctx.save(); ctx.globalAlpha=0.38; _dw(o); ctx.restore(); return; }
    _dw(o); if(o.nodraw||o.boss) return;
    if(o.hidden){ const k=0.5+0.5*Math.sin(T*3+o.ph); ctx.strokeStyle='rgba(255,196,60,'+(0.35+0.4*k)+')'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(o.x,o.y,o.r+9+k*5,0,TAU); ctx.stroke(); return; }
    if(o.type==='block'||o.type==='orb'||o.type==='thick'){ ctx.strokeStyle='rgba(120,88,78,.42)'; ctx.lineWidth=1.8; ctx.beginPath(); if(o.round) ctx.arc(o.x,o.y,o.r+1,0,TAU); else ctx.roundRect(o.x-o.w/2-1,o.y-o.h/2-1,o.w+2,o.h+2,12); ctx.stroke(); } }; }

// ───────── 도전 성공 알림, 상황별 표정
function stepPolish(dt){ if(!LV||titleOn||stage.cleared) return; const f=focus();
  POL.chalT-=dt; if(POL.chalT<=0){ POL.chalT=0.25; if(!LV.boss&&PROGK[LV.id]){ const ok=!!chalOf(LV.id).t(); if(ok&&!POL.chalWas){ POL.chalWas=true; bubble('★ '+tr('chalDone'),2); if(AC){ const q=qt(); [4,7,11,14].forEach((n,i)=>bell(n,q+i*S16,0.15)); } vib([10,20,30]); showGoals(LV.id,2200); } } }
  // 떠 있는 왁스 위에 가만히 얹혀 땅을 눌러도 못 움직이는 상황을 풀어 준다
  { const bs=state==='shell'?[ball]:state==='flesh'?drops:[]; for(const q of bs){ if(q.stick||q.frz>0||MECH.captured) continue; if(q.gT>1.1&&Math.hypot(q.vx,q.vy)<30){ q.perch=(q.perch||0)+dt; if(q.perch>0.5){ q.perch=0; q.vx=(SK.dir||1)*280; q.vy=-240; } } else q.perch=0; } }
  // 저울 발판을 뛰어넘어 닫힌 문 앞에 서 있으면 발판을 알려 준다
  for(const sc of MECH.scales){ if(sc.open) continue; const g=sc.gate; if(f.x>sc.x+120&&f.x<g.x+10&&g.x-f.x<140){ sc.wait=(sc.wait||0)+dt; if(sc.wait>1.4){ sc.wait=-6; bubble('← '+tr('panHint'),2.6); } } else if((sc.wait||0)>0) sc.wait=0; }
  // 숨은 친구를 발견하면 그쪽을 보며 기뻐한다
  if(state==='shell'||state==='flesh') for(const o of waxes){ if(!o.alive||!o.hidden||o.found||o.spot) continue; if(Math.abs(o.x-f.x)<520&&Math.abs(o.y-f.y)<420){ o.spot=true; if(state==='shell') setFace('happy',1.4); bubble('!',1.1); say('wow'); break; } }
  // 높은 낭떠러지 앞에서 천천히 다가가면 긴장한다
  POL.cliffT-=dt; if(state==='shell'&&ball.on&&POL.cliffT<=0&&Math.abs(ball.vx)<260){ const dir=Math.sign(ball.vx)||1, x=clamp(ball.x+dir*210,0,LEN); if(gY(x)-gY(ball.x)>300){ POL.cliffT=4; setFace('shock',0.9); } }
  // 잇달아 실패하면 풀이 죽었다가 다시 마음을 다잡는다
  if(state==='respawn'&&POL.lastState!=='respawn'){ POL.resp.push(T); while(POL.resp.length&&T-POL.resp[0]>30) POL.resp.shift(); if(POL.resp.length>=3){ POL.sadT=T; POL.resp=[]; } } POL.lastState=state;
  if(POL.sadT>=0&&state==='shell'){ const d=T-POL.sadT; if(d<1.6) setFace('sad',0.2); else { POL.sadT=-1; setFace('proud',1.4); bubble(tr('again2'),1.8); say('hey',true); } } }
{ const _sm=stepMech; stepMech=function(dt){ _sm(dt); stepPolish(dt); }; }
// 마을에 들어서면 친구들이 차례로 폴짝 뛰며 반긴다
openVillage=(function(_ov){ return function(){ _ov(); for(let i=0;i<Math.min(60,VIL.n);i++) VIL.hop[i]=0.35+i*0.035; if(VIL.n>0&&AC){ const q=qt(); [0,4,7].forEach((n,i)=>bell(n,q+i*S16*2,0.1)); } }; })(openVillage);
toTitle=(function(_tt){ return function(){ goalEl.classList.remove('in'); goalTok++; _tt(); }; })(toTitle);
// 지도는 배경이 투명해서, 판의 목표 카드가 떠 있는 채로 지도로 가면 카드가 지도 위에 비쳐 보였다
openMap=(function(_om){ return function(){ goalEl.classList.remove('in'); goalTok++; return _om.apply(this,arguments); }; })(openMap);

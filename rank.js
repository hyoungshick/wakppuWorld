// ════════ 등급: 잘 달린 만큼 알아준다 ════════
// 깨기만 해도 통과는 되고, 잘하는 사람에게는 S가 기다린다. 다섯 가지를 더해 백 점: 안 맞기 30, 안 쓰러지기 20, 이어 깨기 20, 묘기 15, 빠르기 15
// S 85 / A 65 / B 40 / C. 가장 좋은 등급만 남고 지도에 붙는다. 한 월드의 네 판이 모두 S면 그 월드에서 황금 보드를 탄다
'use strict';
const RANKS=['C','B','A','S'], RANK_COL={S:['#ffd23f','#e08a00'],A:['#ff8fb4','#c23a70'],B:['#7cc4ff','#2f6fb8'],C:['#a9d9a0','#4e8a52']};
Object.assign(I18N.ko,{rkHit:'안 맞기',rkFall:'안 쓰러지기',rkCombo:'이어 깨기',rkTrick:'묘기',rkFast:'빠르기',rkGold:'이 월드 모두 S! 황금 보드를 탄다'});
Object.assign(I18N.en,{rkHit:'No hits',rkFall:'No falls',rkCombo:'Combo',rkTrick:'Tricks',rkFast:'Speed',rkGold:'All S in this world! You ride the golden board'});
hurtShell=(function(_h){ return function(){ const b=ball, c=b.cracks, s=state, o=b.over||0; const r=_h.apply(this,arguments); if(b.cracks>c||state!==s||(b.over||0)<o) GSX.hurt++; return r; }; })(hurtShell);
function rankParts(sec){ const par=parOf(LV); return [['rkHit',Math.max(0,30-GSX.hurt*10),30],['rkFall',Math.max(0,20-GSX.resp*10),20],['rkCombo',Math.round(20*Math.min(1,GSX.maxCombo/30)),20],['rkTrick',Math.round(15*Math.min(1,GSX.trick/900)),15],['rkFast',Math.round(15*clamp(1-(sec-par)/par,0,1)),15]]; }
function rankOf(p){ return p>=85?3:p>=65?2:p>=40?1:0; }
const rankGot=id=>{ const v=PROG.rank&&PROG.rank[id]; return Number.isInteger(v)&&v>=0&&v<4?v:-1; };
function goldBoard(w){ w=w||(LV&&LV.world)||1; return ORDER[w-1].filter(i=>i[0]==='s'&&i!=='s11').every(i=>rankGot(i)===3); }
{ const st=document.createElement('style'); st.textContent=`
#rank{position:absolute;left:14px;top:26px;width:94px;height:94px;z-index:5;pointer-events:none;transform:rotate(-9deg) scale(0);opacity:0}
#rank.in{animation:rkIn .45s cubic-bezier(.2,1.7,.4,1) forwards}@keyframes rkIn{0%{transform:rotate(-20deg) scale(3);opacity:0}60%{opacity:1}100%{transform:rotate(-9deg) scale(1);opacity:1}}
#rank b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 62px/1 system-ui,-apple-system,sans-serif;color:var(--a);-webkit-text-stroke:9px #fff;paint-order:stroke fill;filter:drop-shadow(0 4px 0 var(--b)) drop-shadow(0 0 2px var(--b))}
#rkbar{display:flex;gap:7px;justify-content:center;margin:3px 0 5px;opacity:0;transition:opacity .4s}#rkbar.in{opacity:1}
#rkbar span{flex:1 1 0;max-width:92px;font:800 11px/1.15 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#7a675a;text-align:center;white-space:nowrap}
#rkbar i{display:block;height:7px;margin-top:3px;border-radius:4px;background:#efe3d2;overflow:hidden}#rkbar i::before{content:"";display:block;height:100%;width:var(--p);background:var(--c);border-radius:4px;transition:width .6s}
#map .nd2 .rk{position:absolute;right:-9px;top:-11px;font:900 23px/1 system-ui,sans-serif;color:var(--a);-webkit-text-stroke:5px #fff;paint-order:stroke fill;filter:drop-shadow(0 2px 0 var(--b));transform:rotate(9deg);pointer-events:none}`; document.head.appendChild(st);
  const card=document.getElementById('rcard'), r=document.createElement('div'), bar=document.createElement('div'); r.id='rank'; bar.id='rkbar'; card.appendChild(r); const route=document.getElementById('route'); route.parentNode.insertBefore(bar,route);
  showResult=(function(_s){ return function(got,sec){ r.className=''; r.innerHTML=''; bar.className=''; bar.innerHTML=''; const out=_s.apply(this,arguments); if(!LV||!/^s\d\d$/.test(LV.id)||LV.id==='s11') return out;
    const P=rankParts(sec), pts=P.reduce((a,p)=>a+p[1],0), k=rankOf(pts), old=rankGot(LV.id), was=goldBoard(), C=RANK_COL[RANKS[k]]; if(k>old){ (PROG.rank=PROG.rank||{})[LV.id]=k; saveProg(); }
    bar.innerHTML=P.map(p=>'<span>'+tr(p[0])+'<i style="--p:'+Math.round(p[1]/p[2]*100)+'%;--c:'+C[0]+'"></i></span>').join(''); r.style.setProperty('--a',C[0]); r.style.setProperty('--b',C[1]); r.innerHTML='<b>'+RANKS[k]+'</b>';
    RES.rank=()=>{ if(r.className==='in') return; r.className='in'; bar.className='in'; vib([20,30,50]); burstAt(r,1); if(k===3) fxConfetti(120); if(AC){ fxPlay('fx_thud',0.8,1); [0,2,4,7,9].slice(0,2+k).forEach((n,i)=>tuned('fx_glock',n,0.05+i*0.07,0.15)); } if(k>=2) say(k===3?'yahoo':'wow',true); if(!was&&goldBoard()) showNote(tr('rkGold'),4200); };
    RES.timers.push(setTimeout(()=>RES.on&&RES.rank&&RES.rank(),2750)); return out; }; })(showResult);
  finishResult=(function(_f){ return function(){ _f.apply(this,arguments); if(RES.on&&RES.rank&&bar.innerHTML) RES.rank(); }; })(finishResult); 
  renderMap=(function(_m){ return function(){ _m.apply(this,arguments); for(const b of document.querySelectorAll('#mPath .nd2')){ const k=rankGot(b.dataset.id); if(k<0) continue; const e=document.createElement('span'), C=RANK_COL[RANKS[k]]; e.className='rk'; e.textContent=RANKS[k]; e.style.cssText='--a:'+C[0]+';--b:'+C[1]; b.appendChild(e); } }; })(renderMap); }

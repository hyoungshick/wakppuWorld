// ════════ 몸으로 익히기: 안내는 몇 번 보여 줬는지가 아니라, 실제로 해냈는지를 본다 ════════
// 이전에는 말풍선 안내가 세 번 뜨면 못 해 본 기술이라도 다시는 나오지 않았고, 이미 잘 쓰는 사람에게도 세 번을 채웠다.
// 이제 기술마다 성공 횟수를 적는다. 두 번 해내면 안내가 멈추고, 아직이면 일곱 번까지 알맞은 순간에 다시 알려 준다. 처음 해내면 짧게 축하한다.
'use strict';
const LEARN={dash:1,slam:1,glide:1,dive:1,wk:1,stick:1,jb:1};
Object.assign(I18N.ko,{didIt:'해냈다!'}); Object.assign(I18N.en,{didIt:'You did it!'});
function learned(k){ return ((PROG.did||{})[k]||0)>=2; }
function didSkill(k){ if(titleOn||!LV) return; PROG.did=PROG.did||{}; const n=PROG.did[k]||0; if(n>=2) return; PROG.did[k]=n+1; saveProg(); if(n===0&&(PROG.seen||{})[k]){ if(AC) [4,7,9].forEach((d,i)=>tuned('fx_glock',d,AC.currentTime+i*0.07,0.08,1)); const f=focus(); sparkle(f.x,f.y-f.r,8); bubble(tr('didIt'),0.9); } }
hintOnce=(function(_h){ return function(key,text){ if(!LEARN[key]) return _h.apply(this,arguments); if(learned(key)) return; PROG.seen=PROG.seen||{}; const n=PROG.seen[key]||0; if(n>=7) return; PROG.seen[key]=n+1; saveProg(); bubble(text,1.7); }; })(hintOnce);
sparkleDash=(function(_d){ return function(){ const r=_d.apply(this,arguments); if(r) didSkill('dash'); return r; }; })(sparkleDash);
jbLaunched=(function(_j){ return function(m){ if(m&&m.perfect) didSkill('jb'); return _j.apply(this,arguments); }; })(jbLaunched);
{ const W={slam:false,glide:false,gt:0,kicks:0}; step=(function(_s){ return function(dt){ const b=ball, k0=b.kicks||0, g0=W.glide, s0=W.slam, r=_s.apply(this,arguments); W.slam=!!b.slam; if(W.slam&&!s0) didSkill('slam');
    W.glide=!!b.glide; W.gt=W.glide?W.gt+dt:0; if(W.gt>0.5&&W.gt-dt<=0.5) didSkill('glide'); if(g0&&!W.glide&&b.vy>=900) didSkill('dive'); if((b.kicks||0)>k0){ didSkill('wk'); didSkill('stick'); } return r; }; })(step); }

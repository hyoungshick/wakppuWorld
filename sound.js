// ════════ 소리: 녹음된 재질 소리, 좌우와 울림, 월드마다 다른 주변 소리, 상황 따라 바뀌는 음악 ════════
//  1. 효과음은 녹음된 재질 소리(audio/fx_*.wav, music/foley.py로 만든다)를 쓴다. 파일이 없으면 예전 합성음이 그대로 난다.
//  2. 일이 벌어진 자리에서 소리가 난다. 화면 왼쪽 일은 왼쪽에서, 오른쪽 일은 오른쪽에서. sndAt(x,함수)로 감싸면 된다.
//  3. 월드마다 아주 옅은 공간감이 있다. 깨짐, 폭발처럼 세상에서 나는 큰 소리에만 걸고, 구르기, 발소리, 목소리, 버튼은 울리지 않는다.
//     울림은 원래 소리보다 13dB 이상 작고 0.5초 안에 사라져야 한다(tools/qa/sim/reverb.js가 잰다). 되풀이되는 메아리는 쓰지 않는다.
//  4. 월드마다 주변 소리가 깔린다. 목소리 해설이 나올 때, 쉬는 중, 타이틀에서는 물러난다.
//  5. 음악은 쉴 때 부드러워지고, 위험할 때 북이 조여 오고, 신날 때 타악기가 두꺼워진다.
'use strict';
const SPC={ready:false,pan:[],mf:null,wet:null,conv:null,ir:{},w:0,amb:null,ambG:null,ambK:'',ambWant:'',dry:null,calm:0};
const PANS=[-0.75,-0.4,0,0.4,0.75];

// ───────── 배선
audioInit=(function(_a){ return function(){ const r=_a.apply(this,arguments); if(!AC||SPC.ready||!sfx||!mus) return r; SPC.ready=true;
  try{
    SPC.dry=sfx; SPC.send=AC.createBiquadFilter(); SPC.send.type='highpass'; SPC.send.frequency.value=260;
    const bus=p=>{ const n=p&&AC.createStereoPanner?AC.createStereoPanner():AC.createGain(); if(n.pan) n.pan.value=p; n.connect(sfx); return n; };
    SPC.pan=PANS.map(bus); SPC.room=PANS.map(p=>{ const n=bus(p); n.connect(SPC.send); return n; });
    SPC.conv=AC.createConvolver(); SPC.wet=AC.createGain(); SPC.wet.gain.value=0; SPC.send.connect(SPC.conv).connect(SPC.wet).connect(master);
    SPC.mf=AC.createBiquadFilter(); SPC.mf.type='lowpass'; SPC.mf.frequency.value=20000; SPC.mf.Q.value=0.4; mus.disconnect(); mus.connect(SPC.mf).connect(master);
    SPC.ambG=AC.createGain(); SPC.ambG.gain.value=0; SPC.ambG.connect(master);
  }catch(e){ console.warn('space',e); }
  return r; }; })(audioInit);
// 월드 좌표 x에서 난 소리로 들리게 fn을 실행한다. big이면 그 월드의 공간감도 옅게 얹는다
function sndAt(x,fn,big){ if(!SPC.dry||x==null) return fn(); const k=clamp((x-cam.x)*S*cam.z/(W*0.5),-1.1,1.1), i=k<-0.6?0:k<-0.22?1:k<=0.22?2:k<=0.6?3:4, was=sfx; sfx=(big||SPC.room.includes(was)?SPC.room:SPC.pan)[i]; try{ return fn(); } finally{ sfx=was; } }
shatter=(function(_f){ return function(o){ const a=arguments; return sndAt(o&&o.x,()=>_f.apply(this,a),true); }; })(shatter);
crackStage=(function(_f){ return function(o){ const a=arguments; return sndAt(o&&o.x,()=>_f.apply(this,a)); }; })(crackStage);
boom=(function(_f){ return function(x){ const a=arguments; return sndAt(x,()=>_f.apply(this,a),true); }; })(boom);
spawnFriend=(function(_f){ return function(x){ const a=arguments; return sndAt(x,()=>_f.apply(this,a)); }; })(spawnFriend);
bossHit=(function(_f){ return function(B,x){ const a=arguments; return sndAt(x,()=>_f.apply(this,a),true); }; })(bossHit);
bpBreak=(function(_f){ return function(B,p){ const a=arguments; return sndAt(p&&p.x,()=>_f.apply(this,a),true); }; })(bpBreak);

// ───────── 공간감: 월드마다 [길이(초), 양, 어두움]
const ROOM={1:[0.3,0.3,0.5],2:[0.4,0.2,0.75],3:[0.55,0.3,0.5],4:[0.35,0.3,0.6],5:[0.45,0.3,0.4]};
function roomIR(w){ if(SPC.ir[w]) return SPC.ir[w]; const [L,,dk]=ROOM[w], n=Math.floor(AC.sampleRate*L), b=AC.createBuffer(2,n,AC.sampleRate);
  for(let c=0;c<2;c++){ const d=b.getChannelData(c); let lp=0; for(let i=0;i<n;i++){ const t=i/AC.sampleRate, k=Math.pow(1-i/n,2)*Math.exp(-t*3.2/L), a=dk+(0.97-dk)*Math.min(1,t/L*1.6); lp=lp*a+(Math.random()*2-1)*(1-a); d[i]=lp*k*Math.min(1,t/0.008); } }
  return SPC.ir[w]=b; }

// ───────── 주변 소리와 음악의 분위기
const AMBV={1:0.12,2:0.17,3:0.2,4:0.14,5:0.12};
function ambSet(k){ if(SPC.ambWant===k) return; SPC.ambWant=k; const old=SPC.amb, ok=SPC.ambK; SPC.amb=null; SPC.ambK='';
  if(old){ old.g.gain.setTargetAtTime(0,AC.currentTime,0.3); try{ old.src.stop(AC.currentTime+1.6); }catch(_){ } dropS(ok); }
  if(!k) return; ensureS(k).then(it=>{ if(!it||SPC.ambWant!==k||SPC.amb) return; const src=AC.createBufferSource(), g=AC.createGain(); src.buffer=it.bufs[0]; src.loop=true; src.loopStart=it.loopStart||0; src.loopEnd=it.loopEnd||src.buffer.duration;
    g.gain.value=0; g.gain.setTargetAtTime(1,AC.currentTime,0.8); src.connect(g).connect(SPC.ambG); src.start(AC.currentTime,(it.loopStart||0)+Math.random()*10); SPC.amb={src,g}; SPC.ambK=k; }); }
function foesNear(f,d){ for(const o of waxes) if(o.alive&&o.type==='soldier'&&Math.abs(o.x-f.x)<d&&Math.abs(o.y-f.y)<700) return true; return false; }
// 지금 분위기: 2 신남, 1 보통, 0 쉼, -1 위험
function musicMood(){ if(!LV||titleOn||stage.cleared) return 1; if(LV.boss) return ball.cracks>=shellMax()-1&&state==='shell'?-1:1;
  if((state==='shell'&&ball.cracks>=shellMax()-1)||(state==='flesh'&&foesNear(focus(),650))||MECH.chase&&MECH.chase.active&&!MECH.chase.done) return -1; if(combo>=4||fever>0.75) return 2;
  const f=focus(); return !foesNear(f,1100)&&Math.hypot(f.vx||0,f.vy||0)<420?0:1; }
const MOOD={v:1,want:1,t:0};
function stepSpace(){ if(!SPC.ready||!SPC.wet) return; const play=!titleOn&&!paused&&LV&&document.getElementById('map').hidden, w=(LV&&LV.world)||1, t=AC.currentTime;
  if(play&&SPC.w!==w&&QL.lv<2){ SPC.w=w; SPC.conv.buffer=roomIR(w); }
  const wet=play&&QL.lv<2?ROOM[w][1]:0; if(SPC.wetV!==wet){ SPC.wetV=wet; SPC.wet.gain.setTargetAtTime(wet,t,0.4); }
  ambSet(titleOn?'':'amb_w'+w);
  const av=!play||stage.cleared?0:(NARR.cur?0.45:1)*AMBV[w]*(LV.boss?0.5:1)*(MOOD.v===0?1.7:1); if(SPC.ambV!==av){ SPC.ambV=av; SPC.ambG.gain.setTargetAtTime(av,t,0.7); }
  // 분위기는 1.2초 이상 이어질 때만 바꾼다(위험은 바로)
  const m=play?musicMood():1; if(m!==MOOD.want){ MOOD.want=m; MOOD.t=T; } if(m!==MOOD.v&&(m<0||T-MOOD.t>(m===0?2.4:1.2)||T<MOOD.t)) MOOD.v=m;
  const fq=MOOD.v===0?5200:20000; if(SPC.fq!==fq){ SPC.fq=fq; SPC.mf.frequency.setTargetAtTime(fq,t,0.9); } }
render=(function(_r){ return function(){ if(AC) stepSpace(); return _r.apply(this,arguments); }; })(render);
// 박자에 맞춰 얹는 층
const MLX={b:-1};
stepMech=(function(_s){ return function(dt){ _s(dt); if(!AC||!LV||titleOn||paused||!hasS('fx_shaker')||(state!=='shell'&&state!=='flesh')) return;
  const b8=Math.floor(beatNow()*2); if(b8===MLX.b) return; MLX.b=b8; const t=AC.currentTime+0.01, on=b8%2===0, bt=Math.floor(b8/2)%4, jz=/^bgm_(jazz|bubble|boss3)$/.test(LV.music);
  if(MOOD.v===2){ if(!jz) playS('fx_shaker',{t,vol:on?0.2:0.12}); if(b8%8===3||b8%8===6||b8%8===7) playS('fx_conga',{t,vol:0.16}); }
  else if(MOOD.v===-1){ if(on) playS('fx_tom',{t,vol:bt===0?0.24:0.13,rate:bt%2?1.12:1}); if(b8%8===7) playS('fx_tom',{t,vol:0.1,rate:1.25}); }
  else if(MOOD.v===0&&b8%8===4) tuned('fx_kalimba',[4,7,9,5][Math.floor(b8/8)%4],t,0.1); }; })(stepMech);
loadLevel=(function(_l){ return function(){ MOOD.v=MOOD.want=1; MOOD.t=0; MLX.b=-1; return _l.apply(this,arguments); }; })(loadLevel);

// ───────── 음이 있는 악기: 게임의 음계(SCALE)에 맞춰 소리를 낸다. oct로 옥타브를 옮긴다
function tuned(k,i,t,vol,oct){ if(!AC) return; if(!hasS(k)){ bell(i,t,vol); return; } const f=SCALE[clamp(i|0,0,SCALE.length-1)]*Math.pow(2,oct||0); playS(k,{t,vol,rate:f/SMP[k].hz}); }

// ───────── 효과음: 녹음된 소리가 있으면 그것으로. FXG는 예전 합성음과 같은 크기로 들리게 잰 값
const FXG={fx_crack0:0.24,fx_crack1:0.63,fx_crack2:0.46,fx_thud:0.27,fx_tock:0.3,fx_tick:0.18,fx_squish:0.15,fx_goo:0.13,fx_boing:0.22,fx_pop:0.11,fx_coat:0.28,fx_snap:0.64,fx_creak:0.06,fx_tinkle:0.08,fx_flake:0.045,fx_ouch:0.18,fx_gone:0.21,fx_wood:0.2,fx_burst:0.6,fx_stretch:0.085,fx_rustle:0.045,fx_peel:0.29,fx_dash:0.16,fx_drip:0.12,fx_bird:0.1,fx_grass:0.05,fx_gear:0.14,fx_frog:0.3,fx_conga:0.3};
function fxPlay(k,v,rate,dt){ playS(k,{vol:(FXG[k]??0.5)*(v==null?1:v),rate:rate||1,t:dt?AC.currentTime+dt:0}); }
function fxWire(name,key,play){ wrapGlobal2(name,f=>function(){ if(!AC) return; if(!hasS(key)) return f.apply(this,arguments); return play.apply(this,arguments); }); }
function wrapGlobal2(name,mk){ window.__sndW=mk((0,eval)(name)); (0,eval)(name+'=window.__sndW'); delete window.__sndW; }
fxWire('sndCrack','fx_crack0',(k,v)=>fxPlay('fx_crack'+clamp(k|0,0,2),v||1));
fxWire('sndThud','fx_thud',v=>fxPlay('fx_thud',v));
fxWire('sndTock','fx_tock',v=>{ if(T-tockT<0.09) return; tockT=T; fxPlay('fx_tock',v); });
fxWire('sndTick','fx_tick',()=>fxPlay('fx_tick'));
fxWire('sndSquish','fx_squish',v=>fxPlay('fx_squish',v));
fxWire('sndGoo','fx_goo',v=>fxPlay('fx_goo',v));
fxWire('sndPong','fx_boing',v=>fxPlay('fx_boing',0.7*v+0.1,1.25+0.35*v));
fxWire('sndBoing','fx_boing',v=>fxPlay('fx_boing',v==null?1:0.5+0.5*v,v==null?1.1:0.9+0.25*v));
fxWire('sndPop','fx_pop',n=>{ for(let i=0;i<Math.min(n,8);i++) fxPlay('fx_pop',1,1+i*0.1,i*0.022); });
fxWire('sndCoat','fx_coat',()=>{ fxPlay('fx_coat'); const q=qt(); [2,4,7].forEach((n,i)=>tuned('fx_glock',n,q+S16*i,0.14)); });
fxWire('sndSnap','fx_snap',()=>fxPlay('fx_snap'));
fxWire('sndCreak','fx_creak',()=>fxPlay('fx_creak'));
fxWire('sndTinkle','fx_tinkle',()=>fxPlay('fx_tinkle',1,1,0.12));
fxWire('sndFlake','fx_flake',()=>fxPlay('fx_flake'));
fxWire('sndOuch','fx_ouch',()=>fxPlay('fx_ouch'));
fxWire('sndGone','fx_gone',()=>fxPlay('fx_gone'));
fxWire('sndBuild','fx_wood',k=>{ fxPlay('fx_wood',1,1+k*0.16); fxPlay('fx_flake',0.8,1,0.02); });
fxWire('sndBurst','fx_burst',()=>{ fxPlay('fx_burst'); const q=qt(); [4,7,9].forEach((n,i)=>tuned('fx_glock',n,q+S16*i,0.18)); });
fxWire('sndStretch','fx_stretch',dn=>{ if(T-stretchT<0.11) return; stretchT=T; fxPlay('fx_stretch',0.6+0.6*dn,0.9+0.5*dn); });
fxWire('sndRustle','fx_rustle',()=>{ if(T-rustleT<0.05) return; rustleT=T; fxPlay('fx_rustle'); });
fxWire('sndWaxTick','fx_flake',k=>fxPlay('fx_flake',0.7*(k||1),1.1));
fxWire('sndCrackle','fx_flake',(n,span,k)=>{ const m=Math.min(6,Math.ceil(n/3)); for(let i=0;i<m;i++) fxPlay('fx_flake',(k||1)*(0.5+Math.random()*0.5),0.9+Math.random()*0.4,Math.pow(Math.random(),1.6)*span); });
fxWire('sndPeel','fx_peel',k=>fxPlay('fx_peel',k||1));
fxWire('sndDash','fx_dash',()=>{ fxPlay('fx_dash'); tuned('fx_glock',9,AC.currentTime+0.05,0.08); });

'use strict';
// ════════════════════════════════════════════════════════════════════════════
// 왁뿌 월드: 월드 다섯 곳의 기믹, 동료, 진행 저장, 지형 짜기 도구.
// index.html의 기본 물리(말랑한 땅, 껍질과 속살, 왁스 부수기) 위에 얹는다.
// 스테이지 자료와 보스, 지도, 엔딩은 stages.js에 있다.
// ════════════════════════════════════════════════════════════════════════════

// ───────── 월드마다의 색: 하늘, 먼 언덕, 땅, 바위
const THEMES=[null,
  {sky:['#f8f3eb','#ece4d8'],far:'#e9e1d5',hills:['#e6ded2','#ddd4c7'],ground:['#cdc5b9','#aaa296'],edge:'#ddd6cb',hl:'#f3eee6',rock:['#a59d91','#8e867b'],big:1},
  {sky:['#f2f6ea','#dfe9d4'],far:'#dbe6cf',hills:['#d3e2c5','#c4d7b3'],ground:['#b6cba4','#90a87e'],edge:'#cfdec0',hl:'#f1f7e9',rock:['#95ab8c','#7b9273'],big:1.1},
  {sky:['#f1f4fa','#dde4f0'],far:'#dce2ef',hills:['#d3dced','#c3cee3'],ground:['#b5bfd4','#909bb4'],edge:'#d0d7e6',hl:'#f2f5fb',rock:['#9aa4ba','#818ba1'],big:1.25},
  {sky:['#f9f0f2','#eee0e5'],far:'#ebdee3',hills:['#e6d1d9','#d9c0cb'],ground:['#d0b1bc','#ae8f9b'],edge:'#e1cad2',hl:'#f9eff2',rock:['#ae939d','#967b86'],big:1.45},
  {sky:['#f2eef9','#e1daf0'],far:'#ded6ed',hills:['#d9d0ea','#ccc1e0'],ground:['#bbb0d2','#9b90b4'],edge:'#d3cae4',hl:'#f4f1fb',rock:['#a59bbd','#8c82a4'],big:1.8}];
let TH=THEMES[1];

// ───────── 동료: 왁뿌볼 껍질 안에 함께 들어가는 속 재료. 고른 동료에 따라 성질과 속 색이 바뀐다
const COMPS={
  wakppu:{id:'wakppu',name:{en:'Wakppu Ball',ko:'왁뿌볼'},fill:{en:'Slime',ko:'슬라임'},desc:{en:'Lantern mend: the shell is saved once per stage.',ko:'등불 수선: 판마다 한 번 껍질을 지켜 준다.'},in:'#8fdcc5',g:['#c4f0e2','#93dcc6','#6fc6ab'],line:'rgba(60,140,120,.35)',crack:'rgba(120,205,180,.92)',pw:1,kick:1,burst:1,twice:false,e:0.12},
  sparkle:{id:'sparkle',name:{en:'Sparkle',ko:'반짝이'},fill:{en:'Sequins',ko:'스팽글'},desc:{en:'Double jump: jump again in the air.',ko:'이중 점프: 공중에서 한 번 더 뛴다.'},in:'#ffd96e',g:['#fff4c4','#ffe286','#f0bd45'],line:'rgba(176,128,30,.35)',crack:'rgba(255,214,110,.95)',pw:1,kick:1,burst:1,twice:false,e:0.12,dots:'#ffffff'},
  torr:{id:'torr',name:{en:'Torr',ko:'또르'},fill:{en:'Marbles',ko:'구슬'},desc:{en:'Ground pound: heavy hits, slams from the air.',ko:'쿵 내려찍기: 세게 부딪고 공중에서 내리꽂는다.'},in:'#9ec4f2',g:['#e0edfd','#abcaf3','#7fa6dc'],line:'rgba(60,96,150,.35)',crack:'rgba(150,190,240,.95)',pw:1.4,kick:0.94,burst:1,twice:false,e:0.08,beads:true},
  chewy:{id:'chewy',name:{en:'Chewy',ko:'쫀득이'},fill:{en:'Mochi',ko:'말랑이'},desc:{en:'Sticky body: climbs every wall.',ko:'찰싹 몸: 모든 벽을 타고 오른다.'},in:'#f6a9c5',g:['#ffe2ee','#f8b5ce','#ea8bb0'],line:'rgba(170,70,110,.35)',crack:'rgba(246,170,200,.95)',pw:1,kick:1.24,burst:1,twice:false,e:0.34},
  rainbow:{id:'rainbow',name:{en:'Rainbow',ko:'무지개'},fill:{en:'Rainbow jelly',ko:'무지개'},desc:{en:'Glide and dive: hold to float, let go to drop.',ko:'활공과 급강하: 누르면 뜨고 떼면 내리꽂는다.'},in:'#c6a7f3',g:['#f1e6ff','#cfb4f6','#a888e6'],line:'rgba(110,70,170,.35)',crack:'rgba(200,170,245,.95)',pw:1,kick:1,burst:1,twice:false,e:0.14,rainbow:true}};
const COMP_ORDER=['wakppu','sparkle','torr','chewy','rainbow'];
let SKIN=COMPS.wakppu, COMPID='wakppu';
function setComp(id,fx){ if(!COMPS[id]) id='wakppu'; const was=COMPID;
  if(was!==id){ ball.slam=false; ball.glide=false; }
  COMPID=id; SKIN=COMPS[id];
  if(fx&&was!==id){ const f=focus(); sparkle(f.x,f.y,14); bursts.push({x:f.x,y:f.y,t:0,r:110,ring:true,gold:true}); if(AC){ const q=qt(); bell(3,q,0.16); bell(5,q+S16,0.16); bell(7,q+S16*2,0.18); } vib([10,20,16]); } }

// ───────── 진행 저장: 기기에만 둔다
const PROG=(()=>{ let p=null; try{ p=JSON.parse(localStorage.getItem('wakppu.prog')||'null'); }catch(_){ }
  const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
  if(!record(p)) p={};
  // 항목 하나가 손상돼도 정상 도장과 기록은 유지한다. 배열은 문자열 키가 저장되지 않는다.
  for(const key of ['st','seen','hid','par','bonus']) if(!record(p[key])) p[key]={};
  // 손상된 최고 기록이 다음 클리어의 비교를 막지 않게 값별로 복구한다.
  const number=v=>typeof v==='string'&&v.trim() ? Number(v) : v;
  const bits=v=>Number.isInteger(v)&&v>=0&&v<=7?v:0;
  const time=v=>Number.isFinite(v)&&v>0?v:0;
  for(const [id,row] of Object.entries(p.st)){
    if(!record(row)){ delete p.st[id]; continue; }
    row.b=bits(number(row.b));
    row.t=time(number(row.t));
  }
  for(const id of Object.keys(p.par)) p.par[id]=time(number(p.par[id]));
  for(const id of Object.keys(p.bonus)){
    const n=number(p.bonus[id]);
    p.bonus[id]=Number.isSafeInteger(n)&&n>=0?n:0;
  }
  const owned=Array.isArray(p.comps)?p.comps:[];
  p.comps=COMP_ORDER.filter(id=>id==='wakppu'||owned.includes(id));
  if(!p.comps.includes(p.sel)) p.sel='wakppu';
  p.village=p.village||0;
  // 이전 버전에서 마지막 입력 직후 종료하면 보스 도장만 저장될 수 있다.
  const finalBits=record(p.st.b5)?p.st.b5.b:0;
  p.ended=p.ended===true||p.ended===1||[1,3,5,7].includes(finalBits);
  // 이전 버전의 엔딩 기록은 클리어만 복원한다. 시간과 추가 도장은 추정하지 않는다.
  if(p.ended){
    if(!record(p.st.b5)) p.st.b5={};
    p.st.b5.b=(p.st.b5.b||0)|1;
  }
  try{
    const v=bits(+localStorage.getItem('wakppu.s11')), t=time(+localStorage.getItem('wakppu.s11.t'));
    if(v&&!p.st.s11?.b) p.st.s11={b:v,t:p.st.s11?.t||t};
  }catch(_){ }
  return p; })();
function saveProg(){ try{ localStorage.setItem('wakppu.prog',JSON.stringify(PROG)); }catch(_){ } }
function stBits(id){ return (PROG.st[id]&&PROG.st[id].b)||0; }
function nStamps(v){ return (v&1)+((v>>1)&1)+((v>>2)&1); }
let UNLOCK_ALL=false; try{ UNLOCK_ALL=new URLSearchParams(location.search).get('unlock')==='1'; }catch(_){ }

// ───────── 지형 짜기: 점을 이어 말랑한 땅의 윤곽을 만든다 (y는 아래로 갈수록 크다)
function TB(y){ const P=[[0,y]]; let x=0; const M={};
  const o={P,M,get x(){return x;},get y(){return y;},
    to(L,dy){ x+=L; y+=dy; P.push([x,y]); return o; },
    flat(L){ return o.to(L,0); }, down(L,h){ return o.to(L,h); }, up(L,h){ return o.to(L,-h); },
    // 턱: 70의 경사로 올라서 잠깐 평지 (꾹 눌러 쏘아야 넘는다)
    step(h){ return o.to(70,-h).flat(50); }, drop(h){ return o.to(70,h).flat(50); },
    waves(n,L,a){ for(let i=0;i<n;i++){ o.to(L/2,-a); o.to(L/2,a); } return o; },
    // 바닥 없는 골짜기: 떨어지면 직전 샘에서 다시 한다
    pit(L){ const a=x; o.to(26,1500).flat(Math.max(10,L-52)).to(26,-1500); return [a,x]; },
    cliff(h){ o.to(14,-h); M['cliff'+(M._c=(M._c||0)+1)]=x; return o; },
    mark(n){ M[n]=x; return o; } };
  return o; }
function cpsOf(tb,tail){ const P=tb.P.slice(); P.push([tb.x+(tail||600),tb.y]); return P; }

// ───────── 기믹 상태 (스테이지마다 새로 만든다)
const MECH={zones:[],sticky:[],chase:null,drips:[],hot:[],marbles:[],chutes:[],launchers:[],candles:[],keys:[],gates:[],scales:[],events:[],boss:null,pitY:1600,captured:null,ending:null,dark:0,finale:null};
function resetMech(){ Object.assign(MECH,{zones:[],sticky:[],chase:null,drips:[],hot:[],marbles:[],chutes:[],launchers:[],candles:[],keys:[],gates:[],scales:[],events:[],boss:null,pitY:1600,captured:null,ending:null,dark:0,finale:null}); }
function zoneAt(x){ for(const z of MECH.zones) if(x>=z.x0&&x<=z.x1) return z; return null; }
function zoneType(x){ const z=zoneAt(x); return z?z.type:''; }
// 땅의 성질: slow(끈적 웅덩이), bouncy(튕기는 바닥), ice(미끄러운 구슬 비탈), cold(식어서 굳은 땅)
function zone(type,x0,x1,extra){ const z=Object.assign({type,x0,x1},extra||{}); MECH.zones.push(z); if(type==='cold') lockRange(x0,x1,3); return z; }
function lockRange(x0,x1,v){ const i0=Math.max(1,Math.ceil(x0/DX)), i1=Math.min(N-2,Math.floor(x1/DX)); for(let i=i0;i<=i1;i++) lock[i]=v; }
function groundE(b){ const z=zoneType(b.x); return z==='bouncy'?0.62:(b===ball?SKIN.e:0.02); }
function kickMul(b){ const z=zoneType(b.x); return (z==='bouncy'?1.42:1)*(b===ball?SKIN.kick:(SKIN.kick*0.5+0.5)); }

// 끈적한 벽: 속살이 닿으면 달라붙고, 붙은 채 눌렀다 떼면 위로 뛰어오른다
// 바위(벽, 고원, 기둥)가 이 자리의 땅에서 up 높이까지를 차지하는가. 자동으로 놓는 것들이 바위 속이나 벽 바로 옆에 놓이지 않게 한다
function rockNear(x,up,padX){ const gy=gY(x); return rocks.some(k=>!k.plat&&!k.plank&&k.h>=60&&x>k.x-padX&&x<k.x+k.w+padX&&k.y<gy-10&&k.y+k.h>gy-up-80); }
function stickyWall(x,top,h,w){ const k={x,y:top,w:w||46,h,sticky:true}; rocks.push(k); MECH.sticky.push(k); return k; }
function cliffWall(x){ const top=gY(x+40); const h=gY(x-60)-top; return stickyWall(x-58,top,h+10,46); }
function wall(x,top,h,w,extra){ const k=Object.assign({x,y:top,w:w||46,h},extra||{}); rocks.push(k); return k; }

// ───────── 공의 땅 위 반응 (stepBall에서 부른다)
// 바위나 발판 위에서도 손가락 쪽으로 굴러가게 한다 (땅처럼 눌리지는 않는다)
function rockPush(b,dt){ if(press&&b.rockT!=null&&T-b.rockT<0.05&&!b.on){ const dn=press.depth/DMAX; b.vx+=clamp((press.wx-b.x)/160,-1,1)*dn*1500*dt; b.vx*=1-0.6*dt; } }
function mechBall(b,dt){ rockPush(b,dt);
  const z=zoneType(b.x);
  if(b.on&&z==='slow'){ b.vx*=1-2.4*dt; if(Math.abs(b.vx)>60&&Math.random()<dt*14) parts.push({x:b.x+rnd(-b.r,b.r),y:b.y+b.r*0.8,vx:rnd(-40,40),vy:-rnd(60,160),life:0.5,max:0.5,col:'rgba(180,120,210,.8)',size:rnd(3,6),g:700,goo:true}); }
  if(b.on&&z==='ice'){ b.vx*=1+0.05*dt; }
}
// ───────── 속살의 기믹 반응 (stepDrops에서 부른다)
function mechDrop(q,dt){
  q.frz=Math.max(0,(q.frz||0)-dt); q.stickCd=Math.max(0,(q.stickCd||0)-dt); if(q.wj) q.wj.t-=dt;
  rockPush(q,dt); const z=zoneType(q.x);
  if(q.on&&z==='slow'){ q.vx*=1-3.2*dt; }
  if(q.stick){ const k=q.stick.k, s=q.stick.s;
    q.x=s<0?k.x-q.r*0.82:k.x+k.w+q.r*0.82; q.vx=0; q.vy=Math.min(Math.max(q.vy,-400),26); q.gT=0; q.on=false;
    if(q.y-q.r*0.3>k.y+k.h||q.y<k.y-q.r*0.4){ q.stick=null; q.stickCd=0.2; }
    return; }
  // 벽 위로 올라서기: 벽을 타고 뛰어 몸이 꼭대기를 넘으면, 바깥으로 떨어지지 않고 벽 위로 넘겨 준다
  if(q.wj&&q.wj.t>0){ const k=q.wj.k, s=q.wj.s, side=s<0?k.x-q.x:q.x-(k.x+k.w);
    if(side>-q.r&&side<q.r+60&&q.y+q.r*0.3<k.y&&q.vy<200){ q.vx=-s*Math.max(260,Math.abs(q.vx)); q.vy=Math.min(q.vy,-260); q.wj=null; q.stickCd=0.3; sndBoing(0.5); } }
  if(q.stickCd>0) return;
  // 벽에서 뛴 직후 솟는 동안에는 다시 붙지 않는다(붙으면 그 자리에서 멈춰 조금씩밖에 못 오른다). 꼭짓점을 지나 내려올 때 다시 붙는다
  if(q.wj&&q.wj.t>0&&q.vy<-60) return;
  for(const k of MECH.sticky){ if(q.y+q.r*0.2<k.y||q.y-q.r*0.6>k.y+k.h) continue;
    const reach=q.r+(q.wj&&q.wj.t>0&&q.wj.k===k?46:3);
    if(q.x<k.x&&k.x-q.x<reach&&(q.vx>-30||q.wj)){ stickTo(q,k,-1); break; }
    if(q.x>k.x+k.w&&q.x-(k.x+k.w)<reach&&(q.vx<30||q.wj)){ stickTo(q,k,1); break; } }
}
function stickTo(q,k,s){ q.stick={k,s}; q.wj=null; q.vx=0; q.vy=0; q.sq=0.6; q.wob=1; sndSquish(0.7); sndGoo(0.8); vib(10);
  for(let i=0;i<5;i++) parts.push({x:q.x-s*q.r*0.8,y:q.y+rnd(-q.r,q.r),vx:-s*rnd(20,60),vy:rnd(-20,60),life:0.8,max:0.8,col:'rgba(150,215,120,.85)',size:rnd(3,6),g:300,goo:true}); }
// 벽에서 뛰기: 꼭대기 가까이면 벽 위로 넘어가고, 아니면 위로 솟았다가 다시 붙는다
function wallJump(q,dn){ const k=q.stick.k, s=q.stick.s, nearTop=q.y-k.y<110;
  q.stick=null; q.stickCd=0.14;
  if(nearTop){ q.vx=-s*(260+120*dn); q.vy=-(560+320*dn); if(q.y<k.y+q.r*0.5) q.y=k.y-q.r-4; q.wj={k,s,t:0.8}; }   // 모서리에 걸친 채 뛰면 벽에 막혀 제자리에서만 튀므로, 꼭대기 위로 올려서 넘긴다
  else { q.vx=s*(40+40*dn); q.vy=-(520+720*dn)*SKIN.kick; q.wj={k,s,t:1.2}; }
  q.sv+=5; q.wob=1; sndBoing(dn); }
function freeze(q){ if(q.frz>0.5) return; q.frz=2.4; puff(q.x,q.y,10,'rgba(210,235,255,.95)',160,0.6,6,120); sndSnap(); sndCrack(0,0.6); vib([8,30,8]); setFace('shock',1); }

// ───────── 쫓기는 구간: 뒤에서 밀려오는 촛농 물결, 차오르는 늪, 어둠, 쏟아지는 촛농
// 추격은 쫓기는 맛이 있되 숨 막히지 않게: 차오르는 왁스는 0.78배, 나머지는 0.88배 빠르기로
const CHASE_EASE={rise:0.78};
function chase(kind,x0,x1,opt){ const q=CHASE_EASE[kind]||0.88; opt=Object.assign({v:430,vmax:620,acc:9},opt||{}); opt.v*=q; opt.vmax*=q; opt.acc*=q; MECH.chase=Object.assign({kind,x0,x1,active:false,done:false,front:0,t:0,v:430,acc:9,vmax:620,lag:1250,cp:x0},opt||{}); return MECH.chase; }
function stepChase(dt){ const c=MECH.chase; if(!c||c.done||MECH.captured) return; const f=focus(); const alive=state==='shell'||state==='flesh';
  if(!c.active){ if(alive&&f.x>c.x0){ c.active=true; c.t=0; c.cp=c.x0; if(c.kind==='rise') c.front=gY(f.x)+520; else c.front=f.x-760; story('chase'); shake=Math.max(shake,8); sndCreak(); vib([30,30,30]); } return; }
  // 이미 탈출선을 넘었다면 같은 틱에 붙잡히지 않는다.
  if(alive&&f.x>c.x1){ c.done=true; story('safe'); return; }
  c.t+=dt;
  if(alive&&lastSp&&lastSp.x>c.cp&&lastSp.x<c.x1) c.cp=lastSp.x;
  if(c.kind==='rise'){ const v=Math.min(c.vmax,c.v+c.t*c.acc); c.front-=v*dt; const low=gY(f.x)+c.lag; if(c.front>low) c.front=low;
    if(alive&&f.y>c.front-8) caught(); }
  else { const v=Math.min(c.vmax,c.v+c.t*c.acc); c.front+=v*dt; if(f.x-c.front>c.lag) c.front=f.x-c.lag;
    if(alive&&f.x<c.front+18) caught(); }
}
function caught(){ const c=MECH.chase; const f=focus(); puff(f.x,f.y,18,c.kind==='dark'?'rgba(60,50,70,.8)':'rgba(255,200,130,.9)',300,0.7,8,200); sndGone(); vib([30,40,30]); hud.hurtT=T;
  respawn={t:0,x:f.x,y:f.y,moved:false,keep:curSize(),to:c.cp}; drops=[]; state='respawn'; if(press){ press=null; pressStop(); }
  c.t=0; if(c.kind==='rise') c.front=gY(c.cp)+600; else c.front=c.cp-820; }
function fallPit(){ const f=focus(); puff(f.x,Math.min(f.y,MECH.pitY),10,'rgba(255,255,255,.8)',200,0.6,6,100); sndGone(); vib([20,30,20]); hud.hurtT=T;
  respawn={t:0,x:f.x,y:f.y,moved:false,keep:curSize()};
  if(state==='shell'&&ball.cracks>0) respawn.damage={cracks:ball.cracks,crk:ball.crk.slice()};
  drops=[]; state='respawn'; if(press){ press=null; pressStop(); } }

// ───────── 촛농이: 천장에 매달려 박자마다 뜨거운 촛농을 떨어뜨린다. 아래에서 쏘아 맞히면 부서진다
function dripper(x,up,every,phase){ const o=addWax({type:'drip',round:true,float:true,x,y:gY(x)-up,r:34,thr:230,friend:1,col:'#f3e3cf',fill:'#ffb35c',top:''}); o.every=every||2; o.bph=phase||0; o.lastB=-1; o.warn=0; MECH.drips.push(o); return o; }
function stepDrips(dt){ const bp=beatNow();
  for(const o of MECH.drips){ if(!o.alive) continue; const f=focus(); if(Math.abs(o.x-f.x)>1500) continue;
    const ph=bp/o.every+o.bph, bi=Math.floor(ph), fr=ph-bi; o.warn=fr>0.72?(fr-0.72)/0.28:0;
    if(bi!==o.lastB){ if(o.lastB>=0) MECH.hot.push({x:o.x,y:o.y+o.r,vy:120,r:11,life:3}); o.lastB=bi; } }
  for(let i=MECH.hot.length-1;i>=0;i--){ const h=MECH.hot[i]; h.life-=dt; h.vy+=G*0.75*dt; h.y+=h.vy*dt;
    const gy=gY(h.x); let gone=h.life<=0;
    if(h.y>gy-4){ gone=true; splats.push({x:h.x,w:rnd(14,20),col:'rgba(255,170,80,.85)',life:1.6}); noise(AC?AC.currentTime:0,0.08,'highpass',3000,0.8,0.1); puff(h.x,gy,4,'rgba(255,240,220,.8)',80,0.4,4,-60); }
    if(state==='shell'){ const dx=ball.x-h.x, dy=ball.y-h.y; if(dx*dx+dy*dy<(ball.r+h.r)**2&&!damageImmune(ball)){
        gone=true; // 뜨거운 촛농도 무적·클리어·비눗방울 코팅 규칙을 따른다. 보호막이 없을 때만 녹인다.
        if(ball.shield) hurtShell(Math.sign(dx)||1,h.x,h.y); else melt(); } }
    else if(state==='flesh'){ for(const q of drops){ const dx=q.x-h.x, dy=q.y-h.y; if(dx*dx+dy*dy<(q.r+h.r)**2){ gone=true; window.LASTHIT={k:'drip',t:T}; hurtFlesh(q,Math.sign(dx)||1); break; } } }
    if(gone) MECH.hot.splice(i,1); } }
// 뜨거운 촛농에 맞으면 껍질이 녹아 속살이 된다
function melt(){ puff(ball.x,ball.y-ball.r,14,'rgba(255,240,225,.9)',160,0.8,7,-120); for(let i=0;i<6;i++) parts.push({x:ball.x+rnd(-ball.r,ball.r),y:ball.y,vx:rnd(-60,60),vy:rnd(-40,40),life:0.9,max:0.9,col:'rgba(251,239,217,.95)',size:rnd(4,7),g:900,goo:true});
  noise(AC?AC.currentTime:0,0.35,'bandpass',2400,0.8,0.18); burstShell(true,ball.x,ball.y-ball.r); }

// ───────── 저울 발판: 큰 껍질의 무게로 누르면 저편의 문이 열린다
function scale(x,need,gateX,gateH){ const gy=gY(x); const pan={x:x-80,y:gy-3,w:160,h:30,pan:true}; rocks.push(pan);
  const gate={x:gateX-24,y:gY(gateX)-gateH,w:48,h:gateH+40,gate:true}; rocks.push(gate);
  const s={x,need,pan,gate,y0:pan.y,gy0:gate.y,down:0,hold:0,open:false,wob:0}; MECH.scales.push(s); return s; }
function stepScales(dt){ for(const s of MECH.scales){ // 껍질이 벗겨진 속살도 무게는 같다: 속살로 지나가도 문이 열려야 막히지 않는다
    const bd=state==='shell'?ball:(state==='flesh'&&drops[0])||null, sz=bd?curSize():0, on=!!bd&&Math.abs(bd.x-s.x)<s.pan.w/2+4&&bd.y+bd.r>s.pan.y-30-s.down;
    if(on&&!s.open&&sz<s.need) bd.vx*=1-3*dt;
    const heavy=on&&sz>=s.need, tgt=s.open?52:heavy?52:on?12:0; s.down+=(tgt-s.down)*Math.min(1,dt*6); s.pan.y=Math.max(gY(s.x-92),gY(s.x+92))-3+s.down;
    if(on&&!heavy){ s.wob+=dt; if(s.wob>0.5){ s.wob=0; s.pan.y-=2; sndTock(0.5); } }
    // 막힘 방지: 쓰러져 작아진 뒤에는 앞의 왁스 조각을 이미 다 먹어 무게를 채울 길이 없을 수 있다. 가벼워도 저울 위에서 7초를 버티면 저울이 내려간다
    if(on&&!heavy&&!s.open){ s.stay=(s.stay||0)+dt; if(s.stay>2.5&&typeof hintOnce==='function') hintOnce('scaleWait',tr('scaleWait')); if(s.stay>=7){ s.need=sz; } }
    if(heavy&&!s.open){ s.hold+=dt; if(s.hold>=0){ s.open=true; story('scale'); sndThud(1); sndCreak(); shake=Math.max(shake,10); vib([30,40,50]); sparkle(s.x,s.pan.y,14); } } else if(!heavy) s.hold=0;
    const gt=s.open?s.gy0-620:s.gy0; s.gate.y+=(gt-s.gate.y)*Math.min(1,dt*3); } }

// ───────── 구슬: 비탈을 구르고, 눌러 만든 구덩이로 모이며, 빠르게 부딪치면 왁스를 부순다
function chute(x,every,n,spread){ MECH.chutes.push({x,every:every||3,n:n||6,spread:spread||60,next:0}); }
function marble(x,y,vx,vy){ if(MECH.marbles.length>70) MECH.marbles.shift(); MECH.marbles.push({x,y,vx:vx||0,vy:vy||0,r:rnd(10,14),col:pick(['#9ec4f2','#c4dcf9','#7fa6dc','#e7f1ff','#b7a6f0']),on:false,t:0,ang:0}); }
function stepMarbles(dt){ const f=focus();
  for(const c of MECH.chutes){ if(Math.abs(c.x-f.x)>2200) continue; c.next-=dt; if(c.next<=0){ c.next=c.every; for(let i=0;i<c.n;i++) marble(c.x+rnd(-c.spread,c.spread),gY(c.x)-60-i*26,rnd(-40,40),0); sndTinkle(); } }
  for(let i=MECH.marbles.length-1;i>=0;i--){ const m=MECH.marbles[i]; m.t+=dt; m.vy+=G*dt; m.vx*=1-0.05*dt; m.x+=m.vx*dt; m.y+=m.vy*dt;
    const c=collideGround(m,d,vd,0.25); m.on=!!c; if(c){ const tx=-c.ny,ty=c.nx, vt=m.vx*tx+(m.vy-c.gv)*ty, fr=1-Math.exp(-0.05*dt); m.vx-=vt*fr*tx; m.vy-=vt*fr*ty; pitDamp(m,dt); if(c.vn<-260&&Math.random()<0.5) tone(AC?AC.currentTime:0,0.02,'sine',rnd(2600,4200),0,0.04); }
    rockCollide(m,0.4); m.ang+=m.vx/m.r*dt;
    const sp=Math.hypot(m.vx,m.vy);
    for(const o of waxes){ if(!o.alive||o.type==='plate'||o.boss||Math.abs(o.x-m.x)>140) continue; const h=hitTest(m,o); if(!h) continue;
      if(sp>330&&o.thr<=SOLDIER_THR+40){ o.hp--; if(o.hp<=0) shatter(o,m.x-h.nx*m.r,m.y-h.ny*m.r,m.vx*0.6,m.vy*0.6,{quiet:Math.random()<0.5}); else crackStage(o,m.x,m.y); m.vx*=-0.4; m.vy=-200; }
      else solid(m,h,0.4); }
    if(state==='shell'){ const dx=m.x-ball.x, dy=m.y-ball.y, rr=m.r+ball.r, dd=dx*dx+dy*dy; if(dd<rr*rr){ const dist=Math.sqrt(dd)||1, nx=dx/dist, ny=dy/dist; m.x=ball.x+nx*rr; m.y=ball.y+ny*rr; const rv=(m.vx-ball.vx)*nx+(m.vy-ball.vy)*ny; if(rv<0){ m.vx-=1.6*rv*nx; m.vy-=1.6*rv*ny; ball.vx+=rv*0.12*nx; ball.vy+=rv*0.12*ny; } } }
    else if(state==='flesh'){ for(const q of drops){ const dx=m.x-q.x, dy=m.y-q.y, rr=m.r+q.r, dd=dx*dx+dy*dy; if(dd<rr*rr){ const dist=Math.sqrt(dd)||1; m.x=q.x+dx/dist*rr; m.y=q.y+dy/dist*rr; const rv=(m.vx-q.vx)*dx/dist+(m.vy-q.vy)*dy/dist; if(rv<0){ m.vx-=1.3*rv*dx/dist; m.vy-=1.3*rv*dy/dist; q.vx+=rv*0.25*dx/dist; } } } }
    if(m.y>MECH.pitY||Math.abs(m.x-f.x)>2600||m.t>40) MECH.marbles.splice(i,1); } }

// ───────── 심지 병사: 뾰족한 심지 창이 향한 쪽에서 들이받으면 내 껍질에 금이 간다. 옆이나 위, 뒤에서 맞혀야 한다
function wick(x,dir,extra){ const o=soldier(x,Object.assign({range:30,col:'#ece2d3'},extra||{})); o.wick=dir||-1;
  o.onHit=(b,h,pw)=>{ const front=(b.x-o.x)*o.wick>0&&h.ny>-0.5;
    if(front&&b.inv<=0){ solid(b,h,0.5); b.vx=Math.sign(b.x-o.x)*380; b.vy=-420; o.pop=1.15; sparkle(o.x+o.wick*o.r*1.6,o.y,5); hurtShell(Math.sign(b.x-o.x),b.x-h.nx*b.r,b.y-h.ny*b.r); return 'done'; }
    return 'default'; };
  return o; }
// 서리 병사: 속살로 닿으면 얼어붙어 한동안 늘어나지 못한다. 껍질로 돌진하면 부서진다
function frost(x,extra){ const o=soldier(x,Object.assign({range:40,col:'#e3eef8',fill:'#a9d4f5',top:''},extra||{})); o.frost=true; return o; }

// ───────── 스퀴시 발사대: 들어가면 잠깐 움찔했다가 정해진 쪽으로 쏘아 보낸다
function launcher(x,up,ang,power,baseX){ const L={x,y:gY(baseX==null?x:baseX)-up,ang:ang*Math.PI/180,pw:power||1250,cool:0,hold:0,body:null,sq:0}; MECH.launchers.push(L); return L; }
function stepLaunchers(dt){
  const bs=state==='shell'?[ball]:state==='flesh'?drops:[];
  for(const L of MECH.launchers){ L.cool=Math.max(0,L.cool-dt); L.sq*=Math.exp(-8*dt);
    if(L.body&&!bs.includes(L.body)){ L.body=null; L.hold=0; }
    if(L.body){ L.hold+=dt; const b=L.body; b.x=L.x; b.y=L.y; b.vx=0; b.vy=0;
      if(L.hold>0.2){ b.vx=Math.cos(L.ang)*L.pw; b.vy=Math.sin(L.ang)*L.pw; if(b===ball){ b.launchT=1.3; } L.body=null; L.cool=0.6; L.sq=1; sndBoing(1); sndPong(1); vib([14,10,24]); bursts.push({x:L.x,y:L.y,t:0,r:70,ring:true}); puff(L.x,L.y,8,'rgba(255,230,240,.9)',240,0.4,6,100); }
      continue; }
    if(L.cool>0) continue;
    for(const b of bs){ if(Math.hypot(b.x-L.x,b.y-L.y)<b.r+56){ L.body=b; L.hold=0; L.sq=0.6; sndSquish(0.9); if(b.stick) b.stick=null; break; } } } }

// ───────── 몽당초와 식은 땅: 닿으면 불이 붙고, 둘레의 굳은 땅이 다시 말랑해진다
function candle(x,zone0,zone1,extra){ const c=Object.assign({x,lit:false,z0:zone0,z1:zone1,t:0,spread:0},extra||{}); MECH.candles.push(c); return c; }
function stepCandles(dt){ const f=focus(); const alive=state==='shell'||state==='flesh';
  for(const c of MECH.candles){ if(!c.lit){ if(alive&&Math.abs(f.x-c.x)<70&&Math.abs(f.y-(gY(c.x)-30))<120){ c.lit=true; c.t=0; story(c.story||'candle'); if(AC){ const q=qt(); bell(4,q,0.18); bell(7,q+S16,0.16); bell(9,q+S16*2,0.16); } sparkle(c.x,gY(c.x)-40,16); vib([10,20,30]); } continue; }
    c.t+=dt; if(c.z0!=null){ const r=Math.min(1,c.t/1.2); const a=lerp(c.x,c.z0,r), b=lerp(c.x,c.z1,r); lockRange(Math.min(a,c.x),Math.max(b,c.x),0);
      for(const z of MECH.zones) if(z.type==='cold'&&z.x0<=c.x+5&&z.x1>=c.x-5){ z.warm=Math.max(z.warm||0,r); if(r>=1) z.type='warm'; } } } }

// ───────── 키캡 발판: 누르면 한 칸씩 딸깍 들어가고, 떼면 튀어 올라 위에 있는 것을 쏘아 올린다
function keycap(x,w,h,col){ const top=gY(x)-h; const r={x:x-w/2,y:top,w,h:h+60,key:true,col:col||pick(['#fbf7ff','#f3eefe','#fff6fb'])}; rocks.push(r); const k={x,w,h,rock:r,top,dep:0,stepN:0,pop:0}; MECH.keys.push(k); return k; }
function stepKeys(dt){ for(const k of MECH.keys){ const held=press&&Math.abs(press.wx-k.x)<k.w/2+12;
    if(held){ k.heldPress=press; const n=Math.min(4,1+Math.floor(press.hold/0.16)); if(n!==k.stepN){ k.stepN=n; clickSnd(n); vib(8); } }
    else if(k.stepN>0){ // 같은 입력을 옮기거나 실제로 뗐을 때만 발사한다. 취소/화면 전환은 제외한다.
      const released=k.heldPress===press||k.heldPress?.released; k.heldPress=null;
      const on=released&&state==='shell'&&Math.abs(ball.x-k.x)<k.w/2+ball.r*0.6&&ball.y+ball.r<k.rock.y+14;
      const dq=on?null:(released&&state==='flesh'?drops.find(q=>Math.abs(q.x-k.x)<k.w/2+q.r*0.5&&q.y+q.r<k.rock.y+14):null);
      const pw=560+k.stepN*150; if(on){ ball.vy=-pw*SKIN.kick; ball.vx+=ball.vx>0?60:-30; ball.launchT=1.1; } if(dq){ dq.vy=-pw*0.9; }
      k.stepN=0; k.pop=1; clickSnd(0); sndPong(0.8); if(on||dq){ bursts.push({x:k.x,y:k.rock.y,t:0,r:60,ring:true}); vib([10,10,18]); } }
    const lt=leftTop(k.x-k.w/2-14), full=Math.max(0,lt+2-k.top), tgt=full*k.stepN/4; k.dep+=(tgt-k.dep)*Math.min(1,dt*(k.stepN?22:30)); k.pop*=Math.exp(-6*dt); k.rock.y=k.top+k.dep; } }
function leftTop(x){ let y=gY(x); for(const r of rocks){ if(r.x<=x&&r.x+r.w>=x&&r.y<y&&r.h<1400&&!r.low) y=r.y; } return y; }
function clickSnd(n){ if(!AC) return; const t=AC.currentTime; tone(t,0.012,'square',n?2200-n*120:2600,0,0.08); noise(t,0.01,'highpass',6000,0.7,0.16); tone(t,0.03,'triangle',n?520:780,0,0.07); }

// ───────── 박자 스위치: 박자에 맞춰 오르내리는 문
function beatGate(x,w,hUp,period,phase){ const gy=gY(x); const r={x:x-w/2,y:gy-hUp,w,h:hUp+60,bgate:true}; rocks.push(r); const g={x,w,hUp,rock:r,period:period||2,phase:phase||0,state:-1,yUp:gy-hUp,yDown:gy-8}; MECH.gates.push(g); return g; }
function stepGates(dt){ const bp=beatNow(); for(const g of MECH.gates){ const s=Math.floor(bp/g.period+g.phase)%2; if(s!==g.state){ if(g.state>=0&&Math.abs(g.x-focus().x)<900){ clickSnd(s?1:2); } g.state=s; }
    const tgt=s?Math.max(gY(g.x-g.w/2-20),gY(g.x+g.w/2+20))+3:g.yUp; g.rock.y+=(tgt-g.rock.y)*Math.min(1,dt*18);
    if(state==='shell'&&!s){ const r=g.rock; if(ball.x>r.x-ball.r&&ball.x<r.x+r.w+ball.r&&ball.y>r.y&&ball.y<r.y+r.h){ ball.y=r.y-ball.r; ball.vy=Math.min(ball.vy,-300); } } } }

// ───────── 이벤트: 정해진 자리를 지나면 한 번 일어나는 일
function at(x,fn){ MECH.events.push({x,fn,done:false}); }
function stepEvents(){ if(!(state==='shell'||state==='flesh')) return; const f=focus(); for(const e of MECH.events) if(!e.done&&f.x>e.x){ e.done=true; e.fn(); } }

// ───────── 기믹 한 단계
function stepMech(dt){
  if(!LV) return;
  stepEvents(); if(typeof stepCapture==='function') stepCapture(dt); stepChase(dt); stepDrips(dt); stepScales(dt); stepMarbles(dt); stepLaunchers(dt); stepCandles(dt); stepKeys(dt); stepGates(dt);
  if(MECH.boss&&MECH.boss.step) MECH.boss.step(dt);
  if(MECH.finale&&MECH.finale.step) MECH.finale.step(dt);
  // 동료 샘: 그 샘에서 껍질을 입거나 지나가면 함께 들어가는 동료가 바뀐다
  if(state==='shell') for(const s of springs) if(s.comp&&s.comp!==COMPID&&Math.abs(ball.x-s.x)<60&&ball.y>springY(s)-320) setComp(s.comp,true);
  // 바닥 없는 골짜기
  if((state==='shell'||state==='flesh')){ const f=focus(); if(LV&&LV.pitY){ if(f.y>MECH.pitY) fallPit(); } else { let rim=1e9; for(let dx=-900;dx<=900;dx+=100) rim=Math.min(rim,gB(clamp(f.x+dx,0,LEN))); if(f.y>rim+560){ MECH.pitY=rim+560; fallPit(); } } }
  if(LV.dark) MECH.dark+=((MECH.chase&&MECH.chase.active&&!MECH.chase.done?1:0.35)-MECH.dark)*Math.min(1,dt*2);
}

// ───────── 그리기: 땅 뒤
function drawMechBack(x0,x1){
  // 동료 샘의 색 김
  for(const g of MECH.gates){ if(g.x<x0-200||g.x>x1+200) continue; }
}
// ───────── 그리기: 땅 위, 왁스와 같은 층
function drawMechFront(x0,x1){
  for(const z of MECH.zones){ if(z.x1<x0||z.x0>x1) continue; const a=Math.max(z.x0,x0), b=Math.min(z.x1,x1);
    if(z.type==='slow'){ ctx.fillStyle='rgba(176,120,214,.55)'; ctx.beginPath(); ctx.moveTo(a,gY(a)+2); for(let x=a;x<=b;x+=16) ctx.lineTo(x,gY(x)-5-2*Math.sin(x*0.05+T*3)); for(let x=b;x>=a;x-=16) ctx.lineTo(x,gY(x)+6); ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.55)'; for(let x=Math.ceil(a/90)*90;x<b;x+=90){ ctx.beginPath(); ctx.ellipse(x+Math.sin(T+x)*6,gY(x)-5,9,2.5,0,0,TAU); ctx.fill(); } }
    else if(z.type==='bouncy'){ ctx.strokeStyle='rgba(246,140,180,.9)'; ctx.lineWidth=7; ctx.lineCap='round'; ctx.beginPath(); for(let x=a;x<=b;x+=12) ctx.lineTo(x,gY(x)+2+Math.sin(x*0.08-T*6)*1.5); ctx.stroke(); ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2; ctx.beginPath(); for(let x=a;x<=b;x+=12) ctx.lineTo(x,gY(x)-1); ctx.stroke(); }
    else if(z.type==='ice'){ for(let x=Math.ceil(a/34)*34;x<b;x+=34){ const y=gY(x)+4, c=['#9ec4f2','#c4dcf9','#7fa6dc','#e7f1ff'][((x/34)|0)%4]; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y,8,0,TAU); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x-2.5,y-2.5,2.5,0,TAU); ctx.fill(); } }
    else if(z.type==='cold'||z.type==='warm'){ const w=z.warm||0; if(w>=1) continue; ctx.strokeStyle='rgba(225,240,255,'+(0.95*(1-w))+')'; ctx.lineWidth=9; ctx.lineCap='round'; ctx.beginPath(); for(let x=a;x<=b;x+=14) ctx.lineTo(x,gY(x)+3); ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,'+(0.9*(1-w))+')'; for(let x=Math.ceil(a/60)*60;x<b;x+=60){ const y=gY(x)-2; ctx.beginPath(); ctx.moveTo(x,y-9); ctx.lineTo(x+3,y); ctx.lineTo(x,y+4); ctx.lineTo(x-3,y); ctx.closePath(); ctx.fill(); } } }
  // 끈적이 벽: 연두색 젤리 기둥. 표면이 출렁이고 거품이 올라온다(붙는 곳이라는 것을 한눈에)
  for(const k of MECH.sticky){ if(k.x+k.w<x0-40||k.x>x1+40) continue; const g=ctx.createLinearGradient(k.x-12,0,k.x+k.w+12,0); g.addColorStop(0,'rgba(150,220,100,.95)'); g.addColorStop(0.5,'rgba(205,245,150,.95)'); g.addColorStop(1,'rgba(130,205,90,.95)'); ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(k.x-6,k.y+10); for(let y=k.y+10;y<=k.y+k.h;y+=20) ctx.lineTo(k.x-8-4*Math.sin(y*0.06+T*2),y); for(let y=k.y+k.h;y>=k.y+10;y-=20) ctx.lineTo(k.x+k.w+8+4*Math.sin(y*0.06+T*2+1),y); ctx.quadraticCurveTo(k.x+k.w/2,k.y-14,k.x-6,k.y+10); ctx.fill();
    ctx.strokeStyle='rgba(80,150,60,.7)'; ctx.lineWidth=2.5; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.5)'; rr(k.x+k.w*0.2,k.y+16,6,Math.max(20,k.h-40),3); ctx.fill();
    for(let i=0;i<4;i++){ const ph=((T*0.25+i*0.29)%1), yy=k.y+k.h-ph*(k.h-20); ctx.strokeStyle='rgba(255,255,255,'+(0.7*(1-ph))+')'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(k.x+k.w*(0.3+0.4*((i*37)%10)/10),yy,4+i,0,TAU); ctx.stroke(); } }
  for(const s of MECH.scales){ if(s.x<x0-300||s.x>x1+300) continue; const p=s.pan; ctx.fillStyle='#c7a77d'; rr(p.x,p.y,p.w,p.h,8); ctx.fill(); ctx.strokeStyle='#8f7350'; ctx.lineWidth=2; ctx.stroke();
    ctx.strokeStyle='rgba(143,115,80,.8)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(s.x,p.y+p.h); ctx.lineTo(s.x,gY(s.x)+40); ctx.stroke();
    for(let i=0;i<Math.min(s.need,12);i++){ const on=state==='shell'&&ball.size>i; glitMini(p.x+16+i*11,p.y+p.h/2,on); }
    const g=s.gate; ctx.fillStyle='#b58f62'; rr(g.x,g.y,g.w,g.h,10); ctx.fill(); ctx.strokeStyle='#8a6a44'; ctx.lineWidth=2; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.35)'; for(let y=g.y+20;y<g.y+g.h-20;y+=36){ rr(g.x+8,y,g.w-16,6,3); ctx.fill(); } }
  for(const L of MECH.launchers){ if(L.x<x0-200||L.x>x1+200) continue; ctx.save(); ctx.translate(L.x,L.y); ctx.rotate(L.ang+Math.PI/2); const s=1+L.sq*0.25;
    ctx.fillStyle='#f6a9c5'; ctx.beginPath(); ctx.ellipse(0,10,40*s,30/s,0,0,TAU); ctx.fill(); ctx.fillStyle='#ffe2ee'; ctx.beginPath(); ctx.ellipse(0,-6,28*s,14/s,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(170,70,110,.5)'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(0,10,40*s,30/s,0,0,TAU); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(0,-34-6*PULSE); ctx.lineTo(9,-22); ctx.lineTo(-9,-22); ctx.closePath(); ctx.fill(); ctx.restore(); }
  for(const c of MECH.candles){ if(c.x<x0-200||c.x>x1+200) continue; const y=gY(c.x); drawStub(c.x,y,c.lit,c.big); }
  for(const k of MECH.keys){ const r=k.rock; if(r.x+r.w<x0||r.x>x1) continue; ctx.fillStyle='rgba(90,70,120,.18)'; rr(r.x+3,r.y+6,r.w,k.h+20,12); ctx.fill(); ctx.fillStyle=r.col; rr(r.x,r.y,r.w,k.h+40,12); ctx.fill(); ctx.strokeStyle='rgba(120,100,150,.55)'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.9)'; rr(r.x+8,r.y+6,r.w-16,10,5); ctx.fill(); ctx.fillStyle='rgba(150,130,190,.35)'; rr(r.x+r.w/2-10,r.y+28,20,4,2); ctx.fill(); }
  for(const g of MECH.gates){ const r=g.rock; if(r.x+r.w<x0||r.x>x1) continue; const on=g.state===0; ctx.fillStyle=on?'#cdbfe8':'#e6defa'; rr(r.x,r.y,r.w,r.h,10); ctx.fill(); ctx.strokeStyle='rgba(110,90,150,.55)'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle=on?'#ff9f6a':'rgba(140,120,180,.5)'; ctx.beginPath(); ctx.arc(r.x+r.w/2,r.y+16,6+(on?2*PULSE:0),0,TAU); ctx.fill(); }
  for(const h of MECH.hot){ ctx.fillStyle='rgba(255,190,110,.35)'; ctx.beginPath(); ctx.arc(h.x,h.y,h.r+5,0,TAU); ctx.fill(); ctx.fillStyle='#ffb35c'; ctx.beginPath(); ctx.ellipse(h.x,h.y,h.r*0.8,h.r*1.15,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff1d6'; ctx.beginPath(); ctx.arc(h.x-2,h.y-3,2.6,0,TAU); ctx.fill(); }
  for(const m of MECH.marbles){ if(m.x<x0-30||m.x>x1+30) continue; ctx.fillStyle=m.col; ctx.beginPath(); ctx.arc(m.x,m.y,m.r,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(70,90,130,.35)'; ctx.lineWidth=1.2; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(m.x-m.r*0.35,m.y-m.r*0.35,m.r*0.28,0,TAU); ctx.fill(); }
  // 떠는 촛농이
  for(const o of MECH.drips){ if(!o.alive||!o.warn) continue; ctx.fillStyle='rgba(255,170,80,'+(0.6*o.warn)+')'; ctx.beginPath(); ctx.ellipse(o.x,o.y+o.r+6*o.warn,6+5*o.warn,8+8*o.warn,0,0,TAU); ctx.fill(); }
  // 얼어 붙은 속살
  if(state==='flesh') for(const q of drops){ if(q.frz>0){ ctx.strokeStyle='rgba(200,230,255,'+Math.min(0.9,q.frz)+')'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(q.x,q.y,q.r+5,0,TAU); ctx.stroke(); ctx.fillStyle='rgba(225,242,255,'+Math.min(0.45,q.frz*0.3)+')'; ctx.fill(); } }
  // 쫓아오는 것
  const c=MECH.chase; if(c&&c.active&&!c.done){
    if(c.kind==='wave'||c.kind==='fall'){ if(typeof drawWaxWave==='function') drawWaxWave(c); }
    else if(c.kind==='dark'){ if(typeof drawDarkEyes==='function') drawDarkEyes(c); }
    else if(c.kind==='rise'){ const y=c.front; ctx.fillStyle='rgba(150,200,110,.92)'; ctx.beginPath(); ctx.moveTo(x0-60,y+2000); for(let x=x0-60;x<=x1+60;x+=24) ctx.lineTo(x,y+Math.sin(x*0.02+T*3)*8); ctx.lineTo(x1+60,y+2000); ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.4)'; for(let x=Math.ceil(x0/120)*120;x<x1;x+=120){ ctx.beginPath(); ctx.ellipse(x+Math.sin(T+x)*10,y+10,14,4,0,0,TAU); ctx.fill(); } } }
  if(MECH.boss&&MECH.boss.draw) MECH.boss.draw();
  if(MECH.finale&&MECH.finale.draw) MECH.finale.draw();
}
function glitMini(x,y,on){ ctx.save(); ctx.translate(x,y); ctx.fillStyle=on?'#ffd65a':'rgba(255,255,255,.55)'; ctx.beginPath(); for(let i=0;i<8;i++){ const a=i/8*TAU, r=i%2?2.2:5; ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
function drawStub(x,y,lit,big){ const s=big?1.7:1; ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(lit){ const g=ctx.createRadialGradient(0,-40,4,0,-40,130); g.addColorStop(0,'rgba(255,200,120,.55)'); g.addColorStop(1,'rgba(255,200,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,-40,130,0,TAU); ctx.fill(); }
  ctx.fillStyle='#f6ead6'; rr(-11,-30,22,32,6); ctx.fill(); ctx.strokeStyle='rgba(150,130,108,.55)'; ctx.lineWidth=1.4; ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.8)'; rr(-7,-26,4,20,2); ctx.fill();
  ctx.strokeStyle='#5d554b'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,-30); ctx.lineTo(0,-36); ctx.stroke();
  if(lit){ const fl=1+Math.sin(T*11+x)*0.12; ctx.fillStyle='#ffb74d'; ctx.beginPath(); ctx.ellipse(0,-45,6*fl,11*fl,0,0,TAU); ctx.fill(); ctx.fillStyle='#fff1b8'; ctx.beginPath(); ctx.ellipse(0,-42,2.8,5,0,0,TAU); ctx.fill(); }
  else { ctx.fillStyle='rgba(200,220,240,.9)'; ctx.beginPath(); ctx.arc(0,-38,3,0,TAU); ctx.fill(); }
  ctx.restore(); }
// 화면 위에 덮는 것: 어둠
function drawMechScreen(){
  if(LV&&LV.dark){ const c=MECH.chase, k=S*cam.z; let sx=-W; if(c&&c.active&&!c.done) sx=W/2+(c.front-cam.x)*k;
    const lit=MECH.candles.filter(q=>q.lit);
    ctx.save(); ctx.fillStyle='rgba(40,30,55,'+(0.28*MECH.dark)+')'; ctx.fillRect(0,0,W,H);
    if(sx>-W){ const g=ctx.createLinearGradient(sx-220,0,sx+260,0); g.addColorStop(0,'rgba(30,22,44,.96)'); g.addColorStop(1,'rgba(30,22,44,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,Math.min(W,sx+260),H); }
    ctx.globalCompositeOperation='lighter'; for(const q of lit){ const p=w2s(q.x,gY(q.x)-50); if(p[0]<-200||p[0]>W+200) continue; const g=ctx.createRadialGradient(p[0],p[1],5,p[0],p[1],160*k); g.addColorStop(0,'rgba(255,180,90,.25)'); g.addColorStop(1,'rgba(255,180,90,0)'); ctx.fillStyle=g; ctx.fillRect(p[0]-200*k,p[1]-200*k,400*k,400*k); }
    ctx.restore(); }
  if(MECH.ending&&MECH.ending.screen) MECH.ending.screen();
}

// ───────── 낮은 틈: 굴러 들어가면 껍질이 납작하게 눌리며 빠져나간다
function lowSqueeze(b){ let t=1; for(const k of rocks){ if(!k.low) continue; const ov=Math.min(b.x+b.r,k.x+k.w)-Math.max(b.x-b.r,k.x); if(ov<=0) continue;
    const gap=gY(clamp(b.x,k.x,k.x+k.w))-(k.y+k.h), full=clamp(gap/(2*b.r)*1.08,0.32,1), f=clamp(ov/Math.min(b.r*1.2,k.w+b.r),0,1); t=Math.min(t,1-(1-full)*f); } return t; }
function stepSqueeze(dt){ const b=ball; if(state!=='shell'){ b.sqz=1; return; } const t=lowSqueeze(b), was=b.sqz??1; b.sqz=was+(t-was)*Math.min(1,dt*(t<was?22:9));
  if(t<0.95){ b.vx*=1-0.6*dt; if(Math.abs(b.vx)<60) b.vx=(Math.sign(b.vx)||SK.dir||1)*60; if(Math.random()<dt*Math.abs(b.vx)*0.04) parts.push({x:b.x+rnd(-b.r,b.r),y:b.y-b.r*b.sqz,vx:rnd(-40,40),vy:-rnd(40,120),life:0.5,max:0.5,col:'rgba(251,239,217,.95)',size:rnd(3,6),g:900}); }
  if(was>=0.95&&t<0.95){ sndCreak&&sndCreak(); vib([6,10,6]); setFace('shock',0.4); }
  if(was<0.9&&t>=0.97){ sndPop(3); b.sq=-0.6; setFace('happy',0.8); puff(b.x,b.y,6,'rgba(255,252,244,.8)',140,0.35,5,120); } }
{ const _db=drawBall; drawBall=function(dt){ const b=ball, s=b.sqz??1; if(s>0.995) return _db(dt); const by=gY(b.x); ctx.save(); ctx.translate(b.x,by); ctx.scale(1/Math.sqrt(s),s); ctx.translate(-b.x,-by); _db(dt); ctx.restore(); }; }

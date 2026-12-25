// ════════ 다섯 주인공의 모습은 하나뿐이다 ════════
// 지도, 그림책, 마을, 카드, 결과, 엔딩에 나오는 주인공은 모두 게임 속 그림(drawBall, drawDrop)을 그대로 찍어 쓴다.
// 게임 속 모습을 고치면 다른 화면도 저절로 같아진다. 따로 그린 그림을 두지 않는다.
//  heroArt(id,pose,shell) → 정사각 캔버스. 몸 반지름은 한 변의 0.3, 몸 가운데는 (0.5, 0.56)
'use strict';
const HART={}, HART_N=320, HART_R=0.3, HART_Y=0.56;
function heroArt(id,pose,shell){ pose=pose||''; const key=id+pose+(shell?1:0); if(HART[key]) return HART[key]; if(!COMPS[id]||!LEN||!LV) return null;
  const c=document.createElement('canvas'); c.width=c.height=HART_N; c.complete=true; c.naturalWidth=HART_N;
  const b=ball, sv=Object.assign({},b), S0={ctx,state,COMPID,SKIN,drops,press,PULSE}, r=42, x=clamp(LV.start||900,300,LEN-300), y=gY(x)-r, k=HART_N*HART_R/r, chr=JSON.stringify(CHR), np=parts.length, bsq=ballSquash, jel=typeof JEL!=='undefined'?Object.assign({},JEL):null;
  try{ ctx=c.getContext('2d'); ctx.setTransform(k,0,0,k,HART_N/2-k*x,HART_N*HART_Y-k*y); COMPID=id; SKIN=COMPS[id]; press=null; PULSE=0;
    Object.assign(b,{x,y,r,vx:0,vy:0,pvx:0,pvy:0,ix:0,iy:0,ivx:0,ivy:0,on:true,gT:0,ang:0,va:0,crk:[],cracks:0,coat:1,over:0,overK:0,idle:0,inv:0,breakT:-1,crumb:null,sq:0,sqz:1,dash:false,face:pose,faceT:pose?9:0,shield:false,trail:[],size:12});
    CHR.look=0; CHR.spin=0; CHR.cover=0;
    ballSquash=()=>{}; if(jel) for(const n in JEL) if(typeof JEL[n]==='number') JEL[n]=0;   /* 달리다가 찍어도 늘어난 모습이 남지 않게 */
    if(shell){ state='shell'; drops=[]; drawBall(0.001); }
    else { state='flesh'; const q=mkDrop(x,y,0,0,1); Object.assign(q,{r,on:true,gT:0,wob:0,s:0,sq:0,flat:1,inv:0,ph:0}); drops=[q]; drawDrop(q,pose); }
  }catch(e){ console.log('heroArt',id,e.message); } finally{ ballSquash=bsq; if(jel) Object.assign(JEL,jel); ({ctx,state,COMPID,SKIN,drops,press,PULSE}=S0); for(const n in b) if(!(n in sv)) delete b[n]; Object.assign(b,sv); Object.assign(CHR,JSON.parse(chr)); parts.length=Math.min(parts.length,np); }
  return HART[key]=c; }
// 주인공 한 명을 화면 어디에나. r은 몸 반지름
function drawHero(id,x,y,r,o){ o=o||{}; const m=heroArt(id,o.face||'',o.shell!==false); if(!m) return; const s=r/HART_R; ctx.save(); ctx.translate(x,y); if(o.shadow!==false){ ctx.fillStyle='rgba(60,40,70,.13)'; ctx.beginPath(); ctx.ellipse(0,r*(1.0+(o.lift||0)),r*0.9,r*0.15,0,0,TAU); ctx.fill(); }
  if(o.rot) ctx.rotate(o.rot); if(o.sq) ctx.scale(1+o.sq,1-o.sq); if(o.flip) ctx.scale(-1,1); ctx.drawImage(m,-s/2,-s*HART_Y,s,s); ctx.restore(); }

// ───────── 그림책과 마을의 말랑이: 주인공 이름을 주면 주인공으로, 색을 주면 마을 친구로 그린다
bkMallang=(function(_b){ return function(x,y,r,col,o){ o=o||{}; if(COMPS[col]){ drawHero(col,x,y,r,{face:o.blink?'sleep':o.face,shell:!o.bare,sq:o.sq}); return; }
  // 마을 친구도 주인공과 같은 필치로: 갈색 손그림 선과 작은 손발
  ctx.save(); ctx.translate(x,y); if(o.sq) ctx.scale(1+o.sq,1-o.sq); const q=o.shell?r*0.66:r; ctx.fillStyle=col; ctx.strokeStyle=INK; ctx.lineWidth=Math.max(1,r*0.05); for(const s of [-1,1]){ ctx.beginPath(); ctx.ellipse(s*q*0.4,q*0.93,q*0.24,q*0.14,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(s*q*0.98,-q*0.02,q*0.17,0,TAU); ctx.fill(); ctx.stroke(); } ctx.restore();
  _b.apply(this,arguments); ctx.save(); ctx.translate(x,y); if(o.sq) ctx.scale(1+o.sq,1-o.sq); ctx.globalAlpha*=0.8; sketchRing(o.shell?r:q,Math.max(1,r*0.05)); ctx.restore(); }; })(bkMallang);
bkNote=(function(_n){ return function(x,y,s,a,c){ return _n(x,y,s,a,COMPS[c]?COMPS[c].in:c); }; })(bkNote);

// ───────── 단추와 카드의 얼굴: 문자열로 끼워 넣은 자리를 찾아 같은 그림으로 채운다
compSVG=(function(_c){ return function(c,locked,size){ if(locked) return _c.apply(this,arguments); const s=size||64; return '<canvas class="hart" data-h="'+c.id+'" width="'+s*2+'" height="'+s*2+'" style="width:'+s+'px;height:'+s+'px"></canvas>'; }; })(compSVG);
function fillHart(root){ if(!root.querySelectorAll) return; const L=[...root.querySelectorAll('canvas.hart:not([data-ok])')]; if(root.matches&&root.matches('canvas.hart:not([data-ok])')) L.push(root); for(const c of L){ const m=heroArt(c.dataset.h,'',true); if(!m) continue; c.dataset.ok='1'; const g=c.getContext('2d'), n=c.width; g.drawImage(m,HART_N*0.04,HART_N*0.06,HART_N*0.92,HART_N*0.92,0,0,n,n); } }
new MutationObserver(L=>{ for(const m of L) for(const n of m.addedNodes) if(n.nodeType===1) fillHart(n); }).observe(document.body,{childList:true,subtree:true});
relayImg=function(id){ return heroArt(id,'',true)||{complete:false}; };
// 결과 화면의 축하 장면: 같은 주인공과 같은 친구들이 뛴다
drawCelebration=function(dt){ const cv2=document.getElementById('rcel'), c=cv2.getContext('2d'), w=cv2.width, h=cv2.height, ce=RES.cel; if(!ce) return; ce.t+=dt; const bp=beatNow(), ph=bp-Math.floor(bp), hop=Math.sin(Math.min(1,ph*1.6)*Math.PI), keep=ctx;
  c.clearRect(0,0,w,h); const g=c.createRadialGradient(w/2,h*0.52,20,w/2,h*0.52,w*0.55); g.addColorStop(0,'rgba(255,226,160,.65)'); g.addColorStop(1,'rgba(255,226,160,0)'); c.fillStyle=g; c.fillRect(0,0,w,h); c.fillStyle='#e9dfcf'; c.beginPath(); c.ellipse(w/2,h*0.86,w*0.44,h*0.07,0,0,TAU); c.fill();
  try{ ctx=c; const cols=ce.cols.length?ce.cols:['#9fe0cc']; for(let i=0;i<cols.length;i++){ const side=i%2?1:-1, k=Math.floor(i/2), x=w/2+side*(110+k*34), lp=(ph+i*0.17)%1, hh=Math.sin(Math.min(1,lp*1.5)*Math.PI)*30, r=24-k*1.4; bkMallang(x,h*0.84-24-hh,r,cols[i],{face:'happy',sq:lp>0.66?0.15:0}); }
    const R=80, sq=ph>0.7?(ph-0.7)*0.5:0; drawHero(COMPID,w/2,h*0.84-R*0.95-hop*46,R,{face:'happy',sq,shell:true,lift:hop*46/R}); } finally{ ctx=keep; }
  for(let i=0;i<6;i++){ const a=ce.t*0.8+i*TAU/6, x=w/2+Math.cos(a)*170, y=h*0.4+Math.sin(a)*60, s=6+4*Math.sin(ce.t*4+i); c.fillStyle='#ffe07a'; star5(c,x,y,s*1.4,s*0.6); c.fill(); } };
// 이미 화면에 있는 카드도 채운다
fillHart(document.body);

// ───────── 큰 초의 모습도 하나: 그림책의 큰 초, 먼 산꼭대기의 큰 초, 지도의 보스가 모두 kingart.js의 그림이다
bkCandle=(function(_b){ return function(x,y,s,o){ o=o||{}; if(o.small&&!o.layers&&!o.king) return _b.apply(this,arguments); const greedy=!!o.layers||o.face==='shock';
  drawKing({x,y,s:s*0.62,armor:0,crown:greedy,mood:greedy?'angry':o.face||'happy',mouth:0.1,fl:greedy?0.55:0.8,glow:0.6,sq:Math.sin(T*2.4)*0.015,lean:Math.sin(T*1.3)*0.02}); }; })(bkCandle);
wmBoss=(function(_w){ return function(w,x,y,s,beaten){ ctx.save(); ctx.globalAlpha*=beaten===true?0.8:1; const bob=Math.sin(WM.t*2)*3, m=beaten?'happy':'angry';
  if(w===5) drawKing({x,y:y+6*s,s:s*0.27,armor:beaten?0:2,crown:true,mood:m,mouth:0.1,fl:0.75,glow:0.5,lean:Math.sin(WM.t*1.6)*0.04});
  else { STK++; ctx.fillStyle='rgba(90,60,90,.16)'; ctx.beginPath(); ctx.ellipse(x,y+4*s,40*s,8*s,0,0,TAU); ctx.fill(); ctx.translate(x,y+(bob-32)*s); ctx.scale(s,s);
    // 게임 속 보스와 같은 색과 차림
    const ball2=(c,rx,ry)=>{ ctx.fillStyle=c; ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.beginPath(); ctx.ellipse(0,0,rx,ry,0,0,TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-rx*0.4,-ry*0.48,rx*0.22,ry*0.12,-0.6,0,TAU); ctx.fill(); }, L=()=>{ ctx.fill(); ctx.strokeStyle=INK; ctx.lineWidth=2.4; ctx.stroke(); };
    if(w===1){ ball2('#f6ead8',32,30); ctx.fillStyle='#e25a5a'; ctx.beginPath(); ctx.moveTo(-28,-13); ctx.quadraticCurveTo(0,-52,28,-13); ctx.closePath(); L(); ctx.fillStyle='#ffd65a'; star5(ctx,0,-25,7,3); ctx.fill(); eyes(0,1,31,m,0,0,false); ctx.strokeStyle='#5d4a40'; ctx.lineWidth=3.4; ctx.lineCap='round'; for(const q of [-1,1]){ ctx.beginPath(); ctx.moveTo(q*3,13); ctx.quadraticCurveTo(q*11,9,q*17,14); ctx.stroke(); } }
    else if(w===2){ for(const q of [-1,1]){ ctx.fillStyle='#d3c1f5'; ctx.beginPath(); ctx.moveTo(q*12,-24); ctx.quadraticCurveTo(q*20,-50,q*28,-44); ctx.quadraticCurveTo(q*30,-28,q*24,-16); L(); ctx.fillStyle='#c9b2ee'; ctx.beginPath(); ctx.arc(q*42,6+Math.sin(WM.t*3+q)*3,10,0,TAU); L(); } ball2('#bfa8ec',36,29); eyes(0,-2,32,m,0,0,false); }
    else if(w===3){ for(let q=3;q>=1;q--){ ctx.save(); ctx.translate(q*23,Math.sin(WM.t*3+q)*5+8); ctx.scale(0.62-q*0.06,0.62-q*0.06); ball2(['','#9ec4f2','#efe2cf','#b7a6f0'][q],30,30); ctx.restore(); } ball2('#9ec4f2',30,29); eyes(0,-1,30,m,0,0,false); }
    else { ball2('#ffc3d6',35,33); ctx.fillStyle='#ffe2ee'; ctx.beginPath(); ctx.ellipse(0,14,20,13,0,0,TAU); ctx.fill(); if(!beaten){ ctx.fillStyle='#fbe9b8'; ctx.beginPath(); ctx.moveTo(-20,-27); ctx.lineTo(-20,-44); ctx.lineTo(-10,-34); ctx.lineTo(0,-49); ctx.lineTo(10,-34); ctx.lineTo(20,-44); ctx.lineTo(20,-27); ctx.closePath(); L(); } eyes(0,-6,32,m,0,0,false); }
    STK--; } ctx.restore(); }; })(wmBoss);

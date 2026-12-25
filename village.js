// ════════ 말랑이 마을: 구한 친구들이 모여 살고, 구할수록 마을이 살아난다 ════════
'use strict';
Object.assign(I18N.en,{hNext:k=>k+(k>1?' more friends':' more friend')+' to light the next house',hLit:'Five friends live here',hNextTap:(k,m)=>k+' / 5 friends here. '+m+' more and the lamp turns on!',hLater:'Five friends will live here someday',hAll:'Every house is lit',village:'Village',vCount:n=>n+' / 60 friends home',vNext:n=>'Next: '+n+' friends',v0:'The village is quiet. Rescue hidden friends to bring them home.',v5:'The first lamp is lit',v10:'Friends play in the square',v20:'A band starts to play',v30:'A playground opens',v45:'The village festival begins',v60:'Everyone is home, and the little Mallang gets a crown',vAll:'Everyone is home!',vTap:'Tap a friend to say hello'});
Object.assign(I18N.ko,{hNext:k=>'다음 집까지 '+k+'명',hLit:'친구 다섯이 함께 사는 집이야',hNextTap:(k,m)=>'친구 '+k+'/5명이 와 있어. '+m+'명 더 오면 불이 켜져!',hLater:'언젠가 친구 다섯이 여기 살 거야',hAll:'모든 집에 불이 켜졌어',village:'마을',vCount:n=>'돌아온 친구 '+n+' / 60',vNext:n=>'다음: '+n+'명',v0:'마을이 조용해. 숨은 친구를 구해서 집으로 데려오자!',v5:'첫 집에 등불이 켜진다',v10:'친구들이 광장에서 뛰어논다',v20:'음악대가 연주를 시작한다',v30:'놀이터가 열린다',v45:'마을 축제가 시작된다',v60:'모두 돌아오고, 작은 말랑이가 왕관을 쓴다',vAll:'모두 집에 돌아왔어!',vTap:'친구를 누르면 인사해'});
const VMILE=[5,10,20,30,45,60];
const VIL={on:false,t:0,hop:{},n:0,beat:-1};
function villageCount(){ let q=null; try{ q=new URLSearchParams(location.search).get('vil'); }catch(_){ } if(q!==null&&q!=='') return clamp(+q||0,0,60);
  let n=0; const H2=PROG.hid||{}; for(const w of ORDER) for(const id of w){ if(id[0]==='b') continue; n+=pop3(hidBitsOf(id)); } return Math.min(60,n); }
// 클리어할 때 그 판에서 구한 숨은 친구 수를 남긴다(셋을 다 못 구해도 마을에는 온다)
clearStage=(function(_cs){ return function(){ const was=stage.cleared, id=LV&&LV.id, boss=LV&&LV.boss, n0=villageCount();
    if(!was&&id&&!boss&&(id!=='play'&&id!=='tut')){ PROG.hid=PROG.hid||{}; PROG.hid[id]=(hidBitsOf(id)|(stage.hidBits|0))&7; }
    const r=_cs();
    if(!was&&stage.cleared&&id&&!boss&&(id!=='play'&&id!=='tut')){ const n1=villageCount(); if(VMILE.some(m=>n0<m&&n1>=m)) PROG.vnew=1; saveProg(); VIL.n=n1; } return r; }; })(clearStage);

{ const st=document.createElement('style'); st.textContent=`
#village{position:fixed;inset:0;z-index:6;-webkit-tap-highlight-color:transparent}
#village[hidden]{display:none}
#village .vb{position:absolute;top:calc(12px + env(safe-area-inset-top));left:calc(14px + env(safe-area-inset-left));width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,252,246,.9);box-shadow:0 4px 0 rgba(90,70,100,.14);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}
#village .vc{position:absolute;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:rgba(255,252,246,.9);border-radius:20px;padding:9px 18px;font:900 15px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#5a4a5e;box-shadow:0 4px 0 rgba(90,70,100,.12);white-space:nowrap}
#village .vn{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(255,252,246,.88);border-radius:16px;padding:7px 16px;font:700 12.5px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#6a5a72;max-width:90vw;text-align:center;word-break:keep-all}
#mVil{position:absolute;top:calc(10px + env(safe-area-inset-top));right:calc(14px + env(safe-area-inset-right));height:46px;border-radius:23px;border:3px solid #eadbc4;background:#fffaf0;padding:0 14px 0 10px;display:flex;align-items:center;gap:6px;font:900 14px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;color:#6a5a52;box-shadow:0 4px 0 rgba(150,120,90,.18);cursor:pointer}
#mVil .dot{position:absolute;top:-4px;right:-4px;width:14px;height:14px;border-radius:50%;background:#f0607a;border:2px solid #fff}
`; document.head.appendChild(st); }
const vilEl=document.createElement('div'); vilEl.id='village'; vilEl.hidden=true; vilEl.innerHTML='<button class="vb" aria-label="Back"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M15 5l-7 7 7 7" fill="none" stroke="#5d554b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="vc"></div><div class="vn"></div>'; document.body.appendChild(vilEl);
const HOUSE_SVG='<svg width="26" height="26" viewBox="0 0 24 24"><path d="M3 11l9-7 9 7" fill="none" stroke="#e58aa0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="6" y="11" width="12" height="9" rx="2" fill="#fff3e6" stroke="#d9b88f" stroke-width="1.5"/><rect x="10" y="14" width="4" height="4" rx="1" fill="#ffd37a"/></svg>';
function vilBtn(){ const m=document.getElementById('map'); let b=document.getElementById('mVil'); if(!b){ b=document.createElement('button'); b.id='mVil'; m.appendChild(b); b.onclick=()=>{ audioInit(); openVillage(); }; }
  b.innerHTML=HOUSE_SVG+'<span>'+villageCount()+'</span>'+(PROG.vnew?'<i class="dot"></i>':''); }
renderMap=(function(_rm){ return function(){ _rm(); vilBtn(); }; })(renderMap);
function openVillage(){ VIL.on=true; VIL.t=0; VIL.n=villageCount(); VIL.hop={}; vilEl.hidden=false; document.getElementById('map').hidden=true; if(PROG.vnew){ PROG.vnew=0; saveProg(); }
  const n=VIL.n, nx=VMILE.find(m=>m>n); vilEl.querySelector('.vc').textContent=tr('vCount',n);
  // 집 하나에 친구 다섯: 다음 집까지 몇 명 남았는지 먼저 알려 준다
  const hk=n>=60?'':tr('hNext',5-n%5)+'  ·  ';
  vilEl.querySelector('.vn').textContent=n>=60?tr('vAll'):(n===0?tr('v0')+' ':'')+hk+tr('vNext',nx)+' · '+tr('v'+nx)+(n>0?'  ·  '+tr('vTap'):''); }
function closeVillage(){ VIL.on=false; vilEl.hidden=true; openMap(MAPW); }
vilEl.querySelector('.vb').onclick=e=>{ e.stopPropagation(); closeVillage(); };
// 마을 사람 자리: 번호마다 늘 같은 자리
function vilSpot(i,u){ const fx=(i*0.6180339887+0.11)%1, fy=(i*0.7548776662+0.37)%1; let x=W*(0.06+0.88*fx); const y=H*(0.75+0.17*fy); if(Math.abs(x-W/2)<46*u&&y<H*0.82) x+=(x<W/2?-1:1)*50*u; return [x,y]; }
// 집 자리: 친구 60명이면 집 12채가 모두 켜진다(한 집에 다섯)
const VHOUSES=12;
function vilHouse(i,u){ return [W*(0.05+i*(0.9/(VHOUSES-1))),H*(0.6+(i%2)*0.03)]; }
function houseTap(e){ const u=U(), n=VIL.n, lit=Math.floor(n/5);
  for(let i=0;i<VHOUSES;i++){ const [hx,hy]=vilHouse(i,u); if(Math.abs(e.clientX-hx)<30*u&&e.clientY>hy-62*u&&e.clientY<hy+12*u){
      const txt=n>=60?tr('hAll'):i<lit?tr('hLit'):i===lit?tr('hNextTap',n%5,5-n%5):tr('hLater'); VIL.house={i,t:VIL.t,txt}; if(AC){ bell(i<lit?7:2,qt(),0.12); } vib(6); return true; } }
  return false; }
vilEl.addEventListener('pointerdown',e=>{ if(e.target.closest('.vb')) return; if(houseTap(e)) return; const u=U(); let best=-1, bd=1e9; const all=Math.min(60,VIL.n)+1;
  for(let i=0;i<all;i++){ const p=i===all-1?[W/2,H*0.74]:vilSpot(i,u), d=Math.hypot(p[0]-e.clientX,p[1]-e.clientY); if(d<bd){ bd=d; best=i; } }
  if(best>=0&&bd<60*u+30){ VIL.hop[best]=VIL.t; if(AC){ const q=qt(); bell([0,2,4,7,9,11,12][best%7],q,0.16); } if(best===all-1) say('hehe',true); else if(Math.random()<0.4) say('giggle',true); vib(8); } });
function drawVillage(dt){ VIL.t+=dt; const t=VIL.t, n=VIL.n, u=U(); ctx.setTransform(DPR,0,0,DPR,0,0);
  const fest=n>=45; if(fest) bkSky('#ffc7d9','#ffdcc6','#fff0d8'); else if(n>=5) bkSky('#ffd6e8','#ffe9d9','#fff6e2'); else bkSky('#dcd6e8','#e9e2ea','#f3eee6');
  bkCloud(W*0.18,H*0.16,34*u,n>=5?'rgba(255,255,255,.9)':'rgba(255,255,255,.55)'); bkCloud(W*0.7,H*0.11,28*u,n>=5?'rgba(255,255,255,.9)':'rgba(255,255,255,.55)');
  bkHills(H*0.5,n>=5?'#f6cfe0':'#ddd3df',26*u,0.006,0); bkHills(H*0.6,n>=5?'#ffd9c6':'#e6dcd6',16*u,0.009,2);
  // 집: 다섯 명마다 한 집씩 등불이 켜진다
  const lit=Math.floor(n/5);
  for(let i=0;i<VHOUSES;i++){ const [hx,hy]=vilHouse(i,u), sc=1.05*u; bkHouse(hx,hy,sc,i<lit);
    if(i<lit) bkMallang(hx,hy-15*sc,5.6*sc,FRIENDC[i%7],{face:'happy',blink:((t*0.3+hsh(i*3))%1)>0.93});   // 창 너머로 친구가 보인다
    else if(i===lit){ const k=n%5; for(let j=0;j<5;j++){ ctx.fillStyle=j<k?FRIENDC[(i+j)%7]:'rgba(150,130,150,.28)'; ctx.beginPath(); ctx.arc(hx+(j-2)*9*u,hy+9*u,3.6*u,0,TAU); ctx.fill(); }
      const pulse=0.5+0.5*Math.sin(t*3); ctx.strokeStyle='rgba(255,200,110,'+(0.25+0.35*pulse)+')'; ctx.lineWidth=2.5*u; ctx.beginPath(); ctx.roundRect(hx-9*sc,hy-22*sc,18*sc,16*sc,5*sc); ctx.stroke(); }
    const ht=VIL.house&&VIL.house.i===i?t-VIL.house.t:9; if(ht<2.4){ const txt=VIL.house.txt, a=Math.min(1,(2.4-ht)*3); ctx.save(); ctx.globalAlpha=a; ctx.font='800 '+Math.round(12.5*u)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      const tw=ctx.measureText(txt).width+20*u, bx=clamp(hx,tw/2+6,W-tw/2-6), by=hy-80*u-ht*6*u; ctx.fillStyle='rgba(255,252,246,.95)'; ctx.beginPath(); ctx.roundRect(bx-tw/2,by-14*u,tw,28*u,14*u); ctx.fill(); ctx.fillStyle='#6a4a5e'; ctx.fillText(txt,bx,by+1); ctx.restore(); } }
  ctx.fillStyle=n>=5?'#fbe6cf':'#e9e2d6'; ctx.fillRect(0,H*0.66,W,H*0.34); ctx.fillStyle='rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(W/2,H*0.8,W*0.42,H*0.12,0,0,TAU); ctx.fill();
  // 축제: 깃발 줄과 등
  if(fest){ ctx.strokeStyle='rgba(150,110,120,.6)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,H*0.3); ctx.quadraticCurveTo(W/2,H*0.44,W,H*0.3); ctx.stroke();
    for(let i=1;i<16;i++){ const k=i/16, x=W*k, y=H*0.3+(H*0.14)*(1-(2*k-1)*(2*k-1)); ctx.fillStyle=FRIENDC[i%7]; ctx.beginPath(); ctx.moveTo(x-9*u,y); ctx.lineTo(x+9*u,y); ctx.lineTo(x+Math.sin(t*3+i)*3,y+20*u); ctx.fill(); }
    for(let i=0;i<24;i++){ const k=((t*0.2+hsh(i))%1); ctx.fillStyle=FRIENDC[i%7]; ctx.save(); ctx.translate(hsh(i*7)*W,k*H*0.7); ctx.rotate(t*3+i); ctx.fillRect(-4,-2,8,4); ctx.restore(); } }
  // 음악대(20명): 왼쪽 무대
  if(n>=20){ const bx=W*0.13, by=H*0.7; ctx.fillStyle='#f4a9b8'; ctx.beginPath(); ctx.roundRect(bx-70*u,by,140*u,14*u,6); ctx.fill(); for(let i=0;i<3;i++){ const j=Math.abs(Math.sin(t*5.5+i*1.2)); bkMallang(bx+(i-1)*42*u,by-18*u-j*10*u,17*u,FRIENDC[(i*2+1)%7],{face:'happy'}); bkNote(bx+(i-1)*42*u+10*u,by-48*u-((t*45+i*23)%60)*u,15*u,1-((t*45+i*23)%60)/60,FRIENDC[(i+3)%7]); }
    if(AC){ const bi=Math.floor(beatNow()); if(bi!==VIL.beat){ VIL.beat=bi; const q=qt(), sc=[0,4,7,9,7,4,2,4]; bell(sc[bi%8],q,0.05); if(n>=45&&bi%2===0) bell(sc[(bi+2)%8]+12,q+S16*2,0.04); } } }
  // 놀이터(30명): 오른쪽 시소와 미끄럼틀
  if(n>=30){ const sx=W*0.87, sy=H*0.72, a=Math.sin(t*2.4)*0.22; ctx.fillStyle='#c9b8f0'; ctx.beginPath(); ctx.moveTo(sx-10*u,sy+14*u); ctx.lineTo(sx,sy-4*u); ctx.lineTo(sx+10*u,sy+14*u); ctx.fill(); ctx.save(); ctx.translate(sx,sy-4*u); ctx.rotate(a); ctx.fillStyle='#ffd27a'; ctx.beginPath(); ctx.roundRect(-58*u,-4*u,116*u,8*u,4); ctx.fill(); ctx.restore();
    bkMallang(sx-50*u,sy-20*u-Math.sin(a)*50*u,14*u,FRIENDC[2],{face:'happy'}); bkMallang(sx+50*u,sy-20*u+Math.sin(a)*50*u,14*u,FRIENDC[5],{face:'happy'});
    const lx=W*0.74, ly=H*0.69; ctx.strokeStyle='#8fc6ff'; ctx.lineWidth=7*u; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(lx-26*u,ly-40*u); ctx.quadraticCurveTo(lx,ly-36*u,lx+30*u,ly+8*u); ctx.stroke(); ctx.strokeStyle='#d9b88f'; ctx.lineWidth=4*u; ctx.beginPath(); ctx.moveTo(lx-28*u,ly-40*u); ctx.lineTo(lx-28*u,ly+10*u); ctx.stroke(); }
  // 친구들
  const order=[]; for(let i=0;i<Math.min(60,n);i++) order.push(i); order.sort((a,b)=>vilSpot(a,u)[1]-vilSpot(b,u)[1]);
  for(const i of order){ const p=vilSpot(i,u), play=n>=10, hp=VIL.hop[i]!==undefined?t-VIL.hop[i]:9, tap=(hp>=0&&hp<0.6)?Math.sin(hp/0.6*Math.PI)*34*u:0, j=play?Math.abs(Math.sin(t*(2.4+hsh(i)*1.6)+i))*9*u:0, wx=play?Math.sin(t*0.5+i*2.1)*10*u:0;
    bkMallang(p[0]+wx,p[1]-j-tap,13*u,FRIENDC[i%7],{face:(play||(hp>=0&&hp<1))?'happy':'',sq:tap?0:(play?(1-j/(9*u))*0.08:0),blink:((t*0.3+hsh(i))%1)>0.94}); if(hp>=0&&hp<0.8) bkNote(p[0]+12*u,p[1]-30*u-hp*40*u,14*u,1-hp/0.8,FRIENDC[(i+3)%7]); }
  // 주인공: 광장 한가운데
  { const hp=VIL.hop[Math.min(60,n)]!==undefined?t-VIL.hop[Math.min(60,n)]:9, tap=hp<0.6?Math.sin(hp/0.6*Math.PI)*40*u:0, x=W/2, y=H*0.74-tap-Math.abs(Math.sin(t*2))*4*u, r=30*u;
    /* 함께 여행한 친구들도 광장에 나와 있다 */ const mates=COMP_ORDER.filter(c=>c!=='wakppu'&&(PROG.comps.includes(c)||UNLOCK_ALL)); mates.forEach((c,i)=>{ const q=(i%2?1:-1)*(1+(i>>1)), px=x+q*66*u, j=Math.abs(Math.sin(t*2.6+i*1.1))*7*u; bkMallang(px,H*0.75-j,25*u,c,{shell:true,face:'happy',sq:(1-j/(7*u))*0.05}); });
    bkMallang(x,y,r,'wakppu',{shell:true,crack:true,glow:n>=5,face:n>0?'happy':''}); if(n>=60) drawCrown(x,y-r*0.95,r*0.5); }
  if(n===0){ ctx.fillStyle='rgba(120,110,130,.18)'; ctx.fillRect(0,0,W,H); } }
function drawCrown(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.fillStyle='#ffd23f'; ctx.strokeStyle='#e0a020'; ctx.lineWidth=Math.max(1,s*0.08); ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(-s,0); ctx.lineTo(-s,-s*0.8); ctx.lineTo(-s*0.5,-s*0.35); ctx.lineTo(0,-s); ctx.lineTo(s*0.5,-s*0.35); ctx.lineTo(s,-s*0.8); ctx.lineTo(s,0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle='#ff8fb0'; ctx.beginPath(); ctx.arc(0,-s*0.3,s*0.14,0,TAU); ctx.fill(); ctx.restore(); }
{ const _r=render; render=function(dt){ if(!VIL.on) return _r(dt); drawVillage(dt); }; }
// 60명을 모두 구하면 게임 속 주인공도 왕관을 쓴다
{ let cnt=-1, at=0; const _da=drawAcc; drawAcc=function(x,y,r,A){ _da(x,y,r,A); if(A!=='lantern') return; if(cnt<0||T-at>3||T<at){ cnt=villageCount(); at=T; } if(cnt>=60) drawCrown(x-r*0.42,y-r*0.78,r*0.26); }; }

// ════════ 완전한 엔딩: 숨은 친구 60명을 모두 구하면 ════════
// 조건: 엔딩을 봤고(초롱의 이름을 찾았고) 숨은 친구 60명이 모두 마을에 돌아왔을 때, 지도로 돌아가는 순간 한 번 나온다.
// 세 컷(모두 모인 밤, 완성된 노래, 왕관) 뒤에 카드가 뜨고, 그 뒤로 초롱은 게임 안에서도 꽃 왕관을 쓴다. 설정의 그림책에서 다시 볼 수 있다.
'use strict';
Object.assign(I18N.en,{trueEnd:'True Ending',trueSub:'All 60 friends are home. Chorong wears the crown from now on!',toVillage:'Village'});
Object.assign(I18N.ko,{trueEnd:'완전한 엔딩',trueSub:'친구 60명을 모두 구했다. 이제 초롱은 왕관을 쓰고 달린다!',toVillage:'마을로'});

// ───────── 그림 도구
function teStars(n,t,top){ for(let i=0;i<n;i++){ const x=W*hsh(i*3.1+1), y=H*(top||0.55)*hsh(i*7.7+2), tw=0.5+0.5*Math.sin(t*2+i*1.7); ctx.fillStyle='rgba(255,246,214,'+(0.35+0.55*tw)+')'; ctx.beginPath(); ctx.arc(x,y,(0.8+1.6*hsh(i*5.3))*(0.7+0.3*tw)*H/390,0,TAU); ctx.fill(); } }
function teLantern(x,y,s,c,a){ ctx.save(); ctx.globalAlpha=a==null?1:a; const g=ctx.createRadialGradient(x,y,1,x,y,s*2.6); g.addColorStop(0,'rgba(255,214,130,.6)'); g.addColorStop(1,'rgba(255,214,130,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,s*2.6,0,TAU); ctx.fill();
  ctx.fillStyle=c||'#ffcf7a'; ctx.beginPath(); ctx.roundRect(x-s*0.55,y-s*0.75,s*1.1,s*1.5,s*0.42); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x,y+s*0.1,s*0.22,s*0.4,0,0,TAU); ctx.fill();
  ctx.fillStyle='#e88a5a'; ctx.fillRect(x-s*0.36,y-s*0.86,s*0.72,s*0.16); ctx.restore(); }
function teBurst(x,y,r,t,c){ if(t<0||t>1.5) return; const k=Math.min(1,t/0.55), a=t<0.55?1:Math.max(0,1-(t-0.55)/0.95); for(let i=0;i<14;i++){ const an=i/14*TAU, d=r*(0.2+0.8*k), px=x+Math.cos(an)*d, py=y+Math.sin(an)*d+k*k*r*0.18;
    ctx.fillStyle=c.replace('A',String(a)); ctx.beginPath(); ctx.arc(px,py,Math.max(1.2,r*0.05*(1.2-k*0.5)),0,TAU); ctx.fill(); } }
function teNight(){ bkSky('#5b4b8a','#b07fb4','#ffc9a8'); }
const TE_COMP=['#ffd96e','#9ec4f2','#f6a9c5','#c6a7f3'];
function teCrowd(n,y0,rows,u,t,face){ for(let i=0;i<n;i++){ const row=i%rows, fx=(i*0.6180339887+0.07)%1, x=W*(0.03+0.94*fx), y=y0+row*17*u+6*u*hsh(i*2.3), r=(11+row*2.2)*u, j=Math.abs(Math.sin(t*3+i*0.9))*7*u;
    bkMallang(x,y-j,r,FRIENDC[i%7],{face:face||'happy',blink:((t*0.3+hsh(i))%1)>0.94}); } }
function teFlowerCrown(x,y,s){ ctx.save(); ctx.translate(x,y); ctx.strokeStyle='#8ccf9a'; ctx.lineWidth=Math.max(1.5,s*0.14); ctx.lineCap='round'; ctx.beginPath(); ctx.ellipse(0,0,s,s*0.3,0,Math.PI*1.02,Math.PI*1.98); ctx.stroke();
  const cols=['#ff9fb8','#ffd27a','#fff6e0','#c7a2ff','#ff9fb8']; for(let i=0;i<5;i++){ const a=Math.PI*(1.1+0.2*i), px=Math.cos(a)*s, py=Math.sin(a)*s*0.3, pr=s*(i===2?0.3:0.24);
    ctx.fillStyle=cols[i]; for(let k=0;k<5;k++){ const b=k/5*TAU-Math.PI/2; ctx.beginPath(); ctx.arc(px+Math.cos(b)*pr*0.62,py-pr*0.3+Math.sin(b)*pr*0.62,pr*0.5,0,TAU); ctx.fill(); }
    ctx.fillStyle='#ffe08a'; ctx.beginPath(); ctx.arc(px,py-pr*0.3,pr*0.36,0,TAU); ctx.fill(); }
  ctx.restore(); }

// ───────── 세 컷
BOOKS.true=[
 {quick:1,dur:3400,en:'All sixty friends are home!',ko:'예순 명의 친구가 모두 집에 돌아왔어!',
  draw:t=>{ const u=H/390; teNight(); teStars(46,t); bkHills(H*0.66,'#8f78b8',26*u,0.006,0.4); bkHills(H*0.74,'#b79ad0',18*u,0.009,2);
    for(let i=0;i<7;i++){ const x=W*(0.08+0.14*i); bkHouse(x,H*(0.7+0.03*Math.sin(i*2.1)),(1.15+0.2*hsh(i))*u,true); }
    ctx.fillStyle='#e9c8e6'; ctx.fillRect(0,H*0.8,W,H*0.2); bkHills(H*0.83,'#f3d9ec',6*u,0.02,1);
    for(let i=0;i<9;i++){ const p=(t*0.05+hsh(i*4.1))%1, x=W*(0.06+0.11*i)+Math.sin(t+i)*8*u; teLantern(x,H*(0.62-0.5*p),7*u,['#ffcf7a','#ffb7c8','#ffe6a0'][i%3],Math.min(1,p*4)*(1-p)); }
    teCrowd(34,H*0.79,3,u,t);
    const k=Math.min(1,t/1.2); for(let i=0;i<4;i++){ const x=W*(0.5+(i<2?-1:1)*(0.1+0.085*(i%2))); bkMallang(x,H*0.84-Math.abs(Math.sin(t*3.2+i))*8*u,22*u,TE_COMP[i],{face:'happy'}); }
    bkMallang(W*0.5,H*0.83-Math.abs(Math.sin(t*3))*10*u-(1-k)*30*u,30*u,'#8fdcc5',{shell:true,crack:true,glow:true,face:'happy'}); }},
 {quick:1,dur:3800,en:'The missing last bar is filled in. The song is whole!',ko:'비어 있던 마지막 한 마디가 채워졌어. 노래가 완성됐다!',
  draw:t=>{ const u=H/390; teNight(); teStars(30,t,0.4);
    // 하늘을 가로지르는 오선과 음표: 비어 있던 자리에 금빛 음표가 들어온다
    const yy=x=>H*0.3+Math.sin(x/W*Math.PI*1.6+0.4)*H*0.07; ctx.lineCap='round';
    for(let l=0;l<5;l++){ ctx.strokeStyle='rgba(255,244,220,'+(0.5-l*0.04)+')'; ctx.lineWidth=2*u; ctx.beginPath(); for(let x=-10;x<=W+10;x+=16) ctx.lineTo(x,yy(x)+(l-2)*9*u); ctx.stroke(); }
    const fill=clamp((t-1.1)/0.5,0,1); for(let i=0;i<9;i++){ const x=W*(0.08+0.105*i), gap=i===6, y=yy(x)+((i*3)%5-2)*9*u-Math.sin(t*3+i)*3*u;
      if(gap){ if(fill>0){ const g=ctx.createRadialGradient(x,y-8*u,1,x,y-8*u,60*u*fill); g.addColorStop(0,'rgba(255,226,140,.85)'); g.addColorStop(1,'rgba(255,226,140,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y-8*u,60*u*fill,0,TAU); ctx.fill(); bkNote(x,y+(1-fill)*60*u,(30+14*Math.sin(Math.min(1,fill)*Math.PI))*u,fill,'#ffd23f'); }
        else { ctx.strokeStyle='rgba(255,244,220,.55)'; ctx.setLineDash([4*u,5*u]); ctx.lineWidth=2*u; ctx.beginPath(); ctx.arc(x,y-8*u,13*u,0,TAU); ctx.stroke(); ctx.setLineDash([]); } }
      else bkNote(x,y,26*u,0.95,FRIENDC[i%7]); }
    if(fill>0&&fill<1){ ctx.fillStyle='rgba(255,250,235,'+(0.5*(1-fill))+')'; ctx.fillRect(0,0,W,H); }
    ctx.fillStyle='#e9c8e6'; ctx.fillRect(0,H*0.8,W,H*0.2);
    for(const s of [-1,1]) for(let i=0;i<3;i++){ ctx.save(); ctx.translate(W*(0.5+s*(0.3+0.07*i)),H*0.84); ctx.rotate(Math.sin(t*2+i+s)*0.06); bkCandle(0,0,(0.34-0.04*i)*u,{small:true,face:'happy'}); ctx.restore(); }
    teCrowd(16,H*0.82,2,u,t);
    for(let i=0;i<4;i++){ const x=W*(0.5+(i<2?-1:1)*(0.09+0.08*(i%2))); bkMallang(x,H*0.86-Math.abs(Math.sin(t*4+i*1.3))*9*u,24*u,TE_COMP[i],{face:'happy'}); bkNote(x+16*u,H*0.72-((t*0.6+i*0.25)%1)*50*u,16*u,1-((t*0.6+i*0.25)%1),TE_COMP[i]); }
    bkMallang(W*0.5,H*0.84-Math.abs(Math.sin(t*4))*11*u,32*u,'#8fdcc5',{shell:true,crack:true,glow:true,face:'happy'}); }},
 {quick:1,dur:3800,en:'Chorong, the little lantern of Mallang Land!',ko:'초롱, 말랑이 나라의 작은 등불!',
  draw:t=>{ const u=H/390; teNight(); teStars(40,t,0.5);
    const B=[[0.2,0.24,0.3,'rgba(255,159,184,A)'],[0.78,0.2,0.9,'rgba(255,210,122,A)'],[0.5,0.14,1.6,'rgba(160,200,255,A)'],[0.32,0.34,2.3,'rgba(199,162,255,A)'],[0.68,0.36,2.8,'rgba(159,224,181,A)']];
    for(const b of B) teBurst(W*b[0],H*b[1],70*u,((t-b[2])%3.4+3.4)%3.4,b[3]);
    for(let i=0;i<12;i++){ const p=(t*0.06+hsh(i*3.3))%1, x=W*(0.04+0.085*i)+Math.sin(t*0.8+i)*10*u; teLantern(x,H*(0.7-0.66*p),8*u,['#ffcf7a','#ffb7c8','#ffe6a0'][i%3],Math.min(1,p*5)*(1-p*0.8)); }
    ctx.fillStyle='#e9c8e6'; ctx.fillRect(0,H*0.82,W,H*0.18); teCrowd(26,H*0.82,2,u,t);
    // 친구들이 초롱을 헹가래 친다
    const up=Math.abs(Math.sin(t*2.6)), cy=H*0.56-up*26*u, r=46*u;
    for(let i=0;i<4;i++){ const x=W*(0.5+(i<2?-1:1)*(0.07+0.075*(i%2))); bkMallang(x,H*0.8-up*8*u,24*u,TE_COMP[i],{face:'happy',sq:(1-up)*0.08}); }
    const g=ctx.createRadialGradient(W*0.5,cy,r*0.3,W*0.5,cy,r*3.2); g.addColorStop(0,'rgba(255,224,150,.5)'); g.addColorStop(1,'rgba(255,224,150,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(W*0.5,cy,r*3.2,0,TAU); ctx.fill();
    bkMallang(W*0.5,cy,r,'#8fdcc5',{shell:true,crack:true,glow:true,face:'happy'}); teFlowerCrown(W*0.5,cy-r*0.86,r*0.62); }}];

// ───────── 흐름
function trueReady(){ return !!PROG.ended&&!PROG.trueEnd&&villageCount()>=60; }
function playTrueEnd(){ PROG.trueEnd=1; saveProg(); audioInit(); document.getElementById('map').hidden=true; hideResult(); titleEl.hidden=true; uiEl.hidden=true; titleOn=true;
  if(bgm) bgm.g.gain.setTargetAtTime(0.0001,AC.currentTime,0.4); playSting('bgm_true',true);
  playBook('true',()=>{ const el=document.getElementById('endcard'); el.hidden=false; el.classList.add('true'); document.getElementById('endT').textContent=tr('trueEnd'); document.getElementById('endS').textContent=tr('trueSub'); document.querySelector('#endMap span').textContent=tr('toVillage'); }); }
{ const st=document.createElement('style'); st.textContent=`#endcard.true h1{font-size:clamp(34px,10vh,72px);color:#fff0c2;text-shadow:0 0 34px rgba(255,200,90,.95),0 3px 0 rgba(120,70,30,.35)}#endcard .card{display:flex;justify-content:center;width:auto}#endcard.true{background:radial-gradient(ellipse at 50% 40%,rgba(120,80,150,.5),rgba(40,28,60,.72))}`; document.head.appendChild(st); }
// 지도로 돌아가는 순간에 조건이 맞으면 먼저 보여 준다. 카드의 버튼은 마을로 간다
openMap=(function(_om){ return function(w){ if(trueReady()&&!BOOK.on){ playTrueEnd(); return; } return _om(w); }; })(openMap);
{ const b=document.getElementById('endMap'), _oc=b.onclick; b.onclick=function(e){ const el=document.getElementById('endcard'); if(el.classList.contains('true')){ el.classList.remove('true'); el.hidden=true; stopSting(true); b.querySelector('span').textContent=tr('map'); openMap(); openVillage(); return; } if(_oc) return _oc.call(this,e); }; }
// 왕관: 완전한 엔딩 뒤로 초롱은 게임 안에서도 꽃 왕관을 쓴다
drawAcc=(function(_da){ return function(x,y,r,A){ _da(x,y,r,A); if(A==='lantern'&&PROG.trueEnd) teFlowerCrown(x,y-r*0.6,r*0.5); }; })(drawAcc);
// 그림책 다시 보기: 완전한 엔딩까지 이어서
{ const b=document.getElementById('s_bStory'); if(b) b.onclick=()=>{ audioInit(); document.getElementById('settings').hidden=true; titleEl.hidden=true; const back=()=>{ titleEl.hidden=false; };
    playBook('open',()=>{ if(!PROG.ended) return back(); playBook('end',()=>{ if(!PROG.trueEnd) return back(); playBook('true',back); }); }); }; }

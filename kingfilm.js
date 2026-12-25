// ════════ 최종 결전의 영상과 엔딩 ════════
// 결전 전: 탑 꼭대기로 오르는 다섯 친구 → 산처럼 쌓인 왁스와 잠든 불씨 → 눈을 뜬 큰 초 대왕 → 마주 선 초롱
// 결전 뒤: 되찾은 이름 → 큰 초의 눈물 → 나눠도 작아지지 않는 불 → 집집의 등불 → 껍질을 벗는 친구들 → 잔치
// 그림책 틀(book.js)을 그대로 쓰므로 건너뛰기, 자막, 목소리, 일시정지가 모두 같은 방식으로 움직인다.
'use strict';
const KFC=['#8fdcc5','#ffd96e','#9ec4f2','#f6a9c5','#c6a7f3'];
function kfEase(t,a,b){ const k=clamp((t-a)/(b-a),0,1); return k*k*(3-2*k); }
function kfBars(){ const h=H*0.07; ctx.fillStyle='#170a1c'; ctx.fillRect(-W*0.2,-h*2,W*1.4,h*3); }
function kfSparks(n,t,c,up){ for(let i=0;i<n;i++){ const p=(t*(0.12+0.14*hsh(i*3.7))+hsh(i))%1, x=W*hsh(i*7.1)+Math.sin(t*2+i)*18, y=H*(up?1.05-p*1.15:p*1.1-0.05); ctx.fillStyle=c; ctx.globalAlpha=Math.sin(p*Math.PI)*0.9; ctx.beginPath(); ctx.arc(x,y,(1+2.2*hsh(i*2.9))*H/300,0,TAU); ctx.fill(); } ctx.globalAlpha=1; }
function kfHero(x,y,r,o){ bkMallang(x,y,r,'#8fdcc5',Object.assign({shell:true,crack:true,glow:true},o||{})); }
function kfRays(x,y,t,c,n){ ctx.save(); ctx.translate(x,y); ctx.rotate(t*0.12); ctx.fillStyle=c; const R=Math.hypot(W,H); for(let i=0;i<(n||14);i++){ ctx.rotate(TAU/(n||14)); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-R*0.075,-R); ctx.lineTo(R*0.075,-R); ctx.fill(); } ctx.restore(); }

// 그 장의 목소리 길이(초). 목소리가 길면 장면의 결정적인 순간도 말끝에 맞춘다
function kfVoice(p){ const k=narrKey(LANG,p[LANG]||p.en), b=SMP[k]&&SMP[k].bufs[0]; return b?b.duration:0; }
function kfLoad(kind){ if(!AC||!MANI) return; for(const p of BOOKS[kind]){ const k=narrKey(LANG,p[LANG]||p.en); if(MANI.sounds[k]) ensureS(k); } }
BOOKS.final=[
 {quick:1,floor:'#1d0d28',dur:4200,cam:[1.0,1.14,0.4,-0.6],en:'The very top of the Click Tower. The Great Candle took all the wax up here.',ko:'딸깍 탑 꼭대기. 온 나라의 왁스를 빼앗아 간 큰 초가 여기 있어.',snd:()=>{ kingWhoosh(1.6); },
  draw:t=>{ const u=H/300; bkSky('#241338','#6a2f63','#e8794f'); teStars(40,t,0.5);
    // 멀리 붉게 숨 쉬는 꼭대기
    const px=W*0.72, py=H*0.27, pul=1+Math.sin(t*2.4)*0.08, g=ctx.createRadialGradient(px,py,4,px,py,H*0.75*pul); g.addColorStop(0,'rgba(255,196,96,.95)'); g.addColorStop(0.3,'rgba(255,110,60,.45)'); g.addColorStop(1,'rgba(255,90,60,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#4a2350'; ctx.beginPath(); ctx.moveTo(W*0.4,H); ctx.lineTo(px-46*u,py+30*u); ctx.quadraticCurveTo(px-30*u,py+6*u,px,py+10*u); ctx.quadraticCurveTo(px+30*u,py+6*u,px+46*u,py+30*u); ctx.lineTo(W*1.05,H); ctx.fill(); ctx.fillStyle='#f2c188'; for(let i=0;i<9;i++){ const x=px-44*u+i*11*u, l=(14+18*hsh(i*3))*u; ctx.beginPath(); ctx.moveTo(x-6*u,py+16*u); ctx.quadraticCurveTo(x-4*u,py+16*u+l,x,py+20*u+l); ctx.quadraticCurveTo(x+4*u,py+16*u+l,x+6*u,py+16*u); ctx.fill(); }
    ctx.save(); ctx.translate(px,py+12*u); kingFlame(0,0,0.24*u*pul,{glow:0.6}); ctx.restore();
    for(let k=0;k<3;k++) bkHills(H*(0.7+k*0.08),['#5a2b58','#42204a','#2c1538'][k],(18-k*4)*u,0.006+k*0.002,k*2+t*0.05);
    // 비탈을 굴러 오르는 다섯 친구의 그림자
    ctx.strokeStyle='#1d0d28'; ctx.fillStyle='#1d0d28'; const Y=x=>H*0.95-(x/W)*H*0.26; ctx.beginPath(); ctx.moveTo(0,H); for(let x=0;x<=W;x+=20) ctx.lineTo(x,Y(x)+Math.sin(x*0.03)*3*u); ctx.lineTo(W,H*1.4); ctx.lineTo(0,H*1.4); ctx.fill();
    for(let i=4;i>=0;i--){ const x=W*(0.02+0.085*(4-i))+t*W*0.075, hop=Math.abs(Math.sin(t*5+i*0.9))*10*u, y=Y(x)-15*u-hop; bkMallang(x,y,(i?13:16)*u,KFC[i],{shell:true,crack:!i,glow:!i,face:''}); ctx.strokeStyle='rgba(255,190,110,.9)'; ctx.lineWidth=2.4*u; ctx.beginPath(); ctx.arc(x,y,(i?14:17)*u,-1.2,0.5); ctx.stroke(); }
    kfSparks(36,t,'#ffc26a',true); }},
 {quick:1,floor:'#6e3140',dur:4400,cam:[1.18,1.0,0,-0.8],en:'It was afraid of getting smaller. So it piled up wax, more and more, until it forgot why it was burning.',ko:'작아지는 게 무서웠던 큰 초. 왁스를 모으고 또 모으다가, 왜 불을 켜고 있는지도 잊어버렸어.',snd:()=>{ if(AC){ const q=AC.currentTime; for(let i=0;i<4;i++){ tone(q+0.4+i*0.95,0.16,'sine',62,40,0.3); tone(q+0.62+i*0.95,0.13,'sine',56,38,0.22); } } },
  draw:t=>{ const u=H/300; ctx.fillStyle=vgrad(ctx,0,H,[[0,'#170a20'],[0.6,'#3b1a3c'],[1,'#6e3140']]); ctx.fillRect(0,0,W,H); const x=W/2, by=H*1.35;
    const g=ctx.createRadialGradient(x,H*0.3,6,x,H*0.3,H*0.7); g.addColorStop(0,'rgba(255,170,80,'+(0.42+0.1*Math.sin(t*3))+')'); g.addColorStop(1,'rgba(255,120,60,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    // 빼앗아 온 왁스의 산. 속에 갇힌 말랑이들이 비친다
    for(let k=0;k<3;k++){ ctx.fillStyle=['#7a4448','#b87355','#eebd86'][k]; ctx.beginPath(); ctx.moveTo(x-(330-k*70)*u,by+20*u); ctx.bezierCurveTo(x-(200-k*40)*u,by-(60+k*10)*u,x-(120-k*16)*u,H*(0.3+k*0.08),x,H*(0.3+k*0.08)); ctx.bezierCurveTo(x+(120-k*16)*u,H*(0.3+k*0.08),x+(200-k*40)*u,by-(60+k*10)*u,x+(330-k*70)*u,by+20*u); ctx.fill(); }
    for(let i=0;i<9;i++){ const px=x+(i-4)*36*u, py=H*(0.76+0.09*Math.abs(Math.sin(i*2.3)))-(4-Math.abs(i-4))*11*u; ctx.globalAlpha=0.62; bkMallang(px,py,12*u,FRIENDC[i%7],{face:'sleep'}); ctx.globalAlpha=0.5; ctx.fillStyle='#f3cc98'; ctx.beginPath(); ctx.arc(px,py,14*u,0,TAU); ctx.fill(); ctx.globalAlpha=1; }
    for(let i=0;i<8;i++){ const p=(t*0.35+hsh(i*5))%1, dx=(hsh(i*3)-0.5)*300*u; ctx.fillStyle='#ffe6b8'; ctx.beginPath(); ctx.ellipse(x+dx,H*0.02+p*H*0.7,4*u,8*u,0,0,TAU); ctx.fill(); }
    // 꼭대기의 작은 불씨. 숨을 쉴 때마다 왁스가 눌러 덮는다
    ctx.save(); ctx.translate(x,H*0.47); kingFlame(0,0,(0.16+0.03*Math.sin(t*3))*u,{glow:0.7}); ctx.restore();
    const at=Math.max(3.1,kfVoice(BOOKS.final[1])-1.7), e=kfEase(t,at,at+0.6); if(e>0){ ctx.fillStyle='rgba(20,6,18,'+(0.55*e)+')'; ctx.fillRect(-W*0.2,-H*0.2,W*1.4,H*1.7); for(const q of [-1,1]){ ctx.save(); ctx.translate(x+q*46*u,H*0.62); ctx.scale(1,e); const eg=ctx.createRadialGradient(0,0,1,0,0,30*u); eg.addColorStop(0,'#fffbd6'); eg.addColorStop(0.4,'#ffb03a'); eg.addColorStop(1,'rgba(255,70,40,0)'); ctx.fillStyle=eg; ctx.beginPath(); ctx.moveTo(-q*30*u,6*u); ctx.quadraticCurveTo(0,-8*u,q*32*u,-20*u); ctx.quadraticCurveTo(q*30*u,18*u,0,18*u); ctx.closePath(); ctx.fill(); ctx.restore(); } } }},
 {quick:1,floor:'#ff8a3c',dur:4200,cam:[1.22,1.02,0,0.5],en:'"MY wax! Nobody takes it from me!"',ko:'"내 왁스다! 아무도 못 가져간다!"',snd:()=>{ runLaterFilm(0.35,()=>{ kingRoar(kfVoice(BOOKS.final[2])?0.55:1); sndBurst(); sndThud(1); vib([60,30,120]); }); runLaterFilm(1.5,()=>{ if(!kfVoice(BOOKS.final[2])) kingRoar(0.8); if(AC){ const q=AC.currentTime; [0,0.12,0.24].forEach((a,i)=>tone(q+a,0.5,'sawtooth',[98,130.8,196][i],[98,130.8,196][i]*0.99,0.09)); } }); },
  draw:t=>{ const u=H/300, k=kfEase(t,0.2,0.75), sh=(t>0.35&&t<1.5?1:0.25)*5*u; ctx.save(); ctx.translate(Math.sin(t*61)*sh,Math.cos(t*53)*sh); ctx.fillStyle=vgrad(ctx,0,H,[[0,'#3a0f2e'],[0.5,'#a32f3a'],[1,'#ff8a3c']]); ctx.fillRect(-20,-20,W+40,H+40); kfRays(W/2,H*0.62,t*2,'rgba(255,206,90,.17)',16);
    // 왁스 산을 뚫고 솟는다
    drawKing({x:W/2,y:H*(1.75-0.6*k),s:1.02*u,armor:2,mood:'roar',mouth:0.55+0.45*Math.abs(Math.sin(t*9)),fl:0.7+0.9*k,lean:Math.sin(t*1.6)*0.03,lx:0,ly:0.7,hl:{x:-205,y:-210-50*k+Math.sin(t*30)*3,rot:-0.35},hr:{x:205,y:-210-50*k+Math.cos(t*30)*3,rot:0.35}});
    for(let i=0;i<26;i++){ const a=-Math.PI*(0.05+0.9*hsh(i*3.3)), q=Math.max(0,t-0.35), v=(170+260*hsh(i*5.1))*u, x=W/2+Math.cos(a)*v*q*1.6, y=H*0.9+Math.sin(a)*v*q*1.3+240*u*q*q; ctx.save(); ctx.translate(x,y); ctx.rotate(q*6+i); ctx.fillStyle=['#f2c188','#fff0cc','#a4523f'][i%3]; ctx.strokeStyle=M_INK; ctx.lineWidth=2*u; const r=(7+12*hsh(i))*u; ctx.beginPath(); ctx.moveTo(-r,-r*0.6); ctx.lineTo(r,-r*0.3); ctx.lineTo(r*0.4,r); ctx.closePath(); if(q>0){ ctx.fill(); ctx.stroke(); } ctx.restore(); }
    kfSparks(44,t*2.2,'#ffe08a',true); ctx.restore(); if(t<0.55&&t>0.32){ ctx.fillStyle='rgba(255,250,230,'+(1-(t-0.32)/0.23)+')'; ctx.fillRect(0,0,W,H); }
    // 이름이 쾅 찍힌다
    const n=clamp((t-1.45)/0.22,0,1); if(n>0){ ctx.save(); ctx.translate(W*0.5,H*0.8); ctx.rotate(-0.05); const s=1+(1-n)*1.6; ctx.scale(s,s); ctx.globalAlpha=n; ctx.fillStyle='rgba(30,8,28,.82)'; ctx.beginPath(); ctx.moveTo(-W*0.7,-26*u); ctx.lineTo(W*0.7,-34*u); ctx.lineTo(W*0.7,24*u); ctx.lineTo(-W*0.7,32*u); ctx.fill(); ctx.font='900 '+(42*u)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.lineWidth=10*u; ctx.strokeStyle='#7a1c26'; const nm5=nm(BOSSNAME.b5); ctx.strokeText(nm5,0,0); ctx.fillStyle='#ffe07a'; ctx.fillText(nm5,0,0); ctx.restore(); } }},
 {quick:1,floor:'#3c1a40',dur:3800,cam:[1.0,1.13,0,0.2],en:'"Give our friends their names back!"',ko:'"친구들의 이름을 돌려줘!"',snd:()=>{ runLaterFilm(0.5,()=>{ if(!kfVoice(BOOKS.final[3])) say('hey',true); if(AC){ const q=AC.currentTime; [0,4,7,12,16].forEach((n,i)=>bell(n+3,q+i*0.09,0.13)); } }); },
  draw:t=>{ const u=H/300; ctx.fillStyle=vgrad(ctx,0,H,[[0,'#2a1240'],[0.55,'#7d3560'],[1,'#ffac62']]); ctx.fillRect(0,0,W,H); kfRays(W*0.36,H*0.6,t,'rgba(255,240,190,.13)',12);
    // 뒤로 우뚝 선 대왕의 그림자
    ctx.save(); ctx.globalAlpha=0.9; drawKing({x:W*0.82,y:H*1.2,s:0.86*u,armor:2,mood:'angry',mouth:0.3,fl:1.1,lx:-1,ly:0.6,hl:{x:-190,y:-130+Math.sin(t*2)*8,rot:0},hr:{x:190,y:-130,rot:0}}); ctx.restore(); const g=ctx.createLinearGradient(W*0.45,0,W,0); g.addColorStop(0,'rgba(60,16,56,0)'); g.addColorStop(1,'rgba(60,16,56,.45)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#3c1a40'; ctx.beginPath(); ctx.moveTo(0,H*0.86); ctx.quadraticCurveTo(W*0.4,H*0.78,W,H*0.92); ctx.lineTo(W,H*1.4); ctx.lineTo(0,H*1.4); ctx.fill();
    for(let i=1;i<5;i++){ const k=kfEase(t,0.1*i,0.1*i+0.5), x=W*(0.36+(i<3?-1:1)*(0.09+0.075*(i%2)))-(1-k)*W*0.4, y=H*0.74-Math.abs(Math.sin(t*4+i))*5*u; bkMallang(x,y,25*u,KFC[i],{shell:true,face:''}); }
    const j=kfEase(t,0.4,0.9), y=H*0.62-Math.sin(clamp((t-0.5)/0.5,0,1)*Math.PI)*36*u; const hg=ctx.createRadialGradient(W*0.36,y,5,W*0.36,y,110*u); hg.addColorStop(0,'rgba(255,232,150,'+(0.7*j)+')'); hg.addColorStop(1,'rgba(255,232,150,0)'); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(W*0.36,y,110*u,0,TAU); ctx.fill(); kfHero(W*0.36,y,46*u,{face:'',lx:0.8});
    kfSparks(28,t,'#ffd98a',true); const fa=Math.max(3.45,kfVoice(BOOKS.final[3])), f=clamp((t-fa)/0.35,0,1); if(f>0){ ctx.fillStyle='rgba(255,250,232,'+f+')'; ctx.fillRect(0,0,W,H); } }} ];
// 장마다 어울리는 소리. 건너뛰면 아직 울리지 않은 소리도 함께 취소된다
function runLaterFilm(sec,fn){ const q=BOOK.fx||(BOOK.fx=[]); q.push({t:sec,i:BOOK.i,tok:BOOK.tok,fn}); }
bookPage=(function(_p){ return function(i){ BOOK.fx=[]; const r=_p.apply(this,arguments), p=BOOK.on&&BOOK.i===i&&BOOK.pages[i]; if(p&&p.snd) try{ p.snd(); }catch(_){ } return r; }; })(bookPage);
render=(function(_r){ return function(dt){ if(BOOK.on&&BOOK.fx) for(const e of BOOK.fx) if(!e.done&&e.tok===BOOK.tok&&BOOK.t>=e.t){ e.done=true; try{ e.fn(); }catch(_){ } } return _r.apply(this,arguments); }; })(render);
// 영상이 도는 동안 결전은 시작하지 않는다
step=(function(_s){ return function(dt){ if(BOOK.on&&BOOK.kind==='final') return; return _s(dt); }; })(step);
// 결전에 처음 들어설 때 한 번 튼다. 지고 다시 할 때는 바로 싸움으로, 지도에 나갔다 오면 다시(건너뛰기 가능)
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); if(!LV||LV.id!=='b5'||bookEl.dataset.final||(navigator.webdriver&&!window.__filmTest)) return r; bookEl.dataset.final='1'; const run=RUN; kfLoad('final');
  if(mus&&AC) mus.gain.setTargetAtTime(0.4,AC.currentTime,0.3);
  playBook('final',()=>{ if(RUN!==run||titleOn||!LV||LV.id!=='b5') return; uiEl.hidden=false; if(mus&&AC) mus.gain.setTargetAtTime(0.55,AC.currentTime,0.3); }); return r; }; })(startLevel);
// 그림이 나오는 동안 시계는 감춘다
playBook=(function(_p){ return function(){ const c=document.getElementById('parclock'); if(c) c.style.display='none'; return _p.apply(this,arguments); }; })(playBook);
openMap=(function(_o){ return function(){ delete bookEl.dataset.final; return _o.apply(this,arguments); }; })(openMap);

// ───────── 엔딩
function kfNight(a){ bkSky(a?'#3a2f74':'#2e2a66',a?'#7a5fa6':'#5b4b92',a?'#f2a98f':'#a688bd'); }
function kfSmallKing(x,y,s,o){ drawKing(Object.assign({x,y,s,mood:'sad',fl:0.4,glow:0.5},o)); }
BOOKS.outro=[QK(BOOKS.end[0],'Chorong! The lost name is back.','초롱! 잃어버렸던 이름을 되찾았어.'),
 {quick:1,floor:'#6a56a0',dur:4600,cam:[1.0,1.16,0.3,0.3],en:'"I was scared... I thought if I got smaller, I would disappear."',ko:'"무서웠어... 작아지면, 사라지는 줄 알았어."',
  draw:t=>{ const u=H/300; kfNight(0); teStars(50,t,0.6); bkHills(H*0.8,'#4a3d82',10*u,0.006,0); ctx.fillStyle='#6a56a0'; ctx.fillRect(0,H*0.88,W,H*0.12); const x=W*0.6, y=H*0.9;
    kfSmallKing(x,y,0.56*u,{mood:'sad',fl:0.26+0.04*Math.sin(t*3),tear:true,lx:-1,ly:0.8,sq:Math.sin(t*2.6)*0.015}); for(let i=0;i<7;i++){ ctx.save(); ctx.translate(x+(i-3)*46*u,H*0.92+(i%2)*6*u); ctx.rotate(i*1.7); ctx.fillStyle=['#f2c188','#e7a77a','#fff0cc'][i%3]; ctx.strokeStyle='rgba(58,36,48,.6)'; ctx.lineWidth=2*u; ctx.beginPath(); ctx.moveTo(-10*u,-5*u); ctx.lineTo(11*u,-3*u); ctx.lineTo(3*u,8*u); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
    // 껍질을 벗은 초롱이 다가와 기댄다
    const k=kfEase(t,1.2,2.8), hx=lerp(W*0.12,x-118*u,k); bkMallang(hx,H*0.86-(k<1?Math.abs(Math.sin(t*6))*9*u:0),26*u,'#8fdcc5',{glow:true,face:k<1?'':'happy',lx:0.8}); }},
 {quick:1,floor:'#7a5a96',dur:5000,cam:[1.12,1.0,0,0.4],en:'"Look. A flame never gets smaller when you share it."',ko:'"봐, 불은 나눠도 작아지지 않아."',snd:()=>runLaterFilm(1.7,()=>{ if(AC){ const q=AC.currentTime; [0,4,7,11,14,16].forEach((n,i)=>bell(n,q+i*0.13,0.13)); } }),
  draw:t=>{ const u=H/300, k=kfEase(t,1.6,2.6), y=H*0.92; kfNight(1); teStars(40,t,0.5); const g=ctx.createRadialGradient(W/2,H*0.4,6,W/2,H*0.4,H*(0.5+0.7*k)); g.addColorStop(0,'rgba(255,214,130,'+(0.35+0.5*k)+')'); g.addColorStop(1,'rgba(255,190,120,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); ctx.fillStyle='#7a5a96'; ctx.beginPath(); ctx.ellipse(W/2,H*1.06,W*1.1,H*0.2,0,0,TAU); ctx.fill();
    kfSmallKing(W*0.62,y,0.6*u,{mood:k>0.5?'happy':'sad',fl:0.34+0.5*k,glow:0.4+0.4*k,lx:-1,ly:0.3,sq:Math.sin(t*3)*0.02});
    const hx=W*0.36; bkMallang(hx,y-28*u,32*u,'#8fdcc5',{glow:true,face:'happy'}); const cx=lerp(hx+44*u,W*0.62-92*u,kfEase(t,0.6,1.7)-k*0.35), cy=H*0.62; ctx.fillStyle='#fff4dc'; ctx.strokeStyle=M_INK; ctx.lineWidth=2.6*u; ctx.beginPath(); ctx.roundRect(cx-9*u,cy,18*u,40*u,5*u); ctx.fill(); ctx.stroke(); if(t>1.6){ kingFlame(cx,cy-1*u,0.28*u*k,{glow:0.7}); }
    // 옮겨붙은 불이 옆으로, 또 옆으로
    for(let i=0;i<8;i++){ const q=kfEase(t,2.4+i*0.18,2.8+i*0.18), x=W*(0.06+0.126*i), yy=H*0.95; ctx.fillStyle='#fff4dc'; ctx.beginPath(); ctx.roundRect(x-6*u,yy-24*u,12*u,26*u,4*u); ctx.fill(); ctx.stroke(); if(q>0) kingFlame(x,yy-24*u,0.18*u*q,{glow:0.8}); } kfSparks(30,t,'#ffe6a8',true); }},
 {quick:1,floor:'#5e509c',dur:5200,cam:[1.0,1.12,0,-1],en:'The Great Candle became little candles for every home.',ko:'큰 초는 작은 초로 나뉘어 집집마다 불을 밝혔어.',
  draw:t=>{ const u=H/300; kfNight(0); teStars(60,t,0.55); ctx.fillStyle='#ffeec2'; ctx.beginPath(); ctx.arc(W*0.84,H*0.18,20*u,0,TAU); ctx.fill(); bkHills(H*0.62,'#4b4088',22*u,0.005,0.6); bkHills(H*0.72,'#5e509c',16*u,0.008,2);
    for(let i=0;i<13;i++){ const x=W*(0.03+0.079*i), y=H*(0.78+(i%3)*0.055), on=t>0.7+hsh(i*2.7)*2.6; if(on){ const g=ctx.createRadialGradient(x,y-16*u,2,x,y-16*u,56*u); g.addColorStop(0,'rgba(255,214,130,.6)'); g.addColorStop(1,'rgba(255,214,130,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y-16*u,56*u,0,TAU); ctx.fill(); } bkHouse(x,y,0.84*u,on); }
    // 하늘을 건너 집으로 가는 작은 초들
    for(let i=0;i<26;i++){ const a=hsh(i*4.3), p=clamp((t-a*1.6)/2.6,0,1), e=p*(2-p), x1=W*(0.03+0.079*(i%13)), y1=H*(0.72+((i%13)%3)*0.055), x=lerp(W*0.5,x1,e)+Math.sin(t*2+i)*8*u, y=lerp(H*0.55,y1,e)-Math.sin(e*Math.PI)*H*(0.3+0.25*a); if(p<=0||p>=1) continue; teLantern(x,y,6*u,['#ffcf7a','#ffe6a0','#ffb7c8'][i%3],1); } }},
 {quick:1,floor:'#cfe9b8',dur:4800,cam:[1.12,1.0,-0.5,0.2],en:'One by one, the hardened Mallangs cracked open and sang their own names.',ko:'굳어 있던 말랑이들도 하나둘 껍질을 깨고 제 이름을 노래했어.',snd:()=>{ for(let i=0;i<7;i++) runLaterFilm(0.7+i*0.4,()=>{ sndPop(3+i%3); if(AC) bell([0,2,4,7,9,12,14][i],AC.currentTime,0.13); }); },
  draw:t=>{ const u=H/300; bkSky('#ffb7a8','#ffd9b8','#fff2d6'); kfRays(W*0.5,H*1.05,t*0.6,'rgba(255,255,255,.22)',18); bkHills(H*0.72,'#f7c3cf',16*u,0.006,0); bkHills(H*0.86,'#cfe9b8',8*u,0.01,1); ctx.fillRect(-W*0.1,H-1,W*1.2,H*0.4);
    for(let i=0;i<7;i++){ const at=0.7+i*0.4, x=W*(0.1+0.133*i), q=t-at, y=H*(0.76+(i%2)*0.07); if(q<0){ bkBlock(x+Math.sin(t*40+i)*(q>-0.4?2.5*u:0),y,0.44*u,'sleep',1); continue; } const j=q<0.5?Math.sin(q/0.5*Math.PI)*34*u:Math.abs(Math.sin(t*4+i))*8*u; bkMallang(x,y-j,24*u,FRIENDC[i%7],{face:'happy'}); for(let c=0;c<6&&q<0.8;c++){ const a=c/6*TAU+i, r=q*110*u; ctx.save(); ctx.globalAlpha=1-q/0.8; ctx.translate(x+Math.cos(a)*r,y+Math.sin(a)*r+q*q*70*u); ctx.rotate(q*9+c); ctx.fillStyle='#f2dcb8'; ctx.strokeStyle='#a98a68'; ctx.lineWidth=1.6*u; ctx.beginPath(); ctx.moveTo(-8*u,-5*u); ctx.lineTo(8*u,-3*u); ctx.lineTo(2*u,8*u); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } const n=(q*0.5)%1; bkNote(x+12*u,y-40*u-n*46*u,20*u,1-n,FRIENDC[(i+2)%7]); } }},
 {quick:1,floor:'#e7b9d2',dur:5600,cam:[1.2,1.0,0,0.3],en:'The Mallang land is singing again.',ko:'말랑이 나라에 다시 노래가 울려 퍼져.',
  draw:t=>{ const u=H/300; kfNight(1); teStars(46,t,0.45); for(const b of [[0.2,0.2,0.5,'rgba(255,159,184,A)'],[0.8,0.18,1.2,'rgba(255,214,122,A)'],[0.5,0.13,2,'rgba(160,210,255,A)'],[0.34,0.3,2.7,'rgba(199,162,255,A)'],[0.68,0.3,3.3,'rgba(159,224,181,A)']]) teBurst(W*b[0],H*b[1],54*u,((t-b[2])%3.2+3.2)%3.2,b[3]);
    for(let i=0;i<10;i++){ const p=(t*0.07+hsh(i*3.3))%1; teLantern(W*(0.05+0.1*i)+Math.sin(t+i)*9*u,H*(0.62-0.6*p),6*u,['#ffcf7a','#ffb7c8','#ffe6a0'][i%3],Math.min(1,p*5)*(1-p)); }
    bkHills(H*0.68,'#6a56a0',12*u,0.007,1); for(let i=0;i<8;i++) bkHouse(W*(0.06+0.126*i),H*0.74,0.72*u,true); ctx.fillStyle='#e7b9d2'; ctx.beginPath(); ctx.ellipse(W/2,H*1.02,W*1.1,H*0.28,0,0,TAU); ctx.fill();
    // 작아진 큰 초를 한가운데에 두고 모두가 둘러서서 노래한다
    const g=ctx.createRadialGradient(W/2,H*0.56,8,W/2,H*0.56,H*0.62); g.addColorStop(0,'rgba(255,222,140,.75)'); g.addColorStop(1,'rgba(255,210,130,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); kfSmallKing(W/2,H*0.87,0.42*u,{mood:'happy',fl:0.75,glow:0.6,crown:true,lean:Math.sin(t*2.6)*0.07,sq:Math.sin(t*5.2)*0.02});
    for(let i=0;i<12;i++){ const a=Math.PI*(0.04+0.92*i/11), x=W/2+Math.cos(a)*W*0.4, y=H*0.84+Math.sin(a)*H*0.07, j=Math.abs(Math.sin(t*3.9+i*0.8))*12*u; if(Math.abs(x-W/2)<W*0.1) continue; bkMallang(x,y-j,14*u,FRIENDC[i%7],{face:'happy'}); }
    for(let i=1;i<5;i++){ const x=W*(0.5+(i<3?-1:1)*(0.115+0.075*(i%2))); bkMallang(x,H*0.88-Math.abs(Math.sin(t*3.9+i))*10*u,20*u,KFC[i],{face:'happy'}); bkNote(x,H*0.72-((t*0.5+i*0.23)%1)*50*u,17*u,1-((t*0.5+i*0.23)%1),KFC[i]); } kfHero(W*0.5-80*u,H*0.92-Math.abs(Math.sin(t*3.9))*13*u,25*u,{face:'happy'}); }}];
// 엔딩의 목소리는 결판이 시작될 때 미리 받아 둔다
kingToClash=(function(_k){ return function(){ kfLoad('outro'); return _k.apply(this,arguments); }; })(kingToClash);

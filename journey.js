// ════════ 여정: 판을 깰 때마다 큰 초의 본거지로 한 걸음씩 다가간다 ════════
// '다음'을 누르면 세상 전체를 잇는 한 장의 긴 그림이 펼쳐지고, 주인공이 지금 판에서 다음 판까지 보드를 타고 간다.
// 길이 사라지는 저 끝에 언제나 큰 초의 성이 보인다(그림은 art.js farCandle). 멀 때는 안개 속의 작은 불빛이고, 다가갈수록 커지고 하늘이 어두워지고 웅웅거림이 커진다.
// 누르면 바로 넘어간다. 지나온 월드에는 구해 낸 친구가 서 있고, 만나지 않은 보스는 고치로 남아 있다
'use strict';
Object.assign(I18N.ko,{jnLast:'큰 초의 성 앞에 왔다!'}); Object.assign(I18N.en,{jnLast:'You are at the Great Candle\'s castle!'});
const JN={on:false,t:0,a:0,b:0,done:null,cv:null,raf:0,sh:0}, JN_LEN=3.7, JN_GAP=230;
const jnIdx=id=>{ for(let w=0;w<5;w++){ const i=ORDER[w].indexOf(id); if(i>=0) return w*5+i; } return -1; };
// 원근: 길은 화면 앞에서 큰 초를 향해 멀어진다. 거리 d(주인공 앞이 +)를 크기 s=K/(K+d)로 바꾸고, 자리와 크기와 길의 폭을 모두 이 s 하나로 정한다
// 큰 초도 같은 식으로 서 있으므로, 판을 깰수록 저절로 점점 다가와 커진다
const JNP={K:560,far:760}, jnS=d=>JNP.K/(JNP.K+Math.max(d,-JNP.K*0.62));
const jnBend=x=>Math.sin(x*0.0043)*74+Math.sin(x*0.0101+1)*22;
function jnAt(x,hx,V){ const s=jnS(x-hx); return {s,x:V.x-(V.x-V.hx)*s+(jnBend(x)-jnBend(hx))*s*Math.min(1,s*1.6),y:V.y+(V.hy-V.y)*s}; }
{ const c=document.createElement('canvas'); c.id='journey'; c.hidden=true; c.style.cssText='display:none;position:fixed;inset:0;width:100%;height:100%;z-index:28;touch-action:none;cursor:pointer'; document.body.appendChild(c); JN.cv=c; const skip=e=>{ e.preventDefault(); e.stopPropagation(); if(JN.t>0.35) jnEnd(); }; c.addEventListener('pointerdown',skip); addEventListener('keydown',e=>{ if(JN.on&&!e.repeat){ e.preventDefault(); e.stopPropagation(); if(JN.t>0.35) jnEnd(); } },true); }
function journey(from,to,done){ const a=jnIdx(from), b=jnIdx(to); if(a<0||b<0||b<=a){ done(); return false; } Object.assign(JN,{on:true,t:0,a,b,done,last:performance.now(),hop:-1}); JN.cv.hidden=false; JN.cv.style.display='block'; const d=Math.min(2,window.devicePixelRatio||1); JN.cv.width=innerWidth*d; JN.cv.height=innerHeight*d; JN.d=d;
  if(AC){ const n=b/24, t=AC.currentTime; tone(t,2.6,'sine',46+n*10,38,0.1+0.22*n); noise(t+0.2,2.4,'lowpass',160+n*260,0.6,0.05+0.12*n); [0,2,4,5,7].forEach((k,i)=>tuned('fx_marimba',k,0.35+i*0.16,0.12)); }
  const loop=()=>{ if(!JN.on) return; const now=performance.now(), dt=Math.min(0.05,(now-JN.last)/1000); JN.last=now; jnStep(dt); if(JN.on) requestAnimationFrame(loop); }; requestAnimationFrame(loop); return true; }
function jnEnd(){ if(!JN.on) return; JN.on=false; const f=JN.done; JN.done=null; if(f) f(); JN.cv.hidden=true; JN.cv.style.display='none'; }
function jnStep(dt){ JN.t+=dt; if(JN.t>=JN_LEN){ jnEnd(); return; } jnDraw(); }
function jnMix(a,b,u){ const h=s=>{ const n=parseInt(s.slice(1),16); return [(n>>16)&255,(n>>8)&255,n&255]; }, p=h(a), q=h(b); return 'rgb('+p.map((v,i)=>Math.round(v+(q[i]-v)*u)).join()+')'; }
const JN_SKY=[['#ffd7e4','#ffeccf'],['#bfeee2','#eafbe6'],['#b9c6ff','#e6dcff'],['#ffb9c9','#ffd9b4'],['#6a4aa6','#e58aa8']];
function jnDraw(){ const c=JN.cv.getContext('2d'), keep=ctx, w=JN.cv.width/JN.d, h=JN.cv.height/JN.d, t=JN.t, go=clamp((t-0.55)/2.0,0,1), u=go*go*(3-2*go), p=JN.a+(JN.b-JN.a)*u, near=p/24, k=h/390, X=i=>i*JN_GAP, hx=X(p), T0=T; ctx=c; T=T0+t;
  try{ c.setTransform(JN.d,0,0,JN.d,0,0); const wi=Math.min(4,p/5), i0=Math.floor(wi), f=wi-i0, i1=Math.min(4,i0+1), g=c.createLinearGradient(0,0,0,h); g.addColorStop(0,jnMix(JN_SKY[i0][0],JN_SKY[i1][0],f)); g.addColorStop(1,jnMix(JN_SKY[i0][1],JN_SKY[i1][1],f)); c.fillStyle=g; c.fillRect(0,0,w,h);
    // 다가갈수록 저무는 하늘
    c.fillStyle='rgba(58,18,74,'+(0.5*near*near)+')'; c.fillRect(0,0,w,h);
    const vw=w/k, V={x:vw*0.64,y:122,hx:vw*0.36,hy:298}, D=X(24)-hx+JNP.far, cq=JNP.K/(JNP.K+D);
    c.save(); c.scale(k,k);
    // 먼 산줄기: 지평선에 붙어 있다
    for(let L=0;L<2;L++){ c.fillStyle=mixHex(JN_SKY[f<0.5?i0:i1][0],'#5a3270',0.16+L*0.14+0.25*near*near); c.beginPath(); c.moveTo(0,V.y+30); for(let x=0;x<=vw+12;x+=12){ const q=x+hx*(0.03+L*0.03); c.lineTo(x,V.y-(26-L*10)-Math.sin(q*0.011+L*2)*13-Math.sin(q*0.027)*6); } c.lineTo(vw+12,V.y+30); c.fill(); }
    // 땅: 다섯 월드가 차례로 지평선까지 깔린다. 먼 월드부터 칠하고 가까운 월드가 그 앞을 덮는다
    const yAt=x=>V.y+(V.hy-V.y)*jnS(x-hx), H1=h/k+10;
    for(let q=4;q>=0;q--){ const e=q<4?X(q*5+5)-JN_GAP/2:1e7; if(e<hx-JNP.K*0.6) continue; const G1=ARTW[q+1].ground, y=q<4?yAt(e):V.y, s=q<4?jnS(e-hx):0.02, dim=0.5*(1-Math.min(1,s*2.2)); if(y>H1+40) continue; const edge=()=>{ c.moveTo(-10,y+s*8); for(let x=-10;x<=vw+20;x+=14) c.lineTo(x,y+Math.sin(x*0.018/Math.max(0.25,s)+q*2)*9*s); };
      const gg=c.createLinearGradient(0,y,0,H1); gg.addColorStop(0,mixHex(G1.body[0],JN_SKY[q][1],dim)); gg.addColorStop(0.5,G1.body[0]); gg.addColorStop(1,G1.body[1]); c.fillStyle=gg; c.beginPath(); edge(); c.lineTo(vw+20,H1); c.lineTo(-10,H1); c.closePath(); c.fill(); c.strokeStyle=mixHex(G1.rim,JN_SKY[q][1],dim*0.6); c.lineWidth=Math.max(1.5,15*s); c.beginPath(); edge(); c.stroke(); }
    if(near>0.3){ c.fillStyle='rgba(50,14,70,'+0.26*near*near+')'; c.fillRect(-10,V.y,vw+30,H1); }
    // 땅의 무늬: 같은 원근으로 깔린 알갱이
    for(let i=Math.floor((hx-300)/38);i*38<hx+1500;i++) for(let n=0;n<3;n++){ const q=hsh(i*1.7+n*9.1), p1=jnAt(i*38+n*12,hx,V), s=p1.s, x=p1.x+(q<0.5?-1:1)*(80+hsh(i*3.1+n)*620)*s; if(x<-20||x>vw+20) continue; c.fillStyle=q*7%1<0.5?'rgba(255,255,255,.3)':'rgba(40,16,60,.16)'; c.beginPath(); c.ellipse(x,p1.y,11*s,3.6*s,0,0,TAU); c.fill(); }
    // 길: 멀수록 좁아진다. 지나온 길은 금빛
    const x0=hx-JNP.K*0.6, x1=X(24)+JNP.far, band=(a,b,wd,col)=>{ if(b<=a) return; const L=[], R=[]; for(let i=0;i<=60;i++){ const u=i/60, x=a+(b-a)*Math.pow(u,2.1), p1=jnAt(x,hx,V); L.push([p1.x-wd*p1.s,p1.y]); R.push([p1.x+wd*p1.s,p1.y]); } c.fillStyle=col; c.beginPath(); for(const p1 of L) c.lineTo(p1[0],p1[1]); for(const p1 of R.reverse()) c.lineTo(p1[0],p1[1]); c.closePath(); c.fill(); };
    band(x0,x1,43,'rgba(60,24,70,.28)'); band(x0,x1,38,'#fff4dc'); band(x0,hx,24,'#ffcf52');
    for(let x=Math.ceil(x0/52)*52;x<Math.min(x1,hx+2600);x+=52){ if(x<hx+30) continue; const p1=jnAt(x,hx,V), p2=jnAt(x+20,hx,V); c.fillStyle='rgba(190,140,90,.55)'; c.beginPath(); c.moveTo(p1.x-4*p1.s,p1.y); c.lineTo(p1.x+4*p1.s,p1.y); c.lineTo(p2.x+4*p2.s,p2.y); c.lineTo(p2.x-4*p2.s,p2.y); c.fill(); }
    // 큰 초의 성: 길의 끝. 지금 거리만큼 작고 흐리다
    const cy=V.y+(V.hy-V.y)*cq, C={s:0.1+0.86*cq,haze:clamp(0.6-1.5*cq,0,1)}; c.fillStyle='rgba(50,20,70,.2)'; c.beginPath(); c.ellipse(V.x,cy,250*C.s,20*C.s,0,0,TAU); c.fill(); farCandle(V.x,cy+3,C.s*(1+0.012*Math.sin(T*2)),{haze:C.haze,sky:JN_SKY[f<0.5?i0:i1][1],b:0.25*near});
    for(let i=0;i<8+20*near;i++){ const q=(T*(0.1+0.05*(i%4))+i*0.317)%1, x=V.x+Math.sin(i*4.1+q*5)*(60+240*C.s)*q, y=cy-390*C.s-q*110+Math.sin(i)*12; c.fillStyle='rgba(255,'+(150+(i%3)*35)+',90,'+Math.sin(q*Math.PI)*(0.35+0.5*near)+')'; c.beginPath(); c.arc(x,y,(1+(i%3))*(0.5+C.s),0,TAU); c.fill(); }
    // 길가 풍경, 판 표시, 보스: 먼 것부터 그린다. 너무 멀면 그리지 않고, 성 앞을 가리는 자리에서는 작아져 사라진다
    const O=[], cw=130*C.s+26; for(let i=0;i<36;i++){ const x=(i+0.5)*JN_GAP*0.7, d=x-hx, bs=(Math.round((x/JN_GAP-4)/5)*5+4)*JN_GAP; if(x>X(24)-60||d<-JNP.K*0.5||d>1500||i%2&&Math.abs(x-bs)<JN_GAP*1.5) continue; O.push([x,0,i]); } for(let i=0;i<25;i++) if(X(i)-hx>-JNP.K*0.5) O.push([X(i),1,i]); O.sort((a,b)=>b[0]-a[0]);
    const wt=WM.t; WM.t=T; for(const [x,kind,i] of O){ const p1=jnAt(x,hx,V), s=p1.s; if(!kind){ const side=i%2?1:-1, px=p1.x+(side>0?250:-185)*(1+0.14*(i%3))*s, seen=clamp((s-0.27)/0.1,0,1)*(px-V.x>-cw-60*s&&px-V.x<cw+60*s?clamp((p1.y-cy-70*s)/14,0,1):1); if(seen>0.02) wmLandmark(clamp(Math.floor((x+JN_GAP/2)/(JN_GAP*5)),0,4)+1,px,p1.y,s*1.25*seen,i); continue; }
      const boss=i%5===4, q=Math.floor(i/5)+1, past=i<=JN.a||(i===JN.b&&go>=1), R=(boss?27:20)*s*(i===JN.b&&go>=1?1.2:1); if(s<0.16) continue; c.fillStyle='rgba(60,24,70,.3)'; c.beginPath(); c.ellipse(p1.x,p1.y+R*0.24,R*1.12,R*0.62,0,0,TAU); c.fill(); c.fillStyle=past?'#ffcf52':'#fff'; c.strokeStyle=M_INK; c.lineWidth=3.4*s; c.beginPath(); c.ellipse(p1.x,p1.y,R,R*0.58,0,0,TAU); c.fill(); c.stroke(); if(s>0.3){ c.save(); c.translate(p1.x,p1.y); c.scale(1,0.62); if(past){ c.fillStyle='#fff'; star5(c,0,0,R*0.62,R*0.27); c.fill(); } else { c.fillStyle='#7a5a6e'; c.font='900 '+(boss?26:18)*s+'px system-ui'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(boss?'!':q+'-'+(i%5+1),0,1); } c.restore(); }
      if(boss&&i<24&&s>0.27){ const W0=W; W=1e6; wmBoss(q,p1.x+112*s,p1.y-2*s,1.15*s,!!(stBits('b'+q)&1)); W=W0; } } WM.t=wt;
    // 주인공: 보드를 타고 간다. 닿으면 폴짝
    const id=COMPS[PROG.sel]?PROG.sel:'wakppu', jump=go>0&&go<1?Math.abs(Math.sin(go*Math.PI*3))*26:0, tail=t>2.55?Math.abs(Math.sin((t-2.55)*8))*20:0, me=jnAt(hx,hx,V), y=me.y-32-jump-tail, sl=go>0&&go<1?-0.12:0;
    c.fillStyle='rgba(60,24,70,.3)'; c.beginPath(); c.ellipse(me.x,me.y,26-jump*0.3,7,0,0,TAU); c.fill();
    if(go>0&&go<1) for(let i=0;i<5;i++){ const q=(T*4+i*0.2)%1; c.strokeStyle='rgba(255,255,255,'+0.9*(1-q)+')'; c.lineWidth=4; c.beginPath(); c.moveTo(me.x-40-q*50,y-8+i*11+q*10); c.lineTo(me.x-72-q*60,y-4+i*11+q*16); c.stroke(); }
    if(go>0&&go<1){ c.save(); c.translate(me.x,y); c.rotate(sl); c.translate(0,24); drawBoard(26,SKATE_COL[id]||'#ff86a4',T*20,1); c.restore(); } drawHero(id,me.x,y-3,29,{face:near>0.85?'proud':'happy',rot:sl,shadow:false,yaw:0.5*clamp((t-0.2)/0.3,0,1)*clamp((3.3-t)/0.35,0,1)}); c.restore();
    // 글자는 성 앞에 닿았을 때 한 번만. 얼마나 남았는지는 성의 크기와 하늘빛으로 느끼게 한다
    if(JN.b===24){ const tx=tr('jnLast'), a=clamp((t-0.2)/0.3,0,1)*clamp((JN_LEN-t)/0.25,0,1); c.globalAlpha=a; c.font='900 '+Math.round(23*Math.min(k,w/520))+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; c.lineWidth=8*k; c.strokeStyle='rgba(74,32,84,.92)'; c.strokeText(tx,w/2,h*0.92); c.fillStyle='#ffd23f'; c.fillText(tx,w/2,h*0.92); c.globalAlpha=1; }
    const wipe=t<0.28?1-t/0.28:t>JN_LEN-0.25?1-(JN_LEN-t)/0.25:0; if(wipe>0){ c.fillStyle='rgba(255,250,240,'+wipe+')'; c.fillRect(0,0,w,h); }
  } finally{ ctx=keep; T=T0; } }
// '다음'을 누르면 여정을 지나 다음 판으로. 처음 판(1-1)에서 나올 때부터 보인다
{ const nx=document.getElementById('bNext'), old=nx.onclick; nx.onclick=function(){ const n=LV&&nextOf(LV.id); if(!LV||LV.id==='b5'||!n||!unlocked(n)) return old.apply(this,arguments); const me=this, ar=arguments; journey(LV.id,n,()=>old.apply(me,ar)); }; }

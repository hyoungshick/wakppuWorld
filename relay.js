// ════════ 친구 샘과 이어달리기: 왜 다른 친구로 바뀌는지 보이게 한다 ════════
// 예전에는 5-4에서 갑자기 몸이 다른 친구로 바뀌었다. 앞에서 한 번도 나온 적이 없고, 샘도 보통 샘과 똑같아 보여 이유를 알 수 없었다.
//  1. 친구 샘에는 그 친구가 샘 위에 앉아 손을 흔든다. 샘물과 빛기둥도 그 친구 빛깔이고, 다가가면 '내가 할게!' 하고 부른다
//  2. 샘에 닿으면 달리던 친구가 튀어나와 샘에 앉고 새 친구가 달려 나간다. 큰 카드에 두 얼굴과 새 친구의 힘이 뜨고, 그동안 시간이 느려진다
//  3. 2-3, 3-3, 4-3, 5-3에서 새로 사귄 친구와 한 번씩 이어달리기를 해 본다. 달린 뒤에는 내 친구 샘에서 되돌아온다. 5-4는 그 모두를 잇는 마지막 이어달리기다
'use strict';
Object.assign(I18N.ko,{rlMine:'내가 할게!',rlBack:'고마워, 이제 나야!',rlGo:n=>n+(((n.charCodeAt(n.length-1)-0xAC00)%28)?'이랑':'랑')+' 바통 터치!'});
Object.assign(I18N.en,{rlMine:'My turn!',rlBack:'Thanks, my turn again!',rlGo:n=>'Tag! Go, '+n+'!'});
const RELAY={card:null,img:{},sit:[],home:'wakppu'}, RELAY_AT={s23:'sparkle',s33:'torr',s43:'chewy',s53:'rainbow'};
function relayImg(id){ let m=RELAY.img[id]; if(!m){ m=RELAY.img[id]=new Image(); let s=compSVG(COMPS[id],false,128); if(!/xmlns=/.test(s)) s=s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'); m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s); } return m; }
function relayFace(id,x,y,s,rot,sq){ const m=relayImg(id); if(!m.complete||!m.naturalWidth) return; ctx.save(); ctx.translate(x,y); ctx.rotate(rot||0); ctx.scale(1+(sq||0),1-(sq||0)); ctx.drawImage(m,-s/2,-s/2,s,s); ctx.restore(); }
// 이어달리기 자리: 이미 있는 보통 샘 가운데 앞쪽 하나를 친구 샘으로, 한참 뒤의 하나를 내 친구 샘으로 바꾼다
function relayPlace(id){ RELAY.sit.length=0; RELAY.card=null; RELAY.home=COMPID; if(!LV||LV.boss||LV.bonus) return;
  if(id==='s54'){ const L=springs.filter(s=>s.comp).sort((a,b)=>a.x-b.x), z=L[L.length-1]; if(z){ z.comp=RELAY.home; z.home=true; } return; }
  const c=RELAY_AT[id]; if(!c||c===COMPID||!(PROG.comps.includes(c)||UNLOCK_ALL)) return; const L=springs.filter(s=>!s.rescue&&!s.comp&&s.y===undefined).sort((a,b)=>a.x-b.x), x0=LV.start||0, x1=LV.exit||LEN, a=L.find(s=>s.x>x0+(x1-x0)*0.3); if(!a) return;
  a.comp=c; const b=L.find(s=>s.x>a.x+3200); if(b){ b.comp=RELAY.home; b.home=true; } }
startLevel=(function(_s){ return function(id){ const r=_s.apply(this,arguments); try{ relayPlace(id); }catch(e){ console.warn('relay',e); } return r; }; })(startLevel);
setComp=(function(_s){ return function(id,fx){ const was=COMPID, r=_s.apply(this,arguments); if(fx&&was!==COMPID&&!titleOn&&LV&&!stage.cleared&&!MECH.captured){ const f=focus(), sp=springs.filter(s=>s.comp===COMPID&&Math.abs(s.x-f.x)<160)[0];
    RELAY.card={from:was,to:COMPID,t:0,home:!!(sp&&sp.home)}; if(!LV.boss) slowT=Math.max(slowT,0.55); for(let i=RELAY.sit.length-1;i>=0;i--) if(RELAY.sit[i].s===sp) RELAY.sit.splice(i,1); if(sp) RELAY.sit.push({s:sp,id:was,t:0,x0:f.x,y0:f.y});
    if(typeof hintOnce==='function'&&AC){ const q=AC.currentTime; [0,4,7,12].forEach((n,i)=>bell(n+4,q+i*0.07,0.12)); } }
  return r; }; })(setComp);
stepMech=(function(_s){ return function(dt){ _s(dt); const C=RELAY.card; if(C&&(C.t+=dt)>SHOW_LEN) RELAY.card=null; for(const q of RELAY.sit) q.t+=dt;
  if(titleOn||stage.cleared||state!=='shell') return; for(const s of springs) if(s.comp&&s.comp!==COMPID&&!s.called&&s.x-ball.x>120&&s.x-ball.x<760){ s.called=true; sndAt(s.x,()=>{ const o=SKIN; SKIN=COMPS[s.comp]; say('hey',true); SKIN=o; }); } }; })(stepMech);
drawSpring=(function(_d){ return function(s){ if(!s.comp||titleOn) return _d(s); const y=springY(s), c=COMPS[s.comp], gone=s.comp===COMPID, p=0.5+0.5*Math.sin(T*3+s.x); ctx.save();
  if(!gone){ const g=ctx.createLinearGradient(0,y-330,0,y); g.addColorStop(0,c.ring+'00'); g.addColorStop(1,c.ring+(p>0.5?'88':'70')); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(s.x-36,y); ctx.lineTo(s.x-66,y-330); ctx.lineTo(s.x+66,y-330); ctx.lineTo(s.x+36,y); ctx.fill(); }
  ctx.restore(); _d(s); ctx.save(); const sit=RELAY.sit.find(q=>q.s===s), f=focus(), near=clamp(1-Math.abs(f.x-s.x)/900,0,1);
  if(!gone){ const hop=Math.abs(Math.sin(T*(3+3*near)))*(10+22*near); ctx.fillStyle='rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(s.x,y-96-hop,50,0,TAU); ctx.fill(); ctx.strokeStyle=c.ring; ctx.lineWidth=5; ctx.stroke(); relayFace(s.comp,s.x,y-96-hop,84,Math.sin(T*5)*0.12*(0.4+near),hop<5?0.07:0);
    // 돌아가는 화살표 둘: 바꿔 준다는 뜻
    ctx.strokeStyle=c.ring; ctx.lineWidth=6; ctx.lineCap='round'; for(const k of [0,Math.PI]){ const a=T*1.6+k; ctx.beginPath(); ctx.arc(s.x,y-96-hop,64,a,a+1.9); ctx.stroke(); const ex=s.x+Math.cos(a+1.9)*64, ey=y-96-hop+Math.sin(a+1.9)*64, q=a+1.9+Math.PI/2; ctx.fillStyle=c.ring; ctx.beginPath(); ctx.moveTo(ex+Math.cos(q)*15,ey+Math.sin(q)*15); ctx.lineTo(ex+Math.cos(q+2.2)*12,ey+Math.sin(q+2.2)*12); ctx.lineTo(ex+Math.cos(q-2.2)*12,ey+Math.sin(q-2.2)*12); ctx.fill(); }
    const a=clamp((900-Math.abs(f.x-s.x))/250,0,1)*(f.x<s.x+40?1:0); if(a>0){ const k=Math.max(1,0.8/(S*cam.z)), txt=tr(s.home?'rlBack':'rlMine'); ctx.globalAlpha=a; ctx.font='900 '+(20*k|0)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; const tw=ctx.measureText(txt).width+28*k, ty=y-190-hop*0.4-14*k; ctx.fillStyle='#fffdf8'; ctx.strokeStyle=c.ring; ctx.lineWidth=4; ctx.beginPath(); ctx.roundRect(s.x-tw/2,ty-18*k,tw,36*k,18*k); ctx.fill(); ctx.stroke(); ctx.fillStyle='#5d4a40'; ctx.fillText(txt,s.x,ty+1); } }
  else if(sit){ const u=clamp(sit.t/0.6,0,1), tx=s.x-74, ty=y-34, x=lerp(sit.x0,tx,u), yy=lerp(sit.y0,ty,u)-Math.sin(u*Math.PI)*120, hop=u>=1?Math.abs(Math.sin(sit.t*5))*12*Math.max(0.25,1-sit.t/5):0; relayFace(sit.id,x,yy-hop,66,u<1?u*TAU:Math.sin(sit.t*6)*0.12,0); }
  ctx.restore(); }; })(drawSpring);
// 카드: 두 얼굴이 손뼉을 치듯 엇갈리고, 새 친구의 이름과 힘이 한 줄로 뜬다
drawMechScreen=(function(_d){ return function(){ _d.apply(this,arguments); const C=RELAY.card; if(!C||titleOn) return; const t=C.t, u=clamp(Math.min(W,H)/420,0.8,1.5), a=clamp(Math.min(t/0.12,(SHOW_LEN-t)/0.35),0,1), c=COMPS[C.to], e=1-Math.pow(1-clamp(t/0.35,0,1),3), y=H*0.3;
  ctx.save(); ctx.setTransform(DPR,0,0,DPR,0,0); ctx.globalAlpha=a; const sw=C.home?0:128*u, bw=Math.min(W*0.8,(C.home?360:500)*u), bh=92*u, x=W/2; ctx.fillStyle='rgba(255,253,246,.96)'; ctx.strokeStyle=c.ring; ctx.lineWidth=5*u; ctx.beginPath(); ctx.roundRect(x-bw/2,y-bh/2,bw,bh,26*u); ctx.fill(); ctx.stroke();
  const fx=x-bw/2+58*u, clap=t<0.35?0:Math.sin(clamp((t-0.35)/0.18,0,1)*Math.PI)*8*u; ctx.globalAlpha=a*(1-0.65*e); relayFace(C.from,fx-(1-e)*4*u-30*u*e,y+6*u,54*u*(1-0.2*e),-0.2,0); ctx.globalAlpha=a; relayFace(C.to,lerp(x+bw/2,fx+6*u,e)+clap,y,86*u,(1-e)*TAU,0);
  const tx=x-bw/2+112*u, mw=bw-126*u-sw-(sw?10*u:0), name=nm(C.home?{en:'',ko:''}:c.name), T1=C.home?tr('rlBack'):tr('rlGo',nm(c.name)); ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.font='900 '+(21*u|0)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.fillStyle='#5d4a40'; ctx.fillText(T1,tx,y-16*u,mw); ctx.font='700 '+(14.5*u|0)+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.fillStyle='#8a7466'; ctx.fillText(nm(SHOWTXT[C.to][0]),tx,y+16*u,mw); if(sw){ ctx.save(); ctx.translate(x+bw/2-sw-10*u,y-36*u); ctx.scale(sw/160,sw/160); showScene(ctx,C.to,0,t); ctx.restore(); } ctx.restore(); }; })(drawMechScreen);

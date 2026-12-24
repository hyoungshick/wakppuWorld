// ════════ 메시지 창 한 벌로 맞추기 ════════
// 이야기 자막, 처음 보는 것 알림, 아래 알림, 목표 카드, 새 친구 카드, 플레이 기록이 저마다 다른 모양이던 것을
// 같은 바탕색, 테두리, 그림자, 둥글기, 글자 크기 단계로 맞춘다. 나타날 때와 사라질 때 같은 움직임을 쓴다.
// 자리: 위 가운데 = 이야기 자막, 오른쪽 위 = 처음 보는 것, 왼쪽 위 = 목표, 아래 가운데 = 짧은 알림, 공 위 = 동료 말풍선
{ const css=document.createElement('style'); css.textContent=`
:root{--mw-bg:#fffaf2;--mw-ink:#5d4a40;--mw-sub:#8a7a6a;--mw-line:rgba(93,74,64,.16);--mw-shadow:0 3px 0 rgba(93,74,64,.10),0 10px 24px rgba(60,40,50,.14);--mw-r:16px;--mw-gold:#ffbe5c;--mw-red:#f07a66}
/* 이야기 자막: 나타날 때 위에서 살짝 내려오고, 줄이 바뀔 때마다 다시 */
#cap{background:var(--mw-bg);color:var(--mw-ink);border:2px solid var(--mw-line);box-shadow:var(--mw-shadow);border-radius:var(--mw-r);font-weight:700;font-size:14px;line-height:1.45;padding:9px 18px 9px 40px;transition:opacity .25s,transform .25s;transform:translate(-50%,-6px)}
#cap.on{transform:translate(-50%,0)}
#cap.pop{animation:mwPop .28s ease-out}
@keyframes mwPop{0%{transform:translate(-50%,-6px) scale(.97)}100%{transform:translate(-50%,0) scale(1)}}
/* 아래 알림 */
#note{background:var(--mw-bg);color:var(--mw-ink);border:2px solid var(--mw-line);box-shadow:var(--mw-shadow);border-radius:999px;font-weight:700;font-size:13px;padding:7px 16px;bottom:calc(14px + env(safe-area-inset-bottom))}
/* 목표 카드 */
#goalcard{border:2px solid var(--mw-line)!important;box-shadow:var(--mw-shadow)!important;border-radius:var(--mw-r)!important;background:var(--mw-bg)!important}
/* 처음 보는 것: 오른쪽 위, 게임을 멈추지 않는다 */
#intro{position:fixed;right:calc(10px + env(safe-area-inset-right));top:calc(98px + env(safe-area-inset-top));z-index:24;max-width:min(230px,34vw);display:flex;gap:7px;align-items:center;padding:5px 10px 7px 5px;background:var(--mw-bg);border:2px solid var(--mw-line);border-left:4px solid var(--mw-gold);border-radius:999px 14px 14px 999px;box-shadow:var(--mw-shadow);color:var(--mw-ink);font:600 11.5px/1.3 system-ui,-apple-system,'Apple SD Gothic Neo',sans-serif;word-break:keep-all;cursor:pointer;overflow:hidden;
  opacity:0;transform:translateX(18px);transition:opacity .2s ease-out,transform .2s cubic-bezier(.2,1.3,.4,1)}
#intro.in{opacity:1;transform:none}
#intro[hidden]{display:none}
#intro.mon{border-left-color:var(--mw-red)}
#intro .thumb{flex:0 0 auto;width:38px;height:38px;border-radius:50%;overflow:hidden;border:2px solid var(--mw-gold);background:#fff}
#intro.mon .thumb{border-color:var(--mw-red)}
#intro .thumb canvas{width:100%;height:100%;display:block}
#intro .tag{display:none}
#intro b{display:block;font:900 13.5px/1.15 'Black Han Sans',system-ui,sans-serif;color:var(--mw-ink)}
#intro.mon b::before{content:'NEW ';font:900 9px/1 system-ui,sans-serif;color:#fff;background:var(--mw-red);border-radius:4px;padding:1px 3px;margin-right:4px;vertical-align:2px}
#intro .tx{display:block;color:var(--mw-sub)}
#intro .bar{position:absolute;left:0;right:0;bottom:0;height:2px;background:var(--mw-gold);opacity:.7;transform-origin:left;transform:scaleX(1)}
#intro.mon .bar{background:var(--mw-red)}
/* 새 친구 카드와 플레이 기록도 같은 바탕 */
#nfriend .box,#plog .box{background:var(--mw-bg);border:2px solid var(--mw-line);box-shadow:var(--mw-shadow);border-radius:20px;color:var(--mw-ink)}
`; document.head.appendChild(css); }
// 자막: 줄이 바뀔 때마다 살짝 튀어나오게
capNext=(function(_c){ return function(){ _c.apply(this,arguments); const on=capEl.style.opacity==='1'; capEl.classList.toggle('on',on); if(on){ capEl.classList.remove('pop'); void capEl.offsetWidth; capEl.classList.add('pop'); } }; })(capNext);
// 동료 말풍선: 다른 창과 같은 테두리와 그림자, 동료 색은 아래 띠로
drawBubble=function(){ const B=SK.bub; if(!B||titleOn) return; const f=focus(), p=w2s(f.x,f.y-(state==='shell'?ball.r:f.r||34)*(COMPID==='torr'?1.1:COMPID==='sparkle'?1.95:1.65)-18), a=Math.min(1,B.t*5,(B.max-B.t)*8);
  ctx.save(); ctx.globalAlpha=a; ctx.font='800 14px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; const w=ctx.measureText(B.text).width+26, h=30, at=textSpot(clamp(p[0],w/2+8,W-w/2-8),clamp(p[1]-h/2-(1-a)*10,60+h/2,H-h/2-8),w,h+10), x=at[0]-w/2, y=at[1]-h/2, tx=clamp(p[0],x+16,x+w-16);
  ctx.fillStyle='rgba(60,40,50,.14)'; ctx.beginPath(); ctx.roundRect(x,y+4,w,h,15); ctx.fill();
  ctx.fillStyle='#fffaf2'; ctx.beginPath(); ctx.roundRect(x,y,w,h,15); ctx.fill(); ctx.strokeStyle='rgba(93,74,64,.2)'; ctx.lineWidth=2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(x,y,w,h,15); ctx.clip(); ctx.fillStyle=SKIN.ring||'#6fc6ab'; ctx.fillRect(x,y+h-4,w,4); ctx.restore();
  ctx.beginPath(); ctx.moveTo(tx-7,y+h-1); ctx.lineTo(tx,y+h+8); ctx.lineTo(tx+7,y+h-1); ctx.closePath(); ctx.fillStyle=SKIN.ring||'#6fc6ab'; ctx.fill();
  ctx.fillStyle='#5d4a40'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(B.text,x+13,y+h/2-1); ctx.restore(); };

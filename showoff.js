// ════════ 친구의 재주를 보여 준다: 글로 읽지 않고 작은 장면을 보고 안다 ════════
// 소개하는 것은 어디서나 쓰는 재주 하나뿐이다. 고향 월드에서만 나는 힘(kin.js)은 화면 어디에도 미리 알리지 않는다: 써 보고 스스로 찾아내는 재미.
// 같은 장면을 세 곳에서 쓴다: 지도에서 친구를 고를 때, 새 친구를 사귈 때, 달리다가 친구와 교대할 때.
// 게임 안에서는 고향의 힘이 처음 나는 순간 친구가 직접 말한다. 방금 일어난 일이 왜 일어났는지 그 자리에서 안다.
'use strict';
const SHOW_LEN=2.8, SHOWTXT={
  wakppu:[L2('Cracks heal if you hold out','금이 가도 버티면 저절로 아물어')],
  sparkle:[L2('Jumps once more in the air','공중에서 한 번 더 뛰어')],
  torr:[L2('Slams down from the air','공중에서 쿵! 내리찍어')],
  chewy:[L2('Sticks to walls and climbs','벽에 찰싹 붙어 타고 올라')],
  rainbow:[L2('Hold to float, let go to dive','누르면 둥실, 떼면 쑥 내려가')] };
const KINSAY={ wakppu:L2('The next one cracks too!','옆에까지 와르르!'), sparkle:L2("Can't stick to me!",'난 안 달라붙지롱!'), torr:L2('...Out of the way.','...비켜.'), chewy:L2('I love it up here!','고, 공중에선 내가 최고야!'), rainbow:L2('Everyone\'s dozing off...','다들 잠들었네...') };
for(const id of COMP_ORDER) relayImg(id);   // 얼굴 그림을 미리 읽어 둔다: 처음 열 때 빈 장면이 보이지 않게

// ───── 장면 그리기: 160 x 90 칸 안에서. g는 어떤 캔버스든 된다
function showFace(g,id,x,y,s,rot,sq){ const m=relayImg(id); if(!m.complete||!m.naturalWidth) return; g.save(); g.translate(x,y); g.rotate(rot||0); g.scale(1+(sq||0),1-(sq||0)); g.drawImage(m,-s/2,-s/2,s,s); g.restore(); }
function showScene(g,id,t){ const c=COMPS[id], G0=74, u=clamp(t/SHOW_LEN,0,1), seg=(a,b)=>clamp((u-a)/(b-a),0,1), hump=v=>Math.sin(clamp(v,0,1)*Math.PI);
  const box=(x,y,w,h,col,r)=>{ g.fillStyle=col; g.beginPath(); g.roundRect(x,y,w,h,r==null?5:r); g.fill(); }, line=(col,w,...p)=>{ g.strokeStyle=col; g.lineWidth=w; g.beginPath(); for(let i=0;i<p.length;i+=2) i?g.lineTo(p[i],p[i+1]):g.moveTo(p[i],p[i+1]); g.stroke(); };
  const shards=(x,y,k,col)=>{ if(k<=0||k>=1) return; g.fillStyle=col; for(let i=0;i<9;i++){ const a=i*0.7-2.9, d=k*(20+(i%3)*9), px=x+Math.cos(a)*d, py=y+Math.sin(a)*d+k*k*22; g.save(); g.globalAlpha*=1-k; g.translate(px,py); g.rotate(a+k*6); g.fillRect(-3.5,-3,7,6); g.restore(); } };
  const wax=(x,h,col)=>{ box(x-10,G0-h,20,h,col||'#f3dcb4'); box(x-7,G0-h+3,4,h*0.45,'rgba(255,255,255,.6)',2); };
  g.save(); g.lineCap='round'; g.lineJoin='round'; g.beginPath(); g.roundRect(0,0,160,90,14); g.clip();
  const sky=g.createLinearGradient(0,0,0,90); sky.addColorStop(0,'#fffaf2'); sky.addColorStop(1,c.g[0]); g.fillStyle=sky; g.fillRect(0,0,160,90); g.fillStyle=c.ring; g.globalAlpha=0.45; g.fillRect(0,G0,160,16); g.globalAlpha=1; line('rgba(255,255,255,.9)',2,0,G0,160,G0);
  if(id==='wakppu'){ const heal=seg(0.42,0.72); showFace(g,id,80,G0-20,46+hump(seg(0.72,0.85))*6,Math.sin(t*3)*0.04); g.strokeStyle='#fffdf6'; g.lineWidth=3; g.beginPath(); g.arc(80,G0-20,27,0,TAU); g.stroke(); g.globalAlpha=1-heal; if(u>0.12){ line('#a0502c',3.4,64,32,72,44,66,54); line('#a0502c',3.4,72,44,82,41); } g.globalAlpha=1; if(heal>0&&heal<1){ g.strokeStyle='rgba(255,190,80,.95)'; g.lineWidth=3; g.beginPath(); g.arc(80,G0-20,33,-Math.PI/2,-Math.PI/2+TAU*heal); g.stroke(); } if(u>0.72) for(let i=0;i<4;i++){ g.fillStyle='#ffc94a'; star5(g,80+Math.cos(i*1.6+t)*38,G0-26+Math.sin(i*1.6+t)*24,5,2); g.fill(); } }
  else if(id==='sparkle'){ const a=seg(0.05,0.45), b=seg(0.4,0.9), x=12+u*136, y=u<0.4?G0-15-hump(a*0.62)*32:G0-15-lerp(29,0,b*b)-hump(b)*34; g.setLineDash([3,5]); g.strokeStyle='rgba(200,150,40,.55)'; g.lineWidth=2; g.beginPath(); g.arc(46,G0-6,34,-2.7,-0.9); g.stroke(); g.setLineDash([]); if(b>0&&b<0.5){ g.strokeStyle='rgba(255,200,60,'+(1-b*2)+')'; g.lineWidth=4; g.beginPath(); g.ellipse(66,G0-38,10+b*40,4+b*12,0,0,TAU); g.stroke(); } showFace(g,id,x,y,34,b>0?b*TAU:0); if(b>0) for(let i=0;i<4;i++){ g.fillStyle='rgba(255,205,70,'+(1-b)+')'; star5(g,x-10-i*8,y+6+i*3,4,1.6); g.fill(); } }
  else if(id==='torr'){ const up=seg(0,0.38), dn=seg(0.46,0.56), hit=seg(0.56,0.9), y=lerp(G0-15-Math.sin(up*Math.PI/2)*44,G0-17,dn*dn); if(!hit) wax(80,16,'#f3dcb4'); shards(80,G0-10,hit,'#e8c48a'); if(dn>0&&dn<1) for(const s of [-12,0,12]) line('rgba(90,130,200,.7)',3,80+s,y-22,80+s,y-36); if(hit>0&&hit<1){ g.strokeStyle='rgba(90,130,200,'+(1-hit)+')'; g.lineWidth=5; g.beginPath(); g.ellipse(80,G0,18+hit*56,5+hit*7,0,0,TAU); g.stroke(); } showFace(g,id,80,y+(hit>0&&hit<0.3?Math.sin(t*60)*1.5:0),42,0,hit>0&&hit<0.25?0.22:0); }
  else if(id==='chewy'){ box(92,14,68,G0-14,'#d9c4f2',6); box(92,14,8,G0-14,'#8fdca8',4); const x0=seg(0,0.2), cl=seg(0.2,0.78), ov=seg(0.78,1), n=cl*4, hop=hump(n%1); let x=lerp(20,78,x0)-hop*9*(cl<1&&cl>0?1:0), y=lerp(G0-17,8,cl); if(ov>0){ x=lerp(78,122,ov); y=lerp(8,0,0)-hump(ov)*4-2; } for(let i=0;i<Math.floor(n)&&i<4;i++) box(90,G0-22-i*16,5,9,'rgba(234,139,176,.8)',2); showFace(g,id,x,y+2,34,cl>0&&cl<1?-0.35:0,cl>0&&cl<1?-0.1*(1-hop):0); }
  else { const sw=seg(0.3,0.42), k=seg(0.38,0.75), fly=seg(0.68,1), x=lerp(70,120,fly), y=G0-17-hump(fly*0.9)*34, C=['#ff6f91','#ffb347','#ffe066','#6fd69a','#6db3ff','#b48bff'];   // 톡: 꼬리가 한 바퀴 돌아 둘레의 몬스터를 치고, 이어 달리다 뛰면 난다
    const foe=q=>{ g.fillStyle='#ff9d8a'; g.strokeStyle='#7a4a52'; g.lineWidth=2; g.beginPath(); g.roundRect(q-8,G0-20,16,20,5); g.fill(); g.stroke(); g.fillStyle='#4a2a34'; for(const e of [-3,3]){ g.beginPath(); g.arc(q+e,G0-12,1.5,0,TAU); g.fill(); } };
    for(const q of [36,106]) if(k<=0) foe(q); else shards(q,G0-10,k,'#ff9d8a'); if(sw>0&&sw<1||fly>0.1&&fly<0.8) C.forEach((c,i)=>{ g.strokeStyle=c; g.lineWidth=2.6; g.globalAlpha=0.9; g.beginPath(); const a=(fly>0?fly*14:sw*TAU)+1; g.arc(x,y,32-i*2.4,a-3,a); g.stroke(); }); g.globalAlpha=1; showFace(g,id,x,y,36,0);
    g.save(); g.translate(142,30); const dn=u>0.24&&u<0.32||u>0.72&&u<0.78; g.translate(0,dn?5:0); g.fillStyle='#fffaf0'; g.strokeStyle='#7a5a72'; g.lineWidth=2.2; if(dn){ g.strokeStyle='#a888e6'; g.beginPath(); g.arc(0,-8,9,0,TAU); g.stroke(); g.strokeStyle='#7a5a72'; } g.beginPath(); g.roundRect(-3.5,-9,7,18,3.5); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-8,3,16,11,5); g.fill(); g.stroke(); g.restore(); }
  g.restore(); }
// 살아 있는 캔버스: 화면에 붙어 있는 동안만 그린다. 장면이 바뀔 때 아래 두 줄 가운데 지금 것이 또렷해진다
function showHTML(id,w){ return '<canvas class="sho" data-c="'+id+'" width="320" height="180" style="width:'+w+'px" aria-hidden="true"></canvas>'; }
function showLines(id){ return '<div class="shl">'+nm(SHOWTXT[id][0])+'</div>'; }
function showAttach(root){ for(const c of root.querySelectorAll('canvas.sho')) c.__show={t0:performance.now()}; }
// 상태는 캔버스가 들고 있다: 화면에서 사라지면 함께 없어진다
render=(function(_r,live){ return function(){ const r=_r.apply(this,arguments); for(let i=0;i<live.length;i++){ const c=live[i], s=c.__show; if(!s||!c.getClientRects().length) continue; const t=(performance.now()-s.t0)/1000, g=c.getContext('2d'); g.setTransform(2,0,0,2,0,0); g.clearRect(0,0,160,90); showScene(g,c.dataset.c,t%SHOW_LEN); } return r; }; })(render,document.getElementsByClassName('sho'));
{ const st=document.createElement('style'); st.textContent=`
canvas.sho{display:block;flex:none;border-radius:14px;box-shadow:0 0 0 3px var(--c),0 4px 0 rgba(90,70,100,.12);aspect-ratio:16/9;height:auto}
.shl{margin-top:6px;font-weight:800;color:#5d4f66;text-align:left}
#map #mComps .cpc{max-width:min(480px,56vw)}#mComps .cpc .tx{padding-right:10px}#mComps .cst{font-size:9px!important;gap:2px 3px!important}#mComps .cst i{width:3px!important}
@media (max-width:640px){#map #mComps .cpc{max-width:100%}#mComps .cpc .tx{padding-right:4px}#mComps canvas.sho{width:104px!important}.shl{margin-top:3px}}
@media (max-width:640px) and (orientation:landscape){#mComps canvas.sho{width:80px!important}#mComps .cpc .ttl,#mComps .cst{display:none!important}#mComps .cpc .tx{font-size:11px;line-height:1.15}#mComps .cpc b{font-size:13px}.shl{margin-top:2px}}`; document.head.appendChild(st); }
// 지도: 고른 친구의 카드. 가운데 장면, 옆에 이름과 두 줄
renderMap=(function(_r){ return function(){ const r=_r.apply(this,arguments), box=document.querySelector('#mComps .cpc'), id=COMPS[PROG.sel]?PROG.sel:'wakppu', c=COMPS[id];
  if(box){ box.innerHTML=showHTML(id,142)+'<div class="tx"><b>'+compName(c)+'</b> <span class="ttl">'+nm(c.title)+'</span>'+showLines(id)+statHTML(id)+'</div>'; showAttach(box); }
  return r; }; })(renderMap);
// 새 친구: 긴 소개 글 대신 큰 장면
showNewFriend=(function(_s){ return function(id){ _s.apply(this,arguments); const ov=document.getElementById('nfriend'), pic=ov&&ov.querySelector('.pic'), dl=ov&&ov.querySelector('dl'); if(!pic||!dl) return; const d=document.createElement('div'); d.innerHTML=showHTML(id,224); d.style.cssText='flex:none;--c:'+COMPS[id].ring; pic.replaceWith(d); dl.outerHTML=showLines(id); showAttach(ov); }; })(window.showNewFriend); window.showNewFriend=showNewFriend;

// ───── 게임 안: 고향의 힘이 처음 나는 순간 친구가 말한다
const SAID={kin:false};
startLevel=(function(_s){ return function(){ SAID.kin=false; return _s.apply(this,arguments); }; })(startLevel);
function kinSay(){ if(SAID.kin||titleOn||!LV) return; SAID.kin=true; bubble(nm(KINSAY[COMPID]),2.2); say('hehe',true); }

// ════════ 쉬어 가는 풀밭과 판마다 하나뿐인 놀이, 반응하는 세상 ════════
//  1. 판마다 적과 함정이 없는 풀밭을 한 곳 찾아 그 판에만 있는 놀이를 하나 놓는다. 안 해도 되고, 길을 막지 않고, 다치지 않는다.
//     끝내면 구해 낸 친구들이 기뻐하고 껍질의 금이 하나 아문다.
//  2. 풀은 지나가면 눕고, 뒤이어 바람처럼 일어난다. 구해 낸 친구들은 길가 뒤에서 손을 흔든다.
// 새 놀이를 만들려면 TOYS에 한 항목을 더한다. 기본 규칙은 '가까이 지나가면 하나씩 켜진다'이다.
'use strict';
const TOY={on:null};
const TUNE=[2,3,5,4,4,3,2,2,3,4,5,4,3,5];   // 초롱이 노래의 첫머리
const toyNote=(k,i,v,dt,oct)=>{ if(AC) tuned(k,i,AC.currentTime+(dt||0),v,oct); };
const toyRow=(c,n,gap,f)=>Array.from({length:n},(_,i)=>Object.assign({x:c+(i-(n-1)/2)*gap,y:0,on:0,a:0,i},f?f(i):null));
const toyC=['#ff8fb0','#ffb45c','#ffe07a','#7fd6a4','#7cc4ff','#b79bff'];
// 그림 도우미
function tCirc(x,y,r,c){ ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); }
function tOval(x,y,a,b,c,r){ ctx.fillStyle=c; ctx.beginPath(); ctx.ellipse(x,y,a,b,r||0,0,TAU); ctx.fill(); }
function tBox(x,y,w,h,r,c){ ctx.fillStyle=c; ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill(); }
function tLine(c,w,...p){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(p[0],p[1]); if(p.length===6) ctx.quadraticCurveTo(p[2],p[3],p[4],p[5]); else ctx.lineTo(p[2],p[3]); ctx.stroke(); }
function tFace(x,y,s,happy,look){ cuteFace(x,y,s,happy?'happy':'sleep',look||0); }
const tLook=x=>clamp((focus().x-x)/260,-1,1);

const TOYS={
 // ── 1 왁스 언덕
 s11:{t:L2('Light the birthday candles','생일 초를 모두 켜 보자'),items:c=>toyRow(c,6,150),
  hit:(o,M)=>{ toyNote('fx_glock',TUNE[o.i],0.2); sparkle(o.x,o.gy-86,8); },
  draw:o=>{ tBox(-34,-34,68,36,8,'#ffd7e4'); tBox(-38,-42,76,16,8,'#fffaf4'); for(let i=0;i<4;i++) tBox(-34+i*18,-34,10,10+(i%2)*8,5,'#fffaf4'); tBox(-5,-74,10,34,3,toyC[o.i]); if(o.on){ const f=1+Math.sin(T*11+o.i)*0.13; glowAt(0,-84,46,46,'255,200,110',0.8*o.a); tOval(0,-85,6*f*o.a,12*f*o.a,'#ffb14a'); tOval(0,-82,3*o.a,6*o.a,'#fff6cf'); } else tLine('#7a5a4a',2,0,-74,0,-80); }},
 s12:{t:L2('Ring the bellflowers','종꽃을 지나가며 울려 보자'),items:c=>toyRow(c,8,125),again:1,
  hit:o=>{ toyNote('fx_glock',[0,1,2,3,4,5,7,8][o.i],0.22); o.sw=1; },
  draw:o=>{ o.sw=(o.sw||0)*0.96; const w=Math.sin(T*13)*0.4*o.sw+tLook(o.x)*0.1, h=64+o.i*7; tLine('#5fbf7c',5,0,0,-6,-h*0.6,w*20,-h); ctx.translate(w*20,-h); ctx.rotate(w); ctx.fillStyle=toyC[o.i%6]; ctx.beginPath(); ctx.moveTo(-6,0); ctx.bezierCurveTo(-22,10,-18,30,-26,38); ctx.quadraticCurveTo(-13,32,0,40); ctx.quadraticCurveTo(13,32,26,38); ctx.bezierCurveTo(18,30,22,10,6,0); ctx.fill(); tCirc(0,43,5,o.on?'#fff2a0':'#fff'); if(o.on) glowAt(0,40,34,34,'255,240,170',0.6); }},
 s13:{t:L2('Pop the soap bubbles','비눗방울을 뛰어서 터뜨리자'),items:c=>toyRow(c,8,135,i=>({y:[70,150,110,210,90,180,120,230][i],r:28+(i%3)*7,air:1})),need:6,
  hit:o=>{ if(hasS('fx_pop')) fxPlay('fx_pop',1.8,1+o.i*0.07); else sndPop(1); toyNote('fx_kalimba',o.i%6+2,0.12); for(let k=0;k<9;k++) parts.push({x:o.x,y:o.py,vx:Math.cos(k*0.7)*150,vy:Math.sin(k*0.7)*150,life:0.5,max:0.5,col:toyC[k%6],size:5}); },
  draw:o=>{ if(o.on) return; const r=o.r, w=1+Math.sin(T*3+o.i)*0.05; ctx.scale(w,2-w); ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=3; tCirc(0,0,r,'rgba(255,235,250,.32)'); ctx.stroke(); ctx.lineWidth=4; ctx.strokeStyle=toyC[o.i%6]; ctx.globalAlpha=0.6; ctx.beginPath(); ctx.arc(0,0,r-5,0.4,1.7); ctx.stroke(); ctx.globalAlpha=1; tOval(-r*0.4,-r*0.45,r*0.2,r*0.12,'#fff',-0.7); }},
 s14:{t:L2('Roll a rainbow on the hill','굴러서 언덕에 무지개를 그리자'),items:c=>toyRow(c,24,42,()=>({w:30,gnd:1})),need:22,quiet:1,
  hit:o=>{ if(o.i%2===0) toyNote('fx_marimba',(o.i/2)%10,0.14); },
  back:M=>{ const L=M.items; for(let k=0;k<4;k++){ ctx.strokeStyle=toyC[k===3?4:k]; ctx.lineWidth=9; ctx.lineCap='butt'; ctx.beginPath(); let pen=false; for(const o of L){ if(o.a>0.05){ if(!pen) ctx.moveTo(o.x-21,gY(o.x-21)+6+k*8); ctx.lineTo(o.x+21,gY(o.x+21)+6+k*8); pen=true; } else pen=false; } ctx.stroke(); } if(!M.n) { ctx.setLineDash([10,12]); tLine('rgba(255,255,255,.8)',4,L[0].x,gY(L[0].x)+12,L[23].x,gY(L[23].x)+12); ctx.setLineDash([]); } }, draw:()=>{}},
 // ── 2 슬라임 늪
 s21:{t:L2('Drum across the lily pads','연잎 북을 밟고 지나가자'),items:c=>toyRow(c,6,165),again:1,
  hit:o=>{ if(hasS('fx_tom')) playS(['fx_tom','fx_conga','fx_wood','fx_tom','fx_conga','fx_wood'][o.i],{vol:0.55,rate:[1,1,0.8,1.35,1.3,1.2][o.i]}); else sndTock(1); o.sw=1; },
  draw:o=>{ o.sw=(o.sw||0)*0.93; const q=1-0.45*o.sw*Math.abs(Math.cos(T*14)); ctx.scale(2-q,q); tBox(-40,-30,80,32,12,'#4fa98e'); for(let i=0;i<4;i++) tLine('#d8f5e4',3,-34+i*20,-26,-24+i*20,-4); tOval(0,-31,52,13,o.on?'#9be86f':'#7ecf94'); tOval(-6,-33,34,6,'rgba(255,255,255,.4)'); if(o.i===2||o.i===5){ tCirc(30,-40,8,'#ff9fc4'); tCirc(30,-40,3,'#fff3b0'); } }},
 s22:{t:L2('Wake the frog choir. Press beside them','잠든 개구리 옆 땅을 꾹 눌러 깨우자'),items:c=>toyRow(c,5,170),mode:'press',reach:120,
  hit:o=>{ o.sw=1; if(hasS('fx_frog')) playS('fx_frog',{vol:0.5,rate:0.8+o.i*0.13}); else sndBoing(0.5); },
  step:(M,dt)=>{ const b=Math.floor(beatNow()*2); if(b===M.b) return; M.b=b; const o=M.items[b%8]; if(o&&o.on){ o.sw=1; if(M.near&&hasS('fx_frog')) playS('fx_frog',{vol:0.2,rate:0.8+o.i*0.13}); toyNote('fx_marimba',[0,2,3,4,5][o.i],0.1); } },
  draw:o=>{ o.sw=(o.sw||0)*0.9; const s=o.sw; ctx.scale(1+s*0.12,1-s*0.1); tOval(0,-22,36,26,o.on?'#8fdc5a':'#79b98c'); tCirc(-17,-46,12,o.on?'#8fdc5a':'#79b98c'); tCirc(17,-46,12,o.on?'#8fdc5a':'#79b98c'); tOval(0,-16,24+s*10,13+s*12,'#f3ffd8'); if(o.on){ for(const d of [-17,17]){ tCirc(d,-47,8,'#fff'); tCirc(d+tLook(o.x)*3,-46,4.5,'#2a1f2a'); } tOval(0,-27,9,2+s*8,'#7a2c4a'); } else { tLine('#3e6b50',3,-23,-45,-17,-41,-11,-45); tLine('#3e6b50',3,11,-45,17,-41,23,-45); ctx.fillStyle='rgba(255,255,255,.9)'; ctx.font='900 18px system-ui'; ctx.fillText('z',30,-60-((T*14+o.i*9)%16)); } }},
 s23:{t:L2('Shake the jelly tower','젤리 탑을 꾹꾹 눌러 흔들자'),items:c=>[{x:c,y:0,on:0,a:0,i:0}],need:6,mode:'count',reach:330,
  hit:(o,M)=>{ o.sw=1; sndSquish(1.4); toyNote('fx_marimba',M.n,0.18); const top=6-M.n; for(let k=0;k<10;k++) parts.push({x:o.x+rnd(-20,20),y:o.gy-40-top*30,vx:rnd(-240,240),vy:-rnd(160,420),life:1.1,max:1.1,col:toyC[(top+k%2+6)%6],size:rnd(6,10),g:900}); },
  draw:(o,M)=>{ o.sw=(o.sw||0)*0.95; const left=Math.max(1,7-M.n); for(let k=0;k<left;k++){ const w=Math.sin(T*10-k*0.7)*o.sw*(4+k*5)+Math.sin(T*1.6-k*0.4)*k*0.7, r=62-k*6; ctx.globalAlpha=0.86; tBox(-r+w,-32-k*30,r*2,34,14,toyC[k%6]); ctx.globalAlpha=1; tBox(-r+w+9,-28-k*30,r*0.7,6,3,'rgba(255,255,255,.7)'); if(k===left-1){ if(!M.done) tCirc(w,-40-k*30,10,'#ff5a7a'); tFace(w,-14-k*30,0.42,M.n>0,tLook(o.x)); } } }},
 s24:{t:L2('Lead the fireflies to the lantern','반딧불이를 등불까지 데려가자'),items:c=>toyRow(c-190,6,125,i=>({y:[80,120,55,130,95,60][i],r:26,air:1})),quiet:1,
  mk:M=>{ M.lx=M.c+480; M.got=0; }, count:M=>M.got,
  hit:o=>{ o.fx=o.x; o.fy=o.py; toyNote('fx_kalimba',o.i+2,0.16); },
  step:(M,dt)=>{ const f=focus(), at=Math.abs(f.x-M.lx)<130; for(const o of M.items){ if(!o.on) continue; if(at&&!o.home&&o.fx!=null){ o.home=1; M.got++; toyNote('fx_glock',M.got+1,0.18,M.got*0.07); } const gx=o.home?M.lx+Math.cos(T*2+o.i)*13:f.x-40-o.i*17, gy=o.home?gY(M.lx)-150+Math.sin(T*2.6+o.i)*13:f.y-46+Math.sin(T*3+o.i)*24; o.fx+=(gx-o.fx)*Math.min(1,dt*5); o.fy+=(gy-o.fy)*Math.min(1,dt*5); } },
  back:M=>{ const y=gY(M.lx), k=M.got/6; tLine('#8a6a55',7,M.lx-44,y,M.lx-54,y-150,M.lx,y-198); tLine('#8a6a55',3,M.lx,y-198,M.lx,y-184); if(k) glowAt(M.lx,y-150,60+130*k,60+130*k,'255,232,140',0.8*k+0.1); tBox(M.lx-28,y-186,56,72,18,'rgba(255,255,255,.55)'); tBox(M.lx-22,y-190,44,9,4,'#8a6a55'); tBox(M.lx-22,y-116,44,9,4,'#8a6a55'); },
  draw:(o,M)=>{ const px=o.on?o.fx-o.x:0, py=o.on?o.fy-o.gy+0:o.py-o.gy, a=0.7+0.3*Math.sin(T*6+o.i); ctx.translate(0,o.gy-o.dy); glowAt(px,py,30,30,'255,240,130',a); tOval(px,py,7,6,'#5b4a3a'); tOval(px-4,py,5,5,'#fff39a'); tOval(px+1,py-7,4,7,'rgba(255,255,255,.85)',0.5+Math.sin(T*40)*0.3); }},
 // ── 3 구슬 골짜기
 s31:{t:L2('Jump and ring the hanging crystals','매달린 수정을 뛰어서 울려 보자'),items:c=>toyRow(c,6,175,i=>({y:[120,190,250,170,230,140][i],r:30,air:1,still:1})),need:5,
  hit:o=>{ o.sw=1; toyNote('fx_glock',[2,4,7,3,5,8][o.i],0.26); if(hasS('fx_tinkle')) fxPlay('fx_tinkle',0.5,1.2); sparkle(o.x,o.py,8); },
  draw:o=>{ o.sw=(o.sw||0)*0.975; const w=Math.sin(T*5)*0.35*o.sw+Math.sin(T+o.i)*0.05; ctx.translate(0,-90); ctx.rotate(w); tLine('rgba(255,255,255,.7)',2.5,0,-220,0,60); ctx.translate(0,90); if(o.on) glowAt(0,0,64,64,'200,225,255',0.8); ctx.fillStyle=['#a9c8ff','#e3b8ff','#b5f0e0'][o.i%3]; ctx.beginPath(); ctx.moveTo(0,-34); ctx.lineTo(19,-12); ctx.lineTo(12,30); ctx.lineTo(0,42); ctx.lineTo(-12,30); ctx.lineTo(-19,-12); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(0,-34); ctx.lineTo(-19,-12); ctx.lineTo(-12,30); ctx.lineTo(-3,-8); ctx.fill(); }},
 s32:{t:L2('Push the big marble into the cup','큰 구슬을 밀어서 컵에 넣자'),items:c=>[{x:c-330,y:0,on:0,a:0,i:0}],mode:'none',need:1,
  mk:M=>{ M.cup=M.c+430; M.mx=M.c-330; M.mv=0; M.rot=0; M.x0b=M.mx; },
  step:(M,dt)=>{ if(M.done) return; const f=focus(), r=44, d=M.mx-f.x, reach=r+(f.r||26); if(Math.abs(d)<reach&&gY(M.mx)-f.y<r*2+20){ const s=Math.sign(d)||1, v=(f.vx||0); if(v*s>20){ if(M.mv*s<v*s*1.12&&Math.abs(M.mv)<30) sndTock(1); M.mv=v*1.12; } }
    M.mx+=M.mv*dt; M.mv*=Math.exp(-dt*0.7); M.rot+=M.mv*dt/r; if(M.mx<M.c-540){ M.mx=M.c-540; M.mv=Math.abs(M.mv)*0.5; } if(M.mx>=M.cup){ M.mx=M.cup; M.mv=0; M.n=1; sndTock(1.4); toyNote('fx_glock',7,0.25); } },
  back:M=>{ const y=gY(M.cup); tOval(M.cup,y-4,66,14,'#8f9ff0'); }, front:M=>{ const y=gY(M.cup); ctx.fillStyle='rgba(150,170,255,.62)'; ctx.beginPath(); ctx.moveTo(M.cup-64,y-46); ctx.lineTo(M.cup-50,y+4); ctx.lineTo(M.cup+50,y+4); ctx.lineTo(M.cup+64,y-46); ctx.closePath(); ctx.fill(); tBox(M.cup-68,y-54,136,12,6,'#dfe6ff'); star5(ctx,M.cup,y-20,13,6); ctx.fillStyle='#fff2a8'; ctx.fill(); },
  draw:(o,M)=>{ ctx.translate(M.mx-o.x,gY(M.mx)-o.gy-42); ctx.rotate(M.rot); const g=ctx.createRadialGradient(-14,-16,4,0,0,44); g.addColorStop(0,'#fff'); g.addColorStop(0.5,'#9fd0ff'); g.addColorStop(1,'#6a8cf0'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,44,0,TAU); ctx.fill(); ctx.strokeStyle='#ff9fc8'; ctx.lineWidth=9; ctx.beginPath(); ctx.arc(0,0,26,0.3,2.3); ctx.stroke(); ctx.strokeStyle='#ffe58a'; ctx.beginPath(); ctx.arc(0,0,26,3.4,5.2); ctx.stroke(); }},
 s33:{t:L2('Repeat the echo crystals','메아리 수정이 켜진 순서대로 지나가자'),items:c=>toyRow(c,3,300),mode:'order',need:4,again:1,
  mk:M=>{ M.seq=[1,0,1,2]; M.sh=0; M.lit=-1; },
  step:(M,dt)=>{ if(M.done||!M.near) return; M.sh+=dt; const u=M.sh/0.55, i=Math.floor(u); if(M.n>0&&!M.showing) return; M.showing=u<M.seq.length+0.4; if(!M.showing&&M.sh>5) M.sh=0; if(i!==M.li){ M.li=i; const q=M.seq[i]; if(q!=null&&u<M.seq.length){ M.items[q].sw=1; toyNote('fx_glock',[2,5,8][q],0.16); } } },
  hit:(o,M)=>{ o.sw=1; toyNote('fx_glock',[2,5,8][o.i],0.26); if(M.done) return; if(M.seq[M.n]===o.i){ M.n++; M.showing=false; sparkle(o.x,o.gy-90,8); } else { M.n=0; M.sh=-0.9; M.showing=true; } },
  draw:(o,M)=>{ o.sw=(o.sw||0)*0.95; const c=['#7cc4ff','#ff9fd0','#ffe07a'][o.i], h=112; if(o.sw>0.05) glowAt(0,-60,110,110,'255,255,235',o.sw); ctx.globalAlpha=0.62+0.38*Math.max(o.sw,M.done?1:0); ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(-30,2); ctx.lineTo(-36,-h*0.6); ctx.lineTo(0,-h); ctx.lineTo(36,-h*0.6); ctx.lineTo(30,2); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.45)'; ctx.beginPath(); ctx.moveTo(-30,2); ctx.lineTo(-36,-h*0.6); ctx.lineTo(0,-h); ctx.lineTo(-8,-h*0.5); ctx.lineTo(-10,2); ctx.fill(); ctx.globalAlpha=1; tFace(2,-44,0.4,o.sw>0.1||M.done,tLook(o.x)); }},
 s34:{t:L2('Catch the falling stars','떨어지는 별을 받아 보자'),items:c=>[],mode:'none',need:5,
  mk:M=>{ M.st=[]; M.w=0.4; }, step:(M,dt)=>{ const f=focus(); if(M.near&&!M.done&&(M.w-=dt)<=0){ M.w=0.85; const x=clamp(f.x+(M.k=M.k===1?-1:1)*(60+M.st.length*30)+(f.vx||0)*0.7,M.x0+60,M.x1-60); M.st.push({x,y:gY(x)-620,v:260}); }
    for(let i=M.st.length-1;i>=0;i--){ const s=M.st[i]; s.y+=s.v*dt; if(!M.done&&Math.hypot(s.x-f.x,s.y-f.y)<(f.r||26)+36){ M.st.splice(i,1); M.n++; toyNote('fx_glock',M.n+2,0.26); sparkle(s.x,s.y,12); continue; } if(s.y>gY(s.x)-6){ M.st.splice(i,1); for(let k=0;k<5;k++) parts.push({x:s.x,y:s.y,vx:rnd(-90,90),vy:-rnd(60,160),life:0.6,max:0.6,col:'#fff2a8',size:5,star:true}); } } },
  front:M=>{ for(const s of M.st){ ctx.save(); ctx.translate(s.x,s.y); glowAt(0,-26,18,64,'255,244,170',0.75); glowAt(0,0,40,40,'255,244,170',0.7); ctx.rotate(T*3); ctx.fillStyle='#ffdf6a'; star5(ctx,0,0,20,9); ctx.fill(); ctx.restore(); } }, draw:()=>{}},
 // ── 4 말랑이 숲
 s41:{t:L2('Make the puffballs sneeze','먼지버섯을 간질여 재채기시키자'),items:c=>toyRow(c,6,165),
  hit:o=>{ o.sw=1; o.tm=0.55; toyNote('fx_kalimba',o.i+1,0.12); },
  step:(M,dt)=>{ for(const o of M.items) if(o.tm>0&&(o.tm-=dt)<=0){ o.puf=1; sndAt(o.x,()=>{ if(hasS('fx_dash')) fxPlay('fx_dash',0.9,1.7); sndPop(2); }); for(let k=0;k<16;k++) parts.push({x:o.x,y:o.gy-54,vx:rnd(-170,170),vy:-rnd(60,330),life:1.6,max:1.6,col:['#ffe9a8','#ffd0e2','#fff'][k%3],size:rnd(6,13),g:-20}); } },
  draw:o=>{ const w=o.tm>0?1-o.tm/0.55:0, p=o.puf?Math.max(0,(o.puf-=0.04)):0, s=1+w*0.28-p*0.3; tBox(-14,-26,28,28,9,'#fff1dc'); ctx.translate(w*Math.sin(T*50)*3,-46); ctx.scale(s,s); tCirc(0,0,36,'#f2c9a8'); for(const [x,y] of [[-18,-16],[8,-24],[22,-6],[-26,4]]) tCirc(x,y,4,'#ffe9d2'); if(w>0.1){ tLine('#4a2338',4,-20,0,-10,4); tLine('#4a2338',4,20,0,10,4); tCirc(0,13,5+w*4,'#7a2c4a'); } else tFace(0,2,0.5,true,tLook(o.x)); }},
 s42:{t:L2('Hold near a squishy cat to stretch it','고양이 곁에서 길게 꾹 눌러 쭉 늘이자'),items:c=>toyRow(c,3,320),mode:'hold',reach:170,
  hit:(o,M)=>{ sndBoing(1); toyNote('fx_kalimba',o.i*2+3,0.22); },
  step:(M,dt)=>{ for(const o of M.items){ const h=!o.on&&press&&Math.abs(focus().x-o.x)<170; if(h&&(o.k||0)<0.05) sndStretch(0.6); o.k=clamp((o.k||0)+(h?dt/1.1:o.on?0:-dt*2.4),0,1); if(o.k>=1&&!o.on) toyHit(M,o); o.sw=(o.sw||0)+((o.on?1:o.k)-(o.sw||0))*Math.min(1,dt*14); } },
  draw:o=>{ const k=o.sw||0, h=44+k*120, c=['#ffc9a0','#cfc4ff','#ffb9cf'][o.i], w=1-k*0.25, b=o.on?Math.sin(T*4+o.i)*3:0; tLine(c,12,30*w,-10,62,-14,58,-44+Math.sin(T*3)*6); tBox(-36*w,-h,72*w,h+2,30*w,c); for(const s of [-1,1]){ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(s*30*w,-h+16+b); ctx.lineTo(s*28*w,-h-18+b); ctx.lineTo(s*6*w,-h+4+b); ctx.fill(); } tOval(0,-h*0.4,18*w,h*0.24,'rgba(255,255,255,.4)'); tFace(0,-h+24+b,0.5,k>0.08||Math.abs(focus().x-o.x)<220,tLook(o.x)); }},
 s43:{t:L2('Send the lanterns up','종이등을 하늘로 띄워 보내자'),items:c=>toyRow(c,6,165),
  hit:o=>{ o.up=0; toyNote('fx_kalimba',TUNE[o.i],0.22); if(hasS('fx_rustle')) fxPlay('fx_rustle',2); },
  step:(M,dt)=>{ for(const o of M.items) if(o.on) o.up=Math.min(900,(o.up||0)+dt*(46+o.i*7)); },
  draw:o=>{ const u=o.up||0, a=1-clamp((u-560)/300,0,1); if(a<=0) return; ctx.globalAlpha=a; ctx.translate(Math.sin(T*0.8+o.i)*u*0.09,-u); if(!o.on){ tBox(-16,-10,32,11,3,'#a5825c'); } if(o.on) glowAt(0,-44,86,86,'255,196,110',0.75); const c=o.on?'#ffcf80':'#ffe9cf'; ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(-22,-12); ctx.quadraticCurveTo(-42,-60,-20,-78); ctx.lineTo(20,-78); ctx.quadraticCurveTo(42,-60,22,-12); ctx.fill(); tBox(-24,-16,48,7,3,'#c98a5a'); if(o.on) tOval(0,-24,7,13,'#fff2b8'); tFace(0,-50,0.36,o.on,0); }},
 s44:{t:L2('Rush past the dandelions','민들레 옆을 빠르게 스쳐 홀씨를 날리자'),items:c=>toyRow(c,6,165),cond:(o,f)=>Math.abs(f.vx||0)>330,
  hit:o=>{ toyNote('fx_kalimba',o.i+2,0.15); if(hasS('fx_dash')) fxPlay('fx_dash',0.4,1.4); const v=focus().vx||0; for(let k=0;k<16;k++) parts.push({x:o.x+rnd(-24,24),y:o.gy-96+rnd(-24,24),vx:v*rnd(0.1,0.5),vy:-rnd(30,150),life:2.6,max:2.6,col:'#ffffff',size:rnd(5,9),g:-24,star:true}); },
  draw:o=>{ const l=clamp((focus().vx||0)/900,-1,1)*Math.max(0,1-Math.abs(focus().x-o.x)/240), tx=l*34+Math.sin(T*1.4+o.i)*4; tLine('#7cc46a',5,0,0,tx*0.3,-50,tx,-92); tOval(-15,-6,18,6,'#7cc46a',-0.4); tOval(15,-5,18,6,'#7cc46a',0.4); ctx.translate(tx,-96); if(!o.on){ ctx.strokeStyle='rgba(255,255,255,.95)'; ctx.lineWidth=2.4; ctx.beginPath(); for(let k=0;k<16;k++){ const a=k/16*TAU; ctx.moveTo(Math.cos(a)*9,Math.sin(a)*9); ctx.lineTo(Math.cos(a)*30,Math.sin(a)*30); } ctx.stroke(); for(let k=0;k<16;k++){ const a=k/16*TAU; tCirc(Math.cos(a)*31,Math.sin(a)*31,4,'#fff'); } } tCirc(0,0,11,o.on?'#ffe07a':'#d8b07a'); tFace(0,0,0.17,o.on,0); }},
 // ── 5 딸깍 탑
 s51:{t:L2('Roll over the piano road','피아노 길을 굴러서 연주하자'),items:c=>toyRow(c,14,76,()=>({w:38,gnd:1})),need:12,again:1,quiet:1,
  hit:o=>{ o.sw=1; toyNote('fx_kalimba',TUNE[o.i],0.26); },
  back:M=>{ for(const o of M.items){ o.sw=(o.sw||0)*0.93; const y=gY(o.x)+4+o.sw*7; tBox(o.x-35,y+5,70,30,8,'rgba(70,50,130,.4)'); tBox(o.x-35,y,70,28,8,o.sw>0.05?'#fff2a8':o.on?toyC[o.i%6]:'#fffaf2'); tBox(o.x-28,y+4,56,5,2.5,'rgba(255,255,255,.8)'); } },
  draw:o=>{ if(o.sw>0.25){ ctx.fillStyle=toyC[o.i%6]; ctx.font='900 30px system-ui'; ctx.textAlign='center'; ctx.globalAlpha=o.sw; ctx.fillText('♪',0,-60-(1-o.sw)*70); } }},
 s52:{t:L2('Rock back and forth to wind the toy','인형 앞을 왔다 갔다 하며 태엽을 감자'),items:c=>[{x:c,y:0,on:0,a:0,i:0}],mode:'turn',need:4,reach:300,
  hit:(o,M)=>{ o.sw=1; if(hasS('fx_gear')) for(let k=0;k<4;k++) fxPlay('fx_gear',1.3,1+M.n*0.06,k*0.06); toyNote('fx_marimba',M.n+2,0.2); },
  draw:(o,M)=>{ o.sw=(o.sw||0)*0.95; o.ka=(o.ka||0)+o.sw*0.22-(M.done?0.05:0); const d=M.done?Math.sin(T*7):0, j=M.done?Math.abs(Math.sin(T*7))*14:0; ctx.translate(d*8,-j); ctx.rotate(d*0.08); ctx.save(); ctx.translate(46,-54); ctx.rotate(o.ka); tBox(-5,-26,10,52,5,'#ffcf5a'); tCirc(0,-24,13,'#ffcf5a'); tCirc(0,24,13,'#ffcf5a'); tCirc(0,-24,5,'#fff6d6'); tCirc(0,24,5,'#fff6d6'); ctx.restore(); tBox(-26,-12,18,14,5,'#5a63c8'); tBox(8,-12,18,14,5,'#5a63c8'); tBox(-38,-72,76,64,20,'#ff8fa8'); tBox(-30,-34,60,8,4,'#fff'); tBox(-34,-124,68,60,24,'#ffe9d0'); tBox(-38,-146,76,30,12,'#5a63c8'); tBox(-42,-122,84,9,4,'#ffcf5a'); tFace(0,-92,0.52,M.n>0,tLook(o.x)); tLine('#ff8fa8',12,-38,-60,-56,-46-d*24); }},
 s53:{t:L2('Release on the beat to call the cuckoo','박자에 맞춰 손을 떼면 뻐꾸기가 나온다'),items:c=>[{x:c,y:0,on:0,a:0,i:0}],mode:'beat',need:3,reach:480,
  hit:(o,M)=>{ o.sw=1; toyNote('fx_glock',[3,5,7][Math.min(2,M.n-1)],0.24); if(M.n>=3&&hasS('fx_cuckoo')) for(let k=0;k<2;k++) playS('fx_cuckoo',{vol:0.4,t:AC.currentTime+0.25+k*0.95}); },
  draw:(o,M)=>{ o.sw=(o.sw||0)*0.95; const p=Math.sin(beatNow()*Math.PI)*0.42, y=-250; tBox(-13,y+110,26,144,6,'#a77e63'); ctx.save(); ctx.translate(0,y+100); ctx.rotate(p); tLine('#ffcf5a',5,0,0,0,92); tCirc(0,98,18,'#ffcf5a'); tCirc(-4,93,5,'#fff6d6'); ctx.restore(); tBox(-62,y,124,110,14,'#c98f68'); ctx.fillStyle='#8f6bd0'; ctx.beginPath(); ctx.moveTo(-82,y+10); ctx.lineTo(0,y-62); ctx.lineTo(82,y+10); ctx.fill(); tCirc(0,y+62,38,'#fffaf0'); for(let i=0;i<3;i++) tCirc(-24+i*24,y+96+6,6,i<M.n?'#ffe07a':'rgba(255,255,255,.45)'); ctx.save(); ctx.translate(0,y+62); ctx.rotate(beatNow()*Math.PI/2); tLine('#5a4a8a',5,0,0,0,-26); ctx.restore(); tCirc(0,y+62,5,'#ff8fa8'); const e=M.done?1:0; o.o=(o.o||0)+(e-(o.o||0))*0.1; tBox(-20,y-32,40,34,8,'#5b3f7a'); if(o.o>0.05){ ctx.save(); ctx.translate(0,y-14); ctx.scale(o.o*1.5,o.o*1.5); tOval(0,Math.sin(T*8)*3,19,16,'#7cc4ff'); tFace(0,Math.sin(T*8)*3,0.28,true,tLook(o.x)); ctx.restore(); } if(Math.abs(beatErr())<0.15&&!M.done) glowAt(0,-54,60,60,'255,230,130',0.7); }},
 s54:{t:L2('Roll around to turn the music box','이리저리 굴러 오르골을 돌리자'),items:c=>[{x:c,y:0,on:0,a:0,i:0}],mode:'none',need:10,reach:620,
  mk:M=>{ M.d=0; M.r=0; }, step:(M,dt)=>{ const f=focus(); if(!M.near) return; const v=Math.abs(f.vx||0)*dt; if(v>40) return; M.r+=v/70; M.d+=v; if(M.d>105){ M.d-=105; toyNote('fx_glock',TUNE[M.k=((M.k??-1)+1)%14],0.24); if(!M.done) M.n++; M.items[0].sw=1; } },
  draw:(o,M)=>{ o.sw=(o.sw||0)*0.95; const r=M.r||0; tBox(-92,-62,184,64,14,'#8f6bd0'); tBox(-84,-54,168,20,8,'#b79bff'); for(let i=0;i<7;i++){ const a=r+i/7*TAU; if(Math.sin(a)>0) tCirc(Math.cos(a)*62,-28,5,toyC[i%6]); } tBox(-34,-24,68,18,6,'#ffe07a'); ctx.save(); ctx.translate(96,-30); ctx.rotate(r); tLine('#ffcf5a',7,0,0,26,0); tCirc(28,0,9,'#ff8fa8'); ctx.restore(); tOval(0,-64,58,13,'#fffaf2'); const k=0.35+0.65*M.n/10, w=Math.cos(r*1.4); if(M.done) glowAt(0,-120,120,120,'255,236,170',0.8); ctx.translate(0,-66-o.sw*5); ctx.scale(k,k); tLine('#ffcf5a',5,0,0,0,-30); ctx.fillStyle='#ffb9d6'; ctx.beginPath(); ctx.ellipse(0,-34,44*Math.max(0.35,Math.abs(w)),14,0,0,TAU); ctx.fill(); tBox(-13,-68,26,34,11,'#ff8fb8'); tCirc(0,-86,22,'#fff1e2'); tFace(0,-85,0.36,true,w); ctx.fillStyle='#ffdf6a'; star5(ctx,0,-116,13,6); ctx.fill(); }},
};

// ───────── 풀밭 고르기: 판이 다 차려진 뒤, 바위와 구덩이와 장치가 없는 곳을 찾는다. 평범한 병정만 서 있으면 비워 준다
// 돌려주는 값은 비우는 데 드는 값(작을수록 원래 한가한 곳). -1이면 쓸 수 없는 자리
const meadowFoe=o=>o.type==='soldier'&&!o.onHit&&!o.can&&!o.wick&&!o.boss&&!o.hidden&&!o.capture, meadowWax=o=>(o.type==='block'||o.type==='orb'||o.type==='thick')&&!o.onHit&&!o.hidden&&!o.capture&&!o.boss;
const meadowHigh=o=>o.float&&gY(o.x)-o.y>330;
function meadowClear(a,b){ const over=(p,q)=>p<b&&q>a; let n=0;
  for(const sc of (LV.M&&LV.M.scenes)||[]) if(over(sc.x0,sc.x1)) n+=14;   // 손으로 짠 시험 장면은 되도록 건드리지 않는다
  if(waxes.some(o=>o.alive&&o.type==='thick'&&over(o.x-60,o.x+60))) return -1;   // 두꺼운 왁스는 길목을 지키는 벽이므로 치우지 않는다
  if(rocks.some(k=>over(k.x-60,k.x+(k.w||0)+60)&&gY(k.x)-(k.y+k.h)<240)) return -1; if(PITS.some(p=>over(p.a-90,p.b+90))) return -1;
  for(const p of DASH) if(over(p.x-40,p.x+(p.w||0)+260)) n+=6; for(const s of springs) if(over(s.x-60,s.x+60)) n+=3;
  for(const k in MECH){ const L=Array.isArray(MECH[k])?MECH[k]:MECH[k]&&typeof MECH[k]==='object'?[MECH[k]]:[]; for(const m of L){ if(!m||m.type==='soldier') continue; const p=m.x0??m.a??m.x, q=m.x1??m.b??(m.x!=null?m.x+(m.w||0):null); if(p==null||q==null||!over(p-60,q+60)) continue; if(k==='zones'&&m.type!=='cold') n+=5; else return -1; } }
  for(let x=a+60;x<b;x+=60) if(Math.abs(gY(x)-gY(x-60))>30) return -1; if(Math.abs(gY(a)-gY(b))>200) return -1;
  for(const o of waxes){ if(!o.alive||!over(o.x-(o.w||0)/2-20,o.x+(o.w||0)/2+20)||meadowHigh(o)) continue; if(meadowFoe(o)) n+=o.kind?2.5:2; else if(meadowWax(o)) n+=1.5; else return -1; }
  return n; }
function placeMeadow(){ TOY.on=null; const D=LV&&TOYS[LV.id]; if(!D||LV.boss||!LV.exit) return;
  for(const w of [1240,1120,1000,880,780]){ let best=null; for(let a=LV.start+1100;a+w<LV.exit-280;a+=60){ const n=meadowClear(a,a+w); if(n<0) continue; const s=n*1.6+Math.abs((a+w/2)/LEN-0.5)*9+(a+w>LV.exit-1500?12:0); /* 도착점 바로 앞은 되도록 피한다 */ if(!best||s<best.s) best={a,s}; }
    if(!best||(best.s>16&&w>780)) continue; const a=best.a, b=a+w;
    for(const o of waxes.slice()) if(o.alive&&o.x>a-40&&o.x<b+40&&!meadowHigh(o)&&(meadowFoe(o)||meadowWax(o))) tidyRemove(o);
    SINGERS=SINGERS.filter(s=>s.x<a-40||s.x>b+40);
    const M=TOY.on={id:LV.id,x0:a,x1:b,c:(a+b)/2,sc:Math.min(1,w/1240),n:0,done:0,near:false,greet:0,pr:false,dir:0,cd:0,items:[]}; M.items=D.items(M.c); for(const o of M.items){ o.x=M.c+(o.x-M.c)*M.sc; o.gy=gY(o.x); }
    if(D.mk) D.mk(M); if(M.cup) M.cup=M.c+(M.cup-M.c)*M.sc; if(M.lx) M.lx=M.c+(M.lx-M.c)*M.sc; M.need=D.need||M.items.length; M.pals=palsAt(a+60,b-60,7,'toy'); return; } }
// 구해 낸 친구들: 풀밭 뒤와 길가 몇 곳에 앉아 있다. 아직 아무도 못 구했으면 비어 있다
const PALS={side:[]};
function palsAt(a,b,max,seed){ const n=Math.min(max,villageCount()), R=rngOf('pal'+LV.id+seed), L=[]; for(let i=0;i<n;i++) L.push({x:a+(i+0.2+R()*0.6)*(b-a)/n,s:0.62+R()*0.22,c:Math.floor(R()*5),ph:R()*TAU,w:0}); return L; }
function placePals(){ PALS.side=[]; if(!LV||LV.boss||!LV.exit) return; const tot=villageCount(); if(!tot) return; const R=rngOf('side'+LV.id); let left=Math.min(8,Math.ceil(tot/3)), x=LV.start+900;
  while(left>0&&x<LV.exit-500){ x+=900+R()*1500; if(PITS.some(p=>x>p.a-120&&x<p.b+120)||rocks.some(k=>x>k.x-90&&x<k.x+(k.w||0)+90)||Math.abs(gY(x-30)-gY(x+30))>30||TOY.on&&x>TOY.on.x0-60&&x<TOY.on.x1+60) continue; PALS.side.push({x,s:0.6+R()*0.2,c:Math.floor(R()*5),ph:R()*TAU,w:0}); left--; } }
loadLevel=(function(_l){ return function(){ TOY.on=null; PALS.side=[]; return _l.apply(this,arguments); }; })(loadLevel);
startLevel=(function(_s){ return function(){ const r=_s.apply(this,arguments); placeMeadow(); placePals(); return r; }; })(startLevel);

// ───────── 놀이 진행
function toyHit(M,o){ const D=TOYS[M.id]; if(!o.on){ o.on=1; if(D.mode!=='order'&&D.mode!=='count'&&D.mode!=='turn'&&D.mode!=='beat') M.n++; } if(D.mode==='count'||D.mode==='turn'||D.mode==='beat'){ if(M.done) return; M.n++; } sndAt(o.x,()=>D.hit(o,M)); vib(8); }
function toyDone(M){ M.done=T; say('yahoo',true); vib([12,30,12]); [2,4,5,7,8].forEach((n,i)=>tuned('fx_glock',n,qt()+S16*i,0.2)); const f=focus();
  for(let b=0;b<5;b++) runLater(b*0.22,()=>{ const x=M.x0+(b+0.5)*(M.x1-M.x0)/5, y=gY(x)-300-(b%2)*70; bursts.push({x,y,t:0,r:120,ring:true,gold:true}); for(let k=0;k<22;k++){ const a=k/22*TAU; parts.push({x,y,vx:Math.cos(a)*rnd(170,330),vy:Math.sin(a)*rnd(170,330),life:1.1,max:1.1,col:toyC[(k+b)%6],size:rnd(5,9),star:k%2===0,g:200}); } sndAt(x,()=>sndPop(3)); });
  if(state==='shell'&&!ball.cracks) giveOvercoat();
  if(state==='shell'&&ball.cracks>0){ ball.cracks--; ball.crk.pop(); sparkle(f.x,f.y,16); }   // 상으로 금 하나가 아문다
  PROG.toy=PROG.toy||{}; if(!PROG.toy[M.id]){ PROG.toy[M.id]=1; saveProg(); } }
function stepToy(dt){ const M=TOY.on; if(!M||titleOn||stage.cleared||(state!=='shell'&&state!=='flesh')) return; const D=TOYS[M.id], f=focus(), fr=f.r||26, pr=!!press&&!SK.aim;
  M.near=f.x>M.x0-60&&f.x<M.x1+60; M.cd-=dt; for(const o of M.items) o.a+=((o.on?1:0)-o.a)*Math.min(1,dt*8);
  if(!M.near&&Math.abs(f.x-M.c)>2600) return;
  for(const o of M.items){ if(!o.air) continue; o.dy=o.y+(o.still?0:Math.sin(T*1.5+o.i*1.7)*12); o.py=o.gy-o.dy; }
  if(D.step) D.step(M,dt);
  const mode=D.mode||'touch', rel=M.pr&&!pr, dn=!M.pr&&pr; M.pr=pr;
  if(M.near){
    if(mode==='touch'||mode==='order') for(const o of M.items){ const in1=o.air?Math.hypot(o.x-f.x,o.py-f.y)<o.r+fr:Math.abs(o.x-f.x)<(o.w||36)&&o.gy-f.y<(o.gnd?fr+22:190); const go=in1&&!o.in&&(!o.on||D.again)&&(!D.cond||D.cond(o,f)); if(go) toyHit(M,o); o.in=D.cond?in1&&(o.in||go):in1; }
    else if(mode==='press'){ if(dn) for(const o of M.items) if(!o.on&&Math.abs(o.x-press.wx)<D.reach){ toyHit(M,o); break; } }
    else { const o=M.items[0]; if(o&&!M.done&&Math.abs(o.x-f.x)<(D.reach||200)){
      if(mode==='count'){ const b=Math.abs(o.x-f.x)<60&&M.cd<=0; if(dn||b){ M.cd=b?0.8:0.15; toyHit(M,o); } }
      else if(mode==='turn'){ const s=Math.abs(f.vx||0)>50?Math.sign(f.vx):0; if(s&&M.dir&&s!==M.dir) toyHit(M,o); if(s) M.dir=s; }
      else if(mode==='beat'&&rel&&Math.abs(beatErr())<0.17) toyHit(M,o); } } }
  const n=D.count?D.count(M):M.n; if(!M.done&&n>=M.need) toyDone(M); }
step=(function(_s){ return function(dt){ _s(dt); stepToy(dt); }; })(step);

// ───────── 그리기
function drawPal(p,happy,wave){ const y=gY(p.x), cols=['#9fe0cc','#f7b9c4','#bcd3f7','#f5df9a','#d3bff0'], near=clamp(1-Math.abs(focus().x-p.x)/420,0,1); const hop=happy?Math.abs(Math.sin(T*6+p.ph))*22:Math.max(0,Math.sin(T*2+p.ph))*3*near;
  ctx.save(); ctx.translate(p.x,y-22*p.s-hop+3); ctx.scale(p.s,p.s); const c=cols[p.c];
  if(near>0.1||happy){ const a=-0.9+Math.sin(T*9+p.ph)*0.45; tLine(c,11,22,-6,30+Math.cos(a)*22,-14+Math.sin(a)*26); } else tLine(c,11,24,4,32,14);
  tOval(0,0,31,27,c); ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=3.5; ctx.stroke(); tOval(-11,-13,8,4.5,'rgba(255,255,255,.75)',-0.5); cuteFace(0,2,0.55,'happy',tLook(p.x)); ctx.restore(); }
drawMechBack=(function(_d){ return function(x0,x1){ _d.apply(this,arguments); if(titleOn||!LV) return;
  for(const p of PALS.side) if(p.x>x0-60&&p.x<x1+60) drawPal(p,stage.cleared);
  const M=TOY.on; if(!M||M.x1<x0-200||M.x0>x1+200) return; for(const p of M.pals) drawPal(p,!!M.done); }; })(drawMechBack);
drawMechFront=(function(_d){ return function(x0,x1){ const M=TOY.on, vis=M&&!titleOn&&!(M.x1<x0-300||M.x0>x1+300);
  if(vis){ const D=TOYS[M.id]; ctx.save(); if(D.back) D.back(M); ctx.restore();
    for(const o of M.items){ if(o.x<x0-160||o.x>x1+160) continue; ctx.save(); ctx.translate(o.x,o.air?(o.py??o.gy-o.y):o.gy+2); D.draw(o,M); ctx.restore(); }
    if(D.front){ ctx.save(); D.front(M); ctx.restore(); } drawToySign(M,D); }
  return _d.apply(this,arguments); }; })(drawMechFront);
// 팻말: 무엇을 하면 되는지 한 줄과, 얼마나 했는지 점으로
function drawToySign(M,D){ const x=M.x0+26, y=gY(x), n=Math.min(M.need,D.count?D.count(M):M.n), dots=Math.min(8,M.need), k=Math.max(1,0.62/(S*cam.z));
  tLine('#a5825c',7,x,y+4,x,y-60); tBox(x-34,y-96,68,46,10,'#fff4e0'); ctx.strokeStyle='#c99f74'; ctx.lineWidth=3; ctx.stroke(); ctx.fillStyle=M.done||(PROG.toy&&PROG.toy[M.id])?'#ffcf4a':'#e6cdb0'; star5(ctx,x,y-73,16,7); ctx.fill();
  const f=focus(), a=clamp(Math.min((f.x-M.x0+520)/200,(M.x1-f.x)/160),0,1)*(M.done?0:1); if(a<=0.02) return;
  ctx.save(); ctx.globalAlpha=a; ctx.font='800 '+17*k+'px system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; const txt=nm(D.t), w=ctx.measureText(txt).width+30*k, h=48*k; const vx=clamp(f.x,M.x0+w*0.3,M.x1-w*0.3), at=textSpotW(vx,y-(H*0.36)/(S*cam.z),w,h);
  tBox(at[0]-w/2,at[1]-h/2+3*k,w,h,16*k,'rgba(60,40,50,.12)'); tBox(at[0]-w/2,at[1]-h/2,w,h,16*k,'rgba(255,250,242,.96)'); ctx.fillStyle='#5d4a40'; ctx.fillText(txt,at[0],at[1]-8*k);
  for(let i=0;i<dots;i++) tCirc(at[0]+(i-(dots-1)/2)*15*k,at[1]+13*k,4.6*k,i<Math.floor(n/M.need*dots+0.001)?'#ffb84a':'#eadccb'); ctx.restore(); }

// ───────── 풀: 월드 색의 짧은 풀이 지나가는 몸을 따라 눕고, 지나간 뒤 출렁이며 일어선다
const TUFT={1:['#fff4f2','#ffdfe6'],2:['#58c79f','#8be0b4'],3:['#c9dcff','#eaf2ff'],4:['#6fbf57','#9ad873'],5:['#a894e8','#cfc2fa']};
function drawTufts(x0,x1){ if(QL.lv>1||!LV||LV.boss) return; const C=TUFT[LV.world||1], f=focus(), v=clamp((f.vx||0)/700,-1,1), low=gY(f.x)-f.y<90;
  const sp=38; for(const j of [0,1]){ ctx.strokeStyle=C[j]; ctx.lineWidth=j?3:3.6; ctx.lineCap='round'; ctx.beginPath();
    for(let q=Math.floor(x0/sp);q<=x1/sp;q++){ const h=hsh(q*1.73+j*9.1); if(h<0.45) continue; const x=q*sp+hsh(q*3.1+j)*30; if(base[clamp(Math.round(x/DX),0,N-1)]>1400||x<0||x>LEN) continue; const y=gY(x)+3, d=x-f.x;
      let b=Math.sin(T*1.7+x*0.012)*0.16; if(low&&Math.abs(d)<95) b+=(Math.sign(d)||1)*(1-Math.abs(d)/95)*1.15; const wake=-d*Math.sign(v); if(wake>40&&wake<420) b+=v*Math.exp(-(wake-40)/170)*Math.sin(T*15-wake*0.045)*0.75;
      const L=(11+h*13); for(const k of [-1,0,1]){ const a=b+k*0.36; ctx.moveTo(x+k*4,y); ctx.quadraticCurveTo(x+k*4+Math.sin(a*0.4)*L*0.5,y-L*0.6,x+k*4+Math.sin(a)*L,y-Math.cos(a)*L*(k?0.8:1)); } }
    ctx.stroke(); } }
drawProps=(function(_p){ return function(x0,x1){ const r=_p.apply(this,arguments); if(!titleOn){ for(const P of PITS) if(P.a<x1&&P.b>x0) { drawTufts(x0,P.a-20); drawTufts(P.b+20,x1); return r; } drawTufts(x0,x1); } return r; }; })(drawProps);
// 풀숲을 스치는 소리
{ let lt=-9, lx=0; step=(function(_s){ return function(dt){ _s(dt); if(titleOn||!LV||state!=='shell'||!hasS('fx_grass')) return; const b=ball; if(T<lt) lt=-9; if(Math.abs(b.vx)>180&&gY(b.x)-b.y<b.r+14&&Math.abs(b.x-lx)>120&&T-lt>0.16){ lt=T; lx=b.x; fxPlay('fx_grass',0.5+Math.min(0.8,Math.abs(b.vx)/900),0.9+Math.random()*0.3); } }; })(step); }

// ════════ 부드러운 프레임: 물리는 초당 120번 그대로 두고, 화면에는 두 물리 순간의 사이를 그린다 ════════
// 물리 간격과 화면 간격이 다르면(90, 144Hz 화면, 느린 동작) 어떤 프레임은 두 걸음, 어떤 프레임은 한 걸음을 가서 움직임이 떨려 보인다.
// 그래서 그리는 동안만 위치를 '직전 순간과 지금 순간 사이'로 옮겼다가 되돌린다. 판정과 기록에는 영향을 주지 않는다.
//  frame()이 마지막 물리 한 걸음 직전에 save, 그리기 직전에 on(0~1), 그린 뒤에 off를 부른다.
'use strict';
const SMO={o:[],x:[],y:[],n:0,S:[],D:null,d:null,i0:0,i1:0,T:0,t0:0,t1:0,put:false,rx:[],ry:[],sx:[],sy:[],sv:[]};
const SMO_JUMP=70;   // 한 걸음에 이보다 멀리 옮겨졌으면 순간 이동이다. 사이를 그리지 않는다
function smoLists(){ return [drops,waxes,parts,shards,friends,PROJ,SHOTS,RINGS,HEARTS,COLL,MECH.drips,MECH.hot,MECH.marbles,MECH.candles,MECH.keys,PLATS]; }
function smoScalars(){ const L=[[ball,'ang'],[HERO,'ph'],[JEL,'k'],[GOO,'hug']]; if(MECH.chase&&typeof MECH.chase.front==='number') L.push([MECH.chase,'front']); return L; }
SMO.save=function(){ const M=SMO; let n=0; const add=o=>{ if(o&&typeof o.x==='number'&&typeof o.y==='number'&&Math.abs(o.x-cam.x)<1500){ M.o[n]=o; M.x[n]=o.x; M.y[n]=o.y; n++; } };
  add(ball); for(const L of smoLists()) if(L) for(const o of L) add(o); M.n=n; M.o.length=n;
  M.S=smoScalars().map(e=>[e[0],e[1],e[0][e[1]]]); M.T=T;
  // 눌린 땅의 모양: 화면에 보이는 만큼만
  M.i0=clamp(Math.floor((cam.x-1300)/DX),0,N-1); M.i1=clamp(Math.ceil((cam.x+1300)/DX),0,N-1); if(!M.D||M.D.length<M.i1-M.i0+1) M.D=new Float32Array(M.i1-M.i0+64); M.D.set(d.subarray(M.i0,M.i1+1)); M.d=d; };
SMO.on=function(a){ const M=SMO; M.put=false; if(!M.d||a>=1||a<0) return; M.put=true; const b=1-a;
  for(let i=0;i<M.n;i++){ const o=M.o[i], x=o.x, y=o.y, dx=M.x[i]-x, dy=M.y[i]-y; M.rx[i]=x; M.ry[i]=y; if(Math.abs(dx)<SMO_JUMP&&Math.abs(dy)<SMO_JUMP){ o.x=x+dx*b; o.y=y+dy*b; } M.sx[i]=o.x; M.sy[i]=o.y; }
  M.S.forEach((e,i)=>{ const v=e[0][e[1]], q=e[2]-v; e[3]=v; if(Math.abs(q)<(e[1]==='front'?SMO_JUMP:2)) e[0][e[1]]=v+q*b; e[4]=e[0][e[1]]; });
  M.t0=T; if(T>M.T&&T-M.T<STEP*1.5) T=T+(T-M.T)*a; M.t1=T;   // 시계는 앞으로만 민다: 뒤로 돌리면 방금 일어난 일의 '지난 시간'이 음수가 된다
  M.dd=M.d===d; if(M.dd){ const m=M.i1-M.i0+1; if(!M.R||M.R.length<m) M.R=new Float32Array(M.D.length); for(let i=0;i<m;i++){ const v=d[M.i0+i]; M.R[i]=v; const q=M.D[i]-v; if(q) d[M.i0+i]=v+q*b; } } };
// 그리는 동안 누군가 값을 바꿨다면 바뀐 만큼은 살린다
SMO.off=function(){ const M=SMO; if(!M.put) return; M.put=false;
  for(let i=0;i<M.n;i++){ const o=M.o[i]; o.x=o.x===M.sx[i]?M.rx[i]:M.rx[i]+(o.x-M.sx[i]); o.y=o.y===M.sy[i]?M.ry[i]:M.ry[i]+(o.y-M.sy[i]); }
  for(const e of M.S){ const v=e[0][e[1]]; e[0][e[1]]=v===e[4]?e[3]:e[3]+(v-e[4]); }
  T=T===M.t1?M.t0:M.t0+(T-M.t1); if(M.dd&&M.d===d) for(let i=0,m=M.i1-M.i0+1;i<m;i++) d[M.i0+i]=M.R[i]; };

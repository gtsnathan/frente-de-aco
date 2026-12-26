/* ---------- MAPA ---------- */
function mkNoise(sc){const w=Math.ceil(N/sc)+2,a=Array.from({length:w*w},rnd);return(x,y)=>{const fx=x/sc,fy=y/sc,ix=fx|0,iy=fy|0,s=t=>t*t*(3-2*t),u=s(fx-ix),v=s(fy-iy),A=a[iy*w+ix],B=a[iy*w+ix+1],C=a[(iy+1)*w+ix],D=a[(iy+1)*w+ix+1];return A+(B-A)*u+(C-A)*v+(A-B-C+D)*u*v}}
function genMap(cfg){
 rs=(Math.random()*4e9)>>>0;
 terr=new Uint8Array(N*N);ore=new Uint16Array(N*N);bocc=new Int32Array(N*N);
 const n1=mkNoise(7),n2=mkNoise(5),n3=mkNoise(3),L=cfg.layout,th=cfg.trees??.74,rk=cfg.rocks??.86;
 const md=s=>Math.sin((s-63)*.105)*4.5+Math.sin((s-63)*.043)*3.5,dd=(x,y)=>(y-x)+md(x+y);
 const river=L==='river'||L==='bridge',fords=L==='bridge'?[63]:[33,63,93];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let t=n2(x,y)>.64?5:0;
  if(river&&Math.abs(dd(x,y))<2.3)t=1;else if(L==='open'&&cfg.theme!=='desert'&&n2(x,y)<.09)t=1;else if(n1(x,y)>th)t=3;else if(n3(x,y)>rk)t=2;
  terr[idx(x,y)]=t}
 const clr=(cx,cy,r)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y);if(Math.hypot(x-cx,y-cy)<r&&(terr[i]!==1||!river))terr[i]=terr[i]===5?5:0}};
 if(L==='beach'){
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y);
   if(y>=N-5)terr[i]=1;else if(y>=N-11){terr[i]=5;if(y>=N-9&&y<=N-7&&rnd()<.05)terr[i]=2}
   else if(y>=N-13&&y<=N-12){const gap=[10,32,52].some(g=>Math.abs(x-g)<=2);terr[i]=gap?5:(rnd()<.85?2:0)}
   else if(y>=N-16&&terr[i]===1)terr[i]=0}
  clr(E[0],E[1]+20,8);
 }else{
  clr(P[0],P[1],8.5);
  for(const [cx,cy,r] of (cfg.ore||[[17,57,3.2],[4,41,2.6],[21,35,3],[37,59,2.4]]))
   for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){if(!inb(x,y))continue;const i=idx(x,y),d=Math.hypot(x-cx,y-cy);if(d>r||terr[i]===1)continue;if(terr[i]===2||terr[i]===3)terr[i]=0;ore[i]=(160+(1-d/r)*240+rnd()*60)|0}
  if(river)for(const sf of fords)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y),s=x+y;if(Math.abs(s-sf)<=1&&terr[i]===1)terr[i]=4;if(Math.abs(s-sf)<=3&&Math.abs(dd(x,y))<9&&(terr[i]===2||terr[i]===3))terr[i]=0}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(y<x||(y===x&&x>=32)){const i=idx(x,y),j=idx(63-x,63-y);terr[i]=terr[j];ore[i]=ore[j]}
 }
 if(!reach(P,E)){for(let k=0;k<=200;k++){const x=Math.round(P[0]+(E[0]-P[0])*k/200),y=Math.round(P[1]+(E[1]-P[1])*k/200);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!inb(x+a,y+b))continue;const i=idx(x+a,y+b);if(terr[i]===2||terr[i]===3)terr[i]=0;if(terr[i]===1)terr[i]=4}}}
 oreCap=Uint16Array.from(ore);miniColors(cfg);
}
function reach(a,b){const seen=new Uint8Array(N*N),q=[idx(a[0],a[1])];seen[q[0]]=1;while(q.length){const c=q.pop(),x=c%N,y=c/N|0;if(x===b[0]&&y===b[1])return true;for(let k=0;k<4;k++){const nx=x+DX[k],ny=y+DY[k];if(pass(nx,ny)&&!seen[idx(nx,ny)]){seen[idx(nx,ny)]=1;q.push(idx(nx,ny))}}}return false}
function miniColors(cfg){const th=cfg.theme,beach=cfg.layout==='beach';mmCol=[];
 const MG=th==='snow'?[214,220,226]:th==='desert'?[200,170,110]:[88,112,58];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=terr[idx(x,y)];
  mmCol.push(t===1||t===4?(t===4?[130,100,60]:th==='snow'?[90,120,135]:[40,92,118]):t===5||(t===2&&beach&&y>=N-11)?(beach&&y>=N-13?[214,196,140]:th==='snow'?[150,135,120]:[125,104,74]):t===3?(th==='desert'?[110,120,60]:th==='snow'?[50,75,60]:[44,74,34]):t===2?[120,120,112]:MG)}}

/* ---------- ENTRADA ---------- */
const ptrs=new Map();let gest=null,lastTap=null;
const rel=e=>{const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
function center(x,y){cam.x=x;cam.y=y;clampCam()}
function clampCam(){cam.x=clamp(cam.x,2*T,(N-2)*T);cam.y=clamp(cam.y,2*T,(N-2)*T)}
function panPx(dx,dy){const p=34*cam.z;cam.x-=(RGT.x*dx-FWD.x*dy/SP)/p*T;cam.y-=(RGT.z*dx-FWD.z*dy/SP)/p*T;clampCam()}
function zoomAt(sx,sy,f){const w=toW(sx,sy);cam.z=clamp(cam.z*f,.6,2.4);const n=toW(sx,sy);cam.x+=w.x-n.x;cam.y+=w.y-n.y;clampCam()}
const live=()=>G&&!G.over&&!G.demo;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(!live())return;initAudio();try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=rel(e);ptrs.set(e.pointerId,{x:p.x,y:p.y});
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];gest={mode:'pinch',ang:Math.atan2(b.y-a.y,b.x-a.x),d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2,cy:(a.y+b.y)/2}}
 else if(ptrs.size===1)gest={mode:'tap',id:e.pointerId,sx:p.x,sy:p.y,cx:p.x,cy:p.y,btn:e.button,mouse:e.pointerType==='mouse'}});
cv.addEventListener('pointermove',e=>{if(!live())return;const p=rel(e);
 if(e.pointerType==='mouse'&&G.placing&&!ptrs.size){const w=toW(p.x,p.y),d=BD[G.placing];G.ghost=[Math.floor(w.x/T-d.w/2+.5),Math.floor(w.y/T-d.h/2+.5)]}
 if(!ptrs.has(e.pointerId))return;const pr=ptrs.get(e.pointerId),dx=p.x-pr.x,dy=p.y-pr.y;pr.x=p.x;pr.y=p.y;if(!gest)return;
 if(gest.mode==='pinch'&&ptrs.size>=2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),cx=(a.x+b.x)/2,cy=(a.y+b.y)/2;panPx(cx-gest.cx,cy-gest.cy);if(gest.d>0&&d>0)zoomAt(cx,cy,d/gest.d);gest.d=d;gest.cx=cx;gest.cy=cy;const an=Math.atan2(b.y-a.y,b.x-a.x),tw=angD(gest.ang,an);if(Math.abs(tw)>.42){rotateCam(tw>0?-1:1);gest.ang=an}return}
 if(gest.id!==e.pointerId)return;gest.cx=p.x;gest.cy=p.y;
 if(gest.mode==='tap'&&Math.hypot(p.x-gest.sx,p.y-gest.sy)>(gest.mouse?6:11))gest.mode=gest.mouse?(gest.btn===0?'box':'pan'):(G.boxMode?'box':'pan');
 if(gest.mode==='pan')panPx(dx,dy)});
function endPtr(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);if(!gest||!live())return;
 if(gest.mode==='pinch'){if(!ptrs.size)gest=null;return}
 if(gest.id!==e.pointerId)return;
 if(gest.mode==='tap'&&e.type==='pointerup')tap(gest.sx,gest.sy,gest.mouse,gest.btn===2);
 else if(gest.mode==='box'){const x0=Math.min(gest.sx,gest.cx),x1=Math.max(gest.sx,gest.cx),y0=Math.min(gest.sy,gest.cy),y1=Math.max(gest.sy,gest.cy);
  let s=G.units.filter(u=>{if(u.team!==0)return false;const [a,b]=toS(u.x,u.y,.25);return a>=x0&&a<=x1&&b>=y0&&b<=y1});if(s.some(u=>u.k!=='harv'))s=s.filter(u=>u.k!=='harv');G.sel=s;if(s.length){sfx('click');toast(s.length+' selecionadas')}if(!gest.mouse)G.boxMode=false;refreshPanel()}
 gest=null}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('wheel',e=>{e.preventDefault();if(!live())return;const p=rel(e);zoomAt(p.x,p.y,e.deltaY<0?1.12:1/1.12)},{passive:false});
function pick(sx,sy,tol){let best=null,bd=1e9;for(const u of G.units){if(!visP(u))continue;const [a,b]=toS(u.x,u.y,.25),d=Math.hypot(a-sx,b-sy),r=u.d.r*cam.z+tol;if(d<r&&d<bd){bd=d;best=u}}if(best)return best;
 for(const h of [1,.55,.1]){const p=34*cam.z,w=toW(sx,sy+h*CP*p),tx=Math.floor(w.x/T),ty=Math.floor(w.y/T);if(!inb(tx,ty))continue;const id=bocc[idx(tx,ty)];if(id){const b=G.blds.find(b=>b.id===id);if(b&&visP(b))return b}}return null}
function tap(sx,sy,mouse,right){const t=now(),{x:wx,y:wy}=toW(sx,sy);
 if(G.placing){const d=BD[G.placing],tx=Math.floor(wx/T-d.w/2+.5),ty=Math.floor(wy/T-d.h/2+.5);if(right){G.placing=null;refreshPanel();return}
  if(mouse||(G.ghost&&Math.abs(G.ghost[0]-tx)<=(d.w>1?1:0)&&Math.abs(G.ghost[1]-ty)<=(d.h>1?1:0))){const [gx,gy]=mouse?[tx,ty]:G.ghost;if(canPlace(0,G.placing,gx,gy)){spawnBld(0,G.placing,gx,gy);G.teams[0].q.s=null;G.placing=null;G.ghost=null;sfx('ready');refreshPanel()}else{toast('Local inválido');G.ghost=[tx,ty]}}
  else G.ghost=[tx,ty];return}
 const hit=pick(sx,sy,mouse?5:14),su=selU(),tx=clamp(wx/T|0,0,N-1),ty=clamp(wy/T|0,0,N-1);
 if(G.amove&&su.length&&!(hit&&hit.team===0)){groupMove(su.filter(u=>u.k!=='harv'),tx,ty,true);G.amove=false;G.marks.push({x:wx,y:wy,t:0,c:'#ff5040'});sfx('click');refreshPanel();return}
 if(hit&&hit.team===0&&!right){
  if(hit.kind==='b'&&hit.k==='ref'&&su.some(u=>u.k==='harv')){su.filter(u=>u.k==='harv').forEach(u=>{u.hs='ret';u.path=null});G.marks.push({x:hit.x,y:hit.y,t:0,c:'#f3d37a'});return}
  if(hit.kind==='u'&&lastTap&&t-lastTap.t<380&&lastTap.k===hit.k){G.sel=G.units.filter(u=>u.team===0&&u.k===hit.k&&onScreen(u.x,u.y,0));toast(G.sel.length+' × '+nm(0,hit.k))}
  else G.sel=[hit];
  if(hit.kind==='b'&&(hit.k==='bar'||hit.k==='fac')){G.prim[hit.k]=hit;toast(nm(0,hit.k)+' principal · toque no chão para ponto de encontro')}
  lastTap={t,k:hit.k};sfx('click');refreshPanel();return}
 if(hit&&hit.team===1&&su.length){su.forEach(u=>cmdAttack(u,hit));G.marks.push({x:hit.x,y:hit.y,t:0,c:'#ff5040'});sfx('click');return}
 if(su.length){const onOre=ore[idx(tx,ty)]>0;if(onOre&&su.some(u=>u.k==='harv'))su.filter(u=>u.k==='harv').forEach(u=>{u.ot=[tx,ty];setPath(u,tx,ty);u.hs='go'});
  const cu=su.filter(u=>u.k!=='harv'||!onOre);if(cu.length)groupMove(cu,tx,ty,false);G.marks.push({x:wx,y:wy,t:0,c:'#7cf08a'});sfx('click');return}
 const sb=G.sel.length===1&&G.sel[0].kind==='b'?G.sel[0]:null;
 if(sb&&(sb.k==='bar'||sb.k==='fac')){G.rally[sb.k]=[tx,ty];G.prim[sb.k]=sb;toast('Ponto de encontro definido');G.marks.push({x:wx,y:wy,t:0,c:'#7cf08a'});sfx('click');return}
 if(!mouse||!right){G.sel=[];refreshPanel()}}
/* minimapa: girado 45° para coincidir com a câmera */
$('#mm').addEventListener('pointerdown',e=>{if(!live())return;const r=mm.getBoundingClientRect();
 const go=ev=>{const U=((ev.clientX-r.left)/r.width-.5)*N/R2,V=((ev.clientY-r.top)/r.height-.5)*N/R2;center((N/2+U*RGT.x-V*FWD.x)*T,(N/2+U*RGT.z-V*FWD.z)*T)};go(e);
 const up=()=>{removeEventListener('pointermove',go);removeEventListener('pointerup',up)};addEventListener('pointermove',go);addEventListener('pointerup',up)});
const mmOff=document.createElement('canvas');mmOff.width=mmOff.height=N;const mmo=mmOff.getContext('2d'),mmImg=mmo.createImageData(N,N);
function drawMini(){const radar=G.blds.some(b=>b.team===0&&b.k==='rad')&&G.teams[0].use<=G.teams[0].pw;$('#noradar').style.display=radar?'none':'grid';if(!radar)return;
 const D=mmImg.data;for(let i=0;i<N*N;i++){const c=explored[i]?(ore[i]?[190,150,80]:mmCol[i]):[0,0,0];D[i*4]=c[0];D[i*4+1]=c[1];D[i*4+2]=c[2];D[i*4+3]=255}
 const put=(x,y,c)=>{if(!inb(x,y))return;const i=idx(x,y)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2]};const col=[[110,170,255],[255,80,64]];
 for(const b of G.blds)if(visP(b))for(let y=b.ty;y<b.ty+b.h;y++)for(let x=b.tx;x<b.tx+b.w;x++)put(x,y,col[b.team]);
 for(const u of G.units)if(visP(u)){const x=u.x/T|0,y=u.y/T|0,c=u.team?[255,120,100]:[190,225,255];put(x,y,c);put(x+1,y,c);put(x,y+1,c)}
 mmo.putImageData(mmImg,0,0);const c=mctx,S=mm.width/N;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,mm.width,mm.height);c.imageSmoothingEnabled=false;
 {const k=S*R2,a=RGT.x*k,b=-FWD.x*k,d=RGT.z*k,f=-FWD.z*k;c.setTransform(a,b,d,f,mm.width/2-(a+d)*N/2,mm.height/2-(b+f)*N/2)}c.drawImage(mmOff,0,0);
 c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();[[0,0],[vw,0],[vw,vh],[0,vh]].forEach(([a,b],i)=>{const w=toW(a,b);c[i?'lineTo':'moveTo'](w.x/T,w.y/T)});c.closePath();c.stroke();
 for(const w of G.wells){if(!explored[idx(w.tx,w.ty)])continue;c.fillStyle=w.owner<0?'#f3d37a':w.owner?'#ff5040':'#6eaaff';c.fillRect(w.tx-1,w.ty-1,3,3)}
 for(const m of G.marks)if(m.big){c.strokeStyle=m.c;c.beginPath();c.arc(m.x/T,m.y/T,2+m.t*4,0,7);c.stroke()}}
const keys=new Set();
addEventListener('keydown',e=>{if(!live())return;const k=e.key.toLowerCase();keys.add(k);
 if(k==='escape'){if(paused)togglePause();else if(G.placing)G.placing=null;else{G.sel=[];G.amove=false}refreshPanel()}
 if(k==='p')togglePause();if(k==='h')center(P[0]*T,P[1]*T);if(k==='g')$('#aAm').click();if(k==='q')rotateCam(-1);if(k==='e')rotateCam(1);if(k==='x')$('#aStop').click();if(k==='t')$('#aAll').click();if(k==='f')$('#bSpd').click()});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('resize',()=>{sizeDirty=true;if(G)clampCam()});

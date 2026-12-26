/* ---------- POÇOS DE PETRÓLEO ---------- */
const WELL_INC=6,WELL_R=2.3,WELL_TIME=5;
function initWells(cfg){G.wells=[];
 if(!cfg.demo&&!cfg.player.cy)return;
 const tg=cfg.wells||(P[0]===32&&P[1]===32?[[19,33],[45,33],[32,17]]:[[20,48],[44,16],[22,22],[41,41]]);
 const free=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X=x+a,Y=y+b;if(!inb(X,Y))return false;const i=idx(X,Y);if(!(terr[i]===0||terr[i]===5)||ore[i]||bocc[i])return false}
  return !G.units.some(u=>Math.hypot(u.x/T-x-.5,u.y/T-y-.5)<2)&&!G.blds.some(o=>Math.hypot(o.x/T-x-.5,o.y/T-y-.5)<4.5)&&!G.wells.some(w=>Math.hypot(w.tx-x,w.ty-y)<8)};
 const home=nearFree(P[0],P[1],P[0],P[1])||P;
 for(const [gx,gy] of tg){let done=false;for(let r=0;r<9&&!done;r++)for(let y=gy-r;y<=gy+r&&!done;y++)for(let x=gx-r;x<=gx+r&&!done;x++){if(Math.max(Math.abs(x-gx),Math.abs(y-gy))!==r||!free(x,y)||!reach(home,[x+1,y]))continue;
   bocc[idx(x,y)]=-1;G.wells.push({tx:x,ty:y,x:(x+.5)*T,y:(y+.5)*T,owner:-1,p:0,by:-1});done=true}}}
const canCapture=u=>!u.dead&&(u.d.arm===0||u.k==='jeep');
function updWells(dt){for(const w of G.wells){
  const n=[0,0];for(const u of G.units)if(canCapture(u)&&Math.hypot(u.x-w.x,u.y-w.y)<WELL_R*T)n[u.team]++;
  const t=n[0]&&!n[1]?0:n[1]&&!n[0]?1:-1;
  if(t>=0&&t!==w.owner){if(w.by!==t){w.by=t;w.p=0}w.p+=dt*Math.min(2,.6+n[t]*.4);
   if(w.p>=WELL_TIME){const lost=w.owner===0;w.owner=t;w.p=0;w.by=-1;G.marks.push({x:w.x,y:w.y,t:0,c:t?'#ff4030':'#7cf08a',big:1});
     if(t===0){say('Poço de petróleo capturado','oil',1);sfx('ready')}else if(lost)say('Perdemos um poço de petróleo','oil2',1)}}
  else if(!n[0]&&!n[1]||t===w.owner){w.p=Math.max(0,w.p-dt);if(!w.p)w.by=-1}
  if(w.owner>=0){const tm=G.teams[w.owner];tm.cr+=WELL_INC*tm.inc*dt}}}
/* o inimigo manda infantaria capturar os poços do lado dele */
function aiWells(){if(!G.cfg.enemy.ai.waves||G.t<45)return;
 G.wells.forEach((w,i)=>{if(w.owner===1)return;
  const de=Math.hypot(w.tx-E[0],w.ty-E[1]),dp=Math.hypot(w.tx-P[0],w.ty-P[1]);if(de>dp+4&&G.t<300)return;
  let u=G.units.find(u=>u.team===1&&!u.dead&&u.job===i+1);
  if(!u){u=G.units.find(u=>u.team===1&&!u.dead&&!u.wave&&!u.job&&canCapture(u)&&u.d.wpn&&!u.tgt);if(!u)return;u.job=i+1}
  if(u.cmd==='idle'&&!u.tgt&&Math.hypot(u.x-w.x,u.y-w.y)>WELL_R*T*.8)groupMove([u],w.tx,w.ty,true)})}

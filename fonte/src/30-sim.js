/* ---------- ENTIDADES ---------- */
function newGame(cfg,diff){
 P=cfg.P||[8,53];E=cfg.E||[55,10];
 G={t:0,diff,cfg,fac:cfg.fac,units:[],blds:[],shots:[],fx:[],decals:[],marks:[],uid:0,sel:[],placing:null,ghost:null,amove:false,boxMode:false,over:false,speed:1,demo:!!cfg.demo,threat:1,evNext:0,
  teams:[0,1].map(i=>({i,cr:i?(cfg.enemy.cr?cfg.enemy.cr[diff]:[3500,5000,7000][diff]):(cfg.player.cr??5000),pw:0,use:0,q:{s:null,inf:[],veh:[]},inc:i?[.7,1,1.4][diff]:1})),
  prim:{bar:null,fac:null},rally:{bar:null,fac:null},ai:{wave:0,lastAtk:null,lastAtkT:-99,nextWave:cfg.enemy.ai.first?cfg.enemy.ai.first[diff]:9e9},
  stats:{kills:0,lost:0},lastAlert:-99,evI:0,wvI:0,wvT:cfg.waves?cfg.waves.start:9e9,sellArm:0,acc:{rev:0,ai:0,end:0,ore:0,mm:0,ui:0}};
 genMap(cfg);explored=new Uint8Array(N*N);
 const pl=cfg.player,en=cfg.enemy;
 if(pl.cy)forcePlace(0,'cy',P[0]-1,P[1]-1);
 for(const [k,dx,dy] of (pl.blds||[]))forcePlace(0,k,P[0]+dx,P[1]+dy);
 for(const [k,dx,dy] of (en.rel||[]))forcePlace(1,k,E[0]+dx,E[1]+dy);
 for(const [k,x,y] of (en.abs||[]))forcePlace(1,k,x,y);
 const absP=cfg.layout==='beach';
 for(const [pt,comp] of (pl.groups||[]))spawnGroup(0,comp,absP?pt:[P[0]+pt[0],P[1]+pt[1]]);
 for(const [pt,comp] of (en.groups||[]))spawnGroup(1,comp,(en.rel&&Math.abs(pt[0])<15&&Math.abs(pt[1])<15)?[E[0]+pt[0],E[1]+pt[1]]:pt);
 if(cfg.skirm){spawnGroup(0,[['mt',2],['inf',3]],[P[0]+3,P[1]-4]);spawnGroup(1,[['mt',2],['inf',3]],[E[0]-3,E[1]+4])}
 $('#toast').innerHTML='';cam.z=Math.min(innerWidth,innerHeight)<600?1.05:1.3;center(P[0]*T,(P[1]-1)*T);reveal();initWells(cfg);GFX.buildMap(cfg);evInit();paused=false;
 if(G.demo)return;tab='s';buildPanel();
 const g0=G;setTimeout(()=>{if(G===g0)say(cfg.player.cy?'Comandante, organize a base':'Comandante, avançar!')},700);
}
function forcePlace(tm,k,tx,ty){const d=BD[k];
 for(let r=0;r<8;r++)for(let y=ty-r;y<=ty+r;y++)for(let x=tx-r;x<=tx+r;x++){if(Math.max(Math.abs(x-tx),Math.abs(y-ty))!==r)continue;let ok=x>=0&&y>=0&&x+d.w<=N&&y+d.h<=N;
  for(let yy=y;yy<y+d.h&&ok;yy++)for(let xx=x;xx<x+d.w;xx++){const i=idx(xx,yy);if(!(terr[i]===0||terr[i]===5)||ore[i]||bocc[i]){ok=false;break}}
  if(ok)return spawnBld(tm,k,x,y,true)}
 return null}
function spawnGroup(tm,comp,pt){const out=[];for(const [k,n] of comp)for(let i=0;i<Math.floor(n);i++){const f=nearFree(clamp(pt[0]+((Math.random()*5)|0)-2,0,N-1),clamp(pt[1]+((Math.random()*3)|0)-1,0,N-1),pt[0],pt[1]);if(f){const u=mkUnit(tm,k,(f[0]+.3+Math.random()*.4)*T,(f[1]+.3+Math.random()*.4)*T);out.push(u)}}return out}
function spawnBld(tm,k,tx,ty,inst){const d=BD[k];
 const b={id:++G.uid,kind:'b',team:tm,k,tx,ty,w:d.w,h:d.h,hp:d.hp,max:d.hp,x:(tx+d.w/2)*T,y:(ty+d.h/2)*T,cd:0,scan:0,ta:tm?2.3:-.8,tgt:null,born:inst?-9:G.t,dead:false,rep:false,hitT:-9};
 for(let y=ty;y<ty+d.h;y++)for(let x=tx;x<tx+d.w;x++)bocc[idx(x,y)]=b.id;
 G.blds.push(b);calcPower(tm);
 for(const u of G.units){const ux=u.x/T|0,uy=u.y/T|0;if(inb(ux,uy)&&bocc[idx(ux,uy)]){const f=nearFree(ux,uy,ux,uy);if(f){u.x=(f[0]+.5)*T;u.y=(f[1]+.5)*T;u.path=null}}}
 if(k==='ref'&&!inst){const dk=dock(b);const u=mkUnit(tm,'harv',(dk[0]+.5)*T,(dk[1]+.5)*T);u.a=Math.PI/2}
 return b}
function mkUnit(tm,k,x,y){const d=UDF[G.fac[tm]][k];
 const u={id:++G.uid,kind:'u',team:tm,k,d,x,y,hp:d.hp,max:d.hp,a:tm?Math.PI*.75:-Math.PI/2,ta:tm?Math.PI*.75:-Math.PI/2,path:null,pi:0,cmd:'idle',tgt:null,cd:0,scan:Math.random()*.4,repath:0,cargo:0,hs:'seek',mt:0,home:{x,y},dest:null,dead:false,moving:false,sx:x,sy:y,st:0,stk:0,hitT:-9};
 G.units.push(u);return u}
function calcPower(tm){const t=G.teams[tm];t.pw=0;t.use=0;for(const b of G.blds)if(b.team===tm&&!b.dead){const p=BD[b.k].pw;if(p>0)t.pw+=p;else t.use-=p}}
const has=(tm,k)=>G.blds.some(b=>b.team===tm&&b.k===k&&!b.dead);
const cnt=(tm,k)=>G.blds.filter(b=>b.team===tm&&b.k===k&&!b.dead).length;
const costOf=(tm,k)=>BD[k]?BD[k].cost:UDF[G.fac[tm]][k].cost;
function reqMet(tm,k){const d=BD[k]||UD[k];if(BD[k]&&!has(tm,'cy'))return false;if(UD[k]&&!has(tm,d.from))return false;return (d.req||[]).every(r=>has(tm,r))}
function lockMsg(tm,k){const d=BD[k]||UD[k];if(BD[k]&&!has(tm,'cy'))return 'Sem Quartel-General';if(UD[k]&&!has(tm,d.from))return 'Requer '+nm(tm,d.from);const m=(d.req||[]).find(r=>!has(tm,r));return m?'Requer '+nm(tm,m):''}
function dock(r){const x=r.tx+1,y=r.ty+r.h;if(pass(x,y))return [x,y];return nearFree(x,y,x,y)||[x,y]}
function nearFree(gx,gy,fx,fy){for(let r=0;r<14;r++){let best=null,bd=1e9;for(let y=gy-r;y<=gy+r;y++)for(let x=gx-r;x<=gx+r;x++){if(Math.max(Math.abs(x-gx),Math.abs(y-gy))!==r)continue;if(!pass(x,y))continue;const d=(x-fx)**2+(y-fy)**2;if(d<bd){bd=d;best=[x,y]}}if(best)return best}return null}

/* ---------- CAMINHOS ---------- */
const gS=new Float32Array(N*N),fromA=new Int32Array(N*N),stamp=new Uint32Array(N*N),closedS=new Uint32Array(N*N);let gen=0;
function hpush(h,n){h.push(n);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}}
function hpop(h){const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return top}
function findPath(sx,sy,gx,gy){
 sx=clamp(sx,0,N-1);sy=clamp(sy,0,N-1);gx=clamp(gx,0,N-1);gy=clamp(gy,0,N-1);
 if(!pass(gx,gy)){const f=nearFree(gx,gy,sx,sy);if(!f)return null;gx=f[0];gy=f[1]}
 if(sx===gx&&sy===gy)return [];
 gen++;const heap=[],s=idx(sx,sy),goal=idx(gx,gy);
 const h=(x,y)=>{const a=Math.abs(x-gx),b=Math.abs(y-gy);return Math.max(a,b)+.414*Math.min(a,b)};
 gS[s]=0;stamp[s]=gen;fromA[s]=-1;hpush(heap,[h(sx,sy),s]);let best=s,bestH=1e9,exp=0;
 while(heap.length){const cur=hpop(heap)[1];if(closedS[cur]===gen)continue;closedS[cur]=gen;if(cur===goal){best=cur;break}
  const cx=cur%N,cy=cur/N|0,hh=h(cx,cy);if(hh<bestH){bestH=hh;best=cur}if(++exp>5000)break;
  for(let k=0;k<8;k++){const dx=DX[k],dy=DY[k],nx=cx+dx,ny=cy+dy;if(!pass(nx,ny))continue;if(dx&&dy&&(!pass(cx+dx,cy)||!pass(cx,cy+dy)))continue;
   const ni=idx(nx,ny);if(closedS[ni]===gen)continue;const ng=gS[cur]+(dx&&dy?1.414:1);if(stamp[ni]!==gen||ng<gS[ni]){stamp[ni]=gen;gS[ni]=ng;fromA[ni]=cur;hpush(heap,[ng+h(nx,ny),ni])}}}
 const path=[];let c=best;while(c!==s&&c!==-1){path.push([c%N,c/N|0]);c=fromA[c]}return path.reverse()}
function setPath(u,tx,ty){u.path=findPath(u.x/T|0,u.y/T|0,tx,ty);u.pi=0;u.stk=0;if(u.path&&!u.path.length)u.path=null}
function groupMove(us,tx,ty,am){
 tx=clamp(tx,0,N-1);ty=clamp(ty,0,N-1);const st=pass(tx,ty)?[tx,ty]:nearFree(tx,ty,tx,ty);if(!st||!us.length)return;
 const spots=[],seen=new Set([idx(st[0],st[1])]),q=[st];
 while(q.length&&spots.length<us.length){const c=q.shift();spots.push(c);for(let k=0;k<8;k++){const nx=c[0]+DX[k],ny=c[1]+DY[k],i=idx(nx,ny);if(pass(nx,ny)&&!seen.has(i)){seen.add(i);q.push([nx,ny])}}}
 us=[...us].sort((a,b)=>Math.hypot(a.x/T-tx,a.y/T-ty)-Math.hypot(b.x/T-tx,b.y/T-ty));
 us.forEach((u,i)=>{const sp=spots[Math.min(i,spots.length-1)];u.cmd=am?'amove':'move';u.tgt=null;u.dest=sp;setPath(u,sp[0],sp[1]);if(u.k==='harv')u.hs='manual'})}
function cmdAttack(u,t){if(!u.d.wpn)return;u.cmd='attack';u.tgt=t;u.path=null;u.repath=0}
function tileNear(t,u){if(t.kind==='u')return [t.x/T|0,t.y/T|0];let best=[t.tx,t.ty],bd=1e9;
 for(let y=t.ty-1;y<=t.ty+t.h;y++)for(let x=t.tx-1;x<=t.tx+t.w;x++){if(!pass(x,y))continue;const d=(x+.5-u.x/T)**2+(y+.5-u.y/T)**2;if(d<bd){bd=d;best=[x,y]}}return best}
function distTo(a,t){if(t.kind==='b'){const x0=t.tx*T,y0=t.ty*T,x1=x0+t.w*T,y1=y0+t.h*T;return Math.hypot(Math.max(x0-a.x,0,a.x-x1),Math.max(y0-a.y,0,a.y-y1))}return Math.hypot(t.x-a.x,t.y-a.y)}
function aimPt(t,a){if(t.kind==='u')return {x:t.x,y:t.y};return {x:clamp(a.x,t.tx*T+6,(t.tx+t.w)*T-6),y:clamp(a.y,t.ty*T+6,(t.ty+t.h)*T-6)}}
function findEnemy(src,rng,incB,minR=0){let best=null,bd=rng;const pv=src.team===0;
 for(const u of G.units){if(u.dead||u.team===src.team||(pv&&!visP(u)))continue;const d0=Math.hypot(u.x-src.x,u.y-src.y);if(d0<minR)continue;const d=d0+(u.k==='harv'?T:0);if(d<bd){bd=d;best=u}}
 if(!best&&incB)for(const b of G.blds){if(b.dead||b.team===src.team||(pv&&!visP(b)))continue;const d=distTo(src,b);if(d<minR)continue;if(d<bd){bd=d;best=b}}
 return best}

/* ---------- ATUALIZAÇÃO ---------- */
function production(tm,dt){const t=G.teams[tm],sp=t.use>t.pw?.45:1;
 const s=t.q.s;if(s&&!s.ready&&!s.hold&&has(tm,'cy'))adv(t,s,dt*sp,()=>{s.ready=true;if(tm===0){say('Construção concluída');sfx('ready')}else aiPlace(s)});
 for(const cat of ['inf','veh']){const it=t.q[cat][0];if(!it)continue;const from=cat==='inf'?'bar':'fac',n=cnt(tm,from);if(!n)continue;adv(t,it,dt*sp*(1+.4*(n-1)),()=>{t.q[cat].shift();spawnFrom(tm,it.k)})}}
function adv(t,it,dt,done){const need=it.cost*dt/it.T;if(t.cr>=need){t.cr-=need;it.paid+=need;it.t+=dt;if(it.t>=it.T)done()}else if(t.i===0)say('Suprimentos insuficientes','nf',8)}
function mkItem(tm,k){const c=costOf(tm,k);return {k,cost:c,T:Math.max(3,c/75),t:0,paid:0,ready:false,hold:false}}
function startStruct(tm,k){G.teams[tm].q.s=mkItem(tm,k);if(tm===0)say('Construindo','bld',1)}
function queueUnit(tm,k){const cat=UD[k].from==='bar'?'inf':'veh',q=G.teams[tm].q[cat];if(q.length>=8)return false;q.push(mkItem(tm,k));return true}
function spawnFrom(tm,k){const from=UD[k].from;let b=tm===0&&G.prim[from]&&!G.prim[from].dead?G.prim[from]:G.blds.find(x=>x.team===tm&&x.k===from&&!x.dead);if(!b)return;
 const sx=b.tx+(b.w>>1),sy=b.ty+b.h,f=nearFree(sx,sy,sx,sy);if(!f)return;const u=mkUnit(tm,k,(f[0]+.5)*T,(f[1]+.5)*T);u.a=u.ta=Math.PI/2;
 if(k!=='harv'){const rp=tm===0&&G.rally[from];if(rp){u.cmd='move';const r=nearFree(rp[0]+((Math.random()*3)|0)-1,rp[1]+((Math.random()*3)|0)-1,rp[0],rp[1]);if(r)setPath(u,r[0],r[1])}
  else{const r=nearFree(sx+((Math.random()*5)|0)-2,sy+2+((Math.random()*2)|0),sx,sy);if(r){u.cmd='move';setPath(u,r[0],r[1])}}}
 if(tm===0){say('Unidade pronta','up',2);sfx('ready')}}
function updUnit(u,dt){const d=u.d;u.cd-=dt;u.scan-=dt;u.moving=false;
 if(u.k==='harv')harvLogic(u,dt);
 else if(d.heal){u.repath-=dt;
  if(u.scan<=0){u.scan=.5;let best=null,bd=6*T;for(const o of G.units)if(o.team===u.team&&!o.dead&&o!==u&&o.d.arm===0&&o.hp<o.max){const dd=Math.hypot(o.x-u.x,o.y-u.y);if(dd<bd){bd=dd;best=o}}u.htgt=best}
  const h=u.htgt;if(h&&!h.dead&&h.hp<h.max){const dd=Math.hypot(h.x-u.x,h.y-u.y);if(dd<1.6*T){h.hp=Math.min(h.max,h.hp+d.heal*dt);u.path=null;u.a=Math.atan2(h.y-u.y,h.x-u.x);if(Math.random()<dt*3)GFX.heal(h.x,h.y)}
   else if(u.cmd!=='move'&&u.repath<=0){u.repath=1;setPath(u,h.x/T|0,h.y/T|0)}}}
 else{
  if(u.tgt&&u.tgt.dead){u.tgt=null;u.path=null;if(u.cmd==='attack'){u.cmd='idle';u.home={x:u.x,y:u.y}}}
  const w=WD[d.wpn],minR=(w.min||0)*T;
  if(!u.tgt&&u.cmd!=='move'&&u.scan<=0){u.scan=.35+Math.random()*.2;u.tgt=findEnemy(u,(u.cmd==='amove'?Math.max(d.sight,w.rng):w.rng+1.2)*T,true,minR);if(u.tgt)u.path=null}
  if(u.tgt){const dist=distTo(u,u.tgt),p=aimPt(u.tgt,u),ang=Math.atan2(p.y-u.y,p.x-u.x);
   if(dist<minR){u.tgt=null;u.scan=1}
   else{if(d.arm===0||d.fixed){if(!u.moving)u.a=d.fixed?turn(u.a,ang,3*dt):ang;u.ta=u.a}else u.ta=turn(u.ta,ang,5*dt);
    if(dist<=w.rng*T){u.path=null;if(u.cd<=0&&Math.abs(angD(u.ta,ang))<.2){fire(u,u.tgt,w);u.cd=w.rof*(.9+Math.random()*.2)}}
    else{if(u.cmd==='idle'&&Math.hypot(u.x-u.home.x,u.y-u.home.y)>7*T){u.tgt=null;setPath(u,u.home.x/T|0,u.home.y/T|0)}
     else{u.repath-=dt;if(u.repath<=0||!u.path){u.repath=1.1;const tt=tileNear(u.tgt,u);setPath(u,tt[0],tt[1])}}}}
  }else if(d.arm===1)u.ta=turn(u.ta,u.a,3*dt);
 }
 if(u.path)follow(u,dt,d);
 else if(u.cmd==='amove'&&!u.tgt){if(u.dest&&Math.hypot(u.x/T-u.dest[0]-.5,u.y/T-u.dest[1]-.5)>1.5&&u.stk<3)setPath(u,u.dest[0],u.dest[1]);else{u.cmd='idle';u.home={x:u.x,y:u.y}}}
 u.st+=dt;if(u.st>1.4){u.st=0;if(u.path&&Math.hypot(u.x-u.sx,u.y-u.sy)<5){u.stk++;const last=u.path[u.path.length-1];if(u.stk>=3){u.path=null;if(u.cmd==='move'){u.cmd='idle';u.home={x:u.x,y:u.y}}}else setPath(u,last[0],last[1])}u.sx=u.x;u.sy=u.y}
}
function follow(u,dt,d){const wp=u.path[u.pi];if(!wp){u.path=null;return}
 if(!pass(wp[0],wp[1])){const last=u.path[u.path.length-1];setPath(u,last[0],last[1]);return}
 const tx=(wp[0]+.5)*T,ty=(wp[1]+.5)*T,dx=tx-u.x,dy=ty-u.y,dist=Math.hypot(dx,dy);
 if(dist<4){u.pi++;if(u.pi>=u.path.length){u.path=null;if(u.cmd==='move'){u.cmd='idle';u.home={x:u.x,y:u.y}}}return}
 const des=Math.atan2(dy,dx);
 if(d.arm===1){u.a=turn(u.a,des,5.5*dt);if(Math.abs(angD(u.a,des))>.7)return}else u.a=des;
 const mv=Math.min(d.spd*T*dt,dist);u.x+=dx/dist*mv;u.y+=dy/dist*mv;u.moving=true}
function nearestOre(u){let best=null,bd=1e9;const ox=u.x/T,oy=u.y/T;
 const taken=new Set(G.units.filter(h=>h!==u&&h.k==='harv'&&!h.dead&&h.ot).map(h=>idx(h.ot[0],h.ot[1])));
 for(let i=0;i<N*N;i++){if(ore[i]<20||taken.has(i))continue;const x=i%N,y=i/N|0,d=(x-ox)**2+(y-oy)**2;if(d<bd){bd=d;best=[x,y]}}return best}
function nearestRef(u){let best=null,bd=1e9;for(const b of G.blds)if(b.team===u.team&&b.k==='ref'&&!b.dead){const d=Math.hypot(b.x-u.x,b.y-u.y);if(d<bd){bd=d;best=b}}return best}
function harvLogic(u,dt){const t=G.teams[u.team];
 switch(u.hs){
  case 'manual':if(!u.path)u.hs=u.cargo>=500?'ret':'seek';break;
  case 'seek':if(u.cargo>=500){u.hs='ret';break}if(!u.path){const o=nearestOre(u);if(!o){if(u.cargo>0)u.hs='ret';break}u.ot=o;setPath(u,o[0],o[1]);u.hs='go'}break;
  case 'go':if(!u.path){const ti=idx(u.x/T|0,u.y/T|0);if(ore[ti]>0){u.hs='mine';u.mt=.3}else u.hs='seek'}else if(ore[idx(u.ot[0],u.ot[1])]<=0){u.path=null;u.hs='seek'}break;
  case 'mine':u.mt-=dt;if(u.mt<=0){u.mt=.45;const ti=idx(u.x/T|0,u.y/T|0),take=Math.min(25,ore[ti],500-u.cargo);ore[ti]-=take;u.cargo+=take;
   if(u.cargo>=500)u.hs='ret';else if(ore[ti]<=0){u.ot=null;u.hs='seek'}}break;
  case 'ret':{const r=nearestRef(u);if(!r){u.hs='wait';break}u.ref=r;const dk=dock(r);setPath(u,dk[0],dk[1]);u.hs='toref';u.ot=null}break;
  case 'toref':if(u.ref.dead){u.hs='ret';break}if(!u.path){const dk=dock(u.ref);if(Math.abs((u.x/T|0)-dk[0])<=1&&Math.abs((u.y/T|0)-dk[1])<=1){u.hs='unload';u.mt=.2}else u.hs='ret'}break;
  case 'unload':u.mt-=dt;if(u.mt<=0){u.mt=.12;const g=Math.min(50,u.cargo);u.cargo-=g;t.cr+=g*t.inc;if(u.cargo<=0)u.hs='seek'}break;
  case 'wait':if(nearestRef(u))u.hs='ret';break;
 }}
function updBld(b,dt){const d=BD[b.k],t=G.teams[b.team];
 if(d.wpn&&t.use<=t.pw){const w=WD[d.wpn];b.cd-=dt;b.scan-=dt;
  if(b.tgt&&(b.tgt.dead||Math.hypot(b.tgt.x-b.x,b.tgt.y-b.y)>w.rng*T))b.tgt=null;
  if(!b.tgt&&b.scan<=0){b.scan=.4;b.tgt=findEnemy(b,w.rng*T,false)}
  if(b.tgt){const ang=Math.atan2(b.tgt.y-b.y,b.tgt.x-b.x);b.ta=turn(b.ta,ang,3*dt);if(b.cd<=0&&Math.abs(angD(b.ta,ang))<.15){fire(b,b.tgt,w);b.cd=w.rof}}}
 if(b.rep){if(b.hp>=b.max)b.rep=false;else{const c=(d.cost||2000)*.03*dt;if(t.cr>=c){t.cr-=c;b.hp=Math.min(b.max,b.hp+b.max*.05*dt);if(Math.random()<dt*3)GFX.heal(b.x+(Math.random()-.5)*b.w*T*.6,b.y)}}}
}
function fire(s,t,w){const p=aimPt(t,s),ang=Math.atan2(p.y-s.y,p.x-s.x),L=s.kind==='b'?16:s.k==='hv'?18:s.k==='mt'||s.k==='art'?14:8;
 const mx=s.x+Math.cos(ang)*L,my=s.y+Math.sin(ang)*L;
 GFX.muzzle(s,mx,my,ang,w);
 if(w.kind==='bullet'){GFX.tracer(s,t,mx,my,p.x+(Math.random()-.5)*6,p.y+(Math.random()-.5)*6);dmg(t,w.dmg,w,s);sfx('mg',s.x,s.y)}
 else{let tx=p.x,ty=p.y;if(w.scat){const a=Math.random()*6.28,r=Math.random()*w.scat;tx+=Math.cos(a)*r;ty+=Math.sin(a)*r}
  G.shots.push({x:mx,y:my,t,tx,ty,spd:w.spd*T,w,src:s,kind:w.kind,d0:Math.hypot(tx-mx,ty-my)});sfx(w.kind==='arty'?'shell':w.kind,s.x,s.y)}}
function dmg(t,v,w,src){if(t.dead)return;const arm=t.kind==='b'?2:t.d.arm;t.hp-=v*w.mul[arm];t.hitT=G.t;
 if(t.team===1&&src&&!src.dead){G.ai.lastAtk=src;G.ai.lastAtkT=G.t}
 if(t.team===0&&t.kind==='b'&&G.t-G.lastAlert>25){G.lastAlert=G.t;say('Nossa base está sob ataque');G.marks.push({x:t.x,y:t.y,t:0,c:'#ff4030',big:1})}
 if(t.kind==='u'&&t.d.wpn&&!t.tgt&&t.cmd!=='move'&&src&&!src.dead&&src.team!==t.team)t.tgt=src;
 if(t.hp<=0)kill(t,src)}
function boom(x,y,s){GFX.boom(x,y,s)}
function kill(t,src){t.dead=true;GFX.onKill(t);
 if(t.kind==='u'){const big=t.d.arm===1;boom(t.x,t.y,big?(t.k==='harv'||t.k==='hv'?2.2:1.6):.5);if(big)GFX.scorch(t.x,t.y,14);sfx(big?'boom':'mg',t.x,t.y)}
 else{for(let y=t.ty;y<t.ty+t.h;y++)for(let x=t.tx;x<t.tx+t.w;x++)bocc[idx(x,y)]=0;const g=G;
  for(let k=0;k<t.w*t.h;k++)setTimeout(()=>{if(G===g)boom(t.tx*T+Math.random()*t.w*T,t.ty*T+Math.random()*t.h*T,2)},k*120);
  GFX.scorch(t.x,t.y,t.w*T*.6);calcPower(t.team);sfx('boom',t.x,t.y);
  if(t.team===0)say('Estrutura perdida','sl',6);if(t.team===1&&t.k==='cy')say('Quartel-General inimigo destruído')}
 if(t.team===1&&src&&src.team===0)G.stats.kills++;if(t.team===0)G.stats.lost++}
function splash(x,y,R,v,w,src){for(const u of G.units)if(!u.dead&&u.team!==src.team){const d=Math.hypot(u.x-x,u.y-y);if(d<R)dmg(u,v*(1-d/R*.6),w,src)}
 for(const b of G.blds)if(!b.dead&&b.team!==src.team&&distTo({x,y},b)<R*.4)dmg(b,v,w,src)}
function updShots(dt){for(const s of G.shots){
 if(s.kind==='rocket'&&!s.t.dead){const p=aimPt(s.t,s);s.tx=p.x;s.ty=p.y;GFX.trail(s)}
 const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy),mv=s.spd*dt;
 if(d<=mv){s.dead=true;
  if(s.kind==='arty'){boom(s.tx,s.ty,1.4);sfx('boom',s.tx,s.ty);GFX.scorch(s.tx,s.ty,11);splash(s.tx,s.ty,s.w.splash,s.w.dmg,s.w,s.src)}
  else{boom(s.tx,s.ty,s.kind==='rocket'?.7:.6);sfx('hit',s.tx,s.ty);if(!s.t.dead&&distTo({x:s.tx,y:s.ty},s.t)<(s.t.kind==='b'?10:18))dmg(s.t,s.w.dmg,s.w,s.src);
   for(const u of G.units)if(!u.dead&&u!==s.t&&u.team!==s.src.team&&Math.hypot(u.x-s.tx,u.y-s.ty)<16)dmg(u,s.w.dmg*.35,s.w,s.src)}}
 else{s.x+=dx/d*mv;s.y+=dy/d*mv}}
 G.shots=G.shots.filter(s=>!s.dead)}
function separate(){const us=G.units;for(let i=0;i<us.length;i++){const a=us[i];if(a.dead)continue;const ra=a.d.r;
 for(let j=i+1;j<us.length;j++){const b=us[j];if(b.dead)continue;const r=(ra+b.d.r)*.72;let dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>r||Math.abs(dy)>r)continue;let d=Math.hypot(dx,dy);if(d>=r)continue;
  if(d<.01){dx=Math.random()-.5;dy=Math.random()-.5;d=Math.hypot(dx,dy)}const p=(r-d)*.25,nx=dx/d*p,ny=dy/d*p,wa=a.moving&&!b.moving?.3:1,wb=b.moving&&!a.moving?.3:1;
  if(pass((a.x-nx*wa)/T|0,(a.y-ny*wa)/T|0)){a.x-=nx*wa;a.y-=ny*wa}if(pass((b.x+nx*wb)/T|0,(b.y+ny*wb)/T|0)){b.x+=nx*wb;b.y+=ny*wb}}}}
function reveal(){fogDirty=true;for(const e of [...G.units,...G.blds]){if(e.team!==0||e.dead)continue;const r=e.kind==='b'?BD[e.k].sight:e.d.sight,cx=e.x/T,cy=e.y/T;
 for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(inb(x,y)&&(x+.5-cx)**2+(y+.5-cy)**2<=r*r)explored[idx(x,y)]=1}}
const enemyBare=()=>G.cfg.win!=='survive'&&!G.blds.some(b=>b.team===1&&!b.dead);
const visP=e=>e.team===0||enemyBare()||explored[idx(clamp(e.x/T|0,0,N-1),clamp(e.y/T|0,0,N-1))];

/* ---------- IA ---------- */
function aiPlace(s){const k=s.k,d=BD[k],my=G.blds.filter(b=>b.team===1&&!b.dead),cy=my.find(b=>b.k==='cy')||my[0];if(!cy)return;
 const cx=cy.tx+1,cyy=cy.ty+1,fr=[cx+(P[0]-cx)*.25,cyy+(P[1]-cyy)*.25];let best=null,bs=1e9;
 for(let y=cyy-13;y<=cyy+13;y++)for(let x=cx-13;x<=cx+13;x++){if(!canPlace(1,k,x,y))continue;
  let ok=true;for(let yy=y-1;yy<=y+d.h&&ok;yy++)for(let xx=x-1;xx<=x+d.w;xx++)if(inb(xx,yy)&&bocc[idx(xx,yy)]){ok=false;break}if(!ok)continue;
  let sc;const mx=x+d.w/2,my2=y+d.h/2;
  if(d.wpn)sc=Math.hypot(mx-fr[0],my2-fr[1])+Math.random()*4;
  else if(k==='ref'){let od=1e9;for(let i=0;i<N*N;i++)if(ore[i]>50){const q=Math.hypot(i%N-mx,(i/N|0)-my2);if(q<od)od=q}sc=od+Math.hypot(mx-cx,my2-cyy)*.3}
  else sc=Math.hypot(mx-cx,my2-cyy)+Math.random()*3;
  if(sc<bs){bs=sc;best=[x,y]}}
 if(best){spawnBld(1,k,best[0],best[1]);G.teams[1].q.s=null}else{G.teams[1].cr+=s.paid;G.teams[1].q.s=null}}
function aiTick(){const t=G.teams[1],A=G.ai,C=G.cfg.enemy.ai,my=G.blds.filter(b=>b.team===1&&!b.dead);
 for(const b of my)if(b.hp<b.max*.5&&t.cr>300)b.rep=true;
 if(C.build&&!t.q.s&&has(1,'cy')){let pick=null;
  for(const [k,n] of STEPS[G.diff])if(cnt(1,k)<n&&reqMet(1,k)){pick=k;break}
  if(pick&&pick!=='pwr'&&t.pw-t.use+BD[pick].pw<0)pick='pwr';
  if(!pick&&t.pw-t.use<30&&cnt(1,'pwr')<8)pick='pwr';
  if(pick)startStruct(1,pick)}
 if(C.produce){
  const harvs=G.units.filter(u=>u.team===1&&u.k==='harv'&&!u.dead).length+t.q.veh.filter(i=>i.k==='harv').length,refs=cnt(1,'ref');
  if(refs&&harvs<refs*(G.diff===2?2:1)&&has(1,'fac')&&t.cr>1200)queueUnit(1,'harv');
  const armyN=G.units.filter(u=>u.team===1&&u.k!=='harv').length;
  if(t.cr>(t.q.s?300:100)&&armyN<[10,16,22][G.diff]){
   if(has(1,'bar')&&t.q.inf.length<2){const meds=G.units.filter(u=>u.team===1&&u.k==='med').length,r=Math.random();queueUnit(1,r<.5?'inf':r<.85||meds>=2?'at':'med')}
   if(has(1,'fac')&&t.q.veh.length<2){const o=[['mt',4],['jeep',1.5]];if(has(1,'rad'))o.push(['hv',2.5],['art',1.2]);let r=Math.random()*o.reduce((a,b)=>a+b[1],0);for(const [k,w] of o){if((r-=w)<=0){queueUnit(1,k);break}}}}}
 const army=G.units.filter(u=>u.team===1&&!u.dead&&u.k!=='harv'),home=army.filter(u=>!u.wave&&!u.job);aiWells();
 const cy=my.find(b=>b.k==='cy')||my[0];
 if(A.lastAtk&&!A.lastAtk.dead&&G.t-A.lastAtkT<6){for(const u of home)if(u.d.wpn&&u.tgt!==A.lastAtk&&Math.hypot(u.x-A.lastAtk.x,u.y-A.lastAtk.y)<16*T)cmdAttack(u,A.lastAtk)}
 else if(cy&&C.waves){const rally=[clamp(cy.tx+Math.sign(P[0]-cy.tx)*4,1,N-2),clamp(cy.ty+Math.sign(P[1]-cy.ty)*6,1,N-2)];const idle=home.filter(u=>u.cmd==='idle'&&!u.tgt&&Math.hypot(u.x/T-rally[0],u.y/T-rally[1])>5);if(idle.length)groupMove(idle,rally[0],rally[1],true)}
 if(C.waves&&cy){const ws=Math.min(C.size[G.diff]+A.wave*2,24);
  if(G.t>A.nextWave&&home.length>=ws){A.wave++;A.nextWave=G.t+C.every[G.diff]*Math.max(.68,1-.05*(G.threat-1));const tg=playerTarget(cy);if(tg){home.forEach(u=>u.wave=true);groupMove(home,tg[0],tg[1],true);say('Ataque inimigo a caminho','wv',30)}}}
 for(const u of army)if(u.wave&&u.cmd==='idle'&&!u.tgt){const tg=playerTarget(u);if(tg){u.cmd='amove';u.dest=tg;setPath(u,tg[0],tg[1])}}}
function scriptWave(){const W=G.cfg.waves,i=G.wvI++,from=W.from[i%W.from.length],comp=W.comp.map(([k,b,g])=>[k,b+g*i+(k==='inf'?G.diff*(G.threat-1)*.34:0)]).filter(c=>c[1]>=1);
 const us=spawnGroup(1,comp,from);us.forEach(u=>u.wave=true);const tg=playerTarget({x:from[0]*T,y:from[1]*T});if(tg)groupMove(us,tg[0],tg[1],true);say('Tropas inimigas se aproximando','wv',20);
 G.marks.push({x:(from[0]+.5)*T,y:(from[1]+.5)*T,t:0,c:'#ff4030',big:1})}
function playerTarget(from){let best=null,bd=1e9;for(const b of G.blds)if(b.team===0&&!b.dead){const d=Math.hypot(b.x-from.x,b.y-from.y);if(d<bd){bd=d;best=b}}
 if(!best)for(const u of G.units)if(u.team===0&&!u.dead){const d=Math.hypot(u.x-from.x,u.y-from.y);if(d<bd){bd=d;best=u}}
 return best?(best.kind==='b'?tileNear(best,from):[best.x/T|0,best.y/T|0]):null}
function canPlace(tm,k,tx,ty){const d=BD[k];if(tx<0||ty<0||tx+d.w>N||ty+d.h>N)return false;
 for(let y=ty;y<ty+d.h;y++)for(let x=tx;x<tx+d.w;x++){const i=idx(x,y);if(terr[i]!==0&&terr[i]!==5||ore[i]>0||bocc[i])return false}
 for(const u of G.units)if(!u.dead&&u.team!==tm){const ux=u.x/T|0,uy=u.y/T|0;if(ux>=tx&&ux<tx+d.w&&uy>=ty&&uy<ty+d.h)return false}
 return G.blds.some(b=>b.team===tm&&!b.dead&&Math.max(b.tx-(tx+d.w),tx-(b.tx+b.w),0)<=3&&Math.max(b.ty-(ty+d.h),ty-(b.ty+b.h),0)<=3)}

function update(dt){G.t+=dt;const A=G.acc,C=G.cfg;
 production(0,dt);production(1,dt);
 for(const u of G.units)if(!u.dead)updUnit(u,dt);
 separate();
 for(const b of G.blds)if(!b.dead)updBld(b,dt);
 updShots(dt);
 for(const m of G.marks)m.t+=dt;G.marks=G.marks.filter(m=>m.t<(m.big?2:.6));
 if(G.units.some(u=>u.dead))G.units=G.units.filter(u=>!u.dead);
 if(G.blds.some(b=>b.dead))G.blds=G.blds.filter(b=>!b.dead);
 G.sel=G.sel.filter(e=>!e.dead);
 const ev=C.events;while(ev&&G.evI<ev.length&&G.t>=ev[G.evI].t){const e=ev[G.evI++],at=e.at==='P'?[P[0],P[1]-2]:e.at;const us=spawnGroup(0,e.units,at);if(C.layout==='beach')groupMove(us,at[0],at[1]-3,false);say(e.msg);G.marks.push({x:at[0]*T,y:at[1]*T,t:0,c:'#7cf08a',big:1})}
 if(C.waves&&G.t>=G.wvT&&!G.over){G.wvT=G.t+C.waves.every[G.diff];scriptWave()}
 evTick(dt);updWells(dt);
 if((A.rev+=dt)>.25){A.rev=0;reveal()}
 if((A.ai+=dt)>.5){A.ai=0;aiTick()}
 if((A.ore+=dt)>2.5){A.ore=0;for(let i=0;i<N*N;i++)if(oreCap[i]&&ore[i]<oreCap[i])ore[i]=Math.min(oreCap[i],ore[i]+(ore[i]?6:(Math.random()<.04?20:0)))}
 const pt=G.teams[0];if(pt.use>pt.pw)say('Energia baixa','lp',20);
 if((A.end+=dt)>1&&!G.over){A.end=0;
  const pending=ev&&G.evI<ev.length,alive0=G.blds.some(b=>b.team===0)||G.units.some(u=>u.team===0);
  const eb=G.blds.filter(b=>b.team===1).length,eu=G.units.filter(u=>u.team===1).length;
  if((!alive0&&!pending)||(C.keepCY&&!has(0,'cy')))endGame(false);
  else if(C.win==='survive'?G.t>=C.time:C.win==='destroyB'?eb===0:eb===0&&eu===0)endGame(true)}}

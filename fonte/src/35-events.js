/* ---------- EVENTOS ALEATÓRIOS E DIFICULDADE PROGRESSIVA ---------- */
let pend=[];
const rr=(a,b)=>a+Math.random()*(b-a),pickR=a=>a[(Math.random()*a.length)|0];
function evInit(){pend=[];G.evNext=rr(75,110);G.threat=1;GFX.setWeather(baseWeather(G.cfg))}
function baseWeather(c){if(!CFG.weather)return 'clear';return c.weather||(c.theme==='snow'?'snow':c.theme==='desert'?'clear':c.layout==='bridge'||c.layout==='beach'?'rain':'clear')}
const later=(s,fn)=>pend.push({t:G.t+s,fn});
function anchor(){const b=G.blds.find(b=>b.team===0&&b.k==='cy');if(b)return [b.tx+1,b.ty+b.h+1];const us=G.units.filter(u=>u.team===0);if(!us.length)return [P[0],P[1]];const u=pickR(us);return [u.x/T|0,u.y/T|0]}
function freeNear(x,y){x=clamp(Math.round(x),1,N-2);y=clamp(Math.round(y),1,N-2);return nearFree(x,y,x,y)||[x,y]}
function drop(team,comp,at){let i=0;for(const [k,n] of comp)for(let j=0;j<n;j++){const p=freeNear(at[0]+rr(-2,2),at[1]+rr(-2,2)),d=1.6+i*.25;GFX.parachute((p[0]+.5)*T,(p[1]+.5)*T,d,team,'man');later(d,()=>{const u=mkUnit(team,k,(p[0]+.5)*T,(p[1]+.5)*T);if(team===1){u.wave=true;const tg=playerTarget(u);if(tg)groupMove([u],tg[0],tg[1],true)}});i++}}
const mark=(x,y,c)=>G.marks.push({x:(x+.5)*T,y:(y+.5)*T,t:0,c,big:1});
const EV={
 supply(){const a=anchor(),p=freeNear(a[0]+rr(-5,5),a[1]+rr(-2,4)),x=(p[0]+.5)*T,y=(p[1]+.5)*T;GFX.plane(x,y,0);GFX.parachute(x,y,3.2,0,'crate');mark(p[0],p[1],'#7cf08a');
  if(G.cfg.player.cy){const v=[1000,800,600][G.diff];say('Lançamento aéreo de suprimentos','ev1',1);later(3.2,()=>{G.teams[0].cr+=v;toast('+$'+v+' recebidos');sfx('ready')})}
  else{say('Kits médicos lançados do ar','ev1',1);later(3.2,()=>{for(const u of G.units)if(u.team===0){u.hp=Math.min(u.max,u.hp+u.max*.35);GFX.heal(u.x,u.y)}toast('Tropas reparadas');sfx('ready')})}},
 reinf(){const a=anchor(),at=freeNear(a[0]+rr(-4,4),a[1]+rr(-3,3));say('Paraquedistas aliados a caminho'.replace('aliados',G.fac[0]==='ax'?'do Eixo':'aliados'),'ev2',1);GFX.plane((at[0]+.5)*T,(at[1]+.5)*T,0);mark(at[0],at[1],'#7cf08a');drop(0,[['inf',3],['at',1]],at)},
 raid(){const a=anchor();let at=null;for(let i=0;i<40&&!at;i++){const q=rr(0,6.28),r=rr(11,15),p=freeNear(a[0]+Math.cos(q)*r,a[1]+Math.sin(q)*r);if(pass(p[0],p[1])&&!G.blds.some(b=>b.team===0&&Math.hypot(b.tx-p[0],b.ty-p[1])<8))at=p}if(!at)return;
  say('Paraquedistas inimigos avistados','ev3',1);GFX.plane((at[0]+.5)*T,(at[1]+.5)*T,1);mark(at[0],at[1],'#ff4030');drop(1,[['inf',Math.min(5,1+G.diff+(G.threat>>1))],['at',G.threat>2?1:0]],at)},
 barrage(){const us=G.units.filter(u=>u.team===0);if(!us.length)return;const u=pickR(us),cx=u.x,cy=u.y,W={mul:[1,.6,.3]};say('Artilharia inimiga! Saia da área marcada','ev4',1);GFX.warn(cx,cy,3*T,4);
  for(let i=0;i<5+G.diff;i++){const x=cx+rr(-2.4,2.4)*T,y=cy+rr(-2.4,2.4)*T;later(3.5+i*.35,()=>{GFX.boom(x,y,1.5);GFX.scorch(x,y,14);sfx('boom',x,y);splash(x,y,34,28+8*G.diff,W,{team:1,dead:true})})}},
 air(){const es=[...G.units,...G.blds].filter(e=>e.team===1&&!e.dead&&visP(e));if(!es.length)return EV.supply();const t=pickR(es),x=t.x,y=t.y,W={mul:[1,.8,.5]};say('Apoio aéreo a caminho','ev5',1);GFX.plane(x,y,0);mark(x/T-.5,y/T-.5,'#f3d37a');
  for(let i=0;i<5;i++){const bx=x+(i-2)*T*.8,by=y+rr(-.5,.5)*T;later(2+i*.18,()=>{GFX.boom(bx,by,1.8);GFX.scorch(bx,by,16);sfx('boom',bx,by);splash(bx,by,40,70,W,{team:0,dead:true})})}},
 weather(){if(!CFG.weather)return EV.supply();const th=G.cfg.theme,w=pickR(th==='snow'?['snow','blizzard','clear']:th==='desert'?['dust','clear']:['rain','storm','mist','clear']);GFX.setWeather(w);toast({rain:'Começou a chover',storm:'Tempestade chegando',mist:'Neblina no campo',clear:'O céu abriu',snow:'Nevando',blizzard:'Nevasca',dust:'Tempestade de areia'}[w])}
};
function evTick(dt){
 const th=Math.min(G.diff===0?4:9,1+Math.floor(G.t/150));
 if(th>G.threat){G.threat=th;const t=G.teams[1];t.inc=[.7,1,1.4][G.diff]*(1+.06*(th-1));say('Nível de ameaça '+th,'thr',1)}
 for(let i=pend.length-1;i>=0;i--)if(G.t>=pend[i].t){const p=pend.splice(i,1)[0];p.fn()}
 if(!CFG.events||G.over||G.t<G.evNext)return;
 G.evNext=G.t+rr(70,120)*(1-Math.min(.3,.04*G.threat));
 const L=['supply','supply','reinf','air','weather','weather'];if(G.threat>=2){L.push('barrage');if(G.diff>0||G.threat>=3)L.push('raid','raid')}
 EV[pickR(L)]();
}

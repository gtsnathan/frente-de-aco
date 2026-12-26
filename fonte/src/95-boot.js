/* ---------- AJUSTES, DEMONSTRAÇÃO E LOOP ---------- */
function settings(back){
 const seg=(id,cur,opts)=>`<div class="seg" data-g="${id}">${opts.map(([v,n])=>`<button class="${String(cur)===String(v)?'on':''}" data-v="${v}">${n}</button>`).join('')}</div>`;
 const onoff=(id)=>seg(id,CFG[id],[[true,'Sim'],[false,'Não']]);
 showOv(`<h2>AJUSTES</h2><div class="cfg">
 <label>Qualidade gráfica</label>${seg('q',CFG.q,[['auto','Auto'],['min','Mínima'],['low','Baixa'],['medium','Média'],['high','Alta'],['ultra','Ultra']])}
 <label>Resolução adaptável (busca 60 FPS)</label>${onoff('adapt')}
 <label>Volume</label>${seg('vol',CFG.vol,[[0,'0'],[.5,'50%'],[1,'100%'],[1.6,'160%']])}
 <label>Voz do rádio</label>${onoff('voice')}
 <label>Tremor de tela</label>${onoff('shake')}
 <label>Clima</label>${onoff('weather')}
 <label>Eventos aleatórios</label>${onoff('events')}
 <label>Mostrar FPS</label>${onoff('fps')}</div>
 <p class="note">Automática neste aparelho: ${QUAL[autoQ()].name}</p>
 <div class="row"><button class="btn" id="bk">Voltar</button></div>`);
 document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{const id=b.parentNode.dataset.g,v=b.dataset.v;CFG[id]=v==='true'?true:v==='false'?false:id==='vol'?+v:v;saveCfg();
  b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  if(id==='q'){qDrop=0;applyQuality();if(G){const w=weather;GFX.buildMap(G.cfg);setWeather(w)}}
  if(id==='adapt'){resScale=1;sizeDirty=true}
  if(id==='weather'&&G)setWeather(baseWeather(G.cfg));
  if(id==='fps')$('#fps').hidden=!CFG.fps});
 on('bk',back)}
function attract(){const themes=['grass','snow','desert'],th=themes[(Math.random()*3)|0];
 newGame({name:'demo',demo:true,theme:th,layout:'river',trees:th==='desert'?.88:.72,win:'destroyAll',fac:['al','ax'],player:{cy:true,cr:0,blds:[['pwr',3,-2],['bar',3,1],['rad',-3,-1],['tur',5,-3],['pill',-2,-3]],groups:[[[2,-5],[['mt',3],['inf',7],['hv',1],['jeep',1],['at',2]]]]},enemy:{cr:[0,0,0],ai:{build:false,produce:false,waves:false}}},1);
 cam.x=(P[0]+1)*T;cam.y=(P[1]-2)*T;cam.z=Math.min(innerWidth,innerHeight)<600?1.1:1.55;
 for(const u of G.units)if(u.team===0)u.a=u.ta=-Math.PI/4+(Math.random()-.5)*.3;G.sel=[]}
function demoStep(dt){const a=UNI.time.value*.11;cam.x=(P[0]+1+Math.sin(a)*3)*T;cam.y=(P[1]-2+Math.cos(a*.8)*2)*T;for(const u of G.units)if(u.d.arm===1)u.ta=u.a+Math.sin(UNI.time.value*.5+u.id)*.6}
let last=performance.now(),fpsN=0,fpsT=0,slow=0,fast=0,bad=0,stopped=false;
function tick(n){if(!stopped)requestAnimationFrame(tick);
 if(n-last<(paused&&G?66:14.5))return;const real=(n-last)/1000,dt=Math.min(.05,real);last=n;if(document.hidden)return;
 if(G){if(G.demo)demoStep(dt);
  else if(!paused&&!G.over){const st=Math.min(.2,real),ns=Math.ceil(st/.05);for(let i=0;i<G.speed*ns;i++)update(st/ns);const sp=600/cam.z*dt,h=(keys.has('d')||keys.has('arrowright'))-(keys.has('a')||keys.has('arrowleft')),v=(keys.has('s')||keys.has('arrowdown'))-(keys.has('w')||keys.has('arrowup'));if(h||v)panPx(-h*sp,-v*sp)}
  else if(G.over)update(dt*.3);
  frame3(paused?0:dt);
  if(!G.demo){G.acc.ui+=dt;if(G.acc.ui>.2){G.acc.ui=0;refreshPanel()}G.acc.mm+=dt;if(G.acc.mm>.3){G.acc.mm=0;drawMini()}}}
 fpsN++;fpsT+=real;if(fpsT>=1){const f=fpsN/fpsT;fpsN=0;fpsT=0;if(CFG.fps)$('#fps').textContent=`${Math.round(f)} FPS · ${QUAL[qName()].name} · ${Math.round(resScale*100)}% · ${renderer.info.render.calls} dc · ${GPU.slice(0,60)}${SOFT?' (SEM ACELERAÇÃO)':''}`;
  if(CFG.adapt&&G&&!paused){slow=f<50?slow+1:0;fast=f>57?fast+1:0;bad=f<38&&!G.demo?bad+1:0;
   if(!Q.lite&&!G.demo&&((f<18&&bad>=2)||bad>=4)){const at=QORDER.indexOf(qName());qDrop+=f<18?at:1;bad=slow=fast=0;const w=weather;applyQuality();GFX.buildMap(G.cfg);setWeather(w);toast('Gráficos reduzidos para rodar mais leve')}
   else if(slow>=2&&resScale>(Q.lite?.8:.6)){resScale=Math.max(Q.lite?.8:.6,resScale-.14);sizeDirty=true;slow=0}else if(fast>=6&&resScale<1){resScale=Math.min(1,resScale+.14);sizeDirty=true;fast=0}}}}
/* botão voltar do Android pausa o jogo em vez de fechar */
try{history.pushState({fda:1},'');addEventListener('popstate',()=>{history.pushState({fda:1},'');if(live())togglePause();else menu()})}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live()&&!paused)togglePause()});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault()});
cv.addEventListener('webglcontextrestored',()=>location.reload());
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&!window.Capacitor)navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
applyQuality();$('#fps').hidden=!CFG.fps;
Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,1500))]).then(()=>setTimeout(()=>{menu();$('#load').remove();requestAnimationFrame(tick)},30));
if(/[?&]debug/.test(location.search))window.__fda={get G(){return G},cam,CFG,update,startMis,CAMP,menu,togglePause,refreshPanel,drawMini,renderer,toS,settings,
 stop(){stopped=true},frame(dt=1/30,n=1){for(let i=0;i<n;i++){if(G.demo)demoStep(dt);else if(!paused&&!G.over)update(dt);frame3(dt)}},ev:k=>EV[k](),setWeather,forceQ(q){CFG.q=q;applyQuality();GFX.buildMap(G.cfg)},spawnGroup,endGame};
new ResizeObserver(()=>{document.body.style.setProperty('--sideh',$('#side').offsetHeight+'px');sizeDirty=true}).observe($('#side'));

/* ---------- MENUS ---------- */
let cur=null;
function showOv(h){$('#ovc').innerHTML=h;$('#ov').hidden=false;$('#ov').scrollTop=0;document.body.classList.toggle('menu',!G||!!G.demo)}
function hideOv(){$('#ov').hidden=true;document.body.classList.remove('menu')}
const on=(id,fn)=>{const el=$('#'+id);if(el)el.onclick=()=>{initAudio();fn()}};
function menu(){paused=false;cur=null;if(!G||!G.demo)attract();
 const pr=s=>`${Math.min(save[s],CAMP[s].m.length)}/${CAMP[s].m.length} missões`;
 showOv(`<h1>FRENTE DE AÇO</h1><p class="sub">Segunda Guerra Mundial · 1940–1945</p>
 <div class="side2"><button class="fb" id="mAl"><img src="${icon('mt','al')}" alt="">Aliados<small>${CAMP.al.span} · ${pr('al')}</small></button><button class="fb" id="mAx"><img src="${icon('mt','ax')}" alt="">Eixo<small>${CAMP.ax.span} · ${pr('ax')}</small></button></div>
 <div class="row"><button class="btn alt" id="mSk">Escaramuça</button><button class="btn alt" id="mCfg">Ajustes</button><button class="btn alt" id="mHelp">Como jogar</button></div>
 <div class="note">Jogo original inspirado nos RTS clássicos. Campanhas baseadas em batalhas reais da Segunda Guerra.</div>`);
 on('mAl',()=>campList('al'));on('mAx',()=>campList('ax'));on('mSk',skirm);on('mCfg',()=>settings(menu));on('mHelp',help)}
function help(){showOv(`<h2>COMO JOGAR</h2><ul class="help">
 <li><b>Arraste</b> o mapa para mover a câmera; <b>pinça</b> para zoom.</li>
 <li><b>Toque numa unidade</b> para selecionar; toque duplo pega todas do mesmo tipo na tela.</li>
 <li>Com unidades selecionadas, toque no chão para mover ou no inimigo para atacar.</li>
 <li><b>Poços de petróleo</b>: leve infantaria ou jipe até eles para capturar e ganhar suprimentos sem parar.</li>
 <li><b>Gire a câmera</b> com os botões ⟲ ⟳ (ou girando dois dedos).</li>
 <li><b>Caixa</b>: arraste para selecionar um grupo. <b>Atacar</b>: avança atacando tudo no caminho.</li>
 <li>Toque num Quartel ou Fábrica e depois no chão para definir o <b>ponto de encontro</b>.</li>
 <li>Estrutura selecionada: <b>Reparar</b> gasta suprimentos; <b>Vender</b> devolve metade.</li>
 <li>Caminhões coletam caixas de suprimento e levam ao Depósito. Geradores mantêm as defesas ligadas.</li>
 <li>Bazuca e canhões destroem blindados; metralhadoras destroem infantaria; artilharia acerta de longe; médicos curam a infantaria.</li>
 <li>No PC: arraste com o mouse para selecionar, WASD move, Q/E giram, roda dá zoom, T seleciona todos, G avança atacando, F muda a velocidade.</li></ul><div class="row"><button class="btn" id="bk">Voltar</button></div>`);on('bk',menu)}
function campList(s){const C=CAMP[s];showOv(`<h2>${C.n.toUpperCase()}</h2><p class="sub">${C.span}</p><div class="mlist">${C.m.map((m,i)=>`<button class="mi" data-i="${i}" ${i>save[s]?'disabled':''}><span class="n">${i+1}</span><span class="t">${m.name}<small>${m.place} · ${m.date}</small></span><span class="s">${i<save[s]?'Concluída':i>save[s]?'Bloqueada':''}</span></button>`).join('')}</div><div class="row"><button class="btn alt" id="bk">Voltar</button></div>`);
 document.querySelectorAll('.mi').forEach(b=>b.onclick=()=>brief(s,+b.dataset.i));on('bk',menu)}
let pickD=1;
function diffRow(){return `<div class="row" id="dr">${['Recruta','Veterano','Elite'].map((n,i)=>`<button class="btn ${i===pickD?'on':'alt'}" data-d="${i}">${n}</button>`).join('')}</div>`}
function bindDiff(){document.querySelectorAll('#dr [data-d]').forEach(b=>b.onclick=()=>{pickD=+b.dataset.d;document.querySelectorAll('#dr [data-d]').forEach(x=>{x.className='btn '+(+x.dataset.d===pickD?'on':'alt')})})}
function brief(s,i){const m=CAMP[s].m[i];showOv(`<p class="sub">${CAMP[s].n} · Missão ${i+1}</p><h2>${m.name.toUpperCase()}</h2><p class="sub">${m.place} · ${m.date}</p><p>${m.brief}</p><div class="obj"><b>Objetivo:</b> ${m.obj}</div>${diffRow()}<div class="row"><button class="btn" id="go">Iniciar missão</button><button class="btn alt" id="bk">Voltar</button></div>`);
 bindDiff();on('go',()=>startMis(s,i));on('bk',()=>campList(s))}
function startMis(s,i){const m=CAMP[s].m[i];cur={s,i};hideOv();newGame({...m,fac:s==='al'?['al','ax']:['ax','al']},pickD)}
let skSide='al',skTh='grass';
function skirm(){showOv(`<h2>ESCARAMUÇA</h2><p>Base contra base num mapa sorteado. Escolha seu lado, o terreno e a dificuldade.</p>
 <div class="row" id="sr">${[['al','Aliados'],['ax','Eixo']].map(([k,n])=>`<button class="btn ${skSide===k?'on':'alt'}" data-s="${k}">${n}</button>`).join('')}</div>
 <div class="row" id="tr">${[['grass','Campo'],['snow','Neve'],['desert','Deserto']].map(([k,n])=>`<button class="btn ${skTh===k?'on':'alt'}" data-t="${k}">${n}</button>`).join('')}</div>
 ${diffRow()}<div class="row"><button class="btn" id="go">Começar</button><button class="btn alt" id="bk">Voltar</button></div>`);
 document.querySelectorAll('#sr [data-s]').forEach(b=>b.onclick=()=>{skSide=b.dataset.s;skirm()});document.querySelectorAll('#tr [data-t]').forEach(b=>b.onclick=()=>{skTh=b.dataset.t;skirm()});
 bindDiff();on('go',()=>{cur=null;hideOv();newGame({name:'Escaramuça',skirm:true,theme:skTh,layout:'river',trees:skTh==='desert'?.88:.74,win:'destroyAll',fac:skSide==='al'?['al','ax']:['ax','al'],
  player:{cy:true,cr:5000},enemy:{rel:[['cy',-1,-1]],ai:{build:true,produce:true,waves:true,first:[330,240,160],every:[160,115,80],size:[4,6,8]}}},pickD)});on('bk',menu)}
function togglePause(){if(!G||G.over||G.demo)return;paused=!paused;if(paused){showOv(`<h2>PAUSADO</h2><p>${G.cfg.name}${G.cfg.obj?' · '+G.cfg.obj:''}</p><div class="row"><button class="btn" id="oc">Continuar</button><button class="btn alt" id="ocf">Ajustes</button><button class="btn alt" id="orr">Reiniciar</button><button class="btn alt" id="om">Menu</button></div>`);on('oc',togglePause);on('ocf',()=>settings(()=>{paused=false;togglePause()}));on('orr',retry);on('om',menu)}else hideOv()}
function retry(){paused=false;if(cur)startMis(cur.s,cur.i);else{const c=G.cfg,d=G.diff;hideOv();newGame(c,d)}}
function endGame(win){if(G.over)return;G.over=true;say(win?'Missão cumprida':'Missão fracassada');const st=G.stats,dur=fmt(G.t);
 let next=null;if(win&&cur){if(save[cur.s]<cur.i+1){save[cur.s]=cur.i+1;store()}if(cur.i+1<CAMP[cur.s].m.length)next=cur.i+1}
 const g=G;setTimeout(()=>{if(G!==g)return;showOv(`<h1 style="color:${win?'#9fe0a6':'#f08a80'}">${win?'VITÓRIA':'DERROTA'}</h1><p>${win?(next!==null?'Missão cumprida. A próxima operação está liberada.':cur?'Campanha concluída. Parabéns, comandante.':'O inimigo foi derrotado.'):'Nossas forças foram derrotadas. Reagrupe e tente de novo.'}</p>
 <div class="stats"><div><b>${st.kills}</b>abates</div><div><b>${st.lost}</b>perdas</div><div><b>${dur}</b>duração</div></div>
 <div class="row">${next!==null?'<button class="btn" id="nx">Próxima missão</button>':''}${!win?'<button class="btn" id="ag">Tentar de novo</button>':''}<button class="btn alt" id="om">Menu</button></div>`);
 on('nx',()=>brief(cur.s,next));on('ag',retry);on('om',menu)},1600)}
$('#bPause').onclick=togglePause;
$('#bSpd').onclick=()=>{if(!G)return;G.speed=G.speed===1?2:1;refreshPanel()};
$('#bSnd').onclick=()=>{soundOn=!soundOn;$('#bSnd').classList.toggle('off',!soundOn);if(!soundOn&&'speechSynthesis' in window)speechSynthesis.cancel()};

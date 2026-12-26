let tab='s';
const icon=(k,f)=>GFX.portrait(k,f);
function buildPanel(){if(!G)return;const gr=$('#grid'),L=tab==='s'?SL:UL,f=G.fac[0];
 gr.innerHTML=L.map(k=>`<button class="it" data-k="${k}"><img src="${icon(k,f)}" alt="" width="72" height="54"><b>${NM[f][k]}</b><span class="cost">$${costOf(0,k)}</span><i class="prog"></i><em class="st"></em></button>`).join('');
 refreshPanel()}
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function refreshPanel(){if(!G)return;const t=G.teams[0];
 for(const el of document.querySelectorAll('.it')){const k=el.dataset.k,lock=!reqMet(0,k);el.classList.toggle('lock',lock);let p=0,st='',ready=false,hold=false;
  if(BD[k]){const s=t.q.s;if(s&&s.k===k){p=s.t/s.T;ready=s.ready;hold=s.hold;st=ready?'PRONTO':hold?'PAUSA':Math.round(p*100)+'%'}}
  else{const cat=UD[k].from==='bar'?'inf':'veh',q=t.q[cat],n=q.filter(i=>i.k===k).length;if(n){st=n>1?'×'+n:'';if(q[0].k===k){p=q[0].t/q[0].T;st=(n>1?'×'+n+' ':'')+Math.round(p*100)+'%'}}}
  el.classList.toggle('ready',ready);el.classList.toggle('hold',hold);el.querySelector('.prog').style.width=(ready?100:p*100)+'%';el.querySelector('.st').textContent=lock?'':st;el.title=lock?lockMsg(0,k):''}
 $('#cr').textContent=Math.floor(t.cr);const f=t.pw?Math.min(1,t.use/t.pw):1;$('#pwu').style.width=(f*100)+'%';$('#pwu').style.background=t.use>t.pw?'#e0402c':f>.8?'#e0b32c':'#5fc46a';$('#pwt').textContent=`Energia ${t.use}/${t.pw}`;
 const s=G.sel;$('#selinfo').textContent=s.length?(s.length===1?nm(0,s[0].k)+' · '+Math.ceil(s[0].hp)+'/'+s[0].max:s.length+' unidades'):'';
 $('#threat').textContent='Ameaça '+G.threat+(G.wells.length?` · Petróleo ${G.wells.filter(w=>w.owner===0).length}/${G.wells.length}`:'');
 const C=G.cfg,eb=G.blds.filter(b=>b.team===1).length;
 $('#objt').textContent=C.win==='survive'?`Resista: ${fmt(Math.max(0,C.time-G.t))}`:C.win==='destroyB'?`Destrua as estruturas inimigas: ${eb} restantes`:`Elimine o inimigo: ${eb} estruturas, ${G.units.filter(u=>u.team===1).length} tropas`;
 const bsel=s.length===1&&s[0].kind==='b'&&s[0].team===0;
 for(const id of ['aAll','aBox','aAm','aStop'])$('#'+id).hidden=bsel;$('#aRep').hidden=$('#aSell').hidden=!bsel;$('#acts').classList.toggle('b',bsel);
 if(bsel){$('#aRep').classList.toggle('on',!!s[0].rep);$('#aSell').textContent=now()-G.sellArm<2500?'Confirmar':'Vender'}
 $('#placebar').hidden=!G.placing;$('#aBox').classList.toggle('on',G.boxMode);$('#aAm').classList.toggle('on',G.amove);$('#bSpd').textContent=G.speed+'x'}
let lpT=null,lpFired=false;
$('#grid').addEventListener('pointerdown',e=>{const el=e.target.closest('.it');if(!el)return;lpFired=false;clearTimeout(lpT);lpT=setTimeout(()=>{lpFired=true;cancelItem(el.dataset.k)},550)});
for(const ev of ['pointerup','pointerleave','pointercancel'])$('#grid').addEventListener(ev,()=>clearTimeout(lpT));
$('#grid').addEventListener('contextmenu',e=>{e.preventDefault();const el=e.target.closest('.it');if(el&&!lpFired)cancelItem(el.dataset.k);lpFired=true});
$('#grid').addEventListener('click',e=>{const el=e.target.closest('.it');if(!el||!G||G.over)return;if(lpFired){lpFired=false;return}initAudio();const k=el.dataset.k,t=G.teams[0];
 if(!reqMet(0,k)){toast(lockMsg(0,k));return}sfx('click');
 if(BD[k]){const s=t.q.s;if(!s)startStruct(0,k);else if(s.k===k){if(s.ready){G.placing=k;G.ghost=null;G.sel=[];toast('Toque no mapa para posicionar')}else s.hold=!s.hold}else toast('Já construindo: '+nm(0,s.k))}
 else if(!queueUnit(0,k))toast('Fila cheia');refreshPanel()});
function cancelItem(k){if(!G)return;const t=G.teams[0];
 if(BD[k]){const s=t.q.s;if(s&&s.k===k){t.cr+=s.paid;t.q.s=null;if(G.placing===k)G.placing=null;toast('Cancelado')}}
 else{const cat=UD[k].from==='bar'?'inf':'veh',q=t.q[cat];for(let i=q.length-1;i>=0;i--)if(q[i].k===k){t.cr+=q[i].paid;q.splice(i,1);toast('Cancelado');break}}refreshPanel()}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));buildPanel()});
const selU=()=>G.sel.filter(e=>e.kind==='u');
$('#aAll').onclick=()=>{if(!G)return;G.sel=G.units.filter(u=>u.team===0&&u.k!=='harv');toast(G.sel.length+' unidades');refreshPanel()};
$('#aBox').onclick=()=>{if(!G)return;G.boxMode=!G.boxMode;if(G.boxMode)toast('Arraste no mapa para selecionar');refreshPanel()};
$('#aAm').onclick=()=>{if(!G)return;if(!selU().length){toast('Selecione unidades');return}G.amove=!G.amove;refreshPanel()};
$('#aStop').onclick=()=>{if(!G)return;for(const u of selU()){u.path=null;u.tgt=null;u.cmd='idle';u.home={x:u.x,y:u.y}}};
$('#aDes').onclick=()=>{if(!G)return;G.sel=[];G.amove=false;refreshPanel()};
$('#aRep').onclick=()=>{if(!G)return;const b=G.sel[0];if(b&&b.kind==='b'){if(b.hp>=b.max){toast('Estrutura intacta');return}b.rep=!b.rep;toast(b.rep?'Reparando':'Reparo parado')}refreshPanel()};
$('#aSell').onclick=()=>{if(!G)return;const b=G.sel[0];if(!b||b.kind!=='b')return;if(now()-G.sellArm>2500){G.sellArm=now();toast('Toque de novo para vender');refreshPanel();return}
 G.sellArm=0;const v=Math.floor((BD[b.k].cost||1000)*.5*b.hp/b.max);G.teams[0].cr+=v;b.dead=true;for(let y=b.ty;y<b.ty+b.h;y++)for(let x=b.tx;x<b.tx+b.w;x++)bocc[idx(x,y)]=0;calcPower(0);
 spawnGroup(0,[['inf',1]],[b.tx,b.ty+b.h]);toast('Vendido por $'+v);G.sel=[];sfx('ready');refreshPanel()};
$('#bRotL').onclick=()=>rotateCam(-1);$('#bRotR').onclick=()=>rotateCam(1);
$('#aCancel').onclick=()=>{if(!G)return;G.placing=null;G.ghost=null;refreshPanel()};

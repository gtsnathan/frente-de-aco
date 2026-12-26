let terr,ore,oreCap,bocc,explored,mmCol,fogDirty=true,G=null,paused=false,soundOn=true,P=[8,53],E=[55,10];
const cam={x:0,y:0,z:1};
const T=32,N=64;
/* ---------- DADOS ---------- */
const FAC={
 al:{n:'Aliados',body:'#6e7745',dark:'#454b2a',light:'#98a265',uni:'#7d7853',helm:'#5c6037'},
 ax:{n:'Eixo',body:'#6a6f72',dark:'#3e4245',light:'#929899',uni:'#6c7163',helm:'#4b4f4a'},
 axd:{n:'Eixo',body:'#b8a16a',dark:'#7b693d',light:'#d9c690',uni:'#a89a6c',helm:'#8c7d52'}
};
const NM={
 al:{cy:'Quartel-General',pwr:'Gerador',ref:'Depósito',bar:'Quartel',fac:'Fábrica de Blindados',tur:'Canhão AT 57mm',pill:'Ninho de Metralhadora',rad:'Posto de Rádio',inf:'Fuzileiro',at:'Bazuca',med:'Médico',jeep:'Jipe Willys',mt:'M4 Sherman',hv:'M26 Pershing',art:'M7 Priest',harv:'Caminhão GMC'},
 ax:{cy:'Quartel-General',pwr:'Gerador',ref:'Depósito',bar:'Quartel',fac:'Fábrica de Blindados',tur:'Pak 40',pill:'Ninho MG 42',rad:'Posto de Rádio',inf:'Granadeiro',at:'Panzerschreck',med:'Médico',jeep:'Kübelwagen',mt:'Panzer IV',hv:'Tiger I',art:'Wespe',harv:'Opel Blitz'}
};
const BD={
 cy:{w:3,h:3,hp:1700,pw:0,cost:0,sight:7},
 pwr:{w:2,h:2,hp:450,pw:100,cost:300,req:[],sight:4},
 ref:{w:3,h:3,hp:900,pw:-30,cost:1200,req:['pwr'],sight:5},
 bar:{w:2,h:2,hp:550,pw:-20,cost:400,req:['pwr'],sight:5},
 fac:{w:3,h:3,hp:1000,pw:-30,cost:1300,req:['ref'],sight:5},
 tur:{w:1,h:1,hp:500,pw:-25,cost:600,req:['bar'],sight:7,wpn:'tc'},
 pill:{w:1,h:1,hp:450,pw:-15,cost:400,req:['bar'],sight:6,wpn:'pm'},
 rad:{w:2,h:2,hp:600,pw:-40,cost:900,req:['ref'],sight:10}
};
const UD={
 inf:{cost:100,hp:55,spd:1.25,arm:0,wpn:'rf',sight:5,from:'bar',r:5},
 at:{cost:250,hp:45,spd:1.1,arm:0,wpn:'rk',sight:5,from:'bar',r:5},
 med:{cost:150,hp:45,spd:1.35,arm:0,heal:9,sight:5,from:'bar',r:5},
 jeep:{cost:400,hp:160,spd:3.4,arm:1,wpn:'mg',sight:7,from:'fac',r:9},
 mt:{cost:750,hp:380,spd:2.1,arm:1,wpn:'mc',sight:6,from:'fac',r:11},
 hv:{cost:1300,hp:740,spd:1.45,arm:1,wpn:'hc',sight:6,from:'fac',req:['rad'],r:13},
 art:{cost:900,hp:170,spd:1.5,arm:1,wpn:'ar',sight:6,from:'fac',req:['rad'],r:11,fixed:1},
 harv:{cost:1200,hp:600,spd:1.7,arm:1,sight:4,from:'fac',req:['ref'],r:12}
};
const OV={al:{mt:{cost:650,hp:340,spd:2.35},hv:{hp:700}},ax:{mt:{cost:800,hp:410,spd:2},hv:{cost:1450,hp:880,spd:1.3,wpn:'h88'}}};
const UDF={};for(const f of ['al','ax']){UDF[f]={};for(const k in UD)UDF[f][k]={...UD[k],...(OV[f][k]||{}),k}}
const WD={
 rf:{rng:3.6,dmg:9,rof:.9,mul:[1,.25,.25],kind:'bullet'},
 mg:{rng:4.2,dmg:8,rof:.35,mul:[1,.3,.25],kind:'bullet'},
 pm:{rng:5,dmg:13,rof:.4,mul:[1,.3,.25],kind:'bullet'},
 rk:{rng:4.6,dmg:42,rof:1.8,mul:[.3,1,.7],kind:'rocket',spd:7},
 mc:{rng:4.6,dmg:30,rof:1.3,mul:[.5,1,.75],kind:'shell',spd:12},
 hc:{rng:5,dmg:55,rof:1.8,mul:[.5,1,.8],kind:'shell',spd:12},
 h88:{rng:5.6,dmg:64,rof:1.9,mul:[.5,1,.8],kind:'shell',spd:14},
 tc:{rng:6,dmg:48,rof:1.4,mul:[.4,1,.8],kind:'shell',spd:14},
 ar:{rng:10,min:2.5,dmg:75,rof:4,mul:[1,.6,1.1],kind:'arty',spd:7,splash:30,scat:20}
};
const SL=['pwr','ref','bar','fac','tur','pill','rad'],UL=['inf','at','med','jeep','mt','hv','art','harv'];
const STEPS=[
 [['pwr',1],['ref',1],['bar',1],['pwr',2],['fac',1],['pill',1],['tur',1],['pwr',3],['rad',1],['tur',2]],
 [['pwr',1],['ref',1],['bar',1],['pwr',2],['fac',1],['tur',1],['pill',1],['ref',2],['pwr',3],['rad',1],['tur',3],['pwr',4],['pill',2],['tur',4],['pwr',5]],
 [['pwr',1],['ref',1],['bar',1],['pwr',2],['fac',1],['tur',1],['ref',2],['pill',1],['pwr',3],['rad',1],['fac',2],['tur',3],['pwr',4],['pill',2],['tur',5],['pwr',5],['bar',2],['tur',6],['pwr',6]]
];
/* ---------- CAMPANHAS ---------- */
const BASE_E=[['cy',-1,-1],['pwr',3,-2],['bar',-1,3],['ref',-5,-2],['tur',-4,4],['pill',2,4]];
const BIG_E=[['cy',-1,-1],['pwr',3,-2],['pwr',3,1],['ref',-5,-1],['bar',-1,3],['fac',2,4],['rad',-5,3],['pwr',-8,-1],['tur',-4,7],['tur',-8,3],['tur',0,8],['pill',-2,8],['pill',-9,6]];
const CAMP={
 al:{n:'Campanha Aliada',span:'1944–1945',m:[
  {name:'Dia D',place:'Praia de Omaha, Normandia',date:'6 de junho de 1944',theme:'grass',layout:'beach',P:[32,56],E:[32,8],trees:.8,
   brief:'A primeira onda chega à praia sob fogo pesado. O Eixo fortificou as colinas com casamatas e canhões antitanque. Avance pela areia, suba pelas passagens entre as rochas e silencie as defesas. Os geradores alimentam os canhões: destrua-os e as defesas desligam.',
   obj:'Destrua todas as estruturas do Eixo na costa.',win:'destroyB',
   player:{cy:false,cr:0,groups:[[[18,56],[['inf',4],['at',1],['med',1]]],[[32,56],[['inf',3],['mt',2],['at',1]]],[[46,56],[['inf',3],['at',1],['med',1]]]]},
   enemy:{cr:[700,1400,2400],abs:[['pill',10,46],['pill',21,47],['pill',32,46],['pill',43,47],['pill',54,46],['tur',15,43],['tur',32,42],['tur',49,43],['bar',28,30],['pwr',34,31],['pwr',38,28]],
    groups:[[[20,43],[['inf',3]]],[[44,43],[['inf',3]]],[[32,35],[['inf',2],['at',1]]]],ai:{build:false,produce:true,waves:false}},
   events:[{t:75,msg:'Segunda onda desembarcando',at:[24,57],units:[['inf',5],['mt',1]]},{t:160,msg:'Blindados desembarcando',at:[40,57],units:[['mt',2],['inf',3],['jeep',1]]}]},
  {name:'Bocage',place:'Saint-Lô, Normandia',date:'Julho de 1944',theme:'grass',layout:'open',trees:.66,
   brief:'As cercas vivas da Normandia transformaram cada campo numa fortaleza. Monte uma base, organize a produção de suprimentos e destrua a guarnição do Eixo escondida entre os bosques.',
   obj:'Elimine a base e todas as tropas do Eixo.',win:'destroyAll',
   player:{cy:true,cr:4000,groups:[[[0,-4],[['mt',2],['inf',4]]]]},
   enemy:{cr:[2500,4000,6000],rel:BASE_E,groups:[[[-3,6],[['inf',4],['mt',1]]]],ai:{build:true,produce:true,waves:true,first:[380,290,210],every:[170,130,95],size:[4,5,7]}}},
  {name:'A Ponte de Arnhem',place:'Arnhem, Holanda',date:'Setembro de 1944',theme:'grass',layout:'bridge',trees:.76,
   brief:'Os paraquedistas tomaram a margem do rio, mas o reforço por terra está atrasado. Blindados do Eixo vão tentar cruzar a única ponte. Fortifique a cabeceira e aguente até a chegada da coluna aliada.',
   obj:'Resista por 8 minutos sem perder o Quartel-General.',win:'survive',time:480,keepCY:true,
   player:{cy:true,cr:3000,blds:[['pwr',3,-2],['bar',3,1]],groups:[[[2,-5],[['inf',6],['at',2],['mt',2],['med',1]]]]},
   enemy:{cr:[0,0,0],ai:{build:false,produce:false,waves:false}},
   waves:{start:50,every:[58,48,40],from:[[60,3],[52,2],[62,12]],comp:[['inf',3,1],['at',1,.5],['mt',0,.5],['hv',0,.2],['art',0,.15]]}},
  {name:'Bastogne',place:'Ardenas, Bélgica',date:'Dezembro de 1944',theme:'snow',layout:'open',trees:.7,P:[32,32],E:[60,4],ore:[[26,39,3],[37,40,2.6]],
   brief:'A cidade está cercada no meio da neve. Os suprimentos são escassos e os ataques vêm de todas as direções. Mantenha o perímetro até o céu limpar e a ajuda chegar.',
   obj:'Resista por 10 minutos sem perder o Quartel-General.',win:'survive',time:600,keepCY:true,
   player:{cy:true,cr:2500,blds:[['pwr',3,-2],['pwr',-3,-2],['ref',-4,2],['bar',3,1],['fac',0,4],['tur',-3,-4],['tur',5,4],['tur',6,-2]],groups:[[[0,-4],[['mt',3],['inf',6],['at',2],['med',1]]]]},
   enemy:{cr:[0,0,0],ai:{build:false,produce:false,waves:false}},
   waves:{start:70,every:[62,50,42],from:[[2,2],[61,2],[2,61],[61,61],[32,1],[62,32]],comp:[['inf',3,1],['at',1,.5],['mt',1,.5],['hv',0,.3],['art',0,.2]]}},
  {name:'Travessia do Reno',place:'Remagen, Alemanha',date:'Março de 1945',theme:'grass',layout:'river',trees:.74,
   brief:'A última grande barreira natural antes do coração do Reich. O Eixo concentrou uma base inteira do outro lado do rio. Construa, cruze pelas pontes e acabe com a resistência.',
   obj:'Elimine a base e todas as tropas do Eixo.',win:'destroyAll',
   player:{cy:true,cr:6000,groups:[[[0,-4],[['mt',3],['inf',4],['med',1]]]]},
   enemy:{cr:[3000,4500,7000],rel:BIG_E,groups:[[[-4,10],[['mt',3],['inf',5],['at',2],['hv',1]]]],ai:{build:true,produce:true,waves:true,first:[360,270,200],every:[150,115,85],size:[5,6,8]}}}
 ]},
 ax:{n:'Campanha do Eixo',span:'1940–1944',m:[
  {name:'Blitzkrieg',place:'Sedan, França',date:'Maio de 1940',theme:'grass',layout:'river',trees:.74,
   brief:'Os blindados atravessaram as Ardenas e chegaram ao rio Meuse. A defesa aliada do outro lado ainda se organiza. Ataque rápido, cruze o rio e destrua as posições antes que cheguem reforços.',
   obj:'Destrua todas as estruturas aliadas.',win:'destroyB',
   player:{cy:false,cr:0,groups:[[[0,-4],[['mt',4],['jeep',2],['inf',8],['at',2],['med',1],['art',1]]]]},
   enemy:{cr:[1200,2200,3200],rel:[['cy',-1,-1],['pwr',3,-2],['pwr',3,1],['bar',-1,3],['fac',-5,-2],['tur',-4,4],['tur',-7,1],['pill',1,6],['pill',-5,7]],groups:[[[-3,6],[['inf',6],['mt',2]]]],ai:{build:false,produce:true,waves:false}},
   events:[{t:150,msg:'Reforços blindados chegaram',at:'P',units:[['mt',2],['inf',4]]}]},
  {name:'Tobruk',place:'Líbia, Norte da África',date:'Junho de 1942',theme:'desert',layout:'open',trees:.88,rocks:.8,
   brief:'No deserto, quem controla os suprimentos controla a guerra. Estabeleça uma base, garanta os depósitos e expulse os Aliados da fortaleza costeira.',
   obj:'Elimine a base e todas as tropas aliadas.',win:'destroyAll',
   player:{cy:true,cr:4000,groups:[[[0,-4],[['mt',2],['inf',4]]]]},
   enemy:{cr:[2500,4000,6000],rel:BASE_E,groups:[[[-3,6],[['inf',4],['mt',1]]]],ai:{build:true,produce:true,waves:true,first:[380,290,210],every:[170,130,95],size:[4,5,7]}}},
  {name:'Kursk',place:'Saliente de Kursk, URSS',date:'Julho de 1943',theme:'grass',layout:'open',trees:.85,
   brief:'A maior batalha de blindados da história. Os Aliados cavaram linhas e mais linhas de canhões antitanque. Use os pesados para abrir caminho e destrua cada posição.',
   obj:'Destrua todas as estruturas aliadas.',win:'destroyB',
   player:{cy:true,cr:5000,groups:[[[0,-4],[['hv',2],['mt',2],['inf',4],['med',1]]]]},
   enemy:{cr:[3000,4500,6500],rel:[['cy',-1,-1],['pwr',3,-2],['pwr',3,1],['pwr',-5,-2],['pwr',-8,-2],['ref',-5,2],['bar',-1,3],['fac',2,4]],
    abs:[['tur',24,28],['tur',30,33],['tur',36,25],['tur',28,21],['tur',41,32],['pill',26,35],['pill',34,28],['pill',38,37],['pill',22,24]],
    groups:[[[32,30],[['inf',4],['at',2]]],[[-3,6],[['mt',2],['inf',3]]]],ai:{build:true,produce:true,waves:true,first:[420,320,240],every:[180,140,105],size:[4,5,6]}}},
  {name:'Ofensiva das Ardenas',place:'Ardenas, Bélgica',date:'Dezembro de 1944',theme:'snow',layout:'river',trees:.68,
   brief:'Uma última ofensiva no inverno, aproveitando o céu fechado. A floresta esconde uma base aliada bem defendida. Avance antes que o tempo melhore.',
   obj:'Elimine a base e todas as tropas aliadas.',win:'destroyAll',
   player:{cy:true,cr:6000,groups:[[[0,-4],[['hv',2],['mt',2],['inf',4]]]]},
   enemy:{cr:[3000,4500,7000],rel:BIG_E,groups:[[[-4,10],[['mt',4],['inf',5],['at',2]]]],ai:{build:true,produce:true,waves:true,first:[360,270,200],every:[150,115,85],size:[5,6,8]}}}
 ]}
};
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
let rs=1;const rnd=()=>{rs=(rs*1664525+1013904223)>>>0;return rs/4294967296};
const idx=(x,y)=>y*N+x,inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
const passT=t=>t===0||t===4||t===5;
const pass=(x,y)=>inb(x,y)&&passT(terr[y*N+x])&&!bocc[y*N+x];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const angD=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const turn=(a,b,s)=>{const d=angD(a,b);return Math.abs(d)<=s?b:a+Math.sign(d)*s};
const now=()=>performance.now();
const pal=f=>f==='ax'&&G&&G.cfg.theme==='desert'?FAC.axd:FAC[f];
const facOf=tm=>G.fac[tm];
const nm=(tm,k)=>NM[G.fac[tm]][k];
let save={al:0,ax:0};try{save=Object.assign(save,JSON.parse(localStorage.getItem('fda2')||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem('fda2',JSON.stringify(save))}catch(e){}};

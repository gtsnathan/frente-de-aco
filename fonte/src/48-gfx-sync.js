/* ================= SINCRONIA SIMULAÇÃO → CENA ================= */
const views=new Map(),units3=new THREE.Group(),corpses=[],drops=[],planes=[],warns=[];scene.add(units3);
const ringGeo=new THREE.RingGeometry(.8,1,28).rotateX(-Math.PI/2);
const flat=(color,o,depth)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity:o,depthWrite:false,depthTest:depth});
const inRing=(cap,mat,order)=>{const m=new THREE.InstancedMesh(ringGeo,mat,cap);m.frustumCulled=false;m.count=0;m.renderOrder=order;scene.add(m);return m};
const teamRing=inRing(260,flat(0xffffff,.8,true),2),selRing=inRing(200,flat(0xc8ffd0,.95,false),9);
const blobs=new THREE.InstancedMesh(new THREE.CircleGeometry(1,18).rotateX(-Math.PI/2),flat(0x000000,.33,true),260);blobs.frustumCulled=false;blobs.count=0;scene.add(blobs);
const TC=[new THREE.Color(0x3fa2ff),new THREE.Color(0xff4434)];
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
const setI=(im,i,x,y,z,sx,sz=sx,ry=0)=>{_q.setFromAxisAngle(UP,ry);_m.compose(_p.set(x,y,z),_q,_s.set(sx,1,sz));im.setMatrixAt(i,_m)};
function dropView(v){units3.remove(v.root);if(v.tmat){v.tmat.map.dispose();v.tmat.dispose()}if(v.flag){v.flag.geometry.dispose();v.flag.material.map.dispose();v.flag.material.dispose()}}
function clearViews(){for(const v of views.values())dropView(v);views.clear();for(const c of corpses)dropView(c.v);corpses.length=0;for(const d of [...drops,...planes,...warns])scene.remove(d.o);drops.length=planes.length=warns.length=0}
const burnt={paint:patch(new THREE.MeshStandardMaterial({color:0x23201c,roughness:.95,vertexColors:true}))};
for(const k of ['metal','cloth','wood','glow','iron','concrete'])burnt[k]=burnt.paint;
function onKill(e){const v=views.get(e.id);if(!v)return;views.delete(e.id);
 if(e.kind==='b'){v.root.updateMatrixWorld();v.model.traverse(o=>{if(o.isMesh&&o!==v.flag)o.material=burnt.paint});if(v.flag)v.flag.visible=false;corpses.push({v,t:0,type:'bld'})}
 else{if(e.d.arm){v.root.traverse(o=>{if(o.isMesh)o.material=burnt.paint});if(v.tur){v.tur.rotation.x=rn(.25);v.tur.position.y+=.06}}corpses.push({v,t:0,type:e.d.arm?'wreck':'man',x:e.x,y:e.y})}
 if(corpses.length>50)dropView(corpses.shift().v)}
const nearMan=(u)=>u.d.arm===0;
function syncUnit(u,dt,t){let v=views.get(u.id);if(!v){v=unitView(u);views.set(u.id,v);units3.add(v.root)}
 const vis=G.demo||visP(u);v.root.visible=vis;if(!vis)return;
 const sp=Math.hypot(u.x-v.px,u.y-v.py)/T;v.px=u.x;v.py=u.y;const moving=sp>.0008;
 v.root.position.set(u.x/T,terr[idx(clamp(u.x/T|0,0,N-1),clamp(u.y/T|0,0,N-1))]===4?.02:0,u.y/T);
 v.root.rotation.y=-u.a;v.recoil=Math.max(0,v.recoil-dt*5);
 if(nearMan(u)){v.phase+=sp*17;const sw=moving?Math.sin(v.phase)*.75:0;v.legs[0].rotation.z=sw;v.legs[1].rotation.z=-sw;
  v.body.position.y=.17+(moving?Math.abs(Math.cos(v.phase))*.025:Math.sin(t*2+v.phase)*.004);v.body.rotation.z=moving?-.1:0;v.body.position.x=-v.recoil*.025;return}
 if(v.tur){v.tur.rotation.y=-angD(u.a,u.ta)}
 if(v.barrel){v.barrel.position.x=v.g.bx-v.recoil*v.g.recoil*Math.cos(v.g.pitch);v.body.rotation.z=v.recoil*(u.k==='art'?.05:.03)*Math.cos(angD(u.a,u.ta))}
 if(v.tmat&&moving){v.tmat.map.offset.x-=sp*4}
 for(const w of v.wheels)w.rotation.z-=sp/.12;
 if(v.load){const c=u.cargo||0;v.load.visible=c>0;v.load.scale.y=.4+.6*Math.min(1,c/500);v.tarp.visible=c<=0}
 if(moving){v.body.position.y=Math.sin(t*23+v.phase)*.006;v.dust-=dt;if(v.dust<=0){v.dust=.11/Math.max(.35,Q.part);const th=G.cfg.theme,c=th==='snow'?[.92,.94,.97]:th==='desert'?[.72,.58,.36]:[.45,.37,.24];
   const bx=u.x/T-Math.cos(u.a)*.45,bz=u.y/T-Math.sin(u.a)*.45;emit(pNorm,{x:bx+rn(.12),y:.1,z:bz+rn(.12),vx:rn(.2),vy:.22,vz:rn(.2),life:.9,c,a:weather==='rain'||weather==='storm'?.15:.42,s:.2,s2:.62})}}
 if(u.hp<u.max*.45&&Math.random()<dt*7)fxSmoke(u.x/T,.45,u.y/T,true,.8)}
function syncBld(b,dt,t){let v=views.get(b.id);if(!v){v=bldView(b);views.set(b.id,v);units3.add(v.root)}
 const vis=G.demo||visP(b);v.root.visible=vis;if(!vis)return;
 const p=clamp((G.t-b.born)/1.2,0,1),e=1-(1-p)*(1-p);v.model.scale.y=.04+.96*e;
 if(p<1&&Math.random()<dt*30)emit(pNorm,{x:b.tx+Math.random()*b.w,y:.08,z:b.ty+Math.random()*b.h,vx:rn(.4),vy:.4,vz:rn(.4),life:.9,c:[.6,.52,.36],a:.5,s:.3,s2:.9});
 if(v.head){v.head.rotation.y=-b.ta;v.recoil=Math.max(0,(v.recoil||0)-dt*5);v.head.position.x=-Math.cos(b.ta)*(v.recoil||0)*.05;v.head.position.z=-Math.sin(b.ta)*(v.recoil||0)*.05}
 const powered=G.teams[b.team].use<=G.teams[b.team].pw;
 if(v.spin&&powered)v.spin.rotation.y+=dt*1.3;
 if(v.flag){const g=v.flag.geometry.attributes.position;for(let i=0;i<g.count;i++){const x=g.getX(i);g.setZ(i,Math.sin(t*5*Math.max(1,UNI.wind.value*.6)-x*11)*x*.11)}g.needsUpdate=true;if(!(frameN%4))v.flag.geometry.computeVertexNormals()}
 v.smk-=dt;if(v.smk<=0){v.smk=.16;const X=b.tx+b.w/2,Z=b.ty+b.h/2;
  if(b.k==='pwr'&&powered)fxSmoke(X+.55,1.25,Z-.45,false,1);if(b.k==='fac'&&G.teams[b.team].q.veh.length)fxSmoke(X+1.05,1.9,Z-1,false,1);
  if(b.hp<b.max*.5){fxSmoke(X+rn(b.w*.3),.8,Z+rn(b.h*.3),true,1.3);if(b.hp<b.max*.25)emit(pAdd,{x:X+rn(b.w*.3),y:.7,z:Z+rn(b.h*.3),vx:0,vy:.8,vz:0,life:.5,c:[1,.6,.15],c2:[.8,.1,0],s:.45,s2:.15})}}}
function stepCorpses(dt){for(let i=corpses.length-1;i>=0;i--){const c=corpses[i],v=c.v;c.t+=dt;let done=false;
  if(c.type==='man'){v.root.rotation.z=Math.min(Math.PI/2,c.t*5);if(c.t>2.5)v.root.position.y-=dt*.12;done=c.t>4}
  else if(c.type==='wreck'){if(c.t<6&&Math.random()<dt*8){fxSmoke(c.x/T,.4,c.y/T,true,1);if(c.t<3)emit(pAdd,{x:c.x/T+rn(.15),y:.4,z:c.y/T+rn(.15),vx:0,vy:.6,vz:0,life:.4,c:[1,.55,.1],s:.3,s2:.1})}if(c.t>9)v.root.position.y-=dt*.12;done=c.t>13}
  else{v.model.scale.y=Math.max(.06,v.model.scale.y-dt*1.4);v.model.rotation.z=Math.min(.06,c.t*.1);if(c.t>5)v.root.position.y-=dt*.1;done=c.t>8}
  if(done){dropView(v);corpses.splice(i,1)}}}
/* eventos visuais: avião, paraquedas, alerta de artilharia */
function parachute(x,y,dur,team,kind){const o=new THREE.Group(),f=G.fac[team];
 const ch=new THREE.Mesh(new THREE.SphereGeometry(.42,12,6,0,6.283,0,1.2),new THREE.MeshStandardMaterial({color:team?0xb4584a:0xd8d3b8,side:THREE.DoubleSide,roughness:.9}));ch.position.y=.95;ch.castShadow=true;o.add(ch);
 if(kind==='crate'){const b=new THREE.Mesh(new RoundedBoxGeometry(.42,.34,.42,2,.03),new THREE.MeshStandardMaterial({map:TEX.wood.map,color:0xc99a5c}));b.position.y=.18;b.castShadow=true;o.add(b)}
 else{const g=manGeo('inf',f),b=meshes(g.body);b.position.y=.2;o.add(b)}
 for(const [a,b] of [[-.36,-.1],[.36,.1],[.1,-.36],[-.1,.36]]){o.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a,1.1,b),new THREE.Vector3(0,.3,0)]),new THREE.LineBasicMaterial({color:0x333333})))}
 o.position.set(x/T,7,y/T);scene.add(o);drops.push({o,t:0,dur})}
function plane(x,y,team){const C=colors(G.fac[team]),k=new Kit();k.cyl('paint',C.l,.16,.07,2,0,0,0,10,0,-Math.PI/2).ball('paint',C.l,.16,1,0,0,1.3,1,1,2).box('paint',C.b,.5,.04,3,.2,.02,0).box('paint',C.b,.26,.03,1.1,-.85,.03,0).box('paint',C.d,.3,.45,.04,-.9,.22,0);
 for(const s of [-.65,.65])k.cyl('paint',C.d,.09,.09,.45,.42,0,s,8,0,-Math.PI/2).box('metal','#1c1c19',.02,.6,.05,.68,0,s);
 emblem3(k,G.fac[team],.2,.045,.95,.17);emblem3(k,G.fac[team],.2,.045,-.95,.17);
 const o=meshes(k.geo());scene.add(o);planes.push({o,t:0,x:x/T,z:y/T})}
function warn(x,y,r,dur){const o=new THREE.Mesh(ringGeo,flat(0xff3020,.9,false));o.position.set(x/T,.06,y/T);o.scale.setScalar(r/T);o.renderOrder=9;scene.add(o);warns.push({o,t:0,dur,r:r/T})}
function stepEvents(dt){for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;const a=Math.min(1,d.t/d.dur);d.o.position.y=7*(1-a);d.o.rotation.z=Math.sin(d.t*2.2)*.12*(1-a);if(a>=1){scene.remove(d.o);drops.splice(i,1)}}
 for(let i=planes.length-1;i>=0;i--){const p=planes[i];p.t+=dt;const s=(p.t-1.6)*8;p.o.position.set(p.x+FWD.x*s,5.5,p.z+FWD.z*s);p.o.rotation.y=-yaw;p.o.rotation.x=Math.sin(p.t)*.06;if(p.t>5){scene.remove(p.o);p.o.traverse(m=>{if(m.geometry)m.geometry.dispose()});planes.splice(i,1)}}
 for(let i=warns.length-1;i>=0;i--){const w=warns[i];w.t+=dt;w.o.scale.setScalar(w.r*(1+.08*Math.sin(w.t*10)));w.o.material.opacity=.5+.4*Math.sin(w.t*10);if(w.t>w.dur){scene.remove(w.o);w.o.material.dispose();warns.splice(i,1)}}}
/* rótulos 2D: vida, caixa de seleção, marcas */
const ctx=ov2.getContext('2d');
function hpBar(x,y,w,f){ctx.fillStyle='#000b';ctx.fillRect(x-1.5,y-1.5,w+3,7);ctx.fillStyle=f>.6?'#6ee07a':f>.3?'#f0bc2c':'#ff4a34';ctx.fillRect(x,y,w*f,4);ctx.fillStyle='rgba(0,0,0,.45)';for(let i=1;i<5;i++)ctx.fillRect(x+w*i/5,y,1,4)}
const unitH=u=>u.d.arm===0?.85:u.k==='jeep'||u.k==='harv'?.75:.7;
function drawOverlay(){const d=ovDpr();ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,vw,vh);if(!G||G.demo)return;const z=cam.z;
 const bar=e=>{if(e.kind==='b'){const [x,y]=toS(e.x,e.y,1.3),w=e.w*26*z;hpBar(x-w/2,y,w,e.hp/e.max)}else{const [x,y]=toS(e.x,e.y,unitH(e)),w=(e.d.arm?30:20)*z;hpBar(x-w/2,y-4,w,e.hp/e.max);if(e.k==='harv'&&e.cargo){ctx.fillStyle='#f3d37a';ctx.fillRect(x-w/2,y+2,w*e.cargo/500,2)}}};
 drawWellBars();
 for(const e of G.sel)bar(e);
 for(const e of [...G.units,...G.blds])if(e.hp<e.max&&G.t-e.hitT<4&&visP(e)&&!G.sel.includes(e))bar(e);
 const s1=G.sel.length===1&&G.sel[0].kind==='b'?G.sel[0]:null;
 if(s1&&G.rally[s1.k]&&G.prim[s1.k]===s1){const r=G.rally[s1.k],a=toS(s1.x,s1.y),b=toS((r[0]+.5)*T,(r[1]+.5)*T);ctx.strokeStyle='#7cf08a';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#7cf08a';ctx.fillRect(b[0]-1,b[1]-18,2,18);ctx.fillRect(b[0],b[1]-18,11,7)}
 for(const m of G.marks){const p=m.t/(m.big?2:.6),[x,y]=toS(m.x,m.y),r=(m.big?52:18)*z*(1-p*.6);ctx.strokeStyle=m.c;ctx.globalAlpha=Math.max(0,1-p);ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(x,y,r,r*SP,0,0,7);ctx.stroke();ctx.globalAlpha=1}
 if(gest&&gest.mode==='box'){const b=gest;ctx.strokeStyle='#bff5c4';ctx.lineWidth=1.5;ctx.fillStyle='rgba(120,240,140,.12)';const rx=Math.min(b.sx,b.cx),ry=Math.min(b.sy,b.cy),rw=Math.abs(b.cx-b.sx),rh=Math.abs(b.cy-b.sy);ctx.fillRect(rx,ry,rw,rh);ctx.strokeRect(rx,ry,rw,rh)}
 if(G.amove){ctx.fillStyle='#ff6a5a';ctx.font='700 15px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.fillText('ATAQUE: toque no destino',vw/2,vh-22);ctx.shadowBlur=0}}
/* fantasma de construção */
const ghost={o:null,k:null,tiles:null,range:null,mat:new THREE.MeshBasicMaterial({color:0x60ff80,transparent:true,opacity:.45,depthWrite:false})};
function syncGhost(){const k=G.placing;if(!k||!G.ghost){if(ghost.o){scene.remove(ghost.o);ghost.o=null;ghost.k=null}return}
 const d=BD[k];if(ghost.k!==k){if(ghost.o)scene.remove(ghost.o);const o=new THREE.Group(),m=meshes(bldGeo(k,G.fac[0]));m.traverse(x=>{if(x.isMesh){x.material=ghost.mat;x.castShadow=false}});o.add(m);
  const tiles=new THREE.Mesh(new THREE.PlaneGeometry(d.w,d.h).rotateX(-Math.PI/2),flat(0x50dc64,.35,false));tiles.position.y=.03;o.add(tiles);ghost.tiles=tiles;
  if(d.wpn){const r=new THREE.Mesh(new THREE.RingGeometry(.985,1,64).rotateX(-Math.PI/2),flat(0xffffff,.5,false));r.scale.setScalar(WD[d.wpn].rng);r.position.y=.05;o.add(r)}ghost.o=o;ghost.k=k;scene.add(o)}
 const [gx,gy]=G.ghost,ok=canPlace(0,k,gx,gy);ghost.o.position.set(gx+d.w/2,0,gy+d.h/2);ghost.mat.color.set(ok?0x70ff90:0xff5548);ghost.tiles.material.color.set(ok?0x40d860:0xf04030)}
let oreT=0;
let frameN=0;
function frame3(dt){if(!G)return;resize();frameN++;UNI.time.value+=dt;stepYaw();placeCamera();
 for(const u of G.units)if(!u.dead)syncUnit(u,dt,UNI.time.value);
 for(const b of G.blds)if(!b.dead)syncBld(b,dt,UNI.time.value);
 const alive=new Set();for(const u of G.units)alive.add(u.id);for(const b of G.blds)alive.add(b.id);
 for(const [id,v] of views)if(!alive.has(id)){dropView(v);views.delete(id)}
 let nt=0,ns=0,nb=0;
 for(const u of G.units){if(u.dead||!(G.demo||visP(u)))continue;const r=u.d.arm===0?.27:u.k==='hv'?.68:u.k==='jeep'?.48:.6,x=u.x/T,z=u.y/T;
  if(nt<260){setI(teamRing,nt,x,.025,z,r);teamRing.setColorAt(nt,TC[u.team]);nt++}
  if(!Q.shadow&&nb<260)setI(blobs,nb++,x,.018,z,r*.75)}
 for(const e of G.sel){if(ns>=200)break;if(e.kind==='u')setI(selRing,ns++,e.x/T,.05,e.y/T,e.d.arm===0?.38:e.k==='hv'?.85:.74);else setI(selRing,ns++,e.x/T,.06,e.y/T,e.w*.72)}
 teamRing.count=nt;selRing.count=ns;blobs.count=nb;teamRing.instanceMatrix.needsUpdate=selRing.instanceMatrix.needsUpdate=blobs.instanceMatrix.needsUpdate=true;if(teamRing.instanceColor)teamRing.instanceColor.needsUpdate=true;
 if(fogDirty)updateFog();
 if((oreT-=dt)<=0){oreT=.5;updOre()}
 if(waterTex){waterTex.offset.x+=dt*.012;waterTex.offset.y+=dt*.02}
 stepShots();syncWells(dt,UNI.time.value);stepBirds(dt,UNI.time.value);stepCorpses(dt);stepEvents(dt);stepFx(dt);stepWeather(dt);syncGhost();
 liteSweep();renderer.info.reset();if(Q.shadow&&(Q===QUAL.ultra||frameN&1||!sun.shadow.map))renderer.shadowMap.needsUpdate=true;if(composer)composer.render(dt);else renderer.render(scene,camera);drawOverlay()}
/* retratos das unidades e estruturas para o painel */
let pR=null,pS=null,pC=null;const icons={};
function portrait(k,f){const key=k+f;if(icons[key])return icons[key];
 if(!pR){pR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pR.setSize(192,144);pR.toneMapping=THREE.ACESFilmicToneMapping;pS=new THREE.Scene();pS.add(new THREE.HemisphereLight(0xeaf2ff,0x6a5a40,2.2));const l=new THREE.DirectionalLight(0xfff0d8,3);l.position.set(2,4,3);pS.add(l);pC=new THREE.OrthographicCamera(-1,1,.75,-.75,.1,50)}
 /* materiais sem névoa, pois o retrato usa outro contexto */
 const keep=G;if(!G)G={cfg:{theme:'grass'},fac:['al','ax']};const fk=[G.fac,G.cfg];G.fac=[f,f];
 let o;if(BD[k]){o=new THREE.Group();o.add(meshes(bldGeo(k,f)));if(k==='tur'||k==='pill'){const h=meshes(headGeo(k,f));h.position.y=.16;h.rotation.y=-.6;o.add(h)}}
 else{const v=unitView({k,d:UDF[f][k],team:0,x:0,y:0});o=v.root;o.rotation.y=-.55}
 G.fac=fk[0];G=keep;
 const plain={};o.traverse(m=>{if(m.isMesh){const s=m.material,key2=s.uuid;m.material=plain[key2]||(plain[key2]=new THREE.MeshStandardMaterial({vertexColors:s.vertexColors,color:s.color,roughness:s.roughness,metalness:s.metalness*.5,emissive:s.emissive,emissiveIntensity:s.emissiveIntensity*.4,map:s.map?new THREE.CanvasTexture(s.map.image):null}));if(plain[key2].map){plain[key2].map.wrapS=plain[key2].map.wrapT=THREE.RepeatWrapping;plain[key2].map.colorSpace=THREE.SRGBColorSpace}}});
 pS.add(o);const box=new THREE.Box3().setFromObject(o),c=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()),r=Math.max((sz.x+sz.z)*.31,(sz.y*.62+(sz.x+sz.z)*.2)*1.15,.18);
 pC.left=-r;pC.right=r;pC.top=r*.75;pC.bottom=-r*.75;pC.position.set(c.x+6,c.y+5,c.z+6);pC.lookAt(c);pC.updateProjectionMatrix();pR.render(pS,pC);pS.remove(o);
 for(const m of Object.values(plain)){m.map&&m.map.dispose();m.dispose()}
 return icons[key]=pR.domElement.toDataURL()}
const GFX={
 buildMap(cfg){clearViews();clearFx();buildWorld(cfg);fogDirty=true;shake=0;sun.intensity=LIGHT.sun*(G&&1)},
 setWeather,boom:fxBoom,scorch:fxScorch,muzzle:fxMuzzle,tracer:fxTracer,heal:fxHeal,trail(s){},onKill,parachute,plane,warn,portrait
};

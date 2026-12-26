/* ================= TERRENO E CENÁRIO ================= */
let world=null,waterTex=null,oreMesh=null,oreSig=-1,shoreTex=null;
function foam(m){const base=m.onBeforeCompile;m.onBeforeCompile=sh=>{base(sh);sh.uniforms.uShore={value:shoreTex};
  sh.fragmentShader='uniform sampler2D uShore;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
  { float d=texture2D(uShore,vFogP/64.).r;float wob=sin(vFogP.x*5.3+uTime*1.6)*.05+sin(vFogP.y*4.1-uTime*1.3)*.05;
    float edge=1.-smoothstep(.5,.78,d+wob);float line=smoothstep(.55,1.,sin((d+wob)*26.-uTime*2.2))*(1.-smoothstep(.62,.93,d));
    float fo=clamp(edge*.75+line*.45,0.,1.)*step(.02,d);float fv=texture2D(uFog,clamp(vFogP/64.,.008,.992)).r;
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.86,.93,.95)*smoothstep(.05,.85,fv),fo*.8);gl_FragColor.rgb+=vec3(.05,.09,.11)*(1.-d)*fv; }`)};
 m.customProgramCacheKey=()=>'fogfoam'}
const PALT={grass:{g:['#4d6b2c','#5d7b33','#6f8a3a','#43602a'],dirt:'#8a6a45',sand:'#cbb483',bed:'#4f5a44',out:'#33471f',water:0x2b6076},
 snow:{g:['#dfe6ec','#cfd9e2','#eef2f5','#c6d1db'],dirt:'#9a8877',sand:'#d8dbdd',bed:'#5d7784',out:'#aeb9c3',water:0x4a7488},
 desert:{g:['#c9a262','#d3ae6e','#bd9455','#dcbb7c'],dirt:'#a7774a',sand:'#e0c68e',bed:'#8a7a54',out:'#a58552',water:0x2f7480}};
function paintGround(cfg,size){const th=cfg.theme,P_=PALT[th]||PALT.grass,beach=cfg.layout==='beach',s=size/N;
 return canvasOf(size,(c)=>{c.fillStyle=P_.g[0];c.fillRect(0,0,size,size);
  const soft=(x,y,r,color,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);const k=new THREE.Color(color),rgb=`${k.getStyle().slice(4,-1)}`;g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.55,`rgba(${rgb},${a*.8})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
  for(let i=0;i<1400;i++)soft(Math.random()*size,Math.random()*size,s*(1+Math.random()*3),P_.g[(Math.random()*4)|0],.55);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=terr[idx(x,y)],X=(x+.5)*s,Y=(y+.5)*s,j=()=>(Math.random()-.5)*s*.5;
   if(t===1||t===4){soft(X,Y,s*1.25,P_.sand,.9)}
   else if(t===5||(beach&&y>=N-13)){const col=beach&&y>=N-13?P_.sand:P_.dirt;const sandy=beach&&y>=N-13;soft(X,Y,s*1.05,col,sandy?.85:th==='desert'?.2:.38);for(let k=0;k<11;k++)soft(X+(Math.random()-.5)*s*1.7,Y+(Math.random()-.5)*s*1.7,s*(.14+Math.random()*.3),col,sandy?.8:th==='desert'?.32:.6);
    if(!sandy)for(let k=0;k<4;k++)soft(X+(Math.random()-.5)*s*1.6,Y+(Math.random()-.5)*s*1.6,s*(.1+Math.random()*.22),P_.g[(Math.random()*4)|0],.85)}
   else if(t===3)soft(X,Y,s*1.2,th==='snow'?'#9fb0b8':th==='desert'?'#8d8448':'#33481f',.65);
   else if(t===2)soft(X,Y,s,P_.dirt,.45)}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=terr[idx(x,y)];if(t===1||t===4)soft((x+.5)*s,(y+.5)*s,s*.95,P_.bed,.95)}
  if(th==='grass'){c.lineWidth=Math.max(1,s/28);for(let i=0;i<N*N*9;i++){const x=Math.random()*size,y=Math.random()*size;c.strokeStyle=['rgba(160,185,80,.5)','rgba(45,70,20,.5)','rgba(120,150,55,.55)'][i%3];c.beginPath();c.moveTo(x,y);c.lineTo(x+(Math.random()-.5)*s*.1,y-s*(.07+Math.random()*.12));c.stroke()}}
  if(th==='desert'){c.strokeStyle='rgba(120,85,40,.2)';c.lineWidth=s*.07;for(let i=0;i<700;i++){const x=Math.random()*size,y=Math.random()*size,l=s*(.5+Math.random());c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-l*.2,x+l,y);c.stroke()}}
  const n=size*size/70;for(let i=0;i<n;i++){const x=Math.random()*size,y=Math.random()*size,q=Math.random();c.fillStyle=q<.5?(th==='snow'?'rgba(110,135,165,.22)':'rgba(25,30,5,.22)'):(th==='snow'?'rgba(255,255,255,.55)':'rgba(255,240,180,.16)');c.fillRect(x,y,1+Math.random()*2,1+Math.random()*3)}
  for(let i=0;i<900;i++){const x=Math.random()*size,y=Math.random()*size;c.fillStyle='rgba(60,55,45,.35)';c.beginPath();c.ellipse(x,y,s*.06,s*.045,Math.random()*3,0,7);c.fill();c.fillStyle='rgba(235,230,210,.3)';c.fillRect(x-s*.03,y-s*.03,s*.04,s*.02)}
 })}
function inst(geo,mat,list,shadow=true){ /* instâncias agrupadas em blocos para descarte por câmera */
 const chunks={};for(const it of list){const k=(it.x/16|0)+'_'+(it.z/16|0);(chunks[k]||(chunks[k]=[])).push(it)}
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),sc=new THREE.Vector3(),col=new THREE.Color();
 for(const k in chunks){const L=chunks[k],im=new THREE.InstancedMesh(geo,mat,L.length);im.userData.own=false;
  L.forEach((it,i)=>{q.setFromAxisAngle(up,it.r||0);m4.compose(p.set(it.x,it.y||0,it.z),q,sc.set(it.s||1,it.sy||it.s||1,it.s||1));im.setMatrixAt(i,m4);const v=it.v??1;im.setColorAt(i,col.setRGB(v,v,v))});
  im.castShadow=shadow&&Q.shadow>0&&!!Q.all;im.receiveShadow=true;im.computeBoundingSphere();world.add(im)}}
function propGeo(kind,th){return cached('p'+kind+th,()=>{const k=new Kit(),snow=th==='snow';
 if(kind==='pine'){k.cyl('paint','#5a3f28',.045,.07,.35,0,.17,0,7);[[.34,.45,.36],[.27,.4,.62],[.18,.36,.87]].forEach(([r,h,y],i)=>{k.cyl('paint',i%2?'#355a31':'#2b4c2a',0,r,h,0,y,0,9);if(snow)k.cyl('paint','#eef3f5',0,r*.62,h*.55,0,y+h*.25,0,9)})}
 else if(kind==='oak'){k.cyl('paint','#5a4028',.05,.085,.45,0,.22,0,7);for(const [x,y,z,r,c] of [[0,.66,0,.3,'#48702c'],[.17,.55,.08,.2,'#3d6226'],[-.16,.58,-.06,.22,'#588332'],[.02,.88,.04,.19,'#659238'],[-.04,.55,.17,.17,'#3d6226']])k.ball('paint',snow?'#dfe8e8':c,r,x,y,z,1,.85,1,1)}
 else if(kind==='palm'){for(let i=0;i<5;i++)k.cyl('paint','#8a6a40',.035,.05,.2,i*.02,.1+i*.19,0,7,0,-.08);for(let i=0;i<7;i++){const a=i/7*6.283;k.box('paint',i%2?'#5f7a30':'#72903a',.5,.015,.13,.1+Math.cos(a)*.22,1.0,Math.sin(a)*.22,-a,0,-.35)}}
 else if(kind==='bush'){for(const [x,y,z,r] of [[0,.1,0,.18],[.16,.07,.08,.12],[-.13,.08,-.07,.13]])k.ball('paint','#6f7a3a',r,x,y,z,1,.75,1,1)}
 else if(kind==='rock'){const g=new THREE.DodecahedronGeometry(.26,0);g.scale(1,.7,.85);k.add('paint',g,th==='desert'?'#b89c72':'#8f8e86',0,.12,0);k.add('paint',new THREE.DodecahedronGeometry(.13,0),th==='desert'?'#a58a60':'#7d7c74',.25,.07,.13);if(snow)k.ball('paint','#f2f5f7',.19,0,.25,0,1,.35,.9,1)}
 else if(kind==='hedgehog'){for(const [rx,rz] of [[.8,0],[-.4,.75],[-.4,-.75]])k.box('iron','#6e4a32',.07,.62,.07,0,.2,0,0,rx,rz)}
 else if(kind==='tuft'){for(let i=0;i<5;i++){const a=i*1.3;k.cyl('paint',i%2?'#7d9440':'#5f7a2e',0,.018,.14+i%3*.03,Math.cos(a)*.05,.07,Math.sin(a)*.05,3,Math.sin(a)*.3,Math.cos(a)*.3)}}
 return k.geo().paint||k.geo().iron})}
function disposeWorld(){if(!world)return;scene.remove(world);world.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own){o.geometry.dispose();[].concat(o.material).forEach(m=>{m.map&&m.map.dispose();m.normalMap&&m.normalMap.dispose();m.dispose()})}});oreMesh=null;oreSig=-1}
let detailN=null,leafMat=null,plainMat=null;
function buildWorld(cfg){disposeWorld();world=new THREE.Group();scene.add(world);const th=cfg.theme,P_=PALT[th]||PALT.grass,beach=cfg.layout==='beach';
 const own=(m,shadow)=>{m.userData.own=true;m.receiveShadow=true;m.castShadow=!!shadow;world.add(m);return m};
 if(!detailN){const c=canvasOf(256,(g,n)=>{g.fillStyle='#808080';g.fillRect(0,0,n,n);blotch(g,n,60,'rgba(255,255,255,.35)',4,20);blotch(g,n,60,'rgba(0,0,0,.35)',4,20);speck(g,n,2500,'rgba(0,0,0,.35)','rgba(255,255,255,.35)')});detailN=normalFrom(c,2.2)}
 if(!leafMat){leafMat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),true);plainMat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:.08}))}
 const size=Math.min(Q.tex,renderer.capabilities.maxTextureSize),gtex=texOf(paintGround(cfg,size),true);gtex.wrapS=gtex.wrapT=THREE.ClampToEdgeWrapping;gtex.flipY=false;
 const dn=texOf(detailN);dn.repeat.set(20,20);
 const seg=Q.seg,g=new THREE.PlaneGeometry(N,N,seg,seg);g.rotateX(-Math.PI/2);g.translate(N/2,0,N/2);
 const depth=(x,y)=>{if(!inb(x,y))return 0;const t=terr[idx(x,y)];return t===1||t===4?1:0};
 const pos=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),fx=x-.5,fz=z-.5,ix=Math.floor(fx),iz=Math.floor(fz),u=fx-ix,v=fz-iz;
  const w=(depth(ix,iz)*(1-u)+depth(ix+1,iz)*u)*(1-v)+(depth(ix,iz+1)*(1-u)+depth(ix+1,iz+1)*u)*v;
  const s=clamp((w-.2)/.6,0,1);pos.setY(i,-.42*s*s*(3-2*s));uv.setXY(i,x/N,z/N)}
 g.computeVertexNormals();
 own(new THREE.Mesh(g,patch(new THREE.MeshStandardMaterial({map:gtex,normalMap:dn,normalScale:new THREE.Vector2(.55,.55),roughness:th==='snow'?.75:.95}))));
 const out=new THREE.PlaneGeometry(N+80,N+80,1,1);out.rotateX(-Math.PI/2);
 own(new THREE.Mesh(out,patch(new THREE.MeshStandardMaterial({color:P_.out,roughness:1})))).position.set(N/2,-.5,N/2);
 /* água */
 let hasW=false;for(let i=0;i<N*N;i++)if(terr[i]===1||terr[i]===4){hasW=true;break}
 if(hasW){waterTex=texOf(normalFrom(canvasOf(256,(c,n)=>{c.fillStyle='#808080';c.fillRect(0,0,n,n);blotch(c,n,90,'rgba(255,255,255,.3)',6,22);blotch(c,n,90,'rgba(0,0,0,.3)',6,22)}),2.5));waterTex.repeat.set(16,16);
  /* espuma nas margens: máscara da água lida no shader */
  const sd=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){sd[i*4]=terr[i]===1||terr[i]===4?255:0;sd[i*4+3]=255}
  if(shoreTex)shoreTex.dispose();shoreTex=new THREE.DataTexture(sd,N,N,THREE.RGBAFormat);shoreTex.magFilter=shoreTex.minFilter=THREE.LinearFilter;shoreTex.needsUpdate=true;
  const w=new THREE.PlaneGeometry(N,N);w.rotateX(-Math.PI/2);own(new THREE.Mesh(w,patch(new THREE.MeshStandardMaterial({color:P_.water,roughness:.12,metalness:.35,transparent:true,opacity:.8,normalMap:waterTex,normalScale:new THREE.Vector2(.6,.6)})))).position.set(N/2,-.14,N/2);foam(world.children[world.children.length-1].material)}else waterTex=null;
 /* pontes */
 const planks=[],posts=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(terr[idx(x,y)]===4){planks.push({x:x+.5,z:y+.5,y:-.03,v:.85+Math.random()*.25});for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(inb(x+dx,y+dy)&&terr[idx(x+dx,y+dy)]===1)posts.push({x:x+.5+dx*.47,z:y+.5+dy*.47,y:.1})}
 if(planks.length){inst(cached('plank',()=>{const k=new Kit();for(let i=0;i<4;i++)k.box('paint',i%2?'#8a673c':'#765731',1.04,.07,.245,0,0,-.375+i*.25);return k.geo().paint}),plainMat,planks,false);
  inst(cached('post',()=>new Kit().box('paint','#5d4526',.1,.34,.1,0,0,0).geo().paint),plainMat,posts)}
 /* vegetação, rochas, obstáculos */
 const L={pine:[],oak:[],palm:[],bush:[],rock:[],hedgehog:[],tuft:[]},r=Math.random;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=terr[idx(x,y)];
  if(t===3){const n=Q.seg<128?1:2;for(let k=0;k<n;k++){const it={x:x+(n>1?.28+k*.44:.5)+(r()-.5)*.25,z:y+.5+(r()-.5)*.5,r:r()*6.28,s:.75+r()*.4,v:.82+r()*.34};
     (th==='desert'?(r()<.25?L.palm:L.bush):th==='snow'?L.pine:(r()<.35?L.pine:L.oak)).push(it)}}
  else if(t===2){(beach&&y>=N-13?L.hedgehog:L.rock).push({x:x+.5+(r()-.5)*.3,z:y+.5+(r()-.5)*.3,r:r()*6.28,s:.8+r()*.5,v:.85+r()*.25})}
  else if(t===0&&Q.grass&&th!=='snow'&&!(beach&&y>=N-13)){for(let k=0;k<2;k++)if(r()<Q.grass*(th==='desert'?.08:.6))L.tuft.push({x:x+r(),z:y+r(),r:r()*6,s:1+r()*.9,v:.85+r()*.4})}}
 /* moldura de floresta fora do mapa */
 for(let i=0;i<(Q.lite?250:Q===QUAL.low?700:1700);i++){const x=-14+r()*(N+28),z=-14+r()*(N+28);if(x>-.6&&x<N+.6&&z>-.6&&z<N+.6)continue;(th==='desert'?L.bush:th==='snow'?L.pine:(r()<.5?L.pine:L.oak)).push({x,z,y:-.5,r:r()*6,s:1+r()*.8,v:.7+r()*.3})}
 for(const k in L)if(L[k].length)inst(propGeo(k,th),k==='rock'||k==='hedgehog'?plainMat:leafMat,L[k],k!=='tuft');
 /* caixas de suprimento */
 const cg=cached('orec',()=>{const k=new Kit();k.box('paint','#b0814a',.3,.24,.3,0,.12,0).box('paint','#6e4c28',.32,.035,.32,0,.06,0).box('paint','#6e4c28',.32,.035,.32,0,.19,0).box('paint','#d8b25a',.2,.012,.07,0,.246,0).cyl('paint','#4f6034',.09,.09,.24,.26,.12,.12,10).cyl('paint','#2c3620',.095,.095,.02,.26,.19,.12,10);return k.geo().paint});
 let n=0;for(let i=0;i<N*N;i++)if(oreCap[i])n++;
 if(n){oreMesh=new THREE.InstancedMesh(cg,plainMat,n*3);oreMesh.castShadow=oreMesh.receiveShadow=true;oreMesh.frustumCulled=false;world.add(oreMesh)}
 /* luz e céu do tema */
 baseLight(th)}
let LIGHT={sun:2.4,hemi:.9};
function baseLight(th){LIGHT=th==='snow'?{sun:1.7,hemi:.85,c:0xf4f6ff,sky:0xd4e4ff,gnd:0x7a8290,ex:.92}:th==='desert'?{sun:2.7,hemi:.8,c:0xffe6bd,sky:0xfff0d8,gnd:0x8a6a40,ex:.98}:{sun:3,hemi:.75,c:0xffedd0,sky:0xcfe2ff,gnd:0x5a4a30,ex:1.08};
 sun.color.set(LIGHT.c);hemi.color.set(LIGHT.sky);hemi.groundColor.set(LIGHT.gnd);renderer.toneMappingExposure=LIGHT.ex}
function updOre(){if(!oreMesh)return;let sig=0;for(let i=0;i<N*N;i++)if(oreCap[i])sig+=Math.ceil(ore[i]/130)*(i%97+1);if(sig===oreSig)return;oreSig=sig;
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),p=new THREE.Vector3(),s=new THREE.Vector3();let n=0;
 for(let i=0;i<N*N;i++){if(!oreCap[i]||!ore[i])continue;const x=i%N,y=i/N|0,c=Math.min(3,Math.ceil(ore[i]/150));for(let k=0;k<c;k++){const h=(i*7919+k*104729)%1000/1000;q.setFromAxisAngle(up,h*6);
   m.compose(p.set(x+.25+k*.25+(h-.5)*.15,0,y+.3+((k*.37+h)%1)*.4),q,s.setScalar(.75+h*.3));oreMesh.setMatrixAt(n++,m)}}
 oreMesh.count=n;oreMesh.instanceMatrix.needsUpdate=true}

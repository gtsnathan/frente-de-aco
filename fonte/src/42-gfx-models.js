/* ================= MODELOS 3D PROCEDURAIS ================= */
const _c=new THREE.Color();
function prep(g,color,uvk){if(g.index){const n=g.toNonIndexed();g.dispose();g=n}
 const p=g.attributes.position,nr=g.attributes.normal,col=new Float32Array(p.count*3),uv=new Float32Array(p.count*2);_c.set(color);
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ax=Math.abs(nr.getX(i)),ay=Math.abs(nr.getY(i)),az=Math.abs(nr.getZ(i));
  const ao=.78+.22*clamp(y*3,0,1);col[i*3]=_c.r*ao;col[i*3+1]=_c.g*ao;col[i*3+2]=_c.b*ao;
  uv[i*2]=(ax>ay&&ax>az?z:x)*uvk;uv[i*2+1]=(ay>ax&&ay>az?z:y)*uvk}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(k))g.deleteAttribute(k);g.clearGroups();return g}
/* Kit: acumula peças por material e gera uma malha por material */
class Kit{constructor(only){this.m={};this.only=only}
 add(mat,g,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){if(this.only)mat=this.only(mat);if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z);(this.m[mat]||(this.m[mat]=[])).push(prep(g,color,mat==='cloth'?3:1.6));return this}
 box(m,c,w,h,d,x,y,z,ry=0,rx=0,rz=0){return this.add(m,new THREE.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)}
 rbox(m,c,w,h,d,x,y,z,r=.04,ry=0){return this.add(m,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.2,h/2.2,d/2.2)),c,x,y,z,0,ry,0)}
 cyl(m,c,r0,r1,h,x,y,z,s=12,rx=0,rz=0,ry=0){return this.add(m,new THREE.CylinderGeometry(r0,r1,h,s),c,x,y,z,rx,ry,rz)}
 ball(m,c,r,x,y,z,sx=1,sy=1,sz=1,d=1){const g=new THREE.IcosahedronGeometry(r,d);g.scale(sx,sy,sz);return this.add(m,g,c,x,y,z)}
 /* perfil lateral (x,y) extrudado em largura w */
 prism(m,c,pts,w,z=0,bev=.02){const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,w-bev*2),bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1});g.translate(0,0,-(w-bev*2)/2);return this.add(m,g,c,0,0,z)}
 geo(){const o={};for(const k in this.m){o[k]=mergeGeometries(this.m[k]);this.m[k].forEach(g=>g.dispose())}return o}
}
const GEO={};
const VEH=m=>m==='metal'?'metal':'paint',ONE=()=>'paint',MANK=()=>'cloth';
const cached=(k,fn)=>GEO[k]||(GEO[k]=fn());
function meshes(geos,matOver){const g=new THREE.Group();for(const k in geos){const m=new THREE.Mesh(geos[k],(matOver&&matOver[k])||MAT[k]);m.castShadow=m.receiveShadow=true;g.add(m)}return g}
const shade=(hex,f)=>{const c=new THREE.Color(hex);c.multiplyScalar(f);return '#'+c.getHexString()};
function colors(f){const p=pal(f);return {b:shade(p.body,1.18),d:shade(p.dark,1.1),l:shade(p.light,1.08),u:p.uni,h:p.helm}}
/* emblema: estrela (Aliados) ou cruz (Eixo), deitado */
function emblem3(k,f,x,y,z,r){if(f==='al'){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.42:r;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(q,0)}const g=new THREE.ShapeGeometry(s);k.add('paint',g,'#f4f2e8',x,y,z,-Math.PI/2)}
 else{k.box('paint','#f4f2e8',r*2,.006,r*.75,x,y,z).box('paint','#f4f2e8',r*.75,.006,r*2,x,y,z).box('paint','#14140f',r*1.6,.01,r*.36,x,y,z).box('paint','#14140f',r*.36,.01,r*1.6,x,y,z)}}

/* ----- veículos (frente = +x) ----- */
function tankGeo(k,f){return cached(k+f+G.cfg.theme,()=>{const C=colors(f),ax=f==='ax',hv=k==='hv',art=k==='art';
 const L=hv?.66:art?.52:.56,W=hv?.66:art?.52:.54,tw=hv?.19:.15;
 const hull=new Kit(VEH),tur=new Kit(VEH),bar=new Kit(ONE),trk={};
 for(const s of [-1,1]){const z=s*(W/2-tw/2);
  for(let i=0;i<5;i++){const x=-L+.13+i*(2*L-.26)/4;hull.cyl('metal','#35342e',.085,.085,tw*.8,x,.095,z,12,Math.PI/2).cyl('paint',C.d,.045,.045,tw*.86,x,.095,z,8,Math.PI/2)}
  if(ax||art)hull.box('paint',C.d,2*L-.04,.022,tw+.04,0,.235,z);else hull.prism('paint',C.d,[[-L,.2],[-L+.1,.245],[L-.1,.245],[L,.2],[L-.02,.19],[-L+.02,.19]],tw+.03,z,.006);
  trk[s]=true}
 if(art){hull.prism('paint',C.b,[[-.5,.16],[.46,.16],[.54,.24],[.38,.32],[-.5,.32]],W-.1)
   .prism('paint',C.l,[[-.44,.32],[.14,.32],[.06,.52],[-.44,.52]],.025,.19,.004).prism('paint',C.l,[[-.44,.32],[.14,.32],[.06,.52],[-.44,.52]],.025,-.19,.004)
   .box('paint',C.l,.025,.2,.4,-.44,.42,0).cyl('metal','#2b2b26',.07,.09,.12,-.08,.38,0);
  for(const [x,z] of [[-.3,.1],[-.26,-.11]])hull.cyl('cloth',C.u,.045,.055,.14,x,.4,z,8).ball('paint',C.h,.055,x,.51,z,1,.75,1);
  hull.box('wood','#8a6a3e',.14,.09,.12,-.36,.36,.1);emblem3(hull,f,.3,.355,0,.08);
  bar.cyl('paint',C.d,.035,.042,.66,.33,.01,0,10,0,-Math.PI/2).cyl('metal','#24241f',.05,.05,.07,.68,.01,0,10,0,-Math.PI/2);
  tur.box('paint',C.d,.16,.1,.18,0,0,0);
  return {hull:hull.geo(),tur:tur.geo(),bar:bar.geo(),L,W,tw,ty:.43,bx:.02,by:.03,pitch:.22,recoil:.12,fixed:true}}
 const top=hv?.36:.34;
 if(ax)hull.prism('paint',C.b,[[-L+.02,.14],[L-.08,.14],[L-.03,.24],[L-.12,.25],[L-.14,top],[-L+.04,top],[-L,.25]],W-tw*.9);
 else hull.prism('paint',C.b,[[-L+.04,.14],[L-.12,.14],[L,.22],[L-.22,top],[-L+.06,top],[-L,.26]],W-tw*.9);
 hull.box('paint',C.d,.28,.035,W-tw*1.5,-L+.2,top+.015,0);
 for(let i=0;i<4;i++)hull.box('metal','#24241f',.02,.012,W-tw*1.9,-L+.1+i*.055,top+.038,0);
 for(const s of [-1,1])hull.cyl('metal','#3a352c',.028,.028,.18,-L+.06,.3,s*.09,8,0,Math.PI/2).ball('glow','#ffffff',.018,L-.1,.3,s*(W/2-tw*.75))
   .rbox('wood','#6d5a3a',.2,.05,.07,-.06,.27,s*(W/2+.0),.01).cyl('metal','#22221d',.012,.012,.32,.18,.27,s*(W/2-.02),6,0,Math.PI/2);
 if(!ax)hull.cyl('metal','#2a2a25',.055,.055,.16,-L-.0,.27,0,10,Math.PI/2);
 emblem3(hull,f,L-.34,top+.004,0,.075);
 const tl=hv?.62:.48,th=hv?.19:.17,tww=hv?.44:.36;
 if(ax&&hv){tur.cyl('paint',C.b,.25,.27,th,0,th/2,0,8,0,0,Math.PI/8).box('paint',C.d,.06,.13,.24,.26,th/2,0)}
 else if(ax){tur.prism('paint',C.b,[[-.26,0],[.2,0],[.24,.07],[.14,th],[-.2,th],[-.28,.09]],tww,0,.025);for(const s of [-1,1])tur.box('paint',C.d,.34,.12,.015,-.03,.08,s*(tww/2+.04))}
 else{tur.ball('paint',C.b,tww/2,0,th*.38,0,tl/tww,th*1.5/tww,1,2).box('paint',C.d,.09,.12,.2,tl/2-.04,th*.45,0).rbox('paint',C.b,.2,th*.8,tww*.8,-tl/2+.06,th*.45,0,.05)}
 tur.cyl('paint',C.d,.075,.085,.055,-.07,th+.025,hv?.09:.07,12).cyl('metal','#262621',.05,.05,.02,-.07,th+.06,hv?.09:.07,10)
  .cyl('metal','#20201b',.008,.008,.34,-tl/2+.06,th+.17,-.1,5).box('metal','#20201b',.13,.022,.022,.06,th+.06,-.08);
 emblem3(tur,f,-.14,th+(ax?.004:.03),-.02,.06);
 const bl=hv?.66:.5,br=hv?.034:.027;
 bar.cyl('paint',C.d,br,br*1.25,bl,bl/2,0,0,10,0,-Math.PI/2).cyl('metal','#24241f',br*1.7,br*1.7,.075,bl,0,0,10,0,-Math.PI/2).cyl('paint',C.b,br*2,br*2,.09,.05,0,0,10,0,-Math.PI/2);
 return {hull:hull.geo(),tur:tur.geo(),bar:bar.geo(),L,W,tw,ty:top,bx:tl/2-.06,by:th*.48,pitch:0,recoil:.09}})}
function trackGeo(L,w){return cached('trk'+L+w,()=>{const s=new THREE.Shape(),r=.1;s.moveTo(-L+r,0);s.lineTo(L-r,0);s.absarc(L-r,r,r,-Math.PI/2,Math.PI/2);s.lineTo(-L+r,2*r);s.absarc(-L+r,r,r,Math.PI/2,Math.PI*1.5);
 const h=new THREE.Path();const i=.035;h.moveTo(-L+r,i);h.lineTo(L-r,i);h.absarc(L-r,r,r-i,-Math.PI/2,Math.PI/2);h.lineTo(-L+r,2*r-i);h.absarc(-L+r,r,r-i,Math.PI/2,Math.PI*1.5);s.holes.push(h);
 const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:5});g.translate(0,0,-w/2);
 const p=g.attributes.position,uv=g.attributes.uv;for(let k=0;k<p.count;k++)uv.setXY(k,(p.getX(k)+p.getY(k)*1.7)*4,p.getZ(k)*4);return g})}
function wheelGeo(r,w){return cached('wh'+r+w,()=>new Kit().cyl('metal','#1c1c19',r,r,w,0,0,0,14,Math.PI/2).cyl('metal','#8a877a',r*.5,r*.5,w*1.06,0,0,0,8,Math.PI/2).box('metal','#55534a',r*.9,r*.18,w*1.1,0,0,0).geo())}
function jeepGeo(f){return cached('jeep'+f+G.cfg.theme,()=>{const C=colors(f),ax=f==='ax',k=new Kit(VEH),gun=new Kit(ONE);
 k.box('metal','#2a2a25',.66,.07,.3,0,.15,0);
 if(ax)k.prism('paint',C.b,[[-.38,.15],[.3,.15],[.4,.27],[.14,.34],[.08,.29],[-.36,.29]],.36);
 else k.prism('paint',C.b,[[-.38,.15],[.36,.15],[.37,.3],[.12,.31],[.08,.27],[-.38,.28]],.34);
 for(const s of [-1,1]){k.box('paint',C.d,.2,.025,.1,.24,.27,s*.2).box('paint',C.d,.2,.025,.1,-.24,.27,s*.2).ball('glow','#ffffff',.022,.37,.25,s*.11);
  k.box('cloth','#6b5a38',.11,.11,.1,-.06,.33,s*.09)}
 k.box('metal','#22221d',.02,.14,.34,.1,.37,0).box('glow','#557080',.008,.09,.3,.115,.38,0);
 if(!ax)k.cyl('metal','#1c1c19',.085,.085,.06,-.41,.28,0,12,0,Math.PI/2);
 k.cyl('cloth',C.u,.05,.06,.16,-.02,.4,.09,8).ball('paint',C.h,.055,-.02,.53,.09,1,.75,1);
 k.box('paint',C.d,.12,.08,.2,-.28,.33,0);emblem3(k,f,.25,.315,0,.07);
 gun.cyl('metal','#22221d',.012,.012,.28,.13,0,0,6,0,-Math.PI/2).box('metal','#2c2c26',.11,.055,.05,-.01,0,0).box('paint',C.d,.02,.11,.14,.04,.02,0);
 return {hull:k.geo(),tur:gun.geo()}})}
function truckGeo(f){return cached('truck'+f+G.cfg.theme,()=>{const C=colors(f),k=new Kit(VEH),load=new Kit(ONE),tarp=new Kit(ONE);
 k.box('metal','#2a2a25',.92,.08,.3,0,.17,0).rbox('paint',C.b,.2,.19,.36,.4,.31,0,.04).rbox('paint',C.b,.24,.3,.4,.2,.37,0,.05).box('glow','#5b7585',.012,.11,.32,.322,.43,0).box('paint',C.d,.62,.04,.42,-.17,.23,0);
 for(const s of [-1,1]){k.box('wood','#77653f',.6,.11,.025,-.17,.31,s*.21).ball('glow','#ffffff',.022,.5,.3,s*.12);k.box('glow','#5b7585',.12,.09,.01,.22,.44,s*.203)}
 k.box('wood','#77653f',.025,.11,.42,-.47,.31,0);emblem3(k,f,.2,.522,0,.07);
 for(const [x,z] of [[-.34,-.09],[-.34,.09],[-.16,-.09],[-.16,.09],[.02,-.09],[.02,.09]])load.box('wood','#a97d46',.16,.14,.16,x,.32,z).box('metal','#4a3a22',.17,.02,.17,x,.34,z);
 const s=new THREE.Shape();s.moveTo(-.21,0);s.lineTo(-.21,.16);s.quadraticCurveTo(0,.3,.21,.16);s.lineTo(.21,0);const g=new THREE.ExtrudeGeometry(s,{depth:.6,bevelEnabled:false,curveSegments:6});g.rotateY(Math.PI/2);tarp.add('cloth',g,shade(C.l,.92),-.47,.36,0);
 return {hull:k.geo(),load:load.geo(),tarp:tarp.geo()}})}
function manGeo(k,f){return cached('m'+k+f+G.cfg.theme,()=>{const C=colors(f),ax=f==='ax',med=k==='med',b=new Kit(MANK),leg=new Kit(MANK);
 b.rbox('cloth',C.u,.13,.2,.18,0,.11,0,.04).box('cloth',shade(C.u,.75),.135,.03,.185,0,.04,0).ball('cloth','#c99b74',.058,.005,.265,0)
  .ball('paint',C.h,.074,0,.298,0,1,.68,1,2);
 if(ax)b.cyl('paint',C.h,.068,.088,.028,-.008,.278,0,12);else b.cyl('paint',C.h,.078,.078,.012,0,.287,0,12);
 b.rbox('cloth',shade(C.u,.68),.07,.13,.13,-.095,.13,0,.02);
 for(const s of [-1,1])b.box('cloth',C.u,.16,.05,.05,.055,.15,s*.1,s*-.35);
 if(k==='at')b.cyl('paint',ax?'#5d6050':'#4a5230',.038,.038,.46,.02,.24,.085,10,0,Math.PI/2).cyl('metal','#22221d',.05,.038,.05,.26,.24,.085,10,0,-Math.PI/2);
 else if(med)b.box('paint','#f4f2ea',.07,.075,.09,.02,.11,-.13).box('paint','#c62a22',.075,.05,.017,.02,.11,-.13).box('paint','#c62a22',.075,.017,.05,.02,.11,-.13).cyl('paint','#f4f2ea',.032,.032,.006,0,.349,0,10).box('paint','#c62a22',.04,.008,.014,0,.354,0).box('paint','#c62a22',.014,.008,.04,0,.354,0);
 else b.box('wood','#6a4a28',.12,.035,.028,.07,.13,.055).box('metal','#1d1d1a',.17,.02,.02,.2,.14,.055);
 leg.rbox('cloth',shade(C.u,.85),.062,.14,.062,0,-.07,0,.02).rbox('metal','#2c2118',.09,.045,.066,.012,-.15,0,.015);
 return {body:b.geo(),leg:leg.geo()}})}
function unitView(u){const f=G.fac[u.team],root=new THREE.Group(),v={root,f,k:u.k,legs:[],wheels:[],roll:0,recoil:0,phase:Math.random()*6,px:u.x,py:u.y,dust:0};
 const k=u.k;
 if(u.d.arm===0){const g=manGeo(k,f),b=meshes(g.body);v.body=b;b.position.y=.17;root.add(b);
  for(const s of [-1,1]){const l=meshes(g.leg);l.position.set(0,.175,s*.048);v.legs.push(l);root.add(l)}root.scale.setScalar(1.45);if(!Q.all)root.traverse(o=>{o.castShadow=false})}
 else if(k==='jeep'){const g=jeepGeo(f);v.body=meshes(g.hull);root.add(v.body);v.tur=meshes(g.tur);v.tur.position.set(-.18,.55,0);root.add(v.tur);
  for(const x of [-.25,.26])for(const s of [-1,1]){const w=meshes(wheelGeo(.11,.09));w.position.set(x,.11,s*.19);v.wheels.push(w);root.add(w)}}
 else if(k==='harv'){const g=truckGeo(f);v.body=meshes(g.hull);v.load=meshes(g.load);v.tarp=meshes(g.tarp);v.body.add(v.load,v.tarp);root.add(v.body);
  for(const x of [-.34,-.12,.37])for(const s of [-1,1]){const w=meshes(wheelGeo(.12,.1));w.position.set(x,.12,s*.2);v.wheels.push(w);root.add(w)}}
 else{const g=tankGeo(k,f);v.body=meshes(g.hull);root.add(v.body);
  v.tmat=stdMat({map:texOf(trackCanvas,true),roughness:.8,metalness:.4,vertexColors:false});
  for(const s of [-1,1]){const t=new THREE.Mesh(trackGeo(g.L,g.tw),v.tmat);t.position.set(0,.005,s*(g.W/2-g.tw/2));t.castShadow=t.receiveShadow=true;root.add(t)}
  v.tur=meshes(g.tur);v.tur.position.set(g.fixed?.0:-.02,g.ty,0);v.body.add(v.tur);v.barrel=meshes(g.bar);v.barrel.position.set(g.bx,g.by,0);v.barrel.rotation.z=g.pitch;v.tur.add(v.barrel);v.g=g;root.scale.setScalar(k==='hv'?1.02:1.05)}
 return v}
/* ----- estruturas (origem no centro; porta voltada para +z) ----- */
function sandbags(k,cx,cz,R,y0,rows,gap){for(let r=0;r<rows;r++){const n=Math.round(R*6.283/.2);for(let i=0;i<n;i++){const a=(i+(r%2)*.5)/n*6.283;if(gap&&Math.abs(angD(a,Math.PI/2))<gap)continue;
  k.rbox('cloth',i%2?'#c2ae7e':'#ab996c',.2,.08,.11,cx+Math.cos(a)*R,y0+.04+r*.075,cz+Math.sin(a)*R,.04,-a+Math.PI/2)}}}
function crates(k,x,z,n){for(let i=0;i<n;i++){const s=.2,X=x+(i%3)*.23,Z=z+((i/3)|0)*.23*(i>2?-1:1);k.box('wood','#a87f4a',s,s,s,X,.16+(i>3?.2:0),Z,(i*.3)%.5).box('wood','#6e5130',s+.012,.03,s+.012,X,.2+(i>3?.2:0),Z,(i*.3)%.5)}}
function barrels(k,x,z,n,c){for(let i=0;i<n;i++){const X=x+(i%2)*.19,Z=z+((i/2)|0)*.19;k.cyl('iron',c,.085,.085,.26,X,.19,Z,12).cyl('metal','#22221d',.09,.09,.02,X,.14,Z,12).cyl('metal','#22221d',.09,.09,.02,X,.26,Z,12)}}
function gable(k,mat,c,w,h,d,x,y,z){const s=new THREE.Shape();s.moveTo(-d/2,0);s.lineTo(0,h);s.lineTo(d/2,0);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);g.rotateY(Math.PI/2);k.add(mat,g,c,x,y,z)}
function bldGeo(k,f){return cached('b'+k+f+G.cfg.theme,()=>{const C=colors(f),d=BD[k],W=d.w,H=d.h,b=new Kit(),snow=G.cfg.theme==='snow';
 if(k==='tur'||k==='pill'){b.cyl('concrete','#a9a290',.46,.5,.08,0,.04,0,20);sandbags(b,0,0,.4,.06,k==='pill'?4:2,k==='pill'?.35:.6)}
 else{b.rbox('concrete',snow?'#d5d8d8':'#a39c8a',W-.08,.1,H-.08,0,.03,0,.04);for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.box('paint',C.d,.09,.16,.09,x*(W/2-.1),.14,z*(H/2-.1))}
 const roof=snow?'#eef2f4':C.b;
 switch(k){
 case 'cy':b.box('concrete','#c3b697',2.2,.75,1.6,-.15,.45,-.35).box('wood','#8c7a55',2.3,.07,1.7,-.15,.85,-.35);gable(b,'iron',roof,2.34,.45,1.76,-.15,.88,-.35);
  b.box('concrete','#b3a585',.75,1.25,.75,.95,.7,.55).box('wood','#7a6a48',.88,.09,.88,.95,1.37,.55);for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.box('wood','#6a5a3c',.06,.28,.06,.95+x*.38,1.55,.55+z*.38);gable(b,'cloth',C.d,.92,.25,.92,.95,1.68,.55);
  b.box('wood','#4a3a26',.4,.45,.05,-.3,.3,.47);for(const x of [-1,-.7,.15,.45])b.box('glow','#fff',.17,.16,.03,x,.55,.455);
  for(const z of [.2,.55,.9])b.box('glow','#fff',.03,.14,.15,1.33,1.02,z);
  sandbags(b,-.3,.75,.45,.08,3,1.3);crates(b,-1.3,.9,5);barrels(b,.2,1.05,4,C.d);b.cyl('metal','#2b2b26',.012,.012,1.1,-1.1,1.6,-.35,5);
  b.box('paint','#f4f2e8',.001,.001,.001,0,0,0);emblem3(b,f,.95,1.95,.55,.14);break;
 case 'pwr':b.rbox('paint',C.b,1.05,.5,.95,-.3,.33,-.15,.08).box('iron',C.d,1.12,.06,1.02,-.3,.61,-.15);
  for(let i=0;i<6;i++)b.box('metal','#22221d',.06,.28,.02,-.68+i*.13,.32,.335);
  b.cyl('iron','#7d7b70',.13,.17,1.05,.55,.6,-.45,14).cyl('metal','#2b2b26',.15,.15,.09,.55,1.13,-.45,14);
  b.cyl('iron','#8a6b45',.2,.2,.55,.5,.3,.35,14,0,Math.PI/2).cyl('metal','#2b2b26',.21,.21,.06,.4,.3,.35,14,0,Math.PI/2);
  b.box('glow','#fff',.09,.06,.03,-.05,.47,.335).cyl('metal','#1d1d1a',.022,.022,.9,.1,.12,.5,6,0,Math.PI/2);barrels(b,-.75,.55,3,'#6b7040');emblem3(b,f,-.3,.645,-.15,.2);break;
 case 'ref':b.box('iron','#a8a292',2.4,.8,1.3,0,.48,-.65);gable(b,'iron',roof,2.55,.5,1.46,0,.88,-.65);
  b.box('metal','#1d1a14',.9,.55,.05,-.3,.36,.02);for(let i=0;i<3;i++)b.box('wood','#7a5a34',.22,.5,.04,.55+i*.27,.33,.02);
  b.cyl('iron','#8d8a7c',.3,.3,.95,1.05,.55,.45,16).ball('iron',C.d,.3,1.05,1.02,.45,1,.5,1,2);
  crates(b,-1.25,.6,6);crates(b,-.55,.95,3);barrels(b,.25,.75,4,C.d);for(let i=0;i<10;i++)b.box(i%2?'paint':'metal',i%2?'#e2b22c':'#222',.14,.02,.1,-.95+i*.14,.09,1.25);emblem3(b,f,0,1.385,-.65,.22);break;
 case 'bar':for(const z of [-.45,.45]){const g=new THREE.CylinderGeometry(.37,.37,1.6,14,1,false,0,Math.PI);g.rotateZ(Math.PI/2);b.add('cloth',g,snow?'#d9dfe0':C.b,0,.08,z);
   b.box('wood','#5d4a2e',.04,.28,.22,.81,.22,z).box('glow','#fff',.03,.07,.09,.822,.34,z);for(const x of [-.55,0,.55])b.add('cloth',new THREE.TorusGeometry(.375,.018,5,16,Math.PI),C.d,x,.08,z,0,Math.PI/2)}
  crates(b,-.85,0,2);barrels(b,.62,-.08,2,C.d);break;
 case 'fac':b.box('concrete','#b0aa98',2.5,.95,2.1,0,.55,-.2);
  for(let i=0;i<4;i++){const x=-.94+i*.63;b.prism('iron',snow?'#eef2f4':'#8b887a',[[x-.31,1.02],[x+.31,1.02],[x-.31,1.38]],2.12,-.2,0).box('glow','#cfe0ea',.015,.22,1.7,x-.318,1.18,-.2)}
  b.box('metal','#15140f',1.3,.7,.06,0,.43,.86);for(let i=0;i<5;i++)b.box('iron','#6d6a60',1.28,.035,.03,0,.55+i*.055,.9);
  for(let i=0;i<9;i++)b.box(i%2?'paint':'metal',i%2?'#e2b22c':'#222',.15,.05,.06,-.6+i*.15,.82,.91);
  b.box('paint',C.b,2.52,.1,.03,0,.9,.86).cyl('iron','#6d6a60',.11,.13,.9,1.05,1.4,-1.0,12);crates(b,-1.3,1.15,3);barrels(b,.95,1.15,4,C.d);emblem3(b,f,.63,1.17,.4,.18);break;
 case 'rad':b.box('concrete','#aaa390',1.4,.65,1.0,-.1,.4,.25).box('iron',roof,1.5,.08,1.1,-.1,.76,.25);
  for(const x of [-.5,-.15])b.box('glow','#fff',.17,.14,.03,x,.45,.76);b.box('wood','#4a3a26',.26,.4,.04,.3,.28,.76);
  for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.cyl('metal','#55544c',.014,.02,2.1,-.55+x*.11,1.1,-.55+z*.11,5,z*-.05,x*.05);
  for(let i=1;i<6;i++){const s=.25-i*.025;b.box('metal','#55544c',s,.016,.016,-.55,i*.34,-.55+s/2).box('metal','#55544c',s,.016,.016,-.55,i*.34,-.55-s/2).box('metal','#55544c',.016,.016,s,-.55+s/2,i*.34,-.55).box('metal','#55544c',.016,.016,s,-.55-s/2,i*.34,-.55)}
  b.cyl('metal','#77766c',.05,.07,.35,.5,.95,-.4,8);crates(b,.35,-.65,2);emblem3(b,f,-.1,.805,.25,.16);break;
 }
 return b.geo()})}
function headGeo(k,f){return cached('h'+k+f+G.cfg.theme,()=>{const C=colors(f),b=new Kit();
 if(k==='tur'){b.cyl('metal','#33322c',.13,.17,.14,0,0,0,12).prism('paint',C.b,[[.1,.02],[.17,.02],[.1,.34],[.05,.34]],.5,0,.006).box('paint',C.d,.34,.08,.12,-.04,.14,0)
   .cyl('paint',C.d,.028,.038,.7,.42,.16,0,10,0,-Math.PI/2).cyl('metal','#22221d',.047,.047,.08,.76,.16,0,10,0,-Math.PI/2);for(const s of [-1,1])b.cyl('metal','#33322c',.018,.018,.42,-.24,.02,s*.13,6,0,Math.PI/2,s*.5)}
 else if(k==='pill'){b.cyl('metal','#22221d',.014,.014,.42,.28,.2,0,7,0,-Math.PI/2).box('metal','#2c2c26',.18,.07,.06,.02,.2,0).cyl('metal','#22221d',.02,.02,.2,0,.1,0,6);
   for(const s of [-.12,.12])b.cyl('cloth',C.u,.05,.065,.16,-.12,.1,s,8).ball('paint',C.h,.068,-.12,.23,s,1,.72,1)}
 else if(k==='rad'){const g=new THREE.SphereGeometry(.34,16,8,0,6.283,0,1.05);g.rotateZ(Math.PI/2);b.add('iron',g,'#d8d6ca',.34,.1,0);b.cyl('metal','#33322c',.012,.012,.34,.17,.1,0,5,0,Math.PI/2).ball('glow','#fff',.03,.34,.1,0).cyl('metal','#33322c',.04,.04,.12,-.01,0,0,8)}
 return b.geo()})}
function flagMesh(f){const c=canvasOf(64,(g,n)=>{const p=pal(f);g.fillStyle=p.body;g.fillRect(0,0,n,n);g.fillStyle='#f4f2e8';g.translate(32,32);if(f==='al'){g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?8:20;g.lineTo(Math.cos(a)*q*.7,Math.sin(a)*q)}g.fill()}else{g.fillRect(-13,-7,26,14);g.fillRect(-5,-19,10,38);g.fillStyle='#111';g.fillRect(-11,-3,22,6);g.fillRect(-2,-16,4,32)}});
 const geo=new THREE.PlaneGeometry(.55,.34,8,1);geo.translate(.28,0,0);const m=new THREE.Mesh(geo,patch(new THREE.MeshStandardMaterial({map:texOf(c,true),side:THREE.DoubleSide,roughness:.9})));m.castShadow=true;return m}
function bldView(b){const f=G.fac[b.team],root=new THREE.Group(),model=meshes(bldGeo(b.k,f)),v={root,f,k:b.k,model,born:b.born,smk:Math.random()};root.add(model);root.position.set(b.tx+b.w/2,0,b.ty+b.h/2);
 if(b.k==='tur'||b.k==='pill'){v.head=meshes(headGeo(b.k,f));v.head.position.y=b.k==='pill'?.14:.18;model.add(v.head)}
 if(b.k==='rad'){v.spin=meshes(headGeo('rad',f));v.spin.position.set(.5,1.2,-.4);model.add(v.spin)}
 const fl={cy:[-1.1,1.9,-.35],bar:[-.85,.95,-.75],ref:[-1.15,1.6,-.65]}[b.k];
 if(fl){const pole=new THREE.Mesh(cached('pole',()=>{const g=new THREE.CylinderGeometry(.014,.018,1.1,6);g.translate(0,-.38,0);return g}),new THREE.MeshStandardMaterial({color:0xbbbbbb,metalness:.6,roughness:.4}));pole.position.set(...fl);model.add(pole);v.flag=flagMesh(f);v.flag.position.set(fl[0],fl[1],fl[2]);model.add(v.flag)}
 return v}

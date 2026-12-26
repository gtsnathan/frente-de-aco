/* ================= PARTÍCULAS, PROJÉTEIS E CLIMA ================= */
const puffTex=texOf(canvasOf(128,(g,n)=>{for(let i=0;i<26;i++){const x=n/2+(Math.random()-.5)*n*.45,y=n/2+(Math.random()-.5)*n*.45,r=n*(.12+Math.random()*.16),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.42)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,n,n)}}));
const PS=[];
function pool(max,add){const g=new THREE.BufferGeometry(),pos=new Float32Array(max*3),col=new Float32Array(max*4),size=new Float32Array(max);
 g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('pcol',new THREE.BufferAttribute(col,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('psize',new THREE.BufferAttribute(size,1).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.ShaderMaterial({uniforms:{map:{value:puffTex},scale:{value:40}},transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,
  vertexShader:`attribute vec4 pcol;attribute float psize;uniform float scale;varying vec4 vc;void main(){vc=pcol;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=psize*scale;}`,
  fragmentShader:`uniform sampler2D map;varying vec4 vc;void main(){float a=texture2D(map,gl_PointCoord).a*vc.a;if(a<.01)discard;gl_FragColor=vec4(vc.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=add?6:5;scene.add(pts);
 const P_={g,m,max,list:[],pos,col,size,pts};PS.push(P_);return P_}
const pAdd=pool(1400,true),pNorm=pool(1400,false);
function emit(P_,o){if(P_.list.length>=P_.max*Math.min(1,Q.part))P_.list.shift();o.t=0;P_.list.push(o)}
function stepParticles(dt){const sc=PPU*renderer.getPixelRatio();for(const P_ of PS){const L=P_.list;let n=0;P_.m.uniforms.scale.value=sc;
  for(const p of L){p.t+=dt;if(p.t>=p.life)continue;const a=p.t/p.life;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=(p.g||0)*dt;const dr=Math.pow(p.drag||1,dt*60);p.vx*=dr;p.vz*=dr;p.vy*=dr;if(p.y<.02){p.y=.02;p.vy=0}
   const i=n;P_.pos[i*3]=p.x;P_.pos[i*3+1]=p.y;P_.pos[i*3+2]=p.z;const c=p.c,c2=p.c2||c,fade=a<.1?a*10:1-(a-.1)/.9;
   P_.col[i*4]=c[0]+(c2[0]-c[0])*a;P_.col[i*4+1]=c[1]+(c2[1]-c[1])*a;P_.col[i*4+2]=c[2]+(c2[2]-c[2])*a;P_.col[i*4+3]=(p.a||1)*fade;P_.size[i]=p.s+(p.s2!==undefined?(p.s2-p.s)*a:0);L[n++]=p}
  L.length=n;P_.g.setDrawRange(0,n);for(const k of ['position','pcol','psize'])P_.g.attributes[k].needsUpdate=true}}
const rn=a=>(Math.random()-.5)*2*a;
const seen=(x,y)=>G&&(G.demo||enemyBare()||explored[idx(clamp(x/T|0,0,N-1),clamp(y/T|0,0,N-1))]);
const N_=k=>Math.max(1,Math.round(k*Q.part));
/* detritos */
const DEB=220,debMesh=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.06),new THREE.MeshStandardMaterial({color:0x2c2821,roughness:.8}),DEB),debs=[];debMesh.frustumCulled=false;debMesh.count=0;scene.add(debMesh);
/* marcas de explosão */
const DEC=90,decMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),patch(new THREE.MeshBasicMaterial({map:texOf(canvasOf(128,(g,n)=>{const gr=g.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(10,8,5,.82)');gr.addColorStop(.55,'rgba(20,14,8,.55)');gr.addColorStop(1,'rgba(20,14,8,0)');g.fillStyle=gr;g.fillRect(0,0,n,n);for(let i=0;i<120;i++){const a=Math.random()*7,r=Math.random()*56;g.fillStyle='rgba(8,6,4,.45)';g.fillRect(64+Math.cos(a)*r,64+Math.sin(a)*r,3,3)}}),true),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})),DEC);
decMesh.frustumCulled=false;decMesh.count=0;decMesh.renderOrder=1;scene.add(decMesh);let decN=0;
/* ondas de choque */
const rings=Array.from({length:10},()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.82,1,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));m.visible=false;m.userData.t=9;scene.add(m);return m});let ringN=0,flN=0;
/* traçantes */
const TRN=80,trPos=new Float32Array(TRN*6),trCol=new Float32Array(TRN*6),trG=new THREE.BufferGeometry(),trL=[];
trG.setAttribute('position',new THREE.BufferAttribute(trPos,3));trG.setAttribute('color',new THREE.BufferAttribute(trCol,3));
const trMesh=new THREE.LineSegments(trG,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));trMesh.frustumCulled=false;scene.add(trMesh);
function light(x,y,z,i,life){if(!Q.lights)return;const l=flashLights[flN++%Q.lights];l.position.set(x,y,z);l.userData={i,t:0,life};l.intensity=i}
function fxBoom(x,y,s){if(!seen(x,y))return;const X=x/T,Z=y/T,R=.22*Math.sqrt(s);
 emit(pAdd,{x:X,y:.3,z:Z,vx:0,vy:0,vz:0,life:.14,c:[1,.95,.75],s:R*7,s2:R*3});
 for(let i=0;i<N_(9*s);i++){const a=Math.random()*6.28,v=Math.random()*1.6*R*3;emit(pAdd,{x:X+rn(R*.5),y:.15+Math.random()*R,z:Z+rn(R*.5),vx:Math.cos(a)*v,vy:Math.random()*1.6,vz:Math.sin(a)*v,drag:.9,life:.3+Math.random()*.35,c:[1,.75,.25],c2:[.8,.15,.02],s:R*2.4,s2:R*1.2})}
 for(let i=0;i<N_(7*s);i++)emit(pNorm,{x:X+rn(R),y:.2+Math.random()*R,z:Z+rn(R),vx:rn(.35)+.12*UNI.wind.value,vy:.35+Math.random()*.6,vz:rn(.35),drag:.97,life:1.2+Math.random()*1.4,c:[.08,.07,.06],c2:[.3,.29,.27],a:.62,s:R*2.2,s2:R*5.5});
 for(let i=0;i<N_(10*s);i++){const a=Math.random()*6.28,v=1+Math.random()*2.6;emit(pAdd,{x:X,y:.25,z:Z,vx:Math.cos(a)*v,vy:1+Math.random()*2.4,vz:Math.sin(a)*v,g:7,life:.35+Math.random()*.4,c:[1,.85,.45],s:.07,s2:.02})}
 const dust=G.cfg.theme==='snow'?[.9,.93,.96]:G.cfg.theme==='desert'?[.66,.52,.32]:[.34,.27,.17];
 for(let i=0;i<N_(7*s);i++){const a=Math.random()*6.28;emit(pNorm,{x:X,y:.08,z:Z,vx:Math.cos(a)*R*7,vy:.1,vz:Math.sin(a)*R*7,drag:.9,life:.7,c:dust,a:.55,s:R*1.6,s2:R*4})}
 for(let i=0;i<N_(5*s);i++){if(debs.length>=DEB)debs.shift();debs.push({x:X,y:.2,z:Z,vx:rn(1.8),vy:1.5+Math.random()*2.5,vz:rn(1.8),r:Math.random()*6,t:0,s:.6+Math.random()*s*.6})}
 if(s>.9){const m=rings[ringN++%rings.length];m.position.set(X,.07,Z);m.userData={t:0,r:R*4.5};m.visible=true;light(X,.9,Z,9*s,.35);if(CFG.shake&&onScreen(x,y,0))shake=Math.min(1,shake+s*.12)}}
function fxScorch(x,y,r){const m=new THREE.Matrix4(),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.random()*6),s=r*2.2/T;
 m.compose(new THREE.Vector3(x/T,.012+(decN%20)*.0004,y/T),q,new THREE.Vector3(s,1,s));decMesh.setMatrixAt(decN%DEC,m);decN++;decMesh.count=Math.min(DEC,decN);decMesh.instanceMatrix.needsUpdate=true}
function fxMuzzle(src,mx,my,ang,w){const v=views.get(src.id);if(v){v.recoil=1}if(!seen(src.x,src.y))return;
 const h=src.kind==='b'?.33:src.d.arm===0?.42:src.k==='jeep'?.55:.45,big=w.kind==='shell'||w.kind==='arty',X=mx/T+Math.cos(ang)*(big?.22:.04),Z=my/T+Math.sin(ang)*(big?.22:.04),c=Math.cos(ang),sn=Math.sin(ang);
 emit(pAdd,{x:X,y:h,z:Z,vx:c,vy:0,vz:sn,life:big?.11:.06,c:[1,.9,.55],s:big?.75:.26,s2:big?.3:.1});
 if(big){light(X,h+.3,Z,6,.14);for(let i=0;i<N_(5);i++)emit(pNorm,{x:X,y:h,z:Z,vx:c*(1+Math.random()*2)+rn(.4),vy:rn(.3)+.2,vz:sn*(1+Math.random()*2)+rn(.4),drag:.9,life:.8,c:[.45,.43,.38],a:.45,s:.2,s2:.6});
  for(let i=0;i<N_(4);i++){const a=Math.random()*6.28;emit(pNorm,{x:mx/T,y:.05,z:my/T,vx:Math.cos(a)*1.1,vy:.1,vz:Math.sin(a)*1.1,drag:.9,life:.6,c:G.cfg.theme==='snow'?[.9,.93,.96]:[.5,.42,.28],a:.35,s:.25,s2:.7})}}}
function fxTracer(s,t,x,y,x2,y2){if(!seen(x,y)&&!seen(x2,y2))return;if(trL.length>=TRN)trL.shift();trL.push({a:[x/T,s.kind==='b'?.33:.4,y/T],b:[x2/T,.25,y2/T],t:0});
 emit(pAdd,{x:x2/T,y:.22,z:y2/T,vx:rn(.5),vy:.5,vz:rn(.5),life:.18,c:[1,.8,.4],s:.14,s2:.03})}
function fxHeal(x,y){if(seen(x,y))emit(pAdd,{x:x/T+rn(.15),y:.4,z:y/T+rn(.15),vx:0,vy:.6,vz:0,life:.8,c:[.3,1,.45],s:.16,s2:.06})}
function fxSmoke(x,y,z,dark,s=1){emit(pNorm,{x:x+rn(.04),y,z:z+rn(.04),vx:.2*UNI.wind.value+rn(.06),vy:.4+Math.random()*.2,vz:rn(.06),life:2.2,c:dark?[.07,.06,.05]:[.55,.54,.5],c2:dark?[.3,.29,.27]:[.75,.74,.7],a:dark?.55:.35,s:.18*s,s2:.75*s})}
const shellMesh=Array.from({length:40},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.05,6,4),new THREE.MeshBasicMaterial({color:new THREE.Color(5,3.2,1.2)}));m.visible=false;scene.add(m);return m});
function stepShots(){let n=0;for(const s of G.shots){if(n>=shellMesh.length||!seen(s.x,s.y))continue;const m=shellMesh[n++];let h=.42;
  const rem=Math.hypot(s.tx-s.x,s.ty-s.y),pr=clamp(1-rem/(s.d0||1),0,1);if(s.kind==='arty')h=.45+Math.sin(pr*Math.PI)*Math.min(3.2,s.d0/T*.38);
  m.position.set(s.x/T,h,s.y/T);m.visible=true;m.scale.setScalar(s.kind==='arty'?1.5:s.kind==='rocket'?1.2:.9);
  emit(pAdd,{x:s.x/T,y:h,z:s.y/T,vx:0,vy:0,vz:0,life:s.kind==='shell'?.09:.16,c:[1,.7,.3],s:.17,s2:.05});
  if(s.kind!=='shell')fxSmoke(s.x/T,h,s.y/T,false,.45)}
 for(;n<shellMesh.length;n++)shellMesh[n].visible=false}
function stepFx(dt){stepParticles(dt);
 const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3();let n=0;
 for(const d of debs){d.t+=dt;if(d.y>.04){d.vy-=7*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.r+=dt*9}else d.y=.04;if(d.t<3.5){m.compose(p.set(d.x,d.y,d.z),q.setFromEuler(e.set(d.r,d.r*.7,0)),s.setScalar(d.s*(d.t>2.8?(3.5-d.t)/.7:1)));debMesh.setMatrixAt(n++,m)}}
 while(debs.length&&debs[0].t>=3.5)debs.shift();debMesh.count=n;debMesh.instanceMatrix.needsUpdate=true;
 for(const r of rings){if(!r.visible)continue;const u=r.userData;u.t+=dt;const a=u.t/.45;if(a>=1){r.visible=false;continue}r.scale.setScalar(u.r*(.25+a*.75));r.material.opacity=(1-a)*.7}
 for(const l of flashLights){const u=l.userData;if(u.life){u.t+=dt;l.intensity=Math.max(0,u.i*(1-u.t/u.life))}}
 trPos.fill(0);let k=0;for(let i=trL.length-1;i>=0;i--){const t=trL[i];t.t+=dt;if(t.t>.09){trL.splice(i,1);continue}}
 for(const t of trL){trPos.set([...t.a,...t.b],k*6);trCol.set([.6,.4,.15,2.5,2,.9],k*6);k++}trG.setDrawRange(0,k*2);trG.attributes.position.needsUpdate=true;trG.attributes.color.needsUpdate=true;
 shake=Math.max(0,shake-dt*2.2)}
function clearFx(){for(const P_ of PS){P_.list.length=0;P_.g.setDrawRange(0,0)}debs.length=0;debMesh.count=0;decN=0;decMesh.count=0;trL.length=0;rings.forEach(r=>r.visible=false);shellMesh.forEach(m=>m.visible=false)}
/* clima */
const WN=2400,wBase=new Float32Array(WN*6),wIdx=new Float32Array(WN*2);for(let i=0;i<WN;i++){const x=Math.random(),y=Math.random(),z=Math.random();wBase.set([x,y,z,x,y,z],i*6);wIdx[i*2]=0;wIdx[i*2+1]=1}
const wUni={time:UNI.time,center:{value:new THREE.Vector3()},box:{value:new THREE.Vector3(30,9,30)},vel:{value:new THREE.Vector3()},len:{value:.3},color:{value:new THREE.Color()},alpha:{value:.6},scale:{value:40},size:{value:.06},sway:{value:0}};
const wVert=(line)=>`uniform float time,len,scale,size,sway;uniform vec3 center,box,vel;${line?'attribute float end;':''}
 void main(){vec3 p=fract(position+vel*time/box+vec3(-center.x/box.x,0.,-center.z/box.z))*box;p+=center-vec3(box.x*.5,0.,box.z*.5);p.x+=sin(time*1.7+position.y*40.)*sway;p.z+=cos(time*1.3+position.x*40.)*sway;
 ${line?'p-=normalize(vel)*len*end;':''}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=size*scale*(.6+fract(position.x*31.)*.8);}`;
const wFrag=(line)=>`uniform vec3 color;uniform float alpha;void main(){${line?'gl_FragColor=vec4(color,alpha);':'float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(color,alpha*smoothstep(.5,.15,d));'}}`;
const wMk=(line)=>{const g=new THREE.BufferGeometry();if(line){g.setAttribute('position',new THREE.BufferAttribute(wBase,3));g.setAttribute('end',new THREE.BufferAttribute(wIdx,1))}else{const p=new Float32Array(WN*3);for(let i=0;i<p.length;i++)p[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(p,3))}
 const m=new THREE.ShaderMaterial({uniforms:wUni,vertexShader:wVert(line),fragmentShader:wFrag(line),transparent:true,depthWrite:false});const o=line?new THREE.LineSegments(g,m):new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=8;scene.add(o);return o};
const rainObj=wMk(true),snowObj=wMk(false);
let weather='clear',bolt=0;
const WX={clear:{sun:1,hemi:1,wind:1},rain:{sun:.55,hemi:.9,wind:1.8,line:1,n:900,vel:[1.5,-13,.6],col:0xbcd6ee,a:.42,len:.42},storm:{sun:.35,hemi:.75,wind:3,line:1,n:2000,vel:[3.5,-16,1],col:0xbcd6ee,a:.5,len:.55},
 mist:{sun:.6,hemi:1.15,wind:.4,n:260,vel:[.35,0,.15],col:0xd8dedc,a:.08,size:3.4,box:2},snow:{sun:.85,hemi:1,wind:1,n:900,vel:[.35,-1.1,.2],col:0xffffff,a:.85,size:.085,sway:.25},
 blizzard:{sun:.55,hemi:1,wind:3,n:2400,vel:[3.5,-2.2,1.2],col:0xffffff,a:.85,size:.09,sway:.3},dust:{sun:.7,hemi:1,wind:3,n:700,vel:[5,-.3,1.5],col:0xd8b477,a:.3,size:.22,sway:.2,box:2.5}};
function setWeather(w){weather=WX[w]?w:'clear';const c=WX[weather];rainObj.visible=!!c.line;snowObj.visible=!c.line&&!!c.n;UNI.wind.value=c.wind;UNI.cloud.value=weather==='clear'?.3:weather==='storm'?.34:.16;
 if(c.n){const n=Math.round(c.n*Math.min(1,Q.part));(c.line?rainObj:snowObj).geometry.setDrawRange(0,c.line?n*2:n);wUni.vel.value.set(...c.vel);wUni.color.value.set(c.col);wUni.alpha.value=c.a;wUni.len.value=c.len||.3;wUni.size.value=c.size||.06;wUni.sway.value=c.sway||0;wUni.box.value.set(34,c.box||9,34)}}
function stepWeather(dt){const c=WX[weather];wUni.center.value.set(cam.x/T,0,cam.y/T);wUni.scale.value=PPU*renderer.getPixelRatio();
 if(weather==='storm'){bolt-=dt;if(bolt<-6-Math.random()*8){bolt=.22;sfx('boom')}}else bolt=0;
 const flash=bolt>0?(Math.random()<.6?2.5:.4):0,k=Math.min(1,dt*1.5);sun.intensity+=(LIGHT.sun*c.sun-sun.intensity)*k;hemi.intensity=LIGHT.hemi*c.hemi+flash}

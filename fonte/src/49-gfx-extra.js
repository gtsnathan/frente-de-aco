/* ---------- POÇOS, PÁSSAROS E GIRO DA CÂMERA ---------- */
let wellViews=[],wellWorld=null;
const OWN=[0x3fa2ff,0xff4434];
function syncWells(dt,t){const L=G.wells||[];
 if(wellWorld!==world){wellWorld=world;wellViews=L.map(w=>{const o=new THREE.Group(),k=new Kit();
   for(const sx of [-1,1])for(const sz of [-1,1])k.box('iron','#4a4038',.045,1.15,.045,-.14+sx*.11,.56,sz*.11,0,sz*-.13,sx*.13);
   for(const [y,s] of [[.28,.4],[.62,.3],[.93,.2]])for(const q of [-1,1])k.box('iron','#6b5a48',s,.03,.03,-.14,y,q*s/2).box('iron','#6b5a48',.03,.03,s,-.14+q*s/2,y,0);
   k.box('metal','#2b2b26',.14,.08,.14,-.14,1.15,0).box('concrete','#8b877c',.92,.07,.76,0,.035,0)
    .cyl('paint','#7a3b2a',.11,.11,.26,.3,.2,-.22,12).cyl('paint','#3d4a38',.11,.11,.26,.3,.2,.22,12).box('metal','#33322c',.1,.34,.12,.14,.22,0);
   o.add(meshes(k.geo()));
   const beam=new THREE.Group(),b=new Kit();b.box('paint','#c8952c',.5,.055,.07,0,0,0).box('paint','#c8952c',.1,.17,.09,.27,-.04,0).cyl('metal','#2b2b26',.008,.008,.3,.29,-.22,0,6);beam.add(meshes(b.geo()));beam.position.set(.14,.42,0);o.add(beam);
   const stain=new THREE.Mesh(new THREE.CircleGeometry(.75,24).rotateX(-Math.PI/2),patch(new THREE.MeshStandardMaterial({color:0x14100b,roughness:.25,metalness:.4,transparent:true,opacity:.55,depthWrite:false})));stain.position.y=.012;o.add(stain);
   const ring=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),patch(new THREE.MeshBasicMaterial({color:0xf3d37a,transparent:true,opacity:.75,depthWrite:false})));ring.position.y=.04;o.add(ring);
   o.position.set(w.tx+.5,0,w.ty+.5);world.add(o);return {o,beam,ring,ph:Math.random()*6,smk:0}})}
 L.forEach((w,i)=>{const v=wellViews[i],on=w.owner>=0;v.beam.rotation.z=Math.sin(t*(on?3:.7)+v.ph)*(on?.3:.12);
  v.ring.material.color.set(on?OWN[w.owner]:0xf3d37a);v.ring.scale.setScalar(on?1.05:1.05+Math.sin(t*3)*.07);
  if(on&&(v.smk-=dt)<=0&&visP(w)){v.smk=.35;fxSmoke(w.tx+.36,1.2,w.ty+.5,true,.55)}})}
function drawWellBars(){for(const w of G.wells||[])if(w.p>0&&visP(w)){const [x,y]=toS(w.x,w.y,1.45),W=44*cam.z;ctx.fillStyle='#000b';ctx.fillRect(x-W/2-1.5,y-1.5,W+3,8);ctx.fillStyle=w.by?'#ff4a34':'#4fb0ff';ctx.fillRect(x-W/2,y,W*Math.min(1,w.p/WELL_TIME),5)}}
/* bando de pássaros cruzando o céu */
const birds=new THREE.Group();scene.add(birds);
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,-.07,0,.17,.05,0,0],3));
 const m=new THREE.MeshBasicMaterial({color:0x1d1f22,side:THREE.DoubleSide});
 for(let i=0;i<7;i++){const b=new THREE.Group(),a=new THREE.Mesh(g,m),c=new THREE.Mesh(g,m);c.scale.z=-1;b.add(a,c);b.position.set(-Math.ceil(i/2)*.34,Math.random()*.2,(i%2?1:-1)*Math.ceil(i/2)*.3);birds.add(b)}}
let birdT=99,birdA=0,birdO=[0,0];
function stepBirds(dt,t){const calm=weather==='clear'||weather==='mist'||weather==='snow';birdT+=dt;
 if(birdT>18){birdT=0;birdA=Math.random()*6.28;birdO=[cam.x/T,cam.y/T]}
 const s=(birdT-7)*2.3;birds.visible=calm&&birdT<14;birds.position.set(birdO[0]+Math.cos(birdA)*s,4.2,birdO[1]+Math.sin(birdA)*s);birds.rotation.y=-birdA;
 birds.children.forEach((b,i)=>{const f=Math.sin(t*9+i*1.7)*.55;b.children[0].rotation.x=-f;b.children[1].rotation.x=f})}
/* giro da câmera em passos de 45° */
let yaw=-Math.PI/4,yawGo=-Math.PI/4;
function setYaw(a){yaw=a;FWD.set(Math.cos(a),0,Math.sin(a));RGT.set(-Math.sin(a),0,Math.cos(a))}
function rotateCam(d){yawGo+=d*Math.PI/4}
function stepYaw(){const d=yawGo-yaw;if(!d)return;setYaw(Math.abs(d)<.004?yawGo:yaw+d*.2)}

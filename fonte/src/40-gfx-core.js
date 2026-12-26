/* ================= MOTOR GRÁFICO ================= */
const QUAL={
 min:{pr:.8,all:0,shadow:0,bloom:false,part:.2,grass:0,tex:1024,seg:64,lights:0,lite:1,name:'Mínima'},
 low:{pr:1,all:0,shadow:0,bloom:false,part:.35,grass:0,tex:1024,seg:96,lights:0,name:'Baixa'},
 medium:{pr:1.25,all:0,shadow:1024,bloom:false,part:.65,grass:0,tex:2048,seg:128,lights:0,name:'Média'},
 high:{pr:1.75,all:1,shadow:2048,bloom:true,part:1,grass:.45,tex:2048,seg:192,lights:3,name:'Alta'},
 ultra:{pr:2.5,all:1,shadow:4096,bloom:true,part:1.5,grass:1,tex:4096,seg:256,lights:4,name:'Ultra'}
};
const autoQ=()=>{if(SOFT)return 'min';const mem=navigator.deviceMemory||4,c=navigator.hardwareConcurrency||4;return MOBILE?(mem<=4||c<=4?'low':'medium'):'medium'};
/* se o aparelho não acompanha, o jogo baixa um degrau (só nesta sessão) */
const QORDER=['min','low','medium','high','ultra'];let qDrop=0;
const qName=()=>{const q=CFG.q==='auto'?autoQ():CFG.q;return qDrop?QORDER[Math.max(0,QORDER.indexOf(q)-qDrop)]:q};
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:!MOBILE,powerPreference:'high-performance',stencil:false});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
/* nome do chip gráfico: sem aceleração o WebGL roda no processador e fica muito lento */
function gpuName(){try{const gl=renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER))}catch(e){return ''}}
const GPU=gpuName(),SOFT=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(GPU);
let Q=QUAL[qName()],resScale=1;renderer.info.autoReset=false;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x07090a);
const PITCH=50*Math.PI/180,SP=Math.sin(PITCH),CP=Math.cos(PITCH),R2=Math.SQRT1_2;
const camera=new THREE.OrthographicCamera(-1,1,1,-1,1,200);
const FWD=new THREE.Vector3(R2,0,-R2),RGT=new THREE.Vector3(R2,0,R2);
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35;const ENV=scene.environment;
const hemi=new THREE.HemisphereLight(0xcfe0ff,0x5a4a32,.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d8,2.4);scene.add(sun,sun.target);
const SUNDIR=new THREE.Vector3(-.62,.66,.18).normalize();
const flashLights=Array.from({length:4},()=>{const l=new THREE.PointLight(0xffa64a,0,7,1.6);l.position.y=-50;return l});
let composer=null,bloom=null,vw=1,vh=1,PPU=34,shake=0;
const UNI={time:{value:0},wind:{value:1},cloud:{value:.22}};
const cloudTex=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,n,n);
 for(let i=0;i<34;i++){const x=Math.random()*n,y=Math.random()*n,r=8+Math.random()*20;for(const ox of [-n,0,n])for(const oy of [-n,0,n]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,2*r,2*r)}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
/* névoa de guerra */
const fogData=new Uint8Array(N*N*4),fogTex=new THREE.DataTexture(fogData,N,N,THREE.RGBAFormat);
fogTex.magFilter=fogTex.minFilter=THREE.LinearFilter;fogTex.needsUpdate=true;
function updateFog(){const all=enemyBare()||G.demo;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0;if(all)s=9;else for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const X=clamp(x+a,0,N-1),Y=clamp(y+b,0,N-1);s+=explored[Y*N+X]}
  const i=(y*N+x)*4;fogData[i]=Math.round(s/9*255);fogData[i+3]=255}fogTex.needsUpdate=true;fogDirty=false}
/* modo Mínima: troca o material realista (caro por pixel) por um simples */
const liteCache=new WeakMap();
function liteOf(m){if(!m.isMeshStandardMaterial)return m;let l=liteCache.get(m);
 if(!l){l=new THREE.MeshLambertMaterial({map:m.map,vertexColors:m.vertexColors,side:m.side,emissiveIntensity:m.emissiveIntensity});l.color=m.color;l.emissive=m.emissive;l.userData.full=m;
  l.onBeforeCompile=sh=>{sh.uniforms.uFog={value:fogTex};
   sh.vertexShader='varying vec2 vFogP;\n'+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   { vec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wp=instanceMatrix*wp;\n#endif
     vFogP=(modelMatrix*wp).xz; }`);
   sh.fragmentShader='varying vec2 vFogP;uniform sampler2D uFog;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
   gl_FragColor.rgb*=1.35*smoothstep(.05,.85,texture2D(uFog,clamp(vFogP/64.,.008,.992)).r);`)};
  l.customProgramCacheKey=()=>'foglite';liteCache.set(m,l)}
 return l}
let liteOn=false;
function liteSweep(){const on=!!Q.lite;if(!on&&!liteOn)return;liteOn=on;
 scene.traverse(o=>{const m=o.material;if(!m||Array.isArray(m))return;if(on){if(m.isMeshStandardMaterial)o.material=liteOf(m)}else if(m.userData.full)o.material=m.userData.full})}
function patch(mat,sway){
 mat.onBeforeCompile=sh=>{sh.uniforms.uFog={value:fogTex};sh.uniforms.uCloud={value:cloudTex};sh.uniforms.uCloudK=UNI.cloud;sh.uniforms.uTime=UNI.time;sh.uniforms.uWind=UNI.wind;
  sh.vertexShader='varying vec2 vFogP;uniform float uTime;uniform float uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(sway?`
  { vec3 ip=vec3(0.);\n#ifdef USE_INSTANCING\n ip=instanceMatrix[3].xyz;\n#endif
    float h=max(position.y-.22,0.);transformed.x+=sin(uTime*1.7+ip.x*1.3+ip.z*.7)*h*.055*uWind;transformed.z+=cos(uTime*1.3+ip.z)*h*.035*uWind;}`:'')).replace('#include <project_vertex>',`#include <project_vertex>
  { vec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wp=instanceMatrix*wp;\n#endif
    wp=modelMatrix*wp;vFogP=wp.xz; }`);
  sh.fragmentShader='varying vec2 vFogP;uniform sampler2D uFog;uniform sampler2D uCloud;uniform float uCloudK;uniform float uTime;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
  { vec2 u=vFogP/64.;float f=texture2D(uFog,clamp(u,.008,.992)).r;f=smoothstep(.05,.85,f);
    if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)f*=.45;{ float cl=texture2D(uCloud,vFogP/34.+vec2(uTime*.011,uTime*.006)).r;gl_FragColor.rgb*=1.-uCloudK*smoothstep(.15,.85,cl); }
    { float l=dot(gl_FragColor.rgb,vec3(.299,.587,.114));vec3 col=mix(vec3(l),gl_FragColor.rgb,1.17);col=mix(col,col*col*(3.-2.*col),.12)*1.04;gl_FragColor.rgb=col*mix(vec3(.96,.99,1.06),vec3(1.05,1.01,.94),smoothstep(.15,.7,l)); }
    gl_FragColor.rgb*=f; }`)};
 mat.customProgramCacheKey=()=>'fog'+(sway?'s':'');return mat}
/* texturas procedurais */
function canvasOf(n,fn){const c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);return c}
function texOf(c,srgb){const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
function speck(g,n,count,a,b){for(let i=0;i<count;i++){g.fillStyle=Math.random()<.5?a:b;const s=1+Math.random()*2.5;g.fillRect(Math.random()*n,Math.random()*n,s,s)}}
function blotch(g,n,count,color,r0,r1){for(let i=0;i<count;i++){const x=Math.random()*n,y=Math.random()*n,r=r0+Math.random()*(r1-r0);for(const ox of [-n,0,n])for(const oy of [-n,0,n]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,color);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,2*r,2*r)}}}
function normalFrom(src,strength){const n=src.width,s=src.getContext('2d').getImageData(0,0,n,n).data;
 return canvasOf(n,g=>{const im=g.createImageData(n,n),d=im.data,h=(x,y)=>s[(((y+n)%n)*n+((x+n)%n))*4];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(h(x-1,y)-h(x+1,y))/255*strength,dy=(h(x,y+1)-h(x,y-1))/255*strength,l=Math.hypot(dx,dy,1),i=(y*n+x)*4;d[i]=128+127*dx/l;d[i+1]=128+127*dy/l;d[i+2]=128+127/l;d[i+3]=255}
  g.putImageData(im,0,0)})}
const TEX={};
(function(){
 const base=(g,n,v)=>{g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(0,0,n,n)};
 const make=(name,fn,str)=>{const c=canvasOf(256,fn);TEX[name]={map:texOf(c,true),normal:texOf(normalFrom(c,str))}};
 make('paint',(g,n)=>{base(g,n,226);blotch(g,n,26,'rgba(60,55,40,.20)',10,48);blotch(g,n,14,'rgba(255,255,245,.20)',8,34);speck(g,n,900,'rgba(40,35,25,.18)','rgba(255,255,255,.18)');
  g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=2;for(let i=0;i<n;i+=64){g.strokeRect(i,-2,64,n+4);for(let y=8;y<n;y+=32){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(i+6,y,3,3);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(i+6,y,2,1)}}},1.6);
 make('concrete',(g,n)=>{base(g,n,215);blotch(g,n,40,'rgba(40,35,30,.16)',8,40);speck(g,n,4000,'rgba(0,0,0,.14)','rgba(255,255,255,.18)');g.strokeStyle='rgba(0,0,0,.3)';for(let y=0;y<n;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(n,y);g.stroke();for(let x=(y/64%2)*48;x<n;x+=96){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+64);g.stroke()}}},2.2);
 make('wood',(g,n)=>{base(g,n,220);for(let x=0;x<n;x+=32){g.fillStyle=`rgba(60,30,0,${Math.random()*.22})`;g.fillRect(x,0,32,n);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x,0,2,n);for(let k=0;k<14;k++){g.strokeStyle='rgba(60,35,10,.22)';g.beginPath();const px=x+4+Math.random()*24,py=Math.random()*n;g.moveTo(px,py);g.bezierCurveTo(px+3,py+20,px-3,py+40,px+1,py+60);g.stroke()}}},2);
 make('iron',(g,n)=>{base(g,n,210);for(let x=0;x<n;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#8a8a8a');gr.addColorStop(.5,'#f4f4f4');gr.addColorStop(1,'#8a8a8a');g.fillStyle=gr;g.fillRect(x,0,16,n)}blotch(g,n,26,'rgba(120,60,20,.28)',6,30);speck(g,n,700,'rgba(0,0,0,.2)','rgba(255,255,255,.15)')},3);
 make('cloth',(g,n)=>{base(g,n,222);for(let i=0;i<n;i+=4){g.fillStyle='rgba(0,0,0,.10)';g.fillRect(i,0,2,n);g.fillRect(0,i,n,2)}blotch(g,n,30,'rgba(50,45,20,.22)',8,30)},1);
})();
const stdMat=(o)=>patch(new THREE.MeshStandardMaterial({vertexColors:true,...o}));
const MAT={};
for(const [n,r,m,s] of [['paint',.62,.28,.5],['concrete',.92,0,.8],['wood',.85,0,.6],['iron',.55,.45,.8],['cloth',.95,0,.4]])
 MAT[n]=stdMat({map:TEX[n].map,normalMap:TEX[n].normal,normalScale:new THREE.Vector2(s,s),roughness:r,metalness:m});
MAT.metal=stdMat({roughness:.42,metalness:.65});
MAT.glow=patch(new THREE.MeshStandardMaterial({color:0x222222,emissive:0xffc46a,emissiveIntensity:2.2}));
const trackCanvas=canvasOf(64,(g,n)=>{g.fillStyle='#4a4844';g.fillRect(0,0,n,n);for(let x=0;x<n;x+=16){g.fillStyle='#16150f';g.fillRect(x,0,6,n);g.fillStyle='#8a867c';g.fillRect(x+7,4,6,n-8)}});
function applyQuality(){
 Q=QUAL[qName()];resScale=1;sizeDirty=true;scene.environment=Q.lite?null:ENV;
 renderer.shadowMap.enabled=Q.shadow>0;sun.castShadow=Q.shadow>0;
 if(Q.shadow){sun.shadow.mapSize.set(Q.shadow,Q.shadow);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
 flashLights.forEach((l,i)=>{if(i<Q.lights)scene.add(l);else scene.remove(l)});
 if(composer){composer.dispose();bloom.dispose();composer=null}
 if(Q.bloom){const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:MOBILE?0:4});composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,camera));
  bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.55,.45,.92);composer.addPass(bloom);composer.addPass(new OutputPass())}
 scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});
}
let sizeDirty=true;
const ovDpr=()=>Math.min(devicePixelRatio||1,MOBILE?1.5:2);
function resize(){const W=cv.clientWidth||1,H=cv.clientHeight||1;if(!sizeDirty&&W===vw&&H===vh)return;vw=W;vh=H;sizeDirty=false;
 const pr=Math.min(devicePixelRatio||1,Q.pr)*resScale;renderer.setPixelRatio(pr);renderer.setSize(W,H,false);if(composer){composer.setPixelRatio(pr);composer.setSize(W,H)}
 const d=ovDpr();ov2.width=Math.round(W*d);ov2.height=Math.round(H*d)}
/* câmera: cam.x/cam.y são o ponto do chão (em px do jogo) no centro da tela */
function placeCamera(){PPU=34*cam.z;const hw=vw/2/PPU,hh=vh/2/PPU,tx=cam.x/T,tz=cam.y/T;
 camera.left=-hw;camera.right=hw;camera.top=hh;camera.bottom=-hh;
 const sx=shake>0?(Math.random()-.5)*shake*.35:0,sz=shake>0?(Math.random()-.5)*shake*.35:0,D=60;
 camera.position.set(tx+sx-FWD.x*CP*D,SP*D,tz+sz-FWD.z*CP*D);camera.lookAt(tx+sx,0,tz+sz);camera.updateProjectionMatrix();
 const r=Math.max(hw,hh/SP)*1.25+2;sun.target.position.set(tx,0,tz);sun.position.copy(SUNDIR).multiplyScalar(40).add(sun.target.position);
 if(Q.shadow){const c=sun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=10;c.far=90;c.updateProjectionMatrix()}}
function toW(sx,sy){const p=34*cam.z,dx=(sx-cv.clientWidth/2)/p,dy=(sy-cv.clientHeight/2)/p;return {x:cam.x+(RGT.x*dx-FWD.x*dy/SP)*T,y:cam.y+(RGT.z*dx-FWD.z*dy/SP)*T}}
function toS(x,y,h=0){const p=34*cam.z,dx=(x-cam.x)/T,dz=(y-cam.y)/T;return [cv.clientWidth/2+(dx*RGT.x+dz*RGT.z)*p,cv.clientHeight/2-((dx*FWD.x+dz*FWD.z)*SP+h*CP)*p]}
const onScreen=(x,y,m=60)=>{const [a,b]=toS(x,y);return a>-m&&b>-m&&a<vw+m&&b<vh+m};

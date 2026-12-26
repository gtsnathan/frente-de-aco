import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const $=s=>document.querySelector(s);
const cv=$('#cv'),ov2=$('#fx2d'),mm=$('#mm'),mctx=mm.getContext('2d');
const MOBILE=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent);
const CFG={q:'auto',vol:1,voice:true,shake:true,fps:false,adapt:true,events:true,weather:true};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('fda2cfg')||'{}'))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('fda2cfg',JSON.stringify(CFG))}catch(e){}};
/* atualização de desempenho: volta todo mundo para o automático uma vez */
if(CFG.perf!==1){CFG.perf=1;CFG.q='auto';CFG.adapt=true;saveCfg()}

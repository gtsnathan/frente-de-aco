/* ---------- SOM E VOZ ---------- */
let AC=null,noiseBuf=null;const sfxT={};
function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
function sfx(type,x,y){if(!soundOn||!AC||paused||(G&&G.demo))return;const n=now();if(n-(sfxT[type]||0)<(type==='mg'?70:50))return;sfxT[type]=n;
 let vol=1;if(x!==undefined){const d=Math.hypot(x-cam.x,y-cam.y)/T;vol=clamp(1-d/22,0,1);if(vol<.05)return}
 try{const t0=AC.currentTime,g=AC.createGain();g.connect(AC.destination);vol*=CFG.vol;
  if(type==='ready'||type==='click'){const o=AC.createOscillator();o.type='square';o.frequency.setValueAtTime(type==='ready'?660:900,t0);if(type==='ready')o.frequency.setValueAtTime(990,t0+.08);g.gain.setValueAtTime(.05,t0);g.gain.exponentialRampToValueAtTime(.001,t0+(type==='ready'?.18:.05));o.connect(g);o.start(t0);o.stop(t0+.2);return}
  const s=AC.createBufferSource();s.buffer=noiseBuf;const f=AC.createBiquadFilter();s.connect(f);f.connect(g);
  const Q={mg:['highpass',1400,.06,.07],shell:['lowpass',700,.3,.25],rocket:['bandpass',900,.45,.12],hit:['lowpass',500,.35,.22],boom:['lowpass',260,.9,.45]}[type]||['lowpass',800,.2,.1];
  f.type=Q[0];f.frequency.setValueAtTime(Q[1],t0);if(type==='rocket')f.frequency.exponentialRampToValueAtTime(2400,t0+.4);
  g.gain.setValueAtTime(Q[3]*vol+1e-5,t0);g.gain.exponentialRampToValueAtTime(.001,t0+Q[2]);s.start(t0,Math.random()*.5);s.stop(t0+Q[2]+.02)}catch(e){}}
const sayT={};
function say(msg,key=msg,cool=4){const n=now()/1000;if(n-(sayT[key]??-99)<cool)return;sayT[key]=n;toast(msg);
 if(soundOn&&CFG.voice&&!(G&&G.demo)&&'speechSynthesis' in window){try{const u=new SpeechSynthesisUtterance(msg);u.lang='pt-BR';u.rate=1.08;u.pitch=.7;u.volume=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}}
function toast(msg){if(G&&G.demo)return;const el=document.createElement('div');el.textContent=msg;const box=$('#toast');box.prepend(el);while(box.children.length>3)box.lastChild.remove();setTimeout(()=>el.remove(),2600)}


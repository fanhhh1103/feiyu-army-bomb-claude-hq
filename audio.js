import {capture,film,$} from './core.js';
const button=$('#audio'),voices=new Set();
const files=film?['demo']:['music','latch','china','glass','paper','toss','banana','collapse','alarm','spark','oops','sign','pout'];
let enabled=true,ctx,gain,score,started=null,ducked=false,unlockAt=0;
const clips=new Map();
if(!capture){
 ctx=new AudioContext({sampleRate:48000,latencyHint:'interactive'});
 gain=ctx.destination;
 if(!film){
  gain=ctx.createGain();gain.gain.value=.82;
  const bus=ctx.createDynamicsCompressor();
  bus.threshold.value=-9;bus.ratio.value=5;bus.knee.value=5;bus.attack.value=.001;bus.release.value=.171;
  gain.connect(bus).connect(ctx.destination);
  score=ctx.createGain();score.connect(gain)
 }
 await Promise.all(files.map(async id=>{
  const r=await fetch('assets/v05/'+id+'.ogg',{signal:Trial.signal});
  if(!r.ok)throw Error('声音下载失败：'+id+'（HTTP '+r.status+'）');
  const data=await r.arrayBuffer();
  try{clips.set(id,await ctx.decodeAudioData(data))}
  catch(error){throw Error('浏览器无法解码声音 '+id+'，请使用新版浏览器。'+error.message)}
  Trial.touch()
 }));
 for(const name of ['pointerdown','keydown'])window.addEventListener(name,()=>{
  if(enabled&&ctx.state==='suspended'&&!unlockAt){unlockAt=performance.now();ctx.resume().finally(()=>unlockAt=0)}
 },{capture:true})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
}
export function silence(){
 for(const node of voices)node.stop();
 voices.clear();started=null
}
export function play(name,delay=0,level=1,offset=0){
 if(!enabled||!ctx||(film&&name!=='demo'))return;
 // Queue the click and the follow-up boom even while the first gesture is unlocking audio.
 if(ctx.state==='suspended'&&unlockAt)delay+=(performance.now()-unlockAt)/1000;
 const node=ctx.createBufferSource();
 node.buffer=clips.get(name);
 if(name==='music'){node.loop=true;node.connect(score)}
 else if(level===1)node.connect(gain);
 else{const trim=ctx.createGain();trim.gain.value=level;node.connect(trim).connect(gain)}
 voices.add(node);node.onended=()=>{node.disconnect();voices.delete(node)};
 node.start(ctx.currentTime+delay,offset)
}
export function soundtrack(time,age,slowHit){
 if(!enabled||ctx?.state!=='running')return;
 if(film){
  // A late unlock or a hidden tab must rejoin the film at its current frame.
  if(time>=24||(started!==null&&Math.abs(ctx.currentTime-started-time)<.08))return;
  silence();started=ctx.currentTime-time;play('demo',0,1,time)
 }else if(age>-.383){
  if(started!==null)silence()
 }else{
  if(started===null){started=ctx.currentTime;play('music')}
  if(slowHit!==ducked){
   ducked=slowHit;
   score.gain.setTargetAtTime(ducked?.53:1,ctx.currentTime,.03)
  }
 }
}
button.onclick=async()=>{
 enabled=!enabled;button.textContent=enabled?'音效开':'音效关';button.setAttribute('aria-pressed',enabled);
 if(enabled){await ctx.resume();play('latch')}else silence()
};
export const soundState=()=>({audio:enabled,context:ctx?.state,playing:voices.size});

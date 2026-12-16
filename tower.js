import {T,V,PI,TAU,scene,renderer,white,cube,pole,ball,group,mesh,box,round,texture,decal,composite,mottle,text,batch,rand,pick,glow} from './core.js';
import {paintCars} from './city.js?boot=1';

const panorama=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
const probe=new T.CubeCamera(.3,230,panorama);
probe.position.set(5,10,5);
await renderer.compileAsync(scene,probe.children[0]);
await Trial.paint();
probe.update(renderer,scene);paintCars(panorama.texture);
await Trial.paint();
const sand=0xe8cfad,deep=0x182936,gold=0xf7c374,accent=0x106663;
const stoneTex=texture(512,512,(c,w,h)=>{
 c.fillStyle='#fff9ef';c.fillRect(0,0,w,h);
 for(let i=0;i<1700;i++){
  c.fillStyle=pick(['#958a6e0c','#c7b7961c','#fffffb24']);
  c.fillRect(rand(0,w),rand(0,h),rand(3,60),rand(.55,4.6))
 }
 for(let y=0;y<h;y+=92){
  c.fillStyle='#65543b65';c.fillRect(0,y,w,1.6);c.fillStyle='#ffffffcd';c.fillRect(0,y+2,w,1.5)
 }
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#40251155');g.addColorStop(.13,'#57331100');g.addColorStop(.96,'#5d412000');g.addColorStop(1,'#38251338');
 c.fillStyle=g;c.fillRect(0,0,w,h);mottle(c,w,h,15)
});
const panes=texture(256,512,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,20,h);
 g.addColorStop(0,'#01182e');g.addColorStop(.26,'#256a95');g.addColorStop(.62,'#558eb3');g.addColorStop(1,'#0e405e');
 c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#d5ecff4a';c.fillRect(0,0,4,h);c.fillStyle='#00000052';c.fillRect(0,0,w,18);
 c.fillStyle='#ffffff15';c.beginPath();c.moveTo(0,137);c.lineTo(w,57);c.lineTo(w,174);c.lineTo(0,249);c.fill();
 for(let y=27;y<155;y+=9){c.fillStyle='#1d304588';c.fillRect(0,y,w,5);c.fillStyle='#cae8ffb1';c.fillRect(0,y,w,2)}
 c.fillStyle='#242a3099';c.fillRect(16,22,3,143);c.fillRect(229,22,3,143)
});
const glass=new T.MeshPhongMaterial({map:panes,transparent:true,opacity:.689,shininess:82,specular:0x8196ac,envMap:panorama.texture,combine:T.MixOperation,reflectivity:.55,depthWrite:false});
const rackTex=texture(320,768,(c,w,h)=>{
 c.fillStyle='#182431';c.fillRect(0,0,w,h);
 for(let i=0;i<12;i++){
  let y=19+61*i;
  c.fillStyle=i%3===0?'#404d5f':'#2e3d51';c.fillRect(9,y,w-18,57);
  c.fillStyle='#091926';c.fillRect(21,y+6,244,42);c.fillRect(272,y+7,29,42);
  for(let j=0;j<18;j++){c.fillStyle='#304860';c.fillRect(26+j*13,y+11,7,29)}
  c.fillStyle=i%4===0?'#ff9d47':'#41ffdf';c.fillRect(274,y+11,24,8);
  c.fillStyle='#6cc5ff';c.fillRect(274,y+24,24,8);
  if(i%3===0){c.fillStyle='#48a3fd';c.fillRect(30,y+10,67,24)}
 }
 c.fillStyle='#d9edff';c.fillRect(1,0,6,h);c.fillRect(w-7,0,5,h)
});
const screenTex=texture(384,256,(c,w,h)=>{
 c.fillStyle='#142931';c.fillRect(0,0,w,h);c.fillStyle='#0b4864';c.fillRect(12,12,360,232);
 c.lineWidth=4;c.strokeStyle='#5bd5ed';c.beginPath();
 for(let i=0;i<60;i++)c.lineTo(17+5.75*i,160-rand(-8,8)-i*.6+Math.sin(i*.5)*19);
 c.stroke();c.fillStyle='#f58b49';c.fillRect(26,42,90,17);c.fillStyle='#c0edfa';c.fillRect(136,42,130,17)
});
const billsTex=texture(128,128,(c,w,h)=>{
 c.fillStyle='#fff6ea';c.fillRect(0,0,w,h);
 for(let i=0;i<28;i++){c.fillStyle='#a89686';c.fillRect(0,i*4.6,w,.9)}
 c.fillStyle='#f5814e';c.fillRect(29,0,20,h)
});
const stone=new T.MeshLambertMaterial({map:stoneTex,vertexColors:true});
const bronze=new T.MeshPhongMaterial({vertexColors:true,shininess:25,specular:0x575448});
const concrete=new T.MeshLambertMaterial({map:stoneTex});
const lit=new T.MeshBasicMaterial();
const rackMat=new T.MeshLambertMaterial({map:rackTex,emissiveMap:rackTex,emissive:0x989898});
const ledTime={value:0};
rackMat.onBeforeCompile=shader=>{
 shader.uniforms.ledTime=ledTime;
 shader.fragmentShader='uniform float ledTime;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
 #include <emissivemap_fragment>
 vec2 diode=vMapUv;
 float row=floor((diode.y-.025)*12.59);
 vec2 cell=vec2(diode.x-.882,fract((diode.y-.025)*12.59)-.5);
 float pulse=step(.0,sin(12.*ledTime+row*5.31));
 float light=1.-smoothstep(.61,1.19,length(cell*vec2(16.,5.7)));
 totalEmissiveRadiance+=mix(vec3(1.37,.017,.007),vec3(.014,1.47,.149),pulse)*light;
 `)
};
const trimBlocks=[];
for(let i=0;i<7;i++){
 const v=(i-3)*.139;
 trimBlocks.push([cube,0xe0c7a1,v,-.072,.413,.031,.294,.107]);
 trimBlocks.push([cube,0xffe4bb,v,-.072,-.413,.031,.294,.107])
}
const rigged={
 glass:[cube,glass],rack:[cube,rackMat],
 screen:[cube,new T.MeshBasicMaterial({map:screenTex})],paper:[cube,new T.MeshLambertMaterial({map:billsTex})],
 slab:[cube,concrete],beam:[cube,concrete],lamp:[cube,lit],
 pillar:[composite([[cube,0xfbe6bc,0,0,0,.94,1,.94],[cube,0xf8e2c4,0,.452,0,1.15,.094,1.15],[cube,0xddc5a4,0,-.451,0,1.08,.093,1.08],
 [cube,0x9f845f,0,.386,0,1.141,.019,1.141],[cube,0xfff2cd,0,-.383,0,1.139,.028,1.139],
 ...[-1,1].flatMap(k=>[[cube,0x986d42,0,0,k*.527,.074,.699,.021],[cube,0x986d42,k*.527,0,0,.021,.699,.074],[cube,0xffedcd,0,0,k*.49,.48,.88,.09],[cube,0xffedcd,k*.49,0,0,.09,.88,.48]])]),stone],
 mullion:[composite([[cube,deep,0,0,0,.80,1,.83],[cube,0x4c575c,0,0,.38,1,1,.19]]),bronze],
 ledge:[composite([...trimBlocks,[cube,0xe4d2b9,0,0,0,1,1,.76],[cube,0xfdf0d9,0,.36,0,1,.28,1],[cube,0x99836a,0,.13,0,1,.10,.85],
 [cube,0x315b58,0,-.085,0,1,.29,.806],[cube,0xf9e6c2,0,-.355,0,1,.16,.907]]),bronze],
 sideLedge:[composite([...trimBlocks.map(([g,c,x,y,z,w,h,d])=>[g,c,z,y,x,d,h,w]),[cube,0xe4d2b9,0,0,0,.76,1,1],[cube,0xffedce,0,.36,0,1,.28,1],[cube,0x99836a,0,.13,0,.85,.1,1],
 [cube,0x315b58,0,-.085,0,.81,.29,1],[cube,0xf9e6c2,0,-.355,0,.91,.16,1]]),bronze]
};
const parts=[],batches=new Map(),signs=[];
const floors=7,span=3.6,W=10.8,D=7.2,level=f=>.19+(f?4.65+(f-1)*3.2:0);
function piece(kind,f,x,y,z,w,h,d,col=0xffffff,obj=null){
 const home=V(x,y,z),dims=V(w,h,d);
 const p={kind,f,home,dims,obj};
 if(!obj){
  if(!batches.has(kind))batches.set(kind,[]);
  p.index=batches.get(kind).length;p.tint=new T.Color(col);batches.get(kind).push(p)
 }
 parts.push(p);return p
}
function prop(obj,kind,f,x,y,z,w,h,d){
 const p=piece(kind,f,x,y,z,w,h,d,white,obj);
 obj.traverse(m=>m.userData.part=p);signs.push(p);return p
}
function billboard(kind,x,y,z,w,h,side,f){
 const frame=group(),g=group(frame);g.rotation.y=side?PI/2:0;
 const lobby=kind==='entry',banner=kind==='warning',pad=lobby?.64:.145;
 const ink=lobby?0x172833:0xdc512d;
 box(g,ink,0,0,0,w,h,pad*2);
 const image=texture(2048,banner?482:320,(c,a,b)=>{
  const surface=c.createLinearGradient(0,0,a,b);
  surface.addColorStop(0,lobby?'#192d39':'#f06632');surface.addColorStop(1,lobby?'#111c2b':'#d44118');
  c.fillStyle=surface;c.fillRect(0,0,a,b);
  c.strokeStyle=lobby?'#f9c77e':'#ffecd9';c.lineWidth=banner?10:6;c.strokeRect(17,17,a-34,b-34);
  if(banner){
   text(c,'YOUR ACCOUNT',a/2,142,217,'#fff8eb',900,'center','Arial',a-150);
   text(c,'IS ON HOLD',a/2,347,215,'#fffaf4',900,'center','Arial',a-150)
  }else{
   const msg=lobby?'ANTHROPIC':'ANTHROPIC HQ';
   c.letterSpacing=lobby?'15px':'4px';text(c,msg,a/2+4,b*.54,236,'#40170966',900,'center','Arial',a-144);
   text(c,msg,a/2,b*.51,236,lobby?'#ffe2a8':'#fff9e9',900,'center','Arial',a-144)
  }
 });
 decal(g,image,0,0,pad+.009,w,h);
 for(const k of [-1,1]){
  box(g,lobby?gold:0xc8ab88,0,k*h*.495,0,w+.137,.10,pad*2+.107);
  box(g,0x455667,k*w*.5,0,0,.121,h+.126,pad*2+.126);
  if(!lobby){
   const offset=k*w*.373;
   if(kind==='warning'){
    if(side)piece('beam',f,x-.282,y,z+offset,.537,h+.144,.142,deep);
    else piece('beam',f,x+offset,y,z-.285,.142,h+.144,.536,deep)
   }else piece('beam',f,x+offset,y-.67,z-.371,.17,h+.724,.172,deep);
   for(let j=-1;j<=1;j++)box(g,0x536073,j*w*.315,k*h*.5,-.189,.097,.283,.31)
  }
  if(!lobby)box(g,0x4f463e,k*(w*.5-.147),0,-pad,.077,h+.16,.057)
 }
 if(lobby){
  for(let i=-4;i<=4;i++)box(g,lit,i*w/10,-h*.52,.11,.34,.058,.47);
  for(const k of [-1,1])glow(g,k*w*.38,-h*.56,.56,.67,0xffc763)
 }
 const p=piece('sign',f,x,y,z,side?pad*2:w,h,side?w:pad*2,white,frame);frame.traverse(m=>m.userData.part=p);signs.push(p)
}
function exterior(f,k,side,y,h){
 const width=side?4:6,normal=side?W:D;
 const place=(kind,s,cy,offset,w,height,d,col)=>side?
  piece(kind,f,(normal+offset)*k,cy,s,d,height,w,col):
  piece(kind,f,s,cy,(normal+offset)*k,w,height,d,col);
 for(let i=0;i<width;i++){
  const c=span*(i+.5-width*.5);
  if(!f&&!side&&k===1&&i===2){
   place('ledge',c,y+h-.08,.074,3.598,.546,.813);continue
  }
  for(let j of [-1,1])place('glass',c+j*.762,y+h*.5,-.18,1.446,h-.54,.094);
  place('mullion',c,y+h*.5,-.074,.14,h-.42,.359);
  place('beam',c,y+h*.736,.073,3.11,.106,.16,deep);
  place(side?'sideLedge':'ledge',c,y+h-.08,.074,3.598,.546,.813);
  if(!f){
   for(const j of [-1,1])place('beam',c+j*1.53,y+h*.465,.14,.147,h-.41,.26,deep);
   place('beam',c,y+.23,.11,3.16,.4,.33,deep)
  }
 }
}
for(let f=0;f<floors;f++){
 await Trial.paint();
 const y=level(f),h=level(f+1)-y;
 for(let i=0;i<=6;i++)for(let j=0;j<=4;j++){
  const x=(i-3)*span,z=(j-2)*span,outer=i===0||j===0||i===6||j===4;
  const post=piece('pillar',f,x,y+h*.50,z,outer?.59:.39,h-.37,outer?.59:.39,f?0xfff8ee:0x374451);
  post.post=true;
  if(!f&&outer){
   if(j===4)piece('lamp',f,x,y+2.52,z+.362,.21,.9,.13,0xffcf78);
   if(i===6)piece('lamp',f,x+.362,y+2.52,z,.13,.9,.21,0xffcf78)
  }
 }
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const x=(i-2.5)*span,z=(j-1.5)*span;
  for(const k of [-1,1])piece('slab',f,x+k*.894,y+h-.043,z,1.779,.274,3.52,pick([0xcabca9,0xe2d8c7,0xc5c6c7]));
  if(!f&&j===3&&i===2)continue;
  if(j===3||j===0||i===0||i===5){
   const side=i===5||i===0;
   if(f&&((i+j+f)%3!==0)){
    piece('rack',f,x-.53,y+1.253,z,.91,2.12,.92);
    if((i+j+f)%2)piece('rack',f,x+.58,y+1.253,z,.91,2.12,.92);
    else piece('paper',f,x+.58,y+.64,z,.9,.94,.74)
   }else{
    piece('beam',f,x,y+.657,z,side?.71:2.15,.96,side?2.15:.71,0x66534a);
    piece('screen',f,x,y+1.613,z,side?.22:1.38,.874,side?1.38:.22)
   }
   piece('lamp',f,x,y+h-.38,z,side?.24:2.4,.097,side?2.4:.24,(i+f)%2?0xffe3a2:0xc4f6ff)
  }
 }
 for(let k of [-1,1]){exterior(f,k,false,y,h);exterior(f,k,true,y,h)}
}
const roof=level(7);
for(let i=-3;i<3;i++)for(let k of [-1,1])piece('slab',6,(i+.5)*span,roof+.42,k*D,3.58,.677,.52,sand);
for(let j=-2;j<2;j++)for(let k of [-1,1])piece('slab',6,k*W,roof+.42,(j+.5)*span,.52,.677,3.58,sand);
const skin=new T.MeshPhongMaterial({color:0x394853,shininess:42,specular:0xd4ad6d});
const stainless=new T.MeshPhongMaterial({color:0xcbd4da,shininess:84,specular:0xfaffff});
const faceplate=texture(384,384,(c,w,h)=>{
 c.fillStyle='#bec5c7';c.fillRect(0,0,w,h);c.translate(w/2,h/2);
 c.fillStyle='#253947';c.beginPath();c.arc(0,0,166,0,TAU);c.fill();
 c.strokeStyle='#76818c';c.lineWidth=4;
 for(let i=0;i<13;i++){c.beginPath();c.arc(0,0,10+12*i,0,TAU);c.stroke()}
 for(let i=0;i<8;i++){
  c.rotate(PI/4);c.fillStyle='#73879b';c.beginPath();c.ellipse(50,-36,90,23,-.49,0,TAU);c.fill()
 }
 c.fillStyle='#455662';c.beginPath();c.arc(0,0,26,0,TAU);c.fill()
});
const shutter=texture(512,256,(c,w,h)=>{
 c.fillStyle='#a3acb2';c.fillRect(0,0,w,h);
 for(let i=0;i<9;i++){
  c.fillStyle='#35414c';c.fillRect(25,19+i*24,443,15);
  c.fillStyle='#d0d6d9';c.fillRect(26,21+i*24,443,5)
 }
 c.fillStyle='#44515a';c.fillRect(92,13,11,229);c.fillRect(383,13,11,229)
});
for(let i=-2;i<=2;i++){
 piece('beam',6,i*3.53,roof+.927,D-.38,.18,1.67,.18,deep);
 const a=group();round(a,stainless,0,0,0,2.58,1.46,2.22,.058);
 decal(a,faceplate,0,.744,0,1.88,1.88).rotation.x=-PI/2;
 decal(a,shutter,0,0,1.119,2.49,1.29);decal(a,shutter,1.299,0,0,2.1,1.29).rotation.y=PI/2;
 prop(a,'ac',6,i*3.46,roof+.899,-1.72,2.58,1.5,2.22);
}
const tank=group();
const staves=texture(512,512,(c,w,h)=>{
 c.fillStyle='#99502b';c.fillRect(0,0,w,h);
 for(let i=0;i<32;i++){c.fillStyle=pick(['#99532c','#a36839','#bd7e4b','#895633']);c.fillRect(i*16,0,15,h)}
 mottle(c,w,h,18)
});
mesh(tank,new T.CylinderGeometry(1.786,1.786,2.88,40),new T.MeshLambertMaterial({map:staves}),0,.41,0);
mesh(tank,new T.ConeGeometry(1.971,1.11,40),skin,0,2.372,0);
for(let k=0;k<5;k++)mesh(tank,pole,skin,0,1.784-k*.69,0,3.648,.094,3.648);
for(let x of [-1,1])for(let z of [-1,1])box(tank,deep,x,-1.55,z,.131,1.35,.131);
prop(tank,'tank',6,-7.41,roof+2.247,2.758,3.59,4.5,3.59);
const radio=group();
for(let i=0;i<3;i++){
 const a=i*TAU/3;
 mesh(radio,pole,stainless,Math.cos(a)*.279,0,Math.sin(a)*.279,.092,5.79,.092);
 box(radio,white,Math.cos(a)*.471,1.19,Math.sin(a)*.471,.254,1.77,.371).rotation.y=-a;
}
for(let i=0;i<7;i++)mesh(radio,pole,skin,0,-2.54+i*.824,0,.827,.084,.827);
mesh(radio,ball,new T.MeshBasicMaterial({color:0xff3814}),0,2.952,0,.214,.318,.214);
glow(radio,0,2.98,0,.96,0xff4022);
prop(radio,'radio',6,7.84,roof+3.059,1.84,1.133,5.98,1.13);
const lobby=group(),rotor=group(lobby),doorGlass=new T.MeshPhongMaterial({color:0x67bde0,transparent:true,opacity:.37,envMap:panorama.texture,depthWrite:false});
for(const k of [-1,1]){
 mesh(lobby,pole,skin,0,1.494*k,0,2.91,.146,2.91);
 mesh(lobby,pole,gold,0,1.391*k,0,2.898,.059,2.898);
 box(lobby,skin,k*1.359,0,0,.115,2.932,.098)
}
mesh(lobby,pole,gold,0,0,0,.138,2.961,.138);
for(let k=0;k<4;k++){
 const wing=group(rotor);wing.rotation.y=k*PI/2;
 box(wing,doorGlass,.716,0,0,1.301,2.791,.056);
 box(wing,skin,1.33,0,0,.085,2.81,.077);
 box(wing,gold,.697,-.213,0,1.24,.057,.124)
}
prop(lobby,'door',0,-1.8,1.786,D-.044,2.813,3.12,2.736);
const reception=group();
round(reception,0x70462d,0,0,0,3.63,1.177,.852,.084);
round(reception,0xf2e5c5,0,.63,0,3.757,.121,.988,.043);
box(reception,new T.MeshBasicMaterial({color:0xffcf7c}),0,.421,.44,3.61,.069,.04);
const front=texture(512,128,(c,w,h)=>{c.fillStyle='#61402c';c.fillRect(0,0,w,h);text(c,'ANTHROPIC',256,67,77,'#ffebb7',900,'center','Arial',493)});
decal(reception,front,0,-.032,.434,2.39,.571);
prop(reception,'desk',0,-1.48,.802,3.43,3.644,1.29,.929);
for(let i=-2;i<=2;i++){
 piece('lamp',0,-1.8+i*.58,2.85,5.62,.26,.421,.26,0xffc258);
 piece('beam',0,-1.8+i*.58,3.823,5.62,.032,1.51,.032,deep)
}
piece('rack',0,-6,1.29,3.36,.95,2.12,.96);
piece('paper',0,-4.2,.84,3.36,.83,.94,.756);
const entryLight=new T.PointLight(0xffca74,29,8.2);entryLight.position.set(-1.3,2.64,5.31);scene.add(entryLight);
billboard('roof',0,roof+2.44,D-.42,19.63,3.04,false,6);
billboard('entry',.18,3.97,D+.91,12.96,1.45,false,0);
billboard('entry',W+.82,3.95,0,10.25,1.29,true,0);
billboard('warning',-2.35,13.32,D+.59,15.38,3.78,false,3);
billboard('warning',W+.6,16.54,.31,12.68,3.31,true,4);
for(const [kind,list] of batches){
 const [geometry,material]=rigged[kind];
 const instances=new T.InstancedMesh(geometry,material,list.length);
 instances.castShadow=instances.receiveShadow=kind!=='glass'&&kind!=='lamp';instances.frustumCulled=false;scene.add(instances);
 instances.userData.chunks=list;
 for(const p of list){p.batch=instances;instances.setColorAt(p.index,p.tint)}
}
const targets=[...Array.from(batches.values(),a=>a[0].batch),...signs.map(p=>p.obj)];
function animateHQ(time){
 ledTime.value=time;rotor.rotation.y=time*.749;
 entryLight.intensity=lobby.userData.part.free?0:29
}
export {parts,batches,targets,level,animateHQ,rackMat};

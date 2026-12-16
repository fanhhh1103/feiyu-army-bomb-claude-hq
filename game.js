import {contact,impactFrame} from './impact.js';
import {riceCart} from './cart.js';
import {resetSeed,T,R,GLTFLoader,$,V,PI,TAU,capture,film,clamp,smooth,mix,rand,pick,scene,cam,renderer,white,ice,blue,cyan,orange,lemon,cube,ball,pole,dummy,paint,group,mesh,box,round,texture,decal,shade,composite,mottle,text,glow,batch} from './core.js';
const identity=new T.Quaternion();
function place(p,pos,q){
 if(p.obj){p.obj.position.copy(pos);p.obj.quaternion.copy(q)}
 else{dummy.position.copy(pos);dummy.quaternion.copy(q);dummy.scale.copy(p.dims);dummy.updateMatrix();p.batch.setMatrixAt(p.index,dummy.matrix);p.batch.instanceMatrix.needsUpdate=true}
}
Trial.step(10,'1/4 正在启动物理系统…');
await R.init();
await Trial.paint();
// Sum of the four original GLB sizes. Fetch yields decoded bytes even over gzip.
const models=['dafeiyu_chibi_rigged','hakimi_chibi_rigged','daju_chibi_rigged','banana'];
const totalBytes=11368748, loader=new GLTFLoader();
let received=0, parsed=0, streetReady=false, soundReady=false;
function updateAssets(n=0){
 received+=n;
 const fraction=Math.min(1,received/totalBytes);
 const detail=fraction<1?'正在下载大肥鱼和伙伴们…':parsed<models.length?'正在读取角色模型…':!streetReady?'正在绘制晴空街区…':!soundReady?'正在解码游戏声音…':'角色和街景已就位';
 Trial.step(15+fraction*42+parsed*2+(streetReady?3:0)+(soundReady?2:0),'2/4 '+detail,
  fraction<1?(received/1048576).toFixed(1)+' / '+(totalBytes/1048576).toFixed(1)+' MB':'模型 '+parsed+'/'+models.length)
}
updateAssets();
const [audio,city,tower,assets]=await Promise.all([
 import('./audio.js?boot=1').then(m=>{soundReady=true;updateAssets();return m}),
 import('./city.js?boot=1'),
 import('./tower.js?boot=1').then(m=>{streetReady=true;updateAssets();return m}),
 Promise.all(models.map(async name=>{
  const data=await Trial.bytes('assets/'+name+'.glb',updateAssets);
  const model=await loader.parseAsync(data,'assets/');
  parsed++;updateAssets();return model
 }))
]);
const {play,silence,soundState,soundtrack}=audio;
const {reflection,updateCars,cars,streetImpact}=city;
const {parts,batches,targets,level,animateHQ,rackMat}=tower;
const [fish,cat,orangeGirl,board]=assets;
Trial.step(70,'3/4 正在布置晴空街区…');
await Trial.paint();
function model(asset,parent,height){
 const root=asset.scene;parent.add(root);
 const bounds=new T.Box3().setFromObject(root),k=height/(bounds.max.y-bounds.min.y);
 root.scale.setScalar(k);root.position.y=-bounds.min.y*k;
 root.traverse(o=>{if(o.isMesh){const m=o.material;m.metalness=0;m.roughness=.93;m.metalnessMap=m.roughnessMap=null;m.normalScale?.set(.2,.2);m.emissive.set(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.105;o.castShadow=o.receiveShadow=true}});
 return root
}
const focus=V(3.6,9.64,7.4);
const aimPoint=focus.clone();
const catPivot=group(scene),catPose=group(catPivot),catModel=model(cat,catPose,1.91),mixer=new T.AnimationMixer(catModel);
mixer.clipAction(cat.animations.find(a=>a.name==='idle')).play();
catPose.rotation.y=1.02;
catModel.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=false;m.material.emissiveIntensity=.32}});
const fruit=group(catPivot,.989,.675,-.104);
model(fish,scene,1.91);
const bowl=group(),banana=group();
const ceramic=texture(1024,256,(c,w,h)=>{
 c.fillStyle='#ffffff';c.fillRect(0,0,w,h);c.strokeStyle=c.fillStyle='#1150b6';
 for(let v of [15,28,205,214,235])c.fillRect(0,v,w,6);
 for(let i=0;i<16;i++){
  c.save();c.translate((i+.5)*64,112);
  for(let j=0;j<6;j++){c.rotate(PI/3);c.beginPath();c.ellipse(0,23,8,16,0,0,TAU);c.fill()}
  c.beginPath();c.arc(0,0,7,0,TAU);c.fill();c.restore()
 }
 for(let i=0;i<32;i++){c.beginPath();c.arc(i*32,191,16,PI,TAU);c.lineWidth=5;c.stroke()}
});
const profile=[[0,-.54],[.46,-.54],[.51,-.48],[.48,-.36],[.78,-.18],[1,.13],[1.09,.42],[1.1,.5],[1.02,.5],[.96,.16],[.73,-.11],[.35,-.29],[0,-.32]];
mesh(bowl,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),60),new T.MeshStandardMaterial({map:ceramic,roughness:.4,side:T.DoubleSide}),0,0,0);
mesh(bowl,new T.TorusGeometry(1.068,.047,9,64),blue,0,.49,0).rotation.x=PI/2;
mesh(bowl,ball,white,0,.46,0,2.05,.8,2.05);
const grain=new T.SphereGeometry(.5,7,5);const rice=[];for(let i=0;i<72;i++){const a=rand(0,TAU),r=rand(.1,.97);rice.push([grain,white,Math.cos(a)*r,.49+.35*Math.sqrt(1-r*r),Math.sin(a)*r,.15,.13,.21])}
mesh(bowl,composite(rice),new T.MeshLambertMaterial({vertexColors:true}),0,0,0);
model(board,banana,1.45).position.y=-.65;
const rebound=banana.clone();scene.add(rebound);rebound.visible=false;
const boardHeld=banana.clone();fruit.add(boardHeld);boardHeld.scale.setScalar(.431);boardHeld.rotation.z=.29;
const aura=glow(catPivot,.67,.5,.31,.81,0xffcd1a);
const angerMap=texture(192,192,c=>{
 for(let n=0;n<2;n++){
  c.save();c.translate(96,96);c.strokeStyle=n?'#fa4323':'white';c.lineWidth=n?17:28;c.lineCap='round';
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(14,-61);c.quadraticCurveTo(13,-13,64,-14);c.stroke();c.rotate(PI/2)}c.restore()
 }
});
const cart=riceCart(fish,bowl,angerMap);
cart.station.add(catPivot);
const arc=group(catPivot,1.063,.562,.119);
for(let i=0;i<4;i++){
 const halo=mesh(arc,new T.TorusGeometry(.45,.015,5,38),new T.MeshBasicMaterial({color:0xffce23,transparent:true,opacity:.68}),0,i*.035,0,1,1,1,false);
 halo.rotation.x=PI/2-.176;halo.scale.setScalar(.65+i*.156)
}
catModel.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.emissiveIntensity=.29}});
shade(catPivot,0,.005,.02,1.112,.79);
const paw=catModel.getObjectByName('LeftArm'),pawBind=paw.quaternion.clone();
let toss=-20,reboundAt=-20;
let cartShot=-30;
function showPlayers(t,fishLevel,catLevel){
 cart.station.visible=fishLevel>.001||catLevel>.001;
 for(const g of cart.station.children)if(g!==catPivot)g.visible=fishLevel>.001;
 if(fishLevel>.001)cart.update(t,t-cartShot);
 catPivot.visible=catLevel>.001;
 if(catPivot.visible){
  const a=film?elapsed-8.4:t-toss,windup=smooth((a+.754)/.669),throwing=smooth((a+.188)/.261),release=1-smooth((a-.12)/.37);
  mixer.setTime(t*.91);
  catPivot.position.set(-4.15+(1-catLevel)*.32,.018,.06);
  catPivot.scale.setScalar(1.909);
  paw.quaternion.copy(pawBind);paw.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(-.306*release,0,(.435+throwing*.591)*release)));
  const upper=catModel.getObjectByName('Head');upper.rotation.z=-.11*windup+.152*throwing+.034*Math.sin(t*4.17);
  catPose.rotation.y=.952+.141*windup-.28*throwing;
  fruit.position.y=.84+Math.sin(t*4)*.032-.167*windup+.425*throwing;
  fruit.position.x=.984-.13*windup+.23*throwing;
  arc.position.copy(fruit.position);arc.position.y-=.27;arc.visible=a<.16||a>1.68;
  fruit.rotation.z=.179+.15*Math.sin(t*5)+.376*throwing;
  aura.material.opacity=(.78+.157*Math.sin(t*6))*release
 }
}
const hud=new T.Scene(),uiCam=new T.OrthographicCamera(-1,1,1,-1,0,2);
const cardMap=texture(920,208,(c,w,h)=>{
 c.fillStyle='#0a1729e9';c.beginPath();c.roundRect(0,0,w,h,16);c.fill();
 c.fillStyle='#ffb540';c.fillRect(0,21,7,h-42);
 c.save();c.translate(93,105);c.rotate(PI/4);c.lineWidth=4;c.strokeStyle='#ffbd4c';c.strokeRect(-37,-37,74,74);c.restore();
 text(c,'!',94,108,70,'#ffbd4c',800);
 c.letterSpacing='4px';text(c,'MISSION: ACCOUNT ON HOLD',182,62,37,'#ffcb6a',800,'left','monospace');
 c.letterSpacing='0px';text(c,'Storm Anthropic HQ',178,138,67,'white',800,'left','Arial',714)
});
const card=decal(hud,cardMap,0,0,-1,2,2);
const caption=decal(hud,texture(1184,298,c=>{
 c.lineJoin='round';c.lineWidth=22;c.textAlign='left';c.textBaseline='middle';
 c.shadowColor='#0d213b96';c.shadowBlur=16;c.shadowOffsetY=11;
 c.font='1000 100px "PingFang SC",system-ui';c.strokeStyle='#102b4d';
 c.strokeText('给 Claude 申诉',28,84);c.strokeText('能用饭碗吗？',28,205);
 c.shadowBlur=c.shadowOffsetY=0;
 text(c,'给 Claude 申诉',28,84,100,'#ffffff',1000,'left','"PingFang SC",system-ui');
 text(c,'能用饭碗吗？',28,205,100,'#ffdb63',1000,'left','"PingFang SC",system-ui')
}),-.49,.685,-1,.93,.415);
caption.visible=film;
card.material.toneMapped=caption.material.toneMapped=false;
const reticle=decal(hud,texture(128,128,c=>{
 c.translate(64,64);
 for(let n=0;n<2;n++){
  c.strokeStyle=n?'#fff':'#111b26b9';c.lineWidth=n?5:10;
  for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,38,.32,1.22);c.stroke();c.rotate(PI/2)}
 }
 c.fillStyle='#ffb92f';c.beginPath();c.arc(0,0,7,0,TAU);c.fill()
}),0,0,-1,2,2);
let gui=true;
const pointer=new T.Vector2();
// Contact shading is sampled from the exported frame's depth before the flat HUD.
function capturePass(){
 let w=renderer.domElement.width,h=renderer.domElement.height;
 const buffer=new T.WebGLRenderTarget(w,h,{samples:capture?4:0,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),type:T.HalfFloatType});
 const pass=new T.Scene();
 const wave={value:new T.Vector4(0,0,4,0)};
 const mat=new T.ShaderMaterial({
  defines:capture?{CINEMA:1}:{},
  uniforms:{wave,img:{value:buffer.texture},depthMap:{value:buffer.depthTexture},pixel:{value:new T.Vector2(1/w,1/h)},halfFov:{value:Math.tan(cam.fov*PI/360)}},
  vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 coord;
   uniform sampler2D img,depthMap;
   uniform vec2 pixel;
   uniform float halfFov;uniform vec4 wave;
   vec3 unproject(vec2 uv){
    float z=(345.*.055)/(345.-texture2D(depthMap,uv).x*(345.-.055));
    return vec3((uv*2.-1.)*halfFov*vec2(pixel.y/pixel.x,1.),-1.)*z;
   }
   void main(){
    vec2 fromCenter=coord-wave.xy;
    float aspect=pixel.y/pixel.x;
    float radius=length(vec2(fromCenter.x*aspect,fromCenter.y));
    float t=clamp(wave.z,0.,1.);
    float edge=radius-(.022+(.477+.19*wave.w)*pow(t,.659));
    float waveWidth=.024+t*.031;
    float band=exp(-abs(edge)/waveWidth)*(1.-smoothstep(.32,1.,t));
    band*=mix(.066,1.,smoothstep(11.,14.,-unproject(coord).z));
    vec2 uv=coord-fromCenter/max(.012,radius)*band*(.023+wave.w*.008)*cos(52.*edge);
    vec3 base=texture2D(img,uv).rgb;
    vec3 color=base;
    #ifdef CINEMA
    vec3 p=unproject(uv);
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec3 n=normalize(cross(dx,dy));
    float ao=0.;vec3 glow=vec3(0.);
    float scale=clamp(0.038*-p.z,.15,1.19);
    vec2 dir=vec2(.81,.58);
    mat2 rot=mat2(-.7373,.6755,-.6755,-.7373);
    float r=clamp(scale/(-p.z*2.*halfFov*pixel.y),4.,37.);
    if(p.z > -110.){
     for(int i=0;i<18;i++){
      dir=rot*dir;
      vec3 delta=unproject(uv+dir*pixel*r*(float(i)+1.)/18.)-p;
      float d=length(delta);
      ao+=max(0.,dot(n,delta)/(d+.0001)-.104)*(1.-smoothstep(.05,scale*1.75,d));
     }
    }
    color=base*max(.56,1.-ao*.074);
    color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,1.097);
    for(int j=0;j<8;j++){
     dir=rot*dir;glow+=max(vec3(0.),texture2D(img,coord+dir*pixel*(3.+float(j)*2.)).rgb-vec3(.786));
    }
    color+=glow*.038;
    #endif
    vec3 tint=mix(vec3(.135,.78,1.),vec3(1.,.588,.06),wave.w);
    float rim=exp(-abs(edge)*333.)*band;
    float echo=exp(-abs(edge+.061)*207.)*band;
    color+=tint*(.42*band+1.71*rim+.63*echo);
    color+=vec3(.98,.97,.79)*.688*exp(-radius*6.6)*max(0.,1.-6.*t);
    
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 mesh(pass,new T.PlaneGeometry(2,2),mat,0,0,-1,1,1,1,false);
 return ()=>{
  if(w!==renderer.domElement.width||h!==renderer.domElement.height){
   w=renderer.domElement.width;h=renderer.domElement.height;buffer.setSize(w,h);
   mat.uniforms.pixel.value.set(1/w,1/h)
  }
  const uv=contactPoint.clone().project(cam);
  wave.value.set(.5+.5*uv.x,.5+.5*uv.y,(elapsed-strikeAt)/(heavy?.91:.72),heavy?1:0);
  mat.uniforms.halfFov.value=Math.tan(cam.fov*PI/360)/cam.zoom;
  renderer.setRenderTarget(buffer);renderer.render(scene,cam);
  renderer.setRenderTarget(null);renderer.render(pass,uiCam)
 }
}
const postFX=capturePass();
function drawScene(){
 if(capture||elapsed-strikeAt<(heavy?.91:.72))postFX();
 else renderer.render(scene,cam)
}

function display(){
 renderer.autoClear=true;drawScene();
 if(!gui||rescue.visible&&film)return;
 const a=cam.aspect,s=Math.min(1.06,.557*Math.max(1,1.54/a)),h=s*a*208/920;
 card.position.set(-.947+s/2,.923-h/2,-1);card.scale.set(s/2,h/2,1);
 if(film){
  caption.material.opacity=1-smooth((elapsed-2.5)/.44);caption.visible=elapsed<2.95;
  card.visible=false
 }
 const aim=film?aimPoint.clone().project(cam):pointer;
 reticle.position.set(aim.x,aim.y,-1);reticle.scale.set(.022,.022*a,1);
 reticle.visible=!flight&&!rescue.visible&&!film&&Math.abs(pointer.x)<.985;
 renderer.autoClear=false;renderer.clearDepth();renderer.render(hud,uiCam);renderer.autoClear=true
}
const rescue=group(scene,5.72,.22,10.29),girlPivot=group(rescue),girl=model(orangeGirl,girlPivot,3.85);
rescue.rotation.y=.47;rescue.visible=false;
const crab=group(girlPivot,0,1.04,1.03);
box(crab,orange,0,0,0,1.14,.57,.54);
for(const j of [-1,1]){
 box(crab,0x34263a,j*.31,.045,.275,.09,.18,.025);
 box(crab,orange,j*.65,.04,0,.19,.23,.29);
 box(crab,0xff8a33,j*.77,.2,0,.18,.23,.29);
 for(let i=0;i<2;i++)box(crab,0xf75613,j*(.16+i*.25),-.36,0,.132,.25,.35)
}
for(const side of [-1,1]){
 const arm=group(girlPivot,side*.59,.95,.88);
 mesh(arm,ball,0xfff2df,0,0,0,.38,.34,.79).rotation.y=-side*.34;
 mesh(arm,ball,0xffddbd,-side*.076,-.065,.385,.28,.26,.27)
}
const placard=group(crab,.856,.123,.501);
box(crab,0xf06a27,.839,.123,.26,.153,.184,.516);
box(placard,0x8d461b,0,.88,0,.091,1.991,.085);
box(placard,0xcc8053,.013,.841,.044,.021,1.92,.012);
box(crab,0xe24918,.854,.122,.546,.175,.203,.064);
round(placard,0xd9481b,.49,2.04,0,2.52,1.19,.095,.045);
function notice(w,h,big){
 return texture(w,h,(c,w,h)=>{
  c.fillStyle='#fffdf4';c.fillRect(0,0,w,h);c.strokeStyle='#ee5525';c.lineWidth=w*.026;
  c.strokeRect(w*.026,w*.026,w*.948,h-w*.052);
  c.textAlign='center';const fs=big?.135:.196;
  text(c,'Your account',w*.5,h*(big?.341:.3),w*fs,'#bf3018',900,'center','Arial',w*.867);
  text(c,'is on hold',w*.5,h*(big?.678:.606),w*(fs+.016),'#db3914',900,'center','Arial',w*.864);
  if(!big){c.fillStyle='#f17a48';c.fillRect(w*.112,h*.81,w*.759,h*.024);c.fillRect(w*.112,h*.87,w*.416,h*.021)}
 })
}
decal(placard,notice(1024,478,true),.49,2.04,.052,2.458,1.147);
shade(rescue,0,.007,0,3.7,2.55);shade(rescue,0,.015,.19,1.12,.844);
const dust=texture(128,128,(c,w,h)=>{
 for(let i=0;i<190;i++){
  c.fillStyle=pick(['#72442470','#b6946a90','#fff1caab']);const x=rand(10,119);
  c.fillRect(x,rand(43,72)+x*.097,rand(1,7),rand(1,5))
 }
});
for(const side of [-1,1]){
 const smudge=decal(girlPivot,dust,side*.565,1.895,1.16,.43,.318);smudge.rotation.z=side*.25
}
for(let i=0;i<19;i++){
 const x=rand(-.89,.89);
 const speck=box(girlPivot,pick([0x966444,0xd4b28b,0x8c654a]),x,3.618-x*x*.38,.39,.058,.049,.064);
 speck.rotation.z=rand(0,TAU)
}
// A fallen seam and server glass mask the base of the reveal.
const sill=group(rescue,0,-.033,1.944);
box(sill,0xcab392,-.285,.052,0,3.17,.59,.58).rotation.set(-.24,.13,-.091);
box(sill,0x254c5a,-.29,.391,.014,2.73,.094,.42).rotation.set(-.24,.13,-.091);
box(sill,0xcddfe5,1.26,.051,.27,1.02,.46,.41).rotation.set(.396,.41,.24);
box(sill,0x6f888e,-1.42,.314,.11,.19,.75,.62).rotation.z=.41;
const teardrops=[];
const glassPearl=new T.MeshPhongMaterial({color:0x84dbfa,emissive:0x2d93d8,shininess:95,specular:0xffffff,transparent:true,opacity:.693,depthWrite:false});
const sparkle=new T.MeshBasicMaterial({color:0xffffff});
const face=girl.getObjectByName('Head');
face.updateWorldMatrix(true,false);
for(const side of [-1,1]){
 const wet=group(girlPivot,side*.439,1.934,1.227);
 wet.rotation.y=.29*side;wet.rotation.z=.093*side;
 const rim=mesh(wet,ball,glassPearl,side*.015,.01,0,.243,.043,.037,false);
 mesh(wet,ball,sparkle,side*.064,.031,.024,.087,.012,.016,false);
 const glint=mesh(wet,ball,sparkle,side*.081,.24,.023,.064,.064,.044,false);
 mesh(wet,ball,sparkle,-side*.087,.155,.028,.029,.032,.023,false);
 const bead=group(wet,side*.124,-.012,.018);
 mesh(bead,ball,glassPearl,0,0,0,.089,.128,.064,false);
 mesh(bead,ball,sparkle,-.012,.018,.031,.024,.033,.014,false);
 face.attach(wet);teardrops.push({side,wet,bead,rim,glint})
}
const lateMap=notice(384,292,false);
const endPages=Array.from({length:14},()=>{
 const a=decal(rescue,lateMap,0,0,0,.702,.542);
 a.material.depthWrite=true;
 return a
});
const cacheRack=group(rescue,-2.51,.596,.689);
cacheRack.rotation.z=.213;cacheRack.rotation.y=.457;
mesh(cacheRack,cube,rackMat,0,0,0,1.862,.959,.86);
const cabinet=group(rescue,3.24,1.03,-.116);
cabinet.rotation.set(-.15,-.541,-.286);
mesh(cabinet,cube,rackMat,0,0,0,1.053,2.134,1.024);
function conclusion(age){
 const beat=smooth((age-1.6)/.97);
 for(const {bead,side,rim,glint} of teardrops){
  const run=smooth((age-1.658-(side>0?1.535:0))/1.55);
  bead.position.y=-.011-.384*run;
  bead.position.z=.036-.063*run;
  bead.scale.setScalar((.388+beat*.912)*(1-.86*smooth((run-.834)/.166)));
  rim.scale.y=.042+.023*beat+.008*Math.sin(age*6.2);
  glint.scale.x=.068+.019*Math.sin(age*3.58)
 }
 for(const [i,p] of endPages.entries()){
  const u=(age*.178+20+i*.317)%1,side=i%2?1:-1;
  p.position.set(side*(2.12+(i%4)*.506)+.35*Math.sin(age*1.914+i),5.94-u*6.08,-1.71+(i%6)*.285);
  p.rotation.set(.49*Math.sin(age*2+i),.49*Math.cos(age*1.718+i),u*2.719+i);
  p.material.opacity=smooth(u*9.11)*smooth((1-u)*7.38)
 }
}

const bounceLight=new T.PointLight(0xffeed8,0,9);bounceLight.position.set(6.8,4.68,14.6);scene.add(bounceLight);
const step=1/60,grav=-22.5,active=[],supports=[],carColliders=[];
let world,sim=0,elapsed=0,acc=0,broken=0,shots=0,slow=false,reveal=Infinity,used=0,yaw=.604,zoom=1;
let cascade=false,roofHits=0,impactAt=-20,flight=null;
let strikeAt=-20,heavy=false,hold=0,freeze=0,combo=0,lastPercent=-1,shotTime=-20;
const contactPoint=V(),events=[];
function cue(name){
 if(capture)events.push({name,frame:Math.round(elapsed*60),time:+elapsed.toFixed(6)});
 else play(name)
}
function updateScore(pulse=false){
 if(film)return;
 const rate=Math.round(100*broken/parts.length);
 if(rate!==lastPercent){$('#percent').textContent='塌毁 '+rate+'%';lastPercent=rate}
 const chain=$('#chain');
 chain.hidden=!combo||elapsed-strikeAt>=3.1;
 if(pulse){
  chain.textContent='连轰 ×'+combo;
  $('#damage').animate([{transform:'scale(.87)'},{transform:'scale(1.23)'},{transform:'scale(1)'}],{duration:348,easing:'ease-out'})
 }
}
function solid(x,y,z,w,h,d){
 return world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z).setFriction(.91))
}
function* resetWorld(){
 world?.free();world=new R.World({x:0,y:grav,z:0});world.timestep=step;world.numSolverIterations=2;lastSolve=0;
 solid(0,-.52,0,194,1,194);solid(-14,.085,-14,56.4,.205,49.2);
 active.length=0;supports.length=0;carColliders.length=0;
 for(const car of cars){
  car.tilt=car.speed=0;car.model.rotation.x=car.model.position.y=0;
  const carBody=world.createRigidBody((car.moving?R.RigidBodyDesc.kinematicPositionBased():R.RigidBodyDesc.fixed()).setTranslation(car.x,0,car.z).setRotation(car.root.quaternion));
  world.createCollider(R.ColliderDesc.cuboid(2.35,.45,.99).setTranslation(0,.49,0),carBody);
  const roof=world.createCollider(R.ColliderDesc.cuboid(1.47,.35,.85).setTranslation(-.12,1.24,0).setRestitution(.37),carBody);
  carColliders.push({roof,car,carBody})
 }
 let built=0;
 for(const p of parts){
  const {home:v,dims:d}=p;
  p.free=false;p.release=Infinity;p.last=null;
  p.rb=world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(v.x,v.y,v.z).setLinearDamping(.168).setAngularDamping(.79));
  const scale=p.kind==='pillar'?.478:.486;
  // Trim collides with stone, vehicles and the road without jamming other thin trim.
  const trim=['glass','mullion','lamp','screen','beam','paper'].includes(p.kind);
  world.createCollider(R.ColliderDesc.cuboid(d.x*scale,d.y*scale,d.z*scale).setFriction(.76).setRestitution(p.kind==='glass'?.402:.153).setCollisionGroups(trim?0x20001:0x10003),p.rb);
  if(p.post)supports.push(p);
  place(p,p.home,identity);
  built++;
  if(built%128===0||built===parts.length)yield built
 }
 world.step()
}
function release(p,when,kick){
 if(p.free||p.release<=when)return;
 p.release=when;p.kick=kick
}
function free(p){
 p.free=true;broken++;
 const rb=p.rb;rb.setBodyType(R.RigidBodyType.Dynamic,true);rb.setLinvel(p.kick,true);
 const m=p.kind==='sign'?.87:p.kind==='glass'?5.68:p.post?1.49:3.2;
 rb.setAngvel(V(rand(-m,m),rand(-m,m),rand(-m,m)),true);active.push(p)
}
// A game grid transfers the loss of a support to the bays above it.
function damage(hit,gold){
 const radius=gold?10.8:5.61;
 for(const p of parts){
  if(p.free)continue;
  const delta=p.home.clone().sub(hit),dist=delta.length(),pane=p.kind==='glass',glint=p.kind==='lamp';
  const dx=Math.max(0,Math.abs(delta.x)-p.dims.x*.48),dy=Math.max(0,Math.abs(delta.y)-p.dims.y*.48),dz=Math.max(0,Math.abs(delta.z)-p.dims.z*.48);
  const edge=Math.hypot(dx,dy,dz);
  if(edge>radius+(pane?2.62:0))continue;
  const dir=delta.normalize();
  const velocity=dir.multiplyScalar((pane||glint?1.52:1)*rand(1.37,2.89)*Math.max(.72,radius+.91-dist));
  velocity.x+=rand(-2,2)+(pane?1.78:0);velocity.z+=rand(1.62,5.9);velocity.y+=gold?rand(5.2,13.3):rand(.2,5.1);
  if(p.kind==='sign')velocity.multiplyScalar(.51);
  release(p,sim+edge*.014,velocity)
 }
 const loss=Array(7).fill(0),damaged=supports.filter(p=>p.release<Infinity);
 for(const p of damaged)loss[p.f]++;
 const failed=loss.findIndex(count=>count>=10);
 for(const p of parts){
  if(p.free||p.release<Infinity)continue;
  const below=damaged.find(q=>q.f<=p.f&&Math.abs(q.home.x-p.home.x)<2&&Math.abs(q.home.z-p.home.z)<2);
  if(below){
   const wait=.12+(p.f-below.f)*.116+rand(0,.15);
   release(p,sim+wait,V(rand(-1.7,2.3),rand(-1.8,-.3),rand(.47,3.76)))
  }
  if(failed>=0&&p.f>=failed){
   const delay=.24+Math.abs(p.home.x-hit.x)*.021+Math.abs(p.home.z-hit.z)*.018+(p.f-failed)*.096+rand(0,.15);
   release(p,sim+delay,V(rand(-1.43,3.22),rand(-2.7,-.62),rand(-.91,2.89)))
  }
 }
 if(failed===0&&!cascade){play("collapse",.61);cascade=true;reveal=sim+(film?8.011:4.53)}
 for(const p of active){
  const v=V().copy(p.rb.translation()).sub(hit),d=v.length();
  if(d<radius){v.normalize().multiplyScalar((radius-d)*1.92);v.y+=gold?13:3;p.rb.setLinvel(v,true)}
 }
}
let lastSolve=0;
function advance(){
 sim+=step;
 for(const p of parts)if(!p.free&&p.release<=sim)free(p);
 updateCars(sim,step);
 for(const {car,carBody} of carColliders)if(car.moving)carBody.setNextKinematicTranslation(car.root.position);
 // The dense rubble pile is solved at 30 Hz in play and interpolated for every display frame.
 const interval=!film&&broken>1000?2*step:step;
 if(broken&&sim-lastSolve>=interval-1e-7){
  lastSolve=sim;world.timestep=interval;
  if(capture||interval>step)for(const p of active)p.last=[p.rb.translation(),p.rb.rotation()];
  world.step();
  for(const {car,roof} of carColliders){
   world.contactPairsWith(roof,other=>{
    const rb=other.parent();if(!rb)return;
    const velocity=rb.linvel();
    if(velocity.y<-1.37&&sim-(car.hitAt??-2)>.12){
     roofHits++;car.hitAt=sim;car.speed+=Math.sign(rb.translation().x-car.root.position.x)*clamp(-velocity.y*.28,.39,1.72)
    }
   })
  }
 }
 if(chips.bodies.len()>reserve.length)chips.step();
 shoot()
}
function sync(){
 for(const p of active){
  if(!capture&&p.rb.isSleeping())continue;
  if(p.last){
   const u=clamp((sim+acc-lastSolve)/world.timestep);
   const v=V().copy(p.last[0]).lerp(p.rb.translation(),u);
   const q=new T.Quaternion().copy(p.last[1]).slerp(new T.Quaternion().copy(p.rb.rotation()),u);
   place(p,v,q)
  }else place(p,p.rb.translation(),p.rb.rotation())
 }
}
const paperMap=notice(512,393,false);
const papers=[0,1].map(()=>new T.MeshBasicMaterial({side:T.DoubleSide,map:paperMap}));
const chipGeo=new T.OctahedronGeometry(1);
const debris=[...papers.map(mat=>new T.InstancedMesh(new T.PlaneGeometry(1,.765),mat,180)),new T.InstancedMesh(chipGeo,new T.MeshPhongMaterial({shininess:75,specular:0xffffff,flatShading:true}),2300)];
for(const m of debris){m.count=0;m.frustumCulled=false;scene.add(m)}
const flecks=[],waves=[];
let chips;
const reserve=[];
function newChips(){
 chips?.free();chips=new R.World({x:0,y:grav,z:0});chips.timestep=step;
 chips.numSolverIterations=1;
 reserve.length=0;
 for(let i=0;i<1150;i++){
  const rb=chips.createRigidBody(R.RigidBodyDesc.dynamic().setLinearDamping(.84).setSleeping(true));
  const shape=R.ColliderDesc.ball(.1).setRestitution(.63).setCollisionGroups(0x20001);
  chips.createCollider(shape,rb);
  reserve.push(rb)
 }
 chips.createCollider(R.ColliderDesc.cuboid(90,.48,90).setTranslation(0,-.48,0).setCollisionGroups(0x10002))
}
for(let i=0;i<4;i++){
 const ring=mesh(scene,new T.RingGeometry(.965,1,72),new T.MeshBasicMaterial({color:white,transparent:true,depthWrite:false,side:T.DoubleSide}),0,0,0,1,1,1,false);
 ring.visible=false;waves.push(ring)
}
function burst(hit,gold){
 for(let i=0;i<2;i++){
  const w=waves.find(x=>!x.visible)||waves[i];
  w.visible=true;w.position.copy(hit);w.rotation.set(i?1.22:-.21,.39,0);if(gold){w.position.x+=1.17;w.position.z+=2.25}
  w.material.color.set(i?(gold?lemon:cyan):white);w.birth=sim-i*.048
 }
 for(let i=0;i<1250;i++){
  const page=i<100,k=page?i%2:2;
  const n=V(rand(-1,1),rand(-.65,1),rand(-.65,1)).normalize();
  const pos=hit.clone().addScaledVector(n,rand(.2,2.9));
  const vel=n.multiplyScalar(page?rand(6,19):rand(10,31));vel.y+=gold?9:4.7;
  const s=page?rand(.67,1.38):rand(.054,.42);
  if(page){vel.z+=rand(4,14);vel.x+=rand(-1.5,5.6)}
  let rb;
  const roll=rand(0,TAU);
  if(!page){
   rb=reserve.pop();
   if(!rb){
    rb=chips.createRigidBody(R.RigidBodyDesc.dynamic().setLinearDamping(.84));
    chips.createCollider(R.ColliderDesc.ball(s*.59).setRestitution(.63).setCollisionGroups(0x20001),rb)
   }else rb.collider(0).setRadius(s*.59);
   rb.setTranslation(pos,true);rb.setLinvel(vel,true);rb.setAngvel(V(7+roll,-9,3+roll),true)
  }
  flecks.push({k,pos,vel,s,rb,born:sim,roll,shade:pick(gold?[lemon,0xff8a13,white,0x74eaff]:[0xa8f6ff,0x64b6ff,white,0xc4ffff,0xe0fbff,0x60daff])})
 }
}
function particles(){
 for(const w of waves)if(w.visible){let t=(sim+acc-w.birth)/.42;w.scale.setScalar(.75+13.2*clamp(t)**.67);w.material.opacity=t<0?0:.94*(1-clamp(t));if(t>=1)w.visible=false}
 for(const m of debris)m.count=0;
 for(let i=flecks.length-1;i>=0;i--){
  const f=flecks[i],t=sim+acc-f.born,page=f.k<2,m=debris[f.k],end=page?4.97:2.32;
  const drag=1.38,dist=(1-Math.exp(-drag*t))/drag;
  if(page){dummy.position.copy(f.pos).addScaledVector(f.vel,dist);dummy.position.y-=3.6*(t-dist)}
  else {dummy.position.copy(f.rb.translation());if(capture)dummy.position.addScaledVector(f.rb.linvel(),acc)}
  if(t>end||(page&&dummy.position.y<.04)||(sim>reveal-.16&&dummy.position.z>6&&Math.abs(dummy.position.x-6.35)<3.8)){if(f.rb){f.rb.sleep();reserve.push(f.rb)}flecks[i]=flecks[flecks.length-1];flecks.pop();continue}
  if(m.count>=m.instanceMatrix.count)continue;
  let s=f.s*smooth((end-t)*2),r=f.roll;
  if(page){dummy.rotation.set(Math.sin(t*5+r)*.65-.14,Math.cos(t*4+r)*.84+.52,Math.sin(r+t*2)*.65);dummy.scale.setScalar(s);dummy.position.x+=Math.sin(t*5+r)*t*.32}
  else{dummy.quaternion.copy(f.rb.rotation());dummy.scale.set(s*.5,s*1.26,s*.287);m.setColorAt(m.count,paint(f.shade).color)}
  dummy.updateMatrix();m.setMatrixAt(m.count++,dummy.matrix)
 }
 for(const m of debris){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
}
const nearPages=Array.from({length:8},()=>mesh(scene,new T.PlaneGeometry(1,.77),papers[0],0,0,0,1,1,1,false));
function heroPages(){
 const age=sim+acc-impactAt;
 nearPages.forEach((sheet,i)=>{
  const t=i===1||i===6?(elapsed-strikeAt-.063-(i===6?.053:0))/.543:(age-.045-i*.056)/1.33;
  const edge=(i%2?1:-1),rise=smooth(t*1.03);
  sheet.visible=t>0&&t<1;
  if(!sheet.visible)return;
  const pos=aimPoint.clone().lerp(cam.position,rise*.91);
  const drift=Math.sin(PI*t);
  pos.x+=edge*(3.17+i*.72)*drift+edge*3.85*t;
  pos.y+=(i%3?1:-.56)*(2+i*.58)*drift-2.1*t;
  pos.z-=edge*2*t;
  sheet.position.copy(pos);sheet.quaternion.copy(cam.quaternion);
  sheet.rotateZ(edge*(.44*Math.sin(6*t+i)));sheet.rotateY(Math.sin(7*t+i)*.49);
  sheet.scale.set(1,.77,1).multiplyScalar((i===1||i===4?3.76:2.18)*smooth(t*4)*smooth((1-t)*4))
 })
}
const trail=new T.InstancedMesh(ball,new T.MeshBasicMaterial({color:0xc4f6ff,transparent:true,opacity:.57,depthWrite:false}),26);trail.count=0;trail.frustumCulled=false;scene.add(trail);
const splash=glow(scene,0,0,0,7,0xfff4bf);
function launch(hit,gold){
 if(flight||rescue.visible)return;
 const delay=gold?0:.10+(film?step:0);
 aimPoint.copy(hit);
 if(gold)toss=sim;else{cartShot=sim+delay;cue('latch')}
 flight={hit,gold,start:null,born:sim+delay,duration:gold?1.093:.577};
 trail.material.color.set(gold?0xffcf17:0x86eaff);
 $('#help').hidden=true
}
function trajectory(f,t){
 const p=f.start.clone().lerp(f.hit,t);p.y+=Math.sin(t*PI)*(f.gold?6.27:2.05);return p
}
function shoot(){
 if(!flight||sim+1e-7<flight.born)return;
 const f=flight;
 if(!f.start){
  f.start=(f.gold?boardHeld:cart.meal).getWorldPosition(V());shotTime=elapsed;cue(f.gold?'toss':'china')
 }
 const t=clamp((sim-f.born)/f.duration),obj=f.gold?banana:bowl;
 obj.visible=true;obj.position.copy(trajectory(f,t));
 const size=mix(f.gold?.872:.563,f.gold?2.018:1.82,smooth(t*1.84));
 obj.scale.setScalar(size);
 obj.rotation.set(.19+.31*Math.sin(t*TAU),f.gold?.59:.46+t*1.1,(f.gold?-1:1)*(.14+t*(f.gold?4.79:.79)));
 trail.count=26;
 for(let i=0;i<26;i++){
  const u=clamp(t-i*.012);
  dummy.position.copy(trajectory(f,u));dummy.scale.setScalar((26-i)*.031*smooth(u*4));dummy.updateMatrix();trail.setMatrixAt(i,dummy.matrix)
 }
 trail.instanceMatrix.needsUpdate=true;
 if(t>=1){
  flight=null;obj.visible=false;trail.count=0;
  impactAt=sim;shots++;heavy=f.gold;hold=film?(heavy?5:4):3;freeze=hold-1;
  combo=elapsed-strikeAt<3.1?combo+1:1;strikeAt=elapsed;
  contactPoint.copy(f.hit);contact(f.hit,heavy);updateScore(true);
  cue(heavy?'banana':'glass');play('alarm',heavy?.391:.47);play('paper',.29,.91);
  if(heavy)play('spark',.26);
  splash.position.copy(f.hit);splash.scale.setScalar(f.gold?16:10);splash.material.color.set(f.gold?0xffb72d:0xf4faff);if(f.gold){reboundAt=sim;splash.position.z+=2.83;splash.position.x+=1.118}burst(f.hit,f.gold);damage(f.hit,f.gold)
 }
}
function poseActors(){
 const landing=elapsed-strikeAt,up=(sim+acc-reboundAt)/.80;
 rebound.visible=up>=0&&up<1&&!flight;
 if(rebound.visible){
  rebound.position.copy(aimPoint).add(V(-up*12.59,22.5*up-3.34*up*up,16.3*up));
  rebound.rotation.set(.16,.52,-.52+.45*Math.sin(up*6.48));
  rebound.scale.setScalar(2.284*(1-smooth((up-.66)/.34)))
 }
 const fishLevel=film?Number(elapsed<1.93):Number(used===0);
 const catLevel=film?Number(elapsed>=6.94&&elapsed<10.64):Number(used===1);
 const fade=1-smooth((sim-reveal+.98)/.77);
 showPlayers(sim+acc,fishLevel*fade,catLevel*fade);
 cart.load.visible=sim+acc<cartShot-.00001||sim-cartShot>1.23;
 boardHeld.visible=sim-toss>1.79;
 splash.visible=landing<.19;splash.material.opacity=.91*smooth(1-landing/.19);
 bounceLight.intensity=13.6*smooth((sim-reveal+.89)/.91);
 if(sim<reveal-.98)return;
 if(!rescue.visible){
  // Clear just the dolly path, not a circle around the whole rubble pile.
  for(const p of active){
   const v=p.rb.translation(),dx=v.x-rescue.position.x,dz=v.z-rescue.position.z;
   const offset=dx-.52*dz-.73,r=.543*p.dims.length();
   if(dz> -1.38-r&&dz<8+r&&Math.abs(offset)<2.89+r&&v.y>.19){
    p.last=null;
    p.rb.setTranslation(V(v.x+Math.sign(offset)*(2.95+r-Math.abs(offset)),v.y,v.z),true)
   }
  }
  world.createCollider(R.ColliderDesc.cuboid(2.66,2.63,4.85).setTranslation(8.14,2.65,13.21).setRotation(new T.Quaternion().setFromAxisAngle(V(0,1,0),.47)));
  rescue.visible=true
 }
 const age=sim-reveal;
 if(age>-.083&&!rescue.userData.chimed){rescue.userData.chimed=true;cue('oops')}
 if(age>.554&&!rescue.userData.signed){rescue.userData.signed=true;cue('sign');play('pout',.81)}
 girlPivot.position.y=-.019-4.15*(1-smooth((age+.12)/.816));
 girlPivot.rotation.y=-.035+.057*Math.sin(age*2.4);
 face.rotation.z=.072*Math.sin(age*2.71)-.09*smooth((age-2.6)/.79);conclusion(age);
 const lifted=age-.554;
 placard.rotation.z=-.489+.329*smooth((age-.351)/.203)+.034*Math.sin(age*5.4);
 if(lifted>0)placard.rotation.z+=Math.sin(lifted*34)*Math.exp(-lifted*8)*.099;
 placard.position.y=.121;
 crab.rotation.z=.036*Math.sin(6*age)
}
function camera(){
 let dist=40.26*zoom,y=2.48,look=V(0,11.13,0),angle=yaw;
 if(film){
  const rise=smooth((elapsed-.63)/1.09),close=smooth((elapsed-1.03)/2.52);
  angle=.604+.041*rise+.064*close;
  dist=40.26-4.3*rise-6.86*close;y=2.48+3.67*rise+2.9*close;
  look.set(1.64*close,11.13-1.55*close,3.82*close);
  if(elapsed>=4.55&&elapsed<6.94){
   const u=smooth((elapsed-4.55)/2.39);
   dist=24.2+3.37*u;angle=.091+.281*u;y=2.26+3.3*u;
   look.set(1.821,7.91-1.57*u,5.51)
  }
  if(elapsed>=6.94&&elapsed<10.64){
   const u=smooth((elapsed-6.94)/2.4),follow=smooth((elapsed-9.03)/1.61);
   dist=41.16-.83*u-1.41*follow;angle=.612+.019*u-.046*follow;y=2.34+.17*follow;
   look.set(.691,9.34-.621*u-.55*follow,1.06)
  }
  if(elapsed>=10.64&&elapsed<13.47){
   const u=smooth((elapsed-10.64)/2.83);
   dist=34.46-4.17*u;angle=.645+.188*u;y=3.56+3.71*u;
   look.set(1.07,7.488+1.92*u,2.031)
  }
  if(elapsed>=13.47&&elapsed<15.98){
   const u=smooth((elapsed-13.47)/2.51);
   dist=29.73+2.66*u;angle=.935-.551*u;y=32.4-9.3*u;
   look.set(1.94,8.9-5.17*u,1.33+3.08*u)
  }
  if(elapsed>=15.98){
   const u=smooth((elapsed-15.98)/1.42);
   dist=34-2.9*u;angle=.612+.114*u;y=4.13-.66*u;
   look.set(1.87,4.9-.62*u,3.41)
  }
 }
 cam.position.set(Math.sin(angle)*dist,y,Math.cos(angle)*dist);
 const u=smooth((sim+acc-reveal+1.39)/1.586);
 if(u>0){
  const age=sim-reveal,linger=smooth((age-1.12)/3.02);
  const d=5.866-.671*smooth(age/2.63)-.221*linger,a=.477+.068*smooth(age/2.57)-.09*linger;
  const close=V(6.22+d*Math.sin(a),2.68-.18*linger,10.36+d*Math.cos(a));
  cam.position.lerp(close,u);cam.position.y+=6.23*Math.sin(PI*u);
  look.lerp(V(6.551,1.873+.461*smooth((age+.04)/.861),10.24),u)
 }
 const t=elapsed-strikeAt,a=elapsed-shotTime,dir=heavy?-1:1;
 const slam=Math.exp(-t*6.19)*(heavy?1.31:.93),fine=Math.exp(-t*5.24);
 const launchKick=Math.exp(-a*15);
 const boom=cascade&&t>1.214&&t<3.9?Math.sin((t-1.214)*PI/2.686):0;
 const x=dir*slam*(.63*Math.cos(t*38)+.21*Math.sin(t*149))+.066*launchKick*Math.sin(83*a)+boom*.135*Math.sin(26*t);
 const lift=slam*(.404*Math.sin(42*t+.52)+.115*Math.sin(169*t))+.097*launchKick*Math.cos(77*a)+boom*.109*Math.sin(35*t);
 look.x+=x;look.y+=lift;
 cam.lookAt(look);cam.rotateZ(.0095*dir*fine*Math.sin(138*t)+.003*boom*Math.sin(39*t));
 cam.zoom=1+slam*(.092+.043*Math.cos(t*23))+.018*launchKick;
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function* rebuild(){
 silence();events.length=0;rescue.userData.chimed=rescue.userData.signed=false;
 flight=null;bowl.visible=banana.visible=rescue.visible=false;trail.count=0;
 reveal=Infinity;sim=elapsed=acc=shots=broken=roofHits=0;reboundAt=toss=cartShot=impactAt=shotTime=strikeAt=-20;cascade=heavy=false;combo=hold=freeze=0;lastPercent=-1;
 flecks.length=0;waves.forEach(w=>w.visible=false);
 for(const c of cars)c.hitAt=-3;
 yaw=.604;zoom=1;resetSeed();newChips();yield* resetWorld();updateCars(0,0);
 aimPoint.copy(focus);pointer.set(0,0);
 $('#help').textContent='点击总部发射 · 拖动转向 · 滚轮缩放';$('#help').hidden=false
}
// In-game resets remain atomic, so a frame never sees a half-built world.
function reset(){for(const _ of rebuild()){}}
let shadowTime=-1;
function frame(dt){
 elapsed+=dt;
 if(film){
  if(!shots&&!flight&&elapsed>=.50-1e-7)launch(focus.clone(),false);
  if(shots===1&&!flight&&elapsed>=8.40-1e-6)launch(V(6.1,5.34,7.47),true)
 }
 const age=elapsed-strikeAt;
 const stopped=Math.max(0,hold-1)*step;
 const run=film?Math.max(0,Math.min(dt,age-stopped)):freeze?0:dt;
 if(freeze>0)freeze--;
 let speed=slow&&!film?.231:1;
 if(film&&shots===1&&elapsed<4.31)speed=.294;
 if(heavy&&age<stopped+.75+1e-7)speed=Math.min(speed,.45);
 acc+=run*speed;
 while(acc+1e-8>=step){
  advance();acc-=step;
  if(elapsed===strikeAt){acc=0;break}
 }
 if(dt>0)soundtrack(elapsed,sim-reveal,heavy&&elapsed-strikeAt<.75);
 camera();poseActors();animateHQ(sim);if(active.length)sync();
 const shock=elapsed-strikeAt;
 impactFrame(shock,active);streetImpact(shock,contactPoint,heavy);updateScore();
 particles();heroPages();reflection(elapsed,capture);
 renderer.shadowMap.autoUpdate=capture||!broken||broken<1000||Math.floor(elapsed*30)!==shadowTime;
 shadowTime=Math.floor(elapsed*30);display()
}
function stats(){
 return {...soundState(),combo,hold,motion:+(sim+acc).toFixed(7),shock:+(elapsed-strikeAt).toFixed(4),time:+elapsed.toFixed(3),sim:+sim.toFixed(3),broken,total:parts.length,crystals:chips.bodies.len()-reserve.length,papers:debris[0].count+debris[1].count,shots,shown:rescue.visible,roofHits,cascade,gui,slow,used}
}
function select(i){used=i;$('#bowl').setAttribute('aria-pressed',i===0);$('#banana').setAttribute('aria-pressed',i===1)}
$('#bowl').onclick=()=>select(0);$('#banana').onclick=()=>select(1);
$('#reset').onclick=reset;$('#slow').onclick=()=>$('#slow').setAttribute('aria-pressed',slow=!slow);
$('#hide').onclick=()=>{gui=!gui;$('main').hidden=!gui||film};
window.onkeydown=e=>{
 if(!window.b78)return;
 const command={Digit1:'#bowl',Digit2:'#banana',KeyS:'#slow',KeyR:'#reset',KeyH:'#hide'}[e.code];
 if(!e.repeat&&command)$(command).click()
};
let down;
const view=renderer.domElement;
if(!film){
 const aim=e=>pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);
 view.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,start:yaw};view.setPointerCapture(e.pointerId)};
 view.onpointermove=e=>{aim(e);if(down)yaw=clamp(down.start+(down.x-e.clientX)*.0038,.18,.975)};
 view.onpointercancel=()=>down=null;
 view.onpointerup=e=>{
  if(!down)return;
  const click=Math.hypot(e.clientX-down.x,e.clientY-down.y)<6;
  down=null;if(!click||flight||rescue.visible)return;
  aim(e);
  const ray=new T.Raycaster();ray.setFromCamera(pointer,cam);
  for(const list of batches.values())list[0].batch.boundingSphere=null;
  // Passing rubble should not steal a click aimed at an intact bay.
  const hits=ray.intersectObjects(targets,true);
  const hit=hits.find(h=>!(h.object.userData.part||h.object.userData.chunks[h.instanceId]).free)??hits[0];
  if(!hit){$('#help').textContent='点击总部立面、窗户或招牌';$('#help').hidden=false;return}
  launch(hit.point,!!used)
 };
 view.onwheel=e=>{zoom=clamp(zoom+e.deltaY*.00062,.68,1.09)}
}
for(const built of rebuild()){
 Trial.step(70+17*built/parts.length,'3/4 正在搭建晴空大楼…',built+' / '+parts.length+' 块');
 await Trial.paint()
}
Trial.step(88,'4/4 正在编译街区光影…');
await Trial.paint();
bowl.visible=banana.visible=rescue.visible=true;showPlayers(0,1,1);
for(const w of waves)w.visible=true;
debris[2].setColorAt(0,new T.Color(white));
await renderer.compileAsync(scene,cam);
const maps=new Set();
scene.traverse(node=>{if(node.material?.map)maps.add(node.material.map)});
let uploaded=0;
for(const map of maps){
 renderer.initTexture(map);uploaded++;
 if(uploaded%6===0||uploaded===maps.size){
  Trial.step(90+5*uploaded/maps.size,'4/4 正在铺设街景贴图…',uploaded+' / '+maps.size);
  await Trial.paint()
 }
}
if(!film){
 camera();catPivot.visible=true;cart.station.visible=true;
 for(const m of debris)m.count=1;
 contact(focus,false);impactFrame(.091,[]);streetImpact(.71,focus,false);
 Trial.step(96,'4/4 正在预热街景和特效…');
 await Trial.paint();
 rebound.visible=true;renderer.render(scene,cam);
 await Trial.paint();
 postFX();
 rebound.visible=false;for(const m of debris)m.count=0;
}
bowl.visible=banana.visible=rescue.visible=false;
for(const w of waves)w.visible=false;
Trial.step(99,'4/4 正在绘制第一帧…');
await Trial.paint();
frame(0);
Trial.signal.throwIfAborted();
await Trial.ready();
$('main').hidden=film;
window.b78={frame,stats,reset,parts,cam,renderer,scene,cart,display,events};
if(capture){
 console.assert(parts.length>1000&&parts.every(p=>p.rb.isFixed()),'HQ must start intact');
}else{
 let now=performance.now();
 renderer.setAnimationLoop(t=>{const dt=Math.min(.06,Math.max(0,(t-now)*.001));now=t;if(!document.hidden)frame(dt);if(film&&elapsed>24)reset()})
}

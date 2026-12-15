import {star} from './impact.js';
import {T,V,scene,cam,PI,TAU,clamp,smooth,group,mesh,ball,pole,round,texture,decal,shade,text,glow,white,mergeGeometries} from './core.js';
// All distances here are in the miniature street's scene units.
const gold=new T.MeshStandardMaterial({color:0xffbb48,roughness:.31,metalness:.39,emissive:0x66300a,emissiveIntensity:.22});
const ink=new T.MeshPhongMaterial({color:0x134888,specular:0x9ecfff,shininess:38});
const deep=0x10284e,enamel=0xf2faff,rubber=0x162538;
function ring(parent,r,b,mat,x,y,z,horizontal=false){
 const t=mesh(parent,new T.TorusGeometry(r,b,9,54),mat,x,y,z);
 if(horizontal)t.rotation.x=PI/2;
 return t
}
function emblem(){
 return texture(384,384,(c,w,h)=>{
  c.translate(w/2,h/2);c.fillStyle='#102f69';c.beginPath();c.arc(0,0,188,0,TAU);c.fill();
  c.strokeStyle='#ffd476';c.lineWidth=10;c.stroke();c.lineWidth=3;c.beginPath();c.arc(0,0,167,0,TAU);c.stroke();
  c.fillStyle='#f4fdff';
  for(let k=0;k<2;k++){
   c.beginPath();c.moveTo(0,101);c.bezierCurveTo(-4,-50,-93,-4,-132,-93);
   c.bezierCurveTo(-70,-115,-32,-66,0,-50);c.closePath();c.fill();c.scale(-1,1)
  }
  for(let i=0;i<3;i++){c.beginPath();c.arc(47+i*27,41-i%2*24,7+i*2,0,TAU);c.fill()}
  c.strokeStyle='#7fd8ff';c.lineWidth=11;c.beginPath();c.moveTo(-92,84);c.bezierCurveTo(-18,137,13,69,99,86);c.stroke()
 })
}
function ware(){
 return texture(2048,768,(c,w,h)=>{
  c.fillStyle='#fbfbf9';c.fillRect(0,0,w,h);
  for(let j=0;j<4;j++){
   c.strokeStyle=['#2085be','#185297','#11336a','#103068'][j];
   for(let i=-1;i<=12;i++){
    for(let r=15;r<151;r+=17){
     c.lineWidth=r>115?9:6;c.beginPath();c.arc((i+(j%2)*.5)*w/10,570+83*j,r,PI,2*PI);c.stroke()
    }
   }
  }
  for(let i=0;i<12;i++){
   c.save();c.translate((i+.5)*w/12,239);c.fillStyle=i%2?'#174b96':'#0f326f';
   for(let j=0;j<5;j++){c.rotate(TAU/5);c.beginPath();c.ellipse(0,42,15,29,0,0,TAU);c.fill()}
   c.fillStyle='#efab48';c.beginPath();c.arc(0,0,13,0,TAU);c.fill();c.restore()
  }
  for(const [y,b] of [[15,27],[53,7],[75,5],[340,5],[362,18],[720,11],[745,18]]){
   c.fillStyle='#113f8b';c.fillRect(0,y,w,b)
  }
  c.fillStyle='#134e98';for(let i=0;i<=32;i++){c.beginPath();c.arc(i*64,100,29,0,PI);c.fill()}
 })
}
// Batch fixed decorations while keeping the moving parts independent.
function bake(g){
 const sets=new Map();
 g.updateMatrixWorld(true);
 const inv=g.matrixWorld.clone().invert();
 g.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return;
  if(!sets.has(o.material))sets.set(o.material,[]);
  sets.get(o.material).push(o)
 });
 for(const [mat,items] of sets){
  if(items.length<2)continue;
  const geo=mergeGeometries(items.map(o=>{
   const copy=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
   copy.applyMatrix4(inv.clone().multiply(o.matrixWorld));o.removeFromParent();return copy
  }));
  mesh(g,geo,mat,0,0,0)
 }
}
function wheel(p,x,y,z){
 const g=group(p,x,y,z),side=z>0?1:-1;
 ring(g,.528,.113,rubber,0,0,0);
 ring(g,.462,.057,gold,0,0,0);
 ring(g,.431,.042,ink,0,0,.039*side);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  mesh(g,pole,ink,Math.cos(a)*.285,Math.sin(a)*.285,0,.094,.369,.096).rotation.z=a-PI/2;
  mesh(g,ball,gold,Math.cos(a)*.391,Math.sin(a)*.391,.05*side,.071,.068,.061)
 }
 mesh(g,pole,gold,0,0,0,.363,.276,.363).rotation.x=PI/2;
 mesh(g,ball,ink,0,0,.141*side,.259,.255,.119);
 mesh(g,ball,enamel,0,0,.183*side,.141,.141,.06);
}
function steamMap(){
 return texture(128,320,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffffff00');g.addColorStop(.43,'#ffffff94');g.addColorStop(.82,'#fffbeaaf');g.addColorStop(1,'#ffffff00');
  c.strokeStyle=g;c.lineCap='round';c.filter='blur(7px)';c.lineWidth=17;c.beginPath();c.moveTo(62,h);c.bezierCurveTo(160,186,0,171,69,6);c.stroke()
 })
}
export function riceCart(fish,bowl,angerMap){
 const angle=.604,station=group(scene,Math.sin(angle)*31.48,.022,Math.cos(angle)*31.48);
 station.rotation.y=angle;
 const actor=group(station,5.18,0,.08);actor.rotation.y=-.91;
 actor.add(fish.scene);
 const root=fish.scene,hand=root.getObjectByName('ChibiMesh'),head=root.getObjectByName('Head'),arm=root.getObjectByName('RightArm');
 const headBind=head.quaternion.clone(),armBind=arm.quaternion.clone();
 root.scale.multiplyScalar(3.68/1.91);root.position.y=.003;
 root.traverse(m=>{if(m.isMesh){m.material.emissiveIntensity=.245;m.castShadow=m.receiveShadow=true}});
 shade(station,5.2,.014,.11,3.2,2.25);shade(station,5.179,.025,.054,1.14,.843);
 const mark=decal(station,angerMap,6.07,3.33,.37,.644,.644);
 const base=group(station,2.41,0,.04);
 base.rotation.y=-.485;
 const staticParts=group(base);
 for(const k of [-1,1]){
  wheel(staticParts,0,.644,k*.768);
  mesh(staticParts,pole,gold,0,.829,k*.548,.273,.854,.277).rotation.z=-.27;
  round(staticParts,ink,0,.731,k*.566,1.64,.273,.2,.08)
 }
 round(staticParts,deep,.11,.572,0,1.65,.333,1.28,.105);
 round(staticParts,gold,.06,.779,0,1.44,.09,1.13,.044);
 const back=group(staticParts,.95,.319,0);
 mesh(back,pole,gold,0,.194,0,.112,.6,.112);
 ring(back,.234,.082,rubber,0,0,0);
 mesh(back,pole,ink,0,0,0,.327,.213,.327).rotation.x=PI/2;
 ring(back,.126,.039,gold,0,0,.087);
 shade(base,.1,.012,.026,3.56,2.98);
 const rocker=group(base,0,1.351,0);
 rocker.rotation.z=1.11;
 const shell=group(rocker);
 const ceramic=new T.MeshStandardMaterial({map:ware(),roughness:.31,metalness:.027});
 const outline=[[.012,-1.19],[.326,-1.155],[.529,-1.031],[.614,-.863],[.648,-.717],[.667,-.412],[.706,.5],[.779,.828],[.836,.976],[.844,1.135],[.78,1.197],[.685,1.201],[.599,1.12],[.572,.962]];
 mesh(shell,new T.LatheGeometry(outline.map(([x,y])=>new T.Vector2(x,y)),72),ceramic,0,0,0);
 for(const [y,r,w,m] of [[1.15,.787,.071,gold],[.928,.813,.048,ink],[.777,.764,.046,gold],[.669,.742,.028,ink],[-.673,.661,.064,gold],[-.49,.673,.032,ink],[-.913,.591,.045,ink],[-1.061,.503,.053,gold]]){
  ring(shell,r,w,m,0,y,0,true)
 }
 for(const n of [-1,1])for(let i=0;i<14;i++){
  const a=TAU*i/14,rad=n<0?.708:.795;
  mesh(shell,ball,gold,rad*Math.sin(a),n<0?-.662:.789,rad*Math.cos(a),.064,.061,.064)
 }
 mesh(shell,pole,deep,0,.991,0,1.259,.17,1.259);
 ring(shell,.616,.052,new T.MeshBasicMaterial({color:0x52deff}),0,1.117,0,true);
 const seal=decal(shell,emblem(),.018,-.041,.708,.657,.657);seal.rotation.z=-1.11;
 const fin=group(shell,.003,-.988,0);
 for(const i of [-1,1]){
  const l=mesh(fin,ball,ink,.292*i,-.188,0,.854,.302,.161);l.rotation.z=-i*.48;
  mesh(fin,ball,0x58bff1,.294*i,-.198,.074,.527,.129,.053).rotation.z=-i*.48
 }
 const scope=group(shell,.816,-.176,0);
 for(let k of [-1,1])mesh(scope,pole,gold,-.139,k*.21,0,.07,.263,.07).rotation.z=PI/2;
 mesh(scope,pole,ink,.034,0,0,.183,.624,.183);
 for(const k of [-1,1])ring(scope,.11,.04,gold,.034,k*.304,0,true);
 mesh(scope,ball,0x7aecff,.034,.334,0,.177,.079,.177);
 bake(staticParts);bake(shell);
 const load=group(rocker,.124,1.61,0),meal=bowl.clone();load.add(meal);meal.scale.setScalar(.552);
 const stack=group(station,1.016,0,.94);
 shade(stack,0,.015,0,1.47,1.02);
 for(let i=0;i<3;i++){
  const b=bowl.clone();stack.add(b);b.position.y=.232+.199*i;b.scale.setScalar(.396);
  if(i<2){b.children.slice(2).forEach(o=>o.removeFromParent())}
 }
 glow(stack,0,.85,.12,.91,0xffe8ad);bake(stack);
 const steam=steamMap(),puffs=[];
 for(let i=0;i<4;i++){
  const a=decal(i<2?load:stack,steam,0,0,0,.335,.916);
  a.material.depthWrite=false;puffs.push(a)
 }
 const flash=glow(rocker,0,1.7,0,5.22,0xffe06a);
 const flare=star(rocker,0,1.79,.32,0xffed94,5.36);
 const spirals=group(rocker,0,1.27,0);
 for(let j=0;j<3;j++){
  const turns=[];
  for(let k=0;k<=70;k++){
   const u=k/70,a=u*TAU*1.247+j*TAU/3,r=.642+u*.583;
   turns.push(V(Math.cos(a)*r,1.78*u,Math.sin(a)*r))
  }
  const stroke=new T.MeshBasicMaterial({color:[0x69f7ff,0x0e7ee6,0xfff7cd][j],transparent:true,depthWrite:false,toneMapped:false});
  mesh(spirals,new T.TubeGeometry(new T.CatmullRomCurve3(turns),65,.039,5),stroke,0,0,0,1,1,1,false)
 }
 const haze=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,4,64,64,64);
  g.addColorStop(0,'#fffffffc');g.addColorStop(.37,'#fbf8f2b3');g.addColorStop(1,'#ebfaff00');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 const dust=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:haze,depthWrite:false,transparent:true,side:T.DoubleSide}),44);
 dust.frustumCulled=false;station.add(dust);
 const cloud=new T.Object3D();
 const wave=ring(rocker,.644,.026,new T.MeshBasicMaterial({color:0xb1f5ff,transparent:true,depthWrite:false}),0,1.27,0,true);
 const eyelet=group(staticParts,1.165,.913,.501);
 ring(eyelet,.108,.032,gold,0,0,0);
 const tassel=group(station);
 mesh(tassel,ball,gold,0,-.038,0,.112,.106,.098);
 mesh(tassel,new T.CylinderGeometry(.048,.093,.191,10),0xd13923,0,-.163,0);
 const cord=new T.CatmullRomCurve3([V(),V(.3,0,0),V(.65,0,0),V(1,0,0)]);
 const rope=mesh(station,new T.TubeGeometry(cord,20,.032,7),new T.MeshStandardMaterial({color:0xf04722,roughness:.62}),0,0,0);
 const grip=V(),start=V(),bind=V(),local=V();
 function update(t,age){
  const kick=age<0?0:Math.sin(clamp(age/.282)*PI)*Math.exp(-age*2.19);
  const spring=age<0?0:Math.sin(clamp(age/.37)*PI);
  const settle=age<.37?0:Math.sin(clamp((age-.37)/.133)*PI);
  base.position.set(2.41+.414*kick+.094*settle,.35*spring+.063*settle,.04+.19*kick);
  base.rotation.z=-.125*kick+.063*settle;actor.rotation.z=-.193*kick-.048*spring;
  const live=age>=0&&age<.616;
  dust.visible=live;
  if(live){
   const u=age/.616;dust.material.opacity=.87*(1-smooth(u));
   for(let i=0;i<44;i++){
    const a=i*2.399963,r=.29+Math.sqrt(u)*(1.37+.088*(i%9));
    cloud.position.set(2.54+Math.cos(a)*r,.041+.548*u*(i%3+.3),Math.sin(a)*r*.695);
    cloud.scale.set(.584+u,.249+u*.53,.61);cloud.rotation.y=.274*Math.sin(i);cloud.updateMatrix();dust.setMatrixAt(i,cloud.matrix)
   }
   dust.instanceMatrix.needsUpdate=true
  }
  spirals.visible=age>=0&&age<.376;
  spirals.rotation.y=age*15.44;spirals.position.y=1.246+5.01*age;
  for(const p of spirals.children)p.material.opacity=1-smooth((age-.044)/.301);
  flare.visible=age>=0&&age<.196;flare.material.opacity=1-smooth(age/.196);
  flare.material.rotation=age*3;flare.scale.setScalar(4.77+kick*2.3);
  const pull=smooth((age+.1)/.1)*(1-smooth((age-.025)/.343));
  head.quaternion.copy(headBind);head.rotateZ(.035*Math.sin(t*4)+.124*kick);
  arm.quaternion.copy(armBind);
  arm.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(-.36-pull*.11,0,-.264-.329*pull)));
  mark.rotation.z=.18+.119*Math.sin(t*10);mark.position.x=6.07+.52*kick;mark.scale.setScalar(1+.14*Math.sin(9*t)+.46*pull+.305*kick);
  shell.position.y=-.291*kick;rocker.rotation.z=1.11-.14*kick;
  meal.rotation.z=-rocker.rotation.z;
  flash.material.opacity=age>=0?1-smooth(age/.16):0;
  wave.visible=age>=0&&age<.321;wave.material.opacity=1-smooth(age/.32);
  wave.scale.setScalar(1+clamp(age/.32)*1.4);wave.position.y=1.27+clamp(age/.32)*2.67;
  puffs.forEach((p,i)=>{
   const phase=(t*.926+i*.35)%1;
   p.position.set((i%2?-.15:.145)+Math.sin(t*4+i)*.056,(i<2?.61:1.107)+phase*.49,.067);
   if(i<2)p.position.applyAxisAngle(V(0,0,1),-rocker.rotation.z);
   p.rotation.z=(i<2?-rocker.rotation.z:0)+.14*Math.sin(i+t*4);p.material.opacity=Math.sin(phase*PI)*.96
  });
  station.updateMatrixWorld(true);hand.skeleton.update();
  // Vertex 11022 is the lower edge of the skinned right fist.
  hand.getVertexPosition(11022,local);grip.copy(station.worldToLocal(hand.localToWorld(local)));
  start.copy(station.worldToLocal(eyelet.getWorldPosition(bind)));
  tassel.position.copy(grip);
  cord.points[0].copy(start);
  cord.points[1].lerpVectors(start,grip,.31);cord.points[1].y-=.14-.136*pull;
  cord.points[2].lerpVectors(start,grip,.68);cord.points[2].y-=.17-.163*pull;
  cord.points[3].copy(grip);cord.updateArcLengths();
  const g=rope.geometry,pos=g.attributes.position;
  for(let i=0;i<=20;i++){
   const p=cord.getPoint(i/20);
   for(let j=0;j<=7;j++){
    const a=TAU*j/7;
    pos.setXYZ(i*8+j,p.x,p.y+.031*Math.cos(a),p.z+.031*Math.sin(a))
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals();rope.frustumCulled=false
 }
 return {station,load,meal,actor,grip,update,mark}
}

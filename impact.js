import {T,V,PI,TAU,scene,cam,mesh,texture,group,glow,clamp,smooth,ball,dummy,white} from './core.js';

// The decorative spray never consumes the building's deterministic random stream.
const hash=i=>{const n=Math.sin(i*451.72+.643)*1172.21;return n-Math.floor(n)};
export function rays(){
 return texture(512,512,c=>{
  c.translate(256,256);c.globalCompositeOperation='lighter';
  for(let i=0;i<38;i++){
   const len=i%3?92+121*hash(i):249,base=i%3?3:11;
   c.rotate(TAU/38);
   const g=c.createLinearGradient(0,0,len,0);
   g.addColorStop(0,'#ffffff');g.addColorStop(.25,'#ffffffc1');g.addColorStop(1,'#ffffff00');
   c.fillStyle=g;c.beginPath();c.moveTo(12,-base);c.lineTo(len,0);c.lineTo(12,base);c.fill()
  }
  const g=c.createRadialGradient(0,0,2,0,0,155);
  for(const [d,col] of [[0,'#ffffff'],[.16,'#ffffff'],[.46,'#ffffff88'],[1,'#ffffff00']])g.addColorStop(d,col);
  c.fillStyle=g;c.fillRect(-256,-256,512,512)
 })
}
export function star(parent,x,y,z,color,size){
 const a=new T.Sprite(new T.SpriteMaterial({map:starMap,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));
 a.position.set(x,y,z);parent.add(a);a.scale.setScalar(size);return a
}
const starMap=rays();
function inst(geo,mat,n){
 const m=new T.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;scene.add(m);return m
}
function add(m,x,y,z,w,h,d,rx,ry,rz){
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();m.setMatrixAt(m.count++,dummy.matrix)
}
function update(m){m.instanceMatrix.needsUpdate=true}
const burst=star(scene,0,0,0,white,1);
const hot=glow(scene,0,0,0,1,0xffc452);
const grain=inst(new T.SphereGeometry(.5,7,4),new T.MeshLambertMaterial({color:0xfffbdb,emissive:0xb9aba0}),172);
const ceramic=texture(256,256,c=>{
 c.fillStyle='#fffdf2';c.fillRect(0,0,256,256);c.strokeStyle='#0750bc';c.lineWidth=19;
 for(let i=0;i<4;i++){c.beginPath();c.arc(137,260,54+i*46,0,TAU);c.stroke()}
 c.fillStyle='#ecac32';c.fillRect(0,38,256,10)
});
const shard=new T.TetrahedronGeometry(.65);
const chips=inst(shard,new T.MeshPhongMaterial({map:ceramic,shininess:88,specular:0xffffff,emissive:0x12386c}),116);
const firefly=inst(new T.OctahedronGeometry(.68),new T.MeshBasicMaterial({color:0xffffde,blending:T.AdditiveBlending,transparent:true,depthWrite:false}),190);
const blue=new T.MeshBasicMaterial({color:0x76ddff,transparent:true,opacity:.96,depthWrite:false,blending:T.AdditiveBlending});
const arc=inst(new T.BoxGeometry(),blue,420);
const flare=inst(new T.PlaneGeometry(),new T.MeshBasicMaterial({color:0x9afaff,map:starMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),20);
const h=V(),direction=V();
let gold=false;
export function contact(point,banana){
 gold=banana;h.copy(point);direction.copy(cam.position).sub(h).normalize();
 burst.position.copy(h).addScaledVector(direction,2.35);hot.position.copy(burst.position);
 burst.material.color.set(gold?0xffec72:0xcefaff);
 hot.material.color.set(gold?0xffb62c:0x76daff);
 firefly.material.color.set(gold?0xffb715:0xe1feff)
}
function electric(t,active){
 if(!gold||t<.09||t>4.91)return;
 const tick=Math.floor(t*27);
 let sites=0;
 for(let n=0;n<active.length&&sites<12;n++){
  const p=active[n];
  if(p.kind!=='rack'||hash(n+Math.floor(t*9))<.47)continue;
  const pos=p.rb.translation();
  if(pos.y<.21||pos.z<.3||pos.x< -7.6)continue;
  const x=pos.x+.25,y=pos.y+.65,z=pos.z+.33;
  const k=n*79+tick;
  const s=.85+hash(k)*1.761;
  dummy.position.set(x,y,z);dummy.scale.set(s,s,1);dummy.quaternion.copy(cam.quaternion);dummy.updateMatrix();flare.setMatrixAt(flare.count++,dummy.matrix);
  for(let i=0;i<5;i++){
   const a=TAU*hash(k+i*14),len=.58+hash(k+i)*1.05;
   let px=x,py=y;
   for(let j=1;j<=5;j++){
    const u=j/5,dx=x+Math.cos(a)*u*len+hash(k+31*j)*.16,dy=y+Math.sin(a)*u*len+hash(k+11*j)*.16;
    add(arc,(dx+px)/2,(dy+py)/2,z,Math.hypot(dx-px,dy-py)+.032,.024,.035,0,0,Math.atan2(dy-py,dx-px));px=dx;py=dy
   }
  }
  sites++
 }
}
export function impactFrame(t,active){
 const age=Math.max(0,t);
 burst.visible=hot.visible=t>=0&&t<.394;
 burst.material.opacity=(1-smooth(age/.204))*.959;burst.material.rotation=.49+age*.517;
 burst.scale.setScalar((gold?24.4:19.3)*(.753+.514*smooth(age/.167)));
 hot.material.opacity=(1-smooth(age/.332))*.813;hot.scale.setScalar(gold?20.7:15.5);
 for(const m of [grain,chips,firefly,arc,flare])m.count=0;
 if(t>=0&&t<1.82){
  const u=Math.max(.006,t-.022),d=1-Math.exp(-u*2.46);
  for(let i=0;i<478;i++){
   const shape=i<172?grain:i<288?chips:firefly;
   if(gold&&shape===grain)continue;
   const a=i*2.39996323,r=(2.43+hash(i+12)*12.55)*d;
   const x=h.x+Math.cos(a)*r+1.11*d,y=h.y+Math.sin(a)*r+5.1*d-u*u*7.14,z=h.z+2.15+(hash(3*i)*11.92+1.92)*d;
   if(y<.06)continue;
   const f=(1-smooth((u-1.08)/.68))*(.53+hash(i+70)*1.144);
   if(shape===grain)add(shape,x,y,z,.124*f,.264*f,.132*f,a,t*13+i,a+t*4);
   else if(shape===chips)add(shape,x,y,z,.356*f,.533*f,.146*f,t*10,a+7*t,i*5);
   else if(u<.54){
    const w=.062*f*(1-smooth(u/.54));
    add(shape,x,y,z,w*(9+12*hash(i)),w,w,0,.21,a)
   }
  }
 }
 if(t>=0)electric(t,active);
 for(const m of [grain,chips,firefly,arc,flare])update(m)
}

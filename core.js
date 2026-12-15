import {T, R, GLTFLoader, RoundedBoxGeometry, mergeGeometries} from './assets/runtime.js';
const $=s=>document.querySelector(s),V=(...a)=>new T.Vector3(...a),PI=Math.PI,TAU=2*PI;
const mode=location.search.slice(1),capture=mode==='capture',film=capture||mode==='demo';
const clamp=(x,a=0,b=1)=>Math.min(Math.max(x,a),b),mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
let seed=78;
export function resetSeed(){seed=7943}
function rand(lo=0,hi=1){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return mix(lo,hi,seed/4294967296) }
function pick(arr){return arr[Math.floor(rand(0,arr.length))]}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,16/9,.055,345);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:capture});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.19;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
function size(){cam.aspect=innerWidth/innerHeight;cam.fov=2*Math.atan(.585*Math.max(1,1.16/cam.aspect))*180/PI;cam.updateProjectionMatrix();renderer.setPixelRatio(capture?1:Math.min(devicePixelRatio,Math.max(1,Math.sqrt(2073600/innerWidth/innerHeight))));renderer.setSize(innerWidth,innerHeight)}
size();window.addEventListener('resize',size);
const white=0xfffbf0,ice=0xd7f5ff,blue=0x044ab0,cyan=0x14cfff,orange=0xff6227,lemon=0xffcf28,green=0x68da5d;
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,16,12),pole=new T.CylinderGeometry(.5,.5,1,16);
const dummy=new T.Object3D(),colors=new Map();
function paint(c){if(typeof c==='object')return c;if(!colors.has(c))colors.set(c,new T.MeshStandardMaterial({color:c,roughness:.88}));return colors.get(c)}
function group(parent=scene,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(parent,geo,c,x,y,z,w=1,h=1,d=1,shadow=true){const m=new T.Mesh(geo,paint(c));m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=m.receiveShadow=shadow;parent.add(m);return m}
function box(p,c,...a){return mesh(p,cube,c,...a)}
function round(p,c,x,y,z,w,h,d,r){return mesh(p,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)}
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function decal(p,map,x,y,z,w,h){return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}),x,y,z,1,1,1,false)}
const shadowMap=texture(128,128,c=>{const g=c.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'#1724399c');g.addColorStop(1,'#23598900');c.fillStyle=g;c.fillRect(0,0,128,128)});
function shade(parent,x,y,z,w,d){const s=decal(parent,shadowMap,x,y,z,w,d);s.rotation.x=-PI/2;return s}
function composite(parts){
 const geos=parts.map(([geo,col,x,y,z,w,h,d])=>{
  let g=geo.index?geo.toNonIndexed():geo.clone();g.scale(w,h,d);g.translate(x,y,z);
  const v=new Float32Array(g.attributes.position.count*3),c=new T.Color(col);
  for(let i=0;i<v.length;i+=3)c.toArray(v,i);
  g.setAttribute('color',new T.BufferAttribute(v,3));return g
 });return mergeGeometries(geos)
}
function mottle(context,w,h,amount){
 const image=context.getImageData(0,0,w,h),p=image.data;
 for(let i=0;i<p.length;i+=4){
  const a=rand(-amount,amount);
  p[i]+=a;p[i+1]+=a;p[i+2]+=a
 }
 context.putImageData(image,0,0)
}
function text(c,t,x,y,sz,col='#fff',weight=800,align='center',font='Arial',max=10000){
 c.fillStyle=col;c.font=weight+' '+sz+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(t,x,y,max)
}
function glowTex(col){
 return texture(96,96,c=>{const g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,col);g.addColorStop(.15,col+'95');g.addColorStop(.55,col+'33');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,96,96)})
}
const glowMap=glowTex('#ffffff');
function glow(p,x,y,z,r,color){
 const a=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 a.scale.set(r,r,r);a.position.set(x,y,z);p.add(a);return a
}
function batch(geo,mat,items,shadows=true){
 const a=new T.InstancedMesh(geo,mat,items.length);
 for(let i=0;i<items.length;i++){
  const [col,x,y,z,w,h,d,yaw=0,roll=0,pitch=0]=items[i];
  dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();
  a.setMatrixAt(i,dummy.matrix);a.setColorAt(i,new T.Color(col))
 }
 a.castShadow=shadows;a.receiveShadow=true;scene.add(a);return a
}
export {mergeGeometries,T,R,GLTFLoader,RoundedBoxGeometry,$,V,PI,TAU,mode,capture,film,clamp,mix,smooth,rand,pick,scene,cam,renderer,white,ice,blue,cyan,orange,lemon,cube,ball,pole,dummy,paint,group,mesh,box,round,texture,decal,shade,composite,mottle,text,glow,batch};

import {mergeGeometries,RoundedBoxGeometry,T,V,PI,TAU,cam,scene,renderer,capture,clamp,mix,smooth,rand,pick,white,cube,ball,pole,group,mesh,box,texture,decal,shade,composite,mottle,text,glow,batch} from './core.js';

scene.fog=new T.FogExp2(0xc0def2,capture?.0074:.0094);
const sky=mesh(scene,new T.SphereGeometry(263,40,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec3 direction;
 float hash(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float noise(vec2 p){
  vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),f.x),f.y);
 }
 float cloud(vec2 p){
  mat2 m=mat2(1.69,1.12,-1.12,1.69);
  float f=noise(p)*.54; p=m*p; f+=noise(p)*.26; p=m*p;
  f+=noise(p)*.13; p=m*p;f+=noise(p)*.051;p=m*p;f+=noise(p)*.022;
  return f;
 }
 void main(){
  vec3 v=normalize(direction);
  float t=clamp(v.y,0.,1.);
  vec3 col=mix(vec3(.86,.947,1.),vec3(.047,.485,.94),pow(smoothstep(-.10,.86,t),.48));
  vec2 uv=v.xz*3.35/(.15+t);
  float n=cloud(uv);
  vec3 mist=mix(vec3(.78,.857,.928),vec3(1.,.998,.98),smoothstep(-.06,.062,n-cloud(uv+vec2(.09,.11))));
  col=mix(col,mist,smoothstep(.535,.675,n)*smoothstep(.006,.096,t));
  gl_FragColor=sRGBTransferEOTF(vec4(col,1.));
  #include <colorspace_fragment>
 }`
}),0,0,0,1,1,1,false);
const sun=new T.DirectionalLight(0xffefcf,2.59);
sun.position.set(-11,54,36);sun.target.position.set(3,8,6);sun.castShadow=true;
sun.shadow.mapSize.setScalar(capture?3072:2048);
Object.assign(sun.shadow.camera,{left:-33,right:33,bottom:-24,top:26,near:1,far:124});
sun.shadow.normalBias=.018;sun.shadow.bias=-.00025;
scene.add(sun,sun.target,new T.HemisphereLight(0xfffeff,0xbacadf,1.5),cam);
const trim=0xe2dfd4,iron=0x21313b;
const blocks=[],rods=[],lights=[],leaves=[];
const B=(...a)=>blocks.push(a),P=(...a)=>rods.push(a),L=(...a)=>lights.push(a);
const sidewalkTex=texture(1024,1024,(c,w,h)=>{
 for(let i=0;i<6;i++)for(let j=0;j<6;j++){
  const x=i*w/6,y=j*h/6;
  c.fillStyle=pick(['#dad4c9','#c8c6c0','#d9d6cc','#c8c3b9','#ddd6c6']);c.fillRect(x,y,w/6+1,h/6+1);
  c.strokeStyle='#78756c';c.lineWidth=3;c.strokeRect(x,y,w/6,h/6);
  c.strokeStyle='#f4f4ea';c.lineWidth=2;c.strokeRect(x+2,y+2,w/6-5,h/6-5);
  c.fillStyle='#504c4427';
  for(let q=0;q<64;q++)c.fillRect(x+rand(0,w/6),y+rand(0,h/6),rand(.7,3),rand(.4,2))
 }
 mottle(c,w,h,17)
});
await Trial.paint();
const streetNoise=texture(1536,1536,(c,w,h)=>{
 c.fillStyle='#858785';c.fillRect(0,0,w,h);
 for(let i=0;i<24000;i++){
  c.fillStyle=pick(['#e3dcc66a','#292c325e','#aca8a156','#3b3e413f']);
  c.fillRect(rand(0,w),rand(0,h),rand(1,6),rand(1,4))
 }
 function crack(x,y,a,n,r){
  c.lineWidth=r;c.strokeStyle='#20232bc4';c.beginPath();c.moveTo(x,y);
  let branch;
  for(let i=0;i<n;i++){
   a+=rand(-.58,.58);x+=Math.cos(a)*rand(5,16);y+=Math.sin(a)*rand(6,16);
   c.lineTo(x,y);
   if(i===Math.floor(n*.54))branch=[x,y,a+.96]
  }
  c.stroke();
  if(r>1.48)crack(...branch,Math.floor(n/2),r*.66)
 }
 for(let i=0;i<9;i++)crack(rand(0,w),rand(0,h),rand(0,TAU),rand(14,67),rand(1.25,3.47));
 mottle(c,w,h,51)
});
await Trial.paint();
const damp=texture(512,512,(c,w,h)=>{
 const image=c.createImageData(w,h),p=image.data;
 const sum=new Float32Array(w*h);
 for(let n=4;n<=128;n*=2){
  const cells=Float32Array.from({length:n*n},()=>rand(-1,1));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x*n/w,v=y*n/h,X=u|0,Y=v|0,r=u-X,q=v-Y,x1=(X+1)%n,y1=(Y+1)%n;
   const a=mix(cells[Y*n+X],cells[Y*n+x1],r*r*(3-2*r)),b=mix(cells[y1*n+X],cells[y1*n+x1],r*r*(3-2*r));
   sum[x+y*w]+=mix(a,b,q*q*(3-2*q))*Math.pow(4/n,.63)
  }
 }
 for(let i=0;i<w*h;i++){p[4*i]=p[i*4+1]=p[i*4+2]=127+sum[i]*89;p[i*4+3]=255}
 c.putImageData(image,0,0)
});
damp.wrapS=damp.wrapT=T.RepeatWrapping;damp.colorSpace=T.NoColorSpace;
streetNoise.anisotropy=8;
streetNoise.wrapS=streetNoise.wrapT=T.RepeatWrapping;
const mirror=new T.PerspectiveCamera(),projection=new T.Matrix4();
const target=new T.WebGLRenderTarget(capture?960:640,capture?540:360,{depthBuffer:true});
const roadMat=new T.MeshPhongMaterial({color:0x697281,shininess:17,specular:0x465865});
roadMat.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{surface:{value:streetNoise},wetness:{value:damp},reflectMap:{value:target.texture},refl:{value:projection}});
 shader.vertexShader='varying vec3 pos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npos=(modelMatrix*vec4(position,1.)).xyz;');
 shader.fragmentShader='varying vec3 pos;uniform sampler2D wetness,surface,reflectMap;uniform mat4 refl;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec4 clip=refl*vec4(pos,1.);
  vec2 uv=clip.xy/clip.w*.5+.5;
  float grain=texture2D(surface,pos.xz*.091).r-.25;
  float dampness=texture2D(wetness,pos.xz*.046).r;
  float wet=smoothstep(.53,.635,dampness+grain*.21+texture2D(wetness,pos.xz*.317).r*.132);
  float fres=1.-abs(normalize(cameraPosition-pos).y);
  vec3 reflection=texture2D(reflectMap,uv+vec2(.009,.073)*grain*(1.-wet*.81)).rgb;
  outgoingLight*=(.91+1.06*grain+.21*dampness)*(1.-.33*wet);
  outgoingLight=mix(outgoingLight,reflection,clamp(.018+.02*fres+wet*(.15+.29*pow(fres,3.)),.01,.47));
  #include <opaque_fragment>`);
};
const road=mesh(scene,new T.PlaneGeometry(300,300),roadMat,0,0,0,1,1,1,false);
road.rotation.x=-PI/2;road.receiveShadow=true;
let lastReflection=-Infinity;
function reflection(t,force=false){
 sky.position.copy(cam.position);
 if(!force&&t>=lastReflection&&t-lastReflection<.083)return;
 lastReflection=t;cam.updateMatrixWorld();
 mirror.position.copy(cam.position);mirror.position.y*=-1;
 const v=cam.getWorldDirection(V());v.y*=-1;
 mirror.up.copy(cam.up);mirror.up.y=-1;
 mirror.lookAt(v.add(mirror.position));
 mirror.projectionMatrix.copy(cam.projectionMatrix);
 mirror.updateMatrixWorld();projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
 road.visible=false;renderer.setRenderTarget(target);renderer.shadowMap.autoUpdate=false;
 renderer.render(scene,mirror);renderer.setRenderTarget(null);
 renderer.shadowMap.autoUpdate=true;road.visible=true
}
function pavementBlock(x0,x1,z0,z1){
 const w=x1-x0,d=z1-z0,tx=sidewalkTex.clone();
 tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(w/6,d/6);
 mesh(scene,cube,new T.MeshLambertMaterial({map:tx}),(x1+x0)/2,.085,(z1+z0)/2,w,.20,d);
 for(const x of [x0,x1])for(let z=z0;z<z1;z+=1.5)B(trim,x,.11,z+.75,.31,.22,1.491);
 for(const z of [z0,z1])for(let x=x0;x<x1;x+=1.5)B(trim,x+.75,.11,z,1.491,.22,.31)
}
for(const [x0,x1] of [[-106,14.2],[28.4,128]])for(const [z0,z1] of [[-120,10.6],[25.4,115]])pavementBlock(x0,x1,z0,z1);
const markings=[],lane=0xf9f1d4,yellow=0xffbf42;
const paintLines=new T.MeshLambertMaterial();
paintLines.onBeforeCompile=sh=>{
 sh.uniforms.sand={value:streetNoise};sh.uniforms.mask={value:damp};
 sh.vertexShader='varying vec3 street; varying vec3 local;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nstreet=(instanceMatrix*vec4(position,1.)).xyz; local=position;');
 sh.fragmentShader='uniform sampler2D sand,mask; varying vec3 street; varying vec3 local;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float bit=texture2D(sand,street.xz*.19).r;
 float coating=texture2D(mask,street.xz*.4).r;
 float wear=bit*.56+coating*.42+.16*smoothstep(.45,.5,max(abs(local.x),abs(local.z)));
 if(wear>.64)discard;
 diffuseColor.rgb*=1.04-.65*wear;
 `)
};
for(let i=0;i<11;i++){
 for(let x of [11.9,30.7])markings.push([lane,x,.012,11.7+i*1.25,3.36,.02,.68]);
 for(let z of [8.45,27.45])markings.push([lane,15.08+i*1.25,.013,z,.67,.02,3.3])
}
batch(cube,paintLines,markings,false);
for(let k of [-1,1]){
 for(let i=0;i<2;i++){
  B(yellow,21.27+(i-.5)*.28,.012,18+k*47,.10,.019,70);
  B(yellow,21.3+k*46,.014,18+(i-.5)*.27,69,.019,.105);
  for(let j=0;j<14;j++){
   B(white,17.8+7*i,.011,18+k*(14+6*j),.13,.018,2.75);
   B(white,21.3+k*(14+6*j),.011,14.5+7*i,2.75,.018,.13)
  }
 }
 B(lane,21.3+k*12.5,.012,18+k*3.5,.38,.022,6.88);
 B(lane,21.3-k*3.5,.012,18+k*12,6.9,.022,.4);
 for(const n of [0,1,2,3,4,5,6]){
  B(0xc3472f,13.2-n*1.34,.125,k>0?10.78:25.24,1.33,.16,.035);
  B(0xc3472f,k>0?14.36:28.24,.125,9.78-n*1.34,.035,.16,1.35)
 }
}
for(const [x,z] of [[21,19],[26.3,23],[6,15.2],[32,16],[18.4,1.4]]){
 P(0x394450,x,.022,z,.87,.04,.87);
 for(let j=0;j<7;j++)B(0x202c36,x-.27+.09*j,.047,z,.039,.017,.5)
}
// Recessed window bays and a tiled facade atlas keep the distant blocks inexpensive.
await Trial.paint();
function facade(style){
 const surface=texture(1024,1024,(c,w,h)=>{
  const wall=['#c57557','#dec9a1','#a3b7cc','#b9c0c6','#f0dfd5','#66a7ca'][style];
  c.fillStyle=wall;c.fillRect(0,0,w,h);
  if(style===0||style===4){
   c.fillStyle='#33221923';
   for(let j=0;j<h;j+=9)for(let i=0;i<w;i+=22){
    c.fillRect(i,j,22,1);c.fillRect(i+(j%2)*11,j,1,9)
   }
  }
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*256,y=j*256,edge=[38,19,4,6,34,2][style],floor=[37,28,21,15,34,4][style];
   let ww=256-2*edge,hh=245-floor;
   c.fillStyle='#1c263a55';c.fillRect(x+edge-6,y+floor-5,ww+12,hh+10);
   c.fillStyle='#262e36';c.fillRect(x+edge,y+floor,ww,hh);
   let g=c.createLinearGradient(x,y+floor,x+45,y+hh+floor);
   g.addColorStop(0,pick(['#263646','#224763','#3f5e77','#4c7695']));
   g.addColorStop(1,pick(['#5485a4','#96bed8','#39627e','#34435b','#5990ae','#b0d1e2']));
   c.fillStyle=g;c.fillRect(x+edge+5,y+floor+5,ww-10,hh-10);
   c.fillStyle='#cde5ed44';c.fillRect(x+edge+7,y+floor+11,ww-14,rand(7,64));
   if(rand()<.5){c.fillStyle='#141e304a';c.fillRect(x+edge+7,y+floor+hh*.59,ww-14,hh*.37)}
   if(rand()<.27){c.fillStyle='#ffdb9e';c.fillRect(x+edge+20,y+floor+32,ww*.35,5)}
   c.fillStyle='#364352';c.fillRect(x+125,y+floor,6,hh);c.fillRect(x+edge,y+floor+hh*.32,ww,4);
   c.fillStyle='#ffffff73';c.fillRect(x+130,y+floor,2,hh);
   c.fillRect(x+edge-8,y+floor+hh+1,ww+16,6);
   c.fillStyle='#151b294a';c.fillRect(x,y,256,8)
  }
  mottle(c,w,h,10)
 });
 return surface
}
const atlases=[];
for(let i=0;i<6;i++){atlases.push(facade(i));await Trial.paint()}
function building(x,z,w,d,floors,style){
 const h=floors*3.48,geo=cube.clone(),uv=geo.getAttribute('uv');
 for(let i=0;i<uv.count;i++){
  const edge=i<8?d:w;uv.setXY(i,uv.getX(i)*Math.max(1,Math.round(edge/3.3))*.25,uv.getY(i)*floors*.25)
 }
 const a=atlases[style];a.wrapS=a.wrapT=T.RepeatWrapping;
 facades[style].push(geo.scale(w,h,d).translate(x,h/2+.2,z));
 const top=h+.2;
 B(trim,x,top,z,w+.5,.42,d+.45);B(0x465663,x,top+.26,z,w+.18,.18,d+.22);
 B(0x8b9293,x,top+1.14,z,w*.46,1.9,d*.46);
 if(floors>6){P(iron,x+1,top+3.3,z,.135,5.6,.135);L(0xff6750,x+1,top+6.1,z,.18,.2,.18)}
 if(style!==5){
  const band=[0xe0cbb4,0xf9edcf,0xbcd6e3,0xe3e4e2,0xfdefe1][style];
  for(let y=3.72;y<h;y+=3.48*(style===2?1:3))B(band,x,y,z,w+.3,.26,d+.27);
  for(const k of [-1,1])for(const j of [-1,1])B(band,x+k*w/2,top*.5,z+j*d/2,.44,h,.42)
 }
 if(Math.abs(x)<50&&Math.abs(z)<45){
  for(let side of [-1,1]){
   B(0x223e53,x,1.9,z+side*d/2,w,3.36,.23);
   B(0x1e3852,x+side*w/2,1.9,z,.23,3.36,d);
   const trimCol=pick([0x184950,0x812b22,0x15516a,0x323637]);
   B(trimCol,x,3.05,z+side*(d/2+.34),w,.84,.8);
   B(trimCol,x+side*(w/2+.34),3.05,z,.8,.84,d);
   for(let i=-w/2;i<=w/2;i+=3.05)B(0xb2b0a3,x+i,1.66,z+side*(d/2+.07),.31,3.12,.33);
   for(let i=-d/2;i<=d/2;i+=3.05)B(0xbdbbb0,x+side*(w/2+.07),1.66,z+i,.33,3.12,.31)
  }
 }
}
const facades=atlases.map(()=>[]);
for(const spec of [
 [-19.8,-.9,16.8,16.8,4,0],[-37.9,-1.6,18.6,18.2,7,1],[-55.5,-2.4,14.4,19.8,10,2],[-73,-2,19.4,18,6,4],
 [1.8,-16,18,16,5,4],[.6,-34,20.4,17.8,9,0],[0,-54,21.6,21,12,5],[0,-77,21,20,7,3],
 [42,1,20,15,6,1],[42,-16,20,17,9,3],[43,-36,21,22,6,4],[44,-55,20,15,13,2],
 [-4,38,15,18,5,4],[-21,39,17.6,20,6,2],[-40,40,20,19,10,0],[-65,38,19,18,8,1],
 [45,40,24,22,7,5],[-24,-24,17,17,11,3],[-46,-30,22,18,14,5],[-18,-46,13,17,13,1],
 [-78,20,13,19,11,2],[22,-81,19,12,9,1]
])building(...spec);
for(let i=0;i<6;i++){
 const g=mergeGeometries(facades[i]);
 mesh(scene,g,new T.MeshLambertMaterial({map:atlases[i]}),0,0,0)
}
await Trial.paint();
const bark=texture(384,768,(c,w,h)=>{
 c.fillStyle='#987b5d';c.fillRect(0,0,w,h);
 for(let i=0;i<2000;i++){
  let x=rand(0,w),y=rand(-90,h);
  c.strokeStyle=pick(['#291d1875','#6f5f4c8e','#cfb48860','#433933b2']);
  c.lineWidth=rand(.6,4.6);c.beginPath();c.moveTo(x,y);
  for(let j=0;j<4;j++){x+=rand(-4,4);y+=rand(6,22);c.lineTo(x,y)}
  c.stroke()
 }
 mottle(c,w,h,23)
});
const leafMap=texture(512,512,(c,w,h)=>{
 for(let k=0;k<23;k++){
  const a=rand(0,TAU),r=rand(0,162),bx=256+Math.cos(a)*r,by=256+Math.sin(a)*r;
  for(let i=0;i<66;i++){
   const b=rand(0,TAU),d=Math.sqrt(rand())*rand(42,96),x=bx+Math.cos(b)*d,y=by+Math.sin(b)*d;
   const l=clamp(46-(y-245)*.124+rand(-16,16),17,74);
   c.fillStyle='hsl('+rand(77,127)+', '+rand(44,81)+'%, '+l+'%)';
   c.beginPath();c.ellipse(x,y,rand(6,17),rand(2,8),b+rand(-1.3,1.3),0,TAU);c.fill()
  }
 }
});
const limbs=[];
function branch(a,b,width){
 const v=b.clone().sub(a),p=a.clone().lerp(b,.5);
 const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize()),'YXZ');
 limbs.push([0xfff6db,p.x,p.y,p.z,width,v.length()+.07,width,e.y,e.z,e.x])
}
function tree(x,z,s=1){
 const h=s*5.74;
 B(0x262c2c,x,.212,z,1.58,.059,1.58);
 for(let i=-9;i<=9;i++)B(0x4f5754,x+i*.078,.254,z,.031,.052,1.55);
 for(const k of [-1,1])B(0x383e3d,x,.264,z+k*.5,1.58,.037,.069);
 const fork=V(x+.142,h*.557,z-.085);
 branch(V(x,.2,z),fork,.467*s);
 branch(fork,V(x-.124,h*1.13,z),.287*s);
 for(let j=0;j<10;j++){
  const a=j*2.4,r=rand(1.12,2.17)*s,y=h+rand(-.91,1.47)*s;
  const root=fork.clone().add(V(0,.16*(j%6),0)),tip=V(x+Math.cos(a)*r,y,z+Math.sin(a)*r);
  const split=root.clone().lerp(tip,.59);split.y-=.28;
  branch(root,split,.147*s);branch(split,tip,.089*s);
  branch(split,tip.clone().add(V(Math.sin(a)*.63,.42,.39)),.048*s);
  for(let k=0;k<5;k++){
   const side=k*1.77,l=rand(2.09,3.34)*s;
   leaves.push([pick([0xe5f785,0xd7e89d,0xe7ef77,0xadd898,0xe1ffb1]),tip.x+rand(-.57,.59),tip.y+rand(-.56,.67),tip.z+rand(-.57,.45),l,l,1,side,rand(-.48,.48),rand(-.96,.96)])
  }
 }
 for(let i=0;i<9;i++)leaves.push([0xe4fba8,x,h*1.27+rand(-.36,.44),z,3.4*s,2.67*s,1,i*PI/4,0,rand(-.75,.75)])
}
for(const t of [[-11.2,9.35,1.13],[-22,9,1.1],[-34,9.12,1.2],[12.62,-6,1.15],[12.6,-18,1.1],[12.59,-35,1.32],[30.3,8.8,1.07],[30,-6,1.22],[30,-26,1.19],[-.1,26.7,1.18],[-12,27.2,1.05],[-25,27,1.2],[31,27,1.12]])tree(...t);
batch(new T.CylinderGeometry(.327,.54,1,11),new T.MeshLambertMaterial({map:bark}),limbs);
const crown=batch(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:leafMap,alphaTest:.42,emissiveMap:leafMap,emissive:0x41491f,side:T.DoubleSide}),leaves);
const greenSign=(name)=>texture(640,140,(c,w,h)=>{
 c.fillStyle='#006040';c.fillRect(0,0,w,h);c.strokeStyle='white';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);
 text(c,name,w/2,76,95,'white',800,'center','Arial',w-42)
});
const signs=['AI AVE','HOLD ST'].map(greenSign);
function signal(x,z,a,kind,scale=1){
 const s=scale;
 P(iron,x,2.53*s,z,.13*s,5.1*s,.13*s);
 P(iron,x,.59,z,.34,.9,.34);
 P(0x293844,x,1.13,z,.25,.3,.25);
 P(iron,x,5.12*s,z,.25,.14,.25);
 const sign=mesh(scene,cube,iron,x+.128*s*Math.sin(a),4.63*s,z+.128*s*Math.cos(a),2.75*s,.62*s,.1,false);sign.rotation.y=a;
 decal(scene,signs[kind],x+(.128*s+.056)*Math.sin(a),4.63*s,z+(.128*s+.056)*Math.cos(a),2.7*s,.60*s).rotation.y=a;
 const place=(y,depth)=>[x+Math.sin(a)*depth*s,y*s,z+Math.cos(a)*depth*s];
 B(0xe2a520,...place(3.55,.16),.52*s,1.33*s,.28*s,a);
 B(iron,...place(3.55,.32),.46*s,1.25*s,.09*s,a);
 for(let i=0;i<3;i++){
  const h=3.95-i*.4,k=i===(kind?0:2);
  const lens=mesh(scene,pole,new T.MeshBasicMaterial({color:k?(kind?0xff3932:0x36fd96):0x162429}),...place(h,.402),.292*s,.075*s,.292*s,false);lens.rotation.set(PI/2,a,0,'YXZ');
  if(k)glow(scene,...place(h,.485),.85*s,kind?0xff2718:0x00ff91);
  B(iron,...place(h+.165,.415),.42*s,.04*s,.25*s,a)
 }
 B(iron,...place(2.28,.13),.61*s,.64*s,.32*s,a);
 const cross=texture(128,128,(c,w,h)=>{c.fillStyle='#0e1b24';c.fillRect(0,0,w,h);text(c,kind?'✋':'↑',64,65,89,kind?'#ff5a2c':'white')});
 decal(scene,cross,...place(2.28,.30),.54*s,.55*s).rotation.y=a
}
signal(13.35,9.77,.59,0,1.16);
signal(11.5,26.32,1.14,1,1.05);
signal(29.04,9.78,-.17,1);
signal(-12.74,9.33,.34,1);
function lamp(x,z,turn){
 const c=Math.cos(turn),s=-Math.sin(turn);
 P(0x293c47,x,4.55,z,.13,9.1,.13);P(iron,x,.7,z,.27,1.3,.27);
 B(iron,x+c*1.62,9.22,z+s*1.62,3.27,.097,.13,turn,.135);
 B(iron,x+c*3.6,9.43,z+s*3.6,1.3,.19,.43,turn);
 L(0xfff6ce,x+c*3.6,9.315,z+s*3.6,1.1,.04,.35,turn)
}
for(const a of [[-4.8,9.92,-1.55],[12.93,2.23,0],[-21,26.7,PI/2],[29,-2.2,PI],[29.3,-26.1,PI],[-22,9.68,-1.55],[4.3,26.6,PI/2]])lamp(...a);
const metal=0x234047;
for(const [x,z] of [[-7,9.56],[11.6,9.51],[12.38,26.26],[-17.4,9.52],[30.27,2.24]]){
 P(0xb7311b,x,.615,z,.318,.834,.318);
 for(const y of [.278,.883,1.034])P(0xdc431d,x,y,z,.43,.091,.43);
 P(0xff621c,x,1.123,z,.353,.14,.353);
 P(0xcc3519,x,1.215,z,.14,.076,.14);
 P(0xc73919,x,.713,z,.253,.62,.253,0,PI/2);
 for(const k of [-1,1])P(0xe95723,x+.32*k,.709,z,.291,.075,.294,0,PI/2);
 P(0xe9ba49,x,.687,z+.164,.213,.19,.214,0,0,PI/2)
}
for(const [x,z] of [[12.9,26.43],[-13,9.73],[12.7,-3.22],[-1.73,9.55],[29.62,8.56]]){
 P(metal,x,.72,z,.794,1.062,.793);
 for(let i=0;i<18;i++){const a=TAU*i/18;B(0x57706b,x+.391*Math.sin(a),.7,z+.391*Math.cos(a),.052,.886,.049,a)}
 P(0x0e1921,x,1.295,z,.65,.038,.65);
 for(const y of [.285,1.201,1.275])P(0x2a494d,x,y,z,.851,.074,.85);
 for(let j=0;j<9;j++)B(iron,x+.089*j-.356,.165,z-.976,.044,.067,.39)
}
for(const [x,z] of [[4,10.85],[9.25,25.11],[13.4,10.85],[-2.38,25.11],[.41,10.85]]){
 B(0x161e24,x,.033,z,1.15,.055,.475);
 for(let j=-6;j<=6;j++)B(0x546063,x+j*.082,.075,z,.048,.049,.471)
}
for(let i=0;i<4;i++){
 const x=6.9+1.23*i;
 P(iron,x,.686,26.06,.157,.95,.157);P(0xe4d9a1,x,1.034,26.06,.166,.098,.166);
 P(iron,x,.27,26.06,.291,.16,.291)
}
const canopies=[];
function terrace(x,z,shadeColor){
 P(0x9e7350,x,1.59,z,.078,2.83,.078);
 P(0xa85a32,x,1.031,z,1.39,.101,1.39);P(0x2d414d,x,.598,z,.16,.826,.16);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  canopies.push([i%2===0?shadeColor:0xfbf1ce,x,2.94,z,3.81,.734,3.81,a]);
  B(i%2===0?shadeColor:0xfbf1ce,x+1.84*Math.sin(a+PI/12),2.48,z+1.84*Math.cos(a+PI/12),.981,.18,.038,a+PI/12)
 }
 P(0x7a502f,x,3.329,z,.117,.18,.117);
 for(let k=0;k<4;k++){
  const a=k*PI/2+.314,c=Math.cos(a),s=Math.sin(a),u=x+1.14*s,v=z+1.14*c;
  B(0xad6433,u,.715,v,.548,.079,.587,a);
  for(const t of [-1,1])for(const j of [-1,1])P(metal,u+.22*t*c+.22*j*s,j>0?.772:.456,v-.22*t*s+.22*j*c,.04,j>0?1.095:.54,.04);
  for(let j=0;j<3;j++)B(0xbf8148,u+.229*s,.91+j*.152,v+.229*c,.534,.1,.065,a)
 }
}
terrace(6.4,28.48,0xe24b2f);terrace(2.92,28.68,0x11938b);terrace(-17.85,9.28,0xf29c25);terrace(30.75,-3.23,0xe06135);
batch(new T.CylinderGeometry(.017,.5,1,1,1,true,0,PI/6),new T.MeshLambertMaterial({side:T.DoubleSide}),canopies);
const paperSign=texture(512,128,(c,w,h)=>{c.fillStyle='#084341';c.fillRect(0,0,w,h);text(c,'BAY NEWS',w/2,69,81,'#ffedbf',900,'center','Georgia')});
for(const [x,z,a] of [[9.15,28.41,.977],[-14.02,9.21,.387],[30.43,4.54,-.73]]){
 const co=Math.cos(a),si=Math.sin(a);
 B(0x1b4d51,x,1.51,z,1.85,2.61,.98,a);B(0x103639,x,2.972,z,2.23,.32,1.28,a);
 decal(scene,paperSign,x+.65*si,2.917,z+.65*co,2.13,.422).rotation.y=a;
 for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
  const u=x+.319*i*co+.521*si,v=z-.319*i*si+.521*co,y=.782+j*.494;
  B(0xf2efe5,u,y,v,.298,.427,.059,a);
  B(pick([0x166c91,0xc25121,0x243e6b,0xe6bb44]),u+.035*si,y+.097,v+.035*co,.266,.145,.021,a);
  for(let k=0;k<3;k++)B(iron,u+.035*si,y-.048-k*.046,v+.035*co,.246,.019,.022,a)
 }
}
batch(cube,new T.MeshLambertMaterial(),blocks);
batch(pole,new T.MeshLambertMaterial(),rods);
batch(cube,new T.MeshBasicMaterial(),lights,false);

// Loft the paint around the wheel wells, then inset the glazing and brightwork.
await Trial.paint();
function carGeometry(color,taxi){
 const parts=[],trim=(geo,c,x,y,z,w,h,d)=>parts.push([geo,c,x,y,z,w,h,d]);
 const plate=(c,...p)=>trim(cube,c,...p),oval=(c,...p)=>trim(smoothBall,c,...p);
 const curves=[];
 function loft(rows,tint){
  const points=rows.flat(2),index=[],count=rows[0].length;
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<count-1;j++){
   const a=i*count+j;index.push(a,a+1,a+count,a+count,a+1,a+count+1)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setIndex(index);g.computeVertexNormals();
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(points.length/3*2),2));
  const c=new T.Color(tint),cols=new Float32Array(points.length);
  for(let i=0;i<cols.length;i+=3)c.toArray(cols,i);
  g.setAttribute('color',new T.BufferAttribute(cols,3));curves.push(g.toNonIndexed())
 }
 function rail(a,b,c,r=.026){
  const v=V(...b).sub(V(...a)),p=V(...a).add(V(...b)).multiplyScalar(.5);
  trim(cube.clone().scale(v.length()+r,.061,r*2).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(1,0,0),v.normalize())),c,p.x,p.y,p.z,1,1,1)
 }
 const width=x=>1.031-.182*Math.pow(x/2.46,8),deck=x=>1.021-.071*x/2.43-.224*Math.pow(x/2.47,8);
 const cabin=[[-1.77,.992,.89],[-1.403,1.268,.823],[-1.013,1.492,.752],[-.818,1.562,.734],[-.41,1.607,.719],[.153,1.587,.721],[.366,1.539,.739],[.971,1.237,.832],[1.411,.968,.933]];
 
 for(const s of [-1,1]){
  const rows=[];
  for(let i=0;i<=80;i++){
   const x=-2.423+i*4.846/80,h=deck(x),w=width(x),offset=Math.abs(x)-1.542;
   const base=Math.abs(offset)<.478?.382+Math.sqrt(.478*.478-offset*offset):.237;
   rows.push([[x,base,(w-.056)*s],[x,mix(base,h,.12),(w-.004)*s],[x,mix(base,h,.49),w*s],[x,mix(base,h,.671),(w+.012)*s],[x,mix(base,h,.751),w*s],[x,h-.044,(w-.042)*s],[x,h,(w-.113)*s],[x,h+.024,.47*s],[x,h+.036,0]]);

  }
  loft(rows,color);
  for(let k=0;k<2;k++){
   const start=k?6:0,end=k?9:3;
   loft(cabin.slice(start,end).map(([x,y,z])=>[[x,y,z*s],[x,y+.039,.39*s],[x,y+.047,0]]),0x1a3b55)
  }
  loft(cabin.slice(2,7).map(([x,y,z])=>[[x,y,z*s],[x,y+.043,.49*s],[x,y+.051,0]]),color);
  loft(cabin.map(([x,y,z])=>[[x,y,z*s],[x,mix(y,.976,.71),mix(z,.971,.71)*s],[x,.974,.964*s]]),0x15344d);
  for(let j=0;j<cabin.length-1;j++){
   const [x,y,z]=cabin[j],[u,v,w]=cabin[j+1];
   rail([x,y,z*s],[u,v,w*s],color,j>1&&j<6?.041:.061)
  }
  for(const [x,y,z] of [cabin[1],cabin[4],cabin[6]])rail([x,y,z*s],[x-.095,.981,.966*s],0x12202e,.05);
  for(const x of [-1.03,.065]){
   oval(0x121d2b,x,.815,1.038*s,.345,.086,.048);plate(0xc8d1d7,x,.831,1.063*s,.256,.043,.042)
  }
  for(const x of [-.502,.91])plate(0x34424b,x,.618,1.047*s,.012,.646,.013);
  plate(0xb5c4cd,-.132,.981,.984*s,2.95,.027,.043);
  plate(0x273847,0,.307,1.01*s,2.137,.051,.051);
  plate(0x253547,.714,1.032,1.038*s,.144,.105,.273);
  oval(color,.711,1.083,1.188*s,.259,.161,.29);
  oval(0xbcdbe1,.642,1.081,1.218*s,.122,.128,.243);
  for(const x of [-1.542,1.542]){
   const arch=new T.TorusGeometry(.467,.036,5,20,PI);
   trim(arch,0x273041,x,.395,1.022*s,1,1,1);
   trim(new T.TorusGeometry(.509,.025,5,20,PI),color,x,.394,1.017*s,1,1,1);
  }
  oval(0x151f2c,2.385,.661,.632*s,.186,.195,.597);
  oval(0xf5f9ee,2.413,.668,.648*s,.166,.129,.518);
  for(let j=0;j<3;j++)oval(0xfffee8,2.467,.655,(.494+j*.111)*s,.084,.084,.09);
  oval(0xff9824,2.392,.655,.882*s,.167,.091,.083);
  oval(0x9e2020,-2.382,.782,.66*s,.163,.215,.602);
  oval(0xff3526,-2.434,.794,.663*s,.108,.124,.513);
  plate(0xffc685,-2.482,.794,.594*s,.024,.042,.204);
  for(let j=0;j<4;j++)plate(0x242c31,2.43,.332+j*.041,.655*s,.026,.019,.291);
  if(taxi){
   for(let i=0;i<10;i++)for(let j=0;j<2;j++)plate((i+j)%2?0xffdf80:0x24272b,.055+i*.072,.675+j*.072,1.046*s,.071,.071,.012)
  }
 }
 for(const k of [-1,1]){
  const cap=new RoundedBoxGeometry(.191,.466,1.834,2,.085);
  trim(cap,color,k*2.351,.475,0,1,1,1);
  trim(new RoundedBoxGeometry(.156,.23,.90,1,.058),0x112231,k*2.398,.55,0,1,1,1);
  plate(0x222b34,k*2.421,.275,0,.056,.094,1.592);
  for(let i=0;i<5;i++)plate(0x8296a3,k*2.471,.49+.039*i,0,.018,.012,.851);
  oval(0xced7d9,k*2.48,.634,0,.028,.087,.113);
  plate(0xd3dae0,k*2.465,.409,0,.031,.198,.469)
 }
 plate(0x162839,0,.263,0,4.39,.126,1.78);
 if(taxi){
  trim(new RoundedBoxGeometry(.706,.265,.681,2,.075),0xffc02f,-.067,1.788,0,1,1,1);
  plate(0x1d2c35,-.067,1.663,0,.764,.068,.701)
 }
 return mergeGeometries([composite(parts),...curves])
}
const smoothBall=new T.SphereGeometry(.5,10,6);
const tireParts=[
 [new T.TorusGeometry(.333,.092,7,26),0x17212e,0,0,0,1,1,1.61],
 [new T.CylinderGeometry(.272,.272,.206,22).rotateX(PI/2),0x263846,0,0,0,1,1,1],
 [new T.TorusGeometry(.265,.017,5,22),0xe0e6e8,0,0,.125,1,1,1],
 [smoothBall,0xced4d6,0,0,.139,.144,.144,.046]
];
for(let i=0;i<9;i++){
 const a=TAU*i/9;
 tireParts.push([cube.clone().scale(.227,.035,.034).rotateZ(a+.102),0xb7c5ca,Math.cos(a)*.151,Math.sin(a)*.151,.124,1,1,1])
}
const wheelGeometry=composite(tireParts);
const license=texture(288,122,(c,w,h)=>{c.fillStyle='#f3f2e5';c.fillRect(0,0,w,h);text(c,'CALIFORNIA',144,22,25,'#bd4129',800);text(c,'AI · 078',144,78,64,'#142b50',900)});
const cabSign=texture(192,62,(c,w,h)=>{c.fillStyle='#ffcd29';c.fillRect(0,0,w,h);text(c,'TAXI',w*.5,h*.54,52,'#101d26',900)});
const cars=[],carMat=new T.MeshPhongMaterial({vertexColors:true,shininess:44,specular:0x666765,side:T.DoubleSide});
const carGeos=new Map();
function paintCars(texture){
 carMat.envMap=texture;
 carMat.combine=T.MixOperation;
 carMat.reflectivity=.092;
 carMat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_fragment>', `
   float windshield=step(vColor.r*1.76,vColor.b)*step(.021,vColor.b);
   float strength=.026+windshield*.249;
   vec3 wr=reflect(normalize(vViewPosition)*-1.,normal);
   vec3 env=textureCube(envMap,inverseTransformDirection(wr,viewMatrix)).rgb;
   outgoingLight=mix(outgoingLight,env,strength);
  `)
 }
}
function car(x,z,rot,col,moving=0){
 const taxi=col===0xffb513,root=group(scene,x,.018,z),model=group(root);
 root.rotation.y=rot;
 if(!carGeos.has(col))carGeos.set(col,carGeometry(col,taxi));
 mesh(model,carGeos.get(col),carMat,0,0,0);shade(root,0,.05,0,7.2,3.8);
 if(taxi){
  for(const side of [-1,1]){
   decal(model,cabSign,-.067+.362*side,1.8,0,.563,.19).rotation.y=PI/2*side;
   decal(model,cabSign,-.067,1.8,.345*side,.594,.19).rotation.y=side===1?0:PI
  }
 }
 for(const j of [-1,1])decal(model,license,2.486*j,.414,0,.432,.183).rotation.y=PI/2*j;
 const tires=new T.InstancedMesh(wheelGeometry,new T.MeshPhongMaterial({vertexColors:true,shininess:45,side:T.DoubleSide}),4);
 root.add(tires);tires.castShadow=tires.receiveShadow=true;
 cars.push({root,tires,model,x,z,rot,moving,tilt:0,speed:0,taxi})
}
car(-6.8,12.7,.02,0xffb513);
car(1.25,12.69,-.037,0xf9fbff);
car(-14.8,12.68,0,0x218ed3);
car(16.04,1.14,PI/2,0xfaf7ef);
await Trial.paint();
car(16.1,-6.1,PI/2,0x286cbc);
car(16.16,-18,PI/2,0xffb513);
car(9.75,23.83,.13,0xffb513);
car(26.48,6.21,-PI/2,0xffb513);
car(26.48,-2.4,-PI/2,0xe74432);
car(26.48,-15,-PI/2,0xf9fbff);
await Trial.paint();
car(6.73,19.97,0,0xe44531,4.6);
car(-22,19.97,0,0xf3f8ff,5.8);
car(29,16.17,PI,0xffb513,-6.32);
car(-26,16.17,PI,0xe9f6ff,-6.65);
function updateCars(t,dt){
 for(const car of cars){
  if(car.moving)car.root.position.x=(((car.x+t*car.moving+78)%156)+156)%156-78;
  if(car.moving||!t){
   for(let i=0;i<4;i++){
    const k=i%2?1:-1;
    const m=new T.Matrix4().makeRotationY(k>0?0:PI).multiply(new T.Matrix4().makeRotationZ(-k*t*Math.abs(car.moving)/.425));
    m.setPosition(i<2?1.542:-1.542,.417,k*.934);car.tires.setMatrixAt(i,m)
   }
   car.tires.instanceMatrix.needsUpdate=true
  }
  if(car.tilt||car.speed){
   car.speed-=car.tilt*114*dt;
   car.speed*=Math.exp(-dt*6.4);car.tilt=clamp(car.tilt+car.speed*dt,-.081,.081);
   car.model.rotation.x=car.tilt;car.model.position.y=-Math.abs(car.tilt)*.58
  }
 }
}
updateCars(0,0);
export {reflection,updateCars,cars,paintCars};

const signalMap=texture(96,96,c=>{
 const g=c.createRadialGradient(48,48,3,48,48,48);
 g.addColorStop(0,'#fff');g.addColorStop(.19,'#fff08ed5');g.addColorStop(.57,'#ff940076');g.addColorStop(1,'#ff650000');c.fillStyle=g;c.fillRect(0,0,96,96)
});
const hazards=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:signalMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),cars.length*4);
const leafGeo=new T.OctahedronGeometry(.5);
const falling=new T.InstancedMesh(leafGeo,new T.MeshLambertMaterial({color:0x97d646,emissive:0x234e0c,side:T.DoubleSide}),208);
for(const item of [hazards,falling]){scene.add(item);item.count=0;item.frustumCulled=false}
const stamp=new T.Object3D();
let disturbed=false;
export function streetImpact(age,hit,heavy){
 const live=age>=0&&age<(heavy?4.46:3.09);
 if(!disturbed&&!live)return;
 disturbed=live;falling.count=hazards.count=0;
 const decay=t=>t<0?0:Math.exp(-4.01*t);
 for(const car of cars){
  const t=age-Math.hypot(car.x-hit.x,car.z-hit.z)/45;
  const jolt=u=>decay(u)*Math.sin(u*23.2);
  const force=live?(jolt(t)+(heavy?.85*jolt(t-1.45)+.62*jolt(t-2.58):0)):0;
  car.model.position.y=(heavy?.417:.325)*Math.max(0,force)-Math.abs(car.tilt)*.43;
  car.model.rotation.z=force*.114;car.model.rotation.x=car.tilt+force*.135;
  if(!live||!car.taxi||t<0||t>(heavy?3.24:2.28)||t%.54>.248)continue;
  car.model.updateWorldMatrix(true,false);
  for(const side of [-1,1])for(const end of [-1,1]){
   stamp.position.set(2.465*end,end>0?.696:.778,.826*side).applyMatrix4(car.model.matrixWorld);
   stamp.quaternion.copy(cam.quaternion);
   stamp.scale.setScalar(1.296+.276*Math.sin(t*17));stamp.updateMatrix();hazards.setMatrixAt(hazards.count++,stamp.matrix)
  }
 }
 const mat=crown.instanceMatrix.array;
 for(let i=0;i<leaves.length;i++){
  const [,x,y,z]=leaves[i],d=Math.hypot(x-hit.x,z-hit.z),u=age-d/54;
  const w=a=>decay(a*.53)*Math.sin(a*31.3+.045*i);
  const shake=live?(w(u)+(heavy?.847*w(u-1.302)+.526*w(u-2.58):0)):0;
  mat[16*i+12]=x+.53*shake;mat[16*i+13]=y+.15*shake;mat[16*i+14]=z+.22*shake;
  if(!live||i%4||u<0||falling.count>=208)continue;
  const t=u-(i%9)*.036;if(t<=0||t>2.4)continue;
  const scale=(.233+.14*Math.cos(4*i))*(1-smooth(t/2.4));
  stamp.position.set(x+Math.sin(i*7)*t*1.81+Math.sin(t*9+i)*.52,y+t*1.18-t*t*1.73,z+Math.cos(2*i)*t*2.75);
  stamp.scale.set(scale*1.86,scale*.98,scale*.19);stamp.rotation.set(t*8+i,t*5,i+3*t);
  stamp.updateMatrix();falling.setMatrixAt(falling.count++,stamp.matrix)
 }
 crown.instanceMatrix.needsUpdate=true;falling.instanceMatrix.needsUpdate=true;hazards.instanceMatrix.needsUpdate=true
}

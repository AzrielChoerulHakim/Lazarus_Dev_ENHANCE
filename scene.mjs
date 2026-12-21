import {harbour} from './harbour.mjs';
import * as T from 'three';
export async function build(host,works,request){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 const world=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.1,240);
 world.fog=new T.FogExp2(0x754569,.014);
 world.background=new T.Color(0x331c44);
 let seed=33;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function texture(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
 }
 const block=new T.BoxGeometry(),plane=new T.PlaneGeometry();
 function mesh(geo,mat,x,y,z,w,h,d=1){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);world.add(m);return m
 }
 const solid=color=>new T.MeshBasicMaterial({color});
 const windows=Array.from({length:6},()=>new T.MeshBasicMaterial({map:texture(128,512,(g,w,h)=>{
  g.fillStyle='#100e20';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=9)for(let x=2;x<w;x+=9){
   g.fillStyle=rand()<.78?'#241c32':['#ffc391','#b8b3ff','#ff679a','#70587b'][Math.floor(rand()*4)];g.fillRect(x,y,6,4)
  }
 })}));
 const haze=texture(128,128,g=>{const a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'white');a.addColorStop(.22,'#ffffff65');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,128,128)});
 function flare(x,y,z,size,color,opacity){
  const s=new T.Sprite(new T.SpriteMaterial({map:haze,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  s.position.set(x,y,z);s.scale.setScalar(size);world.add(s);return s
 }
 const dark=solid(0x110e1a);
 // Six window textures, one instanced draw each, including reflections.
 const towers=windows.map(material=>{
  const group=new T.InstancedMesh(block,material,50);
  group.count=0;world.add(group);return group;
 });
 const tower=new T.Object3D();
 for(let i=0;i<145;i++){
  const x=rand()*170-85,z=-10-rand()*80,h=7+rand()*36,w=2+rand()*6;
  const group=towers[i%6];
  for(const side of [1,-1]){
   tower.position.set(x,side*h/2,z);tower.scale.set(w,h,w);
   tower.rotation.x=side<0?Math.PI:0;tower.updateMatrix();
   group.setMatrixAt(group.count++,tower.matrix);
  }
  if(i%3===0){mesh(block,dark,x,h+.7,z,.09,1.4,.09);flare(x,h+1.5,z,2,0xff1558,1)}
 }
 const water=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0}},
 vertexShader:'varying vec3 pos; void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec3 pos;uniform float time;
 void main(){
 float ripple=sin(pos.z*44.+sin(pos.x*2.4+time)+time*2.)*.5+.5;
 float lane=pow(abs(cos((pos.x+.12*ripple)*.449)),12.);
 float fade=exp(-abs(pos.z)*.12);
 vec3 tint=mix(vec3(.012,.006,.024),vec3(.74,.16,.41),lane*ripple*fade*.52);
 gl_FragColor=vec4(tint,.43+.22*ripple);
 #include <colorspace_fragment>
 }`});
 mesh(plane,water,0,0,0,420,420).rotation.x=-Math.PI/2;
 const gold=solid(0xffcb9b);
 mesh(block,dark,0,1,-6,150,.42,1);mesh(block,gold,0,1.23,-6,150,.045,1);
 for(let i=-15;i<=15;i++)mesh(block,dark,i*5,.5,-6,.3,1,.6);
 const maps=await Promise.all(works.map(async el=>{
  const img=el.querySelector('img');
  if(img){await img.decode();const m=new T.Texture(img);m.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;return m}
  return texture(960,600,g=>{g.fillStyle='#f6e6d0';g.fillRect(0,0,960,600);g.textAlign='center';g.fillStyle='#63283b';g.font='italic 115px Georgia';g.fillText('Nara & Bima',480,325);g.font='26px serif';g.fillText('UNDANGAN PERNIKAHAN',480,190)})
 }));
 const glints=[];
 for(let j=0;j<34;j++){
  const x=rand()*46-23;
  glints.push(flare(x,1.5+rand()*.25,-5.5,rand()*1.3+.25,0xffbb76,.85))
 }
 for(let j=0;j<11;j++){
  const glow=flare(rand()*64-32,2+rand()*7,-10-rand()*13,15,0xff84bd,.24);
  glow.scale.y*=.35
 }
 const signs=[],colors=[0xff338b,0x55ceff,0xff9c45,0xff88ba];
 const positions=[-10.5,-3.5,3.5,10.5];
 for(let i=0;i<4;i++){
  const x=positions[i],h=6+i*2.1,z=i%2?-1:0,neon=solid(colors[i]);
  mesh(block,windows[i],x,h/2,z-1.7,5.6,h,3);
  for(let j=0;j<5;j++){
   mesh(block,dark,x-2.56+j*1.28,h/2,z-.13,.08,h,.14)
  }
  for(let j=0;j<h;j+=1.2)mesh(block,dark,x,j,z-.12,5.58,.085,.16);
  mesh(block,windows[i],x,-h/2,z-1.7,5.6,-h,3);
  for(let j=0;j<3;j++)mesh(block,dark,x,h+j*.35,z-1.7,5-j,.35,2.6-j*.4);
  const aspect=maps[i].image.width/maps[i].image.height,ph=5.3/aspect,y=ph/2+.75+i*.35;
  const screen=mesh(plane,new T.MeshBasicMaterial({map:maps[i]}),x,y,z,5.3,ph);
  maps[i].center.set(.5,.5);
  const rim=flare(x,y,z-.04,10,colors[i],.49);rim.scale.y=ph*2.4;
  const shine=flare(x,y+ph/2,z+.2,2.4,colors[i],.8);
  mesh(plane,new T.MeshBasicMaterial({map:maps[i],transparent:true,opacity:.45}),x,-y,z,5.3,-ph);
  for(const side of [-1,1]){
   mesh(block,neon,x+side*2.8,h/2,z, .062,h,.085);
   mesh(block,neon,x,y+side*(ph/2+.08),z,5.6,.06,.08);
   flare(x+side*2.8,y+ph/2,z+.12,2.6,colors[i],.84);
   flare(x+side*2.8,.18,z+.3,3,colors[i],.68);
  }
  signs.push({x,y,z,ph,neon,shine,screen})
 }
 const rain=new Float32Array(1800);
 for(let i=0;i<rain.length;i+=6){let x=rand()*50-25,y=rand()*25,z=rand()*25;rain.set([x,y,z,x+.015,y-.22,z],i)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(rain,3));
 const streaks=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffcfee,transparent:true,opacity:.24}));world.add(streaks);
 const updateHarbour=harbour(world,block,plane,haze);
 host.append(renderer.domElement);
 let width,height;
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h||(w===width&&h===height))return;
  width=w;height=h;
  const ratio=Math.min(devicePixelRatio,w<=760?1.3:1.5,Math.sqrt(1800000/(w*h)));
  renderer.setDrawingBufferSize(w,h,ratio);
  cam.aspect=w/h;cam.updateProjectionMatrix();request();
 }
 new ResizeObserver(resize).observe(host);resize();
 return (v,burst,lift=0)=>{
  resize();
  const d=Math.max(24,35/cam.aspect),zoom=Math.max(7.4,7.15/cam.aspect);
  const stops=[{x:0,y:6,z:d,aim:6+d*.085},...signs.map(s=>({...s,z:s.z+zoom,aim:s.y-.055*zoom}))];
  const pulse=Math.pow(Math.max(0,Math.sin(Math.PI*6*v)),4); signs.forEach(s=>s.neon.color.setHex(colors[signs.indexOf(s)]).multiplyScalar(1+2*pulse));
  const i=Math.floor(v),a=stops[i],b=stops[Math.min(4,i+1)],mix=k=>a[k]+(b[k]-a[k])*(v-i);
  cam.position.set(mix('x')+burst*1.2,mix('y')+burst*2.7,mix('z')+burst*(i?6:0));
  cam.lookAt(mix('x'),mix('aim'),0);cam.rotateZ(burst*(i%2?-.105:.105));
  // Climb above the highest roof before crossing the waterfront.
  if(lift){
   const u=lift*lift*(3-2*lift);
   cam.position.x*=1-u;
   cam.position.y+=137*u;
   cam.position.z+=18*Math.sin(u*Math.PI)-u*28;
   cam.lookAt(mix('x')*(1-u),mix('aim')*(1-u)+u*5,-40*u);
   cam.rotateZ(-.17*Math.sin(Math.PI*u));
  }
  cam.fov=48+burst*10;cam.updateProjectionMatrix();
  world.fog.density=.006+.002*Math.max(0,1-v);
  const time=performance.now()/1000;
  water.uniforms.time.value=time;
  updateHarbour(time);
  glints.forEach((g,j)=>g.material.opacity=.63+.26*Math.sin(time*2+j));
  signs.forEach((s,j)=>{
   const focus=Math.max(0,1-Math.abs(v-1-j)*3);
   const scale=1-focus*.045*(1+Math.sin(time*1.35));
   maps[j].repeat.setScalar(scale);
   s.shine.position.x=s.x+2.7*Math.sin(time*.8+j);
   s.shine.material.opacity=.6+burst*.4;
  });
  const coords=geo.attributes.position;
  for(let i=0;i<rain.length;i+=6){
   const y=((i*1.37-time*(6+i%5))%25+25)%25;
   rain[i+1]=y;rain[i+4]=y-.15-burst*.85
  }
  coords.needsUpdate=true;
  streaks.position.y=-v*1.5;streaks.material.opacity=(.21+.35*burst)*(1-lift);
  renderer.render(world,cam)
 }
}

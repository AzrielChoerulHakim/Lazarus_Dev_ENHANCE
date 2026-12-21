import {InstancedMesh,MeshBasicMaterial,AdditiveBlending,DynamicDrawUsage,Object3D,Color} from 'three';
// World units match the four quayside billboards. Share one draw call for
// moving solids and one additive batch for lamps, wakes and reflected light.
export function harbour(world,block,plane,haze){
 const solids=new InstancedMesh(block,new MeshBasicMaterial(),1250);
 const lights=new InstancedMesh(plane,new MeshBasicMaterial({
  map:haze,depthWrite:false,transparent:true,blending:AdditiveBlending
 }),260);
 for(const batch of [solids,lights]){
  batch.frustumCulled=false;
  batch.instanceMatrix.setUsage(DynamicDrawUsage);
  world.add(batch);
 }
 const pose=new Object3D(),tint=new Color();
 function part(batch,x,y,z,w,h,d,color,angle=0){
  const i=batch.count++;
  pose.position.set(x,y,z);
  pose.rotation.z=angle;
  pose.scale.set(w,h,d);
  pose.updateMatrix();
  batch.setMatrixAt(i,pose.matrix);
  batch.setColorAt(i,tint.setHex(color));
 }
 const box=(...p)=>part(solids,...p);
 const glow=(x,y,z,w,h,c)=>part(lights,x,y,z,w,h,1,c);
 const wrap=(x,width)=>((x%width)+width)%width-width/2;
 const paint=[0x436380,0xa5324d,0xe99543,0x573765,0x547978,0xd9bfaa];
 const night=0x100c1b,warm=0xffc787,white=0xffeee2;
 solids.count=lights.count=0;
 box(0,.06,.7,80,.14,1.45,0x241726);
 box(0,.135,1.36,80,.025,.14,0x804760);
 box(0,.075,1.43,80,.022,.02,0xff9665);
 for(let j=-15;j<=15;j++){
  const x=j*2.45;
  box(x,.415,1.33,.021,.57,.021,night);
  box(x,.70,1.33,.13,.045,.055,warm);
  glow(x,.70,1.37,.8,.7,warm);
  glow(x,-.28,1.46,.22,1.08,0x874326);
  box(x,.138,.61,.61,.008,.024,0xc48471);
 }
 // Elevated track set back behind the shopfronts.
 box(0,5.2,-5.8,120,.16,.85,night);
 box(0,5.22,-5.35,120,.034,.03,0xb685bf);
 for(let x=-55;x<56;x+=5)box(x,2.6,-5.8,.21,5.2,.36,night);
 const fixed=[solids.count,lights.count];
 return function update(t){
  [solids.count,lights.count]=fixed;
  for(let i=0;i<32;i++){
   const dir=i%2?1:-1;
   const x=wrap(Math.floor(i/2)*4+Math.sin(i*6.7)*.76+dir*t*(dir>0?2.2:1.75)+2,64);
   const z=dir>0?.43:.86;
   const c=paint[i%paint.length];
   box(x,.221,z,.66,.112,.248,c);
   box(x-.045*dir,.303,z,.37,.085,.206,night);
   box(x-.045*dir,.35,z,.38,.017,.21,c);
   box(x,.301,z+.106,.13,.05,.006,0x947082);
   for(const side of [-1,1]){
    const col=side>0?white:0xff2337;
    const x1=x+dir*side*.31;
    box(x1,.227,z+.126,.066,.043,.012,col);
    glow(x1,.23,z+.15,.57,.33,col);
    glow(x1-dir*.09,-.16,1.55,.31,.86,side>0?0x836158:0x8a1537);
   }
  }
  for(let i=0;i<58;i++){
   const dir=i%3?1:-1;
   const pace=.21+.095*(i%5);
   const x=wrap(i*13.747+dir*t*pace,48);
   const swing=Math.sin(t*pace*17+i);
   const y=.303+.009*Math.abs(swing);
   const z=1.16+.045*(i%4);
   box(x,y,z,.064,.145,.045,i%3?night:paint[i%6]);
   box(x,y+.106,z,.053,.065,.05,0x271625);
   for(const l of [-1,1])box(x+l*swing*.021,.19,z,.023,.116,.032,night,l*swing*.36);
  }
  // Train and ferry travel at different depths and speeds.
  const train=wrap(t*4.4+41,93);
  for(let j=0;j<6;j++){
   const x=train-j*3.38;
   box(x,5.66,-5.8,3.28,.67,.69,0x675976);
   box(x,5.5,-5.44,3.27,.075,.02,0xc03968);
   for(let n=0;n<9;n++)box(x-1.36+n*.34,5.74,-5.44,.256,.24,.018,n%4?warm:white);
  }
  glow(train+1.61,5.68,-5.36,1.7,1.1,white);
  for(let j=0;j<2;j++){
   const x=wrap(30+j*30+t*1.08,60),z=3.1+.32*j;
   const y=.135+.022*Math.sin(2.6*t+j);
   box(x,y,z,2.05,.24,.54,0x171322);
   box(x,y+.12,z,2.05,.04,.55,0xff7949);
   box(x-.05,y+.25,z,1.49,.23,.45,0x50324a);
   for(let k=0;k<7;k++){
    const sx=x-.69+k*.21;
    box(sx,y+.26,z+.23,.155,.12,.014,warm);
    glow(sx,-.19,z+.3,.18,.81,0x914937);
   }
   box(x-.05,y+.39,z,1.69,.036,.5,0xdbb5a3);
   glow(x+.96,y+.18,z+.28,.62,.52,white);
   glow(x-1.76,.025,z+.33,3.1,.14,0x9d9aaa);
  }
  for(const batch of [solids,lights]){
   batch.instanceMatrix.needsUpdate=true;
   batch.instanceColor.needsUpdate=true;
  }
 };
}

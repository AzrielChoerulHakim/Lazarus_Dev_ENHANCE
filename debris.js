// A shallow, independent depth field behind the selectable planets.
// Irregular triangulated rocks share a single low-resolution canvas.
export function debris(host){
 const layer=document.createElement('div');
 layer.className='debris';
 layer.setAttribute('aria-hidden','true');
 const canvas=document.createElement('canvas');
 layer.append(canvas);
 host.prepend(layer);
 const g=canvas.getContext('2d');
 if(!g)return ()=>{};
 let seed=339;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const tau=Math.PI*2;
 function rock(){
  const vertices=[[0,-.84,0]],faces=[];
  for(let j=0;j<3;j++){
   for(let k=0;k<7;k++){
    const a=tau*(k+j*.43)/7;
    const r=(j===1?1:.71)*(.72+.49*random());
    vertices.push([Math.cos(a)*r,(j-1)*.49+random()*.16,Math.sin(a)*r]);
   }
  }
  vertices.push([.13,.91,.05]);
  for(let k=0;k<7;k++){
   const a=k+1,b=(k+1)%7+1;
   faces.push([0,b,a],[a,b,a+7],[a+7,b,b+7],[a+7,b+7,a+14],[a+14,b+7,b+14],[a+14,b+14,22]);
  }
  return {vertices,faces};
 }
 const stones=Array.from({length:25},(_,i)=>({
  ...rock(),x:random(),y:random(),depth:i%6===0?.94:.14+random()*.55,
  phase:random()*tau,spin:(random()-.5)*.61
 }));
 function drawStone(stone,x,y,r,t){
  const a=stone.phase+t*stone.spin,c=Math.cos(a),s=Math.sin(a);
  const pts=stone.vertices.map(([u,v,z])=>[u*c-z*s,v*.87+(z*c+u*s)*.49,(z*c+u*s)*.87-v*.49]);
  g.save();g.translate(x,y);g.rotate(a*.46);g.scale(r,r*.76);
  g.lineWidth=.65/r;
  for(const [i,j,k] of stone.faces){
   const [ax,ay,az]=pts[i],[bx,by,bz]=pts[j],[cx,cy,cz]=pts[k];
   const nx=(by-ay)*(cz-az)-(bz-az)*(cy-ay);
   const ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az);
   const nz=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
   if(nz>=0)continue;
   const sun=Math.max(0,(nx*.5+ny*.8-nz*.2)/Math.hypot(nx,ny,nz));
   g.strokeStyle=g.fillStyle='rgb('+(36+137*sun)+','+(29+90*sun)+','+(52+98*sun)+')';
   g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.lineTo(cx,cy);g.closePath();g.fill();g.stroke();
  }
  g.restore();
 }
 function comet(x,y,length,angle,r){
  g.save();g.translate(x,y);g.rotate(angle);
  for(const side of [-1,1]){
   const tail=g.createLinearGradient(-length,0,0,0);
   tail.addColorStop(0,'transparent');
   tail.addColorStop(.72,side<0?'#7db8ff55':'#f06dbe44');
   tail.addColorStop(1,'#fff4e8');
   g.fillStyle=tail;g.beginPath();g.moveTo(0,-r*.56);
   g.quadraticCurveTo(-length*.48,-r*1.4,-length,side*r*4);
   g.lineTo(-length,side*r*1.5);g.lineTo(0,r*.75);g.fill();
  }
  const halo=g.createRadialGradient(0,0,0,0,0,r*6);
  halo.addColorStop(0,'white');halo.addColorStop(.18,'#d5efffff');
  halo.addColorStop(.44,'#8fc5ff55');halo.addColorStop(1,'#96adff00');
  g.fillStyle=halo;g.fillRect(-6*r,-6*r,12*r,12*r);g.restore();
 }
 let elapsed=0,previous=0;
 return (now,w,h,travel,approach,push)=>{
  if(push>=.99||approach>.65){
   layer.hidden=true;previous=0;return;
  }
  layer.hidden=false;
  elapsed+=previous?Math.min(.1,(now-previous)/1000):0;
  previous=now;
  const d=Math.min(1.4,devicePixelRatio,1250/w);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  g.setTransform(d,0,0,d,0,0);
  g.clearRect(0,0,w,h);
  const fade=(1-push)*Math.max(0,1-approach/.65);
  const unit=Math.min(w,h);
  for(const stone of stones.slice(0,w<600?15:25)){
   const {depth,phase}=stone;
   const x=((stone.x+elapsed*.011*depth-travel*.09*depth+8)%1)*(w+60)-30;
   const y=h*(.08+.81*stone.y+.063*Math.sin(elapsed*.14+phase+travel*.32));
   g.globalAlpha=fade*(.38+.57*depth);
   drawStone(stone,x,y,unit*(.006+.029*depth**3),elapsed);
  }
  const cycle=elapsed+.22;
  const u=(cycle%10)/4.2;
  if(u<1){
   const lane=Math.floor(cycle/10)%3;
   const slope=[.57,.21,.46][lane];
   g.globalAlpha=fade*Math.min(1,u*6,(1-u)*6);
   comet(w*(1.14-1.35*u),h*(.04+.09*lane+u*slope),
    Math.min(w*.39,235),Math.atan2(h*slope,-1.35*w),Math.max(2,unit*.0075));
  }
 };
}

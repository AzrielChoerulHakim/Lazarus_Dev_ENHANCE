// Seeded skyline, rendered at resize. Camera and weather are composited separately.
export function city(host){
 const canvas=document.createElement('canvas'), brush=canvas.getContext('2d');
 if(!brush)return;
 canvas.className='city';canvas.setAttribute('aria-hidden','true');host.prepend(canvas);
 const layer=document.createElement('canvas'),g=layer.getContext('2d');
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 let w,h,visible=false,frame=0,last=-100,travel=0;
 function rebuild(){
  const ratio=Math.min(1.5,devicePixelRatio,1800/Math.max(1,host.clientWidth));
  w=canvas.width=layer.width=Math.round(host.clientWidth*ratio);
  h=canvas.height=layer.height=Math.round(host.clientHeight*ratio);
  if(!w||!h)return;
  let seed=785;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const base=Math.round(h*.74);
  const sky=g.createLinearGradient(0,0,0,h);
  ['#100c1d','#412440','#a85b85','#361931','#0a0810'].forEach((c,i)=>sky.addColorStop(i/4,c));
  g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let k=0;k<4;k++){
   for(let x=-10;x<w;){
    const size=(.025+random()*.06)*Math.min(w,h)*(1+k*.28);
    const y=base-h*(.08+random()*.53)*(1-.12*k);
    g.fillStyle=['#53304e','#38223e','#24162f','#140f21'][k];g.fillRect(x,y,size,base-y);
    g.fillStyle='#09081388';g.fillRect(x,y,size*.22,base-y);
    const step=Math.max(4,size/9);
    for(let a=x+2;a<x+size-2;a+=step)for(let b=y+4;b<base;b+=step*1.5){
     if(random()<.69)continue;
     g.fillStyle=['#ffdbaa88','#cbb5ff66','#ff80bf99','#ffffff40'][Math.floor(random()*4)];
     g.fillRect(a,b,step*.46,step*.63);
    }
    if(random()<.5){g.fillStyle='#ff398d';g.shadowColor='#ff1078';g.shadowBlur=9;g.fillRect(x+size*.5,y-4,3,4);g.shadowBlur=0}
    x+=size+random()*6;
   }
  }
  g.fillStyle='#ff96c4';g.fillRect(0,base,w,2);
  g.save();g.translate(0,base*2);g.scale(1,-1);g.globalAlpha=.52;
  g.drawImage(layer,0,0,w,base,0,0,w,base);g.restore();
  for(let i=0;i<450;i++){g.fillStyle=random()<.5?'#08051566':'#ed95cd15';g.fillRect(random()*w,base+random()*(h-base),random()*w*.15,random()*2)}
  paint(0);
 }
 function paint(t){
  if(!w||!h)return;
  const z=1.04+.045*Math.sin(travel*Math.PI)**2;
  brush.drawImage(layer,(w-w*z)/2-Math.sin(travel*2)*w*.016,(h-h*z)/2,w*z,h*z);
  if(quiet.matches)return;
  brush.strokeStyle='#f8dafa35';brush.beginPath();
  for(let i=1;i<=100;i++){
   const x=(i*137.33)%w,y=(i*83.6+t*(.24+i%4*.08))%h;
   brush.moveTo(x,y);brush.lineTo(x-2,y+8+i%16);
  }
  brush.stroke();
 }
 function loop(t){if(t-last>40){paint(t);last=t}frame=requestAnimationFrame(loop)}
 function sync(){cancelAnimationFrame(frame);if(visible&&!document.hidden&&!quiet.matches)frame=requestAnimationFrame(loop);else paint(0)}
 new ResizeObserver(rebuild).observe(host);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(host);
 document.addEventListener('visibilitychange',sync);quiet.addEventListener('change',sync);
 return n=>{travel=n};
}

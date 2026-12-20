import {city} from './city.mjs';
import {clamp,exhibitState} from './motion.mjs';
const gallery=document.querySelector('.showroom'),journey=gallery.querySelector('.journey'),stage=gallery.querySelector('.stage'),items=[...gallery.querySelectorAll('.exhibit')],nav=gallery.querySelector('.stage-nav'),buttons=[...nav.querySelectorAll('button')];
city(document.querySelector('.hero'));
const move=city(stage);
const spacious=matchMedia('(min-width: 320px) and (min-height: 610px) and (prefers-reduced-motion: no-preference)');
let queued=0,active=-1;
function draw(){
 queued=0;if(!gallery.classList.contains("spatial"))return;
 const rect=journey.getBoundingClientRect(),p=clamp(-rect.top/Math.max(1,rect.height-stage.offsetHeight)),state=exhibitState(p,items.length);
 move?.(state.camera);
 stage.style.setProperty('--light',['#ff3996','#92caff','#ffb765','#ff96c4'][state.active]);
 items.forEach((el,i)=>{const d=i-state.camera,abs=Math.abs(d);el.style.setProperty('--x',d*innerWidth*(innerWidth<761?.96:.79)+'px');el.style.setProperty('--y',abs*48+'px');el.style.setProperty('--z',-abs*(innerWidth<761?185:390)+'px');el.style.setProperty('--rotation',clamp(d,-1,1)*-25+'deg');el.style.setProperty('--opacity',Math.max(0,1-abs*.65));});
 if(active!==state.active){active=state.active;items.forEach((el,i)=>{el.classList.toggle('active',i===active);el.inert=i!==active;});buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===active)));}
}
function request(){if(!queued)queued=requestAnimationFrame(draw);}
function sync(){const enabled=spacious.matches&&parseFloat(getComputedStyle(document.documentElement).fontSize)<=18;gallery.classList.toggle("spatial",enabled);nav.hidden=!enabled;active=-1;if(enabled)request();else items.forEach(el=>{el.inert=false;el.classList.remove('active');el.removeAttribute('style');});}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{const top=scrollY+journey.getBoundingClientRect().top;scrollTo({top:top+i/(items.length-1)*(journey.offsetHeight-stage.offsetHeight),behavior:'smooth'});}));
addEventListener('scroll',request,{passive:true});addEventListener('resize',sync,{passive:true});spacious.addEventListener('change',sync);sync();
// Original projected metallic ribbon mesh; no external runtime, no texture downloads.
const canvas=document.querySelector('#ribbon'),ctx=canvas.getContext('2d'),obj=canvas.parentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)');
let visible=true,raf=0,dirty=true;
const resize=new ResizeObserver(()=>{dirty=true;renderStill();});resize.observe(obj);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();else stop();}).observe(obj);
function stop(){cancelAnimationFrame(raf);raf=0;}
function start(){if(!raf&&visible&&!document.hidden&&!reduce.matches)raf=requestAnimationFrame(tick);}
function tick(t){raf=0;render(t*.00035);start();}
function renderStill(){if(ctx&&dirty)render(.5);}
function render(angle){
 const w=obj.clientWidth,h=obj.clientHeight;if(!w||!h||!ctx)return;
 if(dirty){const d=Math.min(devicePixelRatio||1,1.6);canvas.width=w*d;canvas.height=h*d;dirty=false;obj.classList.add('ready');}
 const cw=canvas.width,ch=canvas.height,scale=Math.min(cw,ch)*.30;
 ctx.clearRect(0,0,cw,ch);
 const a=angle*.7+.2,ca=Math.cos(a),sa=Math.sin(a);
 function vertex(t,v){const r=1+.23*Math.cos(3*t),tw=t*1.5;let x=(r+v*Math.cos(tw))*Math.cos(t),y=(r+v*Math.cos(tw))*Math.sin(t),z=.28*Math.sin(3*t)+v*Math.sin(tw);
 const nx=x*ca+z*sa,nz=-x*sa+z*ca;const ny=y*.94-nz*.34,zz=y*.34+nz*.94;const k=3.8/(3.8+zz);
 return {x:cw*.5+nx*scale*k,y:ch*.48-ny*scale*k,z:zz,nx,ny};}
 const facets=[],N=108,M=9;
 for(let i=0;i<N;i++){const t=i/N*Math.PI*2,u=(i+1)/N*Math.PI*2;for(let j=0;j<M;j++){let v=-.37+j/M*.74,vv=-.37+(j+1)/M*.74;const p=[vertex(t,v),vertex(u,v),vertex(u,vv),vertex(t,vv)];const depth=p.reduce((s,q)=>s+q.z,0)/4;const shine=Math.pow(Math.max(0,Math.sin(t*2.2+a*1.8+j*.29)),6);const lum=.26+.35*Math.max(0,Math.cos(t*2-a))+.62*shine;const red=Math.min(255,Math.round(105+155*lum)),green=Math.round(4+172*shine+33*lum),blue=Math.round(54+125*lum+55*shine);facets.push({p,depth,color:'rgb('+red+','+green+','+blue+')'});}}
 facets.sort((a,b)=>b.depth-a.depth);for(const f of facets){ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle=f.color;ctx.lineWidth=.7;ctx.stroke();}
}
document.addEventListener('visibilitychange',()=>document.hidden?stop():start());reduce.addEventListener('change',()=>{stop();render(.5);start()});if(ctx){render(.5);start();}

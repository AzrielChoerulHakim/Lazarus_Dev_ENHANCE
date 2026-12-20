const flight=document.querySelector('.flight'),sky=document.querySelector('.sky'),arrival=document.querySelector('.arrival'),guide=document.querySelector('.guide'),caption=document.querySelector('.caption');
const works=[...document.querySelectorAll('.exhibit')];
const mode=matchMedia('(min-height:600px) and (prefers-reduced-motion:no-preference)');
const clamp=x=>Math.max(0,Math.min(1,x));
let render,active=-2,anim,handle;
const controls=works.map((el,i)=>{
 const b=document.createElement('button');b.textContent=['Karya','CV','Usaha','Wedding'][i];
 b.onclick=()=>go(i+1);guide.querySelector('.steps').append(b);return b
});
const span=()=>flight.offsetHeight-sky.offsetHeight;
function go(n){
 const from=scrollY,to=flight.offsetTop+span()*n/4,start=performance.now();
 cancelAnimationFrame(anim);
 function fly(now){
  const t=clamp((now-start)/1250);
  scrollTo(0,from+(to-from)*t*t*(3-2*t));
  if(t<1)anim=requestAnimationFrame(fly)
 }
 anim=requestAnimationFrame(fly)
}
guide.querySelector('button').onclick=()=>go(0);
for(const link of document.querySelectorAll('[href="#exhibits"]'))link.onclick=e=>{if(document.body.classList.contains('flying')){e.preventDefault();go(1)}};
for(const event of ['wheel','touchstart','keydown'])addEventListener(event,()=>cancelAnimationFrame(anim),{passive:true});
function draw(){
 handle=0;if(!document.body.classList.contains('flying'))return;
 if(flight.getBoundingClientRect().bottom<=0)return;
 const p=clamp((scrollY-flight.offsetTop)/span())*4;
 const k=Math.floor(p),f=clamp((p-k-.19)/.62),t=f*f*(3-2*f),v=k+t;
 render(v,Math.sin(Math.PI*t));
 const i=Math.round(v)-1;
 arrival.style.opacity=clamp(1-v*2);caption.style.opacity=clamp(1-Math.abs(v-i-1)*3);
 if(i!==active){
  active=i;arrival.hidden=i>=0;guide.hidden=caption.hidden=i<0;
  controls.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));
  if(i>=0){const el=works[i];caption.querySelector('p').textContent=el.querySelector('p').textContent;
   caption.querySelector('h2').textContent=el.querySelector('h3').textContent;
   caption.querySelector('a').href=el.querySelector('a').href;
   sky.title='Buka '+caption.querySelector('h2').textContent}
 }
}
function request(){if(!handle)handle=requestAnimationFrame(draw)}
function fallback(){document.body.classList.remove('flying');arrival.hidden=false;arrival.style.opacity=1;guide.hidden=caption.hidden=true;active=-2;cancelAnimationFrame(anim)}
async function enable(){
 if(!mode.matches)return fallback();
 try{
  if(!render)render=await (await import('./scene.js')).build(sky,works,request);
  if(!mode.matches)return;
  document.body.classList.add('flying');request();tick();
 }catch(e){console.warn(e);fallback()}
}
sky.addEventListener('webglcontextlost',fallback,true);
mode.onchange=enable;addEventListener('scroll',request,{passive:true});addEventListener('resize',request);

sky.onclick=()=>{if(active>=0)location.assign(caption.querySelector('a').href);else if(render)go(1)};
const track=document.querySelector('.ticker'),row=track.firstElementChild;
for(let i=0;i<3;i++){
 const copy=row.cloneNode(true);copy.setAttribute('aria-hidden','true');
 for(const a of copy.querySelectorAll('a'))a.tabIndex=-1;
 track.append(copy)
}
track.classList.add('rolling');
let visible=false,timer;
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;tick()}).observe(flight);
function tick(){
 clearTimeout(timer);
 if(visible&&mode.matches&&!document.hidden&&render){
  request();timer=setTimeout(tick,65)
 }
}
document.addEventListener('visibilitychange',tick);

enable();

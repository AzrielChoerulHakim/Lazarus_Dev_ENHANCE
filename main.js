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

const catalogue=document.querySelector('#directions');
const orbit=catalogue.querySelector('.orbit');
const rail=orbit.querySelector('.gallery');
const cards=[...rail.children];
const nav=document.createElement('div');
nav.className='orbit-nav';
nav.innerHTML='<button aria-label="Desain sebelumnya">←</button><span></span><button aria-label="Desain berikutnya">→</button>';
orbit.append(nav);
const [prev,count,next]=nav.children;
const last=cards.length-1;
const system=document.createElement('div');
system.className='system';
system.innerHTML='<canvas aria-hidden="true"></canvas><img src="assets/fold-mark.svg" alt="Lazarus Dev">';
rail.before(system);
const canvas=system.querySelector('canvas');
const colors=['ffd594','ec3726','b4a0ff','6331ff','b6ceff','ad87dc','6290ff'];
const bodies=cards.map((card,i)=>{
 const button=document.createElement('button');
 button.setAttribute('aria-label',card.querySelector('h3').textContent);
 button.style.setProperty('--tone','#'+colors[i]);
 button.onclick=()=>seekCard(i,'smooth');
 system.append(button);
 return {i,button,color:colors[i].match(/../g).map(c=>parseInt(c,16)/255)};
});
for(let i=1;i<=145;i++){
 const star=document.createElement('i');
 star.className='star';
 star.style.cssText='left:'+i*71.721%100+'%;top:'+i*i*13.61%100+'%;opacity:'+(.08+i*.37%.54);
 orbit.prepend(star);
}
const moving=matchMedia('(prefers-reduced-motion:no-preference) and (min-height:480px)');
let step=0,pitch=0,current=-1,frame=0,w,h,paint,shown=false,clock;
function drawPlanets(t){
 if(paint&&shown&&step)paint(bodies,w,h,t/1000);
}
function animate(t){
 if(!shown||!step||!paint||document.hidden)return;
 drawPlanets(t);
 clock=setTimeout(()=>requestAnimationFrame(animate),40);
}
function restart(){clearTimeout(clock);animate(performance.now())}
new IntersectionObserver(([entry])=>{
 shown=entry.isIntersecting;
 restart();
}).observe(system);
document.addEventListener('visibilitychange',restart);
canvas.addEventListener('webglcontextlost',()=>{paint=null;system.classList.remove('gpu')});
import('./planets.js?v=solar2').then(({planets})=>{
 paint=planets(canvas);
 system.classList.add('gpu');
 restart();
}).catch(e=>console.warn(e));
function positionRail(){
 frame=0;
 if(!step)return;
 const progress=clamp(-catalogue.getBoundingClientRect().top/(step*last))*last;
 rail.style.transform='translate3d('+(-pitch*progress)+'px,0,0)';
 for(const b of bodies){
  const angle=(b.i-progress)*2*Math.PI/cards.length;
  const depth=(1+Math.cos(angle))/2;
  b.x=w*(.5+.39*Math.sin(angle));
  b.y=h*(.5+.31*Math.cos(angle));
  b.size=Math.min(w*.215,h*.33)*(.38+.62*depth**5);
  const hit=Math.max(44,b.size);
  b.button.style.cssText+=';width:'+hit+'px;height:'+hit+'px;transform:translate('+(b.x-hit/2)+'px,'+(b.y-hit/2)+'px)';
  cards[b.i].style.opacity=1-clamp(Math.abs(b.i-progress))*.94;
 }
 drawPlanets(performance.now());
 const index=Math.round(progress);
 if(index===current)return;
 current=index;
 count.textContent=String(index+1).padStart(2,'0')+' / 0'+cards.length;
 prev.disabled=index===0;
 next.disabled=index===last;
 bodies.forEach(b=>b.button.setAttribute('aria-pressed',String(b.i===index)));
}
function measureRail(){
 step=0;
 catalogue.classList.toggle('pinned',moving.matches&&CSS.supports('overflow','clip'));
 catalogue.style.height='';
 rail.style.transform='';
 for(const card of cards)card.style.opacity='';
 if(!catalogue.classList.contains('pinned'))return;
 if(orbit.scrollHeight>orbit.clientHeight+1||orbit.firstElementChild.offsetTop<0){
  catalogue.classList.remove('pinned');return;
 }
 w=system.clientWidth;h=system.clientHeight;
 pitch=cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left;
 step=Math.round(Math.max(orbit.clientHeight*.72,pitch*.85));
 catalogue.style.height=orbit.offsetHeight+step*last+'px';
 positionRail();restart();
}
function seekCard(index,behavior){
 if(step)scrollTo({top:scrollY+catalogue.getBoundingClientRect().top+step*index,behavior});
}
prev.onclick=()=>seekCard(current-1,'smooth');
next.onclick=()=>seekCard(current+1,'smooth');
rail.addEventListener('focusin',event=>{
 if(event.target.matches(':focus-visible'))seekCard(cards.indexOf(event.target.closest('article')),'instant');
});
addEventListener('scroll',()=>{if(step&&!frame)frame=requestAnimationFrame(positionRail)},{passive:true});
addEventListener('resize',measureRail);
moving.addEventListener('change',measureRail);
document.fonts.ready.then(measureRail);
measureRail();

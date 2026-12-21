import {debris} from './debris.js';
import {mist} from './ascent.js';
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const unit=document.createElement('div');
unit.className='scroll-unit';
unit.setAttribute('aria-hidden','true');
document.body.append(unit);
let travelHeight=unit.offsetHeight;
const bridge=()=>document.body.classList.contains('flying')&&step ? 1-catalogue.getBoundingClientRect().top/(3*travelHeight) : -1;
const portrait=document.createElement('canvas');
portrait.width=portrait.height=384;
let captured=false;
const flight=document.querySelector('.flight'),sky=document.querySelector('.sky'),arrival=document.querySelector('.arrival'),guide=document.querySelector('.guide'),caption=document.querySelector('.caption');
const works=[...document.querySelectorAll('.exhibit')];
const mode=matchMedia('(min-height:540px) and (prefers-reduced-motion:no-preference)');
const clamp=x=>Math.max(0,Math.min(1,x));
let initialFlight=true,render,active=-2,anim,handle;
const controls=works.map((el,i)=>{
 const b=document.createElement('button');b.textContent=['Karya','CV','Usaha','Nikah'][i];
 b.setAttribute('aria-label',b.textContent+' — '+el.querySelector('h3').textContent);b.onclick=()=>go(i+1);guide.querySelector('.steps').append(b);return b
});
const span=()=>flight.offsetHeight-(step?3*travelHeight:sky.parentElement.offsetHeight);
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
 const ascent=bridge();
 if(!captured&&ascent>.31&&ascent<1){
  // Capture the same aerial frame even when a fling skips the cloud deck.
  render(4,0,.93);
  const city=sky.querySelector('canvas');
  if(city){
   const size=Math.min(city.width,city.height);
   portrait.getContext('2d').drawImage(city,(city.width-size)/2,(city.height-size)/2,size,size,0,0,384,384);
   captured=true;
  }
 }
 if(ascent>.51){guide.inert=caption.inert=arrival.inert=true;return;}
 if(flight.getBoundingClientRect().bottom<=0)return;
 const p=clamp((scrollY-flight.offsetTop)/span())*4;
 // Respond within the first short swipe. Keep the reading holds between works.
 const k=Math.floor(p);
 const t=k===0?smooth((p-.035)/.845):smooth((p-k-.19)/.62);
 const v=k+t;
 const lift=clamp(ascent/.395);
 render(v,Math.sin(Math.PI*t)*(k===0 ? .45 : 1),lift);
 const fade=1-smooth(ascent*9);
 guide.style.opacity=fade;
 guide.inert=ascent>.11;
 sky.style.pointerEvents=ascent>0?'none':'';
 const i=Math.round(v)-1;
 arrival.style.opacity=clamp(1-v*2);caption.style.opacity=fade*clamp(1-Math.abs(v-i-1)*3);
 caption.inert=guide.inert||Number(caption.style.opacity)<.35;
 arrival.inert=Number(arrival.style.opacity)<.35;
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
function fallback(){clearTimeout(timer);document.body.classList.remove('flying');mist(-1);orbit.classList.remove('approach');arrival.hidden=arrival.inert=false;arrival.style.opacity=1;guide.hidden=caption.hidden=true;active=-2;cancelAnimationFrame(anim)}
const root=document.documentElement;
// Browser controls can resize the visible area before dvh catches up.
// Leave pinch zoom to the browser and keep camera travel in small viewport units.
const visualArea=window.visualViewport;
if(visualArea){
 let lastHeight=0;
 function syncViewport(){
  if(Math.abs(visualArea.scale-1)>.01||visualArea.height<=0)return;
  const height=Math.round(visualArea.height+visualArea.offsetTop);
  if(height===lastHeight)return;
  lastHeight=height;
  root.style.setProperty('--visible-edge',height+'px');
 }
 visualArea.addEventListener('resize',syncViewport,{passive:true});
 visualArea.addEventListener('scroll',syncViewport,{passive:true});
 addEventListener('resize',syncViewport,{passive:true});
 addEventListener('pageshow',syncViewport);
 syncViewport();
}
let building;
function reveal(){
 if(root.classList.contains('booting')){
  root.classList.remove('booting');
  performance.mark('lazarus-visible');
 }
}
function useLightView(){
 fallback();
 reveal();
 measureRail();
 if(step&&catalogue.getBoundingClientRect().top<innerHeight*2.8)prepareOrbit();
}
addEventListener('lightview',useLightView);
async function enable(){
 if(root.dataset.light||!mode.matches||parseFloat(getComputedStyle(root).fontSize)>23)return useLightView();
 try{
  building??=import('./scene.js?v=fit9').then(module=>{
   if(!root.dataset.light)return module.build(sky,works,request);
  });
  render=await building;
  if(!render||root.dataset.light||!mode.matches)return;
  document.body.classList.add('flying');
  measureRail();
  request();tick();
  await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,600))]);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(root.dataset.light||!mode.matches)return;
  reveal();
  if(bridge()>-.15)prepareOrbit();
  if(!initialFlight)return;
  initialFlight=false;
  if(location.hash==='#exhibits')go(1);
  else if(['#directions','#projects','#price','#process'].includes(location.hash))
   document.querySelector(location.hash).scrollIntoView();
 }catch(e){console.warn(e);useLightView()}
}
sky.addEventListener('webglcontextlost',useLightView,true);
mode.onchange=enable;addEventListener('scroll',request,{passive:true});addEventListener('resize',request);

sky.onclick=()=>{if(active>=0&&!caption.inert)location.assign(caption.querySelector('a').href);else if(render&&active<0)go(1)};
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
 if(visible&&mode.matches&&!document.hidden&&render&&document.body.classList.contains('flying')){
  request();timer=setTimeout(tick,65)
 }
}
document.addEventListener('visibilitychange',tick);


const catalogue=document.querySelector('#directions');
const orbit=catalogue.querySelector('.orbit');
const rail=orbit.querySelector('.gallery');
const cards=[...rail.children];
for(const card of cards){
 const name=card.querySelector('h3').textContent;
 card.querySelector('.specimen-art').setAttribute('aria-label','Buka demo '+name);
 card.querySelector('.specimen-caption a').setAttribute('aria-label','Pilih desain '+name);
}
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
const drawDebris=debris(system);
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
let previousLayout;
let step=0,current=-1,frame=0,w,h,paint,shown=false,clock;
let push=0,dock=0,approach=0,fieldW,fieldH,left,topPad;
let lastDraw=-100,travel=0,zoom=0,raf=0;
function drawPlanets(t){
 if(!shown||!step||document.hidden)return;
 // Perspective projection of a tilted orbit, with a bounded idle drift.
 const drift=.077*Math.sin(t*.00045)*(1-approach);
 for(const b of bodies){
  const angle=(b.i-travel)*2*Math.PI/cards.length+drift;
  const z=Math.cos(angle),lens=1/(1-.38*z);
  const focus=Math.exp(-11*(1-z));
  const incline=Math.sin(angle)*(.085+.033*Math.sin(t*.00027));
  b.x=w*(.5+.355*Math.sin(angle)*lens*(1+.056*Math.cos(2*angle+b.i)));
  b.y=h*(.284+.267*z*lens+incline+.044*Math.sin(t*.0006+b.i*2)*(1-focus));
  b.size=Math.min(w*.46,h*.52)*lens*(.255+focus*(.235+.13*zoom));
  b.y=Math.max(10+b.size*.5,b.y);
  b.depth=z;
  const hit=Math.max(44,b.size);
  const style=b.button.style;
  style.width=style.height=hit+'px';
  style.transform='translate('+(b.x-hit/2)+'px,'+(b.y-hit/2)+'px)';
 }
 if(t-lastDraw>=32){
  drawDebris(t,w,h,travel,approach,push);

  lastDraw=t;
  if(paint)paint([...bodies].sort((a,b)=>a.depth-b.depth),w,h,t/1000,
    {fieldW,fieldH,left,topPad,approach,push,dock,city:captured?portrait:null});
 }
}
function animate(t){
 if(!shown||!step||document.hidden)return;
 drawPlanets(t);
 clock=setTimeout(()=>{raf=requestAnimationFrame(animate)},dock===1?66:paint?36:70);
}
function restart(){
 clearTimeout(clock);cancelAnimationFrame(raf);
 animate(performance.now());
}
new IntersectionObserver(([entry])=>{
 shown=entry.isIntersecting;
 restart();
}).observe(system);
document.addEventListener('visibilitychange',restart);
canvas.addEventListener('webglcontextlost',()=>{paint=null;system.classList.remove('gpu')});
let skyReady=false;
function prepareOrbit(){
 if(skyReady||root.dataset.light||root.classList.contains('booting')||!moving.matches)return;
 skyReady=true;
 import('./planets.js?v=fit9').then(({planets})=>{
 paint=planets(canvas);
 system.classList.add('gpu');
 restart();
 }).catch(e=>console.warn(e));
}
const nearOrbit=new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting)prepareOrbit();
},{rootMargin:'180% 0px'});
nearOrbit.observe(catalogue);
function positionRail(){
 frame=0;
 const ascent=bridge();
 // No planet DOM work while the waterfront alone is on screen.
 if(ascent<-.15&&previousLayout?.offset < -3.45*travelHeight)return;
 mist(ascent);
 if(ascent>-.15)prepareOrbit();
 const arriving=ascent>=.49&&ascent<1;
 orbit.classList.toggle('approach',arriving);
 orbit.inert=arriving;
 approach=arriving?1-smooth((ascent-.50)/.48):0;
 orbit.style.setProperty('--entry',smooth((ascent-.85)/.14));
 if(!step)return;
 const raw=-catalogue.getBoundingClientRect().top/step;
 if(raw>=-1)prepareOrbit();
 if(previousLayout&&orbit.clientHeight===fieldH)previousLayout.offset=raw*step;
 // Keep the last preview readable before moving through the orbit.
 const distance=(raw-last)*step/travelHeight;
 const leaving=distance>.12;
 push=smooth((distance-.12)/1.18);
 dock=smooth((distance-1.17)/.96);
 orbit.classList.toggle('departure',leaving);
 orbit.inert=arriving||leaving;
 orbit.style.setProperty('--copy',1-smooth((distance-.12)/.36));
 orbit.style.setProperty('--light',1-.73*dock);
 orbit.style.setProperty('--dust',1-.74*dock);
 orbit.style.setProperty('--grow',1+push*3);
 const base=Math.floor(raw);
 const linear=raw-base;
 const u=clamp((linear-.09)/.82);
 const progress=travel=Math.min(last,Math.max(0,base+u*u*(3-2*u)));
 zoom=(arriving?1:clamp(1+raw*1.6))*clamp(1+(last-raw)*1.6)*(.5+.5*Math.cos(progress*2*Math.PI));
 // The pictures share one aperture. A stopped gesture must leave a
 // readable title and a complete preview area, even halfway through a turn.
 const index=Math.round(progress);
 cards.forEach((card,i)=>{
  const shift=Math.max(-1,Math.min(1,i-progress));
  card.style.setProperty('--shift',shift*100+'%');
  card.classList.toggle('selected',i===index);
 });
 drawPlanets(performance.now());
 if(index===current)return;
 current=index;
 count.textContent=String(index+1).padStart(2,'0')+' / 0'+cards.length;
 prev.disabled=index===0;
 next.disabled=index===last;
 bodies.forEach(b=>b.button.setAttribute('aria-pressed',String(b.i===index)));
}
function measureField(){
 w=system.clientWidth;h=system.clientHeight;
 fieldW=orbit.clientWidth;fieldH=orbit.clientHeight;
 left=system.offsetLeft;topPad=system.offsetTop;
 for(const [name,value] of Object.entries({w:fieldW,h:fieldH,x:-left,y:-topPad}))
  canvas.style.setProperty('--field-'+name,value+'px');
}
function measureRail(event){
 root.style.setProperty('--mast-height',document.querySelector('.mast').offsetHeight+'px');
 const old=previousLayout;
 const resized=old&&event?.type==='resize';
 const offset=old?.offset??0;
 travelHeight=unit.offsetHeight;
 // Browser chrome changed only the visible field. Keep the rail in flow,
 // including while the final camera move is fixed above the next section.
 if(resized&&step&&travelHeight===old.travelHeight&&orbit.clientWidth===fieldW
    &&orbit.clientHeight!==fieldH&&orbit.clientHeight>=travelHeight){
  measureField();
  positionRail();
  return;
 }
 const preserve=resized&&old.step&&offset>=-3*old.travelHeight;
 step=0;
 orbit.classList.remove('approach','departure');push=dock=0;orbit.inert=false;mist(-1);
 catalogue.classList.toggle('pinned',!root.dataset.light&&moving.matches&&CSS.supports('overflow','clip'));
 previousLayout=null;
 for(const card of cards){card.style.removeProperty('--shift');card.classList.remove('selected')}
 if(!catalogue.classList.contains('pinned')){catalogue.style.height='';return;}
 // Ignore last frame's full-viewport canvas and transformed planet hit areas.
 const gap=parseFloat(getComputedStyle(orbit).rowGap);
 const required=[orbit.querySelector('.section-lead'),system,rail,nav]
  .reduce((height,el)=>height+el.offsetHeight,3*gap);
 if(required>orbit.clientHeight+1||parseFloat(getComputedStyle(document.documentElement).fontSize)>23){
  catalogue.classList.remove('pinned');catalogue.style.height='';return;
 }
 measureField();
 step=Math.round(Math.max(travelHeight*.72,(rail.clientWidth+fieldW*.08)*.85));
 catalogue.style.height=Math.round(2.42*travelHeight)+step*last+'px';
 const start=catalogue.getBoundingClientRect().top+scrollY;
 previousLayout={start,step,travelHeight};
 if(preserve&&(start!==old.start||step!==old.step||travelHeight!==old.travelHeight)){
  const tail=offset-last*old.step;
  // Preserve the selected world and the close-up when mobile browser chrome changes.
  if(tail<old.travelHeight*2.42){
   const nextOffset=offset<0?offset*travelHeight/old.travelHeight:tail<=0?offset/old.step*step:last*step+tail/old.travelHeight*travelHeight;
   scrollTo({top:start+nextOffset,behavior:'instant'});
  }
 }
 positionRail();restart();
}
let journey=0;
function stopJourney(){cancelAnimationFrame(journey)}
for(const event of ['wheel','touchstart','pointerdown','keydown','resize'])
 addEventListener(event,stopJourney,{passive:true});
moving.addEventListener('change',stopJourney);
function seekCard(index,behavior){
 stopJourney();
 if(!step)return;
 // Without the GPU renderer select directly, even on a slow first paint.
 if(!paint||behavior==='instant'){
  scrollTo({top:scrollY+catalogue.getBoundingClientRect().top+step*index,behavior:'instant'});
  positionRail();
  return;
 }
 const from=scrollY,start=performance.now();
 const duration=Math.min(1000,530+Math.abs(index-current)*105);
 function move(now){
  if(!step)return;
  const u=clamp((now-start)/duration);
  const target=scrollY+catalogue.getBoundingClientRect().top+step*index;
  scrollTo({top:from+(target-from)*u*u*(3-2*u),behavior:'instant'});
  if(u<1)journey=requestAnimationFrame(move);
 }
 move(start);
}
prev.onclick=()=>seekCard(current-1,'smooth');
next.onclick=()=>seekCard(current+1,'smooth');
rail.addEventListener('focusin',event=>{
 if(event.target.matches(':focus-visible'))seekCard(cards.indexOf(event.target.closest('article')),'instant');
});
addEventListener('scroll',()=>{if(step&&!frame)frame=requestAnimationFrame(positionRail)},{passive:true});
addEventListener('resize',measureRail);
// Dynamic viewport units can change without a window resize on mobile.
new ResizeObserver(()=>{
 if(step&&(orbit.clientHeight!==fieldH||orbit.clientWidth!==fieldW)){
  measureRail({type:'resize'});
  request();
 }
}).observe(orbit);
moving.addEventListener('change',measureRail);
document.fonts.ready.then(measureRail);
measureRail();

enable();

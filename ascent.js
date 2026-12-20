// Two independently moving cloud decks. Generate their density maps once.
function deck(seed){
 const c=document.createElement('canvas');
 c.width=512;c.height=384;
 const ctx=c.getContext('2d'),image=ctx.createImageData(c.width,c.height);
 const grid=Float32Array.from({length:262144},()=>((seed=seed*16807%2147483647)/2147483647));
 const ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
 function sample(x,y){
  const i=(x|0)+512*(y|0),a=ease(x%1),b=ease(y%1);
  return mix(mix(grid[i],grid[i+1],a),mix(grid[i+512],grid[i+513],a),b);
 }
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  let d=0;
  for(let k=1;k<=32;k*=2)d+=sample(x*k/50,y*k/50)/k;
  const v=Math.max(0,Math.min(1,(d-.47)*.91));
  image.data.set([93+162*v,64+177*v,123+126*v,255],4*(x+y*c.width));
 }
 ctx.putImageData(image,0,0);
 return c;
}
const bank=document.createElement('div');
bank.className='cloud-bank';bank.hidden=true;bank.setAttribute('aria-hidden','true');
document.body.append(bank);
const layers=[];
function prepare(){
 if(!layers.length){
  layers.push(deck(71),deck(9));
  bank.append(...layers);
 }
}
export function mist(progress){
 const alpha=Math.min(1,(progress-.315)*7.5,(.725-progress)*5.8);
 bank.hidden=!(alpha>0);
 if(bank.hidden)return;
 prepare();
 bank.style.opacity=alpha;
 layers[0].style.transform='translateY('+(progress-.5)*42+'%) scale('+(1.5-progress*.7)+')';
 layers[1].style.opacity=.54;
 layers[1].style.mixBlendMode='screen';
 layers[1].style.transform='translate('+((.5-progress)*36)+'%,'+((progress-.5)*63)+'%) scale('+(1+progress*.42)+')';
}

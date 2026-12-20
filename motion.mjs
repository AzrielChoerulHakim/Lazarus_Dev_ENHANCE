export const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
export function exhibitState(progress,count=4){
 const p=clamp(progress), raw=p*(count-1), base=Math.floor(raw), f=raw-base;
 // First and last thirty percent of each interval hold an exact target.
 const t=clamp((f-.30)/.40), smooth=t*t*(3-2*t);
 const camera=base+smooth;
 return {camera,active:Math.min(count-1,Math.round(camera))};
}

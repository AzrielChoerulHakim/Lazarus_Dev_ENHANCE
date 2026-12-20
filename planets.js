// Orthographic ray/sphere intersections. One transparent context for all seven worlds.
export function planets(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false});
 if(!gl)throw Error('WebGL unavailable');
 const program=gl.createProgram();
 function shader(type,source,target=program){
  const s=gl.createShader(type);
  gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(target,s);gl.deleteShader(s);
 }
 shader(gl.VERTEX_SHADER,`attribute vec2 vertex; varying vec2 uv;
 void main(){uv=vertex;gl_Position=vec4(vertex,0.,1.);}`);
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 uv;
 uniform vec3 tint,lamp;
 uniform float id,time,hasCity,visibility;
 uniform sampler2D city;
 float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
 }
 float noise(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
 }
 float clouds(vec2 p){
  float s=0.,amp=.5;
  for(int i=0;i<5;i++){s+=amp*noise(p);p=mat2(1.7,1.2,-1.2,1.7)*p+11.;amp*=.51;}
  return s;
 }
 void surfaceColor(){
  float tilt=.31*sin(id*3.8+1.);
  mat2 spin=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
  vec3 sun=normalize(vec3(spin*lamp.xy,lamp.z));
  vec2 p=spin*uv*1.92;
  float r=length(p),ring=length(p*vec2(1.,4.6));
  bool saturn=id==0.||id==6.;
  if(saturn && ring>1.16 && ring<1.84 && (p.y<0.||r>1.)){
   float a=(.28+.66*noise(vec2(ring*110.,id)))*(1.-smoothstep(1.76,1.84,ring));
   if(id==6.)a*=.18+.82*step(.67,fract(ring*6.));
   if(ring>1.52 && ring<1.57)a*=.15;
   gl_FragColor=vec4(mix(tint,vec3(1.),.55)*a,a);return;
  }
  if(id==6.){
   vec2 moon=vec2(1.57*cos(time*.34),.55*sin(time*.34));
   if(length(p-moon)<.064 && (r>1.||moon.y<0.)){
    gl_FragColor=vec4(vec3(.8,.89,1.)*(1.-length(p-moon)*7.),1.);return;
   }
  }
  if(r>1.){
   float a=(.52*exp(-22.*(r-1.))+.16*exp(-5.*(r-1.)))*max(0.,.42+dot(normalize(p),sun.xy)*.6);
   gl_FragColor=vec4(tint*a,a);return;
  }
  vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
  vec2 st=vec2(atan(n.x,n.z)+time*.085,asin(n.y))*3.+id*38.;
  float field=clouds(st);
  vec3 rock=tint,emission=vec3(0.);
  float incidence=dot(n,sun);
  float light=.5*(incidence+sqrt(incidence*incidence+.016));
  // Surface coordinates follow the rotating sphere.
  vec2 q=st-id*38.;
  if(id==0.){
   // Storybook: a paper sun and layered, hand-cut hills.
   rock=vec3(1.,.91,.71);
   float hill=.48*sin(q.x*1.6)+field*.46;
   if(length(q-vec2(mod(time*.085*3.+4.,8.)-4.,1.6))<.66)rock=vec3(1.,.58,.12);
   if(q.y<hill)rock=vec3(.65,.57,.78);
   if(q.y<.53*cos(q.x*2.)-.69+field*.3)rock=vec3(.22,.55,.43);
   if(q.y<hill-1.82)rock=vec3(.94,.52,.31);
   float crown=abs(fract(q.x*.96)-.5);
   if(q.y>hill-.18 && q.y<hill+.38-crown*2.)rock=vec3(.08,.34,.23);
   rock=mix(rock,vec3(1.),smoothstep(.61,.74,clouds(vec2(q.x*.82+time*.05,q.y*2.)))*smoothstep(.5,1.3,q.y));
   rock*=.84+.24*noise(q*56.);
  }else if(id==1.){
   // Basalt ridges and lava in the fissures.
   float ridge=abs(clouds(q*1.8+field*2.)-.51);
   rock=vec3(.14,.13,.15)+vec3(.65)*ridge+noise(q*44.)*.11;
   emission=vec3(1.,.106,.023)*exp(-ridge*26.)+vec3(.83,.42,.1)*exp(-ridge*130.);
  }else if(id==2.){
   float aurora=q.y-.7*sin(q.x*1.55)-.55*field-.45;
   float veil=exp(-abs(aurora)*2.)*(.3+.7*noise(vec2(q.x*14.,time*.11)));
   rock=mix(vec3(.055,.035,.145),tint,smoothstep(.35,.85,field));
   emission=veil*mix(vec3(.45,.09,1.),vec3(.2,1.,.88),smoothstep(-.1,.5,aurora));
   emission+=.64*step(.99,hash(floor(q*13.)));
  }else if(id==3.){
   // Fractured amethyst with gold mineral seams.
   vec2 tile=vec2(q.x+.42*q.y,q.y)*1.38;
   vec2 cell=fract(tile);
   float cut=step(cell.x,cell.y);
   float shard=hash(floor(tile)+cut*13.);
   rock=mix(vec3(.12,.015,.48),vec3(.69,.35,1.),shard);
   float vein=abs(cell.x-cell.y);
   emission=vec3(.96,.82,.04)*smoothstep(.53,.66,shard)*(1.-smoothstep(.006,.049,vein));
   rock+=.32*pow(max(0.,sin(shard*11.+n.x*2.+time*.33)),14.);
  }else if(id==4.){
   // MØDE: icy satin folds and a navy seam.
   float fold=sin(q.x*2.6+sin(q.y*1.6)+field);
   rock=mix(vec3(.06,.1,.27),vec3(.94,.97,1.),smoothstep(-1.,.41,fold));
   rock+=.28*pow(max(0.,fold),12.)+.14*noise(q*85.);
  }else if(id==5.){
   // Pencil Sketch: drafting lines on aubergine tracing paper.
   vec2 iso=vec2(q.x*.866+q.y*.5,q.x*.866-q.y*.5);
   vec2 line=abs(fract(iso*1.25+field*.07)-.5);
   rock=vec3(.22,.14,.32)+tint*.26*field;
   rock+=.48*step(min(line.x,line.y),.044);
   if(abs(fract(q.y*.57)-.5)<.036)rock=vec3(1.,.62,.13);
  }else{
   // Orbit Timeline: equatorial tracks and cobalt milestones.
   vec2 grid=fract(q*vec2(.55,.77))-.5;
   rock=mix(vec3(.16,.29,.94),vec3(.93,.95,1.),smoothstep(.25,.7,field));
   if(abs(grid.y)<.04)rock=vec3(.045,.08,.26);
   if(length(grid)<.12)rock=vec3(.14,.2,1.);
  }
  float rim=pow(1.-n.z,2.8);
  vec3 c=rock*(.19+.91*sqrt(light))+emission;
  c+=rim*(tint+.18)*(.18+light)+vec3(.38,.055,.15)*light*light;
  c+=.055*vec3(.51,.59,1.)*(1.-light);
  if(id==0. && hasCity>.001){
   vec2 district=(uv*1.92-vec2(0.,.15))*1.55;
   vec3 skyline=texture2D(city,vec2(.5)+district*vec2(1.,-1.)).rgb;
   c=mix(c,skyline*1.45+vec3(.1,.04,.085),hasCity*.96*(1.-smoothstep(.24,.50,length(district))));
  }
  gl_FragColor=vec4(c,1.);
 }
 void main(){
  surfaceColor();
  gl_FragColor*=visibility;
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const quad=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,quad);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const v=gl.getAttribLocation(program,'vertex');
 gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const [id,time,tint,lamp]=['id','time','tint','lamp'].map(k=>gl.getUniformLocation(program,k));
 // Lazarus Dev brand ribbon, rendered inside the same context as the planets.
 const core=gl.createProgram();
 shader(gl.VERTEX_SHADER,`
 attribute vec2 uv;
 uniform float time;
 varying vec3 normal;
 varying float side;
 vec3 surface(float u,float v){
   float a=u+time*.26;
   vec3 radial=vec3(cos(a),sin(a),0.);
   float twist=2.*u+time;
   float r=.65+.095*sin(3.*u-time*.24);
   vec3 p=radial*(r+.23*v*cos(twist));
   p.z=.26*sin(2.*u)+.22*v*sin(twist)+.045*v*v;
   p.yz=mat2(.87,.493,-.493,.87)*p.yz;
   p.xy=mat2(.83,.558,-.558,.83)*p.xy;
   return p;
 }
 void main(){
   vec3 p=surface(uv.x,uv.y);
   normal=normalize(cross(surface(uv.x+.002,uv.y)-p,surface(uv.x,uv.y+.002)-p));
   side=uv.y;
   gl_Position=vec4(p.xy,-p.z*.6,1.-.14*p.z);
 }`,core);
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 normal;
 varying float side;
 void main(){
   vec3 n=normalize(normal);
   vec3 r=reflect(vec3(0.,0.,-1.),n);
   float strip=pow(max(0.,1.-abs(r.y-.28)),14.);
   float rim=smoothstep(.93,1.,abs(side));
   float light=.48+.46*r.x;
   vec3 metal=mix(vec3(.18,.003,.064),vec3(1.,.07,.48),light);
   metal+=vec3(.9,.54,.72)*(strip+.38*rim+.26*pow(1.-abs(n.z),3.));
   gl_FragColor=vec4(metal,1.);
 }`,core);
 gl.linkProgram(core);
 if(!gl.getProgramParameter(core,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(core));
 const strip=gl.createBuffer(),points=[];
 for(let u=0;u<160;u++){
  for(let j=0;j<=12;j++){
   for(const edge of [0,1])points.push((u+edge)*Math.PI/80,j/6-1);
  }
  // Degenerate triangles separate adjacent strips.
  points.push((u+1)*Math.PI/80,1,(u+1)*Math.PI/80,-1);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,strip);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
 const uv=gl.getAttribLocation(core,'uv'),phase=gl.getUniformLocation(core,'time');
 gl.enableVertexAttribArray(uv);
 const visibility=gl.getUniformLocation(program,'visibility');
 const hasCity=gl.getUniformLocation(program,'hasCity');
 const district=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,district);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 let uploaded=false;
 return (bodies,w,h,t,{fieldW,fieldH,left,topPad,approach,push,dock,city})=>{
  const d=Math.min(devicePixelRatio,1.6);
  if(canvas.width!==Math.round(fieldW*d)||canvas.height!==Math.round(fieldH*d)){
   canvas.width=Math.round(fieldW*d);canvas.height=Math.round(fieldH*d);
  }
  gl.useProgram(program);
  if(city&&!uploaded){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,city);
   uploaded=true;
  }
  gl.uniform1f(hasCity,uploaded?Math.min(1,approach*2.3):0);
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);
  gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
  gl.disable(gl.DEPTH_TEST);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(time,t);
  gl.uniform1f(visibility,1-.89*push);
  const origin=bodies.find(b=>b.i===0);
  const scale=Math.pow(Math.min(3200/d,Math.max(fieldW,fieldH)*1.9)/origin.size,approach);
  const px=x=>left+x+(scale-1)*(x-origin.x)+approach*(fieldW*.5-left-origin.x);
  const py=y=>topPad+y+(scale-1)*(y-origin.y)+approach*(fieldH*.5-topPad-origin.y+origin.size*scale*.075);
  for(const {x,y,size,i,color} of bodies){
   const radius=size*scale*.96*(1-.51*push);
   const cx=px(x)+push*(x-w*.5)*.16,cy=py(y)+push*(y-h*.284)*.32;
   if(cx+radius<0||cy+radius<0||cx-radius>fieldW||cy-radius>fieldH)continue;
   gl.viewport((cx-radius)*d,(fieldH-cy-radius)*d,2*radius*d,2*radius*d);
   gl.uniform3f(lamp,(w*.5-x)/w,(y-h*.284)/h,.19);
   gl.uniform1f(id,i);gl.uniform3fv(tint,color);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  const side=Math.min(w*.205,h*.235)*d;
  if(approach>.48)return;
  // The same mesh, clock and lighting continue into the service sections.
  const mix=(a,b,t)=>a+(b-a)*t;
  const close=Math.min(fieldW*1.04,fieldH*.96)*d;
  const ambient=Math.min(fieldW*1.17,fieldH*1.05)*d;
  const span=mix(mix(side,close,push),ambient,dock)*Math.max(0,1-approach/.48);
  const centerX=mix(px(w*.5),fieldW*.5,push)+dock*fieldW*(fieldW<701?.39:.31);
  const centerY=mix(py(h*.284),fieldH*.49,push)-dock*fieldH*.06;
  gl.viewport(centerX*d-span/2,(fieldH-centerY)*d-span/2,span,span);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(core);
  gl.bindBuffer(gl.ARRAY_BUFFER,strip);
  gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
  gl.uniform1f(phase,t*.24);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,points.length/2);
 };
}

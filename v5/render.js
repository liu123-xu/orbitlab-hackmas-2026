'use strict'
const el=document.querySelector('canvas'),g=el.getContext('2d'),ta=2*Math.PI
function layer(w,h=w){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;return c
}
let seed=597
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const field=Float32Array.from({length:65536},rand)
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),p=i+j*256
 let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b)
 return (1-b)*((1-a)*field[p&65535]+a*field[(p+1)&65535])+b*((1-a)*field[(p+256)&65535]+a*field[(p+257)&65535])
}
function fb(x,y){
 let v=0
 for(let f=.52;f>.014;f*=.5){v+=noise(x,y)*f;x=x*2.14+14;y=y*2.15+1}
 return v
}
function sky(){
 const bg=layer(720,600),c=bg.getContext('2d'),im=c.createImageData(720,600)
 for(let y=0;y<600;y++)for(let x=0;x<720;x++){
  const i=(y*720+x)*4,n=fb(x/98,y/94),u=x/720,v=y/600
  const s=Math.max(0,n-.32)**2*Math.exp(-Math.abs(v-.78+.59*u+.32*(n-.5))*7)*5
  im.data.set([3+s*(27+43*u),7+s*(71-37*u),18+s*110,255],i)
 }
 c.putImageData(im,0,0)
 return bg
}
const backdrop=sky(),stars=Array.from({length:1500},()=>[rand(),rand(),rand()**8,rand()])
function background(w,h){
 g.drawImage(backdrop,0,0,w,h)
 for(const [u,v,s,br] of stars){
  const x=u*w,y=v*h
  g.globalAlpha=.12+.7*br;g.fillStyle='#d4edff';g.fillRect(x,y,.55+s*1.4,.55+s*1.4)
  if(s>.968){g.fillRect(x-3,y,8,.6);g.fillRect(x,y-3,.6,8)}
 }
 g.globalAlpha=1
}
function planetTexture(){
 const c=layer(440),ctx=c.getContext('2d'),im=ctx.createImageData(440,440)
 for(let j=0;j<440;j++)for(let i=0;i<440;i++){
  const x=i/220-1,y=j/220-1,r=1-x*x-y*y
  if(r<0)continue
  const z=Math.sqrt(r),u=Math.atan2(x,z),v=Math.asin(y)
  const warp=fb(u*2,v*7),n=fb(u*2,v*36+warp*5),s=fb(u*3,v*78+n*5)
  const l=Math.max(0,.63*z-.47*x-.69*y)**.7
  const band=.45*n+.47*s+.08*Math.sin(v*25),edge=(1-z)**3
  im.data.set([19+Math.min(245,135+band*177)*l+edge*240,11+band*285*l+edge*153,23+band**2*342*l+edge*73,255],4*(j*440+i))
 }
 ctx.putImageData(im,0,0);return c
}
const giant=planetTexture()
function glow(x,y,r,color){
 const l=g.createRadialGradient(x,y,0,x,y,r)
 l.addColorStop(0,color);l.addColorStop(1,'transparent')
 g.fillStyle=l;g.fillRect(x-r,y-r,2*r,2*r)
}
function planet(x,y,r){
 glow(x,y,r*2.8,'#ff944455');g.save();g.translate(x,y);g.rotate(-.34)
 function ring(front){
  for(let k=0;k<74;k++){
   const rad=r*(1.28+k*.009)
   g.strokeStyle='rgba(255,210,159,'+((k>49&&k<56?.05:.1+.5*noise(k*.6,9))*(front?1:.57))+')'
   g.lineWidth=Math.max(.45,r/86)
   g.beginPath();g.ellipse(0,0,rad,rad*.22,0,front?0:Math.PI,front?Math.PI:ta);g.stroke()
  }
 }
 ring(false);g.drawImage(giant,-r,-r,2*r,2*r);ring(true);g.restore()
}
// A shaded sphere with a material fixed to its local surface. Rotate the
// surface in object space, keeping the illumination and diameter fixed.
const maps=new Map()
function material(id){
 if(maps.has(id))return maps.get(id)
 const tex=new Float32Array(512*256)
 for(let j=0;j<256;j++)for(let i=0;i<512;i++){
  const a=i*ta/512,h=j/256
  tex[j*512+i]=fb(7*Math.cos(a)+id*11+5*h,8*Math.sin(a)+h*26)+.07*rand()
 }
 for(let n=0;n<410;n++){
  const x=rand()*512,y=rand()*256,r=1+rand()**4*15
  for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(255,y+r);j++)for(let i=Math.floor(x-r);i<=x+r;i++){
   const d=Math.hypot(i-x,j-y)/r
   if(d<1)tex[j*512+(i&511)]+=d>.81?.12:-.33*(1-d*d)
  }
 }
 maps.set(id,tex);return tex
}
function globe(id,angle,tilt,n){
 const tex=material(id),c=layer(n),ctx=c.getContext('2d'),im=ctx.createImageData(n,n)
 const ct=Math.cos(tilt),st=Math.sin(tilt)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,q=1-x*x-y*y
  if(q<0)continue
  const z=Math.sqrt(q),v=y*ct-z*st
  const u=Math.atan2(x,z*ct+y*st)-angle
  const k=Math.min(255,Math.floor((Math.asin(Math.max(-1,Math.min(1,v)))/Math.PI+.5)*256))*512+(Math.floor(u*512/ta)&511)
  const relief=tex[k]-tex[(k-513)&131071]
  const light=Math.max(0,(-.64*x-.56*y+.51*z)+relief*1.5)
  const l=(.55+tex[k])*light**.8*190,edge=(1-z)**3
  im.data.set([9+l*1.1+40*edge,17+l+105*edge,32+l*.94+155*edge,255],(j*n+i)*4)
 }
 ctx.putImageData(im,0,0);return c
}

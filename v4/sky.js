// Seeded procedural illustration. Positions, silhouettes and lighting are fictional.
function randomStream(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const rng=randomStream(41), field=Float32Array.from({length:65536},rng)
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),p=(i+256*j)&65535
 let u=x-i,v=y-j
 u*=u*(3-2*u);v*=v*(3-2*v)
 const row=n=>field[n&65535]*(1-u)+field[(n+1)&65535]*u
 return row(p)*(1-v)+row(p+256)*v
}
function cloud(x,y){
 let n=0
 for(let k=0;k<6;k++){n+=noise(x,y)*(.51/2**k);x=x*2.2+4;y=y*2.2+1}
 return n
}
function space(){
 const el=document.querySelector('canvas'),g=el.getContext('2d'),r=randomStream(76)
 const w=el.width=Math.min(1760,Math.round(innerWidth*1.2)),h=el.height=Math.min(1240,Math.round(innerHeight*1.2))
 const buf=g.createImageData(w,h),d=buf.data
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,dx=u-.72,k=(y*w+x)*4
  const horizon=.84+.38*(u-.58)**2,alt=horizon-v
  const sun=Math.exp(-Math.abs(dx)*9-Math.abs(alt)*22)
  const rim=Math.exp(-Math.abs(alt)*54),glow=Math.exp(-Math.abs(alt)*12)
  const n=cloud(x/155,y/142),mist=Math.max(0,n-.26)**2*5*Math.exp(-Math.abs(v-.64+u*.32+.27*(n-.5))*6)
  const tint=u*.9+.1
  let a=5+mist*(24+85*tint),b=12+mist*(90-55*tint),c=28+mist*121
  if(alt<0){
   const t=cloud(x/65,Math.sqrt(-alt)*42),land=(t**3)*glow
   a=2+land*146;b=6+land*230;c=16+land*320
   if(t>.68&&r()>.67){a+=138;b+=79;c+=26}
  }
  const line=Math.exp(-Math.abs(alt)*360)
  d[k]=a+rim*34+line*142+sun*410
  d[k+1]=b+rim*109+glow*29+line*162+sun*173
  d[k+2]=c+rim*173+glow*61+line*183+sun*57
  d[k+3]=255
 }
 g.putImageData(buf,0,0)
 for(let i=0;i<w*h/340;i++){
  const x=r()*w,y=r()*h*.84,s=.45+r()**7*1.6
  g.fillStyle='rgba(215,237,255,'+(.12+r()*.78)+')';g.fillRect(x,y,s,s)
  if(r()>.991){g.fillRect(x-4,y,9,.6);g.fillRect(x,y-4,.6,9)}
 }
 const sx=.72*w,sy=h*(.84+.38*.14**2)
 g.save();g.translate(sx,sy);g.scale(5,.22)
 const flare=g.createRadialGradient(0,0,0,0,0,47)
 flare.addColorStop(0,'#fff');flare.addColorStop(.15,'#ffe6b8ea');flare.addColorStop(1,'#fca77600')
 g.fillStyle=flare;g.fillRect(-47,-47,94,94);g.restore()
}
function rock(seed){
 const el=document.createElement('canvas'),g=el.getContext('2d')
 el.width=el.height=200
 const im=g.createImageData(200,200),d=im.data
 for(let y=0;y<200;y++)for(let x=0;x<200;x++){
  const a=(x-100)/94,b=(y-100)/82,ang=Math.atan2(b,a),i=4*(y*200+x)
  const rr=.84+.09*Math.sin(ang*3+seed)+.05*Math.cos(ang*5+seed*2)+.1*(noise(x/20,y/20)-.5)
  const z=rr*rr-a*a-b*b
  if(z<0)continue
  const grain=cloud(x/24+seed*7,y/32)
  const light=Math.max(.04,-.57*a-.75*b+.32*Math.sqrt(z)+(grain-.52)*1.9)
  const l=(.35+grain)*light*240,rim=Math.exp(-z*14)
  d[i]=9+l*1.05+rim*51;d[i+1]=16+l*.96+rim*77;d[i+2]=29+l*.86+rim*103;d[i+3]=255
 }
 g.putImageData(im,0,0)
 return el.toDataURL()
}
const art=samples.map((_,i)=>rock(i+1))
let timer
addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(space,220)})
requestAnimationFrame(space)

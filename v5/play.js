'use strict'
const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let zh=false
try{zh=localStorage.getItem('orbitlab-lang')==='zh'}catch{}
const t=(a,b)=>zh?b:a,ice='#83ffe2',gold='#ffc28c'
let w,h,cx,cy,unit,arrow,area,base,mode=0,run=false,dirty=true,held=false
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
const pts=new Map()
function layout(){
 w=el.clientWidth;h=el.clientHeight
 const ratio=Math.min(2,devicePixelRatio)
 el.width=w*ratio;el.height=h*ratio;g.setTransform(ratio,0,0,ratio,0,0)
 const top=$('hud').getBoundingClientRect().bottom,bot=document.querySelector('footer').getBoundingClientRect().top
 cx=w/2;cy=(top+bot)/2;area=Math.max(140,Math.min(w,bot-top))
 unit=area*.309;arrow=unit*.74
 background(w,h);base=layer(el.width,el.height);base.getContext('2d').drawImage(el,0,0)
 dirty=true
}
function path(x,y,X,Y,color,width=1){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function circle(x,y,r,fill,edge,line=1){
 g.beginPath();g.arc(x,y,r,0,ta)
 if(fill){g.fillStyle=fill;g.fill()}
 if(edge){g.strokeStyle=edge;g.lineWidth=line;g.stroke()}
}
function label(s,x,y,color='#d6edff',size=13){
 g.font='600 '+size+'px system-ui';g.textAlign='center';g.fillStyle=color
 g.shadowBlur=5;g.shadowColor='#030918';g.fillText(s,x,y);g.shadowBlur=0
}
// Test particle in a fictional softened central potential, arbitrary units.
const soft=.18,vc=(1+soft*soft)**(-.75),dt=1/240
function potential(p){return -1/Math.sqrt(p.x*p.x+p.y*p.y+soft*soft)}
function kinetic(p){return (p.u*p.u+p.v*p.v)/2}
function step(p){
 let k=potential(p)**3*dt/2
 p.u+=p.x*k;p.v+=p.y*k
 p.x+=p.u*dt;p.y+=p.v*dt
 k=potential(p)**3*dt/2
 p.u+=p.x*k;p.v+=p.y*k
}
let launch={x:-1,y:0,u:.25,v:-.94},p,trail,preview,elapsed,far=false,hint='first',lastLaunch=null,count=0
function rewind(play=false){
 p={...launch};trail=[[p.x,p.y]];elapsed=0;run=play;far=false
 const q={...launch};preview=[[-1,0]]
 for(let n=0;n<2340;n++){
  step(q)
  if(n%6===0)preview.push([q.x,q.y])
  if(Math.hypot(q.x,q.y)>5)break
 }
 dirty=true
}
function classify(){
 const v=Math.hypot(launch.u,launch.v)
 if(kinetic(launch)+potential(launch)>=0)return 'escape'
 if(v<.33)return 'slow'
 if(Math.abs(launch.v)<.29)return 'radial'
 if(Math.abs(v-vc)<.045&&Math.abs(launch.u)<.05)return 'circle'
 if(lastLaunch&&Math.abs(lastLaunch.u-launch.u)<.05&&Math.abs(lastLaunch.v-launch.v)<.055)return 'repeat'
 return v<vc-.05?'tight':'wide'
}
function start(){
 hint=classify();lastLaunch={...launch};count++;rewind(true);ui(false)
}
function drawPath(points,scale,stroke,width){
 g.beginPath()
 for(const [x,y] of points)g.lineTo(cx+x*scale,cy+y*scale)
 g.strokeStyle=stroke;g.lineWidth=width;g.stroke()
}
function gravity(){
 const scale=unit/Math.max(1,Math.hypot(p.x,p.y)/1.32)
 for(let i=1;i<=4;i++)circle(cx,cy,scale*i*.5,null,'#aed0f31c')
 g.setLineDash([4,6]);drawPath(preview,scale,'#b2dbff85',1.4);g.setLineDash([])
 drawPath(trail,scale,'#4dfbd52b',10);drawPath(trail,scale,ice,2)
 planet(cx,cy,scale*.365)
 const x=cx+p.x*scale,y=cy+p.y*scale
 for(let j=1;j<=Math.min(32,trail.length);j++){
  const [a,b]=trail[trail.length-j]
  circle(cx+a*scale,cy+b*scale,6*(1-j/34), 'rgba(131,255,226,'+(.42*(1-j/33))+')')
 }
 const len=Math.hypot(p.u,p.v),f=elapsed?Math.min(arrow*.58,unit*.57/Math.max(len,.01)):arrow
 const X=x+p.u*f,Y=y+p.v*f,angle=Math.atan2(p.v,p.u)
 path(x,y,X,Y,ice,3)
 for(const sign of [-1,1])path(X,Y,X-13*Math.cos(angle+sign*.48),Y-13*Math.sin(angle+sign*.48),ice,3)
 glow(x,y,34,'#64fffbd0');circle(x,y,9,'#edffff',ice,2)
 circle(cx-scale,cy,13,null,'#abfff994')
 if(!elapsed){
  circle(X,Y,19,'#0d373c33',ice,2);circle(X,Y,25,null,'#82ffe268')
  label(t('DRAG','拖动'),clamp(X,42,w-42),Y-33,ice)
  label(t('Release to fly','松手起飞'),cx,cy+unit*1.43,gold,14)
 }
 const k=kinetic(p),u=potential(p)
 $('stats').textContent=t('Speed ','速度 ')+len.toFixed(2)+'   ·   '+t('Energy ','总能量 ')+(k+u).toFixed(3)+'\n'+t('Kinetic ','动能 ')+k.toFixed(2)+'   /   '+t('Potential ','势能 ')+u.toFixed(2)
}
let A=0,B=4,large=[true,true],zoom=1,rot=[0,.7],tilt=[0,.1],active=0,ref=0,models=[],pinch=0
const idx=i=>i?B:A
const diameter=i=>samples[idx(i)][large[i]?'diameter_max_m':'diameter_min_m']
const title=i=>samples[idx(i)].name.slice(1,-1)
function bus(x,y,l){
 const h=l*.27
 g.save();g.translate(x,y);g.fillStyle=gold;g.beginPath();g.roundRect(-l/2,-h,l,h,l*.04);g.fill()
 g.fillStyle='#182c41'
 for(let i=0;i<6;i++)g.fillRect(-l*.46+i*l*.154,-h*.88,l*.124,h*.51)
 circle(-l*.31,0,l*.064,'#17212a',gold);circle(l*.31,0,l*.064,'#17212a',gold)
 g.restore()
}
function size(){
 const gap=Math.min(w*.25,area*.44),max=Math.max(samples[A].diameter_max_m,samples[B].diameter_max_m,ref?100:12)
 const scale=Math.min(gap*1.68,area*.48)/Math.max(max,ref?100:60)*zoom
 for(let i=0;i<2;i++){
  g.save();g.beginPath();g.rect(i?cx:0,cy-area*.29,cx,area*.59);g.clip()
  const x=cx+(i?gap:-gap),d=diameter(i),r=scale*d/2
  const n=clamp(Math.ceil(r*2),64,360),id=idx(i)
  const tag=[id,n,rot[i],tilt[i]].join(':')
  if(models[i]?.tag!==tag)models[i]={tag,img:globe(id,rot[i],tilt[i],n)}
  glow(x,cy,r*1.55,'#79caff50')
  g.drawImage(models[i].img,x-r,cy-r,r*2,r*2)
  if(i===active)circle(x,cy,r+5,null,'#91ffe19a')
  g.restore()
  const y=cy-area*.36
  label(title(i),x,y,i?gold:ice,14)
  label((large[i]?t('MAX ','上限 '):t('MIN ','下限 '))+d.toFixed(1)+' m',x,y+21)
  g.save();g.beginPath();g.rect(i?cx:0,0,cx,h);g.clip()
  path(x-r,cy+area*.28,x+r,cy+area*.28,'#aac6dd')
  for(let k of [-1,1])path(x+k*r,cy+area*.28-4,x+k*r,cy+area*.28+4,'#aac6dd')
  g.restore()
 }
 const y=cy+area*.39,l=(ref?100:12)*scale
 if(ref){
  g.fillStyle='#b56045';g.fillRect(cx-l/2,y-l*.08,l,l*.08)
  for(let k=0;k<=4;k++)path(cx-l/2,y-l*.02*k,cx+l/2,y-l*.02*k,'#ffdcb3')
  for(let k of [-1,1])path(cx+k*l/2,y,cx+k*l/2,y-l*.08,'white',2)
 }else{
  for(let i=-2;i<=2;i++)bus(cx+i*l*1.02,y,l)
 }
 label((ref?t('100 m sprint','100 米跑道'):t('5 buses × 12 m','5 辆公交车 × 12 米'))+'   ·   '+zoom.toFixed(2)+'×',cx,y+24,gold)
 const ratio=diameter(0)/diameter(1)
 $('stats').textContent=t('A / B diameter ','A / B 直径 ')+ratio.toFixed(2)+'×  ·  '+t('volume ','体积 ')+(ratio**3).toFixed(2)+'×'
}
const hints={
 first:()=>t('Drag the mint arrow. Try to draw a circle.','拖动绿色箭头，试着画出一个圆。'),
 slow:()=>t('Little sideways speed. Pull farther upward for a loop.','横向速度太小，向上拉长箭头试试。'),
 radial:()=>t('A radial push gives little turning motion. Try a vertical arrow.','径向速度很难带来环绕运动。把箭头转向竖直。'),
 circle:()=>t('Nearly circular! A longer arrow stretches the loop.','接近圆形！拉长箭头，看看轨迹怎么变。'),
 escape:()=>t('Nonnegative energy lets it escape. Shorten the arrow.','总能量非负，可以逃逸。缩短箭头再试。'),
 tight:()=>t('Watch speed rise near the center as potential energy falls.','靠近中心时势能下降，速度随之增加。'),
 wide:()=>t('To round the loop, point straight up at speed 0.98.','要接近圆形，试试竖直向上、速度 0.98。'),
 repeat:()=>t('Keep the length and change direction. Same energy, new path.','保持长度只改变方向。同样的能量，不同的路线。'),
 rotate:()=>t('Drag either world to rotate. Pinch to zoom. Tap to change size.','拖动任一模型旋转，双指缩放，轻点切换尺寸。'),
 volume:()=>t('Diameter changes by 2.24×. Spherical volume changes by 11.18×.','直径上下限相差约 2.24 倍，球体体积相差约 11.18 倍。'),
 twist:()=>t('Rotation changes the surface view, not the diameter. Tap a world.','旋转只改变表面视角。轻点模型切换直径。'),
 zoom:()=>t('Zoom changes the view. The bus or track scales with both bodies.','缩放只改变视野，参照物和模型同步缩放。'),
 overlap:()=>t('These ranges overlap. Flip one to minimum and the other to maximum.','这两组区间有重叠。试试一个取下限，另一个取上限。'),
 gap:()=>t('These bands are separate. Can either size switch reverse the order?','两组区间分离。切换上下限能改变大小顺序吗？')
}
let sizeHint='rotate'
function message(){
 $('hint').textContent=mode?hints[sizeHint]():far?t('Out of frame. Replay or try a shorter arrow.','已飞出视野。重放或缩短箭头。'):hints[hint]()
}
function ui(resize=true){
 document.documentElement.lang=zh?'zh-CN':'en'
 $('gravity').textContent=t('Gravity','引力沙盒')
 $('size').textContent=t('NASA scale','NASA 尺寸')
 $('gravity').setAttribute('aria-pressed',!mode)
 $('size').setAttribute('aria-pressed',!!mode)
 $('info').textContent=t('Lab notes','实验说明')
 $('lang').textContent=t('中文','English')
 $('heading').textContent=mode?t('NASA NEOWS  /  26 DEC 2026 ARCHIVE','NASA NEOWS  /  2026-12-26 归档'):t('FICTIONAL GRAVITY  /  ARBITRARY UNITS','虚构引力场  /  归一化单位')
 $('note').textContent=mode?t('Illustrative spheres · Catalog diameter estimates via Fly Sprite · Offline','示意球体 · 直径估计来自 Fly Sprite 获取的目录归档 · 非实时'):t('Softened gravity · Decorative planet · No real orbits or collisions','软化引力模型 · 行星为示意 · 不计算真实轨道或碰撞')
 el.setAttribute('aria-label',mode?t('Rotate with arrows, plus or minus to zoom.','方向键旋转，加减键缩放。'):t('Arrow keys edit velocity. Space runs or pauses.','方向键调整速度，空格开始或暂停。'))
 if(resize){
  $('tools').replaceChildren();$('actions').replaceChildren()
  const btn=(id,text,fn,main=false)=>{
   const e=document.createElement('button');e.id=id;e.textContent=text
   const titles={flipA:t('Toggle A diameter','切换 A 直径'),flipB:t('Toggle B diameter','切换 B 直径'),minus:t('Zoom out','缩小'),plus:t('Zoom in','放大')}
   if(titles[id])e.setAttribute('aria-label',titles[id])
   if(main)e.className='go'
   e.onclick=fn;$('tools').append(e)
  }
  if(!mode){
   btn('pause','',toggle,true)
   btn('replay',t('↻ Replay','↻ 重放'),()=>{rewind(true);ui(false)})
   btn('reset',t('Reset','重置'),reset)
  }else{
   for(let i=0;i<2;i++){
    const sel=document.createElement('select');sel.id='object'+i
    sel.setAttribute('aria-label',t('Sample ','样本 ')+(i?'B':'A'))
    samples.forEach((o,j)=>sel.add(new Option((i?'B · ':'A · ')+o.name.slice(1,-1),j)))
    sel.value=idx(i)
    sel.onchange=()=>{
     const n=+sel.value,old=idx(i)
     if(i){if(n===A)A=old;B=n}else{if(n===B)B=old;A=n}
     active=i;zoom=1
     sizeHint=Math.max(samples[A].diameter_min_m,samples[B].diameter_min_m)<Math.min(samples[A].diameter_max_m,samples[B].diameter_max_m)?'overlap':'gap'
     ui()
    }
    $('actions').append(sel)
   }
   btn('flipA','A ↕',()=>flip(0));btn('flipB','B ↕',()=>flip(1))
   btn('minus','−',()=>magnify(zoom/1.2));btn('plus','+',()=>magnify(zoom*1.2))
   btn('reference',ref?t('Bus','公交车'):t('Track','跑道'),()=>{ref=1-ref;zoom=1;sizeHint='zoom';ui()})
   btn('reset',t('Reset','重置'),reset)
  }
 }
 if(!mode)$('pause').textContent=run?t('Ⅱ Pause','Ⅱ 暂停'):elapsed&&!far?t('▶ Resume','▶ 继续'):t('▶ Release','▶ 松手起飞')
 message();dirty=true
 if(resize){$('stats').textContent=mode?'…':'…\n…';layout()}
}
function toggle(){
 if(!elapsed&&!run||far)return start()
 run=!run;ui(false)
}
function reset(){
 if(mode){A=0;B=4;large=[true,true];zoom=1;rot=[0,.7];tilt=[0,.1];active=0;ref=0;sizeHint='rotate'}
 else{launch={x:-1,y:0,u:.25,v:-.94};lastLaunch=null;hint='first';rewind()}
 ui()
}
function flip(i){large[i]=!large[i];active=i;sizeHint='volume';message();dirty=true}
function magnify(v){zoom=clamp(v,.5,2.4);sizeHint='zoom';message();dirty=true}
function aim(u,v){
 const k=Math.min(1,1.92/Math.max(.01,Math.hypot(u,v)))
 launch.u=u*k;launch.v=v*k;rewind();hint=classify();ui(false)
}
function distance(){const [s,e]=[...pts.values()];return Math.hypot(s.x-e.x,s.y-e.y)}
el.onpointerdown=e=>{
 if(!mode&&pts.size||pts.size>=2)return
 el.setPointerCapture(e.pointerId)
 const x=e.clientX,y=e.clientY-el.getBoundingClientRect().top
 pts.set(e.pointerId,{x,y,moved:false})
 if(mode){
  if(pts.size===2){pinch=distance();for(const q of pts.values())q.moved=true}
  if(pts.size===1)active=x<cx?0:1
  dirty=true
 }else{held=true;aim((x-cx+unit)/arrow,(y-cy)/arrow)}
}
el.onpointermove=e=>{
 const pt=pts.get(e.pointerId);if(!pt)return
 const x=e.clientX,y=e.clientY-el.getBoundingClientRect().top,dx=x-pt.x,dy=y-pt.y
 if(!mode)aim((x-cx+unit)/arrow,(y-cy)/arrow)
 else if(pts.size===1){
  if(!pt.moved&&Math.hypot(dx,dy)<4)return
  pt.moved=true;rot[active]+=dx*.018;tilt[active]=clamp(tilt[active]-dy*.013,-1.55,1.55)
  sizeHint='twist';message();dirty=true
 }
 pt.x=x;pt.y=y
 if(mode&&pts.size===2){
  const next=distance()
  if(pinch>1)magnify(zoom*next/pinch)
  pinch=next
 }
}
el.onpointerup=e=>{
 const pt=pts.get(e.pointerId);if(!pt)return
 pts.delete(e.pointerId)
 if(!mode){held=false;start()}
 else if(!pt.moved)flip(active)
}
el.onpointercancel=()=>{pts.clear();held=false}
el.onwheel=e=>{if(mode){e.preventDefault();magnify(zoom*Math.exp(-e.deltaY*.002))}}
el.onkeydown=e=>{
 const x=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),y=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
 if(x||y){
  if(mode){rot[active]+=.2*x;tilt[active]+=.2*y;dirty=true}
  else aim(launch.u+.05*x,launch.v+.05*y)
 }else if(e.key===' '){if(mode)flip(active);else toggle()}
 else if(mode&&['+','-','='].includes(e.key))magnify(zoom*(e.key==='-'?.8:1.25))
 else return
 e.preventDefault()
}
function switchMode(n){
 run=false;pts.clear();mode=n;ui()
}
$('gravity').onclick=()=>switchMode(0)
$('size').onclick=()=>switchMode(1)
$('lang').onclick=()=>{
 zh=!zh;try{localStorage.setItem('orbitlab-lang',zh?'zh':'en')}catch{}
 ui()
}
$('info').onclick=()=>{
 run=false;ui(false)
 $('about').innerHTML='<h2>OrbitLab / V5</h2><p>'+t('Drag anywhere to set the initial velocity from the left origin. The dashed line previews motion. The solid trail shows your run. Arrow length is rescaled during playback. Use arrows and Space on the canvas.','在画面中拖动，从左侧起点设定初速度。虚线预览，实线记录。回放时箭头长度重新缩放。可在画布上使用方向键和空格。')+'</p><p>'+t('Fixed center, negligible satellite mass. Specific potential −1/√(r²+0.18²). Total energy per unit mass stays nearly constant. No real state inputs. Tips use local rules.','中心固定，卫星质量忽略不计。单位质量势能 −1/√(r²+0.18²)，总比能近似守恒。不接收真实天体参数。提示由本地规则生成。')+'</p><p>'+t('Five archived NASA NeoWs entries via the original Fly Sprite connector. Model volumes πd³/6 use estimated diameter limits. Surfaces are fictional. A ↕ and B ↕ toggle limits. Pinch or use + and −.','原 Fly Sprite 连接器获取的五条 NASA NeoWs 归档。示意体积 πd³/6 取直径估计上下限，表面虚构。A ↕ 和 B ↕ 切换上下限，双指或加减键缩放。')+'</p><a href="observatory.html">'+t('V4 Observatory','V4 观测站')+'</a><a href="coach.html">Study plan</a><a href="echo.html">Echo Hunter</a><a href="source/VERIFIED.md">Sprite</a><a href="https://github.com/liu123-xu/orbitlab-hackmas-2026">GitHub</a><a href="orbitlab-source.zip">Source ZIP</a>'
 dialog.showModal()
}
$('close').onclick=()=>dialog.close()
window.addEventListener('resize',layout)
let last=0,rem=0
function animate(now){
 if(run&&!mode){
  rem+=Math.min(.05,(now-last)/1000)*1.05
  while(rem>=dt){
   step(p);elapsed++;rem-=dt
   if(elapsed%3===0)trail.push([p.x,p.y])
   if(trail.length>900)trail.shift()
   if(Math.hypot(p.x,p.y)>5){far=true;run=false;ui(false);break}
  }
  dirty=true
 }else rem=0
 last=now
 if(dirty){
  g.drawImage(base,0,0,w,h)
  if(mode)size();else gravity()
  dirty=false
 }
 requestAnimationFrame(animate)
}
rewind();ui();requestAnimationFrame(animate)

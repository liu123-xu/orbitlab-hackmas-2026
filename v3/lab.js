const $=id=>document.getElementById(id), canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
const key='orbitlab-echo-v1', gate=$('gate'), fire=$('fire')
let log=[], saved=true, locked=false, result=null, pulse=null, assisted=false
try{
 const raw=localStorage.getItem(key)
 log=normalizeEcho(JSON.parse(raw||'[]'))
 if(raw&&raw!==JSON.stringify(log))localStorage.setItem(key,JSON.stringify(log))
}catch{saved=false}
function label(){
 document.documentElement.lang=zh?'zh-CN':'en'
 document.title=tr('brand')
 for(const id of ['brand','title','intro','limit','center','hint','summary','clear','foot'])$(id).textContent=tr(id)
 $('language').textContent=zh?'English':'中文'
 canvas.setAttribute('aria-label',tr('diagram'))
 fire.textContent=tr(result?'next':'fire')
 $('coach').textContent=result?
  tr(result.reason)+(zh?'。':'. ')+tr('echo')+' '+task.echo.toFixed(1)+' s · '+tr('error')+' '+Math.abs(result.t-task.echo).toFixed(1)+' s. '+tr(plan().why):
  tr(assisted?'clue':task.why)
 update();historyView()
}
$('language').onclick=()=>{
 zh=!zh
 try{localStorage.setItem('orbitlab-lang',zh?'zh':'en')}catch{}
 label()
}
function plan(){
 let base={}
 try{base=JSON.parse(localStorage.getItem('orbitlab-mastery-v2'))||{}}catch{}
 const beginner=Math.min(base.units||0,base.distance||0)<1
 const last=log.at(-1), clean=last?.hit&&!last.help
 const i=!last?0:last.reason==='one_way'?(last.i===4?0:4):(last.i+1)%targets.length
 return {i,width:clean?4:last&&!last.hit?15:!last&&beginner?20:10,
 why:!last?beginner?'wide':'normal':clean?'precise':last.reason==='one_way'?'repair':last.hit?'solo':'retry'}
}
let task
function historyView(){
 $('score').textContent=tr('hits')+' '+log.filter(r=>r.hit).length+' / '+log.length+' · '+tr('skill')+' '+echoProfile(log)+'/3'+(saved?'':' · '+tr('session'))
 $('history').textContent=(log.slice().reverse().map(r=>targets[r.i].name+' '+r.t+' s · '+tr(r.reason)+(r.help?' ('+tr('help')+')':'')).join(' / ')||tr('empty'))+' · '+tr('rules')
}
function start(){
 task=plan();result=pulse=null;assisted=false
 const o=targets[task.i]
 $('target').textContent=o.name
 $('distance').textContent=o.km.toLocaleString('en-US')+' km'
 gate.disabled=$('hint').disabled=false;gate.value=120
 label()
}
function update(){
 $('value').textContent=gate.value+' s'
 $('range').textContent=tr('tolerance')+' ±'+task.width+' s'
 draw()
}
gate.oninput=update
$('hint').onclick=()=>{assisted=true;label()}
function draw(){
 const w=canvas.clientWidth,d=devicePixelRatio
 canvas.width=w*d;canvas.height=185*d;ctx.scale(d,d)
 const x=t=>24+(w-48)*t/500
 function dot(a,b,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill()}
 for(let j=0;j<90;j++)dot((j*137.3)%w,(j*j*13.4)%104,.75,'#466177')
 ctx.fillStyle='#37536e';ctx.fillRect(24,51,w-48,2);ctx.fillRect(24,133,w-48,2)
 dot(26,52,18,'#4ea8ef');dot(31,49,14,'#143a62')
 dot(w-26,52,11,'#be9984');dot(w-23,49,5,'#806858')
 ctx.textAlign='center';ctx.fillStyle='#c3dbed';ctx.font='12px monospace'
 ctx.fillText(tr('earth'),26,90);ctx.fillText(tr('target'),w-26,90)
 for(let t=0;t<=500;t+=100)ctx.fillText(t+'s',x(t),166)
 ctx.fillStyle='#78f6d166';ctx.fillRect(x(+gate.value-task.width),114,2*task.width*(w-48)/500,40)
 dot(x(+gate.value),134,4,'#78f6d1')
 if(pulse!=null){
 dot(x(500*(1-Math.abs(1-2*pulse))),52,6,'#ffbe6d')
 dot(x(pulse*task.echo),134,5,'#ffbe6d')
 ctx.fillStyle='#ffbe6d';ctx.fillText((pulse*task.echo).toFixed(1)+' s',w/2,35)
 }
}
window.onresize=draw
fire.onclick=()=>{
 if(result)return start()
 if(locked)return
 locked=gate.disabled=$('hint').disabled=fire.disabled=$('clear').disabled=true
 const t=+gate.value,i=task.i,echo=task.echo=targets[i].km/150000,delta=t-echo
 const hit=Math.abs(delta)<=task.width
 const reason=hit?'hit':Math.abs(t-echo/2)<=3?'one_way':delta<0?'early':'late'
 const begin=performance.now()
 function frame(now){
 pulse=Math.max(0,Math.min(1,(now-begin)/(matchMedia('(prefers-reduced-motion: reduce)').matches?1:1800)))
 draw()
 if(pulse<1)return requestAnimationFrame(frame)
 result={i,t,hit,reason,help:assisted}
 log=[...log,result].slice(-20)
 try{localStorage.setItem(key,JSON.stringify(log));saved=true}catch{saved=false}
 locked=fire.disabled=$('clear').disabled=false;label()
 }
 requestAnimationFrame(frame)
}
$('clear').onclick=()=>{try{localStorage.removeItem(key)}catch{saved=false}log=[];start()}
start()
canvas.style.touchAction='pan-y'
function moveGate(e){
 if(gate.disabled)return
 gate.value=500*(e.clientX-canvas.getBoundingClientRect().left-24)/(canvas.clientWidth-48)
 update()
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);moveGate(e)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))moveGate(e)}

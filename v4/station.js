'use strict'
const $=id=>document.getElementById(id),app=$('app'),dialog=document.querySelector('dialog')
const key='orbitlab-observatory-1'
function read(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}}
let zh=false,saved=true
try{zh=localStorage.getItem('orbitlab-lang')==='zh'}catch{saved=false}
const T=(a,b)=>zh?b:a
let log=read(key,[])
if(!Array.isArray(log))log=[]
log=log.filter(x=>x&&samples[x.a]&&samples[x.b]&&Number.isInteger(x.a)&&Number.isInteger(x.b)&&x.a!==x.b&&Number.isInteger(x.errors))
const name=i=>samples[i].name.replace(/[()]/g,'')
const fmt=x=>x.toFixed(1)
const lo=i=>samples[i].diameter_min_m,hi=i=>samples[i].diameter_max_m
const overlap=(i,j)=>Math.max(lo(i),lo(j))<=Math.min(hi(i),hi(j))
const stamp=()=>new Set(log.map(r=>r.a))
const unlocked=()=>new Set(log.map(r=>overlap(r.a,r.b))).size===2
let replay=0
function pause(){
 cancelAnimationFrame(replay)
 replay=0
 if($('play'))$('play').textContent=T('▶ Run clock','▶ 时间回放')
}
let a,b,phase='map',sec=60,probe=15,errors=0,feedback='',choice=-1,attempts=0
function chrome(){
 document.documentElement.lang=zh?'zh-CN':'en'
 document.title='OrbitLab · '+T('Orbital Observatory','轨道观测站')
 $('lang').textContent=T('中文','English')
 $('coach').textContent=T('Study plan','学习计划 · EN')
 $('echo').textContent=T('Echo Hunter','回波猎手')
 $('back').textContent=T('← Observatory','← 返回观测站')
 $('source').textContent=T('NASA NeoWs · 26 Dec 2026 archive via Fly Sprite · No live feed','NASA NeoWs · 2026-12-26 经 Fly Sprite 获取的归档 · 非实时')
}
function openLab(file){
 pause()
 dialog.showModal()
 const frame=document.querySelector('iframe')
 frame.title=file==='coach'?'Adaptive coach':'Echo Hunter'
 frame.src=file+'.html'
}
$('coach').onclick=()=>openLab('coach')
$('echo').onclick=()=>openLab('echo')
$('back').onclick=()=>dialog.close()
dialog.onclose=()=>{
 document.querySelector('iframe').src='about:blank'
 try{zh=localStorage.getItem('orbitlab-lang')==='zh'}catch{}
 render(false)
}
$('lang').onclick=()=>{
 zh=!zh
 try{localStorage.setItem('orbitlab-lang',zh?'zh':'en')}catch{saved=false}
 render(false)
}
function map(){
 const positions=[[16,26],[33,73],[50,32],[67,74],[84,25]]
 app.innerHTML=`<section id="map"><em>01 — 05　 /　${T('ORBITAL OBSERVATORY','轨道观测站')}</em>
 <h1 tabindex="-1">${T('Pick an asteroid.','选择一颗小行星')}</h1>
 <p>${T('Which one is bigger? Test the evidence in a 3–5 min expedition.','哪一颗更大？用 3–5 分钟亲手检验证据。')}</p>
 <div id="sky">${samples.map((o,i)=>`<button data-id="${i}" class="rock ${stamp().has(i)?'done':''}" style="left:${positions[i][0]}%;top:${positions[i][1]}%"><b><img alt="" src="${art[i]}"></b><span>${stamp().has(i)?'✓ ':''}${name(i)}</span></button>`).join('')}</div>
 <div id="status">${stamp().size} / 5　${T('studied','已研究')}　 ·　${unlocked()?T('Atlas unlocked','图鉴已解锁'):T('Atlas · solve both types','两类证据解锁图鉴')}</div>
 ${unlocked()?'<button id="atlas">'+T('Open atlas','打开图鉴')+'</button>':''}
 <p><small>${T('Illustration only. Positions, shapes and sizes are fictional. No orbit or risk prediction.','仅为示意。位置、形状和大小均为虚构，不预测轨道或风险。')}</small></p>
 ${log.length?'<button id="reset">'+T('Reset expedition log','清空探索记录')+'</button>':''}</section>`
 app.querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>launch(+el.dataset.id))
 if($('atlas'))$('atlas').onclick=()=>go('atlas')
 if($('reset'))$('reset').onclick=()=>{if(confirm(T('Clear only the observatory log?','仅清空观测站探索记录？'))){log=[];persist();go('map')}}
}
function persist(){try{localStorage.setItem(key,JSON.stringify(log))}catch{saved=false}}
function launch(i,j){
 a=i
 const candidates=samples.map((_,k)=>k).filter(k=>k!==i)
 const prev=log.at(-1)
 const score=k=>Number(!log.some(x=>x.a===i&&x.b===k))*4+Number(prev&&overlap(prev.a,prev.b)!==overlap(i,k)||!prev&&overlap(i,k))*2+Number(!stamp().has(k))
 b=j??candidates.sort((x,y)=>score(y)-score(x))[0]
 sec=60;probe=15;errors=0;go('time')
}
function go(next){phase=next;feedback='';attempts=0;choice=-1;render(true)}
function shell(title,body,step){
 app.innerHTML=`<section class="panel"><div class="line"><button id="home">← ${T('Star chart','星图')}</button><em>${name(a)}　/　${name(b)}</em></div>
 <div class="steps" aria-hidden="true">${[1,2,3].map(n=>'<i class="'+(n<=step?'lit':'')+'"></i>').join('')}</div>
 <h2 tabindex="-1">${step<4?step+' / 3　':''}${title}</h2>${body}<div role="status" id="feedback"></div></section>`
 $('home').onclick=()=>go('map')
}
function tracks(){
 return [a,b].map((i,k)=>`<div class="line" style="margin:4px 0"><b>${k?'B':'A'} · ${name(i)}</b><span>${phase==='time'?samples[i].speed_kms.toFixed(3)+' km/s':fmt(lo(i))+' – '+fmt(hi(i))+' m'}</span></div>
 <div class="track"><div class="band ${k?'gold':''}" id="band${k}"></div><div class="pin" id="pin${k}"></div></div>`).join('')
}
function slider(){
 const time=phase==='time'
 const support=log.at(-1)?.errors>1
 shell(time?T('Sync the clocks','校准时间'):T('Find the boundary','寻找分界'),`
 ${support?'<em>'+T('Coach · Extra guide after retries','教练 · 根据上轮重试增加引导')+'</em><p>'+(time?T('The white marks show 6,000 km. Align the end of A with its mark.','白线代表 6,000 km。让 A 的末端与白线重合。'):T('Compare the two inner edges. Move the test line between them.','比较两个内侧端点，把测试线移到它们之间。'))+'</p>':''}
 <p>${time?T('Run the clock or drag until A covers 6,000 km (±100 km). Watch B over the same time.','回放或拖动时间，让 A 走过 6,000 km（允许误差 100 km）。观察同时段的 B。'):T('Place the white line inside both diameter bands. If they never overlap, park it in the gap.','让白线同时落入两个直径估计区间。若没有重叠，就把线停在间隙里。')}</p>
 ${time?'':'<div id="meter"><div id="disk0">A</div><div id="disk1">B</div></div>'}
 ${tracks()}<div class="line"><label for="dial">${time?T('Elapsed time','经过时间'):T('Test diameter','测试直径')}</label><output id="val"></output></div>
 <input type="range" id="dial" min="0" max="${time?600:200}" value="${time?sec:probe}">
 <p id="readout"></p><p><small>${time?T('Constant catalog speeds × time. Common 0–14,000 km scale. No real paths.','归档速度视为恒定，与时间相乘。共用 0–14,000 km 标尺，非实际路径。'):T('0–200 m · Circles show the test size clamped to each range. Bands are estimates, not probabilities.','0–200 m · 圆形显示各区间中最接近测试值的直径。区间是估计范围，不代表概率。')}</small></p>
 <div class="choices"><button id="check" class="primary">${time?T('Lock time','锁定时间'):T('Test evidence','检验证据')}</button>${time?'<button id="play"></button>':''}<button id="hint">${T('Hint','提示')}</button></div>`,time?1:2)
 if(time){
  pause()
  $('play').onclick=()=>{
   if(replay)return pause()
   if(sec>=600)sec=0
   feedback=''
   const start=performance.now(),base=sec
   $('play').textContent=T('Ⅱ Pause','Ⅱ 暂停')
   function tick(now){
    sec=Math.min(600,base+Math.floor(Math.max(0,now-start)/14))
    $('dial').value=sec;update()
    if(sec<600)replay=requestAnimationFrame(tick)
    else pause()
   }
   replay=requestAnimationFrame(tick)
  }
 }
 $('dial').oninput=e=>{pause();if(time)sec=+e.target.value;else probe=+e.target.value;feedback='';update()}
 $('hint').onclick=()=>{pause();feedback='hint';update()}
 $('check').onclick=()=>{
  pause()
  const good=time?Math.abs(sec*samples[a].speed_kms-6000)<=100:validProbe()
  if(good){go(time?'probe':'judge');return}
  errors++;attempts++;feedback=attempts>=2?'hint':'adjust';update()
 }
 update()
}
function bounds(){
 const x=Math.max(lo(a),lo(b)),y=Math.min(hi(a),hi(b))
 return [Math.min(x,y),Math.max(x,y)]
}
function validProbe(){const [low,high]=bounds();return probe>low&&probe<high}
function update(){
 const time=phase==='time',dist=i=>samples[i].speed_kms*sec
 const [low,high]=bounds()
 const inside=i=>probe>=lo(i)&&probe<=hi(i)
 ;[a,b].forEach((i,k)=>{
  const band=$('band'+k),pin=$('pin'+k)
  band.style.left=(time?0:lo(i)/2)+'%'
  band.style.width=(time?dist(i)/140:(hi(i)-lo(i))/2)+'%'
  pin.style.left=(time?6000/140:probe/2)+'%'
  if(!time){
   const disk=$('disk'+k),size=Math.min(hi(i),Math.max(lo(i),probe))*.5
   disk.style.width=disk.style.height=size+'px';disk.textContent=size>=22?(k?'B':'A'):''
   disk.style.borderStyle=inside(i)?'solid':'dashed'
  }
 })
 $('val').textContent=time?sec+' s':probe+' m'
 $('readout').textContent=[a,b].map((i,k)=>(k?'B':'A')+' · '+(time?fmt(dist(i))+' km':inside(i)?T('inside','区间内'):T('outside','区间外'))).join('　 /　 ')
 const hint=time?T('Divide 6,000 by A’s speed. Try ','用 6,000 除以 A 的速度。试试 ')+Math.round(6000/samples[a].speed_kms)+' s':T('Compare the higher minimum and lower maximum. Try ','比较较大的下限和较小的上限。试试 ')+Math.round((low+high)/2)+' m'
 const adjust=time?(dist(a)<6000?T('Too short. Add time.','距离不足，增加时间。'):T('Too far. Reduce time.','距离过长，减少时间。')):probe<low?T('Move right toward the inner edges.','向右移，靠近两个内侧端点。'):T('Move left toward the inner edges.','向左移，靠近两个内侧端点。')
 $('feedback').textContent=feedback==='hint'?hint:feedback?adjust:''
}
function conclusion(){
 return overlap(a,b)?T('Both ranges include ','两个区间都包含 ')+probe+T(' m. These estimates alone cannot rank the diameters.',' m。仅凭估计范围无法判定大小。'):
 T('The smaller upper limit falls below the other minimum. Gap: ','较小区间的上限仍低于较大区间的下限。间隔为 ')+fmt(bounds()[1]-bounds()[0])+' m.'
}
function judge(){
 shell(T('What can you defend?','证据支持哪种结论？'),`<p>${T('Using only these diameter ranges, which conclusion holds?','只看直径估计区间，哪种结论成立？')}</p>${tracks()}<p>${T('Your test line','测试线')} · ${probe} m</p>
 <div class="choices">${[T('A is larger','A 更大'),T('B is larger','B 更大'),T('Cannot tell','证据不足')].map((t,i)=>'<button aria-pressed="'+(choice===i)+'" data-pick="'+i+'">'+t+'</button>').join('')}</div>`,3)
 ;[a,b].forEach((i,k)=>{
  $('band'+k).style.cssText='left:'+lo(i)/2+'%;width:'+(hi(i)-lo(i))/2+'%'
  $('pin'+k).style.left=probe/2+'%'
 })
 const answer=overlap(a,b)?2:lo(a)>hi(b)?0:1
 if(choice!==-1)$('feedback').textContent=conclusion()
 app.querySelectorAll('[data-pick]').forEach(el=>el.onclick=()=>{
  choice=+el.dataset.pick
  if(choice!==answer){
   errors++;$('feedback').textContent=conclusion()
   app.querySelectorAll('[data-pick]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===el)))
   return
  }
  log.push({a,b,errors});log=log.slice(-100);persist();go('done')
 })
}
function nextPair(){
 const pair=[a,b].find(i=>i!==4)
 return overlap(a,b)?[4,pair]:[(pair+1)%4,pair]
}
function done(){
 const [i,j]=nextPair()
 shell(T('Observation logged','观测已归档'),`<em>✓　${name(a)}　·　${stamp().size}/5</em>
 <p>${T('In ','经过 ')}${sec} s, A ≈ ${fmt(sec*samples[a].speed_kms)} km, B ≈ ${fmt(sec*samples[b].speed_kms)} km.</p>
 <p>${conclusion()}</p>
 <p>${errors?T('You corrected ','本轮修正了 ')+errors+T(' attempts. Try a different pair to check your reasoning.',' 次。换组样本检验推理。'):T('No retries. Try the opposite kind of evidence.','一次通过。试试相反类型的证据。')}</p>
 <p>${unlocked()?T('Atlas unlocked · Compare all five samples.','已解锁图鉴 · 可比较全部五个样本。'):T('One more evidence type unlocks the atlas.','再完成另一类证据任务即可解锁图鉴。')}</p>
 <div class="choices"><button id="again" class="primary">${T('Next pair','下一组')} · ${name(i)} + ${name(j)}</button>${unlocked()?'<button id="atlas">'+T('Explore atlas','探索图鉴')+'</button>':''}</div>
 <p><small>${saved?T('Last 100 results stored in this browser only.','仅本浏览器保留最近 100 次结果。'):T('Session only.','仅本次会话。')}</small></p>`,4)
 $('again').onclick=()=>launch(i,j)
 if($('atlas'))$('atlas').onclick=()=>go('atlas')
}
function atlas(){
 app.innerHTML=`<section class="panel"><div class="line"><button id="home">← ${T('Star chart','星图')}</button><em>05 / NASA NeoWs</em></div><h2 tabindex="-1">${T('Diameter atlas','直径图鉴')}</h2>
 <p>${T('Choose two samples for a custom expedition. Scale 0–200 m.','选择两颗样本，自定义下一次实验。标尺 0–200 m。')}</p>
 ${samples.map((o,i)=>`<div class="line"><button data-sample="${i}" aria-pressed="false">${name(i)}</button><span>${fmt(lo(i))} – ${fmt(hi(i))} m</span></div><div class="track"><div class="band" style="left:${lo(i)/2}%;width:${(hi(i)-lo(i))/2}%"></div></div>`).join('')}</section>`
 $('home').onclick=()=>go('map')
 let first=null
 app.querySelectorAll('[data-sample]').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.sample
  if(first!==null&&first!==i)return launch(first,i)
  first=first===i?null:i;el.setAttribute('aria-pressed',String(first!==null))
 })
}
function render(focus){
 pause()
 chrome()
 ;({map,time:slider,probe:slider,judge,done,atlas})[phase]()
 if(focus){app.querySelector('h1,h2').focus({preventScroll:true});window.scrollTo(0,0)}
}
render(false)

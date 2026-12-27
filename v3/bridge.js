const echoKey='orbitlab-echo-v1'
function readEcho(){
 try{
  const items=JSON.parse(localStorage.getItem(echoKey))
  return normalizeEcho(items)
 }catch{return []}
}
function recommend(){
 const r=routeFor(mastery,readEcho(),min)
 const lesson=M.topics[r.weakest]
 const lab='Echo Hunter (3 min)'
 const coach=lesson+' ('+(r.weakest==='units'?3:4)+' min)'
 const order=r.first?[lab,coach]:[coach,lab]
 $('suggestion').textContent=(r.repair?'Last attempt was close to one-way time. Try the return leg. ':r.first?'Ready to test round-trip reasoning. ':'Practise the weaker prerequisite first. ')+order.slice(0,r.both?2:1).join(' → ')+'.'
 $('echoLevel').textContent='Round trip · '+r.level+'/3'
 $('pair').hidden=!!mission?.pending.length
 $('pair').textContent=r.first?'Start with Echo Hunter':'Start with '+lesson
}
function openEcho(){
 $('labDialog').showModal()
 $('sim').src='./echo.html'
}
$('openEcho').onclick=openEcho
$('back').onclick=()=>$('labDialog').close()
$('labDialog').onclose=()=>{
 $('sim').src='about:blank'
 recommend()
 if(pairAfter==='coach'){
  pairAfter=null
  startCoach()
 }
}
let pairAfter=null,pairedSkill
function startCoach(){
 const card=all.find(c=>c.kind===pairedSkill)
 mission={budget:card.minutes,focus:pairedSkill,pending:[card],completed:[],used:0,correct:0,attempted:[]}
 currentAttempts=0
 renderPlan();showQuestion()
 $('exercise').scrollIntoView({block:'center'})
}
$('pair').onclick=()=>{
 const r=routeFor(mastery,readEcho(),min)
 pairedSkill=r.weakest
 pairAfter=r.both?(r.first?'coach':'lab'):null
 if(r.first)openEcho()
 else startCoach()
}
function afterLesson(){
 if(!mission.pending.length&&pairAfter==='lab'){
  pairAfter=null
  openEcho()
 }
}
$('reset').addEventListener('click',()=>{
 try{localStorage.removeItem(echoKey)}catch{}
 recommend()
})
window.addEventListener('storage',e=>{if(e.key===echoKey)recommend()})
recommend()

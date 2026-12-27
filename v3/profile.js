function echoProfile(records){
 const independent=new Set()
 for(const r of records.slice(-20)){
  if(!r.hit) independent.delete(r.i)
  else if(!r.help) independent.add(r.i)
 }
 return Math.min(3,independent.size)
}
function routeFor(mastery,records,budget){
 const weakest=(mastery.units||0)<=(mastery.distance||0)?'units':'distance'
 const level=echoProfile(records)
 const repair=records.at(-1)?.reason==='one_way'
 const first=repair || ((mastery[weakest]||0)>=1 && level<3)
 const minutes=weakest==='units'?3:4
 return {first,weakest,level,repair,both:budget>=3+minutes}
}
function normalizeEcho(items){
 const legacy={'命中':'hit','只算单程':'one_way','开窗偏早':'early','开窗偏晚':'late'}
 return (Array.isArray(items)?items:[]).filter(r=>r&&Number.isInteger(r.i)&&r.i>=0&&r.i<5&&typeof r.hit==='boolean'&&typeof r.help==='boolean'&&Number.isFinite(r.t)&&r.t>=0&&r.t<=500)
 .map(({i,t,hit,help,reason})=>({i,t,hit,help,reason:legacy[reason]||reason}))
 .filter(r=>['hit','one_way','early','late'].includes(r.reason)&&r.hit===(r.reason==='hit')).slice(-20)
}

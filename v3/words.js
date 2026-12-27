const words={
 brand:['◉ ORBITLAB / Echo Hunter','◉ ORBITLAB / 回波猎手'],
 title:['When will the echo arrive?','回波何时到达？'],
 intro:['Slide the green window to predict the round trip. Use 300,000 km/s for light.','拖动绿色窗口，预测光往返所需时间。光速取 300,000 km/s。'],
 limit:['Hypothetical model with a stationary target and perfect reflection. No transmission, real measurements, object location or hazard assessment.','假想简化实验，目标静止、理想反射。无发射或实际测量能力，不能用于定位天体或判断危险性。'],
 center:['Window center','接收窗口中心'],hint:['Hint','推导提示'],fire:['Simulate ↗','模拟发射 ↗'],next:['Next target →','下一颗 →'],
 summary:['Local history & selection rules','本机记录与选题依据'],clear:['Clear echo history','清除回波记录'],
 foot:['NASA NeoWs · 2026-12-26 archive via Fly Sprite · Five miss distances rounded to km. Fixed Earth center, no attenuation. Accelerated playback, diagram not to scale. Last 20 trials saved locally when available.','NASA NeoWs · 2026-12-26 归档 · Fly Sprite 连接器 · 5 条近地距离取整至 km。地心静止，忽略衰减。图示不按空间比例，播放已加速。存储可用时仅在本机保留最近 20 次实验。'],
 diagram:['Round trip above, reception timeline from 0 to 500 seconds below.','上方为信号往返示意，下方是 0 至 500 秒接收时间轴。'],
 earth:['Earth','地球'],target:['Target','目标'],hits:['Hits','命中'],skill:['Mastery','独立掌握'],session:['Session only','仅本页'],
 empty:['No trials yet.','暂无记录'],help:['with hint','使用提示'],tolerance:['Tolerance','允许误差'],
 wide:['Start with a wider window while practising units or distance.','单位或距离技能尚在练习，首次放宽窗口。'],
 normal:['Start with the standard window.','基础技能已练习，从标准窗口开始。'],
 precise:['Independent hit. Try a narrower window next.','独立命中，缩窄窗口检验精度。'],
 repair:['Try a very different distance and include the return trip.','切换到距离差最大的目标，留意返程。'],
 solo:['Try the next target without a hint.','这次试试独立推导。'],
 retry:['Try a new target with a wider window.','上次未命中，放宽窗口，换目标再试。'],
 clue:['One leg takes distance ÷ light speed. The return adds another leg. Use 2 × distance ÷ light speed.','去程用时 = 距离 ÷ 光速。返程也要走同样远，接收时刻 = 2 × 距离 ÷ 光速。'],
 hit:['Hit','命中'],one_way:['Possible one-way estimate. Include the return trip','可能只算了去程，别忘了反射回来的时间'],early:['Window too early','开窗偏早'],late:['Window too late','开窗偏晚'],
 echo:['Echo at','回波到达'],error:['offset','与中心相差'],rules:['Unaided hits on distinct targets count up to three. A miss removes credit for that target.','不同目标独立命中最多计三分。未命中会撤销该目标的分数。']
}
let zh=false
try{zh=localStorage.getItem('orbitlab-lang')==='zh'}catch{}
const tr=k=>words[k][Number(zh)]

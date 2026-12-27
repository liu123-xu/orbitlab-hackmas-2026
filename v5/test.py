from pathlib import Path
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import time,os
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
out=Path('shots')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 for w in (390,1366):
  start=time.monotonic()
  page=browser.new_page(viewport={'width':w,'height':844},has_touch=w==390,is_mobile=w==390)
  page.set_default_timeout(9000)
  errors=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.goto('http://127.0.0.1:'+str(server.server_port))
  ev=page.evaluate
  page.wait_for_selector('#pause')
  def snap(name):
   page.wait_for_function('!dirty')
   assert ev('document.documentElement.scrollWidth<=innerWidth')
   page.screenshot(path=out/f'{name}-{w}.png')
  drift=ev('''()=>{let m=0;for(const speed of [.05,.52,.98,1.28,1.6]){const a={x:-1,y:0,u:.1,v:-speed},e=kinetic(a)+potential(a);for(let i=0;i<8000;i++){step(a);m=Math.max(m,Math.abs(kinetic(a)+potential(a)-e))}}return m}''')
  print('energy error',drift,flush=True)
  assert drift<.01
  snap('start')
  x,y,r,k=ev('[cx-unit,cy,unit,arrow]')
  cdp=page.context.new_cdp_session(page)
  def touch(kind,points):
   cdp.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(x=X,y=Y,id=i) for i,(X,Y) in enumerate(points)]))
  def drag(a,b,c,d):
   if w==390:
    touch('Start',[(a,b)])
    for i in range(1,7):touch('Move',[(a+(c-a)*i/6,b+(d-b)*i/6)])
    touch('End',[])
   else:
    page.mouse.move(a,b);page.mouse.down();page.mouse.move(c,d,steps=8);page.mouse.up()
  drag(x+k*.25,y-k*.94,x,y-k*.98)
  assert ev('run&&hint==="circle"'),ev('[hint,launch]')
  page.wait_for_function('elapsed>280')
  page.click('#pause')
  snap('flight')
  assert not ev('run')
  page.click('#replay')
  assert ev('run && elapsed<250')
  page.click('#reset')
  drag(x+k*.25,y-k*.94,x,y-k*1.6)
  assert ev('hint==="escape"')
  page.click('#size')
  snap('scale')
  drag(w*.28,y,w*.43,y-26)
  assert ev('rot[0]>.3')
  if w==390:
   touch('Start',[(145,y),(245,y)]);touch('Move',[(122,y),(268,y)]);touch('End',[])
  else:page.mouse.wheel(0,-120)
  page.wait_for_function('zoom>1.1')
  snap('zoom')
  if w==390:
   page.tap('canvas',position=dict(x=int(w*.24),y=int(y)))
   assert ev('!large[0]')
   page.tap('canvas',position=dict(x=int(w*.24),y=int(y)))
  page.click('#reference')
  page.select_option('#object1','1')
  assert ev('sizeHint==="overlap"')
  page.click('#flipA')
  assert ev('!large[0]&&ref===1')
  page.click('#lang')
  snap('compare')
  page.click('#gravity')
  page.click('#reset')
  assert ev('!run&&!elapsed')
  assert not errors,errors
  print('PASS',w,round(time.monotonic()-start,2),flush=True)
  page.close()
 browser.close()
server.shutdown()

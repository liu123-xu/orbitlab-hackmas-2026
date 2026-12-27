from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
root=os.environ.get('SITE_URL','http://127.0.0.1:'+str(server.server_port)+'/')
out=Path('qa-output')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 for w in [390,1366]:
  p=b.new_page(viewport=dict(width=w,height=844),has_touch=w==390,is_mobile=w==390,reduced_motion='reduce')
  p.set_default_timeout(8000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(root)
  p.wait_for_selector('.rock')
  print(w,p.evaluate('performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd'),errors,flush=True)
  def shot(tag):
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.screenshot(path=out/f'{tag}{w}.png')
  shot('map')
  assert p.locator('.rock').count()==5
  assert p.evaluate('Array.from(document.querySelectorAll(".rock")).every(e=>e.getBoundingClientRect().bottom<innerHeight)')
  if w==390:p.tap('[data-id="0"]')
  else:p.locator('[data-id="0"]').press('Enter')
  p.locator('#dial').press('ArrowRight')
  assert p.input_value('#dial')=='61'
  p.click('#play')
  p.wait_for_function('Number(document.querySelector("#dial").value)>65')
  p.click('#play')
  p.fill('#dial','61')
  p.click('#check')
  assert 'short' in p.inner_text('#feedback')
  p.click('#lang')
  assert '不足' in p.inner_text('#feedback')
  p.fill('#dial','482')
  p.click('#check')
  p.fill('#dial','112')
  shot('probe')
  p.click('#check')
  p.click('[data-pick="0"]')
  assert '包含' in p.inner_text('#feedback')
  p.click('[data-pick="2"]')
  p.click('#again')
  assert '增加引导' in p.inner_text('#app')
  p.fill('#dial','270')
  p.click('#check')
  p.fill('#dial','55')
  p.click('#check')
  p.click('[data-pick="1"]')
  p.click('#atlas')
  assert p.locator('[data-sample]').count()==5
  p.click('[data-sample="2"]')
  p.click('[data-sample="3"]')
  p.fill('#dial','293')
  p.click('#echo')
  f=p.frame_locator('iframe')
  f.locator('#gate').fill('194')
  f.locator('#fire').click()
  f.locator('#fire:enabled').wait_for()
  assert '命中' in f.locator('#coach').inner_text()
  p.click('#back')
  assert p.input_value('#dial')=='293'
  p.click('#coach')
  f.locator('[data-min="10"]').click()
  f.locator('#launch').click()
  f.locator('#response').wait_for()
  p.click('#back')
  p.reload()
  assert p.locator('.done').count()==2 and p.inner_text('#lang')=='English'
  p.click('#lang')
  assert 'atlas' in p.inner_text('#atlas').lower()
  assert not errors,errors
  print('PASS',w,flush=True)
  p.close()
 b.close()
server.shutdown()

#!/usr/bin/env python3
"""OrbitLab: a personal physics tutor from daily NASA close-approach data."""
import argparse, datetime as dt, html, json, math, subprocess, sys
import urllib.parse, urllib.request
from pathlib import Path

GATEWAY_ROOT='http://sprite.internal/v1/gateway/'
CONNECTOR='orbitlab-nasa-demo'
MOON_KM=384400.0  # rounded mean Earth–Moon distance for comparison
def get_gateway():
    result=subprocess.run(['sprite-env','connectors','find',CONNECTOR],timeout=12,capture_output=True,text=True,check=True)
    found=json.loads(result.stdout)
    if found.get('match')!='connected':
        raise RuntimeError('NASA connector is not connected. No external fallback.')
    info=found.get('connector') or {}
    gateway=info.get('gateway_base_url','')
    u=urllib.parse.urlsplit(gateway)
    if not gateway.startswith(GATEWAY_ROOT) or u.netloc!='sprite.internal' or u.query or u.fragment:
        raise RuntimeError('Unexpected connector gateway')
    return gateway.rstrip('/')

def get_feed(date):
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs): raise RuntimeError('Redirect refused')
    day=dt.date.fromisoformat(date).isoformat()
    # Connector injects the public credential; the agent never sends a key.
    url=get_gateway()+'/neo/rest/v1/feed?'+urllib.parse.urlencode({'start_date':day,'end_date':day})
    with urllib.request.build_opener(NoRedirect).open(urllib.request.Request(url,method='GET',headers={'Accept':'application/json'}),timeout=25) as response:
        raw=response.read(5_000_001)
        if len(raw)>5_000_000: raise ValueError('Too much data')
        print('Connector request: GET /neo/rest/v1/feed, HTTP',response.status,file=sys.stderr)
    data=json.loads(raw)
    if not isinstance(data,dict):raise ValueError('Unexpected data format')
    return data

def positive(x):
    x=float(x)
    if not math.isfinite(x) or x<=0: raise ValueError('Expected positive measurement')
    return x

def extract(data,date):
    entries=data.get('near_earth_objects',{}).get(date)
    if not isinstance(entries,list): raise ValueError('No valid data for requested date')
    observations=[];rejected=0;seen=set()
    for entry in entries:
        try:
            diameter=entry['estimated_diameter']['kilometers']
            lo=positive(diameter['estimated_diameter_min']); hi=positive(diameter['estimated_diameter_max'])
            if hi<lo: raise ValueError('Reversed size interval')
            for approach in entry['close_approach_data']:
                if approach.get('close_approach_date')!=date or approach.get('orbiting_body')!='Earth':continue
                key=(str(entry['id']),str(approach.get('epoch_date_close_approach',date)))
                if key in seen: raise ValueError('Duplicate encounter')
                speed=positive(approach['relative_velocity']['kilometers_per_second'])
                distance=positive(approach['miss_distance']['kilometers'])
                observations.append({'id':str(entry['id']),'name':str(entry['name'])[:100],
                    'speed_kms':speed,'distance_km':distance,'lunar_distances':distance/MOON_KM,
                    'diameter_min_m':lo*1000,'diameter_max_m':hi*1000})
                seen.add(key)
        except (KeyError,TypeError,ValueError,OverflowError): rejected+=1
    return observations, {'records':len(entries),'accepted':len(observations),'rejected':rejected}

def make_cards(observations):
    if not observations:return []
    closest=min(observations,key=lambda x:x['distance_km'])
    fastest=max(observations,key=lambda x:x['speed_kms'])
    broad=max(observations,key=lambda x:(x['diameter_max_m']-x['diameter_min_m'])/(x['diameter_max_m']+x['diameter_min_m']))
    q=[]
    def card(id,topic,minutes,score,question,hint,answer,unit,formula,detail):
        q.append(dict(id=id,topic=topic,minutes=minutes,score=score,question=question,hint=hint,answer=answer,unit=unit,formula=formula,detail=detail))
    card('units','Units & scaling',5,10,f"{fastest['name']} has relative speed {fastest['speed_kms']:.5g} km/s. Convert to km/h.",
         'How many seconds are in an hour?',fastest['speed_kms']*3600,'km/h','v(km/h) = 3600 × v(km/s)','Pass: within 2% (rounding allowed).')
    card('distance','Astronomical scale',8,13,f"The smallest miss distance in this date's feed is {closest['distance_km']:,.0f} km ({closest['name']}). Express it in mean Earth–Moon distances.",
         'Use 384,400 km as one mean Earth–Moon distance.',closest['lunar_distances'],'LD','LD = miss distance / 384400 km','A scale comparison, not a risk assessment.')
    midpoint=(broad['diameter_min_m']+broad['diameter_max_m'])/2
    halfwidth=(broad['diameter_max_m']-broad['diameter_min_m'])/2
    card('interval','Measurement uncertainty',12,16,f"{broad['name']} diameter estimate spans {broad['diameter_min_m']:.4g}–{broad['diameter_max_m']:.4g} m. Calculate the interval half-width divided by its midpoint, in percent.",
         'The half-width is (upper−lower)/2; midpoint is (upper+lower)/2.',100*halfwidth/midpoint,'%','relative half-width = 100 × (max−min)/(max+min)','This is a relative interval width, not a statistical confidence interval.')
    if len(observations)>1:
        slowest=min(observations,key=lambda x:x['speed_kms'])
        card('comparison','Data comparison',10,14,f"Compare fastest {fastest['name']} ({fastest['speed_kms']:.4g} km/s) with slowest {slowest['name']} ({slowest['speed_kms']:.4g} km/s). How many times faster?",
             'Divide fastest speed by slowest speed.',fastest['speed_kms']/slowest['speed_kms'],'×','ratio = max(speed)/min(speed)','The observations are distinct encounters on the requested date.')
    return q

def plan(cards,budget,focus):
    # Optimize learning value subject to the user's time and preferred topic.
    dp={0:(0,[])}
    for c in cards:
        for t,(s,items) in list(dp.items()):
            n=t+c['minutes']
            if n>budget:continue
            value=s+c['score']+(10 if focus=='uncertainty' and c['id']=='interval' or focus=='units' and c['id']=='units' else 0)
            if n not in dp or value>dp[n][0]: dp[n]=(value,items+[c])
    used,(score,cards)=max(dp.items(),key=lambda kv:(kv[1][0],-kv[0]))
    return cards,used

def make_report(feed,date,minutes,focus,source):
    observations,quality=extract(feed,date)
    cards,used=plan(make_cards(observations),minutes,focus)
    return dict(date=date,source=source,focus=focus,budget_minutes=minutes,planned_minutes=used,
                quality=quality,observations=sorted(observations,key=lambda x:x['distance_km']),cards=cards,
                disclaimer='Educational exercise. Data are NASA catalog estimates and approach predictions; these comparisons do not assess impact probability or provide observing directions.')

def render(r):
    e=lambda s:html.escape(str(s),quote=True)
    items=[]
    for c in r['cards']:
        items.append(f"""<section class="lab"><div class="eyebrow">{e(c['topic'])} / {c['minutes']} MIN</div><h2>{e(c['question'])}</h2>
            <details><summary>Need a hint?</summary><p>{e(c['hint'])}</p></details><label> Your result · {e(c['unit'])}
            <input class="response" type="number" step="any" data-answer="{c['answer']:.12g}" aria-label="Numeric answer"></label>
            <button class="check">Check</button><output aria-live="polite"></output>
            <details><summary>Reveal worked answer</summary><p>{e(c['formula'])} = <b>{c['answer']:,.4g} {e(c['unit'])}</b></p><p>{e(c['detail'])}</p></details></section>""")
    obs=r['observations'][:8]
    maxd=max([x['lunar_distances'] for x in obs] or [1])
    bars=''.join(f"""<div class="row"><span>{e(x['name'])}</span><div class="rail"><div class="bar" style="width:{max(1,100*x['lunar_distances']/maxd):.2f}%"></div></div><b>{x['lunar_distances']:.2f} LD</b></div>""" for x in obs)
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OrbitLab | {e(r['date'])}</title>
<style>
*{{box-sizing:border-box}}body{{margin:0;color:#e7eee9;background:#0a101b;font-family:system-ui,sans-serif}}main{{max-width:880px;margin:auto;padding:38px 22px 64px}}header{{padding:34px 0 20px;border-bottom:1px solid #2b384c}}.eyebrow{{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#86ebc8;font-weight:750}}h1{{font-size:clamp(48px,11vw,94px);letter-spacing:-.075em;line-height:1;margin:14px 0}}h2{{font-weight:580;font-size:22px;line-height:1.4;margin:12px 0}}.subtitle, p,footer,details{{line-height:1.65;color:#b7c4d6}}.chips{{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}}.chip{{padding:12px 17px;border:1px solid #30415b;border-radius:14px;color:#fff}}.chip strong{{display:block;font-size:28px;color:#86ebc8}}.lab,.plot{{border:1px solid #263852;border-radius:18px;padding:22px;background:#121d2d;margin:18px 0}}.row{{display:grid;grid-template-columns:140px 1fr 80px;font-size:13px;gap:10px;align-items:center;margin:11px 0}}.rail{{background:#31435c;border-radius:99px;height:9px;overflow:hidden}}.bar{{height:100%;background:linear-gradient(90deg,#69a7ed,#86ebc8)}}.row b{{text-align:right}}input{{display:block;width:min(100%,300px);background:#0a101b;color:#fff;padding:12px;border:1px solid #57708a;font:inherit;border-radius:8px;margin:10px 0}}button{{border:0;border-radius:8px;background:#86ebc8;color:#08251b;padding:10px 18px;font:inherit;font-weight:700;cursor:pointer}}output{{margin-left:10px}}details{{margin:12px 0}}summary{{cursor:pointer;color:#a8cafc}}footer{{font-size:13px}}a{{color:#a8cafc}}@media(max-width:480px){{.row{{grid-template-columns:105px 1fr 65px}}.chip{{flex:1}}}}
</style></head><body><main><header><div class="eyebrow">ORBITLAB / DAILY MICRO-LAB</div><h1>Space data.<br>Real physics.</h1><p class="subtitle">Your personal study session, built from Earth's cataloged close approaches on {e(r['date'])}.<br>{e(r['source'])}</p></header>
<div class="chips"><div class="chip"><strong>{r['planned_minutes']}/{r['budget_minutes']}</strong> Minutes planned</div><div class="chip"><strong>{r['quality']['accepted']}</strong> Valid approaches</div><div class="chip"><strong>{len(r['cards'])}</strong> Mini-labs</div></div>
<div class="plot"><div class="eyebrow">Scale chart / first {len(obs)} closest encounters</div><p>Miss distance in mean Earth–Moon distances (1 LD ≈ 384,400 km). Comparing distances alone says nothing about risk.</p>{bars or '<p>No qualifying observations.</p>'}</div>
{''.join(items) or '<p>No exercise fits the available data and budget.</p>'}<footer><p>{e(r['disclaimer'])}</p><p>Source: <a href="https://api.nasa.gov/">NASA Open APIs / NeoWs</a>. {r['quality']['rejected']} malformed or duplicate records flagged. No API keys, accounts or external scripts in this report.</p></footer></main>
<script>document.querySelectorAll('.check').forEach(b=>b.addEventListener('click',()=>{{let s=b.closest('.lab'),i=s.querySelector('input'),o=s.querySelector('output'),v=Number(i.value),a=Number(i.dataset.answer);o.textContent=i.value.trim()!==''&&Number.isFinite(v)?Math.abs(v-a)<=Math.abs(a)*.02?'Correct within 2%.':'Not yet. Check units and hint.':'Enter a number.';}}));</script></body></html>"""

def main(argv=None):
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--date',default=dt.datetime.now(dt.timezone.utc).date().isoformat())
    p.add_argument('--minutes',type=int,default=20)
    p.add_argument('--focus',choices=['balanced','units','uncertainty'],default='balanced')
    p.add_argument('--fixture',type=Path,help='Explicit synthetic offline fixture; never labeled live')
    p.add_argument('--output',type=Path,default=Path('report'))
    args=p.parse_args(argv)
    date=dt.date.fromisoformat(args.date).isoformat()
    if not 5<=args.minutes<=45:p.error('minutes must be 5–45')
    if args.fixture:
        feed=json.loads(args.fixture.read_text());source='OFFLINE · synthetic training example'
    else:
        feed=get_feed(date);source='LIVE · NASA NeoWs via Fly Sprites Custom API Connector'
    report=make_report(feed,date,args.minutes,args.focus,source)
    args.output.mkdir(parents=True,exist_ok=True)
    (args.output/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    (args.output/'index.html').write_text(render(report))
    print(source,'|',date,'|',report['quality'],'|',f"{report['planned_minutes']}/{args.minutes} min | {[c['id'] for c in report['cards']]}")
    return 0
if __name__=='__main__':
    try:sys.exit(main())
    except (OSError,ValueError,RuntimeError,subprocess.SubprocessError) as exc:
        print('OrbitLab stopped:',exc,file=sys.stderr);sys.exit(2)

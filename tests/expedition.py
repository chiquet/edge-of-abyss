"""Run from the repository root with Python Playwright and Chromium."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

html = Path('tools/expedition.html').read_text()
assert Path('tools/levels.js').read_text() in html
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('https://lab.test/**',lambda route:route.fulfill(body=html,content_type='text/html'))
    page.goto('https://lab.test/')
    page.set_default_timeout(3000)
    js = page.evaluate
    def tap(label):
        page.get_by_role('button',name=label,exact=True).first.tap()
    assert not errors,errors
    tap('Launch · 900')
    tap('Scan')
    assert js('s.run.options[0].scanned && !s.run.scans')
    tap('Investigate')
    assert js('used()===4 && ship(0).hp>0')
    tap('Extract now')
    assert js('s.xm===2 && s.store.length===4 && s.returns===1')
    tap('Industry')
    tap('+10 min')
    assert page.locator('button',has_text='Construct lane').is_disabled()
    assert js('s.gate===1 && !canExpand(nextGate())')
    assert js('''()=>{const h=ship(0),hp=h.hp;
      const seconds=[90,75,50,25,0].map(x=>{h.hp=x;return repair(0)/unit(1)});
      h.hp=hp;return seconds}''')==[30,120,600,1800,5400]
    js('s.bank=gateCost(nextGate())+1e6;s.mine=31;s.xm=12;draw()')
    assert js('!canExpand(nextGate())')
    js('s.front=4;draw()')
    tap('Construct lane · '+js('fmt(gateCost(nextGate()))'))
    assert js('s.gate===2 && s.xm===0')
    tap('Gate')
    tap('Repair party · '+js('fmt(repair(0))'))
    tap('Add')
    assert js('capacity()===9')
    js('launch();ship(0).hp=1;s.run.cargo=[{mass:2,res:1},{mass:2,res:1}];cross(0);draw()')
    assert js('capacity()===5 && used()>5 && s.lost===1 && ship(0).kit.filter(Boolean).length===1')
    assert page.get_by_text('Extract now').is_disabled()
    transmission=js('s.run.journal.at(-1)')
    assert 'Wisp / Capt. Okafor' in transmission and 'Kestrel' in transmission
    page.reload()
    assert js('s.run.journal.at(-1)')==transmission
    assert js('ship(0).kit.filter(Boolean).length===1 && s.run.losses.length===1')
    js('s.run.cargo=[];ship(1).hp=1;cross(0);draw()')
    page.reload()
    assert js('s.wipes===1 && s.lost===2 && !s.run && s.store.length===4')
    assert js('s.log[0].report[0].includes("FINAL TRANSMISSION")')
    js('s=fresh();ship(0).hp=1;ship(0).kit[0]=gear(0,4,1);launch();cross(0)')
    assert js('s.run.journal[0].includes("lifeline") && ship(0).hp===25')
    assert js('''()=>{const lines=Array.from({length:12},()=>line('test',['a','b','c']))
        return lines.every((x,i)=>x!==lines[i-1]) &&
               [0,3,6,9].every(i=>new Set(lines.slice(i,i+3)).size===3)}''')
    js('s=fresh();ship(0).rank=15;launch();cross(0);s.run.cargo=[];cross(0);s.run.cargo=[];cross(0);draw()')
    assert js('s.front===1 && s.run.d===2')
    js('s.run.cargo=[];finish(true);draw()')
    assert js('s.front===2 && localStorage.length===1')
    for width in [320,390]:
        page.set_viewport_size(dict(width=width,height=700))
        for screen in ['Gate','Hangar','Industry','Log']:
            tap(screen)
            assert js('document.documentElement.scrollWidth<=innerWidth'),screen
    page.goto('https://lab.test/?deep')
    assert js('s.depth===14 && s.gate===3 && s.party.includes(4)')
    js('launch();draw()')
    assert js('s.run.options[1].t===2 && protection(1,2)>protection(1,2,[])')
    tap('Investigate')
    assert js('s.run.exposure===29 && s.run.journal[0].includes("Capt.")')
    page.reload()
    assert js('s.run.exposure===29')
    js('s.run.exposure=55;routes();draw()')
    assert 'Unreliable' in page.inner_text('body')
    tap('Scan')
    assert 'VERIFIED' in page.inner_text('body')
    assert js('document.documentElement.scrollWidth<=innerWidth')
    js('s.run.exposure=94;draw()')
    page.once('dialog',lambda dialog:dialog.accept())
    tap('Follow drift')
    assert js('!s.run && s.lost===3 && s.wipes===1 && s.log[0].exposure===100')
    assert "FINAL TRANSMISSION" in js("s.log[0].report[0]") and "—”" in js("s.log[0].report[0]")
    page.goto('https://lab.test/')
    assert js('s.front===2 && !s.wipes')
    assert not errors,errors
    print('Expedition simulator PASS')
    browser.close()

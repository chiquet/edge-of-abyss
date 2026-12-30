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
    tap('Engage vault')
    assert js('used()===4 && ship(0).hp>0')
    tap('Extract now')
    assert js('s.xm===2 && s.store.length===4 && s.returns===1')
    tap('Industry')
    tap('+10 min')
    tap('Add a berth · 6.75K')
    tap('Gate')
    tap('Repair party · '+js('fmt(repair(0))'))
    tap('Add')
    assert js('capacity()===9')
    js('launch();ship(0).hp=1;s.run.cargo=[{mass:2,res:1},{mass:2,res:1},{mass:2,res:1}];fight(0);draw()')
    assert js('capacity()===5 && used()>5 && s.lost===1 && ship(0).kit.filter(Boolean).length===1')
    assert page.get_by_text('Extract now').is_disabled()
    page.reload()
    assert js('ship(0).kit.filter(Boolean).length===1 && s.run.losses.length===1')
    js('s.run.cargo=[];ship(1).hp=1;fight(0);draw()')
    page.reload()
    assert js('s.wipes===1 && s.lost===2 && !s.run && s.store.length===4')
    js('s=fresh();ship(0).rank=15;launch();fight(0);fight(0);fight(0);draw()')
    assert js('s.front===1 && s.run.d===2')
    js('s.run.cargo=[];finish(true);draw()')
    assert js('s.front===2 && localStorage.length===1')
    for width in [320,390]:
        page.set_viewport_size(dict(width=width,height=700))
        for screen in ['Gate','Hangar','Industry','Log']:
            tap(screen)
            assert js('document.documentElement.scrollWidth<=innerWidth'),screen
    assert not errors,errors
    print('Expedition simulator PASS')
    browser.close()

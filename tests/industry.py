"""Offline v0.6 controls, model parity and migration. Run from repository root."""
import subprocess
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

legacy = subprocess.check_output(['git','show','654b814:index.html'])
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def serve(route):
        path = route.request.url.split('/',3)[-1]
        route.fulfill(body=legacy if path=='old' else Path(path).read_bytes(), content_type='text/html')
    page.route('https://industry.test/**',serve)
    js = page.evaluate
    url = 'https://industry.test/index.html'
    page.goto('https://industry.test/old')
    js("S.res=10000; S.mine=9; S.refinery=2; S.intel=77; queue(0); upgrade('mine'); deploy(); save()")
    end = js('S.op.end')
    page.goto(url)
    assert js('S.op.end')==end and js('S.intel===77 && S.levels[0]===10 && S.levels[1]===2')
    assert js("!!localStorage.getItem('edgeOfAbyss_proto_04_v1')")
    js('S=fresh();S.res=1e9;render();save()')
    btn=page.locator('#plant0 .charge')
    btn.hover()
    page.mouse.down()
    page.wait_for_timeout(140)
    page.mouse.up()
    assert js('S.levels[0]===1 && !hold')
    touch=page.context.new_cdp_session(page)
    box=btn.bounding_box()
    point={'x':box['x']+20,'y':box['y']+20}
    for action in ['touchCancel','touchEnd']:
        touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point]})
        page.wait_for_timeout(100 if action=='touchCancel' else 950)
        touch.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':[]})
        assert js('S.levels[0]')==(1 if action=='touchCancel' else 10)
    page.tap('#sound')
    page.reload()
    assert js('S.levels[0]===10 && S.mute')
    for width,height in [(320,568),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        js("S.levels=[250,227,180,131,85,50,13,9];render()")
        assert js("content.scrollWidth<=content.clientWidth && content.scrollHeight>content.clientHeight")
        assert js("demand()===2656 && Math.abs(output(7,9)/income()-.94683)<.0001")
    js('S.res=1e30;prices()')
    page.locator('#plant0 .charge').focus()
    page.keyboard.down('Space')
    page.wait_for_timeout(820)
    page.keyboard.up('Space')
    assert js('S.levels[0]===251')
    levels=[250,227,180,131,85,50,13,9]
    expected=js('(levels)=>{S.levels=levels;return [income(),quote(7,1),quote(2,70)]}',levels)
    page.goto('https://industry.test/tools/playtest.html')
    assert js('(levels)=>{state.level=levels;build();return [rate,quote(7,1),quote(2,70)]}',levels)==expected
    assert not errors,errors
    print('Industry PASS')
    browser.close()

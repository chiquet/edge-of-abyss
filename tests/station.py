"""Run on a local server serving the repo, with optional URL and standalone file."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/visual/station/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text[:250]) if m.type=='error' else None)
    p.set_default_timeout(45000)
    p.goto(url)
    p.wait_for_selector('#loading',state='hidden')
    assert not errors,errors
    assert p.evaluate('stage.clientHeight/innerHeight>.75')
    def idle():
        assert p.is_hidden('#mark') and p.is_hidden('#actions')
        assert p.is_visible('#presets')
    order=[0,7,1,2,3,4,5,6]
    idle()
    p.tap('[data-site="0"]')
    assert p.inner_text('#rate')=='+0/s'
    assert not p.locator('#life i').count()
    p.tap('#summary')
    assert p.inner_text('#one')=='Build'
    p.tap('#single')
    assert 'Lv 1' in p.inner_text('#label')
    assert p.locator('.shuttle').count()==1
    p.touchscreen.tap(196,210)
    idle()
    assert not p.is_visible('dialog')
    p.tap('[data-site="1"]')
    assert p.locator('.shuttle').count()==2
    p.wait_for_function("document.querySelector('canvas').dataset.inlets==='1'")
    p.tap('[data-site="0"]')
    p.tap('#next')
    assert 'Lv 1' in p.inner_text('#label')
    p.touchscreen.tap(30,300)
    idle()
    p.tap('#industry')
    assert p.locator('[data-select]').evaluate_all('els=>els.map(el=>+el.dataset.select)')==order
    for pos,i in enumerate(order[1:],1):
        for j in order[pos+1:]:
            assert p.is_disabled(f'[data-select="{j}"]')
            assert p.is_disabled(f'[data-buy="{j}"]')
        assert p.is_enabled(f'[data-select="{i}"]')
        assert 'Build' in p.text_content(f'[data-buy="{i}"]')
        p.tap(f'[data-buy="{i}"]')
        assert ' · 1' in p.text_content(f'[data-select="{i}"]')
    p.tap('#close')
    p.touchscreen.tap(30,300)
    idle()
    p.tap('[data-site="2"]')
    p.wait_for_function("document.querySelector('canvas').dataset.inlets>1")
    p.tap('#next')
    def centers():
        return p.locator('.pin').evaluate_all('pins=>pins.map(pin=>{const r=pin.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})')
    pins=centers()
    assert len(pins)==8
    assert 0 < pins[0][0]-pins[7][0] < 190 and abs(pins[0][1]-pins[7][1])<45
    for i in [*range(8),1]:
        p.touchscreen.tap(*pins[i])
        assert p.locator('.pin').nth(i).evaluate("el=>el.classList.contains('active')"),i
        assert p.text_content('#tag').startswith(f'{order.index(i)+1:02}  /')
        assert centers()==pins
    assert 'Magnetic intake' in p.inner_text('#label'),p.inner_text('#label')
    def hold(ms):
        box=p.locator('#hold').bounding_box()
        p.mouse.move(box['x']+20,box['y']+18)
        p.mouse.down()
        p.wait_for_timeout(ms)
        p.mouse.up()
    hold(180)
    assert '99' in p.inner_text('#label')
    before=p.get_attribute('#mark','data-tiers')
    hold(1500)
    assert '100' in p.inner_text('#label'),p.inner_text('#label')
    assert p.get_attribute('#mark','data-tiers')!=before
    p.tap('#single')
    assert '101' in p.inner_text('#label')
    def drag(x,y,x1,y1):
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x1,y1,steps=3)
        p.mouse.up()
    drag(260,310,100,305)
    assert 'Mass separator' in p.inner_text('#label')
    assert centers()==pins
    drag(150,540,150,235)
    assert p.locator('[data-select]').count()==8
    p.tap('[data-buy="3"]')
    assert '25' in p.inner_text('[data-select="3"]')
    p.tap('[data-select="7"]')
    assert 'Fusion reactor' in p.inner_text('#label')
    p.touchscreen.tap(194,210)
    idle()
    p.touchscreen.tap(194,210)
    p.tap('#depart')
    assert 'Kestrel' in p.text_content('#pop')
    p.tap('#research');p.tap('#refine')
    assert p.text_content('#matterCount')=='98'
    assert p.evaluate('localStorage.length===0')
    for w,h in [(320,568),(844,390),(1250,840)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight'),(w,h)
    print('Station inputs passed')
    if len(sys.argv)>2:
        bundle=Path(sys.argv[2]).read_bytes()
        p.route('https://station.test/**',lambda r:r.fulfill(body=bundle,content_type='text/html') if r.request.url=='https://station.test/' else r.abort())
        p.set_viewport_size(dict(width=390,height=844))
        p.goto('https://station.test/',timeout=60000)
        p.wait_for_selector('#loading',state='hidden')
        assert p.evaluate("!document.querySelector('canvas').style.background")
    p.add_init_script("const original=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='2d'?original.call(this,kind,...args):null}")
    p.goto(url)
    p.wait_for_selector('#loading',state='hidden')
    idle()
    # The fallback exposes the same station canvas that WebGL uses as a texture.
    def banks():
        return p.locator('canvas + canvas').evaluate('''canvas => {
            const ctx=canvas.getContext('2d')
            return [200,950].map(x=>ctx.getImageData(x,680,80,80).data.join())
        }''')
    p.tap('[data-site="0"]')
    for step in range(1,5):
        p.tap('#summary')
        p.tap('#single')
        p.touchscreen.tap(50,200)
        idle()
        if step==2:
            left,right=banks()
        if step==3:
            bare,installed=banks()
            assert bare==left and installed!=right, 'Intake must change only the right bank'
        if step==4:
            separator,intake=banks()
            assert separator!=bare and intake==installed, 'Separator must change only the left bank'
    p.tap('[data-site="2"]')
    p.tap('#next')
    p.tap('#next')
    assert 'Fusion reactor' in p.inner_text('#label')
    p.tap('#next')
    assert 'Magnetic intake' in p.inner_text('#label')
    assert not errors,errors
    p.tap('#options')
    p.tap('#artwork')
    for i,n in enumerate([1,25,100]):
        if i: p.tap('#next')
        assert f'Lv {n}' in p.inner_text('#label')
        assert p.get_attribute('#mark','data-tiers')==','.join([str(i)]*8)
    p.tap('#done')
    idle()
    p.tap('#next')
    assert '24' in p.inner_text('#label')
    assert not errors,errors
    print('Station PASS')
    b.close()

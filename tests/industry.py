"""Offline v0.7 controls, model parity and migration. Run from repository root."""
import subprocess
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

legacy = subprocess.check_output(['git','show','654b814:index.html'])
v61 = subprocess.check_output(['git','show','aa15484:index.html'])
previous = subprocess.check_output(['git','show','91e7fe7:index.html'])
assert Path('tools/levels.js').read_text() in Path('index.html').read_text()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    def serve(route):
        path = route.request.url.split('/',3)[-1].split('?')[0]
        route.fulfill(body=v61 if path=='v61' else legacy if path=='old' else previous if path=='previous' else Path(path).read_bytes(),
                      content_type='application/javascript' if path.endswith('.js') else 'text/html')
    page.route('https://industry.test/**',serve)
    js = page.evaluate
    url = 'https://industry.test/index.html'
    page.goto('https://industry.test/old')
    js("S.res=10000; S.mine=9; S.refinery=2; S.intel=77; queue(0); upgrade('mine'); deploy(); save()")
    end = js('S.op.end')
    page.goto(url)
    assert js('s.run===null') and js('S.levels[0]===10 && S.levels[1]===2')
    assert js("!!localStorage.getItem('edgeOfAbyss_proto_04_v1')")
    js('Object.assign(S,fresh(),{voyage:s,res:1e9});render();save()')
    assert js("gated(1) && !document.querySelector('#plant1 .charge') && income()===75")
    btn=page.locator('#plant0 .charge')
    btn.hover()
    page.mouse.down()
    page.wait_for_function("hold?.i===0 && parseFloat(hold.b.style.getPropertyValue('--progress'))>0",timeout=900)
    assert js("chargeProgress(.46)>.55 && chargeProgress(.76)<.67 && chargeProgress(1)===1")
    page.mouse.up()
    assert js('S.levels[0]===1 && !hold')
    assert js("!document.querySelector('.charging') && !impacts.length")
    touch=page.context.new_cdp_session(page)
    box=btn.bounding_box()
    point={'x':box['x']+20,'y':box['y']+20}
    for action in ['touchCancel','touchEnd']:
        touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point]})
        page.wait_for_timeout(100 if action=='touchCancel' else 1150)
        touch.send('Input.dispatchTouchEvent',{'type':action,'touchPoints':[]})
        assert js('S.levels[0]')==(1 if action=='touchCancel' else 10)
    assert js("!gated(1) && document.querySelector('#plant1 .charge')!==null")
    # Inspect the single-level flight synchronously before animations finish.
    assert js("""()=>{
        document.querySelector('#plant0 .single').click();
        const spark=document.querySelector('.spark:last-child'),site=stationSite(0);
        const end=spark.getAnimations()[0].effect.getKeyframes().at(-1);
        const matrix=new DOMMatrix(end.transform),box=canvas.getBoundingClientRect();
        return impacts.at(-1).i===0 && !impacts.at(-1).big &&
          Math.abs(parseFloat(spark.style.left)+matrix.e-box.left-site.x)<1 &&
          Math.abs(parseFloat(spark.style.top)+matrix.f-box.top-site.y+7)<1;
    }""")
    page.wait_for_function("!document.querySelector('.spark') && !impacts.length")
    page.emulate_media(reduced_motion='reduce')
    page.tap('#plant0 .single')
    assert js("S.levels[0]===12 && !document.querySelector('.spark') && !impacts.length")
    page.emulate_media(reduced_motion='no-preference')
    page.tap('#sound')
    page.reload()
    assert js('S.levels[0]===12 && S.mute')
    for width,height in [(320,568),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        js("S.levels=[250,227,180,131,85,50,13,9];render()")
        assert js("content.scrollWidth<=content.clientWidth && content.scrollHeight>content.clientHeight")
        assert js("!document.querySelector('#power') && !content.innerText.includes('Payback')")
        assert js("document.querySelectorAll('#plant2 .single').length===4")
        assert js("Array.from(document.querySelectorAll('.plant')).every(a=>a.scrollWidth<=a.clientWidth)")
    js('S.levels[0]=1000;S.res=1e60;render()')
    page.locator('#plant0 .charge').focus()
    page.keyboard.down('Space')
    page.wait_for_timeout(1150)
    page.keyboard.up('Space')
    assert js('S.levels[0]===1001')
    levels=[250,227,180,131,85,50,13,9]
    expected=js('(levels)=>{S.levels=levels;return [income(),quote(7,1),quote(2,70)]}',levels)
    page.goto('https://industry.test/tools/playtest.html?mode=levels&limit=1000')
    assert js('(levels)=>{state.level=levels;build();return [rate,quote(7,1),quote(2,70)]}',levels)==expected
    page.goto('https://industry.test/previous')
    js("""localStorage.removeItem('edgeOfAbyss_proto_07');localStorage.removeItem('edgeOfAbyss_proto_061_v3');
          S=fresh();S.levels=[251,2,1,0,0,0,0,0];S.mute=true;S.speed=10;
          S.intel=87;S.samples=57;S.ships[0].xp=8;deploy();queue(0);
          S.res=income()*600;save()""")
    end=js('S.op.end')
    page.goto(url)
    assert js('!s.run')
    assert js('S.v===4 && S.speed===10 && S.mute && S.samples===57')
    assert js('S.levels.join() === "1001,2,1,0,0,0,0,0" && !gated(2) && gated(3)')
    assert js('S.res/income()>=600 && S.res/income()<670 ')
    page.reload()
    assert js("S.levels[0]===1001 && JSON.parse(localStorage.getItem('edgeOfAbyss_proto_06_v2')).levels[0]===251")
    page.goto('https://industry.test/v61')
    js('localStorage.removeItem("edgeOfAbyss_proto_07");S.levels=[3250,2900,2180,1131,1085,1050,1013,1009];S.res=income()*60;save()')
    before=js('[S.levels,income(),quote(7,1)]')
    page.goto(url)
    assert js('[S.levels,income(),quote(7,1)]')==before
    assert not errors,errors
    print('Industry PASS')
    browser.close()

"""Run with a static server at the repository root or supply the visual URL as argument."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
from shutil import which

url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/visual/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
    page.goto(url)
    page.wait_for_selector('#loading',state='hidden')
    assert not errors, errors
    assert page.text_content('#stats')=='Still'
    page.tap('#stats')
    for i,title in enumerate(['Kinetic siphon','Radiation array','Occult conduit']):
        page.locator('nav button').nth(i).tap()
        assert page.inner_text('#name')==title
        assert page.locator('nav button[aria-pressed=true]').count()==1
    for v in [0,100]:
        page.locator('#amount').fill(str(v))
        page.wait_for_function('(v)=>document.querySelector("#readout").textContent.includes(v+" particles")',arg=480 if v else 0)
        assert page.inner_text('#value')==str(v)+'%'
    page.tap('#stats')
    page.tap('#clean')
    assert not page.locator('footer').is_visible()
    page.tap('#clean')
    for w,h in [(320,568),(844,390),(1200,840),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight'),(w,h)
    page.tap('#pause')
    page.wait_for_function('/[0-9]+ FPS/.test(document.querySelector("#stats").textContent)')
    print('Motion active',page.text_content('#stats'))
    page.tap('#pause')
    assert page.text_content('#stats')=='Still'
    if len(sys.argv)>2:
        bundle=Path(sys.argv[2]).read_bytes()
        # Provide only the HTML. Any attempt to load another file fails.
        page.route('https://offline.test/**',lambda r: r.fulfill(body=bundle,content_type='text/html') if r.request.url=='https://offline.test/' else r.abort())
        page.goto('https://offline.test/')
        page.wait_for_selector('#loading',state='hidden')
        assert page.text_content('#stats')=='Still',errors
    page.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    page.goto(url)
    page.wait_for_selector('#loading',state='hidden')
    page.locator('nav button').nth(2).tap()
    assert page.text_content('#stats')=='Stills' and page.inner_text('#name')=='Occult conduit'
    assert not errors,errors
    print('Visual Lab PASS')
    browser.close()

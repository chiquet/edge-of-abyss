"""Mobile WebGL smoke test. Use a fresh browser context and never modify real saves."""
import sys
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.set_default_timeout(60000)
    page.goto(sys.argv[1])
    page.wait_for_function("!!station && canvas.dataset.inlets==='0'")
    assert page.evaluate("S.res===1800 && !income() && selected===null")
    page.locator('#quick .charge').hover()
    page.mouse.down()
    page.wait_for_timeout(1200)
    page.mouse.up()
    page.wait_for_function("canvas.dataset.inlets==='1'")
    assert page.evaluate("income()===75 && selected===0")
    page.touchscreen.tap(25,230)
    assert page.is_hidden('#mark')
    for i in range(1,8):
        page.evaluate('(i)=>{S.levels=checkpoint(i);collapse()}',i)
        assert page.get_attribute('#mark','data-tiers').split(',').count('-1')==7-i
        page.evaluate('(i)=>selectSite(i)',i)
        assert page.evaluate('tag.textContent.includes(factories[selected])')
    page.wait_for_function("Number(canvas.dataset.inlets)>1")
    page.tap('[data-tab=base]')
    page.tap('#motion')
    assert page.evaluate('!station.paused')
    page.tap('#back')
    page.wait_for_timeout(800)
    assert not errors,errors
    print('Matter WebGL PASS')
    browser.close()

"""Test the 0.71 campaign's fresh start, station upgrades and simulator parity."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from campaign import mobile

assert Path('tools/levels.js').read_text() in Path('index.html').read_text()
with sync_playwright() as pw:
    browser,page=mobile(pw,'https://industry.test')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    js=page.evaluate
    page.goto('https://industry.test/')
    page.wait_for_function("!!station")
    assert js('!income() && S.res===quote(0,1).cost && !canLaunch()')
    page.tap('[data-tab=ops]')
    assert 'Station offline' in page.inner_text('#content')
    page.get_by_role('button',name='Build siphon').tap()
    def hold_button(selector):
        button=page.locator(selector)
        button.hover()
        page.mouse.down()
        page.wait_for_timeout(1100)
        page.mouse.up()
    hold_button('#quick .charge')
    assert js('income()===75 && S.levels[0]===1')
    page.wait_for_function('!impacts.length')
    js('S.res=1e9')
    page.tap('[data-tab=base]')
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
    page.tap('[data-tab=base]')
    hold_button('#plant1 .charge')
    assert js('S.levels[1]===1 && income()===output(0,12)+output(1,1)')
    assert page.get_attribute('#mark','data-tiers')=='0,-1,-1,-1,-1,-1,-1,0'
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
    assert js("document.querySelectorAll('.prestige').length===1")
    simulator_levels=[250,227,180,131,85,50,13,9]
    expected=js('(levels)=>{S.levels=levels;return [income(),quote(7,1),quote(2,70)]}',simulator_levels)
    levels=[3250,2900,2180,1131,1085,1050,1013,1009]
    before=js('(levels)=>{S.levels=levels;save();return [income(),quote(7,1)]}',levels)
    page.reload()
    assert js('[income(),quote(7,1)]')==before
    page.goto('https://industry.test/tools/playtest.html?mode=levels&limit=1000')
    assert js('(levels)=>{state.level=levels;build();return [rate,quote(7,1),quote(2,70)]}',simulator_levels)==expected
    assert not errors,errors
    print("Industry PASS")
    browser.close()

"""Exercise 0.71 checkpoints, expeditions and shared industrial spending."""
from playwright.sync_api import sync_playwright
from campaign import mobile

with sync_playwright() as pw:
    browser,page=mobile(pw,'https://game.test')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(12000)
    js=page.evaluate
    def tap(name):
        page.get_by_role('button',name=name,exact=True).first.tap()
        assert not errors,errors
    def goto(query=''):
        page.goto('https://game.test/'+query)
        assert not errors,errors
    goto('?trial=3')
    js('Math.random=()=>0.1;S.speed=1;S.res=gateCost(nextGate())*2;render()')
    page.tap('[data-tab=ops]')
    page.tap('#launchControl')
    for route in ['Investigate','Follow drift','Follow drift']:
        tap(route)
        while js('used()>capacity()'):
            page.get_by_role('button',name='Drop',exact=True).last.tap()
    assert js('s.run.cleared===3 && s.front===3')
    tap('Extract now')
    tap('Research')
    tap('Construct lane · '+js('fmt(gateCost(nextGate()))')+' ▦')
    assert js('s.gate===2 && s.front===4')
    page.reload()
    assert js('s.gate===2')

    js("localStorage.setItem('edgeOfAbyss_proto_07','{}')")
    goto()
    assert js('S.samples===0 && !income() && !canLaunch()')
    js("S.levels=[10,1,0,0,0,0,0,0];S.samples=1;S.res=1e7;render();save()")
    page.tap('[data-tab=ops]')
    page.tap('#launchControl')
    assert js('s.run.paid===900')
    tap('Investigate')
    assert js('s.run.exposure===23 && S.samples===1')
    page.tap('[data-tab=ops]')
    tap('Hangar')
    tap('Resume expedition')
    page.tap('[data-tab=base]')
    page.tap('#plant0 .single')
    assert js('S.levels[0]===11 && !!s.run')
    page.reload()
    page.tap('#return')
    tap('Extract now')
    assert js('S.samples===3 && s.log[0].recovered===4500 && s.log[0].damage===repair(0)')
    assert 'After repairs' in page.inner_text('#content')
    rate=js('income()')
    tap('Research')
    tap('Research · 3 ◇')
    assert js('income()')==rate*1.5 and js('S.samples===0')
    assert js('quote(0,1).gain===1.5*curve.quote(S.levels,0,1).gain')
    page.tap('[data-tab=ops]')
    tap('Repair party · '+js('fmt(partyRepairs())'))
    assert js('ship(0).hp===100')
    page.tap('[data-tab=ops]')
    tap('Hangar')
    tap('Rank +1 · '+js('fmt(rankCost(0))'))
    assert js('ship(0).rank===2')
    page.reload()
    assert js("s.tech===1 && ship(0).rank===2")
    assert js("localStorage.getItem('edgeOfAbyss_proto_07')")== '{}'
    js("localStorage.removeItem('edgeOfAbyss_proto_071_trial_3')")
    for depth in [3,10,21,36]:
        goto('?trial='+str(depth))
        assert js('s.depth')==depth
        assert js('industryReady(nextGate()) && !canExpand(nextGate())')
        assert js('Math.abs(income()/unit(s.depth)-1)<1e-9')
        assert js('''()=>{
            S.speed=1;S.res=gateCost(nextGate());S.samples=nextGate().xm
            if(canExpand(nextGate()))return false
            s.front++;const count=s.gate;expand()
            return s.gate===count+1 && S.samples===0 && S.res===0
        }''')
    for width,height in [(320,568),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        for tab in ['base','ops','lab']:
            page.tap('[data-tab='+tab+']')
            assert js('content.scrollWidth<=content.clientWidth && document.documentElement.scrollWidth<=innerWidth'),(width,tab)
    assert not errors,errors
    print('Integration PASS')
    browser.close()

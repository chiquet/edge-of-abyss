"""Original fleet migration and combat regression tests through v0.62. See integration.py for v0.7."""
import subprocess
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    # Isolate browser storage while sharing one origin between versions.
    baseline = subprocess.check_output(['git','show','29cf5a0:index.html'])
    page.route("https://game.test/**", lambda route: route.fulfill(
        body=baseline if route.request.url.endswith('/index.html') else Path(route.request.url.split("/")[-1]).read_bytes(), content_type="text/html"))
    old = "https://game.test/edge_of_abyss_v04.html"
    new = "https://game.test/index.html"
    js = page.evaluate
    tap = page.tap
    page.set_default_timeout(4000)
    page.goto(old)
    seed = js("S.seed")
    risk = js("casualtyChance(2, 4, 16)")
    js("queue(0); upgrade('mine')")
    assert js("S.queue.length===1 && S.builds.length===1")
    before = js("S.res")
    page.add_init_script("const realNow=Date.now; Date.now=()=>realNow()+120000")
    page.goto(new)
    assert js("S.seed") == seed
    assert js("S.res") > before + 280
    assert js("S.ships.length===7 && S.levels[0]===2 && !S.queue.length && !S.builds.length")
    assert js("tab==='base' && launchText.textContent==='PREPARE'")
    assert js("casualtyChance(2,4,16)") > risk
    assert js("casualtyChance(2,4,16,1,true)>casualtyChance(2,4,16)")
    assert js("casualtyChance(2,4,16,.58)<casualtyChance(2,4,16,1.6)")
    js("S.yard=2; tab='fleet'; render()")
    assert js("content.innerText.includes('1.12×')")
    for width, height in [(320,568),(390,844)]:
        page.set_viewport_size(dict(width=width,height=height))
        for tab in ['base','fleet','ops','lab','base']:
            tap('[data-tab="'+tab+'"]')
            assert js("document.documentElement.scrollWidth<=innerWidth"), (width,tab)
    js("S.routine.power=1; render()")
    tap('#launchControl')
    tap('[data-do=clear]')
    assert js("launchText.textContent==='SELECT' && !launchControl.classList.contains('ready')")
    tap('[data-do=all]')
    assert js("launchControl.classList.contains('ready')")
    tap('#launchControl')
    end = js("S.op.end")
    page.reload()
    assert js("S.op.end") == end
    page.wait_for_function("Number(returnRing.getAttribute('stroke-dashoffset'))>0")
    # Deterministic survival and accelerated return.
    js("Math.random=()=>.99; S.op.end=Date.now()-1; S.last-=1000; refresh()")
    page.wait_for_selector('.lossTable')
    assert js("S.report.survivors>0 && S.report.lossRows.every(x=>x.deployed===x.lost+x.returned && x.owned===S.ships.filter(s=>s.t===x.t).length)")
    tap('[data-do=ack]')
    page.reload()
    assert js("modal.dataset.mode==='loot'")
    tap('[data-do=ack]')
    assert js("S.report.ack && launchText.textContent==='PREPARE'")
    assert js("(()=>{let id=S.routine.id,p=S.routine.power; S.levels[0]=50; advance(Date.now());return id===S.routine.id && p===S.routine.power})()")
    js("S.transient.expires=Date.now()-1; window.prevId=S.transient.id; advance(Date.now())")
    assert js("S.transient.id!==window.prevId")
    page.goto(old)
    # Simulate a second first launch, with only the legacy save present.
    js("localStorage.removeItem('edgeOfAbyss_proto_061_v3'); S=fresh(); S.routine.power=1e6; deploy(); save()")
    end = js("S.op.end")
    page.goto(new)
    assert js("S.op.end") == end
    js("S.op.end=Date.now()-1; S.last-=1000; refresh()")
    page.wait_for_selector('.lossTable')
    assert js("!S.report.survivors && !S.report.off && !S.report.reward")
    tap('[data-do=ack]')
    assert js("S.report.ack")
    assert not errors, errors
    print("PASS")
    browser.close()

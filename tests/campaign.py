"""Serve campaign modules from the working tree in a clean mobile browser."""
from pathlib import Path
from urllib.parse import urlsplit
from shutil import which

def mobile(pw,origin):
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    def serve(route):
        path=urlsplit(route.request.url).path.lstrip('/') or 'index.html'
        route.fulfill(path=Path(path))
    page.route(origin+'/**',serve)
    page.set_default_timeout(12000)
    return browser,page

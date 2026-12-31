"""Build an offline copy of Visual Lab. Usage: python visual/pack.py output.html"""
import sys
from base64 import b64encode
from pathlib import Path

base = Path(__file__).parent
def url(name, kind):
    return 'data:'+kind+';base64,'+b64encode((base/name).read_bytes()).decode()

page = (base/'index.html').read_text()
for n in range(3):
    name = f'still{n}.jpg'
    page = page.replace(name,url(name,'image/jpeg'))
js = (base/'lab.js').read_text()
js = js.replace('./three.module.min.js',url('three.module.min.js','text/javascript'))
js = js.replace('./sky.js',url('sky.js','text/javascript'))
js = js.replace('deck.png',url('deck.png','image/png'))
page = page.replace("await import('./lab.js')", "await start()")
imports,body = js.split('const $=',1)
page = page.replace('<script type="module">','<script type="module">\n'+imports+'\nasync function start(){\nconst $='+body+'\n}\n')
notice = (base/'THREE-LICENSE.txt').read_text()
Path(sys.argv[1]).write_text(page.replace('</head>','<!-- Three.js 0.160.1\n'+notice+'-->\n</head>'))

"""Build an offline copy of Visual Lab. Usage: python visual/pack.py output.html"""
import sys
from base64 import b64encode
from pathlib import Path

base = Path(__file__).parent
def url(name, kind):
    return 'data:'+kind+';base64,'+b64encode((base/name).read_bytes()).decode()

station = '--station' in sys.argv
page = (base/('station/index.html' if station else 'index.html')).read_text()
for n in range(0 if station else 3):
    name = f'still{n}.jpg'
    page = page.replace(name,url(name,'image/jpeg'))
js = (base/'engine.js').read_text().replace('export async','async')
if not station:
    js = js.replace('./deck.png',url('deck.png','image/png'))
js = js.replace('./three.module.min.js',url('three.module.min.js','text/javascript'))
js = js.replace('./sky.js',url('sky.js','text/javascript'))

page = page.replace("await import('./lab.js')", "await startView()")
page = page.replace('<script type="module">','<script type="module">\n'+js+'\n')
if station:
    css = (base/'station/station.css').read_text()
    page = page.replace('<link rel="stylesheet" href="station.css">','<style>'+css+'</style>')
    works = (base/'station/works.js').read_text().replace('export function','function')
    for file in ['basalt.png','collector.png','outpost.png','intake.png','complex.png','retrofit.png','heavy.png']:
        works = works.replace(file,url('station/'+file,'image/png'))
    controls = (base/'station/controls.js').read_text().split('\n',2)[2]
    controls = controls.replace('station.jpg',url('station/station.jpg','image/jpeg'))
    page = page.replace('<script type="module" src="controls.js"></script>',
                        '<script type="module">\n'+js+'\n'+works+'\n'+controls+'\n</script>')
notice = (base/'THREE-LICENSE.txt').read_text()
Path(sys.argv[1]).write_text(page.replace('</head>','<!-- Three.js 0.160.1\n'+notice+'-->\n</head>'))

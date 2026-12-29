#!/usr/bin/env python3
"""Build Dinosaur 360: one downloadable HTML file (dist/) and an installable phone app (app/).
  npm i three@0.169.0 esbuild@0.24.0        (once, anywhere; point NODE_MODULES at that node_modules)
  python3 -I tools/build.py                 (uses data/thumbs.json)
  python3 -I tools/build.py --thumbs        (re-render the pictures and icons first; see tools/render.cjs)"""
import base64, io, json, os, shutil, subprocess, sys, tempfile, time
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
NM = os.environ.get('NODE_MODULES', os.path.join(ROOT, 'node_modules'))
ESB = os.path.join(NM, '.bin', 'esbuild')
rd = lambda p: open(p, encoding='utf-8').read()

def bundle(entry):
    out = os.path.join(tempfile.mkdtemp(), 'b.js')
    subprocess.run([ESB, './' + entry, '--bundle', '--format=iife', '--minify', '--charset=utf8', f'--outfile={out}', '--log-level=warning'],
                   check=True, env={**os.environ, 'NODE_PATH': NM})
    return out

if '--thumbs' in sys.argv or not os.path.exists('data/thumbs.json'):
    subprocess.run(['node', 'tools/render.cjs', bundle('tools/thumbs-entry.js')], check=True)
    time.sleep(8); os.chdir('/'); os.chdir(ROOT)   # some shared folders need a moment to show new files

# icons: the roaring head on a sky background
def icon(size, scale):
    bg = Image.new('RGB', (512, 512), '#cfe8fb')
    d = ImageDraw.Draw(bg)
    for y in range(512):
        t = y / 511
        d.line([(0, y), (512, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip((196, 228, 250), (247, 236, 206))))
    head = Image.open('data/icon-raw.png').convert('RGBA')
    s = int(512 * scale); head = head.resize((s, s), Image.LANCZOS)
    bg.paste(head, ((512 - s) // 2, (512 - s) // 2), head)
    return bg.resize((size, size), Image.LANCZOS)

os.makedirs('app', exist_ok=True); os.makedirs('dist', exist_ok=True)
icon(192, 1.0).save('app/icon-192.png'); icon(512, 1.0).save('app/icon-512.png')
icon(512, .86).save('app/icon-mask-512.png'); icon(180, .96).save('app/apple-touch-icon.png')

thumbs = json.loads(rd('data/thumbs.json'))
buf = io.BytesIO(); icon(96, 1.0).save(buf, 'PNG')
thumbs['logo'] = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
earth = Image.open('data/earth.jpg').resize((2048, 1024), Image.LANCZOS)
buf = io.BytesIO(); earth.save(buf, 'JPEG', quality=82)
data = 'window.THUMBS=%s;window.EARTH="data:image/jpeg;base64,%s";' % (json.dumps(thumbs), base64.b64encode(buf.getvalue()).decode())
app = rd(bundle('src/app.js')).replace('</script', '<\\/script')

html = rd('src/index.html')
for key, val in {'/*CSS*/': rd('src/style.css'), '/*DATA*/': data.replace('</', '<\\/'), '/*APP*/': app}.items():
    assert html.count(key) == 1, key
    html = html.replace(key, val)
open('dist/dinosaur-360.html', 'w', encoding='utf-8').write(html)
shutil.copy('dist/dinosaur-360.html', 'app/index.html')
subprocess.run([sys.executable, '-I', 'tools/add_pwa.py', 'app', 'Dinosaur 360 恐龙百科', '恐龙360', '#1f7a54', 'dino', '#1f7a54'], check=True)
print('html MB', round(os.path.getsize('dist/dinosaur-360.html') / 1e6, 2))

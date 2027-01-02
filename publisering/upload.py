"""Pakker ../trollvakt/ for https://gamemfd.app/towerdefence/ (Cloudflare Worker "towerdefence").

Sett CF_ACCOUNT_ID til id-en for Cloudflare-kontoen før steg 2. Den skal ikke ligge i repoet.

1. python3 upload.py manifest
   Skriver ut manifestet. Send det med Cloudflare-verktøyet:
   POST /accounts/{id}/workers/scripts/towerdefence/assets-upload-session  body {manifest}
2. python3 upload.py send '<jwt fra svaret>' '<buckets fra svaret, som JSON>'
   Laster opp filene og skriver ut en ny jwt. Er buckets tom, bruk jwt fra steg 1.
3. PUT /accounts/{id}/workers/scripts/towerdefence med FormData-delen "metadata" (application/json):
   {compatibility_date, assets: {jwt, config: {base_path: "/towerdefence", html_handling: "auto-trailing-slash", not_found_handling: "none"}}}
Ligger det manifest.webmanifest, sw.js eller ikoner (png, svg, ico) i mappen, lastes de opp som egne filer. Det samme gjelder alt i fonts/.
Lagring av framgang er en egen Worker, towerdefence-api, og berøres ikke her. Se lagring-api.md og server.js.
Rutene ligger fast og skal ikke lages på nytt. Workeren gamemfd-site er selve nettstedet: ikke rør den.
"""
import base64, hashlib, json, os, subprocess, sys, tempfile
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'trollvakt', '')
FILES = ['index.html', 'style.css', 'engine.js', 'feats.js', 'modes.js', 'text.js', 'towers-text.js', 'art.js', 'art-towers.js', 'gl.js', 'models.js', 'models-towers.js', 'pics.js', 'sound.js', 'account.js', 'board.js', 'village.js', 'screens.js', 'deck.js', 'view.js']
TYPES = {'js': 'text/javascript', 'css': 'text/css', 'html': 'text/html', 'webmanifest': 'application/manifest+json', 'png': 'image/png', 'svg': 'image/svg+xml', 'ico': 'image/x-icon', 'woff2': 'font/woff2', 'txt': 'text/plain'}
# Alt pakkes i én index.html. Med flere filer kan Cloudflare gi gamle og nye om hverandre
# mens en ny versjon sprer seg, og da kan en påbegynt runde gå tapt.
def put(html, old, new):
    assert html.count(old) == 1, old
    return html.replace(old, new)

read = lambda f: open(SRC + f, encoding='utf-8').read()
html = read('index.html')
html = put(html, '<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"')
for f in FILES[1:]:
    t = read(f)
    if f.endswith('.css'):
        assert '</style' not in t.lower()
        html = put(html, f'<link rel="stylesheet" href="{f}">', '<style>' + t + '</style>')
    else:
        assert '</script' not in t.lower() and '<!--' not in t
        html = put(html, f'<script src="{f}"></script>', '<script>' + t + '</script>')
assert 'src="' not in html.split('<body>')[1].split('<script>')[0]
page = html.encode()
data = {hashlib.sha256(page).hexdigest()[:32]: ('index.html', page)}
for f in sorted(os.listdir(SRC)):  # til installering på telefon
    if f == 'sw.js' or f.rsplit('.', 1)[-1] in ('webmanifest', 'png', 'svg', 'ico'):
        b = open(SRC + f, 'rb').read()
        data[hashlib.sha256(b).hexdigest()[:32]] = (f, b)
for f in sorted(os.listdir(SRC + 'fonts')):  # skriftene og lisensen deres
    b = open(SRC + 'fonts/' + f, 'rb').read()
    data[hashlib.sha256(b).hexdigest()[:32]] = ('fonts/' + f, b)
if sys.argv[1] == 'manifest':
    print(json.dumps({'/' + f: {'hash': h, 'size': len(b)} for h, (f, b) in data.items()}))
elif sys.argv[1] == 'page':  # for sammenligning med det som ligger ute
    sys.stdout.buffer.write(page)
else:
    ACC = os.environ['CF_ACCOUNT_ID']
    tmp = tempfile.mkdtemp()
    for bucket in json.loads(sys.argv[3]):
        cmd = ['curl', '-sS', '-X', 'POST', f'https://api.cloudflare.com/client/v4/accounts/{ACC}/workers/assets/upload?base64=true', '-H', 'Authorization: Bearer ' + sys.argv[2]]
        for h in bucket:
            f, b = data[h]
            open(f'{tmp}/{h}', 'wb').write(base64.b64encode(b))
            cmd += ['-F', f'{h}=@{tmp}/{h};filename={h};type={TYPES[f.split(".")[-1]]}']
        print(subprocess.run(cmd, capture_output=True, text=True).stdout)

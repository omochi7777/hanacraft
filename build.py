from pathlib import Path
import json,base64,shutil,re
root=Path(__file__).resolve().parent
src=root/'source'
dist=root/'dist'
shutil.copytree(src,dist,dirs_exist_ok=True)
import hashlib
web=(dist/'index.html')
web.write_text(web.read_text(encoding='utf-8-sig').replace('</head>', '').replace('<title>', '''<link rel="manifest" href="app.webmanifest">
<link rel="apple-touch-icon" href="assets/icon-192.png">
<meta name="theme-color" content="#354e46">
<script>if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.warn))</script>
<title>'''),encoding='utf-8')
files=sorted(p.relative_to(src).as_posix() for p in src.rglob('*') if p.is_file())
worker=(root/'worker.js').read_text(encoding='utf8')
digest=hashlib.sha256(worker.encode())
for name in files:
    digest.update(name.encode())
    digest.update((dist/name).read_bytes())
(dist/'sw.js').write_text(worker.replace('__VERSION__',digest.hexdigest()[:16]).replace('__FILES__',json.dumps(files)),encoding='utf8')
html=(src/'index.html').read_text(encoding='utf-8-sig')
css=(src/'style.css').read_text(encoding='utf8')
for f in (src/'assets').glob('*.woff'):
    url='data:font/woff;base64,'+base64.b64encode(f.read_bytes()).decode()
    css=css.replace('assets/'+f.name,url)
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
mods={}
def visit(path):
    key=path.relative_to(src).as_posix()
    if key in mods:return
    code=path.read_text(encoding='utf-8-sig')
    def resolve(m):
        target=(path.parent/m[1]).resolve()
        visit(target)
        return "'@"+target.relative_to(src).as_posix()+"'"
    mods[key]=re.sub(r"'(\.[^']+\.js)'",resolve,code)
visit(src/'main.js')
for f in (src/'assets').glob('*.jpg'):
    url='data:image/jpeg;base64,'+base64.b64encode(f.read_bytes()).decode()
    mods['main.js']=mods['main.js'].replace('assets/'+f.name,url)
loader="""<script type="module">
const urls={}
for (const [key,code] of Object.entries(MODULES)){
 const source=code.replace(/'@([^']+\\.js)'/g,(_,id)=>"'"+urls[id]+"'")
 urls[key]=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
}
await import(urls['main.js'])
</script>""".replace('MODULES',json.dumps(mods,ensure_ascii=False).replace('<',r'\u003c'))
html=html.replace('<script type="module" src="main.js"></script>',loader)
license='\n'.join(p.read_text(encoding='utf8') for p in src.rglob('*LICENSE.txt'))
(root/'Play.html').write_text(html+'\n<!--\n'+license+'\n-->',encoding='utf8')

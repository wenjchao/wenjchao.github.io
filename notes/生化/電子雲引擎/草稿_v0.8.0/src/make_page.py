# Rebuilds pages/test_all.html from ecloud.js and the forms in examples/ (the page every model can be tried on).
# usage: python3 src/make_page.py      (run from the version folder)
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
MODELS = [('0.5.json', '0.5 共振'), ('0.6.json', '0.6 pKa'), ('0.7.json', '0.7 親核／親電'), ('0.8.json', '0.8 α、β'), ('0.9.json', '0.9 脫羧'),
          ('0.10.json', '0.10 氧化'), ('mda.json', '丙二醛'), ('nad.json', 'NAD⁺'), ('fumarate.json', '延胡索酸加水')]
eng = open(os.path.join(ROOT, 'ecloud.js'), encoding='utf-8').read()
ver = eng.split("ECLOUD_VERSION = '")[1].split("'")[0]
title = '電子雲引擎 %s：%d 個模型' % (ver, len(MODELS))
head = '''<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>%s</title>
<style>
body{margin:0;background:#faf9f7;color:#222;font-family:system-ui,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif}
main{max-width:800px;margin:0 auto;padding:16px}
h1{font-size:18px;margin:4px 0 10px}
.pick{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;font-size:14px}
.pick button{font:inherit;padding:6px 12px;border:1px solid #bbb;border-radius:6px;background:#fff;color:inherit;cursor:pointer}
.pick button.on{background:#3d348b;color:#fff;border-color:#3d348b}
.model{margin-top:14px}
@media(prefers-color-scheme:dark){body{background:#1c1c1c;color:#ececec}.pick button{background:#2a2a2a;border-color:#555}.pick button.on{background:#8f85e0;border-color:#8f85e0;color:#111}}
</style></head><body><main>
<h1>%s</h1>
''' % (title, title)
pick = '<div class="pick">' + ''.join('<button data-i="%d">%s</button>' % (i, lab) for i, (_, lab) in enumerate(MODELS)) + '</div>\n'
divs = ''.join('<div class="model" id="m%d" hidden></div>' % i for i in range(len(MODELS))) + '\n'
forms = ''.join('<script type="application/json" id="f%d">%s</script>\n' % (i, json.dumps(json.load(open(os.path.join(ROOT, 'examples', f), encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')) for i, (f, _) in enumerate(MODELS))
loader = '''<script>
(function(){
  var made = {}, btns = document.querySelectorAll('.pick button');
  window.__insts = {};
  function show(i){
    btns.forEach(function(b){ b.classList.toggle('on', Number(b.dataset.i) === i); });
    document.querySelectorAll('.model').forEach(function(d){ d.hidden = d.id !== 'm' + i; });
    if (!made[i]) { made[i] = true; window.__insts[i] = ECloud.create('#m' + i, JSON.parse(document.getElementById('f' + i).textContent)); }
    window.__inst = window.__insts[i];
  }
  window.__show = show;
  btns.forEach(function(b){ b.addEventListener('click', function(){ show(Number(b.dataset.i)); }); });
  show(0);
})();
</script>
</main></body></html>'''
open(os.path.join(ROOT, 'pages', 'test_all.html'), 'w', encoding='utf-8').write(head + pick + divs + forms + '<script>' + eng + '</script>\n' + loader)
print('wrote pages/test_all.html:', title)

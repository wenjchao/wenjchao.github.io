# splice the form-v3 layer into the engine; the drawing kit is left byte-for-byte as it was
# usage: python3 build.py [out.js]   (default: ecloud_built.js beside this script; it never writes over ../ecloud.js)
import os, sys
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE,'..','..','v0.1.0','ecloud.js'),encoding='utf-8').read()
form=open(os.path.join(HERE,'form3.js'),encoding='utf-8').read()
OUTFILE=sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'ecloud_built.js')
def rep(s,old,new,n=1):
    assert s.count(old)==n,(old[:60],s.count(old)); return s.replace(old,new)
kit_a=src.index('function makeKit(ctx) {'); kit_b=src.index('// ---------- JSON scene compiler ----------'); kit_before=src[kit_a:kit_b]
s=src
s=rep(s,"/*! ecloud.js v0.1.0 —","/*! ecloud.js v0.2.0 —")
s=rep(s,"const ECLOUD_VERSION = '0.1.0';","const ECLOUD_VERSION = '0.2.0';")
s=rep(s,"// ---------- tiny SVG vnode + serializer",form+"\n// ---------- tiny SVG vnode + serializer")
s=rep(s,".ecloud .ec-err{color:var(--ec-red);font-size:13px;white-space:pre-wrap;}",
 ".ecloud .ec-err{color:var(--ec-red);font-size:13px;white-space:pre-wrap;}\n.ecloud .ec-issues{border:1px solid var(--ec-red);border-radius:10px;padding:12px 16px;font-size:14px;line-height:1.6;}\n.ecloud .ec-issues h4{margin:0 0 6px;font-size:15px;color:var(--ec-red);}\n.ecloud .ec-issues ul{margin:0;padding-left:20px;}\n.ecloud .ec-issues code{font-size:12.5px;color:var(--ec-quiet);}\n.ecloud .ec-issues .ec-warn{color:var(--ec-quiet);}")
s=rep(s,"// ---------- controller ----------\nfunction create(target, modelIn, opts) {",
"""// a form that fails validation is never drawn: the list of what is wrong takes the model's place
function issuePanel(host, issues, opts) {
  const root = document.createElement('div');
  root.className = 'ecloud ' + (opts.theme === 'dark' ? 'ec-dark' : (opts.theme === 'light' ? '' : 'ec-auto'));
  const box = document.createElement('div'); box.className = 'ec-issues';
  const errs = issues.filter(x => x.level === 'error');
  const hd = document.createElement('h4'); hd.textContent = '表單沒有通過檢查，所以沒有畫出模型（' + errs.length + ' 個錯誤）'; box.appendChild(hd);
  const ul = document.createElement('ul');
  issues.forEach(x => { const li = document.createElement('li'); if (x.level !== 'error') li.className = 'ec-warn'; const c = document.createElement('code'); c.textContent = x.rule + '　' + x.where + '　'; li.appendChild(c); li.appendChild(document.createTextNode(x.msg)); ul.appendChild(li); });
  box.appendChild(ul); root.appendChild(box); host.appendChild(root);
  return { root, issues, get state() { return {}; }, set() {}, look() {}, redraw() {}, frame() { return { box: [0, 0, 0, 0], atoms: [] }; }, derive() { return null; }, destroy() { root.remove(); } };
}

// ---------- controller ----------
function create(target, modelIn, opts) {""")
s=rep(s,"""  const model = isScene(modelIn) ? compileScene(JSON.parse(JSON.stringify(modelIn))) : modelIn;""",
"""  const isForm = m => m && m.standard === FORM_STD;
  let issues = [];
  if (isForm(modelIn)) { issues = validateForm(modelIn); if (issues.some(x => x.level === 'error')) return issuePanel(host, issues, opts); }
  const model = isForm(modelIn) ? compileForm(JSON.parse(JSON.stringify(modelIn))) : (isScene(modelIn) ? compileScene(JSON.parse(JSON.stringify(modelIn))) : modelIn);""")
s=rep(s,"""    redraw: draw,""","""    redraw: draw,
    issues,
    // for checks: the derived bond orders and charges at the current slider position
    derive(mode) { return model.derive ? model.derive(s, mode) : null; },""")
s=rep(s,"root.ECloud = { create, compileScene, helpers,","// derive(form, tab, p): the bond orders and charges the engine works out from a form, for checks outside the browser\nconst deriveOf = (form, tab, p, mode) => deriveForm(prepForm(JSON.parse(JSON.stringify(formTabs(form)[tab || 0]))), p, mode || 'hyb');\nroot.ECloud = { create, validate: validateForm, derive: deriveOf, compileScene, helpers,")
a2=s.index('function makeKit(ctx) {'); b2=s.index('// ---------- JSON scene compiler ----------')
assert s[a2:b2]==kit_before, 'drawing kit changed'
open(OUTFILE,'w',encoding='utf-8').write(s)
print('built',OUTFILE,len(s),'chars; drawing kit unchanged:',s[a2:b2]==kit_before)

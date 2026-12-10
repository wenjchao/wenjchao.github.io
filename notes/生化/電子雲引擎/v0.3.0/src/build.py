# splice the form-v3 layer into the engine; the drawing kit is left byte-for-byte as it was
# usage: python3 build.py [out.js]   (default: ecloud_built.js beside this script; it never writes over ../ecloud.js)
import os, sys
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE,'..','..','v0.1.0','ecloud.js'),encoding='utf-8').read()
OUTFILE=sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'ecloud_built.js')
form=open(os.path.join(HERE,'form4.js'),encoding='utf-8').read()
def rep(s,old,new,n=1):
    assert s.count(old)==n,(old[:60],s.count(old)); return s.replace(old,new)
kit_a=src.index('function makeKit(ctx) {'); kit_b=src.index('// ---------- JSON scene compiler ----------'); kit_before=src[kit_a:kit_b]
s=src
s=rep(s,"/*! ecloud.js v0.1.0 —","/*! ecloud.js v0.3.0 —")
s=rep(s,"const ECLOUD_VERSION = '0.1.0';","const ECLOUD_VERSION = '0.3.0';")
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
s=rep(s,"root.ECloud = { create, compileScene, helpers,","// derive(form, tab, p): the bond orders and charges the engine works out from a form, for checks outside the browser\nconst deriveOf = (form, tab, p, mode, ctl) => { const T = prepTab(JSON.parse(JSON.stringify(formTabs(form)[tab || 0]))), st = { p: p || 0, ctl: ctl || {} }; return deriveForm(T, st.p, mode || 'hyb', { gates: gatesOf(T, st), view: viewOf(T, st), cw: caseWeights(T, st) }); };\nroot.ECloud = { create, validate: validateForm, derive: deriveOf, compileScene, helpers,")
a2=s.index('function makeKit(ctx) {'); b2=s.index('// ---------- JSON scene compiler ----------')
assert s[a2:b2]==kit_before, 'drawing kit changed'
# ---- controller: controls that differ from tab to tab (ranges, step buttons, on/off buttons) ----
s=rep(s,"""  const countEl = el('div', 'ec-count'), sayEl = el('div', 'ec-say'), noteEl = el('div', 'ec-note'), errEl = el('div', 'ec-err');""",
"""  const ctlBox = el('div', 'ec-ctl');
  let ctlSig = '', ctlEls = [];
  const countEl = el('div', 'ec-count'), sayEl = el('div', 'ec-say'), noteEl = el('div', 'ec-note'), errEl = el('div', 'ec-err');""")
s=rep(s,"""    const ck = JSON.stringify(Object.assign({}, s, { M: 0, p: 0, off: 0 }, ...sliders.map(sl => ({ [sl.key]: 0 }))));""",
"""    const ck = JSON.stringify(Object.assign({}, s, { M: 0, p: 0, off: 0, ctl: 0 }, ...sliders.map(sl => ({ [sl.key]: 0 }))));""")
s=rep(s,"""    samples.forEach(t => {
      const ss = Object.assign({}, s, { p: t });
      sl0.forEach(x => { const lo = x.min === undefined ? 0 : x.min, hi = x.max === undefined ? 1 : x.max; ss[x.key] = lo + (hi - lo) * t; });
""","""    (model.fitStates ? model.fitStates(s) : samples.map(t => { const ss = Object.assign({}, s, { p: t }); sl0.forEach(x => { const lo = x.min === undefined ? 0 : x.min, hi = x.max === undefined ? 1 : x.max; ss[x.key] = lo + (hi - lo) * t; }); return ss; })).forEach(ss => {
      const t = ss.p;
""")
s=rep(s,"""() => { s.tab = i; s.p = 0; sliders.forEach(""","""() => { s.tab = i; s.p = 0; s.ctl = {}; sliders.forEach(""")
s=rep(s,"""      countEl.textContent = r.count || '';""","""      if (model.controls) {
        const list = model.controls(s) || [];
        const sig = JSON.stringify(list.map(c => [c.type, c.key, c.options || 0, c.min, c.max, c.step]));
        if (sig !== ctlSig) {
          ctlSig = sig; ctlBox.innerHTML = '';
          ctlEls = list.map((c, ci) => {
            if (c.type === 'range') {
              const row = el('div', 'ec-slider', ctlBox), lab = el('span', '', row), inp = el('input', '', row), out = el('span', '', row);
              inp.type = 'range'; inp.min = c.min; inp.max = c.max; inp.step = c.step || 0.01; inp.value = c.value;
              inp.addEventListener('input', () => { model.setControl(s, c.key, Number(inp.value)); schedule(); });
              return { lab, inp, out };
            }
            const row = el('div', 'ec-row', ctlBox);
            if (c.type === 'steps') { const lab = el('span', '', row); return { lab, bs: c.options.map((o, i) => btn(row, o, '', () => { model.setControl(s, c.key, i); schedule(); })) }; }
            return { b: btn(row, c.label, '', () => { const now = (model.controls(s) || [])[ci]; model.setControl(s, c.key, now ? now.press : c.press); schedule(); }) };
          });
        }
        list.forEach((c, i) => {
          const x = ctlEls[i];
          if (x.inp) { x.lab.textContent = c.label || ''; if (Number(x.inp.value) !== c.value) x.inp.value = c.value; x.out.textContent = c.text || ''; }
          else if (x.bs) { x.lab.textContent = c.label || ''; x.bs.forEach((bb, j) => bb.classList.toggle('ec-on', j === c.index)); }
          else x.b.textContent = c.label;
        });
      }
      countEl.textContent = r.count || '';""")
open(OUTFILE,'w',encoding='utf-8').write(s)
print('built',OUTFILE,len(s),'chars; drawing kit unchanged:',s[a2:b2]==kit_before)

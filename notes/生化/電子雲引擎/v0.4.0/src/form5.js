// ---------- form v3 compiler (engine 0.3.0) ----------
// The form lists where every non-skeleton electron pair sits and when it moves. Bond orders, formal
// charges, estimated charges, hybridisation, curly arrows and the 2D drawing are all derived from that
// one list, so they cannot disagree with each other. validateForm() runs before anything is drawn.
// 0.3.0 adds: a direction for every π system (worked out from the σ skeleton), a list of controls
// (reaction / steps / condition / resonance drawings), and moves that are blocked when the pair does not
// line up with the π system it is heading for (the engine measures the angle; nothing is typed in).
const FORM_STD = 3;
const VALENCE = { H: 1, C: 4, N: 5, O: 6, S: 6, P: 5, R: 1 };
// charge pulled across one bond: the second element takes this much from the first (R counts as C)
const SIGMA_PULL = { 'C-O': 0.3, 'H-O': 0.3, 'C-N': 0.2, 'H-N': 0.2 };
const PI_PULL = { 'C-O': 0.2 };
// typical bond lengths in Å: [single, double]
const BOND_LEN = { 'C-H': [1.09], 'H-N': [1.01], 'H-O': [0.97], 'C-C': [1.54, 1.34], 'C-N': [1.47, 1.28], 'C-O': [1.43, 1.22] };
const ELEMS = ['H', 'C', 'N', 'O', 'S', 'R'];
const TYPES = ['酸鹼', '加成', '消去', '取代', '氧化還原', '其他'];
const ROLES = ['受質', '輔酶', '酵素殘基', '溶劑', '其他'];
const CONTROL_KINDS = ['反應', '步驟', '條件', '共振畫法'];
const ALIGNED = 0.85;   // |cos| of the angle between a pair and the π system it enters; above this the move counts as lined up
const pk = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const elKey = (ea, eb) => (ea < eb ? ea + '-' + eb : eb + '-' + ea);
const elOfT = (T, id) => { const e = T.atoms[T.ids[id]].el; return e === 'R' ? 'C' : e; };
// d > 0: atom a loses that much electron density to atom b
const pullAmt = (table, ea, eb) => { const v = table[elKey(ea, eb)]; if (v === undefined || ea === eb) return 0; return ea < eb ? v : -v; };
const atomsOfPlace = pl => (pl.t === 'bond' || pl.t === 'pi' ? [pl.a, pl.b] : [pl.a]);
const upright = pl => pl.t === 'pi' || pl.t === 'p';
const placeKey = pl => (pl.t === 'bond' ? 'b:' + pk(pl.a, pl.b) : pl.t === 'pi' ? 'π:' + pk(pl.a, pl.b) + '@' + (pl.si || 0) : pl.t === 'p' ? 'p:' + pl.a + '@' + (pl.si || 0) : 'l:' + pl.a + ':' + JSON.stringify(pl.dir));
const SUBS = ['', '', '₂', '₃', '₄'];
const formTabs = form => { const base = Object.assign({}, form); delete base.tabs; return form.tabs ? form.tabs.map(t => Object.assign({}, base, t)) : [base]; };
const isFormMap = v => v && typeof v === 'object' && !Array.isArray(v) && !('lp' in v) && !('pi' in v) && !('bond' in v) && !('p' in v);
const isBy = v => v && typeof v === 'object' && !Array.isArray(v) && typeof v.by === 'string' && Array.isArray(v.track);
// a place may name its π system: "pi:C-O1@b", "p:O1@b", {pi:[..], sys:"b"}
const parsePlaceF = v => {
  if (typeof v === 'string') {
    const at = v.indexOf('@');
    if (at < 0) return parsePlace(v);
    const pl = parsePlace(v.slice(0, at)); pl.sys = v.slice(at + 1); return pl;
  }
  const pl = parsePlace(v);
  if (v && v.sys !== undefined) pl.sys = v.sys;
  return pl;
};

function prepForm(T) {
  T.atoms = T.atoms || [];
  T.ids = {};
  T.atoms.forEach((a, i) => { T.ids[a.id] = i; });
  T.molOf = {};
  (T.mols || []).forEach(m => { T.molOf[m.id] = m; });
  T.onStage = {};
  // an atom is drawn in 3D when it has a 3D position and its molecule is on stage; "stage" on the atom itself overrides the molecule
  T.atoms.forEach(a => { const m = T.molOf[a.mol]; T.onStage[a.id] = a.pos !== undefined && (a.stage === true || (a.stage !== false && !(m && m.stage === false))); });
  T.sb = (T.bonds || []).map(b => (Array.isArray(b) ? { a: b[0], b: b[1] } : b));
  T.bonds = T.sb.map(b => ({ a: b.a, b: b.b, order: 1 }));
  T.groups = (T.resonance || []).map((g, gi) => ({ id: g.id || ('g' + gi), forms: g.forms.slice(), weights: g.weights || {}, main: g.main || g.forms[0], raw: g }));
  T.formGroup = {};
  T.groups.forEach(g => g.forms.forEach(n => { T.formGroup[n] = g; }));
  // π systems: each has an id and, later, its own direction
  T.pi = (T.pi || []).map((sy, i) => Object.assign({}, sy, { id: sy.id || ('s' + i), idx: i }));
  const sysOf = pl => {
    if (!upright(pl)) return -1;
    if (pl.sys !== undefined) return T.pi.findIndex(sy => sy.id === pl.sys);
    return T.pi.findIndex(sy => atomsOfPlace(pl).every(id => sy.atoms.includes(id)));
  };
  const plc = v => {
    const one = x => { const pl = parsePlaceF(x); if (upright(pl)) pl.si = sysOf(pl); return pl; };
    if (isFormMap(v)) { const forms = {}; Object.keys(v).forEach(n => { forms[n] = one(v[n]); }); return { forms }; }
    return { one: one(v) };
  };
  T.entries = (T.electrons || []).map((e, i) => {
    const path = (e.path ? e.path : [[0, e.at]]).map(st => [st[0], plc(st[1])]);
    path.forEach((st, j) => {
      const pl = st[1].one;
      if (!pl || pl.t !== 'lp' || pl.dir !== 'auto') return;
      if (e.dir !== undefined) { pl.dir = e.dir; return; }
      // a lone pair that was a bond a moment ago stays where the partner was; one about to become a bond points at the partner
      const pv = j > 0 ? path[j - 1][1].one : null, nx = j < path.length - 1 ? path[j + 1][1].one : null;
      if (pv && pv.t === 'bond' && (pv.a === pl.a || pv.b === pl.a)) pl.dir = { toward: pv.a === pl.a ? pv.b : pv.a, at: path[j - 1][0] };
      else if (nx && nx.t === 'bond' && (nx.a === pl.a || nx.b === pl.a)) pl.dir = { toward: nx.a === pl.a ? nx.b : nx.a, at: st[0] };
    });
    return { key: e.id || ('e' + i), path, moving: path.length > 1, settle: e.settle === undefined ? 0.15 : e.settle, arrow: e.arrow || {} };
  });
  const eachPlace = (e, fn) => e.path.forEach(st => { if (st[1].one) fn(st[1].one, st[0]); else Object.keys(st[1].forms).forEach(n => fn(st[1].forms[n], st[0], n)); });
  T.eachPlace = eachPlace;
  T.pairs = {};
  T.sb.forEach(b => { T.pairs[pk(b.a, b.b)] = { a: b.a, b: b.b, stat: 1, potential: !!b.potential }; });
  T.entries.forEach(e => {
    let stagePlace = false;
    eachPlace(e, pl => {
      if (pl.t === 'bond' || pl.t === 'pi') { const k2 = pk(pl.a, pl.b); if (!T.pairs[k2]) T.pairs[k2] = { a: pl.a, b: pl.b, stat: 0 }; if (pl.t === 'bond') T.pairs[k2].dyn = true; }
      if (atomsOfPlace(pl).every(id => T.onStage[id])) stagePlace = true;
    });
    e.home = stagePlace ? 'stage' : 'off';
    e.path.forEach((st, j) => {
      const pl = st[1].one;
      if (!pl || pl.t !== 'bond' || T.onStage[pl.a] === T.onStage[pl.b] || !stagePlace) return;
      const mine = T.onStage[pl.a] ? pl.a : pl.b;
      const nb = [e.path[j + 1], e.path[j - 1]].map(x => (x && x[1].one ? x[1].one : null)).find(x => x && x.t === 'bond' && (x.a === mine || x.b === mine) && T.onStage[x.a] && T.onStage[x.b]);
      if (nb) pl.alias = { t: 'lp', a: mine, dir: { toward: nb.a === mine ? nb.b : nb.a, at: st[0] } };
    });
    // a lone pair that only turns on its own atom is not a move: no arrow, no orange
    e.turnOnly = e.path.length > 1 && e.path.every(st => st[1].one && st[1].one.t === 'lp' && st[1].one.a === e.path[0][1].one.a);
    // a move from a lone pair (or a σ bond) into a π system only goes through as far as the pair lines up with that system
    e.gated = e.path.map((st, i) => {
      if (i >= e.path.length - 1) return null;
      const X = st[1].one, Y = e.path[i + 1][1];
      if (!X || (X.t !== 'lp' && X.t !== 'bond')) return null;
      const dest = Y.one ? [Y.one] : Object.keys(Y.forms).map(n => Y.forms[n]);
      if (!dest.every(upright)) return null;
      const cand = X.t === 'lp' ? [X.a] : [X.a, X.b];
      const atom = cand.find(id => dest.every(pl => atomsOfPlace(pl).includes(id)));
      if (!atom || !T.onStage[atom]) return null;
      const viaPi = dest.find(pl => pl.t === 'pi');
      return { atom, src: X, si: dest[0].si, axisTo: viaPi ? (viaPi.a === atom ? viaPi.b : viaPi.a) : null, group: Y.forms ? T.formGroup[Object.keys(Y.forms)[0]] : null };
    });
  });
  T.notes = T.notes || [];
  T.hb = (T.hbonds || []).map(b => (Array.isArray(b) ? { a: b[0], b: b[1] } : b));
  // ---- controls: zero or more. The old single "slider" is one reaction control. ----
  let ctl = T.controls;
  if (!ctl) ctl = T.slider ? [Object.assign({ id: 'p', kind: '反應' }, T.slider)] : [];
  T.controls = ctl.map((c, i) => {
    const o = Object.assign({}, c, { id: c.id || ('c' + i) });
    if (o.kind === '步驟') { const n = Math.max(2, (o.steps || []).length); o.stages = (o.steps || []).map((lab, j) => [j / (n - 1), lab]); }
    if (o.kind === '條件') { o.min = o.min === undefined ? 0 : o.min; o.max = o.max === undefined ? 1 : o.max; o.start = o.start === undefined ? o.min : o.start; }
    if (o.kind === '共振畫法') { const g = typeof o.group === 'number' ? T.groups[o.group] : T.groups.find(x => x.id === o.group); o.groupRef = g || T.groups[0] || null; }
    return o;
  });
  T.ctlById = {};
  T.controls.forEach(c => { T.ctlById[c.id] = c; });
  T.primary = T.controls.find(c => c.kind === '反應' || c.kind === '步驟') || null;
  T.slider = { label: T.primary ? (T.primary.label || '') : '', stages: T.primary ? (T.primary.stages || null) : null };
  // a π system whose first and last atoms are bonded is a ring
  T.pi.forEach(sy => { const A = sy.atoms; sy.ring = A.length >= 3 && !!T.pairs[pk(A[0], A[A.length - 1])]; });
  // ---- the resonance view: each group can be looked at one drawing at a time, wherever the reaction rests with that group in use ----
  // the stop a pair is resting at, or null while it is on its way
  T.restAt = (e, t) => {
    const Q = e.path, n = Q.length - 1;
    if (t <= Q[0][0] + 1e-6) return Q[0][1];
    if (t >= Q[n][0] - 1e-6) return Q[n][1];
    for (let i = 0; i < n; i += 1) {
      if (Math.abs(t - Q[i][0]) < 1e-6) return Q[i][1];
      if (t > Q[i][0] && t < Q[i + 1][0]) return JSON.stringify(Q[i][1]) === JSON.stringify(Q[i + 1][1]) ? Q[i][1] : null;
    }
    return Q[n][1];
  };
  // the stretches of the reaction where no pair is on its way (a lone pair that only turns does not count as moving)
  const movers = T.entries.filter(e => !e.turnOnly);
  const calm = t => movers.every(e => T.restAt(e, t) !== null);
  const sigAt = t => JSON.stringify(movers.map(e => T.restAt(e, t)));
  const cuts = [0, 1];
  movers.forEach(e => e.path.forEach(st => { if (!cuts.includes(st[0])) cuts.push(st[0]); }));
  cuts.sort((a, b) => a - b);
  const rests = [];
  cuts.forEach((t, i) => {
    if (!calm(t)) return;
    const last = rests[rests.length - 1];
    // joined to the stretch before it when nothing moved in between
    if (last && i > 0 && last.t1 === cuts[i - 1] && calm((cuts[i - 1] + t) / 2) && sigAt(t) === last.sig) { last.t1 = t; return; }
    rests.push({ t0: t, t1: t, sig: sigAt(t) });
  });
  const stageName = t => { let nm = ''; ((T.primary && T.primary.stages) || []).forEach(x => { if (x[0] <= t + 1e-6) nm = x[1]; }); return nm; };
  const asked = T.controls.filter(c => c.kind === '共振畫法');
  T.resCands = [];
  rests.forEach(rs => {
    const at = movers.map(e => T.restAt(e, rs.t0));
    T.groups.forEach((g, gi) => {
      if (!at.some(r => r.forms && T.formGroup[Object.keys(r.forms)[0]] === g)) return;
      const ex = asked.find(c => c.groupRef === g);
      if (ex && ex.when && !inWin(ex.when, rs.t0) && !inWin(ex.when, rs.t1)) return;
      const w = formWeights(T, g, rs.t0), forms = g.forms.filter(n => w[n] > 1e-4);
      if (forms.length < 2) return;
      // drawings that put every bond and every formal charge in the same place are one drawing on paper (CO₂'s two π clouds): nothing to show
      const paper = nm => { const wv = {}; g.forms.forEach(x => { wv[x] = x === nm ? 1 : 0; }); const Df = deriveOne(T, rs.t0, 'main', { view: { group: g, weights: wv, near: nm } }); return JSON.stringify([Object.keys(T.pairs).map(k2 => Math.round(Df.order(k2) * 100)), T.atoms.map(a => Math.round(Df.formal[a.id] * 100))]); };
      if (forms.every(nm => paper(nm) === paper(forms[0]))) return;
      // where the picker lands: the very start, or else the end of the stretch (everything has settled by then)
      T.resCands.push({ g, gi, t0: rs.t0, t1: rs.t1, at: rs.t0 < 1e-6 ? 0 : rs.t1, forms, cfg: Object.assign({}, ex || {}, { title: g.raw.title || (ex && ex.title), say: g.raw.say || (ex && ex.say), atomNames: g.raw.atomNames, slider: ex && ex.label }), label: g.raw.label || stageName(rs.t1) || ('共振 ' + (gi + 1)) });
    });
  });
  T.twoD = T.twoD || {};
  T.has2D = T.atoms.some(a => a.xy !== undefined);
  T.panels = { twoD: T.has2D ? T.twoD : null, energy: T.energy || null, potential: T.potential || null };
  // every time at which something starts or stops
  T.times = [0, 1];
  const addT = t => { if (typeof t === 'number' && !T.times.includes(t)) T.times.push(t); };
  T.entries.forEach(e => e.path.forEach(st => addT(st[0])));
  T.groups.forEach(g => g.forms.forEach(n => { if (isTrack(g.weights[n])) g.weights[n].forEach(st => addT(st[0])); }));
  const posTimes = v => { if (isTrack(v)) v.forEach(st => { addT(st[0]); posTimes(st[1]); }); else if (v && typeof v === 'object' && !Array.isArray(v) && !isBy(v)) Object.keys(v).forEach(kx => { if (isTrack(v[kx])) v[kx].forEach(st => addT(st[0])); }); };
  T.atoms.forEach(a => posTimes(a.pos));
  T.times.sort((a, b) => a - b);
  // curly arrows: one per move of a pair in the main drawing, plus one per pair when the weights of a hybrid shift
  T.arrowList = [];
  const mainOf = st => { if (st.one) return st.one; const names = Object.keys(st.forms), g = T.formGroup[names[0]]; return st.forms[g.main] || st.forms[names[0]]; };
  T.mainOf = mainOf;
  const ends = (X, Y) => {
    const xa = atomsOfPlace(X), ya = atomsOfPlace(Y);
    if (Y.t === 'bond') { const fresh = ya.filter(id => !xa.includes(id)); if (fresh.length === 1) return { from: X, to: { t: 'atom', a: fresh[0] } }; }
    if (Y.t === 'lp' && (X.t === 'bond' || X.t === 'pi') && xa.includes(Y.a)) return { from: X, to: { t: 'atom', a: Y.a } };
    return { from: X, to: Y };
  };
  T.ends = ends;
  T.entries.forEach(e => {
    if (!Array.isArray(e.arrow) && e.arrow.whole && e.path.length > 2) {
      const n = e.path.length - 1, X = mainOf(e.path[0][1]), Y = mainOf(e.path[n][1]), t0 = e.path[0][0], L = e.path[n][0] - t0, o = e.arrow;
      if (o.show !== false) T.arrowList.push(Object.assign({ key: e.key + '0', ek: e.key, seg: 0, t: o.t || [t0, t0 + 0.3 * L], fall: o.fall === undefined ? 0.3 * L : o.fall, rise: 0.08, bend: o.bend, side: o.side, via2: o.via2, in2D: true }, ends(X, Y)));
      return;
    }
    for (let i = 0; i < e.path.length - 1; i += 1) {
      const X = mainOf(e.path[i][1]), Y = mainOf(e.path[i + 1][1]);
      if (placeKey(X) === placeKey(Y) || e.turnOnly) continue;
      const t0 = e.path[i][0], L = e.path[i + 1][0] - t0, o = Array.isArray(e.arrow) ? (e.arrow[i] || {}) : e.arrow;
      if (o.show === false) continue;
      T.arrowList.push(Object.assign({ key: e.key + i, ek: e.key, seg: i, t: o.t || [t0, t0 + 0.3 * L], fall: o.fall === undefined ? 0.3 * L : o.fall, rise: 0.08, bend: o.bend, side: o.side, via2: o.via2, in2D: true }, ends(X, Y)));
    }
  });
  T.entries.forEach(e => { e.lead = e.path[0][0]; T.arrowList.forEach(ar => { if (ar.ek === e.key && ar.seg === 0) e.lead = Math.min(e.lead, ar.t[0]); }); });
  // moves that cannot happen (red dashed arrows): a list of their own; they never move an electron
  T.blockedList = (T.blocked || []).map((b, i) => {
    const one = x => { const pl = parsePlaceF(x); if (upright(pl)) pl.si = sysOf(pl); return pl; };
    return Object.assign({ key: 'x' + i, t: b.t || [0, 1], fall: b.fall === undefined ? 0.15 : b.fall, rise: 0.08, bend: b.bend, side: b.side, via2: b.via2, in2D: b.in2D !== false }, ends(one(b.from), one(b.to)));
  });
  T.groups.forEach(g => {
    const times = [];
    g.forms.forEach(n => { if (isTrack(g.weights[n])) g.weights[n].forEach(st => { if (!times.includes(st[0])) times.push(st[0]); }); });
    times.sort((a, b) => a - b);
    for (let i = 0; i < times.length - 1; i += 1) {
      const t0 = times[i], t1 = times[i + 1], w0 = formWeights(T, g, t0), w1 = formWeights(T, g, t1);
      let lose = null, gain = null;
      g.forms.forEach(n => { const d = w1[n] - w0[n]; if (d < -1e-3 && (!lose || d < w1[lose] - w0[lose])) lose = n; if (d > 1e-3 && (!gain || d > w1[gain] - w0[gain])) gain = n; });
      if (!lose || !gain) continue;
      T.entries.forEach(e => {
        const st = e.path.filter(s2 => s2[0] <= t0 + 1e-9).pop() || e.path[0];
        if (!st[1].forms || !(lose in st[1].forms)) return;
        const X = st[1].forms[lose], Y = st[1].forms[gain];
        if (placeKey(X) === placeKey(Y)) return;
        T.arrowList.push(Object.assign({ key: e.key + 'w' + i, t: [t0, t0 + 0.4 * (t1 - t0)], fall: 0.3 * (t1 - t0), rise: 0.08, in2D: false }, ends(X, Y)));
      });
    }
  });
  return T;
}

// ---- state: s.p is the reaction progress (0–1); s.ctl holds the other controls by id ----
const ctlVal = (T, s, id) => {
  const c = T.ctlById[id];
  if (!c) return undefined;
  const v = s && s.ctl ? s.ctl[id] : undefined;
  if (v !== undefined && v !== null) return v;
  return c.kind === '條件' ? c.start : null;
};
const condKey = (T, s) => T.controls.filter(c => c.kind === '條件').map(c => ctlVal(T, s, c.id)).join(',');
// the resonance view, when switched on, replaces the weights of one group: you stand on one drawing, or between two neighbours
// state: s.ctl.rv = where you are (0 = first drawing … n−1 = last; null = off), s.ctl.rvc = which group-and-stop you are looking at
function viewOf(T0, s) {
  const c = s && s.ctl;
  if (!c || c.rv === null || c.rv === undefined) return null;
  const T = dominant(T0, s), cand = (T.resCands || [])[c.rvc || 0];
  if (!cand) return null;
  const g = cand.g, F = cand.forms, n = F.length, x = Math.max(0, Math.min(n - 1, c.rv));
  const i = Math.min(n - 2, Math.floor(x)), fr = x - i, w = {};
  g.forms.forEach(nm => { w[nm] = 0; });
  w[F[i]] = 1 - fr; w[F[i + 1]] += fr;
  // how much each drawing counts in the real structure, in words (the heaviest is 主要)
  const real = formWeights(T, g, s.p || 0), top = Math.max.apply(null, F.map(nm => real[nm])) || 1, tags = {};
  F.forEach(nm => { const r = real[nm] / top; tags[nm] = r >= 0.999 ? '主要' : (r >= 0.4 ? '重要' : (r >= 0.1 ? '次要' : '很小')); });
  return { T, cand, tags, ctl: cand.cfg, group: g, weights: w, a: F[i], b: F[i + 1], fr, near: fr < 0.5 ? F[i] : F[i + 1], idx: fr < 0.5 ? i : i + 1, n };
}
const oneDrawing = (view, form) => { const w = {}; view.group.forms.forEach(nm => { w[nm] = nm === form ? 1 : 0; }); return Object.assign({}, view, { weights: w, near: form }); };
// in the resonance view a tab with cases shows one case only
const cwOf = (T, s, view) => (view && T.caseList ? T.caseList.map(C => (C === view.T ? 1 : 0)) : caseWeights(T, s));

function formWeights(T, g, p, opt) {
  if (opt && opt.view && opt.view.group === g) return opt.view.weights;
  const raw = {}; let sum = 0;
  g.forms.forEach(n => { raw[n] = Math.max(0, num(g.weights[n], p, 1)); sum += raw[n]; });
  g.forms.forEach(n => { raw[n] = sum > 0 ? raw[n] / sum : 1 / g.forms.length; });
  return raw;
}
// where one electron pair is at progress p. A pair can be spread over several stops: a move that is
// blocked (opt.gates) only carries part of it on, the rest stays at the stop it was leaving.
function pairDist(T, e, p, mode, opt) {
  const expand = st => {
    if (st.one) return [{ pl: st.one, w: 1 }];
    const names = Object.keys(st.forms), g = T.formGroup[names[0]];
    const main = opt && opt.view && opt.view.group === g ? opt.view.near : g.main;
    const w = mode === 'main' ? null : formWeights(T, g, p, opt);
    return names.map(n => ({ pl: st.forms[n], w: w ? w[n] : (n === main ? 1 : 0), form: n })).filter(x => x.w > 1e-6);
  };
  const path = e.path, n = path.length - 1;
  const expandAt = i => expand(path[i][1]);
  if (n === 0) return { phase: 'static', parts: [{ i: 0, w: 1, places: expand(path[0][1]) }], act: null, n, expandAt };
  const gs = (opt && opt.gates && opt.gates.seg[e.key]) || [];
  const parts = [];
  let arrived = 1, act = null;
  for (let i = 0; i <= n && arrived > 1e-9; i += 1) {
    let frac = 0;
    if (i < n) {
      const t0 = path[i][0], t1 = path[i + 1][0];
      const u = p <= t0 ? 0 : (p >= t1 ? 1 : ez((p - t0) / (t1 - t0)));
      const g = gs[i] === undefined ? 1 : gs[i];
      frac = u * g;
      if (p > t0 && p < t1) act = { i, u, g, share: arrived };
    }
    const w = arrived * (1 - frac);
    if (w > 1e-6) parts.push({ i, w, places: expand(path[i][1]) });
    arrived *= frac;
  }
  return { phase: p <= path[0][0] ? 'before' : (p >= path[n][0] ? 'after' : 'move'), since: p - path[n][0], parts, act, n, expandAt };
}
const flat = dist => { const out = {}; dist.parts.forEach(pt => pt.places.forEach(x => { const k2 = placeKey(x.pl); out[k2] = out[k2] || { pl: x.pl, w: 0 }; out[k2].w += x.w * pt.w; })); return Object.keys(out).map(k2 => out[k2]).filter(x => x.w > 1e-6); };

// everything the picture needs that is not typed in: bond orders, formal and estimated charges, π populations
function deriveOne(T, p, mode, opt) {
  const sig = {}, pi = {}, own = {}, ownS = {}, lpIn = {}, pop = {}, st = T.onStage;
  const popS = T.pi.map(() => ({}));
  T.atoms.forEach(a => { own[a.id] = 0; ownS[a.id] = 0; lpIn[a.id] = 0; pop[a.id] = 0; });
  T.sb.forEach(b => { const k2 = pk(b.a, b.b); sig[k2] = (sig[k2] || 0) + 1; own[b.a] += 1; own[b.b] += 1; ownS[b.a] += 1; ownS[b.b] += 1; });
  const dist = T.entries.map(e => pairDist(T, e, p, mode, opt));
  const addPop = (si, id, v) => { pop[id] += v; if (si >= 0 && popS[si]) popS[si][id] = (popS[si][id] || 0) + v; };
  T.entries.forEach((e, i) => {
    flat(dist[i]).forEach(({ pl, w }) => {
      if (pl.t === 'bond' || pl.t === 'pi') {
        const k2 = pk(pl.a, pl.b), tgt = pl.t === 'bond' ? sig : pi;
        tgt[k2] = (tgt[k2] || 0) + w;
        own[pl.a] += w; own[pl.b] += w;
        if (st[pl.a] && st[pl.b]) { ownS[pl.a] += w; ownS[pl.b] += w; }
        else if (e.home === 'stage') { if (st[pl.a]) ownS[pl.a] += 2 * w; if (st[pl.b]) ownS[pl.b] += 2 * w; }
        if (pl.t === 'pi') { const d = pullAmt(PI_PULL, elOfT(T, pl.a), elOfT(T, pl.b)); addPop(pl.si, pl.a, w * (1 - d)); addPop(pl.si, pl.b, w * (1 + d)); }
      } else {
        own[pl.a] += 2 * w; ownS[pl.a] += 2 * w;
        if (pl.t === 'lp') lpIn[pl.a] += w; else addPop(pl.si, pl.a, 2 * w);
      }
    });
  });
  const formal = {}, formalS = {}, est = {}, estS = {}, sn = {};
  T.atoms.forEach(a => { const v = VALENCE[a.el]; formal[a.id] = v - own[a.id]; formalS[a.id] = v - ownS[a.id]; est[a.id] = formal[a.id]; estS[a.id] = formalS[a.id]; sn[a.id] = lpIn[a.id]; });
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2], s = sig[k2] || 0, q = pi[k2] || 0;
    sn[pr.a] += s; sn[pr.b] += s;
    if (s + q < 1e-6) return;
    const ea = elOfT(T, pr.a), eb = elOfT(T, pr.b), d = pullAmt(SIGMA_PULL, ea, eb) * s + pullAmt(PI_PULL, ea, eb) * q;
    est[pr.a] += d; est[pr.b] -= d;
    if (st[pr.a] && st[pr.b]) { estS[pr.a] += d; estS[pr.b] -= d; }
  });
  return { sig, pi, formal, formalS, est, estS, lpIn, pop, popS, sn, dist, order: k2 => (sig[k2] || 0) + (pi[k2] || 0) };
}
// which case of a tab applies: all of one (switch), or a mixture the form spells out (blend)
function caseWeights(T, s) {
  if (!T.caseList) return [1];
  const def = T.caseDef, v = ctlVal(T, s, def.by), n = T.caseList.length;
  if (def.mix) { const sg = seg(def.mix, v), w = def.mix[sg[0]][1] + (def.mix[sg[1]][1] - def.mix[sg[0]][1]) * sg[2]; return [w, 1 - w].concat(Array(Math.max(0, n - 2)).fill(0)); }
  let id = def.when[0][1];
  def.when.forEach(e => { if (v >= e[0] - 1e-9) id = e[1]; });
  return T.caseList.map(C => (C.caseId === id ? 1 : 0));
}
const dominant = (T, s) => {
  if (!T.caseList) return T;
  const def = T.caseDef;
  if (def.when) { const v = ctlVal(T, s, def.by); let id = def.when[0][1]; def.when.forEach(e => { if (v >= e[0] - 1e-9) id = e[1]; }); const hit = T.caseList.find(C => C.caseId === id); if (hit) return hit; }
  const w = caseWeights(T, s); let bi = 0; w.forEach((x, i) => { if (x > w[bi]) bi = i; }); return T.caseList[bi];
};
function deriveForm(T, p, mode, opt) {
  const cw = opt && opt.cw;
  if (!T.caseList || !cw) return deriveOne(T, p, mode, opt);
  const layers = [];
  T.caseList.forEach((C, i) => { if (cw[i] > 1e-4) layers.push({ T: C, w: cw[i], D: deriveOne(C, p, mode, opt) }); });
  if (layers.length === 1) return Object.assign({}, layers[0].D, { layers });
  const mixMap = kx => { const o = {}; layers.forEach(L => Object.keys(L.D[kx]).forEach(id => { o[id] = (o[id] || 0) + L.w * L.D[kx][id]; })); return o; };
  const out = { layers };
  ['sig', 'pi', 'formal', 'formalS', 'est', 'estS', 'lpIn', 'pop', 'sn'].forEach(kx => { out[kx] = mixMap(kx); });
  out.popS = layers[0].D.popS.map((_, si) => { const o = {}; layers.forEach(L => Object.keys(L.D.popS[si]).forEach(id => { o[id] = (o[id] || 0) + L.w * L.D.popS[si][id]; })); return o; });
  out.dist = layers[0].D.dist;
  out.order = k2 => (out.sig[k2] || 0) + (out.pi[k2] || 0);
  return out;
}
const hybName = n => (n >= 3.5 ? 'sp³' : (n >= 2.5 ? 'sp²' : 'sp'));
// π cloud radius from the π electrons an atom holds (the rule the v28 acetic-acid model used)
const piRadius = pop => (0.2 + 0.17 * pop) * MATH.cl(pop / 0.6);
// rotate v about the unit axis n by an angle (radians)
const rotAbout = (v, n, a) => { const { add, mul, cross, dot } = MATH; return add(add(mul(v, Math.cos(a)), mul(cross(n, v), Math.sin(a))), mul(n, dot(n, v) * (1 - Math.cos(a)))); };

// ---- how well each move into a π system lines up: |cos| between the pair and that system (checked, never used to move electrons) ----
function gatesOf(T, s) {
  const key = condKey(T, s);
  T._gates = T._gates || {};
  if (T._gates[key]) return T._gates[key];
  const G = { seg: {}, info: {} };
  T._gates[key] = G;
  T.entries.forEach(e => { G.seg[e.key] = e.path.slice(1).map(() => 1); });
  const jobs = [];
  T.entries.forEach(e => e.gated.forEach((gt, i) => { if (gt) jobs.push({ e, i, gt, t: e.path[i][0] }); }));
  jobs.sort((a, b) => a.t - b.t);
  const { sub, mul, unit, dot } = MATH;
  jobs.forEach(({ e, i, gt, t }) => {
    if (gt.si < 0) return;
    const Wd = world(T, s, t, G);
    let d;
    try {
      const A = Wd.P(gt.atom);
      d = gt.src.t === 'lp' ? Wd.dirL(gt.src.dir, gt.atom) : unit(sub(Wd.P(gt.src.a === gt.atom ? gt.src.b : gt.src.a), A));
      let N = Wd.N(gt.si);
      if (gt.axisTo && T.onStage[gt.axisTo]) {
        const ax = unit(sub(Wd.P(gt.axisTo), A));
        const d2 = sub(d, mul(ax, dot(d, ax))), n2 = sub(N, mul(ax, dot(N, ax)));
        const L1 = Math.hypot(d2.x, d2.y, d2.z), L2 = Math.hypot(n2.x, n2.y, n2.z);
        if (L1 < 1e-3 || L2 < 1e-3) { G.info[e.key + ':' + i] = { ov: 0, deg: 90, atom: gt.atom, direct: true }; return; }
        d = mul(d2, 1 / L1); N = mul(n2, 1 / L2);
      }
      const ov = Math.min(1, Math.abs(dot(d, N)));
      G.info[e.key + ':' + i] = { ov, deg: Math.round(Math.acos(ov) * 180 / Math.PI), atom: gt.atom, direct: true };
    } catch (ex) { /* positions that cannot be worked out are reported by the validator (G0) */ }
  });
  return G;
}

// ---- the model at one moment: positions, derived electrons, the direction of every π system ----
function world(T, s, t, gatesIn) {
  const { V, add, sub, mul, lerp, unit, UP, ang, rotY, sp3, cross, dot } = MATH;
  const p = t === undefined ? ((s && s.p) || 0) : t;
  const gates = gatesIn || gatesOf(T, s);
  const view = viewOf(T, s);
  const opt = { gates, view, cw: cwOf(T, s, view) };
  const memo = {}, nMemo = {}, others = {};
  let D = null;
  const getD = () => D || (D = deriveForm(T, p, 'hyb', opt));
  const at = tt => (Math.abs(tt - p) < 1e-9 ? self : (others[tt] || (others[tt] = world(T, s, tt, gates))));
  const Wv = v => V(v[0] * BLEN, (v[2] || 0) * BLEN, -v[1] * BLEN);
  const drive = by => (by.slice(0, 3) === 'sn:' ? getD().sn[by.slice(3)] : ctlVal(T, s, by));
  const linear = (tr, x, get) => { const sg = seg(tr, x); return get(tr[sg[0]][1], tr[sg[1]][1], sg[2]); };
  // a number may be typed as a number, as a track over the reaction progress (eased), or as {by, track} (straight lines)
  const nv = (x, def) => {
    if (x === undefined || x === null) return def;
    if (typeof x === 'number') return x;
    if (isTrack(x)) return num(x, p, def);
    if (isBy(x)) return linear(x.track, drive(x.by), (a, b, u) => a + (b - a) * u);
    return def;
  };
  const resolve = (spec, depth) => {
    if (depth > 40) throw new Error('位置互相參照，繞成一圈了');
    if (Array.isArray(spec)) return Wv(spec);
    const R = id => P(id, depth + 1);
    const len = nv(spec.len, 1.09) * BLEN;
    if (spec.mid) return lerp(R(spec.mid[0]), R(spec.mid[1]), nv(spec.f, 0.5));
    if (spec.from === undefined) throw new Error('看不懂的位置 ' + JSON.stringify(spec));
    const A = R(spec.from);
    if (spec.zm !== undefined) {
      // z-matrix: bond angle with the first atom, dihedral with the second
      const B = R(spec.zm[0]), C = R(spec.zm[2]), th = nv(spec.zm[1], 109.5) * Math.PI / 180, ph = nv(spec.zm[3], 180) * Math.PI / 180;
      const bc = unit(sub(A, B));
      let n0 = cross(sub(B, C), bc);
      if (Math.hypot(n0.x, n0.y, n0.z) < 1e-6) n0 = cross(Math.abs(bc.y) < 0.9 ? UP : V(1, 0, 0), bc);
      const n = unit(n0), m = cross(n, bc);
      return add(A, add(mul(bc, -len * Math.cos(th)), add(mul(m, len * Math.sin(th) * Math.cos(ph)), mul(n, len * Math.sin(th) * Math.sin(ph)))));
    }
    if (spec.angle !== undefined) return add(A, ang(nv(spec.angle, 0), len));
    if (spec.tet !== undefined) return add(A, mul(sp3(unit(sub(R(spec.tet), A)), nv(spec.phi, 0)), len));
    if (spec.tri !== undefined) return add(A, mul(rotY(unit(sub(R(spec.tri), A)), (spec.side === -1 ? -120 : 120) * Math.PI / 180), len));
    if (spec.dir !== undefined) return add(A, mul(unit(Wv(spec.dir)), len));
    if (spec.toward !== undefined) return add(A, mul(unit(sub(R(spec.toward), A)), len));
    throw new Error('看不懂的位置 ' + JSON.stringify(spec));
  };
  const P = (id, depth) => {
    if (memo[id]) return memo[id];
    const a = T.atoms[T.ids[id]];
    if (!a) throw new Error('沒有這個原子：' + id);
    const v = a.pos, dp = depth || 0;
    let r;
    if (isBy(v)) r = linear(v.track, drive(v.by), (x, y, u) => (x === y ? resolve(x, dp) : lerp(resolve(x, dp), resolve(y, dp), u)));
    else if (isTrack(v)) { const sg = seg(v, p); r = sg[0] === sg[1] ? resolve(v[sg[0]][1], dp) : lerp(resolve(v[sg[0]][1], dp), resolve(v[sg[1]][1], dp), ez(sg[2])); }
    else r = resolve(v, dp);
    memo[id] = r;
    return r;
  };
  const on = T.onStage;
  const sigNb = id => { const out = [], d = getD(); Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if ((pr.a === id || pr.b === id) && (d.sig[k2] || 0) > 0.5) { const o = pr.a === id ? pr.b : pr.a; if (on[o]) out.push(o); } }); return out; };
  // the plane an atom's σ bonds lie in (null when it has fewer than two, or they are in one line)
  const normalAt = id => {
    if (!on[id]) return null;
    const A = P(id), nb = sigNb(id).map(x => unit(sub(P(x), A)));
    let n = V(0, 0, 0), ref = null;
    for (let i = 0; i < nb.length; i += 1) for (let j = i + 1; j < nb.length; j += 1) {
      const c = cross(nb[i], nb[j]), L = Math.hypot(c.x, c.y, c.z);
      if (L < 0.2) continue;
      let cu = mul(c, 1 / L);
      if (!ref) ref = cu; else if (dot(cu, ref) < 0) cu = mul(cu, -1);
      n = add(n, cu);
    }
    return ref ? unit(n) : null;
  };
  const axisOf = si => { const ids = T.pi[si].atoms.filter(id => on[id]); if (ids.length < 2) return null; const d = sub(P(ids[ids.length - 1]), P(ids[0])), L = Math.hypot(d.x, d.y, d.z); return L < 1e-6 ? null : mul(d, 1 / L); };
  const settle = n => (n.y < -1e-6 || (Math.abs(n.y) <= 1e-6 && (n.x < -1e-6 || (Math.abs(n.x) <= 1e-6 && n.z < 0))) ? mul(n, -1) : n);
  const partnerOf = si => T.pi.findIndex((o, j) => j < si && o.atoms.filter(a => T.pi[si].atoms.includes(a)).length >= 2);
  // the direction from this moment's own skeleton, or null
  // atoms that are flat (sp²) right now decide; an atom that is still part-way to flat only counts when nothing else does
  const ownN = si => {
    const d = getD();
    const from = lim => {
      let n = V(0, 0, 0), ref = null;
      T.pi[si].atoms.forEach(id => {
        if (!on[id] || d.sn[id] > lim) return;
        let c = normalAt(id);
        if (!c) return;
        if (!ref) ref = c; else if (dot(c, ref) < 0) c = mul(c, -1);
        n = add(n, c);
      });
      return ref ? unit(n) : null;
    };
    return from(3.05) || from(3.5);
  };
  const N = si => {
    if (nMemo[si]) return nMemo[si];
    let n = null;
    const pj = partnerOf(si), ax = axisOf(si);
    if (pj >= 0 && ax) { const c = cross(ax, N(pj)); if (Math.hypot(c.x, c.y, c.z) > 1e-3) n = unit(c); }
    if (!n) n = ownN(si);
    if (!n) {
      // nothing to go by right now (for example CO₂ once it has left): keep the direction it had at the nearest time
      const ts = T.times.filter(tt => Math.abs(tt - p) > 1e-9).sort((a, b) => Math.abs(a - p) - Math.abs(b - p));
      for (let i = 0; i < ts.length && !n; i += 1) { const o = at(ts[i]).ownN(si); if (o) n = o; }
      if (n && ax && Math.abs(dot(n, ax)) > 0.5) { const c = sub(n, mul(ax, dot(n, ax))); n = Math.hypot(c.x, c.y, c.z) > 1e-3 ? unit(c) : null; }
    }
    if (!n) { let b = UP; if (ax) { let c = sub(b, mul(ax, dot(b, ax))); if (Math.hypot(c.x, c.y, c.z) < 0.2) { b = V(1, 0, 0); c = sub(b, mul(ax, dot(b, ax))); } b = unit(c); } n = b; }
    nMemo[si] = settle(n);
    return nMemo[si];
  };
  const sysOfAtom = id => T.pi.findIndex(sy => sy.atoms.includes(id));
  const atomN = id => { const si = sysOfAtom(id); return si >= 0 ? N(si) : null; };
  // the direction of a lone pair
  const dirL = (spec, id) => {
    const A = P(id);
    if (spec === 'up') return atomN(id) || UP;
    if (spec === 'down') return mul(atomN(id) || UP, -1);
    if (Array.isArray(spec)) return unit(Wv(spec));
    if (spec && spec.angle !== undefined) return ang(spec.angle, 1);
    if (spec && spec.toward !== undefined) { const Wt = at(spec.at === undefined ? p : spec.at); return unit(sub(Wt.P(spec.toward), Wt.P(id))); }
    if (spec && spec.tet !== undefined) return sp3(unit(sub(P(spec.tet), A)), spec.phi || 0);
    if (spec && spec.along !== undefined) return unit(sub(P(spec.along[1]), P(spec.along[0])));
    if (spec && spec.tri !== undefined) {
      const n = atomN(id) || UP, b = unit(sub(P(spec.tri), A));
      const c1 = unit(rotAbout(b, n, 120 * Math.PI / 180)), c2 = unit(rotAbout(b, n, -120 * Math.PI / 180));
      // "nearer"/"farther": pick the one of the two that points more (or less) along the direction from one atom to another
      const ref = spec.nearer || spec.farther;
      if (ref) { const r = unit(sub(P(ref[1]), P(ref[0]))), first = dot(c1, r) >= dot(c2, r); return (spec.nearer ? first : !first) ? c1 : c2; }
      return spec.side === -1 ? c2 : c1;
    }
    const nb = sigNb(id);
    if (!nb.length) return UP;
    let sv = V(0, 0, 0);
    nb.forEach(x => { sv = add(sv, unit(sub(P(x), A))); });
    const L = Math.hypot(sv.x, sv.z);
    return L < 1e-3 ? UP : V(-sv.x / L, 0, -sv.z / L);
  };
  // a value that may follow a condition control or an atom's hybridisation; text values switch, numbers glide
  const tv = v => {
    if (!isBy(v)) return v;
    const x = drive(v.by), tr = v.track;
    if (typeof tr[0][1] === 'number') return linear(tr, x, (a, b, u) => a + (b - a) * u);
    let out = tr[0][1];
    tr.forEach(e => { if (x >= e[0] - 1e-9) out = e[1]; });
    return out;
  };
  const self = { p, P, N, ownN, atomN, dirL, normalAt, sigNb, axisOf, partnerOf, gates, view, opt, nv, tv, get D() { return getD(); } };
  return self;
}
// arrows shown while the "resonance drawings" control is on: from the drawing you are at to the next one
function viewArrows(T, view, p) {
  if (!view) return [];
  const fr = view.fr, op = 1 - MATH.cl(Math.min(fr, 1 - fr) * 4);
  if (op < 0.03) return [];
  const from = fr < 0.5 ? view.a : view.b, to = fr < 0.5 ? view.b : view.a, out = [];
  T.entries.forEach(e => {
    const r = T.restAt(e, p);
    if (!r || !r.forms || T.formGroup[Object.keys(r.forms)[0]] !== view.group) return;
    const X = r.forms[from], Y = r.forms[to];
    if (!X || !Y || placeKey(X) === placeKey(Y)) return;
    out.push(Object.assign({ key: e.key + 'v', op, in2D: true }, T.ends(X, Y)));
  });
  return out;
}

function buildForm(T, k, s) {
  const p = s.p || 0;
  const { add, mul, lerp, unit, UP, cl, cross, V, sub, dot } = MATH;
  const Wd = world(T, s);
  const P = Wd.P, D = Wd.D, view = Wd.view;
  // a tab with cases is drawn as one case, or as the mixture of cases the form asks for
  const layers = D.layers || [{ T, w: 1, D }];
  // arrows, notes and words are never half-shown: they come from one case (the one the form's "when" names, else the heavier one)
  const domT = dominant(T, s), dom = layers.find(L => L.T === domT) || { T: domT, w: 0, D: layers[0].D };
  const shared = {};
  layers[0].T.entries.forEach(e => { const js = JSON.stringify(e.path); shared[e.key] = layers.every(L => L.T.entries.some(x => x.key === e.key && JSON.stringify(x.path) === js)); });
  const dotAcc = {};
  const on = T.onStage;
  const drawable = pl => atomsOfPlace(pl).every(id => on[id]);
  const Nof = pl => (pl.si >= 0 ? Wd.N(pl.si) : UP);
  const dir = pl => Wd.dirL(pl.dir, pl.a);
  const site = pl => (pl.t === 'bond' ? k.siteB(P(pl.a), P(pl.b)) : pl.t === 'lp' ? k.siteL(P(pl.a), dir(pl)) : pl.t === 'pi' ? k.siteP(lerp(P(pl.a), P(pl.b), 0.5), Nof(pl)) : k.siteP(P(pl.a), Nof(pl)));
  // two dots at the weighted mean of the places the pair is spread over
  const dots = (key, list, op) => {
    const L = list.filter(x => x.w > 1e-4 && drawable(x.pl));
    const tot = L.reduce((a, x) => a + x.w, 0);
    if (tot < 0.02) return;
    [0, 1].forEach(i => {
      let Q = V(0, 0, 0), dx = 0, dy = 0;
      L.forEach(x => { const d = k.dotOf(site(x.pl), i), w = x.w / tot; Q = add(Q, mul(d.P, w)); dx += d.x * w; dy += d.y * w; });
      k.edot(key + i, Q, dx, Math.min(1, tot) * op, dy);
    });
  };
  const cloud = (key, pl, color, op) => {
    if (op < 0.02 || !drawable(pl)) return;
    if (pl.t === 'bond') k.sigma(key, P(pl.a), P(pl.b), op, color, false);
    else if (pl.t === 'lp') k.lp(key, P(pl.a), dir(pl), color, op, false);
  };
  const rest = pl => (pl.t === 'lp' ? k.SAL : k.GRY);
  const onlyOne = L => (L.length === 1 ? L[0].pl : null);
  const allUpright = (L, a) => L.every(x => (x.pl.t === 'p' && x.pl.a === a) || (x.pl.t === 'pi' && (x.pl.a === a || x.pl.b === a)));
  // the side of a π direction a lobe is already leaning to
  const lean = (N, d) => (dot(N, d) < 0 ? mul(N, -1) : N);
  const occupied = {};
  // ---- electron pairs ----
  layers.forEach((LY, li) => LY.T.entries.forEach((e, ei) => {
    if (shared[e.key] && li > 0) return;
    const wl = shared[e.key] ? 1 : LY.w;
    const ds0 = LY.D.dist[ei], key = e.key + (shared[e.key] ? '' : '#' + li), flow = e.turnOnly ? k.SAL : k.ORG;
    const seen = L => L.map(x => (x.pl.alias ? Object.assign({}, x, { pl: x.pl.alias }) : x));
    const ds = Object.assign({}, ds0, { parts: ds0.parts.map(pt => Object.assign({}, pt, { places: seen(pt.places) })), expandAt: i => seen(ds0.expandAt(i)) });
    const acc = dotAcc[e.key] || (dotAcc[e.key] = { list: [], self: false });
    if (ds.phase === 'static') {
      const X = ds.parts[0].places;
      X.forEach((x, j) => {
        if (!drawable(x.pl)) return;
        if (x.pl.t === 'lp') k.lp(key + 'l' + j, P(x.pl.a), dir(x.pl), k.SAL, x.w * wl, X.length === 1 && wl > 0.99);
        else if (x.pl.t === 'bond') k.sigma(key + 's' + j, P(x.pl.a), P(x.pl.b), x.w * wl, k.GRY, false);
      });
      if (X.length === 1 && X[0].pl.t === 'lp' && wl > 0.99) acc.self = true;
      else X.forEach(x => acc.list.push({ pl: x.pl, w: x.w * wl }));
      return;
    }
    LY.T.eachPlace(e, pl => { if (pl.t === 'bond') occupied[pk(pl.a, pl.b)] = 1; });
    const act = ds.act;
    const late = e.path[ds.n][0] > 1 - 1e-6 ? cl((p - 0.95) / 0.05) : 0;
    // whatever is resting at a stop (before the move or after it)
    ds.parts.forEach(pt => {
      let w = pt.w;
      if (act) {
        if (pt.i === act.i + 1) return;
        if (pt.i === act.i) w = act.share * (1 - act.g);
      }
      // orange = on its way, or about to go (from the moment its arrow shows); otherwise the pair has its resting colour
      const pre = ds.phase === 'before' ? 1 - cl((p - (e.lead - 0.05)) / 0.05) : 0;
      const sv = view ? 1 : Math.max(pre, pt.i === ds.n && ds.phase === 'after' ? Math.max(late, e.settle > 0 ? cl(ds.since / e.settle) : 1) : 0);
      pt.places.forEach((x, j) => { cloud(key + 'c' + pt.i + 'f' + j, x.pl, flow, x.w * w * wl * (1 - sv)); cloud(key + 'c' + pt.i + 'r' + j, x.pl, rest(x.pl), x.w * w * wl * sv); });
    });
    // the share that is on its way from one stop to the next
    if (act && act.share * act.g > 0.01) {
      const X = ds.expandAt(act.i), Y = ds.expandAt(act.i + 1), ue = act.u, mv = act.share * act.g * wl;
      const xs = onlyOne(X), ys = onlyOne(Y);
      if (xs && ys && xs.t === 'lp' && ys.t === 'lp' && xs.a === ys.a && drawable(xs)) {
        k.lp(key + 'r', P(xs.a), unit(lerp(dir(xs), dir(ys), ue)), flow, mv, false);
      } else if (xs && xs.t === 'lp' && drawable(xs) && allUpright(Y, xs.a)) {
        const d0 = dir(xs);
        k.lp(key + 'x', P(xs.a), unit(lerp(d0, lean(Nof(Y[0].pl), d0), ue)), flow, mv * (1 - ue), false);
      } else if (ys && ys.t === 'lp' && drawable(ys) && allUpright(X, ys.a)) {
        const d1 = dir(ys);
        k.lp(key + 'y', P(ys.a), unit(lerp(lean(Nof(X[0].pl), d1), d1, ue)), flow, mv * ue, false);
      } else {
        const lt = act.i + 1 === ds.n ? late : 0;
        X.forEach((x, j) => cloud(key + 'cx' + j, x.pl, flow, mv * x.w * (1 - ue)));
        Y.forEach((x, j) => { cloud(key + 'cy' + j, x.pl, flow, mv * x.w * ue * (1 - lt)); cloud(key + 'cz' + j, x.pl, rest(x.pl), mv * x.w * ue * lt); });
      }
    }
    flat(ds).forEach(x => acc.list.push({ pl: x.pl, w: x.w * wl }));
  }));
  // the two dots of each pair, once, wherever its cases put it
  Object.keys(dotAcc).forEach(key => { if (!dotAcc[key].self) dots(key + 'e', dotAcc[key].list, 1); });
  // hydrogen bonds: a faint dashed line; no electrons, not a bond
  const hbOp = (a, b) => { const hb = T.hb.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)); return hb && on[hb.a] && on[hb.b] ? 0.45 * winOp(hb.t || [0, 1], p, 0.05, 0.05) : 0; };
  T.hb.forEach((hb, i) => {
    if (!on[hb.a] || !on[hb.b]) return;
    const o = D.order(pk(hb.a, hb.b)), w = hbOp(hb.a, hb.b);
    if (o <= 0.03 && w > 0.02) k.bond('hb' + i, P(hb.a), P(hb.b), 1, 1, true, w);
  });
  // ---- bonds: the order is whatever the electron pairs add up to ----
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2];
    if (!on[pr.a] || !on[pr.b]) return;
    const A = P(pr.a), B = P(pr.b), o = D.order(k2), key = 'b' + k2;
    const hbw = hbOp(pr.a, pr.b);
    if (o > 0.03 && o < 0.97) k.bond(key, A, B, 1, 1, true, Math.max(o, hbw));
    else if (o >= 0.97 && o < 1.03) k.bond(key, A, B, 1);
    else if (o >= 1.03) { const fr = Math.min(1, o - 1); k.bond(key, A, B, 2, fr, fr > 0.03 && fr < 0.75, 1); }
    if (pr.potential && !occupied[k2] && o > 0.5) k.sigma('bs' + k2, A, B, 1, k.GRY, true);
  });
  // ---- π systems, each along its own direction ----
  T.pi.forEach((sys, si) => {
    const ids = sys.atoms.filter(id => on[id]);
    const N = Wd.N(si);
    const popOf = id => D.popS[si][id] || 0;
    const rOf = id => { const r = (sys.size || {})[id]; return r !== undefined ? Wd.nv(r, 0) : piRadius(popOf(id)); };
    const wOf = id => cl(popOf(id) / 0.6);
    // in the resonance view the cloud is drawn the way that drawing says: one piece per π bond, one per lone pair standing upright
    const VT = view ? view.T : null;
    const restIn = (e, form) => { const r = VT.restAt(e, p); if (!r) return null; if (r.one) return r.one; const g2 = VT.formGroup[Object.keys(r.forms)[0]]; return r.forms[g2 === view.group ? form : g2.main] || null; };
    const viewed = !!view && VT.entries.some(e => { const r = VT.restAt(e, p); return !!r && !!r.forms && VT.formGroup[Object.keys(r.forms)[0]] === view.group && Object.keys(r.forms).some(nm => r.forms[nm].si === si); });
    if (viewed) {
      const one = (form, op) => {
        if (op < 0.03) return;
        const Df = deriveOne(VT, p, 'hyb', Object.assign({}, Wd.opt, { view: oneDrawing(view, form) }));
        const pop = id => Df.popS[si][id] || 0, pieces = [];
        VT.entries.forEach(e => { const pl = restIn(e, form); if (pl && upright(pl) && pl.si === si && drawable(pl)) pieces.push(pl.t === 'pi' ? [pl.a, pl.b] : [pl.a]); });
        const A0 = pieces.map(c => c.map(id => ({ P: P(id), h: 0.55, r: piRadius(pop(id)) })));
        const A1 = pieces.map(c => c.map(id => ({ P: P(id), h: 0.55, r: piRadius(pop(id)) * 0.72 })));
        const A2 = [];
        ids.forEach(id => { const q = Df.estS[id]; if (q < -0.1 && pop(id) > 0.18) A2.push([{ P: P(id), h: 0.58, r: 0.1 + 0.2 * Math.min(1, -q) }]); });
        k.piCloud('pi' + si + 'v' + form, [A0, A1, A2], k.PUR, op, N);
      };
      one(view.a, 1 - view.fr); one(view.b, view.fr);
    } else {
      let chains = [[]];
      ids.forEach(id => { if (rOf(id) > 0.05) chains[chains.length - 1].push(id); else if (chains[chains.length - 1].length) chains.push([]); });
      chains = chains.filter(c => c.length);
      // a ring: the cloud closes on itself, or the two end pieces are one piece
      if (sys.ring && chains.length) {
        const first = chains[0], last = chains[chains.length - 1], a0 = sys.atoms[0], aN = sys.atoms[sys.atoms.length - 1];
        if (chains.length === 1 && first.length === ids.length && ids.length === sys.atoms.length) first.push(first[0]);
        else if (chains.length > 1 && first[0] === a0 && last[last.length - 1] === aN) { chains[0] = last.concat(first); chains.pop(); }
      }
      const L0 = [], L1 = [], L2 = [];
      chains.forEach(c => {
        L0.push(c.map(id => ({ P: P(id), h: 0.55, r: rOf(id) })));
        L1.push(c.map(id => ({ P: P(id), h: 0.55, r: rOf(id) * 0.72 })));
      });
      ids.forEach(id => { const q = D.estS[id]; if (q < -0.1 && wOf(id) > 0.3) L2.push([{ P: P(id), h: 0.58, r: 0.1 + 0.2 * Math.min(1, -q) }]); });
      k.piCloud('pi' + si, [L0, L1, L2], k.PUR, 1, N);
    }
    Object.keys(T.pairs).forEach(k2 => {
      const pr = T.pairs[k2];
      if (!ids.includes(pr.a) || !ids.includes(pr.b) || D.order(k2) < 0.5) return;
      const w = Math.min(wOf(pr.a), wOf(pr.b));
      if (w > 0.02) k.pullQ('pq' + si + k2, P(pr.a), P(pr.b), D.estS[pr.a], D.estS[pr.b], cl(w), N);
    });
  });
  // ---- per atom: empty site, charge, δ+, hybridisation, name ----
  const dp = 0.004;
  const Dm = deriveForm(T, Math.max(0, p - dp), 'hyb', Wd.opt), Dp = deriveForm(T, Math.min(1, p + dp), 'hyb', Wd.opt);
  T.atoms.forEach(a => {
    if (!on[a.id] || num(a.show, p, 1) < 0.5) return;
    const id = a.id, Q = P(id);
    const so = Wd.nv(a.site, 0);
    if (so > 0.02) {
      // one empty site per π system the atom is in; a second system only counts once electrons have moved into it
      const mine = T.pi.filter(sy => sy.atoms.includes(id));
      if (!mine.length) k.hole('st' + id, Q, UP, 0.4, so);
      mine.forEach((sy, j) => {
        const live = j === 0 ? 1 : cl(sy.atoms.reduce((t2, x) => t2 + (D.popS[sy.idx][x] || 0), 0));
        if (so * live > 0.02) k.hole('st' + id + (j ? '_' + j : ''), Q, Wd.N(sy.idx), 0.4, so * live);
      });
    }
    const q = D.estS[id], f = D.formalS[id];
    if (view && so <= 0.02 && a.el === 'C' && f > 0.05) { const sy = T.pi.find(x => x.atoms.includes(id)); if (sy) k.hole('stv' + id, Q, Wd.N(sy.idx), 0.4, 0.9 * Math.min(1, f)); }
    if (a.el === 'H') {
      if (Math.abs(f) < 0.05) { if (q - f >= 0.1) k.delta('d' + id, Q, 1, 16, -8, 1); }
      else k.chg('q' + id, Q, q, 0, 0);
    } else k.chg('q' + id, Q, q, 0, 0);
    if ((a.el === 'C' || a.el === 'N' || a.el === 'O') && a.hyb !== false) {
      const n = D.sn[id], lo = Math.floor(n + 1e-6), at = a.hybAt || [18, -18];
      const fr = n - lo;
      if (fr < 0.02 || fr > 0.98) { const nm = hybName(Math.round(n)); k.hyb('y' + id, Q, nm, nm, 0, at[0], at[1]); }
      else if (Dp.sn[id] >= Dm.sn[id]) k.hyb('y' + id, Q, hybName(lo), hybName(lo + 1), fr, at[0], at[1]);
      else k.hyb('y' + id, Q, hybName(lo + 1), hybName(lo), 1 - fr, at[0], at[1]);
    }
    const vn = view && view.ctl.atomNames && view.ctl.atomNames[view.near] ? view.ctl.atomNames[view.near][id] : undefined;
    if (a.name !== undefined || vn !== undefined) {
      const o = a.name === undefined ? {} : (typeof a.name === 'string' || isTrack(a.name) ? { text: a.name } : a.name);
      const tx = vn !== undefined ? vn : step(o.text, p, '');
      if (tx && (vn !== undefined || inWin(o.t, p))) { const at = o.at || [0, 40]; k.nameTag('n' + id, Q, tx, at[0], at[1], o.anchor || 'middle'); }
    }
    // R with a label stands for a group that is only written out (CONH₂, CoA…): no ball, just the words at the end of the bond
    if (a.el === 'R' && a.label) { const at = a.labelAt || [8, 4]; k.tag('a' + id, Q, a.label, k.quiet, at[0], at[1], a.labelAnchor || 'start'); }
    else k.atom('a' + id, Q, a.el, a.el, step(a.sub, p, '') || undefined);
  });
  dom.T.notes.forEach((nt, i) => {
    if (!inWin(nt.t, p) || !on[nt.atom] || (view && !nt.always)) return;
    const at = nt.at || [16, -14], tx = step(nt.text, p, '');
    if (tx) k.tag('nt' + i, P(nt.atom), tx, colorOf(k, nt.color, k.quiet), at[0], at[1], nt.anchor || 'start', nt.point ? P(nt.point) : undefined);
  });
  // ---- curly arrows, one per move ----
  const anchor = (pl, other) => {
    if (pl.t === 'bond') return lerp(P(pl.a), P(pl.b), 0.5);
    if (pl.t === 'pi') return add(lerp(P(pl.a), P(pl.b), 0.5), mul(Nof(pl), 0.55));
    if (pl.t === 'p') return add(P(pl.a), mul(Nof(pl), 0.65));
    if (pl.t === 'lp') return add(P(pl.a), mul(dir(pl), 0.6));
    return other ? lerp(P(pl.a), other, 0.25) : P(pl.a);
  };
  const drawArrow = (ar, op, color, dashed) => {
    if (ar.from.alias) ar = Object.assign({}, ar, { from: ar.from.alias });
    if (op < 0.02 || !drawable(ar.from) || !on[ar.to.a] || (ar.to.b && !on[ar.to.b])) return;
    let A = anchor(ar.from), B = anchor(ar.to);
    if (ar.to.t === 'atom') B = anchor(ar.to, A);
    const nUp = (upright(ar.from) ? 1 : 0) + (upright(ar.to) ? 1 : 0);
    let Nv;
    if (nUp) Nv = upright(ar.from) ? Nof(ar.from) : Nof(ar.to);
    else { const d = sub(B, A), dl = Math.hypot(d.x, d.y, d.z) || 1; let c = cross(d, UP); if (Math.hypot(c.x, c.y, c.z) < 0.2 * dl) c = cross(d, V(1, 0, 0)); const L = Math.hypot(c.x, c.y, c.z); Nv = L < 1e-6 ? UP : mul(c, (ar.side === -1 ? -1 : 1) / L); }
    const bend = ar.bend === undefined ? (nUp === 2 ? 1.25 : (nUp === 1 ? 1.05 : 0.55)) : ar.bend;
    k.curve('ar' + ar.key, A, B, add(lerp(A, B, 0.5), mul(Nv, bend)), color, op, dashed);
  };
  // orange: every real move. red dashed: the list of moves that cannot happen. Two separate lists.
  if (!view) {
    dom.T.arrowList.forEach(ar => drawArrow(ar, winOp(ar.t, p, ar.rise, ar.fall), k.ORG, false));
    dom.T.blockedList.forEach(ar => drawArrow(ar, winOp(ar.t, p, ar.rise, ar.fall), k.RED, true));
  }
  viewArrows(dom.T, view, p).forEach(ar => drawArrow(ar, ar.op, k.ORG, false));
  let sy = pick(dom.T.say, p);
  if (view) {
    const sv = view.ctl.say || {}, mid = view.fr > 0.08 && view.fr < 0.92;
    const tx = mid ? (sv.between || '從一張畫法換到下一張：只有 π 電子換位置，原子都沒有動。') : (sv[view.near] || ('共振畫法 ' + (view.idx + 1) + '（' + view.tags[view.near] + '）：原子都不動，只有 π 電子換位置。'));
    sy = [0, tx];
  }
  return { say: sy ? sy[1] : '', sayColor: sy && sy[2] ? colorOf(k, sy[2], k.ink) : null, count: step(dom.T.count, p, ''), derived: D };
}

// what an atom is called in the 2D drawing: hydrogens that never react are folded into the atom they sit on
function label2D(T, a) {
  if (a.label2D !== undefined) return { text: a.label2D, anchor: a.anchor2D };
  if (a.el === 'H' || a.el === 'R') return { text: a.el };
  let nH = 0, heavy = 0, sx = 0;
  T.sb.forEach(b => {
    if (b.a !== a.id && b.b !== a.id) return;
    const o = T.atoms[T.ids[b.a === a.id ? b.b : b.a]];
    if (o.el === 'H' && o.xy === undefined) nH += 1;
  });
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2];
    if (pr.a !== a.id && pr.b !== a.id) return;
    const o = T.atoms[T.ids[pr.a === a.id ? pr.b : pr.a]];
    if (o.xy === undefined) return;
    const xa = isTrack(a.xy) ? a.xy[0][1] : a.xy, xo = isTrack(o.xy) ? o.xy[0][1] : o.xy;
    sx += xo[0] - xa[0];
    if (o.el !== 'H') heavy += 1;
  });
  const hs = nH ? 'H' + SUBS[nH] : '';
  if (a.el === 'C' && !nH) return { text: heavy >= 2 ? '' : 'C' };
  if (nH && heavy <= 1 && sx > 0.3) return { text: hs + a.el, anchor: 'end' };
  return { text: a.el + hs };
}

function twoDForm(T, k, s, box, stage) {
  const p = s.p || 0, cfg = T.twoD, G = gatesOf(T, s), view = viewOf(T, s), asHybrid = !view && cfg.draw === '混成', D = deriveForm(T, p, asHybrid ? 'hyb' : 'main', { gates: G, view });
  const [x0, y0, w, bh] = box;
  const atoms2 = T.atoms.filter(a => a.xy !== undefined && num(a.show, p, 1) >= 0.5);
  const idx = {};
  atoms2.forEach((a, i) => { idx[a.id] = i; });
  const xyAt = (a, tt) => { const v = a.xy; if (!isTrack(v)) return v; const [i, j, u] = seg(v, tt); return [v[i][1][0] + (v[j][1][0] - v[i][1][0]) * ez(u), v[i][1][1] + (v[j][1][1] - v[i][1][1]) * ez(u)]; };
  if (!T._fit2d) {
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    [0, 0.25, 0.5, 0.75, 1].forEach(tt => atoms2.forEach(a => { const q = xyAt(a, tt); bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); }));
    by0 -= 0.6;
    const iw = w - 60, ih = bh - 74;
    const sc = Math.min(cfg.scale || 34, iw / Math.max(0.5, bx1 - bx0), ih / Math.max(0.5, by1 - by0));
    T._fit2d = { sc, ox: x0 + w / 2 - sc * (bx0 + bx1) / 2, oy: y0 + 32 + (bh - 56) / 2 + sc * (by0 + by1) / 2, base: by0 };
  }
  const fit = T._fit2d, sc = fit.sc, ox = fit.ox, oy = fit.oy;
  const pt = q => ({ x: q[0], y: -q[1] });
  const pts = atoms2.map(a => pt(xyAt(a, p)));
  const at2 = id => pts[idx[id]];
  const has = id => id in idx;
  const bonds = [];
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2];
    if (!has(pr.a) || !has(pr.b)) return;
    const o = D.order(k2);
    if (o <= 0.03) return;
    const sd = (cfg.sides || {})[pr.a + '-' + pr.b] || (cfg.sides || {})[pr.b + '-' + pr.a];
    let cen = sd ? pt(sd) : null;
    if (!cen) { const A = at2(pr.a), B = at2(pr.b); cen = { x: (A.x + B.x) / 2 + Math.abs(B.y - A.y) + 0.01, y: (A.y + B.y) / 2 + Math.abs(B.x - A.x) }; }
    if (o < 0.97) bonds.push([idx[pr.a], idx[pr.b], 0, cen, o, true]);
    else bonds.push([idx[pr.a], idx[pr.b], Math.min(1, Math.max(0, o - 1)), cen]);
  });
  const labs = [];
  atoms2.forEach((a, i) => { const lb = label2D(T, a); if (lb.text) labs.push([i, lb.text, a.el === 'O' ? k.RED : undefined, lb.anchor]); });
  const marks = [], fracs = [];
  const mk = (id, kind, def) => ((cfg.marks || {})[id] || {})[kind] || def;
  atoms2.forEach(a => {
    const f = D.formal[a.id];
    if (Math.abs(f) <= 0.05) return;
    const at = mk(a.id, 'charge', [10, -8]), whole = Math.abs(Math.abs(f) - Math.round(Math.abs(f))) < 0.05;
    if (!asHybrid || whole) { marks.push([idx[a.id], Math.sign(f), MATH.cl(Math.abs(f)), at[0], at[1]]); return; }
    // a charge shared between atoms is written as a number: −½, −0.7 …
    const av = Math.abs(f), tx = (f < 0 ? '−' : '+') + (Math.abs(av - 0.5) < 0.03 ? '½' : av.toFixed(1));
    fracs.push(h('text', { key: 'fq' + a.id, x: T._fit2d.ox + T._fit2d.sc * pts[idx[a.id]].x + at[0] * 1.3, y: T._fit2d.oy + T._fit2d.sc * pts[idx[a.id]].y + at[1] + 3, textAnchor: 'middle', fontSize: 11, fontWeight: 700, fill: k.RED }, tx));
  });
  // lone-pair dots: only a pair that is about to move, or one sitting on carbon
  T.entries.forEach((e, ei) => {
    if (!e.moving) return;
    const ds = D.dist[ei];
    const show = (x, wgt, leaving) => { const pl = x.pl; if (pl.t !== 'lp' || !has(pl.a) || wgt * x.w < 0.05) return; if (!leaving && T.atoms[T.ids[pl.a]].el !== 'C') return; const at = mk(pl.a, 'lp', [0, 12]); marks.push([idx[pl.a], 0, wgt * x.w, at[0], at[1]]); };
    ds.parts.forEach(pt => pt.places.forEach(x => show(x, pt.w, pt.i < ds.n)));
  });
  const anchor2 = (pl, other) => {
    if (pl.t === 'bond' || pl.t === 'pi') return k.mid2(at2(pl.a), at2(pl.b), 0.5);
    if (pl.t === 'lp') { const at = mk(pl.a, 'lp', [0, 12]), A = at2(pl.a); return { x: A.x + at[0] / sc, y: A.y + at[1] / sc }; }
    return pl.t === 'atom' && other ? idx[pl.a] : at2(pl.a);
  };
  const arrs = [];
  const list2 = view ? viewArrows(T, view, p) : T.arrowList.map(ar => Object.assign({}, ar, { op: winOp(ar.t, p, ar.rise, ar.fall), blocked: false }))
    .concat(T.blockedList.map(ar => Object.assign({}, ar, { op: winOp(ar.t, p, ar.rise, ar.fall), blocked: true })));
  list2.forEach(ar => {
    if (!ar.in2D) return;
    const op = ar.op;
    if (op < 0.03 || !atomsOfPlace(ar.from).every(has) || !has(ar.to.a) || (ar.to.b && !has(ar.to.b))) return;
    const A0 = anchor2(ar.from), B0 = ar.to.t === 'atom' || ar.to.t === 'p' ? idx[ar.to.a] : anchor2(ar.to);
    const A = typeof A0 === 'number' ? pts[A0] : A0, B = typeof B0 === 'number' ? pts[B0] : B0;
    const m = k.mid2(A, B, 0.5);
    let c;
    if (ar.via2) c = pt(ar.via2);
    else { const dx = B.x - A.x, dy = B.y - A.y, L = Math.max(1e-6, Math.hypot(dx, dy)), bd = Math.max(0.45, 0.6 * Math.min(1, L)); c = { x: m.x + dy / L * bd, y: m.y - dx / L * bd }; }
    arrs.push([A0, B0, c, op, ar.blocked ? k.RED : undefined, !!ar.blocked]);
  });
  const kids = [k.sk('s2d', ox, oy, sc, pts, bonds, labs, marks, arrs)].concat(fracs);
  // molecule names on one baseline under the drawing
  (T.mols || []).forEach((m, i) => {
    const mine = atoms2.filter(a => a.mol === m.id && a.el !== 'H');
    const tx = step(m.name, p, '');
    if (!mine.length || !tx) return;
    const cx = m.nameX !== undefined ? m.nameX : mine.reduce((a, b) => a + xyAt(b, 0)[0], 0) / mine.length;
    kids.push(h('text', { key: 'mn' + i, x: ox + sc * cx, y: oy - sc * fit.base + 4, textAnchor: 'middle', fontSize: 11.5, fontWeight: 600, fill: k.quiet }, tx));
  });
  const ia = view ? view.cand.forms.indexOf(view.a) : 0;
  const stageTx = view ? (view.fr > 0.02 && view.fr < 0.98 ? '畫法 ' + (ia + 1) + ' → ' + (ia + 2) : '畫法 ' + (view.idx + 1)) : stage;
  if (stageTx) kids.push(h('text', { x: x0 + w - 10, y: y0 + 18, textAnchor: 'end', fontSize: 13, fontWeight: 700, fill: k.ink }, stageTx));
  if (T.equation) kids.push(h('text', { x: x0 + w / 2, y: y0 + bh - 10, textAnchor: 'middle', fontSize: 11.5, fill: k.quiet }, T.equation));
  return k.winBox('w2d', x0, y0, w, bh, view ? '2D 結構式：目前這一張共振畫法' : (cfg.title || (T.lang === 'en' ? '2D structure: the whole reaction (in step with 3D)' : '2D 結構式：完整的反應（和 3D 同步）')), h('g', null, kids));
}

// the resonance view: every drawing of the group side by side in 2D, with a frame around the one you are at
function resStrip(T0, k, s, y0) {
  const view = viewOf(T0, s);
  if (!view) return null;
  const T = view.T, p = s.p || 0, g = view.group, F = view.cand.forms, n = F.length, cfg = T.twoD || {};
  // only what is bonded, right now, to the atoms this group's electron pairs sit on
  const G = gatesOf(T, s), Dh = deriveOne(T, p, 'hyb', { gates: G, view });
  const drawn = id => { const a = T.atoms[T.ids[id]]; return a.xy !== undefined && num(a.show, p, 1) >= 0.5; };
  const inCell = {}, todo = [];
  T.entries.forEach(e => { const r = T.restAt(e, p); if (!r || !r.forms || T.formGroup[Object.keys(r.forms)[0]] !== g) return; Object.keys(r.forms).forEach(nm => atomsOfPlace(r.forms[nm]).forEach(id => { if (!inCell[id] && drawn(id)) { inCell[id] = 1; todo.push(id); } })); });
  while (todo.length) {
    const id = todo.pop();
    Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if (pr.a !== id && pr.b !== id) return; const o = pr.a === id ? pr.b : pr.a; if (!inCell[o] && drawn(o) && Dh.order(k2) > 0.5) { inCell[o] = 1; todo.push(o); } });
  }
  const atoms2 = T.atoms.filter(a => inCell[a.id]);
  if (!atoms2.length) return null;
  const idx = {};
  atoms2.forEach((a, i) => { idx[a.id] = i; });
  const xyAt = a => { const v = a.xy; if (!isTrack(v)) return v; const [i, j, u] = seg(v, p); return [v[i][1][0] + (v[j][1][0] - v[i][1][0]) * ez(u), v[i][1][1] + (v[j][1][1] - v[i][1][1]) * ez(u)]; };
  const pts = atoms2.map(a => { const q = xyAt(a); return { x: q[0], y: -q[1] }; });
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  pts.forEach(q => { bx0 = Math.min(bx0, q.x); bx1 = Math.max(bx1, q.x); by0 = Math.min(by0, q.y); by1 = Math.max(by1, q.y); });
  const gap = 34, cw = Math.min(176, (712 - gap * (n - 1)) / n);
  const sc = Math.min(cfg.stripScale || 26, (cw - 44) / Math.max(0.5, bx1 - bx0), 84 / Math.max(0.5, by1 - by0));
  const ch = Math.max(64, sc * (by1 - by0) + 34);
  const tot = n * cw + (n - 1) * gap, xs = 380 - tot / 2, yc = y0 + 34 + ch / 2;
  const has = id => id in idx, out = [];
  out.push(h('line', { key: 'ln', x1: 24, y1: y0, x2: 736, y2: y0, stroke: 'var(--ec-grid)' }));
  out.push(h('text', { key: 'tt', x: 24, y: y0 + 18, fontSize: 12, fill: k.quiet }, '平面圖的共振畫法（框起來的是目前這一張）'));
  F.forEach((form, j) => {
    const Df = deriveOne(T, p, 'main', { gates: G, view: oneDrawing(view, form) });
    const cx = xs + j * (cw + gap) + cw / 2;
    const bonds = [];
    Object.keys(T.pairs).forEach(k2 => {
      const pr = T.pairs[k2];
      if (!has(pr.a) || !has(pr.b)) return;
      const o = Df.order(k2);
      if (o <= 0.03) return;
      const sd = (cfg.sides || {})[pr.a + '-' + pr.b] || (cfg.sides || {})[pr.b + '-' + pr.a];
      let cen = sd ? { x: sd[0], y: -sd[1] } : null;
      if (!cen) { const A = pts[idx[pr.a]], B = pts[idx[pr.b]]; cen = { x: (A.x + B.x) / 2 + Math.abs(B.y - A.y) + 0.01, y: (A.y + B.y) / 2 + Math.abs(B.x - A.x) }; }
      if (o < 0.97) bonds.push([idx[pr.a], idx[pr.b], 0, cen, o, true]);
      else bonds.push([idx[pr.a], idx[pr.b], Math.min(1, Math.max(0, o - 1)), cen]);
    });
    const labs = [];
    atoms2.forEach((a, i) => { const lb = label2D(T, a); if (lb.text) labs.push([i, lb.text, a.el === 'O' ? k.RED : undefined, lb.anchor]); });
    const marks = [], mk = (id, kind, def) => ((cfg.marks || {})[id] || {})[kind] || def;
    atoms2.forEach(a => { const f = Df.formal[a.id]; if (Math.abs(f) > 0.05) { const at = mk(a.id, 'charge', [10, -8]); marks.push([idx[a.id], Math.sign(f), MATH.cl(Math.abs(f)), at[0], at[1]]); } });
    // a pair that this drawing parks on a carbon is shown as two dots
    T.entries.forEach(e => { const r = T.restAt(e, p); if (!r || !r.forms) return; const pl = r.forms[form]; if (pl && pl.t === 'p' && has(pl.a) && T.atoms[T.ids[pl.a]].el === 'C') { const at = mk(pl.a, 'lp', [0, -12]); marks.push([idx[pl.a], 0, 1, at[0], at[1]]); } });
    if (j === view.idx) out.push(h('rect', { key: 'fr' + j, x: cx - cw / 2, y: y0 + 26, width: cw, height: ch + 24, rx: 8, fill: 'none', stroke: k.PUR, strokeWidth: 1.8 }));
    out.push(k.sk('rs' + j, cx - sc * (bx0 + bx1) / 2, yc - sc * (by0 + by1) / 2, sc, pts, bonds, labs, marks, []));
    out.push(h('text', { key: 'lb' + j, x: cx, y: y0 + 34 + ch + 10, textAnchor: 'middle', fontSize: 11.5, fill: k.quiet }, (j + 1) + '・' + view.tags[form]));
    if (j < n - 1) out.push(h('text', { key: 'eq' + j, x: cx + cw / 2 + gap / 2, y: yc + 5, textAnchor: 'middle', fontSize: 17, fill: k.ink }, '↔'));
  });
  return { node: h('g', { key: 'strip' }, out), height: 34 + ch + 28 };
}

// where the extra negative charge ends up in each tab, read off the finished state of that tab
function compareNode(tabs, cmp, k, s, y0) {
  const rows = tabs.map(T => {
    const D = deriveForm(T, 1, 'hyb', { gates: gatesOf(T, {}) });
    const segs = T.atoms.filter(a => T.onStage[a.id] && -D.formalS[a.id] > 0.05 && a.el !== 'H').map(a => ({ lab: label2D(T, Object.assign({}, a, { xy: a.xy === undefined ? [0, 0] : a.xy })).text.replace(/^H([₂₃]?)C$/, 'CH$1') || a.el, v: -D.formalS[a.id], ox: a.el === 'O' }));
    segs.sort((a, b) => b.v - a.v);
    const tot = segs.reduce((a, b) => a + b.v, 0) || 1;
    return { segs, tot };
  });
  const BX = 150, BW = 300, out = [];
  out.push(h('line', { x1: 24, y1: y0, x2: 736, y2: y0, stroke: 'var(--ec-grid)' }));
  out.push(h('text', { x: 24, y: y0 + 20, fontSize: 12, fill: k.quiet }, cmp.title || ''));
  rows.forEach((r, i) => {
    const y = y0 + 47 + i * 28, cur = i === (s.tab || 0);
    if (cur) out.push(h('rect', { x: 18, y: y - 14, width: 560, height: 26, rx: 6, fill: 'none', stroke: k.PUR, strokeWidth: 1.6 }));
    out.push(h('text', { x: 28, y: y + 3, fontSize: 12.5, fontWeight: cur ? 700 : 400, fill: k.ink }, (cmp.rows[i] || {}).label || ''));
    let x = 0;
    r.segs.forEach((g, j) => {
      const wd = g.v / r.tot;
      out.push(h('rect', { key: 'r' + i + j, x: BX + x * BW, y: y - 11, width: Math.max(4, wd * BW - 2), height: 18, rx: 4, fill: g.ox ? k.RED : k.GRY, fillOpacity: g.ox ? 0.22 : 0.3, stroke: g.ox ? k.RED : k.GRY, strokeWidth: 1 }));
      out.push(h('text', { key: 't' + i + j, x: BX + (x + wd / 2) * BW, y: y + 3, textAnchor: 'middle', fontSize: 11.5, fontWeight: 600, fill: k.ink }, g.lab + '　' + g.v.toFixed(1)));
      x += wd;
    });
    out.push(h('text', { x: 470, y: y + 3, fontSize: 12.5, fill: k.ink }, (cmp.rows[i] || {}).value || ''));
  });
  (cmp.notes || []).forEach((t, i) => out.push(h('text', { key: 'n' + i, x: 590, y: y0 + 64 + i * 18, fontSize: 11.5, fill: k.quiet }, t)));
  return { node: h('g', null, out), height: 34 + rows.length * 28 + 6 };
}

// ---------- form v3 validation: runs before anything is drawn ----------
function validateForm(form) {
  const issues = [];
  const add = (rule, level, where, msg) => issues.push({ rule, level, where, msg });
  if (!form || form.standard !== FORM_STD) { add('F0', 'error', 'standard', '表單要寫明 "standard": 3'); return issues; }
  // a tab with cases is checked case by case, each one only at the control values where it fully applies
  const raw = [];
  formTabs(form).forEach((R0, ti) => {
    const cs = caseTabs(R0);
    if (!cs) { raw.push({ R: R0, ti, cname: '' }); return; }
    cs.forEach((m, ci) => raw.push({ R: m, ti, cname: '情況「' + (m.caseId || ci) + '」・', ci, def: R0.cases }));
  });
  raw.forEach(({ R, ti, cname, ci, def }) => {
    const W = s2 => (form.tabs ? '分頁 ' + (ti + 1) + '・' : '') + cname + s2;
    const err = (rule, where, msg) => add(rule, 'error', W(where), msg);
    const warn = (rule, where, msg) => add(rule, 'warn', W(where), msg);
    const n0 = issues.length;
    // ---- F: one field at a time ----
    if (!R.title) err('F1', 'title', '缺少問題（標題）');
    if (!R.equation) err('F1', 'equation', '缺少反應式');
    if (!Number.isInteger(R.charge)) err('F1', 'charge', '淨電荷要是整數');
    if (!TYPES.includes(R.type)) err('F1', 'type', '反應類型只能是 ' + TYPES.join('／'));
    if (!R.footer) err('F1', 'footer', '缺少頁尾說明（要寫出估計電荷的方法）');
    (Array.isArray(R.say) ? R.say : []).forEach(sy => { if (sy[2] !== undefined && !['good', 'red'].includes(sy[2])) err('F1', 'say', '說明的顏色只能是 good、red，或不填'); });
    if (form.compare && form.tabs && (!Array.isArray(form.compare.rows) || form.compare.rows.length !== form.tabs.length)) { if (ti === 0) err('F1', 'compare.rows', '分頁比較的列數要等於分頁數'); }
    const uses2D = (R.atoms || []).some(a => a.xy !== undefined);
    const len = s2 => Array.from(String(s2)).length;
    const texts = v => (isTrack(v) ? v.map(x => x[1]) : (v === undefined ? [] : [v]));
    const tooLong = (where, v, max) => texts(v).forEach(tx => { if (len(tx) > max) warn('T3', where, '「' + tx + '」有 ' + len(tx) + ' 個字，上限 ' + max); });
    tooLong('title', R.title, 40);
    if (R.label) tooLong('label', R.label, 12);
    if (R.slider) { tooLong('slider.label', R.slider.label, 8); (R.slider.stages || []).forEach(sg => tooLong('slider.stages', sg[1], 8)); }
    (R.say || []).forEach(sy => tooLong('say', sy[1], 150));
    (R.notes || []).forEach(nt => tooLong('notes', nt.text, 20));
    if (R.energy) { tooLong('energy.left', R.energy.left, 14); tooLong('energy.right', R.energy.right, 14); if (!R.energy.left || !R.energy.right) err('F1', 'energy', '自由能小視窗要有起點和終點文字'); }
    (R.mols || []).forEach(m => { tooLong('mols.' + m.id + '.name', m.name, 10); if (!ROLES.includes(m.role)) err('F2', 'mols.' + m.id + '.role', '角色只能是 ' + ROLES.join('／')); });
    (R.atoms || []).forEach(a => { if (a.name !== undefined) tooLong('atoms.' + a.id + '.name', typeof a.name === 'object' && !Array.isArray(a.name) ? a.name.text : a.name, 10); });
    // H1: a hydrogen bond joins an H to an O or N that it is not bonded to; it carries no electrons
    (R.hbonds || []).forEach((hb, hi) => {
      const a = Array.isArray(hb) ? hb[0] : hb.a, b = Array.isArray(hb) ? hb[1] : hb.b, A = (R.atoms || []).find(x => x.id === a), B = (R.atoms || []).find(x => x.id === b);
      if (!A || !B) { err('H1', 'hbonds[' + hi + ']', '找不到原子 ' + (!A ? a : b)); return; }
      const els = [A.el, B.el].sort().join('');
      if (els !== 'HO' && els !== 'HN') err('H1', 'hbonds[' + hi + ']', '氫鍵要一端是 H、另一端是 O 或 N；填的是 ' + A.el + ' 和 ' + B.el);
      if ((R.bonds || []).some(x => { const p0 = Array.isArray(x) ? x : [x.a, x.b]; return (p0[0] === a && p0[1] === b) || (p0[0] === b && p0[1] === a); })) err('H1', 'hbonds[' + hi + ']', a + '–' + b + ' 已經是不變的鍵，不能又是氫鍵');
    });
    (R.atoms || []).forEach(a => { if (a.label !== undefined && a.el !== 'R') err('F3', 'atoms.' + a.id + '.label', '只有 R（代表一整個基團）可以寫 label'); });
    if (R.twoD && R.twoD.draw !== undefined && R.twoD.draw !== '混成') err('F1', 'twoD.draw', '只能填「混成」，或不填（畫主要的那張畫法）');
    // ---- K: controls. None at all is allowed (a model that does not move). ----
    const ctlList = R.controls ? R.controls : (R.slider ? [Object.assign({ id: 'p', kind: '反應' }, R.slider)] : []);
    const ctlIds = {};
    let primaries = 0;
    (Array.isArray(ctlList) ? ctlList : []).forEach((c, ci) => {
      const cid = c.id || ('c' + ci), cw = R.controls ? 'controls[' + cid + ']' : 'slider';
      if (!CONTROL_KINDS.includes(c.kind)) { err('K1', cw + '.kind', '控制項的種類只能是 ' + CONTROL_KINDS.join('／')); return; }
      if (ctlIds[cid]) err('K1', cw, '控制項代號重複');
      ctlIds[cid] = c;
      if (R.controls) tooLong(cw + '.label', c.label, 8);
      if (c.kind === '反應') {
        primaries += 1;
        if (!Array.isArray(c.stages) || c.stages.length < 2) err('F1', cw + '.stages', '階段至少 2 個');
        else { if (c.stages[0][0] !== 0) err('F1', cw + '.stages', '第一個階段的 t 要是 0'); if (R.controls) c.stages.forEach(sg => tooLong(cw + '.stages', sg[1], 8)); }
      }
      if (c.kind === '步驟') { primaries += 1; if (!Array.isArray(c.steps) || c.steps.length < 2) err('K1', cw + '.steps', '步驟至少 2 個'); }
      if (c.kind === '條件') {
        if (!(typeof c.min === 'number' && typeof c.max === 'number' && c.max > c.min)) err('K1', cw, '條件滑桿要有 min 和 max，而且 max 比 min 大');
        else if (c.start !== undefined && (c.start < c.min || c.start > c.max)) err('K1', cw + '.start', '起始值要在 min 和 max 之間');
      }
      if (c.kind === '共振畫法') {
        const gl = R.resonance || [];
        const ok = typeof c.group === 'number' ? !!gl[c.group] : (c.group === undefined ? gl.length >= 1 : gl.some(g => g.id === c.group));
        if (!ok) err('K3', cw + '.group', '找不到這組共振');
      }
    });
    if (primaries > 1) err('K1', 'controls', '「反應」和「步驟」加起來最多一個');
    const movesSomething = (R.electrons || []).some(e => Array.isArray(e.path) && e.path.length > 1) || (R.atoms || []).some(a => isTrack(a.pos));
    if (movesSomething && primaries === 0) err('K1', 'controls', '有東西會隨進度變，就要有一個「反應」或「步驟」控制項');
    // K2: only positions may follow a condition control or an atom's hybridisation
    const byOk = by => (by.slice(0, 3) === 'sn:' ? (R.atoms || []).some(a => a.id === by.slice(3)) : (ctlIds[by] && ctlIds[by].kind === '條件'));
    const scanBy = (v, where) => {
      if (!v || typeof v !== 'object') return;
      if (isBy(v)) { if (!byOk(v.by)) err('K2', where, 'by 只能寫條件滑桿的代號，或 sn:原子代號；填的是 ' + v.by); v.track.forEach(st => scanBy(st[1], where)); return; }
      if (Array.isArray(v)) { v.forEach(x => scanBy(x, where)); return; }
      Object.keys(v).forEach(kx => scanBy(v[kx], where));
    };
    (R.atoms || []).forEach(a => scanBy(a.pos, 'atoms.' + a.id + '.pos'));
    // empty sites and π cloud sizes may follow an atom's hybridisation (so they stay in step with the electrons), nothing else
    const snOnly = (v, where) => { if (isBy(v) && v.by.slice(0, 3) !== 'sn:') err('K2', where, '這一格只能跟著混成（sn:原子代號），不能跟著條件滑桿'); else if (isBy(v) && !byOk(v.by)) err('K2', where, '找不到 ' + v.by); };
    (R.atoms || []).forEach(a => snOnly(a.site, 'atoms.' + a.id + '.site'));
    (R.pi || []).forEach((sy, i) => Object.keys(sy.size || {}).forEach(id => snOnly(sy.size[id], 'pi[' + i + '].size.' + id)));
    scanBy(R.energy, 'energy');
    if (JSON.stringify([R.electrons || [], R.resonance || [], R.say || []]).indexOf('"by"') >= 0) err('K2', 'electrons／resonance／say', '條件滑桿只能動原子的位置；電子對、共振份量、說明不能寫 by');
    if (!Array.isArray(R.say) || !R.say.length) err('F1', 'say', '缺少說明');
    const ids = {}, molIds = {};
    (R.mols || []).forEach(m => { if (molIds[m.id]) err('F2', 'mols.' + m.id, '分子代號重複'); molIds[m.id] = m; });
    (R.atoms || []).forEach(a => {
      if (!a.id || !/^[A-Za-z0-9]+$/.test(a.id)) { err('F2', 'atoms', '原子代號只能用英文字母和數字：' + JSON.stringify(a.id)); return; }
      if (ids[a.id]) err('F2', 'atoms.' + a.id, '原子代號重複');
      ids[a.id] = a;
      if (!ELEMS.includes(a.el)) err('F3', 'atoms.' + a.id + '.el', '元素只能是 ' + ELEMS.join('、') + '，填的是 ' + a.el);
      if (!a.mol || !molIds[a.mol]) err('F2', 'atoms.' + a.id + '.mol', '所屬分子不存在：' + a.mol);
      if (a.pos === undefined && a.xy === undefined) err('F3', 'atoms.' + a.id, '原子要有 3D 位置或 2D 位置，至少一個');
      if (uses2D && a.el !== 'H' && a.xy === undefined) err('F3', 'atoms.' + a.id + '.xy', '不是 H 的原子都要有 2D 位置');
      if (a.sub !== undefined && !['α', 'β', 'γ'].includes(a.sub)) err('F3', 'atoms.' + a.id + '.sub', '下標只能是 α、β、γ');
      if (a.site !== undefined && !['C', 'N', 'S'].includes(a.el)) err('F3', 'atoms.' + a.id + '.site', '空位只能填在 C、N、S');
    });
    const need = (id, where) => { if (!ids[id]) { err('F2', where, '引用了不存在的原子：' + id); return false; } return true; };
    const sbKeys = {};
    (R.bonds || []).forEach((b, i) => {
      const a = Array.isArray(b) ? b[0] : b.a, c = Array.isArray(b) ? b[1] : b.b;
      if (!need(a, 'bonds[' + i + ']') || !need(c, 'bonds[' + i + ']')) return;
      if (a === c) err('F4', 'bonds[' + i + ']', '鍵的兩端不能是同一個原子');
      if (sbKeys[pk(a, c)]) err('F4', 'bonds[' + i + ']', '同一對原子只寫一次：' + a + '–' + c);
      sbKeys[pk(a, c)] = 1;
    });
    const formNames = {};
    (R.resonance || []).forEach((g, gi) => {
      if (!Array.isArray(g.forms) || g.forms.length < 2) { err('F5', 'resonance[' + gi + ']', '共振至少要兩張畫法'); return; }
      g.forms.forEach(n => { if (formNames[n]) err('F5', 'resonance[' + gi + ']', '畫法名稱重複：' + n); formNames[n] = g; if (!g.weights || g.weights[n] === undefined) err('F5', 'resonance[' + gi + '].weights', '畫法 ' + n + ' 沒有份量'); });
      // V1: what the resonance view says about each drawing has to point at drawings and atoms that exist
      const gw = 'resonance[' + (g.id || gi) + ']';
      if (g.main !== undefined && !g.forms.includes(g.main)) err('V1', gw + '.main', '主要畫法 ' + g.main + ' 不在這一組的畫法裡');
      if (g.label !== undefined) tooLong(gw + '.label', g.label, 12);
      if (g.title !== undefined) tooLong(gw + '.title', g.title, 40);
      Object.keys(g.say || {}).forEach(n => { if (n !== 'between' && !g.forms.includes(n)) err('V1', gw + '.say', '說明寫給畫法 ' + n + '，但這一組沒有這張畫法'); else tooLong(gw + '.say.' + n, g.say[n], 150); });
      Object.keys(g.atomNames || {}).forEach(n => {
        if (!g.forms.includes(n)) { err('V1', gw + '.atomNames', '名稱寫給畫法 ' + n + '，但這一組沒有這張畫法'); return; }
        Object.keys(g.atomNames[n] || {}).forEach(id => { if (!(R.atoms || []).some(a => a.id === id)) err('V1', gw + '.atomNames.' + n, '找不到原子 ' + id); else tooLong(gw + '.atomNames.' + n + '.' + id, g.atomNames[n][id], 10); });
      });
    });
    (R.electrons || []).forEach((e, i) => {
      const where = 'electrons[' + (e.id || i) + ']';
      const path = e.path ? e.path : (e.at !== undefined ? [[0, e.at]] : null);
      if (!path) { err('F6', where, '電子對要有 at（不動）或 path（會搬動）'); return; }
      let prev = -1;
      path.forEach(st => {
        if (!(st[0] >= 0 && st[0] <= 1) || st[0] <= prev) err('F6', where, 't 要在 0～1 之間而且遞增');
        prev = st[0];
        const check = v => { try { const pl = parsePlaceF(v); atomsOfPlace(pl).forEach(id => need(id, where)); if ((pl.t === 'bond' || pl.t === 'pi') && pl.a === pl.b) err('F6', where, '鍵的兩端不能是同一個原子'); } catch (ex) { err('F6', where, '看不懂的地點：' + JSON.stringify(v)); } };
        if (isFormMap(st[1])) {
          const names = Object.keys(st[1]);
          names.forEach(n => { if (!formNames[n]) err('F6', where, '用了沒有宣告的畫法：' + n); check(st[1][n]); });
          const g = formNames[names[0]];
          if (g) g.forms.forEach(n => { if (!(n in st[1])) err('F6', where, '少了畫法 ' + n + ' 的地點'); });
        } else check(st[1]);
      });
    });
    const piIds = {};
    (R.pi || []).forEach((sy, i) => {
      if (!Array.isArray(sy.atoms) || sy.atoms.length < 2) err('F7', 'pi[' + i + ']', 'π 系統至少 2 個原子'); else sy.atoms.forEach(id => need(id, 'pi[' + i + ']'));
      const sid = sy.id || ('s' + i);
      if (piIds[sid]) err('F7', 'pi[' + i + ']', 'π 系統代號重複：' + sid);
      piIds[sid] = 1;
    });
    (R.notes || []).forEach((nt, i) => need(nt.atom, 'notes[' + i + ']'));
    // moves that cannot happen (red arrows) are a teaching choice: only their format is checked
    (R.blocked || []).forEach((b, i) => ['from', 'to'].forEach(kx => {
      try { const pl = parsePlaceF(b[kx]); atomsOfPlace(pl).forEach(id => need(id, 'blocked[' + i + '].' + kx)); } catch (ex) { err('F9', 'blocked[' + i + '].' + kx, '看不懂的地點：' + JSON.stringify(b[kx])); }
    }));
    if (def && ci === 0) {
      const cdef = (Array.isArray(ctlList) ? ctlList : []).find(c => (c.id || '') === def.by);
      if (!cdef || cdef.kind !== '條件') err('C1', 'cases.by', '情況要跟著一個條件滑桿切換；找不到條件滑桿 ' + def.by);
      if (!def.when && !def.mix) err('C1', 'cases', '要寫 when（哪個條件值用哪一種情況）或 mix（兩種情況各佔多少），或兩個都寫');
      if (def.mix && def.list.length !== 2) err('C1', 'cases.mix', '漸變只能在兩種情況之間');
      if (def.when) def.when.forEach(e => { if (!def.list.some(c => c.id === e[1])) err('C1', 'cases.when', '沒有叫 ' + e[1] + ' 的情況'); });
      // C2: every case is about the same electron pairs (same ids); only where they go differs
      const keysOf = c => (c.electrons || []).map(e => e.id).filter(x => x !== undefined).sort();
      const k0 = keysOf(def.list[0]);
      def.list.forEach(c => { const kc = keysOf(c); if (kc.length !== (c.electrons || []).length) err('C2', 'cases[' + c.id + '].electrons', '情況裡的每一對電子都要有代號'); if (JSON.stringify(kc) !== JSON.stringify(k0)) err('C2', 'cases[' + c.id + '].electrons', '每種情況要列同樣的電子對：這裡是 ' + kc.join('、') + '，第一種情況是 ' + k0.join('、')); });
    }
    const srcIds = {};
    (form.sources || R.sources || []).forEach(s2 => { srcIds[s2.id] = 1; if (!/^https:\/\//.test(s2.url || '')) err('F8', 'sources.' + s2.id, '來源網址要以 https 開頭'); });
    if (R.energy && R.energy.g1 !== undefined && R.energy.sketch !== true) {
      if (!R.energy.source || !srcIds[R.energy.source]) err('F8', 'energy.source', 'ΔG 有數字就要有來源代號');
      if (!R.energy.condition) err('F8', 'energy.condition', 'ΔG 有數字就要寫條件（例如 pH 7、25 °C）');
    }
    if (issues.length > n0 && issues.slice(n0).some(x => x.level === 'error')) return;
    // ---- from here on the form is well-formed; check what it says ----
    const T = prepForm(JSON.parse(JSON.stringify(R)));
    T.entries.forEach(e => T.eachPlace(e, pl => { if (pl.t === 'bond' && sbKeys[pk(pl.a, pl.b)]) err('E1', 'electrons[' + e.key + ']', pl.a + '–' + pl.b + ' 已經列在不變的鍵裡，同一對電子不能填兩次'); }));
    // S2: a bond that changes and leaves the 3D picture may only do so through a hydrogen that is being handed over
    T.entries.forEach(e => { if (e.moving) T.eachPlace(e, pl => {
      if (pl.t !== 'bond' && pl.t !== 'pi') return;
      const onA = T.onStage[pl.a], onB = T.onStage[pl.b];
      if (onA === onB) return;
      const inside = onA ? pl.a : pl.b;
      if (T.atoms[T.ids[inside]].el !== 'H') err('S2', 'electrons[' + e.key + ']', pl.a + '–' + pl.b + ' 這根鍵會變，而且一端不在 3D 裡；畫面上那一端只能是被轉移的 H。請把 ' + (onA ? pl.b : pl.a) + ' 畫進 3D');
    }); });
    // P2: π electrons only sit on atoms that belong to the π system they name
    T.entries.forEach(e => T.eachPlace(e, pl => {
      if (!upright(pl)) return;
      if (pl.si < 0) err('P2', 'electrons[' + e.key + ']', pl.sys !== undefined ? '找不到叫 ' + pl.sys + ' 的 π 系統' : '放在 π 鍵或 p 軌域的電子，原子要列在某個 π 系統裡');
      else if (!atomsOfPlace(pl).every(id => T.pi[pl.si].atoms.includes(id))) err('P2', 'electrons[' + e.key + ']', atomsOfPlace(pl).join('–') + ' 不在 π 系統 ' + T.pi[pl.si].id + ' 裡');
    }));
    if (issues.slice(n0).some(x => x.level === 'error')) return;
    const times = T.times.slice();
    const frames = [];
    times.forEach((t, i) => { frames.push(t); if (i < times.length - 1) frames.push((t + times[i + 1]) / 2); });
    const fmt = x => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2);
    const conds = T.controls.filter(c => c.kind === '條件');
    let samples = [{}];
    conds.forEach(c => { const vals = [...new Set([c.start, c.min, c.max, (c.min + c.max) / 2])]; const next = []; samples.forEach(sm => vals.forEach(v => next.push(Object.assign({}, sm, { [c.id]: v })))); samples = next.slice(0, 16); });
    if (def) {
      // only where this case holds completely
      const c = conds.find(x => x.id === def.by), full = [];
      const wOf = v => { if (!def.mix && !def.when) return 0; if (def.mix) { const sg = seg(def.mix, v), w0 = def.mix[sg[0]][1] + (def.mix[sg[1]][1] - def.mix[sg[0]][1]) * sg[2]; return ci === 0 ? w0 : 1 - w0; } let id = def.when[0][1]; def.when.forEach(e => { if (v >= e[0] - 1e-9) id = e[1]; }); return id === R.caseId ? 1 : 0; };
      if (c) for (let i = 0; i <= 36; i += 1) { const v = c.min + (c.max - c.min) * i / 36; if (wOf(v) >= 0.99) full.push(v); }
      if (!full.length && (def.mix || def.when)) warn('C1', 'cases', '沒有任何一個條件值讓這個情況完全成立，所以沒有檢查它');
      const pickN = full.length <= 5 ? full : [0, 0.25, 0.5, 0.75, 1].map(f => full[Math.round(f * (full.length - 1))]);
      samples = pickN.map(v => { const o = {}; conds.forEach(x => { o[x.id] = x.id === def.by ? v : x.start; }); return o; });
    }
    samples.forEach(ctl => {
    const sc = { ctl }, ctag = conds.length ? '（' + conds.map(c => (c.label || c.id) + ' ' + ctl[c.id]).join('、') + '）' : '';
    let GT;
    try { GT = gatesOf(T, sc); } catch (ex) { err('G0', 'controls' + ctag, '位置算不出來：' + ex.message); return; }
    const dopt = { gates: GT };
    // O1: a pair that moves into a π system has to line up with it. A move that does not line up is not a move.
    Object.keys(GT.info).forEach(ky => { const io = GT.info[ky]; if (io.ov <= ALIGNED) err('O1', 'electrons[' + ky.slice(0, ky.lastIndexOf(':')) + ']' + ctag, '這一對電子要搬進 π 雲，但它的方向和 π 雲差了 ' + io.deg + '°（要小於 32°）。搬不過去的不要寫在電子對的路徑裡，寫在「做不到的搬動」'); });
    // a move that is partly blocked is a mixture of two legal drawings: check each of them
    const G5 = { seg: {} };
    Object.keys(GT.seg).forEach(kx => { G5.seg[kx] = GT.seg[kx].map(g => (g >= 0.5 ? 1 : 0)); });
    let stage0 = null;
    frames.forEach(t => {
      const D = deriveForm(T, t, 'hyb', dopt);
      const tot = T.atoms.reduce((a, b) => a + D.formal[b.id], 0), totE = T.atoms.reduce((a, b) => a + D.est[b.id], 0);
      if (Math.abs(tot - R.charge) > 0.01) err('E2', 't=' + t + ctag, '形式電荷加起來是 ' + fmt(tot) + '，表單寫的淨電荷是 ' + R.charge + '（少列或多列了電子對）');
      if (Math.abs(totE - R.charge) > 0.01) err('E3', 't=' + t + ctag, '估計電荷加起來是 ' + fmt(totE) + '，應該等於淨電荷 ' + R.charge);
      const stg = T.atoms.filter(a => T.onStage[a.id]).reduce((a, b) => a + D.estS[b.id], 0);
      if (stage0 === null) stage0 = stg;
      else if (Math.abs(stg - stage0) > 0.01) err('S1', 't=' + t + ctag, '3D 畫面上的電荷總和從 ' + fmt(stage0) + ' 變成 ' + fmt(stg) + '：把電子帶進或帶出畫面的原子要畫在 3D 裡');
      T.atoms.forEach(a => {
        let bo = 0, around = 0;
        Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if (pr.a === a.id || pr.b === a.id) bo += D.order(k2); });
        around = 2 * bo + (VALENCE[a.el] - D.formal[a.id] - bo);
        if ((a.el === 'C' || a.el === 'N' || a.el === 'O') && around > 8.02) err('E4', 'atoms.' + a.id + ' t=' + t + ctag, a.el + ' 周圍有 ' + around.toFixed(1) + ' 個電子，超過 8');
        if ((a.el === 'H' || a.el === 'R') && bo > 1.02) err('E4', 'atoms.' + a.id + ' t=' + t + ctag, a.el + ' 的鍵級總和是 ' + bo.toFixed(2) + '，超過 1');
      });
    });
    // E5: at every stop of the reaction each resonance drawing on its own must be a legal Lewis structure
    const combos = T.groups.reduce((acc, g) => acc.reduce((o, c) => o.concat(g.forms.map(n => c.concat([[g, n]]))), []), [[]]);
    times.forEach(t => {
      const settled = T.entries.every(e => e.path.length === 1 || t <= e.path[0][0] + 1e-9 || t >= e.path[e.path.length - 1][0] - 1e-9 || e.path.some(st => Math.abs(st[0] - t) < 1e-9));
      if (!settled) return;
      combos.forEach(c => {
        const saved = c.map(([g]) => [g, g.weights]);
        c.forEach(([g, n]) => { const w = {}; g.forms.forEach(m => { w[m] = m === n ? 1 : 0; }); g.weights = w; });
        const D = deriveForm(T, t, 'hyb', { gates: G5 });
        saved.forEach(([g, w]) => { g.weights = w; });
        const tag = c.length ? '（畫法 ' + c.map(x => x[1]).join('＋') + '）' : '';
        T.atoms.forEach(a => {
          const f = D.formal[a.id];
          if (Math.abs(f - Math.round(f)) > 0.01 || Math.abs(f) > 1.01) err('E5', 'atoms.' + a.id + ' t=' + t + ctag, '形式電荷是 ' + fmt(f) + tag + '，應該是 −1、0 或 +1');
        });
        Object.keys(T.pairs).forEach(k2 => { const q = D.pi[k2] || 0; if (q > 1e-6 && (D.sig[k2] || 0) < 0.99) err('E6', k2.replace('|', '–') + ' t=' + t + ctag, '有 π 電子但沒有 σ 鍵' + tag); });
        // P3: within one π system an atom has one p orbital: one π bond or one pair, not both
        const use = {};
        T.entries.forEach((e, ei) => flat(D.dist[ei]).forEach(({ pl, w }) => { if (!upright(pl)) return; atomsOfPlace(pl).forEach(id => { const kk = pl.si + ':' + id; use[kk] = (use[kk] || 0) + w; }); }));
        Object.keys(use).forEach(kk => { if (use[kk] > 1.02) { const cut = kk.indexOf(':'), si = Number(kk.slice(0, cut)), id = kk.slice(cut + 1); err('P3', 'pi[' + (T.pi[si] ? T.pi[si].id : si) + '].' + id + ' t=' + t + ctag, '同一個 π 系統裡，' + id + ' 的 p 軌域被用了 ' + use[kk].toFixed(0) + ' 次' + tag + '。互相垂直的兩條 π 雲要寫成兩個 π 系統'); } });
      });
    });
    // ---- G: geometry of what is drawn in 3D ----
    const F0 = t => world(T, sc, t, GT);
    const dist = (F, a, b) => { const A = F.P(a), B = F.P(b); return Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z) / BLEN; };
    times.forEach(t => {
      let F;
      try { F = F0(t); T.atoms.forEach(a => { if (T.onStage[a.id]) F.P(a.id); }); } catch (ex) { err('G0', 't=' + t + ctag, '位置算不出來：' + ex.message); return; }
      const D = deriveForm(T, t, 'hyb', dopt);
      const bonded = {};
      Object.keys(T.pairs).forEach(k2 => {
        const pr = T.pairs[k2], o = D.order(k2);
        if (!T.onStage[pr.a] || !T.onStage[pr.b]) return;
        if (o > 0.03) bonded[k2] = 1;
        if (o < 0.97) return;
        const tab = BOND_LEN[elKey(elOfT(T, pr.a), elOfT(T, pr.b))];
        if (!tab) { warn('G1', k2.replace('|', '–'), '鍵長表沒有這種鍵，沒有檢查'); return; }
        const d = dist(F, pr.a, pr.b), fr = Math.min(1, o - 1), single = tab[0], dbl = tab[1] === undefined ? tab[0] : tab[1];
        // whole bonds are held to ±10 %; a partial double bond may sit anywhere between the single and the double length
        const lo = (fr < 0.03 ? single : dbl) * 0.9, hi = (fr > 0.97 ? dbl : single) * 1.1;
        if (d < lo || d > hi) err('G1', k2.replace('|', '–') + ' t=' + t + ctag, '鍵長 ' + d.toFixed(2) + ' Å，鍵級 ' + o.toFixed(1) + ' 應該在 ' + lo.toFixed(2) + '～' + hi.toFixed(2) + ' Å');
      });
      const st = T.atoms.filter(a => T.onStage[a.id]);
      st.forEach((a, i) => st.slice(i + 1).forEach(b => {
        if (bonded[pk(a.id, b.id)]) return;
        const moving = id => Object.keys(T.pairs).some(k2 => { const pr = T.pairs[k2], o = D.order(k2); return (pr.a === id || pr.b === id) && o > 0.03 && o < 0.97; });
        if (moving(a.id) || moving(b.id)) return;
        const d = dist(F, a.id, b.id);
        if (d < 1.4) err('G2', a.id + '…' + b.id + ' t=' + t + ctag, '沒有相連的兩個原子只隔 ' + d.toFixed(2) + ' Å，至少要 1.4 Å');
      }));
      st.forEach(a => {
        if (!['C', 'N', 'O'].includes(a.el)) return;
        const n = D.sn[a.id];
        if (Math.abs(n - Math.round(n)) > 0.03) return;
        const nb = [];
        Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if ((pr.a === a.id || pr.b === a.id) && (D.sig[k2] || 0) > 0.97) { const o = pr.a === a.id ? pr.b : pr.a; if (T.onStage[o]) nb.push(o); } });
        const ideal = Math.round(n) >= 4 ? 109.5 : (Math.round(n) === 3 ? 120 : 180);
        const A = F.P(a.id);
        nb.forEach((x, i) => nb.slice(i + 1).forEach(y => {
          const u = MATH.unit(MATH.sub(F.P(x), A)), v = MATH.unit(MATH.sub(F.P(y), A));
          const ang2 = Math.acos(Math.max(-1, Math.min(1, MATH.dot(u, v)))) * 180 / Math.PI;
          if (Math.abs(ang2 - ideal) > 12) err('G3', x + '–' + a.id + '–' + y + ' t=' + t + ctag, '鍵角 ' + ang2.toFixed(0) + '°，' + hybName(n) + ' 應該接近 ' + ideal + '°（±12°）');
        }));
      });
      // P1: the atoms of one π system agree on its direction (every flat atom's plane against every other's)
      T.pi.forEach((sy, si) => {
        const flatOnes = [];
        sy.atoms.forEach(id => {
          if (!T.onStage[id] || (D.popS[si][id] || 0) < 0.5 || D.sn[id] > 3.25) return;
          const n1 = F.normalAt(id);
          if (n1) flatOnes.push([id, n1]);
        });
        for (let i = 0; i < flatOnes.length; i += 1) for (let j = i + 1; j < flatOnes.length; j += 1) {
          const tilt = Math.acos(Math.min(1, Math.abs(MATH.dot(flatOnes[i][1], flatOnes[j][1])))) * 180 / Math.PI;
          if (tilt > 15) err('P1', 'pi[' + sy.id + '].' + flatOnes[i][0] + '／' + flatOnes[j][0] + ' t=' + t + ctag, '同一個 π 系統裡，這兩個原子的平面差了 ' + tilt.toFixed(0) + '°（上限 15°），p 軌域對不齊');
        }
      });
      // P4: an atom in two π systems at once has its σ bonds in one line (sp), or only one σ bond
      T.atoms.forEach(a => {
        if (!T.onStage[a.id]) return;
        const mine = T.pi.filter(sy => sy.atoms.includes(a.id) && (D.popS[sy.idx][a.id] || 0) > 0.25);
        if (mine.length < 2) return;
        if (mine.length > 2) { err('P4', 'atoms.' + a.id + ' t=' + t + ctag, '一個原子最多同時在兩個 π 系統裡'); return; }
        if (Math.abs(D.sn[a.id] - Math.round(D.sn[a.id])) > 0.03) return;
        const A = F.P(a.id), nb = F.sigNb(a.id).map(x => MATH.unit(MATH.sub(F.P(x), A)));
        for (let i = 0; i < nb.length; i += 1) for (let j = i + 1; j < nb.length; j += 1) {
          const an = Math.acos(Math.max(-1, Math.min(1, MATH.dot(nb[i], nb[j])))) * 180 / Math.PI;
          if (an < 165) err('P4', 'atoms.' + a.id + ' t=' + t + ctag, '這個原子同時在兩個 π 系統裡，它的 σ 鍵要在一直線上；現在夾角 ' + an.toFixed(0) + '°');
        }
      });
    });
    });
    // ---- T: teaching fields ----
    if (R.say[0][0] !== 0) err('T1', 'say', '第一句說明要從 t = 0 開始，這樣每個階段都有說明');
    T.atoms.forEach(a => {
      if (!T.onStage[a.id] || a.el === 'H') return;
      const involved = T.entries.some(e => { let hit = false; if (e.moving) T.eachPlace(e, pl => { if (atomsOfPlace(pl).includes(a.id)) hit = true; }); return hit; });
      if (involved && a.name === undefined) err('T2', 'atoms.' + a.id + '.name', '參與反應的原子要有名稱');
    });
  });
  return issues;
}

// a tab with cases: what the cases share, plus each case's own electron pairs, blocked moves, notes and words
const CASE_APPEND = ['electrons', 'resonance', 'notes', 'blocked'];
const caseTabs = R => {
  if (!R.cases) return null;
  const base = Object.assign({}, R); delete base.cases;
  return R.cases.list.map(c => { const m = Object.assign({}, base, c); CASE_APPEND.forEach(kx => { m[kx] = (base[kx] || []).concat(c[kx] || []); }); m.caseId = c.id; return m; });
};
function prepTab(R) {
  const cs = caseTabs(R);
  if (!cs) return prepForm(R);
  const list = cs.map(m => prepForm(JSON.parse(JSON.stringify(m))));
  const T = list[0];
  T.caseList = list;
  T.caseDef = { by: R.cases.by, when: R.cases.when, mix: R.cases.mix };
  return T;
}
function compileForm(form) {
  const tabs = formTabs(form).map(prepTab);
  const tabOf = s => tabs[Math.min(tabs.length - 1, s.tab || 0)];
  const optOf = (T, s) => { const view = viewOf(T, s); return { gates: gatesOf(T, s), view, cw: cwOf(T, s, view) }; };
  // what the controls of the current tab look like right now
  const controls = s => {
    const T = tabOf(s), p = s.p || 0, out = [];
    const view = viewOf(T, s), cands = dominant(T, s).resCands || [];
    T.controls.forEach(c => {
      if (view && (c.kind === '反應' || c.kind === '步驟')) return;   // atoms stay put while you look at the drawings
      if (c.kind === '反應') out.push({ type: 'range', key: 'p', label: c.label || '', min: 0, max: 1, step: 0.01, value: p, text: stageText(T, p) });
      else if (c.kind === '步驟') { const n = c.steps.length; out.push({ type: 'steps', key: 'p', label: c.label || '', options: c.steps, index: Math.round(p * (n - 1)) }); }
      else if (c.kind === '條件') { const v = ctlVal(T, s, c.id); out.push({ type: 'range', key: c.id, label: c.label || '', min: c.min, max: c.max, step: c.step || (c.max - c.min) / 100, value: v, text: (Math.round(v * 100) / 100) + (c.unit || '') }); }
    });
    // every tab that has resonance gets this, without the form asking for it
    // …but only while what is on screen is one of the resting structures that has more than one drawing
    const here = cands.find(c => p >= c.t0 - 0.03 && p <= c.t1 + 0.03);
    // the button keeps its place the whole time (hidden when it does not apply), so nothing jumps while the slider is dragged
    if (cands.length && !view) out.push({ type: 'button', key: 'rvOpen', label: (here || cands[0]).cfg.open || '看它由哪些共振畫法組成', press: 'near', hidden: !here });
    if (view) {
      const c = view.ctl, mid = view.fr > 0.02 && view.fr < 0.98;
      if (cands.length > 1) out.push({ type: 'steps', key: 'rvc', label: '看哪一個', options: cands.map(x => x.label), index: s.ctl.rvc || 0 });
      out.push({ type: 'range', key: 'rv', label: c.slider || '共振畫法', min: 0, max: view.n - 1, step: 0.01, value: Math.max(0, Math.min(view.n - 1, s.ctl.rv)), text: mid ? (Math.floor(s.ctl.rv) + 1) + '→' + (Math.floor(s.ctl.rv) + 2) : (view.idx + 1) + ' / ' + view.n });
      out.push({ type: 'button', key: 'rv', label: c.close || '回到真實的樣子（混成）', press: null });
    }
    return out;
  };
  const setControl = (s, key, value) => {
    const T = tabOf(s);
    if (key === 'rvOpen' || key === 'rvc') {
      // look at the group where the reaction is resting now (or the nearest such stop); the atoms are frozen there
      const cands = dominant(T, s).resCands || [];
      const pNow = s.p || 0, far = c => (pNow < c.t0 ? c.t0 - pNow : (pNow > c.t1 ? pNow - c.t1 : 0));
      let bi = value;
      if (bi === 'near') { bi = 0; cands.forEach((c, i) => { if (far(c) < far(cands[bi]) - 1e-9) bi = i; }); }
      if (!cands[bi]) return;
      s.ctl = Object.assign({}, s.ctl || {}, { rv: 0, rvc: bi });
      s.p = far(cands[bi]) > 0.031 ? cands[bi].at : Math.max(cands[bi].t0, Math.min(cands[bi].t1, pNow));
      return;
    }
    if (key === 'p') { const c = T.primary; s.p = c && c.kind === '步驟' ? value / (c.steps.length - 1) : value; return; }
    s.ctl = Object.assign({}, s.ctl || {}, { [key]: value });
  };
  // every state the framing has to cover: the whole reaction at a few values of each condition
  const fitStates = s => {
    const T = tabOf(s), conds = T.controls.filter(c => c.kind === '條件');
    let combos = [{}];
    conds.forEach(c => { const vals = [...new Set([c.start, c.min, c.max, (c.min + c.max) / 2])]; const next = []; combos.forEach(cb => vals.forEach(v => next.push(Object.assign({}, cb, { [c.id]: v })))); combos = next.slice(0, 16); });
    const out = [];
    combos.forEach(ctl => [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(t => out.push(Object.assign({}, s, { p: t, ctl }))));
    return out;
  };
  const model = {
    lang: form.lang, labels: form.labels, view: form.view, scale: form.scale, state: form.start,
    tabs: form.tabs ? tabs.map((t, i) => ({ label: t.label || ('#' + (i + 1)) })) : null,
    title: s => { const T = tabOf(s), vw = viewOf(T, s); return vw ? (vw.ctl.title || '共振畫法：只有 π 電子在搬，原子和單鍵都不動') : (T.title || ''); },
    hint: s => (viewOf(tabOf(s), s) ? '拉「共振畫法」看電子怎麼搬；按住拖曳可以往任何方向旋轉' : tabOf(s).hint),
    note: s => tabOf(s).footer || '',
    legendExtra: s => tabOf(s).legend || [],
    sliders: [], controls, setControl, fitStates,
    panelHeight: s => { const L = panelLayout(tabOf(s)); return L ? L.T0 : 0; },
    panels: (k, s) => {
      const T = dominant(tabOf(s), s), L = panelLayout(T), p = s.p || 0;
      if (!L) return null;
      const out = [];
      if (L.twoD) out.push(twoDForm(T, k, s, L.twoD, stageText(T, p)));
      if (L.energy) {
        // numbers and words in the energy window may follow a condition control (the hill gets lower when things line up)
        const Wd = world(T, s);
        const walk = v => (isBy(v) ? Wd.tv(v) : (Array.isArray(v) ? v.map(walk) : (v && typeof v === 'object' ? Object.keys(v).reduce((o, kx) => { o[kx] = walk(v[kx]); return o; }, {}) : v)));
        const b = L.energy; out.push(k.gPanel(b[0], b[1], b[2], b[3], energyCfg(k, walk(T.energy)), p));
      }
      if (L.potential) { const b = L.potential; out.push(k.eRulerV(b[0], b[1], b[2], b[3], potentialCfg(k, T.potential))); }
      return h('g', null, out);
    },
    build: (k, s) => buildForm(tabOf(s), k, s),
    derive: (s, mode) => { const T = tabOf(s); return deriveForm(T, s.p || 0, mode || 'hyb', optOf(T, s)); }
  };
  // under the 3D picture: all drawings of the group being looked at; otherwise the comparison of the tabs, if the form has one
  model.below = (k, s, y) => resStrip(tabOf(s), k, s, y) || (form.compare && form.tabs ? compareNode(tabs, form.compare, k, s, y) : null);
  return model;
}

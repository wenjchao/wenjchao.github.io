// ---------- form v3 compiler ----------
// The form lists where every non-skeleton electron pair sits and when it moves. Bond orders, formal
// charges, estimated charges, hybridisation, curly arrows and the 2D drawing are all derived from that
// one list, so they cannot disagree with each other. validateForm() runs before anything is drawn.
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
const pk = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const elKey = (ea, eb) => (ea < eb ? ea + '-' + eb : eb + '-' + ea);
const elOfT = (T, id) => { const e = T.atoms[T.ids[id]].el; return e === 'R' ? 'C' : e; };
// d > 0: atom a loses that much electron density to atom b
const pullAmt = (table, ea, eb) => { const v = table[elKey(ea, eb)]; if (v === undefined || ea === eb) return 0; return ea < eb ? v : -v; };
const atomsOfPlace = pl => (pl.t === 'bond' || pl.t === 'pi' ? [pl.a, pl.b] : [pl.a]);
const placeKey = pl => (pl.t === 'bond' ? 'b:' + pk(pl.a, pl.b) : pl.t === 'pi' ? 'π:' + pk(pl.a, pl.b) : pl.t === 'p' ? 'p:' + pl.a : 'l:' + pl.a + ':' + JSON.stringify(pl.dir));
const SUBS = ['', '', '₂', '₃', '₄'];
const formTabs = form => { const base = Object.assign({}, form); delete base.tabs; return form.tabs ? form.tabs.map(t => Object.assign({}, base, t)) : [base]; };
const isFormMap = v => v && typeof v === 'object' && !Array.isArray(v) && !('lp' in v) && !('pi' in v) && !('bond' in v) && !('p' in v);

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
  T.groups = (T.resonance || []).map((g, gi) => ({ id: g.id || ('g' + gi), forms: g.forms.slice(), weights: g.weights || {}, main: g.main || g.forms[0] }));
  T.formGroup = {};
  T.groups.forEach(g => g.forms.forEach(n => { T.formGroup[n] = g; }));
  const plc = v => {
    if (isFormMap(v)) { const forms = {}; Object.keys(v).forEach(n => { forms[n] = parsePlace(v[n]); }); return { forms }; }
    return { one: parsePlace(v) };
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
  });
  T.pi = T.pi || [];
  T.notes = T.notes || [];
  T.slider = Object.assign({ label: '', stages: null }, T.slider || {});
  T.twoD = T.twoD || {};
  T.has2D = T.atoms.some(a => a.xy !== undefined);
  T.panels = { twoD: T.has2D ? T.twoD : null, energy: T.energy || null, potential: T.potential || null };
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
  T.entries.forEach(e => {
    for (let i = 0; i < e.path.length - 1; i += 1) {
      const X = mainOf(e.path[i][1]), Y = mainOf(e.path[i + 1][1]);
      if (placeKey(X) === placeKey(Y)) continue;
      const t0 = e.path[i][0], L = e.path[i + 1][0] - t0, o = Array.isArray(e.arrow) ? (e.arrow[i] || {}) : e.arrow;
      if (o.show === false) continue;
      T.arrowList.push(Object.assign({ key: e.key + i, t: o.t || [t0, t0 + 0.3 * L], fall: o.fall === undefined ? 0.3 * L : o.fall, rise: 0.08, bend: o.bend, side: o.side, via2: o.via2, in2D: true }, ends(X, Y)));
    }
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

function formWeights(T, g, p) {
  const raw = {}; let sum = 0;
  g.forms.forEach(n => { raw[n] = Math.max(0, num(g.weights[n], p, 1)); sum += raw[n]; });
  g.forms.forEach(n => { raw[n] = sum > 0 ? raw[n] / sum : 1 / g.forms.length; });
  return raw;
}
// where one electron pair is at progress p: the stop it left (X), the stop it is heading for (Y) and how far along it is
function entryState(T, e, p, mode) {
  const expand = st => {
    if (st.one) return [{ pl: st.one, w: 1 }];
    const names = Object.keys(st.forms), g = T.formGroup[names[0]], w = mode === 'main' ? null : formWeights(T, g, p);
    return names.map(n => ({ pl: st.forms[n], w: w ? w[n] : (n === g.main ? 1 : 0), form: n })).filter(x => x.w > 1e-6);
  };
  const path = e.path, n = path.length - 1;
  if (n === 0) return { phase: 'static', X: expand(path[0][1]), Y: null, ue: 0, i: 0 };
  if (p <= path[0][0]) return { phase: 'before', X: expand(path[0][1]), Y: null, ue: 0, i: 0 };
  if (p >= path[n][0]) return { phase: 'after', X: expand(path[n][1]), Y: null, ue: 0, i: n, since: p - path[n][0] };
  let i = 0;
  while (i < n - 1 && p > path[i + 1][0]) i += 1;
  const d = path[i + 1][0] - path[i][0];
  return { phase: 'move', X: expand(path[i][1]), Y: expand(path[i + 1][1]), ue: ez(MATH.cl(d > 0 ? (p - path[i][0]) / d : 1)), i };
}
const distOf = st => {
  const out = {};
  st.X.forEach(x => { const k2 = placeKey(x.pl); out[k2] = out[k2] || { pl: x.pl, w: 0 }; out[k2].w += x.w * (1 - st.ue); });
  if (st.Y) st.Y.forEach(x => { const k2 = placeKey(x.pl); out[k2] = out[k2] || { pl: x.pl, w: 0 }; out[k2].w += x.w * st.ue; });
  return Object.keys(out).map(k2 => out[k2]).filter(x => x.w > 1e-6);
};

// everything the picture needs that is not typed in: bond orders, formal and estimated charges, π populations
function deriveForm(T, p, mode) {
  const sig = {}, pi = {}, own = {}, ownS = {}, lpIn = {}, pop = {}, st = T.onStage;
  T.atoms.forEach(a => { own[a.id] = 0; ownS[a.id] = 0; lpIn[a.id] = 0; pop[a.id] = 0; });
  T.sb.forEach(b => { const k2 = pk(b.a, b.b); sig[k2] = (sig[k2] || 0) + 1; own[b.a] += 1; own[b.b] += 1; ownS[b.a] += 1; ownS[b.b] += 1; });
  const states = T.entries.map(e => entryState(T, e, p, mode));
  T.entries.forEach((e, i) => {
    distOf(states[i]).forEach(({ pl, w }) => {
      if (pl.t === 'bond' || pl.t === 'pi') {
        const k2 = pk(pl.a, pl.b), tgt = pl.t === 'bond' ? sig : pi;
        tgt[k2] = (tgt[k2] || 0) + w;
        own[pl.a] += w; own[pl.b] += w;
        if (st[pl.a] && st[pl.b]) { ownS[pl.a] += w; ownS[pl.b] += w; }
        else if (e.home === 'stage') { if (st[pl.a]) ownS[pl.a] += 2 * w; if (st[pl.b]) ownS[pl.b] += 2 * w; }
        if (pl.t === 'pi') { const d = pullAmt(PI_PULL, elOfT(T, pl.a), elOfT(T, pl.b)); pop[pl.a] += w * (1 - d); pop[pl.b] += w * (1 + d); }
      } else {
        own[pl.a] += 2 * w; ownS[pl.a] += 2 * w;
        if (pl.t === 'lp') lpIn[pl.a] += w; else pop[pl.a] += 2 * w;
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
  return { sig, pi, formal, formalS, est, estS, lpIn, pop, sn, states, order: k2 => (sig[k2] || 0) + (pi[k2] || 0) };
}
const hybName = n => (n >= 3.5 ? 'sp³' : (n >= 2.5 ? 'sp²' : 'sp'));
// π cloud radius from the π electrons an atom holds (the rule the v28 acetic-acid model used)
const piRadius = pop => (0.2 + 0.17 * pop) * MATH.cl(pop / 0.6);

function buildForm(T, k, s) {
  const p = s.p;
  const { add, mul, lerp, unit, UP, cl, cross, V, sub } = MATH;
  const F = sceneFrame(T, k, p);
  const P = F.P;
  const D = deriveForm(T, p, 'hyb');
  const on = T.onStage;
  const drawable = pl => atomsOfPlace(pl).every(id => on[id]);
  const site = pl => (pl.t === 'bond' ? k.siteB(P(pl.a), P(pl.b)) : pl.t === 'lp' ? k.siteL(P(pl.a), F.dirOf(pl.dir, pl.a)) : pl.t === 'pi' ? k.siteP(lerp(P(pl.a), P(pl.b), 0.5), UP) : k.siteP(P(pl.a), UP));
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
  const cloud = (key, pl, color, op, dir) => {
    if (op < 0.02 || !drawable(pl)) return;
    if (pl.t === 'bond') k.sigma(key, P(pl.a), P(pl.b), op, color, false);
    else if (pl.t === 'lp') k.lp(key, P(pl.a), dir || F.dirOf(pl.dir, pl.a), color, op, false);
  };
  const rest = pl => (pl.t === 'lp' ? k.SAL : k.GRY);
  const onlyOne = L => (L.length === 1 ? L[0].pl : null);
  const allUpright = (L, a) => L.every(x => (x.pl.t === 'p' && x.pl.a === a) || (x.pl.t === 'pi' && (x.pl.a === a || x.pl.b === a)));
  const occupied = {};
  // ---- electron pairs ----
  T.entries.forEach((e, ei) => {
    const st = D.states[ei], key = e.key, flow = k.ORG;
    if (st.phase === 'static') {
      st.X.forEach((x, j) => {
        if (!drawable(x.pl)) return;
        if (x.pl.t === 'lp') k.lp(key + 'l' + j, P(x.pl.a), F.dirOf(x.pl.dir, x.pl.a), k.SAL, x.w, st.X.length === 1);
        else if (x.pl.t === 'bond') k.sigma(key + 's' + j, P(x.pl.a), P(x.pl.b), x.w, k.GRY, false);
      });
      if (!(st.X.length === 1 && st.X[0].pl.t === 'lp')) dots(key + 'e', st.X, 1);
      return;
    }
    T.eachPlace(e, pl => { if (pl.t === 'bond') occupied[pk(pl.a, pl.b)] = 1; });
    if (st.phase === 'before') {
      st.X.forEach((x, j) => cloud(key + 'c0' + j, x.pl, flow, x.w));
      dots(key + 'e', st.X, 1);
      return;
    }
    if (st.phase === 'after') {
      const sv = e.settle > 0 ? cl(st.since / e.settle) : 1;
      st.X.forEach((x, j) => { cloud(key + 'cf' + j, x.pl, flow, x.w * (1 - sv)); cloud(key + 'cr' + j, x.pl, rest(x.pl), x.w * sv); });
      dots(key + 'e', st.X, 1);
      return;
    }
    const ue = st.ue, xs = onlyOne(st.X), ys = onlyOne(st.Y);
    if (xs && ys && xs.t === 'lp' && ys.t === 'lp' && xs.a === ys.a && drawable(xs)) {
      k.lp(key + 'r', P(xs.a), unit(lerp(F.dirOf(xs.dir, xs.a), F.dirOf(ys.dir, ys.a), ue)), flow, 1, false);
    } else if (xs && xs.t === 'lp' && drawable(xs) && allUpright(st.Y, xs.a)) {
      k.lp(key + 'x', P(xs.a), unit(lerp(F.dirOf(xs.dir, xs.a), UP, ue)), flow, 1 - ue, false);
    } else if (ys && ys.t === 'lp' && drawable(ys) && allUpright(st.X, ys.a)) {
      k.lp(key + 'y', P(ys.a), unit(lerp(UP, F.dirOf(ys.dir, ys.a), ue)), flow, ue, false);
    } else {
      st.X.forEach((x, j) => cloud(key + 'cx' + j, x.pl, flow, x.w * (1 - ue)));
      st.Y.forEach((x, j) => cloud(key + 'cy' + j, x.pl, flow, x.w * ue));
    }
    dots(key + 'e', st.X.map(x => ({ pl: x.pl, w: x.w * (1 - ue) })).concat(st.Y.map(x => ({ pl: x.pl, w: x.w * ue }))), 1);
  });
  // ---- bonds: the order is whatever the electron pairs add up to ----
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2];
    if (!on[pr.a] || !on[pr.b]) return;
    const A = P(pr.a), B = P(pr.b), o = D.order(k2), key = 'b' + k2;
    if (o > 0.03 && o < 0.97) k.bond(key, A, B, 1, 1, true, o);
    else if (o >= 0.97 && o < 1.03) k.bond(key, A, B, 1);
    else if (o >= 1.03) { const fr = Math.min(1, o - 1); k.bond(key, A, B, 2, fr, fr > 0.03 && fr < 0.75, 1); }
    if (pr.potential && !occupied[k2] && o > 0.5) k.sigma('bs' + k2, A, B, 1, k.GRY, true);
  });
  // ---- π systems ----
  T.pi.forEach((sys, si) => {
    const ids = sys.atoms.filter(id => on[id]);
    const rOf = id => { const r = (sys.size || {})[id]; return r !== undefined ? num(r, p, 0) : piRadius(D.pop[id]); };
    const wOf = id => cl(D.pop[id] / 0.6);
    const chains = [[]];
    ids.forEach(id => { if (rOf(id) > 0.05) chains[chains.length - 1].push(id); else if (chains[chains.length - 1].length) chains.push([]); });
    const L0 = [], L1 = [], L2 = [];
    chains.filter(c => c.length).forEach(c => {
      L0.push(c.map(id => ({ P: P(id), h: 0.55, r: rOf(id) })));
      L1.push(c.map(id => ({ P: P(id), h: 0.55, r: rOf(id) * 0.72 })));
    });
    ids.forEach(id => { const q = D.estS[id]; if (q < -0.1 && wOf(id) > 0.3) L2.push([{ P: P(id), h: 0.58, r: 0.1 + 0.2 * Math.min(1, -q) }]); });
    k.piCloud('pi' + si, [L0, L1, L2], k.PUR, 1);
    Object.keys(T.pairs).forEach(k2 => {
      const pr = T.pairs[k2];
      if (!ids.includes(pr.a) || !ids.includes(pr.b) || D.order(k2) < 0.5) return;
      const w = Math.min(wOf(pr.a), wOf(pr.b));
      if (w > 0.02) k.pullQ('pq' + si + k2, P(pr.a), P(pr.b), D.estS[pr.a], D.estS[pr.b], cl(w));
    });
  });
  // ---- per atom: empty site, charge, δ+, hybridisation, name ----
  const dp = 0.004, Dm = deriveForm(T, Math.max(0, p - dp), 'hyb'), Dp = deriveForm(T, Math.min(1, p + dp), 'hyb');
  T.atoms.forEach(a => {
    if (!on[a.id] || num(a.show, p, 1) < 0.5) return;
    const id = a.id, Q = P(id);
    const so = num(a.site, p, 0);
    if (so > 0.02) k.hole('st' + id, Q, UP, 0.4, so);
    const q = D.estS[id], f = D.formalS[id];
    if (a.el === 'H') {
      if (Math.abs(f) < 0.05) { if (q - f >= 0.1) k.delta('d' + id, Q, 1, 16, -8, 1); }
      else k.chg('q' + id, Q, q, 0, 0);
    } else k.chg('q' + id, Q, q, 0, 0);
    if (a.el === 'C' || a.el === 'N' || a.el === 'O') {
      const n = D.sn[id], lo = Math.floor(n + 1e-6), at = a.hybAt || [18, -18];
      const fr = n - lo;
      if (fr < 0.02 || fr > 0.98) { const nm = hybName(Math.round(n)); k.hyb('y' + id, Q, nm, nm, 0, at[0], at[1]); }
      else if (Dp.sn[id] >= Dm.sn[id]) k.hyb('y' + id, Q, hybName(lo), hybName(lo + 1), fr, at[0], at[1]);
      else k.hyb('y' + id, Q, hybName(lo + 1), hybName(lo), 1 - fr, at[0], at[1]);
    }
    if (a.name !== undefined) {
      const o = typeof a.name === 'string' || isTrack(a.name) ? { text: a.name } : a.name;
      const tx = step(o.text, p, '');
      if (tx && inWin(o.t, p)) { const at = o.at || [0, 40]; k.nameTag('n' + id, Q, tx, at[0], at[1], o.anchor || 'middle'); }
    }
    k.atom('a' + id, Q, a.el, a.el, a.sub);
  });
  T.notes.forEach((nt, i) => {
    if (!inWin(nt.t, p) || !on[nt.atom]) return;
    const at = nt.at || [16, -14], tx = step(nt.text, p, '');
    if (tx) k.tag('nt' + i, P(nt.atom), tx, colorOf(k, nt.color, k.quiet), at[0], at[1], nt.anchor || 'start', nt.point ? P(nt.point) : undefined);
  });
  // ---- curly arrows, one per move ----
  const anchor = (pl, other) => {
    if (pl.t === 'bond') return lerp(P(pl.a), P(pl.b), 0.5);
    if (pl.t === 'pi') return add(lerp(P(pl.a), P(pl.b), 0.5), mul(UP, 0.55));
    if (pl.t === 'p') return add(P(pl.a), mul(UP, 0.65));
    if (pl.t === 'lp') return add(P(pl.a), mul(F.dirOf(pl.dir, pl.a), 0.6));
    return other ? lerp(P(pl.a), other, 0.25) : P(pl.a);
  };
  T.arrowList.forEach(ar => {
    const op = winOp(ar.t, p, ar.rise, ar.fall);
    if (op < 0.02 || !drawable(ar.from) || !on[ar.to.a] || (ar.to.b && !on[ar.to.b])) return;
    let A = anchor(ar.from), B = anchor(ar.to);
    if (ar.to.t === 'atom') B = anchor(ar.to, A);
    const up = pl => pl.t === 'pi' || pl.t === 'p';
    const nUp = (up(ar.from) ? 1 : 0) + (up(ar.to) ? 1 : 0);
    let N;
    if (nUp) N = UP;
    else { const d = sub(B, A), dl = Math.hypot(d.x, d.y, d.z) || 1; let c = cross(d, UP); if (Math.hypot(c.x, c.y, c.z) < 0.2 * dl) c = cross(d, V(1, 0, 0)); const L = Math.hypot(c.x, c.y, c.z); N = L < 1e-6 ? UP : mul(c, (ar.side === -1 ? -1 : 1) / L); }
    const bend = ar.bend === undefined ? (nUp === 2 ? 1.25 : (nUp === 1 ? 1.05 : 0.55)) : ar.bend;
    k.curve('ar' + ar.key, A, B, add(lerp(A, B, 0.5), mul(N, bend)), k.ORG, op, false);
  });
  const sy = pick(T.say, p);
  return { say: sy ? sy[1] : '', sayColor: sy && sy[2] ? colorOf(k, sy[2], k.ink) : null, count: step(T.count, p, ''), derived: D };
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
  const p = s.p, cfg = T.twoD, D = deriveForm(T, p, 'main');
  const [x0, y0, w, bh] = box;
  const atoms2 = T.atoms.filter(a => a.xy !== undefined && num(a.show, p, 1) >= 0.5);
  const idx = {};
  atoms2.forEach((a, i) => { idx[a.id] = i; });
  const xyAt = (a, tt) => { const v = a.xy; if (!isTrack(v)) return v; const [i, j, u] = seg(v, tt); return [v[i][1][0] + (v[j][1][0] - v[i][1][0]) * ez(u), v[i][1][1] + (v[j][1][1] - v[i][1][1]) * ez(u)]; };
  if (!T._fit2d) {
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    [0, 0.25, 0.5, 0.75, 1].forEach(tt => atoms2.forEach(a => { const q = xyAt(a, tt); bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); }));
    by0 -= 0.35;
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
  const marks = [];
  const mk = (id, kind, def) => ((cfg.marks || {})[id] || {})[kind] || def;
  atoms2.forEach(a => {
    const f = D.formal[a.id];
    if (Math.abs(f) > 0.05) { const at = mk(a.id, 'charge', [10, -8]); marks.push([idx[a.id], Math.sign(f), MATH.cl(Math.abs(f)), at[0], at[1]]); }
  });
  // lone-pair dots: only a pair that is about to move, or one sitting on carbon
  T.entries.forEach((e, ei) => {
    if (!e.moving) return;
    const st = D.states[ei];
    const show = (x, wgt, leaving) => { const pl = x.pl; if (pl.t !== 'lp' || !has(pl.a) || wgt * x.w < 0.05) return; if (!leaving && T.atoms[T.ids[pl.a]].el !== 'C') return; const at = mk(pl.a, 'lp', [0, 12]); marks.push([idx[pl.a], 0, wgt * x.w, at[0], at[1]]); };
    const last = st.i >= e.path.length - 1;
    st.X.forEach(x => show(x, 1 - st.ue, !last && st.phase !== 'after'));
    if (st.Y) st.Y.forEach(x => show(x, st.ue, st.i + 1 < e.path.length - 1));
  });
  const anchor2 = (pl, other) => {
    if (pl.t === 'bond' || pl.t === 'pi') return k.mid2(at2(pl.a), at2(pl.b), 0.5);
    if (pl.t === 'lp') { const at = mk(pl.a, 'lp', [0, 12]), A = at2(pl.a); return { x: A.x + at[0] / sc, y: A.y + at[1] / sc }; }
    return pl.t === 'atom' && other ? idx[pl.a] : at2(pl.a);
  };
  const arrs = [];
  T.arrowList.forEach(ar => {
    if (!ar.in2D) return;
    const op = winOp(ar.t, p, ar.rise, ar.fall);
    if (op < 0.03 || !atomsOfPlace(ar.from).every(has) || !has(ar.to.a) || (ar.to.b && !has(ar.to.b))) return;
    const A0 = anchor2(ar.from), B0 = ar.to.t === 'atom' || ar.to.t === 'p' ? idx[ar.to.a] : anchor2(ar.to);
    const A = typeof A0 === 'number' ? pts[A0] : A0, B = typeof B0 === 'number' ? pts[B0] : B0;
    const m = k.mid2(A, B, 0.5);
    let c;
    if (ar.via2) c = pt(ar.via2);
    else { const dx = B.x - A.x, dy = B.y - A.y, L = Math.max(1e-6, Math.hypot(dx, dy)), bd = Math.max(0.45, 0.6 * Math.min(1, L)); c = { x: m.x + dy / L * bd, y: m.y - dx / L * bd }; }
    arrs.push([A0, B0, c, op, undefined, false]);
  });
  const kids = [k.sk('s2d', ox, oy, sc, pts, bonds, labs, marks, arrs)];
  // molecule names on one baseline under the drawing
  (T.mols || []).forEach((m, i) => {
    const mine = atoms2.filter(a => a.mol === m.id && a.el !== 'H');
    const tx = step(m.name, p, '');
    if (!mine.length || !tx) return;
    const cx = m.nameX !== undefined ? m.nameX : mine.reduce((a, b) => a + xyAt(b, 0)[0], 0) / mine.length;
    kids.push(h('text', { key: 'mn' + i, x: ox + sc * cx, y: oy - sc * fit.base + 4, textAnchor: 'middle', fontSize: 11.5, fontWeight: 600, fill: k.quiet }, tx));
  });
  if (stage) kids.push(h('text', { x: x0 + w - 10, y: y0 + 18, textAnchor: 'end', fontSize: 13, fontWeight: 700, fill: k.ink }, stage));
  if (T.equation) kids.push(h('text', { x: x0 + w / 2, y: y0 + bh - 10, textAnchor: 'middle', fontSize: 11.5, fill: k.quiet }, T.equation));
  return k.winBox('w2d', x0, y0, w, bh, cfg.title || (T.lang === 'en' ? '2D structure: the whole reaction (in step with 3D)' : '2D 結構式：完整的反應（和 3D 同步）'), h('g', null, kids));
}

// where the extra negative charge ends up in each tab, read off the finished state of that tab
function compareNode(tabs, cmp, k, s, y0) {
  const rows = tabs.map(T => {
    const D = deriveForm(T, 1, 'hyb');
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
  const raw = formTabs(form);
  raw.forEach((R, ti) => {
    const W = s2 => (form.tabs ? '分頁 ' + (ti + 1) + '・' : '') + s2;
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
    if (!R.slider || !Array.isArray(R.slider.stages) || R.slider.stages.length < 2) err('F1', 'slider.stages', '階段至少 2 個');
    else if (R.slider.stages[0][0] !== 0) err('F1', 'slider.stages', '第一個階段的 t 要是 0');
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
    });
    (R.electrons || []).forEach((e, i) => {
      const where = 'electrons[' + (e.id || i) + ']';
      const path = e.path ? e.path : (e.at !== undefined ? [[0, e.at]] : null);
      if (!path) { err('F6', where, '電子對要有 at（不動）或 path（會搬動）'); return; }
      let prev = -1;
      path.forEach(st => {
        if (!(st[0] >= 0 && st[0] <= 1) || st[0] <= prev) err('F6', where, 't 要在 0～1 之間而且遞增');
        prev = st[0];
        const check = v => { try { const pl = parsePlace(v); atomsOfPlace(pl).forEach(id => need(id, where)); if ((pl.t === 'bond' || pl.t === 'pi') && pl.a === pl.b) err('F6', where, '鍵的兩端不能是同一個原子'); } catch (ex) { err('F6', where, '看不懂的地點：' + JSON.stringify(v)); } };
        if (isFormMap(st[1])) {
          const names = Object.keys(st[1]);
          names.forEach(n => { if (!formNames[n]) err('F6', where, '用了沒有宣告的畫法：' + n); check(st[1][n]); });
          const g = formNames[names[0]];
          if (g) g.forms.forEach(n => { if (!(n in st[1])) err('F6', where, '少了畫法 ' + n + ' 的地點'); });
        } else check(st[1]);
      });
    });
    (R.pi || []).forEach((sy, i) => { if (!Array.isArray(sy.atoms) || sy.atoms.length < 2) err('F7', 'pi[' + i + ']', 'π 系統至少 2 個原子'); else sy.atoms.forEach(id => need(id, 'pi[' + i + ']')); });
    (R.notes || []).forEach((nt, i) => need(nt.atom, 'notes[' + i + ']'));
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
    if (issues.slice(n0).some(x => x.level === 'error')) return;
    const times = [0, 1];
    const addT = t => { if (!times.includes(t)) times.push(t); };
    T.entries.forEach(e => e.path.forEach(st => addT(st[0])));
    T.groups.forEach(g => g.forms.forEach(n => { if (isTrack(g.weights[n])) g.weights[n].forEach(st => addT(st[0])); }));
    T.atoms.forEach(a => { if (isTrack(a.pos)) a.pos.forEach(st => addT(st[0])); });
    times.sort((a, b) => a - b);
    const frames = [];
    times.forEach((t, i) => { frames.push(t); if (i < times.length - 1) frames.push((t + times[i + 1]) / 2); });
    const fmt = x => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2);
    let stage0 = null;
    frames.forEach(t => {
      const D = deriveForm(T, t, 'hyb');
      const tot = T.atoms.reduce((a, b) => a + D.formal[b.id], 0), totE = T.atoms.reduce((a, b) => a + D.est[b.id], 0);
      if (Math.abs(tot - R.charge) > 0.01) err('E2', 't=' + t, '形式電荷加起來是 ' + fmt(tot) + '，表單寫的淨電荷是 ' + R.charge + '（少列或多列了電子對）');
      if (Math.abs(totE - R.charge) > 0.01) err('E3', 't=' + t, '估計電荷加起來是 ' + fmt(totE) + '，應該等於淨電荷 ' + R.charge);
      const stg = T.atoms.filter(a => T.onStage[a.id]).reduce((a, b) => a + D.estS[b.id], 0);
      if (stage0 === null) stage0 = stg;
      else if (Math.abs(stg - stage0) > 0.01) err('S1', 't=' + t, '3D 畫面上的電荷總和從 ' + fmt(stage0) + ' 變成 ' + fmt(stg) + '：把電子帶進或帶出畫面的原子要畫在 3D 裡');
      T.atoms.forEach(a => {
        let bo = 0, around = 0;
        Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if (pr.a === a.id || pr.b === a.id) bo += D.order(k2); });
        around = 2 * bo + (VALENCE[a.el] - D.formal[a.id] - bo);
        if ((a.el === 'C' || a.el === 'N' || a.el === 'O') && around > 8.02) err('E4', 'atoms.' + a.id + ' t=' + t, a.el + ' 周圍有 ' + around.toFixed(1) + ' 個電子，超過 8');
        if ((a.el === 'H' || a.el === 'R') && bo > 1.02) err('E4', 'atoms.' + a.id + ' t=' + t, a.el + ' 的鍵級總和是 ' + bo.toFixed(2) + '，超過 1');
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
        const D = deriveForm(T, t, 'hyb');
        saved.forEach(([g, w]) => { g.weights = w; });
        const tag = c.length ? '（畫法 ' + c.map(x => x[1]).join('＋') + '）' : '';
        T.atoms.forEach(a => {
          const f = D.formal[a.id];
          if (Math.abs(f - Math.round(f)) > 0.01 || Math.abs(f) > 1.01) err('E5', 'atoms.' + a.id + ' t=' + t, '形式電荷是 ' + fmt(f) + tag + '，應該是 −1、0 或 +1');
        });
        Object.keys(T.pairs).forEach(k2 => { const q = D.pi[k2] || 0; if (q > 1e-6 && (D.sig[k2] || 0) < 0.99) err('E6', k2.replace('|', '–') + ' t=' + t, '有 π 電子但沒有 σ 鍵' + tag); });
      });
    });
    // ---- G: geometry of what is drawn in 3D ----
    const F0 = t => sceneFrame(T, null, t);
    const dist = (F, a, b) => { const A = F.P(a), B = F.P(b); return Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z) / BLEN; };
    times.forEach(t => {
      let F;
      try { F = F0(t); T.atoms.forEach(a => { if (T.onStage[a.id]) F.P(a.id); }); } catch (ex) { err('G0', 't=' + t, '位置算不出來：' + ex.message); return; }
      const D = deriveForm(T, t, 'hyb');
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
        if (d < lo || d > hi) err('G1', k2.replace('|', '–') + ' t=' + t, '鍵長 ' + d.toFixed(2) + ' Å，鍵級 ' + o.toFixed(1) + ' 應該在 ' + lo.toFixed(2) + '～' + hi.toFixed(2) + ' Å');
      });
      const st = T.atoms.filter(a => T.onStage[a.id]);
      st.forEach((a, i) => st.slice(i + 1).forEach(b => {
        if (bonded[pk(a.id, b.id)]) return;
        const moving = id => Object.keys(T.pairs).some(k2 => { const pr = T.pairs[k2], o = D.order(k2); return (pr.a === id || pr.b === id) && o > 0.03 && o < 0.97; });
        if (moving(a.id) || moving(b.id)) return;
        const d = dist(F, a.id, b.id);
        if (d < 1.4) err('G2', a.id + '…' + b.id + ' t=' + t, '沒有相連的兩個原子只隔 ' + d.toFixed(2) + ' Å，至少要 1.4 Å');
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
          if (Math.abs(ang2 - ideal) > 12) err('G3', x + '–' + a.id + '–' + y + ' t=' + t, '鍵角 ' + ang2.toFixed(0) + '°，' + hybName(n) + ' 應該接近 ' + ideal + '°（±12°）');
        }));
      });
      // P1: everything in a π system that is switched on lies flat, with p orbitals along z
      T.pi.forEach((sy, si) => sy.atoms.forEach(id => {
        if (!T.onStage[id] || D.pop[id] < 0.5 || Math.abs(D.sn[id] - 3) > 0.03) return;
        const nb = [];
        Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if ((pr.a === id || pr.b === id) && (D.sig[k2] || 0) > 0.5) { const o = pr.a === id ? pr.b : pr.a; if (T.onStage[o]) nb.push(o); } });
        if (nb.length < 2) return;
        const A = F.P(id), n1 = MATH.cross(MATH.sub(F.P(nb[0]), A), MATH.sub(F.P(nb[1]), A)), L = Math.hypot(n1.x, n1.y, n1.z);
        if (L < 1e-6) return;
        const tilt = Math.acos(Math.min(1, Math.abs(n1.y) / L)) * 180 / Math.PI;
        if (tilt > 15) err('P1', 'pi[' + si + '].' + id + ' t=' + t, '這個原子的平面和 π 方向差了 ' + tilt.toFixed(0) + '°（上限 15°）');
      }));
    });
    // P2: π electrons only sit on atoms that belong to a π system
    const inPi = {};
    T.pi.forEach(sy => sy.atoms.forEach(id => { inPi[id] = 1; }));
    T.entries.forEach(e => T.eachPlace(e, pl => { if ((pl.t === 'pi' || pl.t === 'p') && !atomsOfPlace(pl).every(id => inPi[id])) err('P2', 'electrons[' + e.key + ']', '放在 π 鍵或 p 軌域的電子，原子要列在某個 π 系統裡'); }));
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

function compileForm(form) {
  const tabs = formTabs(form).map(prepForm);
  const tabOf = s => tabs[Math.min(tabs.length - 1, s.tab || 0)];
  const model = {
    lang: form.lang, labels: form.labels, view: form.view, scale: form.scale, state: form.start,
    tabs: form.tabs ? tabs.map((t, i) => ({ label: t.label || ('#' + (i + 1)) })) : null,
    title: s => tabOf(s).title || '',
    hint: s => tabOf(s).hint,
    note: s => tabOf(s).footer || '',
    legendExtra: s => tabOf(s).legend || [],
    sliders: [{ key: 'p', label: s => tabOf(s).slider.label || '', value: s => stageText(tabOf(s), s.p) }],
    panelHeight: s => { const L = panelLayout(tabOf(s)); return L ? L.T0 : 0; },
    panels: (k, s) => {
      const T = tabOf(s), L = panelLayout(T);
      if (!L) return null;
      const out = [];
      if (L.twoD) out.push(twoDForm(T, k, s, L.twoD, stageText(T, s.p)));
      if (L.energy) { const b = L.energy; out.push(k.gPanel(b[0], b[1], b[2], b[3], energyCfg(k, T.energy), s.p)); }
      if (L.potential) { const b = L.potential; out.push(k.eRulerV(b[0], b[1], b[2], b[3], potentialCfg(k, T.potential))); }
      return h('g', null, out);
    },
    build: (k, s) => buildForm(tabOf(s), k, s),
    derive: (s, mode) => deriveForm(tabOf(s), s.p, mode || 'hyb')
  };
  if (form.compare && form.tabs) model.below = (k, s, y) => compareNode(tabs, form.compare, k, s, y);
  return model;
}

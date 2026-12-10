/*! ecloud.js v0.1.0 — 3D electron-cloud reaction models for plain HTML. No dependencies. */
(function (root) {
'use strict';
const ECLOUD_VERSION = '0.1.0';
  const deg = Math.PI / 180;
  const V = (x, y, z) => ({ x, y, z });
  const add = (a, b) => V(a.x + b.x, a.y + b.y, a.z + b.z);
  const sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z);
  const mul = (a, k) => V(a.x * k, a.y * k, a.z * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  const unit = a => mul(a, 1 / Math.sqrt(dot(a, a)));
  const lerp = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
  const cl = x => Math.max(0, Math.min(1, x));
  const UP = V(0, 1, 0);
  const ang = (a, r) => V(r * Math.cos(a * deg), 0, -r * Math.sin(a * deg));
  const rotY = (v, a) => V(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, -v.x * Math.sin(a) + v.z * Math.cos(a));
  const TH = 109.47 * deg;
  const sp3 = (a, ph) => { const c0 = cross(a, UP), v = unit(Math.hypot(c0.x, c0.y, c0.z) < 1e-6 ? cross(a, V(0, 0, 1)) : c0), w = cross(v, a); return unit(add(mul(a, Math.cos(TH)), mul(add(mul(w, Math.cos(ph * deg)), mul(v, Math.sin(ph * deg))), Math.sin(TH)))); };
  const basis = d => { const t = Math.abs(d.y) < 0.9 ? UP : V(1, 0, 0); const e1 = unit(cross(d, t)); return { e1, e2: cross(d, e1) }; };
  const SPH = Array.from({ length: 70 }, (_, i) => { const yy = 1 - 2 * (i + 0.5) / 70, r = Math.sqrt(1 - yy * yy), th = i * 2.39996; return V(r * Math.cos(th), yy, r * Math.sin(th)); });
  const sphere = (P, r) => SPH.map(u => add(P, mul(u, r)));
  const capsule = (P, Q, r) => sphere(P, r).concat(sphere(Q, r));
  const prof = t => Math.sqrt(t) * Math.sqrt(Math.max(0, 1 - t * t * t)) / 0.7598;
  const lobe = (P, d, L, W) => { const b = basis(d); const out = []; for (let i = 1; i <= 14; i += 1) { const t = i / 14, c = add(P, mul(d, L * t)), rr = W * prof(t); for (let j = 0; j < 14; j += 1) { const a = j * 2 * Math.PI / 14; out.push(add(c, add(mul(b.e1, rr * Math.cos(a)), mul(b.e2, rr * Math.sin(a))))); } } out.push(P); return out; };
  const vm = (yaw, pitch) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); return [cy, 0, sy, sy * sp, cp, -cy * sp, -sy * cp, sp, cy * cp]; };
  const nrm = r => { const L = Math.hypot(r.at(0), r.at(1), r.at(2)); return r.map(x => x / L); };
  const orth = (r0, r1) => { const a = nrm(r0), d = r1.at(0) * a.at(0) + r1.at(1) * a.at(1) + r1.at(2) * a.at(2), b = nrm(r1.map((x, i) => x - d * a.at(i))); return a.concat(b, [a.at(1) * b.at(2) - a.at(2) * b.at(1), a.at(2) * b.at(0) - a.at(0) * b.at(2), a.at(0) * b.at(1) - a.at(1) * b.at(0)]); };
  const turn = (M0, ya, pa) => { const r0 = M0.slice(0, 3), r1 = M0.slice(3, 6), r2 = M0.slice(6, 9); const ca = Math.cos(ya), sa = Math.sin(ya), cb = Math.cos(pa), sb = Math.sin(pa); const q0 = r0.map((x, i) => ca * x + sa * r2.at(i)), q2 = r0.map((x, i) => -sa * x + ca * r2.at(i)); const q1 = r1.map((x, i) => cb * x - sb * q2.at(i)); return orth(q0, q1); };
  const MATH = { deg, V, add, sub, mul, dot, cross, unit, lerp, cl, UP, ang, rotY, TH, sp3, basis, SPH, sphere, capsule, prof, lobe, vm, nrm, orth, turn };

function makeKit(ctx) {
  const {
    M,
    on,
    S,
    CX,
    CY,
    PV,
    Y0,
    P0,
    MP
  } = ctx;
  const MK = Array.from({
    length: 160
  }, (_, i) => 'url(#' + MP + 'm' + i + ')');
  const OF = 1.12;
  const [m0, m1, m2, m3, m4, m5, m6, m7, m8] = M;
  const proj = w => {
    const v = V(w.x - PV.x, w.y - PV.y, w.z - PV.z);
    return {
      X: CX + S * (m0 * v.x + m1 * v.y + m2 * v.z),
      Y: CY - S * (m3 * v.x + m4 * v.y + m5 * v.z),
      Z: m6 * v.x + m7 * v.y + m8 * v.z
    };
  };
  const hull = pts => {
    const s = pts.slice().sort((a, b) => a.X - b.X || a.Y - b.Y);
    const cr = (o, a, b) => (a.X - o.X) * (b.Y - o.Y) - (a.Y - o.Y) * (b.X - o.X);
    const lo = [],
      hi = [];
    s.forEach(q => {
      while (lo.length >= 2 && cr(lo.at(-2), lo.at(-1), q) <= 0) lo.pop();
      lo.push(q);
    });
    s.slice().reverse().forEach(q => {
      while (hi.length >= 2 && cr(hi.at(-2), hi.at(-1), q) <= 0) hi.pop();
      hi.push(q);
    });
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  };
  const pathOf = h => 'M' + h.map(q => `${q.X.toFixed(1)},${q.Y.toFixed(1)}`).join('L') + 'Z';
  const PUR = 'var(--ec-purple)',
    ORG = 'var(--ec-orange)',
    BLUE = 'var(--ec-blue)',
    RED = 'var(--ec-red)',
    GOOD = 'var(--ec-green)',
    SAL = 'var(--ec-salmon)',
    GRY = 'var(--ec-gray)';
  const ink = 'var(--ec-ink)',
    quiet = 'var(--ec-quiet)';
  const LV = [0.16, 0.2, 0.3];
  const items = [];
  const sideOf = pts => {
    const cy = pts.reduce((s, q) => s + q.y, 0) / pts.length;
    return cy > 0.05 ? 1 : cy < -0.05 ? -1 : 0;
  };
  const cloud = (key, shapes, color, op, ly, dashed, outline) => {
    if (op < 0.02) return;
    const prs = shapes.map(s => s.map(proj));
    const zs = prs.reduce((a, s) => a.concat(s), []);
    items.push({
      key,
      kind: 'cloud',
      ly,
      ds: prs.map(s => pathOf(hull(s))),
      color,
      op,
      dashed,
      outline,
      z: zs.reduce((s, q) => s + q.Z, 0) / zs.length,
      side: sideOf(shapes.reduce((a, s) => a.concat(s), []))
    });
  };
  const atom = (key, v, label, el, sub) => {
    const q = proj(v);
    items.push({
      key,
      kind: 'atom',
      q,
      label,
      el,
      sub,
      z: q.Z + 0.02
    });
  };
  const bond = (key, a, b, order, o2, dash, op) => {
    const qa = proj(a),
      qb = proj(b);
    items.push({
      key,
      kind: 'bond',
      qa,
      qb,
      order,
      o2: o2 === undefined ? 1 : o2,
      dash,
      op: op === undefined ? 1 : op,
      z: (qa.Z + qb.Z) / 2 - 0.01
    });
  };
  const DM = vm(Y0, P0);
  const projD = v => ({
    X: S * (DM.at(0) * v.x + DM.at(1) * v.y + DM.at(2) * v.z),
    Y: -S * (DM.at(3) * v.x + DM.at(4) * v.y + DM.at(5) * v.z)
  });
  const tag = (key, v, text, color, dx, dy, anchor, tgt) => {
    const T = tgt || v,
      a = projD(v),
      b = projD(T);
    items.push({
      key,
      kind: 'tag',
      ly: 'note',
      q: proj(T),
      tq: tgt ? proj(tgt) : null,
      text,
      color,
      dx: dx + a.X - b.X,
      dy: dy + a.Y - b.Y,
      anchor: anchor || 'start',
      z: 99
    });
  };
  const delta = (key, v, sign, dx, dy, op) => {
    if (op !== undefined && op < 0.1) return;
    const q = proj(v);
    items.push({
      key,
      kind: 'tag',
      ly: 'chg',
      q,
      text: sign > 0 ? 'δ+' : 'δ−',
      color: sign > 0 ? BLUE : RED,
      dx,
      dy,
      anchor: 'middle',
      z: 97,
      fs: 12
    });
  };
  const hyb = (key, v, a, b, x, dx, dy) => {
    const q = proj(v);
    items.push({
      key,
      kind: 'hyb',
      ly: 'hyb',
      q,
      text: x < 0.2 ? a : x > 0.8 ? b : `${a} → ${b}`,
      dx: dx * OF,
      dy: dy * OF,
      z: 98
    });
  };
  const curve = (key, A, B, C, color, op, dashed) => {
    if (op < 0.02) return;
    const pts = Array.from({
      length: 16
    }, (_, i) => {
      const t = i / 15,
        u = 1 - t;
      return proj(add(add(mul(A, u * u), mul(C, 2 * u * t)), mul(B, t * t)));
    });
    items.push({
      key,
      kind: 'curve',
      ly: 'arrow',
      pts,
      d: 'M' + pts.map(q => `${q.X.toFixed(1)},${q.Y.toFixed(1)}`).join('L'),
      color,
      op,
      dashed,
      z: 96
    });
  };
  const edot = (key, P, dx, op, dy) => {
    if (op !== undefined && op < 0.05) return;
    const q = proj(P);
    items.push({
      key,
      kind: 'e',
      ly: 'e',
      q,
      dx,
      dy: dy || 0,
      op: op === undefined ? 1 : op,
      z: 95
    });
  };
  const bondOff = (A, B) => {
    const qa = proj(A),
      qb = proj(B),
      L = Math.max(1, Math.hypot(qb.X - qa.X, qb.Y - qa.Y)),
      ux = (qb.X - qa.X) / L,
      uy = (qb.Y - qa.Y) / L;
    return [{
      x: -4.6 * ux - 7 * uy,
      y: -4.6 * uy + 7 * ux
    }, {
      x: 4.6 * ux - 7 * uy,
      y: 4.6 * uy + 7 * ux
    }];
  };
  const lpOff = (P, d) => {
    const c = proj(add(P, mul(d, 0.8))),
      tp = proj(add(P, mul(d, 1.15))),
      vx = tp.X - c.X,
      vy = tp.Y - c.Y,
      vl = Math.max(1, Math.hypot(vx, vy));
    const n = vl < 6 ? {
      x: 4.8,
      y: 0
    } : {
      x: -vy / vl * 4.8,
      y: vx / vl * 4.8
    };
    return [n, {
      x: -n.x,
      y: -n.y
    }];
  };
  const pairOn = (key, A, B, t, op) => {
    const o = bondOff(A, B),
      P = lerp(A, B, t);
    o.forEach((u, i) => edot(`${key}${i}`, P, u.x, op, u.y));
  };
  const chg = (key, v, q, dx, dy) => {
    if (Math.abs(q) < 0.1) return;
    const pq = proj(v);
    items.push({
      key,
      kind: 'chg',
      ly: 'chg',
      q: pq,
      val: q,
      dx: dx * OF,
      dy: dy * OF,
      z: pq.Z + 0.025
    });
  };
  const sigma = (key, A, B, op, color, pair) => {
    if (op < 0.02) return;
    cloud(`${key}s`, [sphere(lerp(A, B, 0.28), 0.2).concat(sphere(lerp(A, B, 0.72), 0.2))], color || GRY, 0.22 * op, 'cloud', false, true);
    if (pair !== false) pairOn(`${key}e`, A, B, 0.5, op);
  };
  const lp = (key, P, d, color, op, dots) => {
    if (op < 0.02) return;
    const pts = lobe(P, d, 1.2, 0.34);
    const pr = pts.map(proj);
    const c = proj(add(P, mul(d, 0.8))),
      n = lpOff(P, d).at(0);
    items.push({
      key,
      kind: 'lp',
      ly: 'lp',
      d: pathOf(hull(pr)),
      color,
      op,
      c,
      dots: dots !== false,
      nx: n.x,
      ny: n.y,
      z: pr.reduce((a, q) => a + q.Z, 0) / pr.length + 0.005,
      side: d.y > 0.5 ? 1 : d.y < -0.5 ? -1 : 0
    });
  };
  const siteB = (A, B) => ({
    P: lerp(A, B, 0.5),
    o: bondOff(A, B)
  });
  const siteL = (P, d) => ({
    P: add(P, mul(d, 0.8)),
    o: lpOff(P, d)
  });
  const siteP = (P, N) => ({
    P,
    N: N || UP
  });
  const dotOf = (s, i) => s.N ? {
    P: add(s.P, mul(s.N, i ? -0.55 : 0.55)),
    x: 0,
    y: 0
  } : {
    P: s.P,
    x: s.o.at(i).x,
    y: s.o.at(i).y
  };
  const movePair = (key, a, b, t, op) => [0, 1].forEach(i => {
    const A = dotOf(a, i),
      B = dotOf(b, i);
    edot(`${key}${i}`, lerp(A.P, B.P, t), A.x * (1 - t) + B.x * t, op, A.y * (1 - t) + B.y * t);
  });
  const mixSite = (a, b, t) => ({
    P: lerp(a.P, b.P, t),
    o: [0, 1].map(i => ({
      x: a.o.at(i).x * (1 - t) + b.o.at(i).x * t,
      y: a.o.at(i).y * (1 - t) + b.o.at(i).y * t
    }))
  });
  const pairMove = (key, A, B, d, brk, m, Pm, N, settle) => {
    const st = settle || 0,
      mg = m || 0;
    sigma(`${key}b`, A, B, 1 - brk, ORG, false);
    lp(`${key}o`, A, d, ORG, brk * (1 - mg) * (1 - st), false);
    lp(`${key}s`, A, d, SAL, brk * (1 - mg) * st, false);
    movePair(`${key}e`, mixSite(siteB(A, B), siteL(A, d), brk), siteP(Pm || A, N), mg);
  };
  const lpToBond = (key, A, B, d, t, settle, color) => {
    const st = settle || 0;
    lp(`${key}o`, A, d, color || ORG, 1 - t, false);
    sigma(`${key}n`, A, B, t * (1 - st), ORG, false);
    sigma(`${key}g`, A, B, t * st, GRY, false);
    movePair(`${key}e`, siteL(A, d), siteB(A, B), t);
  };
  const lpToPi = (key, O, d0, dP, f, PU, color) => {
    const dL = unit(lerp(d0, dP, f));
    lp(`${key}l`, O, dL, color || ORG, 1 - f, false);
    movePair(`${key}e`, siteL(O, dL), siteP(PU, dP), f);
  };
  const piToBond = (key, Pm, N, A, B, t, settle) => {
    const st = settle || 0;
    sigma(`${key}n`, A, B, t * (1 - st), ORG, false);
    sigma(`${key}g`, A, B, t * st, GRY, false);
    movePair(`${key}e`, siteP(Pm, N), siteB(A, B), t);
  };
  const toPlane = (a, h1, h2, f) => {
    const vA = cross(a, UP),
      i1 = rotY(a, 120 * deg),
      i2 = rotY(a, -120 * deg),
      iP = dot(i1, vA) > 0 ? i1 : i2,
      iN = dot(i1, vA) > 0 ? i2 : i1,
      hi = dot(h1, vA) >= dot(h2, vA);
    return [unit(lerp(h1, hi ? iP : iN, f)), unit(lerp(h2, hi ? iN : iP, f))];
  };
  const hulls = ch => ch.length === 1 ? [sphere(ch.at(0).c, ch.at(0).r)] : ch.slice(1).map((q, i) => sphere(ch.at(i).c, ch.at(i).r).concat(sphere(q.c, q.r)));
  const piCloud = (key, levels, color, fade, N) => levels.forEach((chains, L) => [1, -1].forEach(sd => {
    const shapes = chains.reduce((acc, ch) => {
      const pts = ch.filter(e => e.r > 0.05).map(e => ({
        c: add(e.P, mul(N || UP, sd * e.h)),
        r: e.r
      }));
      return pts.length ? acc.concat(hulls(pts)) : acc;
    }, []);
    if (shapes.length) cloud(`${key}${L}${sd}`, shapes, color, LV.at(L) * fade, 'pi', false, L === 0);
  }));
  const hole = (key, C, N, r, op) => [1, -1].forEach(sd => cloud(`${key}${sd}`, [sphere(add(C, mul(N || UP, sd * (0.18 + r))), r)], BLUE, op, 'site', true));
  const halo = (key, C, r, op) => cloud(key, [sphere(C, r)], BLUE, 0.32 * op, 'site');
  const pullK = (key, A, B, k, op, N) => {
    const m = lerp(A, B, 0.5);
    pull(key, lerp(m, A, k), lerp(m, B, k), 0.85, op * cl(k * 2), N);
  };
  const pullQ = (key, A, B, qA, qB, op, N) => {
    const d = qA - qB,
      k = Math.min(2.4, Math.abs(d));
    if (k < 0.25 || op < 0.02) return;
    const m = lerp(A, B, 0.5),
      u = mul(sub(B, A), 0.2 * k * Math.sign(d));
    pull(key, sub(m, u), add(m, u), 0.85, op * cl((k - 0.25) * 5), N);
  };
  const nameTag = (key, v, text, dx, dy, anchor) => {
    const q = proj(v);
    items.push({
      key,
      kind: 'tag',
      ly: 'name',
      q,
      text,
      color: quiet,
      dx: dx * OF,
      dy: dy * OF,
      anchor: anchor || 'middle',
      z: 98,
      fs: 11.5
    });
  };
  const pull = (key, A, B, h, op, N) => {
    if (op < 0.02) return;
    [1, -1].forEach(sd => {
      const qa = proj(add(A, mul(N || UP, sd * h))),
        qb = proj(add(B, mul(N || UP, sd * h)));
      items.push({
        key: `${key}${sd}`,
        kind: 'arrow',
        ly: 'pull',
        qa,
        qb,
        op,
        z: (qa.Z + qb.Z) / 2 + 0.01,
        side: sd
      });
    });
  };
  const plane = (key, c, u, v, a, b) => {
    const cs = [add(c, add(mul(u, -a), mul(v, -b))), add(c, add(mul(u, a), mul(v, -b))), add(c, add(mul(u, a), mul(v, b))), add(c, add(mul(u, -a), mul(v, b)))].map(proj);
    items.push({
      key,
      kind: 'plane',
      d: pathOf(cs),
      z: cs.reduce((s, q) => s + q.Z, 0) / 4
    });
  };
  const below = m7 >= 0 ? -1 : 1;
  const render = (corners, box, keep) => {
    const cps = items.filter(t => t.kind === 'chg' && Math.abs(t.val) >= 0.1).map(t => t.q);
    const vis = items.filter(t => (!t.ly || on(t.ly) || t.kind === 'lp' && on('e')) && !(!keep && t.ly === 'chg' && t.kind === 'tag' && cps.some(c => Math.abs(c.X - t.q.X) < 0.5 && Math.abs(c.Y - t.q.Y) < 0.5)));
    const low = t => (t.kind === 'cloud' || t.kind === 'arrow' || t.kind === 'lp') && t.side === below;
    const isLbl = t => t.kind === 'tag' || t.kind === 'hyb' || t.kind === 'curve';
    const rank = k => k === 'curve' ? 1 : k === 'hyb' ? 2 : k === 'chg' ? 3 : 4;
    const dep = t => t.kind === 'e' ? t.q.Z : t.z;
    const ats = items.filter(t => t.kind === 'atom').sort((a, b) => a.z - b.z);
    const radOf = t => t.el === 'H' ? 9 : 16;
    const cut = (q, s) => {
      const at = ats.find(t => Math.abs(t.q.X - q.X) < 0.5 && Math.abs(t.q.Y - q.Y) < 0.5);
      if (!at) return 0;
      const r = radOf(at);
      return Math.sqrt(Math.max(0, r * r - s * s));
    };
    const front = d => {
      const i = ats.findIndex(a => a.z > d);
      return i < 0 ? ats.length : i;
    };
    const first = vis.filter(t => corners && low(t)).sort((a, b) => a.z - b.z);
    const body = vis.filter(t => !(corners && low(t)) && !isLbl(t)).sort((a, b) => dep(a) - dep(b));
    const tops = vis.filter(isLbl).sort((a, b) => rank(a.kind) - rank(b.kind));
    const chgR = t => {
      const a = Math.abs(t.val),
        whole = Math.abs(a - Math.round(a)) < 0.05;
      return Math.max(7 + 8 * Math.min(1, a), whole ? 0 : 13);
    };
    const tw = (s, fs) => Array.from(String(s)).reduce((w, c) => w + (c.charCodeAt(0) > 11904 ? fs : 0.62 * fs), 0);
    const boxAt = (t, dx, dy, anc) => {
      const x = t.q.X + dx,
        y = t.q.Y + dy;
      if (t.kind === 'chg') {
        const r = chgR(t);
        return [x - r, y - r, x + r, y + r];
      }
      if (t.kind === 'hyb') return [x - 2, y - 13, x - 2 + (t.text.length > 3 ? 64 : 30), y + 4];
      const fs = t.fs || 13,
        w = tw(t.text, fs),
        x0 = anc === 'middle' ? x - w / 2 : anc === 'end' ? x - w : x;
      return [x0 - 2, y - fs * 0.9, x0 + w + 2, y + fs * 0.3];
    };
    const clampIn = t => {
      if (!box || t.fixed) return;
      const b = boxAt(t, t.dx, t.dy, t.anchor),
        x0 = box.at(0) + 4,
        y0 = box.at(1) + 4,
        x1 = box.at(0) + box.at(2) - 4,
        y1 = box.at(1) + box.at(3) - 4;
      if (b.at(0) < x0) t.dx += x0 - b.at(0);else if (b.at(2) > x1) t.dx -= b.at(2) - x1;
      if (b.at(1) < y0) t.dy += y0 - b.at(1);else if (b.at(3) > y1) t.dy -= b.at(3) - y1;
    };
    vis.forEach(t => {
      if (t.kind === 'chg') {
        const at = ats.find(a => Math.abs(a.q.X - t.q.X) < 0.5 && Math.abs(a.q.Y - t.q.Y) < 0.5);
        if (at) {
          t.dx = 0;
          t.dy = -(radOf(at) + chgR(t) + 3);
        }
      }
      if (t.kind === 'tag' || t.kind === 'hyb') clampIn(t);
      if (t.kind === 'tag' && t.tq) {
        const b = boxAt(t, t.dx, t.dy, t.anchor),
          lx = Math.max(b.at(0), Math.min(t.tq.X, b.at(2))),
          ly = Math.max(b.at(1), Math.min(t.tq.Y, b.at(3)));
        t.lead = Math.hypot(lx - t.tq.X, ly - t.tq.Y) > 14 ? {
          x1: lx,
          y1: ly
        } : null;
      }
    });
    const draw = t => {
      if (t.kind === 'cloud') return t.dashed ? __ecH("g", {
        key: t.key,
        opacity: t.op
      }, t.ds.map((d, i) => __ecH("path", {
        key: i,
        d: d,
        fill: t.color,
        fillOpacity: "0.3",
        stroke: t.color,
        strokeWidth: "1.8",
        strokeDasharray: "5 4"
      }))) : __ecH("g", {
        key: t.key
      }, __ecH("g", {
        opacity: t.op
      }, t.ds.map((d, i) => __ecH("path", {
        key: i,
        d: d,
        fill: t.color
      }))), t.outline ? __ecH("g", {
        opacity: Math.min(1, t.op * 3)
      }, t.ds.map((d, i) => __ecH("path", {
        key: i,
        d: d,
        fill: "none",
        stroke: t.color,
        strokeWidth: "0.8"
      }))) : null);
      if (t.kind === 'plane') return !on('plane') ? null : __ecH("path", {
        key: t.key,
        d: t.d,
        fill: "var(--ec-tint)",
        fillOpacity: "0.6",
        stroke: "var(--ec-grid)",
        strokeWidth: "1.2"
      });
      if (t.kind === 'lp') return __ecH("g", {
        key: t.key,
        opacity: t.op
      }, on('lp') ? __ecH("path", {
        d: t.d,
        fill: t.color,
        fillOpacity: "0.5",
        stroke: t.color,
        strokeWidth: "1"
      }) : null, on('e') && t.dots ? __ecH("g", null, __ecH("circle", {
        cx: t.c.X + t.nx,
        cy: t.c.Y + t.ny,
        r: "3.3",
        fill: ink
      }), __ecH("circle", {
        cx: t.c.X - t.nx,
        cy: t.c.Y - t.ny,
        r: "3.3",
        fill: ink
      })) : null);
      if (t.kind === 'arrow') return __ecH("g", {
        key: t.key,
        opacity: t.op
      }, __ecH("line", {
        x1: t.qa.X,
        y1: t.qa.Y,
        x2: t.qb.X,
        y2: t.qb.Y,
        stroke: "var(--ec-tint)",
        strokeWidth: "5",
        strokeLinecap: "round"
      }), __ecH("line", {
        x1: t.qa.X,
        y1: t.qa.Y,
        x2: t.qb.X,
        y2: t.qb.Y,
        stroke: PUR,
        strokeWidth: "2.2",
        markerEnd: 'url(#' + MP + 'k-pull)'
      }));
      if (t.kind === 'tag') return __ecH("g", {
        key: t.key
      }, t.lead ? __ecH("line", {
        x1: t.lead.x1,
        y1: t.lead.y1,
        x2: t.tq.X,
        y2: t.tq.Y,
        stroke: t.color,
        strokeWidth: "1.2",
        strokeDasharray: "2 3",
        opacity: "0.8"
      }) : null, __ecH("text", {
        x: t.q.X + t.dx,
        y: t.q.Y + t.dy,
        textAnchor: t.anchor,
        fontSize: t.fs || 13,
        fontWeight: "600",
        fill: t.color,
        stroke: "var(--ec-tint)",
        strokeWidth: "4",
        paintOrder: "stroke"
      }, t.text));
      if (t.kind === 'curve') return __ecH("path", {
        key: t.key,
        d: t.d,
        fill: "none",
        stroke: t.color,
        strokeWidth: "2.3",
        strokeLinecap: "round",
        opacity: t.op,
        strokeDasharray: t.dashed ? '6 5' : 'none',
        markerEnd: t.color === RED ? 'url(#' + MP + 'k-red)' : 'url(#' + MP + 'k-org)'
      });
      if (t.kind === 'e') return __ecH("circle", {
        key: t.key,
        cx: t.q.X + t.dx,
        cy: t.q.Y + t.dy,
        r: "3.3",
        fill: ink,
        opacity: t.op
      });
      if (t.kind === 'chg') {
        const a = Math.abs(t.val),
          sg = t.val < 0 ? '−' : '+',
          lab = Math.abs(a - Math.round(a)) < 0.05 ? `${sg}${Math.round(a)}` : `${sg}${a.toFixed(1)}`,
          rr = Math.max(7 + 8 * Math.min(1, a), lab.length > 2 ? 13 : 0),
          col = t.val < 0 ? RED : BLUE;
        return __ecH("g", {
          key: t.key
        }, __ecH("circle", {
          cx: t.q.X + t.dx,
          cy: t.q.Y + t.dy,
          r: rr,
          fill: col,
          fillOpacity: "0.16",
          stroke: col,
          strokeWidth: "1.6"
        }), __ecH("text", {
          x: t.q.X + t.dx,
          y: t.q.Y + t.dy + 4.5,
          textAnchor: "middle",
          fontSize: lab.length > 2 ? 10.5 : 13,
          fontWeight: "700",
          fill: col
        }, lab));
      }
      if (t.kind === 'hyb') return __ecH("g", {
        key: t.key
      }, __ecH("rect", {
        x: t.q.X + t.dx - 2,
        y: t.q.Y + t.dy - 13,
        width: t.text.length > 3 ? 64 : 30,
        height: "17",
        rx: "8",
        fill: "var(--ec-tint)",
        stroke: ink,
        strokeWidth: "0.8"
      }), __ecH("text", {
        x: t.q.X + t.dx + (t.text.length > 3 ? 30 : 13),
        y: t.q.Y + t.dy,
        textAnchor: "middle",
        fontSize: "11.5",
        fontWeight: "600",
        fill: ink
      }, t.text));
      if (t.kind === 'bond') {
        const dx = t.qb.X - t.qa.X,
          dy = t.qb.Y - t.qa.Y,
          L = Math.max(1, Math.hypot(dx, dy)),
          ux = dx / L,
          uy = dy / L;
        const seg = s => {
          const a = cut(t.qa, s),
            b = cut(t.qb, s);
          return L - a - b > 0.5 ? {
            x1: t.qa.X + ux * a - uy * s,
            y1: t.qa.Y + uy * a + ux * s,
            x2: t.qb.X - ux * b - uy * s,
            y2: t.qb.Y - uy * b + ux * s
          } : null;
        };
        if (t.order === 2) {
          const p1 = seg(5),
            p2 = seg(-5);
          return __ecH("g", {
            key: t.key,
            stroke: ink,
            strokeWidth: "3.4",
            opacity: t.op
          }, p1 ? __ecH("line", {
            x1: p1.x1,
            y1: p1.y1,
            x2: p1.x2,
            y2: p1.y2
          }) : null, p2 ? __ecH("line", {
            x1: p2.x1,
            y1: p2.y1,
            x2: p2.x2,
            y2: p2.y2,
            opacity: t.dash ? 1 : t.o2,
            strokeDasharray: t.dash ? '13 7' : 'none'
          }) : null);
        }
        const p0 = seg(0);
        return p0 ? __ecH("line", {
          key: t.key,
          x1: p0.x1,
          y1: p0.y1,
          x2: p0.x2,
          y2: p0.y2,
          stroke: ink,
          strokeWidth: "4",
          opacity: t.dash ? 1 : t.op,
          strokeDasharray: t.dash ? '14 8' : 'none'
        }) : null;
      }
      const sb = on('name') ? t.sub : null;
      const rad = radOf(t),
        isH = t.el === 'H',
        col = t.el === 'O' ? RED : ink;
      return __ecH("g", {
        key: t.key
      }, __ecH("circle", {
        cx: t.q.X,
        cy: t.q.Y,
        r: rad,
        fill: "var(--ec-tint)",
        stroke: col,
        strokeWidth: t.el === 'O' ? 2.6 : 2
      }), __ecH("text", {
        x: t.q.X - (sb ? 4 : 0),
        y: t.q.Y + (isH ? 5 : sb ? 5.5 : 6),
        textAnchor: "middle",
        fontSize: isH ? 14 : sb ? 16 : 18,
        fontWeight: "700",
        fill: col
      }, t.label), sb ? __ecH("text", {
        x: t.q.X + 7,
        y: t.q.Y + 9,
        textAnchor: "middle",
        fontSize: "11",
        fontWeight: "700",
        fill: ink
      }, sb) : null);
    };
    const mc = n => __ecH("g", null, __ecH("rect", {
      x: "-3000",
      y: "-3000",
      width: "8000",
      height: "8000",
      fill: "white"
    }), ats.slice(n).map(a => __ecH("circle", {
      key: a.key,
      cx: a.q.X,
      cy: a.q.Y,
      r: radOf(a),
      fill: "black"
    })));
    const masks = __ecH("g", null, ats.map((a, n) => __ecH("mask", {
      key: n,
      id: MP + 'm' + n,
      maskUnits: "userSpaceOnUse",
      x: "-3000",
      y: "-3000",
      width: "8000",
      height: "8000"
    }, mc(n))));
    const wrap = (t, n) => n < ats.length ? __ecH("g", {
      key: t.key,
      mask: MK.at(n)
    }, draw(t)) : draw(t);
    return __ecH("g", {
      clipPath: box ? 'url(#' + MP + 'clip)' : undefined
    }, box ? __ecH("clipPath", {
      id: MP + 'clip'
    }, __ecH("rect", {
      x: box.at(0),
      y: box.at(1),
      width: box.at(2),
      height: box.at(3)
    })) : null, __ecH("defs", null, masks), first.map(t => wrap(t, front(t.z))), corners && on('plane') ? __ecH("g", {
      mask: ats.length ? MK.at(0) : undefined
    }, __ecH("path", {
      d: pathOf(corners.map(proj)),
      fill: "var(--ec-tint)",
      fillOpacity: "0.5",
      stroke: "var(--ec-grid)",
      strokeWidth: "1.2"
    })) : null, body.map(t => wrap(t, front(dep(t)))), tops.map(draw));
  };
  const defs = __ecH("defs", null, __ecH("marker", {
    id: MP + 'k-org',
    viewBox: "0 0 10 10",
    refX: "8",
    refY: "5",
    markerWidth: "5",
    markerHeight: "5",
    orient: "auto-start-reverse"
  }, __ecH("path", {
    d: "M0 0L10 5L0 10z",
    fill: ORG
  })), __ecH("marker", {
    id: MP + 'k-red',
    viewBox: "0 0 10 10",
    refX: "8",
    refY: "5",
    markerWidth: "5",
    markerHeight: "5",
    orient: "auto-start-reverse"
  }, __ecH("path", {
    d: "M0 0L10 5L0 10z",
    fill: RED
  })), __ecH("marker", {
    id: MP + 'k-pull',
    viewBox: "0 0 10 10",
    refX: "9",
    refY: "5",
    markerWidth: "5",
    markerHeight: "5",
    orient: "auto-start-reverse"
  }, __ecH("path", {
    d: "M0 0L10 5L0 10z",
    fill: PUR
  })));
  const wTag = w => w >= 1 ? '主要' : w >= 0.4 ? '重要' : w >= 0.1 ? '次要' : '很小';
  const pcOrder = (f, i, j) => f.pc.some(pc => pc.t === 'b' && (pc.i === i && pc.j === j || pc.i === j && pc.j === i)) ? 1 : 0;
  const mid2 = (a, b, t) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t
  });
  const bulge = (a, b, c, k) => {
    const m = mid2(a, b, 0.5),
      L = Math.max(1e-6, Math.hypot(m.x - c.x, m.y - c.y));
    return {
      x: m.x + (m.x - c.x) / L * k,
      y: m.y + (m.y - c.y) / L * k
    };
  };
  const pcC2 = (pts, pc) => pc.t === 'l' ? pts.at(pc.i) : mid2(pts.at(pc.i), pts.at(pc.j), 0.5);
  const formArr2 = (pts, fa, fb, op, c) => op < 0.03 ? [] : fa.pc.filter((pc, j) => {
    const b = fb.pc.at(j);
    return !(pc.t === b.t && pc.i === b.i && pc.j === b.j);
  }).map(pc => {
    const b = fb.pc.at(fa.pc.indexOf(pc)),
      A = pcC2(pts, pc),
      B = pcC2(pts, b);
    return [A, B, bulge(A, B, c, 1.0), op];
  });
  const formMarks2 = (n, fa, fb, fr, moff) => Array.from({
    length: n
  }, (_, i) => i).reduce((acc, i) => {
    const qa = fa.q.at(i),
      qb = fb.q.at(i);
    if (qa !== 0) acc.push([i, Math.sign(qa), fa === fb ? 1 : 1 - fr, moff.at(i).at(0), moff.at(i).at(1)]);
    if (qb !== 0 && fb !== fa) acc.push([i, Math.sign(qb), fr, moff.at(i).at(0), moff.at(i).at(1)]);
    return acc;
  }, []);
  const sk = (key, ox, oy, sc, pts, bonds, labs, marks, arrs) => {
    const Q = i => typeof i === 'number' ? pts.at(i) : i;
    const X = v => ox + sc * v.x,
      Y = v => oy + sc * v.y;
    const has = i => typeof i === 'number' && labs.some(l => l.at(0) === i);
    return __ecH("g", {
      key: key
    }, bonds.map((b, k) => {
      const A = Q(b.at(0)),
        B = Q(b.at(1)),
        o2 = b.at(2) || 0,
        cen = b.at(3),
        op = b.at(4) === undefined ? 1 : b.at(4);
      if (op < 0.03) return null;
      const ax = X(A),
        ay = Y(A),
        bx = X(B),
        by = Y(B),
        L = Math.max(1, Math.hypot(bx - ax, by - ay)),
        ux = (bx - ax) / L,
        uy = (by - ay) / L,
        s0 = has(b.at(0)) ? 5.5 : 0,
        s1 = has(b.at(1)) ? 5.5 : 0;
      let nx = -uy,
        ny = ux;
      if (cen) {
        const cx = X(cen) - (ax + bx) / 2,
          cy = Y(cen) - (ay + by) / 2;
        if (nx * cx + ny * cy < 0) {
          nx = -nx;
          ny = -ny;
        }
      }
      const t0 = Math.max(s0, L * 0.16),
        t1 = Math.max(s1, L * 0.16);
      return __ecH("g", {
        key: k,
        opacity: op
      }, __ecH("line", {
        x1: ax + ux * s0,
        y1: ay + uy * s0,
        x2: bx - ux * s1,
        y2: by - uy * s1,
        stroke: ink,
        strokeWidth: "1.4",
        strokeDasharray: b.at(5) ? '3 2' : 'none'
      }), o2 > 0.02 ? __ecH("line", {
        x1: ax + ux * t0 + nx * 3.4,
        y1: ay + uy * t0 + ny * 3.4,
        x2: bx - ux * t1 + nx * 3.4,
        y2: by - uy * t1 + ny * 3.4,
        stroke: ink,
        strokeWidth: "1.4",
        opacity: o2,
        strokeDasharray: o2 < 0.97 ? '3 2' : 'none'
      }) : null);
    }), arrs.map((a, k) => {
      const P0 = Q(a.at(0)),
        P1 = Q(a.at(1)),
        C = a.at(2),
        s = mid2(P0, C, 0.12),
        e = mid2(P1, C, 0.12);
      return __ecH("path", {
        key: `a${k}`,
        d: `M${X(s).toFixed(1)} ${Y(s).toFixed(1)}Q${X(C).toFixed(1)} ${Y(C).toFixed(1)} ${X(e).toFixed(1)} ${Y(e).toFixed(1)}`,
        fill: "none",
        stroke: a.at(4) || ORG,
        strokeWidth: "1.5",
        strokeDasharray: a.at(5) ? '4 3' : 'none',
        opacity: a.at(3),
        markerEnd: a.at(4) ? 'url(#' + MP + 'k-red)' : 'url(#' + MP + 'k-org)'
      });
    }), labs.map((l, k) => {
      const P = Q(l.at(0));
      return __ecH("text", {
        key: `l${k}`,
        x: X(P),
        y: Y(P) + 3.8,
        textAnchor: l.at(3) || 'middle',
        fontSize: "11",
        fontWeight: "700",
        fill: l.at(2) || ink,
        stroke: "var(--ec-tint)",
        strokeWidth: "3",
        paintOrder: "stroke"
      }, l.at(1));
    }), marks.map((m, k) => {
      const P = Q(m.at(0)),
        op = m.at(2);
      if (op < 0.05) return null;
      const cx = X(P) + m.at(3),
        cy = Y(P) + m.at(4);
      if (m.at(1) === 0) return __ecH("g", {
        key: `m${k}`,
        opacity: op
      }, __ecH("circle", {
        cx: cx - 2.6,
        cy: cy,
        r: "1.4",
        fill: ink
      }), __ecH("circle", {
        cx: cx + 2.6,
        cy: cy,
        r: "1.4",
        fill: ink
      }));
      const col = m.at(1) < 0 ? RED : BLUE;
      return __ecH("g", {
        key: `m${k}`,
        opacity: op
      }, __ecH("circle", {
        cx: cx,
        cy: cy,
        r: "5.4",
        fill: col,
        fillOpacity: "0.14",
        stroke: col,
        strokeWidth: "1.1"
      }), __ecH("text", {
        x: cx,
        y: cy + 3.4,
        textAnchor: "middle",
        fontSize: "10",
        fontWeight: "700",
        fill: col
      }, m.at(1) < 0 ? '−' : '+'));
    }));
  };
  const winBox = (key, x, y, w, h, title, kids) => __ecH("g", {
    key: key
  }, __ecH("rect", {
    x: x,
    y: y,
    width: w,
    height: h,
    rx: "10",
    fill: "var(--ec-tint)",
    stroke: "var(--ec-grid)",
    strokeWidth: "1.2"
  }), __ecH("text", {
    x: x + 12,
    y: y + 18,
    fontSize: "12",
    fontWeight: "600",
    fill: quiet
  }, title), kids);
  const gPanel = (x0, y0, w, h, cfg, s) => {
    const px0 = x0 + 40,
      px1 = x0 + w - 16,
      py0 = y0 + 34,
      py1 = y0 + h - 26;
    const G = u => cfg.g0 + (cfg.g1 - cfg.g0) * u * u * (3 - 2 * u) + cfg.humps.reduce((a, hp) => {
      const z = (u - hp.at(0)) / hp.at(2);
      return a + hp.at(1) * Math.exp(-z * z);
    }, 0);
    const gx = u => px0 + (px1 - px0) * u,
      gy = v => py1 - (v - cfg.lo) / (cfg.hi - cfg.lo) * (py1 - py0);
    const d = 'M' + Array.from({
      length: 61
    }, (_, i) => i / 60).map(u => `${gx(u).toFixed(1)},${gy(G(u)).toFixed(1)}`).join('L');
    const bw = Array.from(cfg.badge).length * 11 + 16,
      hx = gx(cfg.humps.at(0).at(0)),
      hiY = gy(G(cfg.humps.at(0).at(0)));
    return winBox('gwin', x0, y0, w, h, cfg.title, __ecH("g", null, __ecH("rect", {
      x: x0 + w - bw - 10,
      y: y0 + 6,
      width: bw,
      height: "18",
      rx: "9",
      fill: cfg.bcol,
      fillOpacity: "0.14",
      stroke: cfg.bcol,
      strokeWidth: "1"
    }), __ecH("text", {
      x: x0 + w - 10 - bw / 2,
      y: y0 + 19,
      textAnchor: "middle",
      fontSize: "11",
      fontWeight: "700",
      fill: cfg.bcol
    }, cfg.badge), __ecH("line", {
      x1: px0,
      y1: gy(cfg.g0),
      x2: px1,
      y2: gy(cfg.g0),
      stroke: "var(--ec-grid)",
      strokeWidth: "1",
      strokeDasharray: "3 3"
    }), __ecH("text", {
      x: px0 - 6,
      y: gy(cfg.g0) + 4,
      textAnchor: "end",
      fontSize: "10.5",
      fill: quiet
    }, cfg.zl === undefined ? '0' : cfg.zl), (cfg.ticks || []).map(v => __ecH("g", {
      key: v
    }, __ecH("line", {
      x1: px0,
      y1: gy(v),
      x2: px1,
      y2: gy(v),
      stroke: "var(--ec-grid)",
      strokeWidth: "1",
      strokeDasharray: "2 4",
      strokeOpacity: "0.7"
    }), __ecH("text", {
      x: px0 - 6,
      y: gy(v) + 4,
      textAnchor: "end",
      fontSize: "10",
      fill: quiet
    }, '+' + v))), __ecH("text", {
      x: px1,
      y: gy(cfg.g1) - 7,
      textAnchor: "end",
      fontSize: "10.5",
      fontWeight: "700",
      fill: cfg.bcol
    }, cfg.endLab), __ecH("path", {
      d: d,
      fill: "none",
      stroke: quiet,
      strokeWidth: "2"
    }), __ecH("text", {
      "data-claude-text-id": "g-note",
      x: hx,
      y: hiY - 4,
      textAnchor: "middle",
      fontSize: "9.5",
      fill: quiet
    }, "山高示意"), __ecH("circle", {
      cx: gx(s),
      cy: gy(G(s)),
      r: "5",
      fill: PUR,
      stroke: "var(--ec-tint)",
      strokeWidth: "1.5"
    }), __ecH("text", {
      x: px0,
      y: py1 + 17,
      fontSize: "10.5",
      fill: quiet
    }, cfg.left), __ecH("text", {
      x: px1,
      y: py1 + 17,
      textAnchor: "end",
      fontSize: "10.5",
      fill: quiet
    }, cfg.right), cfg.mid ? __ecH("text", {
      x: gx(cfg.mid.at(0)),
      y: py1 + 17,
      textAnchor: "middle",
      fontSize: "10.5",
      fill: quiet
    }, cfg.mid.at(1)) : null));
  };
  const eRulerV = (x0, y0, w, h, cfg) => {
    const ax = x0 + 52,
      ty = y0 + 40,
      by = y0 + h - 40,
      xr = x0 + w - 20;
    const ey = E => ty + (by - ty) * (E - cfg.lo) / (cfg.hi - cfg.lo);
    const yd = ey(cfg.cp.at(cfg.don).E),
      ya = ey(cfg.cp.at(cfg.acc).E),
      af = cfg.after,
      y1 = ey(af.E0),
      y2 = ey(af.E1);
    return winBox('ewin', x0, y0, w, h, cfg.title, __ecH("g", null, __ecH("text", {
      x: ax + 18,
      y: y0 + 36,
      fontSize: "10.5",
      fill: quiet
    }, cfg.head), __ecH("line", {
      x1: ax,
      y1: ty,
      x2: ax,
      y2: by,
      stroke: quiet,
      strokeWidth: "1.4"
    }), cfg.ticks.map((E, k) => __ecH("g", {
      key: k
    }, __ecH("line", {
      x1: ax - 6,
      y1: ey(E),
      x2: ax,
      y2: ey(E),
      stroke: quiet,
      strokeWidth: "1"
    }), __ecH("text", {
      x: ax - 9,
      y: ey(E) + 3.5,
      textAnchor: "end",
      fontSize: "10",
      fill: quiet
    }, cfg.tl.at(k)))), cfg.cp.map((c, k) => {
      const hot = k === cfg.don || k === cfg.acc,
        on2 = hot || c.ref,
        yc = ey(c.E),
        ly = c.ly === undefined ? yc : ey(c.ly),
        col = on2 ? ink : quiet;
      return __ecH("g", {
        key: `c${k}`,
        opacity: on2 ? 1 : 0.5
      }, c.R ? __ecH("rect", {
        x: ax - 5,
        y: ey(c.R.at(0)),
        width: "10",
        height: Math.max(3, ey(c.R.at(1)) - ey(c.R.at(0))),
        rx: "3",
        fill: GOOD,
        fillOpacity: "0.3",
        stroke: GOOD,
        strokeWidth: "1"
      }) : __ecH("line", {
        x1: ax,
        y1: yc,
        x2: ax + 6,
        y2: yc,
        stroke: col,
        strokeWidth: hot ? 2.2 : 1.4
      }), __ecH("line", {
        x1: c.R ? ax + 5 : ax + 6,
        y1: c.R ? ly : yc,
        x2: ax + 13,
        y2: ly,
        stroke: col,
        strokeWidth: hot ? 2.2 : 1.4
      }), __ecH("text", {
        x: ax + 18,
        y: ly + 4,
        fontSize: hot ? 11 : 10.5,
        fontWeight: hot ? 700 : c.ref ? 600 : 400,
        fill: col
      }, c.eq));
    }), __ecH("line", {
      x1: xr - 36,
      y1: yd,
      x2: xr - 6,
      y2: yd,
      stroke: quiet,
      strokeWidth: "1",
      strokeDasharray: "2 3"
    }), __ecH("line", {
      x1: xr - 36,
      y1: ya,
      x2: xr - 6,
      y2: ya,
      stroke: quiet,
      strokeWidth: "1",
      strokeDasharray: "2 3"
    }), __ecH("line", {
      x1: xr - 50,
      y1: y2,
      x2: xr - 6,
      y2: y2,
      stroke: quiet,
      strokeWidth: "1",
      strokeDasharray: "2 3"
    }), cfg.adj ? __ecH("g", null, __ecH("line", {
      x1: xr + 8,
      y1: ey(cfg.adj.E0),
      x2: xr + 8,
      y2: ey(cfg.adj.E1) - 6,
      stroke: GOOD,
      strokeWidth: "1.8"
    }), __ecH("path", {
      d: `M${xr + 3.5},${ey(cfg.adj.E1) - 7}L${xr + 12.5},${ey(cfg.adj.E1) - 7}L${xr + 8},${ey(cfg.adj.E1)}Z`,
      fill: GOOD
    }), __ecH("line", {
      x1: xr,
      y1: ey(cfg.adj.E0),
      x2: xr + 8,
      y2: ey(cfg.adj.E0),
      stroke: GOOD,
      strokeWidth: "1.4"
    }), __ecH("text", {
      x: xr + 2,
      y: (ey(cfg.adj.E0) + ey(cfg.adj.E1)) / 2 + 4,
      textAnchor: "end",
      fontSize: "10.5",
      fontWeight: "700",
      fill: GOOD
    }, cfg.adj.t)) : null, Math.abs(ya - yd) > 14 ? __ecH("line", {
      x1: xr,
      y1: yd,
      x2: xr,
      y2: ya + (ya < yd ? 5 : -5),
      stroke: cfg.bcol,
      strokeWidth: "2.4",
      markerEnd: cfg.mk
    }) : null, __ecH("line", {
      x1: xr - 22,
      y1: y1 + 4,
      x2: xr - 22,
      y2: y2 - 5,
      stroke: ORG,
      strokeWidth: "2.2",
      strokeDasharray: "6 4",
      markerEnd: 'url(#' + MP + 'k-org)'
    }), __ecH("text", {
      x: xr - 30,
      y: (y1 + y2) / 2,
      textAnchor: "end",
      fontSize: "11",
      fontWeight: "700",
      fill: ORG
    }, af.t1), __ecH("text", {
      x: xr - 30,
      y: (y1 + y2) / 2 + 16,
      textAnchor: "end",
      fontSize: "10.5",
      fill: quiet
    }, af.t2), __ecH("text", {
      x: x0 + 12,
      y: y0 + h - 12,
      fontSize: "10.5",
      fontWeight: "600",
      fill: cfg.bcol
    }, cfg.note)));
  };
  return {
    proj,
    hull,
    pathOf,
    PUR,
    ink,
    sideOf,
    cloud,
    atom,
    bond,
    projD,
    tag,
    delta,
    hyb,
    curve,
    edot,
    bondOff,
    lpOff,
    pairOn,
    chg,
    sigma,
    lp,
    siteB,
    siteL,
    siteP,
    dotOf,
    movePair,
    mixSite,
    pairMove,
    lpToBond,
    lpToPi,
    piToBond,
    toPlane,
    hulls,
    piCloud,
    hole,
    halo,
    pullK,
    pullQ,
    nameTag,
    pull,
    plane,
    render,
    defs,
    wTag,
    pcOrder,
    mid2,
    bulge,
    pcC2,
    formArr2,
    formMarks2,
    sk,
    winBox,
    gPanel,
    eRulerV,
    ORG,
    BLUE,
    RED,
    GOOD,
    SAL,
    GRY,
    quiet,
    items
  };
}
// ---------- JSON scene compiler ----------
// A scene describes atoms, bonds, electron pairs, π systems, charges … as values or
// tracks ([[t, value], …], t = slider progress 0–1). compileScene turns it into a
// low-level model { build(k, s), panels(k, s), … } that the controller runs.
const BLEN = 1.65;
const ez = x => x * x * (3 - 2 * x);
const isTrack = v => Array.isArray(v) && v.length > 0 && Array.isArray(v[0]) && v[0].length === 2 && typeof v[0][0] === 'number';
const seg = (T, p) => {
  if (p <= T[0][0]) return [0, 0, 0];
  const n = T.length - 1;
  if (p >= T[n][0]) return [n, n, 0];
  for (let i = 0; i < n; i += 1) if (p >= T[i][0] && p <= T[i + 1][0]) { const d = T[i + 1][0] - T[i][0]; return [i, i + 1, d > 0 ? (p - T[i][0]) / d : 1]; }
  return [n, n, 0];
};
// numeric track, eased inside each segment
const num = (v, p, def) => {
  if (v === undefined || v === null) return def;
  if (!isTrack(v)) return typeof v === 'number' ? v : def;
  const [i, j, u] = seg(v, p);
  return v[i][1] + (v[j][1] - v[i][1]) * ez(u);
};
// step track (strings): value changes when p reaches the next key
const step = (v, p, def) => {
  if (v === undefined || v === null) return def;
  if (!isTrack(v)) return v;
  let out = v[0][1];
  v.forEach(e => { if (p >= e[0] - 1e-9) out = e[1]; });
  return out;
};
// [[t, text, color?], …] list: last entry whose t ≤ p
const pick = (list, p) => {
  if (!list) return null;
  if (!Array.isArray(list)) return [0, list];
  let out = null;
  list.forEach(e => { if (p >= e[0] - 1e-9) out = e; });
  return out;
};
// visible window t: [a, b] with optional fades
const winOp = (t, p, rise, fall) => {
  if (!t) return 1;
  const a = t[0], b = t[1] === undefined ? 1 : t[1];
  const r = a <= 0 ? 1 : MATH.cl((p - a) / (rise || 0.08));
  const f = b >= 1 ? 1 : 1 - MATH.cl((p - b) / (fall || 0.15));
  return r * f;
};
const inWin = (t, p) => !t || (p >= t[0] - 1e-9 && p <= (t[1] === undefined ? 1 : t[1]) + 1e-9);

const parsePlace = pl => {
  if (!pl) return null;
  if (typeof pl === 'string') {
    const m = pl.match(/^(bond|lp|pi|p):([^-]+)(?:-(.+))?$/);
    if (!m) throw new Error('ECloud: bad place "' + pl + '"');
    if (m[1] === 'bond') return { t: 'bond', a: m[2], b: m[3] };
    if (m[1] === 'pi') return { t: 'pi', a: m[2], b: m[3], f: 0.5 };
    if (m[1] === 'lp') return { t: 'lp', a: m[2], dir: 'auto' };
    return { t: 'p', a: m[2] };
  }
  if (pl.bond) return { t: 'bond', a: pl.bond[0], b: pl.bond[1] };
  if (pl.pi) return { t: 'pi', a: pl.pi[0], b: pl.pi[1], f: pl.f === undefined ? 0.5 : pl.f };
  if (pl.lp) return { t: 'lp', a: pl.lp, dir: pl.dir || 'auto' };
  if (pl.p) return { t: 'p', a: pl.p };
  if (pl.atom) return { t: 'atom', a: pl.atom };
  if (pl.xyz) return { t: 'xyz', v: pl.xyz };
  throw new Error('ECloud: bad place ' + JSON.stringify(pl));
};
const COLORS = k => ({ red: k.RED, green: k.GOOD, good: k.GOOD, orange: k.ORG, blue: k.BLUE, purple: k.PUR, quiet: k.quiet, gray: k.GRY, ink: k.ink, salmon: k.SAL });
const colorOf = (k, c, def) => (c && COLORS(k)[c]) || c || def;

function prepareTab(T) {
  T.atoms = T.atoms || [];
  T.ids = {};
  T.atoms.forEach((a, i) => { if (!a.id) throw new Error('ECloud: every atom needs an id'); T.ids[a.id] = i; });
  T.bonds = T.bonds || [];
  T.bonds.forEach(b => { if (!(b.a in T.ids) || !(b.b in T.ids)) throw new Error('ECloud: bond to unknown atom ' + b.a + '-' + b.b); });
  T.pairs = (T.pairs || []).map((pr, i) => {
    const path = pr.path ? pr.path.map(e => [e[0], parsePlace(e[1])]) : [[0, parsePlace(pr.at)]];
    // an lp right after a bond on the same atom points toward the partner's starting spot
    path.forEach((e, j) => {
      const pl = e[1];
      if (pl.t === 'lp' && pl.dir === 'auto' && j > 0) {
        const pv = path[j - 1][1];
        if (pv.t === 'bond' && (pv.a === pl.a || pv.b === pl.a)) pl.dir = { toward: pv.a === pl.a ? pv.b : pv.a, at: path[j - 1][0] };
      }
      if (pl.t === 'lp' && pl.dir === 'auto' && j < path.length - 1) {
        const nx = path[j + 1][1];
        if (nx.t === 'bond' && (nx.a === pl.a || nx.b === pl.a)) pl.dir = { toward: nx.a === pl.a ? nx.b : nx.a };
      }
    });
    return { key: pr.id || ('pr' + i), path, color: pr.color, settle: pr.settle === undefined ? 0.15 : pr.settle, show: pr.show };
  });
  T.pi = T.pi || [];
  T.arrows = T.arrows || [];
  T.notes = T.notes || [];
  T.slider = Object.assign({ label: '', stages: null }, T.slider || {});
  return T;
}

function sceneFrame(T, k, p) {
  const { V, add, sub, mul, lerp, unit, UP, ang, rotY, sp3 } = MATH;
  const memo = {};
  const W = v => V(v[0] * BLEN, (v[2] || 0) * BLEN, -v[1] * BLEN);
  const resolve = (spec, depth, tt) => {
    if (depth > 40) throw new Error('ECloud: position specs refer to each other in a loop');
    if (Array.isArray(spec)) return W(spec);
    const R = id => Pt(id, tt, depth + 1);
    const len = (spec.len === undefined ? 1.09 : spec.len) * BLEN;
    if (spec.mid) return lerp(R(spec.mid[0]), R(spec.mid[1]), spec.f === undefined ? 0.5 : spec.f);
    if (spec.from === undefined) throw new Error('ECloud: bad position ' + JSON.stringify(spec));
    const A = R(spec.from);
    if (spec.angle !== undefined) return add(A, ang(spec.angle, len));
    if (spec.tet !== undefined) return add(A, mul(sp3(unit(sub(R(spec.tet), A)), spec.phi || 0), len));
    if (spec.tri !== undefined) return add(A, mul(rotY(unit(sub(R(spec.tri), A)), (spec.side === -1 ? -120 : 120) * Math.PI / 180), len));
    if (spec.dir !== undefined) return add(A, mul(unit(W(spec.dir)), len));
    if (spec.toward !== undefined) return add(A, mul(unit(sub(R(spec.toward), A)), len));
    throw new Error('ECloud: bad position ' + JSON.stringify(spec));
  };
  const Pt = (id, tt, depth) => {
    const key = id + '@' + tt;
    if (memo[key]) return memo[key];
    const a = T.atoms[T.ids[id]];
    if (!a) throw new Error('ECloud: unknown atom "' + id + '"');
    const v = a.pos;
    let r;
    if (!isTrack(v)) r = resolve(v, depth || 0, tt);
    else { const [i, j, u] = seg(v, tt); r = i === j ? resolve(v[i][1], depth || 0, tt) : lerp(resolve(v[i][1], depth || 0, tt), resolve(v[j][1], depth || 0, tt), ez(u)); }
    memo[key] = r;
    return r;
  };
  const P = id => Pt(id, p, 0);
  const bondOrder = b => num(b.order === undefined ? 1 : b.order, p, 1);
  const neighbors = id => T.bonds.filter(b => (b.a === id || b.b === id) && bondOrder(b) > 0.5).map(b => (b.a === id ? b.b : b.a));
  const dirOf = (spec, id) => {
    const A = P(id);
    if (spec === 'up') return UP;
    if (spec === 'down') return mul(UP, -1);
    if (Array.isArray(spec)) return unit(W(spec));
    if (spec && spec.angle !== undefined) return ang(spec.angle, 1);
    if (spec && spec.toward !== undefined) { const tt = spec.at === undefined ? p : spec.at; return unit(sub(Pt(spec.toward, tt), Pt(id, tt))); }
    if (spec && spec.tet !== undefined) return sp3(unit(sub(P(spec.tet), A)), spec.phi || 0);
    if (spec && spec.tri !== undefined) return rotY(unit(sub(P(spec.tri), A)), (spec.side === -1 ? -120 : 120) * Math.PI / 180);
    const nb = neighbors(id);
    if (!nb.length) return UP;
    let s = V(0, 0, 0);
    nb.forEach(n => { s = add(s, unit(sub(P(n), A))); });
    const L = Math.hypot(s.x, s.z);
    return L < 1e-3 ? UP : V(-s.x / L, 0, -s.z / L);
  };
  return { P, Pt, W, dirOf, bondOrder, neighbors };
}

function buildTab(T, k, s) {
  const p = s.p;
  const { add, sub, mul, lerp, unit, UP, cl, cross, V } = MATH;
  const F = sceneFrame(T, k, p);
  const P = F.P;
  const occupied = {};
  const bkey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
  // ---- electron pairs ----
  const site = pl => {
    if (pl.t === 'bond') return k.siteB(P(pl.a), P(pl.b));
    if (pl.t === 'lp') return k.siteL(P(pl.a), F.dirOf(pl.dir, pl.a));
    if (pl.t === 'pi') return k.siteP(lerp(P(pl.a), P(pl.b), pl.f), UP);
    return k.siteP(P(pl.a), UP);
  };
  const cloudAt = (key, pl, color, op, dirOverride) => {
    if (op < 0.02) return;
    if (pl.t === 'bond') { k.sigma(key, P(pl.a), P(pl.b), op, color, false); return; }
    if (pl.t === 'lp') k.lp(key, P(pl.a), dirOverride || F.dirOf(pl.dir, pl.a), color, op, false);
  };
  const rest = pl => (pl.t === 'lp' ? k.SAL : k.GRY);
  T.pairs.forEach(pr => {
    const showOp = num(pr.show, p, 1);
    if (showOp < 0.02) return;
    const path = pr.path, n = path.length - 1;
    const key = pr.key;
    if (n === 0) {
      const pl = path[0][1];
      if (pl.t === 'lp') k.lp(key + 'l', P(pl.a), F.dirOf(pl.dir, pl.a), colorOf(k, pr.color, k.SAL), showOp, true);
      else if (pl.t === 'bond') { occupied[bkey(pl.a, pl.b)] = 1; k.sigma(key + 's', P(pl.a), P(pl.b), showOp, colorOf(k, pr.color, k.GRY), true); }
      else { const st = site(pl); k.movePair(key + 'e', st, st, 0, showOp); }
      return;
    }
    const flow = colorOf(k, pr.color, k.ORG);
    path.forEach(e => { if (e[1].t === 'bond') occupied[bkey(e[1].a, e[1].b)] = 1; });
    const t0 = path[0][0], tN = path[n][0];
    if (p <= t0) {
      const pl = path[0][1];
      cloudAt(key + 'c0', pl, flow, showOp);
      const st = site(pl); k.movePair(key + 'e', st, st, 0, showOp);
      return;
    }
    if (p >= tN) {
      const pl = path[n][1];
      const sv = pr.settle > 0 ? cl((p - tN) / pr.settle) : 1;
      cloudAt(key + 'cf', pl, flow, showOp * (1 - sv));
      cloudAt(key + 'cr', pl, rest(pl), showOp * sv);
      const st = site(pl);
      k.movePair(key + 'e', st, st, 0, showOp);
      return;
    }
    let i = 0;
    while (i < n && !(p >= path[i][0] && p <= path[i + 1][0])) i += 1;
    const X = path[i][1], Y = path[i + 1][1];
    const d = path[i + 1][0] - path[i][0];
    const u = MATH.cl(d > 0 ? (p - path[i][0]) / d : 1);
    const ue = ez(u);
    const toP = Y.t === 'p' || Y.t === 'pi', fromP = X.t === 'p' || X.t === 'pi';
    if (X.t === 'lp' && Y.t === 'lp' && X.a === Y.a) {
      const dA = F.dirOf(X.dir, X.a), dB = F.dirOf(Y.dir, Y.a);
      k.lp(key + 'r', P(X.a), unit(lerp(dA, dB, ue)), flow, showOp, false);
    } else if (X.t === 'lp' && toP) {
      const dA = F.dirOf(X.dir, X.a);
      k.lp(key + 'x', P(X.a), unit(lerp(dA, UP, ue)), flow, showOp * (1 - ue), false);
    } else if (fromP && Y.t === 'lp') {
      const dB = F.dirOf(Y.dir, Y.a);
      k.lp(key + 'y', P(Y.a), unit(lerp(UP, dB, ue)), flow, showOp * ue, false);
    } else {
      cloudAt(key + 'cx', X, flow, showOp * (1 - ue));
      cloudAt(key + 'cy', Y, flow, showOp * ue);
    }
    k.movePair(key + 'e', site(X), site(Y), ue, showOp);
  });
  // ---- bonds ----
  T.bonds.forEach((b, i) => {
    const A = P(b.a), B = P(b.b), o = F.bondOrder(b);
    const key = 'b' + i;
    if (o > 0.03 && o < 0.97) k.bond(key, A, B, 1, 1, true, o);
    else if (o >= 0.97 && o < 1.03) k.bond(key, A, B, 1);
    else if (o >= 1.03) { const fr = Math.min(1, o - 1); k.bond(key, A, B, 2, fr, fr > 0.03 && fr < 0.75, 1); }
    if (b.sigma && !occupied[bkey(b.a, b.b)]) {
      const so = num(b.sigma === true ? 1 : b.sigma, p, 1) * (o > 0.5 ? 1 : 0);
      if (so > 0.02) k.sigma('bs' + i, A, B, so, k.GRY, true);
    }
  });
  // ---- π systems ----
  const qOf = id => num((T.charges || {})[id], p, 0);
  const inPi = {};
  T.pi.forEach((sys, si) => {
    const op = num(sys.op, p, 1);
    const ids = sys.atoms;
    const wOf = id => num((sys.w || {})[id], p, 1);
    const base = id => { const el = T.atoms[T.ids[id]].el; return el === 'O' ? 0.56 : (el === 'N' ? 0.48 : (el === 'S' ? 0.52 : 0.4)); };
    const rOf = id => { const r = (sys.r || {})[id]; return r !== undefined ? num(r, p, 0) : base(id) * wOf(id); };
    ids.forEach(id => { inPi[id] = Math.max(inPi[id] || 0, wOf(id) * op); });
    const chains = [[]];
    ids.forEach(id => { if (rOf(id) > 0.05) chains[chains.length - 1].push(id); else if (chains[chains.length - 1].length) chains.push([]); });
    const L0 = [], L1 = [], L2 = [];
    chains.filter(c => c.length).forEach(c => {
      L0.push(c.map(id => ({ P: P(id), h: 0.55, r: rOf(id) })));
      L1.push(c.map(id => ({ P: P(id), h: 0.55, r: rOf(id) * 0.72 })));
    });
    ids.forEach(id => { const q = qOf(id); if (q < -0.1 && wOf(id) > 0.3) L2.push([{ P: P(id), h: 0.58, r: 0.1 + 0.2 * Math.min(1, -q) }]); });
    (sys.dense || []).forEach(dn => { const r = num(dn.r, p, 0.2); if (r > 0.03) L2.push([{ P: P(dn.atom), h: 0.58, r }]); });
    if (op > 0.02) k.piCloud('pi' + si, [L0, L1, L2], k.PUR, op);
    // purple arrows: between π-bonded neighbours, from the charge difference
    if (sys.pull !== false) {
      T.bonds.forEach((b, bi) => {
        if (!ids.includes(b.a) || !ids.includes(b.b)) return;
        const w = Math.min(wOf(b.a), wOf(b.b)) * op;
        if (w > 0.02) k.pullQ('pq' + si + '_' + bi, P(b.a), P(b.b), qOf(b.a), qOf(b.b), cl(w));
      });
    }
  });
  // ---- empty sites, charges, δ, hybridisation, names, notes ----
  Object.keys(T.sites || {}).forEach(id => { const op = num(T.sites[id], p, 0); if (op > 0.02) k.hole('st' + id, P(id), UP, 0.4, op); });
  Object.keys(T.charges || {}).forEach(id => k.chg('q' + id, P(id), qOf(id), 0, 0));
  Object.keys(T.delta || {}).forEach(id => { const op = num(T.delta[id], p, 1); if (op > 0.1) k.delta('d' + id, P(id), 1, 16, -8, op); });
  Object.keys(T.hyb || {}).forEach(id => {
    const h = T.hyb[id];
    const v = (h && !Array.isArray(h) && typeof h === 'object') ? h.v : h;
    const at = (h && h.at) || [18, -18];
    if (!isTrack(v)) { k.hyb('y' + id, P(id), v, v, 0, at[0], at[1]); return; }
    const [i, j, u] = seg(v, p);
    k.hyb('y' + id, P(id), v[i][1], v[j][1], i === j ? 0 : u, at[0], at[1]);
  });
  Object.keys(T.names || {}).forEach(id => {
    const nm = T.names[id];
    const o = typeof nm === 'string' || isTrack(nm) ? { text: nm } : nm;
    const tx = step(o.text, p, '');
    if (!tx || !inWin(o.t, p)) return;
    const at = o.at || [0, 40];
    k.nameTag('n' + id, P(id), tx, at[0], at[1], o.anchor || 'middle');
  });
  T.notes.forEach((nt, i) => {
    if (!inWin(nt.t, p)) return;
    const at = nt.at || [16, -14];
    const tx = step(nt.text, p, '');
    if (!tx) return;
    k.tag('nt' + i, P(nt.atom), tx, colorOf(k, nt.color, k.quiet), at[0], at[1], nt.anchor || 'start', nt.point ? P(nt.point) : undefined);
  });
  // ---- atoms ----
  T.atoms.forEach(a => {
    if (num(a.show, p, 1) < 0.5) return;
    k.atom('a' + a.id, P(a.id), a.label || a.el, a.el, a.sub);
  });
  // ---- curly arrows ----
  const anchor = (pl, other) => {
    if (pl.t === 'bond') return lerp(P(pl.a), P(pl.b), pl.f === undefined ? 0.5 : pl.f);
    if (pl.t === 'pi') return add(lerp(P(pl.a), P(pl.b), pl.f), mul(UP, 0.55));
    if (pl.t === 'p') return add(P(pl.a), mul(UP, 0.65));
    if (pl.t === 'lp') return add(P(pl.a), mul(F.dirOf(pl.dir, pl.a), 0.6));
    if (pl.t === 'xyz') return F.W(pl.v);
    const A = P(pl.a);
    return other ? lerp(A, other, 0.25) : A;
  };
  T.arrows.forEach((ar, i) => {
    const op = winOp(ar.t, p, ar.rise, ar.fall);
    if (op < 0.02) return;
    const X = parsePlace(ar.from), Y = parsePlace(ar.to);
    let A = anchor(X), B = anchor(Y);
    if (X.t === 'atom') A = anchor(X, B);
    if (Y.t === 'atom') B = anchor(Y, A);
    const piish = [X, Y].some(pl => pl.t === 'pi' || pl.t === 'p') || ar.over === 'up';
    const m = lerp(A, B, 0.5);
    let N;
    if (piish) N = UP;
    else { const d = sub(B, A), dl = Math.hypot(d.x, d.y, d.z) || 1; let c = cross(d, UP); if (Math.hypot(c.x, c.y, c.z) < 0.2 * dl) c = cross(d, V(1, 0, 0)); const L = Math.hypot(c.x, c.y, c.z); N = L < 1e-6 ? UP : mul(c, (ar.side === -1 ? -1 : 1) / L); }
    const bend = ar.bend === undefined ? (piish ? 1.05 : 0.55) : ar.bend;
    k.curve('ar' + i, A, B, add(m, mul(N, bend)), colorOf(k, ar.color, k.ORG), op, !!ar.dashed);
  });
  const sy = pick(T.say, p);
  return { say: sy ? sy[1] : '', sayColor: sy && sy[2] ? colorOf(k, sy[2], k.ink) : null, count: step(T.count, p, '') };
}

function stageText(T, p) { const e = pick(T.slider.stages, p); return e ? e[1] : ''; }

// ---------- panels ----------
function panelLayout(T) {
  const pn = T.panels || {};
  const has2 = !!pn.twoD, hasE = !!pn.energy, hasV = !!pn.potential;
  if (!has2 && !hasE && !hasV) return null;
  if (hasV) return { T0: 352, twoD: has2 ? (hasE ? [12, 62, 362, 170] : [12, 62, 362, 340]) : null, energy: hasE ? (has2 ? [12, 242, 362, 160] : [12, 62, 362, 340]) : null, potential: [386, 62, 362, 340] };
  if (has2 && hasE) return { T0: 182, twoD: [12, 62, 362, 170], energy: [386, 62, 362, 170] };
  if (has2) return { T0: 182, twoD: [12, 62, 736, 170] };
  return { T0: 182, energy: [12, 62, 736, 170] };
}
function energyCfg(k, e) {
  const g0 = e.g0 || 0, g1 = e.g1 === undefined ? 0 : e.g1;
  const humps = e.humps || [[0.5, Math.max(12, Math.abs(g1 - g0) * 0.4 + 12), 0.12]];
  const top = Math.max(g0, g1) + Math.max(...humps.map(h => h[1]));
  const bad = g1 - g0 > 3, flat = Math.abs(g1 - g0) <= 3;
  const col = colorOf(k, e.color, flat ? k.GOOD : (bad ? k.RED : k.GOOD));
  const fmt = v => (v > 0 ? '+' : (v < 0 ? '−' : '')) + (Math.abs(v) < 20 && Math.abs(v) % 1 ? Math.abs(v).toFixed(1) : Math.round(Math.abs(v)));
  return Object.assign({
    title: '自由能 ΔG（kJ/mol）', g0, g1, humps, lo: Math.min(g0, g1) - Math.max(6, 0.1 * top), hi: top * 1.12 + 4,
    left: '', right: '', endLab: flat ? '≈ 0' : fmt(g1 - g0), badge: flat ? '幾乎持平' : (bad ? '上坡' : '下坡'), mid: null
  }, e, { bcol: col, humps });
}
function potentialCfg(k, v) {
  const col = colorOf(k, v.color, k.RED);
  return Object.assign({ head: '', ticks: [-0.4, 0, 0.4, 0.8], tl: null, note: '', after: null, don: 0, acc: 1 }, v, {
    bcol: col, mk: col === k.RED ? ('url(#' + k.MP + 'k-red)') : ('url(#' + k.MP + 'k-org)'),
    tl: v.tl || (v.ticks || [-0.4, 0, 0.4, 0.8]).map(t => (t > 0 ? '+' : (t < 0 ? '−' : '')) + Math.abs(t)),
    after: v.after || { E0: 0, E1: 0, t1: '', t2: '' }
  });
}
function twoDNode(T, k, s, box, stage) {
  const p = s.p;
  const cfg = T.panels.twoD;
  const [x0, y0, w, bh] = box;
  let atoms2, bonds2;
  if (cfg.auto) {
    const F = sceneFrame(T, k, p);
    atoms2 = T.atoms.filter(a => num(a.show, p, 1) >= 0.5).map(a => { const v = F.P(a.id); return { id: a.id, xy: [v.x / BLEN, -v.z / BLEN], label: a.label || a.el, color: a.el === 'O' ? 'red' : null }; });
    bonds2 = T.bonds.map(b => ({ a: b.a, b: b.b, order: b.order }));
  } else { atoms2 = cfg.atoms || []; bonds2 = cfg.bonds || []; }
  const idx = {};
  atoms2.forEach((a, i) => { idx[a.id] = i; });
  const xyAt = (a, tt) => { const v = a.xy; if (!isTrack(v)) return v; const [i, j, u] = seg(v, tt); return [v[i][1][0] + (v[j][1][0] - v[i][1][0]) * ez(u), v[i][1][1] + (v[j][1][1] - v[i][1][1]) * ez(u)]; };
  // fit: bounding box over the whole slider range
  if (!T._fit2d || cfg.auto) {
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    (cfg.auto ? [p] : [0, 0.25, 0.5, 0.75, 1]).forEach(tt => atoms2.forEach(a => { const q = cfg.auto ? a.xy : xyAt(a, tt); bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); }));
    (cfg.texts || []).forEach(t => { if (t.xy) { bx0 = Math.min(bx0, t.xy[0]); bx1 = Math.max(bx1, t.xy[0]); by0 = Math.min(by0, t.xy[1]); by1 = Math.max(by1, t.xy[1]); } });
    const iw = w - 60, ih = bh - 74;
    const sc = Math.min(cfg.scale || 34, iw / Math.max(0.5, bx1 - bx0), ih / Math.max(0.5, by1 - by0));
    const fit = { sc, ox: x0 + w / 2 - sc * (bx0 + bx1) / 2, oy: y0 + 32 + (bh - 56) / 2 + sc * (by0 + by1) / 2 };
    T._fit2d = fit;
  }
  const fit = T._fit2d;
  const sc = fit.sc, ox = fit.ox, oy = fit.oy;
  // sk() works in y-down units around (ox, oy)
  const pt = q => ({ x: q[0], y: -q[1] });
  const pts = atoms2.map(a => pt(cfg.auto ? a.xy : xyAt(a, p)));
  const ref = r => (typeof r === 'string' ? idx[r] : (Array.isArray(r) && typeof r[0] === 'string' ? k.mid2(pts[idx[r[0]]], pts[idx[r[1]]], 0.5) : (r && r.xy ? pt(r.xy) : r)));
  const C = COLORS(k);
  const bonds = [];
  bonds2.forEach(b => {
    const o = num(b.order === undefined ? 1 : b.order, p, 1);
    const cen = b.side ? pt(b.side) : null;
    if (o <= 0.03) return;
    if (o < 0.97) bonds.push([idx[b.a], idx[b.b], 0, cen, o, true]);
    else bonds.push([idx[b.a], idx[b.b], Math.min(1, Math.max(0, o - 1)), cen]);
  });
  const labs = [];
  atoms2.forEach((a, i) => { const lb = a.label === undefined ? '' : step(a.label, p, ''); if (lb) labs.push([i, lb, a.color ? colorOf(k, a.color, k.ink) : undefined, a.anchor]); });
  const marks = [];
  (cfg.marks || []).forEach(m => { const op = num(m.op, p, 1); if (op < 0.05) return; const at = m.at || [10, -8]; marks.push([idx[m.atom], m.sign === '-' ? -1 : (m.sign === '+' ? 1 : 0), op, at[0], at[1]]); });
  if (cfg.auto) Object.keys(T.formal || {}).forEach(id => { const q = num(T.formal[id], p, 0); if (Math.abs(q) > 0.5 && id in idx) marks.push([idx[id], Math.sign(q), 1, 10, -8]); });
  const arrs = [];
  (cfg.arrows || []).forEach(ar => {
    const op = winOp(ar.t, p, ar.rise, ar.fall);
    if (op < 0.03) return;
    const A0 = ref(ar.from), B0 = ref(ar.to);
    const A = typeof A0 === 'number' ? pts[A0] : A0, B = typeof B0 === 'number' ? pts[B0] : B0;
    const m = k.mid2(A, B, 0.5);
    let c;
    if (ar.via) c = pt(ar.via);
    else if (ar.away) c = k.bulge(A, B, pt(ar.away), ar.bend === undefined ? 0.6 : ar.bend);
    else { const dx = B.x - A.x, dy = B.y - A.y, L = Math.max(1e-6, Math.hypot(dx, dy)), bd = ar.bend === undefined ? 0.6 : ar.bend; c = { x: m.x + dy / L * bd, y: m.y - dx / L * bd }; }
    arrs.push([A0, B0, c, op, ar.color ? colorOf(k, ar.color, k.ORG) : undefined, !!ar.dashed]);
  });
  const texts = (cfg.texts || []).map((t, i) => {
    const tx = step(t.text, p, ''); if (!tx || !inWin(t.t, p)) return null;
    const q = pt(t.xy);
    return h('text', { key: 'tx' + i, x: ox + sc * q.x, y: oy + sc * q.y + 4, textAnchor: t.anchor || 'middle', fontSize: t.size || 11.5, fontWeight: t.weight || 600, fill: colorOf(k, t.color, k.quiet) }, tx);
  });
  const kids = [k.sk('s2d', ox, oy, sc, pts, bonds, labs, marks, arrs)].concat(texts);
  if (cfg.stage !== false && stage) kids.push(h('text', { x: x0 + w - 10, y: y0 + 18, textAnchor: 'end', fontSize: 13, fontWeight: 700, fill: k.ink }, stage));
  if (cfg.equation) kids.push(h('text', { x: x0 + w / 2, y: y0 + bh - 10, textAnchor: 'middle', fontSize: 11.5, fill: k.quiet }, step(cfg.equation, p, '')));
  return k.winBox('w2d', x0, y0, w, bh, step(cfg.title, p, '2D 結構式（和 3D 同步）'), h('g', null, kids));
}

function compileScene(sc) {
  const base = Object.assign({}, sc);
  delete base.tabs;
  const tabs = (sc.tabs ? sc.tabs.map(t => Object.assign({}, base, t)) : [base]).map(prepareTab);
  const tabOf = s => tabs[Math.min(tabs.length - 1, s.tab || 0)];
  return {
    lang: sc.lang,
    labels: sc.labels,
    view: sc.view,
    scale: sc.scale,
    state: sc.start,
    tabs: sc.tabs ? tabs.map((t, i) => ({ label: t.label || ('#' + (i + 1)) })) : null,
    title: s => tabOf(s).title || '',
    hint: s => tabOf(s).hint,
    note: s => tabOf(s).note || '',
    legendExtra: s => tabOf(s).legend || [],
    sliders: [{ key: 'p', label: s => tabOf(s).slider.label || '', value: s => stageText(tabOf(s), s.p) }],
    panelHeight: s => { const L = panelLayout(tabOf(s)); return L ? L.T0 : 0; },
    panels: (k, s) => {
      const T = tabOf(s), L = panelLayout(T);
      if (!L) return null;
      const out = [];
      if (L.twoD) out.push(twoDNode(T, k, s, L.twoD, stageText(T, s.p)));
      if (L.energy) { const b = L.energy; out.push(k.gPanel(b[0], b[1], b[2], b[3], energyCfg(k, T.panels.energy), s.p)); }
      if (L.potential) { const b = L.potential; out.push(k.eRulerV(b[0], b[1], b[2], b[3], potentialCfg(k, T.panels.potential))); }
      return h('g', null, out);
    },
    build: (k, s) => buildTab(tabOf(s), k, s)
  };
}

// ---------- tiny SVG vnode + serializer (the kit is written as JSX → h()) ----------
function h(tag, props, ...kids) { return { tag, props: props || {}, kids }; }
function Frag(props) { return props.children; }
const __ecH = (...a) => h(...a);
const __ecFrag = Frag;
const KEBAB = new Set(['strokeWidth', 'strokeDasharray', 'strokeLinecap', 'strokeLinejoin', 'strokeOpacity', 'fillOpacity', 'textAnchor', 'fontSize', 'fontWeight', 'fontFamily', 'paintOrder', 'markerEnd', 'markerStart', 'clipPath', 'dominantBaseline', 'stopColor', 'stopOpacity', 'letterSpacing', 'fontStyle']);
const attrName = k => (KEBAB.has(k) ? k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()) : (k === 'className' ? 'class' : k));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function ser(n, out) {
  if (n === null || n === undefined || n === false || n === true) return;
  if (Array.isArray(n)) { n.forEach(c => ser(c, out)); return; }
  if (typeof n !== 'object') { out.push(esc(n)); return; }
  if (typeof n.tag === 'function') { ser(n.tag(Object.assign({}, n.props, { children: n.kids })), out); return; }
  out.push('<', n.tag);
  Object.keys(n.props).forEach(k => {
    const v = n.props[k];
    if (k === 'key' || k === 'children' || v === null || v === undefined || v === false || typeof v === 'function' || /^on[A-Z]/.test(k) || k === 'style') return;
    out.push(' ', attrName(k), '="', esc(typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(2) : v), '"');
  });
  out.push('>');
  n.kids.forEach(c => ser(c, out));
  out.push('</', n.tag, '>');
}
const toSVG = n => { const out = []; ser(n, out); return out.join(''); };

// ---------- words ----------
const LANG = {
  zh: {
    layers: { cloud: '電子雲', e: '電子', chg: '電荷', hyb: '混成', lp: '孤電子對', pi: 'π 雲', site: '雲薄處／空位', arrow: '彎箭頭', pull: '紫色箭頭', name: '原子名稱', note: '文字標註', plane: '平面', win: '小視窗' },
    show: '顯示：', allOn: '全部打開', allOff: '全部關閉（只剩原子與鍵）',
    views: ['斜著看', '從側面看', '從正上方看'],
    hint: '拉下面的滑桿；按住拖曳可以往任何方向旋轉',
    legend: {
      pi: 'π 雲：顏色越深，電子越多', orange: '橘色：正在流動的那對電子', lp: '平面裡的孤電子對',
      site: '空位＝雲薄處：缺電子', sigma: '灰色雲：有潛力的單鍵／剛形成的單鍵', e: '黑點 = 電子',
      chg: '圈：估計的電荷', delta: 'δ+：只標在 H 上', pull: '紫色箭頭：π 雲偏向較負的那端',
      curve: '彎箭頭：電子往哪裡走', hyb: '混成', dash: '虛線＝只有一部分的鍵'
    }
  },
  en: {
    layers: { cloud: 'σ clouds', e: 'Electrons', chg: 'Charges', hyb: 'Hybridization', lp: 'Lone pairs', pi: 'π cloud', site: 'Empty sites', arrow: 'Curly arrows', pull: 'Purple arrows', name: 'Atom names', note: 'Notes', plane: 'Plane', win: 'Panels' },
    show: 'Show:', allOn: 'All on', allOff: 'All off (atoms and bonds only)',
    views: ['Tilted', 'Side', 'Top'],
    hint: 'Drag the slider; drag the model to rotate it',
    legend: {
      pi: 'π cloud: darker = more electrons', orange: 'Orange: the pair that is moving', lp: 'Lone pair in the plane',
      site: 'Empty site = thin cloud: electron-poor', sigma: 'Gray cloud: a bond that can break / a new bond', e: 'Dots = electrons',
      chg: 'Circle: estimated charge', delta: 'δ+: marked on H only', pull: 'Purple arrow: π cloud pulled toward the more negative end',
      curve: 'Curly arrow: where electrons go', hyb: 'Hybridization', dash: 'Dashed = partial bond'
    }
  }
};
const LAYER_ORDER = ['cloud', 'e', 'chg', 'hyb', 'lp', 'pi', 'site', 'arrow', 'pull', 'name', 'note', 'plane', 'win'];
const CSS = `
.ecloud{--ec-ink:#222;--ec-quiet:#666;--ec-gray:#8a8a8a;--ec-grid:#e3e1dc;--ec-tint:rgba(110,100,80,.14);--ec-blue:#2b7bd9;--ec-orange:#ec6a35;--ec-purple:#4e3aa9;--ec-salmon:#e0727a;--ec-green:#109d10;--ec-red:#d13e3e;--ec-paper:#fff;
font-family:system-ui,-apple-system,"Segoe UI","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:var(--ec-ink);display:flex;flex-direction:column;gap:10px;}
.ecloud.ec-dark,.ec-auto-dark .ecloud{--ec-ink:#ececec;--ec-quiet:#a9a9a9;--ec-gray:#9a9a9a;--ec-grid:#45433f;--ec-tint:rgba(225,215,195,.12);--ec-blue:#5ea4f2;--ec-orange:#f28c5c;--ec-purple:#a597f5;--ec-salmon:#ee8f96;--ec-green:#45c445;--ec-red:#f26464;--ec-paper:#1c1c1c;}
@media (prefers-color-scheme: dark){.ecloud.ec-auto{--ec-ink:#ececec;--ec-quiet:#a9a9a9;--ec-gray:#9a9a9a;--ec-grid:#45433f;--ec-tint:rgba(225,215,195,.12);--ec-blue:#5ea4f2;--ec-orange:#f28c5c;--ec-purple:#a597f5;--ec-salmon:#ee8f96;--ec-green:#45c445;--ec-red:#f26464;--ec-paper:#1c1c1c;}}
:root[data-theme=dark] .ecloud.ec-auto,.ec-theme-dark .ecloud.ec-auto{--ec-ink:#ececec;--ec-quiet:#a9a9a9;--ec-gray:#9a9a9a;--ec-grid:#45433f;--ec-tint:rgba(225,215,195,.12);--ec-blue:#5ea4f2;--ec-orange:#f28c5c;--ec-purple:#a597f5;--ec-salmon:#ee8f96;--ec-green:#45c445;--ec-red:#f26464;--ec-paper:#1c1c1c;}
:root[data-theme=light] .ecloud.ec-auto,.ec-theme-light .ecloud.ec-auto{--ec-ink:#222;--ec-quiet:#666;--ec-gray:#8a8a8a;--ec-grid:#e3e1dc;--ec-tint:rgba(110,100,80,.14);--ec-blue:#2b7bd9;--ec-orange:#ec6a35;--ec-purple:#4e3aa9;--ec-salmon:#e0727a;--ec-green:#109d10;--ec-red:#d13e3e;--ec-paper:#fff;}
.ecloud svg.ec-svg{width:100%;height:auto;display:block;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;}
.ecloud svg.ec-svg.ec-drag{cursor:grabbing;}
.ecloud .ec-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:14px;}
.ecloud .ec-sp{flex:1;}
.ecloud button{font:inherit;font-size:14px;line-height:1.2;padding:6px 12px;border-radius:8px;border:1px solid var(--ec-grid);background:transparent;color:var(--ec-ink);cursor:pointer;}
.ecloud button:hover{border-color:var(--ec-gray);}
.ecloud button.ec-on{background:var(--ec-ink);color:var(--ec-paper);border-color:var(--ec-ink);}
.ecloud button.ec-ghost{border-color:transparent;}
.ecloud button.ec-ghost:hover{border-color:var(--ec-grid);}
.ecloud .ec-slider{display:grid;grid-template-columns:minmax(72px,auto) minmax(0,1fr) minmax(72px,auto);gap:12px;align-items:center;font-size:14px;}
.ecloud .ec-slider input{width:100%;accent-color:var(--ec-purple);}
.ecloud .ec-count{font-size:13px;color:var(--ec-quiet);}
.ecloud .ec-say{font-size:15px;line-height:1.6;}
.ecloud .ec-note{font-size:13px;line-height:1.6;color:var(--ec-quiet);}
.ecloud .ec-err{color:var(--ec-red);font-size:13px;white-space:pre-wrap;}
`;
let STYLED = false, UID = 0;
const val = (v, s, r) => (typeof v === 'function' ? v(s, r) : v);
const twW = (str, fs) => Array.from(String(str)).reduce((w, c) => w + (c.charCodeAt(0) > 11904 ? fs : 0.6 * fs), 0);

// ---------- legend ----------
function legendNode(k, kinds, y0, L, extra) {
  const ent = [];
  const rect = (fill, op, dashed) => (x, y) => h('rect', { x, y: y - 10, width: 12, height: 12, rx: 6, fill, fillOpacity: op, stroke: dashed ? fill : null, strokeWidth: dashed ? 1.5 : null, strokeDasharray: dashed ? '3 2' : null });
  const add = (kind, sw) => { if (kinds[kind]) ent.push({ text: L.legend[kind], sw }); };
  add('pi', rect(k.PUR, 0.5));
  add('orange', rect(k.ORG, 0.45));
  add('lp', rect(k.SAL, 0.6));
  add('site', rect(k.BLUE, 0.3, true));
  add('sigma', rect(k.GRY, 0.5));
  add('e', (x, y) => h('g', null, h('circle', { cx: x + 3, cy: y - 4, r: 3, fill: k.ink }), h('circle', { cx: x + 11, cy: y - 4, r: 3, fill: k.ink })));
  add('chg', (x, y) => h('g', null, h('circle', { cx: x + 6, cy: y - 4, r: 8, fill: k.RED, fillOpacity: 0.16, stroke: k.RED, strokeWidth: 1.4 }), h('text', { x: x + 6, y: y + 0.5, textAnchor: 'middle', fontSize: 12, fontWeight: 700, fill: k.RED }, '−')));
  add('delta', (x, y) => h('text', { x: x + 6, y, textAnchor: 'middle', fontSize: 12, fontWeight: 600, fill: k.BLUE }, 'δ+'));
  add('pull', (x, y) => h('line', { x1: x - 2, y1: y - 4, x2: x + 16, y2: y - 4, stroke: k.PUR, strokeWidth: 2, markerEnd: 'url(#' + k.MP + 'k-pull)' }));
  add('curve', (x, y) => h('path', { d: `M${x - 2} ${y + 2}Q${x + 6} ${y - 14} ${x + 18} ${y - 4}`, fill: 'none', stroke: k.ORG, strokeWidth: 2.2, markerEnd: 'url(#' + k.MP + 'k-org)' }));
  add('hyb', (x, y) => h('g', null, h('rect', { x: x - 4, y: y - 13, width: 30, height: 17, rx: 8, fill: 'var(--ec-tint)', stroke: k.ink, strokeWidth: 0.8 }), h('text', { x: x + 11, y: y, textAnchor: 'middle', fontSize: 11.5, fontWeight: 600, fill: k.ink }, 'sp²')));
  add('dash', (x, y) => h('g', null, h('line', { x1: x - 4, y1: y - 8, x2: x + 18, y2: y - 8, stroke: k.ink, strokeWidth: 2.2 }), h('line', { x1: x - 4, y1: y - 1, x2: x + 18, y2: y - 1, stroke: k.ink, strokeWidth: 2.2, strokeDasharray: '4 4' })));
  (extra || []).forEach(e => ent.push({ text: typeof e === 'string' ? e : e.text, sw: null }));
  const cols = [24, 262, 500], out = [];
  let col = 0, y = y0 + 12;
  ent.forEach((e, i) => {
    const w = (e.sw ? 34 : 0) + twW(e.text, 12);
    const span = w > 226 ? (w > 464 ? 3 : 2) : 1;
    if (col + span > 3) { col = 0; y += 24; }
    const x = cols[col];
    if (e.sw) out.push(h('g', { key: 'sw' + i }, e.sw(x, y)));
    out.push(h('text', { key: 'lt' + i, x: x + (e.sw ? 28 : 0), y, fontSize: 12, fill: k.quiet }, e.text));
    col += span;
    if (col >= 3) { col = 0; y += 24; }
  });
  if (col === 0 && ent.length) y -= 24;
  return { node: ent.length ? h('g', null, h('line', { x1: 24, y1: y0, x2: 736, y2: y0, stroke: 'var(--ec-grid)' }), out) : null, y: ent.length ? y + 14 : y0 };
}

// ---------- controller ----------
function create(target, modelIn, opts) {
  opts = opts || {};
  const host = typeof target === 'string' ? document.querySelector(target) : target;
  if (!host) throw new Error('ECloud.create: target not found');
  if (!STYLED && typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); STYLED = true; }
  const isScene = m => m && (Array.isArray(m.atoms) || (Array.isArray(m.tabs) && m.tabs.some(t => Array.isArray(t.atoms))));
  const model = isScene(modelIn) ? compileScene(JSON.parse(JSON.stringify(modelIn))) : modelIn;
  if (!model || typeof model.build !== 'function') throw new Error('ECloud.create: pass a JSON scene (with "atoms") or a model with build(k, s)');
  const MP = 'ec' + (++UID) + '_';
  const L = JSON.parse(JSON.stringify(LANG[model.lang || opts.lang || 'zh'] || LANG.zh));
  if (model.labels) Object.keys(model.labels).forEach(key => { if (typeof model.labels[key] === 'object' && L[key]) Object.assign(L[key], model.labels[key]); else L[key] = model.labels[key]; });
  const v0 = Object.assign({ yaw: 0.3, pitch: 0.42 }, model.view || {});
  const Y0 = v0.yaw, P0 = v0.pitch;
  const s = Object.assign({ p: 0, tab: 0, off: (opts.hide || model.hide || []).slice(), M: vm(Y0, P0) }, model.state || {}, opts.state || {});
  const W = 760, BL = 1.65;
  const sliders = model.sliders || [{ key: 'p', label: model.slider ? model.slider.label : '', value: model.slider && model.slider.value }];

  // DOM
  const root = document.createElement('div');
  root.className = 'ecloud ' + (opts.theme === 'dark' ? 'ec-dark' : (opts.theme === 'light' ? '' : 'ec-auto'));
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; (parent || root).appendChild(e); return e; };
  const tabRow = model.tabs ? el('div', 'ec-row') : null;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'ec-svg'); svg.setAttribute('role', 'img'); svg.setAttribute('font-size', '13');
  root.appendChild(svg);
  const viewRow = el('div', 'ec-row');
  const layerRow = el('div', 'ec-row');
  const sliderEls = sliders.map(sl => {
    const row = el('div', 'ec-slider');
    const lab = el('span', '', row), inp = el('input', '', row), out = el('span', '', row);
    inp.type = 'range'; inp.min = sl.min === undefined ? 0 : sl.min; inp.max = sl.max === undefined ? 1 : sl.max; inp.step = sl.step || 0.01;
    inp.addEventListener('input', () => { s[sl.key] = Number(inp.value); if (sl.onInput) sl.onInput(s); schedule(); });
    return { sl, row, lab, inp, out };
  });
  const countEl = el('div', 'ec-count'), sayEl = el('div', 'ec-say'), noteEl = el('div', 'ec-note'), errEl = el('div', 'ec-err');
  host.appendChild(root);

  // framing: fit a sphere around every atom over the whole slider range, so no rotation leaves the frame
  const fitCache = {};
  const collect = () => {
    const ck = JSON.stringify(Object.assign({}, s, { M: 0, p: 0, off: 0 }, ...sliders.map(sl => ({ [sl.key]: 0 }))));
    if (fitCache[ck]) return fitCache[ck];
    const pts = [], used = {}, kinds = {};
    const samples = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
    const sl0 = sliders.filter(x => x.key !== 'p');
    samples.forEach(t => {
      const ss = Object.assign({}, s, { p: t });
      sl0.forEach(x => { const lo = x.min === undefined ? 0 : x.min, hi = x.max === undefined ? 1 : x.max; ss[x.key] = lo + (hi - lo) * t; });
      const kk = Object.assign(makeKit({ M: vm(0, 0), on: () => true, S: 1, CX: 0, CY: 0, PV: MATH.V(0, 0, 0), Y0, P0, MP }), MATH, { h, Frag, p: t, s: ss, on: () => true, BL, T0: 0, W, ez, MP, L });
      try { model.build(kk, ss); } catch (e) { return; }
      kk.items.forEach(it => {
        if (it.kind === 'atom') pts.push(MATH.V(it.q.X, -it.q.Y, it.q.Z));
        if (it.ly) used[it.ly] = 1;
        if (it.kind === 'cloud' && it.ly === 'pi') kinds.pi = 1;
        if ((it.kind === 'cloud' || it.kind === 'lp') && it.color === kk.ORG && it.op > 0.05) kinds.orange = 1;
        if (it.kind === 'lp' && it.color === kk.SAL) kinds.lp = 1;
        if (it.kind === 'cloud' && it.ly === 'site') kinds.site = 1;
        if (it.kind === 'cloud' && it.ly === 'cloud' && it.color === kk.GRY) kinds.sigma = 1;
        if (it.kind === 'e' || (it.kind === 'lp' && it.dots)) kinds.e = 1;
        if (it.kind === 'chg') kinds.chg = 1;
        if (it.kind === 'tag' && it.ly === 'chg') kinds.delta = 1;
        if (it.kind === 'arrow') kinds.pull = 1;
        if (it.kind === 'curve') kinds.curve = 1;
        if (it.kind === 'hyb') kinds.hyb = 1;
        if (it.kind === 'bond' && (it.dash || (it.order === 2 && it.o2 < 0.97))) kinds.dash = 1;
      });
    });
    if (!pts.length) pts.push(MATH.V(0, 0, 0));
    let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
    pts.forEach(q => { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); });
    // near-minimal enclosing sphere (Badoiu–Clarkson iterations from the box centre)
    let PV = MATH.V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    for (let it = 1; it <= 400; it += 1) {
      let far = pts[0], dm = -1;
      pts.forEach(q => { const d = Math.hypot(q.x - PV.x, q.y - PV.y, q.z - PV.z); if (d > dm) { dm = d; far = q; } });
      PV = MATH.lerp(PV, far, 1 / (it + 1));
    }
    const R = pts.reduce((m, q) => Math.max(m, Math.hypot(q.x - PV.x, q.y - PV.y, q.z - PV.z)), 0) + (model.margin === undefined ? 0.7 : model.margin);
    let S = model.scale || 52;
    if (2 * R * S > W - 20) S = (W - 20) / (2 * R);
    const BH = Math.round(2 * R * S + 10);
    const pad = 1.0;
    const corners = [MATH.V(x0 - pad, 0, z0 - pad), MATH.V(x1 + pad, 0, z0 - pad), MATH.V(x1 + pad, 0, z1 + pad), MATH.V(x0 - pad, 0, z1 + pad)];
    const res = { kinds, PV: model.center ? MATH.V(model.center[0] * BL, (model.center[2] || 0) * BL, -model.center[1] * BL) : PV, S, BH: model.height || BH, corners, used };
    fitCache[ck] = res;
    return res;
  };

  // controls
  const btn = (parent, label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (cls) b.className = cls; b.addEventListener('click', fn); parent.appendChild(b); return b; };
  let tabBtns = [];
  if (tabRow) tabBtns = model.tabs.map((t, i) => btn(tabRow, t.label, '', () => { s.tab = i; s.p = 0; sliders.forEach(sl => { if (sl.key !== 'p') s[sl.key] = sl.value0 === undefined ? (sl.min || 0) : sl.value0; }); schedule(); }));
  el('span', 'ec-sp', viewRow);
  const views = [[Y0, P0], [Y0, 0.02], [0, Math.PI / 2 - 0.001]];
  L.views.forEach((lb, i) => btn(viewRow, lb, 'ec-ghost', () => { s.M = vm(views[i][0], views[i][1]); schedule(); }));
  (model.views || []).forEach(vw => btn(viewRow, vw.label, 'ec-ghost', () => {
    if (vw.along) { const u = MATH.unit(MATH.V(vw.along[0], vw.along[2] || 0, -vw.along[1])), pitch = Math.asin(Math.max(-1, Math.min(1, u.y))); const yaw = Math.abs(Math.cos(pitch)) < 1e-3 ? 0 : Math.atan2(-u.x, u.z); s.M = vm(yaw, pitch); }
    else s.M = vm(vw.yaw || 0, vw.pitch || 0);
    schedule();
  }));
  const layerBtns = {};
  const buildLayerRow = used => {
    layerRow.innerHTML = '';
    const lab = document.createElement('span'); lab.textContent = L.show; layerRow.appendChild(lab);
    LAYER_ORDER.filter(ly => used[ly] || ly === 'plane' || (ly === 'win' && hasPanels())).forEach(ly => {
      layerBtns[ly] = btn(layerRow, L.layers[ly], '', () => { s.off = s.off.includes(ly) ? s.off.filter(x => x !== ly) : s.off.concat([ly]); schedule(); });
    });
    btn(layerRow, L.allOn, 'ec-ghost', () => { s.off = []; schedule(); });
    btn(layerRow, L.allOff, 'ec-ghost', () => { s.off = LAYER_ORDER.slice(); schedule(); });
  };
  const hasPanels = () => !!model.panels && (val(model.panelHeight, s) || 0) > 0;
  let layerKey = '';

  // drag to rotate
  let drag = null;
  svg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, M: s.M }; svg.classList.add('ec-drag'); try { svg.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
  svg.addEventListener('pointermove', e => { if (!drag) return; const sc = 760 / Math.max(1, svg.getBoundingClientRect().width); s.M = turn(drag.M, (e.clientX - drag.x) * 0.01 * sc, (e.clientY - drag.y) * 0.01 * sc); schedule(); });
  const up = () => { drag = null; svg.classList.remove('ec-drag'); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

  let raf = 0, last = null;
  const schedule = () => { if (raf) return; raf = (typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame : setTimeout)(() => { raf = 0; draw(); }); };
  const draw = () => {
    try {
      errEl.textContent = '';
      const on = ly => !s.off.includes(ly);
      const fit = collect();
      const lk = Object.keys(fit.used).sort().join(',') + (hasPanels() ? '+w' : '');
      if (lk !== layerKey) { layerKey = lk; buildLayerRow(fit.used); }
      const T0 = hasPanels() && on('win') ? val(model.panelHeight, s) : 0;
      const top = 58 + T0;
      const CX = W / 2, CY = top + fit.BH / 2;
      const k = Object.assign(makeKit({ M: s.M, on, S: fit.S, CX, CY, PV: fit.PV, Y0, P0, MP }), MATH, { h, Frag, p: s.p, s, on, BL, T0, W, ez, MP, L, top, BH: fit.BH });
      const r = model.build(k, s) || {};
      last = { items: k.items, box: [0, top, W, fit.BH], S: fit.S };
      const g3d = k.render(r.corners || fit.corners, [0, top, W, fit.BH]);
      const pan = T0 ? model.panels(k, s, r) : null;
      let y = top + fit.BH;
      let below = null;
      if (model.below) { const b = model.below(k, s, y + 8, r); if (b) { below = b.node; y += 8 + (b.height || 0); } }
      const leg = model.legend === false ? { node: null, y } : legendNode(k, fit.kinds, y + 12, L, val(model.legendExtra, s, r));
      y = leg.y;
      const title = val(r.title !== undefined ? r.title : model.title, s, r) || '';
      const hint = val(model.hint, s, r);
      const head = [h('text', { x: 24, y: 28, fontSize: 15, fontWeight: 600, fill: k.ink }, title), h('text', { x: 24, y: 50, fontSize: 12, fill: k.quiet }, hint === undefined ? L.hint : hint)];
      svg.setAttribute('viewBox', `0 0 ${W} ${Math.ceil(y + 10)}`);
      svg.setAttribute('aria-label', title);
      svg.innerHTML = toSVG([k.defs, head, pan, g3d, below, leg.node]);
      // HTML controls
      tabBtns.forEach((b, i) => b.classList.toggle('ec-on', i === s.tab));
      Object.keys(layerBtns).forEach(ly => layerBtns[ly].classList.toggle('ec-on', on(ly)));
      sliderEls.forEach(x => { x.lab.textContent = val(x.sl.label, s, r) || ''; if (Number(x.inp.value) !== s[x.sl.key]) x.inp.value = s[x.sl.key] === undefined ? 0 : s[x.sl.key]; x.out.textContent = val(x.sl.value, s, r) || ''; });
      countEl.textContent = r.count || '';
      sayEl.textContent = r.say || '';
      sayEl.style.color = r.sayColor || '';
      noteEl.textContent = val(model.note, s, r) || '';
      if (opts.onChange) opts.onChange(Object.assign({}, s, { M: undefined }), r);
    } catch (err) {
      errEl.textContent = 'ECloud error: ' + (err && err.message ? err.message : err);
      if (typeof console !== 'undefined') console.error(err);
    }
  };
  draw();
  return {
    root,
    get state() { return Object.assign({}, s); },
    set(patch) { Object.assign(s, patch || {}); if (patch && (patch.yaw !== undefined || patch.pitch !== undefined)) s.M = vm(patch.yaw === undefined ? Y0 : patch.yaw, patch.pitch === undefined ? P0 : patch.pitch); draw(); },
    look(yaw, pitch) { s.M = vm(yaw, pitch); draw(); },
    redraw: draw,
    // for checks: every atom's screen position in the last frame and the 3D box [x, y, w, h]
    frame() { draw(); return { box: last.box, atoms: last.items.filter(t => t.kind === 'atom').map(t => ({ key: t.key, x: t.q.X, y: t.q.Y, r: t.el === 'H' ? 9 : 16 })) }; },
    destroy() { root.remove(); }
  };
}

// helpers for agents writing low-level models
const helpers = { h, toSVG, ez, BL: 1.65, vm, MATH };
root.ECloud = { create, compileScene, helpers, version: (typeof ECLOUD_VERSION !== 'undefined' ? ECLOUD_VERSION : '') };

})(typeof window !== 'undefined' ? window : globalThis);

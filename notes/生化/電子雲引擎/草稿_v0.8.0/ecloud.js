/*! ecloud.js v0.8.0 — 3D electron-cloud reaction models for plain HTML. No dependencies. */
(function (root) {
'use strict';
const ECLOUD_VERSION = '0.8.0';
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
    if (o.kind === '條件' && Array.isArray(o.options)) { o.min = 0; o.max = o.options.length - 1; o.step = 1; }   // a choice between named cases, shown as buttons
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
  // the resting structures of this reaction, in order (used by the strip of stages)
  T.rests = rests.map(r => { const at = r.t0 < 1e-6 ? 0 : r.t1; return { t0: r.t0, t1: r.t1, at, name: stageName(at) }; });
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
  // the same group can be looked at in more than one place (0.7.0): the buttons then say which stop each one is
  T.resCands.forEach(c => { if (T.resCands.filter(o => o.label === c.label).length > 1) c.dupLabel = true; });
  T.resCands.forEach(c => { if (c.dupLabel) c.label = c.label + '（' + (stageName(c.t0) || ('t ' + c.t0)) + '）'; });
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
    const legs = e.path.map(st => placeKey(mainOf(st[1]))), nonstop = e.path.length > 2 && legs.every((kx, i) => i === 0 || kx !== legs[i - 1]);
    if (!Array.isArray(e.arrow) && e.path.length > 2 && (e.arrow.whole === true || (e.arrow.whole === undefined && nonstop && !e.turnOnly))) {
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
  T.hasMoves = T.entries.some(e => !e.turnOnly && e.path.some((st, i) => i > 0 && JSON.stringify(st[1]) !== JSON.stringify(e.path[i - 1][1])));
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
// ---- the empty site (0.7.0): a form writes "site": true and the engine works out how open the atom's p orbital stands ----
// Taken one resonance drawing at a time, then averaged with the drawings' weights. In one drawing, in each π system the atom is in
// (one that holds electrons), a full share is one electron. The share the atom holds there (its π population, the same number that
// sizes the cloud) falls short by some amount: that shortfall is the site. A neighbour in the same system with a lone pair standing
// upright in it pushes part of that pair over; the drawing keeps the pair on its own atom, so it is added here: SITE_DONOR per pair.
// Two π systems (the C of CO₂) add up. An sp³ atom has no site; an sp² atom in no π system has an empty p orbital (shortfall 1).
// The value is taken at each resting structure and eased in between, so a site closes while the pair arrives and never flares on the way.
const SITE_SCALE = 4.5, SITE_DONOR = 0.12;
function siteShort(T, id, D) {
  if (D.sn[id] > 3.5) return 0;
  const live = T.pi.filter(sy => sy.atoms.includes(id) && sy.atoms.reduce((acc, x) => acc + (D.popS[sy.idx][x] || 0), 0) > 0.5);
  if (!live.length) return D.sn[id] <= 3.05 ? 1 : 0;
  const nb = {};
  Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if ((D.sig[k2] || 0) > 0.5 && (pr.a === id || pr.b === id)) nb[pr.a === id ? pr.b : pr.a] = 1; });
  let sum = 0;
  live.forEach(sy => {
    let donors = 0;
    T.entries.forEach((e, ei) => flat(D.dist[ei]).forEach(({ pl, w }) => { if (pl.t === 'p' && pl.si === sy.idx && nb[pl.a]) donors += w; }));
    sum += Math.max(0, 1 - (D.popS[sy.idx][id] || 0) - SITE_DONOR * donors);
  });
  return sum;
}
function siteAt(T, id, t, opt) {
  // every combination of one drawing per resonance group in use at this moment, with its weight (the drawing being looked at, in the resonance view)
  const used = new Set(), D0 = deriveOne(T, t, 'hyb', opt);
  D0.dist.forEach(ds => ds.parts.forEach(pt => pt.places.forEach(x => { if (x.form && T.formGroup[x.form]) used.add(T.formGroup[x.form]); })));
  let combos = [{ w: 1, pick: [] }];
  T.groups.filter(g => used.has(g)).forEach(g => { const fw = formWeights(T, g, t, opt), next = []; combos.forEach(c => g.forms.forEach(n => { if (fw[n] > 1e-3) next.push({ w: c.w * fw[n], pick: c.pick.concat([[g, n]]) }); })); combos = next; });
  let tot = 0, ws = 0;
  combos.forEach(c => {
    const saved = c.pick.map(([g]) => [g, g.weights]);
    c.pick.forEach(([g, n]) => { const w = {}; g.forms.forEach(m => { w[m] = m === n ? 1 : 0; }); g.weights = w; });
    let D;
    try { D = deriveOne(T, t, 'hyb', Object.assign({}, opt, { view: null })); } finally { saved.forEach(([g, w]) => { g.weights = w; }); }
    tot += c.w * siteShort(T, id, D); ws += c.w;
  });
  return MATH.cl(SITE_SCALE * tot / (ws || 1));
}
function siteAuto(T, id, s, p, opt) {
  if (opt.view) return siteAt(T, id, p, opt);
  T._site = T._site || {};
  const key = id + '|' + condKey(T, s);
  let tab = T._site[key];
  if (!tab) { tab = (T.rests.length ? T.rests : [{ t0: 0, t1: 1 }]).map(r => ({ t0: r.t0, t1: r.t1, v: siteAt(T, id, r.t0, opt) })); T._site[key] = tab; }
  for (let i = 0; i < tab.length; i += 1) {
    const r = tab[i], nx = tab[i + 1];
    if (p >= r.t0 - 1e-9 && p <= r.t1 + 1e-9) return r.v;
    if (nx && p > r.t1 && p < nx.t0) return r.v + (nx.v - r.v) * ez((p - r.t1) / (nx.t0 - r.t1));
  }
  return p < tab[0].t0 ? tab[0].v : tab[tab.length - 1].v;
}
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
  // a case may put atoms somewhere else: positions come from the case that is showing (a blend keeps the first case's)
  const PT = T.caseList ? (view ? view.T : (T.caseDef.when ? dominant(T, s) : T)) : T;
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
    const a = PT.atoms[PT.ids[id]];
    if (!a) throw new Error('沒有這個原子：' + id);
    const v = a.pos, dp = depth || 0;
    let r;
    // between two written places. When both are measured from the same atom the atom swings along the arc (direction and length
    // change separately), so a bond keeps its length on the way; a straight line would cut the corner and shorten it.
    const between = (x, y, u) => {
      if (x === y) return resolve(x, dp);
      const P1 = resolve(x, dp), P2 = resolve(y, dp);
      if (x && y && !Array.isArray(x) && !Array.isArray(y) && x.from !== undefined && x.from === y.from) {
        const A = P(x.from, dp + 1), d1 = sub(P1, A), d2 = sub(P2, A), l1 = Math.hypot(d1.x, d1.y, d1.z), l2 = Math.hypot(d2.x, d2.y, d2.z);
        if (l1 > 1e-6 && l2 > 1e-6) { const m = lerp(mul(d1, 1 / l1), mul(d2, 1 / l2), u), lm = Math.hypot(m.x, m.y, m.z); if (lm > 1e-3) return add(A, mul(m, (l1 + (l2 - l1) * u) / lm)); }
      }
      return lerp(P1, P2, u);
    };
    if (isBy(v)) r = linear(v.track, drive(v.by), between);
    else if (isTrack(v)) { const sg = seg(v, p); r = sg[0] === sg[1] ? resolve(v[sg[0]][1], dp) : between(v[sg[0]][1], v[sg[1]][1], ez(sg[2])); }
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
  // cloud sizes, names and empty sites are read from the case that is showing (a blend keeps the first case's)
  const ST = T.caseList && (view || T.caseDef.when) ? (view ? view.T : domT) : T;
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
  ST.pi.forEach((sys, si) => {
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
      // a run of the list stops where two atoms next to each other in it are not bonded (0.7.0: a branched system, such as a carboxylate on a C=C)
      ids.forEach(id => { const cur = chains[chains.length - 1]; if (rOf(id) <= 0.05) { if (cur.length) chains.push([]); return; } if (cur.length && !T.pairs[pk(cur[cur.length - 1], id)]) chains.push([id]); else cur.push(id); });
      chains = chains.filter(c => c.length);
      // a ring: the cloud closes on itself, or the two end pieces are one piece
      if (sys.ring && chains.length) {
        const first = chains[0], last = chains[chains.length - 1], a0 = sys.atoms[0], aN = sys.atoms[sys.atoms.length - 1];
        if (chains.length === 1 && first.length === ids.length && ids.length === sys.atoms.length) first.push(first[0]);
        else if (chains.length > 1 && first[0] === a0 && last[last.length - 1] === aN) { chains[0] = last.concat(first); chains.pop(); }
      }
      // …and two bonded atoms of the system that are not next to each other in the list are joined by a piece of their own
      ids.forEach((a2, i) => ids.forEach((b2, j) => { if (j <= i + 1 || (sys.ring && i === 0 && j === ids.length - 1) || rOf(a2) <= 0.05 || rOf(b2) <= 0.05) return; if ((D.sig[pk(a2, b2)] || 0) > 0.5) chains.push([a2, b2]); }));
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
  ST.atoms.forEach(a => {
    if (!on[a.id] || num(a.show, p, 1) < 0.5) return;
    const id = a.id, Q = P(id);
    const so = a.site === true ? layers.reduce((acc, L) => acc + (L.T.atoms[L.T.ids[id]] ? L.w * siteAuto(L.T, id, s, p, Wd.opt) : 0), 0) : Wd.nv(a.site, 0);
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
    const handR = a.el === 'R' && a.hand === true;
    if (view && so <= 0.02 && a.el === 'C' && f > 0.05) { const sy = T.pi.find(x => x.atoms.includes(id)); if (sy) k.hole('stv' + id, Q, Wd.N(sy.idx), 0.4, 0.9 * Math.min(1, f)); }
    if (a.el === 'H') {
      if (Math.abs(f) < 0.05) { if (q - f >= 0.1) k.delta('d' + id, Q, 1, 16, -8, 1); }
      else k.chg('q' + id, Q, q, 0, 0);
    } else if (!handR) k.chg('q' + id, Q, q, 0, 0);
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
    // 0.8.0: a label (an R) stands for atoms that are not drawn. Where it hangs on a drawn atom, the bond ends in the textbook mark for
    // "this goes on into a larger molecule" (a wavy line across the end of the bond), with the name beside it. A label on no bond (a base
    // whose identity is open) is its name alone. The words belong to no layer, so no switch hides them; the framing keeps them in view.
    const wordsW = tx => Array.from(String(tx)).reduce((w, ch) => w + (/[\u0000-ɏ]/.test(ch) ? 6.6 : 11.5), 0);
    const words = (key, where, tx, dx, dy, anchor) => { k.tag(key, where, tx, k.quiet, dx, dy, anchor); const it = k.items && k.items[k.items.length - 1]; if (it && it.kind === 'tag') { delete it.ly; it.fit = wordsW(tx); } };
    if (a.el === 'R') {
      const tx = a.label || 'R', at = a.labelAt || [8, 4];
      let X = null;
      Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if ((pr.a === id || pr.b === id) && (D.sig[k2] || 0) > 0.5) { const o = pr.a === id ? pr.b : pr.a; if (on[o] && T.atoms[T.ids[o]].el !== 'H') X = o; } });
      if (!X) words('a' + id, Q, tx, at[0], at[1], a.labelAnchor || 'start');
      else {
        const d = unit(sub(Q, P(X)));
        let e = cross(d, UP);
        if (Math.hypot(e.x, e.y, e.z) < 0.2) e = cross(d, V(1, 0, 0));
        e = unit(e);
        const wv = [];
        for (let j = 0; j <= 12; j += 1) wv.push(add(add(Q, mul(e, (-0.5 + j / 12) * BLEN)), mul(d, 0.1 * BLEN * Math.sin(j * Math.PI / 3))));
        wv.slice(1).forEach((pt, j) => k.bond('rw' + id + j, wv[j], pt, 1, 1, false, 1));
        words('a' + id, add(Q, mul(d, 0.3 * BLEN)), tx, at[0], at[1], a.labelAnchor || 'start');
      }
    }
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
    const facts = () => {
      const VT2 = view.T, Df = deriveOne(VT2, p, 'main', Object.assign({}, Wd.opt, { view: oneDrawing(view, view.near) }));
      const pis = [], qs = [];
      // names as the reader sees them: this drawing's own name, else the atom's name, else the element (never the form's id)
      const an = (view.ctl.atomNames || {})[view.near] || {};
      const nm0 = id => { const a = VT2.atoms.find(x => x.id === id) || {}; if (an[id]) return an[id]; const o = a.name === undefined ? null : (typeof a.name === 'string' || isTrack(a.name) ? a.name : a.name.text); const t = isTrack(o) ? step(o, p, '') : o; return t || a.el || id; };
      // two atoms with the same name (the two O of a carboxylate): say which one by where it sits in the 2D drawing
      const nmOf = id => {
        const n0 = nm0(id), me = VT2.atoms.find(x => x.id === id), twins = VT2.atoms.filter(a => a.id !== id && a.xy !== undefined && a.el !== 'H' && nm0(a.id) === n0);
        if (!me || me.xy === undefined || twins.length !== 1) return n0;
        const A = xyNow(me, p), B = xyNow(twins[0], p), dx = A[0] - B[0], dy = A[1] - B[1];
        return (Math.abs(dy) >= Math.abs(dx) ? (dy > 0 ? '上面的' : '下面的') : (dx > 0 ? '右邊的' : '左邊的')) + (/^[A-Za-z]/.test(n0) ? ' ' : '') + n0;
      };
      VT2.entries.forEach(e => { const r = VT2.restAt(e, p); if (!r || !r.forms || VT2.formGroup[Object.keys(r.forms)[0]] !== view.group) return; const pl = r.forms[view.near]; if (pl && pl.t === 'pi') pis.push(nmOf(pl.a) + '＝' + nmOf(pl.b)); });
      VT2.atoms.forEach(a => { const f = Df.formal[a.id]; if (Math.abs(f) > 0.5 && VT2.pi.some(sy => sy.atoms.includes(a.id))) qs.push(nmOf(a.id) + ' ' + (f > 0 ? '+' : '−') + Math.round(Math.abs(f))); });
      return '共振畫法 ' + (view.idx + 1) + '（' + view.tags[view.near] + '）：雙鍵畫在 ' + (pis.join('、') || '（這一張沒有雙鍵）') + '；' + (qs.length ? '形式電荷：' + qs.join('、') : '沒有形式電荷') + '。原子都不動，只有 π 電子換位置。';
    };
    const tx = mid ? (sv.between || '從一張畫法換到下一張：只有 π 電子換位置，原子都沒有動。') : (sv[view.near] || facts());
    sy = [0, tx];
  }
  return { say: sy ? sy[1] : '', sayColor: sy && sy[2] ? colorOf(k, sy[2], k.ink) : null, count: step(dom.T.count, p, ''), derived: D };
}

// what an atom is called in the 2D drawing: hydrogens that never react are folded into the atom they sit on
function label2D(T, a, D) {
  if (a.label2D !== undefined) return { text: a.label2D, anchor: a.anchor2D };
  if (a.el === 'H' || a.el === 'R') return { text: a.el };
  let nH = 0, heavy = 0, sx = 0, carbonNow = 0;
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
    if ((o.el === 'C' || o.el === 'R') && (!D || D.order(k2) > 0.5)) carbonNow += 1;
  });
  const hs = nH ? 'H' + SUBS[nH] : '';
  // a bare carbon is left unwritten only where the carbon skeleton implies it; O=C=O has no skeleton, so its C is written
  if (a.el === 'C' && !nH) return { text: heavy >= 2 && carbonNow > 0 ? '' : 'C' };
  if (nH && heavy <= 1 && sx > 0.3) return { text: hs + a.el, anchor: 'end' };
  return { text: a.el + hs };
}

// ---- stereochemistry (0.7.0) ----
// A form declares, for a stereocentre, R or S at some moment(s) of the reaction, and which of its bonds the 2D drawing shows as wedges
// (前: toward you, solid; 後: away from you, hashed). The engine ranks the four neighbours by the CIP rules (atomic number, then
// outward sphere by sphere, a double bond counting its partner twice) using the bonds it derives, then reads R or S from where the
// neighbours sit: in 3D from the positions, in 2D from the drawing and its wedges. Both have to say what the form says (G5).
const CIP_Z = { H: 1, C: 6, N: 7, O: 8, S: 16 };
const stereoWin = st => (Array.isArray(st.t) ? st.t : [st.t === undefined ? 1 : st.t, st.t === undefined ? 1 : st.t]);
// the tree of what hangs on atom id, reached from atom `from` (R hides its contents: its branch cannot be ranked past it)
function cipTree(T, D, from, id, depth) {
  const a = T.atoms[T.ids[id]];
  if (a.el === 'R') return { z: 6, kids: null };
  const node = { z: CIP_Z[a.el] || 0, kids: [] };
  if (depth <= 0) return node;
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2];
    if (pr.a !== id && pr.b !== id) return;
    const o = Math.round(D.order(k2));
    if (o < 1) return;
    const nb = pr.a === id ? pr.b : pr.a, eb = T.atoms[T.ids[nb]].el;
    if (nb !== from) node.kids.push(cipTree(T, D, id, nb, depth - 1));
    for (let i = 1; i < o; i += 1) node.kids.push({ z: eb === 'R' ? 6 : (CIP_Z[eb] || 0), kids: [] });
  });
  return node;
}
// 1: x ranks higher, −1: lower, 0: the same, NaN: cannot tell (a label hides what decides it)
function cipCmp(x, y, depth) {
  if (x.z !== y.z) return x.z > y.z ? 1 : -1;
  if (depth > 12) return 0;
  if (x.kids === null || y.kids === null) return NaN;
  const zs = n => n.kids.map(c => c.z).sort((a, b) => b - a), A = zs(x), B = zs(y);
  for (let i = 0; i < Math.max(A.length, B.length); i += 1) { const u = A[i] || 0, v = B[i] || 0; if (u !== v) return u > v ? 1 : -1; }
  const rank = n => n.kids.slice().sort((p, q) => { const c = cipCmp(q, p, depth + 1); return isNaN(c) ? 0 : c; });
  const RA = rank(x), RB = rank(y);
  for (let i = 0; i < RA.length; i += 1) { const c = cipCmp(RA[i], RB[i], depth + 1); if (c !== 0) return c; }
  return 0;
}
// R or S of atom id, given a vector from it to each neighbour; { err } when it cannot be told
function cipConfig(T, D, id, vecOf) {
  const nbs = [];
  Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if ((pr.a === id || pr.b === id) && (D.sig[k2] || 0) > 0.5) nbs.push(pr.a === id ? pr.b : pr.a); });
  if (nbs.length !== 4) return { err: id + ' 這時有 ' + nbs.length + ' 根 σ 鍵；立體中心要接 4 個原子' };
  const br = nbs.map(n => ({ id: n, tree: cipTree(T, D, id, n, 10) }));
  br.sort((p, q) => { const c = cipCmp(q.tree, p.tree, 0); return isNaN(c) ? 0 : c; });
  for (let i = 0; i < 3; i += 1) {
    const c = cipCmp(br[i].tree, br[i + 1].tree, 0);
    if (isNaN(c)) return { err: br[i].id + ' 和 ' + br[i + 1].id + ' 誰比較優先，要看牌子裡面的結構，判斷不出來' };
    if (c === 0) return { err: br[i].id + ' 和 ' + br[i + 1].id + ' 的優先順序一樣，' + id + ' 不是立體中心' };
  }
  const v = br.map(b => vecOf(b.id));
  if (v.some(x => !x)) return { err: '有鄰居的位置不知道' };
  const { sub, cross, dot } = MATH, d = v[3];
  const tp = dot(sub(v[0], d), cross(sub(v[1], d), sub(v[2], d)));
  return { cip: tp < 0 ? 'R' : 'S', order: br.map(b => b.id) };
}
// which way round four neighbours sit (by their ids, not by CIP): +1 or −1; used where a form draws wedges without naming R or S
function handOf(T, D, id, vecOf) {
  const nbs = [];
  Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if ((pr.a === id || pr.b === id) && (D.sig[k2] || 0) > 0.5) nbs.push(pr.a === id ? pr.b : pr.a); });
  if (nbs.length !== 4) return { err: id + ' 這時有 ' + nbs.length + ' 根 σ 鍵；畫楔形的原子要接 4 個原子' };
  nbs.sort();
  const v = nbs.map(vecOf);
  if (v.some(x => !x)) return { err: '有鄰居的位置不知道' };
  const { sub, cross, dot } = MATH, d = v[3];
  return { hand: dot(sub(v[0], d), cross(sub(v[1], d), sub(v[2], d))) < 0 ? -1 : 1 };
}
// R or S as the 2D drawing shows it: wedges come out of the page (前) or go into it (後); a neighbour without a 2D place (a folded H) sits opposite the others
function cip2D(T, D, st, tt, hand) {
  const W = st.wedge || {}, A = T.atoms[T.ids[st.atom]], cA = xyNow(A, tt);
  const vec = {}, missing = [];
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2];
    if ((pr.a !== st.atom && pr.b !== st.atom) || (D.sig[k2] || 0) <= 0.5) return;
    const nb = pr.a === st.atom ? pr.b : pr.a, B = T.atoms[T.ids[nb]], kind = W[st.atom + '-' + nb] || W[nb + '-' + st.atom];
    if (B.xy === undefined) { missing.push(nb); return; }
    const q = xyNow(B, tt), dx = q[0] - cA[0], dy = q[1] - cA[1], L = Math.hypot(dx, dy) || 1;
    vec[nb] = MATH.V(dx / L, dy / L, kind === '前' ? 0.8 : (kind === '後' ? -0.8 : 0));
  });
  if (missing.length > 1) return { err: st.atom + ' 有 ' + missing.length + ' 個鄰居沒有 2D 位置，看不出立體' };
  if (missing.length === 1) { let sx = MATH.V(0, 0, 0); Object.keys(vec).forEach(kx => { sx = MATH.add(sx, vec[kx]); }); vec[missing[0]] = MATH.mul(sx, -1); }
  return hand ? handOf(T, D, st.atom, id => vec[id] || null) : cipConfig(T, D, st.atom, id => vec[id] || null);
}
const wedgeOf = (T, a, b) => {
  let w = null;
  (T.stereo || []).forEach(st => { const W = st.wedge || {}, kind = W[a + '-' + b] || W[b + '-' + a]; if (kind && (st.atom === a || st.atom === b)) w = { from: st.atom, to: st.atom === a ? b : a, kind }; });
  return w;
};
// a wedge from (x0, y0) (the stereocentre, narrow end) to (x1, y1); s0, s1 leave room for the atoms' letters
function wedgeNode(key, x0, y0, x1, y1, kind, op, ink, s0, s1) {
  const L = Math.max(1, Math.hypot(x1 - x0, y1 - y0)), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux;
  const ax = x0 + ux * s0, ay = y0 + uy * s0, bx = x1 - ux * s1, by = y1 - uy * s1, W = 3.6, f1 = v => v.toFixed(1);
  if (kind === '前') return h('path', { key, d: 'M' + f1(ax) + ' ' + f1(ay) + ' L' + f1(bx + nx * W) + ' ' + f1(by + ny * W) + ' L' + f1(bx - nx * W) + ' ' + f1(by - ny * W) + ' Z', fill: ink, opacity: op });
  const ls = [];
  for (let i = 1; i <= 7; i += 1) { const f = i / 7, cx = ax + (bx - ax) * f, cy = ay + (by - ay) * f, w = 0.6 + (W - 0.6) * f; ls.push(h('line', { key: 'w' + i, x1: f1(cx + nx * w), y1: f1(cy + ny * w), x2: f1(cx - nx * w), y2: f1(cy - ny * w), stroke: ink, strokeWidth: 1.2 })); }
  return h('g', { key, opacity: op }, ls);
}

// the yellow ring: "this is the atom being talked about now" (a teaching choice; it may follow the progress)
const RING_COL = '#E0A800';
const ringOn = (a, p) => a.ring !== undefined && !!(a.ring === true ? 1 : step(a.ring, p, 0));
const ringEver = (a, p) => a.ring !== undefined && (a.ring === true || (isTrack(a.ring) ? a.ring.some(st => st[0] <= p + 1e-9 && !!st[1]) : !!a.ring));
function twoDForm(T, k, s, box, stage, prev) {
  const p = s.p || 0, cfg = T.twoD, G = gatesOf(T, s), view = viewOf(T, s), asHybrid = !view && cfg.draw === '混成', D = deriveForm(T, p, asHybrid ? 'hyb' : 'main', { gates: G, view });
  const [x0, y0, w, bh] = box;
  const vs = view ? viewedSet(T, p, view, G) : null;      // in the resonance view: only the molecule being looked at
  const atoms2 = T.atoms.filter(a => a.xy !== undefined && num(a.show, p, 1) >= 0.5 && (!vs || vs[a.id]));
  const idx = {};
  atoms2.forEach((a, i) => { idx[a.id] = i; });
  const xyAt = (a, tt) => { const v = a.xy; if (!isTrack(v)) return v; const [i, j, u] = seg(v, tt); return [v[i][1][0] + (v[j][1][0] - v[i][1][0]) * ez(u), v[i][1][1] + (v[j][1][1] - v[i][1][1]) * ez(u)]; };
  // a step of a series: the previous tab's molecule on the left, an arrow, then this tab's own drawing
  let pg = null;
  if (prev && !view) {
    const PT = prev.T, Gp = gatesOf(PT, {}), mol = mainMol(PT), set = bondedSet(PT, 1, Gp, PT.atoms.filter(a => a.mol === mol && a.el !== 'H').map(a => a.id));
    pg = cellGeom(PT, PT.atoms.filter(a => set[a.id]), 1);
    pg.Df = deriveOne(PT, 1, (PT.twoD || {}).draw === '混成' ? 'hyb' : 'main', { gates: Gp });
    pg.name = step(((PT.mols || []).find(m => m.id === mol) || {}).name, 1, '');
  }
  // the fit is worked out once per window size, from every atom the 2D drawing can show (so nothing shifts when you look at one molecule only)
  const fitKey = box.join(',') + (pg ? 'p' : '');
  if (!T._fit2d || T._fit2d.key !== fitKey) {
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    [0, 0.25, 0.5, 0.75, 1].forEach(tt => T.atoms.filter(a => a.xy !== undefined).forEach(a => { const q = xyAt(a, tt); bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); }));
    by0 -= 0.6;
    const fx = pg ? x0 + w * 0.44 : x0, fw = pg ? w * 0.56 : w;
    const iw = fw - (pg ? 40 : 60), ih = bh - 74;
    let sc = Math.min(cfg.scale || 34, iw / Math.max(0.5, bx1 - bx0), ih / Math.max(0.5, by1 - by0));
    if (pg) sc = Math.min(sc, (w * 0.3 - 30) / Math.max(0.5, pg.bx1 - pg.bx0), ih / Math.max(0.5, pg.by1 - pg.by0 + 0.6));
    T._fit2d = { key: fitKey, sc, ox: fx + fw / 2 - sc * (bx0 + bx1) / 2, oy: y0 + 32 + (bh - 56) / 2 + sc * (by0 + by1) / 2, base: by0 };
  }
  const fit = T._fit2d, sc = fit.sc, ox = fit.ox, oy = fit.oy;
  const pt = q => ({ x: q[0], y: -q[1] });
  const pts = atoms2.map(a => pt(xyAt(a, p)));
  const at2 = id => pts[idx[id]];
  const has = id => id in idx;
  const bonds = [], wedges = [];
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2];
    if (!has(pr.a) || !has(pr.b)) return;
    const o = D.order(k2);
    if (o <= 0.03) return;
    const sd = (cfg.sides || {})[pr.a + '-' + pr.b] || (cfg.sides || {})[pr.b + '-' + pr.a];
    let cen = sd ? pt(sd) : null;
    if (!cen) { const A = at2(pr.a), B = at2(pr.b); cen = { x: (A.x + B.x) / 2 + Math.abs(B.y - A.y) + 0.01, y: (A.y + B.y) / 2 + Math.abs(B.x - A.x) }; }
    const wg = wedgeOf(T, pr.a, pr.b);              // 0.8.0: wedges stay while you look at the resonance drawings
    if (wg && o < 1.03) { wedges.push([wg.from, wg.to, wg.kind, Math.min(1, o)]); return; }
    if (o < 0.97) bonds.push([idx[pr.a], idx[pr.b], 0, cen, o, true]);
    else bonds.push([idx[pr.a], idx[pr.b], Math.min(1, Math.max(0, o - 1)), cen]);
  });
  const labs = [];
  atoms2.forEach((a, i) => { const lb = label2D(T, a, D); if (lb.text) labs.push([i, lb.text, a.el === 'O' ? k.RED : undefined, lb.anchor]); });
  const lettered = {};
  labs.forEach(l => { lettered[atoms2[l[0]].id] = 1; });
  const wedgeKids = wedges.map((w, i) => { const A = at2(w[0]), B = at2(w[1]); return wedgeNode('wg' + i, ox + sc * A.x, oy + sc * A.y, ox + sc * B.x, oy + sc * B.y, w[2], w[3], k.ink, lettered[w[0]] ? 5.5 : 0, lettered[w[1]] ? 5.5 : 0); });
  // R or S beside a stereocentre while the form says it holds
  (view ? [] : (T.stereo || [])).forEach((st, i) => {
    const w = stereoWin(st);
    if (!has(st.atom) || (st.cip === undefined && !st.text) || st.text === '' || p < w[0] - 1e-6 || p > w[1] + 1e-6) return;   // text '' : checked, not written
    const A = at2(st.atom), at = st.at || [14, -12];
    wedgeKids.push(h('text', { key: 'cip' + i, x: ox + sc * A.x + at[0], y: oy + sc * A.y + at[1], textAnchor: 'middle', fontSize: 11, fontStyle: 'italic', fontWeight: 700, fill: k.ink }, st.text || ('(' + st.cip + ')')));
  });
  const marks = [], fracs = [];
  const mk = (id, kind, def) => ((cfg.marks || {})[id] || {})[kind] || def;
  atoms2.forEach(a => {
    const f = D.formal[a.id];
    if (Math.abs(f) <= 0.05 || (a.el === 'R' && a.hand === true)) return;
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
  const kids = [k.sk('s2d', ox, oy, sc, pts, bonds, labs, marks, arrs)].concat(fracs, wedgeKids);
  if (pg) {
    const pcx = x0 + w * 0.17, ym = y0 + 32 + (bh - 56) / 2 - 0.3 * sc, xa = x0 + w * 0.33, xb = x0 + w * 0.45;
    kids.push(cellDraw(k, 's2p', pg, pg.Df, pcx, ym, sc));
    const nameY = Math.max(oy - sc * fit.base + 4, ym + sc * (pg.by1 - pg.by0) / 2 + 0.6 * sc + 4);
    if (pg.name) kids.push(h('text', { key: 'pn', x: pcx, y: nameY, textAnchor: 'middle', fontSize: 11.5, fontWeight: 600, fill: k.quiet }, pg.name));
    kids.push(h('line', { key: 'sa', x1: xa, y1: ym, x2: xb - 7, y2: ym, stroke: k.ink, strokeWidth: 1.6 }));
    kids.push(h('path', { key: 'sh', d: 'M' + (xb - 9) + ' ' + (ym - 4.5) + ' L' + xb + ' ' + ym + ' L' + (xb - 9) + ' ' + (ym + 4.5) + ' Z', fill: k.ink }));
    if (prev.over) kids.push(h('text', { key: 'so', x: (xa + xb) / 2, y: ym - 8, textAnchor: 'middle', fontSize: 11.5, fontWeight: 700, fill: k.RED }, prev.over));
    if (prev.under) kids.push(h('text', { key: 'su', x: (xa + xb) / 2, y: ym + 16, textAnchor: 'middle', fontSize: 10, fill: k.quiet }, prev.under));
  }
  // the 2D drawing keeps the record: every atom ringed so far stays ringed (the 3D picture rings only the current one), and α/β are written beside the atom
  atoms2.forEach(a => {
    const X = ox + sc * pts[idx[a.id]].x, Y = oy + sc * pts[idx[a.id]].y;
    if (ringEver(a, p)) kids.push(h('circle', { key: 'yr' + a.id, cx: X, cy: Y, r: 10, fill: 'none', stroke: RING_COL, strokeWidth: 2, opacity: ringOn(a, p) ? 1 : 0.55 }));
    const sb = step(a.sub, p, '');
    if (sb && a.ring !== undefined) { const at = mk(a.id, 'sub', [0, 22]); kids.push(h('text', { key: 'sb' + a.id, x: X + at[0], y: Y + at[1], textAnchor: 'middle', fontSize: 11.5, fontWeight: 700, fill: k.ink }, sb)); }
  });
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
  const eqTx = step(T.equation, p, '');
  if (eqTx) kids.push(h('text', { x: x0 + w / 2, y: y0 + bh - 10, textAnchor: 'middle', fontSize: 11.5, fill: k.quiet }, eqTx));
  return k.winBox('w2d', x0, y0, w, bh, view ? '2D 結構式：目前這一張共振畫法' : (cfg.title || (T.lang === 'en' ? '2D structure: the whole reaction (in step with 3D)' : '2D 結構式：完整的反應（和 3D 同步）')), h('g', null, kids));
}

// the molecule being looked at in the resonance view: whatever is bonded, right now, to the atoms this group's electron pairs sit on
function viewedSet(T, p, view, G) {
  const Dh = deriveOne(T, p, 'hyb', { gates: G, view }), g = view.group;
  const drawn = id => { const a = T.atoms[T.ids[id]]; return a.xy !== undefined && num(a.show, p, 1) >= 0.5; };
  const inCell = {}, todo = [];
  T.entries.forEach(e => { const r = T.restAt(e, p); if (!r || !r.forms || T.formGroup[Object.keys(r.forms)[0]] !== g) return; Object.keys(r.forms).forEach(nm => atomsOfPlace(r.forms[nm]).forEach(id => { if (!inCell[id] && drawn(id)) { inCell[id] = 1; todo.push(id); } })); });
  while (todo.length) {
    const id = todo.pop();
    Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if (pr.a !== id && pr.b !== id) return; const o = pr.a === id ? pr.b : pr.a; if (!inCell[o] && drawn(o) && Dh.order(k2) > 0.5) { inCell[o] = 1; todo.push(o); } });
  }
  return inCell;
}

// ---- small 2D drawings side by side under the 3D picture, with a frame around the one you are at.
// One mechanism, three uses: the drawings of a resonance group, the resting structures of a reaction, the tabs of a form.
const xyNow = (a, p) => { const v = a.xy; if (!isTrack(v)) return v; const [i, j, u] = seg(v, p); return [v[i][1][0] + (v[j][1][0] - v[i][1][0]) * ez(u), v[i][1][1] + (v[j][1][1] - v[i][1][1]) * ez(u)]; };
// where the atoms of one small drawing sit
function cellGeom(T, atoms2, p) {
  const idx = {};
  atoms2.forEach((a, i) => { idx[a.id] = i; });
  const pts = atoms2.map(a => { const q = xyNow(a, p); return { x: q[0], y: -q[1] }; });
  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  pts.forEach(q => { bx0 = Math.min(bx0, q.x); bx1 = Math.max(bx1, q.x); by0 = Math.min(by0, q.y); by1 = Math.max(by1, q.y); });
  return { T, atoms2, idx, pts, bx0, bx1, by0, by1, p };
}
// one small drawing: bonds, labels and charges as the given state says
function cellDraw(k, key, geo, Df, cx, yc, sc, lpForm) {
  const T = geo.T, cfg = T.twoD || {}, idx = geo.idx, pts = geo.pts, has = id => id in idx, p = geo.p;
  const bonds = [], wedges = [];
  Object.keys(T.pairs).forEach(k2 => {
    const pr = T.pairs[k2];
    if (!has(pr.a) || !has(pr.b)) return;
    const o = Df.order(k2);
    if (o <= 0.03) return;
    const sd = (cfg.sides || {})[pr.a + '-' + pr.b] || (cfg.sides || {})[pr.b + '-' + pr.a];
    let cen = sd ? { x: sd[0], y: -sd[1] } : null;
    if (!cen) { const A = pts[idx[pr.a]], B = pts[idx[pr.b]]; cen = { x: (A.x + B.x) / 2 + Math.abs(B.y - A.y) + 0.01, y: (A.y + B.y) / 2 + Math.abs(B.x - A.x) }; }
    const wg = wedgeOf(T, pr.a, pr.b);
    if (wg && o >= 0.97 && o < 1.03) { wedges.push([wg.from, wg.to, wg.kind]); return; }
    if (o < 0.97) bonds.push([idx[pr.a], idx[pr.b], 0, cen, o, true]);
    else bonds.push([idx[pr.a], idx[pr.b], Math.min(1, Math.max(0, o - 1)), cen]);
  });
  const labs = [];
  geo.atoms2.forEach((a, i) => { const lb = label2D(T, a, Df); if (lb.text) labs.push([i, lb.text, a.el === 'O' ? k.RED : undefined, lb.anchor]); });
  const marks = [], mk = (id, kind, def) => ((cfg.marks || {})[id] || {})[kind] || def;
  geo.atoms2.forEach(a => { const f = Df.formal[a.id]; if (Math.abs(f) > 0.05 && !(a.el === 'R' && a.hand === true)) { const at = mk(a.id, 'charge', [10, -8]); marks.push([idx[a.id], Math.sign(f), MATH.cl(Math.abs(f)), at[0], at[1]]); } });
  // a pair that this drawing parks on a carbon is shown as two dots
  T.entries.forEach(e => { const r = T.restAt(e, p); if (!r) return; const pl = r.forms ? r.forms[lpForm || Object.keys(r.forms)[0]] : null; if (lpForm && pl && pl.t === 'p' && has(pl.a) && T.atoms[T.ids[pl.a]].el === 'C') { const at = mk(pl.a, 'lp', [0, -12]); marks.push([idx[pl.a], 0, 1, at[0], at[1]]); } });
  const ox = cx - sc * (geo.bx0 + geo.bx1) / 2, oy = yc - sc * (geo.by0 + geo.by1) / 2, sk2 = k.sk(key, ox, oy, sc, pts, bonds, labs, marks, []);
  if (!wedges.length) return sk2;
  const lettered = {};
  labs.forEach(l => { lettered[geo.atoms2[l[0]].id] = 1; });
  return h('g', { key: key + 'w' }, [sk2].concat(wedges.map((w, i) => { const A = pts[idx[w[0]]], B = pts[idx[w[1]]]; return wedgeNode('wg' + i, ox + sc * A.x, oy + sc * A.y, ox + sc * B.x, oy + sc * B.y, w[2], 1, k.ink, lettered[w[0]] ? 4.5 : 0, lettered[w[1]] ? 4.5 : 0); })));
}
// the row itself. cells: [{geo, Df, label, lpForm, dim}]; cur = which one gets the frame; join = the sign between two neighbours
function stripRow(k, y0, title, cells, cur, join, maxScale) {
  const n = cells.length, out = [];
  const gap = 34, cw = Math.min(176, (712 - gap * (n - 1)) / n);
  const mw = Math.max.apply(null, cells.map(c => c.geo.bx1 - c.geo.bx0)), mh = Math.max.apply(null, cells.map(c => c.geo.by1 - c.geo.by0));
  const sc = Math.min(maxScale || 26, (cw - 44) / Math.max(0.5, mw), 84 / Math.max(0.5, mh));
  const ch = Math.max(64, sc * mh + 34);
  const tot = n * cw + (n - 1) * gap, xs = 380 - tot / 2, yc = y0 + 34 + ch / 2;
  out.push(h('line', { key: 'ln', x1: 24, y1: y0, x2: 736, y2: y0, stroke: 'var(--ec-grid)' }));
  out.push(h('text', { key: 'tt', x: 24, y: y0 + 18, fontSize: 12, fill: k.quiet }, title));
  cells.forEach((c, j) => {
    const cx = xs + j * (cw + gap) + cw / 2;
    if (j === cur) out.push(h('rect', { key: 'fr' + j, x: cx - cw / 2, y: y0 + 26, width: cw, height: ch + 24, rx: 8, fill: 'none', stroke: k.PUR, strokeWidth: 1.8 }));
    out.push(h('g', { key: 'c' + j, opacity: c.dim ? 0.45 : 1 }, [cellDraw(k, 'rs' + j, c.geo, c.Df, cx, yc, sc, c.lpForm)]));
    out.push(h('text', { key: 'lb' + j, x: cx, y: y0 + 34 + ch + 10, textAnchor: 'middle', fontSize: 11.5, fontWeight: j === cur ? 700 : 400, fill: j === cur ? k.ink : k.quiet }, c.label || ''));
    if (j < n - 1 && join) out.push(h('text', { key: 'eq' + j, x: cx + cw / 2 + gap / 2, y: yc + 5, textAnchor: 'middle', fontSize: 17, fill: c.joinOn ? k.ORG : k.ink }, join));
    if (j < n - 1 && c.joinText) out.push(h('text', { key: 'jt' + j, x: cx + cw / 2 + gap / 2, y: yc - 14, textAnchor: 'middle', fontSize: 10, fill: c.joinOn ? k.ORG : k.quiet }, c.joinText));
  });
  return { node: h('g', { key: 'strip' }, out), height: 34 + ch + 28 };
}

// use 1 — the resonance view: every drawing of the group, a frame around the one you are at
function resStrip(T0, k, s, y0) {
  const view = viewOf(T0, s);
  if (!view) return null;
  const T = view.T, p = s.p || 0, F = view.cand.forms, cfg = T.twoD || {};
  const G = gatesOf(T, s), inCell = viewedSet(T, p, view, G);
  const atoms2 = T.atoms.filter(a => inCell[a.id]);
  if (!atoms2.length) return null;
  const geo = cellGeom(T, atoms2, p);
  const cells = F.map((form, j) => ({ geo, Df: deriveOne(T, p, 'main', { gates: G, view: oneDrawing(view, form) }), label: (j + 1) + '・' + view.tags[form], lpForm: form }));
  return stripRow(k, y0, '平面圖的共振畫法（框起來的是目前這一張）', cells, view.idx, '↔', cfg.stripScale);
}

// the atoms that are, at time t, bonded (directly or through others) to the given seed atoms and drawn in 2D
function bondedSet(T, t, G, seeds) {
  const Dh = deriveOne(T, t, 'hyb', { gates: G });
  const drawn = id => { const a = T.atoms[T.ids[id]]; return a.xy !== undefined && num(a.show, t, 1) >= 0.5; };
  const inCell = {}, todo = [];
  seeds.forEach(id => { if (!inCell[id] && drawn(id)) { inCell[id] = 1; todo.push(id); } });
  while (todo.length) {
    const id = todo.pop();
    Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if (pr.a !== id && pr.b !== id) return; const o = pr.a === id ? pr.b : pr.a; if (!inCell[o] && drawn(o) && Dh.order(k2) > 0.5) { inCell[o] = 1; todo.push(o); } });
  }
  return inCell;
}
// which molecule a strip follows: the one the form names, else the one with the most non-hydrogen atoms drawn in 2D
function mainMol(T, asked) {
  if (asked) return asked;
  const cnt = {};
  T.atoms.forEach(a => { if (a.xy !== undefined && a.el !== 'H' && a.mol) cnt[a.mol] = (cnt[a.mol] || 0) + 1; });
  return Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
}

// use 2 — a reaction with several stops: its resting structures in a row, a frame around the one you are nearest to.
// The form asks for it (twoD.stages): whether a stop in the middle is a real intermediate or only a pause for teaching is chemistry, not the engine's call.
function stageStrip(T, k, s, y0) {
  const cfg = T.twoD || {}, R = T.rests || [];
  if (!T.has2D || !cfg.stages || !T.hasMoves || R.length < 2) return null;
  const p = s.p || 0, G = gatesOf(T, s), so = typeof cfg.stages === 'object' ? cfg.stages : {};
  const mol = mainMol(T, so.mol), seeds = T.atoms.filter(a => a.mol === mol && a.el !== 'H').map(a => a.id);
  const cells = R.map((r, j) => {
    const set = bondedSet(T, r.at, G, seeds), atoms2 = T.atoms.filter(a => set[a.id]);
    return { geo: cellGeom(T, atoms2, r.at), Df: deriveOne(T, r.at, cfg.draw === '混成' ? 'hyb' : 'main', { gates: G }), label: (so.names || [])[j] || r.name || ('第 ' + (j + 1) + ' 站'), joinText: (so.steps || [])[j] || '' };
  });
  if (cells.some(c => !c.geo.atoms2.length)) return null;
  // nearest stop; while a step is under way the sign between its two stops lights up
  let cur = 0, best = 9;
  R.forEach((r, j) => { const d = p < r.t0 ? r.t0 - p : (p > r.t1 ? p - r.t1 : 0); if (d < best - 1e-9) { best = d; cur = j; } });
  cells.forEach((c, j) => { c.joinOn = j < R.length - 1 && p > R[j].t1 + 1e-3 && p < R[j + 1].t0 - 1e-3; });
  return stripRow(k, y0, so.title || ('平面圖：' + (R.length - 1) + ' 步反應（框起來的是目前走到哪）'), cells, cur, so.join || '→', cfg.stripScale);
}

// use 3 — a form whose tabs are molecules to be compared: each tab's molecule in a row, a frame around the tab you are in
function tabStrip(tabs, cmp, k, s, y0) {
  const cells = tabs.map((T0, i) => {
    const T = T0, G = gatesOf(T, {}), mol = mainMol(T, (cmp.mols || [])[i]);
    const t = (cmp.at || [])[i] === undefined ? 0 : cmp.at[i];
    const set = bondedSet(T, t, G, T.atoms.filter(a => a.mol === mol && a.el !== 'H').map(a => a.id)), atoms2 = T.atoms.filter(a => set[a.id]);
    return { geo: cellGeom(T, atoms2, t), Df: deriveOne(T, t, (T.twoD || {}).draw === '混成' ? 'hyb' : 'main', { gates: G }), label: (cmp.names || [])[i] || T.label || '', dim: i !== (s.tab || 0) };
  });
  if (cells.some(c => !c.geo.atoms2.length)) return null;
  return stripRow(k, y0, cmp.title || '平面圖：每個分頁的分子（框起來的是目前這一頁）', cells, s.tab || 0, '', cmp.scale);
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


// who pulls the shared electrons harder (only used for the textbook oxidation number)
const PAULING = { H: 2.2, C: 2.55, N: 3.04, O: 3.44, F: 3.98, P: 2.19, S: 2.58, Cl: 3.16, Br: 2.96, I: 2.66 };
// the same atom followed across the tabs: its estimated charge as a bar, with the bonds that explain it counted underneath
function atomBars(tabs, cmp, k, s, y0) {
  const rows = tabs.map((T, i) => {
    const id = Array.isArray(cmp.atom) ? cmp.atom[i] : cmp.atom, t = (cmp.at || [])[i] === undefined ? 1 : cmp.at[i];
    const Dh = deriveOne(T, t, 'hyb', { gates: gatesOf(T, {}) }), Dm = deriveOne(T, t, 'main', { gates: gatesOf(T, {}) });
    // bonds counted on the main drawing (a double bond counts as two); the bookkeeping number beside it is the textbook oxidation number
    let nH = 0, nO = 0, ox = Math.round(Dm.formal[id]);
    Object.keys(T.pairs).forEach(k2 => { const pr = T.pairs[k2]; if (pr.a !== id && pr.b !== id) return; const o = T.atoms[T.ids[pr.a === id ? pr.b : pr.a]], n = Math.round(Dm.order(k2)); if (!T.onStage[o.id] || !n) return; if (o.el === 'H') nH += n; if (o.el === 'O') nO += n; const d = (PAULING[o.el] || 0) - (PAULING[T.atoms[T.ids[id]].el] || 0); if (PAULING[o.el] && Math.abs(d) > 0.01) ox += n * Math.sign(d); });
    return { q: Math.round(Dh.estS[id] * 10) / 10, nH, nO, ox, el: T.atoms[T.ids[id]].el };
  });
  const n = rows.length, out = [], top = Math.max(0.3, Math.max.apply(null, rows.map(r => Math.abs(r.q))));
  const BW = Math.min(134, 660 / n), BX = 380 - BW * n / 2 + BW / 2, B0 = y0 + 100, H = 52, neg = rows.some(r => r.q < -0.05);
  const base = neg ? B0 - H / 2 : B0, sc = (neg ? H / 2 : H) / top;
  out.push(h('line', { key: 'ln', x1: 24, y1: y0, x2: 736, y2: y0, stroke: 'var(--ec-grid)' }));
  out.push(h('text', { key: 'tt', x: 24, y: y0 + 18, fontSize: 12, fill: k.quiet }, cmp.title || ''));
  out.push(h('line', { key: 'bl', x1: BX - BW / 2 - 6, y1: base, x2: BX + BW * (n - 1) + BW / 2 + 6, y2: base, stroke: k.quiet, strokeWidth: 1 }));
  rows.forEach((r, i) => {
    const cx = BX + i * BW, cur = i === (s.tab || 0), hgt = Math.abs(r.q) * sc, col = r.q < 0 ? k.RED : k.BLUE;
    if (cur) out.push(h('rect', { key: 'fr' + i, x: cx - BW / 2 + 8, y: y0 + 28, width: BW - 16, height: 132, rx: 8, fill: 'none', stroke: k.PUR, strokeWidth: 1.8 }));
    if (hgt > 0.5) out.push(h('rect', { key: 'b' + i, x: cx - 19, y: r.q < 0 ? base : base - hgt, width: 38, height: hgt, rx: 2, fill: col, fillOpacity: cur ? 0.6 : 0.25 }));
    out.push(h('text', { key: 'v' + i, x: cx, y: (r.q < 0 ? base + hgt + 14 : base - hgt - 6), textAnchor: 'middle', fontSize: 12, fontWeight: 700, fill: col }, Math.abs(r.q) < 0.05 ? '0' : sgn(r.q, 1)));
    out.push(h('text', { key: 'n' + i, x: cx, y: B0 + 18, textAnchor: 'middle', fontSize: 11.5, fontWeight: cur ? 700 : 400, fill: k.ink }, (cmp.names || [])[i] || ''));
    out.push(h('text', { key: 'c' + i, x: cx, y: B0 + 33, textAnchor: 'middle', fontSize: 10.5, fill: k.quiet }, r.el + '–H ' + r.nH + '・' + r.el + '–O ' + r.nO));
    out.push(h('text', { key: 'o' + i, x: cx, y: B0 + 48, textAnchor: 'middle', fontSize: 10.5, fill: k.quiet }, '氧化數 ' + (r.ox === 0 ? '0' : sgn(r.ox))));
  });
  (cmp.notes || []).forEach((t, i) => out.push(h('text', { key: 'nt' + i, x: 24, y: B0 + 70 + i * 16, fontSize: 11, fill: k.quiet }, t)));
  return { node: h('g', { key: 'bars' }, out), height: 170 + (cmp.notes || []).length * 16 + 6 };
}
// ---------- form v3 validation: runs before anything is drawn ----------
function validateForm(form) {
  const issues = [], late = [];   // late: rules about the small windows; they never hide a structural error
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
    const errL = (rule, where, msg) => late.push({ rule, level: 'error', where: W(where), msg });
    const warnL = (rule, where, msg) => late.push({ rule, level: 'warn', where: W(where), msg });
    // W4 (0.7.0): the two windows must agree on the direction; a size that is far off is only a reminder
    const w4 = (where, given, calc, tail) => {
      if (Math.abs(given) > 2 && Math.abs(calc) > 2 && Math.sign(given) !== Math.sign(calc)) errL('W4', where, '自由能和還原電位的方向相反：ΔG 填 ' + given + '（' + (given < 0 ? '下坡' : '上坡') + '），但 −nF·ΔE ＝ ' + calc.toFixed(1) + ' kJ/mol（' + (calc < 0 ? '下坡' : '上坡') + '）' + tail);
      else if (Math.abs(calc - given) > Math.max(5, 0.5 * Math.max(Math.abs(calc), Math.abs(given)))) warnL('W4', where, '自由能和還原電位的大小差很多：ΔG 填 ' + given + '，−nF·ΔE ＝ ' + calc.toFixed(1) + ' kJ/mol' + tail + '。方向一樣，所以不擋');
    };
    const n0 = issues.length;
    // ---- F: one field at a time ----
    if (!R.title) err('F1', 'title', '缺少問題（標題）');
    if (!R.equation) err('F1', 'equation', '缺少反應式');
    if (!Number.isInteger(R.charge)) err('F1', 'charge', '淨電荷要是整數');
    if (!TYPES.includes(R.type)) err('F1', 'type', '反應類型只能是 ' + TYPES.join('／'));
    if (!R.footer) err('F1', 'footer', '缺少頁尾說明（要寫出估計電荷的方法）');
    (Array.isArray(R.say) ? R.say : []).forEach(sy => { if (sy[2] !== undefined && !['good', 'red'].includes(sy[2])) err('F1', 'say', '說明的顏色只能是 good、red，或不填'); });
    if (form.compare && ti === 0 && !ci) {
      const all = formTabs(form), nT = (form.tabs || []).length, list = Array.isArray(form.compare) ? form.compare : [form.compare];
      list.forEach((c, i) => {
        const cw = 'compare' + (list.length > 1 ? '[' + i + ']' : '');
        if (!form.tabs) { err('F1', cw, '要有分頁才能比較'); return; }
        if (c.kind !== undefined && !['負電荷', '分子', '原子電荷'].includes(c.kind)) err('F1', cw + '.kind', '只能填 負電荷（預設）／分子／原子電荷');
        if ((c.kind === undefined || c.kind === '負電荷') && (!Array.isArray(c.rows) || c.rows.length !== nT)) err('F1', cw + '.rows', '分頁比較的列數要等於分頁數');
        if (c.names !== undefined && (!Array.isArray(c.names) || c.names.length !== nT)) err('F1', cw + '.names', '名字要每個分頁一個');
        if (c.kind === '原子電荷') {
          if (c.atom === undefined || (Array.isArray(c.atom) && c.atom.length !== nT)) err('F1', cw + '.atom', '要寫追蹤哪個原子（一個代號，或每個分頁一個）');
          else all.forEach((Rt, j) => { const id = Array.isArray(c.atom) ? c.atom[j] : c.atom; if (!(Rt.atoms || []).some(a => a.id === id)) err('F1', cw + '.atom', '分頁 ' + (j + 1) + ' 沒有原子 ' + id); });
          if (!Array.isArray(c.names)) err('F1', cw + '.names', '長條下面要有每個分頁的短名字');
        }
      });
    }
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
    // T4: an atom marked α sits next to a carbon that carries an O; an atom marked β sits next to an α
    {
      const txt = JSON.stringify(R.electrons || []), nb = {};
      const link = (a, b) => { (nb[a] = nb[a] || {})[b] = 1; (nb[b] = nb[b] || {})[a] = 1; };
      (R.bonds || []).forEach(x => { const q = Array.isArray(x) ? x : [x.a, x.b]; link(q[0], q[1]); });
      (txt.match(/(?:bond|pi):[^"@]+/g) || []).forEach(m => { const q = m.split(':')[1].split('-'); if (q.length === 2) link(q[0], q[1]); });
      const elOf = id => ((R.atoms || []).find(a => a.id === id) || {}).el;
      const marks = a => (typeof a.sub === 'string' ? [a.sub] : (Array.isArray(a.sub) ? a.sub.map(st => st[1]) : []));
      const isA = a => marks(a).includes('α'), isB = a => marks(a).includes('β');
      (R.atoms || []).forEach(a => {
        const ns = Object.keys(nb[a.id] || {});
        if (isA(a) && !ns.some(n => elOf(n) === 'C' && Object.keys(nb[n] || {}).some(o => elOf(o) === 'O'))) err('T4', 'atoms.' + a.id + '.sub', '標成 α 的原子，旁邊要有一個接著 O 的碳（羰基碳或羧基碳）');
        if (isB(a) && !ns.some(n => { const x = (R.atoms || []).find(y => y.id === n); return x && isA(x); })) err('T4', 'atoms.' + a.id + '.sub', '標成 β 的原子，旁邊要有一個標成 α 的原子');
      });
    }
    // H1: a hydrogen bond joins an H to an O or N that it is not bonded to; it carries no electrons
    (R.hbonds || []).forEach((hb, hi) => {
      const a = Array.isArray(hb) ? hb[0] : hb.a, b = Array.isArray(hb) ? hb[1] : hb.b, A = (R.atoms || []).find(x => x.id === a), B = (R.atoms || []).find(x => x.id === b);
      if (!A || !B) { err('H1', 'hbonds[' + hi + ']', '找不到原子 ' + (!A ? a : b)); return; }
      const els = [A.el, B.el].sort().join('');
      if (els !== 'HO' && els !== 'HN') err('H1', 'hbonds[' + hi + ']', '氫鍵要一端是 H、另一端是 O 或 N；填的是 ' + A.el + ' 和 ' + B.el);
      if ((R.bonds || []).some(x => { const p0 = Array.isArray(x) ? x : [x.a, x.b]; return (p0[0] === a && p0[1] === b) || (p0[0] === b && p0[1] === a); })) err('H1', 'hbonds[' + hi + ']', a + '–' + b + ' 已經是不變的鍵，不能又是氫鍵');
    });
    (R.atoms || []).forEach(a => { if (a.label !== undefined && a.el !== 'R') err('F3', 'atoms.' + a.id + '.label', '只有 R（代表一整個基團）可以寫 label'); });
    // F14 (0.8.0): omission standard v2, premise 7 — in 2D an H that is not drawn on its own has to be written into its atom's label (CH, OH);
    // a label set to something without H (for example "") would make it disappear
    (R.atoms || []).forEach(a => {
      if (a.label2D === undefined || a.el === 'H' || a.el === 'R' || /H/.test(a.label2D)) return;
      const hidden = (R.bonds || []).map(b => (Array.isArray(b) ? b : [b.a, b.b])).filter(q => q.includes(a.id)).map(q => (q[0] === a.id ? q[1] : q[0]))
        .filter(o => { const x = (R.atoms || []).find(y => y.id === o); return x && x.el === 'H' && x.xy === undefined; });
      if (hidden.length) err('F14', 'atoms.' + a.id + '.label2D', '省略標準第 2 版：2D 的字寫成「' + a.label2D + '」，接在它上面的 ' + hidden.join('、') + ' 就看不到了；把 H 寫進字裡（例如 CH），或給 H 自己的 2D 位置');
    });
    // F13 (0.8.0): omission standard v2, premise 7 — every atom of the model is drawn in 3D as well as in 2D; nothing waits off stage
    (R.mols || []).forEach(m => { if (m.stage === false) err('F13', 'mols.' + m.id + '.stage', '省略標準第 2 版：參與反應的分子 3D 也要畫出來，不能填 stage: false'); });
    (R.atoms || []).forEach(a => {
      if (a.stage === false) err('F13', 'atoms.' + a.id + '.stage', '省略標準第 2 版：3D 也要畫出來，不能填 stage: false');
      else if (a.pos === undefined && a.xy !== undefined) err('F13', 'atoms.' + a.id + '.pos', '省略標準第 2 版：這個原子只有 2D 位置；3D 也要畫，要填 pos');
    });
    // F12 (0.7.0): a label that hands H⁺ on ("hand": true) — a base or an acid the literature does not pin down; it carries a pair or a bond to an H, nothing else
    (R.atoms || []).forEach(a => {
      if (a.hand === undefined) return;
      if (a.hand !== true || a.el !== 'R' || !a.label) { err('F12', 'atoms.' + a.id + '.hand', '交接 H⁺ 的牌子：只能寫在有 label 的 R 上，填 true'); return; }
      const txt = JSON.stringify(R.electrons || []), bad = [];
      (txt.match(/(?:bond|pi):[A-Za-z0-9]+-[A-Za-z0-9]+/g) || []).forEach(m => { const q = m.split(':')[1].split('-'); if (q.includes(a.id)) { const o = (R.atoms || []).find(x => x.id === (q[0] === a.id ? q[1] : q[0])); if (!o || o.el !== 'H' || m.indexOf('pi:') === 0) bad.push(m); } });
      (R.bonds || []).forEach(b => { const q = Array.isArray(b) ? b : [b.a, b.b]; if (q.includes(a.id)) bad.push(q.join('-')); });
      if (bad.length) err('F12', 'atoms.' + a.id + '.hand', '交接 H⁺ 的牌子只能和 H 形成或斷開 σ 鍵，不能有別的鍵：' + [...new Set(bad)].join('、'));
    });
    if (R.levels !== undefined && (typeof R.levels !== 'boolean' || (R.levels && (R.energy || !(R.resonance || []).length)))) err('F1', 'levels', '能階示意（levels: true）只能用在有共振、沒有自己的自由能小視窗的分頁。有反應的分頁，看共振畫法時引擎會自己換上能階示意');
    if (R.twoD && R.twoD.draw !== undefined && R.twoD.draw !== '混成') err('F1', 'twoD.draw', '只能填「混成」，或不填（畫主要的那張畫法）');
    if (R.twoD && R.twoD.wide !== undefined && typeof R.twoD.wide !== 'boolean') err('F1', 'twoD.wide', '填 true（2D 小視窗佔滿整行）或不填');
    if (R.twoD && R.twoD.height !== undefined && !(typeof R.twoD.height === 'number' && R.twoD.height >= 150 && R.twoD.height <= 400)) err('F1', 'twoD.height', '2D 小視窗的高度：150～400 之間的數字');
    if (R.twoD && R.twoD.stages !== undefined && typeof R.twoD.stages !== 'boolean' && (typeof R.twoD.stages !== 'object' || Array.isArray(R.twoD.stages))) err('F1', 'twoD.stages', '填 true／false，或 { title, mol, names, steps, join }');
    Object.keys((R.twoD && R.twoD.marks) || {}).forEach(id => {
      if (!(R.atoms || []).some(a => a.id === id)) { err('F1', 'twoD.marks.' + id, '沒有這個原子'); return; }
      Object.keys(R.twoD.marks[id]).forEach(kd => { const v = R.twoD.marks[id][kd]; if (!['charge', 'lp', 'sub'].includes(kd)) err('F1', 'twoD.marks.' + id + '.' + kd, '只能挪 charge（電荷）、lp（孤電子對的點）、sub（α、β）'); else if (!Array.isArray(v) || v.length !== 2 || v.some(x => typeof x !== 'number')) err('F1', 'twoD.marks.' + id + '.' + kd, '要填 [往右幾格, 往下幾格]'); });
    });
    if (R.twoD && R.twoD.stages && R.twoD.stages.mol !== undefined && !(R.mols || []).some(m => m.id === R.twoD.stages.mol)) err('F1', 'twoD.stages.mol', '沒有這個分子代號');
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
      if (c.kind === '條件' && c.options !== undefined) {
        if (!Array.isArray(c.options) || c.options.length < 2 || c.options.some(o => typeof o !== 'string' || !o)) err('K1', cw + '.options', '選項至少兩個，每個是一小段字');
        else { c.options.forEach(o => tooLong(cw + '.options', o, 10)); if (c.start !== undefined && !(Number.isInteger(c.start) && c.start >= 0 && c.start < c.options.length)) err('K1', cw + '.start', '起始值是第幾個選項（從 0 算）'); }
        if (c.min !== undefined || c.max !== undefined) err('K1', cw, '有 options 的條件是按鈕，不用寫 min、max');
      } else if (c.kind === '條件') {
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
    (R.pi || []).forEach((sy, i) => { if (sy.size && Object.keys(sy.size).length) warn('T6', 'pi[' + (sy.id || i) + '].size', 'π 雲的大小有規則（照這個原子的 π 電子數）；這裡手填了 ' + Object.keys(sy.size).join('、') + '，會蓋掉規則'); });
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
      if (a.sub !== undefined && !(Array.isArray(a.sub) ? a.sub : [[0, a.sub]]).every(st => Array.isArray(st) && ['', 'α', 'β', 'γ'].includes(st[1])) || a.sub === '') err('F3', 'atoms.' + a.id + '.sub', '下標只能是 α、β、γ（可以寫成跟著進度換的軌跡，還沒出現的那一段填空字串）');
      if (a.site !== undefined && !['C', 'N', 'S'].includes(a.el)) err('F3', 'atoms.' + a.id + '.site', '空位只能填在 C、N、S');
      if (a.site !== undefined && a.site !== true && !(typeof a.site === 'number' || isTrack(a.site) || isBy(a.site))) err('F3', 'atoms.' + a.id + '.site', '空位填 true（引擎算濃淡）；要微調才填數字或軌跡');
      // T6 (0.7.0): the shade of an empty site and the size of a π cloud have rules; a typed-in value overrides them, so say so
      if (a.site !== undefined && a.site !== true) warn('T6', 'atoms.' + a.id + '.site', '空位的濃淡有規則（填 true 由引擎算）；這裡手填 ' + JSON.stringify(a.site).slice(0, 40) + '，會蓋掉規則');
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
    // F11 (0.7.0): what a stereochemistry declaration has to say
    if (R.stereo !== undefined && !Array.isArray(R.stereo)) err('F11', 'stereo', 'stereo 要是一串宣告：[{ atom, cip, t, wedge }]');
    (Array.isArray(R.stereo) ? R.stereo : []).forEach((st, i) => {
      const sw = 'stereo[' + (st.atom || i) + ']', A = ids[st.atom];
      if (!A) { err('F11', sw, '找不到立體中心 ' + st.atom); return; }
      if (!['C', 'N', 'S'].includes(A.el)) err('F11', sw, '立體中心只能是 C、N、S');
      if (st.cip !== undefined && !['R', 'S'].includes(st.cip)) err('F11', sw + '.cip', '只能填 R 或 S；不是立體中心、只要畫楔形就不填');
      const w = st.t === undefined ? [1, 1] : (Array.isArray(st.t) ? st.t : [st.t, st.t]);
      if (w.length !== 2 || w.some(x => typeof x !== 'number' || x < 0 || x > 1) || w[0] > w[1]) err('F11', sw + '.t', '填一個進度（0～1），或 [從, 到]：這段時間裡它是 ' + st.cip);
      const W = st.wedge;
      if (!W || typeof W !== 'object' || Array.isArray(W) || !Object.keys(W).length) err('F11', sw + '.wedge', '2D 至少要有一根楔形：{ "' + st.atom + '-鄰居": "前" 或 "後" }（前＝實楔形，朝向你；後＝虛楔形，遠離你）');
      else Object.keys(W).forEach(kx => {
        const q = kx.split('-');
        if (q.length !== 2 || !q.includes(st.atom)) err('F11', sw + '.wedge', kx + '：楔形要是立體中心 ' + st.atom + ' 自己的鍵，寫成「' + st.atom + '-鄰居」');
        else if (!ids[q[0] === st.atom ? q[1] : q[0]]) err('F11', sw + '.wedge', '找不到原子 ' + (q[0] === st.atom ? q[1] : q[0]));
        if (!['前', '後'].includes(W[kx])) err('F11', sw + '.wedge.' + kx, '只能填 前（實楔形，朝向你）或 後（虛楔形，遠離你）');
      });
      if (st.at !== undefined && !(Array.isArray(st.at) && st.at.length === 2 && st.at.every(x => typeof x === 'number'))) err('F11', sw + '.at', '要填 [往右幾格, 往下幾格]');
      if (st.text !== undefined) tooLong(sw + '.text', st.text, 12);
    });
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
      // C3: a case may move atoms that exist, and may rename the stages; nothing else about the skeleton changes
      const baseIds = (formTabs(form)[ti].atoms || []).map(a => a.id);
      def.list.forEach(c => {
        (c.atoms || []).forEach(a => { if (!baseIds.includes(a.id)) err('C3', 'cases[' + c.id + '].atoms', '情況只能改已經有的原子；沒有 ' + a.id); else if (a.el !== undefined || a.mol !== undefined) err('C3', 'cases[' + c.id + '].atoms.' + a.id, '情況不能改原子的元素或所屬分子，只能改位置、2D 位置、名字這類欄位'); });
        if (c.stages !== undefined && (!Array.isArray(c.stages) || c.stages.length < 2 || c.stages[0][0] !== 0)) err('C3', 'cases[' + c.id + '].stages', '階段至少 2 個，第一個的 t 是 0');
        if (JSON.stringify(((c.pi || formTabs(form)[ti].pi) || []).map(x => x.atoms)) !== JSON.stringify(((def.list[0].pi || formTabs(form)[ti].pi) || []).map(x => x.atoms))) err('C3', 'cases[' + c.id + '].pi', '每種情況的 π 系統要是同樣的原子、同樣的順序（大小可以不同）');
      });
      // C2: every case is about the same electron pairs (same ids); only where they go differs
      const keysOf = c => (c.electrons || []).map(e => e.id).filter(x => x !== undefined).sort();
      const k0 = keysOf(def.list[0]);
      def.list.forEach(c => { const kc = keysOf(c); if (kc.length !== (c.electrons || []).length) err('C2', 'cases[' + c.id + '].electrons', '情況裡的每一對電子都要有代號'); if (JSON.stringify(kc) !== JSON.stringify(k0)) err('C2', 'cases[' + c.id + '].electrons', '每種情況要列同樣的電子對：這裡是 ' + kc.join('、') + '，第一種情況是 ' + k0.join('、')); });
    }
    const srcIds = {};
    (form.sources || R.sources || []).forEach(s2 => { srcIds[s2.id] = 1; if (!/^https:\/\//.test(s2.url || '')) err('F8', 'sources.' + s2.id, '來源網址要以 https 開頭'); });
    // W: the small windows are the default. Whoever fills the form does not get to leave one out; only "cannot be done" does.
    const lpAtomOf = pl => (typeof pl === 'string' ? (pl.indexOf('lp:') === 0 ? pl.slice(3) : null) : ((pl && pl.lp) || null));
    const realMove = e => Array.isArray(e.path) && e.path.some((st, i) => i > 0 && JSON.stringify(st[1]) !== JSON.stringify(e.path[i - 1][1])) && !(e.path.every(st => lpAtomOf(st[1])) && e.path.every(st => lpAtomOf(st[1]) === lpAtomOf(e.path[0][1])));
    if (!uses2D) errL('W0', 'atoms', '沒有任何原子填 2D 位置（xy）。2D 結構式小視窗是預設，一定要有：不是 H 的原子都要填 xy');
    if ((R.electrons || []).some(realMove) && !R.energy && !(form.series && form.series.energy)) errL('W1', 'energy', '這個分頁有電子對搬動，要有自由能小視窗。查不到實測數字時填 "sketch": true，只畫方向');
    if (R.type === '氧化還原' && !R.potential && !(form.series && form.series.potential)) errL('W2', 'potential', '氧化還原的反應要有還原電位小視窗');
    // L: a series — the tabs are consecutive steps, so every step is a reaction and the default windows apply to the whole road
    if (form.series && ti === 0 && !ci) {
      const S = form.series, nT = (form.tabs || []).length, srcOK = v => { const l = [].concat(v || []); return l.length > 0 && l.every(x => srcIds[x]); };
      if (!form.tabs || nT < 2) errL('L1', 'series', '系列要有兩個以上的分頁：每個分頁是同一條路上的一站');
      if (!Array.isArray(S.names) || S.names.length !== nT) errL('L1', 'series.names', '每個分頁要有一個短名字（寫在階梯下面），共 ' + nT + ' 個');
      if (S.type !== undefined && !TYPES.includes(S.type)) errL('L1', 'series.type', '反應類型只能是 ' + TYPES.join('／'));
      const stepsOK = S.energy && Array.isArray(S.energy.steps) && S.energy.steps.length === nT - 1 && S.energy.steps.every(v => typeof v === 'number');
      if (!S.energy) errL('W1', 'series.energy', '系列的每一步都是反應，要有自由能。查不到實測數字時填 "sketch": true，每一步只給方向');
      else {
        if (!stepsOK) errL('L2', 'series.energy.steps', '每一步一個數字，共 ' + (nT - 1) + ' 個');
        if (S.energy.sketch !== true && !srcOK(S.energy.source)) errL('F8', 'series.energy.source', 'ΔG 有數字就要有來源代號');
        if (S.energy.sketch !== true && !S.energy.condition) errL('F8', 'series.energy.condition', 'ΔG 有數字就要寫條件');
      }
      if (S.type === '氧化還原' && !S.potential) errL('W2', 'series.potential', '氧化還原的系列要有還原電位小視窗');
      if (S.potential) {
        const P = S.potential, cp = Array.isArray(P.cp) ? P.cp : [];
        if (!cp.length || cp.some(c => typeof c.E !== 'number' || !c.eq)) errL('L3', 'series.potential.cp', '每一對要有 E（數字）和 eq（半反應）');
        if (!srcOK(P.source)) warnL('W3', 'series.potential.source', '還原電位的數字最好寫來源代號（一個，或一串）');
        if (!P.condition) warnL('W3', 'series.potential.condition', '還原電位最好寫條件（例如 pH 7、25 °C）');
        if (!Array.isArray(P.steps) || P.steps.length !== nT - 1 || P.steps.some(x => !cp[x.don] || !cp[x.acc])) errL('L3', 'series.potential.steps', '每一步要寫誰交出電子（don）、誰接（acc），指到 cp 裡的第幾格；共 ' + (nT - 1) + ' 步');
        else if (stepsOK && S.energy.sketch !== true) P.steps.forEach((x, i) => {
          const nE = P.n || 2, dE = cp[x.acc].E - cp[x.don].E, calc = -nE * 96.485 * dE, given = S.energy.steps[i];
          w4('series.energy.steps[' + i + ']', given, calc, '（n ＝ ' + nE + '，ΔE ＝ ' + dE.toFixed(3) + ' V）');
        });
      }
    }
    if (R.potential) {
      const ps = [].concat(R.potential.source || []);
      if (!ps.length) warnL('W3', 'potential.source', '還原電位的數字最好寫來源代號（一個，或一串）');
      else if (ps.some(x => !srcIds[x])) err('F2', 'potential.source', '來源代號不在來源清單裡：' + ps.filter(x => !srcIds[x]).join('、'));
      if (!R.potential.condition) warnL('W3', 'potential.condition', '還原電位最好寫條件（例如 pH 7、25 °C）');
      const cp = R.potential.cp || [], d = cp[R.potential.don === undefined ? 0 : R.potential.don], a = cp[R.potential.acc === undefined ? 1 : R.potential.acc];
      if (!d || !a) err('F1', 'potential', '交出電子（don）和接電子（acc）要指到 cp 裡存在的那一格');
      else if (R.energy && R.energy.g1 !== undefined && R.energy.sketch !== true) {
        // W4: for a redox step the two windows say the same thing: ΔG°′ = −nF·ΔE°′
        const nE = R.potential.n || 2, calc = -nE * 96.485 * (a.E - d.E), given = R.energy.g1 - (R.energy.g0 || 0);
        w4('energy.g1', given, calc, '（n ＝ ' + nE + '，ΔE ＝ ' + (a.E - d.E).toFixed(3) + ' V）');
      }
    }
    if (R.energy && R.energy.g1 !== undefined && R.energy.sketch !== true) {
      if (!R.energy.source || !srcIds[R.energy.source]) err('F8', 'energy.source', 'ΔG 有數字就要有來源代號');
      if (!R.energy.condition) err('F8', 'energy.condition', 'ΔG 有數字就要寫條件（例如 pH 7、25 °C）');
    }
    if (issues.length > n0 && issues.slice(n0).some(x => x.level === 'error')) return;
    // ---- from here on the form is well-formed; check what it says ----
    const T = prepForm(JSON.parse(JSON.stringify(R)));
    // W5: a reaction that stops on the way. Whether each stop is a real intermediate (then show the stops side by side) or only a pause for teaching is for the form to say
    if (T.hasMoves && T.has2D && (T.rests || []).length >= 3 && (R.twoD || {}).stages === undefined) errL('W5', 'twoD.stages', '這個反應中途會停 ' + (T.rests.length - 2) + ' 次（' + T.rests.map(r => r.name || '?').join(' → ') + '）。中間停的地方是真的中間物，就填 "stages": true（各站的平面圖會並排在 3D 下面）；只是為了講解才停，就填 "stages": false');
    // T5 (a reminder, not an error): the atom a pair moves onto usually shows an empty site first. Room itself is a matter of counting and is E4's job.
    T.entries.forEach(e => { for (let i = 1; i < e.path.length; i += 1) {
      const places = v => (v.forms ? Object.keys(v.forms).map(n => v.forms[n]) : [v.one]);
      const had = new Set([].concat(...places(e.path[i - 1][1]).map(atomsOfPlace)));
      [...new Set([].concat(...places(e.path[i][1]).map(atomsOfPlace)))].forEach(id => {
        const a = T.atoms[T.ids[id]];
        if (had.has(id) || !T.onStage[id] || !['C', 'N', 'S'].includes(a.el) || a.site !== undefined) return;
        warn('T5', 'atoms.' + id + '.site', '電子對 ' + e.key + ' 搬到 ' + id + ' 上，但 ' + id + ' 沒有畫空位（site）。講義的畫法是接電子的地方先有空位；如果它同時把另一對電子送走（例如 SN2 的碳），可以不畫');
      });
    } });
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
    (T.stereo || []).forEach(st => Object.keys(st.wedge || {}).forEach(kx => { const q = kx.split('-'); if (q.length === 2 && !T.pairs[pk(q[0], q[1])]) err('F11', 'stereo[' + st.atom + '].wedge', kx + ' 不是表單裡的鍵（不變的鍵或電子對裡都沒有）'); }));
    if (issues.slice(n0).some(x => x.level === 'error')) return;
    // G5 (0.7.0), the 2D half: R or S as the drawing and its wedges show it, at the moments the form names
    (T.stereo || []).forEach(st => [...new Set(stereoWin(st))].forEach(t => {
      const A = T.atoms[T.ids[st.atom]];
      if (!A || A.xy === undefined || st.cip === undefined) return;
      const r = cip2D(T, deriveForm(T, t, 'main', { gates: gatesOf(T, {}) }), st, t);
      if (r.err) err('G5', 'stereo[' + st.atom + '] t=' + t, '2D：' + r.err);
      else if (r.cip !== st.cip) err('G5', 'stereo[' + st.atom + '] t=' + t, '2D 的楔形畫出來是 ' + r.cip + '，表單寫的是 ' + st.cip + '（優先順序 ' + r.order.join(' > ') + '）');
    }));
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
    // ---- G: geometry of what is drawn in 3D, at one moment. TT is one case on its own, or the whole tab while two cases are blended ----
    const dist = (F, a, b) => { const A = F.P(a), B = F.P(b); return Math.hypot(A.x - B.x, A.y - B.y, A.z - B.z) / BLEN; };
    const geomAt = (TT, F, D, t, ctag) => {
      const bonded = {};
      Object.keys(TT.pairs).forEach(k2 => {
        const pr = TT.pairs[k2], o = D.order(k2);
        if (!TT.onStage[pr.a] || !TT.onStage[pr.b]) return;
        if (o > 0.03) bonded[k2] = 1;
        if (o < 0.97) return;
        const tab = BOND_LEN[elKey(elOfT(TT, pr.a), elOfT(TT, pr.b))];
        if (!tab) { warn('G1', k2.replace('|', '–'), '鍵長表沒有這種鍵，沒有檢查'); return; }
        const d = dist(F, pr.a, pr.b), fr = Math.min(1, o - 1), single = tab[0], dbl = tab[1] === undefined ? tab[0] : tab[1];
        // whole bonds are held to ±10 %; a partial double bond may sit anywhere between the single and the double length
        const lo = (fr < 0.03 ? single : dbl) * 0.9, hi = (fr > 0.97 ? dbl : single) * 1.1;
        if (d < lo || d > hi) err('G1', k2.replace('|', '–') + ' t=' + t + ctag, '鍵長 ' + d.toFixed(2) + ' Å，鍵級 ' + o.toFixed(1) + ' 應該在 ' + lo.toFixed(2) + '～' + hi.toFixed(2) + ' Å');
      });
      const st = TT.atoms.filter(a => TT.onStage[a.id]);
      st.forEach((a, i) => st.slice(i + 1).forEach(b => {
        if (bonded[pk(a.id, b.id)]) return;
        const moving = id => Object.keys(TT.pairs).some(k2 => { const pr = TT.pairs[k2], o = D.order(k2); return (pr.a === id || pr.b === id) && o > 0.03 && o < 0.97; });
        if (moving(a.id) || moving(b.id)) return;
        const d = dist(F, a.id, b.id);
        if (d < 1.4) err('G2', a.id + '…' + b.id + ' t=' + t + ctag, '沒有相連的兩個原子只隔 ' + d.toFixed(2) + ' Å，至少要 1.4 Å');
      }));
      st.forEach(a => {
        if (!['C', 'N', 'O'].includes(a.el)) return;
        const n = D.sn[a.id];
        if (Math.abs(n - Math.round(n)) > 0.03) return;
        const nb = [];
        Object.keys(TT.pairs).forEach(k2 => { const pr = TT.pairs[k2]; if ((pr.a === a.id || pr.b === a.id) && (D.sig[k2] || 0) > 0.97) { const o = pr.a === a.id ? pr.b : pr.a; if (TT.onStage[o]) nb.push(o); } });
        const ideal0 = Math.round(n) >= 4 ? 109.5 : (Math.round(n) === 3 ? 120 : 180);
        const A = F.P(a.id);
        // 0.8.0: an angle inside a small ring is set by the ring, not by the hybridisation: 108° in a five-membered ring
        // (imidazole, ribose), 90° in a four-membered one, 60° in a three-membered one
        const ringOf = (x, y) => {
          const seen = { [a.id]: 1, [x]: 1 }; let front = [x];
          for (let dpt = 1; dpt <= 3; dpt += 1) {
            const next = [];
            front.forEach(q => Object.keys(TT.pairs).forEach(k2 => { const pr = TT.pairs[k2]; if ((pr.a !== q && pr.b !== q) || (D.sig[k2] || 0) < 0.97) return; const o = pr.a === q ? pr.b : pr.a; if (o === y) next.found = dpt; if (!seen[o]) { seen[o] = 1; next.push(o); } }));
            if (next.found) return next.found + 2;
            front = next;
          }
          return 0;
        };
        const RING_ANG = { 3: 60, 4: 90, 5: 108 };
        nb.forEach((x, i) => nb.slice(i + 1).forEach(y => {
          const u = MATH.unit(MATH.sub(F.P(x), A)), v = MATH.unit(MATH.sub(F.P(y), A));
          const ang2 = Math.acos(Math.max(-1, Math.min(1, MATH.dot(u, v)))) * 180 / Math.PI;
          const rs = ringOf(x, y), ideal = RING_ANG[rs] || ideal0;
          if (Math.abs(ang2 - ideal) > 12) err('G3', x + '–' + a.id + '–' + y + ' t=' + t + ctag, '鍵角 ' + ang2.toFixed(0) + '°，' + (RING_ANG[rs] ? rs + ' 員環裡的角' : hybName(n)) + ' 應該接近 ' + ideal + '°（±12°）');
        }));
        // G4: flat or not. Three σ bonds of an sp² atom lie in one plane (their three angles add up to 360°); an sp³ atom is a pyramid (about 328°).
        // This is what tells the two apart: single angles cannot (109.5° and 120° are closer than the tolerance).
        const angOf = (x, y) => Math.acos(Math.max(-1, Math.min(1, MATH.dot(MATH.unit(MATH.sub(F.P(x), A)), MATH.unit(MATH.sub(F.P(y), A)))))) * 180 / Math.PI;
        for (let i = 0; i < nb.length; i += 1) for (let j = i + 1; j < nb.length; j += 1) for (let k3 = j + 1; k3 < nb.length; k3 += 1) {
          const S = angOf(nb[i], nb[j]) + angOf(nb[j], nb[k3]) + angOf(nb[i], nb[k3]), who = nb[i] + '、' + nb[j] + '、' + nb[k3];
          if (Math.round(n) === 3 && S < 352) err('G4', 'atoms.' + a.id + ' t=' + t + ctag, a.id + ' 是 sp²，要和它接的三個原子（' + who + '）在同一個平面上；現在三個鍵角加起來 ' + S.toFixed(0) + '°，平的是 360°');
          if (Math.round(n) >= 4 && S > 345) err('G4', 'atoms.' + a.id + ' t=' + t + ctag, a.id + ' 是 sp³，不該和 ' + who + ' 在同一個平面上；現在三個鍵角加起來 ' + S.toFixed(0) + '°，四面體大約 328°');
        }
      });
      // P1: the atoms of one π system agree on its direction (every flat atom's plane against every other's)
      TT.pi.forEach((sy, si) => {
        const flatOnes = [];
        sy.atoms.forEach(id => {
          if (!TT.onStage[id] || (D.popS[si][id] || 0) < 0.5 || D.sn[id] > 3.25) return;
          const n1 = F.normalAt(id);
          if (n1) flatOnes.push([id, n1]);
        });
        for (let i = 0; i < flatOnes.length; i += 1) for (let j = i + 1; j < flatOnes.length; j += 1) {
          const tilt = Math.acos(Math.min(1, Math.abs(MATH.dot(flatOnes[i][1], flatOnes[j][1])))) * 180 / Math.PI;
          if (tilt > 15) err('P1', 'pi[' + sy.id + '].' + flatOnes[i][0] + '／' + flatOnes[j][0] + ' t=' + t + ctag, '同一個 π 系統裡，這兩個原子的平面差了 ' + tilt.toFixed(0) + '°（上限 15°），p 軌域對不齊');
        }
      });
      // P4: an atom in two π systems at once has its σ bonds in one line (sp), or only one σ bond
      TT.atoms.forEach(a => {
        if (!TT.onStage[a.id]) return;
        const mine = TT.pi.filter(sy => sy.atoms.includes(a.id) && (D.popS[sy.idx][a.id] || 0) > 0.25);
        if (mine.length < 2) return;
        if (mine.length > 2) { err('P4', 'atoms.' + a.id + ' t=' + t + ctag, '一個原子最多同時在兩個 π 系統裡'); return; }
        if (Math.abs(D.sn[a.id] - Math.round(D.sn[a.id])) > 0.03) return;
        const A = F.P(a.id), nb = F.sigNb(a.id).map(x => MATH.unit(MATH.sub(F.P(x), A)));
        for (let i = 0; i < nb.length; i += 1) for (let j = i + 1; j < nb.length; j += 1) {
          const an = Math.acos(Math.max(-1, Math.min(1, MATH.dot(nb[i], nb[j])))) * 180 / Math.PI;
          if (an < 165) err('P4', 'atoms.' + a.id + ' t=' + t + ctag, '這個原子同時在兩個 π 系統裡，它的 σ 鍵要在一直線上；現在夾角 ' + an.toFixed(0) + '°');
        }
      });
    };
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
    times.forEach(t => {
      let F;
      try { F = world(T, sc, t, GT); T.atoms.forEach(a => { if (T.onStage[a.id]) F.P(a.id); }); } catch (ex) { err('G0', 't=' + t + ctag, '位置算不出來：' + ex.message); return; }
      geomAt(T, F, deriveForm(T, t, 'hyb', dopt), t, ctag);
    });
    // G5 (0.7.0), the 3D half: R or S as the atoms sit, at the moments the form names
    (T.stereo || []).forEach(st => {
      if (!T.onStage[st.atom]) return;
      [...new Set(stereoWin(st))].forEach(t => {
        let F;
        try { F = world(T, sc, t, GT); } catch (ex) { return; }
        const C = F.P(st.atom), Dm = deriveForm(T, t, 'main', dopt), at3 = id => (T.onStage[id] ? MATH.sub(F.P(id), C) : null);
        if (st.cip === undefined) {
          // wedges only: the 2D drawing has to show the same handedness as the 3D picture
          const A = T.atoms[T.ids[st.atom]];
          if (A.xy === undefined) return;
          const r3 = handOf(T, Dm, st.atom, at3), r2 = cip2D(T, Dm, st, t, true);
          if (r3.err || r2.err) err('G5', 'stereo[' + st.atom + '] t=' + t + ctag, (r3.err ? '3D：' + r3.err : '2D：' + r2.err));
          else if (r3.hand !== r2.hand) err('G5', 'stereo[' + st.atom + '] t=' + t + ctag, '2D 的楔形和 3D 的位置左右相反：照 2D 的楔形，' + st.atom + ' 的四個鄰居排起來是 3D 的鏡像');
          return;
        }
        const r = cipConfig(T, Dm, st.atom, at3);
        if (r.err) err('G5', 'stereo[' + st.atom + '] t=' + t + ctag, '3D：' + r.err + (r.err.indexOf('位置') >= 0 ? '（立體中心的四個鄰居都要畫在 3D 裡）' : ''));
        else if (r.cip !== st.cip) err('G5', 'stereo[' + st.atom + '] t=' + t + ctag, '3D 的位置是 ' + r.cip + '，表單寫的是 ' + st.cip + '（優先順序 ' + r.order.join(' > ') + '）');
      });
    });
    });
    if (def && def.mix && ci === 0) {
      const TB = prepTab(JSON.parse(JSON.stringify(formTabs(form)[ti]))), cB = TB.controls.find(x => x.id === def.by), mids = [];
      const w0 = v => { const sg = seg(def.mix, v); return def.mix[sg[0]][1] + (def.mix[sg[1]][1] - def.mix[sg[0]][1]) * sg[2]; };
      if (cB) for (let i = 1; i < 36; i += 1) { const v = cB.min + (cB.max - cB.min) * i / 36, w = w0(v); if (w > 0.02 && w < 0.98) mids.push(v); }
      const pickM = mids.length <= 4 ? mids : [0.1, 0.37, 0.63, 0.9].map(f => mids[Math.round(f * (mids.length - 1))]);
      const tAll = [...new Set([].concat(...TB.caseList.map(C => C.times)))].sort((x, y) => x - y);
      pickM.forEach(v => {
        const ctl = {}; TB.controls.filter(x => x.kind === '條件').forEach(x => { ctl[x.id] = x.id === def.by ? v : x.start; });
        const sc2 = { ctl }, tagB = '（' + (cB.label || cB.id) + ' ' + (Math.round(v * 10) / 10) + '，兩種情況混合）';
        tAll.forEach(t => {
          let F;
          try { F = world(TB, sc2, t); TB.atoms.forEach(a => { if (TB.onStage[a.id]) F.P(a.id); }); } catch (ex) { add('G0', 'error', (form.tabs ? '分頁 ' + (ti + 1) + '・' : '') + 't=' + t + tagB, '位置算不出來：' + ex.message); return; }
          const before = issues.length;
          geomAt(TB, F, F.D, t, tagB);
          // these lines belong to the tab, not to one of its cases
          for (let i = before; i < issues.length; i += 1) issues[i].where = issues[i].where.replace(cname, '');
        });
      });
    }
    // ---- T: teaching fields ----
    if (R.say[0][0] !== 0) err('T1', 'say', '第一句說明要從 t = 0 開始，這樣每個階段都有說明');
    T.atoms.forEach(a => {
      if (!T.onStage[a.id] || a.el === 'H') return;
      const involved = T.entries.some(e => { let hit = false; if (e.moving) T.eachPlace(e, pl => { if (atomsOfPlace(pl).includes(a.id)) hit = true; }); return hit; });
      if (involved && a.name === undefined && !(a.el === 'R' && a.label)) err('T2', 'atoms.' + a.id + '.name', '參與反應的原子要有名稱');
    });
  });
  late.forEach(x => issues.push(x));
  // the same finding at several moments is reported once, with the number of other moments it also holds at
  const seen = {}, out = [];
  issues.forEach(x => {
    const key = x.level + '|' + x.rule + '|' + x.where.replace(/t=[0-9.]+/, 't=*') + '|' + x.msg;
    if (seen[key]) { seen[key].more += 1; return; }
    seen[key] = { x, more: 0 }; out.push(x);
  });
  Object.keys(seen).forEach(k => { const g = seen[k]; if (g.more) g.x.msg += '（另外 ' + g.more + ' 個時間點也一樣）'; });
  return out;
}

// a tab with cases: what the cases share, plus each case's own electron pairs, blocked moves, notes and words
const CASE_APPEND = ['electrons', 'resonance', 'notes', 'blocked'];
const caseTabs = R => {
  if (!R.cases) return null;
  const base = Object.assign({}, R); delete base.cases;
  return R.cases.list.map(c => {
    const m = Object.assign({}, base, c);
    CASE_APPEND.forEach(kx => { m[kx] = (base[kx] || []).concat(c[kx] || []); });
    // a case may move atoms: only the atoms it lists, and only the fields it writes, are replaced
    if (c.atoms) { const ov = {}; c.atoms.forEach(a => { ov[a.id] = a; }); m.atoms = (base.atoms || []).map(a => (ov[a.id] ? Object.assign({}, a, ov[a.id]) : a)); }
    // …and may name the stages of the reaction slider its own way
    if (c.stages) m.controls = (base.controls || []).map(x => (x.kind === '反應' ? Object.assign({}, x, { stages: c.stages }) : x));
    m.caseId = c.id;
    return m;
  });
};
function prepTab(R) {
  const cs = caseTabs(R);
  if (!cs) return prepForm(R);
  const list = cs.map(m => prepForm(JSON.parse(JSON.stringify(m))));
  const T = list[0];
  T.caseList = list;
  T.caseDef = { by: R.cases.by, when: R.cases.when, mix: R.cases.mix };
  // a case may have its own viewing angle (0.7.0); the others go back to the tab's
  T.caseViews = R.cases.list.map(c => c.view || null);
  T.tabViewOwn = R.view || null;
  return T;
}
// which small windows a tab shows right now
function layoutOf(T, s) {
  const pn = Object.assign({}, T.panels || {});
  // the resonance energy sketch: always while you look at the drawings; all the time when a tab without a reaction asks for it
  if (!pn.energy && (viewOf(T, s) || (T.levels && (T.resCands || []).length))) pn.energy = { levels: true };
  // tabs that are steps of one series share the series' windows
  if (T.series) { if (T.series.energy && !pn.energy) pn.energy = { ladder: true }; if (T.series.potential && !pn.potential) pn.potential = { series: true }; }
  // 0.8.0: a big reaction (many atoms the standard says to draw) gets the whole width for its 2D drawing; the other windows go below it
  if (pn.twoD && T.twoD && T.twoD.wide) {
    const H2 = T.twoD.height || 230, y2 = 62 + H2 + 10;
    if (pn.potential) return { T0: y2 + 340 - 50, twoD: [12, 62, 736, H2], energy: pn.energy ? [12, y2, 362, 340] : null, potential: [386, y2, 362, 340] };
    if (pn.energy) return { T0: y2 + 170 - 50, twoD: [12, 62, 736, H2], energy: [12, y2, 736, 170] };
    return { T0: 62 + H2 - 50, twoD: [12, 62, 736, H2] };
  }
  return panelLayout({ panels: pn });
}
// the resonance view's energy sketch: every drawing is a level that exists only on paper; the real structure lies below them all.
// A drawing that counts for more is drawn lower. No numbers: this is a sketch.
function levelsPanel(k, b, view, T0) {
  // not looking at the drawings yet: the same sketch, with the dot on the real structure
  const cand = view ? view.cand : T0.resCands[0], VT = view ? view.T : T0;
  const [x0, y0, w, hh] = b, F = cand.forms, n = F.length;
  const real = formWeights(VT, cand.g, cand.t0), top = Math.max.apply(null, F.map(nm => real[nm])) || 1;
  const yTop = y0 + 46, yBot = y0 + hh - 34, yReal = yBot, span = Math.max(20, (yBot - yTop) * 0.5);
  const yOf = nm => yTop + span * (real[nm] / top) * 0.9;              // heavier drawing = lower line (but always above the real one)
  const xs = i => x0 + 62 + (w - 222) * (n === 1 ? 0.5 : i / (n - 1)), lw = Math.min(42, (w - 222) / Math.max(1, n) * 0.8);
  const kids = [];
  F.forEach((nm, i) => {
    kids.push(h('line', { key: 'l' + i, x1: xs(i) - lw / 2, y1: yOf(nm), x2: xs(i) + lw / 2, y2: yOf(nm), stroke: k.quiet, strokeWidth: 2, strokeDasharray: '5 4' }));
    kids.push(h('text', { key: 't' + i, x: xs(i), y: yOf(nm) - 7, textAnchor: 'middle', fontSize: 10.5, fill: k.quiet }, (n > 4 ? '' : '畫法 ') + (i + 1)));
  });
  kids.push(h('line', { key: 'real', x1: x0 + 20, y1: yReal, x2: x0 + w - 124, y2: yReal, stroke: k.GOOD, strokeWidth: 3 }));
  kids.push(h('text', { key: 'rt', x: x0 + w - 118, y: yReal + 4, fontSize: 11, fontWeight: 700, fill: k.GOOD }, '真實的（混成）'));
  kids.push(h('text', { key: 'pp', x: x0 + w - 118, y: yTop + 6, fontSize: 10.5, fill: k.quiet }, '畫法只在紙上'));
  kids.push(h('text', { key: 'nt', x: x0 + 24, y: yReal - 9, fontSize: 10.5, fill: k.GOOD }, '↓ 共振讓它更低、更穩'));
  // the energy axis (no numbers: this is a sketch)
  kids.push(h('line', { key: 'ax', x1: x0 + 14, y1: yBot + 8, x2: x0 + 14, y2: yTop - 8, stroke: k.quiet, strokeWidth: 1 }));
  kids.push(h('path', { key: 'axh', d: 'M' + (x0 + 10.5) + ' ' + (yTop - 7) + ' L' + (x0 + 17.5) + ' ' + (yTop - 7) + ' L' + (x0 + 14) + ' ' + (yTop - 14) + ' Z', fill: k.quiet }));
  kids.push(h('text', { key: 'axt', x: x0 + 20, y: yTop - 8, fontSize: 9.5, fill: k.quiet }, '能量高'));
  // where you are: on one drawing, or between two; on the real structure when the drawings are not open
  if (view) {
    const ia = F.indexOf(view.a), xd = xs(ia) + (xs(Math.min(n - 1, ia + 1)) - xs(ia)) * view.fr, yd = yOf(view.a) + (yOf(view.b) - yOf(view.a)) * view.fr;
    kids.push(h('circle', { key: 'dot', cx: xd, cy: yd, r: 5.5, fill: k.PUR, stroke: 'var(--ec-bg, #fff)', strokeWidth: 1.5 }));
  } else kids.push(h('circle', { key: 'dot', cx: x0 + 20 + (w - 144) / 2, cy: yReal, r: 5.5, fill: k.PUR, stroke: 'var(--ec-bg, #fff)', strokeWidth: 1.5 }));
  return k.winBox('wlev', x0, y0, w, hh, '能量（示意）：畫法在上，真實的在下', h('g', null, kids));
}
// one text for every step, or a list with one per step
const pickOf = (v, i) => (Array.isArray(v) ? v[i] : v) || '';
const sgn = (v, d) => (v > 0 ? '+' : (v < 0 ? '−' : '')) + (d === undefined ? Math.round(Math.abs(v)) : Math.abs(v).toFixed(d));
// a series' free energy: a ladder, one rung per tab, with the step that leads to the current tab picked out
function ladderPanel(k, b, ser, cur) {
  const [x0, y0, w, hh] = b, E = ser.energy, st = E.steps, n = st.length, GL = [0];
  st.forEach(d => GL.push(GL[GL.length - 1] + d));
  const lo = Math.min.apply(null, GL), hi = Math.max.apply(null, GL), span = (hi - lo) || 1;
  const px0 = x0 + 36, px1 = x0 + w - 30, py0 = y0 + 40, py1 = y0 + hh - 32;
  const gx = i => px0 + (px1 - px0) * i / n, gy = v => py0 + (py1 - py0) * (hi - v) / span;
  const kids = [];
  GL.forEach((v, i) => {
    kids.push(h('line', { key: 'l' + i, x1: gx(i) - 20, y1: gy(v), x2: gx(i) + 20, y2: gy(v), stroke: i === cur ? k.PUR : k.ink, strokeWidth: i === cur ? 3 : 2, opacity: i <= cur ? 1 : 0.4 }));
    kids.push(h('text', { key: 't' + i, x: gx(i), y: gy(v) + 13, textAnchor: 'middle', fontSize: 10, fill: k.quiet, opacity: i <= cur ? 1 : 0.5 }, (ser.names || [])[i] || ''));
  });
  st.forEach((d, i) => {
    const on1 = i + 1 === cur, col = on1 ? (d > 0 ? k.RED : k.GOOD) : k.quiet;
    kids.push(h('line', { key: 'd' + i, x1: gx(i) + 20, y1: gy(GL[i]), x2: gx(i + 1) - 20, y2: gy(GL[i + 1]), stroke: col, strokeWidth: on1 ? 2 : 1, strokeDasharray: on1 ? 'none' : '3 3', opacity: i + 1 <= cur ? 1 : 0.4 }));
    if (!E.sketch) kids.push(h('text', { key: 'n' + i, x: (gx(i) + gx(i + 1)) / 2 + 6, y: (gy(GL[i]) + gy(GL[i + 1])) / 2 - 4, fontSize: on1 ? 11 : 9.5, fontWeight: on1 ? 700 : 400, fill: col, opacity: i + 1 <= cur ? 1 : 0.5 }, sgn(d)));
  });
  kids.push(h('circle', { key: 'dot', cx: gx(cur), cy: gy(GL[cur]), r: 5, fill: k.PUR, stroke: 'var(--ec-bg, #fff)', strokeWidth: 1.5 }));
  kids.push(h('text', { key: 'sum', x: x0 + 14, y: y0 + hh - 10, fontSize: 10.5, fill: k.quiet }, E.sketch ? (E.total || '只畫方向，沒有數字（示意）') : ((E.total || (n + ' 步加起來')) + ' ' + sgn(GL[n]))));
  return k.winBox('lwin', x0, y0, w, hh, E.title || '自由能 ΔG（kJ/mol）：一步一步', h('g', null, kids));
}
// a series' reduction potentials: every pair on one ruler (negative on top), with this step's giver and taker picked out
function seriesRuler(k, b, ser, cur) {
  const [x0, y0, w, hh] = b, P = ser.potential, cp = P.cp, stp = cur > 0 ? P.steps[cur - 1] : null, n = P.n || 2;
  const Es = cp.map(c => c.E), lo = P.lo === undefined ? Math.floor((Math.min.apply(null, Es) - 0.05) * 5) / 5 : P.lo, hi = P.hi === undefined ? Math.ceil((Math.max.apply(null, Es) + 0.05) * 5) / 5 : P.hi;
  const ax = x0 + 52, ty = y0 + 50, by = y0 + hh - 50, xr = x0 + w - 22, ey = E => ty + (by - ty) * (E - lo) / (hi - lo);
  const ticks = P.ticks || (() => { const out = []; for (let e = Math.ceil(lo * 5 - 1e-9) / 5; e <= hi + 1e-9; e += 0.2) out.push(Math.round(e * 10) / 10); return out; })();
  const kids = [];
  if (P.head) kids.push(h('text', { key: 'hd', x: ax + 18, y: y0 + 36, fontSize: 10.5, fill: k.quiet }, P.head));
  kids.push(h('line', { key: 'ax', x1: ax, y1: ty, x2: ax, y2: by, stroke: k.quiet, strokeWidth: 1.4 }));
  ticks.forEach((E, i) => { kids.push(h('line', { key: 'tk' + i, x1: ax - 6, y1: ey(E), x2: ax, y2: ey(E), stroke: k.quiet, strokeWidth: 1 })); kids.push(h('text', { key: 'tl' + i, x: ax - 9, y: ey(E) + 3.5, textAnchor: 'end', fontSize: 10, fill: k.quiet }, E === 0 ? '0' : sgn(E, 1))); });
  cp.forEach((c, i) => {
    const hot = !!stp && (i === stp.don || i === stp.acc), on2 = hot || c.ref || !stp, yc = ey(c.E), ly = c.ly === undefined ? yc : ey(c.ly), col = on2 ? k.ink : k.quiet;
    kids.push(h('g', { key: 'c' + i, opacity: on2 ? 1 : 0.5 }, [
      h('line', { key: 'a', x1: ax, y1: yc, x2: ax + 6, y2: yc, stroke: col, strokeWidth: hot ? 2.2 : 1.4 }),
      h('line', { key: 'b', x1: ax + 6, y1: yc, x2: ax + 13, y2: ly, stroke: col, strokeWidth: hot ? 2.2 : 1.4 }),
      h('text', { key: 't', x: ax + 18, y: ly + 4, fontSize: hot ? 11 : 10.5, fontWeight: hot ? 700 : (c.ref ? 600 : 400), fill: col }, c.eq + '　' + sgn(c.E, 2))
    ]));
  });
  if (stp) {
    const yd = ey(cp[stp.don].E), ya = ey(cp[stp.acc].E), dE = cp[stp.acc].E - cp[stp.don].E, col = dE >= 0 ? k.GOOD : k.RED, dir = ya > yd ? 1 : -1;
    [yd, ya].forEach((yy, i) => kids.push(h('line', { key: 'gd' + i, x1: xr - 36, y1: yy, x2: xr - 6, y2: yy, stroke: k.quiet, strokeWidth: 1, strokeDasharray: '2 3' })));
    kids.push(h('line', { key: 'ar', x1: xr - 20, y1: yd, x2: xr - 20, y2: ya - dir * 7, stroke: col, strokeWidth: 2 }));
    kids.push(h('path', { key: 'ah', d: 'M' + (xr - 25) + ' ' + (ya - dir * 8) + ' L' + (xr - 15) + ' ' + (ya - dir * 8) + ' L' + (xr - 20) + ' ' + ya + ' Z', fill: col }));
    kids.push(h('text', { key: 'nt', x: x0 + 14, y: y0 + hh - 12, fontSize: 11, fontWeight: 600, fill: col }, stp.note || ('這一步電子往' + (dE >= 0 ? '下（往正）走＝下坡' : '上（往負）走＝上坡') + '：ΔE ' + sgn(dE, 2) + ' V → ΔG ' + sgn(-n * 96.485 * dE) + ' kJ/mol')));
  } else if (P.start) kids.push(h('text', { key: 'nt', x: x0 + 14, y: y0 + hh - 12, fontSize: 11, fill: k.quiet }, P.start));
  return k.winBox('ewin', x0, y0, w, hh, P.title || '還原電位 E°′（V）：上面越負、下面越正', h('g', null, kids));
}
function compileForm(form) {
  const tabs = formTabs(form).map(prepTab);
  const tabOf = s => tabs[Math.min(tabs.length - 1, s.tab || 0)];
  // a series: the tabs are consecutive steps of one road (each tab's molecule becomes the next tab's)
  const ser = form.tabs && form.series ? form.series : null;
  tabs.forEach((T, i) => (T.caseList || [T]).forEach(C => { C.series = ser; C.seriesAt = i; }));
  const optOf = (T, s) => { const view = viewOf(T, s); return { gates: gatesOf(T, s), view, cw: cwOf(T, s, view) }; };
  // what the controls of the current tab look like right now
  const controls = s => {
    const T = tabOf(s), p = s.p || 0, out = [];
    const view = viewOf(T, s), cands = dominant(T, s).resCands || [];
    T.controls.forEach(c => {
      if (view && (c.kind === '反應' || c.kind === '步驟')) return;   // atoms stay put while you look at the drawings
      if (c.kind === '反應') out.push({ type: 'range', key: 'p', label: c.label || '', min: 0, max: 1, step: 0.01, value: p, text: stageText(dominant(T, s), p) });
      else if (c.kind === '步驟') { const n = c.steps.length; out.push({ type: 'steps', key: 'p', label: c.label || '', options: c.steps, index: Math.round(p * (n - 1)) }); }
      else if (c.kind === '條件' && c.options) out.push({ type: 'steps', key: c.id, label: c.label || '', options: c.options, index: Math.round(ctlVal(T, s, c.id)) });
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
    // choosing another case starts that case from its beginning…
    if (T.ctlById[key] && T.ctlById[key].options) {
      s.p = 0;
      // …and turns to that case's own angle, if any case of this tab has one (the caller applies it)
      if (T.caseList && T.caseDef.by === key && T.caseViews.some(v => v)) { const C = dominant(T, s), i = T.caseList.indexOf(C); return T.caseViews[i] || T.tabViewOwn || form.view || null; }
    }
    return null;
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
    tabView: i => (form.tabs && form.tabs[i] && form.tabs[i].view) || null,
    // for checks: the resting structures of every tab (and of every case)
    restsInfo: () => tabs.map(T => (T.caseList || [T]).map(C => (C.rests || []).map(r => [r.t0, r.t1, r.name]))),
    title: s => { const T = tabOf(s), vw = viewOf(T, s); return vw ? (vw.ctl.title || '共振畫法：只有 π 電子在搬，原子和單鍵都不動') : (T.title || ''); },
    hint: s => (viewOf(tabOf(s), s) ? '拉「共振畫法」看電子怎麼搬；按住拖曳可以往任何方向旋轉' : tabOf(s).hint),
    note: s => tabOf(s).footer || '',
    legendExtra: s => tabOf(s).legend || [],
    sliders: [], controls, setControl, fitStates,
    panelHeight: s => { const L = layoutOf(dominant(tabOf(s), s), s); return L ? L.T0 : 0; },
    panels: (k, s) => {
      const T = dominant(tabOf(s), s), L = layoutOf(T, s), p = s.p || 0, view = viewOf(T, s);
      if (!L) return null;
      const out = [];
      const si = T.seriesAt || 0, step = ser && si > 0 ? { T: dominant(tabs[si - 1], {}), over: pickOf(ser.arrow && ser.arrow.over, si - 1), under: pickOf(ser.arrow && ser.arrow.under, si - 1) } : null;
      if (L.twoD) out.push(twoDForm(T, k, s, L.twoD, stageText(T, p) || (ser ? (si ? '第 ' + si + ' 步' : '起點') : ''), step));
      if (L.energy && (view || (!T.energy && T.levels && (T.resCands || []).length && !(ser && ser.energy)))) out.push(levelsPanel(k, L.energy, view, T));
      else if (L.energy && !T.energy && ser) out.push(ladderPanel(k, L.energy, ser, si));
      else if (L.energy) {
        // numbers and words in the energy window may follow a condition control (the hill gets lower when things line up)
        const Wd = world(T, s);
        const walk = v => (isBy(v) ? Wd.tv(v) : (Array.isArray(v) ? v.map(walk) : (v && typeof v === 'object' ? Object.keys(v).reduce((o, kx) => { o[kx] = walk(v[kx]); return o; }, {}) : v)));
        // a move that cannot happen: the dot climbs the hill and stops at the top
        const cfgE = energyCfg(k, walk(T.energy));
        if (T.energy.sketch && cfgE.zl === undefined) cfgE.zl = '';
        const stuck = !T.hasMoves && T.blockedList.length > 0;
        const b = L.energy; out.push(k.gPanel(b[0], b[1], b[2], b[3], cfgE, stuck ? Math.min(p, cfgE.humps[0][0]) : p));
      }
      if (L.potential && !T.potential && ser) out.push(seriesRuler(k, L.potential, ser, si));
      else if (L.potential) { const b = L.potential; out.push(k.eRulerV(b[0], b[1], b[2], b[3], potentialCfg(k, T.potential))); }
      return h('g', null, out);
    },
    build: (k, s) => buildForm(tabOf(s), k, s),
    derive: (s, mode) => { const T = tabOf(s); return deriveForm(T, s.p || 0, mode || 'hyb', optOf(T, s)); }
  };
  // under the 3D picture: all drawings of the group being looked at; otherwise the comparison of the tabs, if the form has one
  const ringsOver = (k, s) => {
    const T = dominant(tabOf(s), s), p = s.p || 0, out = [];
    if (!T.atoms.some(a => ringOn(a, p) && T.onStage[a.id])) return null;
    const Wd = world(T, s);
    T.atoms.forEach(a => { if (!ringOn(a, p) || !T.onStage[a.id]) return; const q = k.proj(Wd.P(a.id)); out.push(h('circle', { key: 'yr' + a.id, cx: q.X, cy: q.Y, r: 19, fill: 'none', stroke: RING_COL, strokeWidth: 2.8 })); });
    return h('g', { key: 'rings' }, out);
  };
  model.below = (k, s, y) => {
    const rings = ringsOver(k, s), T0 = tabOf(s), out = [rings];
    let hgt = 0;
    const put = b => { if (b) { out.push(b.node); hgt += b.height; } return b; };
    // looking at resonance drawings: only those. Otherwise the stops of this reaction, then whatever the form compares across its tabs
    if (!put(resStrip(T0, k, s, y))) {
      put(stageStrip(dominant(T0, s), k, s, y));
      const cmp = form.tabs ? form.compare : null;
      (Array.isArray(cmp) ? cmp : (cmp ? [cmp] : [])).forEach((c, i) => put(c.kind === '分子' ? tabStrip(tabs.map(t => dominant(t, {})), c, k, s, y + hgt) : (c.kind === '原子電荷' ? atomBars(tabs.map(t => dominant(t, {})), c, k, s, y + hgt) : compareNode(tabs, c, k, s, y + hgt))));
    }
    if (!rings && !hgt) return null;
    return { node: h('g', null, out), height: hgt };
  };
  return model;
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
.ecloud .ec-issues{border:1px solid var(--ec-red);border-radius:10px;padding:12px 16px;font-size:14px;line-height:1.6;}
.ecloud .ec-issues h4{margin:0 0 6px;font-size:15px;color:var(--ec-red);}
.ecloud .ec-issues ul{margin:0;padding-left:20px;}
.ecloud .ec-issues code{font-size:12.5px;color:var(--ec-quiet);}
.ecloud .ec-issues .ec-warn{color:var(--ec-quiet);}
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

// a form that fails validation is never drawn: the list of what is wrong takes the model's place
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
function create(target, modelIn, opts) {
  opts = opts || {};
  const host = typeof target === 'string' ? document.querySelector(target) : target;
  if (!host) throw new Error('ECloud.create: target not found');
  if (!STYLED && typeof document !== 'undefined') { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); STYLED = true; }
  const isScene = m => m && (Array.isArray(m.atoms) || (Array.isArray(m.tabs) && m.tabs.some(t => Array.isArray(t.atoms))));
  const isForm = m => m && m.standard === FORM_STD;
  let issues = [];
  if (isForm(modelIn)) { issues = validateForm(modelIn); if (issues.some(x => x.level === 'error')) return issuePanel(host, issues, opts); }
  const model = isForm(modelIn) ? compileForm(JSON.parse(JSON.stringify(modelIn))) : (isScene(modelIn) ? compileScene(JSON.parse(JSON.stringify(modelIn))) : modelIn);
  if (!model || typeof model.build !== 'function') throw new Error('ECloud.create: pass a JSON scene (with "atoms") or a model with build(k, s)');
  const MP = 'ec' + (++UID) + '_';
  const L = JSON.parse(JSON.stringify(LANG[model.lang || opts.lang || 'zh'] || LANG.zh));
  if (model.labels) Object.keys(model.labels).forEach(key => { if (typeof model.labels[key] === 'object' && L[key]) Object.assign(L[key], model.labels[key]); else L[key] = model.labels[key]; });
  const v0 = Object.assign({ yaw: 0.3, pitch: 0.42 }, model.view || {});
  const Y0 = v0.yaw, P0 = v0.pitch;
  const s = Object.assign({ p: 0, tab: 0, off: (opts.hide || model.hide || []).slice(), M: vm(Y0, P0) }, model.state || {}, opts.state || {});
  // a tab may open at its own angle
  if (model.tabView && !(opts.state && opts.state.M)) { const tv = model.tabView(s.tab); if (tv) s.M = vm(tv.yaw !== undefined ? tv.yaw : Y0, tv.pitch !== undefined ? tv.pitch : P0); }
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
  const ctlBox = el('div', 'ec-ctl');
  const ctlMap = {};
  const countEl = el('div', 'ec-count'), sayEl = el('div', 'ec-say'), noteEl = el('div', 'ec-note'), errEl = el('div', 'ec-err');
  host.appendChild(root);

  // framing: fit a sphere around every atom over the whole slider range, so no rotation leaves the frame
  const fitCache = {};
  const collect = () => {
    const ck = JSON.stringify(Object.assign({}, s, { M: 0, p: 0, off: 0, ctl: 0 }, ...sliders.map(sl => ({ [sl.key]: 0 }))));
    if (fitCache[ck]) return fitCache[ck];
    const pts = [], used = {}, kinds = {};
    const samples = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
    const sl0 = sliders.filter(x => x.key !== 'p');
    (model.fitStates ? model.fitStates(s) : samples.map(t => { const ss = Object.assign({}, s, { p: t }); sl0.forEach(x => { const lo = x.min === undefined ? 0 : x.min, hi = x.max === undefined ? 1 : x.max; ss[x.key] = lo + (hi - lo) * t; }); return ss; })).forEach(ss => {
      const t = ss.p;
      const kk = Object.assign(makeKit({ M: vm(0, 0), on: () => true, S: 1, CX: 0, CY: 0, PV: MATH.V(0, 0, 0), Y0, P0, MP }), MATH, { h, Frag, p: t, s: ss, on: () => true, BL, T0: 0, W, ez, MP, L });
      try { model.build(kk, ss); } catch (e) { return; }
      kk.items.forEach(it => {
        if (it.kind === 'atom') pts.push(MATH.V(it.q.X, -it.q.Y, it.q.Z));
        // the words run sideways on screen, which way depends on the turn: keep a ball of their length around the end of the bond
        if (it.kind === 'tag' && it.fit) { const L = (it.fit + Math.abs(it.dx) + 6) / 50, c = MATH.V(it.q.X, -it.q.Y, it.q.Z); [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(d => pts.push(MATH.V(c.x + d[0] * L, c.y + d[1] * L, c.z + d[2] * L))); }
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
  if (tabRow) tabBtns = model.tabs.map((t, i) => btn(tabRow, t.label, '', () => { const tvOld = model.tabView ? model.tabView(s.tab) : null, tvNew = model.tabView ? model.tabView(i) : null; if (tvOld || tvNew) s.M = vm(tvNew && tvNew.yaw !== undefined ? tvNew.yaw : Y0, tvNew && tvNew.pitch !== undefined ? tvNew.pitch : P0); s.tab = i; s.p = 0; s.ctl = {}; sliders.forEach(sl => { if (sl.key !== 'p') s[sl.key] = sl.value0 === undefined ? (sl.min || 0) : sl.value0; }); schedule(); }));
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
      if (model.controls) {
        // the controls are kept by name and changed in place: a slider that is being dragged must never be thrown away and rebuilt
        const list = model.controls(s) || [], want = {};
        list.forEach(c => { want[c.type + ':' + c.key] = c; });
        Object.keys(ctlMap).forEach(id => { const c = want[id], x = ctlMap[id]; if (!c || (x.bs && JSON.stringify(c.options) !== x.opt)) { x.row.remove(); delete ctlMap[id]; } });
        let prevRow = null;
        list.forEach(c => {
          const id = c.type + ':' + c.key;
          let x = ctlMap[id];
          if (!x) {
            if (c.type === 'range') {
              const row = el('div', 'ec-slider', ctlBox), lab = el('span', '', row), inp = el('input', '', row), out = el('span', '', row);
              inp.type = 'range';
              inp.addEventListener('input', () => { model.setControl(s, c.key, Number(inp.value)); schedule(); });
              x = { row, lab, inp, out };
            } else if (c.type === 'steps') {
              const row = el('div', 'ec-row', ctlBox), lab = el('span', '', row);
              // a choice may come with its own angle (0.7.0: a case can say how it is best seen)
              x = { row, lab, opt: JSON.stringify(c.options), bs: c.options.map((o, i) => btn(row, o, '', () => { const v = model.setControl(s, c.key, i); if (v && v.yaw !== undefined) s.M = vm(v.yaw, v.pitch !== undefined ? v.pitch : P0); schedule(); })) };
            } else {
              const row = el('div', 'ec-row', ctlBox);
              x = { row, b: btn(row, c.label, '', () => { const now = (model.controls(s) || []).find(y => y.type === c.type && y.key === c.key); if (!now || now.hidden) return; model.setControl(s, c.key, now.press); schedule(); }) };
            }
            ctlMap[id] = x;
          }
          const next = prevRow ? prevRow.nextSibling : ctlBox.firstChild;
          if (next !== x.row) ctlBox.insertBefore(x.row, next);
          prevRow = x.row;
          if (x.inp) {
            const st = String(c.step || 0.01);
            if (x.inp.min !== String(c.min)) x.inp.min = c.min;
            if (x.inp.max !== String(c.max)) x.inp.max = c.max;
            if (x.inp.step !== st) x.inp.step = st;
            x.lab.textContent = c.label || '';
            if (Number(x.inp.value) !== c.value) x.inp.value = c.value;
            x.out.textContent = c.text || '';
          } else if (x.bs) { x.lab.textContent = c.label || ''; x.bs.forEach((bb, j) => bb.classList.toggle('ec-on', j === c.index)); }
          else x.b.textContent = c.label;
          x.row.style.visibility = c.hidden ? 'hidden' : '';
        });
      }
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
    set(patch) { const tab0 = s.tab; Object.assign(s, patch || {}); if (patch && (patch.yaw !== undefined || patch.pitch !== undefined)) s.M = vm(patch.yaw === undefined ? Y0 : patch.yaw, patch.pitch === undefined ? P0 : patch.pitch);
      else if (patch && patch.tab !== undefined && patch.tab !== tab0 && !patch.M && model.tabView) { const tvOld = model.tabView(tab0), tvNew = model.tabView(patch.tab); if (tvOld || tvNew) s.M = vm(tvNew && tvNew.yaw !== undefined ? tvNew.yaw : Y0, tvNew && tvNew.pitch !== undefined ? tvNew.pitch : P0); }
      draw(); },
    look(yaw, pitch) { s.M = vm(yaw, pitch); draw(); },
    redraw: draw,
    issues,
    // for checks: the derived bond orders and charges at the current slider position
    derive(mode) { return model.derive ? model.derive(s, mode) : null; },
    // for checks: every atom's screen position in the last frame and the 3D box [x, y, w, h]
    frame() { draw(); return { box: last.box, atoms: last.items.filter(t => t.kind === 'atom').map(t => ({ key: t.key, x: t.q.X, y: t.q.Y, r: t.el === 'H' ? 9 : 16 })).concat(last.items.filter(t => t.kind === 'tag' && t.fit).map(t => ({ key: t.key + '#words', x: t.q.X + t.dx + (t.anchor === 'end' ? -t.fit / 2 : (t.anchor === 'middle' ? 0 : t.fit / 2)), y: t.q.Y + t.dy - 4, r: t.fit / 2, ax: t.q.X, ay: t.q.Y }))) }; },
    destroy() { root.remove(); }
  };
}

// helpers for agents writing low-level models
const helpers = { h, toSVG, ez, BL: 1.65, vm, MATH };
// derive(form, tab, p): the bond orders and charges the engine works out from a form, for checks outside the browser
const deriveOf = (form, tab, p, mode, ctl) => { const T = prepTab(JSON.parse(JSON.stringify(formTabs(form)[tab || 0]))), st = { p: p || 0, ctl: ctl || {} }; return deriveForm(T, st.p, mode || 'hyb', { gates: gatesOf(T, st), view: viewOf(T, st), cw: cwOf(T, st, viewOf(T, st)) }); };
root.ECloud = { create, validate: validateForm, derive: deriveOf, compile: compileForm, compileScene, helpers, version: (typeof ECLOUD_VERSION !== 'undefined' ? ECLOUD_VERSION : '') };

})(typeof window !== 'undefined' ? window : globalThis);

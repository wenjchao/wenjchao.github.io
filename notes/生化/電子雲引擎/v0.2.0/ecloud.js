/*! ecloud.js v0.2.0 — 3D electron-cloud reaction models for plain HTML. No dependencies. */
(function (root) {
'use strict';
const ECLOUD_VERSION = '0.2.0';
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
    issues,
    // for checks: the derived bond orders and charges at the current slider position
    derive(mode) { return model.derive ? model.derive(s, mode) : null; },
    // for checks: every atom's screen position in the last frame and the 3D box [x, y, w, h]
    frame() { draw(); return { box: last.box, atoms: last.items.filter(t => t.kind === 'atom').map(t => ({ key: t.key, x: t.q.X, y: t.q.Y, r: t.el === 'H' ? 9 : 16 })) }; },
    destroy() { root.remove(); }
  };
}

// helpers for agents writing low-level models
const helpers = { h, toSVG, ez, BL: 1.65, vm, MATH };
// derive(form, tab, p): the bond orders and charges the engine works out from a form, for checks outside the browser
const deriveOf = (form, tab, p, mode) => deriveForm(prepForm(JSON.parse(JSON.stringify(formTabs(form)[tab || 0]))), p, mode || 'hyb');
root.ECloud = { create, validate: validateForm, derive: deriveOf, compileScene, helpers, version: (typeof ECLOUD_VERSION !== 'undefined' ? ECLOUD_VERSION : '') };

})(typeof window !== 'undefined' ? window : globalThis);

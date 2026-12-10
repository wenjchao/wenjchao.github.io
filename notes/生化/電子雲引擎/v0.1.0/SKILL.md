---
name: electron-cloud-engine
description: Put an interactive 3D electron-cloud model of an organic reaction (π clouds, lone pairs, empty sites, charges, curly arrows, 2D formula, energy panels) into any HTML page with ecloud.js, described as JSON.
---

# ecloud.js: 3D electron-cloud reaction models for plain HTML

`ecloud.js` is one dependency-free script, about 85 KB. You describe a molecule or a reaction as a JSON **scene**. The engine draws a model the reader can drag to rotate and scrub with a slider. It shows:

- atoms and bonds;
- π clouds, lone pairs, empty sites and σ clouds;
- the electron pairs that move, as dots;
- estimated charges, purple "cloud pulled toward" arrows, curly arrows and hybridization badges;
- optional panels above the 3D view: a 2D structural formula, a free-energy curve and a vertical reduction-potential chart.

Use it to teach *why* a reaction goes the way it does: where the electrons are, where they can go, and what that does to charge.

Files in this folder:
- `ecloud.js`: the engine. Copy it next to your page, or paste it inline in a `<script>`.
- `examples/minimal.html`: the smallest useful scene, hydroxide adding to formaldehyde.
- `examples/acidity.html` and `examples/acidity.json`: a full three-tab lesson (ethane vs acetone α-H vs acetic acid) with 2D and energy panels, plus page HTML that reacts to the model.

## Quick start

```html
<div id="model"></div>
<script src="ecloud.js"></script>
<script>
  const scene = { /* see below */ };
  const inst = ECloud.create('#model', scene, { onChange: s => console.log(s.p, s.tab) });
</script>
```

`ECloud.create(target, sceneOrModel, options)` appends a block to `target`. The block holds tab buttons, the SVG, view buttons, layer toggles, the slider, and the text lines (count, say, note). It works in any page, scales to the container width, and has light and dark colors.

## Coordinates

- Units are **ångström**. Draw a planar molecule flat in the **x–y plane** as in a textbook: x to the right, y up.
- **z is out of the page.** That is the "up" direction where π clouds sit above and below the atoms.
- Every `pos` is one of:
  - `[x, y]` or `[x, y, z]`: absolute position.
  - `{"from": "C1", "angle": 150, "len": 1.22}`: in the plane, at `angle` degrees counter-clockwise from +x, measured from atom `from`.
  - `{"from": "C1", "tet": "C2", "phi": 0, "len": 1.09}`: a tetrahedral substituent on `from`, 109.5° from the `from→tet` bond. `phi` turns it around that bond: `0` points up (+z), `180` points down. Use `60/180/300` or `0/120/240` for a CH₃.
    If the bond to `tet` is vertical (along z), `phi` 0 points toward −y and 90 toward +x.
  - `{"from": "C1", "tri": "C2", "side": 1, "len": 1.09}`: trigonal, in the plane, 120° from the `from→tri` bond. `side: 1` turns counter-clockwise and `-1` clockwise.
  - `{"from": "O", "dir": [0, 0, 1], "len": 2.5}`: along a direction.
  - `{"from": "C", "toward": "O", "len": 1.0}`: toward another atom.
  - `{"mid": ["A", "B"], "f": 0.5}`: a point between two atoms.
- `len` defaults to 1.09. Typical values: C–H 1.09, C–C 1.54, C=C 1.34, C–O 1.43, C=O 1.22, O–H 0.97.
- Specs can refer to other atoms. They are resolved at each slider position, so when an atom moves, everything placed relative to it moves too.

## Tracks: everything can change along the slider

The slider value `p` runs from 0 to 1. Any numeric field can be a constant or a **track** `[[t, value], …]`:

- Before the first key the value holds. After the last key it holds.
- Between keys it eases smoothly.
- Text tracks switch when `p` reaches the key.
- A position can be a track of specs, for example a leaving H: `[[0, {...len 1.08}], [0.5, {...len 2.4}]]`.

Plan the story on the slider first, for example: 0–0.5 the bond breaks, 0.5–1 the charge spreads. Then key every field to those times.

## Scene reference

Top level (also allowed inside each tab):

| key | meaning |
| --- | --- |
| `title`, `hint` | Heading and the small line under it. `hint` has a sensible default. |
| `slider` | `{ "label": "拔掉 H⁺", "stages": [[0, "還沒拔"], [0.03, "拔 H⁺ 中"], [0.97, "完成"]] }`. The stage text shows beside the slider and in the 2D panel. |
| `atoms` | `[{ "id", "el", "pos", "label"?, "sub"?, "show"? }]`. `el` sets the style (O gets a red ring, H is small). `label` is the drawn text and defaults to `el`; use `"R"` for a rest group. `sub` adds a small subscript such as `"α"`. `show` is a track; below 0.5 the atom is hidden. |
| `bonds` | `[{ "a", "b", "order"?, "sigma"? }]`. `order` is a track from 0 to 2: 0 means no bond; between 0 and 1 a single bond that is forming or breaking (dashed); 1 single; between 1 and 2 a single plus a partial second line (dashed while the fraction is 0.03–0.75); 2 double. Triple bonds are not supported. `sigma: true` draws a gray σ cloud with its two electrons: use it for a bond that *could* break, such as an acidic or α-H. |
| `pairs` | Electron pairs. Each is `{ "at": place }` (stays put) or `{ "id"?, "path": [[t, place], …], "settle"? }` (moves). Details below. |
| `pi` | π systems: `[{ "atoms": [...in bonding order], "w"?, "r"?, "op"?, "dense"?, "pull"? }]`. Details below. |
| `sites` | `{ "C0": track }`: an empty site (dashed blue lobes above and below) on an electron-poor atom that can be attacked. The value is opacity. |
| `charges` | `{ "O": track }`: estimated charge, drawn as a circle above the atom when \|q\| ≥ 0.1. |
| `delta` | `{ "H": track }`: δ+ label with this opacity. By convention only on H. |
| `hyb` | `{ "C1": "sp²" }`, `{ "C1": [[0.5, "sp³"], [1, "sp²"]] }` or `{ "C1": { "v": …, "at": [dx, dy] } }`. During a change it reads "sp³ → sp²". |
| `names` | `{ "C0": "羰基碳" }` or `{ "C0": { "text": track, "at": [dx, dy], "anchor": "start"/"middle"/"end" } }`: role names under atoms. The default offset is `[0, 40]` screen px. |
| `notes` | `[{ "atom", "text", "t": [from, to], "at": [dx, dy], "color"?, "anchor"?, "point"? }]`: notes shown only inside the window. `point` draws a dotted leader to another atom. |
| `arrows` | Curly arrows: `[{ "from": place, "to": place, "t": [from, to], "bend"?, "side"?, "color"?, "dashed"?, "rise"?, "fall"? }]`. Endpoints are places or `{ "atom": id }`. Arrows that touch a `pi`/`p` place arc over the plane; others bend sideways (`"side": -1` flips the side). Visibility fades in over `rise` (0.08) and out over `fall` (0.15). |
| `say` | `[[t, text, color?], …]`: the explanation line, switching at each `t`. Color is `"good"`, `"red"` or omitted. |
| `count`, `note` | A small counting line (text track), and a fixed footnote. |
| `panels` | `{ "twoD"?, "energy"?, "potential"? }`. Details below. |
| `tabs` | `[{ "label": "② 丙酮的 α-H", …scene keys… }]`: several scenes under buttons. Keys at the top level are shared defaults. |
| `start` | `{ "tab": 1 }`: initial state. |
| `view` | `{ "yaw": 0.3, "pitch": 0.42 }`: the default "tilted" view. |
| `scale`, `margin`, `center`, `height` | Framing overrides: px per world unit (default 52), extra room (0.7), rotation centre `[x, y, z]` in Å, 3D height in px. Usually leave them out. |
| `legend` | Extra legend lines such as `["Cα：緊貼羰基碳的碳"]`. The standard legend is built automatically from what is drawn. |
| `lang`, `labels` | UI words. `"zh"` (Traditional Chinese, default) or `"en"`. `labels` overrides single strings, for example `{ "views": ["Tilted", "Side", "Top"] }`. |

### Electron pairs and places

A **place** is where a pair of electrons sits:

| place | meaning | drawn as |
| --- | --- | --- |
| `"bond:A-B"` | a σ bond | σ cloud and two dots beside the bond |
| `"lp:A"` or `{ "lp": "A", "dir": … }` | a lone pair lobe | lobe and two dots |
| `"pi:A-B"` or `{ "pi": ["A", "B"], "f": 0.58 }` | π pair over that bond, at fraction `f` | two dots above and below the plane (the cloud comes from `pi`) |
| `"p:A"` | a pair in A's p orbital | two dots above and below A |

Lone-pair `dir` can be:
- `"up"` or `"down"`;
- `[x, y, z]`;
- `{ "angle": deg }`;
- `{ "toward": id, "at": t }`;
- `{ "tet": id, "phi": deg }`;
- `{ "tri": id, "side": ±1 }`;
- omitted, which means away from the atom's neighbours, in the plane.

An `lp` right after a `bond` place on the same atom automatically points where the partner atom was.

How pairs are drawn:
- **A pair with a `path` is orange**: it is "the pair that moves". It stays orange until `settle` (default 0.15) after its last stop, then fades to its resting color. Use `"settle": 0.5` for a slow settle.
- **Resting colors:** a lone pair in the plane is salmon; a bond cloud is gray.
- Moving lp → p or pi turns the lobe upright while it fades into the π cloud. Moving bond → lp shrinks the bond cloud while the lobe grows.

Typical paths:
- Deprotonation: `[[0, "bond:C-H"], [0.5, "lp:C"]]`. Then, if the charge delocalizes, add `[1, "pi:C-C0"]`.
- Nucleophile attacks: `[[0.2, {"lp": "O", "dir": {"toward": "C"}}], [0.7, "bond:O-C"]]`.
- C=O π pushed to O: `[[0.2, "pi:C-O"], [0.7, "p:O"]]` (or end in an `lp`).

The engine does not check electron counts. Keep the number of dots the same in every frame.

### π systems

`{ "atoms": ["O", "C0", "Mb"], "w": { "Mb": [[0.5, 0], [1, 1]] }, "r": { "O": 0.58 }, "op": 1 }`

- `atoms` is the conjugated chain in bonding order. For a ring, repeat the first atom at the end.
- `w` is each atom's participation from 0 to 1 (default 1). Use it to let an atom join or leave the π system. An atom with radius ≈ 0 splits the cloud.
- The cloud radius per atom is O 0.56, N 0.48, S 0.52, C and others 0.40, times `w`. `r` overrides it.
- The dense core is drawn **automatically** on atoms with charge below −0.1 (radius 0.1 + 0.2·|q|). `dense: [{ "atom", "r" }]` adds more.
- **Purple arrows are automatic**: on every bond between two atoms of the same π system, pointing from the less negative to the more negative atom, longer for a bigger difference. Set `"pull": false` to turn them off.

### Panels (small windows above the 3D view)

The layout depends on which panels are present:
- `twoD` + `energy`: side by side.
- `twoD` alone: one wide window.
- `twoD` + `energy` + `potential`: 2D top-left, energy bottom-left, potential as a tall right column.

The reader can hide panels with the 小視窗 toggle.

**`twoD`**

- `{ "auto": true }` draws the 3D atoms seen from above. It only suits flat molecules: an atom above another one lands on top of it. Add `"formal": { "O": [[0, 0], [1, -1]] }` at scene level for ⊕/⊖ marks.
- Or describe it explicitly, which is usually nicer because you can draw the partner molecule (water, the substrate) and condensed labels:

```json
"twoD": {
  "title": "2D 結構式：完整的反應（和 3D 同步）",
  "equation": "CH₃COOH + H₂O → CH₃COO⁻ + H₃O⁺",
  "atoms": [ { "id": "C", "xy": [0, 0], "label": "" }, { "id": "O", "xy": [0, 1], "label": "O", "color": "red" },
             { "id": "H", "xy": [[0, [1.8, -0.5]], [0.5, [2.6, -0.5]]], "label": "H" } ],
  "bonds": [ { "a": "C", "b": "O", "order": 2, "side": [0.8, 0.3] }, { "a": "X", "b": "H", "order": [[0, 1], [0.5, 0]] } ],
  "marks": [ { "atom": "O", "sign": "-", "op": [[0.5, 0], [1, 1]], "at": [11, -8] } ],
  "arrows": [ { "from": ["C", "O"], "to": "O", "via": [-0.55, 0.6], "t": [0.5, 0.7] } ],
  "texts": [ { "xy": [0, -1.6], "text": [[0, "乙酸"], [0.25, "乙酸根"]] } ]
}
```

- 2D coordinates are in bond lengths, with y up. They are fitted into the window automatically; `scale` is the maximum px per unit (default 34).
- `label: ""` makes a skeletal vertex. `side` is the point whose side gets the second line of a double bond.
- Each mark is `sign` `"+"`, `"-"` or `"lp"` (two dots), offset `at` in screen px.
- Arrow endpoints are an atom id, `[id, id]` (bond midpoint) or `{ "xy": [x, y] }`. The curve is set by `via` (a control point), `bend` (+ bulges left of the travel direction) or `away` (a point to bulge away from).

**`energy`**: `{ "title", "g1", "g0"?, "humps"?: [[pos 0–1, height, width]], "lo"?, "hi"?, "ticks"?: [100, 200], "left", "right", "mid"?: [pos, text], "endLab"?, "badge"?, "color"? }`
- A purple dot rides the curve with the slider.
- The badge and color default from the sign of `g1 - g0` (上坡, 下坡 or 幾乎持平).
- The hump label reads 山高示意: barrier heights are schematic.

**`potential`**: the vertical reduction-potential chart. More negative is at the top.
- `{ "title", "head", "lo": -0.4, "hi": 0.9, "ticks", "cp": [{ "E", "eq", "ly"?, "R"?: [lo, hi], "ref"? }], "don", "acc", "after"?: { "E0", "E1", "t1", "t2" }, "adj"?: { "E0", "E1", "t" }, "note", "color" }`
- Write each row `eq` as the full half-reaction that receives H⁻ (H⁺ + 2e⁻), for example `NAD⁺ + H⁻ → NADH　−0.32`.
- `don` and `acc` index the two rows the reaction uses; they are bold and joined by an arrow.
- `after` draws the dashed onward path, for example to O₂. `adj` draws a green "the enzyme raises it" arrow. `R` draws a range bar. `ref` keeps a reference row bold.

## Instance API

- **Options:**
  - `onChange(state)`: called after every redraw; `state` has `p`, `tab`, `off`.
  - `theme`: `"light"`, `"dark"` or auto. Auto follows `prefers-color-scheme` and `data-theme` on `<html>`.
  - `hide`: layers to start hidden.
  - `state`: initial state.
- **Instance:**
  - `inst.set({ p, tab, off, yaw, pitch })`
  - `inst.look(yaw, pitch)`
  - `inst.state`
  - `inst.redraw()`
  - `inst.destroy()`
  - `inst.frame()` → `{ box: [x, y, w, h], atoms: [{ key, x, y, r }] }` for automated checks.
- **Layers** the reader can toggle: `cloud e chg hyb lp pi site arrow pull name note plane win`.
- **Colors** are CSS variables on `.ecloud`: `--ec-ink --ec-quiet --ec-gray --ec-grid --ec-tint --ec-blue --ec-orange --ec-purple --ec-salmon --ec-green --ec-red --ec-paper`. Override them in your page's CSS if you need to.

## Low-level API (when JSON is not enough)

Pass a model object instead of a scene:

```js
ECloud.create('#m', {
  title: '…',
  sliders: [{ key: 'p', label: '進度', value: s => (s.p < 0.5 ? '前' : '後') }],
  build(k, s) {                       // called every frame; push things to draw
    const A = k.V(0, 0, 0), B = k.add(A, k.ang(0, 1.43 * k.BL));   // world units: 1 Å = k.BL (1.65)
    k.bond('b', A, B, 1);
    k.atom('a', A, 'C', 'C'); k.atom('b2', B, 'O', 'O');
    k.chg('q', B, -0.3 - 0.7 * s.p, 0, 0);
    return { say: '…', count: '…' };
  },
  panelHeight: 182, panels: (k, s) => k.gPanel(12, 62, 736, 170, { title: 'ΔG', g0: 0, g1: -20, humps: [[0.5, 30, 0.12]], lo: -30, hi: 60, left: 'A', right: 'B', endLab: '−20', badge: '下坡', bcol: k.GOOD }, s.p)
});
```

**World coordinates** are y up: JSON `[x, y, z]` Å ↔ `k.V(x·BL, z·BL, −y·BL)`.

`k` holds:
- **Math:** `V add sub mul dot cross unit lerp cl ez UP ang(deg, r) rotY(v, rad) sp3(axis, phiDeg) deg BL`.
- **State:** `p s on(layer) h(tag, props, …kids)`, for SVG nodes in panels.
- **Drawing:**
  - `atom(key, P, label, el, sub)`
  - `bond(key, A, B, order, o2, dash, op)`
  - `sigma(key, A, B, op, color, dots)`
  - `lp(key, P, dir, color, op, dots)`
  - `piCloud(key, [level0, level1, level2], color, op)`, where each level is a list of chains of `{ P, h, r }`
  - `hole(key, P, N, r, op)`
  - `chg(key, P, q, dx, dy)`
  - `delta(key, P, sign, dx, dy, op)`
  - `hyb(key, P, a, b, x, dx, dy)`
  - `nameTag(key, P, text, dx, dy, anchor)`
  - `tag(key, P, text, color, dx, dy, anchor, target)`
  - `curve(key, A, B, ctrl, color, op, dashed)`
  - `pullQ(key, A, B, qA, qB, op)`
  - `edot(key, P, dx, op, dy)`
- **Pair helpers:** `siteB(A, B)`, `siteL(P, dir)`, `siteP(P, N)`, `movePair(key, siteFrom, siteTo, t, op)`, `lpToBond`, `lpToPi`, `pairMove`, `piToBond`.
- **Panels:** `winBox(key, x, y, w, h, title, kids)`, `sk(…)`, `gPanel(…)`, `eRulerV(…)`.
- **Colors:** `PUR ORG BLUE RED GOOD SAL GRY ink quiet`.

`build` is also called at other slider values when the model is first framed and when the tab changes. Keep it free of side effects. Every `key` must be unique within a frame. The JSON compiler (`ECloud.compileScene(scene)`) produces exactly such a model; read `ecloud.js` for the helpers' details.

## Drawing and chemistry rules

These come from many rounds of teacher feedback. Follow them.

1. **One thing, one look.** The same kind of object is always drawn the same way, and the same atom always has the same name in names, notes and `say`.
2. **Everything changes continuously** along the slider: use tracks, never jumps. Only text may switch.
3. **Draw the potential, not just what happens:**
   - lone pairs on every O and N;
   - empty sites on electron-poor atoms that get attacked;
   - gray σ clouds on bonds that could break (acidic H, α-H);
   - the leaving group or partner drawn in full.

   Leave out only C–C, C–H and O–H bonds that never take part.
4. **Orange means the pair that moves.** The leaving H⁺ leaves *without* electrons: the bond pair stays behind.
5. **Charges are estimates.** Add the σ polarization (about 0.3 per C–O or O–H, about 0.2 per C–N, C–H and C–C ≈ 0) and the C=O π shift (about 0.2). Split any extra ±1 by resonance weights. **Total charge must be the same in every frame**: include the departed H⁺ (+1).
6. **δ+ only on H.** Purple arrows come from charge differences (automatic), so get the charges right.
7. **Show the real (hybrid) structure first.** Resonance forms or alternatives go in tabs or text.
8. **Geometry:** sp³ 109.5°, sp² 120° in the plane; p-type pairs are perpendicular to the plane. A pair can only flow into a π system if its orbital is parallel to the p orbitals (upright).
9. **Numbers need sources** (pKa, ΔG, E°′). Useful conversions: at pH 7, giving H⁺ to water: ΔG°′ ≈ 5.71 × (pKa − 7) kJ/mol; for 2 e⁻, ΔG°′ = −193 × ΔE°′ kJ/mol. If you have no source, draw only the direction and say it is schematic (示意).
10. **One picture answers one question.** Write that question as the title before you start.

## Check before you ship

1. Open the page and look for an `ECloud error:` line in red, or console errors.
2. Drag the slider from 0 to 1. Check that nothing jumps, dots are conserved, and charges add up.
3. Rotate to top view (從正上方看) and side view (從側面看). Labels must not pile up.
4. Automated framing check: for many random `yaw/pitch` values and `p` in {0, 0.5, 1}, call `inst.set({ yaw, pitch, p })` and then `inst.frame()`. Confirm every atom satisfies `x − r ≥ box.x`, `x + r ≤ box.x + box.w`, and the same for y.
5. Turn layers on one at a time (顯示 row) and compare each mark with the legend.

# Builds 講義.html: src/text.html (the words) + the figures below + the models (forms/) + the engine (草稿_v0.8.0, unchanged).
# usage: python3 src/build.py        (after src/words.py, which makes forms/)
import json, math, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); ENG = os.path.join(ROOT, '..', '草稿_v0.8.0')
rd = lambda f: open(os.path.join(HERE, f), encoding='utf-8').read()
t = rd('text.html'); used = []

# ---------- the cycle: eight molecules, eight steps ----------
MOL = [('草醯乙酸', 4), ('檸檬酸', 6), ('異檸檬酸', 6), ('α-酮戊二酸', 5), ('琥珀醯-CoA', 4), ('琥珀酸', 4), ('延胡索酸', 4), ('蘋果酸', 4)]
PART = ['a', 'b', 'b', 'b', 'c', 'c', 'c', 'c']                                   # a: 接上去, b: 丟 CO₂、收電子, c: 載體回來
WHAT = ['把乙醯基的兩個碳接上去', '把 –OH 搬到隔壁的碳', '做出 C=O，丟掉一個 CO₂', '借 TPP 幫忙，丟掉第二個 CO₂', '拆掉 CoA，存下能量', '拿走兩個 H，做出雙鍵', '在雙鍵上加水', '把 C–OH 變成 C=O']
IO = ['用掉：乙醯-CoA（2 個碳）、水', '', '丟掉：1 個 CO₂　收到：2 個電子（NADH）', '丟掉：1 個 CO₂　收到：2 個電子（NADH）', '收到：1 個 GTP', '收到：2 個電子（FADH₂）', '用掉：1 個水', '收到：2 個電子（NADH）']
SIDE = [['＋乙醯基', '（2 個碳）'], [], ['CO₂', '電子'], ['CO₂', '電子'], ['GTP'], ['電子'], ['＋水'], ['電子']]
pt = lambda cx, cy, r, d: (cx + r * math.sin(math.radians(d)), cy - r * math.cos(math.radians(d)))      # d: degrees clockwise from the top
def arc(cx, cy, r, d0, d1):
    (x0, y0), (x1, y1) = pt(cx, cy, r, d0), pt(cx, cy, r, d1)
    return 'M%.1f %.1fA%d %d 0 0 1 %.1f %.1f' % (x0, y0, r, r, x1, y1)
def marks(pre): return '<defs>' + ''.join('<marker id="%s%s" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" class="m-%s"/></marker>' % (pre, c, c) for c in 'abcq') + '</defs>'
def cycle():
    cx, cy, R = 380, 268, 172; o = [marks('cy')]
    for i in range(8):
        d = 45 * i; o.append('<path d="%s" class="arc p-%s" marker-end="url(#cy%s)"/>' % (arc(cx, cy, R, d + 10, d + 33.5), PART[i], PART[i]))
        x, y = pt(cx, cy, R - 30, d + 22.5); o.append('<text x="%.0f" y="%.0f" class="sn t-%s">%d</text>' % (x, y + 5, PART[i], i + 1))
        x, y = pt(cx, cy, R + 20, d + 22.5); s = math.sin(math.radians(d + 22.5)); L = SIDE[i]
        for j, w in enumerate(L): o.append('<text x="%.0f" y="%.0f" class="sd" style="text-anchor:%s">%s</text>' % (x + (4 if s > 0 else -4), y + 5 + 16 * (j - (len(L) - 1) / 2), 'start' if s > 0 else 'end', w))
    for i, (n, c) in enumerate(MOL):
        x, y = pt(cx, cy, R, 45 * i); o.append('<circle cx="%.0f" cy="%.0f" r="19" class="nd"/><text x="%.0f" y="%.1f" class="nc">%d</text>' % (x, y, x, y + 6, c))
        dx, dy, a = [(0, -30, 'middle'), (26, -8, 'start'), (28, 5, 'start'), (26, 18, 'start'), (0, 40, 'middle'), (-26, 18, 'end'), (-28, 5, 'end'), (-26, -8, 'end')][i]
        o.append('<text x="%.0f" y="%.0f" class="nm" style="text-anchor:%s">%s</text>' % (x + dx, y + dy, a, n))
    for j, (c, w) in enumerate((('a', '接上去：第 1 步'), ('b', '丟 CO₂、收電子：第 2～4 步'), ('c', '載體回來：第 5～8 步'))):
        o.append('<text x="%d" y="%d" class="key t-%s">%s</text>' % (cx, cy - 20 + 26 * j, c, w))
    return '<figure><svg class="svgfig" viewBox="0 0 760 520" role="img" aria-label="三羧酸循環：草醯乙酸（4 個碳）接上乙醯基變成檸檬酸（6 個碳），再變異檸檬酸、α-酮戊二酸（5 個碳）、琥珀醯-CoA、琥珀酸、延胡索酸、蘋果酸（都是 4 個碳），最後回到草醯乙酸">' + ''.join(o) + '</svg><figcaption>圓圈裡是碳的數目，箭頭旁的數字是第幾步。「電子」是交給搬運車的兩個電子。</figcaption></figure>'
def step(n):
    i = n - 1; cx = cy = 62; R = 46; o = [marks('st%d' % n)]
    for k in range(8):
        on = k == i; o.append('<path d="%s" class="%s"%s/>' % (arc(cx, cy, R, 45 * k + (9 if on else 7), 45 * k + (30 if on else 38)), 'mini on p-' + PART[k] if on else 'mini', ' marker-end="url(#st%d%s)"' % (n, PART[k]) if on else ''))
    for k in range(8):
        x, y = pt(cx, cy, R, 45 * k); o.append('<circle cx="%.1f" cy="%.1f" r="%d" class="dot%s"/>' % (x, y, 6 if k in (i, n % 8) else 4, ' on' if k in (i, n % 8) else ''))
    (a, ca), (b, cb) = MOL[i], MOL[n % 8]
    return ('<div class="step"><svg viewBox="0 0 124 124" role="img" aria-label="循環的第 %d 步">%s<text x="62" y="58" class="s1">你在這裡</text><text x="62" y="78" class="s2">第 %d 步</text></svg><div><p class="sw">%s</p><p class="sr">%s<span>（%d 個碳）</span> → %s<span>（%d 個碳）</span></p>%s</div></div>'
            % (n, ''.join(o), n, WHAT[i], a, ca, b, cb, '<p class="sio">%s</p>' % IO[i] if IO[i] else ''))
LINE = [(2, '切不開'), (3, '借載體'), (4, '接上去'), (5, '丟 CO₂、收電子'), (6, '載體回來'), (7, '算總帳')]
def line(n): return '<p class="line" aria-label="主線">' + '<b>→</b>'.join('<a href="#l%d"%s>%s</a>' % (k, ' class="on"' if k == n else '', w) for k, w in LINE) + '</p>'

# ---------- the other figures ----------
def flow():
    box = lambda x, y, w, h, cls, *L: '<rect x="%d" y="%d" width="%d" height="%d" rx="10" class="bx %s"/>' % (x, y, w, h, cls) + ''.join('<text x="%d" y="%.0f" class="%s">%s</text>' % (x + w / 2, y + h / 2 + 5 + 19 * (j - (len(L) - 1) / 2), 'nm' if j == 0 else 'qt', s) for j, s in enumerate(L))
    ar = lambda x0, y0, x1, y1: '<line x1="%d" y1="%d" x2="%d" y2="%d" class="ln" marker-end="url(#flq)"/>' % (x0, y0, x1, y1)
    return ('<figure><svg class="svgfig" viewBox="0 0 760 270" role="img" aria-label="食物拆成乙醯基，進入三羧酸循環，變成 CO₂ 呼出去；電子由搬運車載到呼吸鏈，交給吸進來的氧氣變成水，能量做成 ATP">' + marks('fl')
            + box(8, 24, 122, 62, '', '飯、油、肉') + ar(134, 55, 176, 55) + box(182, 24, 140, 62, '', '乙醯基', '兩個碳的小塊') + ar(326, 55, 368, 55) + box(374, 14, 168, 82, 'hi', '三羧酸循環', '這份講義') + ar(546, 55, 588, 55) + box(594, 24, 158, 62, '', '2 個 CO₂', '從鼻子呼出去')
            + ar(458, 100, 458, 176) + '<text x="470" y="134" class="nm st">8 個電子</text><text x="470" y="153" class="qt st">裝在搬運車上（NADH、FADH₂）</text>'
            + box(374, 182, 168, 74, '', '呼吸鏈', '把電子慢慢放給氧氣') + ar(594, 219, 548, 219) + box(598, 188, 154, 62, '', 'O₂', '你吸進來的，變成水') + ar(370, 219, 328, 219) + box(182, 188, 140, 62, '', 'ATP', '能量存在這裡')
            + '</svg></figure>')
EN = [('H', 2.20), ('C', 2.55), ('S', 2.58), ('N', 3.04), ('O', 3.44)]
def bars(): return '<div class="bars" role="img" aria-label="電負度：氫 2.20、碳 2.55、硫 2.58、氮 3.04、氧 3.44">' + ''.join('<div><b>%s</b><span class="%s" style="width:%d%%"></span><em>%.2f</em></div>' % (e, 'hi' if e == 'O' else '', v / 3.44 * 70, v) for e, v in EN) + '<p class="quiet">O 最會搶。C 和 H 差不多，所以 C–H 鍵的電子幾乎不偏。</p></div>'
def skeleton():
    C2, C3, C4, C1 = (0, 2), (0, 3), (0, 4), (1, 2); a1, a2 = (0, 0), (0, 1)      # a: from the acetyl group, k: from the carrier, m: mixed. The acetyl group lands on C2 of oxaloacetate; C1 is the branch.
    cols = [('草醯乙酸', {C1: 'k', C2: 'k', C3: 'k', C4: 'k'}), ('檸檬酸', {a1: 'a', a2: 'a', C2: 'k', C1: 'k', C3: 'k', C4: 'k'}), ('α-酮戊二酸', {a1: 'a', a2: 'a', C2: 'k', C3: 'k', C4: 'k'}), ('琥珀醯-CoA', {a1: 'a', a2: 'a', C2: 'k', C3: 'k'}), ('草醯乙酸', {C1: 'm', C2: 'm', C3: 'm', C4: 'm'})]
    arr = ['＋2 個碳', '−CO₂', '−CO₂', '修一修']
    o = ['<svg class="svgfig" viewBox="0 0 760 236" role="img" aria-label="碳骨架：四碳的草醯乙酸接上兩個碳變成六碳的檸檬酸，先丟掉分叉上的碳，再丟掉最下面的碳，最後修回草醯乙酸">' + marks('sk')]
    for c, (nm, s) in enumerate(cols):
        X = lambda q: 52 + 155 * c + 34 * q[0]; Y = lambda q: 24 + 36 * q[1]
        for q in s:
            for r in s:
                if q < r and ((q[0] == r[0] == 0 and r[1] - q[1] == 1) or (q == C2 and r == C1)): o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" class="ln"/>' % (X(q), Y(q), X(r), Y(r)))
        for q, ch in s.items(): o.append('<circle cx="%d" cy="%d" r="13" class="c-%s"/><text x="%d" y="%.1f" class="ct">C</text>' % (X(q), Y(q), ch, X(q), Y(q) + 4.5))
        o.append('<text x="%d" y="206" class="nm">%s</text><text x="%d" y="225" class="qt">%d 個碳</text>' % (X((0, 0)) + 8, nm, X((0, 0)) + 8, len(s)))
        if c < 4: o.append('<line x1="%d" y1="132" x2="%d" y2="132" class="ln" marker-end="url(#skq)"/><text x="%d" y="123" class="qt">%s</text>' % (X((0, 0)) + 48, X((0, 0)) + 128, X((0, 0)) + 88, arr[c]))
    o.append('<defs><pattern id="mix" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="p1"/><rect width="3.5" height="7" class="p2"/></pattern></defs></svg>')
    return '<figure>' + ''.join(o) + '<figcaption>橘色是乙醯基帶來的碳，灰色是載體的碳。兩次丟掉的都是灰色。最後一站畫成斜線，因為中途會經過一個左右對稱的分子（琥珀酸），分不出哪一端是誰的碳了。</figcaption></figure>'
def compare():
    return '<div class="cmp" role="img" aria-label="琥珀酸是 ⁻OOC–CH₂–CH₂–COO⁻，草醯乙酸是 ⁻OOC–CH₂–CO–COO⁻，差在一個 CH₂ 變成 C=O"><p><b>琥珀酸</b><span>⁻OOC–CH₂–<mark>CH₂</mark>–COO⁻</span></p><p><b>草醯乙酸</b><span>⁻OOC–CH₂–<mark>C(=O)</mark>–COO⁻</span></p></div>'
def ledger():
    out = ['', '', '1 個 CO₂', '1 個 CO₂', '', '', '', '']; got = ['', '', '2 個電子（NADH）', '2 個電子（NADH）', 'GTP', '2 個電子（FADH₂）', '', '2 個電子（NADH）']
    rows = ''.join('<tr><td>%d</td><td>%s</td><td>%d</td><td>%s</td><td>%s</td></tr>' % (i + 1, MOL[(i + 1) % 8][0], MOL[(i + 1) % 8][1], out[i], got[i]) for i in range(8))
    return '<div class="tw"><table class="led"><tr><th>步</th><th>變成</th><th>碳</th><th>丟掉</th><th>收到</th></tr>' + rows + '<tr class="sum"><td colspan="3">加起來</td><td>2 個 CO₂</td><td>8 個電子，和 1 個 GTP</td></tr></table></div>'
def stairs():
    return ('<figure><svg class="svgfig" viewBox="0 0 760 200" role="img" aria-label="蘋果酸到草醯乙酸是加 29.7 的上坡，草醯乙酸到檸檬酸是減 32.2 的下坡，加起來約減 2.5">' + marks('sa')
            + '<line x1="60" y1="140" x2="210" y2="140" class="lev"/><text x="135" y="164" class="nm">蘋果酸</text><line x1="300" y1="50" x2="450" y2="50" class="lev"/><text x="375" y="40" class="nm">草醯乙酸</text><line x1="540" y1="150" x2="690" y2="150" class="lev"/><text x="615" y="174" class="nm">檸檬酸</text>'
            + '<line x1="215" y1="136" x2="292" y2="58" class="up" marker-end="url(#sab)"/><text x="238" y="82" class="big upt">+29.7</text><text x="238" y="62" class="qt" style="text-anchor:end">第 8 步</text><line x1="455" y1="54" x2="532" y2="142" class="down" marker-end="url(#sac)"/><text x="512" y="82" class="big downt">−32.2</text><text x="512" y="62" class="qt st">第 1 步</text></svg>'
            + '<figcaption>線越高，能量越高。單位是 kJ/mol。兩步加起來約 −2.5，還是往下。</figcaption></figure>')
WORDS = [('α 位、β 位', '從 –COO⁻ 的碳往外數，第一個碳是 α，第二個是 β。C=O 在 α 的叫 α-酮酸，在 β 的叫 β-酮酸。', 'l3'), ('胺基酸', '串成酶的零件。常出場的有 Asp（拿 H⁺）、His（扶住 O，或拿 H⁺）、Arg（帶正電）。', 'open-words'), ('ATP、GTP', '細胞的能量零錢。', 'step5'), ('CoA', '一個大把手，尾端的 S 用來掛乙醯基。用維生素 B5 做的輔因子。', 's4-2'), ('ΔG°′', '反應終點比起點高多少。正的是上坡，負的是下坡。', 's2-3'), ('電負度', '搶電子的力氣。O 最大。', 's1-2'),
         ('FAD、FADH₂', '另一種電子搬運車。FAD 是空車，FADH₂ 裝了貨。', 'step6'), ('輔因子', '酶另外帶的小分子工具。', 'open-words'), ('共振', '負電（或電子）攤在好幾個原子上，紙上一張圖畫不出來，只好畫好幾張。', 's2-2'), ('孤電子對', '沒拿去和別人共用的一對電子。', 's1-1'), ('H⁺ 和 H⁻', 'H 空手走是 H⁺，帶著兩個電子走是 H⁻。', 's1-3'), ('呼吸鏈', '把搬運車上的電子交給氧氣、做出 ATP 的地方。', 's7-1'),
         ('載體', '這裡指草醯乙酸：四個碳，先接上乙醯基，轉一圈再變回來。', 's3-3'), ('硫酯', 'C=O 接著 S。乙醯-CoA 就是硫酯。', 's4-2'), ('酶（酵素）', '細胞的工具機：一條折起來的肽鏈，口袋裡會讓反應變快。', 'open-words'), ('NAD⁺、NADH', '電子搬運車。NAD⁺ 是空車，NADH 裝了兩個電子。', 's5-ox'), ('氫鍵', 'N–H 或 O–H 的 H，和別人的 O 或 N 互相吸住。比一般的鍵弱很多。', 's4-3'), ('氧化', '交出電子。在這個循環裡，交出電子的主要是碳。', 's5-ox'),
         ('pKa', 'H⁺ 好不好拔。越小越好拔。', 's2-3'), ('π 雲', '桿子和桿子連成的電子雲，也就是雙鍵的第二條線。', 's2-1'), ('sp²、sp³', 'sp³ 的碳只有四隻手；sp² 的碳有三隻手和一根桿子。', 's2-1'), ('TPP', '用維生素 B1 做的輔因子，幫 α-酮酸丟 CO₂。', 'step4'), ('肽鏈', '胺基酸串成的長鏈，也就是酶的身體。', 'open-words'), ('烯醇負離子', '拔掉 C=O 隔壁的 H⁺ 得到的離子。它的碳有電子可以給人。', 's4-1'), ('乙醯基', 'CH₃–CO–，兩個碳的小塊。', 'open')]
def glossary(): return '<dl class="gl">' + ''.join('<div><dt>%s</dt><dd>%s <a href="#%s">回去看</a></dd></div>' % (w, d, k) for w, d, k in WORDS) + '</dl>'
FIG = dict(flow=flow, cycle=cycle, bars=bars, skeleton=skeleton, compare=compare, ledger=ledger, stairs=stairs, glossary=glossary)

# ---------- put everything into the text ----------
RES = ('0.5',)                                                  # models whose question is about the resonance forms
def model(m):
    name, hide = m.group(1), m.group(2).strip(); used.append(name)
    return '<div class="model" data-form="%s"%s%s></div>' % (name, '' if hide == '-' else ' data-hide="%s"' % hide, ' data-res="1"' if name in RES else '')
t = re.sub(r'@@model (\S+) ([^@]*)@@', model, t)
t = re.sub(r'@@fig (\w+)@@', lambda m: FIG[m.group(1)](), t)
t = re.sub(r'@@step (\d)@@', lambda m: step(int(m.group(1))), t)
t = re.sub(r'@@line (\d)@@', lambda m: line(int(m.group(1))), t)
t = re.sub(r'@@key (.*?)@@', r'<p class="key"><b>記住一句</b>\1</p>', t)
t = re.sub(r'@@ask (.*?) \|\| (.*?)@@', r'<div class="ask"><p>\1</p><details><summary>想好了，看答案</summary><p>\2</p></details></div>', t)
assert '@@' not in t, re.findall(r'.{20}@@.{30}', t)
menu = ''.join('<a class="n%s" href="#%s">%s</a>' % (lv, k, re.sub(r'<[^>]+>', '', s)) for lv, k, s in re.findall(r'<h([23]) id="([^"]+)">(.*?)</h[23]>', t))
eng = open(os.path.join(ENG, 'ecloud.js'), encoding='utf-8').read()
forms = ''.join('<script type="application/json" data-src="%s">%s</script>\n' % (n, json.dumps(json.load(open(os.path.join(ROOT, 'forms', n + '.json'), encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')) for n in dict.fromkeys(used))
page = '''<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>從有機化學到三羧酸循環</title>
<style>%s</style></head><body>
<nav aria-label="目錄"><p class="doc">從有機化學到三羧酸循環</p><button type="button" id="theme">深色／淺色</button>%s</nav>
<main>%s</main>
%s<script>%s</script>
<script>%s</script>
</body></html>''' % (rd('handout.css'), menu, t, forms, eng, rd('handout.js'))
open(os.path.join(ROOT, '講義.html'), 'w', encoding='utf-8').write(page)
print('講義.html: %d KB, %d models: %s' % (len(page.encode()) // 1024, len(used), ', '.join(used)))

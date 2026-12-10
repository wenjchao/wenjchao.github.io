# Writes 每張圖的清單.md: what v33 changed in each form, found by comparing every form with the one in v32.   usage: python3 src/list_figures.py
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); OLD = os.path.join(ROOT, '..', '草稿_講義v32', 'forms')
if os.path.exists(os.path.join(ROOT, '交件.txt')): raise SystemExit('v33 已經交件，不再改')
def diff(a, b, p=''):
    if isinstance(a, dict) and isinstance(b, dict): return [x for k in list(a) + [k for k in b if k not in a] for x in (diff(a[k], b[k], p + '/' + k) if k in a and k in b else [(p + '/' + k, a.get(k), b.get(k))])]
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b) and any(isinstance(x, dict) for x in a): return [x for i in range(len(a)) for x in diff(a[i], b[i], '%s/%s' % (p, a[i].get('id', i) if isinstance(a[i], dict) else i))]
    return [] if a == b else [(p, a, b)]
rd = lambda d, n: json.load(open(os.path.join(d, n), encoding='utf-8')); js = lambda x: json.dumps(x, ensure_ascii=False)
names = sorted(os.listdir(OLD)); new = os.path.join(ROOT, 'forms'); assert names == sorted(os.listdir(new)), 'the two versions do not hold the same forms'
ch = {n: diff(rd(OLD, n), rd(new, n)) for n in names}; ch = {n: c for n, c in ch.items() if c}
o = ['# 每張圖的清單（v33）', '', '由 `src/list_figures.py` 產生：把 %d 張表單和 v32 逐項比對。改了 %d 張，其餘一字不差，內容見 [v32 的清單](../草稿_講義v32/每張圖的清單.md)。' % (len(names), len(ch)), '']
WHY = {'1_route.json': '3.3 的五站，只動 ① 草醯乙酸：–COO⁻ 從 31° 轉到 80°，視角和「酮基碳」三個字的位置跟著換。', 'nad.json': 'NAD⁺：原子和電子都沒動，只把同一個平面的 π 雲連起來（草醯乙酸的酮＋旁邊的 –COO⁻；NAD 的環＋CONH₂）。'}
HAND = {'1_route.json': ['80° 是手填的位置（照丙酮酸的計算），不是引擎算的。', '視角、「酮基碳」的位置是手調的。'], 'nad.json': ['哪些原子算同一片 π 雲是手填的；引擎只檢查平面差 15° 以內。', '蘋果酸、草醯乙酸、CONH₂ 躺平的角度和 v32 一樣，是手填的。', '沒有加跨過去的共振畫法，所以中間那根鍵還是畫單鍵、電荷數字沒變。']}
for n, c in ch.items():
    o += ['## ' + n[:-5], '', WHY[n], '', '**1. 表單改了什麼**', '', '| 格子 | v32 | v33 |', '| --- | --- | --- |']
    for p, a, b in c:
        if p.endswith('/footer'): a, b = '（小字）', '後面加一句：' + b[len(a):]
        elif p.endswith('/pi'): a, b = ('；'.join('、'.join(x['atoms']) for x in v) for v in (a, b))
        else: a, b = js(a), js(b)
        o.append('| `%s` | %s | %s |' % (p, a, b))
    o += ['', '**2. 表單以外的微調、蓋過引擎的地方**', ''] + ['- ' + x for x in HAND[n]] + ['- 引擎程式沒改。藏哪些圖層、頁面上的微調，和 v32 一樣。', '']
open(os.path.join(ROOT, '每張圖的清單.md'), 'w', encoding='utf-8').write('\n'.join(o)); print({n: [x[0] for x in c] for n, c in ch.items()})

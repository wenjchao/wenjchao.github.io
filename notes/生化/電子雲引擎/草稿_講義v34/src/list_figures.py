# Writes 每張圖的清單.md: what v34 changed in each form, found by comparing every form with the one in v33.   usage: python3 src/list_figures.py
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); OLD = os.path.join(ROOT, '..', '草稿_講義v33', 'forms')
if os.path.exists(os.path.join(ROOT, '交件.txt')): raise SystemExit('v34 已經交件，不再改')
def name(x, i): return (x.get('id') or x.get('label') or i) if isinstance(x, dict) else i
def diff(a, b, p=''):
    if isinstance(a, dict) and isinstance(b, dict) and not ('from' in a and 'from' in b): return [x for k in list(a) + [k for k in b if k not in a] for x in (diff(a[k], b[k], p + '/' + k) if k in a and k in b else [(p + '/' + k, a.get(k), b.get(k))])]
    if isinstance(a, list) and isinstance(b, list) and len(a) == len(b) and any(isinstance(x, dict) for x in a): return [x for i in range(len(a)) for x in diff(a[i], b[i], '%s/%s' % (p, name(a[i], i)))]
    return [] if a == b else [(p, a, b)]
rd = lambda d, n: json.load(open(os.path.join(d, n), encoding='utf-8')); js = lambda x: json.dumps(x, ensure_ascii=False)
names = sorted(os.listdir(OLD)); new = os.path.join(ROOT, 'forms'); assert names == sorted(os.listdir(new)), 'the two versions do not hold the same forms'
ch = {n: diff(rd(OLD, n), rd(new, n)) for n in names}; ch = {n: c for n, c in ch.items() if c}
o = ['# 每張圖的清單（v34）', '', '由 `src/list_figures.py` 產生：把 %d 張表單和 v33 逐項比對。改了 %d 張，其餘一字不差，內容見 [v33 的清單](../草稿_講義v33/每張圖的清單.md)和 [v32 的清單](../草稿_講義v32/每張圖的清單.md)。' % (len(names), len(ch)), '']
WHY = {'0.8.json': '3.1 的 α-酮酸（丙酮酸，自由的分子）：–COO⁻ 從躺平轉到 80°，雲維持分開。兩個標註挪開，免得壓在雲上。', '0.9.json': '3.2 的 α-酮酸（同一個丙酮酸）：「繞單鍵轉」一開始停在 10°（–COO⁻ 差 80°），以前停在躺平的 90°。',
       '3_citrate_synthase.json': '4.3 的 ②（草醯乙酸被酶抓住）：酮和旁邊的 –COO⁻ 從差 30° 轉到 14°，雲連成一片。只動反應前的位置，接好之後和 v33 一樣。', '2.4_tpp.json': '第 4 步的 ②（α-酮戊二酸還沒接上）：酮和旁邊的 –COO⁻ 從差 26° 轉到 0°，雲連成一片。只動反應前的位置，接好之後和 v33 一樣。'}
HAND = {'0.8.json': ['80° 是手填的（照丙酮酸的計算），不是引擎算的。', '兩個標註的位置是手調的。', '原本就手填的 π 雲大小沒有動。'],
        '0.9.json': ['10° 是手填的。', '讀者把滑桿拉到 90°（躺平）時，雲應該連起來，但引擎不能跟著滑桿換，還是畫成分開。小字有寫。', '原本就手填的 π 雲大小沒有動。'],
        '3_citrate_synthase.json': ['14° 是手填的，照晶體 5CTS（15°）。', '哪些原子算同一片雲是手填的；引擎只檢查平面差 15° 以內。', '為了不讓 Arg329 的氫鍵變得太短，–COO⁻ 另外挪了 2～3°。氫鍵（N 到 O）從 2.71 變成 2.63 Å，晶體是 2.81 Å。', '沒有加跨過去的共振畫法，所以中間那根鍵還是單鍵。'],
        '2.4_tpp.json': ['0° 是手填的。這個酵素沒找到還沒接上的晶體，照另一種也用 TPP 的酵素（6N2O，解析度只有 2.8 Å）。', '哪些原子算同一片雲是手填的；引擎只檢查平面差 15° 以內。', '沒有加跨過去的共振畫法，所以中間那根鍵還是單鍵。']}
for n, c in ch.items():
    o += ['## ' + n[:-5], '', WHY[n], '', '**1. 表單改了什麼**', '', '| 格子 | v33 | v34 |', '| --- | --- | --- |']
    for p, a, b in c:
        if p.endswith('/footer'): a, b = '（小字）', '後面加一句：' + b[len(a):].lstrip('。')
        elif p.endswith('/pi'): a, b = ('；'.join('、'.join(x['atoms']) for x in v) for v in (a, b))
        else: a, b = js(a), js(b)
        o.append('| `%s` | %s | %s |' % (p, a, b))
    o += ['', '**2. 表單以外的微調、蓋過引擎的地方**', ''] + ['- ' + x for x in HAND[n]] + ['- 引擎程式沒改。藏哪些圖層、頁面上的微調，和 v32 一樣。', '']
open(os.path.join(ROOT, '每張圖的清單.md'), 'w', encoding='utf-8').write('\n'.join(o)); print({n: [x[0] for x in c] for n, c in ch.items()})

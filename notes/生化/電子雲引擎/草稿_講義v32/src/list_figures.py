# Writes 每張圖的清單.md: for each figure of v32, what changed since v31. It compares every form with the one it came from, so "only words changed" is checked, not claimed.
# usage: python3 src/list_figures.py      (after src/build.py)
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..')
if os.path.exists(os.path.join(ROOT, '交件.txt')): raise SystemExit('v32 已經交件，不再改')
LAY = {'cloud': '電子雲', 'e': '黑點', 'chg': '電荷圈', 'hyb': '混成標籤', 'lp': '孤電子對', 'pi': 'π 雲', 'site': '空位', 'arrow': '彎箭頭', 'pull': '紫色箭頭', 'name': '原子名稱', 'note': '文字標註', 'plane': '平面', 'win': '小視窗'}
page = open(os.path.join(ROOT, '講義.html'), encoding='utf-8').read(); body = page[page.index('<main>'):page.index('</main>')]
def src(n):
    for d in ('草稿_講義v31/forms', '草稿_v0.8.0/examples'):
        p = os.path.join(ROOT, '..', d, n + '.json')
        if os.path.exists(p): return d, json.load(open(p, encoding='utf-8'))
def diff(a, b, p=''):
    if type(a) != type(b): return [p]
    if isinstance(a, dict): return [x for k in sorted(set(a) | set(b)) for x in (diff(a[k], b[k], p + '/' + k) if k in a and k in b else [p + '/' + k])]
    if isinstance(a, list): return [p] if len(a) != len(b) else [x for i in range(len(a)) for x in diff(a[i], b[i], '%s/%d' % (p, i))]
    return [] if a == b else [p]
rows, other, sec = [], {}, ''
for m in re.finditer(r'<h[23] id="[^"]*">(.*?)</h[23]>|<div class="model" data-form="([^"]+)"(?: data-hide="([^"]*)")?', body):
    if m.group(1): sec = re.sub(r'<[^>]+>', '', m.group(1)); continue
    n, hide = m.group(2), (m.group(3) or '').split(); d, old = src(n); new = json.load(open(os.path.join(ROOT, 'forms', n + '.json'), encoding='utf-8'))
    ch = diff(old, new); WD = r'/say(/|$)|^/footer$|^/count$|^/title$|/label$|/stages/\d+/1$|/notes$'; words = [x for x in ch if re.search(WD, x)]; rest = [x for x in ch if x not in words]
    if rest: other[n] = rest
    rows.append('| %s | %s | %s | 說明文字 %d 句%s | %s |' % (sec, n, '／'.join(d.split('/')), len([x for x in words if '/say' in x]), ('、拿掉 π 電子數' if '/count' in ch else '') + ('、換標題或按鈕的字' if any(re.search(r'^/title$|/label$|/stages/', x) for x in ch) else '') + ('、拿掉 %d 個飄在圖上的標註' % sum(len(a.get('notes', [])) - len(b.get('notes', [])) for a, b in zip(old.get('tabs') or [old], new.get('tabs') or [new])) if any(x.endswith('/notes') for x in ch) else ''), '、'.join(LAY[h] for h in hide) or '沒有'))
o = ['# 每張圖的清單（v32）', '', '由 `src/list_figures.py` 產生。它把每張表單和原本的逐項比對。', '', '## 表單填了什麼', '',
     '化學、原子位置、電子走法、共振份量、能量、視角，全部和來源的表單一樣' + ('。' if not other else '，除了：' + '；'.join('%s 的 %s' % (k, '、'.join(v)) for k, v in other.items()) + '。') + '逐項的內容、每張圖手填和覆蓋的地方，見 [v31 的清單](../草稿_講義v31/每張圖的清單.md)。', '',
     '圖的重點靠手填的三處也和 v31 一樣：烯醇負離子 CH₂ 端的雲比較大（0.6、0.7、0.9）、硫酯的空位比較濃（2.1_thioester）、FAD 的 N5 有空位（2.6_fad）。', '',
     '## v32 改了什麼', '', '| 放在哪一節 | 表單 | 來源 | 改了表單的 | 一打開先藏 |', '| --- | --- | --- | --- | --- |'] + rows + ['', '## 講義頁面對模型做的（引擎程式沒改）', '',
     '- 滑桿和說明文字移到一起，黏在畫面底部；分頁按鈕黏在畫面頂端。', '- 「顯示」那排按鈕、小字說明（根據），收進「更多選項和根據」。', '- 「看它由哪些共振畫法組成」的按鈕，除了 0.5，平常收起來，打開「更多選項」才出現。', '- 藏起來的圖層，打開「更多選項」按一下就回來。', '- 模型底下的圖例拿掉了：它會列出藏起來的圖層，初學者會去找。顏色的意思寫在開場的表裡。', '', '## 沒有動的', '', '- 引擎規定要有的小視窗（平面結構式、自由能、還原電位）全部留著。', '- 原子名稱、文字標註、肽鏈等牌子，預設都是打開的。', '']
open(os.path.join(ROOT, '每張圖的清單.md'), 'w', encoding='utf-8').write('\n'.join(o)); print(len(rows), 'figures; changes other than words:', other)

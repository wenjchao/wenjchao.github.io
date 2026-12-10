#!/usr/bin/env python3
"""
照 角色.md 的「計分」算分數，主持人（Claude 或 Codex）都用這一支，不要各算各的。

    python3 計分.py              # 每一版評分守則像不像趙文傑：CCC 和 95% 區間（測試組、校準組、全部）
    python3 計分.py --作品        # 每一份作品：趙文傑的分數、各版 Reviewer 換算成 0–10 的分數
    python3 計分.py --螢光筆      # Reviewer 畫的螢光筆和趙文傑畫的像不像（只看趙文傑勾了「畫完了」的作品）
    python3 計分.py --指引 x Jx005 codex   # 寫作指引的排名：Codex 寫的作品，用「Codex 的 Reviewer＋Jx005」當裁判

一份作品的 Reviewer 分數換算成 0–10：得分 ÷ 滿分 × 10（不合格算 0；跳過的條目不算進滿分）。
趙文傑勾「不能接受」的作品算 0 分。
"""
import argparse, collections, json, math, pathlib, re, statistics as st
from decimal import Decimal

ROOT = pathlib.Path(__file__).resolve().parent


def review_fields(text):
    """只擷取明確標示的評分欄；清單、引文、說明仍留在原文。"""
    fields = {}
    for line in text.splitlines():
        # 分數寫在最前面；「算分過程」「螢光筆」之後的行可能也用 R01 開頭，不是分數。
        if re.match(r'\s*(算分過程|螢光筆)\s*[：:]', line):
            break
        match = re.fullmatch(r'\s*([FR]\d+)[：:]\s*(.*?)\s*', line)
        if match:
            key, value = match.groups()
            # 「R09：可定位分組的答案……」是規則說明，不是第二個分數。
            if not re.match(r'\d|跳過|不合格', value):
                continue
            if key in fields:
                raise ValueError('duplicate criterion ' + key)
            fields[key] = value
    return fields


def review_number(value):
    """分數可接括號內的說明；不把比例、算式或多個數字猜成分數。"""
    match = re.fullmatch(r'(\d+(?:\.\d+)?)(?:\s*[（(].*[）)])?\s*', value)
    if not match:
        raise ValueError('ambiguous or nonnumeric score: ' + value)
    number = Decimal(match.group(1))
    return int(number) if number == number.to_integral_value() else float(number)


def review_totals(scores, maxima, skipped=(), disqualified=False):
    """加總一份 Reviewer 回覆；跳過項不計滿分，不合格作品總分為 0。"""
    skipped = set(skipped)
    if not skipped <= set(maxima) or set(scores) != set(maxima) - skipped:
        raise ValueError('評分條目與滿分、跳過條目不一致')
    for key, value in scores.items():
        if type(value) not in (int, float, Decimal) or not math.isfinite(value) or not 0 <= value <= maxima[key]:
            raise ValueError(f'{key} 的分數超出範圍：{value}')
    maximum = sum(value for key, value in maxima.items() if key not in skipped)
    if maximum <= 0:
        raise ValueError('滿分必須大於 0')
    total = sum((Decimal(str(value)) for value in scores.values()), Decimal(0))
    total = int(total) if total == total.to_integral_value() else float(total)
    return (0 if disqualified else total), maximum


def front(text):
    if not text.startswith('---\n'):
        return {}, text
    head, body = text[4:].split('\n---\n', 1)
    info = {}
    for line in head.splitlines():
        k, _, v = line.partition(': ')
        info[k.strip()] = v.strip()
    return info, body


def load():
    mine = {}
    for line in (ROOT / '我的評分/我的分數.md').read_text(encoding='utf-8').splitlines():
        c = [x.strip() for x in line.split('|')]
        if len(c) > 5 and re.match(r'^(T\d+-\d+|N\d+)$', c[1]):
            mine[c[1]] = 0 if c[3] == '是' else (int(c[2]) if c[2] else None)
    code_of = {v: k for k, v in json.load(open(ROOT / '紀錄/盲評對照.json', encoding='utf-8')).items()}
    works = {}
    for p in (ROOT / '紀錄/作品').rglob('*.md'):
        info, _ = front(p.read_text(encoding='utf-8'))
        if info:
            wid = p.relative_to(ROOT / '紀錄/作品').with_suffix('').as_posix()
            works[wid] = {'task': p.parent.name, 'guide': info.get('寫作指引'), 'writer': (info.get('模型') or '').lower()}
    reviews = collections.defaultdict(dict)          # (守則, reviewer 模型) → 作品 → 0–10
    for p in (ROOT / '紀錄/評分').rglob('*.md'):
        info, _ = front(p.read_text(encoding='utf-8'))
        if not info:
            continue
        score = 0.0 if info.get('不合格') == '是' else float(info['總分']) / float(info['滿分']) * 10
        reviews[(info['評分守則'], info['模型'].lower())][info['作品']] = score
    groups = assign_groups(works)
    for wid, w in works.items():
        w['group'] = groups[wid]
    return mine, code_of, works, reviews


def pen_names():
    """螢光筆的類別：{編號: (短名, 敘述)}，照 螢光筆.md 的順序。"""
    out = {}
    for line in (ROOT / '螢光筆.md').read_text(encoding='utf-8').splitlines():
        m = re.match(r'^-\s+\*\*(\d+)\s+(.+?)\*\*：(.*)$', line.strip())
        if m:
            out[int(m.group(1))] = (m.group(2), m.group(3).strip())
    return out


def my_marks():
    """趙文傑畫的螢光筆：{代號: {'u': {句子編號: {類別…}}, 'notes': [(類別, 評語)], 'done': 畫完了沒}}"""
    out = {}
    path = ROOT / '我的評分/我的標記.md'
    if not path.exists():
        return out
    for line in path.read_text(encoding='utf-8').splitlines():
        c = [x.strip() for x in line.split('|')]
        if len(c) < 6 or not re.match(r'^(T\d+-\d+|N\d+)$', c[1]):
            continue
        w = out.setdefault(c[1], {'u': {}, 'notes': [], 'done': False})
        if c[2] == '畫完':
            w['done'] = True
        elif c[2] == '評語':
            w['notes'].append((int(c[3]), c[4]))
        elif c[2].isdigit():
            w['u'][int(c[2])] = {int(x) for x in re.split(r'[、,，\s]+', c[3]) if x.isdigit()}
    return out


def review_marks(body):
    """從 Reviewer 的回覆裡讀出螢光筆。沒有「螢光筆：」那一段就回傳 None（那一次評分沒有畫）。"""
    start = re.search(r'(?m)^\s*螢光筆：', body)        # 要在一行的開頭；「算分過程」裡提到螢光筆不算
    if not start:
        return None
    part = body[start.end():]
    u, notes = {}, []
    for line in part.splitlines():
        line = line.strip()
        m = re.match(r'^句\s*(\d+)\s*[：:]\s*(.+)$', line)
        if m:
            cats = {int(x) for x in re.split(r'[、,，\s]+', m.group(2)) if x.isdigit()}
            if cats:
                u[int(m.group(1))] = cats
            continue
        m = re.match(r'^評語\s*[：:]\s*(\d+)\s*[｜|]\s*(.+)$', line)
        if m:
            notes.append((int(m.group(1)), m.group(2).strip()))
    return {'u': u, 'notes': notes}


def all_review_marks():
    """{(守則, reviewer 模型): {作品: {'u':…, 'notes':…}}}，只收有畫螢光筆的評分。"""
    out = collections.defaultdict(dict)
    for p in (ROOT / '紀錄/評分').rglob('*.md'):
        info, body = front(p.read_text(encoding='utf-8'))
        if not info:
            continue
        mk = review_marks(body)
        if mk is not None:
            out[(info['評分守則'], info['模型'].lower())][info['作品']] = mk
    return out


def compare_marks():
    """趙文傑勾了「畫完了」的作品上，Reviewer 畫的螢光筆和趙文傑畫的像不像。一句一類算一格。"""
    mine, code_of, works, _ = load()
    marks, names = my_marks(), pen_names()
    done = {wid: marks[c] for wid, c in code_of.items() if c in marks and marks[c]['done'] and wid in works}
    print(f'趙文傑勾了「畫完了」的作品：{len(done)} 份（測試組 {sum(1 for w in done if works[w]["group"] == "測試組")} 份）')
    rv = all_review_marks()
    if not rv:
        print('還沒有任何一次評分畫了螢光筆。')
        return
    for key in sorted(rv):
        for scope in ('測試組', '校準組'):
            ws = [w for w in done if w in rv[key] and works[w]['group'] == scope]
            if not ws:
                continue
            print(f'\n{key[0]}（{key[1]}）｜{scope} {len(ws)} 份')
            print('類別 | 趙文傑畫了 | Reviewer 畫了 | 兩邊都畫 | 趙文傑畫的它抓到幾成 | 它畫的有幾成趙文傑也畫')
            tot = [0, 0, 0]
            for cid, (name, _) in names.items():
                a = {(w, u) for w in ws for u, cs in done[w]['u'].items() if cid in cs}
                b = {(w, u) for w in ws for u, cs in rv[key][w]['u'].items() if cid in cs}
                both = len(a & b)
                tot = [tot[0] + len(a), tot[1] + len(b), tot[2] + both]
                pct = lambda x, y: f'{x / y * 100:.0f}%' if y else '—'
                print(f'{cid} {name} | {len(a)} | {len(b)} | {both} | {pct(both, len(a))} | {pct(both, len(b))}')
            pct = lambda x, y: f'{x / y * 100:.0f}%' if y else '—'
            print(f'合計 | {tot[0]} | {tot[1]} | {tot[2]} | {pct(tot[2], tot[0])} | {pct(tot[2], tot[1])}')


def spearman(a, b):
    def rank(xs):
        order = sorted(range(len(xs)), key=lambda i: xs[i])
        r = [0.0] * len(xs)
        i = 0
        while i < len(order):
            j = i
            while j + 1 < len(order) and xs[order[j + 1]] == xs[order[i]]:
                j += 1
            for k in range(i, j + 1):
                r[order[k]] = (i + j) / 2
            i = j + 1
        return r
    ra, rb = rank(a), rank(b)
    ma, mb = st.mean(ra), st.mean(rb)
    den = math.sqrt(sum((x - ma) ** 2 for x in ra) * sum((y - mb) ** 2 for y in rb))
    return sum((x - ma) * (y - mb) for x, y in zip(ra, rb)) / den if den else float('nan')


def ccc(a, b):
    """Lin 的一致性相關：Reviewer 的分數畫在趙文傑的分數上，離對角線多遠。1 是完全一樣。"""
    ma, mb = st.mean(a), st.mean(b)
    va, vb = st.pvariance(a), st.pvariance(b)
    cov = sum((x - ma) * (y - mb) for x, y in zip(a, b)) / len(a)
    den = va + vb + (ma - mb) ** 2
    return 2 * cov / den if den else float('nan')


def bootstrap_ccc(pairs, n=1000, seed=0):
    """重抽作品 n 次，回傳 CCC 的 95% 區間。"""
    import random
    rnd = random.Random(seed)
    vals = []
    for _ in range(n):
        s = [pairs[rnd.randrange(len(pairs))] for _ in pairs]
        vals.append(ccc([x for x, _ in s], [y for _, y in s]))
    vals.sort()
    return vals[int(0.025 * n)], vals[int(0.975 * n) - 1]


def assign_groups(works):
    """每一題的作品分成校準組（2/3）和測試組（1/3）。分過的不改；新作品隨機補進人數少的那一組。"""
    import random
    path = ROOT / '紀錄/分組.json'
    groups = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {}
    rnd = random.Random(20261002)
    by_task = collections.defaultdict(list)
    for wid, w in works.items():
        by_task[w['task']].append(wid)
    changed = False
    for task, wids in sorted(by_task.items()):
        fresh = sorted(w for w in wids if w not in groups)
        rnd.shuffle(fresh)
        for wid in fresh:
            done = [groups[w] for w in wids if w in groups]
            n_test = done.count('測試組')
            groups[wid] = '測試組' if n_test < round((len(done) + 1) / 3) else '校準組'
            changed = True
    if changed:
        path.write_text(json.dumps(dict(sorted(groups.items())), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return groups


def parity(task):
    return None if not task.startswith('T') else ('雙數題' if int(task[1:]) % 2 == 0 else '單數題')


def compare(mine, code_of, works, reviews):
    print('每一版評分守則像不像趙文傑（Reviewer 分數換算成 0–10）。採用只看測試組的 CCC；區間重疊＝分不出高低')
    print('守則 | Reviewer | 範圍 | 份數 | CCC | 95% 區間 | 趙文傑平均 | Reviewer 平均 | 平均差距 | 排名相關')
    for key in sorted(reviews):
        for scope in ('測試組', '校準組', '全部'):
            pairs = []
            for wid, s in reviews[key].items():
                code = code_of.get(wid)
                if code is None or mine.get(code) is None or wid not in works:
                    continue
                if scope != '全部' and works[wid]['group'] != scope:
                    continue
                pairs.append((mine[code], s))
            if len(pairs) < 3:
                continue
            a, b = [x for x, _ in pairs], [y for _, y in pairs]
            lo, hi = bootstrap_ccc(pairs)
            print(f'{key[0]} | {key[1]} | {scope} | {len(pairs)} | {ccc(a, b):.2f} | {lo:.2f}–{hi:.2f} | '
                  f'{st.mean(a):.2f} | {st.mean(b):.2f} | {st.mean(abs(x - y) for x, y in pairs):.2f} | {spearman(a, b):.2f}')


def per_work(mine, code_of, works, reviews):
    keys = sorted(reviews)
    print('作品 | 代號 | 組 | 趙文傑 | ' + ' | '.join(f'{j}/{r}' for j, r in keys))
    for wid in sorted(works, key=lambda w: (works[w]['task'], w)):
        code = code_of.get(wid)
        if code is None or mine.get(code) is None:
            continue
        cells = [f'{reviews[k][wid]:.1f}' if wid in reviews[k] else '' for k in keys]
        print(f'{wid} | {code} | {works[wid]["group"]} | {mine[code]} | ' + ' | '.join(cells))


def guides(works, reviews, writer, judge, reviewer):
    key = (judge, reviewer)
    by = collections.defaultdict(list)
    for wid, s in reviews[key].items():
        w = works.get(wid)
        if w and w['writer'] == writer and w['guide'] and parity(w['task']):
            by[w['guide']].append(s)
    print(f'{writer} 寫的作品，裁判＝{reviewer} 的 Reviewer＋{judge}（換算成 0–10 的平均）')
    for g, xs in sorted(by.items(), key=lambda kv: -st.mean(kv[1])):
        print(f'  {g}: {st.mean(xs):.2f}（{len(xs)} 份）')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--作品', action='store_true')
    ap.add_argument('--螢光筆', action='store_true')
    ap.add_argument('--指引', nargs=3, metavar=('寫的模型', '守則', 'Reviewer模型'))
    a = ap.parse_args()
    if a.螢光筆:
        compare_marks()
        raise SystemExit
    data = load()
    if a.作品:
        per_work(*data)
    elif a.指引:
        writer = {'d': 'claude', 'x': 'codex'}.get(a.指引[0], a.指引[0])
        guides(data[2], data[3], writer, a.指引[1], {'d': 'claude', 'x': 'codex'}.get(a.指引[2], a.指引[2]))
    else:
        compare(*data)

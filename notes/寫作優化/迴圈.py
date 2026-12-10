#!/usr/bin/env python3
"""
Calibrator → Reviewer → Calibrator 自動迴圈用的四個動作。主持人（Claude 或 Codex）照 提示/自動迴圈.md 的順序叫。

    python3 迴圈.py 成績                    # 每一版守則在測試組的 CCC（都只用評分清單裡的測試組，同一批作品）；最後列出成績最好的兩版
    python3 迴圈.py 打包 5 [候選數] [這一輪的重點]   # 做出第 5 輪給 Calibrator 的信和校準組作品檔（候選數預設 2）
    python3 迴圈.py 存版本 5 x "gpt-6-astra"  # 檢查第 5 輪的兩個候選版本，通過就存成新版本（x＝Codex 做的，d＝Claude 做的）
    python3 迴圈.py 抽樣                    # 印出每一輪 Reviewer 都要評的那 100 份（清單固定，在 紀錄/評分清單.json）
    python3 迴圈.py 分析                    # 在那 100 份上，把每一版守則放在一起比
    python3 迴圈.py 評審信 T08/Wd005-codex-1 Jx024 [輸出檔]   # 做出給 Reviewer 的信（打分＋畫螢光筆）

每一輪的東西都在 紀錄/執行/校準迴圈/第N輪/。
"""
import collections, importlib.util, json, pathlib, random, re, statistics as st, sys
from datetime import datetime

ROOT = pathlib.Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('計分', ROOT / '計分.py')
J = importlib.util.module_from_spec(spec)
spec.loader.exec_module(J)

MIN_TEST = 30            # 測試組評不到這麼多份的版本，成績不可靠，不拿來排名
N_REVIEW = 100           # 每一輪、每一份新守則要評幾份作品
RNG = re.compile(r'（0[–-](\d+) 分）')
strip = lambda l: re.sub(r'^- \*\*[^*]+\*\*(（[^）]*）)?：', '', l.strip())


def run_dir(n):
    d = ROOT / f'紀錄/執行/校準迴圈/第{n}輪'
    d.mkdir(parents=True, exist_ok=True)
    return d


def write_packet(path, text):
    """失敗後可接續打包；已存在的紀錄只能核對，不能覆寫。"""
    if path.exists():
        if path.read_bytes() != text.encode('utf-8'):
            raise ValueError(f'既有資料包內容不同，不能覆寫：{path}')
        return
    with path.open('x', encoding='utf-8') as f:
        f.write(text)


def versions():
    last = {}
    for line in open(ROOT / '紀錄/版本.jsonl', encoding='utf-8'):
        r = json.loads(line)
        last[r['id']] = r
    return {k: v for k, v in last.items() if v['book'] == 'rubric' and 'merged_into' not in v}


def scored(mine, code_of, works, group=None):
    return sorted(w for w in works if code_of.get(w) and mine.get(code_of[w]) is not None
                  and works[w]['task'] != '現行' and (group is None or works[w]['group'] == group))


def list_test():
    """評分清單裡測試組的作品：每一版守則都用這同一批比，才公平。還沒有清單就回傳 None（用全部測試組）。"""
    path = ROOT / '紀錄/評分清單.json'
    if not path.exists():
        return None
    return {x['作品'] for x in json.loads(path.read_text(encoding='utf-8')) if x['組'] == '測試組'}


def table(reviewer='codex'):
    """每一版守則在測試組的成績，CCC 高的在前。只算評分清單裡的測試組作品，每一版都是同一批。"""
    mine, code_of, works, reviews = J.load()
    vers = versions()
    only = list_test()
    rows = []
    for (v, rv), ws in reviews.items():
        if rv != reviewer or v not in vers:
            continue
        pairs = [(mine[code_of[w]], s) for w, s in ws.items()
                 if w in works and works[w]['group'] == '測試組' and (only is None or w in only)
                 and code_of.get(w) and mine.get(code_of[w]) is not None]
        if len(pairs) < 3:
            continue
        a, b = [x for x, _ in pairs], [y for _, y in pairs]
        lo, hi = J.bootstrap_ccc(pairs)
        rows.append({'v': v, 'n': len(pairs), 'ccc': J.ccc(a, b), 'lo': lo, 'hi': hi, 'me': st.mean(a), 'rv': st.mean(b),
                     'gap': st.mean(abs(x - y) for x, y in pairs), 'from': vers[v].get('from') or '—', 'why': vers[v].get('why', '')})
    rows.sort(key=lambda r: (r['n'] >= MIN_TEST, r['ccc']), reverse=True)
    return rows


def table_md(rows):
    out = ['| 版本 | 測試組份數 | CCC | 95% 區間 | 趙文傑的平均 | Reviewer 平均 | 平均差距 | 從哪一版改來 | 修改理由 |', '|---|---|---|---|---|---|---|---|---|']
    for r in rows:
        note = '' if r['n'] >= MIN_TEST else '（份數太少，僅供參考）'
        out.append(f"| {r['v']} | {r['n']}{note} | {r['ccc']:.2f} | {r['lo']:.2f}–{r['hi']:.2f} | {r['me']:.2f} | {r['rv']:.2f} | {r['gap']:.2f} | {r['from']} | {r['why']} |")
    return '\n'.join(out)


def best_two(rows):
    return [r['v'] for r in rows if r['n'] >= MIN_TEST][:2]


def rule_table(reviewer, order, mine, code_of, works):
    """校準組上，每一版每一條規則的效益：和趙文傑分數的相關、拿掉這一條之後 CCC 變多少。"""
    import math
    vers = versions()
    hub = (ROOT / '評分守則.md').read_text(encoding='utf-8')
    per_work = collections.defaultdict(dict)        # 版本 → 作品 → {條目: 分數}
    for p in (ROOT / '紀錄/評分').rglob('*.md'):
        info, body = J.front(p.read_text(encoding='utf-8'))
        if not info or info['模型'].lower() != reviewer or info['評分守則'] not in vers:
            continue
        w = info['作品']
        c = code_of.get(w)
        if c is None or mine.get(c) is None or w not in works or works[w]['group'] != '校準組':
            continue
        values = {}
        for rid, value in J.review_fields(body).items():
            try:
                values[rid] = J.review_number(value)
            except ValueError:
                # 跳過、不合格等非數值欄不參與逐條規則的相關分析。
                pass
        per_work[info['評分守則']][w] = values

    def corr(a, b):
        ma, mb = st.mean(a), st.mean(b)
        den = math.sqrt(sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b))
        return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / den if den else None

    out = []
    for v in order:
        data = per_work.get(v)
        if not data or len(data) < 10:
            continue
        meta = {}
        for rid, mx, body in re.findall(r'(?m)^- \*\*(R\d+)\*\*（0[–-](\d+) 分）：([^\n]+)', vers[v]['text']):
            meta[rid] = (int(mx), body.split('：', 1)[0].strip())
        for rid, mx in re.findall(r'(?m)^- \*\*(F\d+)\*\*：（0[–-](\d+) 分）', hub):
            meta[rid] = (int(mx), '固定規則')
        ws = [w for w, sc in data.items() if all(r in sc for r in meta)]     # 每一條都有分數的作品
        if len(ws) < 10:
            continue
        me = [mine[code_of[w]] for w in ws]
        full_max = sum(mx for mx, _ in meta.values())
        base = J.ccc(me, [sum(data[w][r] for r in meta) / full_max * 10 for w in ws])
        out.append(f'\n**{v}**（校準組 {len(ws)} 份，全部規則一起算的 CCC {base:.2f}）\n\n| 規則 | 配分 | 平均給到幾成 | 和趙文傑分數的相關 | 拿掉這一條，CCC 變多少 |\n|---|---|---|---|---|')
        for rid in sorted(meta, key=lambda r: (r[0] != 'F', r)):
            mx, lab = meta[rid]
            vals = [data[w][rid] for w in ws]
            r = corr(me, vals) if len(set(vals)) > 1 else None
            rest = [r2 for r2 in meta if r2 != rid]
            rest_max = sum(meta[r2][0] for r2 in rest)
            without = J.ccc(me, [sum(data[w][r2] for r2 in rest) / rest_max * 10 for w in ws]) if rest_max > 0 else None
            change = f'{without - base:+.2f}' if without is not None else '—（無其餘配分）'
            mean_share = f'{st.mean(vals) / mx * 100:.0f}%' if mx > 0 else '—（配分為零）'
            out.append(f'| {rid} {lab} | 0–{mx} | {mean_share} | {"—（每份都一樣）" if r is None else f"{r:.2f}"} | {change} |')
    return '\n'.join(out)


def task_table(reviewer, top, mine, code_of, works, reviews):
    """校準組上，每一題趙文傑的平均和成績最好的幾版的平均。"""
    cal = scored(mine, code_of, works, '校準組')
    out = ['| 題 | 趙文傑 | ' + ' | '.join(top) + ' |', '|---|---|' + '---|' * len(top)]
    for t in sorted({works[w]['task'] for w in cal}):
        ws = [w for w in cal if works[w]['task'] == t]
        cells = []
        for v in top:
            xs = [reviews[(v, reviewer)][w] for w in ws if w in reviews.get((v, reviewer), {})]
            cells.append(f'{st.mean(xs):.1f}（{len(xs)} 份）' if xs else '—')
        out.append(f'| {t} | {st.mean(mine[code_of[w]] for w in ws):.1f}（{len(ws)} 份） | ' + ' | '.join(cells) + ' |')
    return '\n'.join(out)


def cmd_scores():
    rows = table()
    only = list_test()
    print('每一版都只用評分清單裡測試組的 %d 份算（同一批作品）。\n' % len(only) if only is not None else '還沒有評分清單，用全部測試組算。\n')
    print(table_md(rows))
    print('\n成績最好的兩版（測試組至少 %d 份才算）：%s' % (MIN_TEST, '、'.join(best_two(rows)) or '還沒有'))


def front(text):
    return J.front(text)


def cmd_pack(n, reviewer='codex', n_cand=2, focus=''):
    mine, code_of, works, reviews = J.load()
    d = run_dir(n)
    (d / '校準組').mkdir(exist_ok=True)
    (d / '交件').mkdir(exist_ok=True)
    rows = table(reviewer)
    top = best_two(rows) or [r['v'] for r in rows[:2]]
    vers_order = [r['v'] for r in rows]
    my, names, rv_marks = J.my_marks(), J.pen_names(), J.all_review_marks()
    top_pens = [v for v in vers_order if rv_marks.get((v, reviewer))][:2]     # 畫過螢光筆、成績最好的兩版
    raw = collections.defaultdict(dict)
    for p in (ROOT / '紀錄/評分').rglob('*.md'):
        info, body = front(p.read_text(encoding='utf-8'))
        if info and info['模型'].lower() == reviewer:
            raw[info['評分守則']][info['作品']] = body.strip()
    reasons = {}
    for line in (ROOT / '我的評分/我的分數.md').read_text(encoding='utf-8').splitlines():
        c = [x.strip() for x in line.split('|')]
        if len(c) > 5 and re.match(r'^T\d+-\d+$', c[1]):
            reasons[c[1]] = c[4]
    titles = {p.stem: p.read_text(encoding='utf-8').splitlines()[0].split('：', 1)[1] for p in (ROOT / '考題').rglob('T*.md')}
    cal = scored(mine, code_of, works, '校準組')
    files = []
    for task in sorted({works[w]['task'] for w in cal}):
        ws = [w for w in cal if works[w]['task'] == task]
        out = [f'# {task}：{titles.get(task, "")}（校準組 {len(ws)} 份）\n']
        for w in ws:
            c = code_of[w]
            _, body = front((ROOT / '紀錄/作品' / (w + '.md')).read_text(encoding='utf-8'))
            note, utext = numbered(body.strip())
            line = ' | '.join(f'{v} {reviews[(v, reviewer)][w]:.1f}' for v in vers_order if w in reviews.get((v, reviewer), {}))
            out.append(f'## {c}\n\n**趙文傑：{mine[c]} 分**（滿分 10）' + (f'；理由：{reasons[c]}' if reasons.get(c) else '；沒寫理由')
                       + f'\n\nReviewer 用各版守則換算成 0–10 的分數：{line or "（還沒評）"}\n\n### 筆記（每一句前面是編號）\n{note}\n')
            mk = my.get(c)
            if mk:
                rows_ = [f'- 句{u}「{utext.get(u, "")}」：' + '、'.join(f'{k} {names[k][0]}' for k in sorted(cs) if k in names) for u, cs in sorted(mk['u'].items())]
                rows_ += [f'- 評語（{k} {names[k][0]}）：{t}' for k, t in mk['notes'] if k in names]
                out.append('### 趙文傑畫的螢光筆' + ('（這一份畫完了：沒畫到的句子就是沒問題）' if mk['done'] else '（還沒畫完：沒畫到的句子不代表沒問題）') + '\n' + ('\n'.join(rows_) or '（一句都沒畫）') + '\n')
            for v in top_pens:
                rm = rv_marks.get((v, reviewer), {}).get(w)
                if rm:
                    rr = [f'- 句{u}「{utext.get(u, "")}」：' + '、'.join(f'{k} {names[k][0]}' for k in sorted(cs) if k in names) for u, cs in sorted(rm['u'].items())]
                    rr += [f'- 評語（{k} {names[k][0]}）：{t}' for k, t in rm['notes'] if k in names]
                    out.append(f'### Reviewer 用 {v} 畫的螢光筆\n' + ('\n'.join(rr) or '（一句都沒畫）') + '\n')
            for v in top:
                if w in raw.get(v, {}):
                    out.append(f'### Reviewer 用 {v} 的原始評分\n```\n{raw[v][w]}\n```\n')
        f = d / '校準組' / f'{task}.md'
        write_packet(f, '\n'.join(out))
        files.append(f'- `{f}`')
    tpl = (ROOT / '提示/Calibrator.md').read_text(encoding='utf-8')
    tpl = tpl[tpl.index('---\n') + 4:]
    me = (ROOT / '我的評分.md').read_text(encoding='utf-8')
    me = '\n> '.join(re.findall(r'(?m)^> (.*)$', me[me.index('### 我的標準'):me.index('### 分數存在哪')]))
    allscores = [mine[code_of[w]] for w in scored(mine, code_of, works)]
    dist = collections.Counter(allscores)
    hub = (ROOT / '評分守則.md').read_text(encoding='utf-8')
    i = hub.index('### 固定規則')
    fill = {
        '｛REVIEWER｝': {'codex': 'Codex', 'claude': 'Claude'}[reviewer],
        '｛我的標準｝': me,
        '｛分數分布｝': f'{len(allscores)} 份，' + '、'.join(f'{k} 分 {dist[k]} 份' for k in sorted(dist)) + f'；平均 {st.mean(allscores):.1f}',
        '｛成績表｝': table_md(rows) + f'\n\n成績最好的兩版：{"、".join(top)}。',
        '｛規則成績｝': rule_table(reviewer, vers_order, mine, code_of, works),
        '｛每題平均｝': task_table(reviewer, [r['v'] for r in rows if r['n'] >= MIN_TEST][:3] or top, mine, code_of, works, reviews),
        '｛守則資料夾｝': str(ROOT / '評分守則'),
        '｛參考資料夾｝': str(ROOT / '參考'),
        '｛作品檔清單｝': '\n'.join(files),
        '｛固定規則｝': hub[i:hub.index('\n### ', i + 5)].strip(),
        '｛輸出路徑｝': str(d / '交件'),
        '｛螢光筆類別｝': '\n'.join(f'- **{cid} {n}**：{desc}' for cid, (n, desc) in names.items()),
        '｛螢光筆現況｝': pen_status(my, code_of, works, rv_marks, top_pens),
        '｛這一輪｝': f'### 這一輪的重點\n\n{focus.strip()}\n' if focus.strip() else '',
        '｛候選數｝': str(n_cand),
        '｛候選方向｝': '兩版要試不同的方向，不要只差幾個字。' if n_cand == 2 else '',
        '｛候選檔名｝': '、'.join(f'`候選{i + 1}.md`' for i in range(n_cand)),
        '｛候選結語｝': '兩個候選版本各針對什麼' if n_cand == 2 else '候選版本針對什麼',
    }
    for k, v in fill.items():
        assert k in tpl, k
        tpl = tpl.replace(k, v)
    assert not re.findall(r'｛[^｝]*｝', tpl)
    write_packet(d / 'Calibrator.md', tpl)
    print(f'給 Calibrator 的信：{d / "Calibrator.md"}')
    print(f'校準組作品 {len(cal)} 份；成績最好的兩版：{"、".join(top)}；畫過螢光筆、成績最好的：{"、".join(top_pens) or "無"}；{n_cand} 個候選版本要存到 {d / "交件"}/')


def pen_status(my, code_of, works, rv_marks, top_pens):
    """趙文傑畫了幾份、各版 Reviewer 畫得像不像（計分.py --螢光筆 的輸出）。"""
    import contextlib, io
    inv = {c: w for w, c in code_of.items()}
    done = [c for c, x in my.items() if x['done']]
    n_cal = sum(1 for c in done if works.get(inv.get(c), {}).get('group') == '校準組')
    out = (f'趙文傑到目前畫了 {len(my)} 份作品，其中 {len(done)} 份勾了「畫完了」；畫完的裡面 {n_cal} 份是校準組，'
           '只有這些在校準組作品檔裡看得到，測試組的不給。')
    if not rv_marks:
        return out + '還沒有任何一版守則的 Reviewer 畫過螢光筆，這一輪是第一次寫指示。'
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        J.compare_marks()
    return (out + f'\n\n畫過螢光筆的版本裡成績最好的是 {"、".join(top_pens)}，校準組作品檔裡有這幾版畫的標記。'
            '各版 Reviewer 畫的和趙文傑畫的像不像（只算勾了「畫完了」的作品；「兩邊都畫」＝同一句同一類）：\n\n```\n' + buf.getvalue().strip() + '\n```')


def sections(text):
    """把候選版本切成三節：規則、範例、螢光筆（最後一節可以沒有）。"""
    r0 = text.index('### 規則')
    e0 = text.index('### 範例')
    p0 = text.find('### 螢光筆')
    return text[r0:e0], text[e0:p0 if p0 >= 0 else len(text)], (text[p0:] if p0 >= 0 else '')


def check(text):
    """回傳這個候選版本哪裡不合規定；空的就是通過。"""
    bad = []
    if '### 規則' not in text or '### 範例' not in text:
        return ['缺「### 規則」或「### 範例」']
    if not re.search(r'(?m)^從哪一版改來：\s*\S+', text) or not re.search(r'(?m)^修改理由：\s*\S+', text):
        bad.append('缺「從哪一版改來」或「修改理由」')
    r, e, pens = sections(text)
    rules = [l for l in r.splitlines() if l.strip().startswith('- **')]
    exs = [l for l in e.splitlines() if l.strip().startswith('- **')]
    marks = [l for l in pens.splitlines() if l.strip().startswith('- **')]
    if re.search(r'\*\*F\d+\*\*', text):
        bad.append('不能包含固定規則')
    if len(rules) > 10:
        bad.append(f'規則 {len(rules)} 條，超過 10 條')
    if len(exs) > 5:
        bad.append(f'範例 {len(exs)} 個，超過 5 個')
    if not any(RNG.search(l) for l in rules):
        bad.append('沒有任何一條規則寫了分數範圍（要給分的規則要寫，例：（0–4 分））')
    for l in rules:
        if len(strip(l)) > 100:
            bad.append(f'這一條 {len(strip(l))} 字，超過 100 字：{l.strip()[:30]}…')
    for l in exs:
        if len(strip(l)) > 350:
            bad.append(f'這個範例 {len(strip(l))} 字，超過 350 字：{l.strip()[:30]}…')
    names = J.pen_names()
    seen = set()
    for l in marks:
        m = re.match(r'^- \*\*筆(\d+)\*\*：(.*)$', l.strip())
        if not m:
            bad.append(f'螢光筆的指示要寫成「- **筆3**：…」：{l.strip()[:30]}…')
            continue
        cid = int(m.group(1))
        if cid not in names:
            bad.append(f'螢光筆.md 裡沒有第 {cid} 類')
        if cid in seen:
            bad.append(f'第 {cid} 類的指示寫了兩次')
        seen.add(cid)
        if len(m.group(2).strip()) > 200:
            bad.append(f'筆{cid} 的指示 {len(m.group(2).strip())} 字，超過 200 字')
    stray = [l for l in (r + e + pens).splitlines() if l.strip() and not l.startswith(('- **', '###'))]
    if stray:
        bad.append(f'有 {len(stray)} 行不是「一個條目一行」：{stray[0][:30]}…')
    return bad


def cmd_save(n, maker, model):
    d = run_dir(n)
    files = sorted((d / '交件').glob('候選*.md'))
    if len(files) not in (1, 2):         # 平常是 2 個；打包時指定 1 個，或有一版改了一次還是不合格、被丟掉時剩 1 個
        sys.exit(f'{d / "交件"}/ 裡要有 1 或 2 個候選檔，現在有 {len(files)} 個')
    problems = {f.name: check(f.read_text(encoding='utf-8')) for f in files}
    if any(problems.values()):
        for name, bad in problems.items():
            for b in bad:
                print(f'{name}：{b}')
        sys.exit('沒通過。把上面的原因交回同一個 Calibrator 改一次；再錯就丟掉那一版。')
    vers = versions()
    used_r, used_e, label_no = set(), set(), {}
    for v in vers.values():
        for num, lab in re.findall(r'(?m)^- \*\*R(\d+)\*\*（[^）\n]*）：([^：\n]+)：', v['text']):
            used_r.add(int(num))
            label_no.setdefault(lab.strip(), f'R{int(num):02d}')
        used_e |= {int(x) for x in re.findall(r'\*\*E(\d+)\*\*', v['text'])}
        used_r |= {int(x) for x in re.findall(r'\*\*R(\d+)\*\*', v['text'])}
    next_r, next_e = max(used_r) + 1, max(used_e) + 1
    assert maker in ('x', 'd')                       # 這個迴圈替 Codex 的 Reviewer 改，版本一律編 Jx；maker 只記 Calibrator 是哪個模型
    next_v = max(int(k[2:]) for k in vers if k.startswith('Jx')) + 1
    now = datetime.now().astimezone().isoformat(timespec='seconds')
    numbered, rows = {}, []
    for f in files:
        text = f.read_text(encoding='utf-8')
        line = re.search(r'(?m)^從哪一版改來：\s*(.*)', text).group(1)
        m_from = re.search(r'J[dx]\d{3}', line)
        frm = m_from.group(0) if m_from else line.strip()
        why = re.search(r'(?m)^修改理由：\s*(.*)', text).group(1).strip()
        if frm not in vers:
            sys.exit(f'{f.name}：「從哪一版改來」寫的 {frm} 不是現有的版本（還沒有寫入任何檔案）')
        out, in_ex, in_pens = [], False, False
        for l in text[text.index('### 規則'):].strip().splitlines():
            if l.startswith('### 範例'):
                in_ex = True
            if l.startswith('### 螢光筆'):
                in_pens = True
            m = None if in_pens else re.match(r'^- \*\*(新[A-Z]?)\*\*', l)
            if m:
                if in_ex:
                    key = ('E', strip(l))
                    if key not in numbered:
                        numbered[key] = f'E{next_e:02d}'
                        next_e += 1
                else:
                    lab = strip(l).split('：')[0].strip()
                    key = ('R', lab)
                    if key not in numbered:
                        if lab in label_no:
                            numbered[key] = label_no[lab]
                        else:
                            numbered[key] = f'R{next_r:02d}'
                            next_r += 1
                l = l.replace(f'- **{m.group(1)}**', f'- **{numbered[key]}**', 1)
            out.append(l)
        vid = f'Jx{next_v:03d}'
        next_v += 1
        body = f'# 評分守則 {vid}\n\n## 內文\n' + '\n'.join(out) + '\n'
        labels = re.findall(r'(?m)^- \*\*(R\d+)\*\*', body)
        if len(labels) != len(set(labels)):
            sys.exit(f'{f.name}：規則編號重複 {labels}')
        rows.append({'id': vid, 'book': 'rubric', 'from': frm, 'by': 'Calibrator', 'maker': maker, 'model': model, 'for': 'x',
                     'why': why, 'time': now, 'text': body, 'raw': str((d / '交件' / f.name).relative_to(ROOT)), 'round': n})
        print(f'{f.name} → {vid}（從 {frm} 改來，滿分 {sum(int(x) for x in RNG.findall(body))}）')
    for r in rows:                                   # 兩版都通過了才寫檔，不會只寫一半
        (ROOT / '評分守則' / f"{r['id']}.md").write_text(r['text'], encoding='utf-8')
    with open(ROOT / '紀錄/版本.jsonl', 'a', encoding='utf-8') as fh:
        for r in rows:
            fh.write(json.dumps(r, ensure_ascii=False) + '\n')
    (d / '新版本.json').write_text(json.dumps([r['id'] for r in rows], ensure_ascii=False), encoding='utf-8')


def cmd_sample(per_min=5, per_max=10):
    """所有 Reviewer 都評同一批 100 份：清單只抽一次，存在 紀錄/評分清單.json，之後照用。
    每一題至少 5 份、最多 10 份；每一題裡大約三分之二是測試組（拿來比各版守則）、三分之一是校準組（給 Calibrator 看）。
    趙文傑畫過螢光筆的作品一定抽進來，Reviewer 畫的才有得比。"""
    path = ROOT / '紀錄/評分清單.json'
    if path.exists():
        items = json.loads(path.read_text(encoding='utf-8'))
    else:
        mine, code_of, works, _ = J.load()
        marked = {w for w, c in code_of.items() if c in J.my_marks()}
        rnd = random.Random(20261004)
        pool = collections.defaultdict(lambda: {'測試組': [], '校準組': []})
        for w in scored(mine, code_of, works):
            pool[works[w]['task']][works[w]['group']].append(w)
        tasks = sorted(pool)
        for t in tasks:
            for g in pool[t].values():
                rnd.shuffle(g)
                g.sort(key=lambda w: w not in marked)          # 畫過螢光筆的排最前面
        size = lambda t: len(pool[t]['測試組']) + len(pool[t]['校準組'])
        want = {t: min(size(t), 7) for t in tasks}                # 先每題 7 份
        while sum(want.values()) < N_REVIEW:
            room = [t for t in tasks if want[t] < min(per_max, size(t))]
            if not room:
                break
            want[rnd.choice(room)] += 1
        items = []
        for t in tasks:
            k = want[t]
            kt = min(len(pool[t]['測試組']), round(k * 2 / 3))
            kc = min(len(pool[t]['校準組']), k - kt)
            kt = min(len(pool[t]['測試組']), k - kc)
            items += [{'作品': w, '組': '測試組'} for w in sorted(pool[t]['測試組'][:kt])]
            items += [{'作品': w, '組': '校準組'} for w in sorted(pool[t]['校準組'][:kc])]
        path.write_text(json.dumps(items, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    count = collections.Counter(x['作品'].split('/')[0] for x in items)
    n_test = sum(1 for x in items if x['組'] == '測試組')
    print(f'所有 Reviewer 都評這 {len(items)} 份：測試組 {n_test} 份＋校準組 {len(items) - n_test} 份')
    print('每題份數：' + '、'.join(f'{t} {c}' for t, c in sorted(count.items())))
    print(f'清單：{path}（已經抽好，不重抽；要重抽由趙文傑決定）')


def numbered(body):
    """筆記切句之後，每一句前面加上【編號】，給 Reviewer 和 Calibrator 看。"""
    sys.path.insert(0, str(ROOT))
    from 切句 import segment
    marked, units = segment(body)
    return re.sub(r'<span class="u" data-u="(\d+)">', r'【\1】', marked).replace('</span>', ''), dict(units)


def pen_block(version_text):
    """每一類：趙文傑的敘述＋這一版守則的指示。"""
    _, _, pens = sections('### 規則\n' + version_text.split('### 規則', 1)[1]) if '### 規則' in version_text else ('', '', '')
    extra = {int(m.group(1)): m.group(2).strip() for m in re.finditer(r'(?m)^- \*\*筆(\d+)\*\*：(.*)$', pens)}
    out = []
    for cid, (name, desc) in J.pen_names().items():
        out.append(f'- **{cid} {name}**\n  - 敘述：{desc}' + (f'\n  - 指示：{extra[cid]}' if cid in extra else ''))
    return '\n'.join(out)


def cmd_letter(wid, version, out_path=None):
    """做出給 Reviewer 的信：python3 迴圈.py 評審信 T08/Wd005-codex-1 Jx024 [輸出檔]"""
    vers = versions()
    if version not in vers:
        sys.exit(f'沒有 {version} 這一版評分守則')
    wpath = ROOT / '紀錄/作品' / (wid + '.md')
    if not wpath.exists():
        sys.exit(f'沒有這份作品：{wpath}')
    _, body = J.front(wpath.read_text(encoding='utf-8'))
    note, _ = numbered(body.strip())
    task = wid.split('/')[0]
    tfile = next(iter(sorted((ROOT / '考題').rglob(f'{task}.md'))), None)
    if tfile is None:
        task_text = '這份筆記沒有考題，也沒有 reference。固定規則裡和 reference 有關的條目，照條目寫的跳過。'
    else:
        ttext = tfile.read_text(encoding='utf-8').strip()
        task_text = ttext + f'\n\nReference 資料夾的位置：`{tfile.parent / task}/`（只讀這個資料夾裡的檔案）'
    text = vers[version]['text']
    r, e, _ = sections(text)
    hub = (ROOT / '評分守則.md').read_text(encoding='utf-8')
    i = hub.index('### 固定規則')
    fixed = '\n'.join(l for l in hub[i:hub.index('\n### ', i + 5)].splitlines()[1:] if l.strip())
    body_of = lambda sec: '\n'.join(l for l in sec.splitlines()[1:] if l.strip()) or '（這一版沒有）'
    tpl = (ROOT / '提示/Reviewer.md').read_text(encoding='utf-8')
    tpl = tpl[tpl.index('---\n') + 4:]
    fill = {'｛考題｝': task_text, '｛固定規則｝': fixed, '｛規則｝': body_of(r), '｛範例｝': body_of(e),
            '｛螢光筆｝': pen_block(text), '｛筆記｝': note}
    for k, v in fill.items():
        assert k in tpl, k
        tpl = tpl.replace(k, v)
    if out_path:
        pathlib.Path(out_path).write_text(tpl, encoding='utf-8')
        print(f'給 Reviewer 的信：{out_path}')
    else:
        print(tpl)


def cmd_analyze(reviewer='codex'):
    """固定的 100 份清單上，每一版守則的成績；再把評過同一批作品的版本放在一起比。"""
    mine, code_of, works, reviews = J.load()
    items = json.loads((ROOT / '紀錄/評分清單.json').read_text(encoding='utf-8'))
    lst = [x['作品'] for x in items]
    test = {x['作品'] for x in items if x['組'] == '測試組'}
    vers = versions()
    me = lambda w: mine[code_of[w]]

    def stats(v, ws):
        pairs = [(me(w), reviews[(v, reviewer)][w]) for w in ws]
        a, b = [x for x, _ in pairs], [y for _, y in pairs]
        lo, hi = J.bootstrap_ccc(pairs)
        return J.ccc(a, b), lo, hi, st.mean(a), st.mean(b), st.mean(abs(x - y) for x, y in pairs), J.spearman(a, b)

    rows = []
    for (v, rv), sc in reviews.items():
        if rv != reviewer or v not in vers:
            continue
        ws = [w for w in lst if w in sc]
        if len(ws) < 10:
            continue
        rows.append((v, ws, [w for w in ws if w in test]))
    rows.sort(key=lambda r: -stats(r[0], r[1])[0])
    print('一、清單 100 份上，每一版守則的成績（評了幾份就用幾份算）\n')
    print('| 版本 | 評了幾份 | CCC | 95% 區間 | 趙文傑平均 | Reviewer 平均 | 平均差距 | 排名相關 | 其中測試組幾份 | 測試組 CCC |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for v, ws, wt in rows:
        c, lo, hi, ma, mb, gap, sp = stats(v, ws)
        ct = f'{stats(v, wt)[0]:.2f}' if len(wt) >= 10 else '—'
        print(f'| {v} | {len(ws)} | {c:.2f} | {lo:.2f}–{hi:.2f} | {ma:.2f} | {mb:.2f} | {gap:.2f} | {sp:.2f} | {len(wt)} | {ct} |')
    # 評過同一批作品的版本放在一起比
    groups = collections.defaultdict(list)
    for v, ws, _ in rows:
        groups[frozenset(ws)].append(v)
    full = [v for v, ws, _ in rows if len(ws) >= 60]
    if len(full) >= 2:
        common = [w for w in lst if all(w in reviews[(v, reviewer)] for v in full)]
        print(f'\n二、同一批 {len(common)} 份作品上比（{"、".join(full)} 都評過的）\n')
        print('| 版本 | CCC | 95% 區間 | Reviewer 平均 | 平均差距 |')
        print('|---|---|---|---|---|')
        for v in sorted(full, key=lambda v: -stats(v, common)[0]):
            c, lo, hi, ma, mb, gap, sp = stats(v, common)
            print(f'| {v} | {c:.2f} | {lo:.2f}–{hi:.2f} | {mb:.2f} | {gap:.2f} |')
        print(f'\n趙文傑在這 {len(common)} 份的平均：{st.mean(me(w) for w in common):.2f}')
        top = sorted(full, key=lambda v: -stats(v, common)[0])[:3]
        print(f'\n三、每一題的平均（同一批 {len(common)} 份）\n')
        print('| 題 | 份數 | 趙文傑 | ' + ' | '.join(top) + ' |')
        print('|---|---|---|' + '---|' * len(top))
        for t in sorted({works[w]['task'] for w in common}):
            ws = [w for w in common if works[w]['task'] == t]
            print(f'| {t} | {len(ws)} | {st.mean(me(w) for w in ws):.1f} | ' + ' | '.join(f'{st.mean(reviews[(v, reviewer)][w] for w in ws):.1f}' for v in top) + ' |')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] == '成績':
        cmd_scores()
    elif a[0] == '打包':
        cmd_pack(int(a[1]), n_cand=int(a[2]) if len(a) > 2 else 2, focus=a[3] if len(a) > 3 else '')
    elif a[0] == '存版本':
        cmd_save(int(a[1]), a[2], a[3])
    elif a[0] == '抽樣':
        cmd_sample()
    elif a[0] == '分析':
        cmd_analyze()
    elif a[0] == '評審信':
        cmd_letter(a[1], a[2], a[3] if len(a) > 3 else None)
    else:
        sys.exit(__doc__)

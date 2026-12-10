#!/usr/bin/env python3
"""
把 紀錄/作品/ 裡的每一份作品整理成 評分.html 讀的資料（評分資料.js）。

    python3 產生評分頁.py

- 有新作品之後再跑一次就好；已經有代號的作品，代號不變，你打過的分數不會亂掉
- 評分頁不顯示作品出自哪一版、哪個模型：每份只有一個代號（例：T01-03）
- 代號對到哪一份作品，記在 紀錄/盲評對照.json
"""
import json, pathlib, random, re, sys, urllib.parse

HERE = pathlib.Path(__file__).resolve().parent          # 寫作優化/我的評分
ROOT = HERE.parent                                        # 寫作優化
WORKS = ROOT / '紀錄/作品'
TASKS = ROOT / '考題'
MAP = ROOT / '紀錄/盲評對照.json'
IMG_EXTS = {'.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.avif', '.bmp'}
sys.path.insert(0, str(ROOT))
from 切句 import segment          # 和 Reviewer 用同一支切句，句子編號才對得上


def load_marks():
    """螢光筆的類別：寫在 螢光筆.md，一行一類。"""
    out = []
    for line in (ROOT / '螢光筆.md').read_text(encoding='utf-8').splitlines():
        m = re.match(r'^-\s+\*\*(\d+)\s+(.+?)\*\*：(.*)$', line.strip())
        if m:
            out.append({'id': int(m.group(1)), 'name': m.group(2), 'desc': m.group(3).strip()})
    return out


def split_front(text):
    """回傳（最上面的資訊欄, 筆記本身）。"""
    if not text.startswith('---\n'):
        return {}, text
    head, body = text[4:].split('\n---\n', 1)
    info = {}
    for line in head.splitlines():
        k, _, v = line.partition(': ')
        info[k.strip()] = v.strip()
    return info, body


def task_titles():
    """每一題的標題，和它在哪個資料夾（練習、保留、長題）。"""
    out, kind = {}, {}
    for p in TASKS.rglob('T*.md'):
        first = p.read_text(encoding='utf-8').splitlines()[0]
        m = re.match(r'#\s*(T\d+)[：:]\s*(.*)', first)
        if m:
            out[m.group(1)] = m.group(2).strip()
            kind[m.group(1)] = p.parent.name
    return out, kind


ALL_IMAGES = None


def find_image(src, work: pathlib.Path, task):
    """作品裡的圖片路徑寫法不一：依序試幾個起點，都找不到就用檔名在考題資料夾裡找。"""
    global ALL_IMAGES
    src = urllib.parse.unquote(src.strip().strip('<>')).split('#')[0]
    if re.match(r'^[a-z]+://', src) or src.startswith('data:'):
        return None
    kinds = [d for d in TASKS.iterdir() if d.is_dir()]            # 練習、保留、長題…
    bases = [work.parent] + kinds + [k / task for k in kinds] + [ROOT.parent, ROOT]
    for b in bases:
        p = b / src
        if p.is_file():
            return p.resolve()
    if ALL_IMAGES is None:
        ALL_IMAGES = [p for p in TASKS.rglob('*') if p.suffix.lower() in IMG_EXTS | {'.pdf'}]
    name = pathlib.PurePosixPath(src).name
    hits = [p for p in ALL_IMAGES if p.name == name]
    near = [p for p in hits if f'/{task}/' in p.as_posix()]
    tail = [p for p in hits if p.as_posix().endswith(src.lstrip('./'))]
    pick = tail or near or hits
    return pick[0].resolve() if len(pick) == 1 or (pick and (tail or near)) else None


def rewrite_images(body, work, task, missing):
    def one(m):
        alt, src = m.group(1), m.group(2)
        p = find_image(src, work, task)
        if p is None:
            if not re.match(r'^[a-z]+://', src.strip('<>')):
                missing.append(src)
            return m.group(0)
        rel = pathlib.Path(*(['..'] + list(p.relative_to(ROOT.resolve()).parts)))
        frag = '#' + src.strip('<>').split('#', 1)[1] if '#' in src else ''      # 例：講義.pdf#page=3
        return f'![{alt}]({urllib.parse.quote(rel.as_posix())}{frag})'
    return re.sub(r'!\[([^\]]*)\]\((<[^>]*>|[^)]*)\)', one, body)


def main():
    titles, kinds = task_titles()
    mapping = json.loads(MAP.read_text(encoding='utf-8')) if MAP.exists() else {}
    by_work = {v: k for k, v in mapping.items()}
    before = dict(mapping)
    gpath = ROOT / '紀錄/分組.json'
    groups_of = json.loads(gpath.read_text(encoding='utf-8')) if gpath.exists() else {}
    lpath = ROOT / '紀錄/評分清單.json'          # 所有 Reviewer 都評的那一批；評分頁可以只看這一批
    in_list = {x['作品'] for x in json.loads(lpath.read_text(encoding='utf-8'))} if lpath.exists() else set()
    rnd = random.Random()

    groups = {}
    for p in sorted(WORKS.rglob('*.md')):
        info, body = split_front(p.read_text(encoding='utf-8'))
        if not info:
            continue
        groups.setdefault(p.parent.name, []).append((p, info, body))

    data, missing = [], []
    for g in sorted(groups):
        items = groups[g]
        fresh = [x for x in items if x[0].relative_to(WORKS).with_suffix('').as_posix() not in by_work]
        rnd.shuffle(fresh)                      # 新作品的代號順序打亂，看不出誰寫的
        used = [int(c.rsplit('-', 1)[1]) for c in mapping if c.startswith(g + '-')] if g != '現行' else []
        nxt = max(used, default=0) + 1
        for p, info, body in fresh:
            wid = p.relative_to(WORKS).with_suffix('').as_posix()
            if g == '現行':
                code = p.stem                   # 現行筆記是你自己的，不用藏
            else:
                code, nxt = f'{g}-{nxt:02d}', nxt + 1
            mapping[code] = wid
            by_work[wid] = code
        rows = []
        for p, info, body in items:
            wid = p.relative_to(WORKS).with_suffix('').as_posix()
            miss = []
            body = rewrite_images(body, p, g, miss)
            missing += [(wid, m) for m in miss]
            marked, units = segment(body)        # 每一句包上編號，評分頁才能一句一句畫螢光筆
            rows.append({'code': by_work[wid], 'title': info.get('標題', ''), 'text': marked, 'n': len(units), 'cal': groups_of.get(wid) == '校準組', 'lst': wid in in_list})
        rows.sort(key=lambda r: r['code'])
        data.append({'group': g, 'title': '趙文傑的現行筆記' if g == '現行' else titles.get(g, ''),
                     'kind': '現行' if g == '現行' else ('長題' if kinds.get(g) == '長題' else '短題'), 'items': rows})

    order = {'短題': 0, '現行': 1, '長題': 2}
    data.sort(key=lambda d: (order[d['kind']], d['group']))
    if mapping != before:
        MAP.write_text(json.dumps(dict(sorted(mapping.items())), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    (HERE / '評分資料.js').write_text('window.WORKS = ' + json.dumps(data, ensure_ascii=False) + ';\nwindow.MARKS = ' + json.dumps(load_marks(), ensure_ascii=False) + ';\n', encoding='utf-8')
    n = sum(len(d['items']) for d in data)
    print(f'{n} 份作品，{len(data)} 組 → 評分資料.js')
    if missing:
        print(f'找不到的圖片 {len(missing)} 張：')
        for wid, m in missing:
            print('  ', wid, m)


if __name__ == '__main__':
    main()

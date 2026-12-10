#!/usr/bin/env python3
"""輸出 Reviewer 的螢光筆閱覽頁，沿用評分.html 的版面與盲評代號。

在 寫作優化/ 執行：python3 我的評分/產生Reviewer螢光筆.py Jx030
只讀作品、評分與代號表；不寫入人工分數、人工標記或評分紀錄。
"""
import argparse
import json
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT))
from 計分 import front, review_marks
from 切句 import segment
from 產生評分頁 import load_marks, rewrite_images, task_titles


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('version', nargs='?', default='Jx030')
    args = parser.parse_args()
    if not re.fullmatch(r'J[dx]\d{3}', args.version):
        parser.error('版本格式應為 Jx030')
    version = args.version
    code_of = {v: k for k, v in json.loads((ROOT / '紀錄/盲評對照.json').read_text()).items()}
    sample = json.loads((ROOT / '紀錄/評分清單.json').read_text())
    categories = load_marks()
    category_ids = {c['id'] for c in categories}
    titles, _ = task_titles()
    groups = {}
    missing_images = []
    for row in sample:
        wid = row['作品']
        work = ROOT / '紀錄/作品' / (wid + '.md')
        review = ROOT / '紀錄/評分' / wid / f'{version}-JF001-codex.md'
        info, reply = front(review.read_text(encoding='utf-8'))
        if info.get('作品') != wid or info.get('評分守則') != version:
            raise ValueError(f'評分資料不符：{review}')
        marks = review_marks(reply)
        if marks is None:
            raise ValueError(f'缺少螢光筆：{review}')
        _, body = front(work.read_text(encoding='utf-8'))
        marked, units = segment(body)
        unit_ids = {n for n, _ in units}
        if not set(marks['u']) <= unit_ids:
            raise ValueError(f'句子編號不存在：{review}')
        used = {c for cats in marks['u'].values() for c in cats} | {c for c, _ in marks['notes']}
        if not used <= category_ids:
            raise ValueError(f'螢光筆類別不存在：{review}')
        task = wid.split('/')[0]
        # 先照 Reviewer 的原文切句，再改圖片網址，句子編號不受網址影響。
        missing = []
        marked = rewrite_images(marked, work, task, missing)
        missing_images.extend((code_of[wid], src) for src in missing)
        marks_json = {
            'u': {str(n): sorted(cats) for n, cats in marks['u'].items()},
            'notes': [{'c': c, 't': t} for c, t in marks['notes']],
        }
        total, maximum = float(info['總分']), float(info['滿分'])
        score = 0 if info.get('不合格') == '是' else total / maximum * 10
        reasons = [line.removeprefix('理由：') for line in reply.splitlines() if line.startswith('理由：')]
        # 只輸出既有盲評代號，不把作品路徑或寫作指引版本放進頁面。
        item = {'code': code_of[wid], 'text': marked, 'n': len(units),
                'group': task, 'cohort': row['組'], 'marks': marks_json,
                'score': score, 'total': total, 'maximum': maximum,
                'fail': info.get('不合格') == '是', 'reason': '\n'.join(reasons)}
        groups.setdefault(task, []).append(item)
    data = {'version': version, 'categories': categories, 'groups': [
        {'group': task, 'title': titles.get(task, ''), 'items': sorted(items, key=lambda it: it['code'])}
        for task, items in sorted(groups.items())]}
    original = (HERE / '評分.html').read_text(encoding='utf-8')
    style = original.split('<style>', 1)[1].split('</style>', 1)[0]
    renderer = original.split('var MODES = ', 1)[1].split('// ── 螢光筆', 1)[0]
    renderer = 'var MODES = ' + renderer
    # 原頁隱去作者署名；本次按趙文傑指示保留 by codex。
    renderer = '\n'.join(line for line in renderer.splitlines() if "md = md.replace(/待補 by" not in line)
    serialized = json.dumps(data, ensure_ascii=False).replace('<', '\\u003c').replace('>', '\\u003e').replace('&', '\\u0026')
    template = (HERE / 'Reviewer螢光筆範本.html').read_text(encoding='utf-8')
    values = {'STYLE': style, 'RENDERER': renderer, 'DATA': serialized, 'VERSION': version}
    output = re.sub(r'@@(STYLE|RENDERER|DATA|VERSION)@@', lambda m: values[m.group(1)], template)
    dest = HERE / f'{version}螢光筆.html'
    dest.write_text(output, encoding='utf-8')
    sentence_count = sum(len(it['marks']['u']) for g in data['groups'] for it in g['items'])
    note_count = sum(len(it['marks']['notes']) for g in data['groups'] for it in g['items'])
    print(f'{version}：{len(sample)} 份作品，{sentence_count} 句標記，{note_count} 則評語 → {dest.name}')
    for code, src in missing_images:
        print(f'找不到圖片：{code} {src}')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""
把一份筆記切成一句一句，每一句一個編號。評分頁和 Reviewer 都用這一支切，編號才對得上。

    from 切句 import segment
    marked, units = segment(筆記文字)

- marked：原文，每一句外面包上 <span class="u" data-u="編號">…</span>，給評分頁畫螢光筆用
- units：[(編號, 那一句的原文), …]，給 Reviewer 和紀錄用

怎麼切：一行一行看；一行裡遇到「。！？，、；：」就斷句；表格一格一格分開；清單項目、標題各自算；
粗體、行內程式碼、數學式、連結、圖片當成一整塊，不從中間切開；程式碼區塊不切。
"""
import re

# 不能從中間切開的一整塊
ATOM = re.compile(r'(\*\*[^*\n]+?\*\*|`[^`\n]+`|\$[^$\n]+\$|!?\[\[[^\]\n]+\]\]|!?\[[^\]\n]*\]\([^)\n]*\)|<u>.*?</u>|<[^>\n]+>)')
END = '。！？，、；：'        # 句號、驚嘆號、問號、逗號、頓號、分號、冒號都斷句（半形的逗號、冒號不斷，避免把 5,600、10:30 這種切開）
FULL_STOP = '。！？'
CLOSERS = '」』）)】》"”’'
PREFIX = re.compile(r'^(\s*(?:>\s*)*(?:(?:[-*+]|\d+[.)])\s+)?(?:#{1,6}\s+)?)')
HAS_WORD = re.compile(r'[0-9A-Za-zÀ-ɏͰ-Ͽ㐀-鿿]')


def _split_content(content, emit):
    """把一段文字（一行或一格）切成句子，回傳包好 span 的字串。"""
    out, cur = [], ''

    def flush():
        nonlocal cur
        if not cur:
            return
        lead = cur[:len(cur) - len(cur.lstrip())]
        trail = cur[len(cur.rstrip()):]
        core = cur.strip()
        if core and (HAS_WORD.search(core) or core.startswith('![')):
            out.append(lead + emit(core) + trail)
        else:
            out.append(cur)
        cur = ''

    for tok in ATOM.split(content):
        if not tok:
            continue
        if ATOM.fullmatch(tok):
            if re.fullmatch(r'<br\s*/?>', tok, re.I):
                flush()
                out.append(tok)
                continue
            cur += tok
            inner = re.sub(r'[*`$<>/u\[\]()]', '', tok).rstrip()
            if tok.startswith('**') and inner and inner[-1] in FULL_STOP:
                flush()
            continue
        i = 0
        while i < len(tok):
            ch = tok[i]
            cur += ch
            i += 1
            if ch in END:
                while i < len(tok) and tok[i] in CLOSERS + END:
                    cur += tok[i]
                    i += 1
                flush()
    flush()
    return ''.join(out)


def segment(text):
    units = []

    def emit(core):
        n = len(units) + 1
        units.append((n, core))
        return f'<span class="u" data-u="{n}">{core}</span>'

    lines, fence = [], False
    for line in text.split('\n'):
        if re.match(r'^\s*(```|~~~)', line):
            fence = not fence
            lines.append(line)
            continue
        if fence or not line.strip():
            lines.append(line)
            continue
        if re.match(r'^\s*\|', line):
            if re.match(r'^\s*\|[\s:|-]+\|?\s*$', line):          # 表格的分隔線
                lines.append(line)
                continue
            cells = re.split(r'(?<!\\)\|', line)
            lines.append('|'.join(c if not c.strip() else _split_content(c, emit) for c in cells))
            continue
        m = PREFIX.match(line)
        lines.append(m.group(1) + _split_content(line[m.end():], emit))
    return '\n'.join(lines), units


if __name__ == '__main__':
    import sys
    marked, units = segment(open(sys.argv[1], encoding='utf-8').read().split('\n---\n', 1)[-1])
    for n, s in units:
        print(n, s)

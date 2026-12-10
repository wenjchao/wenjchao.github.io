# 檢查：互動圖的程式裡沒有知識（知識都在筆記 .md 的 diagram 區塊）。
# 用法：python3 知識不在程式裡.py
# 規則：
#   1. 畫圖程式（steps.js、experiments.js、core.js、兩個 html）裡的中文，只能是下面 UI 清單裡的介面用字。
#      新加的字不在清單裡 → 是介面用字就加進清單；是知識就搬進 .md。
#   2. 程式（含 parse.js）的字串、正規表示式裡，不能出現筆記裡的名詞（例：isthmus、Shh、COS）。
#   3. 圖解庫（mechs.js）畫在圖上的中文標籤，要出現在某份筆記的 diagram 區塊裡（圖解的說明要寫到這些字）。
# 有問題時結束碼是 1。
import pathlib, re, sys

HERE = pathlib.Path(__file__).resolve().parent
ENGINE = HERE.parent
NOTES = HERE.parents[4]   # 檢查 → diagram → 圖片 → Neurodevelopment_新架構 → 醫學筆記 → notes
CJK = re.compile(r'[一-鿿]')

UI = {   # 介面用字（按鈕、提示、圖例）
    '全部', '只看一區：', '回到完整的圖', '圖解', '待補 by claude：', '放大', '縮小', '關閉', '是什麼，只亮出它的上游和下游', '看',
    '第', '步', '步／共', '步：', '步；點圖放大）', '課本的圖（', '課本的圖（第', '點左邊的名稱：上方寫出它是什麼，圖只亮出它的上游和下游',
    '不形成 ✕', '形成 ✓', '先想一想再按「看結果」；推不出來時，往上翻步驟圖找原因', '再猜一次', '實驗', '實驗後', '正常', '比例會怎麼變？',
    '看結果', '約', '課本的圖（點圖放大）', '課本的圖：', '課本的圖',
    '互動圖：一步一步推', '互動圖：實驗', '上一步', '下一步', '步驟', '促進、開啟', '抑制', '投影片沒說清楚', '互相拮抗', '點一下看機制圖',
    '淡色：前面各步（說明收起來）', '顏色深：量多', '點色塊或 ?：看說明', '先猜：', '正常和實驗後的比較',
}


def strip_comments(src):
    out, i, n = [], 0, len(src)
    while i < n:
        if src.startswith('//', i):
            j = src.find('\n', i); i = n if j < 0 else j; continue
        if src.startswith('/*', i):
            j = src.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if src[i] in '\'"`':   # 字串原樣保留（裡面的 // 不是註解）
            q, j = src[i], i + 1
            while j < n and src[j] != q: j += 2 if src[j] == '\\' else 1
            out.append(src[i:j + 1]); i = j + 1; continue
        out.append(src[i]); i += 1
    return ''.join(out)


def js_pieces(src):
    """字串（樣板字串在 ${…} 切開）和正規表示式的內容"""
    src = strip_comments(src)
    out, i, n = [], 0, len(src)
    while i < n:
        c = src[i]
        if c in '\'"`':
            q, j, buf = c, i + 1, []
            while j < n and src[j] != q:
                if src[j] == '\\' and j + 1 < n: buf.append(src[j:j + 2]); j += 2; continue
                if q == '`' and src.startswith('${', j):
                    depth, j = 1, j + 2
                    while j < n and depth:
                        depth += {'{': 1, '}': -1}.get(src[j], 0); j += 1
                    buf.append('\x00'); continue
                buf.append(src[j]); j += 1
            out += re.split(r'\x00|\\n', ''.join(buf)); i = j + 1; continue
        if c == '/' and re.search(r'[(,=:\[!&|?{};]\s*$|^\s*$|return\s*$', src[max(0, i - 40):i].split('\n')[-1]):
            m = re.match(r'/((?:\\.|\[[^\]]*\]|[^/\\\n])+)/[a-z]*', src[i:])
            if m: out.append(m.group(1)); i += m.end(); continue
        i += 1
    return [p.strip() for p in out if p.strip()]


def html_pieces(src):
    src = re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>|<!--[\s\S]*?-->', '', src)
    return [p.strip() for p in re.findall(r'>([^<]+)<', src) + re.findall(r'="([^"]*)"', src) if p.strip()]


# 筆記裡的知識：所有 diagram 區塊（不含「讀法」那一段）
FENCE = re.compile(r'^[ \t]{0,3}```diagram[ \t]*\n([\s\S]*?)\n[ \t]{0,3}```[ \t]*$', re.M)
blocks = []
for p in NOTES.rglob('*.md'):
    if any(part.startswith('.') for part in p.relative_to(NOTES).parts): continue
    t = p.read_text(encoding='utf-8')
    if '```diagram' in t: blocks += FENCE.findall(t)
text = '\n'.join(re.sub(r'^讀法\n(?:(?:- |  ).*\n?)*', '', b, flags=re.M) for b in blocks)
text = re.sub(r'〔[^〕]*〕', '', text)
words_text = re.sub(r'\S+\.(png|html)', '', text)   # 檔名裡的字不算名詞
# 名詞：區塊裡的英文字（3 個字母以上，或有大寫的 2 個字母以上），去掉檔名、程式也會用到的一般英文
TECH = {'html', 'steps', 'experiments', 'diagram', 'png', 'by', 'claude', 'end', 'start', 'middle', 'top', 'bottom', 'none', 'new', 'after', 'up', 'down',
        'marker', 'reverse'}   # SVG 的名稱（marker、orient 的 auto-start-reverse），碰巧和筆記裡的字一樣
vocab = {w for w in re.findall(r'[A-Za-z][A-Za-z0-9]+', words_text) if (len(w) >= 3 or re.search('[A-Z]', w)) and w.lower() not in TECH}
vocab -= {w for w in vocab if w.lower() in {'the', 'and', 'what', 'will', 'you', 'can', 'how', 'could', 'would', 'if', 'of', 'we', 'happen', 'result', 'predict', 'control'}}

# 配色表裡不是名詞的顏色名（底色、促進、抑制、不確定），.md 的畫法裡也會寫到，不算名詞；FGF、SHH 這種和名詞同名的仍然要查
vocab -= {'REG', 'REGLINE', 'PROM', 'INHIB', 'UNK'}

problems = []
for f in sorted(ENGINE.glob('*.js')) + sorted(ENGINE.glob('*.html')):
    src = f.read_text(encoding='utf-8')
    pieces = html_pieces(src) if f.suffix == '.html' else js_pieces(src)
    for p in dict.fromkeys(pieces):
        words = [w for w in re.findall(r'[A-Za-z][A-Za-z0-9]+', p) if w in vocab]
        if f.name == 'mechs.js':
            if CJK.search(p) and p not in text: problems.append(f'{f.name}：圖上的字「{p}」沒有寫在任何筆記的 diagram 區塊裡')
            continue
        if words: problems.append(f'{f.name}：「{p}」裡有筆記裡的名詞（{"、".join(words)}）')
        if f.name != 'parse.js' and CJK.search(p) and p not in UI: problems.append(f'{f.name}：「{p}」不在介面用字清單裡（是介面用字就加進清單；是知識就搬進 .md）')

print(f'檢查了 {len(blocks)} 個 diagram 區塊、{len(vocab)} 個名詞')
print('\n'.join(problems) if problems else '程式裡沒有知識')
sys.exit(1 if problems else 0)

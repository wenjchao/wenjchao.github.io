# Builds 講義.html: v3's text (src/v3_clean.html) + the edits below + the models (forms/*.json here, examples/*.json of the engine) + the engine itself.
# usage: python3 src/build_handout.py
import json, os, re, html as H
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); ENG = os.path.join(ROOT, '..', '草稿_v0.8.0')
t = open(os.path.join(HERE, 'v3_clean.html'), encoding='utf-8').read()
used = []
def rep(old, new, n=1):
    global t
    assert t.count(old) == n, (t.count(old), old)
    t = t.replace(old, new)
def fig(start, new):
    """replace the figure whose description starts with `start`"""
    global t
    m = re.findall(r'<!--(?:圖|動畫) ' + re.escape(start) + r'[^>]*-->', t)
    assert len(m) == 1, (len(m), start)
    t = t.replace(m[0], new)
def find_form(name):
    for p in (os.path.join(ROOT, 'forms', name + '.json'), os.path.join(ENG, 'examples', name + '.json')):
        if os.path.exists(p): return p
    return None
def model(name, how='', tab=None, hide=''):
    """a model, with one line (or a list) on how to use it; if its form is not there yet, a grey note"""
    if not find_form(name): return skip('這個模型還在做。')
    used.append(name)
    howh = ''
    if isinstance(how, list): tag = 'ul' if how[0][0] in '①②③' else 'ol'; howh = '<p class="how"><strong>怎麼用這個模型：</strong></p><%s class="how">' % tag + ''.join('<li>%s</li>' % x for x in how) + '</%s>' % tag
    elif how: howh = '<p class="how"><strong>怎麼用這個模型：</strong>%s</p>' % how
    return howh + '<div class="model" data-form="%s"%s%s></div>' % (name, '' if tab is None else ' data-tab="%d"' % tab, ' data-hide="%s"' % hide if hide else '')
def skip(why): return '<p class="skip">%s</p>' % why
def rxn(s): return '<p class="rxn">%s</p>' % s

# ================= front =================
rep('<h1>從有機化學到三羧酸循環：講義（v3）</h1>', '<h1>從有機化學到三羧酸循環</h1>')
t = re.sub(r'<p><time class="chip".*?</p>', '<p class="meta">講義 v31（草稿）· 2026-12-06 · 文字照 v3，圖換成可以轉的 3D 模型</p>\n@@STATUS@@', t, count=1, flags=re.S)
STATUS = '''<div class="status"><p><strong>這一版先跳過的圖</strong>（文字都還在）：</p><ul>
<li><strong>磷：</strong><a href="#s2-1">CoA 的完整結構</a>（所以第 1、4、5 步的反應物也只寫名字）、<a href="#s2-5">第 2 課第 5 步的 GTP</a>、<a href="#l5">第 5 課的逆向 TCA 和 RuBisCO</a></li>
<li><strong>金屬：</strong><a href="#s2-2">第 2 課第 2 步的鐵硫簇</a>、<a href="#s2-3">第 3 步的 Mg²⁺</a>、<a href="#l3">第 3 課的 LDA</a>、<a href="#l5">第 5 課的鐵硫簇</a></li>
<li><strong>單一電子：</strong><a href="#s0-4">0.4 把雙鍵扭斷</a></li></ul></div>'''
t = re.sub(r'<p><strong>結構式圖的圖例。</strong>.*?</p>\n', '', t, count=1, flags=re.S)
t = re.sub(r'<p><strong>3D 模型的圖例。</strong>.*?</p>', '<p><strong>3D 模型怎麼看。</strong> 按住拖曳，可以往任何方向旋轉；「從側面看」會讓分子平面變成一條橫線。模型上方的小視窗是同一個反應的 2D 結構式和自由能，跟著滑桿一起動。覺得太擠，就用「顯示」那一排按鈕關掉幾層。模型是示意，形狀和大小沒有經過計算，重點是方向和位置。</p>'
           '<div class="tw"><table class="legend"><tr><th>顏色</th><th>意思</th></tr><tr><td><i style="background:#8f7fd6"></i>紫色的雲</td><td>π 雲</td></tr><tr><td><i style="background:#e58f93"></i>粉紅色的雲</td><td>孤電子對（沒拿去做鍵的一對電子）</td></tr><tr><td><i style="background:#f0894f"></i>橘色的雲和箭頭</td><td>正在搬的那對電子，和它要去的地方</td></tr><tr><td><i class="hole"></i>藍色虛線</td><td>空位：缺電子的地方，別人的電子會往這裡來</td></tr><tr><td><i class="ring"></i>圈裡的數字</td><td>估計的電荷：紅圈帶負（δ−），藍圈帶正（δ+）</td></tr></table></div>', t, count=1, flags=re.S)
t = t.replace('孤對電子', '孤電子對')

# ================= lesson 0 =================
fig('乙酸的完整結構式，標出', model('0.1', '按 ①～④，一樣一樣看。看完再按上面的「② 在細胞裡」。', hide='pi pull chg cloud site'))
fig('乙酸的完整結構式與簡寫', '')
EN = [('H', 2.20), ('C', 2.55), ('S', 2.58), ('N', 3.04), ('O', 3.44)]
bars = '<div class="bars" role="img" aria-label="電負度：氫 2.20、碳 2.55、硫 2.58、氮 3.04、氧 3.44"><p><strong>電負度（越大越搶電子）</strong></p>' + ''.join('<div><b>%s</b><span class="%s" style="width:%d%%"></span><em>%.2f</em></div>' % (e, 'hi' if e == 'O' else '', v / 3.44 * 70, v) for e, v in EN) + '<p class="quiet">C 和 H 差不多，所以 C–H 鍵幾乎不偏。</p></div>'
fig('丙酮的 C=O', bars + model('0.2', '先看丙酮的兩個圈：哪一端帶負、哪一端帶正？再按「② 乙烷」比一比。', hide='pi pull cloud'))
fig('乙酸加氫氧根', model('0.3', '先別拉滑桿，讓他說出兩根橘色箭頭各代表哪一對電子，再拉「反應進度」對答案。', hide='pi pull'))
i = t.index('<!--動畫 碳的手和桿子'); j = t.index('<p>整份講義用同一條規則')
t = t[:i] + model('0.4', ['先按「① sp³ 碳」，拖著轉一圈，讓他數有幾隻手、手之間夾多大。', '再按「② sp² 碳」和「從側面看」：平面變成一條線，紫色的 π 雲在線的上下各一條。', '問他：如果把一邊的 CH₂ 扭 90°，兩根桿子還碰得到嗎？雙鍵為什麼不能隨便轉？']) + skip('「把 C=C 扭到 90°」的動畫先跳過：π 鍵扭斷後會變成兩個單獨的電子，引擎還不會畫。') + t[j:]
fig('乙酸根的兩種共振畫法', model('0.5', '按「看它由哪些共振畫法組成」，再拉「共振畫法」。只有 π 電子在搬，原子都不動。右上的點在兩張畫法之間移動，兩張一樣高；回到真實的樣子，點落到最下面：比兩張畫法都低。'))
rep('<h3>0.6 酸性：負電越能分散，H 越容易被拔</h3>', '<h3>0.6 酸性：負電分得越開，H 越好拔</h3>')
fig('乙烷、丙酮、乙酸被拔掉', model('0.6', '選分子，拉「拔掉 H⁺」。左上是 H⁺ 交給水的完整反應，右上是 pH 7 的自由能。三個分子用同一把尺，乙烷的大上坡一眼就看得出來。'))
rep('<h3>0.7 羰基的兩個反應位置</h3>', '<h3>0.7 看 π 雲就知道誰攻擊誰</h3>')
fig('羰基碳被親核基攻擊', model('0.7', '①②③ 各是一個反應，各自拉到底。② 拉到底後，按「看它由哪些共振畫法組成」。③ 下面會再用到。'))
rep('這是整份講義最重要的一張圖。', '這是整份講義最重要的模型。')
i = t.index('<!--動畫 烯醇負離子'); j = t.index('<p>結論：濃不等於伸得遠')
t = t[:i] + '<p>用上面模型的「③ 烯醇負離子攻擊甲醛」看：</p><ol><li>先只看圈裡的數字：負電大多在 O 上。問他：只看這個，你會猜哪一端去攻擊？</li><li>再看 π 雲的大小：O 端小而緊，CH₂ 端又大又鼓。</li><li>先用 CH₂ 端拉到底；再按「改用 O 端去碰」拉一次，比較誰碰得到。</li></ol>' + t[j:]
rep('<h3>0.8 α 與 β 怎麼數</h3>', '<h3>0.8 α、β 怎麼數</h3>')
fig('乙醯乙酸根（β-酮酸）與丙酮酸根', model('0.8', '按 ①②③，從羧基碳一格一格往外數；上面兩個按鈕換分子。'))
rep('<h3>0.9 β-酮酸為什麼容易脫羧，α-酮酸為什麼不行</h3>', '<h3>0.9 脫羧：電子要和 π 雲同方向才流得過去</h3><p>β-酮酸很容易丟掉 CO₂，α-酮酸卻不行。</p>')
fig('β-酮酸脫羧後形成穩定的', '')
rep('<p>上圖用箭頭記帳：', '<p>先用箭頭記帳：')
i = t.index('<!--動畫 β-酮酸與 α-酮酸脫羧'); j = t.index('<p>結論：α-酮酸要脫羧')
t = t[:i] + model('0.9', ['選「β-酮酸」。一開始單鍵停在 90°：要斷的鍵躺在平面裡，後兩根箭頭是紅色虛線，做不到。拉「CO₂ 離開」看看：負電卡在一個碳上。', '滑桿拉回來。把「繞單鍵轉」拉到 0° 或 180°，讓要斷的鍵立起來，再拉「CO₂ 離開」：留下的雲和 C=O 的 π 雲連成一條，右上的山也變低。按「從側面看」最清楚。', '選「α-酮酸」，怎麼轉都一樣：轉的只是 –COO⁻ 自己，留下的電子一定躺在平面裡。']) + t[j:]
rep('<h3>0.10 氧化：碳交出電子</h3>', '<h3>0.10 氧化：C–H 換成 C–O，碳交出電子</h3>')
fig('甲烷到二氧化碳', model('0.10', '按 ①～⑤。左上是「上一個分子 ＋ ½O₂ → 這一個」，左下的階梯標出這一步的自由能，右邊是還原電位。'))

rep('得先接上一個「能從平面上方接住電子」的東西。', '得先換到一片方向對的 π 雲旁邊。')
# ================= lesson 1 =================
rep('<p><strong>① 出題。</strong> 先只給下圖的上半部，用紙遮住下半部。</p>', '<p><strong>① 出題。</strong> 乙酸根 CH₃COO⁻ 要怎麼變成 2 個 CO₂？一路上要交出 8 個電子，交給可以回收的分子（NAD⁺、FAD，第 2 課）。先不要往下看，讓他自己想。</p>')
fig('設計題', '')
rep('打開下半部。切開後電子全落在 CH₃ 上', '拉下面的模型切切看。切開後電子全落在 CH₃ 上')
rep('<p><strong>③ 你學過哪個反應能輕鬆丟掉 CO₂？</strong>', model('1_cut') + '<p><strong>③ 你學過哪個反應能輕鬆丟掉 CO₂？</strong>')
fig('解法', '<p>細胞的解法：先把乙醯基接到一個四碳的載體（草醯乙酸）上，再一步步「製造」出 β-酮酸。</p>' + model('1_route', '按 ①～⑤ 一站一站看。黃圈是乙醯基帶來的兩個碳。每到一站先問他：這裡能不能輕鬆丟掉 CO₂？丟掉的是誰的碳？'))
def skeleton():
    # each column: carbons as (x, y, kind); a = from the acetyl group, k = from the carrier, m = mixed. The acetyl group lands on C2 of oxaloacetate; C1 is the branch.
    C2, C3, C4, C1 = (0, 2), (0, 3), (0, 4), (1, 2); a1, a2 = (0, 0), (0, 1)
    cols = [('草醯乙酸', {C1: 'k', C2: 'k', C3: 'k', C4: 'k'}), ('檸檬酸', {a1: 'a', a2: 'a', C2: 'k', C1: 'k', C3: 'k', C4: 'k'}), ('α-酮戊二酸', {a1: 'a', a2: 'a', C2: 'k', C3: 'k', C4: 'k'}),
            ('琥珀醯-CoA', {a1: 'a', a2: 'a', C2: 'k', C3: 'k'}), ('草醯乙酸', {C1: 'm', C2: 'm', C3: 'm', C4: 'm'})]
    arr = ['＋2 個碳', '−CO₂', '−CO₂（要 TPP）', '再 4 步']
    o = ['<svg class="svgfig" viewBox="0 0 760 236" role="img" aria-label="碳骨架：四碳的草醯乙酸接上兩個碳變成六碳的檸檬酸，先丟掉分叉上的碳，再丟掉最下面的碳，最後修回草醯乙酸">']
    for c, (nm, s) in enumerate(cols):
        X = lambda q: 52 + 155 * c + 34 * q[0]; Y = lambda q: 24 + 36 * q[1]
        for q in s:
            for r in s:
                if q < r and ((q[0] == r[0] == 0 and r[1] - q[1] == 1) or (q == C2 and r == C1)): o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" class="ln"/>' % (X(q), Y(q), X(r), Y(r)))
        for q, ch in s.items(): o.append('<circle cx="%d" cy="%d" r="13" class="c-%s"/><text x="%d" y="%.1f" class="ct">C</text>' % (X(q), Y(q), ch, X(q), Y(q) + 4.5))
        o.append('<text x="%d" y="206" class="nm">%s</text><text x="%d" y="225" class="qt">%d 個碳</text>' % (X((0, 0)) + 8, nm, X((0, 0)) + 8, len(s)))
        if c < 4: o.append('<line x1="%d" y1="132" x2="%d" y2="132" class="ln" marker-end="url(#ah)"/><text x="%d" y="123" class="qt">%s</text>' % (X((0, 0)) + 48, X((0, 0)) + 128, X((0, 0)) + 88, arr[c]))
    o.append('<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ar"/></marker><pattern id="mix" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="p1"/><rect width="3.5" height="7" class="p2"/></pattern></defs></svg>')
    return '<figure>' + ''.join(o) + '<figcaption>橘色：乙醯基的碳。灰色：載體的碳。先丟掉的是分叉上那個碳，再丟掉最下面那個，都來自載體。琥珀酸左右對稱，之後兩端的碳會混在一起，所以最後一站畫成斜線。</figcaption></figure>'
fig('碳骨架圖', skeleton())
rep('細胞的答案是硫酯（第 2 課第 1 步解釋為什麼）。</p>', '細胞的答案是硫酯：把 –COO⁻ 的 O⁻ 換成 S，接上一個叫 CoA 的大把手，變成乙醯-CoA。<a href="#s2-1">第 2 課第 1 步</a>解釋為什麼是 S。</p>')
fig('乙酸根與乙醯-CoA', '')

# ================= lesson 2 =================
rep('先遮住圖的標題和最下面那行說明，只給結構式。', '有模型的步驟先只讓他看模型，不看說明文字；第 1、4、5 步的反應物帶著 CoA，先給反應式。')
rep('整圈只用了五種反應：加水／脫水（第 2、7 步）；兩電子氧化（第 3、6、8 步）', '整圈只用了五種反應：加水／脫水（第 2、7 步）；兩電子氧化（第 3、4、6、8 步）')
rep('前情提要：0.9 下半部，α-酮酸不能自己脫羧。', '前情提要：0.9，α-酮酸不能自己脫羧。')
rep('圖中橘底是乙醯基帶進來的兩個碳，黃底是這一步改變的地方。先給這張對照表', '先給這張對照表')
fig('第 1 步：乙醯-CoA', rxn('乙醯-CoA ＋ 草醯乙酸 ＋ H₂O → 檸檬酸 ＋ CoA–SH') + '<p>乙醯基的 CH₃ 接到草醯乙酸的酮基碳上，C=O 變成 C–OH；硫酯水解，放出 CoA。3D 模型在<a href="#l3">第 3 課</a>。</p>')
rep('這是本課最值得花時間的一張圖。', '這是本課最值得花時間的模型。')
fig('一般的酯與硫酯', model('2.1_thioester', '兩個分頁來回換，比較羰基碳上的空位（藍色虛線）：哪一個濃？再比較 O 和 S 的雲的大小。'))
rep('真正參與反應的只有最左邊的 –SH；', '真正參與反應的只有末端的 –SH；')
fig('乙醯-CoA 完整結構', skip('CoA 的完整結構先跳過：它帶著三個磷酸，引擎還不會畫磷。'))
fig('第 2 步：檸檬酸脫水', rxn('檸檬酸 → 順烏頭酸 ＋ H₂O → 異檸檬酸') + model('2.2_aconitase', '按 ①②③，讓他說出哪裡變了。這裡只看分子，沒有畫電子怎麼搬。'))
fig('四鐵四硫', skip('鐵硫簇的模型先跳過：引擎還不會畫金屬。'))
fig('第 3 步：異檸檬酸', rxn('異檸檬酸 ＋ NAD⁺ → α-酮戊二酸 ＋ CO₂ ＋ NADH') + model('2.3_idh', '按 ①②③，讓他說出哪裡變了：C–OH 氧化成 C=O，出現 β-酮酸，再丟掉 CO₂。這裡只看分子，沒有畫電子怎麼搬。'))
fig('NAD⁺ 從受質', '<p>下面的模型畫的是第 8 步的蘋果酸（第 3 步的酶裡還有一個金屬離子，先跳過）。NAD⁺ 接 H⁻ 的方法，兩步一樣。</p>' + model('nad', '拉滑桿，看蘋果酸 C–H 的那對電子帶著 H 一起搬到 NAD⁺ 的 C4（這就是 H⁻），蘋果酸 O–H 的 H⁺ 交給酵素的 His177。按「看它由哪些共振畫法組成」，看 NAD⁺ 的正電分散到哪裡。'))
rep('幫忙穩住負電。</p>\n<h3>第 4 步', '幫忙穩住負電（模型沒有畫）。</p>\n<h3>第 4 步')
fig('第 4 步：α-酮戊二酸', rxn('α-酮戊二酸 ＋ CoA–SH ＋ NAD⁺ → 琥珀醯-CoA ＋ CO₂ ＋ NADH'))
fig('TPP 的三步', '@@TPP@@')
fig('硫辛醯胺氧化態', '@@LIP@@')
fig('第 5 步：琥珀醯-CoA', rxn('琥珀醯-CoA ＋ GDP ＋ Pᵢ → 琥珀酸 ＋ GTP ＋ CoA–SH') + skip('這一步的模型先跳過：引擎還不會畫磷。'))
fig('第 6 步：琥珀酸', rxn('琥珀酸 ＋ FAD → 延胡索酸 ＋ FADH₂'))
fig('FAD 氧化態', '@@FAD@@')
fig('第 7 步：延胡索酸', rxn('延胡索酸 ＋ H₂O → L-蘋果酸') + model('fumarate', '拉「加水」。水的 O 從一面接上去，H 從另一面接上去。再按「下面（假想）」看鏡像：酶只做出其中一種。'))
fig('第 8 步：蘋果酸', rxn('L-蘋果酸 ＋ NAD⁺ → 草醯乙酸 ＋ NADH ＋ H⁺') + '<p>模型就是<a href="#s2-3">第 3 步</a>那一個，裡面畫的正是蘋果酸。</p>')
rep('<p>一圈的淨反應：</p>\n<!--式-->', '<p>一圈的淨反應：</p>' + rxn('乙醯-CoA ＋ 3 NAD⁺ ＋ FAD ＋ GDP ＋ Pᵢ ＋ 2 H₂O → 2 CO₂ ＋ 3 NADH ＋ FADH₂ ＋ GTP ＋ CoA'))

rep('0.9 說過，α-酮酸缺的是一個「能接住電子的地方」，TPP 的 N⁺ 就是補上的那個地方。', '0.9 說過，α-酮酸旁邊雖然有 C=O，可是方向不對，留下的電子流不過去。接上 TPP 之後，隔壁換成環上的 C=N⁺，方向對了，電子就流進環裡，落到 N⁺。')
rep('是一台由三種酶組成的機器，', '是一台由三種酶（叫 E1、E2、E3）組成的機器，')
rep('<strong>TPP（維生素 B1）：電子槽。</strong>', '<strong>TPP（維生素 B1 做成的）：電子槽。</strong>')
rep('TPP（維生素 B1），機制幾乎相同', 'TPP（維生素 B1 做成的），機制幾乎相同')
rep('<li>核心結構：噻唑鎓環的 C2–H，和旁邊的 N⁺。</li>', '<li>核心結構：噻唑鎓環的 C2–H，和旁邊的 N⁺；拿走 C2 那個 H 的，是 TPP 自己另一個環上的 N。</li>')
rep('三個環連成一大片 π 雲（0.5），所以可以一次只接一個電子，接得穩。', '三個環連成一大片 π 雲（0.5），負電攤得開。這一步它一次接兩個電子（H⁻），之後再一次一個交出去；NAD⁺ 做不到一次一個。')
rep('接住弱氧化反應的電子，可以一次接一個', '接住弱氧化反應的電子，再一次一個交出去')
rep('拿到的電子再直接交給呼吸鏈上的泛醌', '拿到的電子經過幾個鐵硫簇，交給呼吸鏈上的泛醌')
# ================= lesson 3 =================
rep('先讓他自己在結構式上標 δ+、δ−，再給這張圖對答案。', '先讓他自己在紙上畫出草醯乙酸和烯醇負離子，標 δ+、δ−，再用下面模型裡的圈對答案。')
fig('草醯乙酸的 C2 帶 δ+', '<p>草醯乙酸的兩端各有一個 –COO⁻，會把同樣帶負電的烯醇負離子推開。酶用三個帶正電的 Arg 中和它們。其中 Arg329 還緊緊扶著酮基的 O，模型有畫；另外兩個（Arg401、Arg421）只管羧基，沒有畫。</p>')
rep('讓他先自己畫 LDA 版本的箭頭，再看下方對照。', '讓他先自己畫 LDA 版本的箭頭，再對照酶用什麼零件代替：')
fig('實驗室版本', '<div class="tw"><table><tr><th>要做的事</th><th>實驗室</th><th>檸檬酸合成酶</th></tr><tr><td>拔掉 α-H</td><td>LDA（強鹼，−78 °C）</td><td>Asp375 的 –COO⁻</td></tr><tr><td>穩住烯醇負離子的 O⁻</td><td>Li⁺ 抓住它</td><td>His274 的 N–H，用氫鍵</td></tr><tr><td>讓酮更缺電子</td><td>路易斯酸抓住 C=O 的 O</td><td>His320 和 Arg329 拉住 C=O 的 O</td></tr></table></div>' + skip('LDA 那一邊的模型先跳過：引擎還不會畫鋰。'))
rep('<p><strong>③ 酶的版本：三張箭頭圖。</strong> 每張圖先只給上半部的結構（不含箭頭），讓他自己補箭頭。</p>', '<p><strong>③ 酶的版本：三步。</strong> 每一步先停在進度 0，讓他自己說箭頭要怎麼畫，再把滑桿拉一點對答案。</p>')
fig('拔氫', '@@CS@@'); fig('成鍵', ''); fig('水解', '')
i = t.index('<p><strong>④ 三個殘基在空間中的關係。</strong>'); j = t.index('<p><strong>⑤ 實驗證據')
t = t[:i] + '@@CS4@@' + t[j:]
rep('（圖中畫的是後者）', '（模型畫的是後者）')

rep('0.7 羰基的兩個反應位置（和烯醇負離子的 3D 模型）', '0.7 看 π 雲就知道誰攻擊誰')
rep('用兩次協同酸鹼催化，解釋了進攻碳的立體構型反轉：拔氫在背面、成鍵在正面。', '解釋了進攻碳的立體構型為什麼反轉：拔氫在一面、成鍵在另一面。')
rep('（模型畫的是後者）。</li>', '（模型畫的是後者）。His 有沒有真的交出 H⁺，各家說法也不同；模型照 M-CSA，兩個 His 都只用氫鍵。</li>')
# ================= lesson 4 =================
rep('水解放出約 −32 kJ/mol，讓整步單向進行。', '整個反應放出約 32 kJ/mol，大部分來自硫酯水解，讓整步單向進行。')
rep('<strong>這筆能量拿去付下游的帳。</strong>', '<strong>這筆能量拿去付上一步的帳。</strong> 上一步是蘋果酸變成草醯乙酸，上坡：')
rep('<p>前情提要：第 3 課的水解那張圖；', '<p>前情提要：第 3 課的水解；')
rep('實際的 ΔG 取決於濃度：</p>\n<!--式-->', '實際的 ΔG 取決於濃度：</p>' + rxn('ΔG ＝ ΔG°′ ＋ RT ln（［產物］／［反應物］）'))
fig('檸檬酸合成酶的自由能', '''<figure><svg class="svgfig" viewBox="0 0 760 260" role="img" aria-label="檸檬酸合成酶的自由能：縮合段有兩座山，起伏不大；硫酯水解段大幅下降約 32 kJ/mol">
<line x1="60" y1="120" x2="640" y2="120" class="dash"/><line x1="385" y1="24" x2="385" y2="232" class="dash"/>
<path d="M60 120 H95 C130 120 135 55 165 55 C195 55 195 92 220 92 C245 92 248 42 278 42 C312 42 305 114 345 114 C385 114 385 66 415 66 C465 66 450 216 520 216 H600" class="curve"/>
<text x="62" y="142" class="nm st">乙醯-CoA ＋ 草醯乙酸</text><text x="165" y="44" class="qt">拔 H⁺</text><text x="220" y="110" class="qt">烯醇負離子</text><text x="278" y="31" class="qt">接上 C–C 鍵</text><text x="340" y="134" class="qt">檸檬醯-CoA</text><text x="418" y="55" class="qt">水解</text><text x="560" y="238" class="nm">檸檬酸 ＋ CoA–SH</text>
<text x="215" y="18" class="qt">縮合（可逆）</text><text x="520" y="18" class="qt">硫酯水解（放能）</text><line x1="650" y1="120" x2="650" y2="210" class="drop" marker-end="url(#ah2)"/><text x="662" y="160" class="big st">約 −32</text><text x="662" y="180" class="qt st">kJ/mol</text>
<defs><marker id="ah2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ar2"/></marker></defs></svg><figcaption>中間各點的高度是示意，只有整步的 ΔG°′ 是實測值。</figcaption></figure>''')
rep('（第 2 課第 1 步的硫酯圖）', '（第 2 課第 1 步的硫酯模型）')
fig('耦合圖', '''<figure><svg class="svgfig" viewBox="0 0 760 210" role="img" aria-label="耦合：蘋果酸到草醯乙酸是加 29.7 的上坡，草醯乙酸到檸檬酸是減 32.2 的下坡，加起來約減 2.5">
<line x1="60" y1="140" x2="210" y2="140" class="lev"/><text x="135" y="164" class="nm">蘋果酸</text><line x1="300" y1="50" x2="450" y2="50" class="lev"/><text x="375" y="40" class="nm">草醯乙酸</text><line x1="540" y1="150" x2="690" y2="150" class="lev"/><text x="615" y="174" class="nm">檸檬酸</text>
<line x1="215" y1="136" x2="294" y2="56" class="up" marker-end="url(#ah3)"/><text x="236" y="84" class="big upt" text-anchor="end">+29.7</text><text x="200" y="104" class="qt">蘋果酸脫氫酶</text><line x1="455" y1="54" x2="534" y2="144" class="down" marker-end="url(#ah4)"/><text x="545" y="84" class="big downt">−32.2</text><text x="560" y="104" class="qt">檸檬酸合成酶</text>
<defs><marker id="ah3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ar2"/></marker><marker id="ah4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ar3"/></marker></defs></svg><figcaption>ΔG°′（kJ/mol）。兩步加起來約 −2.5：草醯乙酸一生成就被用掉，濃度極低，上坡那一步才走得動。</figcaption></figure>''')
rep('（ATP-檸檬酸裂解酶，結構式見第 5 課第一張圖）', '（ATP-檸檬酸裂解酶）')

# ================= lesson 5 =================
rep('正向有三步太下坡，倒不回來，只能換酶：', '正向有兩步太下坡，倒不回來，只能換酶；琥珀酸那一步不算下坡，換酶是為了換一個更有力的電子來源：')
fig('逆向 TCA 換掉的三步', '<div class="tw"><table><tr><th>正向</th><th>逆向怎麼換</th></tr><tr><td>檸檬酸合成酶：做出檸檬酸</td><td>花 ATP 把檸檬酸切開，做回乙醯-CoA 和草醯乙酸</td></tr><tr><td>α-酮戊二酸脫氫酶：丟掉 CO₂</td><td>用鐵氧還蛋白的電子，把 CO₂ 接回琥珀醯-CoA 上</td></tr><tr><td>琥珀酸脫氫酶：琥珀酸 → 延胡索酸</td><td>延胡索酸還原酶：延胡索酸 → 琥珀酸</td></tr></table></div>' + skip('這三步的模型先跳過：要畫磷和單一電子。'))
rep('讓他看左邊的電位階梯，自己說出「電子會往哪裡掉」。', '讓他看下面的電位階梯，自己說出「電子會往哪裡掉」。')
fig('左：電位階梯', '''<figure><svg class="svgfig" viewBox="0 0 760 270" role="img" aria-label="電位階梯：鐵氧還蛋白 −0.42，NADH −0.32，氧變超氧化物 −0.16，氧變水 +0.82">
<line x1="150" y1="12" x2="150" y2="262" class="ln"/>''' + ''.join('<line x1="142" y1="%d" x2="158" y2="%d" class="ln"/><text x="134" y="%d" class="qt" text-anchor="end" style="text-anchor:end">%s</text><text x="172" y="%d" class="nm st">%s</text>' % (y, y, y + 5, e, y + 5, n) for y, e, n in ((26, '−0.42 V', '鐵氧還蛋白（逆向 TCA 用）'), (44, '−0.32 V', 'NADH'), (73, '−0.16 V', 'O₂ → 超氧化物'), (249, '+0.82 V', 'O₂ → H₂O'))) + '''
<path d="M400 26 C440 32 440 70 300 73" class="drop" fill="none" marker-end="url(#ah5)"/><text x="450" y="56" class="nm st">電子往下掉：O₂ 把電子搶走</text><defs><marker id="ah5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ar2"/></marker></defs></svg><figcaption>電位越負，電子越想離開；越正，越想接收。</figcaption></figure>''' + skip('鐵硫簇被氧化後崩解的模型先跳過：引擎還不會畫金屬。'))
fig('RuBisCO 反應', skip('RuBisCO 的模型先跳過：受質帶著兩個磷酸，引擎還不會畫磷。'))
fig('C4 植物的 CO₂ 幫浦', '''<figure><svg class="svgfig" viewBox="0 0 760 250" role="img" aria-label="C4 植物：葉肉細胞把碳酸氫根接到 PEP 上變成草醯乙酸再變成蘋果酸，運到維管束鞘細胞放出 CO₂ 給 RuBisCO，丙酮酸運回去">
<rect x="10" y="10" width="360" height="230" rx="10" class="cellA"/><rect x="390" y="10" width="360" height="230" rx="10" class="cellB"/><text x="190" y="34" class="nm">葉肉細胞（外層，接觸空氣）</text><text x="570" y="34" class="nm">維管束鞘細胞（內層，RuBisCO 在這裡）</text>
<text x="70" y="106" class="nm">PEP</text><line x1="96" y1="101" x2="216" y2="101" class="ln" marker-end="url(#ah6)"/><text x="156" y="92" class="qt">＋HCO₃⁻</text><text x="156" y="120" class="qt">PEP 羧化酶</text><text x="270" y="106" class="nm">草醯乙酸</text><line x1="270" y1="116" x2="270" y2="176" class="ln" marker-end="url(#ah6)"/><text x="310" y="150" class="qt">NADPH</text><text x="270" y="198" class="nm">蘋果酸</text>
<line x1="306" y1="193" x2="446" y2="193" class="ln" marker-end="url(#ah6)"/><text x="378" y="184" class="qt">運過去</text><text x="486" y="198" class="nm">蘋果酸</text><line x1="486" y1="180" x2="486" y2="122" class="ln" marker-end="url(#ah6)"/><text x="486" y="106" class="nm">丙酮酸</text><text x="536" y="106" class="nm">＋</text><text x="576" y="107" class="big">CO₂</text><line x1="604" y1="101" x2="660" y2="101" class="ln" marker-end="url(#ah6)"/><text x="704" y="106" class="nm">RuBisCO</text><path d="M470 88 C430 64 130 64 74 88" class="ln" fill="none" stroke-dasharray="5 4" marker-end="url(#ah6)"/><text x="280" y="60" class="qt">運回去再變成 PEP（花 ATP）</text>
<defs><marker id="ah6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ar"/></marker></defs></svg><figcaption>PEP 羧化酶的受質是 HCO₃⁻，形狀和 O₂ 完全不同，所以不會認錯。</figcaption></figure>''')
rep('第 3 課的圖已經顯示四個角色：', '第 3 課講過四個角色：')

# ================= exercises =================
rep('建議讓他直接在講義的結構式上作答：標 δ+、δ−，畫彎箭頭；', '建議讓他在紙上畫出結構式作答：標 δ+、δ−，畫彎箭頭；')
rep('用「手和桿子」解釋雙鍵為什麼不能自由旋轉。可以用 0.4 的模型示範。', '用「手和桿子」解釋雙鍵為什麼不能自由旋轉。')
rep('暖身 D（第 0 課）：在 0.9 的模型裡，把 β-酮酸的單鍵轉到 90° 再讓 CO₂ 離開，量表顯示什麼？為什麼？', '暖身 D（第 0 課）：在 0.9 的模型裡，讓 β-酮酸的單鍵停在 90°，再讓 CO₂ 離開，負電去了哪裡？為什麼？')
rep('暖身 D：量表接近 0（紅色）。', '暖身 D：負電卡在一個碳上，後兩根箭頭變成紅色虛線。')
rep('參考第 3 課 ③ 的三張箭頭圖和 ④ 的示意圖。', '參考第 3 課的模型 ① 和 ②。')
rep('Asp375 在甲基背面拔氫；', 'Asp375 在乙醯基平面的一面拔氫，草醯乙酸在另一面；')

exec(open(os.path.join(HERE, 'late.py'), encoding='utf-8').read())      # the text around the models that came last (TPP, lipoamide, FAD, citrate synthase)
t = t.replace('@@STATUS@@', STATUS)
assert '<!--' not in t and '@@' not in t, re.findall(r'<!--.*?-->|@@\w+@@', t)

# ---------- headings ----------
rep('<h2>第 0 課：前情提要——看懂結構式和電子雲</h2>', '<h2>第 0 課：看懂結構式和電子雲</h2>')
rep('<h2>第 3 課：深入一個酶——檸檬酸合成酶</h2>', '<h2>第 3 課：深入檸檬酸合成酶</h2>')
rep('<h2>第 5 課：大圖景——正向、逆向與演化</h2>', '<h2>第 5 課：正向、逆向與演化</h2>')
t = re.sub(r'<h3>(第 \d 步：[^<]*?)——(.*?)</h3>', r'<h3>\1（\2）</h3>', t)
t = t.replace('輔因子是 CoA（做成硫酯）））', '輔因子是 CoA）').replace('（輔因子是 CoA（做成硫酯））', '（輔因子是 CoA）')

# ---------- anchors and the side menu ----------
nav = []; les = [None]
def anchor(m):
    lv, txt = m.group(1), m.group(2); plain = re.sub(r'<[^>]+>', '', txt); k = None
    a = re.match(r'第 (\d) 課', plain); b = re.match(r'0\.(\d+)', plain); c = re.match(r'第 (\d) 步', plain)
    if a: les[0] = a.group(1); k = 'l' + a.group(1)
    elif b: k = 's0-' + b.group(1)
    elif c: k = 's%s-%s' % (les[0], c.group(1))
    else: k = 'x%d' % len(nav)
    nav.append((lv, k, plain)); return '<h%s id="%s">%s</h%s>' % (lv, k, txt, lv)
t = re.sub(r'<h([23])>(.*?)</h\1>', anchor, t)
short = lambda s: re.sub(r'（.*?）$', '', s)
menu = ''.join('<a class="n%s" href="#%s">%s</a>' % (lv, k, short(p)) for lv, k, p in nav)
t = re.sub(r'(<h2 id="x\d+">練習題解答</h2>)(.*?)(?=<h2 )', r'\1<details><summary>打開解答</summary>\2</details>', t, flags=re.S)

css = open(os.path.join(HERE, 'handout.css'), encoding='utf-8').read(); js = open(os.path.join(HERE, 'handout.js'), encoding='utf-8').read()
eng = open(os.path.join(ENG, 'ecloud.js'), encoding='utf-8').read()
forms = ''.join('<script type="application/json" data-src="%s">%s</script>\n' % (n, json.dumps(json.load(open(find_form(n), encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')) for n in dict.fromkeys(used))
page = '''<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>從有機化學到三羧酸循環</title>
<style>%s</style></head><body>
<nav aria-label="目錄"><p class="doc">從有機化學到三羧酸循環</p><button type="button" id="theme">深色／淺色</button>%s</nav>
<main>%s</main>
%s<script>%s</script>
<script>%s</script>
</body></html>''' % (css, menu, t, forms, eng, js)
open(os.path.join(ROOT, '講義.html'), 'w', encoding='utf-8').write(page)
print('講義.html: %d KB, models: %s' % (len(page.encode()) // 1024, ', '.join(used)))

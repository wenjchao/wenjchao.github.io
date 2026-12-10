# forms/0.1.json, 0.2.json, 0.3.json: lesson 0, how to read a structure, electronegativity, curly arrows.
from geo import *
CHG = '圈裡的數字是估計的電荷：每根 C–O 單鍵 O 拉走約 0.3、C=O 的 π 再偏約 0.2、O–H 的 O 再拉走約 0.3；C–H、C–C 當成不偏'
PKA = {'id': 'pKa', 'text': 'pKa（水、25 °C）：乙酸 4.76（講義用的數字；這張表列 4.75）', 'url': 'https://organicchemistrydata.org/reusch/virtualtext/ionization-constants-of-organic-acids/'}
def methyl(c, ref, names, mol='S', xy=None):
    out = [{'id': n, 'el': 'H', 'mol': mol, 'pos': {'from': c, 'tet': ref, 'phi': p, 'len': 1.09}} for n, p in zip(names, (60, 180, 300))]
    if xy:
        for a, q in zip(out, xy): a['xy'] = q
    return out
HXY = [[-1.74, 0.0], [-1.74, -1.0], [-0.87, -1.5]]

# ---------------- 0.1 how to read a structure ----------------
def ring(*spans):
    """1 during the given steps (numbers 1–4 of the five buttons), 0 otherwise"""
    tr = [[0, 0]]
    for i in (1, 2, 3, 4): tr.append([round(i * 0.25 - 0.01, 2), 1 if i in spans else 0])
    return tr
acid = {
    'label': '① 乙酸', 'type': '其他', 'equation': '簡寫：CH₃COOH', 'charge': 0,
    'mols': [{'id': 'S', 'role': '受質', 'name': '乙酸'}],
    'controls': [{'id': 'n', 'kind': '步驟', 'label': '一樣一樣看', 'steps': ['整個分子', '① 碳', '② 雙鍵', '③ 氧', '④ 氫']}],
    'atoms': [
        {'id': 'C0', 'el': 'C', 'mol': 'S', 'pos': [0, 0], 'xy': [0, 0], 'label2D': 'C', 'ring': ring(1, 2), 'hyb': False},
        {'id': 'O1', 'el': 'O', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 150, 'len': 1.22}, 'xy': [0, 1], 'ring': ring(2, 3), 'hyb': False},
        {'id': 'O2', 'el': 'O', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 30, 'len': 1.34}, 'xy': [0.87, -0.5], 'ring': ring(3), 'hyb': False},
        {'id': 'CM', 'el': 'C', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 270, 'len': 1.5}, 'xy': [-0.87, -0.5], 'ring': ring(1), 'hyb': False},
        {'id': 'HO', 'el': 'H', 'mol': 'S', 'pos': {'from': 'O2', 'angle': 100, 'len': 0.97}, 'xy': [1.74, 0], 'ring': ring(4)}]
        + [dict(a, ring=ring(4)) for a in methyl('CM', 'C0', ['H1', 'H2', 'H3'], xy=HXY)],
    'bonds': [['C0', 'O1'], ['C0', 'O2'], ['C0', 'CM'], ['O2', 'HO'], ['CM', 'H1'], ['CM', 'H2'], ['CM', 'H3']],
    'electrons': [{'id': 'pi1', 'at': {'N': 'pi:C0-O1', 'Z': 'p:O1'}}, {'id': 'pi2', 'at': {'N': 'p:O2', 'Z': 'pi:C0-O2'}},
                  {'at': {'lp': 'O1', 'dir': {'tri': 'C0', 'side': 1}}}, {'at': {'lp': 'O1', 'dir': {'tri': 'C0', 'side': -1}}}, {'at': {'lp': 'O2', 'dir': {'angle': 335}}}],
    'resonance': [{'forms': ['N', 'Z'], 'weights': {'N': 0.8, 'Z': 0.2}, 'label': '乙酸'}],
    'pi': [{'atoms': ['O1', 'C0', 'O2']}], 'twoD': {'title': '2D：完整的結構式（每個 H 都寫出來）', 'scale': 28, 'marks': {'O2': {'charge': [0, 15]}}},
    'say': [[0, '這是乙酸。圓圈是原子，黑線是鍵：一根線＝兩個原子共用一對電子。按下面的 ①～④，一樣一樣看。'],
            [0.25, '① 不帶電的碳一定有 4 根鍵。CH₃ 的碳：3 根接 H，1 根接另一個碳。另一個碳：1 根接 CH₃、1 根接 OH 的 O，剩下 2 根都接同一個 O（雙鍵）。'],
            [0.5, '② 雙鍵：兩條線，這兩個原子共用 2 對電子（上下各飄著一個黑點，就是多出來的那一對）。3D 裡有的線是虛線，意思是「只有一部分的鍵」，0.5 會講。'],
            [0.75, '③ 氧：2 根鍵，加上 2 對沒拿去做鍵的電子，叫孤電子對。看雙鍵那個 O：兩團粉紅色各裝一對（兩個黑點）。OH 的 O 也有兩對：一團粉紅色，和飄在它上下的兩個黑點（0.5 再講）。'],
            [1, '④ 氫只有 1 根鍵。這裡有 4 個 H：3 個接在碳上，1 個接在 O 上。接在 O 上的那個很容易掉，按上面的「② 在細胞裡」。']]}
ac0 = json.load(open(os.path.join(HERE, '..', '..', '草稿_v0.8.0', 'examples', '0.5.json'), encoding='utf-8'))
xy = {'C0': [0, 0], 'O1': [0, 1], 'O2': [0.87, -0.5], 'CM': [-0.87, -0.5], 'Hm1': HXY[0], 'Hm2': HXY[1], 'Hm3': HXY[2]}
ats = []
for a in ac0['atoms']:
    b = {k: v for k, v in a.items() if k in ('id', 'el', 'mol', 'pos')}; b['xy'] = xy[a['id']]
    if b['el'] != 'H': b['hyb'] = False
    if b['id'] == 'C0': b['label2D'] = 'C'
    ats.append(b)
acetate = {'label': '② 在細胞裡', 'type': '其他', 'equation': '簡寫：CH₃COO⁻', 'charge': -1, 'mols': [{'id': 'S', 'role': '受質', 'name': '乙酸根'}],
           'atoms': ats, 'bonds': ac0['bonds'], 'electrons': ac0['electrons'], 'resonance': [{'forms': ['A', 'B'], 'weights': {'A': 0.5, 'B': 0.5}, 'label': '乙酸根'}], 'pi': ac0['pi'],
           'twoD': {'title': '2D：完整的結構式（每個 H 都寫出來）', 'scale': 28, 'marks': {'O2': {'charge': [10, -9]}}},
           'say': [[0, '細胞裡的 pH 大約是 7。乙酸 O–H 的那個 H 早就以 H⁺ 的身分掉了，共用的那對電子留給 O，所以整個分子帶 −1，寫成 CH₃COO⁻。2D 把負號寫在一個 O 上；真正的樣子是兩個 O 平分，0.5 會講為什麼。']]}
save('0.1.json', {'standard': 3, 'lang': 'zh', 'title': '怎麼讀結構式：以乙酸為例', 'hint': '按下面的 ①～④ 一樣一樣看；按住拖曳可以往任何方向旋轉', 'view': {'yaw': 0.3, 'pitch': 0.5},
                  'footer': '這一節先把雲和電荷藏起來，想看可以按「全部打開」，0.2、0.4、0.5 會講。' + CHG + '，再照共振畫法平均。', 'compare': {'kind': '分子', 'title': '差一個 H⁺', 'names': ['乙酸', '乙酸根（pH 7）']}, 'tabs': [acid, acetate]})

# ---------------- 0.2 electronegativity ----------------
acetone = {
    'label': '① 丙酮', 'type': '其他', 'equation': '(CH₃)₂C=O（沒有反應）', 'charge': 0, 'mols': [{'id': 'S', 'role': '受質', 'name': '丙酮'}],
    'atoms': [{'id': 'C0', 'el': 'C', 'mol': 'S', 'pos': [0, 0], 'xy': [0, 0], 'name': {'text': '羰基碳（δ+）', 'at': [0, 36]}, 'site': True, 'hyb': False},
              {'id': 'O', 'el': 'O', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 150, 'len': 1.22}, 'xy': [0, 1], 'name': {'text': '羰基氧（δ−）', 'at': [24, 0], 'anchor': 'start'}, 'hyb': False},
              {'id': 'Ma', 'el': 'C', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 270, 'len': 1.5}, 'xy': [-0.87, -0.5], 'hyb': False},
              {'id': 'Mb', 'el': 'C', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 30, 'len': 1.5}, 'xy': [0.87, -0.5], 'hyb': False}] + methyl('Ma', 'C0', ['Ha1', 'Ha2', 'Ha3']) + methyl('Mb', 'C0', ['Hb1', 'Hb2', 'Hb3']),
    'bonds': [['C0', 'O'], ['C0', 'Ma'], ['C0', 'Mb']] + [['Ma', 'Ha%d' % i] for i in (1, 2, 3)] + [['Mb', 'Hb%d' % i] for i in (1, 2, 3)],
    'electrons': [{'id': 'co', 'at': 'pi:C0-O'}, {'at': {'lp': 'O', 'dir': {'tri': 'C0', 'side': 1}}}, {'at': {'lp': 'O', 'dir': {'tri': 'C0', 'side': -1}}}],
    'pi': [{'atoms': ['O', 'C0']}], 'twoD': {'title': '2D 結構式', 'scale': 26},
    'say': [[0, '丙酮。O 比 C 會搶電子，所以 C=O 共用的電子偏向 O：O 那一端多一點電子（紅圈，約 −0.5，記成 δ−），C 那一端少一點（藍圈，約 +0.5，記成 δ+）。兩個 CH₃ 沒有圈：C 和 H 搶電子的力氣差不多，電子幾乎不偏。']]}
ethane = {
    'label': '② 乙烷', 'type': '其他', 'equation': 'CH₃–CH₃（沒有反應）', 'charge': 0, 'mols': [{'id': 'S', 'role': '受質', 'name': '乙烷'}],
    'atoms': [{'id': 'Ma', 'el': 'C', 'mol': 'S', 'pos': [-0.77, 0], 'xy': [-0.5, 0], 'hyb': False}, {'id': 'Mb', 'el': 'C', 'mol': 'S', 'pos': [0.77, 0], 'xy': [0.5, 0], 'hyb': False}]
        + [{'id': n, 'el': 'H', 'mol': 'S', 'pos': {'from': c, 'tet': o, 'phi': p, 'len': 1.09}, 'xy': q} for n, c, o, p, q in (
            ('Ha1', 'Ma', 'Mb', 20, [-1.5, 0]), ('Ha2', 'Ma', 'Mb', 140, [-0.5, 1]), ('Ha3', 'Ma', 'Mb', 260, [-0.5, -1]), ('Hb1', 'Mb', 'Ma', 40, [1.5, 0]), ('Hb2', 'Mb', 'Ma', 160, [0.5, 1]), ('Hb3', 'Mb', 'Ma', 280, [0.5, -1]))],
    'bonds': [['Ma', 'Mb']] + [['Ma', 'Ha%d' % i] for i in (1, 2, 3)] + [['Mb', 'Hb%d' % i] for i in (1, 2, 3)], 'electrons': [], 'twoD': {'title': '2D 結構式', 'scale': 28},
    'say': [[0, '乙烷：只有 C–C 和 C–H。兩端搶電子的力氣差不多，電子幾乎不偏，所以沒有一個原子帶圈。沒有 δ+ 也沒有 δ−，別的分子就不知道要從哪裡下手：這就是為什麼 C–H、C–C 很難反應。']]}
save('0.2.json', {'standard': 3, 'lang': 'zh', 'title': '電負度：O 比 C 會搶電子，C=O 的電子偏向 O', 'hint': '上面換分子；按住拖曳可以往任何方向旋轉', 'view': {'yaw': 0.35, 'pitch': 0.5},
                  'footer': CHG + '。', 'tabs': [acetone, ethane]})

# ---------------- 0.3 curly arrows: acetic acid + OH⁻ ----------------
D = r4(ang(100))                                  # from the acid's O: toward its H, and the hydroxide beyond it (H on the C=O side, as in real acetic acid)
HBPHI = 100
react = {
    'label': '乙酸＋OH⁻', 'type': '酸鹼', 'equation': 'CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O', 'charge': -1,
    'mols': [{'id': 'S', 'role': '受質', 'name': [[0, '乙酸'], [0.5, '乙酸根']], 'nameX': 0}, {'id': 'B', 'role': '其他', 'name': [[0, 'OH⁻'], [0.5, '水']], 'nameX': 3.9}],
    'controls': [{'id': 'p', 'kind': '反應', 'label': '反應進度', 'stages': [[0, '還沒反應'], [0.1, 'H⁺ 換邊'], [0.85, '完成']]}],
    'atoms': [
        {'id': 'C0', 'el': 'C', 'mol': 'S', 'pos': [0, 0], 'xy': [0, 0], 'name': '羧基碳', 'hyb': False},
        {'id': 'O1', 'el': 'O', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 150, 'len': 1.22}, 'xy': [0, 1], 'name': {'text': [[0, 'C=O 的氧'], [0.6, '羧基氧']]}, 'hyb': False},
        {'id': 'O2', 'el': 'O', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 30, 'len': 1.32}, 'xy': [0.87, -0.5], 'name': {'text': [[0, '乙酸 OH 的氧'], [0.6, '羧基氧']]}, 'hyb': False},
        {'id': 'CM', 'el': 'C', 'mol': 'S', 'pos': {'from': 'C0', 'angle': 270, 'len': 1.5}, 'xy': [-0.87, -0.5], 'hyb': False},
        {'id': 'H', 'el': 'H', 'mol': 'S', 'pos': [[0.1, {'from': 'O2', 'dir': D, 'len': 0.97}], [0.85, {'from': 'O2', 'dir': D, 'len': 1.83}]], 'xy': [[0.1, [1.74, 0]], [0.85, [2.6, 0.49]]], 'name': {'text': [[0, '要換邊的 H'], [0.6, '']]}},
        {'id': 'OB', 'el': 'O', 'mol': 'B', 'pos': {'from': 'O2', 'dir': D, 'len': 2.8}, 'xy': [3.47, 0.99], 'name': {'text': [[0, 'OH⁻ 的氧'], [0.6, '水的氧']]}, 'hyb': False},
        {'id': 'HB', 'el': 'H', 'mol': 'B', 'pos': {'from': 'OB', 'tet': 'O2', 'phi': HBPHI, 'len': 0.97}, 'xy': [4.34, 0.49]}] + methyl('CM', 'C0', ['H1', 'H2', 'H3']),
    'bonds': [['C0', 'O1'], ['C0', 'O2'], ['C0', 'CM'], ['OB', 'HB'], ['CM', 'H1'], ['CM', 'H2'], ['CM', 'H3']],
    'electrons': [
        {'id': 'leave', 'path': [[0.1, 'bond:O2-H'], [0.85, 'lp:O2']], 'arrow': {'t': [0, 0.3], 'fall': 0.2}},
        {'id': 'take', 'path': [[0.1, 'lp:OB'], [0.85, 'bond:OB-H']], 'arrow': {'t': [0, 0.3], 'fall': 0.2}},
        {'at': {'lp': 'OB', 'dir': {'tet': 'O2', 'phi': HBPHI + 120}}}, {'at': {'lp': 'OB', 'dir': {'tet': 'O2', 'phi': HBPHI + 240}}},
        {'id': 'pi1', 'at': {'N': 'pi:C0-O1', 'Z': 'p:O1'}, 'arrow': {'show': False}}, {'id': 'pi2', 'at': {'N': 'p:O2', 'Z': 'pi:C0-O2'}, 'arrow': {'show': False}},
        {'at': {'lp': 'O1', 'dir': {'tri': 'C0', 'side': 1}}}, {'at': {'lp': 'O1', 'dir': {'tri': 'C0', 'side': -1}}}, {'at': {'lp': 'O2', 'dir': {'angle': 335}}}],
    'resonance': [{'forms': ['N', 'Z'], 'weights': {'N': [[0.1, 0.8], [0.85, 0.5]], 'Z': [[0.1, 0.2], [0.85, 0.5]]}}],
    'pi': [{'atoms': ['O1', 'C0', 'O2']}],
    'twoD': {'sides': {'C0-O1': [-0.6, 0.3]}, 'stages': False},
    'say': [[0, '兩根橘色箭頭，每根都代表一對電子。箭尾放在電子現在的位置，箭頭指向它要去的地方。先猜猜看：這兩對電子原本是誰的？搬到哪裡去？再拉滑桿對答案。'],
            [0.1, '① OH⁻ 的一對孤電子對，去抓乙酸的 H。② 原本 O–H 鍵的那對電子，留給乙酸的 O。H 沒帶走電子，所以換邊的是 H⁺。兩件事同時發生，因為 H 只能有一根鍵。'],
            [0.85, '完成：OH⁻ 變成水；乙酸的 O 多了一對電子，變成乙酸根，負電由兩個 O 平分（0.5）。彎箭頭只說「哪一對電子，最後到了哪裡」；電子走的路長什麼樣子，要看電子雲。', 'good']],
    'energy': {'title': '自由能 ΔG°（kJ/mol）：左邊畫的整個反應', 'g1': -52.8, 'humps': [[0.3, 10, 0.1]], 'lo': -70, 'hi': 30, 'left': '乙酸＋OH⁻', 'right': '乙酸根＋水', 'endLab': '−53', 'badge': '大下坡',
               'source': 'pKa', 'condition': 'OH⁻ 1 M、25 °C；由 pKa 換算：ΔG° ≈ 5.71 ×（pKa − 14）'}}
del react['label']
save('0.3.json', dict(react, **{'standard': 3, 'lang': 'zh', 'title': '彎箭頭：從一對電子出發，指向它要去的地方', 'hint': '拉下面的「反應進度」；按住拖曳可以往任何方向旋轉', 'view': {'yaw': 0.3, 'pitch': 0.6},
                  'footer': CHG + '；多出來的 −1 照共振畫法分。自由能由 pKa 換算：ΔG° ≈ 5.71 ×（4.76 − 14）≈ −53 kJ/mol（OH⁻ 是 1 M 的時候）。山的高度是示意。', 'sources': [PKA]}))

# ---------------- 0.4 sp³ and sp² carbon (the twisting C=C is left out: it needs single electrons) ----------------
eth = {'label': '① sp³ 碳（乙烷）', 'type': '其他', 'equation': 'CH₃–CH₃', 'charge': 0, 'mols': [{'id': 'S', 'role': '受質', 'name': '乙烷'}],
       'atoms': [dict({k: v for k, v in a.items() if k != 'hyb'}) for a in ethane['atoms']], 'bonds': ethane['bonds'], 'electrons': [], 'twoD': {'title': '2D 結構式', 'scale': 28},
       'say': [[0, '乙烷的碳只有單鍵，是 sp³。數一數：每個碳有四隻手（三隻接 H、一隻接另一個碳），指向四面體的四個角，每兩隻夾 109.5°。轉一轉，會發現它們不在同一個平面上。']]}
CC = 0.67
ene = {'label': '② sp² 碳（乙烯）', 'type': '其他', 'equation': 'CH₂=CH₂', 'charge': 0, 'mols': [{'id': 'S', 'role': '受質', 'name': '乙烯'}],
       'atoms': [{'id': 'Ca', 'el': 'C', 'mol': 'S', 'pos': [-CC, 0], 'xy': [-0.5, 0]}, {'id': 'Cb', 'el': 'C', 'mol': 'S', 'pos': [CC, 0], 'xy': [0.5, 0]}]
           + [{'id': n, 'el': 'H', 'mol': 'S', 'pos': {'from': c, 'angle': d, 'len': 1.09}, 'xy': q} for n, c, d, q in (('H1', 'Ca', 120, [-1, 0.87]), ('H2', 'Ca', 240, [-1, -0.87]), ('H3', 'Cb', 60, [1, 0.87]), ('H4', 'Cb', 300, [1, -0.87]))],
       'bonds': [['Ca', 'Cb'], ['Ca', 'H1'], ['Ca', 'H2'], ['Cb', 'H3'], ['Cb', 'H4']], 'electrons': [{'at': 'pi:Ca-Cb'}], 'pi': [{'atoms': ['Ca', 'Cb']}], 'twoD': {'title': '2D 結構式', 'scale': 28},
       'say': [[0, '乙烯的碳有一根雙鍵，是 sp²。三隻手平放在同一個平面上（灰色薄板），夾 120°。每個碳還有一根立著的桿子，兩根並排，連起來就是紫色的 π 雲：平面上方一條、下方一條，裝著 2 個電子（模型沒有把兩根桿子分開畫）。按「從側面看」，上下兩條雲很清楚。']]}
save('0.4.json', {'standard': 3, 'lang': 'zh', 'title': '碳的「手」和「桿子」', 'hint': '上面換分子；按住拖曳可以旋轉，再按「從側面看」', 'view': {'yaw': 0.35, 'pitch': 0.45}, 'footer': '這兩個分子裡，C–H、C–C 的電子幾乎不偏，所以沒有畫估計電荷的圈。', 'tabs': [eth, ene]})

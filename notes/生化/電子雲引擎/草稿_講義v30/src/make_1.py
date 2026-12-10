# Lesson 1: forms/1_cut.json (acetate: cut the C–C bond directly) and forms/1_route.json (five molecules, from oxaloacetate to α-ketoglutarate).
from geo import *
CHG = '圈裡的數字是估計的電荷：每根 C–O 單鍵 O 拉走約 0.3、C=O 的 π 再偏約 0.2、O–H 的 O 再拉走約 0.3；C–H、C–C 當成不偏；多出來的負電照共振畫法分'

# ---------------- cut the C–C bond of acetate directly ----------------
cut = {
    'standard': 3, 'lang': 'zh', 'title': '最直覺的做法：直接切開乙酸根的 C–C 鍵', 'hint': '拉下面的「切開 C–C」；按住拖曳可以往任何方向旋轉', 'view': {'yaw': -0.7, 'pitch': 0.6},
    'footer': CHG + '。能量是示意，不是實測：只表示這是一個很大的上坡。', 'type': '消去', 'equation': 'CH₃COO⁻ → CH₃⁻ + CO₂（在水裡做不到）', 'charge': -1,
    'mols': [{'id': 'S', 'role': '受質', 'name': [[0, '乙酸根'], [0.4, 'CH₃⁻']], 'nameX': -0.9}, {'id': 'K', 'role': '受質', 'name': [[0, ''], [0.4, 'CO₂']], 'nameX': 1.6}],
    'controls': [{'id': 'p', 'kind': '反應', 'label': '切開 C–C', 'stages': [[0, '還沒切'], [0.05, '斷開中'], [0.5, '切開了']]}],
    'atoms': [
        {'id': 'CM', 'el': 'C', 'mol': 'S', 'pos': [0, 0, 0], 'xy': [-0.9, 0], 'name': {'text': [[0, '甲基碳'], [0.5, '帶負電的碳']], 'at': [0, 36]}, 'hybAt': [-40, -20]},
        {'id': 'K', 'el': 'C', 'mol': 'K', 'pos': {'from': 'CM', 'angle': 0, 'len': [[0, 1.52], [1, 2.7]]}, 'xy': [[0, [0.1, 0]], [0.5, [1.6, 0]]], 'name': {'text': [[0, '羧基碳'], [0.5, 'CO₂ 的碳']], 'at': [0, 40]}, 'site': True, 'hybAt': [18, 28]},
        {'id': 'KO1', 'el': 'O', 'mol': 'K', 'pos': {'from': 'K', 'angle': [[0.05, 60], [0.45, 90]], 'len': [[0.05, 1.25], [0.45, 1.18]]}, 'xy': [[0, [0.6, 0.87]], [0.5, [1.6, 1.0]]], 'name': {'text': [[0, '羧基氧'], [0.5, 'CO₂ 的氧']], 'at': [20, -6], 'anchor': 'start'}, 'hyb': False},
        {'id': 'KO2', 'el': 'O', 'mol': 'K', 'pos': {'from': 'K', 'angle': [[0.05, -60], [0.45, -90]], 'len': [[0.05, 1.25], [0.45, 1.18]]}, 'xy': [[0, [0.6, -0.87]], [0.5, [1.6, -1.0]]], 'name': {'text': [[0, '羧基氧'], [0.5, 'CO₂ 的氧']], 'at': [20, 10], 'anchor': 'start'}, 'hyb': False}]
        + [{'id': 'H%d' % (i + 1), 'el': 'H', 'mol': 'S', 'pos': r4(mul(v, 1.09)), 'xy': q} for i, (v, q) in enumerate(zip(tetra([1, 0, 0], [0, 1, 0], 40), ([-1.9, 0], [-0.9, 1], [-0.9, -1])))],
    'bonds': [['K', 'KO1'], ['K', 'KO2'], ['CM', 'H1'], ['CM', 'H2'], ['CM', 'H3']],
    'electrons': [
        {'id': 's1a', 'at': {'A': 'pi:K-KO1', 'B': 'p:KO1'}}, {'id': 's1b', 'at': {'A': 'p:KO2', 'B': 'pi:K-KO2'}},
        {'id': 's2a', 'path': [[0.1, {'lp': 'KO1', 'dir': {'tri': 'K', 'nearer': ['CM', 'K']}}], [0.45, {'A': 'p:KO1@b', 'B': 'pi:K-KO1@b'}]], 'arrow': {'show': False}},
        {'id': 's2b', 'path': [[0.1, {'lp': 'KO2', 'dir': {'tri': 'K', 'nearer': ['CM', 'K']}}], [0.45, {'A': 'pi:K-KO2@b', 'B': 'p:KO2@b'}]], 'arrow': {'t': [0, 0.25], 'fall': 0.25}},
        {'id': 'o1', 'path': [[0.1, {'lp': 'KO1', 'dir': {'tri': 'K', 'farther': ['CM', 'K']}}], [0.45, {'lp': 'KO1', 'dir': {'along': ['K', 'KO1']}}]], 'settle': 0, 'arrow': {'show': False}},
        {'id': 'o2', 'path': [[0.1, {'lp': 'KO2', 'dir': {'tri': 'K', 'farther': ['CM', 'K']}}], [0.45, {'lp': 'KO2', 'dir': {'along': ['K', 'KO2']}}]], 'settle': 0, 'arrow': {'show': False}},
        {'id': 'k', 'path': [[0.05, 'bond:CM-K'], [0.45, 'lp:CM']], 'settle': 0.3, 'arrow': {'t': [0, 0.25], 'fall': 0.25}}],
    'resonance': [{'id': 'co2', 'forms': ['A', 'B'], 'weights': {'A': 0.5, 'B': 0.5}}],
    'pi': [{'id': 'a', 'atoms': ['KO1', 'K', 'KO2']}, {'id': 'b', 'atoms': ['KO1', 'K', 'KO2']}],
    'twoD': {'marks': {'KO2': {'charge': [10, 8]}, 'CM': {'charge': [10, -10], 'lp': [12, 0]}}},
    'say': [[0, '這是乙酸根。想把兩個碳都變成 CO₂，最直覺的做法是從中間切開。橘色箭頭：C–C 鍵的那對電子全部留給 CH₃，–COO⁻ 那一半用 O⁻ 的電子補成 CO₂。拉下面的滑桿切切看。'],
            [0.05, 'C–C 鍵斷的時候，兩個電子（橘色的雲）都留在甲基碳上。–COO⁻ 那一半的 O 把電子推進碳，變成筆直的 CO₂。'],
            [0.5, '切開了：−1 整個壓在一個碳上。這個碳只接著 H，沒有接著 C=O，沒有 π 雲可以分擔，這對電子哪裡也去不了。對照 0.6 的乙烷（pKa ≈ 50）：碳上的負電就是這麼不穩定，在水裡做不到。', 'red']],
    'energy': {'sketch': True, 'title': '能量（示意）：要爬多高', 'g0': 0, 'g1': 150, 'humps': [[0.75, 25, 0.12]], 'lo': -15, 'hi': 200, 'left': '乙酸根', 'right': 'CH₃⁻＋CO₂', 'endLab': '', 'badge': '大上坡'}}
save('1_cut.json', cut)


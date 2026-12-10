# forms/2.1_thioester.json: methyl acetate beside S-methyl thioacetate (whole molecules; nothing reacts). Lesson 2, step 1.
from geo import *
SAY = {'O': '一般的酯。單鍵的 O 有一對立著的孤電子對，大小和碳的桿子差不多，兩片雲連得好，它就一直往碳補電子：碳的空位（藍色虛線）被填掉一大半，不太想被別人攻擊。',
       'S': '硫酯：O 換成 S。S 的雲又大又鬆，和碳的桿子對不太上，補不太進去。所以碳的空位比酯的濃：比較缺電子，比較好被攻擊，旁邊 α 碳上的 H 也比較好拔。按「看它由哪些共振畫法組成」：酯的第二張是「次要」，硫酯的只剩「很小」。'}
def tab(x):
    S = x == 'S'; X = 'SX' if S else 'OX'
    nameX = '硫' if S else '單鍵的氧'
    atoms = [
        {'id': 'C0', 'el': 'C', 'mol': 'M', 'pos': [0, 0], 'xy': [0, 0], 'name': {'text': '羰基碳', 'at': [0, 40]}, 'hybAt': [18, 24], 'site': 0.7 if S else True},
        {'id': 'O1', 'el': 'O', 'mol': 'M', 'pos': {'from': 'C0', 'angle': 150, 'len': 1.22}, 'xy': [0, 1], 'name': {'text': '羰基氧', 'at': [-22, 4], 'anchor': 'end'}, 'hybAt': [-44, 26]},
        {'id': X, 'el': 'S' if S else 'O', 'mol': 'M', 'pos': {'from': 'C0', 'angle': 30, 'len': 1.76 if S else 1.34}, 'xy': [0.87, -0.5], 'name': {'text': nameX, 'at': [22, 12], 'anchor': 'start'}, 'hyb': False},
        {'id': 'CA', 'el': 'C', 'mol': 'M', 'sub': 'α', 'pos': {'from': 'C0', 'angle': 270, 'len': 1.5}, 'xy': [-0.87, -0.5], 'name': {'text': 'α 碳', 'at': [-22, 6], 'anchor': 'end'}, 'hybAt': [18, 26]},
        {'id': 'CB', 'el': 'C', 'mol': 'M', 'pos': {'from': X, 'angle': 110 if S else 95, 'len': 1.80 if S else 1.44}, 'xy': [1.74, 0], 'hybAt': [18, -18]}]
    for i, ph in enumerate((60, 180, 300)): atoms.append({'id': 'HA%d' % (i + 1), 'el': 'H', 'mol': 'M', 'pos': {'from': 'CA', 'tet': 'C0', 'phi': ph, 'len': 1.09}})
    for i, ph in enumerate((60, 180, 300)): atoms.append({'id': 'HB%d' % (i + 1), 'el': 'H', 'mol': 'M', 'pos': {'from': 'CB', 'tet': X, 'phi': ph, 'len': 1.09}})
    w = (0.93, 0.07) if S else (0.8, 0.2)
    t = {'label': '② 硫酯' if S else '① 一般的酯', 'type': '其他', 'equation': 'CH₃CO–SCH₃（沒有反應）' if S else 'CH₃CO–OCH₃（沒有反應）', 'charge': 0,
         'mols': [{'id': 'M', 'role': '受質', 'name': '硫代乙酸甲酯' if S else '乙酸甲酯'}], 'atoms': atoms,
         'bonds': [['C0', 'O1'], ['C0', X], ['C0', 'CA'], [X, 'CB']] + [['CA', 'HA%d' % i] for i in (1, 2, 3)] + [['CB', 'HB%d' % i] for i in (1, 2, 3)],
         'electrons': [{'id': 'pi1', 'at': {'N': 'pi:C0-O1', 'Z': 'p:O1'}}, {'id': 'pi2', 'at': {'N': 'p:' + X, 'Z': 'pi:C0-' + X}},
                       {'at': {'lp': 'O1', 'dir': {'tri': 'C0', 'side': 1}}}, {'at': {'lp': 'O1', 'dir': {'tri': 'C0', 'side': -1}}}, {'at': {'lp': X, 'dir': {'angle': 340 if S else 335}}}],
         'resonance': [{'forms': ['N', 'Z'], 'weights': {'N': w[0], 'Z': w[1]}}],
         'pi': [{'atoms': ['O1', 'C0', X]}], 'say': [[0, SAY[x]]], 'twoD': {'title': '2D 結構式', 'scale': 30, 'marks': {X: {'charge': [0, 15]}}}}
    return t
form = {'standard': 3, 'lang': 'zh', 'title': '為什麼是硫酯：S 推電子推得弱，C=O 比較「空」', 'hint': '上面換分子，比較碳上空位（藍色虛線）的濃淡；按住拖曳可以旋轉', 'view': {'yaw': -0.7, 'pitch': 0.5},
        'footer': '圈裡的數字是估計的電荷：每根 C–O 單鍵 O 拉走約 0.3、C=O 的 π 再偏約 0.2；C–S、C–C、C–H 當成不偏，再照共振畫法平均。照圈看，酯的碳反而比較正（+0.8），因為 O 還從單鍵拉走電子；可是別人的電子要進的是碳上的空位，所以這裡要看空位的濃淡，不是看圈。紫色箭頭也一樣，它只說雲偏向比較會搶電子的那一端。空位的濃淡是示意；S 的雲比較大、比較鬆，模型沒有畫出來。',
        'compare': {'kind': '分子', 'title': '只差一個原子：O 換成 S', 'names': ['乙酸甲酯', '硫代乙酸甲酯']}, 'tabs': [tab('O'), tab('S')]}
save('2.1_thioester.json', form)

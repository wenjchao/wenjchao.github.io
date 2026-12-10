# Notch：先分化的細胞以 Delta 活化鄰居的 Notch，鄰居暫不分化（neural tube、內耳）

## 內文
### Lateral inhibition：相鄰細胞起初相同

1. Proneural 基因（促進分化成神經元的基因）活性較高的細胞 → 表面 Delta（Notch 的 ligand）增加 → 活化鄰居的 Notch → 鄰居的 proneural 基因被抑制
2. 鄰居的 Delta 因此減少 → 回頭活化自己 Notch 的量減少 → 自己更容易分化
3. 結果：小差異被放大 → 送出 Delta 的細胞成為神經元，接收的鄰居保留為 progenitor，之後再分化

![Delta／Notch 放大相鄰細胞的小差異](../圖片/lateral-inhibition.png)

課堂實驗：阻斷人類 OSVZ progenitor 的 Notch → 提早分化成神經元

### 同一機制用在內耳：hair cell 與 supporting cell

- 內耳由 otic placode 形成，負責聽覺（auditory）與平衡（vestibular）；hair cell 的訊號經第八對腦神經送到 brainstem
- 聽覺的感覺組織：cochlea 裡的 organ of Corti → inner hair cell 一列、outer hair cell 三列，周圍是 supporting cell

![內耳的聽覺與平衡區、cochlea 橫切面，以及內外 hair cell 的排列](../圖片/inner-ear.png)

1. Sox2 陽性的 prosensory cell 中，Atoh1（＝Math1）較高的細胞 → 表面 Delta（此處為 Dll1、Jag2）增加 → 活化鄰居的 Notch
2. 鄰居：Notch → NICD → Hes → 抑制 Atoh1；Id 也抑制 Atoh1
3. Atoh1 維持較高 → hair cell；Atoh1 被抑制 → supporting cell

![相鄰兩個細胞透過 Atoh1、Delta、Notch／Hes 分成 hair cell 與 supporting cell](../圖片/hair-cell-notch.png)

### Notch 的作用隨細胞階段改變（小鼠突變研究）

- 規律：Notch 開著 → 細胞停在現在的階段；Notch 關掉 → 往下一個階段走（progenitor → neuroblast → 神經元）
- 例外：glioblast 的 Notch 開著 → astrocyte；關掉 → oligodendrocyte

| 細胞 | Notch 開啟 | Notch 關閉 |
|---|---|---|
| CNS progenitor | 維持 progenitor | 變成 neuroblast |
| Neuroblast | 維持 neuroblast | 開始分化成神經元 |
| Adult neural stem cell | 維持 stem cell | 產生新的神經元 |
| Glioblast | astrocyte | oligodendrocyte |

- 神經元開始分化後，成熟階段又需要 Notch
- Notch 的細胞內步驟見 [[訊號路徑：ligand 結合受體，經細胞內傳遞改變細胞|訊號路徑]]

![Notch 開啟與關閉在各細胞階段的去向](../圖片/gliogenesis.png)

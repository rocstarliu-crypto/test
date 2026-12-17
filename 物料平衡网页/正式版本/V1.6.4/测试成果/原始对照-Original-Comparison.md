# 回归对照结果
- 基准：old.html（SHA-256 035f5213f34d4e04…）
- 新版：new.html（SHA-256 fa7cd6434e4e5808…）

| 项目 | 总数 | 一致 | 不一致 |
|---|---:|---:|---:|
| 计算结果 | 7 | 7 | 0 |
| 极微量情形 | 1 | 1 | 0 |
| 操作场景 | 89 | 26 | 63 |
| Excel导出 | 12 | 6 | 6 |
| 页面内容 | 210 | 0 | 210 |
| 页面截图 | 210 | 0 | 210 |

**结论：489 项不一致。**

- [操作场景] `scen/A_出口改名.module.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.module.png`
    - 120 个像素不同，区域 (168, 21, 553, 70)
- [操作场景] `scen/A_出口改名.res_mat.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.res_overview.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.res_p4.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.module.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.module.png`
    - 120 个像素不同，区域 (168, 21, 553, 70)
- [操作场景] `scen/A_反应尾气比例.res_mat.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.res_overview.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.res_p4.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_待分配名称.module.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_待分配名称.module.png`
    - 120 个像素不同，区域 (168, 21, 553, 70)
- [Excel导出] `xlsx/d16h0.json`
    - [0]/rows[4][3]: 0.3333333333333333 → 0.33
    - [0]/rows[4][7]: 0.5355688460634548 → 0.54
    - [0]/rows[4][8]: 160.67065381903643 → 160.67
    - [0]/rows[5][3]: 0.27978288847854066 → 0.28
- [Excel导出] `xlsx/d1zrf.json`
    - [0]/rows[8][7]: 2970.198546387092 → 2970.2
    - [0]/rows[8][8]: 2970.198546387092 → 2970.2
    - [0]/rows[9][7]: 0.7452000000000842 → 0.75
    - [0]/rows[9][8]: 0.7452000000000842 → 0.75
- [Excel导出] `xlsx/d2klqi.json`
    - [0]/rows[4][7]: 576.8221960038542 → 576.82
    - [0]/rows[4][8]: 173.04665880115624 → 173.05
    - [0]/rows[5][7]: 0.08599692813313102 → 0.09
    - [0]/rows[5][8]: 0.025799078439939307 → 0.03
- [Excel导出] `xlsx/d5cons.json`
    - [0]/rows[4][3]: 4.244545454545455 → 4.24
    - [0]/rows[4][7]: 60.604994124774805 → 60.6
    - [0]/rows[4][8]: 19999.648061175685 → 19999.65
    - [0]/rows[5][3]: 4.202100000000001 → 4.2
- [Excel导出] `xlsx/d5x218.json`
    - [1]/rows[4][3]: 53.33333333333333 → 53.33
    - [1]/rows[4][4]: 53.33333333333333 → 53.33
    - [1]/rows[5][3]: 8.695652173913043 → 8.7
    - [1]/rows[5][4]: 8.695652173913043 → 8.7
- [Excel导出] `xlsx/d6e0cv.json`
    - [1]/rows[4][3]: 62.222222222222214 → 62.22
    - [1]/rows[4][4]: 62.222222222222214 → 62.22
    - [1]/rows[5][3]: 8.695652173913043 → 8.7
    - [1]/rows[5][4]: 8.695652173913043 → 8.7
- [页面内容] `html/d16h0__res_batch_batch.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_batch_year.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_dest_batch.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_dest_year.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_element_batch.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_element_year.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_mat.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_nums.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_overview_batch.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_overview_year.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_p4_batch.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_p4_year.html`
    - 第 399 字符起不同：'3</small></div></div>\n <div class="compa' → '4</small></div></div>\n <div class="compa'
- [页面截图] `png/d16h0__res_batch_batch.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_batch_year.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_dest_batch.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_dest_year.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_element_batch.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_element_year.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_mat.png`
    - 9007 个像素不同，区域 (168, 21, 873, 861)
- [页面截图] `png/d16h0__res_nums.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_overview_batch.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_overview_year.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_p4_batch.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_p4_year.png`
    - 120 个像素不同，区域 (168, 21, 455, 70)
- [操作场景] 另有 51 项未列出
- [页面内容] 另有 198 项未列出
- [页面截图] 另有 198 项未列出

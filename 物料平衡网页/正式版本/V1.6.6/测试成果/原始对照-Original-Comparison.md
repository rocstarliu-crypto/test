# 回归对照结果
- 基准：old.html（SHA-256 61588013ba472e10…）
- 新版：new.html（SHA-256 4a70681884f2df12…）

| 项目 | 总数 | 一致 | 不一致 |
|---|---:|---:|---:|
| 计算结果 | 7 | 6 | 1 |
| 极微量情形 | 1 | 0 | 1 |
| 操作场景 | 89 | 25 | 64 |
| Excel导出 | 12 | 11 | 1 |
| 页面内容 | 210 | 0 | 210 |
| 页面截图 | 210 | 0 | 210 |

**结论：487 项不一致。**

- [计算结果] `solve/d2klqi.json`
    - /byCat/fugitive/s_h2so4: 0.09878025688533637 → 0.09869256936412621
    - /byCat/liquidwaste/s_h2so4: 19.310726914580993 → 19.310855227950565
    - /byCat/product/s_h2so4: 0.0001 → 5.810905449487362e-05
    - /byCat/wastewater/s_h2so4: 0.19039282853367392 → 0.19039409363081294
- [极微量情形] `micro/micro.json`
    - /d16h0@0.000001/blocked: 'True' → 'False'
    - /d16h0@0.000001/problems: 长度 2 → 0
    - /d16h0@0.000001/totalIn: 0.00019999999999999998 → 0.00018393486654356218
    - /d16h0@0.000001/totalOut: 9.8e-05 → 0.00018393486654356218
- [操作场景] `scen/A_出口改名.module.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.module.png`
    - 页面尺寸 (1440, 1585) → (1440, 1551)
- [操作场景] `scen/A_出口改名.res_mat.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.res_overview.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.res_p4.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.module.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.module.png`
    - 页面尺寸 (1440, 1585) → (1440, 1551)
- [操作场景] `scen/A_反应尾气比例.res_mat.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.res_overview.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.res_p4.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_待分配名称.module.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_待分配名称.module.png`
    - 页面尺寸 (1440, 1585) → (1440, 1551)
- [Excel导出] `xlsx/d2klqi.json`
    - [3]/rows[83][5]: 97.55 → 97.56
    - [3]/rows[85][5]: 0.01 → 0
    - [13]/rows[17][8]: '乙酸乙酯 97.55%；水 0.97%；乙醚 0.94%；乙醇 0.52%；硫酸 0.01%' → '乙酸乙酯 97.56%；水 0.97%；乙醚 0.94%；乙醇 0.52%；硫酸 0%'
    - [20]/rows: 长度 143 → 141
- [页面内容] `html/d16h0__res_batch_batch.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_batch_year.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_dest_batch.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_dest_year.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_element_batch.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_element_year.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_mat.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_nums.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_overview_batch.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_overview_year.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_p4_batch.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面内容] `html/d16h0__res_p4_year.html`
    - 第 399 字符起不同：'5</small></div></div>\n <div class="compa' → '6</small></div></div>\n <div class="compa'
- [页面截图] `png/d16h0__res_batch_batch.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_batch_year.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_dest_batch.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_dest_year.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_element_batch.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_element_year.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_mat.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_nums.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_overview_batch.png`
    - 页面尺寸 (1440, 2321) → (1440, 2315)
- [页面截图] `png/d16h0__res_overview_year.png`
    - 页面尺寸 (1440, 2321) → (1440, 2315)
- [页面截图] `png/d16h0__res_p4_batch.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [页面截图] `png/d16h0__res_p4_year.png`
    - 118 个像素不同，区域 (168, 21, 455, 70)
- [操作场景] 另有 52 项未列出
- [页面内容] 另有 198 项未列出
- [页面截图] 另有 198 项未列出

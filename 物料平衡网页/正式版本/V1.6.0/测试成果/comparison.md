# 回归对照结果
- 基准：old.html（SHA-256 8d4d66f90728cbf9…）
- 新版：new.html（SHA-256 9d7e6bd0958023a3…）

| 项目 | 总数 | 一致 | 不一致 |
|---|---:|---:|---:|
| 计算结果 | 7 | 6 | 1 |
| 极微量情形 | 1 | 1 | 0 |
| 操作场景 | 89 | 14 | 75 |
| Excel导出 | 12 | 11 | 1 |
| 页面内容 | 210 | 0 | 210 |
| 页面截图 | 210 | 0 | 210 |

**结论：497 项不一致。**

- [计算结果] `solve/d1zrf.json`
    - /feedList[2]/name: '水解用水（试分）' → '水解用水'
    - /feedList[4]/name: '水洗用水（试分）' → '水洗用水'
    - /units[2]/feeds[0]/name: '水解用水（试分）' → '水解用水'
    - /units[2]/mx/cols[0]/title: '水解用水（试分）' → '水解用水'
- [操作场景] `scen/A_出口改名.R.json`
    - /feedList[2]/name: '水解用水（试分）' → '水解用水'
    - /feedList[4]/name: '水洗用水（试分）' → '水洗用水'
    - /units[2]/feeds[0]/name: '水解用水（试分）' → '水解用水'
    - /units[2]/mx/cols[0]/title: '水解用水（试分）' → '水解用水'
- [操作场景] `scen/A_出口改名.module.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [操作场景] `scen/A_出口改名.module.png`
    - 页面尺寸 (1440, 1788) → (1440, 1622)
- [操作场景] `scen/A_出口改名.res_mat.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [操作场景] `scen/A_出口改名.res_overview.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [操作场景] `scen/A_出口改名.res_p4.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [操作场景] `scen/A_反应尾气比例.R.json`
    - /feedList[2]/name: '水解用水（试分）' → '水解用水'
    - /feedList[4]/name: '水洗用水（试分）' → '水洗用水'
    - /units[2]/feeds[0]/name: '水解用水（试分）' → '水解用水'
    - /units[2]/mx/cols[0]/title: '水解用水（试分）' → '水解用水'
- [操作场景] `scen/A_反应尾气比例.module.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [操作场景] `scen/A_反应尾气比例.module.png`
    - 页面尺寸 (1440, 1788) → (1440, 1622)
- [操作场景] `scen/A_反应尾气比例.res_mat.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [操作场景] `scen/A_反应尾气比例.res_overview.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [操作场景] `scen/A_反应尾气比例.res_p4.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [Excel导出] `xlsx/d1zrf.json`
    - [0]/rows[8][1]: '水解用水（试分）' → '水解用水'
    - [0]/rows[12][1]: '水洗用水（试分）' → '水洗用水'
    - [2]/rows[14][1]: '进料：水解用水（试分）' → '进料：水解用水'
    - [2]/rows[24][1]: '进料：水洗用水（试分）' → '进料：水洗用水'
- [页面内容] `html/d16h0__res_batch_batch.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_batch_year.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_dest_batch.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_dest_year.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_element_batch.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_element_year.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_mat.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_nums.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_overview_batch.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_overview_year.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_p4_batch.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面内容] `html/d16h0__res_p4_year.html`
    - 第 397 字符起不同：'5.1.1</small></div></div>\n <div class="c' → '6.0</small></div></div>\n <div class="com'
- [页面截图] `png/d16h0__res_batch_batch.png`
    - 页面尺寸 (1440, 1061) → (1440, 1038)
- [页面截图] `png/d16h0__res_batch_year.png`
    - 页面尺寸 (1440, 1061) → (1440, 1038)
- [页面截图] `png/d16h0__res_dest_batch.png`
    - 页面尺寸 (1440, 953) → (1440, 930)
- [页面截图] `png/d16h0__res_dest_year.png`
    - 页面尺寸 (1440, 953) → (1440, 930)
- [页面截图] `png/d16h0__res_element_batch.png`
    - 页面尺寸 (1440, 1197) → (1440, 1174)
- [页面截图] `png/d16h0__res_element_year.png`
    - 页面尺寸 (1440, 1197) → (1440, 1174)
- [页面截图] `png/d16h0__res_mat.png`
    - 页面尺寸 (1440, 984) → (1440, 961)
- [页面截图] `png/d16h0__res_nums.png`
    - 页面尺寸 (1440, 1503) → (1440, 1480)
- [页面截图] `png/d16h0__res_overview_batch.png`
    - 页面尺寸 (1440, 2340) → (1440, 2301)
- [页面截图] `png/d16h0__res_overview_year.png`
    - 页面尺寸 (1440, 2340) → (1440, 2301)
- [页面截图] `png/d16h0__res_p4_batch.png`
    - 页面尺寸 (1440, 1341) → (1440, 1318)
- [页面截图] `png/d16h0__res_p4_year.png`
    - 页面尺寸 (1440, 1341) → (1440, 1318)
- [操作场景] 另有 63 项未列出
- [页面内容] 另有 198 项未列出
- [页面截图] 另有 198 项未列出

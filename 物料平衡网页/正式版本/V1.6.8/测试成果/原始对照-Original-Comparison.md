# 回归对照结果
- 基准：EIA_Material_Balance_V1.6.6_Project_A.html（SHA-256 4a70681884f2df12…）
- 新版：candidate.html（SHA-256 a29196770db500ec…）

| 项目 | 总数 | 一致 | 不一致 |
|---|---:|---:|---:|
| 计算结果 | 7 | 4 | 3 |
| 极微量情形 | 1 | 0 | 1 |
| 操作场景 | 89 | 25 | 64 |
| Excel导出 | 12 | 6 | 6 |
| 页面内容 | 210 | 0 | 210 |
| 页面截图 | 210 | 0 | 210 |

**结论：494 项不一致。**

- [计算结果] `solve/d16h0.json`
    - 新版缺少此项
- [计算结果] `solve/d5x218.json`
    - 新版缺少此项
- [计算结果] `solve/d6e0cv.json`
    - 新版缺少此项
- [极微量情形] `micro/micro.json`
    - /d16h0@0.000001: 缺失
    - /d16h0@0.00001: 缺失
    - /d16h0@0.001: 缺失
    - /d16h0@1: 缺失
- [操作场景] `scen/A_出口改名.module.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.module.png`
    - 页面尺寸 (1440, 1551) → (1440, 1688)
- [操作场景] `scen/A_出口改名.res_mat.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.res_overview.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_出口改名.res_p4.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.module.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.module.png`
    - 页面尺寸 (1440, 1551) → (1440, 1688)
- [操作场景] `scen/A_反应尾气比例.res_mat.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.res_overview.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_反应尾气比例.res_p4.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_待分配名称.module.html`
    - 第 399 字符起不同：'6</small></div></div>\n <div class="compa' → '8</small></div></div>\n <div class="compa'
- [操作场景] `scen/A_待分配名称.module.png`
    - 页面尺寸 (1440, 1551) → (1440, 1688)
- [Excel导出] `xlsx/d16h0.filename`
    - 导出文件名 示例装置-物料平衡.xlsx → None
- [Excel导出] `xlsx/d16h0.json`
    - 新版缺少此项
- [Excel导出] `xlsx/d5x218.filename`
    - 导出文件名 验收  100 t 母液分离-物料平衡.xlsx → None
- [Excel导出] `xlsx/d5x218.json`
    - 新版缺少此项
- [Excel导出] `xlsx/d6e0cv.filename`
    - 导出文件名 验收  110 t 母液分离-物料平衡.xlsx → None
- [Excel导出] `xlsx/d6e0cv.json`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_batch_batch.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_batch_year.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_dest_batch.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_dest_year.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_element_batch.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_element_year.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_mat.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_nums.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_overview_batch.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_overview_year.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_p4_batch.html`
    - 新版缺少此项
- [页面内容] `html/d16h0__res_p4_year.html`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_batch_batch.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_batch_year.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_dest_batch.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_dest_year.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_element_batch.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_element_year.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_mat.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_nums.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_overview_batch.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_overview_year.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_p4_batch.png`
    - 新版缺少此项
- [页面截图] `png/d16h0__res_p4_year.png`
    - 新版缺少此项
- [操作场景] 另有 52 项未列出
- [页面内容] 另有 198 项未列出
- [页面截图] 另有 198 项未列出

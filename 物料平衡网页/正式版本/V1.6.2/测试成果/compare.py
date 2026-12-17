#!/usr/bin/env python3
"""物料平衡网页 回归对照程序
用法: python3 compare.py <基准快照目录> <新版快照目录> [--report 报告.md]
对照项目：
  1. solve   各装置完整计算结果（数值允许 1e-9 相对/绝对误差，仅用于消除机器浮点误差）
  2. micro   极微量情形（含已知会被阻断的情形，提示文字必须一致）
  3. xlsx    Excel导出各工作表内容（同上数值误差）
  4. html    各页面结构与文字（必须逐字一致）
  5. png     各页面整页截图（逐像素对照，给出差异像素数与区域）
任何一项不一致都会列出，退出码为 1。
"""
import json, sys, os, math
from PIL import Image, ImageChops
import numpy as np

TOL = 1e-9


def load(p):
    with open(p, encoding='utf8') as f:
        return json.load(f)


def deep_diff(a, b, path='', out=None, limit=20):
    """数值容差的深度比较，返回差异描述列表"""
    out = [] if out is None else out
    if len(out) >= limit:
        return out
    if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool) and not isinstance(b, bool):
        if not (math.isclose(a, b, rel_tol=TOL, abs_tol=TOL)):
            out.append(f'{path}: {a} → {b}')
        return out
    if type(a) != type(b):
        out.append(f'{path}: 类型不同 {type(a).__name__} → {type(b).__name__}')
        return out
    if isinstance(a, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a:
                out.append(f'{path}/{k}: 新增')
            elif k not in b:
                out.append(f'{path}/{k}: 缺失')
            else:
                deep_diff(a[k], b[k], f'{path}/{k}', out, limit)
            if len(out) >= limit:
                break
    elif isinstance(a, list):
        if len(a) != len(b):
            out.append(f'{path}: 长度 {len(a)} → {len(b)}')
        for i, (x, y) in enumerate(zip(a, b)):
            deep_diff(x, y, f'{path}[{i}]', out, limit)
            if len(out) >= limit:
                break
    else:
        if a != b:
            out.append(f'{path}: {str(a)[:60]!r} → {str(b)[:60]!r}')
    return out


def read(path):
    with open(path, 'rb') as f:
        return f.read()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    rep = None
    if '--report' in sys.argv:
        rep = sys.argv[sys.argv.index('--report') + 1]
        args = [a for a in args if a != rep]
    A, B = args[0], args[1]
    ma, mb = load(f'{A}/manifest.json'), load(f'{B}/manifest.json')
    fa, fb = ma['files'], mb['files']
    names = {d['id']: d['name'] for d in ma.get('devices', [])}
    lines, fails = [], 0
    def log(s=''):
        lines.append(s)

    log(f'# 回归对照结果')
    log(f'- 基准：{ma["html"]}（SHA-256 {ma["htmlSha256"][:16]}…）')
    log(f'- 新版：{mb["html"]}（SHA-256 {mb["htmlSha256"][:16]}…）')
    log('')

    cats = {}
    for k in sorted(set(fa) | set(fb)):
        cats.setdefault(k.split('/')[0], []).append(k)

    summary = []
    details = []
    for cat in ['solve', 'micro', 'scen', 'xlsx', 'html', 'png']:
        keys = cats.get(cat, [])
        same = diff = 0
        bad = []
        for k in keys:
            if k.endswith('.filename'):
                if fa.get(k) != fb.get(k):
                    diff += 1; bad.append((k, [f'导出文件名 {fa.get(k)} → {fb.get(k)}']))
                else:
                    same += 1
                continue
            if k not in fa:
                diff += 1; bad.append((k, ['新版多出此项'])); continue
            if k not in fb:
                diff += 1; bad.append((k, ['新版缺少此项'])); continue
            if fa[k] == fb[k]:
                same += 1; continue
            # 哈希不同：按类别决定是否容忍
            if (cat in ('solve', 'micro', 'xlsx')) or (cat == 'scen' and k.endswith('.json')):
                d = deep_diff(json.loads(read(f'{A}/{k}')), json.loads(read(f'{B}/{k}')))
                if not d:
                    same += 1  # 仅浮点误差
                    continue
                diff += 1; bad.append((k, d))
            elif k.endswith('.png'):
                ia, ib = Image.open(f'{A}/{k}').convert('RGB'), Image.open(f'{B}/{k}').convert('RGB')
                if ia.size != ib.size:
                    diff += 1; bad.append((k, [f'页面尺寸 {ia.size} → {ib.size}'])); continue
                dm = np.array(ImageChops.difference(ia, ib)).sum(axis=2) > 0
                diff += 1; bad.append((k, [f'{int(dm.sum())} 个像素不同，区域 {ImageChops.difference(ia, ib).getbbox()}']))
            else:  # html
                ta, tb = read(f'{A}/{k}').decode('utf8'), read(f'{B}/{k}').decode('utf8')
                i = next((n for n, (x, y) in enumerate(zip(ta, tb)) if x != y), min(len(ta), len(tb)))
                diff += 1; bad.append((k, [f'第 {i} 字符起不同：{ta[i:i+40]!r} → {tb[i:i+40]!r}']))
        label = {'solve': '计算结果', 'micro': '极微量情形', 'scen': '操作场景', 'xlsx': 'Excel导出', 'html': '页面内容', 'png': '页面截图'}[cat]
        summary.append((label, len(keys), same, diff))
        for k, d in bad:
            details.append((label, k, d))
        fails += diff

    log('| 项目 | 总数 | 一致 | 不一致 |')
    log('|---|---:|---:|---:|')
    for l, n, s, d in summary:
        log(f'| {l} | {n} | {s} | {d} |')
    log('')
    if fails == 0:
        log('**结论：全部一致。**')
    else:
        log(f'**结论：{fails} 项不一致。**')
        log('')
        shown = {}
        for label, k, d in details:
            shown[label] = shown.get(label, 0) + 1
            if shown[label] > 12:
                continue
            log(f'- [{label}] `{k}`')
            for x in d[:4]:
                log(f'    - {x}')
        for label, c in shown.items():
            if c > 12:
                log(f'- [{label}] 另有 {c-12} 项未列出')
    text = '\n'.join(lines)
    print(text)
    if rep:
        with open(rep, 'w', encoding='utf8') as f:
            f.write(text + '\n')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()

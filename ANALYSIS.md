# re:Form Kingdom 全量提取可行性分析

目标站点: https://reformkingdom.felfhenor.com/game
当前版本: v0.16.3+3.ga220d245 (来自 /version.json)
分析时间: 2026-11-28

## 一、结论

**能全量提取，而且比"扒静态资源"更彻底——这站点的 sourcemap 全开，可以直接还原出原始 TypeScript/HTML 源码。**

三点判定：

1. 纯客户端 Angular SPA，无 SSR。`/game`、`/sitemap.xml`、任意不存在路径都返回同一份 19,992 字节的 index.html（SPA fallback），没有任何动态后端页面。
2. 游戏逻辑与全部数据都在前端：数据走 `./json/all.json`(1.0 MB) + `./json/all-maps.json`(483 KB)，美术走图集 `art/spritesheets/*.webp` + 索引 `art/spritesheets/all.json`，存档在 localStorage（代码里 11 处 localStorage，0 处 API 调用，0 个 /api 路由，没有任何游戏状态依赖服务器）。
3. 131 个 JS 文件末尾带 `//# sourceMappingURL=`，`.js.map` 对外返回 200 + application/json，map 内含 `sourcesContent`（原文内联）——服务器把源码一起发布了。

## 二、已实际跑完的提取结果

产物都在本目录下，可离线复现（脚本见 tools/）。

| 类别 | 文件数 | 体积 |
| --- | --- | --- |
| JS 代码（main + 137 个 chunk） | 138 | 3.40 MB |
| 游戏数据 JSON（all.json / all-maps.json） | 2 | 1.42 MB |
| UI 贴图 png（splash / texture） | 4 | 1.42 MB |
| 字体 woff2 + ttf | 10 | 872 KB |
| 战斗背景 webp（43 张场景图） | 43 | 798 KB |
| 精灵图集 webp（14 张 atlas） | 14 | 437 KB |
| CSS | 1 | 231 KB |
| 图集索引 JSON | 1 | 79 KB |
| 王国图标 png | 14 | 50 KB |
| 站点图标 / manifest / 入口 HTML / version.json | 10 | 74 KB |
| **镜像合计** | **237** | **8.78 MB** |
| sourcemap 原始文件（.js.map） | 131 | 24.3 MB |
| **还原源码** | **1,059**（882 个 .ts + 177 个 .html） | **4.09 MB** |

缺失只有 5 条，全是站点上本来就不存在的路径（被判 SPA fallback）：`/web-app-manifest-192x192.png`、`/web-app-manifest-512x512.png`（真实路径在 `/favicon/` 下）、`/asset/kingdom/icon.png`、`/asset/kingdom/swal2-icon-show|hide.png`。

## 三、文件名是怎么"点得全"的

静态站点没有目录列表（`/asset/`、`/json/`、`/art/` 一律回 index.html），必须从代码反推名字。四个动态命名点：

| 模式 | 数量 | 枚举方式 |
| --- | --- | --- |
| `chunk-<hash>.js` | 137 | 从入口出发反复收集 chunk 引用，做闭包直到不再出现新文件名（4 轮收敛） |
| `art/spritesheets/<name>.webp` | 14 | 取 `art/spritesheets/all.json` 的顶层键 |
| `art/nodebg/<id>.webp` | 43 | 递归扫 all.json / all-maps.json 的 background、nodeBackground 字段 |
| `asset/kingdom/<icon>.png` | 14 | 抓代码里 icon 常量 + 导航键逐个试；响应 image/png 即命中，19,992 字节 html 即 404 |

有源码之后就不用盲猜了：以后跟版直接读源码里的路径模板。

## 四、复现命令

```bash
# 1) 静态镜像（自动 chunk 闭包 + 字体 + 图集 + 背景 + 图标枚举）
node tools/extract.mjs site

# 2) 源码还原（下载全部 .js.map，按 sourcesContent 写回 src/ 树）
node tools/pull-sources.mjs site src
```

两个脚本零依赖，Node 18+ 直接跑；`extract.mjs` 会把每个请求的命中/回落写进 `site/extract-report.json`。

## 五、边界与坑

1. **7 个 chunk 没有 map**：chunk-C-OHt66b2 / chunk-Bxu_eLnc / chunk-CVxzsurF2 / chunk-DFEMl5RL / chunk-DVxp4Myo2 / chunk-gQq25AR_ / chunk-H_jPgGWE2 的 .map 回落成 index.html，属 vendor/Pixi 相关打包块。核心玩法代码 100% 有源码。
2. **不能直接 rebuild**：还原出 src/app 完整树 + src/main.ts + src/environments，但没有 package.json、angular.json、构建脚本、assets/ 目录。要编译得自己补工程壳，或走运行时覆盖层、给编译产物打补丁。
3. **跟版成本**：chunk 文件名带 contenthash，每次更新全变。镜像与源码都要重跑脚本；建议以 version.json 的 raw 字段做基线（本次 v0.16.3-3-ga220d245）。
4. **没有音频文件**：全站无 audio/、无 .ogg、无 AudioContext，网页版 SFX 只在代码里留了名字（ui-click 之类），别去找音源。
5. **资产版权**：美术、字体、文案归 Felfhenor。个人汉化/研究可以，别把整包美术重新分发。
6. **robots.txt 带 Cloudflare Content-Signal**（search=yes, ai-train=no），作者不希望内容进训练集；本地自用镜像不涉及，但别做成公开镜像站。

## 六、对汉化的落点（顺带结论）

- **数据层文案（最大头）**：site/json/all.json 里 name 2140 条、description 1413 条、combatMessage 280 条，加 flavor/lore 等约 3,500+ 条，可机翻 + 人工校对；道具/技能/怪物/配方全在这张表。
- **界面文案**：177 个 .html 模板（约 6,900 个英文词元）+ TS 内联字符串，属界面壳文案，散在各 component。
- **推荐路线**：数据层直改 json/all.json（零风险、可增量）；界面层优先做运行时覆盖层（DOM 文本映射），因为模板已编译进 chunk，直接改需要重打包或用 sourcemap 定位偏移打补丁。

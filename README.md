# re:Form Kingdom 简体中文汉化

> 网页游戏 [re:Form Kingdom](https://reformkingdom.felfhenor.com/game) 的非官方简体中文汉化层。
> 已获原作者 Felfhenor 授权发布。

**在线试玩**：https://linlei0102.github.io/reform-kingdom-zh/

## 功能

| 层 | 内容 | 覆盖率 |
| --- | --- | --- |
| 数据层 | 物品、技能、区域、遭遇等长文本 | 100% |
| 界面层 | 页面全部显示文本（DOM 运行时替换） | 100% |
| 地图标签 | WebGL 画布上的地名与状态（字形动态渲染） | 100% |
| 更新日志 | 33 个版本 735 条记录 | 100% |

词条规模：界面 **5,500+** 条、数据 **1,436** 条、句式规则 **400+** 条。

## 特性

- **运行时汉化层**：不改动游戏逻辑，跟版成本低
- **中文搜索**：冒险日志、图鉴、配方搜索支持直接输入中文（内部反查英文原文）
- **装备名合成**：程序生成的复合名（`Golden Miremetal Pristine Ring`）按词块拼装，335/335 全覆盖
- **中文英雄名**：输入框已适配，附带字符安全过滤，不影响存档读取
- **增量跟版**：游戏更新后四步重建，只补新增词条

## 部署

`dist/` 是完整的静态站点，可直接托管：

```bash
# 本地预览
node tools/serve-static.mjs dist 8099
# 打开 http://127.0.0.1:8099
```

### GitHub Pages

推送后在仓库 Settings → Pages 选择分支根目录即可。`dist/index.html` 已使用相对路径 `base href="./"`，子路径部署无需额外配置；路由为 hash 模式，亦无需 SPA fallback。

### Cloudflare Pages / Netlify

构建命令留空，输出目录填 `dist`。

## 目录结构

```
dist/            可直接部署的静态站点（含汉化）
zh/
  layer.js       运行时汉化层（DOM + 规则引擎 + 画布钩子）
  dict/
    dom.zh.json      界面词条
    data.zh.json     数据层词条
    changelog.zh.json 更新日志词条
tools/
  mirror.mjs     全量镜像上游静态资源 → site/
  reapply.mjs    重新注入翻译钩子到 bundle（chunk 名会变）
  sync.mjs       抽取候选文本并对齐词条
  build-static.mjs  生成 dist/
  changelog.mjs  生成中文更新日志
  serve-static.mjs  本地静态预览
server/          本地开发代理（可选，用于回源与未命中收集）
```

## 跟版流程

```bash
node tools/mirror.mjs      # 1. 拉取上游最新资源
node tools/reapply.mjs     # 2. 重新注入 bundle 钩子
node tools/sync.mjs        # 3. 对齐词条（列出新增待译）
node tools/build-static.mjs # 4. 生成可部署的 dist/
```

注入点靠**内容特征**定位，不写死文件名（chunk 带内容 hash，每次构建都会变）。同一逻辑可能被打进多个 chunk，脚本会遍历全部副本。

## 已知限制

- mod.io 远端返回的模组描述由服务器提供，无法汉化
- 玩家自制模组的文本不翻译
- 品牌名（`re:Form Kingdom`）保留原文

## 致谢

- 游戏作者 **Felfhenor**：允许发布本地化版本
- 译者：本项目贡献者

## 许可

汉化层代码与译文采用 MIT 许可。游戏本体版权归原作者所有，本仓库不分发游戏源文件。
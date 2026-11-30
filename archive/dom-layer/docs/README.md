# DOM 覆盖层归档（v0.17.0 及更早）

本目录是 **v0.18 之前**的汉化方案，已于 2026-11 归档，不再维护。

## 为什么退役

游戏在 v0.18 把所有硬编码文本改成了 i18n 键：

```
v0.17  界面里是 "Resume Game"      → DOM 层查字典，替换成「继续游戏」
v0.18  界面里是 "home.resumeGame"  → 字典里没有这个键，DOM 层无从下手
```

文本不再以英文形式出现在 DOM 中，覆盖层失去了作用对象。官方同时提供了
i18n 模组体系（`mod.yml` + `i18n/*.yml`），这才是正确路线。

## 内容

```
src/runtime/layer.js        运行时覆盖层（约 76 KB）
src/runtime/layer.css       注入样式
src/runtime/start-zh.cmd    本地启动脚本
src/tools/                  数据层提取、bundle 注入、词典同步等工具
docs/                       说明文档
```

## 它做过什么

| 机制 | 说明 |
| --- | --- |
| 字典替换 | 6,107 条 UI 词条，MutationObserver 监听 DOM 变化 |
| 规则引擎 | 408 条正则处理动态文本（日期、数量、属性加成） |
| 数据层补丁 | 1,451 个字段，直接改 `json/all.json` 的 description |
| bundle 注入 | 地图标签走 PixiJS 字形图集，只能注入 `__zhT()` |
| 中文搜索 | `__zhMatch()` 把中文反查成英文再匹配 |

## 还可能有用的一点

**中文搜索**。当前的 i18n 模组做不到：搜索谓词比对的是数据里的英文
`name`，而模组只能提供译文、不能改代码。这个覆盖层用反向索引解决了它，
实现细节见 `docs/SEARCH.md`。

## v0.17.0 的完整构建产物

没放在这里（79 MB），仍在 git 历史中：

```bash
git log --oneline --all -- dist | head
git checkout <v0.17 最后一个提交> -- dist
```

对应提交是 `fdd7156`（`fix: 改 Angular locale 日期格式为中文`）。

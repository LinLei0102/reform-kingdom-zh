# mod.io 上传资料

## 1. Mod name

```
Simplified Chinese (简体中文)
```

备选（更短，卡片上更整齐）：

```
Simplified Chinese
```

---

## 2. Summary（一句话，显示在列表页）

```
Full Simplified Chinese translation — UI, items, skills, monsters, map nodes and all combat messages. 简体中文完整汉化。
```

备选：

```
完整简体中文汉化：界面、物品、技能、怪物、地图节点与全部战斗文本。
```

---

## 3. Homepage

```
https://github.com/LinLei0102/reform-kingdom-zh
```

---

## 4. Profile URL（一般自动生成，无需手填）

```
https://mod.io/g/reform-kingdom/m/simplified-chinese
```

如果重名被占用，可加后缀：`simplified-chinese-zh-cn`

---

## 5. Description（富文本，支持 Markdown）

```markdown
# 简体中文汉化 / Simplified Chinese

re:Form Kingdom 的完整简体中文翻译，基于游戏官方 i18n 模组系统（v0.18+）。

A complete Simplified Chinese translation for re:Form Kingdom, built on the official i18n mod system (v0.18+).

---

## 安装 / Installation

1. 在 Mods 面板订阅本模组
   *Subscribe to this mod from the in-game Mods panel*
2. 进入 **选项 → 语言**，选择「简体中文」
   *Go to **Options → Language** and pick 简体中文*
3. 游戏会保存并重新加载
   *The game saves and reloads automatically*

翻译模组**作为语言生效**，不需要加入某一轮游戏，**不影响存档**。

Translation mods act as a language — they are **not** added to a run and **do not touch your savefile**.

---

## 覆盖范围 / Coverage

| 部分 | 条目 |
| --- | --- |
| 界面文本 UI | 2,059 行 |
| 地图节点 Map nodes | 132 |
| 内容文本 Content | 2,140 条（36 个类型）|

包含物品、装备、技能、天赋、怪物、职业、任务、成就、敕令、委托、
生产技能、状态效果、以及**全部战斗日志与技能消息**。

Covers items, equipment, skills, perks, monsters, jobs, tasks, achievements,
edicts, commissions, tradeskills, status effects, and **all combat log messages**.

游戏内 **Mods → Check Translation** 可自行核对：

*In-game **Mods → Check Translation** lets you verify:*

- 问题 Problems: 0
- 与英文相同 Same as English: 7（占位符模板与品牌名，属正常）

那 7 条是纯拼接模板（如 `{{ count }}x {{ item }}`）和 Steam / Discord 品牌名，
翻译会破坏组合逻辑，因此有意保留英文。

Those 7 are pure concatenation templates and brand names — translating them
would break composition, so they stay in English on purpose.

---

## 已知限制 / Known limitations

- **搜索框需要输入英文**。游戏的搜索逻辑比对数据里的英文原名，模组无法改代码。
  *Search boxes require English input — the filter compares against the raw English names and mods can't add code.*

- 已写入冒险日志的文本不会因中途切换语言而重新翻译（引擎行为）。
  *Text already written to the adventure log won't re-translate if you switch language mid-run (engine behaviour).*

---

## 反馈 / Feedback

遇到漏翻、错译或用词建议，欢迎在 GitHub 提 issue，或在本模组页面留言。

Found a missing line, a mistranslation, or have a wording suggestion?
Open an issue on GitHub or leave a comment here.

- GitHub: https://github.com/LinLei0102/reform-kingdom-zh
- 更新日志 / Changelog: 见仓库 README

---

## 致谢 / Credits

翻译与构建脚本：LinLei0102
游戏与 i18n 体系：felfhenor

Translation and build scripts by LinLei0102.
Game and i18n system by felfhenor.

游戏内容版权归 Felfhenor 所有。本模组仅包含翻译数据，不含游戏原始资源。

Game content © Felfhenor. This mod contains translation data only, no game assets.
```

---

## 6. Tags 建议

如果平台允许自定义标签：

```
Translation
Chinese
Simplified Chinese
Localization
```

---

## 7. Mod listing image（必需）

要求：**Min 512×288，Max 8 MB**，格式 JPG/PNG

建议做成 **16:9**，内容可以放：

- 游戏内中文界面截图（主菜单或战斗日志最直观）
- 左下角或右下角小字标注：`简体中文 / Simplified Chinese`
- 避免纯文字大标题，缩略图会被裁切

---

## 8. 版本发布说明（上传文件时填）

**Version:** `1.0.2`

**Changelog / 更新说明:**

```markdown
首个公开发布版本。

- 界面文本 2,059 行
- 地图节点 132 个
- 内容文本 2,140 条（36 个类型）
- 包含全部战斗日志与技能消息

对齐游戏 v0.18.6 的 modkit 模板。

First public release.

- 2,059 UI lines
- 132 map nodes
- 2,140 content entries across 36 types
- All combat log and skill messages included

Aligned with the v0.18.6 modkit template.
```

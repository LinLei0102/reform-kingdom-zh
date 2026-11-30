# re:Form Kingdom 简体中文

[re:Form Kingdom](https://reformkingdom.felfhenor.com/) 的简体中文翻译，以**官方 i18n 模组**形式发布。

游戏的文本系统在 v0.18 改为 i18n 键驱动，本项目随之从「运行时 DOM 覆盖层」切换到官方模组体系。
旧方案已归档在 [`archive/dom-layer/`](archive/dom-layer/)。

---

## 安装

1. 下载 **[reform-kingdom-zh-cn.zip](https://github.com/LinLei0102/reform-kingdom-zh/raw/master/dist-mod/reform-kingdom-zh-cn.zip)**
2. 游戏主页 → **Mods** → **Import Mod**，选择该 zip
3. **选项** → 语言改为「简体中文」

模组作为语言生效，不需要加入某一轮游戏，**不影响存档**。

## 在线版

<https://linlei0102.github.io/reform-kingdom-zh/>

浏览器直接玩，打开即中文。（该版本由 i18n 语言包驱动，与本地模组互不影响。）

---

## 翻译覆盖

```
ui        2036 / 2044   界面文本（余下 8 条为 {{ }} 纯占位模板与品牌名）
nodes      132 / 132    地图节点名
content   4758 字段     内容文本（36 个类型）
```

游戏内的 **Mods → Check Translation** 可以自行核对：

| 检查项 | 结果 |
| --- | --- |
| Missing（缺失） | **0** |
| Out of date（英文已变更） | **0** |
| Same as English | **8**（有意保留） |

保留英文的 8 条：

```
equipment.affixedName            {{ prefixes }} {{ base }} {{ suffixes }}
skill.kindWithElements           {{ elements }} {{ kind }}
log.itemDrop.one / .other        {{ count }}x {{ item }}
combatOrder.withCondition        {{ action }} {{ condition }}
jobAbility.descriptionWithStacking  {{ description }} {{ stacking }}
enum.elementCombination.Steam    Steam
buttonConnect.discord            Discord
```

这些是拼接模板和品牌名，翻译会破坏组合逻辑。

---

## 仓库结构

```
mod/zh-CN/              生成的翻译模组（可直接压缩上传 mod.io）
  mod.yml               id / version / kind: i18n
  i18n/language.yml     locale: zh-CN
  i18n/ui.yml           界面文本
  i18n/nodes.yml        地图节点
  i18n/content/*.yml    内容文本（36 个类型）

zh/dict/                翻译数据源
  i18n.zh.json          模板译文（英文 -> 中文）
  data.zh.json          内容字段译文（kind|id|field）
  dom.zh.json           UI 词条（旧覆盖层沿用，模组构建时也会读取）
  changelog.zh.json     更新日志译文

tools/                  构建脚本
  mirror.mjs            镜像上游静态资源 -> site/
  build-lang.mjs        生成静态站语言包 -> site/json/i18n/
  build-i18n-content.mjs  合成 content / nodes 段
  build-mod.mjs         生成 mod/zh-CN/
  build-static.mjs      生成可部署静态站 -> dist/
  check-translation.mjs 本地版 Check Translation
  import-i18n.mjs       官方语言文件回灌到字典

modkit/                 官方 modkit（构建模组时的模板来源）
archive/dom-layer/      已退役的 DOM 覆盖层（归档）
dist-mod/               发布用的模组 zip
```

---

## 维护流程

游戏更新时：

```bash
# 1. 拉上游最新资源与 modkit
node tools/mirror.mjs
curl -L -o modkit.zip https://github.com/felfhenor/reform-kingdom/releases/latest/download/reform-modkit.zip
# 解压覆盖 modkit/

# 2. 对比新模板，补齐新增/变更的键
node tools/build-mod.mjs          # 会打印覆盖率
node tools/check-translation.mjs  # 本地版 Check Translation

# 3. 补齐缺失译文后重建
node tools/build-mod.mjs
node tools/build-lang.mjs .cache/en.json
node tools/build-static.mjs
```

### 覆盖率怎么看

`build-mod.mjs` 输出：

```
ui.yml       2036/2044 已译
nodes.yml    132/132 已译
content      2135 条，name 0，description 4758
```

`ui.yml` 的分母是模板总键数，分子是命中译文的键数。差距通常意味着新版本加了键。

`check-translation.mjs` 输出与游戏内 Check Translation 一致的三类问题：缺失、英文已变更、仍为英文。

---

## 已知限制

| 限制 | 原因 |
| --- | --- |
| 搜索框需输入英文 | 搜索谓词比对数据里的 `name`，模组无法改代码。搜索框占位文本已注明「按英文名称…搜索」 |
| 已写入日志的文本不回溯 | 冒险日志的字符串在写入那一刻翻译，中途切换语言不会重译（引擎行为） |
| mod.io 远端描述不译 | 模组在 mod.io 上的介绍由平台返回，不在 i18n 范围内 |

中文搜索在归档的 DOM 层方案里有实现，见 [`archive/dom-layer/docs/SEARCH.md`](archive/dom-layer/docs/SEARCH.md)。

---

## 致谢

翻译、构建脚本与仓库维护：[LinLei0102](https://github.com/LinLei0102)。

游戏与其 i18n 体系：[felfhenor](https://github.com/felfhenor/reform-kingdom)。作者在 v0.18 系列里持续配合修正模板问题。

游戏内容版权归 Felfhenor 所有；本仓库仅包含翻译数据与构建脚本，不含游戏原始资源。

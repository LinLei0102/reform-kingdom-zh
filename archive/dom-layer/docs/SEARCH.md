# 中文搜索的实现（DOM 层方案）

## 问题

v0.18 的搜索谓词：

```js
e.filter(r => r.monster.name.toLowerCase().includes(q) || ...)
function filter(list, q, pred) { return list.filter(o => pred(o, q.trim().toLowerCase())) }
```

比的是数据里的英文 `name`。玩家看到「眼魔」，输入「眼魔」搜不到，因为底层值
仍然是 `"Beholder"`。

## 做法

维护一张反向索引（译文 → 原文），包一层匹配函数：

```js
var revDict = {};   // "眼魔" -> ["Beholder", "Beholder Eyeball", ...]

window.__zhMatch = function (text, query) {
  var t = String(text).toLowerCase();
  var q = String(query).trim().toLowerCase();

  if (t.indexOf(q) >= 0) return true;              // 英文照常可用
  if (!/[\u4e00-\u9fa5]/.test(q)) return false;    // 非中文查询不再处理

  var candidates = __zhToEn(q);                     // 扫 revDict
  for (var i = 0; i < candidates.length; i++) {
    if (t.indexOf(candidates[i].toLowerCase()) >= 0) return true;
  }
  return false;
};
```

调用点改为：

```js
// 改前
r.monster.name.toLowerCase().includes(n)
// 改后
(window.__zhMatch ? window.__zhMatch(r.monster.name, n)
                  : r.monster.name.toLowerCase().includes(n))
```

覆盖了冒险日志（消息 + 地点）、图鉴（名称 / 出没地 / 掉落）、配方搜索，
以及共享助手函数 `function c(t, r) { return t.toLowerCase().includes(r) }`。

## 原生写法建议

如果要在引擎里做，最干净的是在谓词内部同时比原文和译文：

```js
function matches(content, query) {
  const q = query.trim().toLowerCase();
  if (i18nName(content).toLowerCase().includes(q)) return true;   // 译文
  if (content.name.toLowerCase().includes(q)) return true;        // 原文
  return false;
}
```

这样每个翻译模组都能用母语搜索，模组本身不需要带代码。

# re:Form Kingdom — Simplified Chinese overlay (reference implementation)

This package is **not a mod**. It is the browser-side overlay I built before v0.18.1
introduced the official i18n system. I'm sharing it because it solves one problem that
translation mods currently cannot: **searching by translated names**.

Everything here is my own code and my own translation data. No game files are included.

---

## What's inside

```
layer.js              runtime overlay, loaded in <head> before the Angular app boots
dict/dom.zh.json      6107 UI strings         (English -> Chinese)
dict/data.zh.json     1451 content strings    (keyed by kind|id|field)
dict/i18n.zh.json     509 templated strings  (i18n keys with {{ }} placeholders)
```

---

## The interesting part: search by translated name

In v0.18.1 the filter predicates compare against the raw English `name`, e.g.

```js
// bestiary
e.filter(r => r.monster.name.toLowerCase().includes(q) || ...)

// generic helper
function filter(list, query, pred) {
  const q = query.trim().toLowerCase();
  return list.filter(o => pred(o, q));
}
```

A player who sees 眼魔 (Beholder) types 眼魔 and gets nothing, because the stored value
is still `"Beholder"`.

The overlay keeps a reverse index (translation -> source) and wraps every search predicate:

```js
// built once from the dictionary
var revDict = {};                      // "眼魔" -> ["Beholder", "Beholder Eyeball", ...]

window.__zhMatch = function (text, query) {
  var t = String(text).toLowerCase();
  var q = String(query).trim().toLowerCase();

  // 1. plain match (English still works)
  if (t.indexOf(q) >= 0) return true;

  // 2. CJK query: find which English strings produce this translation
  if (!/[\u4e00-\u9fa5]/.test(q)) return false;
  var candidates = __zhToEn(q);        // scans revDict for keys containing q
  for (var i = 0; i < candidates.length; i++) {
    if (t.indexOf(candidates[i].toLowerCase()) >= 0) return true;
  }
  return false;
};
```

Then each call site is patched:

```js
// before
r.monster.name.toLowerCase().includes(n)
// after
(window.__zhMatch ? window.__zhMatch(r.monster.name, n) : r.monster.name.toLowerCase().includes(n))
```

Patched call sites: adventure log (message + location), bestiary (name / found-at / drops),
recipe search, and the shared helper `function c(t, r) { return t.toLowerCase().includes(r) }`.

### If you want this natively

The cleanest version would live inside the predicate: compare against both the raw name and
its i18n value.

```js
function matches(content, query) {
  const q = query.trim().toLowerCase();
  if (i18nName(content).toLowerCase().includes(q)) return true;   // translated
  if (content.name.toLowerCase().includes(q)) return true;        // original
  return false;
}
```

That needs a per-content i18n lookup at filter time. It would make every translation mod
searchable in its own language, with no per-mod code.

---

## Other cases that are awkward in i18n YAML

FYI — some may already be handled on your side:

| Case | Example | Approach used |
| --- | --- | --- |
| Composed names | `Golden Miremetal Pristine Ring` | word-chunk dictionary + ordering rules (335/335 equipment names) |
| Multi-`of` chains | `X of Y of Z` | reorder to modifier-first order |
| Negative numbers | `\u22125%` (U+2212, not ASCII hyphen) | normalise the minus sign before parsing |
| Dates | `Nov 28, 2026` from DatePipe | patched the Angular locale date-format template |
| Canvas labels | map node names (WebGL) | injected `__zhT()` at the text-creation call sites |

The last one is why the overlay patches bundles at all: map labels go into a PixiJS glyph
atlas, so they never touch the DOM.

---

## Status

The overlay is retired in favour of the official i18n mod, which is much cleaner. It is kept
as a working reference for the search problem.

If any of this is useful, take whatever you like — no attribution needed.

---

## Licence

My code and translations: MIT. Game content remains (c) Felfhenor.
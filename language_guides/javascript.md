# JavaScript For DSA — Internals First

> Conforms to `TEMPLATES/language_guide.md`.

## What this language is for in DSA

JavaScript is the language where most production frontend code lives — and the language with the largest gap between what *looks* fine and what *actually* works. The standard library is poorer than Python's: no built-in heap, lexicographic-default sort, IEEE-754-only numbers, and the `Map` vs `Object` distinction is structurally important. Most DSA bugs in JS trace back to one of these four traps.

The trade-off: V8 (Node.js, Chrome) is a heroic optimizer. Hot loops in V8 approach C++ speed *if* the code stays on the JIT's fast path. Step off the path (mix types, become "holey," use `with`/`eval`) and performance falls off a cliff. The implicit contract is "stay simple and the JIT does the rest."

**When to pick JavaScript:** when you're already writing JS daily and want consistency; when the problem is trivially solvable and you want to avoid context-switching languages. **When not to pick JavaScript:** competitive contests with very tight constraints; problems involving large integers (`BigInt` is slow); when you'd genuinely benefit from `heapq` or `bisect`.

## Table of contents

1. [Numbers and `BigInt`](#numbers)
2. [Strings](#strings)
3. [`Array` — V8's polymorphic data structure](#array)
4. [`Map` and `Set` vs `Object`](#map_set)
5. [Heap (no built-in — write it)](#heap)
6. [`Array.prototype.sort` — the comparator gotcha](#sort)
7. [Common pitfalls](#pitfalls)
8. [Performance](#performance)
9. [Cheat sheet](#cheat)

---

<a id="numbers"></a>
## Numbers and `BigInt`

### What it is internally

JavaScript's `Number` is **IEEE 754 double-precision floating point** (64 bits: 1 sign + 11 exponent + 52 mantissa). Integers are exactly representable up to `2⁵³ − 1 = 9_007_199_254_740_991` (= `Number.MAX_SAFE_INTEGER`). Beyond that, integer arithmetic loses precision: `2⁵³ + 1 === 2⁵³` evaluates to `true`.

V8 internally stores small integers as **SMIs** (Small Integers, 31 bits on 32-bit platforms, 32 on 64-bit) when they fit, avoiding the heap allocation that doubles would require. This makes ordinary integer arithmetic in V8 nearly as fast as C. Once you exceed the SMI range, numbers become heap-allocated doubles; arithmetic is still fast but loses the SMI optimization.

`BigInt` (ES2020): arbitrary-precision integers, written as `123n`. Slower than `Number` (heap-allocated, big-int arithmetic) but no precision loss. Cannot mix freely with `Number` — `1n + 1` throws.

### Operations table

| Operation | Cost | Note |
|---|---|---|
| `+`, `-`, `*`, `/` on Number | O(1) | IEEE 754; precision lost past 2⁵³ |
| `Math.floor`, `Math.ceil`, `Math.round` | O(1) | rounds toward floor / ceiling / nearest-even |
| `n | 0` (truncate to int32) | O(1) | bitwise ops force 32-bit signed; faster than `Math.trunc` |
| `+`, `-` on BigInt | O(digit count) | arbitrary precision |
| Mixed `BigInt` + `Number` | TypeError | must convert explicitly |

### Pitfalls

**Loss of precision past 2⁵³.** *Why:* the 52-bit mantissa cannot represent integers above this exactly. *What to do:* for problems whose intermediate values may exceed `9 × 10¹⁵`, use `BigInt`. Most LeetCode problems stay below this; some (Trapping Rain Water II with extreme inputs, large modular arithmetic) don't.

**`0.1 + 0.2 !== 0.3`.** *Why:* `0.1`, `0.2`, `0.3` are not exactly representable in binary; the sum is `0.30000000000000004`. *What to do:* don't compare floats with `===`. Use `Math.abs(a − b) < epsilon`.

**Bitwise operators force 32-bit signed.** *Why:* `&`, `|`, `^`, `<<`, `>>` convert their operands to int32, do the op, return int32. `1 << 31` returns `-2147483648` (overflow!). *What to do:* avoid bitwise on numbers ≥ `2³¹`; use `BigInt` if you need larger.

---

<a id="strings"></a>
## Strings

### What it is internally

JavaScript strings are **immutable UTF-16 code-unit sequences**. `s.length` is the number of UTF-16 code units, not characters. Most characters are one code unit (BMP), but characters outside the BMP (most emoji, including the entire CJK extension range above `U+FFFF`) are *surrogate pairs* — two code units representing one character.

V8 internally optimizes strings as **ropes** when concatenations dominate: `s + t` may allocate a small node pointing at `s` and `t` rather than copying the bytes. The materialized form is computed lazily when something requires the actual byte sequence (comparison, `indexOf`, regex). This makes naive `+=` *less* catastrophic in V8 than in Python — but the worst case is still quadratic, and any operation that materializes the rope flushes deferred work.

### Operations table

| Operation | Cost | Note |
|---|---|---|
| `s[i]` / `s.charAt(i)` | O(1) | i-th UTF-16 code unit |
| `s.length` | O(1) | code unit count, **not character count** |
| `s + t` | O(\|s\| + \|t\|) amortized via rope | materialization may be deferred |
| `s.indexOf(t)` | O(\|s\| × \|t\|) avg | engine-specific; some optimizations for short patterns |
| `s.slice(l, r)` | O(r − l) | allocates a copy |
| `s.charCodeAt(i)` | O(1) | UTF-16 code unit value |
| `s.codePointAt(i)` | O(1) | full Unicode code point (handles surrogate pairs) |
| `[...s]` / `Array.from(s)` | O(n) | iterates by **code points** (correct for emoji) |

### Pitfalls

**`s.length` lies for non-BMP characters.** *Why:* `"😀".length === 2`. *What to do:* if you must count user-perceived characters, iterate with `for (const ch of s)` (which yields code points) and count.

**`s[i]` may return half a character.** *Why:* surrogate pairs split across two indices. *What to do:* for ASCII inputs, ignore (the curriculum's problems mostly assume ASCII). For real text, use `codePointAt(i)` and `String.fromCodePoint`.

**Building a string in a loop with `+=`.** *Why:* even with V8's rope optimization, repeated appending can hit pathological cases when the rope is materialized in unhelpful order. *What to do:* collect in `const parts = []; parts.push(c)`, then `parts.join('')`.

---

<a id="array"></a>
## `Array` — V8's polymorphic data structure

### What it is internally

V8 internally represents arrays in **two modes**:

- **Packed (fast) mode** — a contiguous, typed buffer (SMIs, doubles, or pointers depending on contents). O(1) random access, near-C speed for hot loops.
- **Dictionary (slow) mode** — a hash table. Used when the array becomes "holey" (sparse) or has too many non-numeric properties. ~10× slower per access.

V8 transitions between modes based on usage. Patterns that trigger dictionary mode include: `delete arr[i]`, sparse `arr[1000000] = 1`, mixing types after the array has stabilized as one type.

Array growth is by approximate doubling — the same [aggregate amortized argument](../00_foundations/02_complexity.md#aggregate-amortized-analysis) gives O(1) amortized push.

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `arr[i]` | O(1) | O(n) | O(1) in fast mode; O(n) in dictionary mode (hash-flood-style) |
| `arr.push(x)` | O(1) | O(n) | amortized O(1) — doubling realloc |
| `arr.pop()` | O(1) | O(1) | from end |
| `arr.shift()` | O(n) | O(n) | removes first; shifts everything left |
| `arr.unshift(x)` | O(n) | O(n) | inserts first; shifts everything right |
| `arr.splice(i, n)` | O(n) | O(n) | removes / inserts; shifts |
| `arr.indexOf(x)` | O(n) | O(n) | linear search |
| `arr.includes(x)` | O(n) | O(n) | linear search |
| `arr.sort(cmp)` | O(n log n) | O(n log n) | Timsort in V8 (since 2018) |
| `arr.slice(l, r)` | O(r − l) | O(r − l) | allocates a copy |

### Idiomatic uses

```js
// Stack
const stack = [];
stack.push(x);
const top = stack.pop();

// 2D matrix — Array.from is the safe way (Array(m).fill([]) shares inner arrays!)
const grid = Array.from({length: m}, () => new Array(n).fill(0));

// Iterating with index — for...of with .entries(), or classic for
for (const [i, x] of arr.entries()) { /* ... */ }
for (let i = 0; i < arr.length; i++) { /* ... */ }
```

### Pitfalls

**`Array(m).fill([])` shares the inner array.** *Why:* `fill(value)` writes the same `value` reference to every slot. All `m` outer slots point to the *one* inner array. *What to do:* use `Array.from({length: m}, () => [])` to call the factory `m` times.

**`arr.shift()` and `arr.unshift()` are O(n).** *Why:* they shift all elements. *What to do:* for FIFO queue behavior, either reverse and use `pop`, or use a real queue data structure (no built-in; write a linked list or use a circular buffer).

**Sparse arrays trigger dictionary mode.** *Why:* `arr[1000000] = 1` on an empty array makes V8 deopt to a hash table. *What to do:* avoid sparse-then-dense patterns; pre-fill with `0` if you know the size.

**`for...in` on arrays.** *Why:* iterates *property keys* (including inherited ones), not values. Returns string indices `"0"`, `"1"`, .... *What to do:* use `for (const x of arr)` for values, `arr.forEach((x, i) => ...)` for both, or classic `for` for indices.

---

<a id="map_set"></a>
## `Map` and `Set` vs `Object` { #map-vs-object }

### What they are internally

**`Object`** is a *property bag* with string keys. Numeric keys are coerced to strings (`obj[1]` is `obj["1"]`). Iteration order is "integer-like keys in ascending order, then string keys in insertion order." For small object shapes, V8 uses a *hidden class* (compact, fast); for large or "shape-instable" objects, V8 falls back to a hash table internally.

**`Map`** (ES2015) is a hash table with **arbitrary key types** (numbers stay numbers, objects compare by reference). Insertion-ordered iteration. **Faster than `Object` for non-string keys**, slower for short-lived single-key uses where V8 can hidden-class-optimize the object.

**`Set`** is the same hash table with no values — keys only. Insertion-ordered.

V8 implementation: open-addressing hash table for both, with internal randomization in modern versions to mitigate hash flooding.

### Operations table

| Operation | Map / Set | Object |
|---|---|---|
| `m.get(k)` / `obj[k]` | O(1) | O(1) typical |
| `m.set(k, v)` / `obj[k] = v` | O(1) | O(1) typical |
| `m.has(k)` / `k in obj` | O(1) | O(1) |
| `m.delete(k)` / `delete obj[k]` | O(1) | O(1) (but triggers V8 deopt) |
| `m.size` / `Object.keys(obj).length` | O(1) | O(n) — must enumerate |
| iter | insertion order | integer keys ascending, then string keys insertion order |

### Idiomatic uses

```js
// Frequency map — prefer Map, especially for non-string keys
const counts = new Map();
for (const x of arr) counts.set(x, (counts.get(x) || 0) + 1);

// Set membership
const seen = new Set();
for (const x of arr) {
    if (seen.has(x)) return true;
    seen.add(x);
}
```

### Pitfalls

**`obj[1] === obj["1"]`** because Object coerces keys to strings. *Why:* historical. *What to do:* use `Map` when you want the keys to retain their type. Especially relevant for problems where keys are numbers, arrays, or custom objects.

**`delete obj[k]` deopts the object's hidden class in V8.** *Why:* the hidden-class optimization assumes a stable shape; deletions break it. *What to do:* use `Map` if deletions are common.

**`Object.keys(obj).length` is O(n).** *Why:* it builds an array of all keys to count them. *What to do:* use `Map.size` (O(1)).

**`obj` keys can collide with prototype properties.** *Why:* `obj['toString']` exists by default (inherited from `Object.prototype`). *What to do:* use `Object.create(null)` for a "real" hash map (no prototype), or just use `Map`.

---

<a id="heap"></a>
## Heap (no built-in — write it)

JavaScript has no heap in the standard library. The canonical implementation:

```js
class MinHeap {
    constructor() { this.h = []; }
    size() { return this.h.length; }
    peek() { return this.h[0]; }
    push(x) {
        this.h.push(x);
        this._siftUp(this.h.length - 1);
    }
    pop() {
        if (this.h.length === 1) return this.h.pop();
        const top = this.h[0];
        this.h[0] = this.h.pop();
        this._siftDown(0);
        return top;
    }
    _siftUp(i) {
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.h[p] <= this.h[i]) break;
            [this.h[p], this.h[i]] = [this.h[i], this.h[p]];
            i = p;
        }
    }
    _siftDown(i) {
        const n = this.h.length;
        for (;;) {
            const l = 2*i + 1, r = 2*i + 2;
            let smallest = i;
            if (l < n && this.h[l] < this.h[smallest]) smallest = l;
            if (r < n && this.h[r] < this.h[smallest]) smallest = r;
            if (smallest === i) break;
            [this.h[smallest], this.h[i]] = [this.h[i], this.h[smallest]];
            i = smallest;
        }
    }
}
```

Custom comparators: replace `<=` and `<` with calls to a `cmp(a, b)` function passed to the constructor. For max-heap, invert the comparison (or negate values for numeric heaps).

**Why this works.** Push: append to the end (O(1) amortized via array push), then sift-up to restore the parent ≤ children invariant. Sift-up moves at most `log n` levels. Pop: take the root, replace with the last element, sift-down. Same `log n` bound. See [`06_heaps/notes/01_heap_internals.md`](../06_heaps/notes/01_heap_internals.md).

There is **no `heapify` built-in** equivalent to Python's. To build a heap from an array in O(n), apply sift-down from index `(n−2)/2` down to 0:

```js
heapifyInPlace(arr) {
    this.h = arr;
    for (let i = (arr.length >> 1) - 1; i >= 0; i--) this._siftDown(i);
}
```

This is master derivation #6 — see [`06_heaps/notes/01_heap_internals.md`](../06_heaps/notes/01_heap_internals.md#heapify-is-on-not-on-log-n).

---

<a id="sort"></a>
## `Array.prototype.sort` — the comparator gotcha

### What it is internally

Modern V8 (since 2018) uses **Timsort** — the same stable hybrid of merge sort and insertion sort that powers Python and Java. O(n log n) worst case, O(n) on already-sorted or run-rich inputs.

**The default comparator is lexicographic on stringified values.** This is the most notorious gotcha in JS DSA: `[10, 2, 1].sort()` returns `[1, 10, 2]` because `"10"` < `"2"` lexicographically.

### Operations table

| Form | Comparator | Cost | Stability |
|---|---|---|---|
| `arr.sort()` | string lex (default) | O(n log n) | stable since V8 7.0 |
| `arr.sort((a, b) => a - b)` | numeric ascending | O(n log n) | stable |
| `arr.sort((a, b) => b - a)` | numeric descending | O(n log n) | stable |
| `arr.sort((a, b) => obj_compare(a, b))` | arbitrary | O(n log n × cost(cmp)) | stable |

### Idiomatic uses

```js
// Numeric ascending — ALWAYS pass the comparator
arr.sort((a, b) => a - b);

// By field
items.sort((a, b) => a.priority - b.priority);

// Multi-key — primary then secondary
items.sort((a, b) => a.x - b.x || a.y - b.y);
```

### Pitfalls

**Default sort is lexicographic on strings.** *Why:* historical; `sort()` was specified before generic numeric sort was a thing. *What to do:* always pass a comparator on numeric arrays. **No exceptions.**

**Subtraction-comparator can overflow.** *Why:* `(a, b) => a - b` for numbers near `±2³¹` can produce a result outside int32 range. *What to do:* for safety, use `(a, b) => a < b ? -1 : a > b ? 1 : 0`. Subtraction is shorter and works for normal ranges.

---

<a id="pitfalls"></a>
## Common pitfalls (cross-cutting)

**`==` vs `===`.** `==` does type coercion (`0 == ""` is `true`, `null == undefined` is `true`). `===` does not. *What to do:* always `===` and `!==`.

**`for...in` vs `for...of`.** `for (const k in obj)` iterates *enumerable property keys* (including inherited!). `for (const x of iterable)` iterates *values* (works on arrays, strings, `Map`, `Set`, generators). *What to do:* default to `for...of`; use `for...in` only on plain objects.

**`null` vs `undefined`.** `undefined` is the "value never assigned" default; `null` is the explicit "no value." Both falsy. *What to do:* tolerate both with `value == null` (which catches both via `==` coercion); for strict checks, test each explicitly.

**Closures inside loops with `var`.** *Why:* `var` is function-scoped, so all closures share the same iteration variable. Classic bug: `for (var i = 0; i < 5; i++) setTimeout(() => console.log(i), 0);` prints `5, 5, 5, 5, 5`. *What to do:* always `let` (block-scoped) in loops.

**`this` in arrow functions vs regular functions.** Arrow functions bind `this` lexically; regular functions bind `this` based on call site. *What to do:* in DSA code, prefer arrow functions to avoid the issue entirely.

---

<a id="performance"></a>
## Performance

V8 hot loops on stable monomorphic types reach **near-C** speed. To stay on the fast path:

- **Don't mix types in arrays.** `[1, 2, 'three']` becomes a generic-element array; `[1, 2, 3]` stays SMI-fast.
- **Don't make arrays sparse.** `arr[1000000] = 1` deopts to dictionary mode permanently.
- **Avoid `delete` on objects.** It deopts the hidden class.
- **Use `Map` for non-string keys** in hash-table use cases — faster than coerced-key Object lookups in V8.
- **Cache property lookups in tight loops.** `const len = arr.length;` outside the loop saves a re-lookup per iteration.

For large-int arithmetic, **`BigInt` is 10–100× slower than `Number`.** If your problem fits within `Number.MAX_SAFE_INTEGER`, stay with `Number`.

---

<a id="cheat"></a>
## Cheat sheet

```
Number:        IEEE 754 double; integers exact up to 2^53 - 1; 0.1 + 0.2 ≠ 0.3
BigInt:        arbitrary precision; 10–100× slower; cannot mix with Number
Array:         push/pop O(1); shift/unshift O(n); slice O(k); for...of for values
Map:           hash table with arbitrary keys; O(1) avg; insertion-ordered
Set:           Map without values; O(1) avg; insertion-ordered
Object:        property bag with STRING keys (coerced); for...in iterates inherited too
sort:          DEFAULT IS LEXICOGRAPHIC — pass (a, b) => a - b for numbers
Heap:          NO BUILT-IN — write the class above; sift-up on push, sift-down on pop

GOLDEN RULES:
  - arr.sort((a, b) => a - b) — never omit the comparator on a numeric array
  - Use Map / Set for hash use cases; reserve Object for fixed-shape data
  - Array.from({length: m}, () => [...]) for matrix init — never Array(m).fill([])
  - Always === and !==; never == and !=
  - let inside loops; never var
```

## Cross-references

- [Aggregate amortized](../00_foundations/02_complexity.md#aggregate-amortized-analysis), [comparison-sort lower bound](../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts), [bucket-load argument](../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument), [seed randomization](../02_hashing/notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization), [heapify O(n)](../06_heaps/notes/01_heap_internals.md#heapify-is-on-not-on-log-n).
- Sister guides: [`cpp.md`](cpp.md), [`python.md`](python.md).

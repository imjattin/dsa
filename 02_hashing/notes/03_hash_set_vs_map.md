# Hash Set vs Hash Map — When To Pick Which

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Sometimes you just need to know if you've seen something before — you don't need to store any value with it. That's a **set**. When you need to look up a value associated with a key, that's a **map**. The choice affects both memory and code clarity. This note covers when to reach for which.

A **hash set** stores keys without values. A **hash map** stores key→value pairs. They share the same internal machinery — both are open-addressing or chained hash tables under the hood — but expose different APIs.

The choice matters less for asymptotics (both give O(1) expected per operation) than for *correctness* and *expressiveness* — picking the wrong shape leads to "I have the right idea but I can't quite express it" coding moments where you need a value associated with each key but you're working with a set.

## First-principles construction

Both structures share the [hash table machinery](01_how_hashing_works.md): bucket array, hash function, collision strategy, load factor, equality function. The difference is purely in the API:

- **Set:** `add(x)`, `remove(x)`, `x in s`, `len(s)`, iteration. Each entry is just a key.
- **Map:** `m[k] = v`, `m[k]`, `k in m`, `del m[k]`, `len(m)`, iteration over keys, values, or items. Each entry is `(key, value)`.

Mechanically, a set is a map with `value = None` (or no value at all, depending on the implementation). The constant factor is slightly lower for a set (one fewer field per entry), but that difference is rarely worth optimizing.

## The invariant

Both structures preserve: *for every key `k` currently in the structure, the storage location is `h(k) mod m`* (with the collision-strategy-specific resolution). Sets just don't carry a value field.

## Mechanics with a trace — picking by use case

### Set example: "find any duplicate"

```python
def has_duplicate(arr):
    seen = set()
    for x in arr:
        if x in seen: return True
        seen.add(x)
    return False
```

**Why a set:** you only ever ask "is X in the structure?" — you never need a value associated with X. A map would work but waste memory.

### Map example: "find first non-repeating character"

```python
def first_non_repeating(s):
    counts = Counter(s)              # build pass: char → count
    for c in s:                      # query pass: walk in order
        if counts[c] == 1: return c
    return ""
```

**Why a map:** the question "is `c` non-repeating?" reduces to "does `count[c] == 1`?" — you need the count, not just presence. A set can't answer this; you'd lose the count after the first occurrence.

### The tell: "do I need to remember anything *about* X beyond its existence?"

If yes → map. If no → set. That's the entire decision.

## Operations and trade-offs

| Operation | Hash Set | Hash Map | Tree Set | Tree Map |
|---|---|---|---|---|
| Insert | O(1) avg | O(1) avg | O(log n) | O(log n) |
| Lookup | O(1) avg | O(1) avg | O(log n) | O(log n) |
| Delete | O(1) avg | O(1) avg | O(log n) | O(log n) |
| Min / max | O(n) | O(n) | O(log n) | O(log n) |
| Range query `[a, b]` | O(n) | O(n) | O(log n + result) | O(log n + result) |
| Predecessor / successor | O(n) | O(n) | O(log n) | O(log n) |
| Sorted iteration | O(n log n) (sort first) | O(n log n) | O(n) | O(n) |
| Memory | smaller | larger by value field | larger by tree pointers | larger by tree pointers |

The hash variants win on per-operation cost. The tree variants win when you need *order-aware queries*.

## Why correct (the API mirrors the question)

A set models "is `X` in this collection?" — a yes/no question. A map models "what is associated with `X`?" — an answer-type question. Picking the wrong shape forces you to encode the answer somewhere else (e.g., parallel arrays), which is mechanically more error-prone than reaching for the right structure.

## Why fast — same machinery, same bound

Both are O(1) expected per operation by the [bucket-load argument](01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument). The difference between them is constants (set is slightly leaner per entry), not asymptotics.

The interesting trade-off is **hash vs tree**, not set vs map. Tree-based variants give O(log n) *guaranteed* (not just expected) per operation, plus order-aware queries (range, min/max, predecessor). The cost: a larger constant factor and worse cache behavior (tree nodes are scattered across the heap, so each hop risks a cache miss).

## Variations — sorted maps and multimaps

**Sorted (tree-based) map.** Use when you need:
- Smallest / largest key in O(log n).
- Range queries (`all keys in [a, b]`).
- Predecessor / successor of a given key in O(log n).
- Sorted iteration in O(n).

Languages: C++ `std::map` (red-black tree); Python `sortedcontainers.SortedDict` (third-party); Java `TreeMap`.

**Multimap.** When duplicate keys are allowed (multiple values per key). Implementations vary:

```python
# Python: simulate with dict[K, list[V]]
mm = {}
mm.setdefault(key, []).append(value)
```

```cpp
std::multimap<int, std::string> mm;
mm.insert({key, value});
auto range = mm.equal_range(key);  // iterate all values for key
```

**Multiset.** Same idea for sets — duplicate keys allowed:

```python
from collections import Counter
ms = Counter(arr)        # value → count

# C++: std::multiset<int> ms; ms.insert(x);
```

## Recognition triggers

- "Have I seen X?" / "is X in the collection?" / "set membership" → set.
- "Count of X" / "what's associated with X" / "remember something about X" → map.
- "Smallest key larger than X" / "all keys in [a, b]" / "sorted iteration" → tree map.
- "Multiple values per key" → multimap, or `dict[K, list[V]]`.
- "Multiple copies of the same value" → multiset, or Counter.

## Pitfalls

**Picking a set when you'll later need the value.**
*Why:* you discover halfway through the implementation that you need to remember something about each element. *What to do:* if there's any chance you'll need a value, start with a map. The memory overhead is small; the rewrite cost if you have to switch is annoying.

**Picking a hash variant when order matters.**
*Why:* hash sets and maps have *no* order guarantee (Python's insertion-order is a Python-specific guarantee, not universal). If your algorithm depends on iterating in sorted order, hash is wrong. *What to do:* use a tree variant if you need sorted iteration; alternatively, sort at iteration time (`sorted(map.items())`) — that's O(n log n) but a one-shot cost.

**Confusing `Counter` with set.**
*Why:* `Counter(arr)` returns a *map* of value→count, not a set. `Counter(arr).keys()` is the set of distinct values. *What to do:* read what you wrote; the type signature is the truth.

## Real-world

Database indexes face exactly this choice. **Hash indexes** (Postgres `hash`, MySQL MEMORY tables) give O(1) equality lookup but no range queries. **B-tree indexes** (the default everywhere) give O(log n) equality *and* O(log n + result) range queries — strictly more capable, slightly slower per equality lookup. Production systems default to B-trees for this reason; hash indexes only show up in specialized cases (in-memory caches, hash joins).

The same trade-off appears in **CPU caches**: associative-set caches use hashing for O(1) lookup; the OS's file-system buffer cache uses B-trees for the same reason databases do (range queries are common — "what pages of file X are in cache?").

## Cross-references

**Master derivations consumed:**
- [Bucket-load argument](01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) — for hash variants' O(1).
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — for tree variants' O(log n).

**Sister notes:**
- [`01_how_hashing_works.md`](01_how_hashing_works.md), [`02_using_hash_maps.md`](02_using_hash_maps.md), [`04_collisions_and_attacks.md`](04_collisions_and_attacks.md).
- Tree-based maps live in module 05: [`05_trees/notes/03_bst_invariant.md`](../../05_trees/notes/03_bst_invariant.md).

**Language guides:** [`python.md`](../../language_guides/python.md) (`dict`, `set`, sortedcontainers), [`cpp.md`](../../language_guides/cpp.md) (`unordered_map`, `unordered_set`, `map`, `set`), [`javascript.md`](../../language_guides/javascript.md) (`Map`, `Set`).

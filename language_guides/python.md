# Python For DSA — Internals First

> Conforms to `TEMPLATES/language_guide.md`.

## What this language is for in DSA

Python is the language you reach for when you want to *think* and not *type*. The standard library is unusually complete for algorithmic work — `dict`, `set`, `heapq`, `bisect`, `Counter`, `defaultdict`, `deque`, `lru_cache`, `itertools`, `functools` — and most of it is implemented in C, so the constant factor is much better than the language's reputation suggests.

The cost: dynamic typing carries overhead. A tight `for` loop in Python is roughly 50× slower than the same loop in C++ on simple integer work, because every operation goes through the interpreter's type dispatch. For DSA contests with 10⁸ ops/sec budgets, this matters; for FAANG-style interviews, it doesn't.

**When to pick Python:** interview-style problems, prototypes, problems where clarity beats speed, when you'd otherwise need a hash map (Python's `dict` is best-in-class). **When not to pick Python:** competitive-programming with tight time limits, problems requiring tight memory layout, problems that need real concurrency (the GIL).

## Table of contents

1. [`list` — the dynamic array](#list)
2. [`dict` — the open-addressing hash table](#dict)
3. [`set` and `frozenset`](#set)
4. [`collections.Counter`](#counter)
5. [`collections.defaultdict`](#defaultdict)
6. [`collections.deque`](#deque)
7. [`heapq`](#heapq)
8. [`bisect`](#bisect)
9. [`functools.lru_cache`](#lru_cache)
10. [`itertools`](#itertools)
11. [Common pitfalls](#pitfalls)
12. [Performance](#performance)
13. [Cheat sheet](#cheat)

---

<a id="list"></a>
## `list` — the dynamic array

### What it is internally

CPython's `list` is a **dynamic array of `PyObject*` pointers**. The struct is `PyListObject { ob_size; ob_item /* PyObject** array */; allocated /* capacity */ }`. Capacity grows by `new_size + (new_size >> 3) + 6` rounded up to a small block on overflow — close to but not exactly doubling. Each element is a *pointer* to a heap-allocated `PyObject`, not the value itself. So `[1, 2, 3]` is three pointers + three small-int objects, not three contiguous integers. The pointers buy uniformity (everything is `PyObject*`) at the cost of cache-locality.

Append uses [dynamic-array doubling amortization](../01_arrays_strings/notes/01_array_internals.md#why-fast--and-the-dynamic-array) (master derivation #2) for O(1) amortized cost.

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `lst[i]` | O(1) | O(1) | single pointer dereference |
| `lst.append(v)` | O(1) | O(n) | doubling realloc; amortized O(1) |
| `lst.pop()` | O(1) | O(1) | trim from end |
| `lst.pop(0)` | O(n) | O(n) | shifts all elements left — use `deque` |
| `lst.insert(i, v)` | O(n) | O(n) | shifts elements at and after `i` |
| `v in lst` | O(n) | O(n) | linear scan; **use `set` for membership** |
| `lst.sort()` | O(n log n) | O(n log n) | Timsort: stable hybrid; O(n) on already-sorted |
| `lst[i:j]` | O(j − i) | O(j − i) | allocates a *copy* — not a view |
| `len(lst)` | O(1) | O(1) | stored |

### Idiomatic uses

```python
# Stack (push / pop at end — both O(1))
stack = []
stack.append(x)
top = stack.pop()

# Build a string from chunks (avoid the += quadratic — see note 05_strings.md)
parts = []
for x in iterable:
    parts.append(str(x))
result = "".join(parts)

# 2D matrix initialization — the *correct* way
grid = [[0] * n for _ in range(m)]
# DO NOT use [[0] * n] * m — m references to the SAME inner list
```

### Pitfalls

**`lst.pop(0)` is O(n).** *Why:* removing the first element shifts every subsequent element left. *What to do:* use `collections.deque` for FIFO; `deque.popleft()` is O(1).

**`[[0] * n] * m` shares inner lists.** *Why:* the outer `*` produces `m` *references* to the same inner list. Modifying `grid[0][0] = 1` mutates `grid[i][0]` for all `i`. *What to do:* always use a list comprehension: `[[0] * n for _ in range(m)]`.

**`lst[i:j]` allocates a copy.** *Why:* slicing is O(j − i), not a view. *What to do:* in hot loops, work with index pairs; for read-only views, use NumPy arrays.

---

<a id="dict"></a>
## `dict` — the open-addressing hash table

### What it is internally

CPython 3.6+ uses a **compact, ordered, open-addressing hash table** with random probing (PEP 468). Two arrays: a sparse `indices` array (size = a power of 2 ≥ `1.5 × n`), and a dense `entries` array storing `(hash, key, value)` triples in insertion order.

Lookup: `hash(key) & (capacity − 1)` gives the initial slot in `indices`; if it points to an `entries` slot whose key equals the query, hit. On collision, *random probing* (deterministic but non-trivial sequence based on the hash and a perturbation factor) tries the next slot. Resize triggers when entries reach 2/3 of capacity.

The hash seed is **randomized at interpreter startup** for `str` and `bytes` keys (since Python 3.3). This prevents [hash-flooding attacks](../02_hashing/notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization).

The "compact, ordered" design is why Python 3.7+ `dict` preserves *insertion order* as a language guarantee.

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `d[k]` | O(1) | O(n) | worst case under collisions |
| `d[k] = v` | O(1) | O(n) | amortized including resize |
| `k in d` | O(1) | O(n) | same as get |
| `del d[k]` | O(1) | O(n) | tombstone; rehash triggers on density |
| `len(d)` | O(1) | O(1) | stored |
| iter `for k in d` | O(n) | O(n) | iteration order = insertion order |

[Bucket-load argument](../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) gives the average; [seed randomization](../02_hashing/notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization) keeps the worst case from appearing.

### Idiomatic uses

```python
# "Have I seen X?" pattern
seen = {}
for i, x in enumerate(arr):
    if target - x in seen:
        return [seen[target - x], i]
    seen[x] = i

# Group-by
groups = {}
for s in strings:
    groups.setdefault(canonical(s), []).append(s)
```

### Pitfalls

**Mutable keys are forbidden.** *Why:* dict keys must be hashable, and hashability requires the hash not change while the key is in the table. Lists, dicts, sets are not hashable. *What to do:* use tuples for compound keys; for custom classes, define `__eq__` and `__hash__` together (and consistently — see [`02_hashing/notes/04_collisions_and_attacks.md`](../02_hashing/notes/04_collisions_and_attacks.md)).

**`KeyError` on missing key with `[]`.** *Why:* `d[k]` raises if `k` not in `d`. *What to do:* `.get(k)`, `.get(k, default)`, or use `defaultdict`.

---

<a id="set"></a>
## `set` and `frozenset`

`set` is the open-addressing hash table from `dict`, storing only keys. `frozenset` is the immutable, hashable variant (usable as a `dict` key). Same load factor, same expected O(1) per operation, same O(n) worst case.

| Operation | Average | Worst case |
|---|---|---|
| `s.add(x)` | O(1) | O(n) |
| `x in s` | O(1) | O(n) |
| `s | t`, `s & t`, `s − t` | O(min(|s|, |t|)) typical | O(|s| × |t|) worst |

```python
seen = set()
for x in arr:
    if x in seen: return True
    seen.add(x)
```

**Pitfall: `set` is unordered.** Iteration order is implementation-defined; use a `dict` if order matters.

---

<a id="counter"></a>
## `collections.Counter` — frequency-map idiom

### What it is internally

`Counter` is a `dict` subclass with a default value of **0** for missing keys (returned by `[]` and `.get`). Built from any iterable in O(n) (one pass, O(1) hash insert per element). Adds `.most_common(k)` and arithmetic operators.

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `Counter(iterable)` | O(n) | O(n) | one pass; O(1) per insert expected |
| `c[k]` | O(1) | O(n) | dict lookup; missing keys return 0 (no KeyError) |
| `c.most_common(k)` | O(n log k) | O(n log k) | wraps `heapq.nlargest`; not O(n log n) |
| `c.most_common()` (no arg) | O(n log n) | same | full sort |

### Idiomatic uses

```python
from collections import Counter

# Anagram by counts (beats anagram-by-sort)
def is_anagram(a, b):
    return Counter(a) == Counter(b)

# Top-K frequent
freq = Counter(words)
top_k = freq.most_common(k)
```

### Pitfalls

**`c[k]` returns 0 on missing key, not KeyError.** *Why:* it's a default. After `del c[k]`, `c[k]` returns 0 again. *What to do:* test `if c[k] > 0:` rather than `if k in c:` when zero and absent are equivalent.

---

<a id="defaultdict"></a>
## `collections.defaultdict`

### What it is internally

`dict` subclass with a *factory* (zero-argument callable). On a missing-key read via `[]`, calls the factory, **stores** the result, returns it. The "auto-create on read" is the load-bearing behavior — and the source of the most common bug.

### Idiomatic uses

```python
from collections import defaultdict

groups = defaultdict(list)
for k, v in pairs:
    groups[k].append(v)               # missing key → new empty list, then append

counts = defaultdict(int)
for x in arr:
    counts[x] += 1
```

### Pitfalls

**Reading creates the key.** *Why:* `defaultdict(list)['k']` returns `[]` *and* inserts `'k': []` into the dict. *What to do:* use `if k in d:` to test for existence without creating.

**Factory must be a callable.** `defaultdict(int)` — yes (`int()` returns 0). `defaultdict([])` — no (`[]` is an instance, not a callable).

---

<a id="deque"></a>
## `collections.deque`

### What it is internally

Doubly-linked list of *fixed-size blocks* (arrays of `PyObject*`, ~64 elements per block). Push/pop at either end is O(1); when a block fills, allocate a new one and link. Random access by index is O(n) worst case (must walk blocks). **Not** a `std::deque`-style segmented-array with O(1) random access.

### Operations table

| Operation | Average | Worst case |
|---|---|---|
| `dq.append(x)` / `appendleft(x)` | O(1) | O(1) |
| `dq.pop()` / `popleft()` | O(1) | O(1) |
| `dq[i]` | O(min(i, n − i)) | O(n) |
| `len(dq)` | O(1) | O(1) |

### Idiomatic uses

```python
from collections import deque

# BFS queue
q = deque([start])
while q:
    node = q.popleft()                # O(1) front-pop
    for nb in graph[node]: q.append(nb)

# Sliding-window-max (monotonic deque)
dq = deque()
```

### Pitfalls

**`dq[i]` is O(min(i, n − i)).** Random access is not O(1). If you need it, use `list`.

---

<a id="heapq"></a>
## `heapq`

### What it is internally

A *function library*, not a data type. Operates on a regular `list`, treating it as a [binary heap](../06_heaps/notes/01_heap_internals.md) with parent at index `(i − 1) // 2`. **It's a min-heap.** For max-heap, negate values.

`heapify(lst)` runs Floyd's bottom-up algorithm in O(n) (master derivation #6 — see [`06_heaps/notes/01_heap_internals.md`](../06_heaps/notes/01_heap_internals.md#heapify-is-on-not-on-log-n)). `heappush`, `heappop` are O(log n).

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `heapify(lst)` | O(n) | O(n) | bottom-up; **NOT** O(n log n) |
| `heappush(lst, x)` | O(log n) | O(log n) | sift-up |
| `heappop(lst)` | O(log n) | O(log n) | sift-down after extracting root |
| `heappushpop(lst, x)` | O(log n) | O(log n) | one op; faster than push + pop |
| `nlargest(k, iter)` | O(n log k) | O(n log k) | heap of size k |
| `lst[0]` (peek) | O(1) | O(1) | min always at index 0 |

### Idiomatic uses

```python
import heapq

# Top-K largest (heap of size k)
def top_k(arr, k):
    h = arr[:k]
    heapq.heapify(h)                  # O(k); NOT k×log(k) push
    for x in arr[k:]:
        heapq.heappushpop(h, x)
    return h

# Max-heap via negation
heapq.heappush(heap, -priority)
top = -heapq.heappop(heap)

# Tuple comparison (lexicographic)
heapq.heappush(heap, (count, name))
```

### Pitfalls

**`heapq` is min-heap; for max, negate.** No `heapq.max_*` exists.

**Heapify is O(n); repeated push is O(n log n).** Always `heapify` a known list rather than building incrementally.

**Heap compares with `<`.** Custom classes need `__lt__`; mixing types causes TypeError.

---

<a id="bisect"></a>
## `bisect`

### What it is internally

Binary search over a *pre-sorted* list. `bisect_left(lst, x)` returns the leftmost insertion point keeping the list sorted; `bisect_right(lst, x)` the rightmost. Both O(log n). `insort(lst, x)` is O(n) — the binary search is O(log n) but the actual insertion shifts elements.

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `bisect_left(lst, x)` | O(log n) | O(log n) | leftmost `i` with `lst[i] ≥ x` |
| `bisect_right(lst, x)` | O(log n) | O(log n) | leftmost `i` with `lst[i] > x` |
| `insort(lst, x)` | O(n) | O(n) | **not** O(log n) — insertion shifts |

### Idiomatic uses

```python
import bisect

# "Find first ≥ x"
i = bisect.bisect_left(sorted_lst, x)
if i < len(sorted_lst) and sorted_lst[i] == x:
    found = i

# Patience-sort LIS in O(n log n)
piles = []
for x in arr:
    i = bisect.bisect_left(piles, x)
    if i == len(piles): piles.append(x)
    else: piles[i] = x
```

### Pitfalls

**`insort` is O(n).** If you need O(log n) sorted-insertion, use `sortedcontainers.SortedList` (third-party).

---

<a id="lru_cache"></a>
## `functools.lru_cache`

### What it is internally

`@lru_cache(maxsize=128)` wraps a function with an `OrderedDict` mapping `(args, frozenset(kwargs))` to return values. On call: hash arguments, look up; on hit, return cached; on miss, call the function, store result, evict the oldest entry if over `maxsize`. Move-to-end on every access keeps "least recently used" at the front.

Cost per call: O(1) expected hash + O(1) OrderedDict access. Memory: O(min(maxsize, distinct argument combinations)).

### Idiomatic uses

```python
from functools import lru_cache

@lru_cache(maxsize=None)              # unbounded — full memoization
def fib(n):
    if n < 2: return n
    return fib(n - 1) + fib(n - 2)
```

### Pitfalls

**Arguments must be hashable.** No lists / dicts; convert to tuple / frozenset first.

**`maxsize=None` is unbounded — possible leak.** Fine for DP problems with bounded state space; risky elsewhere.

---

<a id="itertools"></a>
## `itertools`

| Function | What it does | Cost |
|---|---|---|
| `combinations(iter, r)` | all r-element combinations, lex order | O(C(n, r)) total |
| `permutations(iter, r)` | all r-permutations | O(P(n, r)) total |
| `product(*iters)` | Cartesian product | O(∏ |iter_i|) total |
| `accumulate(iter, func)` | running totals (default sum) | O(n) |
| `chain(*iters)` | concatenate iterables lazily | O(n) per consumed element |
| `groupby(iter, key)` | group **adjacent** elements (not SQL-style) | O(n) |

All of these are **iterators** — lazily generated, O(1) memory per emitted element.

---

<a id="pitfalls"></a>
## Common pitfalls (cross-cutting)

**Mutable default arguments.**
```python
def f(items=[]):       # BUG: default list created ONCE at definition, shared across calls
    items.append(1)
    return items
f(); f(); f()          # returns [1, 1, 1]
```
*What to do:* use `items=None` and initialize inside.

**Integer overflow doesn't exist.** Python ints are arbitrary-precision. The bad: arithmetic on huge ints is O(digit count). For competitive programming with bit tricks, this matters.

**Recursion limit.** Default 1000 frames. Deep DFS hits this. *What to do:* `sys.setrecursionlimit(10**6)` or rewrite iteratively.

**`is` vs `==`.** `is` checks identity; `==` checks equality. `1 is 1` may be True (small-int caching) but is implementation-defined. Use `==` always except for `is None`, `is True`, `is False`.

**The GIL.** Python threads can't run pure-Python bytecode in parallel. For CPU-bound parallelism, use `multiprocessing` or NumPy. For I/O-bound, threads are fine.

---

<a id="performance"></a>
## Performance

**The constant factor is ~50× the C++ equivalent for tight integer loops.** For `n = 10⁷` an O(n) Python solution takes 1–2 seconds where C++ takes 0.05. Compensate with:

- **Use C-implemented built-ins:** `sum`, `min`, `max`, `sorted`, `any`, `all`, `map`. These are 10× faster than equivalent Python loops.
- **Avoid attribute lookup in hot loops.** Bind `app = lst.append` outside the loop and call `app(x)`.
- **Use `collections` / `heapq` / `bisect` instead of hand-rolling.** Their C implementations dominate Python equivalents.

The opposite: PyPy makes naive Python ~C-fast. Not relevant for CPython but worth knowing.

---

<a id="cheat"></a>
## Cheat sheet

```
list:          append O(1) amort; pop() O(1); pop(0) O(n); [i] O(1); [i:j] O(j-i) COPY
dict / set:    get/set/in O(1) avg, O(n) worst; ordered (Py3.7+); SEED randomized for str
Counter:       O(n) build; .most_common(k) O(n log k)
defaultdict:   missing key auto-creates on read — beware silent dict growth
deque:         append/pop both ends O(1); [i] O(min(i, n-i))
heapq:         MIN-heap; heapify O(n); push/pop O(log n); -x for max
bisect:        bisect_left/right O(log n); insort O(n) due to shift
lru_cache:     one-decorator memoization; args must be hashable
itertools:     lazy iterators; O(1) memory per emitted element

GOLDEN RULE: prefer C-implemented built-ins over Python loops.
```

## Cross-references

- [Aggregate amortized](../00_foundations/02_complexity.md#aggregate-amortized-analysis), [dynamic-array doubling](../01_arrays_strings/notes/01_array_internals.md#why-fast--and-the-dynamic-array), [bucket-load argument](../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument), [seed randomization](../02_hashing/notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization), [heapify O(n)](../06_heaps/notes/01_heap_internals.md#heapify-is-on-not-on-log-n).
- Sister guides: [`cpp.md`](cpp.md), [`javascript.md`](javascript.md).

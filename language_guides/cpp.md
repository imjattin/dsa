# C++ For DSA — Internals First

> Conforms to `TEMPLATES/language_guide.md`.

## What this language is for in DSA

C++ gives you the most control: explicit memory, explicit types, explicit moves. The trade is verbosity. The win is *performance* — typically 10–100× faster than Python on tight inner loops, with predictable cache behavior and no interpreter overhead. The other win is *expressiveness* in the standard library: `std::set`, `std::map`, `std::unordered_map`, `std::priority_queue`, `std::deque`, `std::sort`, `std::lower_bound`, `std::stable_sort`, `std::nth_element` — all of these are battle-tested implementations with tight constants that you'd struggle to outperform.

**When to pick C++:** competitive programming with tight time limits; problems that require predictable performance or tight memory layout; when you genuinely care about milliseconds. **When not to pick C++:** the rest of the time. The verbosity costs interview clock time, and the manual memory management invites bugs that don't show up in Python or JavaScript.

## Table of contents

1. [`std::vector` — the dynamic array](#vector)
2. [`std::array` — fixed-size array on the stack](#array)
3. [`std::string`](#string)
4. [`std::unordered_map` — chained hash table](#unordered_map)
5. [`std::map` — red-black tree](#map)
6. [`std::unordered_set` and `std::set`](#set)
7. [`std::deque`](#deque)
8. [`std::queue` and `std::stack`](#queue_stack)
9. [`std::priority_queue` — heap on a vector](#priority_queue)
10. [`std::sort` — introsort](#sort)
11. [`std::lower_bound` / `std::upper_bound` — binary search](#bound)
12. [Iterator invalidation](#invalidation)
13. [Common pitfalls](#pitfalls)
14. [Performance](#performance)
15. [Cheat sheet](#cheat)

---

<a id="vector"></a>
## `std::vector` — the dynamic array

### What it is internally

A `vector` is a resizable array — contiguous memory, just like a plain C array. When it runs out of space, it allocates a new block (typically twice as big), copies everything over, and frees the old block. That's why most pushes are O(1) but occasionally one is O(n) (the resize). Averaged across many pushes, it's O(1) — the [aggregate amortized argument](../00_foundations/02_complexity.md#aggregate-amortized-analysis) makes this rigorous.

The struct itself is tiny: three pointers (or a pointer plus two sizes) — start of data, end of size, end of capacity. The growth factor is implementation-defined: `libstdc++` and `libc++` both use 2.0; MSVC uses 1.5. Any factor greater than 1 gives amortized O(1) push.

Elements are stored *by value*, not by pointer. `vector<int>` is `n` contiguous ints — far better cache behavior than Python's `list` or Java's `ArrayList` (which store pointers to boxed objects).

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `v[i]` / `v.at(i)` | O(1) | O(1) | direct indexing into a contiguous block; `at` adds a bounds check |
| `v.push_back(x)` | O(1) | O(n) | normally just writes to the end; the worst case is the resize-and-copy |
| `v.pop_back()` | O(1) | O(1) | drop the last slot; capacity does NOT shrink |
| `v.insert(it, x)` | O(n) | O(n) | every element after `it` shifts right one slot |
| `v.erase(it)` | O(n) | O(n) | every element after `it` shifts left one slot |
| `v.resize(n)` | O(n) | O(n) | grows or truncates |
| `v.reserve(n)` | O(n) | O(n) | one-shot capacity allocation; **avoids reallocations during pushes** |
| `v.size()`, `v.capacity()` | O(1) | O(1) | stored as fields |

### Idiomatic uses

```cpp
// Reserve for known-size pushes — avoids realloc invalidation
std::vector<int> v;
v.reserve(n);
for (int i = 0; i < n; ++i) v.push_back(compute(i));

// 2D matrix
std::vector<std::vector<int>> grid(m, std::vector<int>(n, 0));

// Iteration — prefer ranged-for; iterators are also valid
for (int x : v) { /* ... */ }
for (auto it = v.begin(); it != v.end(); ++it) { /* ... */ }
```

### Pitfalls

**Iterator / pointer invalidation on push.** A doubling realloc moves the buffer to a new address; any pointer or iterator that pointed into the old buffer now points to memory that's been freed. If you know the final size, `reserve(n)` once up front and you'll never realloc; never store raw pointers across `push_back`.

**`v.erase(it)` is O(n).** It shifts every subsequent element left by one slot. If you need cheap removal from the middle, you don't want a vector — try `std::list` (a linked list, but cache-hostile) or rethink the algorithm so removals happen at the end.

**`v[i]` doesn't bounds-check; `v.at(i)` does.** `[]` is the C-style fast path with no check; `at` throws `std::out_of_range` if `i` is out of range. In performance-critical code use `[]`; in correctness-critical code use `at`.

**Don't confuse `size_t` with `int`.** `v.size()` returns `size_t` (unsigned). Comparing `i < v.size()` with `int i` triggers implicit conversion warnings; subtracting two `size_t`s wraps around to a huge value if the result would have been negative. In DSA code, just cast to `(int)v.size()`.

---

<a id="array"></a>
## `std::array`

A `std::array<T, N>` is a fixed-size array — the size is part of the type and is known at compile time. It lives on the stack (no heap allocation), and there's no resize machinery because the size never changes. Access is O(1), the same as `vector`. Use it when the size is a compile-time constant and you want to avoid heap overhead.

```cpp
std::array<int, 1000> a{};   // zero-initialized; lives on the stack
```

---

<a id="string"></a>
## `std::string`

A `std::string` is a mutable, contiguous character buffer — basically `vector<char>` with the same doubling-resize behavior, plus string-specific operations. Most implementations use **small-string optimization (SSO)**: strings up to about 15 characters live inside the string struct itself, no heap allocation. Longer strings spill out to a heap buffer. SSO makes short strings essentially free.

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `s[i]` | O(1) | O(1) | direct indexing into the buffer |
| `s += c` | O(1) | O(n) | amortized O(1); the worst case is a resize-and-copy |
| `s + t` (concat) | O(\|s\| + \|t\|) | same | allocates a new string and copies both halves in |
| `s.substr(i, len)` | O(len) | O(len) | allocates a copy of the substring |
| `s.find(t)` | O(\|s\| × \|t\|) avg | same | naive substring search; some implementations use Boyer-Moore-style — implementation-defined |

Because C++ strings are *mutable*, the [string-build-by-`+=` quadratic](../01_arrays_strings/notes/05_strings.md#mechanics-with-a-trace--the--quadratic) that bites Python and Java does not apply here. `s += c` is amortized O(1).

---

<a id="unordered_map"></a>
## `std::unordered_map` — chained hash table

### What it is internally

An `unordered_map` is a hash table — keys go through a hash function that produces a slot number, and you jump straight to that slot to read or write. That's why lookups are O(1) on average. The "unordered" in the name means iteration order is not the insertion order or any sorted order — it's whatever order the keys happen to land in slots.

The specific layout is a **chained hash table**: an array of bucket-list-head pointers, where each bucket is a singly linked list of `(key, value, hash)` nodes. When two keys hash to the same slot, the new node gets prepended to that bucket's linked list. The hash function comes from `std::hash<KeyType>` (specialized for built-in types; you write your own for custom types).

Default load factor is 1.0; once the average bucket has more than one entry, the table rehashes — bucket count grows to roughly `2 × current` (rounded to the next prime), and every entry is rehashed into a new slot. **Worst case is O(n)** when many keys collide into one bucket — see [`02_hashing/notes/04_collisions_and_attacks.md`](../02_hashing/notes/04_collisions_and_attacks.md). Unlike Python, **C++ does not randomize the hash seed by default**, so adversarial inputs can force O(n) per operation. Competitive programmers know to wrap the hash in a random salt for safety.

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `m[k]` | O(1) | O(n) | hash → slot → walk the bucket; inserts a default value if `k` absent |
| `m.find(k)` | O(1) | O(n) | returns iterator; `m.end()` if absent |
| `m.insert({k, v})` | O(1) | O(n) | amortized including rehash |
| `m.erase(k)` | O(1) | O(n) | unlink from the bucket |
| iter `for (auto& p : m)` | O(n) | O(n) | order is whatever the slots dictate |

### Idiomatic uses

```cpp
std::unordered_map<int, int> seen;
for (int i = 0; i < n; ++i) {
    auto it = seen.find(target - nums[i]);
    if (it != seen.end()) return {it->second, i};   // use find, not [], to avoid auto-insert
    seen[nums[i]] = i;
}

// Custom hash for std::pair
struct PairHash {
    size_t operator()(const std::pair<int,int>& p) const {
        return std::hash<int>{}(p.first) ^ (std::hash<int>{}(p.second) << 1);
    }
};
std::unordered_map<std::pair<int,int>, int, PairHash> m;
```

### Pitfalls

**`m[k]` auto-inserts a default value if `k` is absent.** `[]` returns a reference, so the table has to materialize an entry to give you a reference to. Use `m.find(k)` for read-only lookups; reserve `[]` for cases where you actually intend to write.

**Iterator invalidation on rehash.** A rehash rebuilds the bucket array, so every iterator into the old buckets is now pointing at freed memory. Don't keep iterators across `insert` / `erase` unless you're sure no rehash happened (you can `reserve` up front to make this guarantee).

**Adversarial inputs can force O(n) per op.** C++ doesn't randomize the hash seed (unlike Python). For `std::hash<int>`, the typical default is `identity_hash(x) = x`, which loses against `[1, m, 2m, 3m, ...]` for table size `m` — every key lands in the same bucket. In competitive programming, use a custom hash with a random salt, or fall back to `std::map` (O(log n) guaranteed).

---

<a id="map"></a>
## `std::map` — red-black tree

A `map` is a balanced binary search tree — specifically a red-black tree in both `libstdc++` and `libc++`. Every operation walks from root to leaf (or back), so the cost is the tree's height: log n. The "red-black" rules keep the tree balanced as you insert and erase, so the height stays around log n in the worst case — no average-case caveat. Iteration goes in sorted key order, which is what `unordered_map` doesn't do.

| Operation | Average | Worst case |
|---|---|---|
| `m[k]`, `find`, `insert`, `erase` | O(log n) | O(log n) |
| `m.lower_bound(k)`, `upper_bound(k)` | O(log n) | O(log n) |
| iter | O(n) | O(n) — sorted order |

Use `std::map` when:
- You need range queries (`lower_bound` / `upper_bound`) — `unordered_map` can't do these.
- You need worst-case guarantees (no adversarial-input concerns).
- You need sorted iteration.

Otherwise, `unordered_map` is faster on average — the hash table has smaller constants than the tree walk.

---

<a id="set"></a>
## `std::unordered_set` and `std::set`

Same containers as the maps, but with no values — just keys. Same physical structures: `unordered_set` is a chained hash table, `set` is a red-black tree. Same operation costs as the corresponding maps.

```cpp
std::unordered_set<int> seen;
seen.insert(x);
if (seen.count(x)) { /* O(1) avg */ }

std::set<int> sorted_vals;        // sorted; supports range queries
auto it = sorted_vals.lower_bound(x);
```

---

<a id="deque"></a>
## `std::deque`

A `deque` is a sequence of fixed-size chunks linked together by an index of pointers (one pointer per chunk). You can push or pop from either end in O(1) without shifting elements — when one end's chunk fills up, a new chunk gets allocated and added to the index. Random access (`d[i]`) is also O(1), but slower than `vector`'s: you have to figure out which chunk holds index `i` and then index into that chunk, so it's two indirections instead of one.

Used as the underlying container for `std::queue` and `std::stack` by default.

---

<a id="queue_stack"></a>
## `std::queue` and `std::stack`

These are container *adaptors* — thin wrappers around an underlying container that expose only a restricted interface. `std::queue` wraps a `std::deque` (default) and exposes only FIFO operations: push at the back, pop and peek at the front. `std::stack` wraps a `std::deque` (default) and exposes only LIFO operations: push, pop, and peek at the top. Either could be backed by `std::vector` (for `stack`) or `std::list` instead, but the defaults are fine.

```cpp
std::stack<int> s;
s.push(x);
int top = s.top();    // peek
s.pop();              // void; doesn't return the popped value

std::queue<int> q;
q.push(x);
int front = q.front();
q.pop();
```

**Pitfall.** `pop()` returns void — peek with `top()` or `front()` first, then `pop()`.

---

<a id="priority_queue"></a>
## `std::priority_queue` — heap on a vector

### What it is internally

A `priority_queue` is a max-heap stored in a vector. The largest element is always at the top. Push and pop are O(log n) — they bubble through the tree's height (the heap is a complete binary tree of height log n laid out flat in array memory). The top of the heap lives at index 0; for any node at index `i`, its children are at `2i+1` and `2i+2`. No pointers are needed.

The default comparator is `std::less<T>`, which (counterintuitively) puts the *largest* value at the top — `priority_queue<T, Container, Compare>` keeps the heap property "Compare(child, parent) is true," so `less` means "parent ≥ child," which gives a max-heap. For a min-heap, use `std::greater<T>`.

`make_heap` (heapifying an existing array) is O(n) (Floyd's bottom-up — master derivation #6). `push` and `pop` are O(log n) each.

### Operations table

| Operation | Cost | Note |
|---|---|---|
| `pq.push(x)` | O(log n) | sift-up: walk from new leaf toward the root, swapping while out of order |
| `pq.pop()` | O(log n) | swap root with last leaf, drop the leaf, sift-down the new root |
| `pq.top()` | O(1) | the root is always at index 0 |
| `pq.size()` | O(1) | stored |

### Idiomatic uses

```cpp
// Default — max-heap
std::priority_queue<int> pq;
pq.push(3); pq.push(1); pq.push(4);
pq.top();   // 4

// Min-heap (NB: std::greater<int> is the comparator that puts smaller values first)
std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;

// Min-heap with custom comparator
auto cmp = [](const Edge& a, const Edge& b) { return a.weight > b.weight; };  // greater → min-heap
std::priority_queue<Edge, std::vector<Edge>, decltype(cmp)> pq(cmp);
```

### Pitfalls

**Default is max-heap.** The comparator is `std::less<T>`, which keeps the *greatest* element at the top. For a min-heap, explicitly pass `std::greater<T>` and read the type signature carefully.

**No `decrease-key` operation.** A binary heap doesn't natively support O(log n) priority updates without a side-index telling you where each key lives. The standard workaround is to push the new (lower) priority and skip stale entries on `pop` (lazy deletion). See Dijkstra's implementation in [`07_graphs/notes/04_shortest_paths.md`](../07_graphs/notes/04_shortest_paths.md).

---

<a id="sort"></a>
## `std::sort` — introsort

### What it is internally

C++'s `std::sort` uses **introsort** — a hybrid algorithm that starts as quicksort (fast on average, sorts in-place), but switches to heapsort if the recursion goes too deep (more than `2 × log₂ n` levels). This switch prevents quicksort's O(n²) worst case while keeping the O(n log n) average-case speed. For very small subarrays (typically ≤ 16 elements), it switches again to insertion sort, which has lower constant overhead even though its asymptotic cost is worse.

This hybrid achieves the [Ω(n log n)](../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts) bound *worst case*, not just average. **It is unstable** — two elements that compare equal may end up in either order.

For stable sort, use `std::stable_sort` (typically merge sort, O(n log² n) worst case with O(1) extra memory, or O(n log n) with O(n) extra).

### Operations table

| Function | Cost | Note |
|---|---|---|
| `std::sort(begin, end)` | O(n log n) | unstable; introsort |
| `std::sort(begin, end, cmp)` | O(n log n) | with comparator |
| `std::stable_sort(begin, end)` | O(n log n) or O(n log² n) | stable |
| `std::nth_element(begin, mid, end)` | O(n) avg | partial sort: `mid` ends up at its final position; left ≤ it ≤ right; **for K-th order stat** |
| `std::partial_sort(begin, mid, end)` | O(n log k) | sort first k, leave rest unsorted |

### Idiomatic uses

```cpp
std::vector<int> v = {3, 1, 4, 1, 5};
std::sort(v.begin(), v.end());                    // ascending
std::sort(v.begin(), v.end(), std::greater<int>()); // descending

// Custom comparator (lambda)
std::sort(pts.begin(), pts.end(), [](const Pt& a, const Pt& b) {
    return a.x*a.x + a.y*a.y < b.x*b.x + b.y*b.y;
});

// Find K-th smallest in O(n) average
std::nth_element(v.begin(), v.begin() + k, v.end());
int kth = v[k];
```

### Pitfalls

**`std::sort` is unstable; use `std::stable_sort` if order of equals matters.**

**Comparator must be a strict weak ordering.** `std::sort` requires that for any two elements `a` and `b`, exactly one of `cmp(a, b)` and `cmp(b, a)` is true (or both are false, meaning they're equivalent). Using `<=` instead of `<` violates this — `cmp(a, a)` would be true, which makes the sort enter undefined behavior (in practice, infinite loops or crashes). Always use strict `<` in comparators: `cmp(a, b) = a.field < b.field`.

**`std::nth_element` reorders the input around the K-th.** It's a partial quickselect-style partition, so the array gets rearranged. If you need the original order preserved, copy first.

---

<a id="bound"></a>
## `std::lower_bound` / `std::upper_bound` — binary search

| Function | Returns | Cost |
|---|---|---|
| `std::lower_bound(b, e, x)` | iterator to leftmost element `≥ x` | O(log n) |
| `std::upper_bound(b, e, x)` | iterator to leftmost element `> x` | O(log n) |
| `std::binary_search(b, e, x)` | bool — is `x` present? | O(log n) |
| `std::equal_range(b, e, x)` | pair of `(lower_bound, upper_bound)` | O(log n) |

The pair `(lower_bound, upper_bound)` brackets all elements equal to `x`.

```cpp
auto it = std::lower_bound(v.begin(), v.end(), x);
if (it != v.end() && *it == x) {
    int idx = it - v.begin();
    // found at idx
}
```

**Caveat.** `std::lower_bound` works on iterators; for non-random-access iterators (e.g., `std::list`), it still does the search but with O(n) traversal — only random-access iterators give O(log n) because binary search needs to jump to the midpoint in O(1). Always pass `vector::iterator` (random-access).

---

<a id="invalidation"></a>
## Iterator invalidation

When you add or remove elements from a container, C++ may need to move everything to a new memory location (vector resizing, when capacity runs out) or restructure internally (map rebalancing, hash-table rehashing). Any iterator (which is essentially a pointer into the container) you held before that operation now points to invalid memory. The code still compiles, runs, and crashes unpredictably — it's a silent bug, not a compile error or a clean exception. The rules below tell you which operations invalidate which iterators.

| Container | Operation | Invalidates |
|---|---|---|
| `vector` | `push_back` causing realloc | all iterators and pointers |
| `vector` | `insert` / `erase` at position `p` | iterators at and after `p` |
| `deque` | `push_front` / `push_back` | all iterators (but pointers to elements stay valid) |
| `unordered_map` / `unordered_set` | `insert` causing rehash | all iterators |
| `unordered_map` / `unordered_set` | `erase(key)` | only the iterator to the erased element |
| `map` / `set` | `insert` | none |
| `map` / `set` | `erase(it)` | only `it` |

**The general rule:** if you're going to mutate a container while iterating, either (a) reserve capacity up front so no realloc/rehash happens, or (b) use the iterator returned by `erase` to continue the loop:

```cpp
for (auto it = v.begin(); it != v.end(); ) {
    if (should_remove(*it)) it = v.erase(it);   // erase returns next valid iterator
    else ++it;
}
```

---

<a id="pitfalls"></a>
## Common pitfalls (cross-cutting)

**Slow I/O.**
```cpp
std::ios::sync_with_stdio(false);   // disconnect cin from C's stdio
std::cin.tie(nullptr);              // don't flush cout before each cin
```
By default, `cin` and `cout` synchronize with C's `printf`/`scanf` so you can mix them safely. That synchronization costs 5–10× speed. Paste these two lines at the top of `main` for any DSA problem with large input.

**Integer overflow.** `int` is 32 bits on most platforms (max about `2.1 × 10⁹`). When `int + int` exceeds that, it overflows silently, with undefined behavior — no exception, no warning, just a wrong answer that may or may not show up in tests. For sums or products that can exceed `2³¹`, use `long long` (64-bit, max about `9.2 × 10¹⁸`).

**`(lo + hi) / 2` overflows.** If `lo + hi` exceeds `INT_MAX`, the addition overflows before the division has a chance to bring it back into range. Always write `lo + (hi - lo) / 2` instead — the subtraction stays in range, then half of a non-negative number is fine.

**Pass by value vs by reference.** Passing a `std::vector` by value copies the entire array — every element, every byte. For read-only access, pass by `const` reference (`const std::vector<int>&`); for mutation, pass by reference; pass by value only for small types (`int`, `double`, pointers).

**Range-for over a `std::vector<bool>`.** `vector<bool>` is specialized as a *bit-packed* container (each element is 1 bit, not a `bool`). A range-for over it returns *proxy* objects, not real `bool&` references — so `auto&` doesn't behave the way you'd expect. Treat it as a special case, or use `std::vector<char>` if you don't need the space saving.

**Don't `using namespace std;` in headers** (or anywhere in production code). It pulls every name from `std` into the global namespace, which causes silent name collisions. It's fine in competitive-programming source files where the file is throwaway.

---

<a id="performance"></a>
## Performance

**The constants are small.** A tight C++ loop runs at near-CPU-clock-speed: about 10⁹ simple ops/sec on modern hardware. The 10⁸-ops budget assumed by interview / competitive problems leaves you headroom.

Knobs that matter:
- `reserve()` before push-heavy loops to avoid the resize-and-copy.
- `emplace_back(args...)` instead of `push_back(T(args...))` — constructs the element in place inside the vector, skipping an intermediate copy/move.
- `const T&` for read-only function parameters of non-trivial types — avoids copying the whole object.
- `std::move(x)` when transferring ownership — turns a copy into a pointer swap.
- Compile with `-O2` or `-O3` for benchmark-style work.

The biggest performance trap in DSA C++ is **not** algorithmic — it's I/O. The `sync_with_stdio(false)` line at the top of `main` is the single highest-impact optimization in competitive programming.

---

<a id="cheat"></a>
## Cheat sheet

```
vector<T>:           push_back O(1) amort; [i] O(1); reserve(n) before tight loops
unordered_map<K,V>:  O(1) avg, O(n) worst; NO seed randomization — beware adversarial input
map<K,V>:            O(log n) GUARANTEED; supports lower_bound/upper_bound; sorted iter
priority_queue<T>:   max-heap default; std::greater<T> for min-heap
sort:                introsort; O(n log n) worst; UNSTABLE; use stable_sort if needed
nth_element:         O(n) avg partial sort for K-th order statistic
lower_bound:         leftmost iter >= x; works on random-access iterators in O(log n)
deque:               O(1) both ends; backed std::queue / std::stack
string:              MUTABLE; SSO for short strings; += O(1) amortized

GOLDEN RULES:
  - sync_with_stdio(false); cin.tie(nullptr);
  - Use `find()` for read-only lookups in unordered_map; `[]` auto-inserts
  - `lo + (hi - lo) / 2` for binary search midpoint (no overflow)
  - long long for sums that could exceed 2^31
```

## Cross-references

- [Aggregate amortized](../00_foundations/02_complexity.md#aggregate-amortized-analysis), [comparison-sort lower bound](../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts), [bucket-load argument](../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument), [seed randomization](../02_hashing/notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization), [heapify O(n)](../06_heaps/notes/01_heap_internals.md#heapify-is-on-not-on-log-n).
- Sister guides: [`python.md`](python.md), [`javascript.md`](javascript.md).

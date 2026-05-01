# C++ For DSA — Internals First

> Conforms to `TEMPLATES/language_guide.md`.

## What this language is for in DSA

C++ gives you the most control: explicit memory, explicit types, explicit moves. The trade is verbosity. The win is *performance* — typically 10–100× faster than Python on tight inner loops, with predictable cache behavior and no interpreter overhead. The other win is *expressiveness* in the standard library: `std::set`, `std::map`, `std::unordered_map`, `std::priority_queue`, `std::deque`, `std::sort`, `std::lower_bound`, `std::stable_sort`, `std::nth_element` — all of these are battle-tested, optimal-constant implementations that you'd struggle to outperform.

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
12. [Common pitfalls](#pitfalls)
13. [Performance](#performance)
14. [Cheat sheet](#cheat)

---

<a id="vector"></a>
## `std::vector` — the dynamic array

### What it is internally

A contiguous heap-allocated buffer. Three pointers / size in the struct: data start, size, capacity. Append uses [doubling amortization](../01_arrays_strings/notes/01_array_internals.md#why-fast--and-the-dynamic-array). The growth factor is implementation-defined: **`libstdc++` uses 2.0; `libc++` uses 2.0; MSVC uses 1.5.** All three give amortized O(1) push (the [aggregate amortized argument](../00_foundations/02_complexity.md#aggregate-amortized-analysis) goes through for any factor > 1).

Elements are stored *by value*, not by pointer. `vector<int>` is `n` contiguous ints — far better cache behavior than Python's `list` or Java's `ArrayList`.

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `v[i]` / `v.at(i)` | O(1) | O(1) | `at` does bounds-check + throws |
| `v.push_back(x)` | O(1) | O(n) | doubling realloc; amortized O(1) |
| `v.pop_back()` | O(1) | O(1) | does NOT shrink capacity |
| `v.insert(it, x)` | O(n) | O(n) | shifts elements at and after `it` |
| `v.erase(it)` | O(n) | O(n) | shifts subsequent elements left |
| `v.resize(n)` | O(n) | O(n) | grows or truncates |
| `v.reserve(n)` | O(n) | O(n) | one-shot capacity allocation; **avoids reallocations during pushes** |
| `v.size()`, `v.capacity()` | O(1) | O(1) | stored |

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

**Iterator / pointer invalidation on push.** *Why:* a doubling realloc moves the buffer; pointers and iterators into the old buffer become dangling. *What to do:* call `reserve(n)` before push-heavy loops if you know the final size; never store raw pointers across `push_back`.

**`v.erase(it)` is O(n).** *Why:* shifts subsequent elements. *What to do:* if you need O(1) removal anywhere, you don't want a vector — try `std::list` (linked list, but cache-hostile) or rethink the algorithm.

**`v[i]` doesn't bounds-check; `v.at(i)` does.** *Why:* `[]` is the C-style fast path; `at` throws `std::out_of_range`. *What to do:* in performance-critical code use `[]`; in correctness-critical code use `at`.

**Don't confuse `size_t` with `int`.** `v.size()` returns `size_t` (unsigned). Comparing `i < v.size()` with `int i` triggers implicit conversion warnings; subtracting two `size_t`s can wrap around to a huge value if the result would be negative. *What to do:* cast to `(int)v.size()` in DSA code.

---

<a id="array"></a>
## `std::array`

A fixed-size, stack-allocated array with size known at compile time: `std::array<int, 100>`. Same access cost as `vector` (`O(1)`), no heap allocation, no doubling — the size is fixed. Use when the size is a compile-time constant and you don't want heap overhead.

```cpp
std::array<int, 1000> a{};   // zero-initialized; lives on the stack
```

---

<a id="string"></a>
## `std::string`

A mutable, contiguous character buffer with the same doubling amortization as `vector<char>`. Most implementations use **small-string optimization (SSO)**: strings up to ~15 characters live inside the string struct itself (no heap allocation); longer strings allocate a heap buffer. SSO makes short strings essentially free.

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `s[i]` | O(1) | O(1) | direct indexing |
| `s += c` | O(1) | O(n) | amortized O(1); SSO makes short cases free |
| `s + t` (concat) | O(\|s\| + \|t\|) | same | allocates a new string |
| `s.substr(i, len)` | O(len) | O(len) | allocates a copy |
| `s.find(t)` | O(\|s\| × \|t\|) avg | same | naive substring search; some impls use Boyer-Moore-like — implementation-defined |

C++ strings are *mutable*, so the [string-build-by-`+=` quadratic](../01_arrays_strings/notes/05_strings.md#mechanics-with-a-trace--the--quadratic) that bites Python and Java does *not* apply. `s += c` is O(1) amortized.

---

<a id="unordered_map"></a>
## `std::unordered_map` — chained hash table

### What it is internally

A **chained hash table**: array of bucket-list-head pointers, each bucket a singly linked list of `(key, value, hash)` nodes. Default hash function from `std::hash<KeyType>` (specialized for built-ins; user-supplied for custom types).

Default load factor is 1.0; rehashing occurs when load exceeds 1.0 (or via `rehash()` / `reserve()`). Bucket count grows to the next prime ≥ `2 × current` on rehash. **Worst case is O(n)** under collisions — see [`02_hashing/notes/04_collisions_and_attacks.md`](../02_hashing/notes/04_collisions_and_attacks.md). Unlike Python, **C++ does not randomize the hash seed by default**, so adversarial inputs *can* force O(n) per operation. Competitive programmers know to wrap the hash in a random seed for safety against tailored test cases.

### Operations table

| Operation | Average | Worst case | Note |
|---|---|---|---|
| `m[k]` | O(1) | O(n) | inserts default value if `k` absent |
| `m.find(k)` | O(1) | O(n) | returns iterator; `m.end()` if absent |
| `m.insert({k, v})` | O(1) | O(n) | amortized including rehash |
| `m.erase(k)` | O(1) | O(n) | |
| iter `for (auto& p : m)` | O(n) | O(n) | unordered |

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

**`m[k]` auto-inserts a default value if `k` is absent.** *Why:* `[]` returns a reference, so the table must materialize an entry. *What to do:* use `m.find(k)` for read-only lookups; only use `[]` when you intend to write.

**Iterator invalidation on rehash.** *Why:* rehashing rebuilds the bucket array; iterators into the old buckets become invalid. *What to do:* don't keep iterators across `insert` / `erase` unless you're sure no rehash happened.

**Adversarial inputs can force O(n) per op.** *Why:* C++ doesn't randomize the hash seed (unlike Python). For `std::hash<int>`, the typical default is `identity_hash(x) = x`, which loses against `[1, m, 2m, 3m, ...]` for table size `m`. *What to do:* in competitive programming, use a custom hash with a random salt or use `std::map` (O(log n) guaranteed).

---

<a id="map"></a>
## `std::map` — red-black tree

A **balanced binary search tree** (red-black tree in `libstdc++` and `libc++`). Operations are O(log n) *guaranteed* — no average-case caveat. Iterates in sorted key order.

| Operation | Average | Worst case |
|---|---|---|
| `m[k]`, `find`, `insert`, `erase` | O(log n) | O(log n) |
| `m.lower_bound(k)`, `upper_bound(k)` | O(log n) | O(log n) |
| iter | O(n) | O(n) — sorted order |

Use `std::map` when:
- You need range queries (`lower_bound` / `upper_bound`) — `unordered_map` can't do these.
- You need worst-case guarantees (no adversarial-input concerns).
- You need sorted iteration.

Otherwise, `unordered_map` is faster on average.

---

<a id="set"></a>
## `std::unordered_set` and `std::set`

Same as the maps but with no values — keys only. Same internal structures (hash table / red-black tree). Same operation costs.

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

A *segmented array* — fixed-size blocks with an index of pointers to blocks. O(1) push/pop at *both* ends. O(1) random access (the segmentation is hidden behind a clever indexing scheme). Slower constant than `vector` due to the indirection.

Used as the underlying container for `std::queue` and `std::stack` by default.

---

<a id="queue_stack"></a>
## `std::queue` and `std::stack`

Container adaptors. `std::queue` wraps a `std::deque` (default) and exposes only FIFO operations. `std::stack` wraps a `std::deque` (default) and exposes only LIFO operations. Both could be backed by `std::vector` (for `stack`) or `std::list` (for either).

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

**Pitfall.** `pop()` returns void. To "pop and use," peek first then pop.

---

<a id="priority_queue"></a>
## `std::priority_queue` — heap on a vector

### What it is internally

A binary heap, stored on a `std::vector<T>` by default, **max-heap** by default. The default comparator is `std::less<T>` (counterintuitively — `priority_queue<T, Container, Compare>` puts the *largest* value at the top when `Compare` is `less`). For a min-heap, use `std::greater<T>`.

`make_heap` is O(n) (Floyd's bottom-up — master derivation #6). `push` and `pop` are O(log n) each.

### Operations table

| Operation | Cost | Note |
|---|---|---|
| `pq.push(x)` | O(log n) | sift-up |
| `pq.pop()` | O(log n) | extract-top + sift-down |
| `pq.top()` | O(1) | peek |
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

**Default is max-heap.** *Why:* the comparator is `std::less<T>`, which puts the *greatest* element at the top (because the heap property "no child is greater than parent" means the root is the max). *What to do:* explicitly use `std::greater<T>` for min-heap. Read the type signature carefully.

**No `decrease-key` operation.** *Why:* a binary heap doesn't natively support O(log n) priority updates without the index. *What to do:* the standard workaround is to push the new (lower) priority and skip stale entries on `pop` (lazy deletion). See Dijkstra's implementation in [`07_graphs/notes/04_shortest_paths.md`](../07_graphs/notes/04_shortest_paths.md).

---

<a id="sort"></a>
## `std::sort` — introsort

### What it is internally

**Introsort** — a hybrid of quicksort, heapsort, and insertion sort. Starts with quicksort (median-of-three pivot); if recursion depth exceeds `2 × log₂ n` (a sign of bad pivot luck), switches to heapsort to guarantee O(n log n) worst case; for sub-arrays smaller than ~16 elements, switches to insertion sort (lower constant for small inputs).

This hybrid achieves the [Ω(n log n)](../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts) bound *worst case*, not just average. **It is unstable** — equal elements may be reordered.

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

**Comparator must be a strict weak ordering.** *Why:* `std::sort` requires `cmp(a, b) || cmp(b, a)` to be either both true (impossible, contradiction) or one true (strict ordering). Using `<=` instead of `<` violates the requirement (both `cmp(a, a) = true`) and causes UB. *What to do:* always use strict `<` in comparators; `cmp(a, b) = a.field < b.field`.

**`std::nth_element` reorders the input around the K-th.** *Why:* it's a partial quickselect-style partition. *What to do:* if you need the original order preserved, copy first.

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

**Caveat.** `std::lower_bound` works on iterators; for non-random-access iterators (e.g., `std::list`), it still does the search but with O(n) traversal — only random-access iterators give O(log n). Always pass `vector::iterator` (random-access).

---

<a id="pitfalls"></a>
## Common pitfalls (cross-cutting)

**Slow I/O.**
```cpp
std::ios::sync_with_stdio(false);   // disconnect cin from C's stdio
std::cin.tie(nullptr);              // don't flush cout before each cin
```
*Why:* default cin/cout are synchronized with C's `printf`/`scanf` for safety; that synchronization costs 5–10× speed. *What to do:* paste these two lines at the top of `main` for any DSA problem with large input.

**Integer overflow.** `int` is 32 bits on most platforms (max `~2.1 × 10⁹`). `int + int` past this overflows silently with undefined behavior. For sums or products that can exceed `2³¹`, use `long long` (64-bit, max `~9.2 × 10¹⁸`).

**`(lo + hi) / 2` overflows.** *Why:* if `lo + hi > INT_MAX`, the addition overflows. *What to do:* always `lo + (hi - lo) / 2`.

**Pass by value vs by reference.** *Why:* passing a `std::vector` by value copies the entire array. *What to do:* pass by `const reference` for read-only (`const std::vector<int>&`); by reference for mutation; by value only for small types (`int`, `double`, pointers).

**Range-for over a `std::vector<bool>`.** `vector<bool>` is specialized as a *bit-packed* container (each element is 1 bit, not a `bool`). Range-for over it returns *proxy* objects, not real `bool&`. Treat it as a special case, or use `std::vector<char>` if you don't need the space saving.

**Don't `using namespace std;` in headers** (or anywhere in production code). It's fine in competitive-programming source files.

---

<a id="performance"></a>
## Performance

**The constants are small.** A tight C++ loop runs at near-CPU-clock-speed: ~10⁹ simple ops/sec on modern hardware. The 10⁸ budget assumed by interview / competitive problems leaves headroom.

Knobs that matter:
- `reserve()` before push-heavy loops to avoid reallocations.
- `emplace_back(args...)` instead of `push_back(T(args...))` to construct in place.
- `const T&` for read-only function parameters of non-trivial types.
- `std::move(x)` when transferring ownership (avoids copy).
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

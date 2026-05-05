# What An Array Actually Is

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #2 (dynamic-array doubling).

Before you can reason about algorithms on arrays, you need to know what an array actually is in memory. This note covers that: what an array physically is, what makes random access O(1), and how a "dynamic array" (like Python `list`, C++ `vector`, JS `Array`) handles growing without copying everything every time.

## What this concept is

An array is the answer to a simple question: *if you want to store a sequence of values and grab any one of them in constant time, what's the simplest possible memory layout?*

The answer is **contiguous bytes, all the same size, addressable by index**. Every other property of arrays — O(1) access, O(n) front-insertion, cache-friendliness, the surprising O(1) amortized push at the end of a `vector` / `list` / JS array — falls out of that single layout choice. None of them is a separate fact you have to memorize.

## First-principles construction

Start with the fact that a CPU does not understand "an array." It understands two things: **memory addresses** and **arithmetic**. The trick of arrays is that those two are enough.

Suppose you want to store six 4-byte integers. You ask the OS for 24 contiguous bytes. The OS gives you a starting address, say `100`:

```
address:  100   104   108   112   116   120
value:  [  3 ][  7 ][  1 ][  4 ][  9 ][  2 ]
index:    0     1     2     3     4     5
```

To read element `i`, you compute `100 + i × 4` and dereference. That's one multiplication and one addition — two CPU instructions plus a memory load. **The cost does not depend on `i`.** That is what "O(1) random access" means, and it's a fact about CPUs, not a fact about algorithms.

The price: every element must be the same size, so the `i × element_size` formula works. That's why C arrays of mixed types don't exist (you'd need pointers, which are themselves all the same size — and that's a different structure: an array of pointers).

## The invariant

> **The element at index `i` lives at address `base + i × element_size`.**

This single invariant is enforced by every array operation. Every cost — good and bad — flows from preserving it.

## Mechanics with a trace — what insertion costs

To **insert at index `k`**, every element at index `≥ k` must shift right by one slot. The invariant demands they live at consecutive addresses; if the new element is at `k`, the old one at `k` must be at `k+1`, the old `k+1` must be at `k+2`, and so on. There is nowhere else for them to go.

Trace: `a = [3, 7, 1, 4, 9, 2]`, insert `5` at index `2`.

| step | what happens | array state |
|---|---|---|
| 0 | start | `[3, 7, 1, 4, 9, 2, _]` (extra slot reserved at end) |
| 1 | shift `a[5]` to slot 6 | `[3, 7, 1, 4, 9, _, 2]` |
| 2 | shift `a[4]` to slot 5 | `[3, 7, 1, 4, _, 9, 2]` |
| 3 | shift `a[3]` to slot 4 | `[3, 7, 1, _, 4, 9, 2]` |
| 4 | shift `a[2]` to slot 3 | `[3, 7, _, 1, 4, 9, 2]` |
| 5 | write `5` at slot 2 | `[3, 7, 5, 1, 4, 9, 2]` |

Four shifts to insert at index 2 of a 6-element array. In general, `n − k` shifts. Insertion at index 0 (the front) shifts all `n` — O(n). Insertion at the end shifts zero — O(1).

That's also why **deletion at the front is O(n)** and at the end is O(1): the same shift, in reverse.

## Why correct (the address invariant is preserved)

After the shift loop, every element from `k+1` onward has had its address increased by exactly `element_size` (one slot). The new value sits at `base + k × element_size`. Every other element at index `j > k` is at `base + j × element_size` (one slot further than before, but its index in the array is now also one larger). The invariant holds.

The proof is short only because we went looking for it. If you tried to "save time" by leaving a hole — `[3, 7, 5, _, 1, 4, 9, 2]` with a sentinel — the invariant breaks: index 3 no longer points to `1`, and every read past index 2 has to know about the hole. Lookups stop being O(1). The honest invariant has no holes; the cost is paid in shifts.

## Why fast — and the dynamic array { #why-fast--and-the-dynamic-array }

Pure arrays are fixed-size: you ask for 24 bytes, you get 24 bytes, that's all. But Python `list`, JavaScript `Array`, C++ `std::vector`, and Java `ArrayList` all let you `push` forever. How?

The trick: **keep a capacity `c ≥ n`** (where `n` is the count of elements currently in use). Push is

```
if n < c:                    # there's room
    a[n] = x; n += 1         # O(1)
else:                        # full — grow
    allocate new buffer of capacity 2c
    copy n existing elements
    free old buffer
    a[n] = x; n += 1
```

The grow path is O(n). The non-grow path is O(1). The real question: **how often does the grow fire, and what's the total cost over `n` pushes?**

### Master derivation #2 — total copy work ≤ 2n (aggregate amortized)

Start with capacity 1. After the first push, capacity stays at 1 until the second push forces a grow to capacity 2. Then capacity 2 holds for one more push. Then grow to 4. Then 8. The capacities you pass through form a geometric series: `1, 2, 4, 8, …, n` (the last grow happens when capacity reaches a power of 2 ≥ `n`).

At the grow that takes capacity from `c` to `2c`, you copy `c` elements. So the total copy work across all grows is

```
1 + 2 + 4 + 8 + … + n/2 + n  ≤  2n
```

(a geometric series with ratio 2 sums to less than twice its largest term). Add the `n` push writes themselves: total work `≤ 3n` for `n` pushes. **Averaged across pushes: 3 per push, which is O(1).**

This averaging trick — sum the total cost across all operations, then divide by the number of operations — is the **aggregate method** of amortized analysis (see [`00_foundations/02_complexity.md`](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) for the technique stated abstractly).

### Why doubling, not "+10"?

If grow added `+10` instead of `× 2`, every grow would still copy `c` elements (the *current* capacity), but grows would happen every 10 pushes. Total grow work over `n` pushes:

```
10 + 20 + 30 + … + n   =  n × (n/10 + 1) / 2  =  Θ(n²)
```

— that's O(n) per push on average. **Disaster.** The geometric-series argument needs multiplicative growth; arithmetic growth turns push into a quadratic-time operation.

That's why Python's `list`, V8's `JSArray`, and `std::vector` all double (or use a close-to-doubling factor like 1.5 in `libstdc++`'s `vector`). The exact factor matters less than the fact that capacity grows by a *multiplier*, not a fixed amount.

## Variations

**Front-deque.** A `std::deque` supports O(1) push and pop at *both* ends. It pulls this off not with a single contiguous buffer but with a contiguous *array of fixed-size chunks*, plus a small index that records which chunk holds the head and tail. The averaging argument still works — each chunk is filled before allocating another — but element access is no longer one CPU instruction; it's *two* (chunk lookup, then offset inside the chunk). Slightly slower in practice, but front insertion is now O(1).

**Circular buffer.** If you only need a fixed-size queue, allocate once and treat the buffer as a ring: `read_index = (read_index + 1) % capacity`. No copies, ever. Used everywhere in low-latency systems (audio buffers, lock-free queues).

## Recognition triggers

- Constant-time random access by index → array.
- Frequent push at end, rare insertion in middle → dynamic array.
- Need O(1) push/pop at *both* ends → deque, not array.
- Fixed-size circular reuse → circular buffer.
- Need to insert in middle frequently → linked list, *not* array (and pay the cache cost — see below).

## Pitfalls

**`s += c` in a loop on an immutable string is O(n²).**
*Why:* in Python, Java, and JavaScript, strings are immutable. `s += c` allocates a new string of length `len(s) + 1` and copies the old contents. Repeated `n` times: `1 + 2 + 3 + … + n = Θ(n²)`. *What to do:* collect into a list/array, then `"".join(parts)` (Python) or `arr.join("")` (JS). The list grows by amortized doubling — back to O(n).

**`arr[2:7]` is not free.**
*Why:* slicing returns a *copy*, not a view. The cost is O(slice length). *What to do:* in C++, use `std::string_view` / `std::span`. In Python, work with indices `(l, r)` instead of slices when you're in a hot loop. In JS, `arr.slice(l, r)` allocates; `arr.subarray(l, r)` on `TypedArray` doesn't.

**Iterating a 2D array column-by-column thrashes the cache.**
*Why:* `int a[m][n]` in C/C++ is laid out row-major: `a[0][0], a[0][1], …, a[0][n-1], a[1][0], …`. Reading `a[0][0]` pulls a cache line containing `a[0][0..15]` for free. Reading down a column jumps `n × element_size` bytes per access — every read is a cache miss. *What to do:* iterate in storage order (rows first in row-major; columns first in Fortran's column-major). For matrix multiplication, blocking / tiling fixes this.

**Confusing capacity with size.**
*Why:* C++ `vector::size()` is the number of elements; `vector::capacity()` is the buffer's allocated room. Most operations check `size`; only `push_back` and `reserve` care about `capacity`. Mixing them up leads to "why did my pointer get invalidated?" (the answer: a grow moved the buffer, and pointers into the old buffer are now dangling). *What to do:* `vector::reserve(n)` before a push-heavy loop; never store raw pointers to vector elements across pushes.

## Real-world

The averaged-doubling argument is **why CPython's `list` is the default sequence** even though appending sometimes triggers a `realloc`. The interpreter could have used a linked list (no resize, ever), but the resulting cache misses on iteration would have made every loop noticeably slower. Doubling gets you O(1) amortized append *and* O(1) random access *and* good cache behavior all at once — a linked list gives you only the first, and a never-resized array gives you only the others. The dynamic-array compromise wins almost every benchmark.

The same compromise drives modern runtime arrays end-to-end: V8's `JSArray` (when used as a real array, not a hash-keyed object), Java's `ArrayList`, Go slices. Each language landed on the same answer because the math is the same.

## Cross-references

**Master derivations consumed/owned:**
- **Owns:** Master derivation #2 — dynamic-array doubling — the proof above.
- **Uses:** Master derivation #1 — aggregate amortized analysis — see [`00_foundations/02_complexity.md`](../../00_foundations/02_complexity.md#aggregate-amortized-analysis).

**Problems applying these ideas:** every problem in this module that calls `append` / `push_back` / `arr.push` in a loop and wants to claim O(n) total. See [`01_two_sum`](../problems/01_two_sum/), [`05_longest_substring`](../problems/05_longest_substring/), [`06_subarray_sum_k`](../problems/06_subarray_sum_k/).

**Language guides for the per-language implementations:** [`language_guides/python.md`](../../language_guides/python.md) (`list`), [`language_guides/cpp.md`](../../language_guides/cpp.md) (`std::vector`), [`language_guides/javascript.md`](../../language_guides/javascript.md) (`Array`).

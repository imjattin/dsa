# The Top-K Pattern

> Conforms to `TEMPLATES/module_note.md`.

You have a stream of 1 million numbers and want the 10 largest. Storing and sorting all 1 million would work but wastes time and memory — you only need to keep 10 elements at a time. The heap trick: maintain a min-heap of exactly 10 elements. For each new number, add it. If the heap now has 11 elements, remove the smallest. The heap always holds the 10 largest seen so far. O(n log K) total — much better than the O(n log n) of full sorting when K is small.

## What this concept is

The top-K pattern answers: *given a stream (or array) of `n` elements, find the K largest (or smallest, or most-frequent) without paying for full sorting.* The trick: maintain a **heap of size exactly K** as you scan. The heap's root is the threshold for "is this new element worth keeping?"

**The counter-intuitive part:** for "K largest," you use a **min-heap of size K**. The root is the *smallest of the current top-K* — that's exactly the value you want to compare new elements against to decide if they're big enough to belong. For "K smallest," flip it: a max-heap of size K, with the root holding the *largest* of the current bottom-K.

The pattern's beauty: O(n log K) total time, beating the O(n log n) of a full sort whenever K << n. For streaming applications it's the only viable choice — a full sort would require buffering all `n` elements, and you might not even have the memory for that.

## First-principles construction

The naive ways to find top-K:

- **Full sort, take last K:** O(n log n) time, O(n) space. Wasteful when K is small.
- **Quickselect:** O(n) average for one query on a known array, but doesn't work for streams (it needs the whole array up front).

The heap-of-size-K trick is *streaming*: process elements one at a time, maintaining a bounded summary of "best K so far."

```python
import heapq
def top_k(arr, k):
    heap = []
    for x in arr:
        if len(heap) < k:
            heapq.heappush(heap, x)              # fill the heap up to K
        elif x > heap[0]:                         # only keep larger-than-current-smallest
            heapq.heapreplace(heap, x)            # pop smallest, push x — one op
    return heap                                   # the K largest
```

After processing all elements, the heap contains exactly the K largest values.

## The invariant

> **At every step, the heap contains exactly `min(current count of seen elements, K)` of the largest values seen so far. The heap's root is the smallest of these — the threshold below which any new element can be safely discarded.**

That invariant is what makes the algorithm correct in a single pass.

## Mechanics with a trace — top 3 of `[5, 3, 8, 1, 9, 2, 7, 6, 4]`

| step | x | heap before | comparison | heap after |
|---|---|---|---|---|
| 0 | 5 | [] | size < 3 → push | [5] |
| 1 | 3 | [5] | size < 3 → push | [3, 5] |
| 2 | 8 | [3, 5] | size < 3 → push | [3, 5, 8] |
| 3 | 1 | [3, 5, 8] | 1 > 3? no → skip | [3, 5, 8] |
| 4 | 9 | [3, 5, 8] | 9 > 3? yes → heapreplace | [5, 9, 8] |
| 5 | 2 | [5, 9, 8] | 2 > 5? no → skip | [5, 9, 8] |
| 6 | 7 | [5, 9, 8] | 7 > 5? yes → heapreplace | [7, 9, 8] |
| 7 | 6 | [7, 9, 8] | 6 > 7? no → skip | [7, 9, 8] |
| 8 | 4 | [7, 9, 8] | 4 > 7? no → skip | [7, 9, 8] |

Final heap: `[7, 8, 9]` — the top 3. The root (7) is the smallest of these.

Notice how the work shrinks as the algorithm progresses: once the heap has its first three big numbers, most new elements get skipped without any heap work at all.

## Why correct (the discard is justified)

**Establishment.** Initially the heap is empty and the "elements seen so far" is empty; both have size 0; the invariant holds.

**Preservation.**
- *If heap size < K:* push `x`. The heap still contains the largest `min(count, K)` elements (since you've seen ≤ K elements so far and the heap holds all of them).
- *If heap size = K and x > heap[0]:* `heap[0]` is the smallest of the current top-K. Since `x > heap[0]`, `x` belongs in the new top-K and should displace `heap[0]`. `heapreplace` swaps them in O(log K).
- *If heap size = K and x ≤ heap[0]:* `x` is ≤ the smallest of the current top-K, so it's smaller than *every* current top-K element. It can't belong to the new top-K. **Discard.**

The "discard" step is what makes the algorithm fast — you skip O(log K) work entirely for elements that aren't candidates.

**Consequence.** After processing all n elements, the heap contains the K largest. Return.

**Termination.** The loop runs `n` times.

## Why fast — O(n log K)

`n` iterations; each one does at most one heap operation (push, heapreplace, or skip), and every heap op is O(log K) since the heap has at most K elements. **Total: O(n log K).**

Compare:
- Full sort: O(n log n).
- Heap-of-size-K: O(n log K).
- For K = 1, both are essentially O(n).
- For K = n, both are O(n log n).
- For K << n (the typical case), heap-of-size-K wins by a factor of `log n / log K`.

[Bucket sort](../../02_hashing/problems/02_top_k_frequent/) can sometimes hit O(n) when the *key range is bounded* — but that's a separate trick.

## Variations

**K smallest** (instead of K largest): flip everything. Use a **max-heap of size K**. The root is the *largest* of the current bottom-K. Discard any new `x` with `x ≥ heap[0]` — those are too big to be in the bottom-K.

The same logic, mirrored:

```python
import heapq
def bottom_k(arr, k):
    heap = []                                # we'll simulate max-heap by negating
    for x in arr:
        if len(heap) < k:
            heapq.heappush(heap, -x)
        elif x < -heap[0]:                    # x smaller than current largest-of-bottom-K
            heapq.heapreplace(heap, -x)
    return [-y for y in heap]
```

**Top-K frequent.** Build a frequency map (one O(n) pass), then run heap-of-size-K on (freq, value) pairs. Total: O(n + d log K) where d = the number of distinct values. (In Python, `Counter.most_common(k)` does this internally via `heapq.nlargest`.)

**Top-K closest to origin.** Heap of size K keyed by squared distance. Use a max-heap so the root is the *farthest* of the current top-K — exactly the one you'd kick out if a closer point arrived.

**K-th smallest in a known array** (single query, no stream): **quickselect** is O(n) average. When the array is known and you only need the *k-th* element (not all of the top-K), quickselect beats heap.

## Recognition triggers

- "Find the K largest / smallest / most frequent" → heap of size K.
- "Top-K of a stream" / "running top-K" → heap of size K (a full sort can't even start on a stream).
- "K closest points / pairs / values to target X" → heap of size K keyed by distance.
- "Merge K sorted streams" — see [`03_merge_k_lists`](../problems/03_merge_k_lists/) — a related but distinct pattern.

## Pitfalls

**Using a max-heap of size K for "K largest."**
*Why:* a max-heap's root is the largest, but you need the *smallest* of the top-K to compare new elements against. *What to do:* min-heap for K-largest (counterintuitive but correct); max-heap for K-smallest.

**Letting the heap grow past K.**
*Why:* O(n log n) — same as full sort. The size-K bound is the entire optimization. *What to do:* enforce size = K with `heapreplace` (or push then pop on overflow).

**Misusing `heappushpop`.**
*Why:* `heappushpop(h, x)` pushes `x` then pops the smallest. If `x ≤ heap[0]`, the result is the same as not modifying the heap (push lands at the bottom and immediately gets popped). Some implementations short-circuit this; others don't. *What to do:* either guard with `if x > heap[0]` and use `heapreplace`, or trust `heappushpop` to short-circuit.

**Forgetting that `heapq` is min-heap (Python).**
*Why:* "K largest with max-heap" via negation works but is fiddly; "K largest with min-heap" is the natural fit. *What to do:* read this note.

## Real-world

**Streaming top-K trending topics** at Twitter scale combines this pattern with a count-min sketch (approximate counts in O(1) memory per topic). The min-heap of size 10 is maintained over the sketch's count estimates.

**Database `ORDER BY x DESC LIMIT K`** with no useful index uses exactly this algorithm: walk the table, maintain a heap of size K. Postgres' `top-N sort` plan is named for this.

**Online competitive games' leaderboards** use a min-heap of size K to maintain "top K players currently." Each new score push is O(log K).

**Image search "K closest matches"** uses a max-heap of size K keyed by distance to the query feature vector. The distance metric varies (cosine, Euclidean); the algorithm is unchanged.

## Cross-references

**Master derivations consumed:**
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — heap operation cost.
- [Heapify in O(n)](01_heap_internals.md#heapify-is-on-not-on-log-n) — for the "heap-then-pop" alternative when K is large.

**Sister notes:** [`01_heap_internals.md`](01_heap_internals.md), [`03_two_heaps.md`](03_two_heaps.md).

**Problems applying this pattern:** [`01_kth_largest`](../problems/01_kth_largest/), [`02_k_closest`](../problems/02_k_closest/), and [`02_hashing/problems/02_top_k_frequent`](../../02_hashing/problems/02_top_k_frequent/) (which compares with bucket sort as an O(n) alternative).

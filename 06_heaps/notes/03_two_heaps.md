# Two Heaps — Streaming Median And Friends

> Conforms to `TEMPLATES/module_note.md`.

You're receiving numbers one by one and need to know the median at any point. Adding one number to a sorted array is O(n) (shifting everything to keep order). The two-heap trick keeps a max-heap of the smaller half and a min-heap of the larger half — the median is at the tops of the heaps. Adding a number takes O(log n).

## What this concept is

The "running median over a stream" problem is the canonical two-heap setup. The challenge: as values arrive one at a time, you need to support `find_median()` in O(1) and `add_num(x)` in O(log n). Sorting after every insert would be O(n log n) per query — far too slow for streaming.

The trick: **two heaps simulate a partitioned sorted list, with the median always at the top of one (or averaged across both)**.

- **`lower`:** a max-heap of the smaller half of values seen so far. The root is the *largest* of the lower half.
- **`upper`:** a min-heap of the larger half of values seen so far. The root is the *smallest* of the upper half.

Two invariants tie them together:

1. **Every value in `lower` ≤ every value in `upper`.** The two heaps cleanly partition the stream's values around the median.
2. **`len(lower) == len(upper)` or `len(lower) == len(upper) + 1`.** The sizes stay balanced, with `lower` allowed one extra element (so when sizes differ, the median is `lower`'s root).

The median is then `lower[0]` if `lower` is bigger, else `(lower[0] + upper[0]) / 2`. O(1) per query — you're just peeking at one or two heap roots.

## First-principles construction

Why two heaps? A single heap doesn't separate "smaller half" from "larger half" naturally. A balanced BST would also work (O(log n) insert, O(log n) median via traversal), but two heaps achieve the same complexity with simpler code and better constants.

The key insight: a heap is fast at finding *one* extreme (min or max). Two heaps facing each other give you *both* extremes of the *combined median region* — the largest of the small half and the smallest of the large half. That's exactly the pair you need to compute the median.

```python
import heapq

class MedianFinder:
    def __init__(self):
        self.lower = []                       # max-heap (negated)
        self.upper = []                       # min-heap

    def add_num(self, num):
        heapq.heappush(self.lower, -num)                          # always push to lower first
        heapq.heappush(self.upper, -heapq.heappop(self.lower))    # rebalance: top of lower → upper
        if len(self.upper) > len(self.lower):                     # restore size invariant
            heapq.heappush(self.lower, -heapq.heappop(self.upper))

    def find_median(self):
        if len(self.lower) > len(self.upper):
            return -self.lower[0]
        return (-self.lower[0] + self.upper[0]) / 2
```

(Python's `heapq` is min-heap only, so we negate values to simulate a max-heap. C++ uses `std::priority_queue` (default max-heap) for `lower` and `std::priority_queue<int, std::vector<int>, std::greater<int>>` for `upper`.)

## The invariant

> 1. **Partition:** every value in `lower` ≤ every value in `upper`.
> 2. **Balance:** `0 ≤ len(lower) − len(upper) ≤ 1`.

Both must hold at the end of every `add_num` call.

## Mechanics with a trace — adding `[1, 5, 3, 8, 2]`

Start: `lower = []`, `upper = []`.

**Step 0, num=1:**
- Push `-1` to lower: `lower = [-1]`, `upper = []`.
- Move top of lower to upper: pop `-1` (= value 1) from lower, push 1 to upper. `lower = []`, `upper = [1]`.
- Upper bigger than lower → move upper's top back to lower: pop 1, push `-1` to lower. `lower = [-1]`, `upper = []`.
- Sizes: 1, 0. Balance OK.
- Median = `-lower[0]` = 1. ✓

**Step 1, num=5:**
- Push `-5` to lower: `lower = [-5, -1]` (heap-ordered; the smallest value `-5` sits at index 0, which is the *largest* original value, 5 — that's the max-heap effect via negation).
- Move top of lower to upper: pop `-5` (= 5), push 5 to upper. `lower = [-1]` (top = 1), `upper = [5]`.
- Sizes: 1, 1. Balance OK.
- Median = `(-lower[0] + upper[0]) / 2` = `(1 + 5) / 2` = 3. ✓

**Step 2, num=3:**
- Push `-3` to lower: `lower = [-3, -1]` (top = 3).
- Move top to upper: pop `-3` (= 3), push 3 to upper. `lower = [-1]` (top = 1), `upper = [3, 5]` (top = 3).
- Sizes: 1, 2. Upper is bigger → move upper's top back to lower: pop 3, push `-3` to lower. `lower = [-3, -1]` (top = 3), `upper = [5]`.
- Sizes: 2, 1. Balance OK.
- Median = `-lower[0]` = 3. ✓

**Step 3, num=8:**
- Push `-8` to lower: `lower = [-8, -3, -1]` (top = 8).
- Move top to upper: pop `-8` (= 8), push 8 to upper. `lower = [-3, -1]` (top = 3), `upper = [5, 8]` (top = 5).
- Sizes: 2, 2. Balance OK.
- Median = `(3 + 5) / 2` = 4. ✓

**Step 4, num=2:**
- Push `-2` to lower: `lower = [-3, -1, -2]` (heap-ordered; top = 3).
- Move top to upper: pop `-3` (= 3), push 3 to upper. `lower = [-2, -1]` (top = 2), `upper = [3, 8, 5]` (top = 3).
- Sizes: 2, 3. Upper is bigger → move upper's top back to lower: pop 3, push `-3` to lower. `lower = [-3, -1, -2]` (top = 3), `upper = [5, 8]`.
- Sizes: 3, 2. Balance OK.
- Median = `-lower[0]` = 3. ✓

Sorted view of all values seen so far: `[1, 2, 3, 5, 8]`. The middle is 3. ✓

## Why correct (the rebalancing is justified)

**Establishment.** Empty heaps; both invariants hold trivially.

**Preservation.** When `add_num(num)` runs:

1. **Push to `lower`.** This adds `num` to the lower half. After this push, the partition invariant might be temporarily violated (if `num > upper[0]` — then a value in `lower` exceeds a value in `upper`, which is exactly the partition rule's prohibition).
2. **Move the top of `lower` to `upper`.** This pops the *largest* of the lower half (which might be the just-added `num`, if `num` was big) and pushes it to upper. After the move, every value in `upper` is at least as large as the value that just crossed over, which in turn was the largest of the old lower half. So everything left in `lower` is ≤ everything in `upper`. Partition restored.

3. **Rebalance.** If `upper` is now larger than `lower`, move upper's top back to lower. The sizes shift to `(len(lower)+1, len(upper)-1)` — either equal or `lower = upper + 1`. Balance restored.

The "always push to lower first, then move, then rebalance" sequence handles every case uniformly. No branching on "is num bigger than the median?" — the algorithm doesn't even need to know.

**Why moving lower's top to upper is correct in either case.** The pushed `num` might be smaller than upper's existing values, in which case it should stay in lower. The move-then-rebalance dance handles both possibilities:
- If `num` was bigger than upper's existing min, the move puts `num` (now lower's top) into upper, exactly where it belongs. The rebalance step (if needed) moves upper's old min back to lower.
- If `num` was smaller, the move puts the *previous* lower-top (some larger lower-half value) into upper. That's also correct, because the new median has shifted downward.

In both cases, the partition is preserved.

**Consequence.** Both invariants hold after every `add_num`. The median formula gives the correct value.

**Termination.** Each `add_num` does at most 3 heap operations.

## Why fast — O(log n) per insert, O(1) per median query

`add_num`: 1 push to lower + 1 move (= 1 pop + 1 push) + at most 1 rebalance (= 1 pop + 1 push). At most 5 heap operations, each O(log n) since each heap holds at most n/2 + 1 elements. **Total: O(log n) per insert.**

`find_median`: peek at one or both heap roots. **O(1).**

For `n` insertions: O(n log n) total — same asymptotic as repeatedly sorting, but *amortized* across the inserts. There's no large one-time cost; every individual call is fast.

## Variations

**Sliding-window median.** The window adds new values and *removes* old ones. The straightforward two-heap setup doesn't support O(log n) removal of an arbitrary value (heaps only let you efficiently remove the root). Solutions: lazy deletion (mark elements as stale; skip them when peeking — O(log n) amortized), or use a sorted multiset (`SortedList` in Python's `sortedcontainers`, multiset in C++).

**K-th smallest from a stream.** Maintain a heap of size K (top-K pattern; the root is the K-th smallest seen). For "K-th smallest with deletions," lazy deletion or an augmented BST.

**Min and max of a stream.** Two single variables (running min, running max), no heap needed. O(1) per insert and per query.

## Recognition triggers

- "Streaming median" / "running median" / "median of a window" → two heaps.
- "Maintain partitioned data with extreme-element access on both partitions" → two heaps.
- Any problem where you need *both* the largest of one set and the smallest of another simultaneously.

## Pitfalls

**Pushing to the wrong heap based on a value comparison.**
*Why:* writing `if num < median: push to lower; else push to upper` skips the cross-heap partition check. Numbers near the boundary can land in the wrong heap and break the partition invariant. *What to do:* the "always push to lower first, then move, then rebalance" sequence is foolproof.

**Forgetting Python's negation for max-heap.**
*Why:* `heapq` is min-heap only. Storing actual values in `lower` would make it a min-heap of the smaller half — the root would be the *smallest* of the lower half, not the largest, and the median formula would break. *What to do:* push `-num`, peek as `-lower[0]`.

**Returning the wrong median for even count.**
*Why:* when sizes are equal, the median is the *average* of the two roots. Returning just one root is correct only when sizes are unequal (lower bigger). *What to do:* the formula `(-lower[0] + upper[0]) / 2` for even counts; `-lower[0]` for odd. Branch on the size invariant.

**Integer division in median averaging (Python 2 / C++).**
*Why:* `(a + b) / 2` does integer division when both operands are int; the median should be a float (e.g., 1 and 2 should average to 1.5, not 1). *What to do:* `(a + b) / 2.0` in Python 2, or cast to `double` in C++.

## Real-world

**Real-time monitoring dashboards** that show "current median latency" use a streaming-median algorithm — exactly this two-heap setup, with timestamps for sliding-window expiration.

**Online statistics** for finance / data science (running median over price ticks, latencies, sensor readings) is the canonical use case. The two-heap approach is in the standard library of any production stats package.

**Decision-tree pruning** in machine learning (CART) computes per-feature median splits over training data; for very large datasets, the streaming version with two heaps avoids holding all data in memory at once.

## Cross-references

**Master derivations consumed:**
- [Why log n exists](../../00_foundations/02_complexity.md#why-log-n-exists) — heap operation cost.

**Sister notes:** [`01_heap_internals.md`](01_heap_internals.md), [`02_top_k_pattern.md`](02_top_k_pattern.md).

**Problems applying this pattern:** [`04_median_stream`](../problems/04_median_stream/) (the canonical example).

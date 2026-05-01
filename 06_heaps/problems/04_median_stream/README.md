# Find Median From Data Stream

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Design a class with two methods:
> - `addNum(int num)` — add a number to the running stream.
> - `findMedian()` — return the median of all numbers added so far.
>
> Both should be efficient — `addNum` ideally O(log n), `findMedian` ideally O(1).

**Example:**
```
addNum(1); addNum(2)   → state holds {1, 2}
findMedian()           → 1.5
addNum(3)              → state holds {1, 2, 3}
findMedian()           → 2
```

## Naive baseline

Maintain a sorted list (or a list and sort on each `findMedian`). Two flavors:
- **Append + sort on query:** O(1) per `addNum`, O(n log n) per `findMedian`. Bad if queries dominate.
- **Sorted-insert on add:** O(n) per `addNum` (shift to insert in sorted position), O(1) per `findMedian`. Bad if adds dominate.

Either way, one operation is O(n). For streams with frequent both, this scales poorly. **Rejected** in favor of the two-heap setup.

## The real idea

The [two-heap pattern from `03_two_heaps.md`](../../notes/03_two_heaps.md). Two heaps facing each other:

- **`lower`:** max-heap of the smaller half (root = max of smaller half).
- **`upper`:** min-heap of the larger half (root = min of larger half).

Two invariants:
1. Every value in `lower` ≤ every value in `upper`.
2. `len(lower) − len(upper) ∈ {0, 1}` (lower allowed one extra).

Median is then `lower[0]` (if lower bigger) or `(lower[0] + upper[0]) / 2` (if equal).

`addNum` is O(log n); `findMedian` is O(1). The full derivation is in [`03_two_heaps.md`](../../notes/03_two_heaps.md).

## Algorithm

```python
import heapq

class MedianFinder:
    def __init__(self):
        self.lower = []                       # max-heap (negated)
        self.upper = []                       # min-heap

    def addNum(self, num):
        heapq.heappush(self.lower, -num)
        heapq.heappush(self.upper, -heapq.heappop(self.lower))     # rebalance partition
        if len(self.upper) > len(self.lower):
            heapq.heappush(self.lower, -heapq.heappop(self.upper)) # rebalance sizes

    def findMedian(self):
        if len(self.lower) > len(self.upper):
            return -self.lower[0]
        return (-self.lower[0] + self.upper[0]) / 2
```

## Execution trace — `addNum(1), addNum(2), findMedian, addNum(3), findMedian`

| op | num | after step 1 (push to lower) | after step 2 (move to upper) | after step 3 (rebalance) | sizes (lower, upper) | median |
|---|---|---|---|---|---|---|
| addNum(1) | 1 | lower=[-1], upper=[] | lower=[], upper=[1] | upper bigger → move 1 back: lower=[-1], upper=[] | (1, 0) | — |
| addNum(2) | 2 | lower=[-2,-1] | lower=[-1], upper=[2] | sizes (1, 1) — no rebalance | (1, 1) | — |
| findMedian | — | — | — | — | — | (1 + 2) / 2 = **1.5** |
| addNum(3) | 3 | lower=[-3,-1] | lower=[-1], upper=[2, 3] | upper bigger → move 2 back: lower=[-2,-1], upper=[3] | (2, 1) | — |
| findMedian | — | — | — | — | — | -lower[0] = **2** |

## Invariant

> 1. **Partition:** every value in `lower` ≤ every value in `upper`.
> 2. **Balance:** `0 ≤ len(lower) − len(upper) ≤ 1`.

The "always push to lower, then move top of lower to upper, then rebalance sizes" sequence preserves both invariants regardless of the new value's magnitude.

## Why it works

See [the full derivation in `03_two_heaps.md`](../../notes/03_two_heaps.md#why-correct-the-rebalancing-is-justified). Briefly: the three-step sequence (push, move, rebalance) handles every case:

- **Push to lower** ensures lower's root is the max of the lower half + the new num.
- **Move top of lower to upper** routes the largest of the lower half (possibly num itself) into upper, restoring partition.
- **Rebalance** (move upper's top back to lower if upper grew bigger) restores the size invariant.

Median formula then reads off the appropriate roots.

## Complexity

**Time:**
- `addNum`: O(log n). Constant number of heap operations, each O(log n).
- `findMedian`: O(1). Just peek.

**Space:** O(n). Total elements stored equal to the number of `addNum` calls.

## Library calls used

- **Python `heapq`** — min-heap only; we negate `num` to simulate max-heap on `lower`.
- **C++ `std::priority_queue<int>`** — default max-heap (for `lower`); `std::priority_queue<int, std::vector<int>, std::greater<int>>` for `upper` (min-heap).
- **JavaScript** — hand-roll two heap classes (one max, one min) or one parameterized heap.

## Recognition signals

- "Median of stream" / "running median" / "middle value of a window" → two heaps.
- More general: "maintain the K-th smallest of a dynamic set with extreme-element queries" — two heaps with size K-1 and rest, or a single heap of size K.

## Pitfalls

**Pushing directly to lower or upper based on a comparison with the median.**
*Why:* comparing num to median works *most of the time* but fails on edge cases (especially when sizes are equal and the new num lands at the boundary). *What to do:* the "always push to lower, move top to upper, rebalance" sequence is foolproof — no comparisons with the median needed.

**Returning the wrong median for even count.**
*Why:* when sizes are equal, the median is the *average* of two roots. *What to do:* the formula `(-lower[0] + upper[0]) / 2` for even; `-lower[0]` for odd. Match the size invariant.

**Integer division.**
*Why:* `(a + b) / 2` does integer division in some languages; the median should be a float for even counts. *What to do:* `(a + b) / 2.0` (Python 2 / C++); in Python 3, `/` is true division.

**Sliding-window-median variant uses lazy deletion.**
*Why:* if the window slides (adds *and removes*), a heap can't easily remove an arbitrary element in O(log n). *What to do:* lazy deletion (mark as stale; skip when peeking) or use a sorted multiset. Out of scope for this problem; covered as a variant.

## Real-world

**Real-time monitoring dashboards** that show "current median latency" use exactly this — running median over the last N latency measurements, often with sliding-window expiration.

**Online statistics** for finance / data science (running median over price ticks, sensor readings) is the canonical use case. Many production stats packages have a "streaming median" implementation built on two heaps.

**Decision-tree pruning** in machine learning (CART) computes per-feature median splits over training data. For huge datasets, the streaming version with two heaps avoids holding all data in memory.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

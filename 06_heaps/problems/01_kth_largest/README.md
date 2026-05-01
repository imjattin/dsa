# Kth Largest Element In An Array

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an unsorted integer array `nums` and an integer `k`, return the `k`-th *largest* element (1-indexed).

**Example:** `nums = [3, 2, 1, 5, 6, 4], k = 2` → `5`. (Sorted descending: `6, 5, 4, 3, 2, 1`; 2nd is 5.)

## Naive baseline

Sort the array and return `nums[n − k]`. O(n log n) time, O(1) extra space (in-place sort). Correct, but uses more work than needed when k << n.

## The real idea

This is the [top-K pattern](../../notes/02_top_k_pattern.md). Maintain a **min-heap of size K**. The root is the *smallest of the current top-K* — i.e., the K-th-largest among elements seen so far. After processing all elements, the heap's root is the K-th-largest globally.

The min-heap-of-size-K is *counterintuitive* — for "K-th largest," you'd expect a max-heap. The reason for min-heap: the root must be the *threshold* below which we discard. An element below the smallest of the current top-K can't be in the top-K. The min-heap gives O(1) access to that threshold.

## Algorithm

```python
import heapq

def find_kth_largest(nums, k):
    heap = []
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]
```

## Execution trace — `nums = [3, 2, 1, 5, 6, 4], k = 2`

| step | x | heap before | comparison | heap after |
|---|---|---|---|---|
| 0 | 3 | [] | size < 2 → push | [3] |
| 1 | 2 | [3] | size < 2 → push | [2, 3] |
| 2 | 1 | [2, 3] | 1 > 2? no → skip | [2, 3] |
| 3 | 5 | [2, 3] | 5 > 2? yes → heapreplace | [3, 5] |
| 4 | 6 | [3, 5] | 6 > 3? yes → heapreplace | [5, 6] |
| 5 | 4 | [5, 6] | 4 > 5? no → skip | [5, 6] |

Final heap: `[5, 6]` (top 2). Root = 5 = 2nd-largest. ✓

## Invariant

> **At every step, the heap contains exactly `min(elements seen so far, K)` of the largest values seen, with the smallest of these at the root.**

The root is the K-th-largest seen so far (undefined while fewer than K elements have been seen).

## Why it works

Same correctness as [the top-K pattern](../../notes/02_top_k_pattern.md#why-correct-the-discard-is-justified): the discard step (`x ≤ heap[0]` → skip) is justified because such an `x` is smaller than all current top-K elements; it can't displace any.

After all elements, the heap holds exactly the top K, root = smallest of them = K-th-largest globally.

## Complexity

**Time: O(n log K).** N iterations; at most one O(log K) heap op per iteration.

**Space: O(K).**

For K << n, this beats sort by a factor of `log n / log K`. **Quickselect alternative** is O(n) average for static arrays — see "Pitfalls."

## Library calls used

- **Python `heapq.heappush`, `heapq.heapreplace`** — both O(log K). `heapreplace` = pop + push in one op, faster than separate calls. Min-heap only.
- **C++ `std::priority_queue<int, std::vector<int>, std::greater<int>>`** — `std::greater` inverts the default max-heap to min-heap.
- **JavaScript** — no built-in; hand-roll a min-heap class.

## Recognition signals

- "K-th largest / smallest in array" → top-K pattern.
- "K largest from a stream" → only the heap version works (quickselect requires the full array).
- If the value range is *bounded* small integers → [bucket sort](../../../02_hashing/problems/02_top_k_frequent/) gives O(n).

## Pitfalls

**Using a max-heap of size K.**
*Why:* the root would be the *largest* of the top-K, but you need the *smallest* (the threshold). *What to do:* min-heap; root is the threshold.

**Heap of size > K.**
*Why:* O(n log n) — no better than sort. *What to do:* enforce size = K via `heapreplace` (or push-then-pop on overflow).

**Quickselect's worst case.**
*Why:* O(n²) on adversarial input. *What to do:* randomize the pivot, or use heap (predictable O(n log K)).

**Off-by-one on K.**
*Why:* the problem is 1-indexed (1st-largest = max). *What to do:* K=1 should return the max.

## Real-world

**Database `ORDER BY x DESC LIMIT K`** with no useful index uses this. Postgres' "top-N sort" plan implements it with a min-heap of size K.

**Game leaderboards** maintain "top K players" with a min-heap; new scores compare in O(log K).

**Text-search relevance ranking** keeps a min-heap of size K to surface "top K most relevant results" as documents are scored.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

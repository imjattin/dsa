# Sliding Window Maximum

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer array `nums` and a window size `k`, return an array containing the maximum value in each contiguous window of size `k`.

**Example:** `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3` → `[3, 3, 5, 5, 6, 7]`.

## Naive baseline

For each of the `n − k + 1` windows, scan the `k` elements and find the maximum. O(n × k) — for `n = 10⁵, k = 10³`, that's 10⁸ operations, borderline. **Rejected** in favor of an O(n) approach.

A **heap-of-size-k** approach is also possible: insert each new element into a max-heap of size k; on window-slide, remove the outgoing element. The remove operation is O(log k) on average but requires either lazy deletion or a multimap — total O(n log k). Better than naive but still beat by the deque.

## The real idea

A **monotonic deque** that holds *candidate* indices for the window's maximum, in *strictly decreasing-value* order. The front is always the current window's max.

Two operations on each iteration:

1. **Window expiration.** If the front index is older than `k − 1` positions, drop it from the front (it's outside the current window).
2. **Domination.** Pop indices from the back while their values are `≤` the new element. Those indices can never be the max in any future window that contains the new element (because the new element is larger and will outlast them), so they're safe to discard.

After both pops, append the new index. The front is the max of the current window.

This is the [monotonic deque from `03_deque_tricks.md`](../../notes/03_deque_tricks.md) — read that note for the full derivation. This README applies the algorithm to a specific input.

## Algorithm

```python
from collections import deque

def max_sliding_window(nums, k):
    dq = deque()                              # indices; values decreasing front→back
    result = []
    for i, x in enumerate(nums):
        # 1. Window expiration: drop the front if older than k - 1 positions
        while dq and dq[0] <= i - k:
            dq.popleft()
        # 2. Domination: drop the back while its value ≤ x
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        # Once the window is full-size, record the max
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result
```

## Execution trace — `nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3`

| i | x | dq before | front-pop | back-pop | dq after | output |
|---|---|---|---|---|---|---|
| 0 | 1 | [] | — | — | [0] | — (window not yet full) |
| 1 | 3 | [0] | — | nums[0]=1 ≤ 3 → pop 0 | [1] | — |
| 2 | -1 | [1] | dq[0]=1 ≤ -1? no | nums[1]=3 ≤ -1? no | [1, 2] | nums[1]=**3** |
| 3 | -3 | [1, 2] | 1 ≤ 0? no | nums[2]=-1 ≤ -3? no | [1, 2, 3] | nums[1]=**3** |
| 4 | 5 | [1, 2, 3] | 1 ≤ 1? yes → pop 1 | nums[3]=-3 ≤ 5 → pop; nums[2]=-1 ≤ 5 → pop | [4] | nums[4]=**5** |
| 5 | 3 | [4] | — | nums[4]=5 ≤ 3? no | [4, 5] | nums[4]=**5** |
| 6 | 6 | [4, 5] | 4 ≤ 3? no | nums[5]=3 ≤ 6 → pop; nums[4]=5 ≤ 6 → pop | [6] | nums[6]=**6** |
| 7 | 7 | [6] | — | nums[6]=6 ≤ 7 → pop | [7] | nums[7]=**7** |

Output: `[3, 3, 5, 5, 6, 7]`. ✓

The deque rarely held more than 3 entries; usually fewer. The total push and pop counts: 8 pushes + ≤ 6 pops = ≤ 14 operations across 8 outer iterations.

## Invariant

> **At the top of every outer-loop iteration:**
>
> 1. **Window-only:** every index in the deque is in the current window `[i − k + 1, i]`.
> 2. **Monotone:** the values at the indices in the deque are *strictly decreasing* from front to back.
> 3. **Maxima:** the front of the deque holds the *current window's maximum*.

The two pop loops are the enforcers: front-pop preserves (1); back-pop preserves (2); together they imply (3).

## Why it works

This is the canonical [sliding-window-max derivation in `03_deque_tricks.md`](../../notes/03_deque_tricks.md#why-correct-the-two-pops--the-invariant). Briefly:

**Establishment.** Empty deque before iteration 0; (1)-(3) hold vacuously.

**Preservation.**
- *Front-pop* removes any index `j ≤ i − k` (older than `k − 1` positions back) — it's outside the current window. After the loop, all indices are in the window.
- *Back-pop* removes any index `b` with `nums[b] ≤ nums[i]` — `b` is dominated by `i` (in every future window containing both, `i`'s value is at least as large). Discard.
- *Push `i`*: all values above `nums[i]` (popped from back) are gone; `nums[i]` is the new smallest at the back. Monotonicity preserved.
- *Output:* once `i ≥ k − 1`, the window is full-size; `nums[dq[0]]` is its max by (3).

**Why dominance is justified.** If `nums[j] ≤ nums[i]` for some `j < i`, then for every future window containing both `j` and `i`, `nums[i]` is at least as large — `j` cannot be the max. And every future window containing `j` *must* contain `i` (windows slide forward; `j < i`). So `j` is forever-dominated; safe to discard.

**Termination.** Outer loop runs `n` times.

## Complexity

**Time: O(n).** Each index is pushed once (in the outer loop) and popped at most once across the entire run (either by front-pop expiration or by back-pop domination). Total operations: ≤ 2n. By [master derivation #9](../../notes/02_monotonic_stack.md#why-fast--master-derivation-9-push-once-pop-once), the algorithm is O(n).

**Space: O(k).** The deque has at most `k` entries at any moment (worst case: a strictly decreasing sequence keeps all `k` recent indices).

## Library calls used

- **Python `collections.deque`** — doubly-linked list of fixed-size blocks; O(1) append, appendleft, pop, popleft. See [`language_guides/python.md`](../../../language_guides/python.md). Crucial: `arr.pop(0)` on a list is O(n) — `deque` avoids it.
- **C++ `std::deque<int>`** — segmented-array deque; O(1) push/pop at both ends; O(1) random access (slower constant than `vector`). Sufficient.
- **JavaScript** — no built-in deque. Use a hand-rolled circular buffer or implement a deque with `Map` indexing. Using `Array.shift()` would make this O(n²); avoid.

## Recognition signals

- "Maximum / minimum of a fixed-size sliding window" → monotonic deque.
- "Streaming top-1 over the last K elements" → same algorithm.
- "Streaming top-K over last N elements" → multiple monotonic deques, or a heap (more general but O(log K) per op).

## Pitfalls

**Forgetting the front-expiration check.**
*Why:* the deque grows unbounded if old indices are never evicted; the reported "max" might be from outside the current window. *What to do:* the front-pop loop is the first thing in the outer body.

**Using `<` instead of `≤` on the back-pop.**
*Why:* both are correct (`<` keeps equals in the deque, `≤` removes them). `≤` is preferred — equals are dominated and safely removed; the deque stays smaller. *What to do:* `≤` for tightness.

**Storing values instead of indices.**
*Why:* the front-expiration check (`dq[0] <= i - k`) needs the *index* to know how old the entry is. *What to do:* always store indices; access values as `nums[dq[front_or_back]]`.

**Using JS `Array` with `shift()` as a deque.**
*Why:* `shift()` is O(n); the algorithm becomes O(n²). For `n = 10⁴`, this is forgivable; for `n ≥ 10⁵`, it's a TLE. *What to do:* use a hand-rolled deque or a circular buffer.

**Recording output before the window is full.**
*Why:* for `i < k - 1`, the window isn't yet full-sized. Outputting at this point would produce extra entries. *What to do:* gate the output with `if i >= k - 1`.

## Real-world

**Network jitter buffers** (mentioned in [`03_deque_tricks.md`](../../notes/03_deque_tricks.md)) compute a rolling maximum of inter-packet delays to estimate worst-case latency over the last K samples. Implemented exactly with a monotonic deque.

**Audio processing** (compressors, limiters) uses a rolling max over the signal's amplitude in real time; monotonic deque gives constant per-sample cost.

**Streaming analytics** in finance ("rolling 20-bar high") and IT monitoring ("max latency in the last minute") apply this directly.

In **competitive programming**, the monotonic-deque pattern shows up in problems like "shortest subarray with sum ≥ K" (with negatives) where a sliding window doesn't directly apply but a deque maintaining "minimum prefix sum index" gives O(n).

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

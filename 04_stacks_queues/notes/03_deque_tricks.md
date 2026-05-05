# Deque Tricks — Sliding Window Max And Friends

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A deque (double-ended queue) lets you add and remove from both ends in O(1). It's more flexible than a stack (one end only) or queue (different ends). The main use case in this curriculum: the sliding window maximum — you need to efficiently track the maximum in a window as it slides across an array.

The setup: you have an array of `n` numbers and a window of size `k`. The window starts at the left, slides one step at a time, and at each step you want the max of the values inside it. Brute force: re-scan the window every step — O(nk). With a heap: O(n log k). With a monotonic deque: O(n) flat.

The discipline: maintain a *monotonic deque* of indices. Two extra rules vs. a plain monotonic stack:

1. **Window expiration.** When the front of the deque is older than `k` positions, evict it from the front.
2. **Both-end pops.** Stale fronts pop from the front; non-conforming backs pop from the back.

The pattern unlocks O(n) on a class of problems that look at first glance like O(nk).

## First-principles construction

Take a [monotonic stack](02_monotonic_stack.md) (which can pop from one end) and add a second pop direction. The structure becomes a deque (Python's `collections.deque`, C++'s `std::deque`, hand-rolled in JS).

Why the two-end pop is needed: in a sliding window of size `k`, the candidate-maxima list has *two* ways an entry can become irrelevant — it's *dominated* (a larger value entered the window after it) *or* it's *expired* (it fell out of the window because the window slid past). Stack popping handles domination; deque front-popping handles expiration.

```python
from collections import deque

def max_sliding_window(nums, k):
    dq = deque()                             # holds indices; values decreasing front→back
    result = []
    for i, x in enumerate(nums):
        # Window expiration: drop front if it's older than k
        while dq and dq[0] <= i - k:
            dq.popleft()
        # Domination: drop back while the back's value ≤ x
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])       # front is the current max
    return result
```

## The invariant

> **At the top of every iteration of the outer loop:**
>
> 1. **Window-only:** every index in the deque is in the current window `[i − k + 1, i]`.
> 2. **Monotone:** the values at the indices in the deque are *strictly decreasing* from front to back.
> 3. **Maxima:** the value at the front is the *maximum* of the current window.

The two pop steps maintain (1) and (2); (3) follows mechanically from (2) — the largest value among the deque entries, all in the window, sits at the front.

## Mechanics with a trace — sliding window max

`nums = [1, 3, -1, -3, 5, 3, 6, 7]`, `k = 3`. Expected output: `[3, 3, 5, 5, 6, 7]`.

| i | nums[i] | dq before | front-pop (expire) | back-pop (dominate) | dq after | output (when i ≥ 2) |
|---|---|---|---|---|---|---|
| 0 | 1 | [] | — | — | [0] | — |
| 1 | 3 | [0] | — | nums[0]=1 ≤ 3 → pop 0 | [1] | — |
| 2 | -1 | [1] | dq[0]=1 ≤ 2-3=-1? no | nums[1]=3 ≤ -1? no | [1, 2] | nums[1]=3 |
| 3 | -3 | [1, 2] | dq[0]=1 ≤ 0? no | nums[2]=-1 ≤ -3? no | [1, 2, 3] | nums[1]=3 |
| 4 | 5 | [1, 2, 3] | dq[0]=1 ≤ 1? yes → pop 1 | nums[3]=-3 ≤ 5 → pop; nums[2]=-1 ≤ 5 → pop | [4] | nums[4]=5 |
| 5 | 3 | [4] | — | nums[4]=5 ≤ 3? no | [4, 5] | nums[4]=5 |
| 6 | 6 | [4, 5] | dq[0]=4 ≤ 3? no | nums[5]=3 ≤ 6 → pop; nums[4]=5 ≤ 6 → pop | [6] | nums[6]=6 |
| 7 | 7 | [6] | — | nums[6]=6 ≤ 7 → pop | [7] | nums[7]=7 |

Output: `[3, 3, 5, 5, 6, 7]`. ✓

The deque never holds more than `k` elements at any time (often far fewer). The front is always the current window's max.

## Why correct (the two pops + the invariant) { #why-correct-the-two-pops--the-invariant }

**Establishment.** Empty deque before iteration 0; vacuously holds all three invariants.

**Preservation.** At iteration `i`:

1. **Front-pop maintains window-only.** Any index `j` with `j ≤ i − k` is older than `k` positions; it's no longer in the window. Pop it from the front. After the front-pop loop, all surviving indices are in `[i − k + 1, i − 1]` ⊂ `[i − k + 1, i]`.

2. **Back-pop maintains monotonicity.** Pop while `nums[back] ≤ nums[i]`. Each such back is *dominated* by `nums[i]` for the rest of `nums[i]`'s lifetime in the deque — it can never be the max of any future window that contains `nums[i]`. Discard. After the back-pop, the surviving back values are all > `nums[i]`.

3. **Push `i`.** All values above `nums[i]` (popped from back) are gone; `nums[i]` is the new smallest at the back. Monotonicity preserved.

4. **Output.** Once `i ≥ k − 1` (the window is full-size), `nums[dq[0]]` is the max of `nums[i − k + 1 .. i]` by invariant (3).

**Why dominance is justified.** If `nums[j] ≤ nums[i]` for some `j < i`, then for *every* future window that contains both `j` and `i`, `nums[i]` is at least as large — `j` cannot be the max. And every future window containing `j` *must* contain `i` (since windows slide forward and `j < i`). So `j` is forever-dominated; safe to discard.

**Why the deque (not a stack) is needed.** Domination is one-sided (newer values dominate older); but expiration affects the *front* (oldest index falls out first). A stack only pops from one end; you need both.

**Termination.** Outer loop runs `n` times.

## Why fast — O(n) by push-once-pop-once

This is master derivation #9 from [`02_monotonic_stack.md`](02_monotonic_stack.md#why-fast--master-derivation-9-push-once-pop-once), generalized to two ends.

Each index is **pushed exactly once** (in iteration `i`'s `dq.append(i)`). Each index is **popped at most once** across the entire run — either from the front (expiration) or from the back (domination), but never twice. Pushes: `n`; pops (front + back combined): at most `n`. Total work: at most `2n` inner-loop iterations across the whole algorithm. Plus `n` outer iterations of constant work. Total: O(n).

This is **strictly better than the heap-based solution's O(n log k)**: the heap needs O(log k) per insertion *and* O(log k) per stale-entry cleanup. The deque does both in O(1) on average.

For "max in window," deque dominates heap. For more general weighted / custom-comparator cases, heap is easier to extend.

## Variations

**Sliding Window Minimum.** Same skeleton, flip the comparison: pop from back while `nums[back] >= nums[i]` (instead of `≤`). The deque maintains *increasing* order; the front is the minimum.

**Both max and min in a window simultaneously.** Two deques — one decreasing for max, one increasing for min. Both update independently. Used in "longest subarray with `max − min ≤ k`."

**Variable-size sliding window with deque-tracked extremum.** The window size isn't fixed at `k`; instead, both `left` and `right` advance based on a condition involving the running max. The deque tracks the max; the window's left advances when the condition is violated.

**0-1 BFS** uses a deque for graph search where edges have weights 0 or 1: push `0`-weight neighbors to the front, `1`-weight to the back. Maintains a "distance-sorted" frontier without a heap.

## Recognition triggers

- "Maximum / minimum of a fixed-size sliding window" → monotonic deque.
- "Longest subarray where max − min ≤ k" → two deques, sliding window.
- "Max of last K elements as elements stream in" → monotonic deque is the streaming primitive.
- "0-1 BFS" / shortest path with edge weights 0 or 1 → deque-based BFS.

## Pitfalls

**Forgetting to expire stale fronts.**
*Why:* without `while dq and dq[0] <= i - k: dq.popleft()`, old indices stay in the deque. The front might no longer be in the window; reporting it gives a stale max. *What to do:* always do the front-pop before the back-pop in the outer loop body.

**Comparing values instead of indices.**
*Why:* if you stored values instead of indices, the expiration check (`dq[0] <= i - k`) doesn't work — you don't know how old each value is. *What to do:* store indices; access values as `nums[dq[front/back]]`.

**Using `<` vs `≤` on the back-pop.**
*Why:* `<= nums[i]` (with equality) is fine — equals are dominated and can be safely removed. `< nums[i]` (strict) keeps equals in the deque, which works but is slightly wasteful (the deque has more entries; the answer is the same). *What to do:* `<=` for tighter deque size.

**JS `Array.shift()` instead of a real deque.**
*Why:* `arr.shift()` is O(n) — it shifts all remaining elements. Using `arr` as a deque negates the O(n) total cost, making the algorithm O(n²). *What to do:* in JS, write a hand-rolled circular buffer or a hand-rolled doubly-linked list. For interview problems with `n ≤ 10⁴`, `arr.shift` is forgivable; for `n ≥ 10⁵`, fix it.

## Real-world

**Network jitter buffers** maintain a rolling max of inter-packet delays over the last K samples to estimate "worst-case current latency." Implemented with a monotonic deque on the delay measurements.

**Audio compressors / limiters** apply a rolling-max over the signal's amplitude to determine when to compress; the rolling-max is computed with a monotonic deque to keep the per-sample cost constant rather than O(window_size).

**Stock trading systems** compute "rolling high in the last K bars" or "rolling low" with monotonic deques over a price stream — same algorithm, different domain.

In **competitive programming**, the monotonic-deque pattern shows up in problems like "shortest subarray with sum ≥ K with negatives" — where a sliding window doesn't directly work, but a deque maintaining "minimum prefix sum index" gives O(n).

## Cross-references

**Master derivations:**
- **Uses:** [Master derivation #9 — monotonic-stack/deque amortized O(n)](02_monotonic_stack.md#why-fast--master-derivation-9-push-once-pop-once). The two-end version of the same argument.

**Sister notes:** [`01_stack_queue_basics.md`](01_stack_queue_basics.md), [`02_monotonic_stack.md`](02_monotonic_stack.md).

**Problems applying these ideas:** [`05_sliding_window_max`](../problems/05_sliding_window_max/) is the canonical example. Variable-size variants appear in [`01_arrays_strings/notes/03_sliding_window.md`](../../01_arrays_strings/notes/03_sliding_window.md) when the metric is *not* incrementally-updatable (you need a deque or a sorted structure to track max/min).

**Sister deque uses:** [`07_graphs/notes/02_bfs_dfs.md`](../../07_graphs/notes/02_bfs_dfs.md) covers 0-1 BFS once that note is rewritten.

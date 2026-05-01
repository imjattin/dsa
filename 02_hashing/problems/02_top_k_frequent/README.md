# Top K Frequent Elements

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer array `nums` and an integer `k`, return the `k` most frequent elements. (You may return them in any order.)

**Example:** `nums = [1, 1, 1, 2, 2, 3], k = 2` → `[1, 2]`. (`1` appears 3 times, `2` appears twice, `3` once. Top 2: `1` and `2`.)

## Naive baseline

Count frequencies (one hash-map pass), then **fully sort** the (value, count) pairs by count descending and take the top K. Time: O(n) for the count + O(d log d) for the sort, where `d` is the number of distinct values (`d ≤ n`). Worst case O(n log n). Space: O(n).

The full sort is wasteful when `k << n` — we're producing the full ordering when we only need the top `k`. **Reject** in favor of one of two more-targeted approaches.

## The real idea

Two viable approaches, each beating the full-sort baseline by exploiting different structure:

### Approach A: heap of size K

Maintain a **min-heap of size K** (keyed by frequency). Push each `(freq, value)` pair; if heap size exceeds K, pop. The min-heap's root is the *smallest frequency in the current top-K*; popping it makes room for a larger one.

Time: O(d log K) for the heap (d distinct values). Space: O(d + K).

### Approach B: bucket sort ⭐

Frequencies are bounded: no value can appear more than `n` times. So the frequency space is `[0, n]` — a *small bounded range*. Bucket sort exploits this:

1. Count frequencies (hash map).
2. Create `n + 1` buckets, indexed by frequency.
3. Place each value in the bucket matching its frequency.
4. Walk buckets from index `n` down to 1; collect values until we have `k`.

Time: O(n). Space: O(n).

This is **bucket sort applied to the frequency dimension**, sidestepping the [Ω(n log n) comparison-sort wall](../../../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts) by exploiting the bounded-frequency structure. Optimal asymptotically.

## Algorithm — bucket sort variant

```python
from collections import Counter

def top_k(nums, k):
    counts = Counter(nums)              # hash map: value → freq
    buckets = [[] for _ in range(len(nums) + 1)]
    for v, c in counts.items():
        buckets[c].append(v)            # bucket index = frequency
    result = []
    for i in range(len(buckets) - 1, 0, -1):
        for v in buckets[i]:
            result.append(v)
            if len(result) == k: return result
    return result
```

## Execution trace — `nums = [1, 1, 1, 2, 2, 3], k = 2`

| step | state |
|---|---|
| Count | `{1: 3, 2: 2, 3: 1}` |
| Build buckets (n = 6) | `buckets = [[], [3], [2], [1], [], [], []]` (index = freq) |
| Walk buckets from index 6 down | i=6: empty. i=5: empty. i=4: empty. i=3: `[1]` → result = `[1]`. i=2: `[2]` → result = `[1, 2]`, length 2 = k → return |

Result: `[1, 2]`.

## Invariant

> **For the bucket-sort variant: at the top of iteration `i` of the bucket-walk, `result` contains the values whose frequency is strictly greater than `i` — i.e., the most-frequent values seen at or above bucket index `i + 1`.**

The walk descends through frequency tiers: bucket `n` (most frequent) first, then `n − 1`, etc. We collect values in decreasing-frequency order and stop at `k`. The invariant tracks "we've already collected the top-frequencies." When we land on a bucket whose values bring `len(result)` to `k`, we return.

## Why it works

**Establishment (bucket sort).** Before the bucket-walk, `result = []`; trivially holds.

**Preservation.** At iteration `i`, `result` holds values whose frequency is `> i`. We append values in `buckets[i]` (frequency exactly `i`). Now `result` holds values with frequency `≥ i = (i − 1) + 1`. The invariant holds for `i − 1` (the next iteration).

**Consequence.** We exit the loop either when `len(result) == k` (found enough) or after walking all buckets (`d < k`, return everything). In both cases, `result` is the top-K most-frequent values.

**Why the canonical form (frequency) is appropriate.** Frequency is the *exact* sort key the problem asks for. Bucket sort works because the key range is bounded by `n`. If the key were unbounded (e.g., a real number), bucket sort wouldn't apply, and we'd fall back to heap or full sort.

**Why bucket sort beats Ω(n log n).** [Comparison-sort lower bound](../../../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts) (master derivation #4) shows comparison-based sorts cannot beat O(n log n). Bucket sort is *not comparison-based* — it indexes directly into bucket arrays. The bounded-key-range escape clause applies, and we get O(n).

**Termination.** Walk runs at most `n` outer iterations + at most `d` total inner iterations across all buckets. Bounded by O(n).

## Complexity

| Approach | Time | Space | When to use |
|---|---|---|---|
| Full sort | O(n log n) | O(n) | k ≈ n |
| Heap of size k | O(n log k) | O(n + k) | streaming, or k unknown until done |
| Bucket sort | **O(n)** | O(n) | k known, frequencies bounded — optimal |

For `k = 1`, all three are essentially O(n) with different constants. For `k = n`, heap is O(n log n) — same as full sort.

## Library calls used

- **Python `Counter(nums)`** — `dict` subclass with default 0; built in O(n) (one pass, O(1) hash insert per element). See [`language_guides/python.md`](../../../language_guides/python.md).
- **Python `Counter.most_common(k)`** — wraps `heapq.nlargest`; O(n log k). The heap-based reference for Approach A.
- **C++ `std::unordered_map<int, int>`** — chained hash table; O(1) average. **C++ doesn't randomize hash seeds**, but for small-int frequency-map keys this isn't an attack target.
- **C++ `std::vector<std::vector<int>>`** for buckets; outer size `n + 1`.
- **JavaScript `Map`** for counts; `Array.from({length: n + 1}, () => [])` for buckets (avoiding the [shared-inner-array gotcha](../../../language_guides/javascript.md#array)).

## Recognition signals

- "Top K most frequent / closest / largest" → heap of size K is the default reach.
- If the *sort key* (frequency, distance, score) is **bounded** in a small range → bucket sort beats heap.
- "Streaming top K" / "K unknown until end" → heap (bucket sort needs to know `n` upfront for the bucket array size).

## Pitfalls

**Using a max-heap of size > K.**
*Why:* a max-heap of all `n` elements would work but uses O(n) heap space and O(n log n) time. The min-heap-of-size-K trick is the optimization. *What to do:* maintain heap size = K; pop the smallest when adding makes it K+1.

**Counting `Counter.most_common(k)` as O(n) when it's O(n log k).**
*Why:* the docs are subtle; CPython's implementation uses `heapq.nlargest`. *What to do:* if you need O(n), use bucket sort explicitly; don't rely on `most_common` for the bound.

**Forgetting that `heapq` is a min-heap (Python).**
*Why:* "top K largest" with a min-heap of size K — counterintuitive but correct. The min-heap's root is the *smallest* of the top-K, which is exactly the threshold to check for "should this new element replace the current weakest top-K entry?" *What to do:* draw the picture; once you see why min-heap-for-top-K is correct, the pattern sticks.

**Bucket sort with non-bounded keys.**
*Why:* if frequencies could be unbounded (e.g., infinite stream), the bucket array size is unbounded — bucket sort doesn't apply. *What to do:* read the problem; bucket sort requires a small bounded key range.

## Real-world

The "trending topics" feature on social platforms is a streaming version of this problem: given a high-volume stream of hashtags, surface the top-K most-frequent in the last hour. At Twitter scale, you can't fit all hashtags in memory; the production solution combines:

- **Count-Min Sketch** for approximate per-hashtag counts in O(1) memory per hashtag (with a controlled error rate).
- **Min-heap of size K** maintained over the sketch's count estimates.

The hash-map + bucket-sort version here is the offline, exact analog. The structural pattern — counting + partial-sort by count — is universal.

In **database query optimization**, "top-K rows by some metric" is one of the most common query shapes (`ORDER BY x DESC LIMIT 10`). Postgres and MySQL maintain an in-memory min-heap of size 10 during the scan, exactly the heap-based variant of this algorithm.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

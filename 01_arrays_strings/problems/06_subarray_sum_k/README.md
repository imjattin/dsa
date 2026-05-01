# Subarray Sum Equals K

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer array `nums` (which may contain negatives) and an integer `k`, return the **number** of contiguous subarrays whose sum equals `k`.

**Example:** `nums = [1, 2, 3, -3, 1, 1, 1]`, `k = 3` → `6`. The subarrays summing to `3` are `[3]`, `[1,2]`, `[1,2,3,-3]`, `[3,-3,1,1,1]`, `[1,1,1]`, `[3]` (the second `3` from `2,1`).

## Naive baseline

For each `(l, r)` with `l ≤ r`, sum `nums[l..r]` and increment a counter on hit. With cumulative-sum reuse, this is O(n²) time and O(1) extra space. For LeetCode's `n ≤ 2 × 10⁴`, that's `4 × 10⁸` operations — borderline timeout. **Rejected** because we can do strictly better.

The bigger reason to reject the naive: a naive sliding window won't even *work* here. Sliding window requires the metric (sum) to be monotone in window length, which holds only when all elements are non-negative. **The presence of negatives breaks sliding window.** That's the structural fact that points us to prefix sums + hash.

## The real idea

Define `P[i] = nums[0] + nums[1] + … + nums[i − 1]` (prefix sums; `P[0] = 0`). A subarray `nums[l..r]` sums to `k` iff `P[r + 1] − P[l] = k`, i.e., `P[l] = P[r + 1] − k`. So as we sweep through the array maintaining the running prefix `s = P[r + 1]`, the count of subarrays ending at `r` that sum to `k` is **the count of previous prefixes equal to `s − k`**.

A hash map from prefix-sum-value to its frequency answers this in O(1) per index. Sum across all `r` to get the total.

This is exactly the [prefix-sum-plus-hash trick from `04_prefix_sums.md`](../../notes/04_prefix_sums.md#mechanics-with-a-trace--subarray-sum-equals-k), and that file has the full derivation. Read it once.

## Algorithm

```python
def subarray_sum(nums, k):
    count = defaultdict(int)
    count[0] = 1                       # empty prefix counted once
    s = 0
    answer = 0
    for x in nums:
        s += x
        answer += count[s - k]         # how many earlier prefixes are s−k? — count those
        count[s] += 1                  # then record this prefix
    return answer
```

The `count[0] = 1` seed is essential: it counts subarrays *starting at index 0*. Without it, when `s = k` (a prefix itself sums to `k`), the lookup would miss.

The order — **lookup before record** — is essential for `k = 0`: recording first would let the lookup find the just-inserted entry, counting an empty subarray.

## Execution trace — `nums = [1, 2, 3, -3, 1, 1, 1]`, `k = 3`

| step | x | s | s − k | count[s − k] | added to answer | count after add |
|---|---|---|---|---|---|---|
| init | — | 0 | — | — | — | `{0: 1}` |
| 0 | 1 | 1 | -2 | 0 | 0 | `{0:1, 1:1}` |
| 1 | 2 | 3 | 0 | 1 | 1 (from `[1,2]`) | `{0:1, 1:1, 3:1}` |
| 2 | 3 | 6 | 3 | 1 | 1 (from `[3]`) | `{0:1, 1:1, 3:1, 6:1}` |
| 3 | -3 | 3 | 0 | 1 | 1 (from `[1,2,3,-3]`) | `{0:1, 1:1, 3:2, 6:1}` |
| 4 | 1 | 4 | 1 | 1 | 1 (from `[3,-3,1]`) | `{0:1, 1:1, 3:2, 4:1, 6:1}` |
| 5 | 1 | 5 | 2 | 0 | 0 | `{0:1, 1:1, 3:2, 4:1, 5:1, 6:1}` |
| 6 | 1 | 6 | 3 | 2 | 2 (from `[3,-3,1,1,1]` and `[1,1,1]`) | `{0:1, 1:1, 3:2, 4:1, 5:1, 6:2}` |

Total: `1 + 1 + 1 + 1 + 0 + 2 = 6`. Correct.

## Invariant

> **At the top of iteration `r`, `count[v]` is the number of indices `l ∈ [0, r]` such that `P[l] = v`** (where `P[r] = nums[0] + … + nums[r − 1]`, with `P[0] = 0`).

The map summarizes "for each possible prefix-sum value, how many positions had that value" up to but not including the current index. The lookup `count[s − k]` is therefore "how many positions `l ≤ r` have `P[l] = s − k = P[r + 1] − k`," which by the prefix-sum identity is the number of subarrays ending at `r` summing to `k`.

## Why it works

**Establishment.** Before the loop, `count = {0: 1}`, representing `P[0] = 0` (one position with prefix 0: position 0). The invariant holds for `r = 0` (the iteration about to begin).

**Preservation.** At iteration `r`, the invariant holds. We compute `s = P[r + 1]`. The lookup `count[s − k]` returns the number of `l ∈ [0, r]` with `P[l] = s − k`, by the invariant. Each such `l` corresponds to a subarray `nums[l..r]` with `sum = P[r + 1] − P[l] = k`. We add this count to `answer`. Then we increment `count[s]`, registering the new prefix `P[r + 1]`. Now the map's invariant holds for `r + 1`.

**Consequence.** When the loop terminates, `answer` is the sum, across all `r ∈ [0, n − 1]`, of "subarrays ending at `r` summing to `k`." Every subarray summing to `k` has some end-position `r ∈ [0, n − 1]` and is counted exactly once. So `answer` is the total count.

**Why "lookup before record" is essential.** If we recorded `count[s] += 1` first and then looked up `count[s − k]`, the case `k = 0` would over-count: the just-recorded entry would be found by the lookup, counting the empty subarray ending at `r` (zero elements summing to zero). The empty subarray is *not* a valid subarray (the problem asks for subarrays with sum = `k`, and most interpretations exclude length-zero); regardless, the recorded behavior across the test suite assumes lookup-first.

**Why this works with negatives, while sliding window does not.** The argument above never invokes monotonicity; it relies only on the algebraic identity `sum = P[r+1] − P[l]`, which is true for any signs. Sliding window's "shrinking from the left preserves invariant under monotonicity" assumption fails for negatives — adding a negative could fix a sum that was previously too large. Prefix sums sidestep monotonicity entirely.

**Termination.** The loop iterates `n` times.

## Complexity

**Time: O(n).** One pass; each iteration does one hash lookup and one hash insert, both expected O(1) ([bucket-load argument](../../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)).

**Space: O(n).** The hash map can hold up to `n + 1` distinct prefix-sum values (one per position plus the seed entry).

## Library calls used

- **Python `defaultdict(int)`** — a `dict` subclass that auto-creates missing keys with the default factory `int()` = 0. Same internals as `dict` (open-addressing hash table); O(1) average per access. **Note:** reading a missing key creates it (with value 0). For most uses that's fine; here it lets us write `count[s - k]` without a `c in count` check, avoiding a branch. The "auto-create on read" is a known [pitfall](../../../language_guides/python.md) in unrelated code, so know when to use it deliberately.
- **C++ `std::unordered_map<int, int>`** — chained hash table; `count[v]++` value-initializes to `0` on first access then increments. Same average/worst-case as Python's dict. We use `find()` for the lookup (instead of `[]`) to avoid creating an entry on miss.
- **JavaScript `Map`** — engine-defined hash table; `Map.get(v)` returns `undefined` on miss (we coalesce with `|| 0`). Counter-style increments use `(map.get(v) || 0) + 1`.

The choice of "auto-create vs. explicit-check" differs across languages, but the *semantics* are identical: every missing-key read should be treated as a count of 0.

## Recognition signals

- "Count subarrays / substrings with sum / XOR / property X" — combine prefix sums with hash map.
- Negative values present in a "sum" problem → sliding window is wrong; reach for prefix sums.
- "Sum equals K" / "sum divisible by K" / "sum in range [a, b]" — variants on the same theme; the second uses `s % K` as the hash key.
- **Caveat:** if the array is non-negative *and* the question is "longest subarray summing to K" or "shortest", sliding window may apply. "Count of subarrays summing to K" almost never admits a sliding window (because count requires considering overlapping subarrays at each position, which sliding window doesn't enumerate).

## Pitfalls

**Initializing `count = {}` instead of `count = {0: 1}`.**
*Why:* without the seed, you'd never count subarrays starting at index 0 (their `P[l] = 0` was never recorded). For `nums = [3, …], k = 3`, you'd miss the singleton `[3]`. *What to do:* always seed the empty-prefix entry.

**Recording `s` before the lookup.**
*Why:* with `k = 0`, the lookup of `s − 0 = s` would find the just-inserted entry and over-count by one. *What to do:* lookup, then record. Same as Two Sum and the sliding-window-with-jump-left trick. The pattern is recurrent.

**Using `int` for the running sum in C++ when sums can overflow.**
*Why:* the array can have `n = 2 × 10⁴` elements each up to `10⁷`; cumulative sums can exceed `2³¹`. *What to do:* use `long long` for `s` (the existing solution does this). Watch for overflow whenever a running sum could exceed input value range.

**Returning the *count* when the problem wanted the *length of the longest such subarray* (or vice versa).**
*Why:* "subarray sum equals K" and "longest subarray with sum K" sound similar; their solutions diverge — count uses `count[s]` as a frequency; longest uses `count[s] = first_index` to compute the longest distance. *What to do:* re-read the problem statement; commit to one or the other before writing code.

## Real-world

Time-series anomaly detection often asks "how many windows of unspecified size summed exactly to a known threshold over the observation period?" — exactly this problem with `nums` as per-second event counts and `k` as the alarm threshold. The hash-map prefix approach scales linearly in stream length and is implementable in a streaming context (just maintain the running map as events arrive).

In **financial bookkeeping**, "how many sub-periods exactly balance a target amount K?" appears in audit-tooling that detects laundering patterns: a series of credits/debits that net to a specific value over many sub-periods is a structural signal. Prefix-sum-plus-hash gives investigators an O(n) algorithm over arbitrarily-long transaction logs.

In **bioinformatics**, "how many DNA substrings have GC content (G + C count, treating bases as +1 / −1) equal to K?" is the same problem with the array being base-codes and the prefix being a GC running-sum. Used in primer design and motif discovery.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

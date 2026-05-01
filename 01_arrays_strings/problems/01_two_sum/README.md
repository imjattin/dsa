# Two Sum

> Conforms to `TEMPLATES/problem_readme.md`. The canonical worked example for the template.

> **Problem.** Given an array of integers `nums` and an integer `target`, return the indices `i, j` (with `i ≠ j`) such that `nums[i] + nums[j] = target`. Each input is guaranteed to have exactly one solution. You may not use the same element twice.

**Example:** `nums = [2, 7, 11, 15], target = 9` → `[0, 1]`. (Because `nums[0] + nums[1] = 2 + 7 = 9`.)

## Naive baseline

Two nested loops trying every pair `(i, j)` with `i < j`. O(n²) time, O(1) space. For `n = 10⁴` that's `10⁸` pair-checks — at the very edge of a one-second budget on modern hardware, and the LeetCode constraint of `n ≤ 10⁴` was almost certainly chosen to make the brute force *just* timeout. **Rejected** because we can do strictly better with O(n) extra memory.

## The real idea

Trade space for time. As we scan the array left to right, for each new `x = nums[i]`, ask: *have I already seen `target − x` in an earlier position?* If yes, that earlier index plus the current index is the answer. If no, remember `x → i` and continue.

The expensive part of the brute force was "for each `i`, scan all earlier `j`s." We replace that O(i) inner scan with one O(1) hash lookup. The pair-search collapses from "all pairs" to "for each i, one question."

## Algorithm

```python
def two_sum(nums, target):
    seen = {}                         # value → earliest index
    for i, x in enumerate(nums):
        complement = target - x
        if complement in seen:
            return [seen[complement], i]
        seen[x] = i
    return []                         # problem guarantees a hit
```

The order matters: **lookup first, insert after.** Inserting before would risk pairing `nums[i]` with itself when `target = 2 * nums[i]`.

## Execution trace — `nums = [2, 7, 11, 15], target = 9`

| i | x = nums[i] | complement = target − x | `seen` before lookup | hit? | action |
|---|---|---|---|---|---|
| 0 | 2 | 7 | `{}` | no | `seen[2] = 0` → `{2:0}` |
| 1 | 7 | 2 | `{2:0}` | yes (at index 0) | return `[0, 1]` |

The algorithm finishes in **two iterations**, with one hash lookup and one hash insert per iteration. Total work: 4 hash operations + 2 array reads.

## Invariant

> **At the top of iteration `i`, `seen` contains exactly `{nums[j]: j for j ∈ [0, i)}`** — i.e., every value seen *before* the current index, mapped to the *earliest* index where it appeared (a duplicate value would not overwrite, but per the algorithm we'd have already returned on the first lookup match, so this only matters for inputs with no early duplicates).

Stated cleanly: the map summarizes "everything before me, by value."

## Why it works

**Establishment.** Before iteration 0, `seen = {}`. The empty prefix has no entries; the invariant holds vacuously.

**Preservation.** Suppose the invariant holds at the start of iteration `i`, and the algorithm has not yet returned. Then `seen` holds the values from indices `[0, i)`. Two cases:

- *Lookup hits.* There is some `j < i` with `nums[j] = target − nums[i]`. Then `nums[j] + nums[i] = target` and `j ≠ i` (because `j < i`). The algorithm returns `[j, i]` — correct answer.
- *Lookup misses.* No earlier index sums with `i` to `target`. We insert `nums[i] → i`, so now `seen` holds the values from `[0, i+1)`. The invariant holds at the start of iteration `i + 1`.

**Consequence.** If the loop terminates without returning, the invariant says we've checked every `i`, and for none of them was the complement available earlier. But the problem guarantees an answer, so we *must* return inside the loop. The post-loop `return []` is unreachable on valid input.

**Termination.** The outer loop runs `n` times, and `n` is finite.

**Why lookup-before-insert is mandatory.** Consider `nums = [3, …]` with `target = 6`. If we inserted first, then on iteration 0, `seen = {3: 0}`, and the lookup for `complement = 3` would hit and return `[0, 0]` — using the same index twice, which the problem forbids. Lookup-first guarantees that when the lookup hits at index `j`, the value at `j` was inserted in a *previous* iteration, so `j < i`.

## Complexity

**Time: O(n).** The outer loop runs `n` times. Each iteration does one hash lookup and at most one hash insert; each is **expected O(1)** by the [bucket-load argument for hash maps](../../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument). Sum across all iterations: `n × O(1) = O(n)`. **Worst case is O(n²)** on adversarial inputs that force every key into one bucket; in practice this is prevented by [seed randomization](../../../02_hashing/notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization).

**Space: O(n).** The map holds up to `n − 1` entries before the answer is found (the worst case is when the matching pair is the last two elements). The list returned is constant size. The dynamic-array growth of the underlying hash bucket array is bounded by [doubling amortization](../notes/01_array_internals.md#why-fast--and-the-dynamic-array): total bytes written ≤ 3n.

## Library calls used

- **Python `dict`** — open-addressing hash table with random seed; `O(1)` average get/set, `O(n)` worst case under collisions ([why](../../../02_hashing/notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization)). See also [`language_guides/python.md`](../../../language_guides/python.md).
- **C++ `std::unordered_map`** — chained hash table; `O(1)` average get/set, `O(n)` worst case on collisions; iterators are invalidated by rehash. See [`language_guides/cpp.md`](../../../language_guides/cpp.md).
- **JavaScript `Map`** — engine-defined hash table with real key identity (no string-coercion of numeric keys, unlike `Object`); `O(1)` average. See [`language_guides/javascript.md`](../../../language_guides/javascript.md).

## Recognition signals

- "Find a pair that sums to / differs by / divides into target."
- Output is **indices** (not values), so we cannot sort without losing the answer.
- Single unsorted array → two-pointer ruled out (no monotonicity to exploit).
- "Each input has exactly one solution" → simplifies the early-exit; not load-bearing.

## Pitfalls

**Insert-before-lookup uses one index twice.** *Why:* on `nums[i] = target/2`, the lookup of `complement = nums[i]` finds the just-inserted entry and returns `[i, i]`. *What to do:* lookup, *then* insert. Always.

**Returning values instead of indices.** *Why:* the problem signature returns indices; misreading and returning `[a, b]` instead of `[i, j]` is a five-second bug that silently passes a small test case if the values happen to equal the indices. *What to do:* re-read the signature before submitting.

**Assuming the array is sorted.** *Why:* the array is *not* sorted, so two-pointer (which needs sortedness for the discard argument; see [`02_two_pointers.md`](../../notes/02_two_pointers.md)) does not apply. *What to do:* recognize the unsorted-input + indices-required combination and reach for the hash map.

**Worrying about duplicate values.** *Why:* `nums = [3, 3], target = 6` looks scary — we have two `3`s. But the algorithm handles it: at `i = 0`, we miss and insert `{3: 0}`. At `i = 1`, the lookup of `complement = 3` hits and returns `[0, 1]`. The "earliest index" map entry is exactly what we want; we never overwrite to a later index, and the lookup on the second occurrence finds the first. *What to do:* trace the duplicate case once, then trust it.

## Real-world

This is the canonical "have I seen X before?" pattern, and it appears at every scale.

In **databases**, a *hash join* materializes one side of the join into a hash table keyed by the join column, then streams the other side past, probing once per row. The two-sum problem is a hash join of the array against itself by the relation `value + complement = target`.

In **streaming deduplication**, an event processor maintains a rolling set of "event IDs seen in the last N minutes." Each incoming event triggers one hash lookup; matches are dropped or coalesced. The shape is identical: probe a hash structure for "have I seen the complement / matching key?"

In **CDN cache lookups**, the URL is hashed, the bucket is probed, and either the cached object is returned or the upstream is contacted and the result inserted. Same probe-then-insert pattern.

The two-sum problem is small. The pattern is universal.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

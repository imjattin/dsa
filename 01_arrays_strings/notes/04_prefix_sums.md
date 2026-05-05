# Prefix Sums and Difference Arrays

> Conforms to `TEMPLATES/module_note.md`.

Imagine you have an array of a million numbers and you'll be asked "what's the sum of elements from index `l` to index `r`?" thousands of times, with different `l` and `r` each time. The naive approach — loop through the range and add it up — costs O(r − l) per query, which becomes painful when the queries are large or numerous. There's a better way: do O(n) preprocessing once, then answer each query in O(1). That's the prefix-sum trick.

## What this concept is

Prefix sums and difference arrays answer two opposite questions about an array `a` of length `n`:

- **Prefix sums:** if you're going to ask "sum of `a[l..r]`" many times, can you preprocess the array once so each query is O(1)?
- **Difference arrays:** if you're going to apply many "add `v` to every element in `a[l..r]`" updates and then read the final array once, can you keep each update O(1)?

Both answers are **yes, with O(n) preprocessing or postprocessing**, and both rest on the same observation: cumulative-sum and first-difference are inverse operations. A range query becomes a difference of two prefix sums; a range update becomes a pair of point updates on the difference array.

The trick pays off as soon as you do more than one query or update — even at two queries, you've already broken even.

## First-principles construction

**Prefix sum.** Define `P[0] = 0` and `P[i] = a[0] + a[1] + … + a[i − 1]` for `i ∈ [1, n]`. Then `P[i+1] − P[i] = a[i]` (the sums in `P[i+1]` and `P[i]` overlap on every term except `a[i]`, so subtraction leaves only `a[i]`). More generally:

```
sum(a[l..r])  =  P[r+1] − P[l]
```

— a single subtraction. The price: an O(n) build pass.

```python
P = [0] * (n + 1)
for i in range(n):
    P[i+1] = P[i] + a[i]
```

**Difference array.** Define `d[0] = a[0]` and `d[i] = a[i] − a[i − 1]` for `i ∈ [1, n − 1]`. Then `a[i] = d[0] + d[1] + … + d[i]` — i.e., **`a` is the prefix sum of `d`**. To "add `v` to every element of `a[l..r]`":

```
d[l]   += v
d[r+1] −= v        # if r+1 < n; else just d[l] += v
```

After all updates, run one prefix-sum pass over `d` to recover the final `a`. Each update is O(1); the final read is O(n).

The two structures are inverses. Prefix-sum-of-the-difference-array gives back the original array; first-difference-of-the-prefix-array gives back the original array. The whole pattern comes down to fluency in switching between the two views.

## The invariant

> **Prefix sum:** `P[i] = a[0] + a[1] + … + a[i − 1]` for all `i ∈ [0, n]`.
>
> **Difference array, after `k` range updates have been applied as pairs of point updates:** for every `i`, `prefix_sum(d, i) = a_original[i] + Σ_{updates covering i} v_update`.

The invariants are what make the O(1) operations correct. A range query reads `P[r+1] − P[l]`; the invariant guarantees that's the desired sum. A range update writes `+v` at `l` and `−v` at `r+1`; the invariant guarantees that, after the prefix-sum read, the cumulative effect is exactly `+v` across `[l, r]` and `0` outside.

## Mechanics with a trace — subarray sum equals K { #mechanics-with-a-trace--subarray-sum-equals-k }

> Given an array `a` (with possibly negative values) and integer `k`, return the **count of contiguous subarrays summing to `k`**.

The brute force is `O(n²)`: enumerate all `(l, r)` pairs. The clever version uses prefix sums plus a hash map.

**Observation:** `sum(a[l..r]) = k` iff `P[r+1] − P[l] = k` iff `P[l] = P[r+1] − k`. So as you sweep `r` from `0` to `n − 1`, the question becomes: "how many *previous* prefix-sum values `P[l]` equal `P[r+1] − k`?" A hash map from prefix-sum-value to its frequency answers each in O(1).

Trace: `a = [1, 2, 3, -3, 1, 1, 1]`, `k = 3`. Compute `s` (running prefix sum, equal to `P[r+1]`) and check the seen-counts of `s − k`:

| r | a[r] | s after | s − k | seen[s−k] (count this) | seen after add |
|---|---|---|---|---|---|
| — | — | 0 | — | seen = `{0: 1}` (empty prefix) | `{0:1}` |
| 0 | 1 | 1 | -2 | 0 | `{0:1, 1:1}` |
| 1 | 2 | 3 | 0 | 1 ← `[1,2]` | `{0:1, 1:1, 3:1}` |
| 2 | 3 | 6 | 3 | 1 ← `[3]` | `{0:1, 1:1, 3:1, 6:1}` |
| 3 | -3 | 3 | 0 | 1 ← `[1,2,3,-3]` | `{0:1, 1:1, 3:2, 6:1}` |
| 4 | 1 | 4 | 1 | 1 ← `[3,-3,1]` | `{0:1, 1:1, 3:2, 4:1, 6:1}` |
| 5 | 1 | 5 | 2 | 0 | `{0:1, 1:1, 3:2, 4:1, 5:1, 6:1}` |
| 6 | 1 | 6 | 3 | 2 ← `[3,-3,1,1,1]` and `[1,1,1]` | `{0:1, 1:1, 3:2, 4:1, 5:1, 6:2}` |

Total: `1 + 1 + 1 + 1 + 0 + 2 = 6` subarrays. You can verify by hand — that count is correct.

The order matters: **check `seen[s − k]` before adding `s` to `seen`.** Adding first would count the empty subarray ending at `r` (zero elements summing to zero) when `k = 0`, which is wrong.

## Why correct (the prefix-difference identity)

The proof that "count subarrays summing to `k`" equals "for each `r`, count of previous `l` with `P[l] = P[r+1] − k`" is a direct application of the invariant:

```
sum(a[l..r]) = k
⟺ P[r+1] − P[l] = k        (prefix-sum identity)
⟺ P[l] = P[r+1] − k        (rearrange)
```

Each `r` contributes exactly the number of `l ∈ [0, r]` such that `P[l] = P[r+1] − k`. Summing across `r` gives the total count. The hash map records the frequency of each `P[l]` value seen so far; one O(1) lookup per `r`.

**Why this works with negative values, while sliding window does not.** Sliding window relies on the metric only ever moving in one direction as the window grows: extending right cannot decrease the sum (with non-negatives). Negatives break that — extending right can make a previously-too-large sum become correct, then too small, then correct again. The shrink-left rule in sliding window can't tell when to stop. Prefix sums sidestep this entirely: they don't care which direction sums move, only the algebra `sum = P[r+1] − P[l]`, which is true regardless of sign.

## Why fast — O(n) by single-pass

Building `P` is one pass: `n` additions, so O(n). Each query is one subtraction, so O(1). For the subarray-sum-K variant: each iteration does one hash-map lookup plus one hash-map insert, both expected O(1) ([bucket-load argument](../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)). Total: O(n) expected.

The difference-array version is symmetric: `m` range updates each O(1) = O(m); final prefix-sum read = O(n). Total: O(m + n).

## Variations

**2D prefix sums.** For a matrix `M` of size `m × n`, define `P[i+1][j+1] = sum of M[0..i][0..j]`. Build by inclusion-exclusion:

```
P[i+1][j+1] = M[i][j] + P[i][j+1] + P[i+1][j] − P[i][j]
```

The intuition: `P[i][j+1]` covers the rectangle to the *left* of `M[i][j]`'s row; `P[i+1][j]` covers the rectangle *above*; adding them double-counts the upper-left rectangle, which is `P[i][j]`, so subtract it back out. Sum of submatrix `(r1, c1)` to `(r2, c2)`:

```
P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1]
```

Same four-corner inclusion-exclusion principle.

**Range update + range query (both dynamic).** Static prefix sums break here: a single update forces an O(n) rebuild. The tools that handle both efficiently are **Fenwick trees** (BIT) and **segment trees**, both giving O(log n) per update and per query. See [`10_advanced/notes/04_segment_tree.md`](../../10_advanced/notes/04_segment_tree.md).

**XOR prefix.** The prefix-sum machinery works for any operation that's associative (you can re-group it without changing the result) and invertible (it has an "undo"). XOR is the most useful alternative: `prefix_xor[r+1] ⊕ prefix_xor[l] = a[l] ⊕ … ⊕ a[r]`. Used for "find subarray with XOR = k," which is the same algorithm as subarray-sum-K with `+` replaced by `⊕`.

## Recognition triggers

- "Range sum / range XOR / range product" queries on a static array.
- "Count of subarrays where sum = K" / "where sum is divisible by K" — combine prefix sums with hash map.
- "Apply many `[l, r]` += updates, then read final array" — difference array.
- The presence of **negative values** in a "subarray sum" problem — disqualifies sliding window, points to prefix sums.
- 2D version: rectangular submatrix sums on an unchanging grid.

## Pitfalls

**Off-by-one in `P[r+1] − P[l]`.**
*Why:* the formula uses `r+1` (the inclusive index `r` lives just before `P[r+1]`) and `l` (the prefix *up to but not including* `l`). Mixing the indices gives a sum off by one element. *What to do:* always think of `P` as having length `n + 1`, with `P[0] = 0` representing the empty prefix. Then `sum(a[l..r])` uniformly means "the sum of the subarray starting at `l` and ending at `r`, inclusive on both ends," which is `P[r+1] − P[l]`.

**Initializing `seen = {}` instead of `seen = {0: 1}` in subarray-sum-K.**
*Why:* without the seed, you'd never count subarrays that *start at index 0* (because their `P[l] = 0` was never recorded). *What to do:* always seed with `{0: 1}` — the empty prefix has sum 0 and exists once, before the loop begins.

**Adding to `seen` before the lookup.**
*Why:* with `k = 0`, the lookup `seen[s − 0] = seen[s]` would find the *current* prefix-sum's just-inserted entry, counting the empty subarray ending at `r`. *What to do:* lookup first, then insert. Same "check before record" pattern that Two Sum uses; same reason.

**Using prefix sums when the array is mutable.**
*Why:* prefix sums are *static* — they assume the underlying array doesn't change after the build. If `a[i]` changes, every `P[j]` with `j > i` is wrong. Rebuilding costs O(n) per update. *What to do:* if updates between queries are required, switch to a Fenwick tree (BIT) or a segment tree.

## Real-world

Difference arrays are how spreadsheet engines (Excel, Google Sheets) implement *deferred range formatting*. When the user selects `B2:F50` and applies bold, the engine doesn't write "bold" to every cell; it records `+1 bold-bit` at the top-left and `−1 bold-bit` at the bottom-right corners of the range, in a 2D difference array of formatting attributes. The actual styling is computed on render by taking 2D prefix sums. This makes "apply formatting to a range" O(1) regardless of range size, while keeping the read path linear.

The same pattern underlies **CDN cache eviction policies based on per-region request rates**: each request increments a difference-array entry at its region; periodically, the prefix sum gives a per-region request count without iterating the request log.

In the OS, the **kernel's IRQ-affinity bitmap** is essentially a difference array: marking a CPU range as "available for IRQ X" sets two bits, and the kernel reads the current set membership by prefix-XOR.

## Cross-references

**Master derivations consumed:**
- [Aggregate amortized analysis](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) — for the O(n) build/read.
- [Hash map O(1) expected](../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) — used for the subarray-sum-K variant.

**Problems applying these ideas:** [`06_subarray_sum_k`](../problems/06_subarray_sum_k/) is the canonical example. Difference arrays appear in interview problems framed as "k flights, each `[l, r]` carrying `v` people; find the maximum total at any time."

**Sibling note:** [`03_sliding_window.md`](03_sliding_window.md) — what to use *instead* when the metric only ever moves one direction as the window grows and elements have a single sign.

**Heavier machinery:** [`10_advanced/notes/04_segment_tree.md`](../../10_advanced/notes/04_segment_tree.md) — when the array is dynamic.

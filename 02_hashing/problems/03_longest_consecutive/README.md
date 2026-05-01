# Longest Consecutive Sequence

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an unsorted array of integers, return the length of the longest sequence of *consecutive* integers (each differing by 1) that appears in the array. **The algorithm must run in O(n).**

**Example:** `[100, 4, 200, 1, 3, 2]` → `4`. (The consecutive run `1, 2, 3, 4` exists in the array; that's length 4.)

## Naive baseline

Sort and walk: O(n log n) — fast, simple, easy to write. **Rejected** because the problem explicitly mandates O(n). The interesting version of this problem is the trick that gets you to O(n) without sorting; that's where the hash-set magic lives.

## The real idea

Put all values in a hash set (O(n) build). Then for each value `v`, ask: *is `v − 1` in the set?* If yes, `v` is *not* the start of a sequence (some smaller `v − 1` will start one). If no, `v` *is* the start of a sequence. Walk forward (`v, v + 1, v + 2, …`) counting until you fall off the set. Track the maximum length.

The single trick: **only start counting at sequence-starts.** Without this filter, you'd walk a length-`k` sequence `k` separate times (once per element), totaling `k²` work and ruining the O(n) bound. With the filter, each sequence is walked exactly once — once from its smallest element.

## Algorithm

```python
def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for v in s:
        if v - 1 in s:
            continue                    # not a sequence start; skip
        # v IS a sequence start; walk forward
        length = 1
        while v + length in s:
            length += 1
        best = max(best, length)
    return best
```

## Execution trace — `nums = [100, 4, 200, 1, 3, 2]`

`s = {100, 4, 200, 1, 3, 2}`. Iterate over the set (order varies):

| visited | v − 1 in s? | start? | walk forward | length | best |
|---|---|---|---|---|---|
| 100 | 99 ∉ s | start | `100` (101 ∉ s) | 1 | 1 |
| 4 | 3 ∈ s | skip | — | — | 1 |
| 200 | 199 ∉ s | start | `200` (201 ∉ s) | 1 | 1 |
| 1 | 0 ∉ s | start | `1, 2, 3, 4` (5 ∉ s) | 4 | 4 |
| 3 | 2 ∈ s | skip | — | — | 4 |
| 2 | 1 ∈ s | skip | — | — | 4 |

Result: 4.

The key observation: the `1, 2, 3, 4` sequence was walked **exactly once**, starting from `1` (the smallest). Visits to `2`, `3`, `4` were all skipped because their predecessors are in the set. Total walk work across the entire algorithm = sum of sequence lengths = at most `n`.

## Invariant

> **At the top of each "is `v` a sequence start?" check: `best` holds the length of the longest consecutive sequence whose start has already been visited (or 0 if none yet).**

The "only start at sequence-starts" filter ensures each sequence is processed once. The walk inside the start-block produces the length of that sequence. `best` tracks the maximum.

## Why it works

**Establishment.** Before the loop, `best = 0`; vacuous.

**Correctness of the start filter.** If `v − 1 ∈ s`, there's a smaller value in the same sequence; the iteration that visits `v − 1` (or eventually visits some predecessor) will start the walk and reach `v`. So skipping `v` doesn't miss the sequence — it deduplicates the work.

**Correctness of the walk.** When `v` is a sequence start (`v − 1 ∉ s`), the walk `v, v + 1, v + 2, …` enumerates the entire consecutive run ending where the next-larger value is absent. The length recorded is exactly the run's length.

**Why O(n).** The outer loop runs O(d) times (d distinct values, d ≤ n). For each iteration, the start-check is O(1). The forward walk runs only when `v` is a start. The sum of walk lengths across *all* sequence-starts equals the total number of elements in any consecutive run, which is at most `n`. So total walk work across the *entire* algorithm is ≤ n.

This is the [aggregate amortized argument](../../../00_foundations/02_complexity.md#aggregate-amortized-analysis) again, applied to the inner walks: the inner work *looks* nested but is *globally bounded* to `n`. Total time: O(d) outer + O(n) walk = O(n).

**Without the start filter, the walk for sequence `1, 2, 3, …, k` runs `k` times** (once at each element), with total work `k + (k − 1) + (k − 2) + … + 1 = O(k²)`. For a single big run, this turns the algorithm into O(n²). The filter is essential, not optimization.

**Termination.** Outer loop is finite (over the set); each inner walk terminates when `v + length ∉ s`.

## Complexity

**Time: O(n).** O(n) for the set construction; O(n) for the loop body amortized over all inner walks (per the argument above). Total O(n) expected, given the [bucket-load argument](../../notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) on the hash set.

**Space: O(n).** The set holds at most `n` distinct values.

## Library calls used

- **Python `set(nums)`** — open-addressing hash set with random seed; O(n) build, O(1) average per `in` check ([why](../../notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)).
- **C++ `std::unordered_set<int>`** — chained hash set; O(1) average. Caveat: [no seed randomization](../../notes/04_collisions_and_attacks.md#adversarial-collisions-and-seed-randomization), but adversarial inputs are rare in this problem's typical context.
- **JavaScript `Set`** — engine-defined hash set with real key identity; O(1) average.

## Recognition signals

- "Longest run of consecutive / contiguous values" + O(n) requirement → hash set with start-filter.
- "Find longest sequence" / "longest streak" — generalizes; the start-filter trick is the core idea.
- Constraint forbidding sort (explicit O(n) demand) → can't sort; reach for hashing.

## Pitfalls

**Forgetting the start filter — silent quadratic.**
*Why:* without `if v - 1 in s: continue`, you walk every sequence `k` times. Correct answer; quadratic time. *What to do:* always include the filter; it's the entire algorithmic insight.

**Iterating `nums` instead of `s`.**
*Why:* iterating `nums` revisits duplicates, doing redundant start-checks. *What to do:* iterate the set; duplicates are deduplicated automatically.

**Forgetting that `set(nums)` deduplicates.**
*Why:* on input `[1, 1, 2, 3]`, the set is `{1, 2, 3}`; the longest consecutive sequence is 3. *What to do:* this is *correct* behavior — duplicates don't make the sequence longer.

## Real-world

In **time-series analysis**, "longest streak of consecutive days with metric > threshold" reduces to this problem (filter to passing days; check for consecutive integer indices). Used in finance for "longest profitable streak," in operations for "longest unbroken uptime."

In **database analytics** that work with monotonically-increasing transaction IDs, "longest run of unbroken IDs" is exactly this problem. Used to detect missing transactions (gaps in the run signal data loss).

The general pattern — "only start counting at run-beginnings" — generalizes to any "find longest run" problem with a constant-time check for "am I at a run-start?"

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

# Sliding Window

> Conforms to `TEMPLATES/module_note.md`. Owns the variable-window half of master derivation #17 (two-pointer monotonicity).

## What this concept is

Sliding window is the answer to a common question: *for every contiguous subrange of an array (or string), you want to compute some property — and the brute-force "for each subrange, recompute from scratch" is `Θ(n²)` or worse. Can you reuse the work you did for the previous subrange?*

Yes — **if** the property changes in a predictable, one-direction way when you extend or shrink the range by one element. When you slide the window one step right, you add one element to the running state and remove one from the other side; you don't recompute. The window is two indices `[left, right]`, both moving forward only. Each pointer crosses the array at most once. **Total work: O(n).**

This is two-pointers' twin (same forward-only pointer discipline) on a different shape: instead of pointers walking *toward* each other from opposite ends, both walk *with* each other across the array, defining a contiguous window between them.

## First-principles construction

A window `[left, right]` over an array `a` is a contiguous subrange. You keep a **state** that summarizes what's currently inside the window — the running sum, a count map of characters in the window, the maximum of the window, whatever the problem demands. Two operations:

```
extend_right():    add a[right]   to state; right += 1
shrink_left():     remove a[left] from state; left += 1
```

Both must be O(1) on the chosen state. (If they're not, sliding window does not give O(n) — the state has to be cheaply updatable on each step, which is the entire load-bearing requirement.)

The algorithm walks `right` through the array, calling `extend_right` once per element. Whenever the state breaks a stated invariant, it calls `shrink_left` until the invariant is restored. After every `extend_right`, the window `[left, right]` is *valid* (the invariant holds) and you can record an answer based on it.

## The invariant

> **At the top of every iteration, the window `a[left..right − 1]` satisfies the problem's defining property.**

(Half-open `[left, right)` — `right` is the *next position to read*.)

The "shrink while invalid" inner loop is the *enforcer* of this invariant. Without it, the window would slide right and grow until it violated the property, and there'd be nothing to record. The shrink restores validity before the answer-update step.

## Mechanics with a trace — longest substring with at most K distinct chars

> Given a string `s` and integer `K`, return the length of the longest contiguous substring containing at most `K` distinct characters.

`s = "eceba"`, `K = 2`. State: a hash map from char to its count in the current window.

| right | char | counts (after add) | distinct | shrink? | left after shrink | window | length | best |
|---|---|---|---|---|---|---|---|---|
| 0 | e | `{e:1}` | 1 | no | 0 | `"e"` | 1 | 1 |
| 1 | c | `{e:1, c:1}` | 2 | no | 0 | `"ec"` | 2 | 2 |
| 2 | e | `{e:2, c:1}` | 2 | no | 0 | `"ece"` | 3 | 3 |
| 3 | b | `{e:2, c:1, b:1}` | 3 | yes — drop `e`→1, `c`→0 (delete), advance left to 2 | 2 | `"eb"` | 2 | 3 |
| 4 | a | `{e:1, b:1, a:1}` | 3 | yes — drop `e`→0 (delete), advance left to 3 | 3 | `"ba"` | 2 | 3 |

Final: `best = 3` (the substring `"ece"`).

Two pointers, both moving only forward. `left` advanced 3 times; `right` advanced 5 times; total pointer movements: 8. Total state operations: 5 adds + 3 removes = 8. **Linear in the input size.**

## Why correct (the invariant + the recording rule)

The inner `while` loop runs until the invariant holds (`distinct ≤ K`). When it exits, the window is valid. You then record the candidate answer `right − left + 1` (or `right − left` if `right` is the next-read index). The recording rule is: *after extending and possibly shrinking, the window is the best valid window ending at this `right`.*

**Why "best valid window ending at right" is the right thing to track.** Any valid window `[l, r]` with `r = right` and `l < left` has been *rejected* by the shrink: we shrank past it because the invariant was broken. Any valid window with `l > left` is a suffix of the current one and shorter. So `[left, right]` is the longest valid window ending at `right`. The answer is the maximum over all `right`.

**Why the shrink is correct.** Shrinking removes `a[left]` from the state and advances `left`. If the state was invalid before, it might become valid now — the invariant is re-checked in the loop guard. The shrink doesn't skip any valid windows: every window it shrank past was also invalid (because the state at that earlier `left` differed only by elements still in the window).

<a id="the-monotonicity-requirement"></a>
### When the shrink rule is allowed

That last claim — "every window we shrank past was also invalid" — is the load-bearing assumption of the entire pattern. To see why it matters, imagine it failed. Then a window we'd already discarded (because it broke the invariant at the time) could become valid again later, and we'd miss it entirely. The whole left-edge-only-moves-right design would be unsound.

The assumption holds whenever the property only ever moves in one direction as the window grows. State this cleanly:

> If a window `[l, r]` violates the invariant, then every window `[l, r']` with `r' ≥ r` (extending right) also violates it.

When the violation is "too many distinct characters," extending right cannot *reduce* the distinct count, so the assumption holds. When the violation is "sum > K with non-negative numbers," extending right cannot reduce the sum. When the elements have arbitrary signs and the invariant is "sum = K," the assumption *fails* — adding a negative can fix the violation, so the shrink would discard a valid future window. **Sliding window does not work for sums where elements can be positive or negative; use prefix sums + hash instead** ([`04_prefix_sums.md`](04_prefix_sums.md)).

## Why fast — O(n) by counting pointer moves

`right` advances exactly `n` times (once per outer loop iteration, never resets). `left` advances at most `n` times (it never decreases, and it can't exceed `n`). Each advance does O(1) state work. Total work across the *entire* run, inner loops included: `≤ 2n` pointer moves × O(1) per move = **O(n)**.

This is the [aggregate amortized argument](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) again — sum the cost across all iterations rather than multiplying outer × inner. The inner `while` looks nested-quadratic in isolation, but the budget `left` can spend (`≤ n` total advances) is shared across *all* outer iterations. The naive "outer × inner = `n × n`" multiplication is wrong because the inner work is bounded globally, not per outer iteration.

## Variations

**Fixed-size window.** When the window size is exactly `k`, you don't need a `while` loop. Slide the window by one each step: `extend_right(); shrink_left()` if the window grew past `k`. Used for "max sum subarray of length k", "average of windows of size k."

**Counting valid windows.** The number of valid windows ending at the current `right` is `right − left + 1` (every `[l, right]` with `l ∈ [left, right]` is a valid window — they're suffixes of the current one, and shrinking from the left can't break a property that only moves in one direction). Sum across all `right` and you've got the total count. Used for "count subarrays where … holds."

**"Exactly K" via "at most K" minus "at most K-1".** "Exactly K distinct characters" doesn't behave well under shrinking — adding a character can change the distinct count up or back down. But "at most K" is well-behaved (extending right can only ever raise the distinct count). So `count_exactly_K = count_at_most_K − count_at_most_(K−1)`. Two sliding-window passes, one subtraction. Generic upgrade: any "exactly N" problem with a corresponding well-behaved "at most N" admits this trick.

## Recognition triggers

- "Longest / shortest / count of contiguous subarray (or substring) such that …"
- The property only moves one direction as the window grows, with one sign of elements (sum with non-negatives; distinct count; max/min) — sliding window applies.
- The metric depends on elements that can be positive or negative → switch to prefix sums + hash.
- Fixed window size mentioned ("of length k", "in any 60-second period") → fixed-size variant.

## Pitfalls

**Forgetting to update state when shrinking.**
*Why:* the most common sliding-window bug is incrementing `left` without subtracting `a[left]` from the state. The window pointers still mark `[left, right]` correctly but the state describes a *different* window — every subsequent invariant check is against the wrong state. *What to do:* always pair `left += 1` with the state update *immediately before* it, so they're impossible to separate.

**Updating the answer in the wrong place.**
*Why:* recording the answer *inside* the shrink loop captures windows mid-transition (while the invariant is still broken); recording *before* the shrink captures the broken state itself. Neither is what you want. *What to do:* record exactly once per outer iteration, *after* the inner shrink loop completes (so the window is valid).

**Confusing "longest" with "count" update rules.**
*Why:* "longest" updates with `max(best, right − left + 1)` once per outer iteration. "Count of valid subarrays ending at right" updates with `total += right − left + 1` — every shorter suffix `[l, right]` with `l ∈ [left, right]` is also valid, and this counts them all. Mixing the rules is a silent bug. *What to do:* state explicitly which one the problem asks for before writing the loop.

**Using sliding window when the property doesn't move in one direction.**
*Why:* the discard claim ("every window we shrank past was also invalid") relies on the property only ever moving one way as the window grows. With positive and negative elements in "subarray sum = K," shrinking past a valid window is possible. *What to do:* prefix sums + hash map ([`04_prefix_sums.md`](04_prefix_sums.md)) is the right tool — it works regardless of sign, at the cost of `O(n)` extra space.

## Real-world

Network rate limiters implement sliding windows literally: "no more than 100 requests in any 60-second window." The state is a count of timestamps inside the window; on each request, the timestamp is added and any timestamps older than 60s are removed. Linear in throughput, constant memory per window's worst-case (assuming a known burst limit).

Streaming aggregations in Apache Flink and Spark Structured Streaming use windowed reductions of exactly this shape — `groupBy(key).window(SlidingEventTime(60s)).sum()` — at scale. The window manager evicts old events as time advances; the user-facing aggregate is updated incrementally.

TCP's flow control uses a sliding window of bytes-in-flight: the sender may transmit any byte within `[acked + 1, acked + cwnd]`. ACKs slide the left edge forward; packet loss may shrink the right edge. The metaphor is so apt that the field literally calls it the "sliding window protocol."

## Cross-references

**Master derivations consumed/owned:**
- **Owns (variable-window half):** Master derivation #17 — sliding-window discard argument.
- **Uses:** [aggregate amortized analysis](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) for the O(n) bound.

**Problems applying these ideas:** [`05_longest_substring`](../problems/05_longest_substring/) (variable window, "no repeats" invariant), [`08_minimum_window`](../problems/08_minimum_window/) (variable window, "covers all required chars" invariant), and [`04_stacks_queues/problems/05_sliding_window_max`](../../04_stacks_queues/problems/05_sliding_window_max/) (fixed-size variant where the state can't be cheaply updated on each step — solved with a monotonic deque rather than a count map).

**Sibling note:** [`02_two_pointers.md`](02_two_pointers.md) — same forward-only pointer discipline, opposite-ends shape, different discard argument.

**When sliding window fails:** [`04_prefix_sums.md`](04_prefix_sums.md) handles the case where elements can be positive or negative.

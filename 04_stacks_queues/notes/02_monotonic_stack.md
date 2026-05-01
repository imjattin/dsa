# The Monotonic Stack — A Killer Pattern

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #9 (monotonic-stack/deque amortized O(n): push-once-pop-once).

## What this concept is

A monotonic stack is a stack with a discipline: **its elements (or the values at the indices it stores) are kept in monotone order — strictly increasing or strictly decreasing — at all times.** Whenever a newly-arriving element would break the monotonicity, *pop until it doesn't*. The popped elements are *resolved* in the process: the new element is the answer (or contributes to the answer) for each popped one.

The pattern unlocks **O(n) solutions to a class of problems that look like O(n²)**: "next greater element," "previous smaller," "largest rectangle in histogram," "trapping rain water" (alternative approach), "stock spans," "sum of subarray minimums," "daily temperatures." The unifying insight: each element is *pushed once and popped once* across the entire run of the algorithm — total work is O(n) by [aggregate amortization](../../00_foundations/02_complexity.md#aggregate-amortized-analysis).

This file owns master derivation #9 — the proof that the inner `while`'s pop iterations sum to ≤ n across all outer iterations, even though they look nested.

## First-principles construction

Take a stack and add a rule: *when pushing a new element, first pop all elements at the top that are "worse" by some criterion.* "Worse" depends on the problem:

- For **next greater element**, a stack stores indices in *decreasing-value* order; on a new element `x`, pop everything strictly less than `x` (those popped indices have just found their answer: `x`).
- For **next smaller element**, the stack is in *increasing-value* order; pop everything strictly greater than `x`.
- For **previous greater**, walk left-to-right with a *decreasing* stack; before pushing, pop everything ≤ `x`; the new top (if any) is the previous greater.

The construction is uniform: pick a monotone discipline, a comparison, and a "what to record on pop" rule. The skeleton is the same.

```python
def template(arr, comparison):
    n = len(arr)
    res = [...] * n                          # initialize per problem
    stack = []                               # holds indices
    for i in range(n):
        while stack and comparison(arr[stack[-1]], arr[i]):
            j = stack.pop()
            res[j] = ...                     # resolve j's answer using i
        stack.append(i)
    return res
```

## The invariant

> **At the top of every outer-loop iteration:** the values at the indices in the stack form a strictly monotone sequence (decreasing for "next greater," increasing for "next smaller"). Bottom-to-top of the stack is left-to-right in the input.

The new element about to be processed is `arr[i]`. The inner `while` pops every "non-conforming" top — i.e., every index `j` whose value would break monotonicity given `arr[i]`. Each such `j` finds *its* answer: `arr[i]` is the *first* element after `j` that violates `j`'s candidate role.

After the inner loop, all surviving stack elements are still monotone with respect to `arr[i]`. We push `i`. Invariant restored.

## Mechanics with a trace — Next Greater Element { #mechanics-with-a-trace--next-greater-element }

> For each `arr[i]`, find the value of the nearest `j > i` with `arr[j] > arr[i]`. If none, return -1.

```python
def next_greater(arr):
    n = len(arr)
    res = [-1] * n
    stack = []                               # indices; values decreasing top→bottom
    for i in range(n):
        while stack and arr[stack[-1]] < arr[i]:
            j = stack.pop()
            res[j] = arr[i]                  # i is j's next greater
        stack.append(i)
    return res
```

Walk through `[2, 1, 3, 0, 5]`:

| i | arr[i] | stack (before) | inner pops | res updates | stack (after push) |
|---|---|---|---|---|---|
| 0 | 2 | [] | none | — | [0] |
| 1 | 1 | [0] | arr[0]=2 not < 1, no pop | — | [0, 1] |
| 2 | 3 | [0, 1] | arr[1]=1 < 3 → pop 1, res[1]=3; arr[0]=2 < 3 → pop 0, res[0]=3 | res=[3,3,-1,-1,-1] | [2] |
| 3 | 0 | [2] | arr[2]=3 not < 0, no pop | — | [2, 3] |
| 4 | 5 | [2, 3] | arr[3]=0 < 5 → pop 3, res[3]=5; arr[2]=3 < 5 → pop 2, res[2]=5 | res=[3,3,5,5,-1] | [4] |

Final: `res = [3, 3, 5, 5, -1]`. Index 4 is never popped because nothing follows it; its `res[4]` remains -1.

**Counting the work.** Total pushes: 5 (one per `i`). Total pops: 4 (indices 0, 1, 2, 3 each popped once; index 4 stays). Inner-while iterations summed across the outer loop: 4. **Not 4 × 5 = 20.** The inner loop is not "n iterations per outer iteration" — it's *budget-bounded globally* by the total pop count, which is ≤ n.

## Why correct (the discard-on-pop is justified)

**Establishment.** Before iteration 0, the stack is empty; trivially monotone.

**Preservation.** At iteration `i`, the stack is monotone (decreasing for next-greater). The inner `while` pops every `j` with `arr[j] < arr[i]`. For each such `j`:

- `i` is the *next* index after `j` (because we process in order).
- `arr[j] < arr[i]`, so `i` *is* a "greater element" appearing after `j`.
- *No earlier `i' < i` was a next-greater for `j`*: because `j` is in the stack, no earlier `i' < i` triggered a pop of `j`, which means `arr[i'] ≤ arr[j]` for all `i' ∈ (j, i)` that were processed. Therefore `i` is the *nearest* next-greater for `j`. Record `res[j] = arr[i]`.

After popping, the surviving stack elements all have values `≥ arr[i]` (their values are larger; that's why they weren't popped). Pushing `i` extends the stack while preserving monotonicity (all values above `arr[i]` were popped; `arr[i]` is now the smallest at the top of the remaining stack — wait, that's increasing not decreasing — let me re-check).

Hmm — for next-greater with decreasing stack: stack values decrease top → bottom. Wait. Let me reconsider. `[0, 1]` has values `[2, 1]` (top of stack is index 1 with value 1). Bottom value 2, top value 1. So the order *bottom-to-top* is decreasing 2 → 1. Equivalently, *top-to-bottom* is increasing 1 → 2.

When we encounter `arr[i] = 3 > arr[stack[-1]] = 1`, we pop. Then `arr[stack[-1]] = 2 < 3`, pop again. Stack now empty. Push `i`. Stack is `[2]` with value 3.

So the invariant should be stated as: **bottom-to-top of stack is decreasing** (values get smaller as we go up). Equivalently, the *top* of the stack is always the most recent un-resolved index, with the smallest value among un-resolved indices.

Re-stating: the stack holds *un-resolved* indices, with the top being the most recently pushed (smallest-value among them, since larger values would have been popped to resolve them). When `arr[i]` arrives:
- If `arr[i] > arr[top]`, top is resolved (its next-greater is i). Pop. Repeat.
- If `arr[i] ≤ arr[top]`, all stack elements are still un-resolved (none of them has had a next-greater yet — including the top, because `arr[i]` isn't strictly greater than its value). Push `i` to wait for *its* future resolver.

The invariant is preserved.

**Consequence.** When the loop terminates, every element that has a next-greater has been resolved. Elements still in the stack have *no* next-greater (no later element exceeds them), so their `res` stays at -1.

**Termination.** Outer loop runs `n` times.

## Why fast — master derivation #9 (push-once, pop-once) { #why-fast--master-derivation-9-push-once-pop-once }

**Claim:** the algorithm runs in O(n), not O(n²), even though the structure is nested loops.

**Proof.** Each index `i` is *pushed* exactly once (in iteration `i` of the outer loop). Each index `i` is *popped at most once* across the *entire* run (after which it's no longer in the stack and can't be popped again). Pushing is O(1); popping is O(1).

**Total work across the entire algorithm:**
- Outer loop iterations: `n`. Each does O(1) outside the inner while (one push, one comparison).
- Inner while iterations across all outer iterations: at most `n` total (since each index is popped at most once globally).
- Per inner-while iteration: O(1) work (pop, record, compare).

```
Total work  ≤  n × O(1) [outer]  +  n × O(1) [inner pops]
            =  O(n).
```

This is the [aggregate amortization](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) argument: the inner work *looks* nested, but its *total* across all outer iterations is bounded by `n`, not by `n × n`. The naive "outer × inner = n × n" multiplication is wrong because the inner work is bounded *globally*, not per-iteration.

The bound is **tight**: there are inputs that force exactly `n` pops (e.g., monotonically decreasing then a single max — every element gets popped). So O(n) is also Ω(n).

**Consumers of this derivation:** Daily Temperatures, Next Greater II, Largest Rectangle in Histogram, Sliding Window Maximum (deque variant), Sum of Subarray Minimums (if added), Trapping Rain Water (alternative two-pass approach).

## Variations

**Largest Rectangle in Histogram.** Each bar's max-rectangle has `width = next_smaller_right − previous_smaller_left − 1` and `height = bar_height`. A monotonic stack computes both bounds in *one pass*:

```python
def largest_rectangle(heights):
    stack = []                               # indices; bars increasing
    heights = heights + [0]                  # sentinel: forces final pops
    best = 0
    for i, h in enumerate(heights):
        while stack and heights[stack[-1]] > h:
            top = stack.pop()
            left = stack[-1] if stack else -1
            width = i - left - 1
            best = max(best, heights[top] * width)
        stack.append(i)
    return best
```

When we pop `top`:
- `i` is the *next-smaller-right* of `top` (that's why we're popping).
- After the pop, `stack[-1]` (or -1 if empty) is the *previous-smaller-left* (everything between was popped earlier *because* they were larger than `top`; they can't be in `top`'s rectangle).
- Width = `i − stack[-1] − 1`; height = `heights[top]`.

The sentinel `0` at the end ensures every remaining bar gets popped at termination (since `0` is smaller than all real bar heights).

**Sliding Window Maximum** uses a *monotonic deque* (both ends). See [`03_deque_tricks.md`](03_deque_tricks.md).

**Sum of Subarray Minimums** uses two monotonic stacks to compute, for each element, "how many subarrays have this element as their minimum." Sum contributions per element, total O(n). A classic non-obvious application.

## Recognition triggers

- "Next/previous greater/smaller in an array."
- "Span" / "days until X" — Daily Temperatures, Stock Span.
- "Largest rectangle / maximal area" in histograms or matrices.
- "Trapping rain water" (alternate approach).
- "Sum of subarray minimums / maximums" — count contributions per element.

The general signal: for each element you want to find a *bound* defined by the nearest larger or smaller element on one side. The monotonic stack computes all `n` bounds in one pass.

## Pitfalls

**Confusing the comparison direction.**
*Why:* "next greater" needs a decreasing stack (pop on `arr[top] < arr[i]`). "Next smaller" needs an increasing stack (pop on `arr[top] > arr[i]`). Mixing them produces correct-looking-but-wrong code. *What to do:* think about what the popped element should "see" as its answer; the comparison drops out from there.

**Storing values instead of indices.**
*Why:* most problems need the *index* of the next-greater (to compute width / span). With values only, you lose that. *What to do:* default to storing indices; access values as `arr[stack[-1]]`.

**Forgetting the sentinel in Largest Rectangle.**
*Why:* without the trailing `0`, bars not popped during the main loop don't get their rectangle computed. *What to do:* append a `0` to `heights` before iterating (or post-loop, drain the stack with `i = n` as the right boundary).

**Off-by-one in width = `i − stack[-1] − 1`.**
*Why:* `stack[-1]` after the pop is the previous smaller's index; the rectangle's left bar is one *past* it (because stack[-1] itself is *strictly smaller* and can't be part of `top`'s rectangle). Width = i − stack[-1] − 1. Trace on `[2, 1, 2]` to verify.

## Real-world

The "stock span" problem is folklore in trading: for each day's price, how many consecutive previous days had a price ≤ today's? This is "previous greater" applied to prices. Real trading systems use this exact algorithm to compute trading-day-relative metrics on price streams.

**Compiler instruction scheduling** uses a monotonic-stack-style algorithm for register allocation: as instructions arrive, a stack of "live registers" tracks dependencies; when an instruction's destination conflicts with a stale register, that register's "next use" is resolved.

**Garbage collector escape analysis** in JIT compilers uses a similar pattern to determine "when does each object stop being referenced?" — a monotonic stack of pending-resolution objects, popped as later references resolve their lifetime.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #9 — monotonic-stack/deque amortized O(n) — section "[Why fast](#why-fast--master-derivation-9-push-once-pop-once)" above.
- **Uses:** [Aggregate amortized analysis](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) (the framing technique).

**Sister notes:** [`01_stack_queue_basics.md`](01_stack_queue_basics.md), [`03_deque_tricks.md`](03_deque_tricks.md).

**Problems applying these ideas:** [`02_daily_temperatures`](../problems/02_daily_temperatures/) (Next Greater), [`03_next_greater`](../problems/03_next_greater/) (Next Greater II — circular), [`04_largest_rectangle`](../problems/04_largest_rectangle/) (the masterclass), and the deque variant in [`05_sliding_window_max`](../problems/05_sliding_window_max/).

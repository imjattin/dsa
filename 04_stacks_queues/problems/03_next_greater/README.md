# Next Greater Element II — Circular Array

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a **circular** integer array `nums` (after index `n − 1`, wraps back to index `0`), return for each element the value of the next greater element. If no such element exists in the circular traversal, return `-1`.

**Example:** `nums = [1, 2, 1]` → `[2, -1, 2]`. (For index 0, next greater is 2. For index 1, no greater exists. For index 2, wrapping around: next greater is `nums[1] = 2`.)

## Naive baseline

For each `i`, walk forward (wrapping around) up to `n − 1` steps looking for a greater value. O(n²) — same as the linear version's brute force, just with wraparound. **Rejected** in favor of the monotonic stack adapted for the circular case.

## The real idea

The trick to handle "circular": **walk the array twice in a single loop.** Specifically, iterate `i` from `0` to `2n − 1`, using `nums[i % n]` as the value, and only push to the stack when `i < n`. This simulates two passes (one to potentially resolve indices that wrap around, one to populate the stack). Resolutions still happen via the standard next-greater monotonic-stack pattern.

This is a clean reduction from circular to linear: by walking twice, every index has another `n − 1` "future" values it can pair against — exactly what the wraparound provides.

## Algorithm

```python
def next_greater_circular(nums):
    n = len(nums)
    res = [-1] * n
    stack = []                                # indices with values decreasing
    for i in range(2 * n):
        idx = i % n
        while stack and nums[stack[-1]] < nums[idx]:
            j = stack.pop()
            res[j] = nums[idx]
        if i < n:
            stack.append(idx)                 # only push first pass; second pass is for resolution
    return res
```

## Execution trace — `nums = [1, 2, 1]`

`n = 3`; loop runs `i = 0..5`.

| i | idx = i%n | nums[idx] | stack before | inner pops | res updates | push? | stack after |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 1 | [] | none | — | yes (i<3) | [0] |
| 1 | 1 | 2 | [0] | nums[0]=1 < 2 → pop 0, res[0]=2 | [2,-1,-1] | yes | [1] |
| 2 | 2 | 1 | [1] | nums[1]=2 not < 1 | — | yes | [1, 2] |
| 3 | 0 | 1 | [1, 2] | nums[2]=1 not < 1 | — | no (i ≥ 3) | [1, 2] |
| 4 | 1 | 2 | [1, 2] | nums[2]=1 < 2 → pop 2, res[2]=2; nums[1]=2 not < 2 | [2,-1,2] | no | [1] |
| 5 | 2 | 1 | [1] | nums[1]=2 not < 1 | — | no | [1] |

End. Index 1 stays in the stack — no greater value exists in the circular array. `res[1] = -1`.

Final: `[2, -1, 2]`. ✓

## Invariant

> **At the top of every outer-loop iteration:** the indices in the stack are pending resolution (their next-greater hasn't been found yet); the values at those indices are *strictly decreasing* from bottom to top of the stack.
>
> **Push-control invariant:** indices are *only pushed during `i < n`*; the second-pass `n ≤ i < 2n` is purely for *resolving* still-pending indices that wrap around.

## Why it works

**First pass (`i ∈ [0, n)`).** Same as the linear next-greater: each `i` is potentially pushed; pops resolve indices that find their next-greater non-wraparound.

**Second pass (`i ∈ [n, 2n)`).** No pushes — the stack holds only indices left over from the first pass (those that didn't find their next-greater linearly). The second pass walks them past *all* original values once more (in circular order). Any wraparound resolution happens here.

**Why "no pushes in second pass."** If we pushed in the second pass, we'd have duplicate indices in the stack — and when they pop, we'd update `res` twice, with the second (later, possibly larger) value overwriting the first (correct) one. The first pass's pushes are sufficient because *every index appears once on the stack*, available for resolution in either pass.

**Why two passes are sufficient.** Any index `j` that has a next-greater in the circular array finds it within at most `n − 1` further steps (one full circular traversal). Walking `2n` total steps means each index has access to a full circular lookahead.

**Termination.** Loop runs exactly `2n` times.

## Complexity

**Time: O(n).** Each index is pushed once (in the first pass) and popped at most once across either pass. Plus `2n` outer iterations of constant work. Total: O(n) by [master derivation #9](../../notes/02_monotonic_stack.md#why-fast--master-derivation-9-push-once-pop-once).

**Space: O(n).** Stack holds up to `n` indices; output is O(n).

## Library calls used

Same as the linear next-greater problem: `list` / `vector` / `Array` used as a stack.

## Recognition signals

- "Next greater in a *circular* array" → walk twice in a loop.
- More general: "process a circular array" → `for i in range(2 * n): idx = i % n` is the standard idiom.
- "Wrap around once for resolution" — many circular-array problems admit this two-pass-in-one-loop structure.

## Pitfalls

**Pushing in the second pass.**
*Why:* duplicates an index on the stack, leading to overwrites on `res`. *What to do:* the `if i < n: stack.append(idx)` guard is essential.

**Using `2 * n` everywhere instead of `i < n` for the push guard.**
*Why:* writing `for i in range(2 * n): if i < n: stack.append(i % n)` is correct; writing `for i in range(2 * n): stack.append(i % n)` is the bug. *What to do:* the push gate is the *only* difference between the two passes.

**Missing the wraparound on indexing.**
*Why:* `nums[i]` for `i = n` is out of bounds. *What to do:* always `nums[i % n]`.

**Iterating only once and "trying to handle the wrap with a separate loop."**
*Why:* a separate loop has more state to manage and more places for bugs. *What to do:* the unified `2n`-iteration loop is the cleanest formulation.

## Real-world

Circular arrays are common in **embedded systems** for sensor logs (a fixed-size log that overwrites the oldest entries). "For each entry, when's the next entry that exceeds threshold X?" is a next-greater query on a circular array.

In **signal processing**, periodic signals are naturally circular; "for each sample, find the next peak (greater than the current sample)" applies this pattern.

The general circular-array idiom (`2 * n` iterations with mod-`n` indexing) shows up in any problem where the "future" of an index includes wrap-around — circular gas-station problems, periodic-pattern matching, and so on.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

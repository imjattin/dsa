# Daily Temperatures

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an array `temperatures` of integers (each day's temperature), return an array `answer` where `answer[i]` is the **number of days** you have to wait after day `i` to get a *warmer* temperature. If no future day has a warmer temperature, `answer[i] = 0`.

**Example:** `temperatures = [73, 74, 75, 71, 69, 72, 76, 73]` → `[1, 1, 4, 2, 1, 1, 0, 0]`. (Day 0 → wait 1 day for 74; day 2 → wait 4 days for 76; day 6 → no warmer day, 0.)

## Naive baseline

For each `i`, scan forward until you find `j > i` with `temperatures[j] > temperatures[i]`. O(n²) in the worst case (e.g., `[100, 99, 98, …, 1]` — each day waits for nothing, and we scan to the end). For `n = 10⁵`, that's 10¹⁰ ops — infeasible. **Rejected** in favor of the monotonic-stack approach.

## The real idea

This is the classic **"next greater element"** problem. The monotonic-stack pattern from [`02_monotonic_stack.md`](../../notes/02_monotonic_stack.md) gives O(n) by ensuring each index is pushed once and popped once.

**Maintain a stack of indices waiting for a warmer day, with temperatures decreasing top-to-bottom.** When a new day with temperature `T` arrives:
- Any index `j` on the stack with `temperatures[j] < T` has just found its warmer day. Pop and record `answer[j] = i − j` (the day-distance).
- After popping all such indices, push `i`.

The "decreasing top-to-bottom" structure guarantees that once we stop popping, no further indices are decidable (they all have temperatures ≥ T, so T isn't their warmer day).

## Algorithm

```python
def daily_temperatures(temperatures):
    n = len(temperatures)
    answer = [0] * n
    stack = []                                # indices; temperatures decreasing
    for i, t in enumerate(temperatures):
        while stack and temperatures[stack[-1]] < t:
            j = stack.pop()
            answer[j] = i - j
        stack.append(i)
    return answer
```

## Execution trace — `temperatures = [73, 74, 75, 71, 69, 72, 76, 73]`

| i | t | stack before | inner pops | answer updates | stack after |
|---|---|---|---|---|---|
| 0 | 73 | [] | none | — | [0] |
| 1 | 74 | [0] | t[0]=73 < 74 → pop 0, answer[0]=1 | [1, 0, 0, 0, 0, 0, 0, 0] | [1] |
| 2 | 75 | [1] | t[1]=74 < 75 → pop 1, answer[1]=1 | [1, 1, 0, 0, 0, 0, 0, 0] | [2] |
| 3 | 71 | [2] | t[2]=75 not < 71 | — | [2, 3] |
| 4 | 69 | [2, 3] | t[3]=71 not < 69 | — | [2, 3, 4] |
| 5 | 72 | [2, 3, 4] | t[4]=69 < 72 → pop 4, answer[4]=1; t[3]=71 < 72 → pop 3, answer[3]=2 | [1,1,0,2,1,0,0,0] | [2, 5] |
| 6 | 76 | [2, 5] | t[5]=72 < 76 → pop 5, answer[5]=1; t[2]=75 < 76 → pop 2, answer[2]=4 | [1,1,4,2,1,1,0,0] | [6] |
| 7 | 73 | [6] | t[6]=76 not < 73 | — | [6, 7] |

End. Indices 6 and 7 remain in the stack — no warmer day for them; their `answer` stays 0.

Final: `[1, 1, 4, 2, 1, 1, 0, 0]`. ✓

**Counting the work.** 8 pushes, 6 pops. Total inner-while iterations across the entire outer loop: 6. Total work: 8 + 6 = 14 = O(n).

## Invariant

> **At the top of every outer-loop iteration:** the indices in the stack store days whose "wait for warmer" hasn't been decided. Their temperatures are **strictly decreasing from bottom to top** (the most-recently-pushed has the smallest temperature among the un-decided).

## Why it works

This is the canonical [next-greater-element](../../notes/02_monotonic_stack.md#mechanics-with-a-trace--next-greater-element) skeleton. The "discard on pop" is justified there: when we pop `j` because `temperatures[i] > temperatures[j]`, no earlier `i' < i` has `temperatures[i'] > temperatures[j]` (else `j` would have been popped earlier). So `i` is `j`'s *nearest* warmer day, and `answer[j] = i − j` is the correct wait.

The stack monotonicity is preserved by both the inner pops (remove anything smaller than `t`) and the push (`t` goes on top, smaller than the surviving stack values that are all ≥ t).

## Complexity

**Time: O(n).** Each index is pushed once and popped at most once across the entire run. Total work is O(n) by [master derivation #9](../../notes/02_monotonic_stack.md#why-fast--master-derivation-9-push-once-pop-once).

**Space: O(n).** Worst case — all temperatures strictly decreasing — every index stays on the stack to the end. The output is O(n).

## Library calls used

- **Python `list` as stack** — append/pop both O(1) amortized.
- **C++ `std::stack<int>`** or `std::vector<int>` — same.
- **JavaScript `Array` as stack** — `push`/`pop` O(1).

## Recognition signals

- "Number of days / steps until X happens" → next-greater (or next-smaller) problem.
- "For each element, find the nearest later one with property X" → monotonic stack.
- Output is *distances* or *indices* — store indices in the stack.

## Pitfalls

**Storing temperatures instead of indices in the stack.**
*Why:* you can't compute the distance `i − j` without `j`. *What to do:* store indices; access values as `temperatures[stack[-1]]`.

**Wrong comparison direction.**
*Why:* "next *greater*" needs `temperatures[stack[-1]] < t` (pop on smaller). "Next *smaller*" needs `>`. Mixing them produces wrong results. *What to do:* think about what the popped element is finding. Here, it's finding *its* warmer day, so we pop when `t` is warmer than the top.

**Using `<=` instead of `<`.**
*Why:* if the problem said "strictly warmer," `<` is correct (don't pop on equality). If it said "warmer or equal," `<=`. *What to do:* read the problem; here it's "warmer," so `<`.

## Real-world

The "stock span" problem in finance is structurally identical: for each day, how many consecutive past days had a price ≤ today? "Next-greater" applied to prices, walked left-to-right, gives the span.

In **scheduling**, "for each task, when does the next *higher-priority* task arrive?" uses the same algorithm — useful for real-time systems where pending-task lookahead drives priority inversion handling.

In **compiler escape analysis** (mentioned in the monotonic-stack note), "for each allocation, when does it become unreferenced?" is a next-greater-style question over scope nesting.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

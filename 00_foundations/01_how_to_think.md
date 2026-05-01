# How To Think About A Problem

> Conforms to `TEMPLATES/foundations_note.md`.

## What this file is

This file answers the question: *what's the procedure that converts "I just read a new problem" into "I have a working algorithm"?* By the end, you should have a six-step loop that you can execute consciously the first hundred times and unconsciously after that.

The framework is **UMPIRE** — Understand, Match, Plan, Implement, Review, Evaluate. The name is borrowed from popular interview-prep books; the structure isn't an arbitrary mnemonic but a *decomposition of the problem-solving search itself*. U+M name the input space; P+I do the search; R+E validate. Skipping any step is how interview attempts fail.

## First-principles intuition

Take a black-box problem solver. What does it actually do? Three phases, in order:

1. **Build a model of the problem.** What are the inputs, outputs, constraints, edge cases? (UM)
2. **Search the space of algorithms.** What pattern fits? Plan it. Implement it. (PI)
3. **Verify the model and the search.** Trace through. Stress-test. Estimate cost. (RE)

UMPIRE is just those three phases with U+M, P+I, R+E split for clarity. The structure is forced: you cannot search effectively without a model (you'll search the wrong space); you cannot validate without a candidate (nothing to check); you cannot ship without validation (you'll submit broken code).

The framework is not magic. It is the *minimum* discipline required to not waste time. Senior engineers run through it in seconds. Juniors skip steps and pay the cost in 20-minute debugging sessions.

## The formal statement: UMPIRE

```
U — Understand    (build the model)
M — Match         (recognize the pattern)
P — Plan          (commit to an algorithm)
I — Implement     (translate plan to code)
R — Review        (trace and find bugs)
E — Evaluate      (measure cost and consider better)
```

Steps go in order. Loops happen between them: if M fails, return to U and look for hidden structure; if R finds a bug, return to P (not to I).

## Derivation: each step justified

### U — Understand

Before writing anything, answer these explicitly:

1. **What's the input?** Type, size range, sorted? unique? signed? can it be empty?
2. **What's the output?** A single value, all valid configurations, modify in place?
3. **What are the constraints?** `n ≤ 10⁵` allows O(n log n); `n ≤ 20` screams backtracking. See [`04_recognition.md`](04_recognition.md).
4. **What are the edge cases?** Empty input. Single element. All same. Already sorted. Reverse sorted. Negatives. Maximum value at integer overflow.
5. **Can I solve a tiny example by hand?** If you can't trace through `n = 3`, you can't write the algorithm.

**Rule.** If you can't articulate the problem in your own words, you don't understand it. Restate it back. The interviewer will correct you, which is information.

### M — Match

Pattern recognition. Run the constraints + the first phrase through your mental list of [14 patterns](03_patterns.md):

- "All pairs / two numbers / triplets" → hash map or two pointers
- "Longest / shortest substring with property" → sliding window
- "K-th smallest / largest / most frequent" → heap or quickselect
- "All permutations / combinations / subsets" → backtracking
- "Min / max cost / count of ways" → DP
- "Shortest path / connected / topological" → graph traversal

Constraints often confirm the match: `n ≤ 20` + "all subsets" → bitmask DP, full stop. `n ≤ 10⁶` + "subarray sum" → must be linear; sliding window or prefix sums. See [`04_recognition.md`](04_recognition.md) for the full constraint-to-complexity table.

**If two patterns fit, pick the one whose proof is most directly justified by the constraints.** Don't bring greedy if you can't sketch the exchange argument; don't bring sliding window if monotonicity is unclear.

### P — Plan

Now you have a candidate approach. *Plan it before coding.* In words first, then pseudocode, then code. **Skipping straight to code is the #1 reason interview attempts get stuck.**

A good plan answers:

- What's the **invariant** I'm maintaining? (e.g., "after iteration `i`, `seen` contains all values from indices `[0, i)`")
- What's the **loop body** doing in one English sentence?
- What's the **termination condition**?
- What's the **return value** when the loop ends?

If you can answer those four questions in plain English, the code is mostly translation. If you can't, the bug is in your plan.

### I — Implement

Translate the plan, one line at a time, no improvisation. If the plan is wrong, fix the plan — don't patch the code.

Tactical rules:
- Name variables for what they *mean*, not their type. `left`, `right`, not `i`, `j` (unless idiomatic).
- Handle edge cases first: empty, single, then the loop.
- Don't optimize while writing. Get correctness, then speed.
- If a comment would explain *why* a non-obvious line exists, add it; otherwise keep code clean.

### R — Review

Trace the smallest non-trivial case by hand. With your finger. The number of bugs caught by walking through `[1, 2, 3]` mentally is staggering.

Specific checks:
- **Off-by-one.** Is the loop `< n` or `≤ n`? Is the slice `[l, r)` or `[l, r]`?
- **Empty input.** Does the loop body even run?
- **Boundary.** What does `right - left + 1` give when `right = left`?
- **Integer overflow.** In C++/Java, `mid = (left + right) / 2` overflows. Always `left + (right - left) / 2`.
- **Mutation during iteration.** Don't modify a list while iterating it (Python especially).
- **Reference semantics.** A nested list `[[0]*n]*m` shares inner lists; modifications propagate. Use `[[0]*n for _ in range(m)]`.

### E — Evaluate

After it works, ask:

- **Time and space complexity.** Justify each, don't just state. Sum work across iterations, name the technique (aggregate, halving, master theorem).
- **Is there a better solution?** Often the first solution is brute force in disguise.
- **What if the input were 10× larger?** Does the algorithm still hold?
- **What if the input were streaming?** Could it be processed without seeing everything?

This separates "got the answer" from "understood the problem."

## Worked example — the loop in action

> **Problem.** Given an array of integers (with negatives allowed) and an integer `k`, return the length of the longest contiguous subarray with sum exactly `k`.

**U.** Input: array of ints. May contain negatives. Output: length of longest contiguous subarray summing to `k`. Edge cases: empty array → 0; `k = 0` with all zeros (the entire array is the longest); all negatives.

**M.** "Longest contiguous subarray with property" → sliding window? Test: is the property monotone in window length? Sum is *not* monotone with negatives (extending right can decrease the sum). So sliding window is *out*. What's left for "subarray sum"? Prefix sums: `sum(a[l..r]) = P[r+1] − P[l] = k` ⟹ `P[l] = P[r+1] − k`. So for each `r`, ask: *was there an earliest `l` such that `P[l] = P[r+1] − k`?* That's a hash map of prefix-sum-value → earliest-index.

**P.** Maintain running sum `s = P[r+1]`. Hash map `first_seen` from prefix sum → earliest index. Initialize with `{0: -1}` (the empty prefix has sum 0 at "index −1," before index 0). For each `i ∈ [0, n)`:
- Update `s += a[i]`.
- If `s − k` is in the map, candidate length = `i − first_seen[s − k]`.
- If `s` is *not* in the map, store `s: i`. (We want the *earliest* index, so don't overwrite.)
Return the running max.

Invariant at the top of iteration `i`: `s = P[i] = a[0] + … + a[i − 1]`; `first_seen` contains the earliest index for every prefix-sum value seen so far.

**I.** Translate. (Coding details deferred — the plan is the algorithm.)

**R.** Trace `[1, -1, 5, -2, 3]`, `k = 3`. Prefix sums: `P = [0, 1, 0, 5, 3, 6]`.
- `i = 0`: `s = 1`, lookup `s - k = -2` → not in map. Insert `1: 0`.
- `i = 1`: `s = 0`, lookup `-3` → not in map. `s = 0` already in map (at -1, the seed); don't overwrite.
- `i = 2`: `s = 5`, lookup `2` → not in map. Insert `5: 2`.
- `i = 3`: `s = 3`, lookup `0` → found at -1. Candidate length = 3 − (−1) = 4. Best = 4. Insert `3: 3`.
- `i = 4`: `s = 6`, lookup `3` → found at 3. Candidate length = 4 − 3 = 1. Best stays at 4. Insert `6: 4`.
Return 4. Verify: `1 + (−1) + 5 + (−2) = 3` over indices `[0, 3]`, length 4. ✓

**E.** Time O(n) — single pass, O(1) expected hash work per iteration. Space O(n) — at most `n + 1` distinct prefix sums in the map. Streaming-friendly: yes, single pass, only the map state.

That's the loop. Internalize it. The hard problems yield to the same procedure as the easy ones; you just spend longer on M and P.

## Recognition triggers — when to use UMPIRE

UMPIRE applies to **every** new problem, but the *time spent* per step varies:

- **Easy problems**: U is 30 seconds, M is instant, P is one English sentence, I is short, R is fast, E is one line. Total: 5 minutes.
- **Medium problems**: U + M is the bottleneck (do you see the pattern?). Spend 5 minutes here, 10 on P + I, 5 on R + E.
- **Hard problems**: U is 5 minutes (lots of constraints to ingest); M may require trying multiple patterns; P often involves cases. R + E doubles in importance.

If you're stuck, the question is *which step* you're stuck on. "I don't understand the problem" → return to U. "I don't see the pattern" → M, walk through the catalog. "I see the pattern but the code is buggy" → P (your plan is wrong) or R (find the bug).

## Canonical examples and counterexamples

**Canonical: skipping P costs you 20 minutes.** A junior reads "longest substring without repeating," recognizes "sliding window" (M), and immediately starts coding (I). They don't write the invariant. They get a working solution that fails on edge cases ("repeated character outside the window"), spend 15 minutes debugging, and either fix it or run out of time. A senior writes the invariant ("window has no duplicates; `last_seen[c] >= left` means c is currently in the window") on paper first, codes it, gets it right the first time, in 7 minutes total.

**Counterexample: U is too thorough.** Spending 15 minutes on edge cases when the problem is straightforward wastes time you'll need for P + I. Calibrate the time spent on each step to the problem's apparent difficulty. Re-read constraints, but don't paranoia-test edge cases that the problem clearly doesn't admit.

**Counterexample: M is wrong, but plowing on anyway.** Picking the wrong pattern and committing to P + I costs 10 minutes before R catches it. If R reveals fundamental wrongness (not just an off-by-one), *go back to M*, not just to P.

## Cross-references

- The 14 patterns to match against: [`03_patterns.md`](03_patterns.md).
- The constraint-to-complexity reference for U and M: [`02_complexity.md`](02_complexity.md) and [`04_recognition.md`](04_recognition.md).
- Where the patterns actually live in production (which deepens U and informs E): [`05_real_world.md`](05_real_world.md).
- Voice and depth standard for any prose you write while planning: [`STYLE.md`](../STYLE.md).

## Recap

- **UMPIRE** is the six-step problem-solving loop: Understand, Match, Plan, Implement, Review, Evaluate.
- **U + M** build a model and recognize the pattern. **P + I** commit and translate. **R + E** validate.
- **Skipping any step is how attempts fail.** Skipping P costs the most time; skipping R lets bugs ship.
- **Easy problems run UMPIRE in 5 minutes; hard problems spend the time mostly on M.** Calibrate time per step to apparent difficulty.
- **When stuck, ask which step you're stuck on**, and return there. "Stuck on the code" almost always means "stuck on the plan" — fix the plan, not the code.
- **Plan in English first.** If you can't say what the invariant is in one sentence, you can't write the loop. The English sentence *is* the algorithm; the code is the translation.

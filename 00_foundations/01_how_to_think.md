# How To Think About A Problem

> Conforms to `TEMPLATES/foundations_note.md`.

## What this file is

Before you write a single line of code for a new problem, there's a sequence of questions you need to answer. Skip any one of them and you'll end up debugging the wrong thing for 20 minutes. This file is that sequence — six steps that take you from "I just read a problem" to "I have working code."

The six steps spell out **UMPIRE**: Understand, Match, Plan, Implement, Review, Evaluate. The first two build a picture of the problem. The middle two turn that picture into code. The last two check that the code is actually right and reasonably fast. Run consciously the first hundred times, automatic after that.

## First-principles intuition

Think about the last time you got stuck on a problem. Chances are one of these happened:

- You jumped to code before you actually understood what the problem was asking. (You skipped **U**.)
- You picked an approach without checking whether it fit the constraints. (You skipped **M**.)
- You started typing without a clear idea of what each line was supposed to do. (You skipped **P**.)
- You finished writing, hit run, it failed, and you had no idea why. (You skipped **R**.)

UMPIRE is just a name for not making those mistakes. There's nothing magical about it — it's the minimum discipline required to not waste time. Senior engineers run through it in seconds. Juniors skip steps and pay the cost in 20-minute debugging sessions.

## The formal statement: UMPIRE

```
U — Understand    (build the model)
M — Match         (recognize the pattern)
P — Plan          (commit to an algorithm)
I — Implement     (translate plan to code)
R — Review        (trace and find bugs)
E — Evaluate      (measure cost and consider better)
```

Steps go in order. You loop backward when something fails: if **M** doesn't turn up a pattern, go back to **U** and look for structure you missed; if **R** finds a bug, go back to **P** (not **I** — patching the code without fixing the plan is how bugs come back).

## Derivation: each step justified

### U — Understand

Before writing anything, answer these explicitly:

1. **What's the input?** Type, size range, sorted? unique? signed? can it be empty?
2. **What's the output?** A single value, all valid configurations, modify in place?
3. **What are the constraints?** `n ≤ 10⁵` lets you get away with O(n log n); `n ≤ 20` is small enough that you can try all subsets. (See [`04_recognition.md`](04_recognition.md) for the full table.)
4. **What are the edge cases?** Empty input. Single element. All elements the same. Already sorted. Reverse sorted. Negatives. A maximum value big enough to overflow a 32-bit int.
5. **Can you solve a tiny example by hand?** If you can't trace through `n = 3` with pen and paper, you can't write the algorithm.

If you can't restate the problem in your own words, you don't understand it yet. Restate it back to the interviewer. They'll correct you, and that correction is information you didn't have.

### M — Match

Pattern recognition is a skill you'll build as you go through this curriculum. For now, here are the rough questions to ask yourself:

- **Is the input sorted, or could I sort it?** → two pointers or binary search.
- **Is there a "longest" or "shortest" something with a sliding property?** → sliding window.
- **Do I need the k-th largest, or the top k of something?** → heap.
- **Does the problem have overlapping subproblems I'd recompute naively?** → dynamic programming.
- **Is the input a graph or a grid?** → BFS or DFS.
- **Am I being asked for all permutations, combinations, or subsets?** → backtracking.

By the time you finish the curriculum, these questions will be automatic. For now, run through them one by one.

The constraints often confirm the match. `n ≤ 20` plus "all subsets" almost always means trying every subset is fine — that's bitmask DP. `n ≤ 10⁶` plus "subarray sum" means whatever you do has to be linear; the only candidates are sliding window or prefix sums.

If two patterns seem to fit, pick the one whose correctness is most obvious from the constraints. Don't reach for a greedy approach if you can't explain why it's right; don't reach for sliding window if you can't see why expanding the window in one direction is safe.

For the full pattern catalog, see [`03_patterns.md`](03_patterns.md). For the constraint-to-complexity table, see [`04_recognition.md`](04_recognition.md).

### P — Plan

Now you have a candidate approach. Plan it before coding. In words first, then pseudocode, then code. Skipping straight to code is the single biggest reason interview attempts get stuck.

A good plan answers four questions:

- What's the **invariant** — the thing that's true at every iteration? (e.g., "after step `i`, `seen` contains every value at indices `[0, i)`")
- What's the **loop body** doing, in one English sentence?
- What's the **termination condition**?
- What's the **return value** when the loop ends?

If you can answer those four questions in plain English, the code is mostly translation. If you can't, the bug is in your plan, not in your typing.

### I — Implement

Translate the plan one line at a time. No improvising. If something feels wrong as you're writing, the plan is wrong — fix the plan, not the code.

A few tactical rules:

- Name variables for what they *mean*, not their type. `left` and `right` beat `i` and `j` (unless `i` is the obvious idiom).
- Handle edge cases first: empty input, single element, then the loop.
- Don't optimize while writing. Get correctness first, speed second.
- If a comment would explain *why* a line exists (not what it does), add it. Otherwise leave the code alone.

### R — Review

Trace the smallest non-trivial case by hand. With your finger on the page. The number of bugs that get caught by walking through `[1, 2, 3]` mentally is staggering.

Specific things to check:

- **Off-by-one.** Is the loop `< n` or `≤ n`? Is the slice `[l, r)` or `[l, r]`?
- **Empty input.** Does the loop body run at all? Should it?
- **Boundary.** What does `right - left + 1` give when `right = left`?
- **Integer overflow.** In C++ and Java, `mid = (left + right) / 2` overflows for large indices. Always use `left + (right - left) / 2`.
- **Mutation during iteration.** Don't modify a list while iterating it (Python is especially unforgiving).
- **Reference semantics.** In Python, `[[0]*n]*m` creates `m` references to the *same* inner list — modifying one row mutates them all. Use `[[0]*n for _ in range(m)]` instead.

### E — Evaluate

Once it works, ask:

- **What's the time and space complexity, and why?** Don't just state O(n) — say *why*. (e.g., "O(n) because each element is pushed and popped at most once" or "O(n log n) because every comparison-based sort needs at least that many comparisons.")
- **Is there a better solution?** Often the first solution is brute force in disguise.
- **What if the input were 10× larger?** Does the same algorithm still work, or does the constant factor break it?
- **What if the input arrived as a stream — one element at a time, never seen again?** Could you still solve it?

This is what separates "got the answer" from "understood the problem."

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

**E.** Time O(n) — single pass through the array, each step does a constant number of hash-map operations. Space O(n) — at most `n + 1` distinct prefix sums end up in the map. Streaming-friendly: yes, you only need the running sum and the map.

That's the loop. Internalize it. Hard problems yield to the same procedure as easy ones — you just spend longer on **M** and **P**.

## Recognition triggers — when to use UMPIRE

UMPIRE applies to **every** new problem, but how much time you spend on each step depends on the difficulty:

- **Easy problems.** **U** is 30 seconds, **M** is instant, **P** is one English sentence, **I** is short, **R** is fast, **E** is one line. Total: about 5 minutes.
- **Medium problems.** **U** + **M** is the bottleneck — do you see the pattern? Spend 5 minutes there, 10 on **P** + **I**, 5 on **R** + **E**.
- **Hard problems.** **U** takes 5 minutes (lots of constraints to load); **M** may need you to try multiple patterns; **P** often involves multiple cases. **R** + **E** become more important because there's more surface area for bugs.

If you're stuck, the question to ask is *which step* you're stuck on. "I don't understand the problem" → back to **U**. "I don't see the pattern" → **M**, walk through the questions one by one. "I see the pattern but the code is buggy" → either **P** (your plan is wrong) or **R** (find the bug).

## Canonical examples and counterexamples

**Skipping P costs you 20 minutes.** A junior reads "longest substring without repeating," recognizes "sliding window" (**M**), and immediately starts coding (**I**). They never write the invariant. They get something that works on the example but fails on a tricky case ("the repeated character is outside the current window"), spend 15 minutes debugging, and either fix it or run out of time. A senior writes the invariant first ("the window has no duplicates; a character `c` is currently in the window if and only if `last_seen[c] >= left`"), codes it, gets it right the first time, and finishes in 7 minutes total.

**Spending too long on U.** Spending 15 minutes pondering edge cases on a straightforward problem wastes time you'll need for **P** + **I**. Calibrate the time you spend on each step to how hard the problem actually looks. Re-read the constraints, but don't paranoia-test cases the problem rules out by its own constraints.

**M is wrong, but you plow on anyway.** Picking the wrong pattern and committing to **P** + **I** costs you 10 minutes before **R** catches it. If **R** reveals something fundamentally wrong — not just an off-by-one — go back to **M**, not just to **P**.

## Recap

- **UMPIRE** is the six-step problem-solving loop: Understand, Match, Plan, Implement, Review, Evaluate.
- **U + M** build a model and recognize the pattern. **P + I** commit and translate. **R + E** validate.
- Skipping any step is how attempts fail. Skipping **P** costs the most time; skipping **R** lets bugs ship.
- Easy problems run UMPIRE in 5 minutes; hard problems spend most of that time on **M**. Calibrate to apparent difficulty.
- When stuck, ask which step you're stuck on, and return there. "Stuck on the code" almost always means "stuck on the plan" — fix the plan, not the code.
- Plan in English first. If you can't say what the invariant is in one sentence, you can't write the loop. The English sentence *is* the algorithm; the code is the translation.

## Cross-references

- The pattern catalog you'll match against: [`03_patterns.md`](03_patterns.md).
- The constraint-to-complexity reference for **U** and **M**: [`02_complexity.md`](02_complexity.md) and [`04_recognition.md`](04_recognition.md).
- Where these patterns actually live in production (which deepens **U** and informs **E**): [`05_real_world.md`](05_real_world.md).
- Voice and depth standard for any prose you write while planning: [`STYLE.md`](../STYLE.md).

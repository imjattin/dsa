# 8 Classic DP Patterns

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Most DP problems are variants of one of eight canonical patterns. The first job on a new DP problem is recognizing which pattern fits; the second is applying the [framework](02_framework.md) to it. This file is the catalog: the eight shapes, the situation each one solves, the state and transitions each uses, and a canonical example.

The eight patterns: linear DP, 0/1 knapsack, unbounded knapsack, longest common subsequence, longest increasing subsequence, edit distance, partition / subset sum, and DP on trees. Plus two power tools: bitmask DP and interval DP.

## First-principles construction — the eight patterns

### 1. Linear DP

> You're walking along a 1D sequence and the answer at position `i` only depends on a handful of immediately prior positions. That's **linear DP**.

**State:** single index `i`. **Transition:** looks at `f(i − 1)`, `f(i − 2)`, etc. — a constant number of immediately-prior states.

```
f(i) = some combination of f(i-1), f(i-2)
```

Examples:

- **Climbing stairs:** "How many distinct ways to climb to step n if you can take 1 or 2 steps at a time?" `f(i) = f(i − 1) + f(i − 2)` — the last step was either 1 (so you came from `i-1`) or 2 (so you came from `i-2`).
- **House robber:** "Pick non-adjacent houses to maximize total loot." `f(i) = max(f(i − 1), f(i − 2) + nums[i])` — either skip house `i` and take the best up to `i-1`, or rob house `i` and take the best up to `i-2`.
- **Maximum subarray (Kadane's):** "Find the contiguous subarray with the largest sum." `f(i) = max(nums[i], f(i − 1) + nums[i])` — either start fresh at `i` or extend the best subarray ending at `i-1`.

Time: O(n) — n states, O(1) work each. Space: O(n) reducible to O(1) — only the last 1–2 values are read.

### 2. 0/1 Knapsack

> You have a list of items, each with a weight and a value, and a capacity limit. Each item can be taken at most once. You want to maximize value subject to weight. That's **0/1 knapsack**.

**State:** `f(i, c) = max value using items 0..i with capacity c`. **Transition:** for each item, either include it or skip it.

```
f(i, c) = max(f(i - 1, c),                       # exclude
              f(i - 1, c - w[i]) + v[i])          # include if c ≥ w[i]
```

Both branches recurse to `i - 1` because each item is one-shot — once you've decided about item `i`, you move on.

Time: O(n × C) — n × C states, O(1) work each. Space: O(n × C), reducible to O(C) via [rolling array](04_space_optimization.md).

Variants: subset sum (decision version), partition equal subset sum.

### 3. Unbounded Knapsack

> Same setup as 0/1 knapsack, but each item can be picked any number of times. That's **unbounded knapsack**.

**State:** same as 0/1. **Transition:** the difference is in the "include" branch.

```
f(i, c) = max(f(i - 1, c),                       # exclude
              f(i,     c - w[i]) + v[i])          # include — note `f(i, ...)` not `f(i-1, ...)`!
```

Recursing back to `f(i, c - w[i])` (instead of `f(i - 1, c - w[i])`) means item `i` is still on the table, so it can be picked again.

**Coin change (number of ways)** is unbounded knapsack with all weights equal to coin denominations and all values equal to 1.

**Coin change (min coins):** "What's the fewest coins summing to amount?" `f(amount) = min over coins of 1 + f(amount - coin)`.

Time and space identical to 0/1 knapsack.

### 4. Longest Common Subsequence (LCS)

> You have two sequences and you want the longest sequence that appears in both, preserving order but not necessarily contiguity. That's **LCS**.

**State:** `f(i, j) = LCS of A[0..i] and B[0..j]`. **Transition:** based on whether the last characters match.

```
f(i, j) = f(i - 1, j - 1) + 1                    if A[i] == B[j]
        = max(f(i - 1, j), f(i, j - 1))          else
```

If the last characters match, both can join the LCS — so the answer is the LCS of the smaller pair plus 1. Otherwise at least one of them isn't in the LCS, so drop one and take the better of the two reduced subproblems.

Time: O(n × m). Space: O(n × m), reducible to O(min(n, m)).

Variants: longest common substring (contiguous — different recurrence), shortest common supersequence.

### 5. Longest Increasing Subsequence (LIS)

> You want the longest subsequence (not necessarily contiguous) of a list that's strictly increasing. That's **LIS**.

**State:** `f(i) = length of LIS ending at index i`. **Transition:** look at every earlier index whose value is smaller and extend it.

```
f(i) = 1 + max(f(j) for j < i if a[j] < a[i])
LIS = max(f(i))
```

The answer to the original problem is the max over all `f(i)`, since the LIS could end at any index.

Time: O(n²) — each `f(i)` scans all earlier `j`. Space: O(n).

**Faster version: patience sort** — O(n log n) using binary search. Maintain a list `piles` of "the smallest possible tail of an increasing subsequence of each length." For each element, binary-search-and-replace into `piles`. The length of `piles` at the end is the LIS length.

### 6. Edit Distance (Levenshtein)

> What's the minimum number of single-character edits (insertions, deletions, substitutions) to turn string A into string B? That's **edit distance**.

**State:** `f(i, j) = min edits to transform A[0..i] to B[0..j]`. **Transition:** consider the last operation (replace, insert, delete).

```
f(i, j) = f(i - 1, j - 1)                        if A[i] == B[j]
        = 1 + min(f(i - 1, j - 1),               # replace
                  f(i - 1, j),                    # delete from A
                  f(i, j - 1))                    # insert into A (= delete from B)
```

If the last characters already match, you do nothing for them and recurse on the shorter pair. Otherwise pay 1 edit for whichever of the three operations leaves you with the cheapest reduced subproblem.

Base: `f(0, j) = j` (insert j chars to build B from empty), `f(i, 0) = i` (delete i chars to reduce A to empty).

Time: O(n × m). Space: O(n × m), reducible to O(min(n, m)).

### 7. Partition / Subset Sum

> Given a list of integers and a target, can you pick some subset that sums exactly to the target? That's **subset sum**.

**State:** `f(i, target) = can we form target using some subset of items 0..i?` **Transition:** include or exclude item i.

```
f(i, target) = f(i - 1, target) or f(i - 1, target - a[i])
```

This is a boolean DP — each cell is true or false. O(n × target) time and space.

Used for "can we partition the array into two equal-sum subsets?" (target = sum / 2). It's the 0/1-knapsack shape with values equal to weights and a feasibility question instead of an optimization one.

### 8. DP on Trees

> You have a recursive structure (a tree) where each node's answer depends on its children's answers, and the answer at each node may need extra state (like "is this node included?"). That's **DP on trees**.

**State:** parameterized by node and possibly an extra flag. **Transition:** recurse into children, combine.

Example: "House robber on a tree" — each node is either robbed (so its children must not be) or not.

```python
def rob_tree(node):
    if not node: return (0, 0)                   # (rob, no_rob)
    left = rob_tree(node.left)
    right = rob_tree(node.right)
    rob = node.val + left[1] + right[1]          # rob this; children must not be
    no_rob = max(left) + max(right)              # children's max either way
    return (rob, no_rob)
```

Tree-shaped DPs use the [tuple-return recursion pattern](../../05_trees/notes/04_recursion_patterns.md) from module 05.

### Power tool — Bitmask DP { #power-tool--bitmask-dp }

> Sometimes the state is "which subset of K small things have I used so far?" If K ≤ 20 or so, you can pack that subset into a single integer (one bit per element) and use it as a state index. That's **bitmask DP**.

**Why it works:** with K ≤ 20, there are only 2^K ≤ ~10⁶ subsets, which fits comfortably in an array.

```
f(mask) = optimal answer when "mask" (subset) has been processed.
state space: 2^K
```

Transitions add or remove a bit. Used for traveling-salesman (small N), assignment problems, set-cover.

**Concrete framing — TSP:** "Given N cities and pairwise distances, find the shortest tour that visits every city exactly once and returns to the start." For N ≤ 20, encode the visited set as a bitmask; state is `(mask, current_city)`; transition extends the tour by one city.

```python
# TSP — minimum tour through all cities
def tsp(n, dist):
    INF = float('inf')
    f = [[INF] * n for _ in range(1 << n)]
    f[1][0] = 0                                  # start at city 0, only visited set = {0}
    for mask in range(1 << n):
        for u in range(n):
            if not (mask >> u) & 1: continue     # u must be in mask
            for v in range(n):
                if (mask >> v) & 1: continue     # v not in mask
                f[mask | (1 << v)][v] = min(f[mask | (1 << v)][v], f[mask][u] + dist[u][v])
    return min(f[(1 << n) - 1][u] + dist[u][0] for u in range(n))
```

Time: O(2^n × n²) — 2^n masks, n × n transitions per mask. Useful for `n ≤ 20`.

### Power tool — Interval DP

> The problem is about a 1D range (an array, a string), and the optimal answer for a range depends on splitting the range into two pieces and combining the answers for the pieces. That's **interval DP**.

**State:** `f(i, j) = optimal answer for subarray / substring [i, j]`. **Transition:** pick a split point `k` and combine `f(i, k)` and `f(k+1, j)`.

```
f(i, j) = optimal over splits k of (f(i, k) + f(k+1, j) + cost(i, j, k))
```

**Concrete framings:**

- **Matrix-chain multiplication:** "You have matrices A₁, A₂, ..., Aₙ with given dimensions. The cost of multiplying a `p × q` matrix by a `q × r` matrix is `p × q × r`. Multiplication is associative — the result is the same no matter how you parenthesize — but the cost changes. Find the parenthesization with minimum total cost." `f(i, j)` = min cost to multiply `Aᵢ ... Aⱼ`; the recurrence picks where to split.
- **Optimal BST:** given keys and access frequencies, build a BST that minimizes expected lookup cost. `f(i, j)` is the optimal cost for the range of keys `[i..j]`; the split is which key sits at the root.
- **Palindrome partitioning (min cuts):** split a string into the fewest pieces so each piece is a palindrome.

Time: O(n³) typically — n² states (one per `(i, j)`), O(n) transitions (one per split point) per state.

## The invariant

Each pattern's invariant is the structural claim its recurrence makes — captured per pattern in the recurrence above.

## Recognition triggers — pattern by problem signal

| Problem signal | Pattern | Canonical example |
|---|---|---|
| "Number of ways to climb / arrange / decode" | Linear DP | Climbing stairs |
| "Max loot / cost / score with non-adjacency / one-skip constraint" | Linear DP | House robber |
| "Subarray with max / min sum" (positive contributions allowed) | Linear DP (Kadane's) | Max subarray |
| "Subset of items, capacity constraint, max value" | 0/1 knapsack | Subset sum |
| "Coin change (number of ways / min coins)" | Unbounded knapsack | Coin change |
| "Longest common substring / subsequence between two strings" | LCS | git diff |
| "Longest increasing subsequence" | LIS or patience sort | Stock-trading runs |
| "Min edits / operations to transform A to B" | Edit distance | Word morphing |
| "Can we partition / split into halves" | Partition / subset sum | Equal subset partition |
| "Tree-shaped recursion with chosen / unchosen states" | DP on trees | House robber on tree |
| "Subset of K ≤ 20 elements" | Bitmask DP | TSP |
| "Optimal split of an interval" | Interval DP | Matrix-chain mult |

## Pitfalls

**Confusing 0/1 with unbounded knapsack.**
*Why:* the recurrence's `f(i, c - w[i])` vs `f(i - 1, c - w[i])` is the *only* difference. *What to do:* if items are reusable, recurse to `f(i, ...)`; if one-time, recurse to `f(i - 1, ...)`.

**Using O(n²) LIS when O(n log n) is needed.**
*Why:* for n = 10⁵, O(n²) is 10¹⁰ — TLE. *What to do:* learn the patience-sort variant.

**Forgetting that the LCS transition has the equality short-circuit.**
*Why:* the equality case `f(i, j) = f(i - 1, j - 1) + 1` must be checked first. Without it, the recurrence reduces to "always take max" and you end up computing string length, not LCS. *What to do:* always check equality first.

**Trying interval DP on a problem that's actually a different shape.**
*Why:* "max subarray sum" looks like interval DP but is actually linear (Kadane's). Interval DP is for problems where the *split point* is meaningful. *What to do:* if the recurrence is `f(i) = ... f(i-1) ...`, it's linear DP, not interval.

## Real-world

Each pattern shows up in production:
- **Linear** DPs in algo-trading (running max / min / momentum signals).
- **Knapsack variants** in budget allocation, ad-bidding constraints.
- **LCS / edit distance** in version control, spell-checkers, DNA alignment.
- **LIS** in sequence-of-events analysis.
- **Bitmask DP** in compiler instruction scheduling, query-plan optimization.

## Cross-references

**Master derivations consumed:** [DP correctness](01_what_is_dp.md#why-memoization-works-optimal-substructure-independence).

**Sister notes:** [`01_what_is_dp.md`](01_what_is_dp.md), [`02_framework.md`](02_framework.md), [`04_space_optimization.md`](04_space_optimization.md).

**Problems applying these patterns:** [`01_climbing_stairs`](../problems/01_climbing_stairs/), [`02_house_robber`](../problems/02_house_robber/), [`03_coin_change`](../problems/03_coin_change/), [`04_lis`](../problems/04_lis/), [`05_edit_distance`](../problems/05_edit_distance/), [`06_word_break`](../problems/06_word_break/), [`07_max_subarray`](../problems/07_max_subarray/).

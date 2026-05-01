# Backtracking — Search With Pruning

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

**Backtracking** is exhaustive search structured as recursion: at each step, *try a choice*, recurse to extend the partial solution, then *undo the choice* on return. It's the canonical algorithm for "enumerate all valid configurations" — permutations, combinations, subsets, sudoku, N-Queens, word search.

Without pruning, backtracking is exponential or factorial. *With* pruning (rejecting partial solutions that provably can't lead to a valid full solution), it can solve problems with n = 30 or more in milliseconds — the difference between "feasible" and "TLE."

## First-principles construction

The skeleton:

```
def backtrack(state):
    if is_solution(state):
        record(state)
        return
    for choice in choices(state):
        if is_valid(state, choice):           # PRUNE invalid choices
            apply(state, choice)
            backtrack(state)
            undo(state, choice)               # the "back" in backtracking
```

Four things to define for any backtracking problem:

1. **State.** What constitutes a "partial solution"?
2. **Choices at each state.** What can we try next?
3. **Validity predicate.** Which choices are *immediately* invalid (so we prune)?
4. **Solution predicate.** When is the state a complete solution?

The "apply / undo" pattern is the **back** in backtracking. After apply + recurse, undo restores the state for the next iteration's choices. State must be the same on entry and exit of any backtrack call (modulo recordings).

If state is immutable (e.g., passed as a fresh list), you skip the undo — but allocations are then per-call, which is more expensive.

## The invariant

> **At every recursive call's entry: `state` is a valid partial solution. After the call returns: `state` is identical to entry, and every valid extension of `state` has been recorded (or pruned).**

The "entry equals exit" property is what lets the recursion enumerate exhaustively without polluting other branches.

## Mechanics with a trace — Subsets of `[1, 2, 3]`

Goal: enumerate all 2³ = 8 subsets.

```python
def subsets(nums):
    res = []
    cur = []
    def backtrack(start):
        res.append(cur[:])                    # every state IS a valid subset
        for i in range(start, len(nums)):
            cur.append(nums[i])
            backtrack(i + 1)
            cur.pop()                         # undo
    backtrack(0)
    return res
```

Recursion tree:

```
backtrack(0): record [], try 1, 2, 3
├── cur=[1], backtrack(1): record [1], try 2, 3
│   ├── cur=[1,2], backtrack(2): record [1,2], try 3
│   │   └── cur=[1,2,3], backtrack(3): record [1,2,3]
│   └── cur=[1,3], backtrack(3): record [1,3]
├── cur=[2], backtrack(2): record [2], try 3
│   └── cur=[2,3], backtrack(3): record [2,3]
└── cur=[3], backtrack(3): record [3]
```

Output: `[[], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3]]`. 8 subsets.

The "start index" prunes: at each level, only consider items *after* the last picked. Avoids generating `[2, 1]` and `[1, 2]` as distinct subsets.

## Why correct (recursion is exhaustive)

**Establishment.** Initial state is empty.

**Preservation.** At each recursive call: record the current state (it's a valid partial); for each valid choice, apply / recurse / undo. After the loop, every extension has been recorded; the state is restored.

**Termination.** Each recursion strictly extends the partial; bounded by n.

**Why `start = i + 1` avoids duplicates in subsets.** A subset is a *set*; the start-index combined with always-extending-right generates each subset in canonical order (sorted by index).

For *permutations* (where `[1, 2]` and `[2, 1]` are distinct), use a `used` array instead. See [`04_permutations`](../problems/04_permutations/).

## Why fast — only with pruning

Without pruning, exponential or factorial:
- Subsets: O(2^n × n) (n is the cost of copying the partial).
- Permutations: O(n × n!).
- N-Queens: O(n^n) without; O(n!) with row-conflict; further reduced with column + diagonal.

**Pruning is the entire game.** "n = 12 dies" vs "n = 20 in milliseconds" — the difference is good pruning.

### Pruning toolkit

1. **Constraint check (immediate validity).** Reject choices that immediately violate constraints. N-Queens: row, column, both diagonals. Sudoku: row, column, 3×3 box.
2. **Bound check (best-possible-from-here).** If best achievable extension is worse than current best, prune (branch-and-bound).
3. **Symmetry breaking.** If two states are equivalent under symmetry, only explore one. N-Queens with rotational symmetry halves the search.
4. **Memoization.** If different recursion paths produce equivalent states, cache. The line between backtracking and DP is precisely whether memoization works.

## Variations

- **Permutations:** no `start`; use a `used` boolean array; each level picks any unused item.
- **Combinations of size k:** use `start`; record only when partial size is k.
- **Word search on a 2D board:** state is the path; choices are 4-directional neighbors; validity = "letter matches and not yet used."
- **N-Queens:** one queen per row; track column-positions and diagonals.
- **Bitmask DP (compressed backtracking):** when k ≤ 20, memoize by the bitmask of "items used so far." Exponential becomes polynomial in 2^k.

## Recognition triggers

- "All permutations / combinations / subsets / valid configurations" → backtracking.
- "Find any path / solution to a constraint problem" → backtracking with early return.
- "Sudoku, N-Queens, word search, knight's tour, partition" → backtracking with problem-specific pruning.
- "Count the number of valid configurations" → backtracking with counter (often refactorable to DP).

## Pitfalls

**Forgetting to undo.**
*Why:* the next iteration's `apply` operates on dirty state. *What to do:* always pair `apply` and `undo`.

**Not pruning enough.**
*Why:* exponential blowup. *What to do:* check more constraints at each step.

**Recording a *reference* to the partial.**
*Why:* `res.append(cur)` appends the live list; subsequent mutations corrupt the record. *What to do:* `res.append(cur[:])` (Python copy) or `res.push([...cur])` (JS copy).

**Wrong index strategy for the problem type.**
*Why:* `start` for subsets/combinations; `used` for permutations. Mixing them generates duplicates or misses valid orderings. *What to do:* match the strategy to whether order matters.

**Pruning too aggressively.**
*Why:* over-eager validity predicate excludes branches containing valid solutions. *What to do:* check *immediate* invalidity only, not "could-eventually-fail."

## Real-world

**Constraint satisfaction solvers** (sudoku, scheduling, planning) are backtracking + domain-specific pruning. Industrial solvers (CP-SAT, Gecode) add arc consistency and constraint propagation.

**Compiler register allocation** when the interference graph isn't tree-decomposable falls back to backtracking (graph k-coloring is NP-hard).

**Game-playing AIs** (chess, Go) use backtracking with alpha-beta pruning + iterative deepening + transposition tables (memoization).

**Theorem provers** (Coq, Lean, SMT solvers) use backtracking over proof trees, pruning by type-checking and unification.

The "try / undo" pattern is universal for combinatorial search. Internalize once; the variations follow.

## Cross-references

**Sister note:** [`01_greedy.md`](01_greedy.md) — opposite paradigm. Greedy commits; backtracking commits-and-undoes.

**Master derivations consumed:** [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — exhaustive-enumeration correctness.

**Problems applying these ideas:** [`03_subsets`](../problems/03_subsets/), [`04_permutations`](../problems/04_permutations/), [`05_word_search`](../problems/05_word_search/), [`06_n_queens`](../problems/06_n_queens/).

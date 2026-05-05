# Backtracking — Search With Pruning

> Conforms to `TEMPLATES/module_note.md`.

## What backtracking is

Backtracking is systematic trial and error. You build a solution one choice at a time, and whenever you reach a dead end — a partial solution that can't possibly extend to a valid complete solution — you back up and try a different choice. It's brute force made smarter by knowing when to quit early.

The "knowing when to quit early" part is called pruning, and it's the difference between feasible and TLE. Without pruning, backtracking is exponential or factorial — n = 12 will hang for seconds. With good pruning, the same algorithm solves n = 20 in milliseconds. The skeleton is identical; the pruning is what changes.

## The choose-recurse-unchoose pattern

Every backtracking algorithm has the same shape:

```
def backtrack(state):
    if is_solution(state):
        record(state)
        return
    for choice in choices(state):
        if is_valid(state, choice):       # PRUNE invalid choices
            apply(state, choice)          # CHOOSE
            backtrack(state)              # RECURSE
            undo(state, choice)           # UNCHOOSE
```

Four things to define for any backtracking problem:

1. **State.** What does a partial solution look like? (A list of picked items, a board configuration, a path through a grid.)
2. **Choices.** Given the state, what can you try next?
3. **Validity predicate.** Which choices are *immediately* invalid? (These are the prunes.)
4. **Solution predicate.** When is the state a complete solution worth recording?

The undo step is what puts the "back" in backtracking. After you apply a choice and recurse, the recursion may have mutated the state during its exploration — but every well-behaved recursive call restores the state on return. So your loop sees the same state on every iteration, and every choice gets a fresh try.

If your state is immutable — for example, you pass a fresh list to each recursive call instead of mutating in place — you can skip the undo. The cost is allocating a new state per call, which is more expensive in tight loops.

### Concrete walk-through — generating all subsets

Goal: enumerate every subset of `[1, 2, 3]`. There are 2³ = 8 of them.

```python
def subsets(nums):
    res = []
    cur = []
    def backtrack(start):
        res.append(cur[:])              # every state IS a valid subset
        for i in range(start, len(nums)):
            cur.append(nums[i])         # CHOOSE
            backtrack(i + 1)            # RECURSE
            cur.pop()                   # UNCHOOSE
    backtrack(0)
    return res
```

The `start` parameter is what keeps you from generating duplicates. At each level, you only consider items *after* the last one you picked, so `[1, 2]` and `[2, 1]` aren't both produced — only `[1, 2]`.

## Recursion tree — `[1, 2, 3]`

The call tree, drawn out:

```
backtrack(0): record [], try 1, 2, 3
├── cur=[1], backtrack(1): record [1], try 2, 3
│   ├── cur=[1,2], backtrack(2): record [1,2], try 3
│   │   └── cur=[1,2,3], backtrack(3): record [1,2,3]  (no more to try)
│   └── cur=[1,3], backtrack(3): record [1,3]
├── cur=[2], backtrack(2): record [2], try 3
│   └── cur=[2,3], backtrack(3): record [2,3]
└── cur=[3], backtrack(3): record [3]
```

Output (in the order they're recorded):

```
[], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3]
```

8 subsets — every subset of `[1, 2, 3]` exactly once. The tree has 8 leaves' worth of "record" events, and the recursion's depth is bounded by `n = 3`.

## Why it's correct

You can read correctness off the tree directly:

- **Initial state.** Empty partial — trivially valid.
- **Each call records the current state**, then tries every legal extension. After the loop, every reachable extension has been recorded, and the state is restored to what it was on entry.
- **Termination.** Each recursive call strictly extends the partial; depth is bounded by the input size.

The "entry state equals exit state" property is what lets the recursion enumerate exhaustively without contaminating sibling branches in the tree. If you skip the undo, you break this property and the next iteration's choice operates on dirty state.

For *permutations* (where `[1, 2]` and `[2, 1]` are both valid distinct outputs), drop the `start` parameter and use a `used` boolean array instead — at each level, pick any item not yet used. See [`04_permutations`](../problems/04_permutations/).

## Speed — only with pruning

Without pruning, brute-force backtracking is the size of the recursion tree:

- **Subsets.** 2ⁿ leaves, each costing O(n) to copy → O(2ⁿ · n).
- **Permutations.** n! leaves, each costing O(n) to copy → O(n · n!).
- **N-Queens, no pruning.** nⁿ — try every column for every row, ignore conflicts → at n = 8 that's 16,777,216, at n = 12 it's 8.9 billion, dead.

Pruning is the entire game. Here's the contrast for N-Queens, which places `n` queens on an `n×n` board so no two attack:

| approach                                    | n = 8       | n = 12         |
|---------------------------------------------|-------------|----------------|
| no pruning, all nⁿ placements               | ~17 million | ~8.9 billion (TLE) |
| one queen per row (n! placements)           | 40,320      | ~479 million (slow) |
| + column conflict check                     | seconds     | minutes        |
| + diagonal conflict check (full pruning)    | < 1 ms      | < 100 ms       |

The algorithm is the same backtracking skeleton in every row. Each pruning rule cuts entire subtrees out of the search before you ever explore them.

### Pruning toolkit

1. **Constraint check (immediate validity).** Reject choices that immediately violate a constraint. N-Queens: row, column, both diagonals. Sudoku: row, column, 3×3 box. The cheapest and most effective prune.
2. **Bound check (best-possible-from-here).** If the best achievable extension is worse than the best solution you've already found, prune. This is branch-and-bound; useful for optimization problems.
3. **Symmetry breaking.** If two states are equivalent under some symmetry, only explore one. N-Queens with reflection symmetry roughly halves the search.
4. **Memoization.** If different paths through the recursion produce equivalent states, cache the result. The line between backtracking and DP is precisely whether memoization works on the state.

## Variations

- **Permutations.** Drop `start`; use a `used` boolean array; each level picks any unused item.
- **Combinations of size k.** Use `start`; record only when the partial has exactly `k` items.
- **Word search on a 2D board.** State is the path so far; choices are 4-directional neighbors; validity = "letter matches and not yet used in this path."
- **N-Queens.** One queen per row; track column-positions and both diagonal sets in O(1) hash sets.
- **Bitmask DP (compressed backtracking).** When the universe of items has size ≤ 20, encode "items used so far" as an integer bitmask and memoize on it. Backtracking with memoization on a bitmask state turns 2^k · k! work into 2^k · k.

## Recognition triggers

- "All permutations / combinations / subsets / valid configurations" → backtracking.
- "Find any path / any solution to a constraint problem" → backtracking with early return after the first solution.
- "Sudoku, N-Queens, word search, knight's tour, partition into k subsets" → backtracking with problem-specific pruning.
- "Count the number of valid configurations" → backtracking with a counter (often refactorable to DP later).

## Pitfalls

**Forgetting to undo.**
*Why:* the next iteration's `apply` operates on dirty state, generating wrong outputs or infinite loops. *What to do:* always pair `apply` and `undo` in the same scope; treat them as twins.

**Not pruning enough.**
*Why:* exponential or factorial blowup. *What to do:* check more constraints up front. Every prune is a subtree you don't explore.

**Recording a *reference* to the partial instead of a copy.**
*Why:* `res.append(cur)` appends the live list; subsequent mutations of `cur` corrupt the record. You'll see all entries collapse to the same final state. *What to do:* `res.append(cur[:])` in Python, `res.push([...cur])` in JS, `res.push_back(cur)` in C++ (this last one already copies).

**Wrong index strategy for the problem type.**
*Why:* `start` for subsets and combinations; `used` for permutations. Mixing them produces duplicates or skips valid orderings. *What to do:* match the strategy to whether order matters in the output.

**Pruning too aggressively.**
*Why:* an over-eager validity predicate excludes branches that contained valid solutions. *What to do:* prune on *immediate* invalidity only, not "could-eventually-fail" hunches. If you're unsure whether a prune is sound, leave it out.

## Real-world

**Constraint satisfaction solvers** (sudoku, scheduling, planning) are backtracking plus domain-specific pruning. Industrial solvers like CP-SAT and Gecode add arc consistency and constraint propagation on top of the same skeleton.

**Compiler register allocation** falls back to backtracking when the interference graph isn't tree-decomposable. Graph k-coloring is NP-hard; the practical solver is backtracking with smart variable ordering.

**Game-playing AIs** (chess, Go) use backtracking with alpha-beta pruning, iterative deepening, and transposition tables (which is just memoization across recursive calls).

**Theorem provers** (Coq, Lean, SMT solvers) backtrack over proof trees, pruning by type-checking and unification failures.

The choose-recurse-unchoose pattern is universal for combinatorial search. Internalize it once on subsets; the variations follow with small tweaks to state, choices, and validity.

## Cross-references

**Sister note:** [`01_greedy.md`](01_greedy.md) — the opposite paradigm. Greedy commits and never undoes; backtracking commits, recurses, and undoes when the branch dies.

**Master derivations consumed:** [Structural induction](../../STYLE.md#glossary-of-recurring-proof-techniques) — the correctness argument for exhaustive enumeration.

**Problems applying these ideas:** [`03_subsets`](../problems/03_subsets/), [`04_permutations`](../problems/04_permutations/), [`05_word_search`](../problems/05_word_search/), [`06_n_queens`](../problems/06_n_queens/).

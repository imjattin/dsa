# N-Queens

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Place `n` queens on an `n × n` chessboard such that no two queens attack each other (no two share a row, column, or diagonal). Return all distinct solutions, each as a list of strings representing the board (`'Q'` for queen, `'.'` for empty).

**Example:** `n = 4` → `[[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]]` (2 solutions).

## Naive baseline

Try all `n^n` configurations of "queen position per row" and check validity. Infeasible for `n ≥ 6`. Even reduced to `n!` (one queen per row, picking column from `[0, n)` without repetition), this is too slow without pruning. **Rejected.**

## The real idea

**Backtracking with constraint pruning.** Place queens row by row. For each row, try each column; check whether placing a queen there conflicts with already-placed queens (same column or same diagonal). If valid, recurse to the next row; else skip.

The key: **maintain three sets — `cols`, `diag_pos` (`r + c` constant), `diag_neg` (`r − c` constant)** — for O(1) conflict checks.

This is the [pruning-toolkit example](../../notes/02_backtracking.md#pruning-toolkit) — N-Queens is the canonical demonstration of "good pruning makes the difference between feasible and TLE."

## Algorithm

```python
def solve_n_queens(n):
    res = []
    cols = set()
    diag_pos = set()                                 # r + c (anti-diagonal)
    diag_neg = set()                                 # r - c (main diagonal)
    queens = []                                       # column position per row

    def backtrack(r):
        if r == n:
            board = ['.' * c + 'Q' + '.' * (n - c - 1) for c in queens]
            res.append(board)
            return
        for c in range(n):
            if c in cols or (r + c) in diag_pos or (r - c) in diag_neg:
                continue
            queens.append(c)
            cols.add(c); diag_pos.add(r + c); diag_neg.add(r - c)
            backtrack(r + 1)
            queens.pop()
            cols.remove(c); diag_pos.remove(r + c); diag_neg.remove(r - c)

    backtrack(0)
    return res
```

## Execution trace — `n = 4`

Place queens row by row.

```
row=0: try col 0. queens=[0], cols={0}, diag_pos={0}, diag_neg={0}.
   row=1: try col 0 (in cols, skip), col 1 ((1+1)=2 not blocked, (1-1)=0 IN diag_neg → skip),
          col 2 ((1+2)=3 not, (1-2)=-1 not, OK). queens=[0,2].
      row=2: try col 0 (in cols), col 1 ((2-1)=1 not, (2+1)=3 IN diag_pos → skip),
             col 2 (in cols), col 3 ((2-3)=-1 in diag_neg → skip). NO valid col → backtrack.
   row=1: try col 3. queens=[0,3].
      row=2: try col 0 (in cols), col 1 ((2-1)=1 not, (2+1)=3 not, OK). queens=[0,3,1].
         row=3: try col 0 (in cols), col 1 (in cols), col 2 ((3-2)=1 in diag_neg → skip),
                col 3 (in cols). NO valid → backtrack.
      row=2: try col 2 ((2+2)=4 not, (2-2)=0 IN diag_neg → skip). No more cols. Backtrack.
   row=1: no more cols. Backtrack.

row=0: try col 1. queens=[1].
   row=1: try col 3. queens=[1,3].
      row=2: try col 0. queens=[1,3,0].
         row=3: try col 2. SUCCESS. record [".Q..", "...Q", "Q...", "..Q."].
   ... (continues, finds the second solution at queens=[2,0,3,1])
```

Output: 2 solutions. ✓

## Invariant

> **At the top of the recursive call `backtrack(r)`:** `queens[0..r)` lists the columns of queens placed in rows `0..r − 1`, with no two in the same column or diagonal. `cols`, `diag_pos`, `diag_neg` reflect those queens' positions.

## Why it works

**Constraint pruning.** A queen at `(r, c)` conflicts with another at `(r', c')` iff:
- Same column: `c == c'`.
- Same anti-diagonal (`/`): `r + c == r' + c'`.
- Same main diagonal (`\`): `r − c == r' − c'`.

(Same row is impossible since we place one queen per row.)

The three sets `cols`, `diag_pos`, `diag_neg` index these conflicts. O(1) check per candidate column.

**Why one queen per row.** It's an obvious symmetry: any valid solution has exactly one queen per row (else the row is empty, and we have ≤ n − 1 queens; or two queens in a row, which conflict). By placing row by row, we automatically enforce "one per row" without explicit checking.

**Why pruning makes this tractable.** Without diagonal pruning, the search tree has `n^n` nodes (any column per row). With column pruning alone, `n!` (column-distinct placements). With column + diagonal, the actual search tree for `n = 8` has only ~2057 nodes for 92 solutions. The pruning speedup is *the* reason N-Queens is solvable for `n = 12` instantly and `n = 20` in seconds.

**Termination.** Recursion depth = n. Total recursive calls bounded by the (heavily-pruned) search tree.

## Complexity

**Time:** Hard to express in standard big-O — depends on pruning effectiveness. Empirically: feasible for `n ≤ 30` (a few seconds for n = 20). Theoretically bounded by O(n!) but vastly faster in practice due to pruning.

**Space: O(n).** Recursion stack + `queens` list + three sets (each ≤ n entries).

## Library calls used

- **Python `set`** — open-addressing hash; O(1) avg add/remove/in.
- **C++ `std::unordered_set` or three `std::vector<bool>`** — same O(1) avg, smaller constant for arrays of fixed size.

## Recognition signals

- "Place K objects subject to mutual-exclusion constraints" → backtracking with constraint pruning.
- "Sudoku, N-Queens, Latin squares, scheduling with conflicts" → CSP-style backtracking.
- "Number of valid configurations" — same skeleton with a counter instead of `res.append`.

## Pitfalls

**Using `r + c` for both diagonals.**
*Why:* `r + c` is constant on anti-diagonals; `r − c` is constant on main diagonals. They're different. *What to do:* track both.

**Forgetting to undo all three set memberships.**
*Why:* state pollution; future recursions see stale conflicts. *What to do:* every set add must be paired with a remove on backtrack.

**Constructing the board on every recursive call instead of only at leaves.**
*Why:* O(n²) board construction × O(many) calls = wasted work. *What to do:* build the board only when a complete solution is found.

**Pruning by "no two queens in same row" but forgetting "no two in same column / diagonal."**
*Why:* incorrectly counts placements. *What to do:* all three checks (column, both diagonals) — same row is automatic.

## Real-world

**Constraint satisfaction problems** (CSPs) at scale — scheduling, planning, configuration — use backtracking with constraint propagation (arc consistency, forward checking) on top of the basic skeleton. N-Queens is the textbook demo.

**Compiler register allocation** (when graph k-coloring is needed) uses backtracking with similar constraint sets.

**Game-theoretic puzzles** (sudoku solvers, kakuro, einstein's puzzle) use backtracking with domain-specific constraint pruning.

The N-Queens problem is itself a *test bed* for AI search techniques — heuristic search variants (min-conflicts) can solve `n = 10⁶` in seconds, far beyond what backtracking alone manages.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

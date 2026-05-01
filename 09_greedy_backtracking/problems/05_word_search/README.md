# Word Search

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a 2D `board` of characters and a `word`, return `true` if `word` can be formed by a sequence of horizontally or vertically adjacent cells, with each cell used at most once.

**Example:** `board = [['A','B','C','E'], ['S','F','C','S'], ['A','D','E','E']], word = "ABCCED"` → `true` (path: (0,0) A → (0,1) B → (0,2) C → (1,2) C → (2,2) E → (2,1) D).

## Naive baseline

For every starting cell, BFS / DFS exploring all paths. O((m × n) × 4^L) where L = word length (each step has up to 4 neighbors). For typical inputs, manageable; for worst cases without pruning, on the edge of TLE. **Acceptable** but should be optimized with constraint pruning.

## The real idea

**Backtracking** ([`02_backtracking.md`](../../notes/02_backtracking.md)). For each cell `(r, c)`, recursively try to match `word[k:]` starting from `(r, c)`. At each step:
- If `word[k]` mismatches `board[r][c]`, return false (prune).
- Mark `(r, c)` as visited (mutate the cell to a sentinel).
- Recurse into 4 neighbors with `k + 1`.
- Unmark `(r, c)` on return (undo).

The mutation-as-visited trick saves O(m × n) extra space for a separate visited array.

## Algorithm

```python
def exist(board, word):
    m, n = len(board), len(board[0])
    def dfs(r, c, k):
        if k == len(word): return True
        if r < 0 or r >= m or c < 0 or c >= n or board[r][c] != word[k]:
            return False
        tmp, board[r][c] = board[r][c], '#'        # mark visited
        found = (dfs(r+1, c, k+1) or dfs(r-1, c, k+1) or
                 dfs(r, c+1, k+1) or dfs(r, c-1, k+1))
        board[r][c] = tmp                          # undo
        return found
    for r in range(m):
        for c in range(n):
            if dfs(r, c, 0): return True
    return False
```

## Execution trace — board above, `word = "ABCCED"`

Outer loop reaches (0, 0) = 'A' = word[0]. Recurse with k=1:

```
dfs(0,0,0): match 'A'; mark (0,0)='#'.
├── dfs(1,0,1): board[1][0]='S' ≠ 'B' → false.
├── dfs(-1,0,1): out of bounds → false.
├── dfs(0,1,1): match 'B'; mark.
│   ├── dfs(1,1,2): 'F' ≠ 'C' → false.
│   ├── dfs(-1,1,2): oob → false.
│   ├── dfs(0,2,2): match 'C'; mark.
│   │   ├── dfs(1,2,3): match 'C'; mark.
│   │   │   ├── dfs(2,2,4): match 'E'; mark.
│   │   │   │   ├── dfs(3,2,5): oob → false.
│   │   │   │   ├── dfs(1,2,5): visited ('#') → false.
│   │   │   │   ├── dfs(2,3,5): 'E' ≠ 'D' → false.
│   │   │   │   ├── dfs(2,1,5): match 'D'; mark.
│   │   │   │   │   └── dfs(*, *, 6): k == len(word) → return TRUE.
│   │   │   │   └── unmark, return true.
│   │   │   └── ... (true bubbles up)
│   │   └── ... (true bubbles up)
│   └── ... (true)
└── ... (true)
```

Return true at the top level. ✓

## Invariant

> **At every recursive call's entry: `board[r][c] == word[k]` is the constraint we're checking; `board[i][j] == '#'` for cells visited in the current path; the path corresponds to `word[0..k]`.**

## Why it works

**Recurrence correctness.** A valid path matching `word` must start at some cell with `board[r][c] == word[0]`. From there, each step moves to a 4-adjacent cell matching `word[k]`. The recursion enumerates every such path.

**Why mark-and-unmark.** The "no cell reused" constraint is enforced by *temporarily* marking `(r, c)` as visited (`'#'`); recursive calls see `board[r][c] != word[k]` and prune. On return, unmark to restore the board for sibling recursions.

**Why mutating the board is safe.** The board is restored at exit — the entry-equals-exit invariant of backtracking. After the algorithm returns, the board is identical to the input.

If mutation is forbidden (e.g., the input is shared), use a separate `visited` 2D array — same algorithm, O(m × n) extra space.

**Termination.** Recursion depth ≤ L (word length). Each call does O(1) work plus 4 recursive sub-calls. Total: O(4^L) per starting cell.

## Complexity

**Time: O(m × n × 4^L).** Outer loop is m × n; per starting cell, the recursion explores up to 4^L paths.

**Space: O(L).** Recursion stack depth (the path length).

## Library calls used

None beyond grid indexing.

## Recognition signals

- "Find a path / word in a grid with adjacency constraint" → backtracking + mark/unmark.
- "Word search with multiple words" → trie + backtracking ([`10_advanced/problems/02_word_search_ii`](../../../10_advanced/problems/02_word_search_ii/)).
- "Path that visits every cell" (Hamiltonian) → backtracking; NP-hard, no polynomial algorithm in general.

## Pitfalls

**Forgetting to unmark.**
*Why:* the cell stays `'#'`; sibling recursions see the wrong board. *What to do:* always pair mark and unmark.

**Using a `visited` set for the path but forgetting to remove on backtrack.**
*Why:* same bug as not unmarking, just with a different state representation. *What to do:* `visited.add(cell)` and `visited.remove(cell)` paired.

**Returning `False` after only one direction.**
*Why:* must try all 4 directions before concluding "no path from here." *What to do:* `or` together all four recursive calls.

**Pruning too aggressively (e.g., bailing out at the first mismatch instead of trying all starts).**
*Why:* the outer `for r, c` loop is essential — the path can start anywhere. *What to do:* run the inner DFS from every cell.

## Real-world

**Crossword puzzle generators** use word-search-style backtracking with dictionary constraints.

**Maze-solving** in games and robotics is structurally identical (find a path through a grid with walls = constraint cells).

**Pattern-matching in 2D structures** (logo recognition, layout templates) uses similar grid-DFS-with-pruning.

The "trie + word-search" generalization to *multiple* search words is the kernel of several spell-checking and OCR error-correction systems.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

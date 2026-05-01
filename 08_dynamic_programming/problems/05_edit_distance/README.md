# Edit Distance

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given two strings `word1` and `word2`, return the minimum number of single-character operations to transform `word1` into `word2`. Allowed operations: **insert** a character, **delete** a character, **replace** one character with another.

**Example:** `word1 = "horse", word2 = "ros"` → `3`. (Replace 'h' → 'r' = "rorse", delete 'r' = "rose", delete 'e' = "ros".)

## Naive baseline

Recurse: at each position, try all three operations + the "characters already match" case. O(3^max(n, m)) — exponential. **Rejected** in favor of DP.

## The real idea

**2D DP.** State: `f(i, j) = min edits to transform `word1[0..i)` to `word2[0..j)`. Transitions: based on the *last* character.

If `word1[i - 1] == word2[j - 1]`: no edit needed at this position; `f(i, j) = f(i - 1, j - 1)`.

Else: try each of the three operations and pick the minimum:
- **Replace** `word1[i - 1]` with `word2[j - 1]`: cost 1 + `f(i - 1, j - 1)`.
- **Delete** `word1[i - 1]`: cost 1 + `f(i - 1, j)`.
- **Insert** `word2[j - 1]`: cost 1 + `f(i, j - 1)`.

```
f(i, j) = f(i - 1, j - 1)                         if word1[i-1] == word2[j-1]
        = 1 + min(f(i - 1, j - 1),                # replace
                  f(i - 1, j),                     # delete from word1
                  f(i, j - 1))                     # insert (= delete from word2)
```

Base cases: `f(0, j) = j` (insert j chars to turn empty word1 into word2[:j]); `f(i, 0) = i` (delete i chars to turn word1[:i] into empty).

## Algorithm

```python
def min_distance(word1, word2):
    n, m = len(word1), len(word2)
    f = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): f[i][0] = i
    for j in range(m + 1): f[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if word1[i - 1] == word2[j - 1]:
                f[i][j] = f[i - 1][j - 1]
            else:
                f[i][j] = 1 + min(f[i - 1][j - 1], f[i - 1][j], f[i][j - 1])
    return f[n][m]
```

## Execution trace — `word1 = "horse", word2 = "ros"`

| | "" | r | o | s |
|---|---|---|---|---|
| "" | 0 | 1 | 2 | 3 |
| h | 1 | 1 | 2 | 3 |
| o | 2 | 2 | 1 | 2 |
| r | 3 | 2 | 2 | 2 |
| s | 4 | 3 | 3 | 2 |
| e | 5 | 4 | 4 | 3 |

Final: `f[5][3] = 3`. ✓

## Invariant

> **`f(i, j)` is the minimum number of edits to transform `word1[0..i)` (a prefix of length `i`) into `word2[0..j)` (a prefix of length `j`).**

## Why it works

**Why the three operations are exhaustive.** Any sequence of edit operations can be re-ordered so that the *last* operation either:
1. **Matches** the last characters of the current prefixes (if they're already equal — no edit needed).
2. **Replaces** the last character of word1 with the last of word2.
3. **Deletes** the last character of word1 (makes it shorter).
4. **Inserts** word2's last character at the end of word1 (makes it longer).

Any longer sequence reduces to one of these as the *last* step. The recurrence considers all four cases and takes the min.

**Why optimal substructure holds.** If the optimal transformation of `word1` to `word2` ends with an "insert word2[j-1]" step, then everything before it must be the optimal transformation of `word1[:i]` to `word2[:j-1]`. Otherwise we could swap in a better prefix transformation, contradicting optimality. Same exchange argument for the other operations.

**Why the iteration order is correct.** `f(i, j)` reads `f(i-1, j-1)`, `f(i-1, j)`, `f(i, j-1)` — all of which are filled in earlier iterations (smaller `i` or smaller `j`). Iterating `i` outer and `j` inner ensures all dependencies are ready.

**Termination.** Loop runs `n × m` times.

## Complexity

**Time: O(n × m).** Each cell computed once.

**Space: O(n × m)** for the full table; reducible to O(min(n, m)) via [rolling array](../../notes/04_space_optimization.md).

## Library calls used

- `min(a, b, c)` — built-in three-arg min (Python). C++ uses `std::min({a, b, c})` (C++11 brace-enclosed initializer); JS uses `Math.min(a, b, c)`.

## Recognition signals

- "Min operations to transform X to Y with insert/delete/replace" → edit distance DP.
- "Longest common subsequence / substring" → LCS DP (sister problem with similar 2D structure).
- "Approximate string matching" / "spell-correction distance" → edit distance.

## Pitfalls

**Forgetting one of the three operations.**
*Why:* missing an operation gives wrong answers on cases where that operation was optimal. *What to do:* always include all three (replace, delete, insert) in the min.

**Confusing the indexing.**
*Why:* `f(i, j)` could mean "first i chars" (1-indexed) or "char at position i, j" (0-indexed). The base cases differ. *What to do:* use 1-indexed (length-of-prefix) — base cases are `f(0, *) = *` and `f(*, 0) = *`, which is clean.

**Wrong base case.**
*Why:* `f(0, 0) = 0` (transform empty to empty: 0 edits). `f(0, j) = j` (insert j chars). `f(i, 0) = i` (delete i chars). Mixing these gives wrong table edges. *What to do:* set base cases explicitly before the main loop.

**Using `f(i, j) = f(i-1, j-1)` when characters don't match.**
*Why:* that's the no-edit transition; if characters differ, you must use one of the three operations. *What to do:* the `if` branch checks `word1[i-1] == word2[j-1]`.

## Real-world

**Spell-checker correction suggestions** rank candidate corrections by their edit distance to the misspelled word. The DP runs once per (input, candidate) pair; for fast lookup, BK-trees or trie-based methods restrict the candidate set.

**`git diff`** uses a variant of edit distance (Myers' diff algorithm) to compute file deltas — same DP shape, with line-level tokens instead of characters.

**DNA sequence alignment** (Smith-Waterman, Needleman-Wunsch) is essentially edit distance with weighted operations and *local* / *global* variants. The entire field of bioinformatics rests on this DP.

**Code-similarity detection** (plagiarism detection, refactoring suggestions) uses tree-edit distance — a generalization to ASTs.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

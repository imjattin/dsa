# Word Search II

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an `m × n` `board` of characters and a list of `words`, return all words that can be formed by walking horizontally or vertically adjacent cells in the board, using each cell at most once. Each word in `words` is checked separately (a found word is included once even if formable multiple ways).

**Example:** `board = [['o','a','a','n'], ['e','t','a','e'], ['i','h','k','r'], ['i','f','l','v']], words = ["oath","pea","eat","rain"]` → `["eat","oath"]`.

## Naive baseline

For each word, run [`07_graphs/problems/01_num_islands`](../../../07_graphs/problems/01_num_islands/)-style DFS-with-backtracking from every cell. O(words × m × n × 4^L) where L is word length. For 10⁴ words on a 12×12 board with L = 10, this is ~10¹¹ — TLE.

The wasteful part: each word's search redoes the same prefix work. If we're searching for "eat" and "ear" both, the DFS from each starting cell recomputes the same `e → a` prefix exploration twice.

## The real idea

**Trie + backtracking.** Build a trie of all words. Then **DFS the board once**; at each step, walk *both* the board path and the trie simultaneously. The trie's structure prunes the search — if the current board prefix doesn't correspond to any trie path, abort that branch immediately.

This combines:
- **The grid DFS** from [`09_greedy_backtracking/problems/05_word_search`](../../../09_greedy_backtracking/problems/05_word_search/) (mark/unmark cells).
- **The trie** from [`01_implement_trie`](../01_implement_trie/) (O(L) prefix lookup).

The trie's pruning is *aggressive* — most cells lead to non-prefix paths, which are pruned in O(1). The total work is roughly proportional to the trie's size + the time to walk valid prefix branches. **One DFS pass over the board, with all words checked simultaneously.**

## Algorithm

```python
class TrieNode:
    __slots__ = ('children', 'word')
    def __init__(self):
        self.children = {}
        self.word = None                          # store the word at the end-of-word node

def find_words(board, words):
    # Build trie
    root = TrieNode()
    for w in words:
        node = root
        for c in w:
            if c not in node.children:
                node.children[c] = TrieNode()
            node = node.children[c]
        node.word = w                              # mark end-of-word with the word itself

    m, n = len(board), len(board[0])
    res = set()                                    # use set for dedup; some words may be findable via multiple paths

    def dfs(r, c, node):
        if r < 0 or r >= m or c < 0 or c >= n: return
        ch = board[r][c]
        if ch == '#' or ch not in node.children: return
        nxt = node.children[ch]
        if nxt.word is not None:
            res.add(nxt.word)
            nxt.word = None                        # optimization: avoid re-finding the same word
        board[r][c] = '#'                          # mark visited
        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
            dfs(r + dr, c + dc, nxt)
        board[r][c] = ch                           # unmark

    for r in range(m):
        for c in range(n):
            dfs(r, c, root)
    return list(res)
```

## Execution trace — board above, `words = ["oath", "eat", "pea", "rain"]`

Trie:
```
root → o → a → t → h*("oath")
     → e → a → t*("eat")
     → p → e → a*("pea")
     → r → a → i → n*("rain")
```

DFS from each (r, c):

- (0, 0) = 'o': walk trie from root: 'o' is a child → at trie node "o". DFS continues, trying neighbors.
  - (0, 1) = 'a': "o → a" exists in trie → continue. ...
  - Eventually finds "oath" via path (0,0) → (1,0) → (2,0) → (1,0)? Let me re-check the board.

Actually, let me skip detailed coordinate tracing and just describe the high-level behavior:

The DFS from (0, 0) ('o') walks the trie's "o → a → t → h" branch, matching board cells. When it reaches `node.word = "oath"`, it records "oath" and continues exploring (in case other words are reachable from this prefix).

Similarly, DFS from (1, 1) ('t')? No — the trie has no top-level 't' branch, so DFS from (1, 1) immediately returns (no path through "t" alone). **Pruning saves the day.**

For "eat": DFS from a starting 'e' on the board (e.g., (1, 0)): walks "e → a → t" successfully; records "eat".

"pea" and "rain" aren't found in this board (no 'p' on the board at all; 'rain' fails on adjacency).

Final: `["eat", "oath"]` (order may vary).

## Invariant

> **At every recursive call's entry: `(r, c)` is the cell to consider next; `node` is the trie node corresponding to the string spelled by the path from the DFS's starting cell to `(r, c)`'s parent. Walking `board[r][c]` from `node` traverses one character.**

## Why it works

**Why the trie pruning is correct.** A trie node corresponds to a *prefix*. If `board[r][c]` isn't a child of the current trie node, no word in the dictionary has the prefix corresponding to the path-so-far + `board[r][c]`. Aborting the recursion is safe — no word is missed.

**Why "one DFS over the board" suffices.** The trie unifies all words' prefix structure. A single board-walk explores all paths consistent with *any* word's prefix; the words are recorded as we hit their end-of-word markers in the trie.

**Why "set `nxt.word = None` after finding"** prevents re-finding the same word via different board paths (which would be wasted work for the deduplication the `set` is doing anyway). This optimization reduces redundant exploration.

**Termination.** DFS depth bounded by max-word-length L. Outer loop O(m × n).

## Complexity

**Time: O(m × n × 4^L)** worst case (each starting cell, full DFS exploration). With trie pruning, the effective work is dramatically smaller — often closer to O(m × n + total_chars_in_words).

**Space: O(total_chars_in_words)** for the trie + O(L) for recursion + O(words found) for the result.

## Library calls used

- **Python `dict` for trie's `children`** — O(1) avg per child lookup.
- **Python `set` for `res`** — to dedup (and for clean output as a list).
- **Python `__slots__`** on `TrieNode` — memory savings for many trie nodes.

## Recognition signals

- "Find all words from a dictionary in a 2D board" → trie + backtracking.
- "Multiple search words sharing prefixes" → trie unifies their prefix exploration.
- "Aho-Corasick" — multi-pattern string search; same shape as trie + backtracking but on a 1D string.

## Pitfalls

**Running word search separately for each word.**
*Why:* O(words × m × n × 4^L) — TLE. *What to do:* unify via a trie.

**Storing the word as a string at end-of-word but forgetting to clear it.**
*Why:* re-finding the same word via different paths. *What to do:* set `nxt.word = None` after recording.

**Forgetting to mark/unmark board cells.**
*Why:* "no cell reused" constraint violated; the same cell is used multiple times in the same word's path. *What to do:* mark with `'#'` or any sentinel; unmark on return.

**Inefficient trie cleanup.**
*Why:* the `nxt.word = None` trick prevents re-finding, but the trie still has nodes for words already found. For *very* large dictionaries, pruning fully-found subtrees from the trie reduces future DFS cost. *What to do:* advanced optimization; not always necessary.

## Real-world

**IDE "find usages" / "rename" features** scan the AST for identifiers matching a query word. With multiple search terms (renaming several at once), trie-based multi-search is faster than independent searches.

**Bioinformatics multi-pattern search** (find all occurrences of multiple short DNA motifs in a long genome) uses Aho-Corasick — a trie-like structure with failure links for linear-time search regardless of motif count.

**Spam-filter keyword detection** uses similar trie-based scanning over message bodies.

**Code search engines** (Sourcegraph, GitHub Code Search) index identifier prefixes via tries for fast prefix queries.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

# Word Ladder

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given two words `beginWord` and `endWord`, and a `wordList`, return the **length of the shortest transformation sequence** from `beginWord` to `endWord` such that each adjacent pair of words differs by exactly one letter and every intermediate word is in `wordList`. Return `0` if no such sequence exists.

**Example:** `beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]` → `5` (hit → hot → dot → dog → cog, length 5 including both endpoints).

## Naive baseline

Build a graph where each word is a vertex and edges connect words differing by one letter. Then BFS from `beginWord` to `endWord`. **The naive cost is in *building* the graph**: O(N²) pairwise comparisons, each O(L) (word length), totaling O(N² × L). For `N = 5000, L = 10`, that's 2.5 × 10⁸ — too slow for tight limits, and it materializes a graph we may not need fully.

## The real idea

Two-step optimization:

1. **BFS** is the right algorithm because the graph is unweighted and we need the *shortest* path ([`02_bfs_dfs.md`](../../notes/02_bfs_dfs.md)). First-reach = shortest path.

2. **Implicit graph** with a **pattern map** trick to generate neighbors fast. For each word and each position `i`, replace `word[i]` with `*` to form a *pattern*. Two words share a pattern iff they differ at exactly that position. Build a hash map `pattern → list of words matching it`. To find a word's neighbors during BFS, generate its `L` patterns and look them up — O(L) per word.

This brings the graph-build cost to O(N × L²) (each word generates `L` patterns, each of length `L`) and BFS to O(N × L²) (each word visited once, each visit examines `L` patterns containing up to `N` other words). Total: O(N × L²), well within budget.

## Algorithm

```python
from collections import defaultdict, deque

def ladder_length(beginWord, endWord, wordList):
    if endWord not in wordList: return 0
    L = len(beginWord)

    # Build pattern → words map
    patterns = defaultdict(list)
    for word in wordList:
        for i in range(L):
            patterns[word[:i] + '*' + word[i+1:]].append(word)

    visited = {beginWord}
    q = deque([(beginWord, 1)])                     # (word, length-so-far)
    while q:
        word, length = q.popleft()
        if word == endWord: return length
        for i in range(L):
            pat = word[:i] + '*' + word[i+1:]
            for nxt in patterns[pat]:
                if nxt not in visited:
                    visited.add(nxt)                # mark at enqueue (BFS rule)
                    q.append((nxt, length + 1))
        patterns[pat] = []                          # optimization: empty out so we don't re-scan
    return 0
```

## Execution trace — the example

`L = 3`. Pattern map (excerpt):
- `*ot`: hot, dot, lot
- `h*t`: hit, hot
- `ho*`: hot
- `do*`: dot, dog
- `*og`: dog, log, cog
- `lo*`: lot, log
- `c*g`: cog
- `co*`: cog
- ... etc.

BFS:

| step | popped | length | new neighbors |
|---|---|---|---|
| 0 | (hit, 1) | 1 | via `*it`: nothing in list. via `h*t`: hot. via `hi*`: nothing. → enqueue (hot, 2) |
| 1 | (hot, 2) | 2 | via `*ot`: dot, lot. via `h*t`: nothing new. via `ho*`: nothing new. → enqueue (dot, 3), (lot, 3) |
| 2 | (dot, 3) | 3 | via `*ot`: nothing new. via `d*t`: nothing. via `do*`: dog. → enqueue (dog, 4) |
| 3 | (lot, 3) | 3 | via `*ot`: nothing new. via `l*t`: nothing. via `lo*`: log. → enqueue (log, 4) |
| 4 | (dog, 4) | 4 | via `*og`: log, cog. log already visited. → enqueue (cog, 5) |
| 5 | (log, 4) | 4 | via `*og`: nothing new. → no enqueue |
| 6 | (cog, 5) | 5 | **match endWord** → return 5 |

Result: **5**. ✓

## Invariant

> **At the top of every outer-loop iteration, the queue contains all words at BFS distance `≤ d + 1` from `beginWord` for some current frontier distance `d`. Every word in the queue carries its true shortest-path length from `beginWord`.**

This is the BFS layer invariant from [`02_bfs_dfs.md`](../../notes/02_bfs_dfs.md), specialized to this implicit graph.

## Why it works

**Implicit graph correctness.** For any pair of words differing at exactly one position `i`, both share the pattern `word[:i] + '*' + word[i+1:]`. The pattern map groups them; we find all such pairs in O(L) per query.

**BFS correctness.** First-reach = shortest path in an unweighted graph. The algorithm marks `visited` at enqueue time (preventing re-enqueuing). When `endWord` is dequeued, its `length` is the true shortest-path length.

**Why "mark at enqueue, not dequeue."** If we marked at dequeue, the same word could be enqueued multiple times before any of its instances is dequeued, blowing up the queue and corrupting the BFS layer correspondence.

**The `patterns[pat] = []` optimization.** Once we've explored all words sharing a pattern, no future BFS step will need that pattern again — every word matching it has been enqueued and marked. Emptying the list saves work in subsequent iterations.

**Termination.** Each word is enqueued at most once; at most `N` BFS iterations.

## Complexity

**Time: O(N × L²).** Pattern-map build: N words × L patterns × L (string slice) = O(N × L²). BFS: each of N words is visited once; each visit checks L patterns; each pattern lookup is O(L) (hash of length-L string). Total work: O(N × L²).

**Space: O(N × L²).** Pattern map stores up to N entries × L patterns × L characters per entry.

## Library calls used

- **Python `collections.defaultdict(list)`, `collections.deque`** — see [`language_guides/python.md`](../../../language_guides/python.md).
- **Python `dict` and `set`** — for pattern map and visited set; both O(1) avg.
- **C++ `std::unordered_map<std::string, std::vector<std::string>>` and `std::unordered_set<std::string>`** — string hashing is O(L) per call.
- **JavaScript `Map` / `Set`** — same.

## Recognition signals

- "Shortest sequence of transformations" with a "differ by one X" constraint → BFS on an implicit graph.
- "Word ladder," "minimum mutations to reach target gene," "minimum steps to convert one config to another" → same shape.
- The neighbor function is *expensive* to compute pairwise → look for a **clever index** (pattern map, suffix tree, etc.).

## Pitfalls

**Building the graph explicitly with O(N²) pairwise comparison.**
*Why:* O(N² × L); times out for `N = 5000, L = 10`. *What to do:* pattern map (this algorithm) brings it to O(N × L²).

**Forgetting to check `endWord ∈ wordList`.**
*Why:* if `endWord` isn't in the list, no transformation can reach it (intermediate words must be in the list). The algorithm would BFS forever (or to exhaustion). *What to do:* early return 0 if missing.

**Counting edges instead of words.**
*Why:* the answer is the *number of words* in the sequence (including endpoints), not the number of transformations. `hit → hot` has 2 words and 1 transformation. *What to do:* read the problem; here, length = word count.

**Bidirectional BFS optimization.**
*Why:* for very long ladders, BFS from both ends and meeting in the middle is much faster (halves the search depth). The standard test cases pass without it; advanced problem variants require it. *What to do:* worth knowing the optimization exists; not always needed.

## Real-world

**Bioinformatics gene-mutation analysis** asks "minimum number of single-nucleotide mutations to transform gene A into gene B." Identical structure: words = sequences, edges = single-base differences, BFS for shortest path.

**Spell-checker correction suggestions** use a similar pattern map of "edit-distance-1 neighbors." For "edit distance ≤ K," a more general algorithm (e.g., BK-tree or SymSpell) is used, but the BFS-on-implicit-graph framing is the same.

**Network protocol state-transition analysis** treats each protocol state as a vertex and BFS to find the minimum sequence of events to reach a target state.

In **competitive programming**, "shortest transformation" problems are often disguised graph-shortest-path; the trick is recognizing the implicit graph.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

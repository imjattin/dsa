# Word Break

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a string `s` and a list of strings `wordDict`, return `true` if `s` can be segmented into a sequence of one-or-more words from `wordDict`. (Words can be reused.) Return `false` if no such segmentation exists.

**Example:** `s = "leetcode", wordDict = ["leet", "code"]` → `true`. `s = "applepenapple", wordDict = ["apple", "pen"]` → `true`. `s = "catsandog", wordDict = ["cats", "dog", "sand", "and", "cat"]` → `false`.

## Naive baseline

Try every possible split: at each position, check if a prefix is a dictionary word; if so, recursively try to break the suffix. Without memoization, **exponential** (each position branches into multiple subproblems, and the same suffix is solved repeatedly). **Rejected** in favor of DP.

## The real idea

**Linear DP** on the string. `f(i) = true if s[0..i) can be segmented`. Transition: `f(i) = true if there exists some `j < i` with `f(j) = true` and `s[j..i)` is in the dictionary. Base: `f(0) = true` (empty prefix is trivially segmented).

```
f(i) = OR over j ∈ [0, i) of (f(j) and s[j..i) in dict)
```

The answer is `f(n)`.

For fast "is this substring in the dictionary," put `wordDict` in a `set` (O(1) avg lookup) or use a **trie** for further speedup when the dictionary is huge.

## Algorithm

```python
def word_break(s, wordDict):
    word_set = set(wordDict)
    n = len(s)
    f = [False] * (n + 1)
    f[0] = True
    for i in range(1, n + 1):
        for j in range(i):
            if f[j] and s[j:i] in word_set:
                f[i] = True
                break
    return f[n]
```

## Execution trace — `s = "leetcode", wordDict = ["leet", "code"]`

| i | substrings considered | f[i] |
|---|---|---|
| 0 | base | True |
| 1 | "l" not in dict | False |
| 2 | "le", "e" not in dict | False |
| 3 | "lee", "ee", "e" not in dict | False |
| 4 | "leet" in dict, f[0] = True ✓ | **True** |
| 5 | "leetc", "eetc", ..., "c" not in dict; (j=4: "c" no) | False |
| 6 | similar | False |
| 7 | similar | False |
| 8 | "leetcode" no, ..., (j=4: "code" in dict, f[4] = True ✓) | **True** |

Final: `f[8] = True`. ✓

## Invariant

> **`f(i)` is true iff `s[0..i)` can be segmented into a sequence of dictionary words.**

## Why it works

**Recurrence correctness.** A segmentation of `s[0..i)` either is empty (only when `i = 0`), or ends with some dictionary word `w` matching `s[j..i)` for some `j`. The prefix `s[0..j)` must itself be segmentable — that's `f(j) = True`. Iterating over `j` exhaustively considers all possible last-word splits.

**Optimal substructure.** Trivially holds: if `s[0..i)` is segmentable and the last word starts at position `j`, then `s[0..j)` must be segmentable (it's the prefix before the last word).

**Why the inner `break` is fine.** Once we find any valid split, `f[i]` is true; further checks are redundant. (For "all valid segmentations," we'd not break — but that's a different problem.)

**Termination.** Outer loop: `n` iterations; inner: O(n) iterations × O(L) substring check = O(n × L) per outer iteration.

## Complexity

**Time: O(n² × L)** where L is the average word length. The substring check `s[j:i]` is O(i − j); summing across the inner loop, O(n × L) per outer iteration; n outer iterations → O(n² × L).

For very large dictionaries, a **trie** lookup gives O(L) per check independent of dictionary size — same asymptotic but better constant.

**Space: O(n)** for the DP table + O(|dict|) for the set.

## Library calls used

- **Python `set`** — open-addressing hash set; O(1) avg `in` check ([why](../../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)).
- **Python `s[j:i]`** — string slice; O(i − j) copy. For tight loops, would optimize with index arithmetic and the original string.
- **C++ `std::unordered_set<std::string>`** — chained hash; O(L) avg per `find` (string hashing).
- **JavaScript `Set`** — engine hash; O(1) avg.

## Recognition signals

- "Can / cannot segment string into dictionary words" → linear DP.
- "Number of ways to segment" → same recurrence with `+` instead of OR.
- "All valid segmentations" → backtracking + memoization; the segmentation itself is the recursion's output.
- Large dictionaries → trie for fast prefix matching.

## Pitfalls

**Forgetting the `f(0) = True` base.**
*Why:* without it, no `f(i)` would ever become true (no `f(j)` to chain off). *What to do:* always seed with `f(0) = True`.

**Inner loop's substring slice cost.**
*Why:* `s[j:i]` allocates a new string; for tight loops this is wasteful. *What to do:* for production code, use index-based comparison or hashing; for interview, the slice is fine.

**Confusing "all" with "any" in the recurrence.**
*Why:* `f(i)` is true if *any* split works (not all). *What to do:* OR (or `break` on first match), not AND.

**Considering only certain word-length splits.**
*Why:* if you assume words are bounded length and only check `j ∈ [i - max_word_len, i)`, you might miss the dictionary's actual max word length. *What to do:* check all `j ∈ [0, i)` unless you've explicitly computed the max word length.

## Real-world

**Lexers / tokenizers** in compilers solve a variant of this: given a stream of characters, segment into a sequence of valid tokens (which form the "dictionary"). The trie-based variant is exactly how production lexers (e.g., flex's NFA-to-DFA) handle ambiguity.

**Search-engine query parsing** uses dictionary-based segmentation for compound words in languages without explicit word boundaries (Chinese, Japanese, Thai). The dictionary is huge; tries and aho-corasick automata bring this to O(n) per query.

**Spell-checker word boundary detection** uses similar DP with edit-distance tolerance.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

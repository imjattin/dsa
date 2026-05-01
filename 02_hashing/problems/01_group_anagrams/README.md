# Group Anagrams

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an array of strings `strs`, group the anagrams together. Two strings are anagrams iff they have the same multiset of characters.

**Example:** `["eat","tea","tan","ate","nat","bat"]` → `[["bat"],["nat","tan"],["ate","eat","tea"]]`. The order of groups and of strings within groups doesn't matter.

## Naive baseline

For each pair `(i, j)`, check whether `strs[i]` and `strs[j]` are anagrams (sort both, compare; or count-and-compare). O(n²) pair-checks × O(L log L) per check = O(n² L log L). With `n = 10⁴` and `L = 100`, that's 10⁹+ operations — well over the budget. **Rejected** in favor of a single-pass hash-map approach.

## The real idea

Anagrams are exactly the equivalence class under "same multiset of characters." If we can compute a **canonical form** for each string — a single key that's identical for all anagrams of the same multiset — we can use it as the key in a hash map of `canonical_form → list of original strings`. One pass over `strs`; one canonical-form computation per string; O(1) hash insert per string. Total: O(n × L log L) for sort-based canonicalization, or O(n × L) for count-based.

This is the [group-by-derived-key idiom](../../notes/02_using_hash_maps.md) from the hash-map note.

## Algorithm — two canonicalization choices

### A: Sorted string as key

```python
groups = {}
for s in strs:
    key = ''.join(sorted(s))            # canonical form
    groups.setdefault(key, []).append(s)
return list(groups.values())
```

Cost: O(L log L) per string for the sort.

### B: Count tuple as key

```python
groups = {}
for s in strs:
    counts = [0] * 26
    for c in s:
        counts[ord(c) - ord('a')] += 1
    key = tuple(counts)                 # tuples are hashable; lists are not
    groups.setdefault(key, []).append(s)
return list(groups.values())
```

Cost: O(L) per string, plus O(26) for tuple construction. Theoretically faster; in practice for short L (< ~50), the sort-based version's smaller constant often wins because Timsort is very fast on short strings.

## Execution trace — `["eat", "tea", "tan", "ate", "nat", "bat"]` (sorted-string variant)

| string | sorted form | groups after |
|---|---|---|
| `"eat"` | `"aet"` | `{"aet": ["eat"]}` |
| `"tea"` | `"aet"` | `{"aet": ["eat", "tea"]}` |
| `"tan"` | `"ant"` | `{"aet": [...], "ant": ["tan"]}` |
| `"ate"` | `"aet"` | `{"aet": ["eat", "tea", "ate"], "ant": ["tan"]}` |
| `"nat"` | `"ant"` | `{"aet": [...], "ant": ["tan", "nat"]}` |
| `"bat"` | `"abt"` | `{"aet": [...], "ant": [...], "abt": ["bat"]}` |

Output: `[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]` (order depends on Python's insertion-ordered dict).

## Invariant

> **At the top of iteration `i`, `groups[key]` contains exactly the strings from `strs[0..i)` whose canonical form is `key`.**

The map summarizes "all anagrams seen so far, grouped by their canonical form." Adding the current string preserves the invariant by appending to the right group (creating the entry if new).

## Why it works

**Establishment.** Before iteration 0, `groups = {}`; trivially holds for the empty prefix.

**Preservation.** At iteration `i`, the invariant holds for `strs[0..i)`. Compute `key = canonicalize(strs[i])`. By definition of "anagram equivalence class," `strs[i]` belongs to the group keyed by `key`. Append `strs[i]` to `groups[key]` (creating an empty list if absent). Now `groups[key]` contains exactly the anagrams of `strs[i]` from `strs[0..i+1)`. The invariant holds for `i+1`.

**Consequence.** When the loop terminates, every string has been placed in its anagram group; `groups.values()` is the partition.

**Why the canonical form is well-defined.** Two strings are anagrams iff they have the same character multiset. Sorting produces the same string for any permutation of the characters. The count tuple is the multiset itself. Both are *invariants* of the multiset — they take the same value across all anagrams of the same multiset. Two strings with different multisets produce different keys (sorted: lexicographic difference; count tuple: differing component). So the canonical form *exactly characterizes* the equivalence class — no false grouping, no missed grouping.

**Termination.** Loop runs `n` times.

## Complexity

**Time: O(n × L log L)** for sorted-string variant; **O(n × L)** for count-tuple variant. The outer loop runs `n` times; per iteration, canonicalization is O(L log L) or O(L), and the hash insert is O(L) expected (the hash function for a string is O(L), as is the equality check).

**Space: O(n × L)** for the output (every string is stored exactly once across the groups). Plus O(distinct-canonical-forms × L) for the keys, bounded by O(n × L).

## Library calls used

- **Python `sorted(s)`** returns a list; `''.join(sorted(s))` gives the canonical string. The sort is Timsort: O(L log L) worst case (master derivation #4 — see [`00_foundations/02_complexity.md`](../../../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts)). For ASCII-only inputs, [counting sort would beat the bound](../../../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts) — but for L < 100, Timsort's constant wins.
- **Python `dict.setdefault(key, [])`** returns the existing value for `key`, or sets it to `[]` and returns that. O(1) expected.
- **C++ `std::unordered_map<std::string, std::vector<std::string>>`** — chained hash table; O(1) average; key hash is O(L) for string keys.
- **JavaScript `Map`** — engine-defined hash table; using a string as a key is straightforward (no coercion issue). O(1) average.

## Recognition signals

- "Group / partition by some equivalence relation" → hash map with a canonical-form key.
- The equivalence has a **computable canonical form**.
- Output is a *list of groups*, not just counts.

## Pitfalls

**Using a list as the key.**
*Why:* in Python, lists are unhashable (mutable). Same for many other languages. *What to do:* use `tuple(...)` for the count-vector variant.

**Forgetting that `Counter` objects aren't hashable.**
*Why:* `Counter` is a `dict` subclass; `dict` is mutable; not hashable. *What to do:* convert to `tuple(sorted(c.items()))` if you really want a Counter-as-key, but the count tuple is simpler.

**Choosing the wrong canonical form for the alphabet.**
*Why:* if the input could include arbitrary Unicode, a fixed-size 26-element count array misses non-letters. *What to do:* read the constraints — "lowercase English letters" → 26 is fine; otherwise, use a `dict` or sorted-string.

## Real-world

Database `GROUP BY` is conceptually this exact operation: group rows by a key, accumulate them. Map-reduce frameworks generalize it — the *map* step computes a key per row; the *reduce* step aggregates by key. The hash map under the reducer is the same data structure as `groups` here, scaled to terabytes.

In **search-engine indexing**, terms are normalized (lowercase, stem, remove diacritics) into a canonical form, then grouped by that form to build the inverted index. Same algorithm, different canonicalization.

In **deduplication of source code** (used by tools like `simian` and GitHub's plagiarism detection), code is tokenized and a canonical hash is computed; groups of files with the same hash are surfaced as duplicates.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

# 10 — Advanced

Four power tools that show up just often enough to matter:

- **Trie** for prefix-keyed lookup (master derivation #16: O(L), not O(n)).
- **Union-Find** for connectivity (master derivation #15: O(α(n)) ≈ O(1)).
- **Bit manipulation** for compact state — bitmask DP, XOR cancellation, popcount tricks.
- **Segment tree** for range queries with updates.

This module owns *two* master derivations — both are surprising results that change how you think about data-structure cost:

- **Master derivation #15 — Union-Find α(n) bound** ([`notes/02_union_find.md`](notes/02_union_find.md#why-an-the-path-compression-potential-argument-sketch)). The proof (sketch) that path compression + union by rank gives effectively constant per-operation cost.
- **Master derivation #16 — Trie cost is O(|word|), not O(n)** ([`notes/01_trie.md`](notes/01_trie.md#why-ol-one-root-to-leaf-walk)). Why prefix queries are independent of dictionary size.

The four data structures here are *occasional* tools — most interview problems don't need them, but the ones that do *really* need them. Recognizing when to reach for each is the skill.

## Notes

- [`notes/01_trie.md`](notes/01_trie.md) — prefix-tree internals; insert/search/prefix-search; canonical structure for autocomplete and IP routing. Owns master derivation #16.
- [`notes/02_union_find.md`](notes/02_union_find.md) — DSU with path compression and union by rank; α(n) sketch. Owns master derivation #15.
- [`notes/03_bit_manipulation.md`](notes/03_bit_manipulation.md) — bitwise operators, XOR cancellation, `x & -x` low-bit isolation, bitmask DP intro.
- [`notes/04_segment_tree.md`](notes/04_segment_tree.md) — range-query + range-update structure; lazy propagation.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Implement Trie](problems/01_implement_trie/) | Trie basics | `is_end` flag distinguishes word from prefix |
| 02 | [Word Search II](problems/02_word_search_ii/) | Trie + backtracking | Unifies prefix exploration across all queries |
| 03 | [Connected Components](problems/03_connected_components/) | Union-Find | Online connectivity in O(α(n)) per edge |
| 04 | [Single Number](problems/04_single_number/) | XOR cancellation | `a ^ a = 0` makes pairs vanish |
| 05 | [Counting Bits](problems/05_counting_bits/) | DP on bits | `count(i) = count(i // 2) + (i & 1)` |

## How this module fits in

- **Trie** appears in autocomplete, IP routing, multi-pattern search (Aho-Corasick generalizes it). The "trie + backtracking" combo in `Word Search II` is the canonical multi-search pattern.
- **Union-Find** is referenced by [`07_graphs/problems/01_num_islands`](../07_graphs/problems/01_num_islands/) (alternative approach) and is the kernel of Kruskal's MST.
- **Bit manipulation** is the foundation of [bitmask DP in module 08](../08_dynamic_programming/notes/03_classic_patterns.md#power-tool--bitmask-dp) — TSP, assignment problems, set-cover with N ≤ 20.
- **Segment tree** generalizes [`01_arrays_strings/notes/04_prefix_sums.md`](../01_arrays_strings/notes/04_prefix_sums.md) to the dynamic case (with updates).

This is the last content module. The two master derivations it owns (#15 and #16) close out the catalog of 17 — every load-bearing proof in the curriculum is now in its canonical home.

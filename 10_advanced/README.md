# 10 — Advanced

Four power tools that don't fit anywhere else: tries (prefix queries), Union-Find (group membership), bit manipulation (parallel CPU operations), and segment trees (dynamic range queries). You won't need all of them every day, but when one fits, it's the difference between O(n²) and O(n log n).

Each one is a specialist. **Tries** make prefix questions ("does any word start with `pre`?") cost O(L) — the length of the prefix — independent of how many words are in the dictionary. **Union-Find** answers "are these two things in the same group?" and "merge these two groups" in effectively constant time once you add path compression and union-by-rank. **Bit manipulation** lets you encode a subset of up to 64 elements as a single integer and do set operations as one CPU instruction. **Segment trees** generalize prefix sums to the case where the array is changing under you — both queries and updates run in O(log n).

The skill here is *recognition*. Most problems don't need any of these; the ones that do really need them.

## Notes — read in this order

1. [`notes/01_trie.md`](notes/01_trie.md) — what a trie actually is, why prefix queries are O(L) and not O(n), and where it shows up in production (autocomplete, IP routing).
2. [`notes/02_union_find.md`](notes/02_union_find.md) — DSU with path compression and union-by-rank. Includes the (sketched) proof that the per-operation cost is bounded by the inverse Ackermann function — effectively constant for any n you'll ever see.
3. [`notes/03_bit_manipulation.md`](notes/03_bit_manipulation.md) — bitwise operators, XOR cancellation, the `x & -x` low-bit trick, and an introduction to bitmask DP.
4. [`notes/04_segment_tree.md`](notes/04_segment_tree.md) — range queries with updates, plus lazy propagation when the updates themselves are ranges.

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Implement Trie](problems/01_implement_trie/) | The basics, including the `is_end` flag that distinguishes "this is a complete word" from "this is just a prefix." |
| 02 | [Word Search II](problems/02_word_search_ii/) | Trie + backtracking. The trie unifies prefix exploration across every dictionary word in one pass. |
| 03 | [Connected Components](problems/03_connected_components/) | Online connectivity. Each edge runs in α(n) ≈ constant. |
| 04 | [Single Number](problems/04_single_number/) | XOR cancellation. `a ^ a = 0` makes paired elements vanish. |
| 05 | [Counting Bits](problems/05_counting_bits/) | DP on bits. `count(i) = count(i / 2) + (i & 1)` — the dynamic-programming view of popcount. |

## Where this fits

Tries appear in autocomplete, in IP routing, and in multi-pattern search (Aho-Corasick generalizes them). Union-Find is the kernel of Kruskal's MST and an alternative way to count islands in module 07. Bit manipulation is the foundation of bitmask DP in module 08 — TSP, assignment, set-cover with `n ≤ 20`. Segment trees generalize the prefix-sum idea from module 01 to the dynamic case where the underlying array changes.

This is the last content module. By the end, every load-bearing proof technique used in the curriculum has been derived once in its canonical home.

# 02 — Hashing

The hash map is the most-used data structure in production software. Almost every system at every scale — caches, databases, compilers, schedulers, the kernel — has at least one hash map sitting at the core of its hot path. Understanding *why* it's O(1) (not just *that* it is) and *when* the worst case bites (and how production systems prevent that) is what this module gives you.

The two master derivations this module owns are unusually load-bearing for the rest of the curriculum:

- **Master derivation #7 — bucket-load argument** ([`notes/01_how_hashing_works.md`](notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)). The expected-O(1) per operation, derived. Cited from every problem README that uses a hash map and from each of the three language guides.
- **Master derivation #8 — adversarial collisions and seed randomization** ([`notes/04_collisions_and_attacks.md`](notes/04_collisions_and_attacks.md#mechanics-with-a-trace--the-2011-attack)). The worst-case O(n) and how production systems prevent it (Python's `PYTHONHASHSEED`, Java's HashMap treeify, Rust's SipHash).

If you skip these two derivations, every "hash table is O(1)" claim in the rest of the curriculum reads as a hand-wave. With them, every `dict[k]` and `unordered_map.find()` carries the right intuition.

## Notes

- [`notes/01_how_hashing_works.md`](notes/01_how_hashing_works.md) — what's actually inside a hash map: bucket array, hash function, collision strategy, load factor, equality function. Owns master derivation #7.
- [`notes/02_using_hash_maps.md`](notes/02_using_hash_maps.md) — eight idioms (set membership, frequency map, group-by, secondary index, memoization, two-pass, prefix-sum-plus-hash, rolling state hash) covering ~95% of hash-map problems.
- [`notes/03_hash_set_vs_map.md`](notes/03_hash_set_vs_map.md) — when to pick set vs map vs sorted-tree variants.
- [`notes/04_collisions_and_attacks.md`](notes/04_collisions_and_attacks.md) — adversarial inputs, the 2011 hash-flood attack, modern defenses. Owns master derivation #8.

## Problems

| # | Problem | Pattern | Key takeaway |
|---|---|---|---|
| 01 | [Group Anagrams](problems/01_group_anagrams/) | Group-by-derived-key | Compute a canonical form, hash it |
| 02 | [Top K Frequent Elements](problems/02_top_k_frequent/) | Frequency map + bucket sort | Bounded-key-range escape from comparison-sort wall |
| 03 | [Longest Consecutive Sequence](problems/03_longest_consecutive/) | Set with start-filter | Only walk from sequence-starts → O(n) |
| 04 | [LRU Cache](problems/04_lru_cache/) | Hash + doubly linked list | Two structures, each O(1), wired together |

## How this module fits in

- The bucket-load argument here is **the** justification used by every hash-map problem in modules 01, 04, 05, 07, 08, 10 — Two Sum, Subarray Sum K, Group Anagrams, hash-based BFS, etc.
- The adversarial-collision discussion is also cited in each language guide's hash-table row, so users know whether the language they're picking randomizes seeds (Python yes, C++ no, JS yes-in-modern-V8).
- The LRU Cache problem is referenced from any later module that touches caching — its hash-plus-linked-list pattern is the foundation for many "two-structures-wired-together" designs.

Read [`01_how_hashing_works.md`](notes/01_how_hashing_works.md) and [`04_collisions_and_attacks.md`](notes/04_collisions_and_attacks.md) carefully. The other two notes and the four problems are downstream of those two.

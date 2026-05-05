# 02 — Hashing

The hash map is the single most-used data structure in production code. Half the algorithms in this curriculum are "do the slow thing, but with a hash map." This module covers the internals so you understand when "O(1) lookup" is true and when it isn't.

You'll see what's actually inside a hash map (a bucket array, a hash function, a collision strategy, a load factor), why the average-case lookup is constant, and what happens in the worst case when an attacker — or a bad hash function — feeds you colliding keys. You'll also pick up the eight idioms that cover almost every hash-map use you'll ever write: set membership, frequency counts, group-by, secondary indexes, memoization, two-pass setup, prefix-sum-plus-hash, and rolling state.

If you skip the internals, every "this is O(1)" claim later in the curriculum will read as a hand-wave. If you read them, every `dict[k]` and `unordered_map.find()` will carry the right intuition.

## Notes — read in this order

1. [`notes/01_how_hashing_works.md`](notes/01_how_hashing_works.md) — what a hash map actually is, and why expected lookup is O(1). The bucket-load argument lives here, and the rest of the curriculum cites it.
2. [`notes/02_using_hash_maps.md`](notes/02_using_hash_maps.md) — the eight idioms. Once you can name the idiom you're using, you'll recognize it on the next problem.
3. [`notes/03_hash_set_vs_map.md`](notes/03_hash_set_vs_map.md) — when you want a set, when you want a map, and when neither — when a sorted tree is what you actually need.
4. [`notes/04_collisions_and_attacks.md`](notes/04_collisions_and_attacks.md) — what goes wrong when keys collide on purpose. Includes the 2011 hash-flood attack and how Python, Java, and Rust each defend against it.

## Problems — what each one teaches you

| # | Problem | What it builds |
|---|---|---|
| 01 | [Group Anagrams](problems/01_group_anagrams/) | The group-by-derived-key reflex: compute a canonical form, hash it, append. |
| 02 | [Top K Frequent Elements](problems/02_top_k_frequent/) | When the key range is bounded, you can beat heap-based top-K with bucket sort. |
| 03 | [Longest Consecutive Sequence](problems/03_longest_consecutive/) | The "only walk from a sequence start" filter that turns O(n²) into O(n). |
| 04 | [LRU Cache](problems/04_lru_cache/) | Two structures wired together — hash map plus doubly linked list — each O(1). The pattern shows up everywhere caching does. |

## Where this fits

The bucket-load argument is the justification for every hash-map use in modules 01, 04, 05, 07, 08, and 10 — Two Sum, Subarray Sum K, Group Anagrams, hash-based BFS, you name it. The collision discussion is cited from each language guide so you know which languages randomize their seeds (Python yes, modern V8 yes, C++ no). And the LRU pattern reappears every time you need two structures cooperating to give you O(1) on operations that neither could give you alone.

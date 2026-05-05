# How A Hash Map Actually Works

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #7 (hash map O(1) expected via bucket-load argument).

## What this concept is

A hash map answers a single question: given a key with potentially-arbitrary structure (a string, an integer, a tuple, a custom object), how do you store and retrieve a value associated with it in constant expected time?

The answer is to **convert the key to an integer** with a hash function, **use that integer modulo the table size to pick a bucket**, and **store the (key, value) pair in the bucket**. Retrieval does the same first two steps and then scans inside the bucket for the matching key. With a hash function that spreads keys evenly across buckets, the expected bucket length is a small constant, so "scan one bucket" stays O(1) regardless of how many entries `n` you have in the table.

This file derives that "expected O(1)" carefully — the [bucket-load argument](#why-o1-expected-the-bucket-load-argument) — and walks through the five components every hash table has, the resize policy that keeps lookups fast, and the relationship between equality and hashing that holds the whole thing together.

## First-principles construction

You're going to build a hash map from primitives. You need:

- An **array of buckets**, initially of some capacity `m` (typically 16). Each bucket can hold zero or more `(key, value)` pairs.
- A **hash function** `h: K → ℤ` that maps any key to a 32- or 64-bit integer. The hash is *deterministic* (same key in, same hash out, every time) and *well-distributed* (a small change in the input produces a big change in the output — the so-called avalanche property).
- A **collision strategy** for when two keys hash to the same bucket. There are two main approaches, and you should know both by their plain-English shape before the names:
  - **Chaining.** Each bucket is a linked list (or a small array). When a new key collides with an existing one, you append it to the bucket's list. Lookups walk the list comparing keys. The downside: each list node is a separate heap allocation, and the CPU has to chase pointers to walk the chain — that's slow because each pointer hop is potentially a cache miss.
  - **Open addressing.** Instead of building a chain off the bucket, you keep everything in one contiguous array. When the bucket you want is taken, you **probe** — try the next slot, then the next, and so on — until you find an empty one. Lookups do the same probe walk. This is fast for the CPU cache because the slots you probe are usually right next to each other in memory. The trade-off is more careful bookkeeping on delete (you typically leave a "tombstone" marker so future probes know to keep going) and a stricter cap on how full the table can get. CPython's `dict` uses open addressing with a randomized probe sequence; Rust's `HashMap` uses Robin Hood hashing, also open addressing. Java's `HashMap` uses chaining.
- A **load factor**, written `α`, defined as `α = n / m`. In plain English: the ratio of stored items to available slots — a measure of how full the table is. When `α` exceeds a threshold (typically `0.75` for chaining, `0.66` for open addressing), the table **resizes**: it allocates a new buckets array of double the size and rehashes every entry into it. Resize is O(n), but it happens infrequently — once every `n / 2` inserts or so — so the amortized insert cost stays O(1). (One resize that costs `n` work, spread over the next `n / 2` cheap inserts, averages to a constant per insert.)
- An **equality function** `eq: K × K → bool`. Two keys can hash to the same bucket; you still need `==` to find the right one within the bucket. The load-bearing rule: `a == b` ⟹ `h(a) == h(b)`. If you violate this, the map can't find a key after you've inserted it.

That's it. Five pieces. Every other detail (Python's open-addressing perturbation, Java's "convert long chains to red-black trees" optimization, V8's hidden-class trick for `Object`) is implementation engineering on top of the same skeleton.

## The invariant

> **At all times, every key `k` currently in the table is stored at the bucket whose index is `h(k) mod m`** (with the collision-strategy-specific resolution within or past that bucket).

When `m` changes during a resize, every key's correct bucket changes too. The resize must rehash every key into the new buckets *before any subsequent operation* runs — otherwise the invariant breaks and lookups silently miss.

## Mechanics with a trace

Build a tiny chained hash map with `m = 4` buckets and a load-factor threshold of `0.75`. Hash function: `h(s) = (sum of character codes) mod m`.

Insert `("alice", 1), ("bob", 2), ("carol", 3)`:

| step | key | char-code sum | bucket = sum mod 4 | bucket state after | n | α |
|---|---|---|---|---|---|---|
| 0 | "alice" | 97+108+105+99+101 = 510 | 2 | bucket 2: [("alice", 1)] | 1 | 0.25 |
| 1 | "bob" | 98+111+98 = 307 | 3 | bucket 3: [("bob", 2)] | 2 | 0.5 |
| 2 | "carol" | 99+97+114+111+108 = 529 | 1 | bucket 1: [("carol", 3)] | 3 | 0.75 |

Now `α = 0.75` triggers a resize to `m = 8`. Rehash all three:

- "alice": 510 mod 8 = 6 → bucket 6
- "bob": 307 mod 8 = 3 → bucket 3
- "carol": 529 mod 8 = 1 → bucket 1

New table (m = 8): buckets 1, 3, 6 occupied; the rest empty. `α = 3/8 = 0.375`. Future inserts stay O(1) until the next resize at α = 0.75.

The trace shows: O(1) per insert most of the time, and the resize cost is paid back by the next half-table-capacity worth of inserts, averaging to O(1) per insert via the [aggregate amortized argument](../../00_foundations/02_complexity.md#aggregate-amortized-analysis).

## Why correct (the equality-hash invariant)

The map's correctness rests on a single rule:

> **`a == b` ⟹ `h(a) == h(b)`.**

Why this is essential: suppose `a == b` but `h(a) ≠ h(b)`. You insert `(a, v)`. The map stores `(a, v)` at bucket `h(a) mod m`. Now you query for `b`. The map computes `h(b) mod m` and looks in *that* bucket — which doesn't contain the entry. The map returns "not found" even though `b == a` and `(a, v)` is sitting in the table. **The map is silently broken.**

The reverse implication does not hold: `h(a) == h(b)` does *not* require `a == b`. That's just a collision. The map handles collisions by storing the key alongside the value in each bucket entry; on lookup it scans the bucket comparing each entry's key to the query with `==` and only returns the value when both the bucket index *and* the key match.

This is also why **mutating a key after insertion is forbidden**: if `k`'s fields change, `h(k)` changes too, but the bucket the entry is stored in is fixed at insert time. The entry now lives in the wrong bucket relative to `h(k_new)`. The key is *lost in the map* — neither `k_new` nor `k_old` finds it.

Python forbids using `list` (mutable) as a `dict` key by raising `TypeError` at insert time. C++ and Java don't enforce this — you can insert a mutable object as a key, mutate it, and silently lose data. Always make hash map keys immutable.

## Why fast — the bucket-load argument <a id="why-o1-expected-the-bucket-load-argument"></a>

**Master derivation #7 — the bucket-load argument for expected O(1).**

Assume the hash function `h` distributes keys *uniformly* across the bucket-index range `[0, m)`. Insert `n` keys. Each key independently lands in a bucket chosen uniformly at random. The expected number of keys in any specific bucket is

```
E[bucket length] = n × Pr[key hashes here] = n × (1/m) = α
```

where `α = n/m` is the load factor.

Each lookup hashes the query key (O(1)) and scans the bucket (length expected `α`). The expected total work is `O(1 + α)` operations.

The resize policy keeps `α` bounded: whenever `α` exceeds a fixed threshold (say `0.75`), you double `m`. This forces `α ≤ threshold = O(1)` permanently. So `O(1 + α) = O(1)` for every operation, on average.

**This is why hash map lookup is O(1): the bucket has constant expected size *because* the resize policy keeps the load factor bounded.** Without the resize, `α` would grow with `n`, and lookups would degrade to O(n).

The argument depends on the uniform-distribution assumption. In practice, this holds for "non-adversarial" inputs with a decent hash function — most strings, most integers, most floats hash to wildly different values. For *adversarial* inputs, the assumption fails — see [`04_collisions_and_attacks.md`](04_collisions_and_attacks.md) (master derivation #8).

**Consumers of this derivation:** every problem in this curriculum that uses a hash map and claims O(n) time on `n` operations. See: [Two Sum](../../01_arrays_strings/problems/01_two_sum/), [Longest Substring](../../01_arrays_strings/problems/05_longest_substring/), [Subarray Sum K](../../01_arrays_strings/problems/06_subarray_sum_k/), [Group Anagrams](../problems/01_group_anagrams/), [LRU Cache](../problems/04_lru_cache/), and many more downstream.

## Variations

**Open addressing.** Instead of a linked list per bucket, all entries live in the buckets array; on collision you probe to the next slot. This saves the per-entry allocation (better cache behavior) but requires careful deletion (tombstones) and stricter load-factor management (typically α ≤ 0.66). CPython's `dict` and Rust's `HashMap` use open addressing.

**Treeify long chains.** When many collisions force a chain longer than a threshold (Java uses 8), convert the chain to a red-black tree. Worst-case bucket lookup becomes `O(log n)` instead of `O(n)`. A second-line defense against [hash flooding attacks](04_collisions_and_attacks.md).

**Robin Hood hashing.** During open addressing, if the new entry has probed further from its "home" bucket than the entry currently in the slot, swap them. This reduces the variance in probe distance and makes lookups more uniform.

**Cuckoo hashing.** Two hash functions; on insert, place at one of two locations; if both are occupied, evict the existing entry to its alternate location. O(1) lookup in the worst case (not just on average), but inserts can fail under adversarial inputs.

These all build on the same skeleton; you choose by trade-off (lookup speed vs. memory vs. delete complexity vs. worst-case guarantees).

## Recognition triggers

- "Have I seen X?" / "what's associated with X?" / "count of X" — hash map.
- O(1) lookup keyed by something — hash map.
- "Group X by Y" — hash map of `Y → list of X`.
- Numeric or arbitrary-shape keys, no need for sorted order — hash map.
- Need sorted iteration / range queries — *not* a hash map; reach for a tree-based map (`std::map`, `SortedDict`).

## Pitfalls

**Mutating a key after insertion.**
*Why:* the entry is stored at `h(k_old) mod m`; after mutation, `h(k_new) ≠ h(k_old)`, so lookups go to the wrong bucket. *What to do:* use immutable keys (tuples instead of lists in Python; never mutate object fields used in `__hash__` after the object is in a map).

**Defining `__eq__` without `__hash__` (Python).**
*Why:* `__eq__` overrides the default identity-based equality; without overriding `__hash__`, the object becomes unhashable (Python 3 actively sets `__hash__ = None` to prevent the silent bug). *What to do:* always define `__eq__` and `__hash__` together. Two objects with `a == b` must have `h(a) == h(b)`.

**Iterator invalidation on rehash (C++).**
*Why:* `std::unordered_map` rehashes when the load factor exceeds 1.0 (default). Rehashing rebuilds the bucket array; iterators into the old buckets become dangling. *What to do:* never keep iterators across an `insert` that might trigger a rehash; re-acquire after the operation.

**Mixing types as keys (JavaScript).**
*Why:* `Object` keys are coerced to strings (`obj[1]` and `obj["1"]` are the same key). `Map` doesn't coerce. *What to do:* use `Map` when key types matter; reserve `Object` for fixed-shape data with string keys.

**Defining a constant `__hash__` for "simplicity."**
*Why:* every object hashes to the same bucket; the dict becomes a linked list; every operation is O(n). The bug never produces *wrong* results, only catastrophically slow ones — production tends to discover it under load. *What to do:* `__hash__` should be cheap *and* well-distributed. For combining multiple fields, hash a tuple: `hash((self.x, self.y))` is the canonical Python pattern.

## Real-world

Every database query plan cache uses a hash table keyed on the canonical-form SQL: when the planner is asked to plan a query, it hashes the SQL string, looks up the cached plan, and reuses it on hit. Cache miss → re-plan and store. Postgres' `pg_stat_statements` extension surfaces these caches.

Compiler **symbol tables** are hash tables: when the compiler encounters `someVariable`, it hashes the name and looks up the variable's declaration. Every modern compiler — `clang`, `gcc`, `rustc`, `javac` — uses a hash table here. The hash function is usually FNV-1a or XXHash, fast and good enough for non-adversarial input.

The Linux kernel's **directory entry cache** (`dcache`) is a hash table keyed on `(parent inode, name)`. When you `cat /etc/hosts`, the kernel hashes `(/, etc)`, looks up the inode for `/etc`; then hashes `(/etc, hosts)`, looks up the inode for `/etc/hosts`. Without `dcache`, every path resolution would hit the disk; with it, hot paths are nanosecond-fast.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #7 — bucket-load argument for expected O(1) — section "[Why fast](#why-o1-expected-the-bucket-load-argument)" above.
- **Uses:** [Aggregate amortized analysis](../../00_foundations/02_complexity.md#aggregate-amortized-analysis) for the resize cost.
- **Sister derivation:** [`04_collisions_and_attacks.md`](04_collisions_and_attacks.md) owns master derivation #8 — adversarial collisions and seed randomization, which explains the worst-case O(n) and how production systems prevent it.

**Problems applying these ideas:** every hash-map-using problem in the curriculum cites this file. Notable: [Two Sum](../../01_arrays_strings/problems/01_two_sum/), [Group Anagrams](../problems/01_group_anagrams/), [LRU Cache](../problems/04_lru_cache/).

**Language-specific implementations:** [`language_guides/python.md`](../../language_guides/python.md) (`dict`), [`language_guides/cpp.md`](../../language_guides/cpp.md) (`std::unordered_map`), [`language_guides/javascript.md`](../../language_guides/javascript.md) (`Map`).

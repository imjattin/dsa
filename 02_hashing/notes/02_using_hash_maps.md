# Hash Map Patterns And Idioms

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

You have a hash map. Now what do you actually *do* with it in a problem? The taxonomy below names the eight idiomatic uses that cover almost every hash-map problem you'll meet, with the load-bearing reason each one works and the conditions under which to reach for it.

The hash map's core power — O(1) expected get/set — is featureless in the abstract. The real skill is mapping a problem's "I need to know X about position Y" to one of the eight shapes below. After that, the hash map is just bookkeeping.

## First-principles construction

Every hash-map use case is one of two questions: *"have I seen X before?"* or *"what's associated with X?"* The eight idioms below specialize these. None of them is a new data structure; each is a different *interpretation* of the (key, value) pair.

## The invariant

The invariant for hash-map usage is shared across all eight idioms: at the top of every iteration of the main loop, the map summarizes some property of *every position seen so far* in the input. The per-idiom interpretation of "summarize" varies, but the temporal scope (positions before the current one) stays the same.

This invariant is what makes "lookup before insert" the universal correctness rule. The lookup probes the map in its summary-of-the-past form; the insert updates it for the next iteration. If you inserted first, the lookup would see the current position, which the invariant excludes.

## Mechanics with a trace — the eight idioms

### 1. "Have I seen this exact value already?" — set membership

You're walking through an array and want to know whether the current value has shown up earlier. Keep a set of values seen so far; before processing each new value, ask the set; then add the value.

```python
seen = set()
for x in arr:
    if x in seen: return True       # found a duplicate
    seen.add(x)
return False
```

**Invariant:** `seen` contains every value from `arr[0..i)` at the top of iteration `i`.

**Use cases:** find any duplicate, validate uniqueness, "first duplicate."

### 2. "How many times does each value appear?" — frequency map

You have a sequence (array, string, stream of events) and want to know how often each distinct value occurs. Build a hash map from value → count: walk the sequence once, incrementing the count for each value as you see it. After the pass, you can answer "most frequent," "appears exactly once," "appears at least K times" in O(1) per query.

```python
from collections import Counter
counts = Counter(arr)               # {value: count}
```

**Use cases:** anagram, mode, top-K-frequent (combined with idiom #5 or with bucket sort), character histograms.

`Counter(arr)` is a one-liner that builds the map in O(n) — internally a `dict` subclass with default 0 (see [`language_guides/python.md`](../../language_guides/python.md) for internals).

### 3. "Which items belong together by some derived property?" — group-by

You have a collection of items and a rule that decides which ones are "the same" (anagrams of each other, points with the same row, users in the same city). Compute a *canonical key* per item, then put items with the same key into the same bucket of a hash map from key → list-of-items.

```python
groups = {}
for s in strings:
    key = ''.join(sorted(s))        # the canonical form is the bucket label
    groups.setdefault(key, []).append(s)
```

**Use cases:** Group Anagrams, "find pairs of equal *something*," graph isomorphism by canonical label.

The choice of *derived key* is the load-bearing decision. For anagrams, the property you're capturing is "same multiset of characters" — sorted string is one canonical form; tuple of character counts is another. Both work; the count-tuple is faster (O(L) vs O(L log L)).

### 4. "I need to look something up by a field that isn't its position." — secondary index

You have a list of objects and you need to fetch one repeatedly by some attribute (`user.id`, `order.uuid`, anything other than position in the list). Without a map, every lookup is an O(n) scan. Build a map from attribute → object once; from then on every lookup is O(1).

```python
by_id = {user.id: user for user in users}    # built once, queried many
record = by_id[some_id]                       # O(1) instead of O(n) scan
```

**Use cases:** in-memory equivalent of a database index. Build-once, query-many.

### 5. "I keep recomputing the same expensive thing." — memoization

You're calling a deterministic function with the same arguments many times (typical of recursive solutions with overlapping subproblems, or of expensive parses or network calls inside a loop). Wrap the function with a cache: on call, check whether the input is already a key; if so, return the cached output; if not, compute, store, and return.

```python
cache = {}
def f(x):
    if x in cache: return cache[x]
    result = compute(x)
    cache[x] = result
    return result

# Or: @functools.lru_cache(None) — see language_guides/python.md
```

**Use cases:** top-down dynamic programming, branch-and-bound with repeated subproblems, web request caches.

### 6. "I can't decide per-position until I've seen the whole input." — two-pass build then query

Some questions can't be answered in one pass because the answer for position `i` depends on data from positions you haven't visited yet. Solution: pass 1 builds the summary; pass 2 walks the input again and uses the summary to answer.

```python
counts = Counter(arr)               # pass 1: build
for x in arr:                       # pass 2: query
    if counts[x] > 1: ...
```

**Use cases:** "find first non-repeating character" (pass 1: counts; pass 2: walk and emit the first count-1), "longest substring with all chars appearing K+ times."

The key insight: the *second pass needs information not available during the first pass*. You can't know "is this the *first* non-repeating?" until you've seen the whole string. Decomposing into build-then-query is often cleaner than trying to do both in one pass.

### 7. "Find a subarray with a target sum / XOR / property." — prefix sums plus hash

You want to find or count subarrays whose sum equals some `k`. A running prefix sum reduces the question "does subarray `arr[i..j]` sum to k?" to "does `prefix[j] - prefix[i] = k`?" — and that's just "have I previously seen a prefix equal to `prefix[j] - k`?", which a hash map answers in O(1).

```python
prefix = 0
seen = {0: 1}                       # seed: empty prefix has sum 0, occurs once
for x in arr:
    prefix += x
    answer += seen.get(prefix - k, 0)
    seen[prefix] = seen.get(prefix, 0) + 1
```

**Use cases:** Subarray sum equals K (with negatives), longest subarray with sum 0, subarrays divisible by K (key is `prefix mod K`).

This is the [prefix-sum-plus-hash idiom from `01_arrays_strings/notes/04_prefix_sums.md`](../../01_arrays_strings/notes/04_prefix_sums.md#mechanics-with-a-trace--subarray-sum-equals-k). The hash sidesteps the [monotonicity requirement](../../01_arrays_strings/notes/03_sliding_window.md#the-monotonicity-requirement) that would disqualify a sliding window for negative-value inputs.

### 8. "Does this window match a target multiset?" — rolling hashable state

You're sliding a window of fixed size over a string and want to know whether the window's contents match some target (an anagram, a permutation, a count vector). Maintain a hashable summary of the window's contents (a frozen tuple of counts, or a rolling polynomial hash) and compare it to the target's summary in O(1).

```python
# Find anagram of t in s — sliding window with count-vector key
counts = tuple([0] * 26)            # immutable to be a hash key
target = tuple(Counter(t).get(chr(i + ord('a')), 0) for i in range(26))
# slide and update counts; compare tuple equality with target
```

**Use cases:** "anagram in string," "repeated substrings of length K" (Rabin-Karp on hashes), "find all permutations of t in s."

The hashable representation of the window's *contents* (not its length or sum) lets you compare windows in O(1) after computing the hash.

## Why correct (the universal lookup-before-insert rule)

Each idiom maintains an invariant of the form "the map summarizes positions before the current one." The lookup phase queries the map in that summary state; the insert phase updates it for the next iteration. The order matters: lookup-before-insert ensures the lookup sees the past, not the present.

Two specific cases where the order matters mechanically:

- **Two Sum.** Look up `seen[target - x]` *before* writing `seen[x] = i`. Otherwise on `nums = [3], target = 6`, the lookup finds the just-inserted `seen[3] = 0` and returns `[0, 0]` — using one index twice.
- **Subarray Sum K with K = 0.** Look up `seen[prefix - 0] = seen[prefix]` *before* doing `seen[prefix] += 1`. Otherwise the lookup finds the just-recorded prefix and counts the empty subarray ending at the current position.

The invariant always says "positions strictly before the current one"; the order is what enforces the *strictly*.

## Why fast — single pass plus O(1) per operation

All eight idioms are **single-pass algorithms** (or two-pass — idiom #6 — where each pass is a single sweep). Each iteration does a constant number of hash operations. Total work: O(n × cost-per-op) = O(n) expected via the [bucket-load argument](01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument).

The only memory cost is the map itself, which holds at most O(distinct-values-seen) ≤ O(n) entries. So all idioms are O(n) time, O(n) space.

## Variations — when to use a fixed array instead

If the keys are small integers in a known bounded range — `[0, 26)` for lowercase English letters, `[0, 128)` for ASCII, `[0, 10⁶]` for small-integer constraint problems — a **fixed-size array** is 5–10× faster than a hash map. Same big-O, much smaller constant.

```python
counts = [0] * 26
for c in s:
    counts[ord(c) - ord('a')] += 1
```

In tight loops, this matters. The reason: array indexing is one CPU instruction; hash-map access is dozens (hash the key, take modulo, dereference the bucket, run the equality check, possibly miss the cache).

## Recognition triggers

- "First duplicate" / "any duplicate" — set membership (idiom #1).
- "K most frequent" / "anagram" / "histogram" — frequency map (#2).
- "Group X by Y" — group-by with a derived key (#3).
- "Look up by ID / name / something other than position" — secondary index (#4).
- "Recursive function with overlapping subproblems" — memoization (#5).
- "Need information from the whole input before deciding per-position" — two-pass (#6).
- "Subarray with sum / XOR / property X" with negatives or arbitrary signs — prefix sums + hash (#7).
- "Match window contents to a target" — rolling state hash (#8).

## Pitfalls

**Forgetting to seed `count[0] = 1` in idiom #7.**
*Why:* the empty prefix has sum 0; without the seed, subarrays *starting at index 0* never get counted. *What to do:* always seed.

**Default-value confusion.**
*Why:* `m[k]` raises `KeyError` in Python's `dict`; returns 0 in `Counter`; returns `undefined` in JS Object lookup; auto-creates the key in `defaultdict`. The semantics differ subtly. *What to do:* pick one approach per language and stick with it. Python: `defaultdict(int)` for counts, `dict.get(k, default)` otherwise.

**Iteration order assumptions (especially across languages).**
*Why:* Python `dict` is insertion-ordered (3.7+); C++ `unordered_map` order is unspecified; Java `HashMap` order is unspecified. *What to do:* never rely on iteration order without checking your language's guarantee.

**Reading a key while writing it (concurrent modification).**
*Why:* Java `HashMap` under concurrent writes can produce infinite loops in older versions. Python's `dict` raises `RuntimeError` if mutated during iteration. *What to do:* don't mutate while iterating; if you must, use the language's concurrent variants (`ConcurrentHashMap`, `OrderedDict.move_to_end`, etc.).

**Mixing key types in a JS Object.**
*Why:* `Object` coerces all keys to strings. `obj[1]` and `obj["1"]` are the same. *What to do:* use `Map` for non-string keys, or stringify intentionally and consistently.

## Real-world

Almost every database uses hash maps internally — buffer pools (caching disk pages), query plan caches (caching parsed plans), result caches (caching query outputs), deduplication during joins. Every web framework uses hash maps for routing tables (path → handler), header storage (name → value), request parameters. Every compiler uses hash maps for symbol tables (name → declaration), type interning (canonical type → instance), constant pools. Every machine-learning runtime uses hash maps for tensor name lookups, op registries, gradient caches.

The hash map isn't just a data structure — it's the **glue** that holds modern software together. Most of the time, when you reach for "have I seen X?" or "what's associated with X?", you've found another instance of one of these eight idioms.

## Cross-references

**Master derivations consumed:**
- [Bucket-load argument](01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) — for the O(1) per operation.

**Sister notes:**
- [`01_how_hashing_works.md`](01_how_hashing_works.md) — what's actually under the hood.
- [`03_hash_set_vs_map.md`](03_hash_set_vs_map.md) — when to pick which.
- [`04_collisions_and_attacks.md`](04_collisions_and_attacks.md) — adversarial inputs.
- [`01_arrays_strings/notes/04_prefix_sums.md`](../../01_arrays_strings/notes/04_prefix_sums.md) — idiom #7 in detail.

**Problems applying these idioms:** [Two Sum](../../01_arrays_strings/problems/01_two_sum/) (#1, #4), [Subarray Sum K](../../01_arrays_strings/problems/06_subarray_sum_k/) (#7), [Group Anagrams](../problems/01_group_anagrams/) (#3), [Top K Frequent](../problems/02_top_k_frequent/) (#2 + heap), [Longest Consecutive](../problems/03_longest_consecutive/) (#1 cleverly), [LRU Cache](../problems/04_lru_cache/) (#4 + linked list).

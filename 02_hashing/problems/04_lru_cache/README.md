# LRU Cache

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Design a data structure with two operations, **`get(key)`** and **`put(key, value)`**, both O(1) amortized. The cache has a fixed capacity. When inserting into a full cache, **evict the least-recently-used entry** (the one not touched by `get` or `put` for the longest time).

**Example:**
```
LRUCache(capacity=2)
put(1, 1)       # cache: {1=1}
put(2, 2)       # cache: {1=1, 2=2}
get(1)          # returns 1, cache: {2=2, 1=1} (1 is now most recent)
put(3, 3)       # 2 is least recently used; evict it. cache: {1=1, 3=3}
get(2)          # returns -1 (not found)
```

## Naive baseline

A plain hash map gives O(1) `get` and `put` — but doesn't track recency. Adding "find the least recently used entry" requires either:

- A timestamp on each entry + a linear scan to find the minimum on eviction — O(n) per `put` when full. **Rejected.**
- A separate sorted-by-recency structure — *but* `get` would then need to update recency in `O(log n)` (move-to-front in a tree-based structure). **Rejected** for the O(1) requirement.

The naive approaches all fail one of the two requirements. The fix is to combine *two* structures, each delivering one of the requirements in O(1).

## The real idea

Two requirements pull in opposite directions:

- **O(1) lookup by key** → hash map.
- **O(1) eviction of least-recently-used** → a list ordered by recency, with O(1) movement to the front.

Combine them: **hash map + doubly linked list**. The hash map maps `key → node pointer`. The doubly linked list stores `(key, value)` nodes in recency order: head = most recent, tail = least recent. The two structures point at the same nodes; updating recency is `O(1)` because the hash gives the node, and a doubly-linked node knows its `prev` and `next` (so removal-and-reinsertion is constant-time).

The doubly-linked-ness is non-negotiable: a singly linked list requires a walk from head to find the predecessor of a node, ruining O(1).

The dummy head/tail sentinels (see [`03_linked_lists/notes/02_dummy_head.md`](../../../03_linked_lists/notes/02_dummy_head.md) — pending rewrite) eliminate edge-case branching for "is this the first/last node?" Every real node always has a `prev` and a `next`.

## Algorithm — operations

```
get(key):
    if key not in map: return -1
    node = map[key]
    move_to_front(node)              # update recency
    return node.value

put(key, value):
    if key in map:
        node = map[key]
        node.value = value
        move_to_front(node)
        return
    if size == capacity:
        lru = tail.prev               # least-recently-used
        remove(lru)
        del map[lru.key]
        size -= 1
    new_node = Node(key, value)
    add_to_front(new_node)
    map[key] = new_node
    size += 1

helpers:
    add_to_front(node):  link node between head and head.next
    remove(node):        node.prev.next = node.next; node.next.prev = node.prev
    move_to_front(node): remove(node); add_to_front(node)
```

Drawing the structure:

```
head <-> A <-> B <-> C <-> tail
        ^                  ^
        most recent        tail.prev = LRU
```

`head.next` is the MRU. `tail.prev` is the LRU. Each operation manipulates pointers in O(1).

## Execution trace — capacity = 2, ops = `put(1,1), put(2,2), get(1), put(3,3), get(2)`

| op | hash map | list (head ↔ ... ↔ tail) | result |
|---|---|---|---|
| init | {} | head ↔ tail | — |
| put(1, 1) | {1: A} | head ↔ A(1,1) ↔ tail | — |
| put(2, 2) | {1: A, 2: B} | head ↔ B(2,2) ↔ A(1,1) ↔ tail | — |
| get(1) | {1: A, 2: B} | head ↔ A(1,1) ↔ B(2,2) ↔ tail (move A) | 1 |
| put(3, 3) | size 2 = cap → evict tail.prev = B(2,2). Remove. Then add C(3,3). {1: A, 3: C} | head ↔ C(3,3) ↔ A(1,1) ↔ tail | — |
| get(2) | 2 ∉ map | (no change) | -1 |

Final: `get` returned 1, then -1 — matching the expected behavior.

## Invariant

> **(Hash map invariant.)** `map[key]` references a node currently in the doubly linked list whose `node.key == key`. Conversely, every node in the list has its `key` mapped in `map`.
>
> **(List invariant.)** Walking from `head.next` to `tail.prev` visits the cache's entries in *most-recent-first* order. `tail.prev` is the LRU; `head.next` is the MRU.

Both invariants are preserved by every operation by simultaneously updating the map and the list.

## Why it works

**Establishment.** Constructor: `head ↔ tail`, empty map. Both invariants hold trivially.

**Preservation by `get`:**
- *Hit:* fetch node from map; move-to-front; return value. The hash mapping is unchanged. The list still contains every cached entry; their order is updated to reflect the new recency.
- *Miss:* return -1, no state change.

**Preservation by `put`:**
- *Existing key:* update value in place; move-to-front. Same correctness as `get`.
- *New key, cache not full:* create node; add to front; insert into map. Both invariants extended by one entry.
- *New key, cache full:* identify `tail.prev` (the LRU) via the list invariant; remove it from the list and from the map (preserving both invariants by reducing the cache by one). Then proceed as the "not full" case.

**Why "remove from BOTH structures."** If we removed from the list but not the map, the map would have a dangling pointer to a no-longer-listed node. If we removed from the map but not the list, the list would contain a node not findable via the map — a memory leak that grows forever. Always update both.

**Why doubly-linked.** Removal of a node `n` from a singly linked list requires walking from head to find `n.prev`, since the node only knows `n.next`. That's O(size) — defeating the O(1) goal. Doubly-linked: `n.prev.next = n.next; n.next.prev = n.prev` — O(1).

**Termination.** Each operation does a finite number of pointer operations.

## Complexity

**Time: O(1) per operation, amortized.** Hash map ops are O(1) expected (per [bucket-load argument](../../notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)); list ops (insertion at front, deletion from anywhere given a pointer) are O(1).

**Space: O(capacity).** The list and map each hold at most `capacity` entries; each entry has constant overhead.

## Library calls used

- **Python `dict`** — open-addressing hash table with random seed; O(1) average get/set/in/del. The choice of `dict` over `OrderedDict` here is deliberate — we manage recency manually with the doubly-linked list. (See "OrderedDict shortcut" below.)
- **Python `__slots__`** on the `Node` class — prevents per-instance `__dict__` allocation, saving memory for many cached nodes. Optional but standard.
- **C++ `std::unordered_map<int, Node*>`** — chained hash table; pointers to heap-allocated `Node` objects. O(1) average.
- **C++ raw pointers for prev/next** — `std::list` could be used, but raw pointers + manual sentinel nodes are the textbook implementation; cleaner for the "dummy head/tail" pattern.
- **JavaScript `Map`** — engine-defined hash table; O(1) average. Combined with a hand-rolled doubly-linked-list implementation.

### OrderedDict shortcut (Python)

`collections.OrderedDict` is essentially "hash map + doubly linked list" — exactly the structure this problem demands. With `OrderedDict.move_to_end(key)` (O(1)) and `OrderedDict.popitem(last=False)` (O(1) — pop the *least* recently inserted), the entire LRU implementation reduces to ~10 lines:

```python
class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.cache = OrderedDict()
    def get(self, key):
        if key not in self.cache: return -1
        self.cache.move_to_end(key)
        return self.cache[key]
    def put(self, key, value):
        if key in self.cache:
            self.cache.move_to_end(key)
        elif len(self.cache) == self.cap:
            self.cache.popitem(last=False)
        self.cache[key] = value
```

Worth knowing for interviews — but interviewers often want to see you implement the hash + doubly-linked-list version from scratch, since that's the *reusable insight*. The `OrderedDict` version hides the structure.

## Recognition signals

- "Implement cache with capacity X" / "evict the X-th most recently used."
- O(1) get and put → hash map + linked list is the standard answer.
- "LRU" / "MRU" / "LFU" — different eviction policies built on the same skeleton.

## Pitfalls

**Forgetting to remove the evicted key from the map.**
*Why:* the map keeps a dangling pointer; future lookups hit it and return stale data. *What to do:* always update both structures together; consider wrapping `remove(node)` to also `del map[node.key]`.

**Updating the value but forgetting move-to-front on `put` of an existing key.**
*Why:* the value is current but recency is stale. The next eviction may target this entry incorrectly. *What to do:* every `put` and `get` of an existing key triggers move-to-front.

**Using a singly linked list "for simplicity."**
*Why:* singly-linked node removal is O(n). The whole O(1) requirement collapses. *What to do:* doubly-linked. Always.

**Forgetting the sentinel head and tail.**
*Why:* without them, every operation needs to handle "is this the first?" / "is this the last?" specially. The code becomes 2× longer and bug-prone. *What to do:* `head.next = tail; tail.prev = head` in the constructor; never compare against `null`.

**Confusing capacity with size.**
*Why:* capacity is the limit; size is the current count. Eviction triggers when `size == capacity` and we're inserting a *new* key. *What to do:* check `size` before insert; only evict when size *would exceed* capacity.

## Real-world

LRU is **everywhere** in production systems. Some examples:

- **OS page cache.** When physical RAM fills with cached file pages, the kernel evicts least-recently-used pages to make room. Linux uses an *approximation* of LRU (the "active/inactive list") for performance, but the conceptual model is LRU.
- **Database buffer pools.** Postgres' shared buffers, MySQL's InnoDB buffer pool — both maintain an LRU list of disk pages currently in memory.
- **CDN cache eviction.** Cloudflare and Akamai use LRU (and variants like LFU and ARC) to decide which cached objects to drop when local storage fills.
- **Browser back-forward cache.** Firefox and Chrome cache rendered pages in an LRU order — the reason pressing "back" is instant for recently-visited pages and slow for older ones.
- **Function memoization with bounded cache** (`functools.lru_cache(maxsize=128)`) — exact same data structure, used to cache function return values with bounded memory.

The LRU pattern is so universal that "LRU" has become engineering shorthand for "evict the oldest thing."

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

# Bit Manipulation — Tricks And Patterns

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Every integer is stored in binary — a sequence of 0s and 1s. Bitwise operations act on all bits simultaneously in a single CPU instruction. The tricks in this file replace explicit loops with single operations — sometimes turning O(n) into O(1).

A 64-bit integer is a fixed-size array of 64 booleans. The operators AND, OR, XOR, NOT compare two such arrays bit-position by bit-position, in parallel, in one instruction. That's where the speed comes from: 64 boolean operations for the price of one.

The tricks split into three families:

1. **Set encoding.** Represent a subset of `{0, 1, ..., 63}` as a single integer. Insert/remove/check are `|`, `& ~`, and `& 1 <<`. This is the basis of **bitmask DP** — see [`08_dynamic_programming/notes/03_classic_patterns.md`](../../08_dynamic_programming/notes/03_classic_patterns.md#power-tool--bitmask-dp).
2. **Algebraic tricks.** XOR is its own inverse: `a ⊕ b ⊕ b = a`. That fact alone gives you O(n) time, O(1) space algorithms for "find the unique element." `x & -x` isolates the lowest set bit (relies on two's complement, which we'll explain).
3. **Compact-state algorithms.** Bloom filters, Fenwick trees, bit-parallel string matching.

This file is the catalog. For each trick: the recipe, an explanation of *why* it works at the bit level, and the canonical use case.

## First-principles construction — the operators

| Operator | Meaning |
|---|---|
| `x & y` | bitwise AND; bit set iff both operands have it set |
| `x \| y` | bitwise OR; bit set if either operand has it |
| `x ^ y` | bitwise XOR; bit set if exactly one operand has it |
| `~x` | bitwise NOT; flip every bit |
| `x << k` | left shift by k (= multiply by 2^k) |
| `x >> k` | right shift by k (= divide by 2^k for non-negatives) |

**Two's complement.** Most languages (C, C++, Java, JavaScript bitwise ops, Python's fixed-width modes) represent negative numbers as `-x = ~x + 1`. That formula has a useful consequence: `x` and `-x` agree exactly on the lowest set bit and on no higher bit — which is exactly what `x & -x` exploits below.

## The invariant

> **Each bit position is independent.** Bitwise operators apply pointwise across all bits; the result's i-th bit depends only on the operands' i-th bits.

That independence is what lets the CPU do all 64 in parallel.

## Mechanics with a trace — the killer tricks

### 1. Set / clear / toggle / test bit `i`

```
set:    x | (1 << i)
clear:  x & ~(1 << i)
toggle: x ^ (1 << i)
test:   (x >> i) & 1
```

Trace: `x = 0b1010` (= 10). Set bit 0: `0b1010 | 0b0001 = 0b1011` = 11.

Why each one works at the bit level. `1 << i` is "all zeros except bit i." OR-ing forces that bit to 1 (a 1 in either operand makes the result 1). AND-ing with `~(1 << i)` (all ones except bit i) keeps every other bit and zeros out bit i. XOR with `1 << i` flips just bit i (XOR with 0 is identity, XOR with 1 flips). Right-shifting bit i to position 0 and ANDing with 1 isolates whether it was set.

### 2. Count set bits (popcount)

```python
def popcount(x):
    count = 0
    while x:
        x &= x - 1                            # clear the lowest set bit
        count += 1
    return count
```

The trick is `x & (x - 1)` — it clears the lowest set bit of `x`. Why: subtracting 1 from `x` borrows from the lowest set bit, turning that bit into 0 and turning all the (previously zero) trailing bits below it into 1s. ANDing with the original `x` keeps only the bits that *both* `x` and `x-1` agree on — that's all bits *above* the lowest set bit. The lowest set bit and everything below it become 0.

Trace: `x = 0b1100`. `x - 1 = 0b1011`. `x & (x - 1) = 0b1000`. The bit at position 2 (the lowest set bit) is gone.

This is **Brian Kernighan's algorithm** — runtime is O(set bits), much faster than O(64) for sparse `x`.

Modern CPUs have a `POPCNT` instruction; languages expose it: Python `int.bit_count()`, C++ `__builtin_popcount`, JavaScript via polyfills.

### 3. Isolate the lowest set bit

```
x & -x
```

Why this works. In two's complement, `-x = ~x + 1`. Suppose the lowest set bit of `x` is at position `k`: bit `k` is 1, bits below `k` are all 0. Flipping with `~x` makes bit `k` a 0 and bits below `k` all 1s. Adding 1 then propagates a carry through that all-1s tail until it hits the 0 at position `k`, leaving bit `k` set and everything below it 0 again. So `-x` agrees with `x` exactly at position `k`. ANDing keeps only that bit.

Trace: `x = 0b1010`. The lowest set bit is at position 1. `-x = 0b...11110110` (in two's complement; the high bits don't matter for the AND). `x & -x = 0b0010` — the bit at position 1, isolated.

Used in Fenwick trees (BIT) for the "next index" calculation.

### 4. XOR cancellation

```
a ^ a = 0     # any value XOR'd with itself cancels
a ^ 0 = a     # XOR with 0 is identity
```

XOR is also commutative and associative, so the order of XORs doesn't matter. Suppose every element of an array appears twice except one. XOR them all together: each duplicated pair cancels to 0, the unique element survives.

```python
def find_single(nums):
    result = 0
    for x in nums: result ^= x
    return result
```

Concrete trace: `nums = [4, 1, 2, 1, 2]`. Compute step by step:
- start: `0`
- `0 ^ 4 = 4`
- `4 ^ 1 = 5`
- `5 ^ 2 = 7`
- `7 ^ 1 = 6` (the second `1` cancels the first inside)
- `6 ^ 2 = 4` (the second `2` cancels the first inside)

Result: 4 — the unique element. O(n) time, O(1) space, no hash set needed.

### 5. Power-of-two check

```python
def is_power_of_two(x):
    return x > 0 and (x & (x - 1)) == 0
```

A power of two has exactly one bit set. `x & (x - 1)` clears the lowest set bit; if that was the *only* set bit, the result is 0.

### 6. Iterate subsets of a mask

```python
sub = mask
while sub > 0:
    # process sub
    sub = (sub - 1) & mask
# include the empty subset:
# process 0
```

Why this works. `sub - 1` flips the lowest set bit of `sub` to 0 and turns trailing zeros to 1s (same borrow-pattern as before). ANDing with `mask` keeps only bits that are also in `mask` — so you stay within the universe of `mask`. The sequence enumerates all subsets of `mask` in decreasing numerical order, with no repeats, ending at 1; appending the empty subset (0) afterwards covers the last one.

Used in bitmask DP variants like "best partition into K subsets."

## Why fast — bitwise ops are O(1) at the hardware level

Each bitwise operator is one CPU instruction operating on a full register (64 bits at a time). Compare:

- Hash set membership: ~100 ns per op (with cache miss).
- Boolean array: ~3 ns per op (cache friendly, but one bit per byte).
- Bitmask: ~1 ns per op, 64 bits per word.

For tight inner loops with small bounded sets, bit manipulation is roughly 100× faster than a hash set and uses 8× less memory than a boolean array.

## Variations — bitmask DP

The killer use case. State: a bitmask representing "which subset of K items is in the partial solution." Transitions: bit-set or bit-clear operations.

Concrete small example — TSP for 4 cities, distances `dist[u][v]`:

State `f[mask][u]` = minimum cost to start at city 0, visit exactly the cities in `mask`, and end at city `u`. The mask is 4 bits — bit `i` set means "city `i` has been visited."

Initialization: `f[0b0001][0] = 0` (visited only city 0, ended at city 0).

Transition: for each `mask`, for each city `u` already in `mask`, for each city `v` not yet in `mask`:

```
f[mask | (1 << v)][v] = min(f[mask | (1 << v)][v], f[mask][u] + dist[u][v])
```

Final answer: `min over u of f[0b1111][u] + dist[u][0]` (visit all four, return to start).

The general code:

```python
def tsp(n, dist):
    INF = float('inf')
    f = [[INF] * n for _ in range(1 << n)]
    f[1][0] = 0                                  # start at city 0
    for mask in range(1 << n):
        for u in range(n):
            if not (mask >> u) & 1: continue     # u must be in mask
            for v in range(n):
                if (mask >> v) & 1: continue     # v must not be in mask
                f[mask | (1 << v)][v] = min(
                    f[mask | (1 << v)][v],
                    f[mask][u] + dist[u][v])
    return min(f[(1 << n) - 1][u] + dist[u][0] for u in range(n))
```

State space: O(2^n × n). Transitions: O(n). Total: O(2^n × n²) — tractable for n ≤ 20 because each bitmask state fits in one machine word and the bit operations are O(1).

## Recognition triggers

- "Subset of small (≤ 20) elements" → bitmask.
- "Find the unique element with others appearing twice" → XOR.
- "Power of two" / "single set bit" → `x & (x - 1) == 0`.
- "Count bits / Hamming weight" → `bit_count` or Kernighan's.
- "Compact state representation in tight loops" → bitmask + bit ops.

## Pitfalls

**Confusing `&` (bitwise AND) with `&&` (logical AND).**
*Why:* in C++, `x & 1 == 1` parses as `x & (1 == 1) = x & 1` because `==` binds tighter than `&`. The expression evaluates to `x & 1`, not "is the low bit 1."
*What to do:* parenthesize: `(x & 1) == 1`.

**Sign extension on right shift.**
*Why:* in Java, `>>` preserves the sign bit (arithmetic shift); `>>>` doesn't. In C, `>>` on signed integers is implementation-defined. In Python, integers are arbitrary precision, so `>>` on negatives behaves differently from fixed-width languages.
*What to do:* for unsigned-style work, use unsigned types in C/C++/Java, or mask explicitly (`x & 0xFFFF_FFFF`) before shifting in Python.

**`1 << 31` overflow in signed 32-bit.**
*Why:* the literal `1` is a 32-bit `int` in C++/Java; shifting into the sign bit overflows. JavaScript bitwise operators force int32, so `1 << 31` returns -2147483648.
*What to do:* `1L << 31` (C++/Java), `BigInt(1) << 31n` (JavaScript), or just `1 << 31` in Python (no overflow).

**Forgetting two's complement when expecting unsigned semantics.**
*Why:* `-x` and `~x + 1` are equal in two's complement but unsigned arithmetic differs.
*What to do:* in JavaScript, use `BigInt` for ≥ 32-bit unsigned, or mask `& 0xFFFFFFFF`.

**`x & -x` on `x = 0`.**
*Why:* returns 0, but mathematically there's no "lowest set bit" of 0. Code that interprets the result as a bit position will misbehave.
*What to do:* check `x != 0` first.

## Real-world

**CPU instruction sets** include native bit-manipulation: `POPCNT` (count set bits), `BSF` (bit scan forward), `LZCNT` (leading-zero count). Compilers generate these for the corresponding high-level operations.

**Bloom filters** use bit arrays for memory-efficient set membership (false positives possible, no false negatives). Used in Cassandra, BigTable, HBase.

**Compression algorithms** (Huffman, arithmetic coding) operate at the bit level — the encoded stream is a bit sequence read and emitted via bit operations.

**Permission systems** (Unix's `chmod 755`, file-system access flags) encode permissions as bit fields.

**Database column-store engines** use bitmap indexes for fast filter evaluation: each distinct value has a bitmap of "which rows have this value." `WHERE x = 'a' AND y = 'b'` becomes a bitwise AND of two bitmaps.

**Network packet flags** (TCP's SYN/ACK/FIN, IP fragmentation flags) are bit fields read with bitwise operators.

## Cross-references

**Master derivations consumed:**
- None directly; bit manipulation is its own primitive layer.

**Sister notes:** [`01_trie.md`](01_trie.md), [`02_union_find.md`](02_union_find.md), [`04_segment_tree.md`](04_segment_tree.md).

**Module 08 reference:** [Bitmask DP](../../08_dynamic_programming/notes/03_classic_patterns.md#power-tool--bitmask-dp) is the most-impactful use of bit manipulation in DP.

**Problems applying these ideas:** [`04_single_number`](../problems/04_single_number/), [`05_counting_bits`](../problems/05_counting_bits/).

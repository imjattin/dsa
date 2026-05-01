# Bit Manipulation — Tricks And Patterns

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

Integers, treated as fixed-size bit arrays, support O(1) set-membership operations on up to 64 elements (one int = 64 bits). Bitwise AND/OR/XOR/NOT are *parallel* across all bits — one CPU instruction processes 64 bits at once.

Bit manipulation enables three families of tricks:

1. **Set encoding.** Represent a subset of `[0, 64)` as one int. Insert/remove/check via `|`, `& ~`, `& 1 <<`. Used in **bitmask DP** ([`08_dynamic_programming/notes/03_classic_patterns.md`](../../08_dynamic_programming/notes/03_classic_patterns.md#power-tool--bitmask-dp)) for problems with `n ≤ 20`.
2. **Algebraic tricks.** XOR is its own inverse: `a ⊕ b ⊕ b = a`. Used to find the unique element when others appear twice. `x & -x` isolates the lowest set bit (relies on two's complement representation).
3. **Compact-state algorithms.** Bloom filters, Fenwick trees, GCD-based bit-tricks.

This file is the catalog. Each trick has the bit-arithmetic recipe, the *why* (often relying on two's-complement representation), and the canonical use case.

## First-principles construction — the operators

| Operator | Meaning |
|---|---|
| `x & y` | bitwise AND; bit set iff both |
| `x \| y` | bitwise OR; bit set if either |
| `x ^ y` | bitwise XOR; bit set if exactly one |
| `~x` | bitwise NOT; flip every bit |
| `x << k` | left shift by k (= multiply by 2^k) |
| `x >> k` | right shift by k (= divide by 2^k, for non-negatives) |

**Two's complement.** Negative integers in most languages (C, C++, Java, Python's `int.to_bytes` mode, JS bitwise) use two's complement: `-x = ~x + 1`. This means `x` and `-x` differ in all bits except the lowest set bit — a fact the `x & -x` trick exploits.

## The invariant

> **Each bit position is independent.** Bitwise operators apply pointwise to all bits; the result's i-th bit depends only on the operands' i-th bits.

This independence is what makes bit manipulation parallel and fast.

## Mechanics with a trace — killer tricks

### 1. Set / clear / toggle / test bit `i`

```
set:    x | (1 << i)
clear:  x & ~(1 << i)
toggle: x ^ (1 << i)
test:   (x >> i) & 1            # or: x & (1 << i) != 0
```

Trace: `x = 0b1010 (= 10)`, set bit 0 → `0b1010 | 0b0001 = 0b1011 = 11`.

### 2. Count set bits (popcount)

```
def popcount(x):
    count = 0
    while x:
        x &= x - 1                            # clear the lowest set bit
        count += 1
    return count
```

`x & (x − 1)` clears the lowest set bit. Why: subtracting 1 from `x` borrows from the lowest set bit, turning it to 0 and turning the trailing zeros into 1s. ANDing with `x` clears the lowest set bit and the trailing zeros (which weren't set in `x`).

Trace: `x = 0b1100`. `x − 1 = 0b1011`. `x & (x − 1) = 0b1000`. Lowest set bit (the `100`) cleared.

This is **Brian Kernighan's algorithm** — O(set bits), much faster than O(64) for sparse `x`.

Modern CPUs have a `POPCNT` instruction; languages expose it: Python `int.bit_count()`, C++ `__builtin_popcount`, JS via `popcnt` polyfills.

### 3. Isolate the lowest set bit

```
x & -x
```

Why this works: in two's complement, `-x = ~x + 1`. The lowest set bit of `x` (say at position `k`) becomes the highest set bit of `~x + 1`'s carry chain — bits below `k` in `~x` are all 1; adding 1 propagates the carry up to position `k`, leaving bit `k` set and all lower bits 0. ANDing with `x` keeps only bit `k`.

Trace: `x = 0b1010`. `-x = 0b...11110110` (in two's complement, infinite leading 1s for negative). `x & -x = 0b0010` (the lowest set bit, at position 1).

Used in Fenwick trees (BIT) for the "next index" calculation.

### 4. XOR cancellation

```
a ^ a = 0
a ^ 0 = a
```

If every element except one appears twice in an array, the XOR of all elements is the unique one (everything else cancels in pairs):

```python
def find_single(nums):
    result = 0
    for x in nums: result ^= x
    return result
```

O(n) time, O(1) space. Beautiful.

### 5. Power-of-two check

```
def is_power_of_two(x):
    return x > 0 and (x & (x - 1)) == 0
```

Powers of two have exactly one bit set. `x & (x − 1)` clears the lowest set bit; if that's the only bit, the result is 0.

### 6. Iterate subsets of a mask

```python
sub = mask
while sub > 0:
    # process sub
    sub = (sub - 1) & mask
# include the empty subset:
# process 0
```

Why this works: `sub - 1` flips the lowest set bit of `sub` to 0 and turns trailing zeros to 1s; ANDing with `mask` keeps only the bits we care about. Iterating `(sub − 1) & mask` enumerates all subsets of `mask` in decreasing order.

Used in bitmask DP variants (e.g., "TSP variant: best partition into K subsets").

## Why fast — bitwise ops are O(1) at the hardware level

Each bitwise operator is one CPU instruction operating on a full register (64 bits). Compared to:
- Hash set membership: ~100 ns per op (with cache miss).
- Boolean array: ~3 ns per op (cache friendly but one bit per byte).
- Bitmask: ~1 ns per op, 64 bits per word.

Bit manipulation gives a 100× speedup over hash sets and an 8× memory reduction over boolean arrays. For tight inner loops with small bounded sets, it's the right choice.

## Variations — bitmask DP

The killer use case. State: a bitmask representing "which subset of K items is in the partial solution." Transitions: bit-set / bit-clear operations.

```python
# TSP — minimum tour through all cities (n ≤ 20)
def tsp(n, dist):
    INF = float('inf')
    f = [[INF] * n for _ in range(1 << n)]
    f[1][0] = 0                                  # start at city 0
    for mask in range(1 << n):
        for u in range(n):
            if not (mask >> u) & 1: continue
            for v in range(n):
                if (mask >> v) & 1: continue
                f[mask | (1 << v)][v] = min(f[mask | (1 << v)][v], f[mask][u] + dist[u][v])
    return min(f[(1 << n) - 1][u] + dist[u][0] for u in range(n))
```

State space: O(2^n × n). Transitions: O(n). Total: O(2^n × n²). Tractable for n ≤ 20.

## Recognition triggers

- "Subset of small (≤ 20) elements" → bitmask.
- "Find the unique element with others appearing twice" → XOR.
- "Power of two" / "single set bit" → `x & (x − 1) == 0`.
- "Count bits / hamming weight" → `bit_count` or Kernighan's.
- "Compact state representation in tight loops" → bitmask + bit ops.

## Pitfalls

**Confusing `&` (bitwise AND) with `&&` (logical AND).**
*Why:* in C++, `x & 1 == 1` due to operator precedence reads as `x & (1 == 1) = x & 1`. *What to do:* parenthesize: `(x & 1) == 1`.

**Sign extension on right shift.**
*Why:* in Java, `>>` is arithmetic (preserves sign); `>>>` is logical. In Python, `>>` is arithmetic but Python ints are arbitrary precision. In C, `>>` on signed is implementation-defined. *What to do:* for unsigned bit-shift work, use unsigned types (C/C++/Java); in Python, use bitwise mask (`x & 0xFFFF_FFFF`) before shifting.

**`1 << 31` overflow in signed 32-bit.**
*Why:* `1` is `int`; `1 << 31` overflows into the sign bit. *What to do:* `1L << 31` (C++/Java) or `1 << 31` (Python, no overflow).

**Forgetting two's complement when expecting unsigned semantics.**
*Why:* `-x` in unsigned arithmetic gives a different result than in signed. JS bitwise operators force int32; `1 << 31` in JS returns -2147483648. *What to do:* use `BigInt` in JS for ≥ 32-bit unsigned, or mask `& 0xFFFFFFFF`.

**`x & -x` on `x = 0`.**
*Why:* returns 0; mathematically there's no "lowest set bit" of 0. *What to do:* check `x != 0` before using.

## Real-world

**CPU instruction sets** include native bit-manipulation: `POPCNT` (count set bits), `BSF` (bit scan forward), `LZCNT` (leading-zero count). Modern compilers generate these for high-level operations.

**Bloom filters** use bit arrays for memory-efficient set membership (false positives, no false negatives). Used in Cassandra, BigTable, HBase.

**Compression algorithms** (Huffman, arithmetic coding) operate at the bit level — the entire "encoded stream" is a bit sequence read and emitted via bit operations.

**Permission systems** (Unix's `chmod 755`, file-system access flags) encode permissions as bit fields.

**Database column-store** engines use **bitmap indexes** for fast filter evaluation: each distinct value has a bitmap of "which rows have this value." `WHERE x = 'a' AND y = 'b'` becomes a bitwise AND of two bitmaps.

**Network packet flags** (TCP's SYN/ACK/FIN flags, IP fragmentation flags) are bit fields read with bitwise operators.

## Cross-references

**Master derivations consumed:**
- None directly; bit manipulation is its own primitive layer.

**Sister notes:** [`01_trie.md`](01_trie.md), [`02_union_find.md`](02_union_find.md), [`04_segment_tree.md`](04_segment_tree.md).

**Module 08 reference:** [Bitmask DP](../../08_dynamic_programming/notes/03_classic_patterns.md#power-tool--bitmask-dp) is the most-impactful use of bit manipulation in DP.

**Problems applying these ideas:** [`04_single_number`](../problems/04_single_number/), [`05_counting_bits`](../problems/05_counting_bits/).

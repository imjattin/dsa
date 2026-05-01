# Counting Bits

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given an integer `n`, return an array `result` of length `n + 1` where `result[i]` is the number of `1` bits in the binary representation of `i` (the *Hamming weight* of `i`).

**Example:** `n = 5` → `[0, 1, 1, 2, 1, 2]`. (`0 = 0b0` → 0 bits; `1 = 0b1` → 1 bit; `2 = 0b10` → 1; `3 = 0b11` → 2; `4 = 0b100` → 1; `5 = 0b101` → 2.)

## Naive baseline

For each `i ∈ [0, n]`, count the bits via a 32-iteration loop or [Brian Kernighan's algorithm](../../notes/03_bit_manipulation.md). O(n × log n). For `n = 10⁵`, that's `10⁵ × 17 ≈ 2 × 10⁶` ops — fast enough, but the **DP version achieves O(n)** by reusing previous results.

## The real idea

**DP on bits.** For any `i`:
- The bits of `i` are the bits of `i // 2` shifted right *plus* the lowest bit of `i`.
- So `count_bits(i) = count_bits(i // 2) + (i & 1)`.

This is a single-table linear DP. Each `result[i]` reads `result[i // 2]` (smaller index) and adds 0 or 1.

```python
def count_bits(n):
    result = [0] * (n + 1)
    for i in range(1, n + 1):
        result[i] = result[i // 2] + (i & 1)
    return result
```

## Execution trace — `n = 5`

| i | i // 2 | result[i // 2] | i & 1 | result[i] |
|---|---|---|---|---|
| 0 | — | — | — | 0 (base) |
| 1 | 0 | 0 | 1 | 0 + 1 = 1 |
| 2 | 1 | 1 | 0 | 1 + 0 = 1 |
| 3 | 1 | 1 | 1 | 1 + 1 = 2 |
| 4 | 2 | 1 | 0 | 1 + 0 = 1 |
| 5 | 2 | 1 | 1 | 1 + 1 = 2 |

Output: `[0, 1, 1, 2, 1, 2]`. ✓

## Invariant

> **At the top of iteration `i`, `result[j]` is the popcount of `j` for all `j < i`.**

The recurrence reads only `result[i // 2]` (which is `< i`), so the iteration order (1 to n) is correct.

## Why it works

**Recurrence correctness.** `i // 2` is `i` with the lowest bit dropped (right shift by 1). Its popcount is the popcount of `i`'s upper bits. Add `i & 1` (the lowest bit) to get `i`'s full popcount.

Formally: `i = 2 × (i // 2) + (i mod 2)`. The bits of `i` are `(bits of i // 2) shifted left by 1` followed by `i mod 2`. Popcount adds: `popcount(i) = popcount(i // 2) + (i mod 2)`.

**Termination.** Loop runs `n` times; each iteration is O(1).

## Complexity

**Time: O(n).** Single pass; constant work per element.
**Space: O(n)** for the output (required by the problem).

## Library calls used

- `i & 1` — bitwise AND with 1 extracts the lowest bit.
- `i // 2` — integer division. Equivalent to `i >> 1`.

In Python, `int.bit_count()` (since 3.10) gives a single integer's popcount in O(1) at the hardware level. The DP approach beats `[i.bit_count() for i in range(n+1)]` because the DP shares work across consecutive integers; the per-integer popcount doesn't.

## Recognition signals

- "Compute popcount for every integer in a range" → DP on bits.
- "Hamming weight" / "number of set bits" / "binary 1-count" → bit-manipulation tricks ([`03_bit_manipulation.md`](../../notes/03_bit_manipulation.md)).
- "Count bits with O(1) per query" → built-in popcount or 8-bit lookup table.

## Pitfalls

**Using a per-integer popcount loop.**
*Why:* O(n × log n) instead of O(n). For competitive judges with tight limits, the difference matters. *What to do:* the DP one-liner.

**Wrong recurrence direction.**
*Why:* `result[i] = result[i // 2] + ...` reads a *smaller* index; iterating `i` from 1 upward is correct. Reversing the iteration would read 0 (uninitialized) instead. *What to do:* iterate forward.

**Confusing `i & 1` with `i & (i - 1)`.**
*Why:* `i & 1` is the lowest bit of `i`; `i & (i - 1)` clears the lowest set bit. Both useful, different roles. *What to do:* match the trick to the operation needed.

**Variant: `result[i] = result[i & (i - 1)] + 1` (Brian-Kernighan-style).**
*Why:* equivalent recurrence, also O(n). The "+1" reflects "clear the lowest set bit and add 1." Either recurrence works. *What to do:* whichever is clearer.

## Real-world

**Hamming-weight popcount** is a hardware instruction on modern CPUs (`POPCNT` in x86, `CNT` in ARM). For algorithms that operate on small integer sets via bitmasks (bitmask DP, bloom filter cardinality, hardware-accelerated set operations), popcount is *the* operation; this DP is the software fallback for batch popcount.

**Compression algorithms** (Huffman, arithmetic coding) compute symbol-frequency-based bit lengths; popcount ofsubsets is part of the Markov-model evaluations.

**Cryptographic primitives** (S-boxes, mixing functions) use popcount as a measure of differential propagation.

**Database column-store engines** with bitmap indexes count "how many rows match this filter" via popcount over the bitmap. With multi-column predicates, the result is `popcount(bitmap1 & bitmap2 & ...)`.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

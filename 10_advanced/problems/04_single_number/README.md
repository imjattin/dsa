# Single Number

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Every element in `nums` appears *twice* except for one element which appears *once*. Find the single element. **Required: O(n) time, O(1) space.**

**Example:** `nums = [4, 1, 2, 1, 2]` → `4`.

## Naive baseline

Hash map of counts; return the one with count 1. O(n) time, **O(n) space** — disqualified by the "O(1) space" constraint.

Sort and walk; consecutive duplicates pair up; the unique one is alone. O(n log n) time, O(1) space (in-place sort) — but slower than O(n).

**Both rejected**: the constraint demands O(n) time *and* O(1) space.

## The real idea

**XOR cancellation.** Two key facts about XOR (`^`):
1. `a ^ a = 0` (XOR with itself is zero).
2. `a ^ 0 = a` (XOR with zero is identity).
3. XOR is *commutative* and *associative*: order of operations doesn't matter.

Therefore: XOR-ing all elements together cancels every pair. The unique element remains.

```python
def single_number(nums):
    result = 0
    for x in nums:
        result ^= x
    return result
```

That's the algorithm. Three lines. O(n) time, O(1) space.

## Execution trace — `nums = [4, 1, 2, 1, 2]`

| step | x | result before | result after |
|---|---|---|---|
| 0 | 4 | 0 | 4 |
| 1 | 1 | 4 | 4 ^ 1 = 5 |
| 2 | 2 | 5 | 5 ^ 2 = 7 |
| 3 | 1 | 7 | 7 ^ 1 = 6 |
| 4 | 2 | 6 | 6 ^ 2 = 4 |

Final: 4. ✓

The pairing of 1 and 1 cancels them out (their XOR is 0); the pairing of 2 and 2 cancels. Only 4 (the loner) is left.

## Invariant

> **At the top of iteration `i`, `result` is the XOR of all elements in `nums[0..i)`.** By XOR's associativity and commutativity, this is the same as XOR-ing in any order — and pairs of duplicates cancel.

## Why it works

**XOR's algebraic structure.** XOR is associative (`(a ^ b) ^ c = a ^ (b ^ c)`) and commutative (`a ^ b = b ^ a`). So XOR-ing all elements gives the same result regardless of order.

Group the elements by value. Each pair contributes `v ^ v = 0` to the total. The unique element contributes itself. The total is `0 ^ 0 ^ … ^ unique = unique`.

**Why O(1) space.** A single integer accumulator — `result`. No hash, no array.

**Why O(n) time.** Single pass.

**Termination.** Single loop over `n` elements.

## Complexity

**Time: O(n).** Single pass.
**Space: O(1).** One accumulator.

## Library calls used

None. Just the `^` operator.

## Recognition signals

- "Find the unique element where others appear in pairs" → XOR.
- "Find the element that appears odd times when others appear even" → XOR (same idea).
- "Bitwise tricks for set / multiset operations" → XOR / AND / OR.

For variants:
- "Each element appears 3 times except one (appears once)" → bit-counting modulo 3 per bit position.
- "Two unique elements among pairs" → XOR all (gives `a ^ b`); use a set bit to partition into two groups; XOR each group separately.

## Pitfalls

**Using `+` or `-` instead of `^`.**
*Why:* `a + a + b - a - a = b` arithmetically, but accumulating via `+` overflows for large inputs (a billion 32-bit values can overflow a 32-bit accumulator). XOR has no overflow concept and works for any int range. *What to do:* always XOR.

**Forgetting that 0 is the XOR identity.**
*Why:* initializing `result = nums[0]` works for non-empty `nums` but is one less iteration; cleaner to initialize `result = 0`. *What to do:* `result = 0` is the canonical pattern.

**Using a hash set, then realizing the constraint forbids O(n) space.**
*Why:* the natural first-instinct (`set` of seen elements; flip on each occurrence) is O(n) space. *What to do:* check the constraint; if O(1) space is required, XOR is the answer.

**Trying to handle "every appears N times except one" with naive XOR.**
*Why:* XOR cancels in pairs (mod 2). For N = 3, you need bit-level mod-3 counting. *What to do:* for the "except one" variant with arbitrary N, count each bit position modulo N.

## Real-world

**Error-correcting codes** use XOR-based parity bits to detect single-bit errors. Same algebraic structure: XOR sums detect anomalies.

**Cryptography** uses XOR pervasively (one-time pads, stream ciphers). The `a ^ a = 0` property makes XOR a perfect "reversible mix."

**Network checksums** (CRC-32, Adler-32) are XOR-based; transmitted data plus checksum XORs to a known value if uncorrupted.

**RAID-5** redundancy uses XOR across disk blocks: any one disk's data can be recovered as the XOR of the others. The arithmetic identity is exactly the "single number" trick at storage scale.

The XOR cancellation pattern shows up wherever you need to detect "what's different" or "what's left after cancellation."

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

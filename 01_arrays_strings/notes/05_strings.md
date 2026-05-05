# Strings

> Conforms to `TEMPLATES/module_note.md`.

## What this concept is

A string is, almost always, an array of fixed-size code units (bytes in C and C++; UTF-16 code units in JavaScript and Java; Unicode code points in Python 3). That "almost always" hides three forces that make strings *not* behave like a generic array:

1. **Immutability.** In Python, Java, and JavaScript, the bytes inside a string can't be modified after creation. Every "modification" is a new allocation.
2. **Encoding.** A "character" the user perceives may be one byte, one code point, two code points (a surrogate pair), or seven code points (an emoji with skin-tone modifiers and a zero-width-joiner family). For an interview, you ignore this; for production text processing, you can't.
3. **A standard library that knows about both** — concatenation, search, formatting, normalization. The library is significantly larger than for generic arrays because the structure has more invariants to exploit.

The performance traps in DSA-style string code almost always come from (1): misunderstanding what `s += c` costs in an immutable-string language. The correctness traps in production string code almost always come from (2): assuming `s[i]` returns "the i-th user character." Most of this note is about (1); the "Unicode" pitfalls cover (2).

## First-principles construction

A string in C is a sequence of `char` (one byte) terminated by a `0` byte. `strlen` is O(n) — it walks until it finds the terminator. `s[i]` is O(1) — it indexes the byte array directly.

Python 3 strings store each character as a fixed-width code unit, but the width is chosen per-string at creation: 1 byte if all characters fit in Latin-1, 2 bytes if all fit in UCS-2, 4 bytes otherwise. That's why `s[i]` is O(1) — every character is the same width *within one string* — even though the string supports arbitrary Unicode. The cost: re-encoding when concatenating strings of different widths.

JavaScript strings are UTF-16 by language spec. `s[i]` returns the i-th UTF-16 *code unit*, not the i-th *character*. For BMP characters, those are the same; for code points outside the BMP (most emoji), one character is two code units (a *surrogate pair*), so `s[i]` may return half a character.

Across all four languages, the **character indexing operation is O(1)** because the underlying storage is a fixed-width array of code units. That's what arrays buy you, even for strings.

### Why immutability?

You might wonder why Python, Java, and JavaScript made strings immutable in the first place. Two reasons:

1. **Interning for fast comparison.** When strings are immutable, the runtime can guarantee that two equal string literals share the same object in memory. Comparing two string keys in a hash table can short-circuit on `==` (pointer equality) and skip the byte-by-byte check entirely. Java's String pool and Python's small-string interning rely on this.
2. **Safety in shared references.** A string passed to a function or stored as a hash map key can't be mutated out from under you by another piece of code. No need for defensive copies; no thread-safety concerns on read paths. With mutable strings, every defensive program ends up doing `new String(s)` everywhere.

The price you pay is the copy-on-modify rule below.

## The invariant

> **An immutable-string mutation is a copy.** `s + t` allocates a new buffer of length `len(s) + len(t)` and copies both contents. `s[i:j]` allocates a new buffer of length `j − i` and copies the slice. There is no in-place edit.

This copy-on-modify rule is the entire reason "build a string in a loop with `+=`" goes quadratic in Python, Java, and JavaScript. The rule is unavoidable in an immutable-string language: the alternative would be to leak the old buffer or to share it with mutation propagating, and either of those breaks the safety guarantees that motivate immutability in the first place.

## Mechanics with a trace — the `+=` quadratic { #mechanics-with-a-trace--the--quadratic }

> What is the total cost of building a length-`n` string by appending one character at a time?

```python
s = ""
for c in chars:
    s += c
```

Each `+=` allocates a new string of length `len(s) + 1` and copies the old contents (`len(s)` chars) plus the new char. Costs by iteration:

| iteration | len(s) before | bytes copied |
|---|---|---|
| 0 | 0 | 1 |
| 1 | 1 | 2 |
| 2 | 2 | 3 |
| … | … | … |
| n−1 | n−1 | n |

Total: `1 + 2 + 3 + … + n = n(n+1)/2 = Θ(n²)`. For `n = 10⁵` that's `5 × 10⁹` bytes copied — multiple seconds wasted on a "single line of code."

The fix is to collect chunks in a *mutable* container (a list / array) and concatenate once:

```python
parts = []
for c in chars:
    parts.append(c)              # amortized O(1) — see 01_array_internals.md
result = "".join(parts)          # one O(n) pass
```

Total: O(n) for the appends (by [dynamic-array doubling](01_array_internals.md#why-fast--and-the-dynamic-array)) + O(n) for the final `join` = **O(n) total.** For the same `n = 10⁵`, this is microseconds.

Java's solution is `StringBuilder` (a wrapper around a `char[]` with the same doubling discipline). C++'s `std::string` is mutable, so `s += c` is genuinely O(1) amortized — equivalent to `vector::push_back`. The hazard exists only in immutable-string languages, but it exists *severely*.

### Why CPython sometimes optimizes `+=` away (and you still shouldn't rely on it)

CPython's implementation peeks at the reference count of `s`: if the refcount is 1 (no other reference exists), the interpreter may resize the buffer in place and avoid the copy. That makes the bad pattern look fine on small benchmarks. On any modern Python that doesn't make this optimization (PyPy, IronPython, Jython, or CPython with a non-trivial reference graph), the quadratic cost comes back full force. **Treat the optimization as not existing.** Use the join idiom.

## Why correct (the join works)

`"".join(parts)` is implemented as: walk `parts` once to compute the total length `n = Σ len(p)`; allocate one buffer of size `n`; walk `parts` again, copying each into its slot. Two passes, O(n) work, one allocation.

Why this is exactly equivalent to "concatenate all parts in order": the result buffer's bytes are filled by the second walk in the same order as the parts list. There's no behavioral difference from `parts[0] + parts[1] + … + parts[k-1]` — only a cost difference, because the in-order chained `+` reallocates after every step.

## Why fast (the join + the dynamic-array doubling)

Two things combine. The list `parts` grows by [dynamic-array doubling](01_array_internals.md#why-fast--and-the-dynamic-array) — appending `n` characters costs O(n) total, averaged out to O(1) per append. The final `join` is one pass over `parts` of total length `n`, also O(n). Sum: O(n) for the entire build. That's the whole story; there's no O(n log n) hiding in the details.

## Variations — common string idioms

**Frequency map** for anagrams, sliding-window-with-counts, most-common-char.

```python
counts = {}
for c in s:
    counts[c] = counts.get(c, 0) + 1
```

For ASCII-only inputs, a fixed array of size 26 (lowercase) or 128 (full ASCII) beats a hash map by a constant factor — no hashing, no resizing, two CPU instructions per increment. The constant factor matters for tight inner loops; the big-O cost is the same.

**Anagram check / grouping** by canonical key. Two strings are anagrams if and only if their character multisets match. Three implementations, in order of typical use:

1. Sort each string; compare. O(L log L) per string.
2. Build a count tuple (e.g., a length-26 tuple); compare. O(L) per string.
3. Use the count tuple (or sorted string) as a hash-map key for grouping. O(L) per string + O(1) expected per lookup.

(2) and (3) avoid the comparison-sort wall ([Ω(n log n)](../../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts)) by using a counting representation; it's a scaled-down version of the same trick that lets bucket sort beat comparison sort under restricted inputs.

**Palindrome check** by opposite-ends two pointers. Detailed correctness in [`02_two_pointers.md`](02_two_pointers.md). For "valid palindrome ignoring punctuation" — same skeleton, with a `skip` step inside the loop; for "palindrome with one deletion allowed" — same skeleton, with a recursive call when a mismatch is encountered.

**Substring vs subsequence.** *Substring* is contiguous; *subsequence* preserves order but allows gaps. Substring problems usually fit sliding-window or string-matching algorithms (KMP, Z-function, Boyer-Moore, Rabin-Karp — all O(n + m)). Subsequence problems usually fit DP (LCS, LIS, edit distance — see module 08). Mixing them up sends you searching for the wrong tool.

## Recognition triggers

- "Anagram" / "permutation of" → frequency map.
- "Substring with property X" → sliding window (if X moves in one direction as the window grows) or string-matching algorithm.
- "Subsequence" → DP, almost always.
- "Build a result string in a loop" → `parts.append`; `"".join(parts)`. Never `+=` in an immutable-string language.
- "Find a pattern in a text in linear time" → KMP / Z-function / Boyer-Moore / Rabin-Karp; the standard library's `find` / `indexOf` is competitive on most inputs.
- "Many prefix queries" → trie ([`10_advanced/notes/01_trie.md`](../../10_advanced/notes/01_trie.md)).

## Pitfalls

**`s += c` in a loop.**
*Why:* immutable-string copy-on-modify (see the trace above). *What to do:* `parts.append(c); … "".join(parts)`.

**`s[i]` is not "the i-th character."**
*Why:* in JavaScript and Java, `s[i]` (or `s.charAt(i)`) is the i-th UTF-16 code unit. Most emoji are two code units (surrogate pairs), so `s[5]` for a string containing emoji may be a high-surrogate alone. Comparing to a literal character or splitting at `i` then breaks. *What to do:* if the input is guaranteed ASCII (most LeetCode), don't worry. For real text: in JS, iterate via `for (const ch of s)` (which yields code points); in Java, use `s.codePointAt(i)` and `Character.charCount`.

**`sorted(s)` returns a list, not a string.**
*Why:* Python's `sorted` is generic over iterables and always returns a list. *What to do:* `''.join(sorted(s))` if you want the string back.

**Treating Unicode `len(s)` as "number of characters the user sees."**
*Why:* a single user-perceived character (a "grapheme cluster") may be many code points: `🇺🇸` is two regional-indicator code points; `é` may be one precomposed code point or two (`e` + combining-acute). *What to do:* if you have to count user-perceived characters, use a grapheme-cluster library (`unicodedata` + a state machine in Python, ICU in C++, `Intl.Segmenter` in modern JS). If the problem says "lowercase English letters," ignore this entirely.

**Using `s.split` and rejoining when an in-place modification would be cheaper.**
*Why:* `split` allocates a list of substrings, each a copy. A targeted `replace` may skip the list. *What to do:* profile first; this is rarely the bottleneck. The first three pitfalls catch the actual bugs.

## Real-world

Postgres' `text` type is stored as a length-prefixed byte array; the planner can index into it in O(1). Comparison with collation-sensitive locales is genuinely expensive (a `strcoll` per pairwise comparison can dominate sort costs on string columns), which is why production systems often switch to "collation-free" `text` columns when sortable equality is all that's needed.

V8 implements strings as a *rope* — a tree of substrings — when concatenations dominate. `s + t` in JS doesn't necessarily allocate `len(s) + len(t)` bytes; it may allocate a small node pointing at `s` and `t`, deferring the actual copy until something needs the materialized characters. That makes naive `+=` *less* catastrophic in JS than in Python (which has no rope optimization), but the worst case is still quadratic, and any operation that materializes the rope (comparison, regex search) flushes the deferred copies in one O(n²) hit.

Modern text editors (VS Code, Atom's now-deprecated TextBuffer, Xi-Editor) use **piece tables** or **gap buffers** to make insert and delete in the middle of a multi-megabyte file O(log n), avoiding the O(n) cost of an immutable-string `s = s[:i] + c + s[i:]`. Same problem (string mutation), different scale, different data-structural answer.

## Cross-references

**Master derivations consumed:**
- [Dynamic-array doubling](01_array_internals.md#why-fast--and-the-dynamic-array) — for why `parts.append + "".join` is O(n).
- [Comparison-sort lower bound](../../00_foundations/02_complexity.md#why-n-log-n-is-the-wall-for-comparison-sorts) — for why anagram-by-counts beats anagram-by-sort.

**Problems applying these ideas:** [`02_valid_palindrome`](../problems/02_valid_palindrome/) (two pointers + character classification), [`02_hashing/problems/01_group_anagrams`](../../02_hashing/problems/01_group_anagrams/) (canonical-key grouping), [`05_longest_substring`](../problems/05_longest_substring/) (sliding window over chars), [`08_minimum_window`](../problems/08_minimum_window/) (sliding window with a count map and a "satisfied" counter), [`02_hashing/problems/02_top_k_frequent`](../../02_hashing/problems/02_top_k_frequent/) (frequency map + bucket sort).

**Pattern-specific notes:** [`02_two_pointers.md`](02_two_pointers.md), [`03_sliding_window.md`](03_sliding_window.md), and (later in the curriculum) [`10_advanced/notes/01_trie.md`](../../10_advanced/notes/01_trie.md) for prefix-heavy string structures.

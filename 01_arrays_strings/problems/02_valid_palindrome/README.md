# Valid Palindrome

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a string `s`, return `true` if it is a palindrome after (a) lowercasing all letters and (b) ignoring all non-alphanumeric characters. Otherwise return `false`.

**Example:** `s = "A man, a plan, a canal: Panama"` → `true`. (After cleaning: `"amanaplanacanalpanama"`, which reads the same forward and backward.)

## Naive baseline

Build a cleaned, lowercased copy of `s`, then check whether the copy equals its reverse. O(n) time but **O(n) extra space** for the cleaned string and another O(n) for the reverse (or one O(n) buffer if you check the reverse via in-place comparison). Correct, simple, but allocates two strings worth of memory we don't need. **Rejected** because the two-pointer version achieves O(1) extra space without ever materializing the cleaned string.

## The real idea

Walk two pointers from the two ends of `s` toward the middle. At each step, advance each pointer past non-alphanumeric characters (those don't participate in the palindrome check), then compare the characters they land on, lowercased. Mismatch → not a palindrome. Match → both pointers move inward and the loop continues. The string is a palindrome iff the loop reaches the middle without finding a mismatch.

We never copy the string. The two pointers carry all the state we need: position from the left, position from the right, and the cleaning is done lazily by the "skip" steps.

## Algorithm

```python
def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True
```

## Execution trace — `s = "A man, a plan"`

| left | right | s[left] | s[right] | skip? | compare (lowercased) | match? | action |
|---|---|---|---|---|---|---|---|
| 0 | 12 | `A` | `n` | both alnum | `a` vs `n` | **no** | return `False` |

That trace shows the *failure* path (the example string is not a palindrome). For a successful palindrome trace, `s = "Aba!"`:

| left | right | s[left] | s[right] | skip? | compare | match? |
|---|---|---|---|---|---|---|
| 0 | 3 | `A` | `!` | right not alnum, advance → 2 | — | — |
| 0 | 2 | `A` | `a` | both alnum | `a` vs `a` | **yes** → `left=1`, `right=1` |

Loop guard `left < right` now false; return `True`. Two iterations, one skip, one compare, one return.

## Invariant

> **At the top of every outer-loop iteration, the substring already-checked from each side matches its mirror in the other side after cleaning** — i.e., the original `s` cleaned to `[0, original_left_position)` equals the reverse of `s` cleaned to `(original_right_position, n)`.

The invariant tracks "every character we've already retired from consideration was confirmed to mirror its counterpart." When the pointers meet, every cleaned character has been confirmed → the whole cleaned string is a palindrome.

This is the standard opposite-ends two-pointer invariant from [`02_two_pointers.md`](../../notes/02_two_pointers.md), specialized: the candidate range starts as `[0, n − 1]` and shrinks by 1 from each side per matched pair (or more, when skips happen).

## Why it works

**Establishment.** Before the loop, no characters have been compared; the "already-checked-on-both-sides" prefix/suffix are empty. The invariant holds vacuously.

**Preservation.** At iteration start, the invariant holds. The inner skip loops advance `left`/`right` past non-alphanumeric characters — these don't participate in the palindrome and so don't break the invariant. The compare step then lowercases and compares the two alphanumeric characters at `left` and `right`. If they differ, the cleaned string cannot be a palindrome (the algorithm correctly returns `False`). If they match, we move both pointers inward; the cleaned-prefix and cleaned-suffix each grow by exactly one matched character, so the invariant still holds.

**Consequence.** When the loop exits with `left ≥ right`, the cleaned characters from `[0, left)` and `(right, n − 1]` together cover the entire cleaned string (every alphanumeric character is to the left of `left` or to the right of `right` once the pointers meet or cross). The invariant says they mirror each other → the cleaned string equals its reverse → palindrome.

**Why "skip *both* before comparing" is correct.** If we skipped only one side, we might compare a non-alphanumeric (which we should ignore) against an alphanumeric. Skipping both sides simultaneously ensures each compare is between two alphanumerics, which is the only kind of comparison the cleaned-string definition cares about.

**Termination.** Each iteration either returns or strictly shrinks the candidate range (by at least 1 on each side; skips only shrink further). The monovariant `right − left` is non-negative and strictly decreases per iteration → loop terminates in at most `n / 2` iterations.

## Complexity

**Time: O(n).** The outer loop runs at most `n / 2` times. Each iteration does some skipping plus one compare. The skips look nested but they aren't quadratic: across the *entire run*, each character can be skipped at most once (`left` only advances; `right` only retreats), so the total skip work summed over all iterations is ≤ `n`. Total: `n / 2` outer iterations + ≤ `n` skip-advances + at most `n / 2` compares = O(n). This is the [aggregate amortized argument](../../../00_foundations/02_complexity.md#aggregate-amortized-analysis) for nested-but-budget-bounded loops.

**Space: O(1).** Two integer pointers, and per-iteration scratch for lowercase conversion. No allocations proportional to `n`. The "cleaned string" never materializes.

## Library calls used

- **Python `str.isalnum()` / `str.lower()`** — methods on the built-in `str` (CPython's per-string-fixed-width Unicode array; both methods iterate the input in O(L), but here L = 1, so O(1)). See [`language_guides/python.md`](../../../language_guides/python.md).
- **C++ `std::isalnum` / `std::tolower`** — locale-aware character classification from `<cctype>`; they accept `int` and have undefined behavior on negative `char` (which is signed on most platforms), so we cast to `unsigned char` first. O(1) per call. See [`language_guides/cpp.md`](../../../language_guides/cpp.md).
- **JavaScript regex `/[a-zA-Z0-9]/`** — V8 compiles the regex once when the literal is parsed; per-test cost is O(1) for a fixed-size character class against a single-character string. **Note:** in a hot loop, `ch.charCodeAt(0)` ranges would be faster — the regex is chosen here for clarity, not speed. See [`language_guides/javascript.md`](../../../language_guides/javascript.md).

## Recognition signals

- "Palindrome" / "reads the same forwards and backwards" → opposite-ends two-pointers.
- "Ignore X kinds of characters" → add a skip step inside the loop, don't preprocess into a new string.
- "Allow at most K mismatches / one deletion" → same skeleton with branching at mismatch (recurse / track mismatch budget); the framework is unchanged.

## Pitfalls

**Skipping only on one side.**
*Why:* if you skip non-alphanumerics from `left` but compare immediately without skipping from `right`, you might be comparing `'a'` with `'!'`. *What to do:* always run both inner skip loops before the compare.

**Forgetting to advance pointers after a successful compare.**
*Why:* if both characters match, you must advance *both* (else infinite loop). *What to do:* always pair the compare with the post-compare `left += 1; right -= 1`.

**Using a regex with the global flag (`/g`) inside the loop in JS.**
*Why:* a `/g` regex carries hidden state (`lastIndex`); successive `.test()` calls would not behave as point-tests. *What to do:* don't use `/g` for per-character classification — or use `.includes` / character-code arithmetic instead.

**Locale-dependent case-folding.**
*Why:* in Turkish locale, `'I'.toLowerCase()` returns `'ı'` (dotless i), not `'i'`. Most LeetCode-style problems assume English; for international text, use `String.prototype.toLowerCase('en')` explicitly. *What to do:* unless the problem specifies locale, assume English and document the assumption.

## Real-world

URL canonicalization in browsers and CDNs uses a similar two-side scan to compare URL components for equality (case-insensitive scheme, host) without allocating a normalized copy of the URL. The input arrives as a byte buffer; the comparison walks each side from the start, matching ranges, allocating nothing.

DNA sequence palindrome detection in bioinformatics uses an extended version of this pattern, where a "match" is between complementary base pairs (`A-T`, `G-C`) rather than equal characters — same pointer skeleton, different compare.

Compiler diagnostics that point at "did you forget a closing quote?" walk forward and backward from the cursor with a similar opposite-ends discipline to find the nearest balanced delimiter.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

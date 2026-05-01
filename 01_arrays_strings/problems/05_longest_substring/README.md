# Longest Substring Without Repeating Characters

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a string `s`, return the length of the longest contiguous substring containing no repeated characters.

**Example:** `s = "abcabcbb"` → `3` (the substring `"abc"`).

## Naive baseline

For each starting index `l`, extend `r` while the substring `s[l..r]` has no duplicate; record the length and continue. O(n²) time, O(min(n, σ)) space (where σ is the alphabet size — 128 for ASCII, ~10⁶ for full Unicode). Correct, but the inner extension restarts from scratch every time `l` advances by one. We can do better by reusing the work.

## The real idea

A [sliding window](../../notes/03_sliding_window.md) over `s`, maintaining the invariant *"the current window `s[left..right]` has no duplicate characters."* Extend `right` one step at a time. When extending introduces a character already in the window, advance `left` past the previous occurrence of that character — *exactly that far, not further* — to restore the invariant. Record the window length after each restoration.

The implementation trick: store `last_seen[c] = the latest index where c appeared`. When `s[right]` collides (`c` is in `last_seen` *and* its recorded index is `≥ left`, meaning the occurrence is still inside the window), jump `left` to `last_seen[c] + 1`. The "still inside the window" check is what handles "previously-seen characters that have already fallen off the left side" — those don't break the invariant, so don't move `left`.

## Algorithm

```python
def length_of_longest_substring(s):
    last_seen = {}                                  # char → most recent index
    left = 0
    best = 0
    for right, c in enumerate(s):
        if c in last_seen and last_seen[c] >= left:  # collision *inside* window
            left = last_seen[c] + 1                  # jump left past it
        last_seen[c] = right
        best = max(best, right - left + 1)
    return best
```

The single trickiest line is `if c in last_seen and last_seen[c] >= left:`. Without the `>= left` clause, you'd incorrectly jump `left` *backward* when revisiting a character that already left the window — breaking both the invariant and the "left only advances" guarantee.

## Execution trace — `s = "abcabcbb"`

| right | c | last_seen[c] | last_seen[c] ≥ left? | new left | last_seen after | window | length | best |
|---|---|---|---|---|---|---|---|---|
| 0 | a | — | — | 0 | `{a:0}` | `"a"` | 1 | 1 |
| 1 | b | — | — | 0 | `{a:0, b:1}` | `"ab"` | 2 | 2 |
| 2 | c | — | — | 0 | `{a:0, b:1, c:2}` | `"abc"` | 3 | 3 |
| 3 | a | 0 | 0 ≥ 0 ✓ | 1 | `{a:3, b:1, c:2}` | `"bca"` | 3 | 3 |
| 4 | b | 1 | 1 ≥ 1 ✓ | 2 | `{a:3, b:4, c:2}` | `"cab"` | 3 | 3 |
| 5 | c | 2 | 2 ≥ 2 ✓ | 3 | `{a:3, b:4, c:5}` | `"abc"` | 3 | 3 |
| 6 | b | 4 | 4 ≥ 3 ✓ | 5 | `{a:3, b:6, c:5}` | `"cb"` | 2 | 3 |
| 7 | b | 6 | 6 ≥ 5 ✓ | 7 | `{a:3, b:7, c:5}` | `"b"` | 1 | 3 |

Result: 3.

## Invariant

> **At the top of every iteration, the substring `s[left..right − 1]` (inclusive of `left`, exclusive of `right`) contains no repeated characters, and `last_seen[c]` for any `c` in this substring equals the current index of `c` within it.**

This is the standard sliding-window invariant from [`03_sliding_window.md`](../../notes/03_sliding_window.md), specialized: the property is *no-duplicates* and the state is the `last_seen` map.

## Why it works

**Establishment.** At iteration 0, `left = 0`, `right = 0`, the substring `s[0..−1]` is empty. The invariant holds vacuously.

**Preservation.** Suppose the invariant holds at the top of an iteration, with the window being `s[left..right − 1]`. We process `s[right] = c`:

- *If `c ∉ last_seen` or `last_seen[c] < left`:* the new window `s[left..right]` does not contain `c` before (the only previous occurrence, if any, is to the left of `left`, outside the window). The invariant holds for the extended window.
- *If `c ∈ last_seen` and `last_seen[c] ≥ left`:* the new window would contain a duplicate. We advance `left` to `last_seen[c] + 1`, which is exactly past the previous in-window occurrence. The new window `s[last_seen[c] + 1..right]` no longer contains the prior `c`, and the only `c` in it is the one just added at `right`. Other characters in the new window are unchanged from a subwindow of the old one, which had no duplicates. The invariant holds.

In both cases, after updating `last_seen[c] = right`, the map's invariant (any `c` in the window is mapped to its in-window index) holds.

**Consequence.** When the loop terminates, every prefix of `s` ending at some `right` has been considered, and for each `right`, the window `[left, right]` is the *longest* duplicate-free substring ending at `right`. (Why "longest": any window `[l, right]` with `l < left` would contain the duplicate that forced `left` to its current position, so it's invalid.) Therefore `best = max over right of (right − left + 1)` is the length of the longest duplicate-free substring overall.

**Why the `>= left` clause is essential.** Consider `s = "abba"`. After processing `'a'`, `'b'`, `'b'`, the state is `last_seen = {a: 0, b: 2}`, `left = 2`. At `right = 3` (`c = 'a'`), without `>= left`, the algorithm would set `left = last_seen['a'] + 1 = 1`, *moving `left` backward*. The invariant breaks (the window `s[1..3] = "bba"` contains a duplicate `b`), and the answer would be miscomputed. The `>= left` clause restricts `left`-jumps to occurrences still *inside* the current window, preserving the "left only advances" guarantee.

**Termination.** `right` advances `n` times. The loop terminates in `n` outer iterations.

## Complexity

**Time: O(n).** The outer loop runs `n` times. Each iteration does one hash lookup, one comparison, possibly one assignment to `left` (still O(1)), one hash insert, one max. All O(1) expected ([bucket-load argument](../../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument)). Note: there is *no* nested loop here — the `left = last_seen[c] + 1` jump is one operation, replacing the `while`-shrink that other sliding-window problems need. Total: O(n).

**Space: O(min(n, σ)).** The `last_seen` map holds at most `min(n, σ)` entries, where σ is the alphabet size (128 for ASCII, larger for Unicode). For LeetCode's typical ASCII inputs, this is bounded by 128 → effectively O(1) constant.

## Library calls used

- **Python `dict`** — open-addressing hash table with random seed; O(1) average get/set/in. ([why](../../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument))
- **C++ `std::unordered_map`** — chained hash table; O(1) average; iterators invalidate on rehash (not relevant here since we don't keep iterators across modifications).
- **JavaScript `Map`** — engine-defined hash table with real key identity; O(1) average. **Note:** in V8, `Map` is faster than `{}` for non-string keys and avoids the [string-coercion gotcha](../../../language_guides/javascript.md#map-vs-object) we'd otherwise hit if the input had numeric-looking characters used as keys.

## Recognition signals

- "Longest contiguous substring (or subarray) with property X" → sliding window when X is monotone (extending right cannot satisfy a previously-broken invariant).
- "No repeats" / "all unique" / "at most K distinct" → window-with-state-map; the state may be a count, a presence set, or a last-seen map.
- The "jump left to a specific index" trick (versus a `while`-shrink) applies when *one specific character* causes the violation, and we know exactly how far past its previous position `left` must move.

## Pitfalls

**Forgetting the `last_seen[c] >= left` guard.**
*Why:* without it, `left` can jump backward, and the invariant breaks. *What to do:* always include the guard. The cleanest mental model is "left can only advance; the jump must respect that."

**Storing booleans instead of indices in the seen-map.**
*Why:* a boolean `seen` set tells you *that* `c` was in the window, but to *advance left correctly* you need to know *where*. Without the index, you fall back to a `while`-shrink that decrements `left` one at a time — still O(n) amortized, but slightly more code and a different shape.
*What to do:* either store indices and do the jump, or use a `while`-shrink with a count map. Don't mix the two — picking one shape and applying it consistently is the cleanest.

**Updating `last_seen[c]` *before* the `left`-jump check.**
*Why:* you'd compare `c`'s just-recorded index to `left`, which would always pass (`right ≥ left`), and you'd jump `left` to `right + 1`, collapsing the window every step. *What to do:* lookup-then-update. Same "check before record" pattern as Two Sum and subarray-sum-K — same reason.

**Using a plain object `{}` in JS.**
*Why:* numeric-looking string characters might collide with prototype properties or trigger string-coercion edge cases. Modern V8 mitigates this for pure-ASCII strings, but it's not guaranteed. *What to do:* use `Map`. Always, when the keys are runtime-determined and don't need to interop with JSON.

## Real-world

The "longest run with no duplicates in a sliding window over a stream" pattern shows up in **stream-deduplication systems**: a Kafka consumer wants to detect "longest streak of unique event-IDs in the last `n` events," which is exactly this algorithm with character → event-ID. Production implementations use a fixed-size hash map plus a bounded queue (a "ring buffer of seen IDs"), which approximates infinite memory while bounding the worst-case lookup table size.

In **bioinformatics**, finding the longest *primer*-like substring of a DNA sequence (the longest contiguous run with no nucleotide repeated) uses this exact sliding window. Because the alphabet is 4 (`A`, `C`, `G`, `T`), the inner data structure can be a fixed-size array of length 4, removing the hash-table constant entirely.

In **lexer / tokenizer design**, "longest valid identifier starting at this character" runs a similar sliding window over the character stream, with the invariant being "characters seen so far are all valid in an identifier." The window grows until a violation, then the lexer emits the token.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

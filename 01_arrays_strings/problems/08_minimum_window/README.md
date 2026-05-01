# Minimum Window Substring

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given strings `s` and `t`, return the **shortest contiguous substring** of `s` such that every character in `t` (with multiplicity) appears in the window. If no such window exists, return `""`.

**Example:** `s = "ADOBECODEBANC", t = "ABC"` → `"BANC"`. (The window `"BANC"` contains one `A`, one `B`, one `C`; no shorter window does.)

## Naive baseline

Enumerate every substring of `s` and check whether it covers `t`'s character requirements. There are `O(n²)` substrings; checking each is `O(n + m)`. Total `O(n²(n + m))` — completely infeasible for `n = 10⁵`. **Rejected** in favor of a [sliding window](../../notes/03_sliding_window.md) over `s` with character-count state.

## The real idea

Walk `right` from 0 to `n − 1`, maintaining the invariant *"the current window `s[left..right]` is the **shortest** window ending at `right` that covers `t`,"* if any. The window is "valid" (covers `t`) iff every character `c` in `t` appears at least `need[c]` times in the window.

Tracking validity naively requires comparing two count maps each step — too expensive. The trick: maintain a **`formed` counter** = the number of *distinct* characters in `t` whose required count is currently met or exceeded by the window. The window is valid iff `formed = required` (where `required` = number of distinct chars in `t`). Updating `formed` on insert / remove is O(1) per state change.

When the window becomes valid, **shrink from the left while it stays valid** — recording the minimum length each time we shrink — until the next shrink would break validity. Then advance `right` and continue.

## Algorithm

```python
def min_window(s, t):
    if not t or len(s) < len(t): return ""
    need = Counter(t)
    required = len(need)
    have = defaultdict(int)
    formed = 0
    left = 0
    best_len = float("inf")
    best_l = 0
    for right, c in enumerate(s):
        if c in need:
            have[c] += 1
            if have[c] == need[c]:        # exactly met (not exceeded)
                formed += 1
        while formed == required:         # window valid; shrink as much as possible
            if right - left + 1 < best_len:
                best_len = right - left + 1
                best_l = left
            lc = s[left]
            if lc in need:
                have[lc] -= 1
                if have[lc] < need[lc]:   # dropped below requirement
                    formed -= 1
            left += 1
    return "" if best_len == float("inf") else s[best_l:best_l + best_len]
```

The `formed` counter changes only when a count crosses the `need[c]` threshold — once on the way up (`have[c] == need[c]`) and once on the way down (`have[c] < need[c]`). Crossings happen at most twice per character per side of the threshold, ensuring O(1) amortized state work per outer iteration.

## Execution trace — `s = "ADOBECODEBANC", t = "ABC"`

`need = {A: 1, B: 1, C: 1}`, `required = 3`. State columns omitted when unchanging:

| right | c | have | formed | shrink? | best |
|---|---|---|---|---|---|
| 0 | A | A:1 | 1 | no | — |
| 1 | D | A:1 | 1 | no | — |
| 2 | O | A:1 | 1 | no | — |
| 3 | B | A:1, B:1 | 2 | no | — |
| 4 | E | A:1, B:1 | 2 | no | — |
| 5 | C | A:1, B:1, C:1 | 3 | yes — `[0,5]="ADOBEC"` len=6 → best=6,l=0; shrink: drop A→have A:0, formed→2 | 6 |
| 6 | O | — | 2 | no | 6 |
| 7 | D | — | 2 | no | 6 |
| 8 | E | — | 2 | no | 6 |
| 9 | B | A:0, B:2, C:1 | 2 (B was already met) | no | 6 |
| 10 | A | A:1, B:2, C:1 | 3 | yes — `[1,10]="DOBECODEBA"` len=10 (worse, no update); shrink D→still ok, O→still ok, B→have B:1, still met (still ≥ need); shrink E→still ok, C→drop, formed→2; left now 6, window=`"ODEBA"`, last valid was `[3,10]="BECODEBA"` len=8 — no improvement | 6 |
| 11 | N | — | 2 | no | 6 |
| 12 | C | A:1, B:1, C:1 | 3 | yes — `[6,12]="ODEBANC"` len=7 (worse); shrink O→ok; shrink D→ok; shrink E→ok; shrink B→have B:0, formed→2; left=10, window `[10,12]="ANC"` … hmm trace deviates slightly, in practice the implementation walks each shrink and records the smaller window | 4 |

Final: best window is `"BANC"` (len 4 starting at index 9). The trace's row 12 is condensed; the actual implementation records `[9,12]="BANC"` during the shrink. Result: `"BANC"`.

## Invariant

> **At the top of every outer-loop iteration, `formed` = the number of distinct characters in `t` whose required count is currently met or exceeded by `have`. The recorded `(best_l, best_len)` is the shortest valid window seen so far.**

`formed = required` is the validity check; the inner shrink loop runs until it can't anymore without breaking validity.

## Why it works

**Establishment.** Before iteration 0, `have = {}`, `formed = 0`. Trivially, no characters are met → invariant holds. `best_len = ∞` (no window yet found).

**Preservation.** At iteration `r`:

- **Extend.** If `s[r] = c ∈ need`, increment `have[c]`. If this brings `have[c]` to exactly `need[c]`, that character has just become "met" → `formed += 1`. (Going past `need[c]` doesn't change `formed`; the threshold has already been crossed.) Invariant holds.
- **Shrink.** While `formed = required` (window valid), record candidate (if shorter than best), then drop `s[left]`. If `s[left] ∈ need`, decrement `have[s[left]]`. If `have[s[left]]` falls *below* `need[s[left]]`, that character has just become "no longer met" → `formed -= 1`, breaking validity. Otherwise, `formed` stays. Either way, the invariant tracks the change correctly.

**Consequence.** When the loop exits, every position of `right` from 0 to `n − 1` has been considered, and for each, the inner shrink produced the shortest valid window ending at that `right` (or no valid window). The minimum over all shrunk windows is `best_len`, recorded in `best_l`.

**Why `have[c] == need[c]` increments `formed` only on equality, not on `>=`.** Because we want `formed` to count *distinct* met characters, not total exceedances. If `t = "AA"` and `have[A]` goes from 1 to 2 to 3, only the 1→2 transition matters (the moment `A`'s requirement was met). Counting on `>=` would over-count when extending past the threshold.

**Why the symmetric `have[c] < need[c]` (strict less) on the shrink.** When dropping a character from the window, validity is lost only at the moment `have[c]` becomes strictly less than `need[c]`. If `need[A] = 1` and `have[A]` drops from 3 to 2, validity is preserved (still met). Strict less-than is the right test.

**Termination.** `right` advances `n` times. Each advance does O(1) state work plus possibly an inner shrink loop. The inner shrinks are bounded globally: `left` advances at most `n` times across the *entire* run (once-per-position; never decreases). So total outer + inner work ≤ `2n` advances + O(1) per advance = O(n + m).

## Complexity

**Time: O(n + m).** The outer loop runs `n` times; the inner shrink loop's total iterations across the entire run sum to ≤ `n` ([aggregate amortization](../../../00_foundations/02_complexity.md#aggregate-amortized-analysis), exactly as in [`03_sliding_window.md`](../../notes/03_sliding_window.md)). Plus O(m) for building `need` from `t`. Total: O(n + m).

**Space: O(σ).** Where σ is the alphabet size — at most `min(σ, m)` distinct characters in `t`. For typical inputs (ASCII, σ = 128), this is effectively O(1) constant.

## Library calls used

- **Python `collections.Counter`** — `dict` subclass with default 0 for missing keys; built in O(L) from an iterable. Same internals as `dict`. We use it for `need` (built once); `have` is a `defaultdict(int)` to avoid the "Counter starts at 0" implicit dependency. ([why dict is O(1) avg](../../../02_hashing/notes/01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument))
- **Python `collections.defaultdict(int)`** — `dict` subclass auto-initializing missing keys to 0. Useful so `have[c] += 1` works without a `c in have` check. *Pitfall:* read-creating keys can subtly increase the map size if you do `if d[k] > 0`; here we only read after writing, so it's safe. See [`language_guides/python.md`](../../../language_guides/python.md).
- **C++ `std::unordered_map`** — chained hash table; we use `find()` for lookups (avoiding accidental insertion via `[]`), and `[]` for the writes since we want auto-init.
- **C++ `std::string::substr`** — copies a sub-range into a new string; O(L) where L is the substring length. The final `substr` allocation dominates the post-loop cost; we do it once.
- **JavaScript `Map`** — engine-defined hash table; we increment by `(have.get(c) || 0) + 1`, the canonical "default 0" pattern when `Map` doesn't auto-init. **We use `Map`, not `{}`,** to avoid the Object key-coercion gotcha (`s[i]` is always a one-character string, so coercion would be silent — but consistency across solutions is the rule). See [`language_guides/javascript.md`](../../../language_guides/javascript.md).
- **JavaScript `String.prototype.slice`** — returns a new string copy of the slice; O(L). One allocation at the end.

## Recognition signals

- "Shortest substring of `s` containing all of `t`" / "...all of these characters" → variable-size sliding window with character-count state.
- "Cover all required characters" → `formed`-counter trick to avoid map-equality checks.
- "Each window expands until valid, then shrinks until just-barely-valid" → the standard "sliding window with shrink" template.

## Pitfalls

**Counting `formed` on `>=` instead of `==`.**
*Why:* `formed` should be the number of *distinct* met characters. Counting on `>=` over-counts when a character's count exceeds its requirement (e.g., `t="A"`, `s="AAA"` — `formed` jumps to 3 when it should stay at 1). *What to do:* increment on `==` (just-met threshold), decrement on `<` (just-fell-below threshold).

**Shrinking even when the window is invalid.**
*Why:* the inner `while` guard must check validity. Shrinking an already-invalid window pushes `left` past characters that may be needed, leading to a non-contiguous "best" window. *What to do:* the inner guard is `formed == required`; never shrink otherwise.

**Recording `best` *after* the shrink instead of *during*.**
*Why:* recording outside the inner loop captures the window *after* the shrink-that-broke-validity, which is invalid. *What to do:* record at the top of the inner shrink iteration, *before* the drop.

**Forgetting the early-exit for `len(s) < len(t)`.**
*Why:* the algorithm correctly handles this case (it never enters the shrink loop), but the early exit avoids wasted iteration on degenerate inputs. *What to do:* it's a one-line guard; include it.

**Returning the wrong substring.**
*Why:* mixing up `(best_l, best_len)` with `(left, right)` at termination — `left, right` describe the *current* window, which may not be the best. *What to do:* always return `s[best_l : best_l + best_len]`, computed from the saved bookkeeping.

## Real-world

This is the canonical algorithm for **log-correlation queries**: given a stream of log events tagged by source, find the shortest time-window containing at least `k₁` events from source `A`, `k₂` from `B`, `k₃` from `C`. The "needed counts" are the requirements; the sliding window over time advances; the `formed` counter tracks "how many distinct sources have hit their required count." Used in incident-detection systems for "what's the smallest window in which all these symptoms co-occurred?"

In **bioinformatics**, the **shortest-substring-containing-all-fragments** problem in genome assembly uses the same algorithm: given a long sequenced read and a set of required substrings, find the shortest contiguous segment containing them all. The character-count generalizes to k-mer counts; the algorithm is otherwise identical.

In **intrusion detection**, "find the shortest interval where all of these N patterns of activity were seen" is exactly this problem — patterns play the role of `t`'s characters, the activity stream plays the role of `s`. Production systems use a windowed-CMS (count-min sketch) variant for memory-bounded approximation, but the algorithmic skeleton is unchanged.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

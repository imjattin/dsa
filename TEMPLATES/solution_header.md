# Template: Solution File Header

For the comment block at the top of every `solution.cpp`, `solution.py`, `solution.js`. The body of the solution stays terse; the header carries the depth signal.

The reader of a solution file should be able to read the header alone — without the README, without the notes — and understand: what this solves, what algorithm it uses, what invariant it maintains, why it's the claimed complexity, what library calls are involved and what they are internally, and where to go for more detail.

The header is **4–6 lines**. Not a wall of text; a precise summary.

---

## Mandatory lines (in this order)

### Line 1 — Title and complexity

```
# <Problem Name> — O(<time>) time, O(<space>) space
```

The complexity must be **byte-identical across the three solutions** for a single problem. If they diverge, one of them is using a different algorithm — fix it (CLAUDE.md's triplication rule).

### Line 2 — Approach one-liner

```
# Approach: <one sentence summarizing the algorithm>
```

The sentence is the elevator pitch. "Hash map of value → index, looking up `target - x` before inserting." Not "we iterate and use a hash map" — the second sentence has no information.

### Line 3 — Invariant one-liner

```
# Invariant: <one sentence stating what holds at the top of the main loop or on each recursive call>
```

Connected to the invariant in the module's notes. Stating it inline lets the reader of the solution alone know the load-bearing claim.

### Line 4 — Why O(time) one-liner

```
# Why O(<time>): <one-line summed-across-iterations argument or master-derivation reference>
```

Forbidden: "single pass." Allowed: "single pass, O(1) hash work per iteration ⟹ O(n) total" — naming the per-iteration cost is what makes it a derivation.

### Line 5 — Library calls used (only if any)

```
# Library: <name> (<what it is internally>; <worst case>); <name2> (...); ...
```

Only include this line if the solution uses non-primitive stdlib facilities (`dict`, `Counter`, `heapq`, `unordered_map`, `priority_queue`, `Map`, `Set`, `bisect`, `lru_cache`, etc.). Annotations must match the language guide's entries verbatim — inconsistency between the solution header and `language_guides/<lang>.md` is a bug.

### Line 6 — See

```
# See: README.md · <relative path to canonical note>
```

Link to the problem's own README and to the canonical note in the module that explains the underlying concept. The reader who wants depth follows these.

---

## Worked example (Python)

```python
# Two Sum — O(n) time, O(n) space
# Approach: hash map of value → earliest index; for each x, check (target - x) before inserting.
# Invariant: at the start of iteration i, `seen` contains exactly {nums[j]: j for j in [0, i)}.
# Why O(n): single pass; each iteration does O(1) hash lookup + O(1) hash insert (expected).
# Library: dict (open-addressing hash table with random seed; O(1) avg get/set, O(n) worst case).
# See: README.md · ../../notes/02_two_pointers.md
```

## Worked example (C++)

```cpp
// Two Sum — O(n) time, O(n) space
// Approach: hash map of value → earliest index; for each x, check (target - x) before inserting.
// Invariant: at the start of iteration i, `seen` contains exactly {nums[j]: j for j in [0, i)}.
// Why O(n): single pass; each iteration does O(1) hash lookup + O(1) hash insert (expected).
// Library: std::unordered_map (chained hash table; O(1) avg, O(n) worst on bad hash; iterator-invalidates on rehash).
// See: README.md · ../../notes/02_two_pointers.md
```

## Worked example (JavaScript)

```js
// Two Sum — O(n) time, O(n) space
// Approach: hash map of value → earliest index; for each x, check (target - x) before inserting.
// Invariant: at the start of iteration i, `seen` contains exactly {nums[j]: j for j in [0, i)}.
// Why O(n): single pass; each iteration does O(1) hash lookup + O(1) hash insert (expected).
// Library: Map (engine-defined hash table with real key identity, no string coercion; O(1) avg).
// See: README.md · ../../notes/02_two_pointers.md
```

---

## Inside the function body

The header carries the explanation. Inside the function:

- Comments are **sparse and load-bearing**. One or two per file at most.
- Each comment explains **why** a non-obvious line exists, not what it does.
- "Earlier index first" — yes, that explains the return order, which is non-obvious.
- "Increment counter" — no, that explains nothing the code didn't already say.

The CLAUDE.md rule on inline comments stands: when in doubt, delete.

---

## What does not belong in a solution file

- `if __name__ == "__main__":` blocks. Never.
- `int main()` in C++. Never (unless the problem's natural form is a standalone program; then it goes in a separate `driver.cpp`, not `solution.cpp`).
- `console.log` calls outside of comments. Never.
- Test scaffolding, example invocations, sample inputs.
- Multi-paragraph essays explaining the algorithm. That is what the README and the notes are for. Move it.

The CLAUDE.md "paste-ready to LeetCode" rule is enforced literally: a solution file should compile/run inside a LeetCode submission box without modification beyond the boilerplate that grader provides.

---

## Depth checklist for solution headers

- [ ] All six mandatory lines (or five, if no library calls) are present, in order.
- [ ] Line 1's complexity is byte-identical across cpp/py/js for the same problem.
- [ ] Line 5's library annotations match `language_guides/<lang>.md` verbatim.
- [ ] Line 6 includes both the README link and a link to the canonical note.
- [ ] Inside the function body, every inline comment is load-bearing (would removing it confuse a reader who's read the header?).
- [ ] No `main()`, no `if __name__`, no `console.log`, no test scaffolding.

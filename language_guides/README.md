# Language Guides

These guides tell you what's actually under the hood of the standard library tools you'll use in solutions. Read the one for your preferred language before starting the curriculum — not to memorize it, but so that when you see `heapq.heappush` or `std::priority_queue` or a hand-rolled JS heap in a solution, you know it's a log-n operation on a tree-shaped array, not magic.

| Guide | Why it's worth your time |
|---|---|
| [`cpp.md`](cpp.md) | Closest to the metal. Explicit memory, explicit types. The version of an algorithm in C++ is what's actually happening on the hardware — every other language is hiding some of this from you. |
| [`python.md`](python.md) | The clearest expression of an algorithm — half the lines of C++. The runtime hides a lot, which is why this guide exists: so you understand what's actually happening when you call `dict[key]` or `heapq.heappush`. |
| [`javascript.md`](javascript.md) | The language you'll most likely write production code in. The quirks (no integer overflow until 2^53, no built-in heap, `Map` vs object, the lexicographic-sort default) bite in subtle ways, and this guide is where you learn to spot them before they cost you. |

## How to use these

Each guide follows the same template (`TEMPLATES/language_guide.md`):

- Per-builtin entries with **what it is internally** (the actual data structure: open-addressing hash table? red-black tree? rope?), **operations table** with average and worst-case costs and one-line *why*-notes, **idiomatic uses** with rationale, and **pitfalls** specific to the builtin.
- A cross-cutting **common pitfalls** section for language-wide gotchas (Python's mutable default arguments, JS's IEEE-754 precision, C++'s integer overflow).
- A **performance** section noting constants and surprises that change real wall time even when complexity is the same.
- A **cheat sheet** at the bottom.

The depth standard ([`STYLE.md`](../STYLE.md)) requires every library call elsewhere in the curriculum to be annotated with `(what it is internally; worst-case)` consistent with these guides. If you find a problem README's library-call annotation that contradicts a language guide, fix the contradiction — the guide wins.

## What they're not

These aren't language tutorials. They assume you can already write basic code in the language and want to know **what to reach for** when you're solving DSA problems.

For language fundamentals:
- C++: cppreference.com, *Effective Modern C++* (Meyers).
- Python: docs.python.org, *Fluent Python* (Ramalho).
- JavaScript: MDN, *You Don't Know JS* (Simpson).

## Picking between the three

**For interviews:**
- **C++** — pick this if speed matters (competitive programming, very large inputs, ICPC-style). You'll write the most code, but you'll also have the most control.
- **Python** — pick this if you want to *think* not type. Half the lines of C++ for the same algorithm. The default for FAANG-style interviews.
- **JavaScript** — pick this if you write JS daily and want consistency with your day job. You'll hit slightly more friction (no built-in heap, lexicographic-sort gotcha, IEEE-754 precision) but it's doable.

**For real life:** write your interview solutions in Python unless you have a reason not to. The clarity wins for a 30-minute window.

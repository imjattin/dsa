# Language Guides

The same algorithm, expressed in three languages, surfaces three different sets of decisions: which container, which method, which trade-off. Each language guide is the reference for *what's actually under the hood* of that language's standard library — not just the API. Read them once for orientation; come back when a problem makes you reach for a specific built-in and you want to know whether the constant factor and worst case match what the algorithm assumes.

| Guide | When to read |
|---|---|
| [`cpp.md`](cpp.md) | When C++ is the interview language. STL containers, iterators, custom comparators, introsort, performance traps. |
| [`python.md`](python.md) | When you want maximum solving speed. `dict`, `Counter`, `heapq`, `bisect`, `lru_cache`, the GIL. |
| [`javascript.md`](javascript.md) | When your day job is web. `Map` vs `Object`, the lexicographic-sort gotcha, IEEE 754 precision, no built-in heap. |

## How to use these

Each guide follows the same template (`TEMPLATES/language_guide.md`):

- Per-builtin entries with **what it is internally** (the actual data structure: open-addressing hash table? red-black tree? rope?), **operations table** with average and worst-case costs and one-line *why*-notes, **idiomatic uses** with rationale, and **pitfalls** specific to the builtin.
- A cross-cutting **common pitfalls** section for language-wide gotchas (Python's mutable default arguments, JS's IEEE-754 precision, C++'s integer overflow).
- A **performance** section noting constants and surprises that change real wall time even when complexity is the same.
- A **cheat sheet** at the bottom.

The depth standard ([`STYLE.md`](../STYLE.md)) requires every library call in the rest of the curriculum to be annotated with `(what it is internally; worst-case)` consistent with these guides. Inconsistency is a bug — if you find a problem README's library-call annotation that contradicts a language guide, fix the contradiction (the guide wins).

## What they're not

These aren't language tutorials. They assume you can already write basic code in the language and want to know **what to reach for** when solving DSA problems.

For language fundamentals:
- C++: cppreference.com, *Effective Modern C++* (Meyers).
- Python: docs.python.org, *Fluent Python* (Ramalho).
- JavaScript: MDN, *You Don't Know JS* (Simpson).

## Picking between the three

**For interviews:**
- **C++** — if speed matters (competitive programming, very large inputs, ICPC-style). Most code, but most control.
- **Python** — if you want to *think* not type. Half the lines of C++ for the same algorithm. The default for FAANG-style interviews.
- **JavaScript** — if you write JS daily and want consistency. Slightly more friction (no built-in heap, lexicographic-sort gotcha, IEEE-754 precision) but doable.

**For real life:** write your interview solutions in Python unless you have a reason not to. The clarity wins for a 30-minute window.

# 00 — Foundations

Most people who fail interview problems don't fail because they don't know the algorithm. They fail because, when they read a new problem, no algorithm comes to mind. That's a *recognition* failure, not a knowledge failure. This module is the recognition layer, and it sits before any data structure on purpose.

The five files build, in order:

1. **[`01_how_to_think.md`](01_how_to_think.md)** — UMPIRE, the universal six-step problem-solving loop. Why each step exists; what fails when you skip one.
2. **[`02_complexity.md`](02_complexity.md)** — Big-O from first principles. **Owns four of the seventeen master derivations**: aggregate amortized analysis, why `log n` exists, the comparison-sort lower bound, and the master theorem. Every later file links back here for cost claims.
3. **[`03_patterns.md`](03_patterns.md)** — the 14 patterns that cover ~90% of typical interview problems. Each pattern named by the *structure it exploits* and the *proof technique that makes it correct*.
4. **[`04_recognition.md`](04_recognition.md)** — constraint-to-pattern lookup. The 30-second mental skim that picks one or two candidate patterns before you've even read the problem in detail.
5. **[`05_real_world.md`](05_real_world.md)** — where each pattern lives in production: databases, browsers, compilers, schedulers, networks. The mapping that makes "this is just a hash map" stop sounding reductive and start sounding like *engineering*.

## Core idea

Every algorithmic problem is a **search through a space of candidate answers**, with constraints that let you skip most of the space. Brute force enumerates every candidate. A clever algorithm exploits *structure* — sortedness, monotonicity, optimal substructure, locality, recursion — to discard or summarize large parts of the space without examining them.

So the meta-question is always: *what structure can I exploit?*

- Sorted? → binary search, two pointers
- Repeated subproblems? → DP / memoization
- Local choice provably optimal? → greedy
- Must enumerate configurations? → backtracking
- Things related to things? → graph
- Range queries? → prefix sums or segment tree
- Frequency / equality lookup? → hash
- Order matters with nesting? → stack
- Top-K of dynamic data? → heap

That list is not arbitrary. Each entry pairs a structural property with a discard mechanism that exploits it. The full taxonomy — including the proof technique for each — is in [`03_patterns.md`](03_patterns.md).

## How to read this module

This module is the only place where the *order* of files matters. Read them in numerical order. Each builds on the previous: `02_complexity` defines the cost language used by `03_patterns`; `03_patterns` lists what `04_recognition` recognizes; `04_recognition` is concrete by referring to patterns from `03`; `05_real_world` grounds the whole thing in production systems.

After this module, the curriculum splits by data structure (modules 01–10). Each module assumes you've internalized the foundations: it'll say "by the aggregate amortized argument" without re-deriving it; it'll say "this is the discard step from two-pointers" expecting you to recognize the pattern; it'll cite [`02_complexity.md`](02_complexity.md) without re-explaining what `O(n log n)` means.

If you skip this module, the rest of the curriculum will read like a series of recipes. If you read it carefully, the rest of the curriculum becomes corollaries.

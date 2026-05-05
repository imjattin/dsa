# 00 — Foundations

This module is the foundation for everything else. Don't skip it — not because the material here is hard (there are no problems in this module, just five notes), but because the mental models you build here make every later problem easier. Most people who fail interview problems don't fail because they don't know the algorithm. They fail because, when they read a new problem, no algorithm comes to mind. That's a *recognition* failure, not a knowledge failure. This module is the recognition layer, and it sits before any data structure on purpose.

## The five notes

Read them in order. Each one earns its place:

1. **[`01_how_to_think.md`](01_how_to_think.md)** — UMPIRE, a six-step loop for attacking any problem. When you freeze on a hard question, it's almost always because you skipped one of these steps. This note teaches you the loop and shows you exactly what fails when you cut corners.

2. **[`02_complexity.md`](02_complexity.md)** — Big-O is just the price tag on an algorithm. This note teaches you to read and prove it, not just guess. It owns four of the seventeen master derivations: amortized analysis, why `log n` shows up everywhere, the comparison-sort lower bound, and the master theorem. Every later note links back here when it makes a cost claim.

3. **[`03_patterns.md`](03_patterns.md)** — the 14 patterns that cover most interview questions you'll ever see. Each one is named for the structure it exploits and the proof technique that makes it correct, so you'll know *why* it works, not just *that* it works.

4. **[`04_recognition.md`](04_recognition.md)** — how to glance at a problem and pick the right pattern in 30 seconds. A constraint-to-pattern lookup that runs before you've even finished reading the problem statement.

5. **[`05_real_world.md`](05_real_world.md)** — where each pattern actually lives in production: databases, browsers, compilers, schedulers, networks. After this note, "this is just a hash map" stops sounding reductive and starts sounding like *engineering*.

## The core idea

Every algorithmic problem is a **search through a space of candidate answers**, with constraints that let you skip most of the space. Brute force enumerates every candidate. A clever algorithm exploits *structure* — sortedness, monotonicity, optimal substructure, locality, recursion — to throw out or summarize huge chunks of the space without ever looking at them.

So the question you keep asking yourself is: *what structure can I exploit here?*

- Sorted? → binary search, two pointers
- Repeated subproblems? → DP / memoization
- Local choice provably optimal? → greedy
- Have to enumerate configurations? → backtracking
- Things related to things? → graph
- Range queries? → prefix sums or segment tree
- Frequency or equality lookup? → hash
- Order matters with nesting? → stack
- Top-K of dynamic data? → heap

That list isn't arbitrary. Each entry pairs a structural property with the discard mechanism that exploits it. The full taxonomy — including the proof technique behind each pattern — is in [`03_patterns.md`](03_patterns.md).

## How to read this module

This is the only module where the *order* of the files matters. Read them top to bottom. Each one builds on the last: `02_complexity` defines the cost language used by `03_patterns`; `03_patterns` lists what `04_recognition` recognizes; `04_recognition` stays concrete by pointing back at patterns from `03`; `05_real_world` grounds the whole thing in systems you actually use.

After this module, the curriculum splits by data structure (modules 01–10). Each one assumes you've internalized the foundations: it'll say "by the amortized argument" without re-deriving it; it'll say "this is the discard step from two-pointers" and expect you to recognize it; it'll cite [`02_complexity.md`](02_complexity.md) without re-explaining what `O(n log n)` means.

If you skip this module, the rest of the curriculum reads like a list of recipes. If you read it carefully, the rest of the curriculum reads like corollaries.

# Valid Parentheses

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Given a string `s` containing only the characters `(`, `)`, `{`, `}`, `[`, `]`, return `true` if every opening bracket has a matching closing bracket of the *same type*, properly *nested*. Otherwise `false`.

**Example:** `s = "()[]{}"` → `true`. `s = "(]"` → `false`. `s = "({[]})"` → `true`. `s = "(("` → `false`.

## Naive baseline

Repeatedly scan for and delete adjacent matched pairs (`()`, `[]`, `{}`) until the string is empty (return true) or no further pairs exist (return false). Each scan is O(n); up to n/2 deletions; total O(n²). Correct but slow. **Rejected.**

## The real idea

A stack. Walk the string left-to-right. On an opening bracket, push it. On a closing bracket, check: does the top of the stack match? If yes, pop. If no (or stack empty), the string is invalid.

The stack holds the *opening brackets that haven't been closed yet*. The "innermost" unclosed bracket is at the top — exactly what a matching close needs to compare against. **LIFO is the natural shape of nesting.**

## Algorithm

```python
def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}    # closing → matching opening
    stack = []
    for c in s:
        if c in pairs.values():               # opening
            stack.append(c)
        elif c in pairs:                       # closing
            if not stack or stack[-1] != pairs[c]:
                return False
            stack.pop()
    return not stack                           # all opens closed iff stack is empty
```

## Execution trace — `s = "({[]})"`

| i | c | type | stack before | action | stack after |
|---|---|---|---|---|---|
| 0 | `(` | open | [] | push | [`(`] |
| 1 | `{` | open | [`(`] | push | [`(`, `{`] |
| 2 | `[` | open | [`(`, `{`] | push | [`(`, `{`, `[`] |
| 3 | `]` | close | [`(`, `{`, `[`] | top matches → pop | [`(`, `{`] |
| 4 | `}` | close | [`(`, `{`] | top matches → pop | [`(`] |
| 5 | `)` | close | [`(`] | top matches → pop | [] |

End of string; stack empty → return `true`.

For `s = "(]"`:
| i | c | stack before | action |
|---|---|---|---|
| 0 | `(` | [] | push → [`(`] |
| 1 | `]` | [`(`] | top is `(`, expected `[`. Mismatch → return `false`. |

## Invariant

> **At the top of every iteration, the stack holds (in order from bottom to top) the *opening brackets that have not yet been closed*, with the most recent one at the top.**

The string is valid iff every closing bracket has a matching opening bracket *available at the top*, *and* the stack is empty at the end (no unclosed openings).

## Why it works

**Establishment.** Empty stack before iteration 0; vacuous.

**Preservation.** Each character processed:
- *Opening bracket:* push it. The stack now correctly includes the new unclosed open.
- *Closing bracket, top matches:* pop. The most recent unclosed open is now closed; it's no longer in the stack. The new top is the next-most-recent unclosed open.
- *Closing bracket, top mismatches or stack empty:* return false. The closing bracket has no valid matching open available, so the string is invalid.

**Why "matches the top" is the right test.** Brackets are nested. A closing bracket at position `i` must close the most-recently-opened, still-unclosed bracket — anything else would mean we have something like `( [ )`, where the `)` tries to close `(` while `[` is still open between them. The LIFO order of the stack is exactly the order in which closings must appear.

**Consequence.** If the loop completes without returning false:
- Every closing bracket had a valid matching open, popped at the right time.
- If the stack is empty, every opening bracket has been matched. Return true.
- If the stack is non-empty, some opening brackets are unclosed. Return false.

**Termination.** Loop runs `n` times.

## Complexity

**Time: O(n).** One pass; each character does O(1) stack work.

**Space: O(n).** Worst case — all `n` characters are opening brackets — the stack grows to `n` entries.

## Library calls used

- **Python `list` as stack** — append for push, `.pop()` for pop (both end), both O(1). The dynamic-array doubling underneath gives [O(1) amortized push](../../../01_arrays_strings/notes/01_array_internals.md#why-fast--and-the-dynamic-array).
- **C++ `std::stack<char>`** — adaptor wrapping `std::deque<char>` by default. Same O(1) per operation.
- **JavaScript `Array` as stack** — `push` and `pop` both O(1) (V8 fast path on contiguous arrays).

## Recognition signals

- "Matched / nested / balanced delimiters" → stack.
- "XML / HTML / JSON well-formedness" → stack with type matching.
- Function call validation, expression-tree parsing → stack.

The unifying signal: any structure where closings must match the most-recent matching opening.

## Pitfalls

**Pushing the wrong thing.**
*Why:* if you push the *closing* bracket on open, comparison is awkward and error-prone. *What to do:* push the *opening* bracket; on close, compare against `pairs[c]` (the expected matching open).

**Forgetting to check stack-empty before peeking.**
*Why:* `stack[-1]` on an empty stack throws (Python: IndexError). `s = ")"` triggers this. *What to do:* always check `if not stack or stack[-1] != ...`.

**Returning true at the end without checking stack-empty.**
*Why:* `s = "((("` finishes the loop with three unclosed opens. The string is invalid. *What to do:* `return not stack` — true iff empty.

**Treating `(` and `[` as interchangeable.**
*Why:* `([)]` looks "balanced" if you only count counts of each kind, but it's *not* properly nested — the `)` closes before the `[` was closed. *What to do:* the type-matching check (`top != pairs[c]`) catches this.

## Real-world

Every **JSON parser** uses a stack to validate well-formedness. Every **XML/HTML parser** uses one to ensure tags close in the right order. Every **code editor's bracket-matching feature** ("highlight the matching `}`") uses the same stack as it walks the cursor's lexical context.

In **compilers**, expression parsing uses a stack of operators and operands (the "shunting-yard algorithm"); the precedence rules effectively drive a stack-based parse. The matched-bracket check here is a simplified version.

The **OS process call stack** is, structurally, an instance of this pattern: `call` pushes a frame; `return` pops the most recent. Mismatched `call`/`return` (e.g., a buffer overflow that overwrites the return address) causes the equivalent of a "type mismatch" — the program crashes (or, classically, gets exploited).

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

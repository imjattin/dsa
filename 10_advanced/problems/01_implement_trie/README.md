# Implement Trie (Prefix Tree)

> Conforms to `TEMPLATES/problem_readme.md`.

> **Problem.** Implement a `Trie` class with three operations:
> - `insert(word)` — add a word.
> - `search(word)` — true iff the *exact* word is stored.
> - `startsWith(prefix)` — true iff *some* stored word starts with the prefix.

**Example:**
```
trie.insert("apple")
trie.search("apple")     → true
trie.search("app")       → false
trie.startsWith("app")   → true
trie.insert("app")
trie.search("app")       → true
```

## Naive baseline

Store words in a `set`. `search` is O(L); `startsWith` is O(n × L). Too slow for prefix-heavy workloads. **Rejected** in favor of trie.

## The real idea

Standard trie ([`01_trie.md`](../../notes/01_trie.md)). Each node has a `children` map and `is_end_of_word` flag. Insert walks (and creates) the path; search walks and checks `is_end`; startsWith walks and returns true if the path exists.

## Algorithm

```python
class TrieNode:
    __slots__ = ('children', 'is_end')
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()
    def insert(self, word):
        node = self.root
        for c in word:
            if c not in node.children:
                node.children[c] = TrieNode()
            node = node.children[c]
        node.is_end = True
    def search(self, word):
        node = self._walk(word)
        return node is not None and node.is_end
    def startsWith(self, prefix):
        return self._walk(prefix) is not None
    def _walk(self, s):
        node = self.root
        for c in s:
            if c not in node.children: return None
            node = node.children[c]
        return node
```

## Execution trace

After `insert("apple"), insert("app")`:

```
root → a → p → p* → l → e*
```
(Stars mark `is_end = true`.)

- `search("apple")`: walk full path; last node has `is_end` → true.
- `search("app")` (after only first insert): walk to second `p`; `is_end = false` → **false**.
- `search("app")` (after both inserts): same walk; `is_end = true` → true.
- `startsWith("app")`: path exists → true.

## Invariant

> **Following the path of characters from `root` reaches a node iff that path is a *prefix* of some inserted word. `is_end` is true iff that exact path is a *complete* inserted word.**

## Why it works

See [`01_trie.md`](../../notes/01_trie.md#why-correct-the-path-character-correspondence). The trie's invariant is preserved by every operation.

## Complexity

**Time: O(L) per operation** ([master derivation #16](../../notes/01_trie.md#why-ol-one-root-to-leaf-walk)). Independent of `n`.

**Space:** O(total characters), typically much less due to prefix sharing.

## Library calls used

- **Python `dict`** for `children`. O(1) avg per child lookup.
- **Python `__slots__`** — saves memory per node.

## Recognition signals

- "Implement a prefix tree / autocomplete data structure" → trie.
- "Both exact and prefix queries" → trie.
- "Compact storage for prefix-sharing strings" → trie.

## Pitfalls

**`set` for the dictionary, accepting O(n × L) prefix queries.**
*Why:* defeats the purpose. *What to do:* trie when prefix queries are needed.

**Confusing `search` and `startsWith`.**
*Why:* one boolean (`is_end`) distinguishes them. *What to do:* `search` checks `is_end`; `startsWith` doesn't.

**Forgetting `is_end` on insert.**
*Why:* every `search` returns false. *What to do:* set after the walk.

**Fixed-size array `children` when alphabet is unknown.**
*Why:* fails on Unicode or expanded alphabet. *What to do:* `dict` for arbitrary; `[None] * 26` only for known fixed alphabets.

## Real-world

**IDE autocomplete** uses this exact structure with identifiers as the dictionary.

**Phone-keypad T9 input** used a trie of common words.

**IP routing** uses a *radix trie* (compressed) over IP prefixes.

**Domain-name resolvers** use trie-like structures for cached-name lookup.

## Solutions

- [`solution.cpp`](solution.cpp)
- [`solution.py`](solution.py)
- [`solution.js`](solution.js)

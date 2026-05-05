# Collisions, Adversarial Inputs, and Hash Flooding

> Conforms to `TEMPLATES/module_note.md`. Owns master derivation #8 (hash map O(n) worst case + seed randomization).

## What this concept is

The hash map's expected O(1) per operation, derived in [`01_how_hashing_works.md`](01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument), assumes the hash function spreads keys evenly across buckets. **An attacker who knows your hash function can violate that assumption deliberately** — picking inputs that all hash to the same bucket, forcing every operation to O(n) and turning a hash-table-based service into a quadratic-time DoS target.

This file derives the worst-case O(n) and the production defenses against it: seed randomization, treeified buckets, and (for cross-language stability) explicit cryptographic hashes. The "expected O(1)" is real; the "worst case O(n)" is also real, and *was actually exploited in production* in 2011 against most major web platforms simultaneously.

## First-principles construction

The bucket-load argument depends on a roughly even spread of keys across buckets. Mechanically, the hash of a key is `h(k) = some_function(k)`, and the bucket is `h(k) mod m`. Two keys collide if and only if they hash to the same bucket: `h(k₁) ≡ h(k₂) (mod m)`.

For an evenly distributed hash function, the probability that two random keys collide is `1/m`. With `n` keys, the expected number of keys in any single bucket is roughly `n × (1/m) = α` — a small constant when `α` is bounded.

For an *adversarially-chosen* hash function (or, equivalently, an attacker who knows `h`), the attacker can pick `n` keys that all hash to the same bucket. The bucket holds all `n` entries; lookup degrades to a linear scan; every operation costs O(n); inserting `n` keys costs O(n²) total.

If the hash table is exposed to user input — a JSON parser, URL parameter parser, HTTP header parser — this is a denial-of-service attack: the attacker sends one request with `n` colliding keys; the server's CPU pegs at 100% for milliseconds to seconds; the server can handle few requests per second. The attack costs the attacker *one request* and costs the server *all of its CPU*.

## The invariant

> **The expected O(1) bucket-load bound holds when the hash function is unknown to the adversary** (or evenly distributed in a black-box sense).
>
> When the hash function is known and deterministic, an adversary can force every key into one bucket, and the bound becomes Θ(n) per operation.

The invariant the production defense restores: **the hash function is *secret* from the adversary** (via a per-process random salt), making the attack require breaking the salt — which is computationally infeasible for cryptographic-grade salts.

## Mechanics with a trace — the 2011 attack { #mechanics-with-a-trace--the-2011-attack }

In 2011, security researchers discovered that many web frameworks were vulnerable to a denial-of-service attack: if an attacker sent an HTTP request with thousands of specially crafted parameter names that all hashed to the same slot, the server's hash table slowed from O(1) to O(n) per operation. A single request could pin a CPU at 100% for seconds. The fix turned out to be simple: randomize the hash seed on startup, so attackers can't predict which inputs collide.

Here's how the attack actually worked, end to end. The disclosure was tracked as CVE-2011-4885 (Java, PHP, Python, Ruby, ASP.NET — all affected simultaneously).

A web server parses incoming JSON like

```json
{"foo": 1, "bar": 2, "baz": 3, ...}
```

into a hash map. The server's hash function for strings is `Java's String.hashCode()`, which is the formula `s[0] * 31^(n-1) + s[1] * 31^(n-2) + ... + s[n-1]`, mod 2³². It's deterministic and well known.

An attacker computes 1000 strings that all share the same `String.hashCode()` value. A sample colliding pair: `"Aa"` and `"BB"` both hash to the same value via the `31^(n-1)` weighting. From two colliding pairs you can produce 2² = 4 strings with the same hash by concatenation (`AaAa`, `AaBB`, `BBAa`, `BBBB`); from `k` colliding pairs you get 2^k of them.

The attacker submits a JSON request with 10⁴ keys, all having the same `String.hashCode()`. The server inserts each into a `HashMap`, and every insert is a linear scan of the (growing) bucket. Total parse time: Θ(10⁸) — about 10 seconds of CPU per request. **One request takes down a server.**

Real Apache Tomcat servers had a 75 KB request consume 30 seconds of CPU. Production CDN systems went out of service for hours.

## Why correct (defenses) { #adversarial-collisions-and-seed-randomization }

**Master derivation #8 — adversarial collisions and seed randomization.**

The vulnerability: deterministic hash functions are predictable. The fix: **make the hash function unpredictable to the adversary**, by mixing in a **per-process random seed**.

Modify the hash to `h(k) = mix(seed, base_hash(k))`, where `seed` is a randomly-generated value at process startup and `mix` is a function (e.g., the SipHash construction) that's hard to invert without the seed. Now the attacker, who can observe inputs and outputs but doesn't know `seed`, faces a problem equivalent to breaking the cryptographic primitive — typically requiring `2^(security_bits)` operations.

**Languages that randomize:**

- **Python** (since 3.3): `PYTHONHASHSEED` defaults to a random value per process; you can set it explicitly for reproducibility (e.g., in tests).
- **Java**: `String.hashCode()` is *not* randomized (legacy compatibility — apps depend on its stability), but `HashMap` since Java 8 uses a *secondary* hashing step plus the treeify-on-long-chain defense (see below).
- **Rust**: `HashMap` uses SipHash with a per-process seed by default. You can switch to a faster non-randomized hash at the cost of safety.
- **Ruby** (since 1.9): randomizes the seed.
- **PHP** (since 7.0): randomizes the seed.

C++ does **not** randomize. `std::unordered_map`'s default `std::hash<int>` is identity (`h(x) = x`), and `std::hash<std::string>` is implementation-defined but typically deterministic. Competitive programmers know to wrap with a custom random-salted hash for safety on graders with adversarial test inputs.

**Defense #2: treeify long buckets.** Java's `HashMap` (since Java 8) converts a chain to a *red-black tree* once the chain exceeds 8 entries. Worst-case lookup becomes `O(log n)` instead of `O(n)`. Even if the attacker forces collisions, the cost stays manageable.

**Defense #3: limit input size.** A web server that caps JSON object key count at, say, 1000 won't be hash-flooded into oblivion. The attacker can still consume 1000-key-worth of CPU per request, but not 10⁵-key-worth.

**Defense #4: fast cryptographic hashes for sensitive data.** SipHash is the standard: cryptographically secure (it takes roughly 2^128 work to find collisions) and fast enough to be a hash-table primitive (~1.5 ns per byte). It's used by Rust, Python (since 3.4), Ruby, and several JavaScript engines.

## Why fast — randomization preserves O(1) expected

With a randomized seed, the adversary cannot predict bucket assignments. From the *adversary's* perspective, the hash function is uniform over the `m` buckets. The [bucket-load argument](01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) holds in expectation, and operations remain O(1) expected.

The cost of randomization is per-process initialization (negligible) plus a slightly more expensive hash function (SipHash is roughly 5× slower than identity hash). In practice the loss is under 5% on real workloads — well worth the security guarantee.

## Variations — when randomization isn't enough

**Custom-class hashes.** Defining `__hash__` in Python or `std::hash` in C++ for a user-defined class is *your* responsibility. If you write `def __hash__(self): return 1` — every instance hashes the same, every dict becomes a linked list, every operation is O(n). The language can't catch this.

**Cross-process stable hashes.** If you're sharding data across processes (e.g., consistent hashing for distributed caches), you need a hash that's *the same across runs*. Python's `hash` is randomized at startup, so it's *not* stable. Use an explicit hash:

```python
import hashlib
def stable_hash(s: str) -> int:
    return int(hashlib.md5(s.encode()).hexdigest(), 16)
```

Or `xxhash`, `mmh3` (MurmurHash), or `siphash` (with a fixed key). All deterministic across runs and processes.

**Equal-but-different hashes — the silent bug.** If two objects compare equal (`a == b`) but hash differently (`h(a) ≠ h(b)`), inserts and lookups silently break:

```python
class Point:
    def __init__(self, x): self.x = x
    def __eq__(self, other): return self.x == other.x
    # NO __hash__ defined!

# Python catches this — defining __eq__ without __hash__ makes the class unhashable.
# C++ and Java do NOT catch it. Two "equal" Points end up in the map under different keys.
```

The rule: **`a == b` ⟹ `h(a) == h(b)`** is the load-bearing invariant. Languages enforce it loosely; you must enforce it explicitly.

## Recognition triggers

- "DoS attack" / "complexity attack" / "hash flooding" → seed randomization required.
- "Cross-process consistent hash" / "shard by key" → use an explicit cryptographic hash, not the language default.
- Defining `__eq__` on a class → also define `__hash__`, consistently.
- C++ competitive programming on graders → wrap `std::unordered_map` with a random-salted custom hash to defeat adversarial test cases.

## Pitfalls

**Defining `__eq__` without `__hash__`.**
*Why:* breaks the equal-implies-equal-hash invariant. Python catches it (raises); C++ and Java don't. *What to do:* always define both, consistently. The standard pattern: `def __hash__(self): return hash((self.x, self.y, ...))` — hash a tuple of the equality-relevant fields.

**Constant `__hash__`.**
*Why:* every object hashes to the same bucket; the dict becomes a linked list; every op is O(n). *What to do:* hash a meaningful tuple of fields.

**Using language `hash()` for cross-process consistency.**
*Why:* Python `hash()` is randomized per process; results differ across runs. *What to do:* `hashlib.md5`, `xxhash.xxh64`, or `mmh3.hash`. Pick one with explicit cross-language consistency if you need it.

**Assuming `std::unordered_map` is safe against adversarial inputs.**
*Why:* C++ doesn't randomize the seed. *What to do:* in CP / safety-critical contexts, use `std::map` (O(log n) guaranteed) or wrap unordered_map with a custom salted hash:

```cpp
struct CustomHash {
    static uint64_t splitmix64(uint64_t x) { /* random salt mix */ }
    size_t operator()(uint64_t x) const {
        static const uint64_t SEED = std::chrono::steady_clock::now().time_since_epoch().count();
        return splitmix64(x + SEED);
    }
};
std::unordered_map<long long, int, CustomHash> safe_map;
```

## Real-world

The 2011 hash-flood disclosures (Java, PHP, Python, Ruby, ASP.NET) drove industry-wide adoption of randomized hash seeds. **The fix took years** — Java *still* doesn't randomize `String.hashCode()` (compatibility constraint) but uses secondary hashing in `HashMap` since 8. Python landed `PYTHONHASHSEED` in 3.3.

In **competitive programming**, problem-setters sometimes craft adversarial test cases specifically for `std::unordered_map` (which doesn't randomize). Codeforces and similar judges have stories of "AC in C++ if you wrap with a random hash; TLE if you don't." The wrap is now folklore among CP regulars.

In **production cryptography**, hash functions like BLAKE3 and SipHash are designed specifically to resist these attacks: provably hard to find collisions without the key, *and* fast enough to use in hash-table inner loops. They're the result of treating "adversarial input" as a primary design constraint, not an afterthought.

## Cross-references

**Master derivations:**
- **Owns:** Master derivation #8 — adversarial collisions and seed randomization (this file).
- **Sister:** [Bucket-load argument](01_how_hashing_works.md#why-o1-expected-the-bucket-load-argument) (master derivation #7) — what randomization preserves.

**Consumers:** every problem README's "Library calls used" section that mentions hash-table O(n) worst case links here.

**Language-specific implementations:** [`language_guides/python.md`](../../language_guides/python.md) (`PYTHONHASHSEED`), [`language_guides/cpp.md`](../../language_guides/cpp.md) (no built-in randomization), [`language_guides/javascript.md`](../../language_guides/javascript.md) (modern V8 has internal randomization).

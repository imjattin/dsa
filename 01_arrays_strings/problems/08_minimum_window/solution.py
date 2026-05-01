# Minimum Window Substring — O(n + m) time, O(σ) space
# Approach: sliding window with char-count state and `formed` counter (# distinct chars whose req is met).
# Invariant: formed = #{c ∈ need : have[c] ≥ need[c]}; window valid ⇔ formed == required.
# Why O(n+m): right advances n times; left advances ≤ n times across the whole run (aggregate amortized).
# Library: Counter (dict subclass; built in O(m) from iterable); defaultdict(int) (auto-init missing→0).
# See: README.md · ../../notes/03_sliding_window.md · ../../../02_hashing/notes/01_how_hashing_works.md

from collections import Counter, defaultdict


class Solution:
    def minWindow(self, s: str, t: str) -> str:
        if not t or len(s) < len(t):
            return ""

        need = Counter(t)
        required = len(need)
        have: dict[str, int] = defaultdict(int)
        formed = 0

        left = 0
        best_len = float("inf")
        best_l = 0

        for right, c in enumerate(s):
            if c in need:
                have[c] += 1
                if have[c] == need[c]:           # exactly met (don't double-count exceedances)
                    formed += 1

            while formed == required:            # shrink while still valid
                if right - left + 1 < best_len:
                    best_len = right - left + 1
                    best_l = left
                lc = s[left]
                if lc in need:
                    have[lc] -= 1
                    if have[lc] < need[lc]:      # strictly less — just-broke-validity
                        formed -= 1
                left += 1

        return "" if best_len == float("inf") else s[best_l:best_l + best_len]

# Longest Substring Without Repeating Characters — O(n) time, O(min(n, σ)) space
# Approach: sliding window; map char→latest-index; on collision *inside window*, jump left past it.
# Invariant: window s[left..right−1] has no duplicates; last_seen[c] = c's index when c is in-window.
# Why O(n): each right advances once; left only advances; no nested loop (jumps not iterates).
# Library: dict (CPython open-addressing hash table; O(1) avg get/set/in; O(n) worst on collisions).
# See: README.md · ../../notes/03_sliding_window.md · ../../../02_hashing/notes/01_how_hashing_works.md


class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last_seen: dict[str, int] = {}
        left = 0
        best = 0
        for right, c in enumerate(s):
            if c in last_seen and last_seen[c] >= left:    # collision inside window
                left = last_seen[c] + 1
            last_seen[c] = right
            best = max(best, right - left + 1)
        return best

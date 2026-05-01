# Valid Palindrome — O(n) time, O(1) space
# Approach: two pointers from opposite ends; skip non-alphanumerics; compare lowercased.
# Invariant: at top of loop, the cleaned chars in [0, left) mirror those in (right, n).
# Why O(n): each char is skipped or compared at most once across the entire run (aggregate argument).
# Library: str.isalnum / str.lower (CPython str — per-string fixed-width Unicode; O(1) on a single char).
# See: README.md · ../../notes/02_two_pointers.md · ../../notes/05_strings.md


class Solution:
    def isPalindrome(self, s: str) -> bool:
        left, right = 0, len(s) - 1
        while left < right:
            while left < right and not s[left].isalnum():
                left += 1
            while left < right and not s[right].isalnum():
                right -= 1
            if s[left].lower() != s[right].lower():
                return False
            left += 1
            right -= 1
        return True

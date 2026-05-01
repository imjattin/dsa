# Word Break - O(n^2 * L) time, O(n + W) space
# f[i] = can s[0..i) be segmented? f[i] = OR over j of (f[j] AND s[j..i) in dict).

from typing import List


class Solution:
    def wordBreak(self, s: str, wordDict: List[str]) -> bool:
        words = set(wordDict)
        n = len(s)
        f = [False] * (n + 1)
        f[0] = True
        for i in range(1, n + 1):
            for j in range(i):
                if f[j] and s[j:i] in words:
                    f[i] = True
                    break
        return f[n]

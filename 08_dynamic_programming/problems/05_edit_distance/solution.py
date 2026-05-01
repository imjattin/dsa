# Edit Distance - O(n * m) time, O(n * m) space (reducible to O(min(n,m)))
# f(i, j) = min(replace, insert, delete) + 1, or f(i-1, j-1) if equal.


class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        n, m = len(word1), len(word2)
        f = [[0] * (m + 1) for _ in range(n + 1)]
        for i in range(n + 1):
            f[i][0] = i
        for j in range(m + 1):
            f[0][j] = j
        for i in range(1, n + 1):
            for j in range(1, m + 1):
                if word1[i - 1] == word2[j - 1]:
                    f[i][j] = f[i - 1][j - 1]
                else:
                    f[i][j] = 1 + min(
                        f[i - 1][j - 1],        # replace
                        f[i - 1][j],            # delete
                        f[i][j - 1],            # insert
                    )
        return f[n][m]

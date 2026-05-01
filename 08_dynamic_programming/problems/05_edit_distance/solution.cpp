// Edit Distance - O(n * m) time, O(n * m) space (reducible to O(min(n,m)))
// f(i, j) = min(replace, insert, delete) + 1, or f(i-1, j-1) if equal.

#include <string>
#include <vector>
#include <algorithm>

class Solution {
public:
    int minDistance(std::string word1, std::string word2) {
        int n = (int)word1.size(), m = (int)word2.size();
        std::vector<std::vector<int>> f(n + 1, std::vector<int>(m + 1, 0));
        for (int i = 0; i <= n; ++i) f[i][0] = i;
        for (int j = 0; j <= m; ++j) f[0][j] = j;
        for (int i = 1; i <= n; ++i) {
            for (int j = 1; j <= m; ++j) {
                if (word1[i - 1] == word2[j - 1]) {
                    f[i][j] = f[i - 1][j - 1];
                } else {
                    f[i][j] = 1 + std::min({f[i - 1][j - 1],   // replace
                                            f[i - 1][j],       // delete
                                            f[i][j - 1]});     // insert
                }
            }
        }
        return f[n][m];
    }
};

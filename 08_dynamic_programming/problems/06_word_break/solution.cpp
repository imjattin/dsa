// Word Break - O(n^2 * L) time, O(n + W) space
// f[i] = can s[0..i) be segmented? f[i] = OR over j of (f[j] AND s[j..i) in dict).

#include <string>
#include <vector>
#include <unordered_set>

class Solution {
public:
    bool wordBreak(std::string s, std::vector<std::string>& wordDict) {
        std::unordered_set<std::string> dict(wordDict.begin(), wordDict.end());
        int n = (int)s.size();
        std::vector<bool> f(n + 1, false);
        f[0] = true;
        for (int i = 1; i <= n; ++i) {
            for (int j = 0; j < i; ++j) {
                if (f[j] && dict.count(s.substr(j, i - j))) {
                    f[i] = true;
                    break;
                }
            }
        }
        return f[n];
    }
};

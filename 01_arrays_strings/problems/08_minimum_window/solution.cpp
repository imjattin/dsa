// Minimum Window Substring — O(n + m) time, O(σ) space
// Approach: sliding window with char-count state and `formed` counter (# distinct chars whose req is met).
// Invariant: formed = #{c ∈ need : have[c] ≥ need[c]}; window valid ⇔ formed == required.
// Why O(n+m): right advances n times; left advances ≤ n times across the whole run (aggregate amortized).
// Library: std::unordered_map (chained hash; O(1) avg). std::string::substr (O(L) copy; called once at end).
// See: README.md · ../../notes/03_sliding_window.md · ../../../02_hashing/notes/01_how_hashing_works.md

#include <string>
#include <unordered_map>
#include <climits>

class Solution {
public:
    std::string minWindow(std::string s, std::string t) {
        if (t.empty() || s.size() < t.size()) return "";

        std::unordered_map<char, int> need, have;
        for (char c : t) need[c]++;
        int required = (int)need.size();
        int formed = 0;

        int left = 0;
        int best_len = INT_MAX, best_l = 0;

        for (int right = 0; right < (int)s.size(); ++right) {
            char c = s[right];
            auto needIt = need.find(c);
            if (needIt != need.end()) {
                have[c]++;
                if (have[c] == needIt->second) ++formed;     // exactly met
            }

            while (formed == required) {                     // shrink while still valid
                if (right - left + 1 < best_len) {
                    best_len = right - left + 1;
                    best_l = left;
                }
                char lc = s[left];
                auto lNeedIt = need.find(lc);
                if (lNeedIt != need.end()) {
                    have[lc]--;
                    if (have[lc] < lNeedIt->second) --formed;
                }
                ++left;
            }
        }
        return best_len == INT_MAX ? "" : s.substr(best_l, best_len);
    }
};

// Longest Substring Without Repeating Characters — O(n) time, O(min(n, σ)) space
// Approach: sliding window; map char→latest-index; on collision *inside window*, jump left past it.
// Invariant: window s[left..right−1] has no duplicates; last_seen[c] = c's index when c is in-window.
// Why O(n): each right advances once; left only advances; no nested loop (jumps not iterates).
// Library: std::unordered_map (chained hash table; O(1) avg, O(n) worst; iterators invalidate on rehash).
// See: README.md · ../../notes/03_sliding_window.md · ../../../02_hashing/notes/01_how_hashing_works.md

#include <string>
#include <unordered_map>
#include <algorithm>

class Solution {
public:
    int lengthOfLongestSubstring(std::string s) {
        std::unordered_map<char, int> last_seen;
        int left = 0, best = 0;
        for (int right = 0; right < (int)s.size(); ++right) {
            auto it = last_seen.find(s[right]);
            if (it != last_seen.end() && it->second >= left) {
                left = it->second + 1;                     // jump past previous in-window occurrence
            }
            last_seen[s[right]] = right;
            best = std::max(best, right - left + 1);
        }
        return best;
    }
};

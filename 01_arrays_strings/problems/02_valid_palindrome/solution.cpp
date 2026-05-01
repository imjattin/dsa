// Valid Palindrome — O(n) time, O(1) space
// Approach: two pointers from opposite ends; skip non-alphanumerics; compare lowercased.
// Invariant: at top of loop, the cleaned chars in [0, left) mirror those in (right, n).
// Why O(n): each char is skipped or compared at most once across the entire run (aggregate argument).
// Library: std::isalnum / std::tolower (locale-aware <cctype>; O(1); UB on negative char — cast to unsigned char).
// See: README.md · ../../notes/02_two_pointers.md · ../../notes/05_strings.md

#include <string>
#include <cctype>

class Solution {
public:
    bool isPalindrome(std::string s) {
        int left = 0, right = (int)s.size() - 1;
        while (left < right) {
            while (left < right && !std::isalnum((unsigned char)s[left])) ++left;
            while (left < right && !std::isalnum((unsigned char)s[right])) --right;
            if (std::tolower((unsigned char)s[left]) !=
                std::tolower((unsigned char)s[right])) {
                return false;
            }
            ++left; --right;
        }
        return true;
    }
};

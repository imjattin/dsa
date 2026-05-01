// Single Number - O(n) time, O(1) space
// XOR everything; pairs cancel, the unique survives.

#include <vector>

class Solution {
public:
    int singleNumber(std::vector<int>& nums) {
        int result = 0;
        for (int x : nums) result ^= x;
        return result;
    }
};

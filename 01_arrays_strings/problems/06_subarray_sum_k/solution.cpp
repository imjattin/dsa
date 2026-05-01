// Subarray Sum Equals K — O(n) time, O(n) space
// Approach: prefix sums + hash; for each running prefix s, count earlier prefixes equal to s−k.
// Invariant: count[v] = #{l ∈ [0, r] : P[l] = v} at the top of iteration r.
// Why O(n): single pass; each iteration does O(1) expected hash lookup + O(1) expected insert.
// Library: std::unordered_map (chained hash; O(1) avg, O(n) worst). long long for sum to avoid overflow.
// See: README.md · ../../notes/04_prefix_sums.md · ../../../02_hashing/notes/01_how_hashing_works.md

#include <vector>
#include <unordered_map>

class Solution {
public:
    int subarraySum(std::vector<int>& nums, int k) {
        std::unordered_map<long long, int> count;
        count[0] = 1;                                  // seed: empty-prefix sum = 0, occurs once
        long long s = 0;                               // long long: cumulative sum may overflow int
        int answer = 0;
        for (int x : nums) {
            s += x;
            auto it = count.find(s - k);               // lookup before record (k = 0 case)
            if (it != count.end()) answer += it->second;
            count[s] += 1;
        }
        return answer;
    }
};

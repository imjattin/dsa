// Top K Frequent Elements - O(n) time, O(n) space using bucket sort
// Frequencies are bounded by n, so we can index buckets directly.

#include <vector>
#include <unordered_map>

class Solution {
public:
    std::vector<int> topKFrequent(std::vector<int>& nums, int k) {
        std::unordered_map<int, int> freq;
        for (int x : nums) freq[x]++;

        // buckets[f] = values with frequency f. Max possible freq is nums.size().
        std::vector<std::vector<int>> buckets(nums.size() + 1);
        for (auto& [val, f] : freq) buckets[f].push_back(val);

        std::vector<int> result;
        for (int f = (int)buckets.size() - 1; f >= 1 && (int)result.size() < k; --f) {
            for (int val : buckets[f]) {
                result.push_back(val);
                if ((int)result.size() == k) break;
            }
        }
        return result;
    }
};

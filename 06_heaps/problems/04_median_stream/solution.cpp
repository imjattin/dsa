// Median From Data Stream - O(log n) add, O(1) find
// Two heaps: lower (max-heap), upper (min-heap).

#include <queue>
#include <vector>

class MedianFinder {
    std::priority_queue<int> lower;                                          // max-heap
    std::priority_queue<int, std::vector<int>, std::greater<int>> upper;     // min-heap

public:
    void addNum(int num) {
        lower.push(num);
        upper.push(lower.top()); lower.pop();           // shuffle to enforce invariant 1
        if (upper.size() > lower.size()) {
            lower.push(upper.top()); upper.pop();       // rebalance
        }
    }

    double findMedian() {
        if (lower.size() > upper.size()) return lower.top();
        return (lower.top() + upper.top()) / 2.0;
    }
};

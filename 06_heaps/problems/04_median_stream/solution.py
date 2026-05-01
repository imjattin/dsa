# Median From Data Stream - O(log n) add, O(1) find
# Two heaps: lower (max-heap, negated) and upper (min-heap).

import heapq


class MedianFinder:
    def __init__(self) -> None:
        self.lower: list[int] = []          # max-heap (negated)
        self.upper: list[int] = []          # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.lower, -num)
        # Move max of lower to upper to enforce ordering invariant
        heapq.heappush(self.upper, -heapq.heappop(self.lower))
        # Rebalance sizes
        if len(self.upper) > len(self.lower):
            heapq.heappush(self.lower, -heapq.heappop(self.upper))

    def findMedian(self) -> float:
        if len(self.lower) > len(self.upper):
            return float(-self.lower[0])
        return (-self.lower[0] + self.upper[0]) / 2.0

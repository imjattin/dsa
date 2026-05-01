# Single Number - O(n) time, O(1) space
# XOR everything; pairs cancel, the unique survives.

from typing import List
from functools import reduce
from operator import xor


class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        return reduce(xor, nums, 0)

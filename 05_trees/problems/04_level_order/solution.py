# Binary Tree Level Order Traversal - O(n) time, O(w) space
# BFS with size-snapshot at each level.

from typing import List, Optional
from collections import deque


class TreeNode:
    def __init__(self, val: int = 0, left: "Optional[TreeNode]" = None, right: "Optional[TreeNode]" = None) -> None:
        self.val = val
        self.left = left
        self.right = right


class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        if not root:
            return []
        result: List[List[int]] = []
        q: deque[TreeNode] = deque([root])
        while q:
            level: List[int] = []
            for _ in range(len(q)):                 # snapshot
                node = q.popleft()
                level.append(node.val)
                if node.left:
                    q.append(node.left)
                if node.right:
                    q.append(node.right)
            result.append(level)
        return result

# Linked List Cycle II - O(n) time, O(1) space
# Floyd's: phase 1 detect meet, phase 2 reset one pointer to head, walk both at speed 1.

from typing import Optional


class ListNode:
    def __init__(self, val: int = 0, next: "Optional[ListNode]" = None) -> None:
        self.val = val
        self.next = next


class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow is fast:
                # phase 2 - find cycle entry
                a, b = head, slow
                while a is not b:
                    a = a.next
                    b = b.next
                return a
        return None

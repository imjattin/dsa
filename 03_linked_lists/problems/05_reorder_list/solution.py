# Reorder List - O(n) time, O(1) space
# 1) Find middle with fast/slow. 2) Reverse second half. 3) Interleave.

from typing import Optional


class ListNode:
    def __init__(self, val: int = 0, next: "Optional[ListNode]" = None) -> None:
        self.val = val
        self.next = next


class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        if not head or not head.next:
            return

        # 1. Middle
        slow = fast = head
        while fast.next and fast.next.next:
            slow = slow.next
            fast = fast.next.next

        # 2. Reverse second half
        prev: Optional[ListNode] = None
        curr = slow.next
        slow.next = None                                # cut
        while curr:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt

        # 3. Interleave first half (head) and reversed second (prev)
        a, b = head, prev
        while b:
            a_next, b_next = a.next, b.next
            a.next = b
            b.next = a_next
            a, b = a_next, b_next

# Reverse Linked List - O(n) time, O(1) space
# Three pointers: prev, curr, nxt. Save -> flip -> slide.

from typing import Optional


class ListNode:
    def __init__(self, val: int = 0, next: "Optional[ListNode]" = None) -> None:
        self.val = val
        self.next = next


class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev: Optional[ListNode] = None
        curr = head
        while curr:
            nxt = curr.next                 # save next
            curr.next = prev                # flip
            prev = curr                     # slide prev
            curr = nxt                      # slide curr
        return prev                         # new head

// Reverse Linked List - O(n) time, O(1) space
// Three pointers: prev, curr, nxt. Save -> flip -> slide.

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        ListNode* curr = head;
        while (curr) {
            ListNode* nxt = curr->next;     // save next
            curr->next = prev;              // flip
            prev = curr;                    // slide prev
            curr = nxt;                     // slide curr
        }
        return prev;                        // new head
    }
};

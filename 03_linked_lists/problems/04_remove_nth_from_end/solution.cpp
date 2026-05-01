// Remove Nth From End - O(n) time, O(1) space, one pass
// Two pointers n+1 apart. When the leader falls off, follower is just before target.

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    ListNode* removeNthFromEnd(ListNode* head, int n) {
        ListNode dummy(0);
        dummy.next = head;
        ListNode* fast = &dummy;
        ListNode* slow = &dummy;

        for (int i = 0; i <= n; ++i) fast = fast->next;     // advance fast n+1 steps

        while (fast) {
            fast = fast->next;
            slow = slow->next;
        }
        // slow is just before the node to remove
        ListNode* dead = slow->next;
        slow->next = dead->next;
        delete dead;                                        // good citizen in C++
        return dummy.next;
    }
};

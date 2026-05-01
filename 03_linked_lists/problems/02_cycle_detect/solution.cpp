// Linked List Cycle II - O(n) time, O(1) space
// Floyd's: phase 1 detect meet, phase 2 reset one pointer to head, walk both at speed 1.

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    ListNode* detectCycle(ListNode* head) {
        ListNode* slow = head;
        ListNode* fast = head;
        while (fast && fast->next) {
            slow = slow->next;
            fast = fast->next->next;
            if (slow == fast) {
                // Phase 2: find entry
                ListNode* a = head;
                ListNode* b = slow;
                while (a != b) {
                    a = a->next;
                    b = b->next;
                }
                return a;
            }
        }
        return nullptr;
    }
};

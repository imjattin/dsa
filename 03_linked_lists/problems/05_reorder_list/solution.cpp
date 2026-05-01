// Reorder List - O(n) time, O(1) space
// 1) Find middle with fast/slow. 2) Reverse second half. 3) Interleave.

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    void reorderList(ListNode* head) {
        if (!head || !head->next) return;

        // 1. Find middle (slow lands at start of second half).
        ListNode *slow = head, *fast = head;
        while (fast->next && fast->next->next) {
            slow = slow->next;
            fast = fast->next->next;
        }

        // 2. Reverse second half (everything after slow).
        ListNode* prev = nullptr;
        ListNode* curr = slow->next;
        slow->next = nullptr;                       // cut the list
        while (curr) {
            ListNode* nxt = curr->next;
            curr->next = prev;
            prev = curr;
            curr = nxt;
        }

        // 3. Interleave first half (head) with reversed second (prev).
        ListNode* a = head;
        ListNode* b = prev;
        while (b) {
            ListNode* aNext = a->next;
            ListNode* bNext = b->next;
            a->next = b;
            b->next = aNext;
            a = aNext;
            b = bNext;
        }
    }
};

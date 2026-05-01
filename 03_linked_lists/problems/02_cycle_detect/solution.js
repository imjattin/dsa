// Linked List Cycle II - O(n) time, O(1) space
// Floyd's: phase 1 detect meet, phase 2 reset one pointer to head, walk both at speed 1.

class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

/**
 * @param {ListNode} head
 * @return {ListNode|null}
 */
function detectCycle(head) {
    let slow = head, fast = head;
    while (fast && fast.next) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow === fast) {
            // phase 2 - find cycle entry
            let a = head, b = slow;
            while (a !== b) {
                a = a.next;
                b = b.next;
            }
            return a;
        }
    }
    return null;
}

module.exports = { ListNode, detectCycle };

// Reorder List - O(n) time, O(1) space
// 1) Find middle with fast/slow. 2) Reverse second half. 3) Interleave.

class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

/**
 * @param {ListNode} head
 * @return {void}
 */
function reorderList(head) {
    if (!head || !head.next) return;

    // 1. Middle
    let slow = head, fast = head;
    while (fast.next && fast.next.next) {
        slow = slow.next;
        fast = fast.next.next;
    }

    // 2. Reverse second half
    let prev = null, curr = slow.next;
    slow.next = null;
    while (curr) {
        const nxt = curr.next;
        curr.next = prev;
        prev = curr;
        curr = nxt;
    }

    // 3. Interleave
    let a = head, b = prev;
    while (b) {
        const aNext = a.next, bNext = b.next;
        a.next = b;
        b.next = aNext;
        a = aNext;
        b = bNext;
    }
}

module.exports = { ListNode, reorderList };

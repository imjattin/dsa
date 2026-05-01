// Reverse Linked List - O(n) time, O(1) space
// Three pointers: prev, curr, nxt. Save -> flip -> slide.

class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

/**
 * @param {ListNode} head
 * @return {ListNode}
 */
function reverseList(head) {
    let prev = null;
    let curr = head;
    while (curr) {
        const nxt = curr.next;              // save next
        curr.next = prev;                   // flip
        prev = curr;                        // slide prev
        curr = nxt;                         // slide curr
    }
    return prev;                            // new head
}

module.exports = { ListNode, reverseList };

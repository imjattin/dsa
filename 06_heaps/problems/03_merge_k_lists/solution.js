// Merge K Sorted Lists - O(N log k) time, O(k) space
// Min-heap holding [val, listIdx, node]. Tiebreaker avoids comparing node objects.

class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

class MinHeap {
    constructor(cmp) { this.data = []; this.cmp = cmp; }
    size() { return this.data.length; }
    peek() { return this.data[0]; }

    push(x) {
        this.data.push(x);
        let i = this.data.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.cmp(this.data[p], this.data[i]) <= 0) break;
            [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
            i = p;
        }
    }

    pop() {
        const top = this.data[0];
        const last = this.data.pop();
        if (this.data.length) {
            this.data[0] = last;
            let i = 0;
            const n = this.data.length;
            while (true) {
                const l = 2 * i + 1, r = 2 * i + 2;
                let s = i;
                if (l < n && this.cmp(this.data[l], this.data[s]) < 0) s = l;
                if (r < n && this.cmp(this.data[r], this.data[s]) < 0) s = r;
                if (s === i) break;
                [this.data[i], this.data[s]] = [this.data[s], this.data[i]];
                i = s;
            }
        }
        return top;
    }
}

/**
 * @param {ListNode[]} lists
 * @return {ListNode|null}
 */
function mergeKLists(lists) {
    const heap = new MinHeap((a, b) => a[0] - b[0] || a[1] - b[1]);
    for (let i = 0; i < lists.length; i++) {
        if (lists[i]) heap.push([lists[i].val, i, lists[i]]);
    }
    const dummy = new ListNode();
    let tail = dummy;
    while (heap.size()) {
        const [val, i, node] = heap.pop();
        tail.next = node;
        tail = node;
        if (node.next) heap.push([node.next.val, i, node.next]);
    }
    tail.next = null;
    return dummy.next;
}

module.exports = { ListNode, mergeKLists, MinHeap };

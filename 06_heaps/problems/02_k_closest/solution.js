// K Closest Points to Origin - O(n log k) time, O(k) space
// Max-heap of size k by squared distance.

class MaxHeap {
    constructor() { this.data = []; }
    size() { return this.data.length; }
    peek() { return this.data[0]; }

    push(x) {
        this.data.push(x);
        this._siftUp(this.data.length - 1);
    }

    pop() {
        const top = this.data[0];
        const last = this.data.pop();
        if (this.data.length) {
            this.data[0] = last;
            this._siftDown(0);
        }
        return top;
    }

    _siftUp(i) {
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.data[p][0] >= this.data[i][0]) break;
            [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
            i = p;
        }
    }

    _siftDown(i) {
        const n = this.data.length;
        while (true) {
            const l = 2 * i + 1, r = 2 * i + 2;
            let largest = i;
            if (l < n && this.data[l][0] > this.data[largest][0]) largest = l;
            if (r < n && this.data[r][0] > this.data[largest][0]) largest = r;
            if (largest === i) break;
            [this.data[i], this.data[largest]] = [this.data[largest], this.data[i]];
            i = largest;
        }
    }
}

/**
 * @param {number[][]} points
 * @param {number} k
 * @return {number[][]}
 */
function kClosest(points, k) {
    const heap = new MaxHeap();
    for (const [x, y] of points) {
        const d = x * x + y * y;
        heap.push([d, x, y]);
        if (heap.size() > k) heap.pop();
    }
    return heap.data.map(([_, x, y]) => [x, y]);
}

module.exports = { kClosest, MaxHeap };

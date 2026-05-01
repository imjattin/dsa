// Median From Data Stream - O(log n) add, O(1) find
// Two heaps: lower (max-heap), upper (min-heap).

class Heap {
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

class MedianFinder {
    constructor() {
        this.lower = new Heap((a, b) => b - a);     // max-heap
        this.upper = new Heap((a, b) => a - b);     // min-heap
    }

    addNum(num) {
        this.lower.push(num);
        this.upper.push(this.lower.pop());          // shuffle to enforce ordering
        if (this.upper.size() > this.lower.size()) {
            this.lower.push(this.upper.pop());      // rebalance
        }
    }

    findMedian() {
        if (this.lower.size() > this.upper.size()) return this.lower.peek();
        return (this.lower.peek() + this.upper.peek()) / 2;
    }
}

module.exports = { MedianFinder };

// Network Delay Time - O((V + E) log V) time, O(V + E) space
// Dijkstra with min-heap. Lazy deletion via "if d > dist[u]: continue".

class MinHeap {
    constructor() { this.data = []; }
    size() { return this.data.length; }

    push(x) {
        this.data.push(x);
        let i = this.data.length - 1;
        while (i > 0) {
            const p = (i - 1) >> 1;
            if (this.data[p][0] <= this.data[i][0]) break;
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
                if (l < n && this.data[l][0] < this.data[s][0]) s = l;
                if (r < n && this.data[r][0] < this.data[s][0]) s = r;
                if (s === i) break;
                [this.data[i], this.data[s]] = [this.data[s], this.data[i]];
                i = s;
            }
        }
        return top;
    }
}

/**
 * @param {number[][]} times
 * @param {number} n
 * @param {number} k
 * @return {number}
 */
function networkDelayTime(times, n, k) {
    const graph = Array.from({ length: n + 1 }, () => []);
    for (const [u, v, w] of times) graph[u].push([v, w]);

    const dist = new Array(n + 1).fill(Infinity);
    dist[k] = 0;
    const heap = new MinHeap();
    heap.push([0, k]);
    while (heap.size()) {
        const [d, u] = heap.pop();
        if (d > dist[u]) continue;
        for (const [v, w] of graph[u]) {
            if (d + w < dist[v]) {
                dist[v] = d + w;
                heap.push([dist[v], v]);
            }
        }
    }
    let longest = 0;
    for (let u = 1; u <= n; u++) {
        if (dist[u] === Infinity) return -1;
        if (dist[u] > longest) longest = dist[u];
    }
    return longest;
}

module.exports = { networkDelayTime };

// LRU Cache - O(1) per operation
// Hash map + doubly linked list with sentinel head/tail.

class _Node {
    constructor(key = 0, value = 0) {
        this.key = key;
        this.value = value;
        this.prev = null;
        this.next = null;
    }
}

class LRUCache {
    constructor(capacity) {
        this.cap = capacity;
        this.map = new Map();
        this.head = new _Node();                // sentinel
        this.tail = new _Node();
        this.head.next = this.tail;
        this.tail.prev = this.head;
    }

    _remove(node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    _addToFront(node) {
        node.prev = this.head;
        node.next = this.head.next;
        this.head.next.prev = node;
        this.head.next = node;
    }

    get(key) {
        if (!this.map.has(key)) return -1;
        const node = this.map.get(key);
        this._remove(node);
        this._addToFront(node);
        return node.value;
    }

    put(key, value) {
        if (this.map.has(key)) {
            const node = this.map.get(key);
            node.value = value;
            this._remove(node);
            this._addToFront(node);
            return;
        }
        if (this.map.size === this.cap) {
            const lru = this.tail.prev;
            this._remove(lru);
            this.map.delete(lru.key);
        }
        const node = new _Node(key, value);
        this._addToFront(node);
        this.map.set(key, node);
    }
}

module.exports = { LRUCache };

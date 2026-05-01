// Implement Trie - O(L) per op, O(total chars) space
// Each node: children Map + is_end flag.

class _Node {
    constructor() {
        this.children = new Map();
        this.isEnd = false;
    }
}

class Trie {
    constructor() {
        this.root = new _Node();
    }

    insert(word) {
        let node = this.root;
        for (const c of word) {
            if (!node.children.has(c)) {
                node.children.set(c, new _Node());
            }
            node = node.children.get(c);
        }
        node.isEnd = true;
    }

    _walk(s) {
        let node = this.root;
        for (const c of s) {
            if (!node.children.has(c)) return null;
            node = node.children.get(c);
        }
        return node;
    }

    search(word) {
        const node = this._walk(word);
        return node !== null && node.isEnd;
    }

    startsWith(prefix) {
        return this._walk(prefix) !== null;
    }
}

module.exports = { Trie };

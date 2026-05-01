// Word Search II - O(m * n * 4^L) time, O(total chars) space
// Build a Trie; DFS the grid walking the Trie in parallel.

/**
 * @param {character[][]} board
 * @param {string[]} words
 * @return {string[]}
 */
function findWords(board, words) {
    // Build Trie. Each node is an object; "$" key holds the word at end-of-word nodes.
    const root = {};
    for (const w of words) {
        let node = root;
        for (const c of w) {
            if (!(c in node)) node[c] = {};
            node = node[c];
        }
        node.$ = w;
    }

    const m = board.length, n = board[0].length;
    const result = [];

    const dfs = (i, j, node) => {
        const c = board[i][j];
        if (c === "#" || !(c in node)) return;
        const nxt = node[c];
        if ("$" in nxt) {
            result.push(nxt.$);
            delete nxt.$;                       // avoid duplicates
        }
        board[i][j] = "#";
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ni = i + di, nj = j + dj;
            if (ni >= 0 && ni < m && nj >= 0 && nj < n) dfs(ni, nj, nxt);
        }
        board[i][j] = c;
    };

    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            dfs(i, j, root);
        }
    }
    return result;
}

module.exports = { findWords };

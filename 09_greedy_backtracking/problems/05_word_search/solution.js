// Word Search - O(m * n * 4^L) time, O(L) recursion
// DFS from each cell; mark visited by overwriting, restore on backtrack.

/**
 * @param {character[][]} board
 * @param {string} word
 * @return {boolean}
 */
function exist(board, word) {
    const m = board.length, n = board[0].length;
    const dfs = (i, j, k) => {
        if (k === word.length) return true;
        if (i < 0 || i >= m || j < 0 || j >= n) return false;
        if (board[i][j] !== word[k]) return false;
        const saved = board[i][j];
        board[i][j] = "#";
        const found = dfs(i + 1, j, k + 1) || dfs(i - 1, j, k + 1)
                   || dfs(i, j + 1, k + 1) || dfs(i, j - 1, k + 1);
        board[i][j] = saved;
        return found;
    };
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) {
            if (dfs(i, j, 0)) return true;
        }
    }
    return false;
}

module.exports = { exist };

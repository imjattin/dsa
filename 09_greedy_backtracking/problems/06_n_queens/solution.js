// N-Queens - O(n!) worst case (heavily pruned)
// Backtracking row by row; track used columns and diagonals.

/**
 * @param {number} n
 * @return {string[][]}
 */
function solveNQueens(n) {
    const result = [];
    const cols = new Set();
    const diag1 = new Set();        // row + col
    const diag2 = new Set();        // row - col
    const placement = [];

    const backtrack = (row) => {
        if (row === n) {
            const board = placement.map((c) =>
                ".".repeat(c) + "Q" + ".".repeat(n - c - 1)
            );
            result.push(board);
            return;
        }
        for (let col = 0; col < n; col++) {
            if (cols.has(col) || diag1.has(row + col) || diag2.has(row - col)) continue;
            cols.add(col); diag1.add(row + col); diag2.add(row - col);
            placement.push(col);
            backtrack(row + 1);
            placement.pop();
            cols.delete(col); diag1.delete(row + col); diag2.delete(row - col);
        }
    };
    backtrack(0);
    return result;
}

module.exports = { solveNQueens };

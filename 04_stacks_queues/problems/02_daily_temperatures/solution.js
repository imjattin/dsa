// Daily Temperatures - O(n) time, O(n) space
// Monotonic decreasing stack of indices. Pop and resolve when a warmer day appears.

/**
 * @param {number[]} temperatures
 * @return {number[]}
 */
function dailyTemperatures(temperatures) {
    const n = temperatures.length;
    const answer = new Array(n).fill(0);
    const stack = [];                               // indices, values decreasing
    for (let i = 0; i < n; i++) {
        while (stack.length && temperatures[stack[stack.length - 1]] < temperatures[i]) {
            const j = stack.pop();
            answer[j] = i - j;
        }
        stack.push(i);
    }
    return answer;
}

module.exports = { dailyTemperatures };

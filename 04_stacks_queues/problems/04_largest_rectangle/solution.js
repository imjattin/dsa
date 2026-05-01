// Largest Rectangle in Histogram - O(n) time, O(n) space
// Monotonic increasing stack of indices, with a 0-sentinel to flush the stack.

/**
 * @param {number[]} heights
 * @return {number}
 */
function largestRectangleArea(heights) {
    const h = [...heights, 0];                              // sentinel
    const stack = [];
    let best = 0;
    for (let i = 0; i < h.length; i++) {
        while (stack.length && h[stack[stack.length - 1]] > h[i]) {
            const top = stack.pop();
            const left = stack.length ? stack[stack.length - 1] : -1;
            const width = i - left - 1;
            const area = h[top] * width;
            if (area > best) best = area;
        }
        stack.push(i);
    }
    return best;
}

module.exports = { largestRectangleArea };

// Valid Palindrome — O(n) time, O(1) space
// Approach: two pointers from opposite ends; skip non-alphanumerics; compare lowercased.
// Invariant: at top of loop, the cleaned chars in [0, left) mirror those in (right, n).
// Why O(n): each char is skipped or compared at most once across the entire run (aggregate argument).
// Library: regex /[a-zA-Z0-9]/ (V8 compiles once at parse; O(1) per .test on a single char).
// See: README.md · ../../notes/02_two_pointers.md · ../../notes/05_strings.md

const isAlphaNum = (ch) => /[a-zA-Z0-9]/.test(ch);

/**
 * @param {string} s
 * @return {boolean}
 */
function isPalindrome(s) {
    let left = 0, right = s.length - 1;
    while (left < right) {
        while (left < right && !isAlphaNum(s[left])) left++;
        while (left < right && !isAlphaNum(s[right])) right--;
        if (s[left].toLowerCase() !== s[right].toLowerCase()) return false;
        left++;
        right--;
    }
    return true;
}

module.exports = { isPalindrome };

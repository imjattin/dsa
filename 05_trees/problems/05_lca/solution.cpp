// Lowest Common Ancestor of Binary Tree - O(n) time, O(h) space
// Post-order: ask each child if it found p or q. Both -> root is LCA. One -> propagate.

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if (!root || root == p || root == q) return root;
        TreeNode* left  = lowestCommonAncestor(root->left,  p, q);
        TreeNode* right = lowestCommonAncestor(root->right, p, q);
        if (left && right) return root;             // p and q are split
        return left ? left : right;                 // both on one side
    }
};

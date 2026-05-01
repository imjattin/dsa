// Clone Graph - O(V + E) time, O(V) space
// DFS with map: original node -> clone. Mark before recurse to handle cycles.

#include <unordered_map>
#include <vector>

class Node {
public:
    int val;
    std::vector<Node*> neighbors;
    Node() : val(0) {}
    Node(int v) : val(v) {}
};

class Solution {
    std::unordered_map<Node*, Node*> cloned;

public:
    Node* cloneGraph(Node* node) {
        if (!node) return nullptr;
        if (cloned.count(node)) return cloned[node];
        Node* copy = new Node(node->val);
        cloned[node] = copy;                            // mark before recurse
        for (Node* nb : node->neighbors) {
            copy->neighbors.push_back(cloneGraph(nb));
        }
        return copy;
    }
};

// Implement Trie - O(L) per op, O(total chars) space
// Each node: children map + is_end flag.

#include <string>
#include <unordered_map>

class Trie {
    struct Node {
        std::unordered_map<char, Node*> children;
        bool is_end = false;
    };

    Node* root;

    Node* walk(const std::string& s) {
        Node* node = root;
        for (char c : s) {
            auto it = node->children.find(c);
            if (it == node->children.end()) return nullptr;
            node = it->second;
        }
        return node;
    }

public:
    Trie() : root(new Node()) {}

    void insert(std::string word) {
        Node* node = root;
        for (char c : word) {
            if (!node->children.count(c)) {
                node->children[c] = new Node();
            }
            node = node->children[c];
        }
        node->is_end = true;
    }

    bool search(std::string word) {
        Node* node = walk(word);
        return node && node->is_end;
    }

    bool startsWith(std::string prefix) {
        return walk(prefix) != nullptr;
    }
};

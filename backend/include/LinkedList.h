#pragma once

#include <vector>
#include <string>
#include <memory>
#include "TraceStep.h"

// Note: To simplify React rendering and tracking node identity over time, 
// we assign each node a unique integer ID.
template<typename T>
class LinkedList {
private:
    struct Node {
        int id;
        T data;
        std::shared_ptr<Node> next;
        Node(int id, T d) : id(id), data(d), next(nullptr) {}
    };

    std::shared_ptr<Node> head;
    int nextId;

public:
    LinkedList() : head(nullptr), nextId(1) {}

    ExecutionTrace insertHead(T value) {
        ExecutionTrace trace;
        trace.complexity = "O(1)";
        
        int newId = nextId++;
        trace.steps.push_back({"create_node", (int)value, -1, newId});

        auto newNode = std::make_shared<Node>(newId, value);
        
        if (head) {
            trace.steps.push_back({"link", -1, newId, head->id});
            newNode->next = head;
        } else {
            trace.steps.push_back({"link", -1, newId, -1}); // -1 means null
        }
        
        trace.steps.push_back({"update_head", -1, -1, newId});
        head = newNode;
        
        return trace;
    }

    ExecutionTrace insertTail(T value) {
        ExecutionTrace trace;
        trace.complexity = "O(n)";

        int newId = nextId++;
        trace.steps.push_back({"create_node", (int)value, -1, newId});

        auto newNode = std::make_shared<Node>(newId, value);

        if (!head) {
            trace.steps.push_back({"update_head", -1, -1, newId});
            head = newNode;
            return trace;
        }

        auto current = head;
        trace.steps.push_back({"highlight_head", -1, current->id, -1});

        while (current->next) {
            trace.steps.push_back({"traverse", -1, current->id, current->next->id});
            current = current->next;
        }

        trace.steps.push_back({"link", -1, current->id, newId});
        current->next = newNode;
        
        return trace;
    }

    ExecutionTrace deleteValue(T value) {
        ExecutionTrace trace;
        trace.complexity = "O(n)";

        if (!head) {
            trace.steps.push_back({"error_empty", -1, -1, -1});
            return trace;
        }

        trace.steps.push_back({"highlight_head", -1, head->id, -1});
        
        if (head->data == value) {
            int oldHeadId = head->id;
            int newHeadId = head->next ? head->next->id : -1;
            trace.steps.push_back({"update_head", -1, -1, newHeadId});
            trace.steps.push_back({"delete_node", -1, oldHeadId, -1});
            head = head->next;
            return trace;
        }

        auto current = head;
        while (current->next && current->next->data != value) {
            trace.steps.push_back({"traverse", -1, current->id, current->next->id});
            current = current->next;
        }

        if (current->next) {
            int toDelete = current->next->id;
            int nextTarget = current->next->next ? current->next->next->id : -1;
            
            trace.steps.push_back({"mark_delete", -1, toDelete, -1});
            trace.steps.push_back({"link", -1, current->id, nextTarget}); // Relink
            trace.steps.push_back({"delete_node", -1, toDelete, -1});
            
            current->next = current->next->next;
        } else {
            trace.steps.push_back({"error_not_found", -1, -1, -1});
        }

        return trace;
    }

    ExecutionTrace reverse() {
        ExecutionTrace trace;
        trace.complexity = "O(n)";

        if (!head || !head->next) {
            trace.steps.push_back({"error_short", -1, -1, -1});
            return trace;
        }

        std::shared_ptr<Node> prev = nullptr;
        std::shared_ptr<Node> current = head;
        std::shared_ptr<Node> next = nullptr;

        trace.steps.push_back({"highlight_head", -1, current->id, -1});

        while (current != nullptr) {
            next = current->next;
            if (next) {
                trace.steps.push_back({"traverse", -1, current->id, next->id});
            }
            
            // Reverse pointer step
            trace.steps.push_back({"reverse_link", -1, current->id, prev ? prev->id : -1});
            
            current->next = prev;
            prev = current;
            current = next;
        }

        head = prev;
        trace.steps.push_back({"update_head", -1, -1, head ? head->id : -1});

        return trace;
    }

    crow::json::wvalue getState() const {
        crow::json::wvalue res;
        auto current = head;
        int i = 0;
        while (current) {
            res["nodes"][i]["id"] = current->id;
            res["nodes"][i]["value"] = current->data;
            if (current->next) {
                res["nodes"][i]["next_id"] = current->next->id;
            } else {
                res["nodes"][i]["next_id"] = -1;
            }
            current = current->next;
            i++;
        }
        if (i == 0) {
            res["nodes"] = crow::json::wvalue::list(); // Empty list mapping
        }
        res["head_id"] = head ? head->id : -1;
        return res;
    }
};

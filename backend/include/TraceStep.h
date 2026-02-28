#pragma once

#include <string>
#include <vector>
#include "crow.h" // Utilizing crow::json for json builders

struct StepAction {
    std::string action;
    int value; // Optional, use -1 or similar for null
    int from;  // Optional pointer index
    int to;    // Optional pointer index

    crow::json::wvalue to_json() const {
        crow::json::wvalue res;
        res["action"] = action;
        if (value != -1) res["value"] = value;
        if (from != -1) res["from"] = from;
        if (to != -1) res["to"] = to;
        return res;
    }
};

struct ExecutionTrace {
    std::vector<StepAction> steps;
    std::string complexity;

    crow::json::wvalue to_json() const {
        crow::json::wvalue res;
        for (size_t i = 0; i < steps.size(); ++i) {
            res["steps"][i] = steps[i].to_json();
        }
        res["complexity"] = complexity;
        return res;
    }
};

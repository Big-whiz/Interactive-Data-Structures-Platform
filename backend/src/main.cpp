#include "LinkedList.h"
#include "Queue.h"
#include "Stack.h"
#include "crow.h"
#include <iostream>
#include <mutex>

struct CORS {
  struct context {};
  void before_handle(crow::request & /*req*/, crow::response & /*res*/,
                     context & /*ctx*/) {}
  void after_handle(crow::request &req, crow::response &res,
                    context & /*ctx*/) {
    if (req.method == crow::HTTPMethod::OPTIONS) {
      res.code = 200;
    }
    res.add_header("Access-Control-Allow-Origin", "*");
    res.add_header("Access-Control-Allow-Methods",
                   "GET, POST, OPTIONS, PUT, DELETE");
    res.add_header("Access-Control-Allow-Headers", "*");
  }
};

int main() {
  crow::App<CORS> app;

  // We'll keep a simple global state for the Stack for demo purposes
  Stack<int> myStack;
  std::mutex mtx;

  // CORS Middleware - allow frontend to communicate
  CROW_ROUTE(app, "/").methods(crow::HTTPMethod::OPTIONS)([]() {
    auto res = crow::response(204);

    return res;
  });

  CROW_ROUTE(app, "/stack/push")
      .methods(crow::HTTPMethod::POST, crow::HTTPMethod::OPTIONS)(
          [&myStack, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(200);

              return res;
            }

            auto body = crow::json::load(req.body);
            if (!body || !body.has("value")) {
              std::cout << "Bad Request! body: " << req.body << std::endl;
              auto err_res =
                  crow::response(400, "Invalid JSON or missing 'value'");
              return err_res;
            }

            int value = body["value"].i();

            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myStack.push(value);

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/stack/pop")
      .methods(crow::HTTPMethod::POST, crow::HTTPMethod::OPTIONS)(
          [&myStack, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(200);

              return res;
            }

            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myStack.pop();

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/stack/peek")
      .methods(crow::HTTPMethod::GET, crow::HTTPMethod::OPTIONS)(
          [&myStack, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(204);

              return res;
            }

            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myStack.peek();

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/stack/state")
      .methods(crow::HTTPMethod::GET, crow::HTTPMethod::OPTIONS)(
          [&myStack, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(204);

              return res;
            }

            std::lock_guard<std::mutex> lock(mtx);
            crow::json::wvalue res_json;
            const auto &state = myStack.getState();
            for (size_t i = 0; i < state.size(); ++i) {
              res_json["elements"][i] = state[i];
            }

            auto res = crow::response(res_json);

            return res;
          });

  // --- QUEUE ---
  CircularQueue<int> myQueue(7);

  CROW_ROUTE(app, "/queue/enqueue")
      .methods(crow::HTTPMethod::POST, crow::HTTPMethod::OPTIONS)(
          [&myQueue, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(200);

              return res;
            }

            auto body = crow::json::load(req.body);
            if (!body || !body.has("value")) {
              std::cout << "Bad Request! body: " << req.body << std::endl;
              auto err_res =
                  crow::response(400, "Invalid JSON or missing 'value'");
              return err_res;
            }

            int value = body["value"].i();

            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myQueue.enqueue(value);

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/queue/dequeue")
      .methods(crow::HTTPMethod::POST, crow::HTTPMethod::OPTIONS)(
          [&myQueue, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(200);

              return res;
            }

            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myQueue.dequeue();

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/queue/state")
      .methods(crow::HTTPMethod::GET, crow::HTTPMethod::OPTIONS)(
          [&myQueue, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(204);

              return res;
            }

            std::lock_guard<std::mutex> lock(mtx);
            auto res = crow::response(myQueue.getState());

            return res;
          });

  // --- LINKED LIST ---
  LinkedList<int> myList;

  CROW_ROUTE(app, "/list/insertHead")
      .methods(crow::HTTPMethod::POST, crow::HTTPMethod::OPTIONS)(
          [&myList, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(200);

              return res;
            }

            auto body = crow::json::load(req.body);
            if (!body || !body.has("value")) {
              std::cout << "Bad Request! body: " << req.body << std::endl;
              auto err_res =
                  crow::response(400, "Invalid JSON or missing 'value'");
              return err_res;
            }

            int value = body["value"].i();
            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myList.insertHead(value);

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/list/insertTail")
      .methods(crow::HTTPMethod::POST, crow::HTTPMethod::OPTIONS)(
          [&myList, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(200);

              return res;
            }

            auto body = crow::json::load(req.body);
            if (!body || !body.has("value")) {
              std::cout << "Bad Request! body: " << req.body << std::endl;
              auto err_res =
                  crow::response(400, "Invalid JSON or missing 'value'");
              return err_res;
            }

            int value = body["value"].i();
            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myList.insertTail(value);

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/list/delete")
      .methods(crow::HTTPMethod::POST, crow::HTTPMethod::OPTIONS)(
          [&myList, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(200);

              return res;
            }

            auto body = crow::json::load(req.body);
            if (!body || !body.has("value")) {
              std::cout << "Bad Request! body: " << req.body << std::endl;
              auto err_res =
                  crow::response(400, "Invalid JSON or missing 'value'");
              return err_res;
            }

            int value = body["value"].i();
            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myList.deleteValue(value);

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/list/reverse")
      .methods(crow::HTTPMethod::POST, crow::HTTPMethod::OPTIONS)(
          [&myList, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(200);

              return res;
            }

            std::lock_guard<std::mutex> lock(mtx);
            ExecutionTrace trace = myList.reverse();

            auto res = crow::response(trace.to_json());

            return res;
          });

  CROW_ROUTE(app, "/list/state")
      .methods(crow::HTTPMethod::GET, crow::HTTPMethod::OPTIONS)(
          [&myList, &mtx](const crow::request &req) {
            if (req.method == crow::HTTPMethod::OPTIONS) {
              auto res = crow::response(204);

              return res;
            }

            std::lock_guard<std::mutex> lock(mtx);
            auto res = crow::response(myList.getState());

            return res;
          });

  app.port(8080).multithreaded().run();
}

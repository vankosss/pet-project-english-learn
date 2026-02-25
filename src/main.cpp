#include <iostream>
#include "crow.h"
#include <random>
#include <algorithm>
#include "importer.h"
#include <fstream>
#include <nlohmann/json.hpp>

int main() {

	std::ifstream file("config.json");
	auto config = nlohmann::json::parse(file);
	
	std::string uri_str = config["mongodb_uri"];
	std::string database_name = config["database_name"];
	std::string table_name = config["table_name"];
	
	mongocxx::instance inst{};
	mongocxx::uri uri{ uri_str };
	mongocxx::client conn{ uri };
	auto collection = conn[database_name][table_name];

	import_words(collection);

	try {
		crow::SimpleApp app;

		CROW_ROUTE(app, "/api/info").methods("GET"_method) ([]() {

			crow::json::wvalue data;
			data["author"] = "vankos";
			data["stack"] = "C++, React, Vite, MongoDB";
			data["library"] = "Crow";
			data["architecture"] = "RESTful API, Monolith";
			return data;
			});

		CROW_ROUTE(app, "/api/dictionary").methods("GET"_method)([&collection]() {

			crow::json::wvalue dictionary_list;
			int it = 0;
			auto filter = bsoncxx::builder::basic::make_document();
			auto cursor = collection.find(filter.view());

			for (auto&& doc : cursor) {
				if (doc["english"] && doc["english"].type() == bsoncxx::type::k_string) {
					dictionary_list[it]["english"] = std::string(doc["english"].get_string().value);
				}

				if (doc["russian"] && doc["russian"].type() == bsoncxx::type::k_array) {
					auto array = doc["russian"].get_array().value;
					std::vector<std::string> temp;
					for (auto&& element : array) {
						temp.push_back(std::string(element.get_string().value));
					}
					dictionary_list[it]["russian"] = temp;
				}
				it++;
			}
			return dictionary_list;
			});

		CROW_ROUTE(app, "/api/quiz").methods("GET"_method)([&collection]() {

			crow::json::wvalue data;
			mongocxx::pipeline pipe;
			auto filter = bsoncxx::builder::basic::make_document(bsoncxx::builder::basic::kvp("learned", bsoncxx::builder::basic::make_document(bsoncxx::builder::basic::kvp("$ne", true))));
			pipe.match(filter.view());
			pipe.sample(3);
			auto cursor = collection.aggregate(pipe);
			int it = 0;
			for (auto&& doc : cursor) {
				data[it]["id"] = doc["_id"].get_oid().value.to_string();
				data[it]["word"] = std::string(doc["english"].get_string().value);

				if (doc["russian"] && doc["russian"].type() == bsoncxx::type::k_array) {
					auto array = doc["russian"].get_array().value;
					std::vector<std::string> temp;
					for (auto&& element : array) {
						temp.push_back(std::string(element.get_string().value));
					}
					data[it]["translations"] = temp;
				}
				it++;
			}
			return data;
			});

		CROW_ROUTE(app, "/api/quiz/check").methods("POST"_method)([&collection](const crow::request& request) {

			auto data = crow::json::load(request.body);

			if (!data.has("rus_word") || !data.has("eng_word")) {
				return crow::response(400, "Invalid JSON");
			}

			std::string eng_word = data["eng_word"].s();
			std::string rus_word = data["rus_word"].s();
			int attempts = data.has("attempts") ? data["attempts"].i() : 3;
			std::vector<std::string> correct_rus_words;

			auto filter = bsoncxx::builder::stream::document()
				<< "english" << eng_word
				<< bsoncxx::builder::stream::finalize;

			auto result = collection.find_one(filter.view());

			if (!result) {
				return crow::response(404, "Not found");
			}

			auto doc = result->view();

			if (doc["learned"] && doc["learned"].type() == bsoncxx::type::k_bool) {
				if (doc["learned"].get_bool().value == true) {
					crow::json::wvalue resp;
					resp["status"] = "already_learned";
					return crow::response(200, resp);
				}
			}

			bool is_correct = false;
			std::vector<std::string> correct_answers;

			if (doc["russian"] && doc["russian"].type() == bsoncxx::type::k_array) {
				auto array = doc["russian"].get_array().value;
				for (auto&& element : array) {
					std::string russian_word = std::string(element.get_string().value);
					correct_answers.push_back(russian_word);

					if (russian_word == rus_word) {
						is_correct = true;
					}
				}
			}

			crow::json::wvalue response_body;

			if (is_correct) {
				auto update_doc = bsoncxx::builder::basic::make_document(bsoncxx::builder::basic::kvp("$set", bsoncxx::builder::basic::make_document(bsoncxx::builder::basic::kvp("learned", true))));
				collection.update_one(filter.view(), update_doc.view());
				response_body["status"] = "correct";
				return crow::response(200, response_body);
			}

			attempts--;
			if (attempts <= 0) {
				response_body["status"] = "failed";
				response_body["english"] = eng_word;
				response_body["translations"] = correct_answers;
			}
			else {
				response_body["status"] = "incorrect";
				response_body["attempts"] = attempts;
			}

			return crow::response(200, response_body);
			});

		app.port(18080).multithreaded().run();
	}
	catch (const std::exception& e) {
		std::cerr << "Error: " << e.what() << std::endl;
	}

	return 0;
}
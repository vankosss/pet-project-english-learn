#pragma once
#include <string>
#include <vector>
#include <mongocxx/client.hpp>
#include <mongocxx/instance.hpp>
#include <mongocxx/uri.hpp>
#include <bsoncxx/json.hpp>
#include <bsoncxx/builder/basic/document.hpp>
#include <bsoncxx/builder/basic/array.hpp>
#include <bsoncxx/builder/basic/kvp.hpp>
#include <bsoncxx/builder/stream/document.hpp>
#include <bsoncxx/builder/stream/helpers.hpp>
#include <bsoncxx/builder/stream/array.hpp>
#include <mongocxx/exception/exception.hpp>
#include <mongocxx/options/update.hpp>
#include <fstream>
#include <nlohmann/json.hpp>

void import_words(mongocxx::collection& collection) {

    std::ifstream file("words.json");
    if (!file.is_open()) {
        std::cerr << "Error: words.json not found" << std::endl;
        return;
    }

    nlohmann::json words;
    try {
        words = nlohmann::json::parse(file);
    }
    catch (const std::exception& e) {
        std::cerr << "Error: " << e.what() << std::endl;
    }

    try {
        collection.create_index(
            bsoncxx::builder::stream::document() << "english" << 1 << bsoncxx::builder::stream::finalize,
            mongocxx::options::index().unique(true)
        );
    }
    catch (...) {}

    int new_count = 0;
    int updated_count = 0;

    for (const auto& word : words) {
        try {

            std::string english_word = word["english"];
            auto russian_word = word["russian"];

            auto filter = bsoncxx::builder::stream::document() << "english" << english_word << bsoncxx::builder::stream::finalize;

            auto array_builder = bsoncxx::builder::stream::array{};
            for (const auto& ru : russian_word) {
                array_builder << ru.get<std::string>();
            }

            auto update = bsoncxx::builder::stream::document()
                << "$set" << bsoncxx::builder::stream::open_document
                << "russian" << array_builder
                << bsoncxx::builder::stream::close_document
                << "$setOnInsert" << bsoncxx::builder::stream::open_document
                << "learned" << false
                << bsoncxx::builder::stream::close_document
                << bsoncxx::builder::stream::finalize;

            mongocxx::options::update update_opts;
            update_opts.upsert(true);

            auto result = collection.update_one(filter.view(), update.view(), update_opts);

            if (result) {
                if (result->upserted_id()) {
                    new_count++;
                }
                else {
                    updated_count++;
                }
            }

        }
        catch (const std::exception& e) {
            std::cerr << "Error: " << e.what() << std::endl;
        }
    }
}
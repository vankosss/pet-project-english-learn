cmake_minimum_required(VERSION 3.20)
project(englishapp LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_EXPORT_COMPILE_COMMANDS ON) 
find_package(Crow CONFIG REQUIRED) 
find_package(mongocxx CONFIG REQUIRED)
find_package(bsoncxx CONFIG REQUIRED)
find_package(nlohmann_json CONFIG REQUIRED)
set(SOURCES
  src/main.cpp
  src/importer.h
)
add_executable(${PROJECT_NAME} ${SOURCES})
target_include_directories(${PROJECT_NAME} PRIVATE ${CMAKE_CURRENT_SOURCE_DIR}/src)
target_link_libraries (${PROJECT_NAME} PRIVATE
   Crow::Crow
   mongo::mongocxx_shared
   mongo::bsoncxx_shared
   nlohmann_json::nlohmann_json
)

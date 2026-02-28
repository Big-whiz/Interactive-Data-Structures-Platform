cmake_minimum_required(VERSION 3.15)
project(DataStructuresAPI)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Find Asio (required by Crow, but header-only on Ubuntu)
# find_package(asio REQUIRED)

# Include Crow (header only)
include_directories(include)

# Add executable
add_executable(Server src/main.cpp)

# Link threads
find_package(Threads REQUIRED)
target_link_libraries(Server Threads::Threads)

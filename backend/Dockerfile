FROM ubuntu:24.04

RUN apt-get update && apt-get install -y \
    build-essential \
    cmake \
    libasio-dev \
    git \
    wget \
    make \
    g++

WORKDIR /app

# Download Crow header
RUN mkdir -p /app/include && \
    wget https://github.com/CrowCpp/Crow/releases/download/v1.0+5/crow_all.h -O /app/include/crow.h

COPY . /app

RUN mkdir -p build && cd build && \
    cmake .. && \
    make

EXPOSE 8080

CMD ["./build/Server"]

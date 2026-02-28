# Interactive Data Structures Platform

An interactive platform for visualizing and learning data structures.

## Overview

This project consists of:
- **Frontend:** A React application built with Vite and Tailwind CSS.
- **Backend:** A C++ API server exploring the use of modern C++ standard libraries and the Crow framework for web endpoints.

## Prerequisites

- Docker and Docker Compose (recommended)
- Or locally: Node.js (for frontend), CMake and C++ compiler (for backend).

## Running the Application

The easiest way to run the application is using Docker Compose.

1. Clone the repository.
2. Run `docker-compose up --build`, or use the `start.bat` script provided for Windows environments.
3. Open `http://localhost:5173` to view the frontend in your browser.
4. The backend API is available at `http://localhost:8080`.

## Project Structure

- `/frontend` - React SPA (Vite, Tailwind, Framer Motion)
- `/backend` - C++ implementation for API routes using `Crow`

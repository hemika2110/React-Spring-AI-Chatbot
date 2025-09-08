 # AI Chatdesk

Your friendly personal assistant powered by OpenAI

# Overview

AI Chatdesk is a chatbot project built with Spring Boot and React, using the OpenAI API for generating intelligent responses. The backend provides REST endpoints that handle user queries, while the frontend offers a simple and responsive chat interface. Both applications can be run individually or together using Docker.

# Features
	•	Spring Boot backend connected to OpenAI
	•	React frontend with a clean chat UI
	•	Environment variables for secure API key storage
	•	Docker support to run frontend and backend together

# Demo
Below are screenshots of the chatbot in action:
### Image Example
![Chatbot Screenshot 1](./chatbot1.png)
![Chatbot Screenshot 2](./chatbot2.png)

# How to Run

To start the project, you need to set up your OpenAI API key in a .env file inside the backend folder. Once the key is configured, you can either run the applications separately or run them together using Docker.

If you choose to run them separately, start the Spring Boot backend first. Once the backend is up, you can launch the React frontend. The backend will be available on http://localhost:8080, and the frontend will be available on http://localhost:3000.

If you prefer Docker, you can simply bring up both applications at once. Docker will build and start the containers for you, allowing you to access the backend on port 8080 and the frontend on port 3000 without needing to run each part manually.

# Notes
	•	The .env file should contain your OpenAI API key and is already ignored from version control.
	•	The backend must always be running before the frontend can display responses.
	•	This project was built as a personal learning exercise and demo but can be extended with authentication, database storage, or advanced UI features.

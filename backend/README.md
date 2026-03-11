# 🍳 Recipe Companion — Backend

This is the **FastAPI backend** for the Recipe Companion application.

The backend is responsible for:

- parsing uploaded recipes
- managing the cooking assistant agent
- interacting with the Gemini AI model
- exposing API endpoints used by the frontend

---

# Tech Stack

- **Python**
- **FastAPI**
- **pydantic-ai**
- **Google Gemini API**

---

# API Endpoints

The backend exposes the following endpoints:

```
POST /upload
POST /copilotkit
GET  /health
```

---

## POST /upload

Uploads a recipe document and extracts structured recipe data.

Supported file types:

- `.txt`
- `.pdf`

Returns:

- parsed recipe
- conversation thread ID
- initial agent state

---

## POST /copilotkit

Endpoint used by **CopilotKit** to send chat messages to the cooking assistant.

The assistant can perform actions such as:

```
scale_recipe
go_to_next_step
add_ingredient
remove_ingredient
substitute_ingredient
```

---

## GET /health

Simple health check endpoint used to verify that the backend service is running.

Example:

```
GET http://localhost:8000/health
```

Response:

```
{
  "status": "ok"
}
```

---

# Setup

## 1. Install Dependencies

The project uses **uv** for dependency management.

Install uv if needed:

```bash
pip install uv
```

Install project dependencies:

```bash
cd backend
uv sync
```

---

# Environment Configuration

Create a `.env` file inside the backend directory.

Example:

```
GEMINI_API_KEY=your_api_key_here
LLM_MODEL=gemini-2.5-flash
```

---

## Get a Gemini API Key

1. Go to:

```
https://aistudio.google.com/apikey
```

2. Sign in with a Google account

3. Create a new API key

4. Add the key to the `.env` file

---

# Running the Backend

Start the API server:

```bash
uv run uvicorn src.main:app --reload --port 8000
```

The API will be available at:

```
http://localhost:8000
```

---

# API Documentation

FastAPI automatically generates API documentation.

Open:

```
http://localhost:8000/docs
```

---

# Development Commands

The repository includes helpful Make commands.

```
make help             # Show available commands
make format           # Format code
make lint             # Run linter
make test             # Run all tests
make test-unit        # Run unit tests only
make test-integration # Run integration tests
```

---

# Architecture Overview

The backend uses an **AI agent** that maintains the following state:

```ts
interface RecipeContext {
  document_text: string | null;
  recipe: Recipe | null;
  current_step: number;
  scaled_servings: number | null;
  checked_ingredients: string[];
  cooking_started: boolean;
}
```

The agent receives chat messages from CopilotKit and triggers actions that modify the recipe state.

The frontend subscribes to these state updates and updates the UI automatically.

---

# Future Improvements

Possible backend extensions include:

- recipe validation
- improved ingredient substitution logic
- persistent cooking sessions
- improved LLM prompting
- better instruction rewriting when ingredients change

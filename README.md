# 🍳 Recipe Companion

An AI-powered cooking companion that extracts structured recipe data from uploaded documents and guides users step-by-step through the cooking process.

Users can upload a recipe, review its ingredients and steps, and interact with an AI assistant that can scale servings, substitute ingredients, track cooking progress, and modify the recipe through natural conversation.

---

# Features

## 📄 Recipe Upload

Upload a **PDF or text recipe document** and extract structured data including:

- Title
- Description
- Ingredients
- Cooking steps
- Prep and cook times
- Servings
- Cuisine
- Difficulty

Once uploaded, the recipe is parsed and rendered immediately in the UI.

---

## 🤖 AI Cooking Assistant

The assistant is powered by **CopilotKit** and interacts with the UI through structured actions.

Example user commands:

```
What is the first step?
Double the recipe
Add 2 onions
Replace garlic with shallots
What's next?
Go back one step
```

The assistant updates the UI by triggering actions such as:

- `scale_recipe`
- `start_cooking`
- `go_to_next_step`
- `go_to_step`
- `toggle_ingredient_ready`
- `add_ingredient`
- `remove_ingredient`
- `substitute_ingredient`

---

## 🍝 Live Cooking Interface

The recipe panel visualizes the cooking process with:

- Ingredient checklist
- Cooking progress bar
- Current step focus panel
- Step status indicators
- Recipe scaling indicators

This allows users to cook interactively with the assistant.

---

## 💬 Chat Interface

The cooking assistant includes:

- Conversational chat UI
- User and assistant message bubbles
- Auto-scrolling chat
- Loading states and streaming responses

---

## ✨ Rich UI Experience

The interface includes:

- Smooth UI transitions
- Ingredient completion tracking
- Cooking progress visualization
- Responsive layout
- Polished chat styling

---

# Architecture

The application consists of two parts:

```
frontend (Next.js)
backend  (Python FastAPI)
```

---

## Frontend

Technologies used:

- Next.js
- React
- TailwindCSS
- CopilotKit

Key UI modules:

```
components/
  chat/
  recipe/
  upload/
  providers/
```

Recipe state is stored in the frontend using React state.

The assistant can read this state through:

useCopilotReadable()

When the assistant needs to modify the recipe, it triggers structured
frontend actions registered using:

useCopilotAction()

These actions update the React state, which causes the UI to re-render
and reflect the updated recipe.

---

## Backend

The backend is provided and handles:

- Recipe parsing
- Agent orchestration
- CopilotKit integration
- AI model calls

API endpoints:

```
POST /upload
POST /copilotkit
GET  /health
```

---

# Recipe State Model

The assistant maintains shared state:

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

Whenever the assistant updates this state, the UI updates automatically.

---

# Running the Project

## 1. Clone the repository

```bash
git clone https://github.com/Mohamed-Abobaker/recipe-companion.git
cd recipe-companion
```

---

# Backend Setup

## Requirements

- Python 3.11+
- `uv` package manager

Install uv if needed:

```bash
pip install uv
```

---

## Install dependencies

```bash
cd backend
uv sync
```

---

## Environment variables

Create a `.env` file inside the `backend` directory:

```
GEMINI_API_KEY=your_gemini_api_key
LLM_MODEL=gemini-2.5-flash
```

You can obtain a Gemini API key here:

https://ai.google.dev

# Environment Variables 2

Create a `.env.local` file inside the `frontend` directory.

Example:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

This variable defines the backend API base URL used by the frontend.

The backend must be running at this address for the application to work.

---

## Start backend

```bash
uv run uvicorn src.main:app --reload --port 8000
```

Backend runs at:

```
http://localhost:8000
```

API docs:

```
http://localhost:8000/docs
```

---

# Frontend Setup

Open a new terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

# Application Flow

### 1. Upload Recipe

```
POST /upload
```

Backend returns:

- Parsed recipe
- Thread ID
- Initial agent state

---

### 2. Render Recipe

The UI displays:

- Ingredients
- Steps
- Metadata
- Cooking progress

---

### 3. Chat Interaction

```
POST /api/copilotkit
```

Chat requests are sent to a CopilotKit runtime endpoint implemented
as a Next.js API route:

POST /api/copilotkit

---

### 4. Agent Triggers Actions

Example actions:

```
scale_recipe
go_to_next_step
add_ingredient
remove_ingredient
```

---

### 5. UI Updates Automatically

The recipe state is stored in the frontend using React state.

The assistant receives the current recipe and cooking session context
through `useCopilotReadable()`. When the assistant needs to modify the
recipe (for example scaling servings or moving to the next step), it
invokes structured frontend actions registered using `useCopilotAction()`.

These actions update the React state, causing the UI to automatically
re-render and reflect the updated recipe.

---

# Error Handling

The UI handles:

- Upload failures
- Network errors
- Invalid files
- Agent errors

Errors are surfaced clearly in the interface.

---

# Testing

For the purposes of this challenge, the focus was on **interactive functionality and AI integration**.

Manual testing was performed for the following scenarios:

### Upload Flow

- Upload TXT recipes
- Upload PDF recipes
- Invalid file handling

---

### Cooking Flow

Example assistant interactions tested:

```
What is the first step?
Start cooking
Next step
Go to step 3
Go back one step
```

---

### Recipe Modifications

```
Double the recipe
Add ingredients
Remove ingredients
Substitute ingredients
```

---

### UI Behavior

- Ingredient checklist updates
- Progress bar updates
- Step highlighting
- Chat auto-scroll
- Loading states

---

# Future Testing Improvements

If this were a production system, the following tests would be added:

### Unit Tests

Using **Jest + React Testing Library**

Examples:

- RecipePanel rendering
- Ingredient toggle logic
- Step highlighting
- Cooking progress calculation

---

### Integration Tests

Using **Playwright or Cypress**

Examples:

- Full upload → cook → assistant workflow
- Chat interaction flows
- Ingredient substitution
- Recipe scaling

---

# Future Improvements

Possible extensions:

- Voice input for hands-free cooking
- Mobile cooking mode
- Cooking timers
- Recipe history
- Persistent sessions
- Ingredient substitution suggestions

---

# Design Decisions

### CopilotKit Integration

The application uses CopilotKit actions rather than direct JSON patch updates from the LLM.  
This ensures that all state updates occur through controlled functions, preventing invalid state mutations.

### Structured Recipe Rendering

Instead of rendering the recipe as plain text, the UI organizes ingredients and steps into structured components.  
This improves usability while cooking and allows the assistant to interact with the recipe state.

### State Synchronization

Recipe state is owned by the frontend and stored in React state.

The assistant can read the current recipe state through
`useCopilotReadable()`, and modify the recipe through structured
`useCopilotAction()` handlers. This ensures that all state updates
occur through controlled functions, keeping the UI predictable and
preventing invalid direct state mutations from the LLM.

---

# Known Limitations

Some advanced recipe transformations (such as complex ingredient substitutions across multiple steps) depend on the backend agent logic and may not always perfectly update the recipe instructions.

In a production system, additional validation would be added to ensure consistency between ingredient changes and cooking steps.

---

# Summary

Recipe Companion demonstrates how **structured recipe extraction and conversational AI** can work together to create an interactive cooking assistant.

Users can upload recipes, visualize cooking progress, and naturally interact with an AI assistant that modifies and guides the recipe in real time.

# 🍳 Recipe Companion — Frontend

This is the **Next.js frontend** for the Recipe Companion application.

The frontend allows users to:

- Upload recipe documents
- View structured recipe data
- Interact with an AI cooking assistant
- Track cooking progress
- Modify recipes through conversation

The application communicates with the backend API and uses **CopilotKit** to integrate a conversational cooking assistant.

---

# Tech Stack

- **Next.js**
- **React**
- **TailwindCSS**
- **CopilotKit**

---

# Features

### Recipe Upload

Users can upload `.txt` or `.pdf` recipe files which are sent to the backend for parsing.

### Recipe Visualization

The UI displays structured recipe data including:

- title
- description
- servings
- prep & cook time
- ingredients
- cooking steps

### Cooking Progress

The interface includes:

- ingredient checklist
- progress bar
- current step focus panel
- step completion states

### AI Cooking Assistant

Users can interact with the assistant via chat:

Example commands:

```
What is the first step?
Start cooking
Next step
Double the recipe
Replace garlic with shallots
Add onions
```

The assistant updates the recipe UI in real time.

---

# Running the Frontend

## Install dependencies

```bash
npm install
```

---

## Start the development server

```bash
npm run dev
```

---

## Open the application

```
http://localhost:3000
```

The frontend expects the backend API to be running at:

```
http://localhost:8000
```

---

# Environment Variables

Create a `.env.local` file inside the `frontend` directory.

Example:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

This variable defines the backend API base URL used by the frontend.

The backend must be running at this address for the application to work.

---

# Backend Dependency

The frontend requires the backend API to be running.

See the backend setup instructions:

```
../backend/README.md
```

---

# Application Flow

### 1. Upload Recipe

The frontend sends the recipe file to:

```
POST /upload
```

The backend responds with:

- parsed recipe
- conversation thread ID
- initial agent state

---

### 2. Render Recipe

The UI displays:

- ingredients
- steps
- metadata
- cooking progress

---

### 3. Chat Interaction

Chat requests are sent to a CopilotKit runtime endpoint implemented as a Next.js API route:

```
POST /api/copilotkit
```

---

### 4. Agent Updates State

The AI assistant triggers actions such as:

```
scale_recipe
go_to_next_step
add_ingredient
remove_ingredient
substitute_ingredient
```

---

### 5. UI Updates Automatically

The frontend stores the recipe session state locally using React state.

The assistant receives the current recipe context through
`useCopilotReadable()` and interacts with the UI by invoking structured
actions registered with `useCopilotAction()`.

These actions update the React state, which causes the interface to
re-render automatically.

---

# Future Improvements

Potential extensions include:

- voice input
- mobile cooking mode
- cooking timers
- persistent cooking sessions
- recipe history

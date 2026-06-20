# StudyForge ⚒️ - Ultimate Study Dashboard

StudyForge is a modern, responsive, full-stack study productivity website helping college students manage schedules, assignments, note-taking, flashcards (spaced repetition), focus blocks (Pomodoro), and exam preparations in a central dashboard.

The interface is inspired by a blend of **Notion** (spacious content spaces, sidebar folders, neat typography), **Duolingo** (learning streaks, experience levels, solid borders), and **Google Calendar** (timetable schedules, color markers).

---

## 🚀 Key Features

1. **Personal Dashboard**: View daily progress trackers, upcoming exam countdowns, today's schedule slots, habit checkboxes, and active streaks.
2. **Pomodoro Timer**: Immersive focus timer (25 min, short/long breaks, custom lengths) floating globally with Web Audio API chime notifications.
3. **Task Engine**: Track tasks with priority labels (High, Medium, Low), filter by subject, and sort by deadlines. Earn +50 XP on completion!
4. **Study Notes**: Foldered content organizer with a built-in WYSIWYG editor (Headings, bold/italic format, quote blocks) and auto-saves.
5. **Weekly Planner**: Create weekly timetables and class slots. Offers a simulator sync with external calendars.
6. **Exam Prep**: Log exam dates, track syllabus completion progress bars, and check off units.
7. **Flashcards & Spaced Repetition**: Quiz yourself with 3D flipping cards, select review grades (Forgot, Hard, Good, Easy), and recalculate intervals using the **SuperMemo-2 (SM-2)** algorithm.
8. **AI Study Partner**: Integrated chatbot assistant to resolve doubt explanations, write summaries, and clarify concepts.
9. **Analytics Reports**: Visual charts (Recharts) detailing study hours per day, subject distributions, and automated study tips.
10. **Acoustic Focus**: Built-in ambient player streaming lofi tracks, white noise, and rain cafes.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React.js, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons.
- **Backend**: Node.js, Express.js.
- **Database**: Offline-first hybrid. Persists to a local JSON file (`server/src/data/db.json`) on the backend and browser `localStorage` on the frontend.
- **AI Integrations**: Native HTTP REST connection to Google's **Gemini 1.5 Flash API** (with a keyword-matching fallback model when offline).

---

## 📦 Getting Started

### Prerequisites
- Node.js (v18+) and npm installed.

### 1. Installation
Run the helper installer at the root directory to download dependencies for all workspaces:
```bash
npm run install-all
```

### 2. Configure Environment Variables (Optional)
To activate live AI responses, create a `.env` file in the `server` directory and add your Gemini API Key:
```env
PORT=5000
GEMINI_API_KEY=AIzaSy...
```
*Note: If no API key is specified, StudyForge falls back to a smart mock tutor that answers questions on DBMS, Linear Algebra, Quantum Physics, and Study Plans.*

### 3. Launching the Application
Launch both the frontend client dev server and the backend Express server concurrently with a single command:
```bash
npm run dev
```
- Frontend will open at: [http://localhost:5173](http://localhost:5173)
- Backend API will listen on: [http://localhost:5000](http://localhost:5000)

---

## 🧑‍💻 Code Quality & Structure
- **Self-Seeding**: The backend automatically boots with beautiful realistic database records on first launch.
- **Resilient Offline Fallback**: If the backend is shut down, the client app redirects all CRUD queries to `localStorage` automatically, allowing 100% features functionality without a running server!

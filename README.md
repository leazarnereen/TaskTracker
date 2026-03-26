# TaskFlow — Full-Stack Task Management System

A production-ready task management app built with **React**, **Node.js + Express**, and **MongoDB**.

---

## Features

- **Authentication** — JWT-based signup/login, protected routes
- **Task CRUD** — Create, view, edit, delete tasks
- **Mark Complete** — One-click toggle with visual feedback
- **Task Fields** — Title, Description, Status (Todo / In Progress / Done), Priority (Low / Medium / High), Due Date
- **Filters & Search** — Filter by status, priority; full-text search on title/description
- **Sorting** — Sort by due date, priority, created date, last updated; ascending/descending
- **Pagination** — 10 tasks per page with smart page number display
- **Analytics** — Stats cards, pie charts (status + priority), bar charts (7-day activity, priority distribution), completion rate progress bar
- **Dark Mode** — Full dark/light theme toggle, persisted in localStorage
- **Overdue detection** — Visual indicator for past-due tasks
- **Responsive design** — Works on mobile and desktop

---

## Stack

| Layer     | Tech                            |
|-----------|---------------------------------|
| Frontend  | React 18, React Router v6, Recharts, Axios, react-hot-toast, Lucide icons |
| Backend   | Node.js, Express, Mongoose      |
| Database  | MongoDB                         |
| Auth      | JWT (jsonwebtoken), bcryptjs    |
| Validation| express-validator               |

---



## SetUp Steps
**Prerequisites:** Node.js v18+, MongoDB (local or Atlas)

**Backend**
```bash
cd taskflow/backend
npm install
npm run dev
```
Runs at `http://localhost:5000`

**Frontend**
```bash
cd taskflow/frontend
npm install
npm start
```
Runs at `http://localhost:3000`

Update `backend/.env` with your MongoDB URI and a strong JWT secret before running in production.

---


## API Reference

### Auth

| Method | Endpoint          | Description         | Auth |
|--------|-------------------|---------------------|------|
| POST   | /api/auth/signup  | Register new user   | No   |
| POST   | /api/auth/login   | Login, get JWT      | No   |
| GET    | /api/auth/me      | Get current user    | Yes  |

### Tasks

| Method | Endpoint                   | Description                    | Auth |
|--------|----------------------------|--------------------------------|------|
| GET    | /api/tasks                 | List tasks (filter/sort/page)  | Yes  |
| POST   | /api/tasks                 | Create task                    | Yes  |
| GET    | /api/tasks/:id             | Get single task                | Yes  |
| PUT    | /api/tasks/:id             | Update task                    | Yes  |
| DELETE | /api/tasks/:id             | Delete task                    | Yes  |
| PATCH  | /api/tasks/:id/complete    | Toggle complete/incomplete     | Yes  |

#### GET /api/tasks — Query Parameters

| Param      | Values                            | Default     |
|------------|-----------------------------------|-------------|
| status     | todo / inprogress / done / all    | (all)       |
| priority   | low / medium / high / all         | (all)       |
| search     | string                            | (none)      |
| sortBy     | createdAt / dueDate / priority / updatedAt | createdAt |
| sortOrder  | asc / desc                        | desc        |
| page       | integer                           | 1           |
| limit      | integer (max 50)                  | 10          |

### Analytics

| Method | Endpoint        | Description             | Auth |
|--------|-----------------|-------------------------|------|
| GET    | /api/analytics  | Get task insights       | Yes  |

---

## Environment Variables

### Backend (`backend/.env`)

| Variable      | Description                      | Default                              |
|---------------|----------------------------------|--------------------------------------|
| PORT          | Server port                      | 5000                                 |
| MONGODB_URI   | MongoDB connection string        | mongodb://localhost:27017/taskflow   |
| JWT_SECRET    | Secret key for JWT signing       | (change this in production!)         |
| JWT_EXPIRE    | JWT expiration time              | 7d                                   |
| FRONTEND_URL  | Frontend URL for CORS            | http://localhost:3000                |
| NODE_ENV      | Environment                      | development                          |

### Frontend (`frontend/.env`)

| Variable             | Description           | Default                      |
|----------------------|-----------------------|------------------------------|
| REACT_APP_API_URL    | Backend API base URL  | http://localhost:5000/api    |

---

## Production Deployment Notes

1. Set a strong `JWT_SECRET` in production
2. Use MongoDB Atlas or a secured MongoDB instance
3. Build the frontend: `cd frontend && npm run build`
4. Serve the `build/` folder via a static server or configure Express to serve it
5. Set `FRONTEND_URL` in backend `.env` to your deployed frontend domain
6. Use HTTPS in production

## Design Decisions

The app uses a fixed sidebar layout with two pages — Tasks and Analytics — keeping navigation minimal and always accessible. Dark and light mode are handled entirely through CSS variables on the root element, so theme switching requires no component rerenders. All filtering, searching, sorting, and pagination are processed server-side, making the app performant regardless of task volume. JWT tokens are attached automatically via an Axios interceptor, with 401 responses globally redirecting to login. A single modal handles both task creation and editing to avoid duplication. Priority sorting uses a MongoDB aggregation pipeline since alphabetical string sort does not reflect actual priority order. React Context handles auth and theme globally; task state stays local to the page and refreshes after every mutation, keeping the architecture simple without needing an external state library.




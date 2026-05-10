# ⚡ QuizMaster — Full Stack Interactive Quiz Application

A complete full-stack quiz platform built with **React**, **Spring Boot**, and **MySQL**.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Spring Boot 3.2, Spring Security, JPA |
| Database | MySQL 8.x |
| Auth | JWT (JSON Web Tokens) |
| Build | Maven (backend), npm (frontend) |

---

## 📁 Project Structure

```
quiz-app/
├── database/
│   └── schema.sql              # MySQL schema + seed data
├── backend/                    # Spring Boot application
│   ├── pom.xml
│   └── src/main/java/com/quizapp/
│       ├── QuizApplication.java
│       ├── entity/             # JPA entities
│       ├── repository/         # Spring Data repos
│       ├── controller/         # REST controllers
│       ├── dto/                # Data Transfer Objects
│       └── security/           # JWT + Spring Security
└── frontend/                   # React application
    ├── package.json
    └── src/
        ├── App.js              # Router setup
        ├── App.css             # Global styles
        ├── context/            # Auth context
        ├── services/           # Axios API service
        ├── components/         # Navbar, ProtectedRoute
        └── pages/              # All page components
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8.x
- Maven 3.8+

---

### 1. Database Setup

```bash
mysql -u root -p
```

```sql
source /path/to/quiz-app/database/schema.sql
```

This creates the `quizdb` database with all tables and seeds demo data including:
- Admin user: `admin` / `password123`
- Regular user: `john_doe` / `password123`
- 4 categories, 12 sample questions

---

### 2. Backend Setup

```bash
cd backend
```

Edit `src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/quizdb?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

Run the backend:
```bash
mvn spring-boot:run
```

Backend starts on **http://localhost:8080**

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend starts on **http://localhost:3000**

> The frontend proxies `/api/*` to `http://localhost:8080` via `"proxy"` in `package.json`.

---

## 🔑 Default Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `password123` |
| User | `john_doe` | `password123` |

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login & receive JWT |
| POST | `/api/auth/register` | Register new user |

### Categories
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/categories/public` | Public |
| POST | `/api/categories` | Admin |
| PUT | `/api/categories/{id}` | Admin |
| DELETE | `/api/categories/{id}` | Admin |

### Questions
| Method | Endpoint | Auth |
|--------|----------|------|
| GET | `/api/questions` | Admin |
| GET | `/api/questions/category/{id}` | User |
| POST | `/api/questions` | Admin |
| PUT | `/api/questions/{id}` | Admin |
| DELETE | `/api/questions/{id}` | Admin |

### Quiz
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/quiz/start` | Start a new quiz session |
| POST | `/api/quiz/submit` | Submit quiz answers |
| GET | `/api/quiz/history` | User's quiz history |
| GET | `/api/quiz/session/{id}` | Get session details |
| GET | `/api/quiz/leaderboard` | Top 10 scores |
| GET | `/api/quiz/admin/sessions` | All sessions (Admin) |

---

## ✨ Features

- **JWT Authentication** — Secure login/register with role-based access
- **Quiz Engine** — Randomized questions per category or mixed
- **Timer** — Tracks elapsed time per quiz
- **Score & Review** — Instant results with answer review
- **Dashboard** — Personal stats, history, best scores
- **Leaderboard** — Top 10 global performers
- **Admin Panel** — Full CRUD for questions and categories
- **Responsive UI** — Works on desktop and mobile

---

## 🏗️ Architecture

```
React App (3000)
     ↕ HTTP + JWT
Spring Boot (8080)
     ↕ JPA / Hibernate
MySQL (3306)
```

---

## 🔒 Security

- Passwords hashed with BCrypt
- JWT tokens expire in 24 hours
- Role-based endpoint protection (`ADMIN` / `USER`)
- CORS restricted to `http://localhost:3000`
- Input validation on all DTOs

---

## 📝 Git Setup

```bash
git init
git add .
git commit -m "Initial commit: Full Stack Quiz App"
git remote add origin https://github.com/YOUR_USERNAME/quiz-app.git
git push -u origin main
```

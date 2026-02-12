# NURI KHUJAND LLC - Microservice

Microservice for agricultural products wholesale store. Built with **Go (Gin)** + **React (Vite + Tailwind CSS)**.

## Requirements

- [Go 1.21+](https://go.dev/dl/)
- [Node.js 18+](https://nodejs.org/)

## Project Structure

```
microservice/
├── main.go              # Go backend (API server)
├── go.mod               # Go module dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx      # Main React component
│   │   ├── main.jsx     # Entry point
│   │   └── index.css    # Tailwind styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
└── README.md
```

## API Endpoints

| Method | Path               | Description              |
|--------|--------------------|--------------------------|
| GET    | `/api/products`    | List all products        |
| GET    | `/api/products/:id`| Get product by ID        |
| GET    | `/api/info`        | Get company information  |

## Quick Start

### 1. Backend

```bash
go mod tidy
go run main.go
```

Server starts on `http://localhost:8080`

### 2. Frontend (development)

```bash
cd frontend
npm install
npm run dev
```

Frontend starts on `http://localhost:5173` with proxy to backend.

### 3. Production Build

```bash
cd frontend
npm run build
cd ..
go run main.go
```

Go server will serve the frontend from `frontend/dist/`.

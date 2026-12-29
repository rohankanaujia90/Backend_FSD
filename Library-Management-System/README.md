# Library Management System

A MERN application for managing library books and tracking which student has them.

- **GitHub repository:** https://github.com/rohankanaujia90/Backend_FSD
- **Live link:** https://college-library-rohan.onrender.com (the free server sleeps when unused, so the first visit can take about a minute)

![Books page](screenshots/books.png)
![Issue form](screenshots/issue-form.png)
![Issued books page](screenshots/issued-books.png)

## Features

- Add, edit and delete books
- Search books and show only the available ones
- Issue a book to a student by name and roll number: 14 days, at most 3 books each
- See who has each book and when it is due, and return it

There is no login, so anyone with the link can change the records. Use sample data only.

## Technology stack

MongoDB with Mongoose, Express.js, React (Vite), Node.js.

## Setup

In this folder:

```
npm install
copy .env.example .env
```

Set `MONGO_URI` in `.env`, then:

```
npm run dev
```

In a second terminal:

```
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| MONGO_URI | Yes | MongoDB connection string |
| PORT | No | Server port, 5000 by default |

## API

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /api/books?search=&available=true | List books |
| POST | /api/books | Add a book |
| PUT | /api/books/:id | Update a book |
| DELETE | /api/books/:id | Delete a book |
| GET | /api/loans | List issued and returned books |
| POST | /api/loans | Issue a book: `bookId`, `studentName`, `rollNumber` |
| PUT | /api/loans/:id/return | Return a book |

## Tests

```
npm test
```

## Deploy on Render

1. In MongoDB Atlas, allow access from `0.0.0.0/0`.
2. In Render, choose **New > Blueprint**, select this repository and set the Blueprint path to `Library-Management-System/render.yaml`.
3. Enter the Atlas connection string as `MONGO_URI`.

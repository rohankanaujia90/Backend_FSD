# Library Management System

A MERN application where students issue and return library books, and librarians manage the collection.

- **GitHub repository:** https://github.com/rohankanaujia90/Backend_FSD
- **Live link:** https://college-library-rohan.onrender.com (the free server sleeps when unused, so the first visit can take about a minute)

![Librarian view](screenshots/librarian.png)
![Student view](screenshots/books.png)
![My books](screenshots/my-books.png)

## Features

**Students**
- Create an account and log in
- Search books and show only the available ones
- Issue up to 3 books for 14 days each, and return them

**Librarians**
- Add, edit and delete books
- See every issued book, who has it and when it is due

## Technology stack

MongoDB with Mongoose, Express.js, React (Vite), Node.js. Passwords are hashed with bcrypt, and logins use a JSON Web Token in an httpOnly cookie.

## Setup

In this folder:

```
npm install
copy .env.example .env
```

Fill in `MONGO_URI` and `JWT_SECRET` in `.env`, then:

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

### Make a librarian

Every new account is a student. Register on the website first, then run:

```
npm run make-librarian -- someone@example.com
```

## Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| MONGO_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | Long random text that signs the login cookies |
| PORT | No | Server port, 5000 by default |

## API

| Method | Endpoint | Who | Purpose |
|--------|----------|-----|---------|
| POST | /api/auth/register | Anyone | Create an account |
| POST | /api/auth/login | Anyone | Log in |
| POST | /api/auth/logout | Anyone | Log out |
| GET | /api/auth/me | Anyone | Current user, or null |
| GET | /api/books?search=&available=true | Logged in | List books |
| POST | /api/books | Librarian | Add a book |
| PUT | /api/books/:id | Librarian | Update a book |
| DELETE | /api/books/:id | Librarian | Delete a book |
| GET | /api/loans/mine | Logged in | Own issued books |
| GET | /api/loans | Librarian | All issued books |
| POST | /api/loans | Logged in | Issue a book |
| PUT | /api/loans/:id/return | Borrower or librarian | Return a book |

## Tests

```
npm test
```

## Deploy on Render

1. In MongoDB Atlas, allow access from `0.0.0.0/0`.
2. In Render, choose **New > Blueprint**, select this repository and set the Blueprint path to `Library-Management-System/render.yaml`.
3. Enter the Atlas connection string as `MONGO_URI`. Render creates `JWT_SECRET` itself.

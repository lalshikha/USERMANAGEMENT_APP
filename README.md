# User Management Vercel App

A complete Next.js + Prisma codebase for the attached requirements only.

## Implemented requirements
- Landing page with username, password, and Login button.
- Valid login only for username `user` and password `1234`.
- Invalid login shows an error on the same page.
- Successful login opens a page with Add User and Search User tabs.
- Authenticated page includes a Logout button that returns the user to the login page.
- Add User fields: generated Id, name, type (`general`, `admin`, `vendor`), status (`active`, `inactive`), and Save.
- Search User fields: search by name, type, and status.
- Matching users displayed below search fields with checkboxes.
- Edit allowed for selected user name, type, and status.
- Delete allowed for selected user record(s).
- Duplicate user name blocked on create and edit.

## Tech stack
- Frontend: Next.js App Router + React + Tailwind CSS.
- Backend: Next.js Route Handlers.
- Database: PostgreSQL through Prisma ORM.
- Hosting target: Vercel.

## Important scope note
This project stays inside the attached requirements. The original requirement document did not specify exact error texts, ID format, search semantics, logout, pagination, sorting, confirmation dialogs, or persistence provider. Those are implemented here as technical defaults so the app is runnable.

## Technical defaults chosen for unspecified items
- Generated user Id format: UUID.
- Duplicate name rule: case-insensitive duplicate check in application logic.
- Search behavior for name: case-insensitive contains match.
- Search result columns shown: Id, Name, Type, Status.
- Edit behavior: exactly one selected row can be edited at a time.
- Delete behavior: one or more selected rows can be deleted at a time.
- Invalid login error text: Invalid username or password.
- Duplicate name error text: A user with this name already exists.
- Logout is implemented as a session-ending action that clears the authentication cookie and returns the user to the login page.

## Local setup
1. Copy `.env.example` to `.env.local` and set `DATABASE_URL`.
2. Run `npm install`.
3. Run `npm run prisma:generate`.
4. Run `npm run prisma:migrate -- --name init`.
5. Run `npm run dev`.
6. Open `http://localhost:3000`.
7. Login with username `user` and password `1234`.

## Vercel deployment
1. Push this codebase to GitHub.
2. Import the repo into Vercel.
3. Add Prisma Postgres or Neon and configure `DATABASE_URL`.
4. Run the Prisma migration against the target database.
5. Deploy.

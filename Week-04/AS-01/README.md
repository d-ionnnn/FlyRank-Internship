# AS-01 API

A small Express API demonstrating Supabase authentication. It supports account signup and login, public information, authenticated profile and dashboard routes, and logout. Swagger UI provides an interactive API reference.

## Requirements

- Node.js 20.6 or newer
- A Supabase project
- PostgreSQL, if you plan to use the configured database connection

## Setup

Install dependencies:

```powershell
npm install
```

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and provide the values for:

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_KEY` | Your Supabase publishable key |
| `DATABASE_URL` | PostgreSQL connection string |
| `PORT` | API port; defaults to `3000` |

Keep `.env` private; do not commit project keys or database credentials.

## Run

```powershell
npm start
```

The API listens on `http://localhost:3000` by default.

## API reference

| Method | Endpoint | Description | Authentication |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | Create an account | No |
| `POST` | `/auth/login` | Sign in and receive access and refresh tokens | No |
| `GET` | `/public/info` | Get public welcome information | No |
| `GET` | `/protected/profile` | Get the signed-in user's profile | Bearer access token |
| `GET` | `/protected/dashboard` | Get the signed-in user's dashboard | Bearer access token |
| `POST` | `/auth/logout` | Sign out the signed-in user | Bearer access token |

For protected endpoints, send `Authorization: Bearer <access_token>`.

## Swagger UI

With the server running, open [http://localhost:3000/docs](http://localhost:3000/docs). Use `POST /auth/login` to get an access token, select **Authorize**, and paste the token to try the protected routes.

![Swagger UI screenshot](./swagger-ui.png)

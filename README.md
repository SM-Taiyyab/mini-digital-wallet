# Mini Digital Wallet

![CI](https://github.com/SM-Taiyyab/mini-digital-wallet/actions/workflows/ci.yml/badge.svg)

A demo-money wallet app. **No real money is involved.** Users sign up, receive
10,000 demo credits, send money to other users and view their history. An admin
dashboard shows users, transactions and fraud alerts.

Built for the Mobile Application Development course (BS Software Engineering, Semester 07).

## Screenshots

| Login | Home | Send |
|-------|------|------|
| ![Login](docs/screenshots/login.jpg) | ![Home](docs/screenshots/home.jpg) | ![Send](docs/screenshots/send.jpg) |

| History | Profile | Admin dashboard |
|---------|---------|-----------------|
| ![History](docs/screenshots/history.jpg) | ![Profile](docs/screenshots/profile.jpg) | ![Admin](docs/screenshots/admin.png) |

## Features
- Sign up and log in (passwords stored as BCrypt hashes)
- The app remembers your login after you close it (token kept in secure storage)
- View balance and recent transactions
- Send demo money to another user by username
- Transfers are atomic: both balances change together or not at all
- Clear error messages (unknown recipient, not enough balance, and so on)
- Fraud alerts: large transfers, too many transfers in a minute, many recipients in 10 minutes. Flagged transfers still go through and are listed for an admin.
- Admin dashboard (React) with users, transactions and fraud alerts
- Automated tests for transfers, including the fraud rule, run in CI
- Docker setup and GitHub Actions CI

## Tech stack
- **Mobile:** React Native, Expo, TypeScript, Expo Router
- **Back end:** Java 25, Spring Boot 4, Spring Data JPA
- **Database:** PostgreSQL
- **Admin dashboard:** React (Vite)
- **DevOps:** Docker Compose, GitHub Actions

## How it works
The mobile app and the admin dashboard talk to a REST API (Spring Boot), which uses PostgreSQL.
Login returns a bearer token, sent in the `Authorization` header on every request.
Admin endpoints under `/admin` require the `ADMIN` role.

## Run it with Docker
1. Create a file called `.env` in the repo root: `DB_PASSWORD=choose-a-password`
2. Run `docker compose up --build`
3. The API runs at `http://localhost:8080`

To make an admin, sign up a user called `admin`, then run:
`docker compose exec db psql -U postgres -d wallet_db -c "UPDATE users SET role='ADMIN' WHERE username='admin';"`

## Run the mobile app
1. `cd mobile`
2. `npm install`
3. Put your laptop's IP address in `mobile/config.ts`
4. `npx expo start` and scan the QR code with Expo Go (phone and laptop on the same Wi-Fi)

## Run the admin dashboard
1. `cd admin-dashboard`
2. `npm install`
3. `npm run dev`, then open `http://localhost:5173` and log in as an admin

## API
| Method | Path | Purpose |
|--------|------|---------|
| POST | /auth/signup | Create an account |
| POST | /auth/login | Log in, get a token |
| GET | /wallet | Current balance |
| POST | /transfers | Send money |
| GET | /transactions | Transaction history |
| GET | /admin/users | All users (admin only) |
| GET | /admin/transactions | All transfers (admin only) |
| GET | /admin/fraud-alerts | Fraud alerts (admin only) |

## Known limitations
- Tokens do not expire
- No idempotency key on transfers (the Send button is disabled while sending)
- Fraud rules are simple counters, not real fraud detection
- Runs locally only; not deployed

## Roadmap
Token expiry and JWT, more tests, AWS deployment.

## Team
- Taiyyab (SE231056), developer
- Mir Ali Shaikh (SE231073), Yousuf (SE231074), Hassan Nasir (SE231068)
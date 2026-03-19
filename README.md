# Coin Flip Game

A full-stack coin flip gambling game built with Next.js, Prisma, and SQLite.

## Features

- **User accounts** — sign up and log in with a username and password (sessions persist via a 30-day cookie)
- **Coin flip gameplay** — bet between $0.10 and $1,000 on heads or tails; win 1.96× your stake
- **Animated results** — full-screen video plays before the outcome is revealed
- **Flip history** — last 10 flips shown in a collapsible panel
- **Per-user wallet** — each account starts with $10,000; track your running profit/loss
- **Reset progress** — wipe your balance and history back to the starting state

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database | SQLite via `better-sqlite3` |
| ORM | Prisma 7 |
| Styling | Tailwind CSS v4 |
| Auth | Custom — `crypto.scryptSync` password hashing, session tokens in DB |

## Running Locally

**Requirements:** Node.js 18+ and npm.

### 1. Clone and install

```bash
git clone https://github.com/danoshaughness/coinflipgame
cd coinFlipGame
npm install
```

### 2. Set up the database

```bash
npx prisma migrate dev
npx prisma generate
```

This creates `dev.db` (SQLite) in the project root and generates the Prisma client.

### 3. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. (Optional) Inspect the database

```bash
npx prisma studio
```

Opens a visual table browser (port is printed in the terminal output).

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── flip/       # POST /api/flip — resolves a bet
│   │   ├── history/    # GET  /api/history — last 10 flips
│   │   └── wallet/     # GET  /api/wallet — current balance
│   ├── GameClient.tsx  # Main game UI (client component)
│   ├── LoginClient.tsx # Login / sign-up UI (client component)
│   └── page.tsx        # Root page — session check, routes to Login or Game
├── lib/
│   ├── auth.ts         # Password hashing, session creation/lookup
│   ├── actions.ts      # Server Actions: login, signup, logout, resetProgress
│   ├── CoinFlipEngine.ts # Pure flip logic (deterministic, server-side only)
│   ├── constants.ts    # Starting cash/profit values
│   └── db.ts           # Prisma client singleton
prisma/
├── schema.prisma       # User, AuthSession, Player, GameSession models
└── migrations/         # Migration history
public/res/
├── heads.mp4           # Coin flip animation (heads result)
└── tails.mp4           # Coin flip animation (tails result)
```

## Known Limitations
- Only two coin flip animations, rendering a single animation takes 30 mins, having veriaty would be as simple as rendering n more, numbering them, and then selecting random number i between 1 and n and selecting smth like tails_i.mp4
- For wide screens, coin dissapears behind ui bar, which looks odd. To move the coin up would require re-render, just takes time
- Using sqlite and railway, meaning every deployment wipes prod db, obviously terrible for a web app, but fine for a demo
- Slight pause for coin flip animation to load, works great locally, but prod is on a free railway deployment so its a bit slow
- No email auth (no need for demo)
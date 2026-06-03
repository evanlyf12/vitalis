# Vitalis

A personal chronic condition tracker built with React and TypeScript. Log daily check-ins, track symptoms and triggers, monitor medication adherence, and spot trends over time — all stored locally in your browser.

## Features

- **Daily check-ins** — Log energy, sleep, pain, and stress levels with an intuitive slider interface
- **Symptom & trigger tracking** — Record symptoms and triggers from a curated list each day
- **Medication tracker** — Mark medications as taken and reset automatically each day
- **Trend charts** — Visualise energy, sleep, stress, and pain over the last 14 days
- **Flare-up risk score** — Algorithmic detection of elevated flare risk based on recent patterns
- **Health insights** — Automatic chips highlighting patterns like poor sleep streaks or rising pain
- **Wellbeing score** — A single composite score derived from today's energy, sleep, pain, and stress
- **Data export** — Download all entries as a JSON file at any time
- **Persistent storage** — All data is saved to localStorage and survives page refreshes

## Tech Stack

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vitejs.dev) — build tooling
- [Recharts](https://recharts.org) — trend charts
- localStorage — client-side persistence, no backend required

## Project Structure

```
src/
├── components/
│   ├── LogModal.tsx          # Daily check-in form
│   ├── LogModal.css
│   ├── MedTracker.tsx        # Medication status grid
│   ├── MedTracker.css
│   ├── Sidebar.tsx           # Navigation sidebar
│   ├── Sidebar.css
│   ├── StatCards.tsx         # Wellbeing, energy, sleep, pain-free day cards
│   └── StatCards.css
├── types/
│   └── index.ts              # Shared TypeScript interfaces
├── utils/
│   ├── constants.ts          # App-wide constants and default data
│   ├── dates.ts              # Date utility functions
│   ├── scoring.ts            # Flare risk and wellbeing score algorithms
│   └── storage.ts            # localStorage read/write helpers
├── styles/
│   ├── globals.css           # CSS reset, variables, and base styles
│   └── shared.css            # Shared and general classes
├── App.tsx
└── main.tsx
```

## Getting Started

**Prerequisites:** Node.js 18+

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Data & Privacy

All data is stored exclusively in your browser's localStorage under the keys `vitalis_entries` and `vitalis_meds`. Nothing is sent to any server. Clearing your browser data will erase your entries — use the **Export data** button regularly to keep a backup.

## Deploying

The app is a standard Vite SPA and can be deployed anywhere that serves static files.

**Vercel (recommended)**

Connect your GitHub repository to [Vercel](https://vercel.com). It will auto-detect the Vite config and deploy on every push to `main`.

**Manual**

```bash
npm run build       # outputs to dist/
```

Upload the `dist/` folder to any static host (Netlify, GitHub Pages, S3, etc.).

## Customisation

**Changing the medications list** — edit `DEFAULT_MEDS` in `src/utils/constants.ts`.

**Changing symptom or trigger options** — edit `SYMPTOM_OPTIONS` and `TRIGGER_OPTIONS` in the same file.

**Changing the user name** — update the hardcoded name in `Sidebar.tsx`. A settings page for this is a potential future addition.
# BLOCKEXCHANGE.BUZZ

A production-quality, fully responsive **cryptocurrency exchange web application** built with Next.js 16 — featuring a premium dark violet glassmorphism theme, a complete trading UI, and a clean service layer designed to swap from demo mode to a real authorized backend.

> **⚠️ DEMO MODE — READ FIRST**
> This build runs in **demo mode**. All balances, orders, deposits, withdrawals, transfers, and trading results shown anywhere in the app are **simulated sample data** for UI/UX demonstration only. No real funds are ever moved. Do not connect this frontend to a live backend without proper authorization, audit, and compliance review. No private keys or sensitive credentials are stored in the frontend.

![Dashboard](screenshots/theme-dashboard-full.png)

## Screenshots

| Desktop | Mobile |
| --- | --- |
| ![Markets](screenshots/theme-markets-desktop.png) | ![Dashboard Mobile](screenshots/theme-dashboard-mobile.png) |
| ![Trade](screenshots/theme-trade-desktop.png) | ![Trade Mobile](screenshots/theme-trade-mobile.png) |
| ![Statistics](screenshots/theme-statistics-desktop.png) | ![Wallet](screenshots/theme-wallet-desktop.png) |

More in [`screenshots/`](screenshots/) — every view (auth, dashboard, markets, trade, wallet, statistics, transactions, profile, security, notifications, settings, support) captured at desktop (1280px) and mobile (375px) widths.

## Features

### Trading & Markets
- **Trade view** — candlestick / line / area chart with volume, crosshair, interval switching (1m–1W), fullscreen mode; order book with depth bars, grouping/precision selectors; buy/sell panel with Market / Limit / Stop orders, 25/50/75/100% shortcuts, fee preview, and full validation
- **Markets** — overview stats, trending / gainers / losers / volume leaders / favorites strips; sortable table with search, category filters, and pagination; converts to card layout on mobile
- **Watchlist** and **top movers** on the dashboard with live tick simulation
- **Statistics** — KPI cards, trading-volume bar chart (daily/weekly/monthly/yearly), interactive allocation donut with center readout

### Wallet & Activity
- **Wallet** — portfolio header with gradient balance, asset cards (BTC, ETH, USDT, BNB, SOL), deposit / withdraw / transfer flows implemented as **safe informational demo dialogs**
- **Transactions** — type filters, search by ID/asset/type, date range, status badges (Completed / Pending / Failed), CSV export

### Account
- **Auth** — login (show/hide password, remember me) and register (full validation, password strength meter, terms gate) with split-screen layout
- **Security center** — password, 2FA toggle with confirmation, active sessions, login history, device list
- **Notifications** — categorized (Security / Account / Market / System), read state, mark all, delete
- **Settings, Support** (searchable FAQ accordion), profile with logout confirmation

### Shell & UX
- Desktop: collapsible glass sidebar + topbar (search, notifications, avatar, DEMO badge)
- Mobile: frosted bottom navigation with **floating glowing center Trade button**
- Loading skeletons, empty states, error states, toasts, modals
- Accessibility: keyboard navigation, ARIA labels, focus states, `prefers-reduced-motion` support
- Zero horizontal overflow from 320px to 1280px+

## Design System

Dark fintech theme with a violet core, built on CSS design tokens in [`src/app/globals.css`](src/app/globals.css):

| Token | Value |
| --- | --- |
| Background | `#0B0E17` / cards `#151A28` |
| Primary | `#6C5CE7` (violet) / active `#8B7CF7` (lavender) |
| Positive | `#00D09C` (mint) |
| Negative | `#FF4757` (coral) |
| Secondary | `#4D9FFF` (electric blue) |
| Muted text | `#8892A4` |

Utilities include `.glass-panel` (solid card + hairline border), `.glass-panel-translucent`, `.bg-brand-gradient`, `.text-number-gradient` (gradient balance numbers), `.icon-halo`, glow shadows, and custom keyframe animations — all `prefers-reduced-motion` aware. Icons by **Lucide**; wordmark `blockexchange.buzz` with `.buzz` highlighted.

The design reference mockup lives in `upload/` and the palette migration script in `scripts/theme-sweep.py`.

## Tech Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS 4** + **shadcn/ui** (Radix primitives)
- **Zustand** for state · **TanStack Query** ready
- **Custom SVG charts** (candles, depth bars, donut, sparklines) with a clean data-source abstraction for TradingView Lightweight Charts or a real API later

## Getting Started

```bash
# 1. Install dependencies
bun install        # or: npm install / pnpm install

# 2. Configure environment
cp .env.example .env

# 3. Initialize the database (Prisma)
bun run db:push

# 4. Start the dev server
bun run dev        # http://localhost:3000
```

Demo credentials are not required — use the demo hint on the login screen. In demo mode, auth is simulated in-memory (no credentials are persisted to `localStorage`).

## Project Structure

```
src/
├── app/                 # App Router entry, globals.css (design tokens)
├── components/
│   ├── auth/            # Login, Register, split-screen AuthLayout
│   ├── brand/           # Logo (hex-block "B" mark + wordmark)
│   ├── common/          # Sparkline, CryptoIcon, demo dialogs, UI bits
│   ├── layout/          # AppShell, AppRoot (SPA router)
│   ├── market/          # MarketRow
│   ├── trade/           # PriceChart, OrderBook, TradingPanel
│   └── ui/              # shadcn/ui component library
├── lib/                 # config (DEMO_MODE), formatters, mock-data engine
├── services/            # api.ts — clean swap point for a real backend
├── stores/              # app, auth, market, wallet, notification, settings
├── types/               # shared domain types
└── views/               # 13 route views (dashboard, markets, trade, ...)
```

### Swapping demo data for a real backend

All data flows through `src/services/api.ts` (`authService`, `marketService`, `walletService`, `tradingService`, `statisticsService`, `notificationService`). The service layer simulates latency and returns deterministic demo data from `src/lib/mock-data.ts` — replace those implementations with authorized API calls and flip `DEMO_MODE` in `src/lib/config.ts`. UI components never call APIs directly.

## Safety Notes

- **No fabricated financial results**: every monetary figure is labeled DEMO/SAMPLE; deposit, withdraw, and transfer actions open informational dialogs and never execute transactions
- **No secrets in the frontend**: no private keys, no API credentials, no passwords persisted in `localStorage`
- **`prefers-reduced-motion`** respected for all animations

---

*Demo application — not financial advice, not a live exchange. Any real deployment requires proper licensing, KYC/AML compliance, and security audits.*

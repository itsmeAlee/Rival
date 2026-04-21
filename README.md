# ⚽ Rival — Sports Matchmaking App

> **Find your next opponent. Accept the challenge. Show up and play.**

Rival is a real-time sports matchmaking mobile app where team captains find opponents, post match challenges, and coordinate games — all from their phone. Built with React Native + Expo, powered by Appwrite for auth, database, and real-time subscriptions.

## 🎯 MVP Scope

The MVP targets **Futsal** in **Islamabad** only. One city, one sport, full depth. The architecture is designed from day one to scale to a nationwide multi-sport platform.

---

## 🛠 Tech Stack

| Library | Version | Purpose |
|---|---|---|
| **Expo** | SDK 54 | Universal React Native framework with managed workflow |
| **React Native** | 0.81 | Cross-platform mobile UI framework |
| **Expo Router** | v6 | File-based navigation with deep linking support |
| **NativeWind** | v4.2 | Tailwind CSS for React Native — utility-first styling |
| **Tailwind CSS** | v3.4 | Design system and utility class generation |
| **Appwrite** | react-native-appwrite | Auth, database, file storage, and Realtime websockets |
| **Zustand** | v5 | Lightweight global state management |
| **TanStack React Query** | v5 | Server state, caching, offline data persistence |
| **Zod** | v4 | Runtime schema validation for forms and API data |
| **react-hook-form** | v7 | Performant form state management |
| **date-fns** | v4 | Lightweight date/time utilities |
| **@react-native-community/netinfo** | v11 | Network connectivity detection for offline handling |
| **AsyncStorage** | v2 | Persistent key-value storage for session and cache |
| **lucide-react-native** | v1 | Beautiful, consistent icon library |

---

## 🏗 Architecture Overview

Rival uses a **three-layer architecture** for real-time and offline behavior:

1. **Appwrite Realtime** — WebSocket subscriptions push live updates to the client (match feed changes, challenge acceptances, new chat messages). No polling, no pull-to-refresh required.

2. **React Query + AsyncStorage Persister** — All fetched data is cached in memory and persisted to disk. When the app launches offline, React Query serves stale cached data so the user can still browse matches, read chats, and view their profile.

3. **NetInfo + OfflineBanner** — The `NetworkProvider` listens to device connectivity via NetInfo and syncs state to a Zustand store. When offline, a sticky amber banner appears: *"You're offline — showing last saved data"*. Any action requiring the network is blocked with a clear error. When connection restores, the banner dismisses and data re-syncs silently.

---

## ✅ Prerequisites

- **Node.js** 18+ (LTS recommended)
- **Expo CLI** — installed globally or via npx
- **Appwrite Cloud** account (or self-hosted Appwrite instance)
- **Git** for version control

---

## 🚀 Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/your-org/rival.git
cd rival

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env

# 4. Fill in your Appwrite credentials in .env
#    APPWRITE_ENDPOINT=https://<REGION>.cloud.appwrite.io/v1
#    APPWRITE_PROJECT_ID=your-project-id

# 5. Start the development server
npx expo start
```

Scan the QR code with **Expo Go** on your phone or press `a` for Android emulator / `i` for iOS simulator.

---

## 📁 Folder Structure

```
rival/
├── app/                    # Expo Router — file-based navigation
│   ├── (auth)/             # Auth screens (login, register)
│   ├── (tabs)/             # Main tab navigator (feed, create, profile)
│   ├── match/              # Match detail & chat routes
│   ├── _layout.tsx         # Root layout with providers & auth guard
│   └── +not-found.tsx      # 404 fallback screen
│
├── components/             # Reusable UI components
│   ├── ui/                 # Design system primitives (Button, Input, Card...)
│   ├── match/              # Match-specific components (MatchCard, FilterBar...)
│   ├── chat/               # Chat components (MessageBubble, ChatInput...)
│   └── common/             # Shared components (OfflineBanner, ErrorBoundary...)
│
├── lib/                    # Core business logic & service layer
│   ├── appwrite/           # Appwrite client, auth, database service modules
│   ├── realtime/           # Realtime channel definitions & subscription functions
│   ├── offline/            # Network monitor hook & AsyncStorage cache helpers
│   ├── validations/        # Zod schemas for forms (auth, match)
│   └── utils/              # Utility helpers (dates, formatting, WhatsApp links)
│
├── hooks/                  # Custom React hooks (useAuth, useMatches, useChat...)
├── stores/                 # Zustand global state stores
├── providers/              # React context providers (QueryProvider, NetworkProvider, RealtimeProvider)
├── types/                  # TypeScript interfaces mirroring Appwrite schema
├── constants/              # App-wide constants (theme, query keys, MVP config)
└── assets/                 # Fonts, images, icons
```

---

## 🔐 Environment Variables

| Variable | Purpose | Where to Find |
|---|---|---|
| `APPWRITE_ENDPOINT` | Your Appwrite API endpoint URL | Appwrite Console → Settings → API Endpoint |
| `APPWRITE_PROJECT_ID` | Your Appwrite project ID | Appwrite Console → Settings → Project ID |

> **Note:** `.env` is in `.gitignore` and never committed. Copy `.env.example` to `.env` for local setup.

---

## 📴 Offline Behavior

### ✅ Works Offline
- Browsing previously loaded match feed (cached data)
- Reading chat history (previously fetched messages)
- Viewing your profile
- Navigating between screens

### 🚫 Blocked Offline (with clear error message)
- Creating a new match challenge
- Sending chat messages
- Accepting a match challenge
- Updating profile information

### How It Works
1. On launch with no internet → non-blocking amber banner: *"You're offline — showing last saved data"*
2. React Query serves stale cached data from AsyncStorage
3. Any mutating action shows: *"You're offline"* error — nothing is queued
4. When connection restores → banner dismisses, data re-syncs silently

---

## ⚡ Real-time Features

All real-time features are powered by **Appwrite Realtime** WebSocket subscriptions:

| Feature | Channel | Behavior |
|---|---|---|
| **Match Feed** | Matches collection | New/updated matches appear instantly without refresh |
| **Challenge Accepted** | Single match document | When your challenge is accepted, you get an instant in-app notification |
| **Chat Messages** | Messages collection | Messages deliver instantly in the match chat screen |

---

## 📋 Development Phases

| Phase | Name | Description |
|---|---|---|
| **Phase 0** | Environment Setup | ✅ Expo init, dependencies, folder structure, config files |
| **Phase 1** | Appwrite DB Schema | Create database, collections, attributes, indexes in Appwrite Console |
| **Phase 2** | Authentication | Email/password auth, session management, protected routes |
| **Phase 3** | Match Feed & Creation | Live feed with React Query, match creation form, match detail screen |
| **Phase 4** | Chat & Realtime | Match chat with Realtime, challenge acceptance notifications, WhatsApp bridge |
| **Phase 5** | Polish & Deploy | UI polish, animations, error handling, EAS build & deploy |

---

## 🏙 MVP Constraints

- **City:** Hardcoded to **Islamabad** (`MVP_CITY_ID` in `constants/mvp.ts`)
- **Sport:** Hardcoded to **Futsal** (`MVP_SPORT_ID` in `constants/mvp.ts`)
- **Single source of truth:** All MVP-scoped values live in `constants/mvp.ts` — change once, applies everywhere
- **No push notifications** for MVP — local in-app notifications only via Appwrite Realtime
- **No OTP login** — email/password only for MVP

---

## 🌿 Branch Naming Convention

```
phase/0-environment-setup
phase/1-appwrite-schema
phase/2-authentication
phase/3-match-feed
phase/4-chat-realtime
phase/5-polish-deploy

feature/offline-banner
feature/whatsapp-bridge

fix/session-restore-crash
fix/match-card-layout
```

---

## 🚀 Post-MVP Roadmap

- **Reputation & Rating System** — Track match completion rate, cancellation penalties, captain reliability score
- **Multi-City Expansion** — Dynamic city selection, location-based feeds
- **Multi-Sport Support** — Cricket, basketball, football, badminton, and more
- **Push Notifications** — Firebase Cloud Messaging for challenge alerts when app is backgrounded
- **Teams Feature** — Create persistent teams, invite players, team-vs-team matching
- **OTP Login** — Phone number authentication with SMS verification
- **Ground Booking Integration** — Book and pay for grounds directly in-app
- **Match History & Stats** — Detailed match history, win/loss records, leaderboards

---

## 📄 License

This project is proprietary. All rights reserved.

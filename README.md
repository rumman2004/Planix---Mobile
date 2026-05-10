# Planix — CoachPro Edition

**The intelligent calendar and coaching companion designed for professionals.**

Planix is a premium, full-featured mobile productivity application built with React Native and Expo. It seamlessly integrates with Google Calendar via OAuth 2.0, providing a unified command center for managing events, tasks, birthdays, reminders, and notifications — all wrapped in a meticulously crafted, modern interface.

> **Platform:** Android (APK)  
> **Version:** 1.0.0  
> **Package:** `com.rumman04.planixmobile`  
> **Architecture:** New React Native Architecture (Fabric)

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [App Screens](#app-screens)
- [Design Philosophy](#design-philosophy)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Google Calendar Integration](#google-calendar-integration)
- [Smart Notifications](#smart-notifications)
- [Security](#security)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Build & Deployment](#build--deployment)
- [Credits](#credits)

---

## Overview

Planix reimagines mobile scheduling for the modern professional. Unlike conventional calendar apps that simply list events, Planix provides a **coaching-first experience** — surfacing the most important information at the right time through an intelligent dashboard, contextual reminders, and a beautifully responsive calendar view.

### The Problem

Professionals juggle dozens of events, tasks, deadlines, and birthdays across multiple platforms. Switching between apps breaks focus and creates cognitive overhead. Traditional calendar apps are functional but uninspiring — they don't help you *understand* your schedule.

### The Solution

Planix consolidates your entire schedule into a single, premium mobile experience. It pulls events directly from Google Calendar, layers in custom reminders and local notifications, and presents everything through a curated interface designed for speed, clarity, and delight.

### Core Value Propositions

| Pillar | Description |
|---|---|
| **Unified Schedule** | Google Calendar events, tasks, birthdays, and holidays — all in one place |
| **Smart Dashboard** | At-a-glance daily overview with "Next Up" intelligence and weekly stats |
| **Precision Reminders** | Configurable alerts with preset (5m, 15m, 30m, 1h, 1d) or exact-time scheduling |
| **Premium Design** | Material You–inspired CoachPro theme with Plus Jakarta Sans & Inter typography |
| **Native Performance** | React Native New Architecture (Fabric) with native-driver animations |

---

## Key Features

### 📊 Smart Dashboard
- **Personalized greeting** that adapts to time of day (Good morning / afternoon / evening)
- **Real-time stats row** showing today's event count and this week's upcoming events
- **"Next Up" card** with contextual metadata — time, location pin, Google Meet link badge
- **Today's full schedule** with categorized event cards (event, task, birthday, holiday)
- **Pull-to-refresh** for instant Google Calendar sync
- **Staggered entrance animations** for a premium, fluid feel

### 📅 Full Calendar View
- **Interactive monthly grid** with 6-week view and smooth month navigation
- **Color-coded event dots** — teal for events, green for birthdays, blue for tasks, indigo for holidays
- **Day agenda panel** showing all events for the selected date with full metadata
- **Inline event creation** — tap "Add to [Date]" to create events pre-filled with the selected date
- **Swipe-to-delete** with animated confirmation modal
- **Dynamic responsive layout** that adapts to landscape mode and tablet screens

### ➕ Event Creation & Editing
- **Multi-type support** — create Events, Tasks, or Birthdays from a segmented control
- **Color tagging** with 6 preset accent colors (Blue, Purple, Teal, Amber, Rose, Lime)
- **Native date & time pickers** with platform-adaptive display (spinner on iOS, default on Android)
- **All-day toggle** that hides the time picker when enabled
- **Rich description field** with multi-line support
- **Bidirectional sync** — events created in Planix appear instantly in Google Calendar, and vice versa
- **Edit & delete** existing events with optimistic UI updates

### 🔔 Smart Notifications & Reminders
- **Dual reminder system** — Google Calendar reminders + custom Planix reminders
- **Preset alarm intervals** — 5 minutes, 15 minutes, 30 minutes, 1 hour, 1 day before an event
- **Exact-time scheduling** — set a reminder for any specific date and time
- **Event search** — find upcoming events by keyword when setting reminders
- **Sectioned list view** — "Upcoming Alerts" and "Past Alerts" with animated cards
- **Local device notifications** — alarms fire even when the app is closed
- **Android notification channel** — "Planix Alarms" with MAX importance and custom vibration pattern

### 👤 Profile & Account Management
- **Google avatar integration** — pulls profile photo from the authenticated Google account
- **Verified account badge** with shield icon
- **Preferences section** — email notification settings
- **App version display** — "Planix Mobile v1.0.0"
- **Animated sign-out modal** with spring physics and backdrop blur

### 🌐 Connectivity Management
- **Real-time network monitoring** — polls connectivity status every 3 seconds
- **Animated offline banner** — slides in from the top when internet is unavailable
- **"Using cached data" indicator** — informs the user that offline mode is active
- **Auto-dismiss** when connectivity is restored

### 🎨 Micro-Animations & Polish
- **Staggered entrance animations** on every screen using `Animated.stagger`
- **Spring physics** for modal open/close transitions
- **Fade + slide** for list items with progressive delay
- **Perpetual floating animation** on hero elements
- **Smooth pull-to-refresh** with brand-colored spinner
- **Touch feedback** with `activeOpacity` on all interactive elements

---

## App Screens

| Screen | Description |
|---|---|
| **Login** | Hero screen with CoachPro branding, Google OAuth sign-in button with official Google SVG icon, security badge, and animated bottom sheet entrance |
| **Dashboard** | Personalized home with greeting, stats row, Next Up card, and today's schedule |
| **Calendar** | Full monthly calendar grid with day-level agenda, event cards with delete actions |
| **Add Event** | Multi-type event creator with color tagging, date/time pickers, and description |
| **Reminders** | Unified notification center showing both Google Calendar and custom Planix reminders |
| **Add Reminder** | Two-step alarm creation — select target event, configure timing (preset or exact) |
| **Profile** | Account overview with Google avatar, verified badge, preferences, and sign-out |

---

## Design Philosophy

### CoachPro Design System

Planix follows a bespoke design system called **CoachPro** — inspired by Material You (Material Design 3) but with a warmer, more organic feel.

#### Color Palette

| Token | Hex | Usage |
|---|---|---|
| `primary` | `#006666` | Primary actions, active states, FAB |
| `primaryContainer` | `#8dedec` | Badge backgrounds, icon containers |
| `surface` | `#f7f7f2` | Page backgrounds (warm off-white) |
| `surfaceLowest` | `#ffffff` | Card backgrounds |
| `onSurface` | `#2d2f2c` | Primary text |
| `onSurfaceVariant` | `#5a5c58` | Secondary text, metadata |
| `outline` | `#767773` | Subtle labels, borders |
| `outlineVariant` | `#adada9` | Disabled states, dividers |
| `secondary` | `#006a34` | Birthday badges, success states |
| `tertiary` | `#006479` | Task badges, custom reminder tags |
| `error` | `#b31b25` | Destructive actions, error banners |

#### Typography

| Style | Font | Weight | Usage |
|---|---|---|---|
| Headline | Plus Jakarta Sans | 700 Bold | Screen titles, card headers, hero text |
| Headline Medium | Plus Jakarta Sans | 600 SemiBold | Section subtitles |
| Headline Regular | Plus Jakarta Sans | 400 Regular | Large body text |
| Body Bold | Inter | 700 Bold | Badges, labels, stats, buttons |
| Body Medium | Inter | 500 Medium | Descriptive text, metadata |
| Body Regular | Inter | 400 Regular | Form inputs, terms text |

#### Shape Language

- **Cards:** `borderRadius: 24–32` — large, soft corners for primary containers
- **Buttons:** `borderRadius: 12–16` — moderately rounded for action elements
- **Badges:** `borderRadius: 6–100` — pill shapes for tags and status indicators
- **FAB (Floating Action Button):** 64×64 circle with 6px white border ring
- **Modals:** `borderRadius: 28–36` — extra-large for prominence

#### Elevation System

- **Level 0:** Flat (background surfaces)
- **Level 1:** `elevation: 2`, subtle shadow — stat cards, list items
- **Level 2:** `elevation: 4`, medium shadow — calendar card, agenda, reminders
- **Level 3:** `elevation: 10`, strong shadow — modals, FAB
- **Level 4:** `elevation: 20`, deepest shadow — bottom sheet, navigation bar

#### Glassmorphism

- Semi-transparent backgrounds: `rgba(255, 255, 255, 0.7)`
- Teal-tinted shadow: `shadowColor: '#006666'`
- Subtle border: `borderColor: 'rgba(173,173,169,0.2)'`

---

## Technology Stack

### Frontend (Mobile Client)

| Technology | Version | Purpose |
|---|---|---|
| **React Native** | 0.81.5 | Cross-platform mobile framework |
| **React** | 19.1.0 | UI component library |
| **Expo** | SDK 54 | Development and build toolchain |
| **Expo Router** | — | File-based navigation |
| **React Navigation** | v7 | Stack + Bottom Tab navigation |
| **Lucide React Native** | 1.8.0 | Premium SVG icon library |
| **date-fns** | 4.1.0 | Date formatting and manipulation |
| **Axios** | 1.15.0 | HTTP client with interceptors |
| **Expo Secure Store** | 15.0 | Encrypted token storage |
| **Expo Notifications** | 0.32 | Local push notifications |
| **Expo Network** | 8.0 | Connectivity monitoring |
| **React Native SVG** | 15.12 | Custom SVG rendering (Google icon) |

### Backend (API Server)

| Technology | Purpose |
|---|---|
| **Node.js** | Runtime environment |
| **Express.js** | REST API framework |
| **MongoDB** | Primary database |
| **Google Calendar API** | Event sync via OAuth 2.0 |
| **Railway** | Cloud hosting platform |

### Infrastructure

| Service | Purpose |
|---|---|
| **Railway** | Backend hosting (`planix-server-production.up.railway.app`) |
| **EAS Build** | Expo Application Services for APK generation |
| **Google Cloud Console** | OAuth 2.0 client configuration |

---

## Architecture

### Application Architecture

```
┌─────────────────────────────────────────────────────┐
│                   Planix Mobile                      │
│                                                      │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────┐ │
│  │ AuthProvider │  │ EventProvider│  │ ReminderPro│ │
│  │  (Context)   │  │  (Context)   │  │  (Context) │ │
│  └──────┬──────┘  └──────┬───────┘  └─────┬──────┘ │
│         │                │                 │         │
│  ┌──────┴────────────────┴─────────────────┴──────┐ │
│  │              Navigation Container               │ │
│  │  ┌──────────────────────────────────────────┐  │ │
│  │  │         Stack Navigator (Root)            │  │ │
│  │  │  ┌────────────────────────────────────┐  │  │ │
│  │  │  │     Bottom Tab Navigator           │  │  │ │
│  │  │  │  ┌────┬────┬─────┬────┬────────┐  │  │  │ │
│  │  │  │  │Dash│Cal │ FAB │Rem │Profile │  │  │  │ │
│  │  │  │  └────┴────┴─────┴────┴────────┘  │  │  │ │
│  │  │  └────────────────────────────────────┘  │  │ │
│  │  │  ┌─────────────┐  ┌──────────────────┐  │  │ │
│  │  │  │  AddEvent   │  │  AddReminder     │  │  │ │
│  │  │  │  (Modal)    │  │  (Modal)         │  │  │ │
│  │  │  └─────────────┘  └──────────────────┘  │  │ │
│  │  └──────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────┘ │
│                                                      │
│  ┌────────────────────────────────────────────────┐ │
│  │              Services Layer                     │ │
│  │  ┌──────────┐  ┌──────────────────────────┐   │ │
│  │  │ api.js   │  │ NotificationService.js   │   │ │
│  │  │ (Axios)  │  │ (expo-notifications)     │   │ │
│  │  └──────────┘  └──────────────────────────┘   │ │
│  └────────────────────────────────────────────────┘ │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS (Bearer Token)
                       ▼
┌──────────────────────────────────────────────────────┐
│              Planix Backend (Railway)                 │
│                                                       │
│  Express.js API Server                                │
│  ├── /api/auth/google    → Google OAuth 2.0 flow     │
│  ├── /api/auth/me        → Get authenticated user    │
│  ├── /api/auth/logout    → Invalidate session        │
│  ├── /api/events         → CRUD events (synced)      │
│  └── /api/reminders      → CRUD custom reminders     │
│                                                       │
│  MongoDB ◄──── Data Layer ────► Google Calendar API   │
└──────────────────────────────────────────────────────┘
```

### State Management

Planix uses **React Context API** with three dedicated providers:

| Context | Responsibility |
|---|---|
| `AuthContext` | User session state, OAuth token management, deep link handling, auto-logout on 401 |
| `EventContext` | Event CRUD, Google Calendar normalization, optimistic UI updates, loading/error states |
| `ReminderContext` | Custom reminder CRUD, local notification scheduling, reminder cancellation |

### Data Flow

1. **Authentication:** User taps "Sign in with Google" → `expo-web-browser` opens the OAuth flow → Backend exchanges the code for a session token → Token stored in `expo-secure-store` → `AuthContext` fetches `/auth/me` to hydrate the user object.

2. **Event Sync:** `EventContext` calls `GET /api/events` → Backend fetches from Google Calendar API → Normalizes the response (handling `start.date` vs `start.dateTime`, all-day events, birthday/task/holiday types) → State updates trigger re-renders across Dashboard and Calendar.

3. **Notifications:** Custom reminders are stored server-side via `POST /api/reminders` → Simultaneously scheduled as local device notifications via `expo-notifications` → Android notification channel "Planix Alarms" ensures MAX importance delivery.

---

## Google Calendar Integration

### How It Works

Planix acts as a **two-way bridge** between the user's Google Calendar and the mobile app:

| Direction | Flow |
|---|---|
| **Google → Planix** | Events from Google Calendar are fetched, normalized, and displayed in the Dashboard and Calendar views |
| **Planix → Google** | Events created or edited in Planix are pushed to Google Calendar via the backend API |

### Event Type Mapping

| Planix Type | Google Calendar Equivalent | Visual Treatment |
|---|---|---|
| `event` | Standard event | Teal dot, calendar icon |
| `task` | Task / To-do | Blue-cyan dot, checkmark emoji ✅ |
| `birthday` | Birthday event | Green dot, cake emoji 🎂 |
| `holiday` | Holiday / Festival | Indigo dot, labeled "FESTIVAL / HOLIDAY" |

### OAuth 2.0 Flow

```
User ──► Login Screen ──► "Sign in with Google"
              │
              ▼
    expo-web-browser opens:
    {backend}/api/auth/google?redirect_uri={app_scheme}://auth/callback
              │
              ▼
    Google consent screen ──► User grants access
              │
              ▼
    Backend exchanges auth code for tokens
    Stores Google tokens server-side
    Returns session JWT to redirect_uri
              │
              ▼
    App captures token via expo-linking deep link
    Token stored in expo-secure-store
    AuthContext hydrated via /api/auth/me
```

---

## Smart Notifications

### Local Notification System

Planix uses `expo-notifications` for all client-side alerts. No remote push server is required.

```
┌─────────────────────────────────────────┐
│        Notification Configuration        │
│                                          │
│  Channel:   "Planix Alarms"             │
│  Importance: MAX                         │
│  Vibration:  [0, 250, 250, 250]         │
│  Light:      #006666 (Primary teal)     │
│  Sound:      Default system sound       │
│                                          │
│  Foreground Behavior:                    │
│  ├── shouldShowBanner: true             │
│  ├── shouldShowList: true               │
│  ├── shouldPlaySound: true              │
│  └── shouldSetBadge: false              │
└─────────────────────────────────────────┘
```

### Reminder Types

| Type | Description |
|---|---|
| **Google Calendar Reminders** | Parsed from event data, shown with "X minutes before" labels |
| **Custom Planix Reminders** | User-created via the Add Reminder screen, stored server-side + scheduled locally |

### Preset Intervals

| Label | Minutes Before |
|---|---|
| 5m | 5 minutes |
| 15m | 15 minutes |
| 30m | 30 minutes |
| 1h | 60 minutes |
| 1d | 1440 minutes (24 hours) |

---

## Security

| Layer | Implementation |
|---|---|
| **Token Storage** | `expo-secure-store` — encrypted, hardware-backed keychain on iOS, Android Keystore on Android |
| **API Authentication** | Bearer token in every request via Axios interceptor |
| **Session Management** | Auto-logout on 401 responses with token cleanup |
| **OAuth 2.0** | Server-side token exchange — client never sees Google tokens |
| **Deep Link Validation** | Custom scheme `planix-app://` prevents unauthorized redirects |
| **Network Security** | HTTPS only, 15-second timeout on all API calls |

---

## Getting Started

### Prerequisites

- **Node.js** v18+ and npm
- **Expo CLI** — `npm install -g expo-cli`
- **Android device** or emulator (Android 10+)
- **Expo Go** app for development (or generate an APK via EAS Build)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/rumman2004/Planix---Mobile.git
cd "Planix mobile"

# 2. Install dependencies
npm install

# 3. Start the development server
npx expo start

# 4. Scan the QR code with Expo Go on your Android device
```

### Environment Configuration

The API URL is configured in `app.json`:

```json
{
  "expo": {
    "extra": {
      "apiUrl": "https://planix-server-production.up.railway.app/api"
    }
  }
}
```

For local development, update `apiUrl` to point to your local backend:

```json
"apiUrl": "http://<YOUR_LOCAL_IP>:5000/api"
```

### Building the APK

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to your Expo account
eas login

# Build a production APK
eas build -p android --profile preview
```

---

## Project Structure

```
Planix mobile/
├── App.js                          # Root component — providers, navigation, font loading
├── app.json                        # Expo configuration (name, splash, plugins, API URL)
├── eas.json                        # EAS Build profiles
├── index.js                        # Entry point (registerRootComponent)
├── metro.config.js                 # Metro bundler configuration
├── package.json                    # Dependencies and scripts
│
├── assets/
│   ├── icon.png                    # App icon (1024×1024)
│   ├── adaptive-icon.png           # Android adaptive icon
│   ├── splash-icon.png             # Splash screen logo
│   └── favicon.png                 # Web favicon
│
└── src/
    ├── components/
    │   ├── ConnectivityManager.jsx  # Real-time network status banner
    │   ├── layout/
    │   │   └── ScreenWrapper.jsx    # Safe area + scroll wrapper
    │   └── ui/
    │       ├── Card.jsx             # Reusable card component
    │       ├── EventCard.jsx        # Event list item with metadata
    │       ├── Loader.jsx           # Activity indicator wrapper
    │       └── StatCard.jsx         # Dashboard stat display
    │
    ├── constants/
    │   └── theme.js                 # Design tokens (colors, typography, glass)
    │
    ├── context/
    │   ├── AuthContext.jsx           # Authentication state & OAuth flow
    │   ├── EventContext.jsx          # Event CRUD & Google Calendar sync
    │   └── ReminderContext.jsx       # Reminder CRUD & local notifications
    │
    ├── navigation/
    │   ├── AppNavigator.jsx          # Tab bar + Stack navigator (authenticated)
    │   └── AuthNavigator.jsx         # Login stack (unauthenticated)
    │
    ├── screens/
    │   ├── LoginScreen.jsx           # OAuth login with hero animation
    │   ├── Dashboard.jsx             # Home screen with stats & schedule
    │   ├── Calendar.jsx              # Full calendar grid + day agenda
    │   ├── AddEvent.jsx              # Create/edit event form
    │   ├── Reminders.jsx             # Notification center
    │   ├── AddReminder.jsx           # Alarm creation wizard
    │   └── Profile.jsx               # Account settings & sign-out
    │
    ├── services/
    │   ├── api.js                    # Axios instance with interceptors
    │   └── NotificationService.js    # Local notification scheduling
    │
    └── utils/                        # Utility functions (reserved)
```

---

## API Reference

### Authentication

| Endpoint | Method | Description |
|---|---|---|
| `/api/auth/google` | `GET` | Initiates Google OAuth 2.0 flow |
| `/api/auth/me` | `GET` | Returns authenticated user profile |
| `/api/auth/logout` | `POST` | Invalidates session and clears tokens |

### Events

| Endpoint | Method | Description |
|---|---|---|
| `/api/events` | `GET` | Fetch all events (synced with Google Calendar) |
| `/api/events` | `POST` | Create a new event (synced to Google Calendar) |
| `/api/events/:id` | `PUT` | Update an existing event |
| `/api/events/:id` | `DELETE` | Delete an event from both Planix and Google Calendar |

### Reminders

| Endpoint | Method | Description |
|---|---|---|
| `/api/reminders` | `GET` | Fetch all custom reminders |
| `/api/reminders` | `POST` | Create a new reminder |
| `/api/reminders/:id` | `DELETE` | Delete a reminder |

---

## Build & Deployment

### EAS Build Profiles

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "distribution": "store"
    }
  }
}
```

### Deployment Pipeline

```
Local Development (Expo Go)
         │
         ▼
EAS Build (APK generation)
         │
         ▼
Internal Distribution (direct APK link)
         │
         ▼
Google Play Store (future)
```

### Current Download

**[Download Planix APK →](https://expo.dev/accounts/rumman04/projects/planix-mobile/builds/3a376cd6-42f1-4ec6-bf8f-be2efcc9de06)**

---

## Credits

**Developed by:** Rumman Ahmed  
**Framework:** React Native + Expo SDK 54  
**Design System:** CoachPro Edition (custom)  
**Backend:** Node.js + Express.js on Railway  
**Calendar Integration:** Google Calendar API via OAuth 2.0

---

<div align="center">

**Plan. Execute. Achieve.**

*Planix — CoachPro Edition*

</div>

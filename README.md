<p align="center">
  <img src="public/logo.svg" alt="FoundersKick Logo" width="80" />
</p>

<h1 align="center">FoundersKick</h1>

<p align="center">
  <strong>Where Founders Find Their Missing Piece</strong>
</p>

<p align="center">
  <em>An AI-powered startup collaboration platform that connects visionary founders with the right co-founders, skills, and intelligence — all in one place.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Supabase-BaaS-3FCF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Gemini_AI-2.5_Flash-4285F4?logo=google&logoColor=white" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Deployed_on-Vercel-000?logo=vercel&logoColor=white" alt="Vercel" />
</p>

---

## 📖 Problem Statement

**Solo founders fail.** The #1 reason startups die isn't bad ideas — it's the wrong team, or no team at all.

Finding a co-founder today means cold DMs on LinkedIn, awkward networking events, or hoping your friend from college wants to quit their job. There is no dedicated, intelligent platform that helps early-stage founders:

- **Discover** co-founders with complementary skills
- **Validate** startup ideas with AI before burning runway
- **Communicate** in real-time without switching tools
- **Get strategic advice** on-demand — from tech architecture to growth hacking

> FoundersKick exists to solve the co-founder matching problem with AI-driven intelligence, not just another directory.

---

## 💡 Solution

**FoundersKick** is a full-stack startup collaboration platform that combines:

1. **Smart People Discovery** — Skill-based matching algorithm that scores compatibility between founders and startups
2. **Dual AI Co-Founders** — Two specialized AI personas (Technical CTO + Growth CMO) powered by Google's Gemini 2.5 Flash, injected with your startup's live context
3. **Full Communication Layer** — Real-time 1-to-1 messaging with Supabase Realtime subscriptions
4. **Startup Lifecycle Tools** — Create, manage, and explore startups with validation at every step
5. **Cinematic Onboarding** — A scroll-driven canvas animation that sets the tone from the very first interaction

---

## ✨ Features

### 🔐 Authentication & Profiles
- Email/password and **Google OAuth** sign-in via Supabase Auth
- Guided profile setup with skills, hashtags, role, and location
- Profile visibility toggle (public / connections-only)
- Theme preference persisted to Supabase per user

### 🚀 Startup Creation & Exploration
- Multi-step startup launch form with name, tagline, problem, market, stage, and team info
- Explore page listing all public startups with match scoring
- Detailed startup profiles with full descriptions and team listings
- **Smart Match Scoring** — Algorithm computes skill + hashtag overlap between your profile and a startup (0–100%)

### 🤝 Networking System
- Send, accept, reject, and cancel connection requests
- Dedicated **My Network** dashboard with pending/sent/accepted tabs
- **Explore Network** page with recommended profiles
- Profile detail pages with connection action buttons

### 💬 Real-Time Messaging
- 1-to-1 messaging with Supabase Realtime `postgres_changes` subscriptions
- Conversation list with last-message previews
- Auto-scrolling WhatsApp-style chat interface
- Row Level Security (RLS) policies ensuring data privacy

### 🧠 AI Co-Founders (Gemini-Powered)
- Dual AI personas: **Technical Co-Founder** (CTO) and **Marketing Co-Founder** (CMO)
- Isolated chat histories per persona — switch without losing context
- **Startup context injection** — AI reads your selected startup's name, description, stage, market, and problem statement
- Quick-action buttons for common tasks (Tech Stack, Architecture Review, MVP Roadmap, Elevator Pitch, Growth Ideas, Brand Strategy)
- Rich markdown rendering — code blocks, headers, bold, inline code, lists

### 🔍 Search & Recommendations
- Global search bar with filters for people, startups, skills, and hashtags
- **Match Badge** component showing compatibility scores with labels (Excellent / Strong / Good / Partial)
- Recommended profiles surfaced on the dashboard based on overlapping skills and interests

### 🎬 Scroll-Based Landing Page
- **41-frame canvas animation** synced to scroll progress via `requestAnimationFrame`
- Smooth lerp-based interpolation (no janky frame jumps)
- Text reveal overlay with blur, scale, and opacity transitions during final 15%
- Touch support for mobile + DPR-aware canvas sizing
- Scroll lock during animation, unlocked on completion

### 🌓 Dark / Light Theme
- System-wide theme toggle via React Context
- CSS variable-driven palette for full component coverage
- Theme synced to Supabase `profiles.theme_preference` — persists across devices
- Landing page maintains its own dark aesthetic regardless of app theme

---

## 🧠 AI Integration — Deep Dive

This is not a ChatGPT wrapper. The AI layer is purpose-built for startup founders:

### Dual-Agent Architecture

| Agent | Role | Focus Areas |
|-------|------|-------------|
| ⚡ **Technical Co-Founder** | CTO | Architecture, tech stacks, APIs, scalability, MVP roadmaps |
| 🚀 **Marketing Co-Founder** | CMO | Growth, branding, user acquisition, go-to-market, pitch crafting |

### How It Works

1. **Role-Based System Prompts** — Each persona has a structured system prompt enforcing a specific response format (e.g., the Technical CTO always returns: Summary → Approach → Stack → Trade-offs → Next Steps)

2. **Startup Context Injection** — When a user selects a startup from the sidebar dropdown, its metadata (name, description, stage, market, problem) is appended to the system prompt. The AI tailors every answer to *your* startup, not generic advice.

3. **Gemini 2.5 Flash API** — Direct REST calls to `generativelanguage.googleapis.com/v1beta` with tuned generation config:
   - `temperature: 0.8` — Creative but grounded
   - `topP: 0.95, topK: 40` — High-quality sampling
   - `maxOutputTokens: 2048` — Detailed responses

4. **Isolated Histories** — Chat histories are maintained in-memory per persona. Switching from Technical → Marketing doesn't leak context between them.

5. **Quick Actions** — Pre-built prompts for the most common founder needs, launched with a single click.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 + Vite 8 |
| **Routing** | React Router v7 |
| **Styling** | Tailwind CSS 3.4 + Custom CSS Variables |
| **Auth** | Supabase Auth (Email + Google OAuth) |
| **Database** | PostgreSQL via Supabase (with RLS) |
| **Realtime** | Supabase Realtime (WebSocket subscriptions) |
| **AI** | Google Gemini 2.5 Flash API |
| **Deployment** | Vercel (SPA with rewrites) |

### Project Structure

```
FoundersKick/
├── public/
│   ├── hero/                    # 41 scroll animation frames
│   └── logo.svg                 # Brand logo
├── src/
│   ├── backend/
│   │   ├── auth/                # AuthContext, RouteGuards, listener
│   │   ├── services/            # AI, connections, messages, profiles, startups
│   │   └── theme/               # ThemeContext with Supabase sync
│   ├── components/              # Reusable UI (HeroScroll, SearchBar, etc.)
│   ├── lib/                     # Supabase client initialization
│   ├── pages/                   # 16 page components
│   ├── utils/                   # Match scoring algorithm
│   ├── App.jsx                  # Root routing with auth guards
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles + CSS variables
├── supabase/
│   └── migrations/              # Database schema migrations
├── vercel.json                  # SPA rewrite config
├── tailwind.config.js
├── vite.config.js
└── package.json
```

---

## ⚙️ How to Run the Project

### Prerequisites
- **Node.js** v18+ and **npm**
- A [Supabase](https://supabase.com) project (free tier works)
- A [Google AI Studio](https://aistudio.google.com/apikey) API key for Gemini

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/FoundersKick.git
cd FoundersKick
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_GEMINI_API_KEY=your-gemini-api-key
```

> **Where to get these:**
> - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` → Supabase Dashboard → Settings → API
> - `VITE_GEMINI_API_KEY` → [Google AI Studio](https://aistudio.google.com/apikey)

### 4. Set Up the Database

Run the SQL migrations from `supabase/migrations/` in your Supabase SQL Editor. This creates the required tables:
- `profiles` — User profiles with skills, hashtags, and theme preferences
- `startups` — Startup listings with metadata
- `connections` — Connection requests (PENDING / ACCEPTED / REJECTED)
- `messages` — Real-time messaging with RLS

### 5. Run the Dev Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 6. Build for Production (Optional)

```bash
npm run build
npm run preview
```

---

## 🔗 GitHub Repository

This repository contains the **complete source code** for FoundersKick — frontend, backend services, AI integration, database migrations, and deployment configuration. Everything needed to run the full platform is included.

---

## 🎥 Demo Video

> 📹 **Demo video link**: *To be added*

A **4–6 minute walkthrough** covering:
1. Landing page scroll animation
2. Auth flow (sign up / sign in)
3. Profile setup and startup creation
4. Explore & networking with match scoring
5. Real-time messaging between users
6. AI Co-Founder personas in action (Technical + Marketing)
7. Theme toggle (dark ↔ light)

---

## 📌 Future Scope

| Area | Planned Enhancement |
|------|-------------------|
| 🧠 **AI** | Multi-turn memory persistence, document upload for AI analysis, voice interaction |
| 🤝 **Matching** | ML-based co-founder recommendations using collaborative filtering |
| 📱 **Mobile** | React Native companion app with push notifications |
| 💰 **Investors** | Investor profiles, pitch deck reviews, funding round tracking |
| 📊 **Analytics** | Startup health dashboards, traction metrics, growth tracking |
| 🌐 **Community** | Discussion forums, startup showcases, mentor sessions |
| 🔔 **Notifications** | In-app + email notifications for connection requests and messages |

---

## 👥 Team

Built with ❤️ during the hackathon.

---

<p align="center">
  <strong>FoundersKick</strong> — Connect. Commit. Collaborate.
</p>

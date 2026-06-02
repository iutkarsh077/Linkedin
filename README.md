# Linkedev — Professional Network & Career Assistant

A full-stack, Linkedev-inspired professional networking web app built with **Next.js 16**. Users can sign up, build a profile, share posts with images, follow others, search the network, and get **AI-powered career guidance** through an integrated Career Assistant chatbot.

![Career Assistant — AI chatbot on the feed with Markdown-formatted career advice](http://res.cloudinary.com/dakddv1pm/image/upload/v1780073111/posts/adyniyoavcswnhxihiyp.png)

---

## What this app does

This project recreates the core experience of a professional social network:

- **Guest landing page** — Marketing-style welcome screen with sign-in and sign-up calls to action.
- **Authenticated feed** — Three-column layout (profile sidebar, post feed, news/tips sidebar) similar to LinkedIn’s home feed.
- **Posts** — Create text posts, attach images (via Cloudinary), like posts, comment, and delete your own posts.
- **Profiles** — View any member’s profile; edit your own headline, location, company, avatar, and cover image on your profile.
- **Follow system** — Follow and unfollow users; follower/following counts update on profiles.
- **Search** — Debounced navbar search across users and posts, with a dedicated search results page.
- **Career Assistant (AI)** — Floating bot button (bottom-right) opens a right-side chat panel. Signed-in users can ask about career growth, their profile, and general professional topics. Responses use **OpenAI** and render as **Markdown** (lists, bold, links, code).

Authentication is **JWT-based** with **httpOnly cookies**. Protected API routes and pages are enforced through Next.js **proxy** (formerly middleware).

---

## Key features

| Area | Details |
|------|---------|
| **Auth** | Sign up, log in, log out; bcrypt password hashing; JWT in httpOnly cookie |
| **Feed** | Recent posts from the network; highlight post via `?postId=` URL |
| **Posts** | Up to 3000 characters; optional image upload; author-only delete |
| **Engagement** | Likes (atomic updates); nested comments on posts |
| **Media** | Cloudinary upload for post images and profile/cover photos |
| **Profiles** | Public profile fields; email visible only on your own profile |
| **Search** | `GET /api/search` — users and posts; navbar dropdown + `/search` page |
| **AI chat** | `POST /api/chat` — OpenAI with profile-aware system prompt; Markdown UI |
| **UI** | LinkedIn blue/white theme, responsive layout, shadcn/ui components |

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4, shadcn/ui, Lucide icons |
| Database | MongoDB with Mongoose |
| Auth | jose (JWT), bcryptjs, httpOnly cookies |
| Images | Cloudinary |
| AI | OpenAI API (`gpt-4o-mini` by default) |
| Chat UI | react-markdown, remark-gfm |

---

## Architecture (high level)

```text
Browser
  ├── Server Components (pages: feed, profile, search, auth)
  ├── Client Components (forms, post actions, navbar search, Career Assistant)
  └── API Routes (/api/auth, /api/posts, /api/chat, …)
        ├── MongoDB (users, posts, comments, follows)
        ├── Cloudinary (images)
        └── OpenAI (career chat — server only)

Proxy (src/proxy.js)
  └── JWT validation, API auth, redirects for protected pages
```

- **Secrets** (`OPENAI_API_KEY`, `JWT_SECRET`, `MONGODB_URI`, Cloudinary keys) are read only on the **server** from environment variables — never exposed to the client.
- The Career Assistant calls `/api/chat`; the OpenAI key never leaves the backend.

---

## Getting started

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **MongoDB** cluster (Atlas or local)
- **Cloudinary** account (for image uploads)
- **OpenAI** API key (for Career Assistant)

### 1. Clone and install

```bash
git clone <your-repo-url>
cd linkedin
npm install
```

### 2. Environment variables

Copy the example file and fill in real values:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string (32+ characters) for signing tokens |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `OPENAI_API_KEY` | OpenAI API key (Career Assistant) |
| `OPENAI_MODEL` | Optional; defaults to `gpt-4o-mini` |

**Important:** Save `.env` after editing and **restart** the dev server. Do not commit `.env` — it is listed in `.gitignore`.

### 3. Seed sample data (optional)

```bash
npm run seed
```

This creates demo users and posts (see terminal output for demo login hints). Requires MongoDB and Cloudinary env vars.

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- **Guests** see the landing page.
- **Signed-in users** see the feed and the Career Assistant bot button (bottom-right).

### Production build

```bash
npm run build
npm start
```

---

## Career Assistant

The AI assistant is available **only when signed in**.

1. Click the **blue bot button** at the bottom-right of the screen.
2. A panel slides in from the right with chat history and an input field.
3. Ask questions such as:
   - *How can I grow in my current role?*
   - *Summarize my profile strengths*
   - *Tips to improve my headline*

The server builds a **system prompt** from your profile (name, headline, location, company, follower counts, member since). Replies are formatted with **Markdown** (headings, bullets, bold, links).

---

## API overview

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/api/auth/signup` | Create account |
| `POST` | `/api/auth/login` | Log in |
| `POST` | `/api/auth/logout` | Log out |
| `GET` | `/api/auth/me` | Current session user |
| `GET` / `POST` | `/api/posts` | List / create posts |
| `DELETE` | `/api/posts/[postId]` | Delete own post |
| `POST` | `/api/posts/[postId]/like` | Toggle like |
| `GET` / `POST` | `/api/posts/[postId]/comments` | Comments |
| `POST` | `/api/upload` | Image upload (Cloudinary) |
| `POST` | `/api/users/[userId]/follow` | Toggle follow |
| `GET` | `/api/search?q=` | Search users and posts |
| `POST` | `/api/chat` | Career Assistant (OpenAI) |

Most `/api/*` routes require a valid JWT cookie (except login, signup, logout).

---

## Project structure

```text
src/
├── app/                    # App Router pages & API routes
│   ├── api/                # REST endpoints
│   ├── login/ signup/      # Auth pages
│   ├── profile/            # Profile pages
│   └── search/             # Search page
├── components/
│   ├── auth/               # Login, signup, logout
│   ├── chat/               # Career Assistant UI
│   ├── feed/               # Feed, posts, navbar, search
│   ├── profile/            # Profile header, about, activity
│   ├── linkedin/           # Logo, shell, shared inputs
│   └── ui/                 # shadcn buttons, inputs, etc.
├── lib/                    # DB, auth, posts, chat, cloudinary, …
├── models/                 # Mongoose schemas (User, Post, Comment, Follow)
└── proxy.js                # Request proxy (auth & route protection)

scripts/
├── seed.mjs                # Database seeding
└── check-db.mjs            # DB connectivity check
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm start` | Run production server |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed MongoDB with sample data |

---

## Security notes

- Keep secrets in `.env` or `.env.local` only — never commit them.
- JWT is stored in an **httpOnly** cookie.
- Post authors’ **emails** are not exposed on public post cards.
- OpenAI and Cloudinary credentials are used **server-side only**.
- If credentials were ever shared or committed by mistake, rotate them in MongoDB Atlas, Cloudinary, and OpenAI dashboards.

---

## Responsive design

The UI adapts across breakpoints:

- **Mobile** — Stacked layout, icon navigation, full-width chat panel.
- **Tablet / desktop** — Three-column feed, sidebars, fixed-width Career Assistant panel (`max-w-[400px]`).

---

## License

Private project — add your license here if you open-source it.

---

## Acknowledgments

Built with [Next.js](https://nextjs.org), [MongoDB](https://www.mongodb.com), [Cloudinary](https://cloudinary.com), and [OpenAI](https://openai.com). UI inspired by LinkedIn’s professional network experience.

# KaaniPek — Personal Portfolio

A personal portfolio and technical publishing site for **Veysel Kaan İpek**, a Computer Engineering student at KTO Karatay University.

The project brings together a personal profile, selected projects, technical reading feed, blog, and a small support-ticket workflow. It is built as a lightweight static frontend with Supabase-backed features.

**Website:** [kaanipek.net.tr](https://kaanipek.net.tr)

## Features

- **Responsive portfolio:** profile, technical focus areas, experience, skills, and selected projects.
- **Technical blog:** searchable and category-filtered posts, featured article presentation, article details, and an authenticated authoring workflow.
- **Tech Radar:** technology stories sourced from Hacker News, category filtering, incremental loading, and individual story pages. Story metadata and discussion links lead back to their original sources.
- **Support tickets:** public ticket submission and status lookup through a Supabase Edge Function, with server-side validation and IP/email rate limiting.
- **Admin dashboard:** authenticated ticket management, search and status filters, pagination, ticket archive/restore, and a site-version log.
- **UI details:** responsive layouts, light/dark theme support, Turkish/English portfolio copy, and accessibility-minded interaction states.

## Technology

| Area | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend services | Supabase |
| Database | PostgreSQL (through Supabase) |
| Authentication | Supabase Auth |
| File storage | Supabase Storage (blog cover images) |
| Hosting / deployment | Netlify |
| External data | Hacker News API |
| Translation helper | MyMemory API (best-effort story-title translation) |

The portfolio is intentionally framework-free. The repository's frontend does **not** use a Node.js build step.

> ASP-based enterprise software is also part of the author's learning and practical experience, but it is separate from the technology stack used to build this portfolio.

## Repository layout

```text
.
├── frontend/
│   ├── index.html          # Main portfolio page
│   ├── style.css           # Shared site styles
│   ├── script.js           # Portfolio interactions, Tech Radar, ticket form
│   ├── blog.html           # Public blog and authoring interface
│   ├── supabase-blog.js    # Supabase blog data and admin workflow
│   ├── admin.html          # Private administration interface
│   ├── admin.css           # Admin dashboard styles
│   ├── admin.js            # Ticket and version management
│   ├── news.html           # Individual Tech Radar story page
│   ├── news-detail.js      # Story detail rendering
│   └── _redirects          # Netlify route redirects
└── supabase/
    ├── ticket-system.sql   # Initial ticket tables and access policies
    ├── functions/
    │   └── submit-ticket/  # Validated, rate-limited public ticket endpoint
    └── migrations/         # Applied production security and RLS migrations
```

## Supabase setup

The frontend expects a Supabase project with the required database objects, authentication, and Storage configuration.

1. Create a Supabase project.
2. Apply the base schema and blog setup SQL files in `supabase/`.
3. Apply the versioned SQL files in `supabase/migrations/` in chronological order.
4. Deploy `supabase/functions/submit-ticket/index.ts` as the `submit-ticket` Edge Function.
5. Configure the `blog-covers` Storage bucket with the documented public-read, editor-upload, 5 MB, and image MIME restrictions.
6. Create/enable the administrator account in Supabase Auth and ensure its user ID matches the owner ID used by the access policies.
7. Keep the service-role key only in Supabase Edge Function secrets; never expose it in browser code.

The browser uses a **publishable/anonymous** Supabase key. This key is designed for client-side use and is not a secret; access must be protected by RLS and least-privilege policies. **Never put a Supabase service-role key, database password, or other private credential in frontend files or commit them to this repository.**

The SQL migrations are database setup instructions; running them is separate from deploying the static website.

## Local development

Because this is a static HTML/CSS/JavaScript project, you can serve the `frontend/` directory with any local static web server. For example, with Python installed:

```bash
cd frontend
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

Supabase-backed functionality requires a correctly configured Supabase project. Some external APIs may also require an internet connection.

## Deployment

The site is hosted with Netlify. The deployed site should serve the contents of `frontend/` as the static site directory and apply the redirects in `frontend/_redirects`.

Development work is carried out on the `redesign/dark-portfolio` branch and reviewed through a Netlify Deploy Preview. Changes should only be merged into the production branch after review and explicit approval.

## Current scope and notes

- Tech Radar presents story information and links to the original publisher/Hacker News discussion; it does not reproduce full third-party articles.
- Automatic translation is best-effort and may fall back to the original headline.
- Public ticket lookup is intentionally limited to ticket status metadata; personal contact details and message contents remain private.
- Public ticket creation and lookup are served by `submit-ticket`, not direct anonymous table access or the legacy public RPCs. The endpoint validates input and applies hashed IP/email rate limits.
- Blog role-check SECURITY DEFINER helpers live in the non-exposed `private` schema; public wrappers run as SECURITY INVOKER.
- Production database changes are tracked in `supabase/migrations/`. Keep this directory synchronized whenever a production migration is applied.
- Keep credentials, personal data, and production-only configuration out of commits.

## Author

**Veysel Kaan İpek**  
Computer Engineering Student · KTO Karatay University

- Website: [kaanipek.net.tr](https://kaanipek.net.tr)
- GitHub: [kaanstack](https://github.com/kaanstack)
- LinkedIn: [Profile](https://www.linkedin.com/)

---

*Built as a continuously evolving personal engineering portfolio.*

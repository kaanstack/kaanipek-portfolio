# KaaniPek — Personal Portfolio

A bilingual (Turkish/English) personal portfolio and technical publishing site for **Veysel Kaan İpek**, a Computer Engineering student at KTO Karatay University.

**Live website:** https://kaanipek.net.tr  
**Repository:** https://github.com/kaanstack/kaanipek-portfolio

The project is a lightweight, framework-free static frontend with selected Supabase-backed services. It brings together a personal profile, projects, a technical reading feed, blog, development journal, AI portfolio assistant, and support-ticket workflow.

## Features

- **Bilingual portfolio:** responsive profile, technical interests, skills, experience, and selected projects.
- **Developer workspace:** a visual IDE-style workspace with an interactive portfolio terminal. The editor/workspace illustration is presentational; the terminal accepts a limited set of portfolio-navigation and information commands, not operating-system commands.
- **Seasonal 2027 showcase:** animated New Year section and interactive reveal experience, designed to hide automatically after 7 January 2027 (Türkiye time).
- **Technical blog:** searchable and category-filtered posts, article details, and an authenticated authoring workflow.
- **Development journal:** a public record of learning notes and technical progress.
- **Tech Radar:** technology stories sourced from Hacker News, category filtering, incremental loading, and individual story pages. Story metadata and discussion links lead to their original sources.
- **Portfolio assistant:** bilingual AI assistant served through a Supabase Edge Function. Provider credentials are read server-side from Supabase Function secrets.
- **Support tickets:** public ticket submission and status lookup through a Supabase Edge Function, with server-side validation and rate limiting. The interface includes animated delivery feedback.
- **Admin dashboard:** authenticated ticket management, search and status filters, pagination, ticket archive/restore, and a site-version log.
- **UI and accessibility:** responsive layouts, light/dark theme support, Turkish/English copy, reduced-motion handling, and accessible interaction states.

## Technology

| Area | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend services | Supabase Edge Functions |
| Database | PostgreSQL (through Supabase) |
| Authentication | Supabase Auth |
| File storage | Supabase Storage (blog cover images) |
| Hosting / deployment | Netlify |
| AI assistant | Gemini API or Cloudflare Workers AI, selected by server-side configuration |
| External data | Hacker News API |
| Translation helper | MyMemory API (best-effort story-title translation) |

The portfolio is intentionally framework-free. The static frontend does **not** require a Node.js build step.

> ASP-based enterprise software is also part of the author's learning and practical experience, but it is separate from the technology stack used to build this portfolio.

## Repository layout

```text
.
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── assistant.js
│   ├── new-year.js
│   ├── terminal.js
│   ├── supabase-client.js
│   ├── supabase-blog.js
│   ├── development-journal.js
│   ├── admin.html
│   ├── admin.css
│   ├── admin.js
│   ├── editor.html
│   ├── editor-access.js
│   ├── invite-accept.html
│   ├── invite-accept.js
│   ├── news.html
│   ├── news-detail.js
│   ├── github-integration.js
│   ├── _headers
│   └── _redirects
├── docs/
│   └── portfolio-assistant-operations.md
└── supabase/
    ├── functions/
    │   ├── manage-blog-editors/
    │   ├── portfolio-assistant/
    │   └── submit-ticket/
    ├── migrations/
    └── *.sql
```

## Supabase configuration and secrets

The browser uses a Supabase **publishable** key in `frontend/supabase-client.js`. A publishable key is intended for client-side use; it is not an administrative credential. Database access must still be protected by Row Level Security (RLS), least-privilege grants, and correctly configured policies.

**Never commit** a Supabase service-role key, database password, Gemini API key, Cloudflare API token, or other private credential. Keep these values in Supabase Edge Function secrets / environment variables, not in browser JavaScript, SQL files, documentation, or Git history.

The AI assistant Edge Function reads its provider configuration server-side. Depending on the selected provider, configure the relevant secrets in Supabase:

- Common Supabase function settings: `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (provided by the Supabase runtime where applicable).
- Gemini provider: `GEMINI_API_KEY`.
- Cloudflare provider: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and optionally `CLOUDFLARE_AI_MODEL`.
- Provider selection: `AI_PROVIDER` (`gemini` or `cloudflare`).

Do not paste secret values into README files or source control. If a private credential has ever been committed, deleting it from the latest file is not sufficient: rotate/revoke it at the provider and review Git history.

## Supabase setup

For a fresh environment:

1. Create a Supabase project.
2. Review and apply the base SQL setup files in `supabase/` as appropriate for the target environment.
3. Apply the versioned SQL migrations in `supabase/migrations/` in chronological order, after checking which migrations have already been applied.
4. Deploy the Edge Functions under `supabase/functions/` and configure their required secrets.
5. Configure the `blog-covers` Storage bucket with the intended public-read and editor-upload policies, plus the file size and MIME restrictions.
6. Configure Supabase Auth and the administrator/editor roles required by the database policies.

Do not blindly rerun production migrations or setup scripts against an existing database. SQL files describe database changes; they are separate from deploying the static website.

## Local development

Serve the `frontend/` directory with any local static web server. For example, with Python installed:

```bash
cd frontend
python -m http.server 8000
```

Then open http://localhost:8000.

Supabase-backed functionality requires a correctly configured Supabase project and deployed Edge Functions. AI assistant functionality also requires the selected provider's server-side secrets.

## Deployment

The site is hosted on Netlify. Configure the publish directory as `frontend/`; the static site does not need a build command. Netlify should process the redirects in `frontend/_redirects` and response headers in `frontend/_headers`.

The default production branch is `main`. Work should be reviewed in a Deploy Preview before merging to `main`. A successful production deployment publishes the version associated with the production branch; verify the deployment status in Netlify after merging.

## Security notes

- Keep private credentials in provider-side secret storage, never in the public frontend.
- Treat the Supabase publishable key as public and rely on RLS and least-privilege policies for authorization.
- Keep service-role access inside trusted Edge Functions.
- Preserve the origin checks, input validation, and rate limits on public Edge Functions.
- Keep production database migrations synchronized with the repository.
- Do not commit `.env`, `.env.*`, local environment files, or private configuration. The repository `.gitignore` excludes these local files.
- Review Git history and rotate credentials if a secret was ever committed; removing a secret from the current file does not invalidate the exposed credential.

## Current scope and notes

- Tech Radar presents story information and links to the original publisher/Hacker News discussion; it does not reproduce full third-party articles.
- Automatic translation is best-effort and may fall back to the original headline.
- Public ticket lookup is intentionally limited to ticket status metadata; personal contact details and message contents remain private.
- Public ticket creation and lookup are handled by the `submit-ticket` Edge Function, not direct anonymous table access.
- Blog role-check SECURITY DEFINER helpers live in the non-exposed `private` schema; public wrappers run as SECURITY INVOKER.
- The developer workspace's editor is a visual preview, while its portfolio terminal is a constrained website interaction—not a shell on the hosting server.

## Author

**Veysel Kaan İpek**  
Computer Engineering Student · KTO Karatay University

- Website: https://kaanipek.net.tr
- GitHub: https://github.com/kaanstack
- LinkedIn: https://www.linkedin.com/

---

*Built as a continuously evolving personal engineering portfolio.*

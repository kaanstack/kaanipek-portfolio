# Portfolio assistant deployment and operations

## Architecture

- The browser calls the `portfolio-assistant` Supabase Edge Function.
- Provider credentials stay in Supabase Edge Function secrets; they must never be added to frontend files or Netlify environment variables exposed to the browser.
- The function enforces the allow-listed website origins, request-size and message validation, a 12-request / 15-minute IP rate limit, bounded output, and an 18-second provider timeout.
- The assistant only answers from the public portfolio facts embedded in its system instructions.
- A read-only GET request reports the active provider so the browser can display the matching data-handling notice and link before visitors submit messages.

## Recommended provider: Cloudflare Workers AI

The function supports Cloudflare Workers AI through the account REST API. The default model is `@cf/meta/llama-3.3-70b-instruct-fp8-fast`. Cloudflare's model page currently lists approximately $0.293 per million input tokens and $2.253 per million output tokens; pricing can change, so verify the current rate before enabling it. Check the model's license as well.

In the Cloudflare dashboard:

1. Open **Workers & Pages → AI → Workers AI** and confirm Workers AI is enabled for the account.
2. Copy the account ID.
3. Create an API token restricted to the account with **Workers AI Read** and **Workers AI Edit** permissions. Do not use a global API key.
4. In Supabase **Project Settings → Edge Functions → Secrets**, add:
   - `AI_PROVIDER=cloudflare`
   - `CLOUDFLARE_ACCOUNT_ID=<Cloudflare account ID>`
   - `CLOUDFLARE_API_TOKEN=<restricted API token>`
   - Optional: `CLOUDFLARE_AI_MODEL=@cf/meta/llama-3.3-70b-instruct-fp8-fast`
5. Never commit these values to GitHub or place them in frontend configuration.

The provider switch is explicit. The function does not silently fall back to Gemini if Cloudflare credentials are missing or the provider is unavailable.

## Gemini compatibility mode

For a temporary existing setup, set `AI_PROVIDER=gemini` and store `GEMINI_API_KEY` as a Supabase secret. Gemini's current API terms must be reviewed before making the chatbot public. Paid billing does not by itself remove age, audience, or professional-use restrictions. Do not enable public launch until the intended audience and use case are confirmed eligible.

## Privacy and logging

- Do not ask visitors to submit passwords, payment details, sensitive personal information, or confidential material.
- Do not log message content or provider responses. Error logs contain only a short provider error excerpt; review this before changing logging.
- Cloudflare's standard stateless Workers AI inference has a zero-data-retention and no-training commitment, subject to documented exceptions and any stateful features or third-party model terms. Review the selected model's license.
- Update the visible privacy notice and the site's privacy policy whenever the active provider or its data terms change.

## Verification checklist before merging

- [ ] Set the provider secrets in Supabase; keep all secrets server-side.
- [ ] Verify a successful Turkish response and a successful English response from the Netlify preview.
- [ ] Verify unknown questions are handled without invented facts.
- [ ] Verify invalid origins are rejected.
- [ ] Verify malformed message sequences are rejected.
- [ ] Verify rate limiting returns HTTP 429 after the configured threshold.
- [ ] Verify provider timeout and quota errors produce a friendly UI message.
- [ ] Check desktop and narrow mobile layouts, keyboard-only navigation, Escape-to-close, and reduced-motion behavior.
- [ ] Confirm the privacy policy accurately identifies the active provider and its data practices.
- [ ] Only then merge PR #14 and allow Netlify to publish the production site.

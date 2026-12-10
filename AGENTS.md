# Project architecture

Netlify publishes a static Vite preview from `dist`. `index.html` loads `src/preview/main.tsx`; `src/preview/router.tsx` defines the public Arabic landing page and the three demo workspaces. `netlify.toml` keeps direct links to workspaces working on static hosting.

- Keep API clients, auth, and TanStack Start server functions out of the preview's runtime imports. `src/components/wholesale/authenticated-wholesale-app.tsx` owns the account integrations for the archived routes; the shared `WholesaleApp` works without them.
- Keep preview interactions local and temporary. The fixture data lives in `src/components/wholesale/shared/demo-data.ts`; simulated delivery codes live in page memory. Do not require credentials, collect real data, or configure a database for the preview. Keep the archived Lovable migrations inactive; a root `drizzle.config.ts` would trigger migration generation during preview deployment.
- Preserve the Arabic RTL layout and existing design tokens. Use `@/` for imports from `src`. The original `src/routes/`, `src/server.ts`, `src/integrations/`, and `drizzle/` remain reference code and are not deployed by the preview.

## Original Lovable source

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Pharmacy writes (profile save, order create, order cancel) go through SECURITY DEFINER SQL functions called from `src/lib/pharmacy.functions.ts`; pharmacy tables only grant SELECT to signed-in users. Why: stock reservation must be atomic and users must not edit stock or totals directly.
- New pharmacy accounts get their catalog copied from `public.pharmacy_catalog_seed`. Why: preserves the original per-account catalog behavior without client-supplied products.
- Company-workspace tables and `legacy_user_map` are server-only (RLS on, no policies). Why: they hold imported records from the original platform and the company UI is still a browser-only demo.
- The company/driver/pharmacy demo views (`WholesaleApp`) keep state and the simulated delivery OTP in page memory. Why: they are a sales demo, not persisted features.
- App styling is plain CSS classes in `src/wholesale.css` imported by `src/styles.css`; shadcn tokens in `src/styles.css` mirror that palette. Why: keeps visual parity with the original app.
- Wholesale demo code is grouped by app under `src/components/wholesale/{company,pharmacy,driver,shared}/`, imported via `@/components/wholesale/<group>/<file>`; `wholesale-app.tsx` stays at the root as the shell. Why: keeps each app's code separate and easy to find.

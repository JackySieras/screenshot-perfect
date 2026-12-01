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

- Domain folders: each module lives in `src/features/<module>/`; `src/routes/` holds only thin route files (guard + head + screen). Why: per-role code splitting and one place per domain.
- All restaurant data changes go through `dispatch(event)` (`src/features/core/store.ts`) and `applyEvent` (`reducer.ts`); never mutate the store from a screen. Why: one comanda must update floor, stations, stock and cash atomically, and events are what a server channel will carry.
- Business math is pure and lives in `src/features/core/logic.ts`, covered by `src/test/brasaos-rules.test.ts`. Why: cash and stock rules must be testable without UI.
- Role access is defined only in `src/features/auth/roles.ts`; every route calls `guard(path)` in `beforeLoad`. Why: one matrix for nav, redirects and guards.
- Zustand selectors return stored references only; filter/map in the component. Why: derived arrays in a selector loop forever in Zustand 5.
- Example-data stage: session and data are in memory by the user's choice; do not add browser storage. Real data goes to Lovable Cloud when requested.
- Colours come from tokens in `src/styles.css`; destructive actions use `danger-zone`, never the brand orange/crimson. Numbers use the `num` utility.

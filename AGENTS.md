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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All finance data lives in the browser under one localStorage key, loaded and saved by `src/components/finance/store.tsx`; no backend. Why: the user wants the data to stay on the device.
- The stored shape is the zod schema in `src/lib/finance.ts`; backup import validates against it, so change both together and bump `version` on a breaking change. Why: old backups must fail cleanly instead of corrupting data.
- Sums and other money rules are pure functions in `src/lib/finance.ts`, tested in `src/test/finance.test.ts`; pages only call them. Why: one place for every calculation.
- Each bottom tab is its own route file; list filters and sorting live in the URL search. Why: tabs stay linkable and survive a reload.
- The ad-free flag (`isPro`) lives under its own localStorage key in `src/components/finance/pro.tsx`, outside the finance schema. Why: backups and "Alles löschen" must not change the purchase state.

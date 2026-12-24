# WordRush Playwright E2E

This suite runs a real two-browser multiplayer match against an isolated WordRush staging deployment and Supabase project.

## Safety first

**Do not point this suite at production.** The Playwright config explicitly blocks the current production Vercel hostname and Supabase project ID. Use a separate staging deployment and Supabase project with the same schema and Edge Function version.

The test creates a room, joins a second player, reads round answers through the staging project's service-role REST API (test-runner only), submits guesses through the browser and Edge Function, completes all 10 rounds, and checks the final leaderboard and Home action. It also checks the prepared-word-pack, local-dictionary, API-dictionary, and invalid-word paths.

## Required environment

- `WORDRUSH_E2E_BASE_URL`: staging app URL.
- `SUPABASE_URL`: staging Supabase URL.
- `SUPABASE_SERVICE_ROLE_KEY`: staging-only service-role key; never use the production key.
- `WORDRUSH_BATTLE_API_URL`: optional; defaults to `SUPABASE_URL/functions/v1/wordrush-battle`.

## Run locally

```bash
cd wordrush
npm install
npx playwright install chromium
WORDRUSH_E2E_BASE_URL=https://<staging-app> \
SUPABASE_URL=https://<staging-project>.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=<staging-service-role-key> \
npm run test:e2e
```

## GitHub Actions

Run **Actions → WordRush Playwright E2E → Run workflow** after adding these repository secrets:

- `WORDRUSH_E2E_BASE_URL`
- `WORDRUSH_E2E_SUPABASE_URL`
- `WORDRUSH_E2E_SUPABASE_SERVICE_ROLE_KEY`
- Optional: `WORDRUSH_E2E_BATTLE_API_URL`

The workflow is manual-only. It uploads the HTML report, screenshots, video, and traces as an artifact, including on failures.

## Coverage

- Host room creation and player joining.
- Host genre/difficulty and prepared 10-word pack.
- Prepared pack → local dictionary → DictionaryAPI.dev validation order.
- Invalid word rejection.
- Correct answer acceptance and points for two players.
- Ten round progression and final leaderboard.
- Home action after match completion.

The test uses a service key only from the test runner to inspect staging round answers; it is never placed in browser storage or sent to the app. The match itself is played through the normal UI and Edge Function.

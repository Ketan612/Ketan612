import { test, expect, Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ANON_KEY = process.env.SUPABASE_ANON_KEY;
const API_URL = process.env.WORDRUSH_BATTLE_API_URL ||
  (SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/wordrush-battle` : '');

function requiredEnv() {
  for (const [name, value] of Object.entries({
    SUPABASE_URL, SUPABASE_ANON_KEY: ANON_KEY, SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY, WORDRUSH_BATTLE_API_URL: API_URL
  })) if (!value) throw new Error(`Missing ${name}; configure the ephemeral local Supabase E2E environment.`);
}

async function adminRows(path: string) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SERVICE_KEY!, Authorization: `Bearer ${SERVICE_KEY}` }
  });
  if (!response.ok) throw new Error(`Supabase test read failed (${response.status}): ${await response.text()}`);
  return response.json();
}

async function sessionFor(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('wordrush_battle_session') || 'null'));
}

async function battleCall(page: Page, action: string, extra: Record<string, unknown> = {}) {
  const session = await sessionFor(page);
  const result = await page.evaluate(async ({ api, session, action, extra, anonKey }) => {
    const response = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: anonKey },
      body: JSON.stringify({ action, session, ...extra })
    });
    return { status: response.status, body: await response.json() };
  }, { api: API_URL, session, action, extra, anonKey: ANON_KEY });
  return result;
}

async function typeAndSubmit(page: Page, word: string) {
  // The hidden input is only a keyboard focus target. The game board is
  // populated by keydown events, so fill() would bypass the real UI path.
  await page.locator('#mobileInput').focus();
  await page.keyboard.type(word);
  await page.keyboard.press('Enter');
}

async function expectCorrectSubmission(roomId: string, roundNumber: number, playerId: string) {
  const rounds = await adminRows(
    `wr_rounds?room_id=eq.${encodeURIComponent(roomId)}&round_number=eq.${roundNumber}&select=id&limit=1`
  );
  if (!rounds?.[0]?.id) throw new Error(`Could not find round ${roundNumber}`);
  await expect.poll(async () => {
    const rows = await adminRows(
      `wr_submissions?round_id=eq.${encodeURIComponent(rounds[0].id)}&player_id=eq.${encodeURIComponent(playerId)}&select=is_correct`
    );
    return rows.some((row: any) => row.is_correct === true);
  }, { timeout: 15_000, message: `Player ${playerId} should have a correct submission for round ${roundNumber}` }).toBe(true);
}

async function expectIncorrectSubmission(roomId: string, roundNumber: number, playerId: string, guess: string) {
  const rounds = await adminRows(
    `wr_rounds?room_id=eq.${encodeURIComponent(roomId)}&round_number=eq.${roundNumber}&select=id&limit=1`
  );
  if (!rounds?.[0]?.id) throw new Error(`Could not find round ${roundNumber}`);
  await expect.poll(async () => {
    const rows = await adminRows(
      `wr_submissions?round_id=eq.${encodeURIComponent(rounds[0].id)}&player_id=eq.${encodeURIComponent(playerId)}&guess=eq.${encodeURIComponent(guess)}&select=is_correct,points_awarded`
    );
    return rows.some((row: any) => row.is_correct === false && Number(row.points_awarded) === 0);
  }, { timeout: 15_000, message: `Player ${playerId}'s wrong guess should be stored with zero points` }).toBe(true);
}

async function waitForRound(page: Page, round: number) {
  await expect(page.locator('#battleHud')).toBeVisible();
  await expect(page.locator('#battleHudRound')).toContainText(`ROUND ${round} OF 10`, { timeout: 25_000 });
}

async function getRoundAnswer(roomId: string, roundNumber: number) {
  const rows = await adminRows(
    `wr_rounds?room_id=eq.${encodeURIComponent(roomId)}&round_number=eq.${roundNumber}&select=answer&limit=1`
  );
  if (!rows?.[0]?.answer) throw new Error(`Could not read test answer for round ${roundNumber}`);
  return String(rows[0].answer).toUpperCase();
}

test.describe('WordRush multiplayer production-like E2E', () => {
  test('two players complete a match and exercise prepared/local/API dictionary validation', async ({ browser }) => {
    requiredEnv();

    mkdirSync('test-results/videos', { recursive: true });
    mkdirSync('test-results/screenshots', { recursive: true });
    const hostContext = await browser.newContext({
      recordVideo: { dir: 'test-results/videos', size: { width: 1440, height: 900 } }
    });
    const guestContext = await browser.newContext({
      recordVideo: { dir: 'test-results/videos', size: { width: 1440, height: 900 } }
    });
    const host = await hostContext.newPage();
    const guest = await guestContext.newPage();
    let hostSession: any = null;

    try {
      await host.goto('/');
      await host.locator('#setupBattle').click();
      await host.locator('#battleName').fill(`E2E Host ${Date.now()}`);
      await host.locator('#battleOpenCreate').click();
      await host.locator('#battleGenre').selectOption('Random');
      await host.locator('#battleDifficulty').selectOption('Normal');
      await host.locator('#battleCreate').click();
      await expect(host.locator('#battleLobby')).toBeVisible();
      await host.screenshot({ path: 'test-results/screenshots/01-host-lobby.png', fullPage: true });
      await expect(host.locator('#battleCode')).not.toBeEmpty();
      const roomCode = (await host.locator('#battleCode').innerText()).trim();
      hostSession = await sessionFor(host);
      expect(hostSession?.room_id).toBeTruthy();

      await guest.goto('/');
      await guest.locator('#setupBattle').click();
      await guest.locator('#battleName').fill(`E2E Guest ${Date.now()}`);
      await guest.locator('#battleOpenJoin').click();
      await guest.locator('#battleCodeInput').fill(roomCode);
      await guest.locator('#battleJoin').click();
      await expect(guest.locator('#battleLobby')).toBeVisible();
      await guest.screenshot({ path: 'test-results/screenshots/02-guest-joined-lobby.png', fullPage: true });

      await host.locator('#battleStart').click();
      await expect(host.locator('#battleStart')).toBeEnabled();
      await waitForRound(host, 1);
      await waitForRound(guest, 1);
      await host.screenshot({ path: 'test-results/screenshots/03-active-round.png', fullPage: true });

      const roomId = hostSession.room_id;
      const answer1 = await getRoundAnswer(roomId, 1);
      const pack = await adminRows(
        `wr_room_word_packs?room_id=eq.${encodeURIComponent(roomId)}&select=word&order=round_number.asc`
      );
      expect(pack).toHaveLength(10);

      // Submit a real, dictionary-valid but incorrect guess through the UI.
      // It must be visible as an incorrect retry, persist server-side, and award no points.
      const packGuess = pack.map((x: any) => String(x.word).toUpperCase()).find((w: string) => w !== answer1);
      expect(packGuess).toBeTruthy();
      const hostPlayerId = hostSession.player_id;
      await host.locator('#battleGuess').fill(packGuess);
      await host.locator('#battleSubmit').click();
      await expect(host.locator('#battleFeedback')).toContainText('Not quite');
      await expect(host.locator('#battleLeaderboard')).toContainText('Incorrect · retry');
      await expectIncorrectSubmission(roomId, 1, hostPlayerId, packGuess);
      const afterWrongGuess = await adminRows(
        `wr_players?id=eq.${encodeURIComponent(hostPlayerId)}&select=score,correct_count&limit=1`
      );
      expect(Number(afterWrongGuess[0]?.score)).toBe(0);
      expect(Number(afterWrongGuess[0]?.correct_count)).toBe(0);

      const packWords = new Set(pack.map((x: any) => String(x.word).toUpperCase()));
      const bankRows = await adminRows(
        `wr_word_bank?select=word`
      );
      const bankWords = new Set(bankRows.map((x: any) => String(x.word).toUpperCase()));

      // Local dictionary fallback: choose a server-bundled word absent from both database tiers.
      const localCandidate = ['PAVBHAJI', 'PONGAL', 'APPAM', 'PUTTU', 'MODAK', 'FARSAN', 'KULFI', 'RASAM', 'SABZI', 'LASSI', 'PANEER', 'DHOKLA']
        .find(word => word !== answer1 && !packWords.has(word) && !bankWords.has(word));
      expect(localCandidate, 'A local-only dictionary fixture must not exist in the word bank or room pack').toBeTruthy();
      const localResult = await battleCall(host, 'guess', { guess: localCandidate });
      expect(localResult.status).toBe(200);
      expect(localResult.body.correct).toBe(false);

      // API fallback: use a dictionary word absent from both local and database tiers.
      const apiCandidate = ['AARDVARK', 'QUASAR', 'ZEALOUS', 'YONDER', 'YURT', 'FJORD', 'QUIVER', 'ZEPHYR', 'ABACUS', 'CAVORT', 'WIZARD', 'JOVIAL']
        .find(word => word !== answer1 && !packWords.has(word) && !bankWords.has(word));
      expect(apiCandidate, 'An API-only dictionary fixture must not exist in local or database dictionaries').toBeTruthy();
      const apiResult = await battleCall(host, 'guess', { guess: apiCandidate });
      expect(apiResult.status).toBe(200);
      expect(apiResult.body.correct).toBe(false);

      // Invalid word should be rejected before a submission is recorded.
      const invalidResult = await battleCall(host, 'guess', { guess: 'ZZQXZ' });
      expect(invalidResult.status).toBe(400);
      expect(String(invalidResult.body.error)).toContain('Not a valid dictionary word');

      // Complete all ten rounds with both players. Answers are read only by the test runner
      // using the isolated test project's service key; players never receive them from the app.
      for (let round = 1; round <= 10; round++) {
        if (round > 1) {
          await waitForRound(host, round);
          await waitForRound(guest, round);
        }
        const answer = await getRoundAnswer(roomId, round);
        await typeAndSubmit(host, answer);
        await typeAndSubmit(guest, answer);
        // Verify durable server-side outcomes; the UI message is intentionally
        // replaced as soon as the round transitions to its leaderboard.
        const hostPlayerId = (await sessionFor(host)).player_id;
        const guestPlayerId = (await sessionFor(guest)).player_id;
        await expectCorrectSubmission(roomId, round, hostPlayerId);
        await expectCorrectSubmission(roomId, round, guestPlayerId);
        if (round === 10) {
          await host.screenshot({ path: 'test-results/screenshots/04-final-round-submitted.png', fullPage: true });
        }
      }

      await expect(host.locator('#battleFinished')).toBeVisible({ timeout: 35_000 });
      await host.screenshot({ path: 'test-results/screenshots/05-final-leaderboard.png', fullPage: true });
      await expect(host.locator('#battleFinalBoard')).toContainText(/E2E Host/);
      await expect(host.locator('#battleFinalBoard')).toContainText(/E2E Guest/);
      await host.locator('#battleAgain').click();
      await expect(host.locator('#battleHome')).toBeVisible();
    } finally {
      // Best-effort cleanup through the normal host action; no direct destructive SQL is used.
      if (hostSession && host) {
        try { await battleCall(host, 'close'); } catch { /* room may already be closed by Home */ }
      }
      // Playwright's built-in trace: 'on' records the test and its retries.
      // Closing contexts finalizes both MP4 recordings.
      await guestContext.close();
      await hostContext.close();
    }
  });
});

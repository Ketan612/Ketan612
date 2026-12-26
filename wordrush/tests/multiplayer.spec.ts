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


async function edgeRequest(payload: Record<string, unknown>) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: ANON_KEY! },
    body: JSON.stringify(payload)
  });
  return { status: response.status, body: await response.json() };
}

async function expectSchemaContract() {
  const contracts = [
    ['wr_rooms', 'id,room_code,host_player_id,genre,difficulty,status,total_rounds,current_round,created_at,started_at,completed_at'],
    ['wr_players', 'id,room_id,display_name,token_hash,is_host,status,exited_at,score,correct_count,average_response_ms,joined_at,last_seen_at'],
    ['wr_rounds', 'id,room_id,round_number,answer,hint,started_at,ends_at,ended_at'],
    ['wr_submissions', 'id,room_id,round_id,player_id,guess,is_correct,submission_order,points_awarded,response_ms,submitted_at'],
    ['wr_room_word_packs', 'room_id,round_number,genre,difficulty,word,meaning,hint,familiarity_score,source,created_at'],
    ['wr_used_words', 'genre,word,used_at'],
    ['wr_word_bank', 'id,genre,difficulty,word,meaning,hint,familiarity_score,source,last_used_at,created_at']
  ] as const;
  for (const [table, columns] of contracts) {
    const rows = await adminRows(`${table}?select=${columns}&limit=0`);
    expect(rows, `${table} must be queryable with the columns used by the Edge Function`).toEqual([]);
    const publicRead = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*&limit=0`, {
      headers: { apikey: ANON_KEY!, Authorization: `Bearer ${ANON_KEY}` }
    });
    expect(publicRead.ok, `${table} must not be directly readable by anon; access stays behind the Edge Function`).toBe(false);
  }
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
      `wr_submissions?round_id=eq.${encodeURIComponent(rounds[0].id)}&player_id=eq.${encodeURIComponent(playerId)}&select=is_correct,points_awarded`
    );
    return rows.find((row: any) => row.is_correct === true)?.points_awarded ?? null;
  }, { timeout: 15_000, message: `Player ${playerId} should have a correct submission for round ${roundNumber}` }).toBeGreaterThan(0);
}


async function expectSubmissionPoints(roomId: string, roundNumber: number, playerId: string, expectedPoints: number) {
  const rounds = await adminRows(`wr_rounds?room_id=eq.${encodeURIComponent(roomId)}&round_number=eq.${roundNumber}&select=id&limit=1`);
  if (!rounds?.[0]?.id) throw new Error(`Could not find round ${roundNumber}`);
  await expect.poll(async () => {
    const rows = await adminRows(`wr_submissions?round_id=eq.${encodeURIComponent(rounds[0].id)}&player_id=eq.${encodeURIComponent(playerId)}&select=is_correct,points_awarded`);
    return rows.find((row: any) => row.is_correct === true)?.points_awarded ?? null;
  }, { timeout: 15_000, message: `Player ${playerId} should earn ${expectedPoints} points in round ${roundNumber}` }).toBe(expectedPoints);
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
      // Both browsers must render one shared server deadline, and the visible
      // countdown must tick locally rather than jump only on 15-second refreshes.
      const readTimer = async (page: Page) => page.locator('#timer').innerText().then(value => {
        const [minutes, seconds] = value.trim().split(':').map(Number);
        return minutes * 60 + seconds;
      });
      const initialTimers = await Promise.all([readTimer(host), readTimer(guest)]);
      expect(Math.abs(initialTimers[0] - initialTimers[1]), 'host and guest countdowns should be synchronized').toBeLessThanOrEqual(1);
      await expect.poll(async () => {
        const [hostTime, guestTime] = await Promise.all([readTimer(host), readTimer(guest)]);
        return Math.abs(hostTime - guestTime);
      }, { timeout: 3_000 }).toBeLessThanOrEqual(1);
      await host.waitForTimeout(1_200);
      const tickingTimers = await Promise.all([readTimer(host), readTimer(guest)]);
      expect(tickingTimers[0], 'host timer should decrease continuously').toBeLessThan(initialTimers[0]);
      expect(tickingTimers[1], 'guest timer should decrease continuously').toBeLessThan(initialTimers[1]);
      expect(Math.abs(tickingTimers[0] - tickingTimers[1]), 'host and guest should remain within one second').toBeLessThanOrEqual(1);
      await host.screenshot({ path: 'test-results/screenshots/03-active-round.png', fullPage: true });

      const roomId = hostSession.room_id;
      const answer1 = await getRoundAnswer(roomId, 1);
      const pack = await adminRows(
        `wr_room_word_packs?room_id=eq.${encodeURIComponent(roomId)}&select=word&order=round_number.asc`
      );
      expect(pack).toHaveLength(10);

      // Submit a real, dictionary-valid but incorrect guess through the UI.
      // It must be visible as an incorrect retry, persist server-side, and award no points.
      const packGuess = pack.map((x: any) => String(x.word).toUpperCase()).find((w: string) => w !== answer1 && w.length === answer1.length);
      expect(packGuess).toBeTruthy();
      const hostPlayerId = hostSession.player_id;
      // During an active match the modal's #battleGuess input is hidden.
      // Submit through the same visible tile-board keyboard path players use.
      await typeAndSubmit(host, packGuess);
      await expect(host.locator('#message')).toContainText('Not quite');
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

      // Validation intentionally has no separate bundled-local fallback:
      // every guess races the room pack, word bank, and external Dictionary API.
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
        // The host submits first, so the scoring RPC should award 100 then 95.
        await expectSubmissionPoints(roomId, round, hostPlayerId, 100);
        await expectSubmissionPoints(roomId, round, guestPlayerId, 95);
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
  })

  test('schema contract, 12-player room, session permissions and room lifecycle guards', async () => {
    requiredEnv();
    await expectSchemaContract();

    const hostResult = await edgeRequest({ action: 'create', name: `CapHost${Date.now().toString().slice(-10)}`, genre: 'Random', difficulty: 'Normal' });
    expect(hostResult.status).toBe(200);
    const hostSession = hostResult.body.session;
    expect(hostSession?.room_id).toBeTruthy();
    const roomCode = String(hostSession.room_code);
    const sessions: any[] = [hostSession];

    try {
      // Host plus eleven guests: this is a practical capacity regression check,
      // not a claim of infinite capacity or a load/stress test.
      for (let i = 1; i <= 11; i++) {
        const joined = await edgeRequest({ action: 'join', code: roomCode, name: `Capacity Guest ${i}` });
        expect(joined.status, `player ${i} should be allowed to join`).toBe(200);
        sessions.push(joined.body.session);
      }

      const players = await adminRows(`wr_players?room_id=eq.${encodeURIComponent(hostSession.room_id)}&select=id,display_name,is_host`);
      expect(players).toHaveLength(12);
      expect(players.filter((player: any) => player.is_host)).toHaveLength(1);

      const duplicate = await edgeRequest({ action: 'join', code: roomCode, name: 'Capacity Guest 1' });
      expect(duplicate.status).toBe(400);
      expect(String(duplicate.body.error)).toContain('already taken');

      const guestStart = await edgeRequest({ action: 'start', session: sessions[1] });
      expect(guestStart.status).toBe(400);
      expect(String(guestStart.body.error)).toContain('Only the host');

      const guestClose = await edgeRequest({ action: 'close', session: sessions[1] });
      expect(guestClose.status).toBe(400);
      expect(String(guestClose.body.error)).toContain('Only the host');

      const tampered = { ...sessions[1], token: 'not-the-player-token' };
      const invalidSession = await edgeRequest({ action: 'state', session: tampered });
      expect(invalidSession.status).toBe(400);
      expect(String(invalidSession.body.error)).toContain('session invalid');

      const started = await edgeRequest({ action: 'start', session: hostSession });
      expect(started.status).toBe(200);
      expect(started.body.started).toBe(true);

      const lateJoin = await edgeRequest({ action: 'join', code: roomCode, name: 'Late Arrival' });
      expect(lateJoin.status).toBe(400);
      expect(String(lateJoin.body.error)).toContain('already started');

      const state = await edgeRequest({ action: 'state', session: hostSession });
      expect(state.status).toBe(200);
      expect(state.body.room.status).toBe('in_progress');
      expect(state.body.players).toHaveLength(12);
      expect(state.body.round.round_number).toBe(1);

      // A player who leaves is retained as exited, cannot submit more guesses,
      // and no longer blocks the remaining active players from advancing.
      const currentAnswer = await getRoundAnswer(hostSession.room_id, 1);
      const exitedSession = sessions[1];
      const leave = await edgeRequest({ action: 'leave', session: exitedSession });
      expect(leave.status).toBe(200);
      expect(leave.body.left).toBe(true);
      const exitedRows = await adminRows(
        `wr_players?id=eq.${encodeURIComponent(exitedSession.player_id)}&select=status,exited_at,is_host&limit=1`
      );
      expect(exitedRows[0]?.status).toBe('exited');
      expect(exitedRows[0]?.exited_at).toBeTruthy();
      expect(exitedRows[0]?.is_host).toBe(false);

      const exitedGuess = await edgeRequest({ action: 'guess', session: exitedSession, guess: currentAnswer });
      expect(exitedGuess.status).toBe(403);
      expect(String(exitedGuess.body.error)).toContain('exited this match');

      const activeSessions = sessions.filter((_, index) => index !== 1);
      const activeAnswers = await Promise.all(activeSessions.map(session =>
        edgeRequest({ action: 'guess', session, guess: currentAnswer })
      ));
      expect(activeAnswers.every(result => result.status === 200 && result.body.correct === true),
        'all active players should still be able to submit after a player exits').toBe(true);

      // State evaluation closes the round once every remaining active player is solved.
      const afterExitState = await edgeRequest({ action: 'state', session: hostSession });
      expect(afterExitState.status).toBe(200);
      expect(afterExitState.body.players.find((player: any) => player.id === exitedSession.player_id)?.status).toBe('exited');
      expect(afterExitState.body.leaderboard.some((player: any) => player.id === exitedSession.player_id && player.status === 'exited')).toBe(true);
      const nextRound = await edgeRequest({ action: 'next', session: hostSession });
      expect(nextRound.status).toBe(200);
      expect(nextRound.body.started).toBe(true);
      const roundTwoState = await edgeRequest({ action: 'state', session: hostSession });
      expect(roundTwoState.body.round.round_number).toBe(2);
      expect(roundTwoState.body.players.filter((player: any) => player.status === 'active')).toHaveLength(11);
      expect(roundTwoState.body.players.find((player: any) => player.id === exitedSession.player_id)?.status).toBe('exited');
    } finally {
      await edgeRequest({ action: 'close', session: hostSession }).catch(() => undefined);
    }
  });

  test('concurrent room joins remain consistent under a 30-player burst', async () => {
    requiredEnv();
    const hostResult = await edgeRequest({ action: 'create', name: `BurstHost${Date.now().toString().slice(-8)}`, genre: 'Random', difficulty: 'Normal' });
    expect(hostResult.status).toBe(200);
    const hostSession = hostResult.body.session;
    const roomCode = String(hostSession.room_code);
    try {
      const startedAt = Date.now();
      const joins = await Promise.all(Array.from({ length: 29 }, (_, index) =>
        edgeRequest({ action: 'join', code: roomCode, name: `BurstGuest${String(index + 1).padStart(2, '0')}` })
      ));
      const elapsedMs = Date.now() - startedAt;
      expect(joins.every((result) => result.status === 200), 'all 29 concurrent guest joins should succeed').toBe(true);
      const players = await adminRows(`wr_players?room_id=eq.${encodeURIComponent(hostSession.room_id)}&select=id,display_name,is_host`);
      expect(players).toHaveLength(30);
      expect(new Set(players.map((player: any) => player.display_name)).size).toBe(30);
      expect(players.filter((player: any) => player.is_host)).toHaveLength(1);
      const state = await edgeRequest({ action: 'state', session: hostSession });
      expect(state.status).toBe(200);
      expect(state.body.players).toHaveLength(30);
      console.log(`30-player concurrent join burst completed in ${elapsedMs}ms`);
    } finally {
      await edgeRequest({ action: 'close', session: hostSession }).catch(() => undefined);
    }
  });

  test('Realtime broadcasts notify subscribed players when a guest joins', async ({ page }) => {
    requiredEnv();
    await page.goto('/');
    const hostResult = await edgeRequest({ action: 'create', name: `RealtimeHost${Date.now().toString().slice(-7)}`, genre: 'Random', difficulty: 'Normal' });
    expect(hostResult.status).toBe(200);
    const hostSession = hostResult.body.session;
    const channelReady = await page.evaluate(async ({ url, key, roomId }) => {
      const client = (window as any).supabase.createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
      const channel = client.channel('wordrush-room-' + roomId, { config: { broadcast: { self: false } } });
      const received = new Promise(resolve => channel.on('broadcast', { event: 'room_changed' }, payload => resolve(payload)));
      const status = await new Promise<string>(resolve => channel.subscribe(value => { if (value === 'SUBSCRIBED' || value === 'CHANNEL_ERROR' || value === 'TIMED_OUT') resolve(value); }));
      if (status !== 'SUBSCRIBED') throw new Error('Realtime channel did not subscribe: ' + status);
      (window as any).__wordrushRealtime = { client, channel, received };
      return status;
    }, { url: SUPABASE_URL!, key: ANON_KEY!, roomId: hostSession.room_id });
    expect(channelReady).toBe('SUBSCRIBED');
    try {
      const joined = await edgeRequest({ action: 'join', code: hostSession.room_code, name: 'RealtimeGuest' });
      expect(joined.status).toBe(200);
      const event = await page.evaluate(async () => {
        return await Promise.race([
          (window as any).__wordrushRealtime.received,
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timed out waiting for room_changed broadcast')), 8000))
        ]);
      });
      expect((event as any).payload.event).toBe('player_joined');
    } finally {
      await page.evaluate(async () => {
        const value = (window as any).__wordrushRealtime;
        if (value) await value.client.removeChannel(value.channel);
      });
      await edgeRequest({ action: 'close', session: hostSession }).catch(() => undefined);
    }
  });

  test('simultaneous correct submissions receive unique ordered scores and a consistent leaderboard', async () => {
    requiredEnv();
    const hostResult = await edgeRequest({ action: 'create', name: `RaceHost${Date.now().toString().slice(-8)}`, genre: 'Random', difficulty: 'Normal' });
    expect(hostResult.status).toBe(200);
    const hostSession = hostResult.body.session;
    const sessions: any[] = [hostSession];
    try {
      for (let i = 1; i <= 7; i++) {
        const joined = await edgeRequest({ action: 'join', code: hostSession.room_code, name: `RaceGuest${i}` });
        expect(joined.status).toBe(200);
        sessions.push(joined.body.session);
      }
      const started = await edgeRequest({ action: 'start', session: hostSession });
      expect(started.status).toBe(200);
      const roundRows = await adminRows(`wr_rounds?room_id=eq.${encodeURIComponent(hostSession.room_id)}&round_number=eq.1&select=id,answer&limit=1`);
      expect(roundRows).toHaveLength(1);
      const round = roundRows[0];

      const startedAt = Date.now();
      const submissions = await Promise.all(sessions.map(session =>
        edgeRequest({ action: 'guess', session, guess: round.answer })
      ));
      const elapsedMs = Date.now() - startedAt;
      expect(submissions.every(result => result.status === 200 && result.body.correct === true),
        'all eight simultaneous correct submissions should be accepted').toBe(true);

      const persisted = await adminRows(`wr_submissions?round_id=eq.${encodeURIComponent(round.id)}&is_correct=eq.true&select=player_id,submission_order,points_awarded&order=submission_order.asc`);
      expect(persisted).toHaveLength(8);
      expect(persisted.map((row: any) => Number(row.submission_order))).toEqual([1,2,3,4,5,6,7,8]);
      expect(persisted.map((row: any) => Number(row.points_awarded))).toEqual([100,95,90,85,80,75,70,70]);

      const players = await adminRows(`wr_players?room_id=eq.${encodeURIComponent(hostSession.room_id)}&select=id,score,correct_count`);
      expect(players).toHaveLength(8);
      for (const player of players) {
        expect(Number(player.correct_count)).toBe(1);
        const submission = persisted.find((row: any) => row.player_id === player.id);
        expect(Number(player.score)).toBe(Number(submission.points_awarded));
      }
      const state = await edgeRequest({ action: 'state', session: hostSession });
      expect(state.status).toBe(200);
      expect(state.body.leaderboard).toHaveLength(8);
      expect(state.body.leaderboard.reduce((sum: number, player: any) => sum + Number(player.score), 0)).toBe(665);
      console.log(`8-player simultaneous correct submissions completed in ${elapsedMs}ms`);
    } finally {
      await edgeRequest({ action: 'close', session: hostSession }).catch(() => undefined);
    }
  });

});

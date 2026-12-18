import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

const FAST_FAILURE_MS = 1_000;
// The crash has no public signal to wait on; the renderer runs out of memory in under 1 s in every run.
const CRASH_WAIT_MS = 3_000;

const pause = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const elapsedSince = (start: number): number => Date.now() - start;

test('a click after a renderer crash fails at once with ENGINE_FAILURE', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('button', 'Run out of memory').click();
  await pause(CRASH_WAIT_MS);

  const start = Date.now();
  // Observed: rejects with ACTION_FAILED "operation timed out" after about 10 s.
  await expect(screen.getByRole('button', 'Ping').click()).rejects.toMatchObject({ code: 'ENGINE_FAILURE' });
  expect(elapsedSince(start)).toBeLessThan(FAST_FAILURE_MS);
});

test('an evaluate after a renderer crash fails at once with ENGINE_FAILURE', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('button', 'Run out of memory').click();
  await pause(CRASH_WAIT_MS);

  const start = Date.now();
  // Observed: rejects with ACTION_FAILED "operation timed out in screen.evaluate" after about 10 s.
  await expect(screen.evaluate('1 + 1')).rejects.toMatchObject({ code: 'ENGINE_FAILURE' });
  expect(elapsedSince(start)).toBeLessThan(FAST_FAILURE_MS);
});

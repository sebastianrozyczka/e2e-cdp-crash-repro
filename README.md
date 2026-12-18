# e2e CDP crash repro

Reproduces how [e2e](https://github.com/e2e-inc/e2e)'s Chromium engine handles a page whose renderer crashed: every later step waits out its timeout and fails as `ACTION_FAILED`, instead of failing at once with `ENGINE_FAILURE`. No server or API key is needed, because the app is a local HTML file.

```bash
npm install
npm test
```

`index.html` has a button that allocates memory until the renderer runs out and crashes. Each test in `tests/crash.e2e.ts` clicks it, waits 3 s for the crash, then runs one step and expects that step to fail within 1 s with `ENGINE_FAILURE`.

| Step after the crash | Expected | Actual |
| --- | --- | --- |
| `click()` | `ENGINE_FAILURE` within 1 s | `ACTION_FAILED` "operation timed out" after 10 s |
| `screen.evaluate()` | `ENGINE_FAILURE` within 1 s | `ACTION_FAILED` "operation timed out in screen.evaluate" after 10 s |

Both tests fail, and the cause is the engine's own wait for a page context that never comes back:

```text
 FAIL  |web| tests/crash.e2e.ts > a click after a renderer crash fails at once with ENGINE_FAILURE
ASSERTION_FAILED: expected [TestError: operation timed out: getByRole("button", name: "Ping")] {"category":"test","code":"ACTION_FAILED","retryable":false,"cause":"[EngineError: frame F12BDE7EAAA70544792998A1E2565ED5's document timed out after 10000ms] {\"code\":\"OPERATION_TIMEOUT\",\"retryable\":false}"} to match object {"code":"ENGINE_FAILURE"}

 FAIL  |web| tests/crash.e2e.ts > an evaluate after a renderer crash fails at once with ENGINE_FAILURE
ASSERTION_FAILED: expected [TestError: operation timed out in screen.evaluate] {"category":"test","code":"ACTION_FAILED","retryable":false,"cause":"[EngineError: frame 85DA05F6089EF7838C004CBAE13CAFB1's document timed out after 10000ms] {\"code\":\"OPERATION_TIMEOUT\",\"retryable\":false}"} to match object {"code":"ENGINE_FAILURE"}

      Tests  2 failed | 0 passed (2)
   Duration  37.98s
```

e2e 0.26.1 used Playwright for Chromium. On the same crash, its `click()` failed in 11 ms with `ENGINE_FAILURE` "Target crashed". These tests do not run on 0.26.1, which has neither `rejects` nor `screen.evaluate`.

The page crashes itself because the engine refuses `screen.navigate('chrome://crash')` with `POLICY_DENIED`.

Checked with e2e 0.27.0-nightly-20261218142821 and @e2e-dev/web 0.18.0-nightly-20261218142821 from npm, on Node 26 and macOS. e2e `main` at [`58a3979`](https://github.com/e2e-inc/e2e/commit/58a39793baa170fd7c8004e52d1bc7808fd13369) fails the same way.

Issue: TBD.

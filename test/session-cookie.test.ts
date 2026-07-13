import assert from 'node:assert/strict';
import test from 'node:test';
import { shouldUseSecureSessionCookie } from '../lib/auth/cookies';

const env = process.env as Record<string, string | undefined>;
const originalNodeEnv = env.NODE_ENV;
const originalAllowInsecure = env.SKILLREVIEW_ALLOW_INSECURE_COOKIES;

function restoreEnvironment(): void {
  if (originalNodeEnv === undefined) delete env.NODE_ENV;
  else env.NODE_ENV = originalNodeEnv;
  if (originalAllowInsecure === undefined) delete env.SKILLREVIEW_ALLOW_INSECURE_COOKIES;
  else env.SKILLREVIEW_ALLOW_INSECURE_COOKIES = originalAllowInsecure;
}

test('production session cookies remain secure by default', () => {
  env.NODE_ENV = 'production';
  delete env.SKILLREVIEW_ALLOW_INSECURE_COOKIES;
  assert.equal(shouldUseSecureSessionCookie(), true);
  restoreEnvironment();
});

test('explicit HTTP-only opt-out disables the secure cookie flag', () => {
  env.NODE_ENV = 'production';
  env.SKILLREVIEW_ALLOW_INSECURE_COOKIES = 'true';
  assert.equal(shouldUseSecureSessionCookie(), false);
  restoreEnvironment();
});

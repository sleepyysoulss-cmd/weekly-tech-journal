import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

/**
 * Passcode gate for /editor.
 *
 * - The passcode lives only in the EDITOR_PASSCODE env var (server side).
 * - After a correct passcode we set an httpOnly cookie holding `<expiry>.<hmac>`.
 *   The expiry is part of the signed payload, so it is enforced on the server,
 *   not just by the browser's cookie lifetime. The passcode is never stored in the browser.
 * - Changing EDITOR_PASSCODE invalidates every session.
 * - If EDITOR_PASSCODE is not set the editor stays locked (fails closed).
 */

export const EDITOR_COOKIE = 'editor_session';
export const EDITOR_SESSION_SECONDS = 60 * 60 * 8; // 8 hours

const TOKEN_CONTEXT = 'weekly-tech-journal:editor-session:v2';

export function passcodeConfigured(): boolean {
  return Boolean(process.env.EDITOR_PASSCODE);
}

function sign(passcode: string, expiresAt: string): string {
  return createHmac('sha256', passcode).update(`${TOKEN_CONTEXT}:${expiresAt}`).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Constant-time passcode comparison (hashes first so lengths always match). */
export function passcodeMatches(given: string): boolean {
  const expected = process.env.EDITOR_PASSCODE;
  if (!expected) return false;
  const a = createHmac('sha256', 'compare').update(given).digest();
  const b = createHmac('sha256', 'compare').update(expected).digest();
  return timingSafeEqual(a, b);
}

export function createSessionToken(now = Date.now()): string {
  const passcode = process.env.EDITOR_PASSCODE;
  if (!passcode) throw new Error('EDITOR_PASSCODE is not set');
  const expiresAt = String(now + EDITOR_SESSION_SECONDS * 1000);
  return `${expiresAt}.${sign(passcode, expiresAt)}`;
}

export function verifySessionToken(token: string, now = Date.now()): boolean {
  const passcode = process.env.EDITOR_PASSCODE;
  if (!passcode) return false;
  const [expiresAt, signature, ...rest] = token.split('.');
  if (!expiresAt || !signature || rest.length > 0) return false;
  if (!/^\d+$/.test(expiresAt) || Number(expiresAt) <= now) return false;
  return safeEqual(signature, sign(passcode, expiresAt));
}

/** True when the request carries a valid, unexpired editor session cookie. */
export async function isEditorAuthed(): Promise<boolean> {
  const token = (await cookies()).get(EDITOR_COOKIE)?.value ?? '';
  return verifySessionToken(token);
}

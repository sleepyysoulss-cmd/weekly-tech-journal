'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  EDITOR_COOKIE,
  EDITOR_SESSION_SECONDS,
  createSessionToken,
  passcodeConfigured,
  passcodeMatches,
  isEditorAuthed,
} from '@/lib/editor-auth';
import { insertEntry } from '@/lib/entries';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { createEntrySchema } from '@/lib/validation';

export type LoginState = { error?: string } | undefined;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!passcodeConfigured()) {
    return { error: 'The editor is locked: EDITOR_PASSCODE is not set on the server.' };
  }

  // 8 attempts per 10 minutes per IP (best effort, see lib/rate-limit.ts).
  const ip = clientIp(await headers());
  const attempt = rateLimit(`editor-login:${ip}`, 8, 10 * 60_000);
  if (!attempt.ok) {
    return { error: `Too many attempts. Try again in ${Math.ceil(attempt.retryAfter / 60)} min.` };
  }

  const given = String(formData.get('passcode') ?? '');
  if (!passcodeMatches(given)) {
    // Small delay to slow down guessing.
    await new Promise((resolve) => setTimeout(resolve, 700));
    return { error: 'Incorrect passcode.' };
  }

  (await cookies()).set(EDITOR_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: EDITOR_SESSION_SECONDS,
  });
  redirect('/editor');
}

export async function logout(): Promise<void> {
  (await cookies()).delete(EDITOR_COOKIE);
  redirect('/editor');
}

/**
 * Saves a story. Runs on the server: checks the editor session, validates the
 * payload with the same schema the public API uses, then writes through the
 * shared entries service (no HTTP hop, no API token needed).
 */
export async function createEntry(
  input: unknown,
): Promise<{ ok: boolean; message: string; id?: string }> {
  if (!(await isEditorAuthed())) {
    return { ok: false, message: 'Your editor session has expired. Please sign in again.' };
  }

  const parsed = createEntrySchema.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const where = first?.path.join('.') || 'input';
    return { ok: false, message: `Please check "${where}": ${first?.message ?? 'invalid value'}.` };
  }

  try {
    const row = await insertEntry(parsed.data);
    return { ok: true, message: 'Article saved.', id: row.id };
  } catch (error) {
    console.error(error);
    return { ok: false, message: 'The article could not be saved. Please try again.' };
  }
}

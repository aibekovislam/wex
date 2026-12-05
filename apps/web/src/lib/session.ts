import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const sessionCookie = 'istasker_session';

async function getWithSession(path: string) {
  const session = (await cookies()).get(sessionCookie);
  if (!session) return null;

  const apiUrl = new URL(path, process.env.API_URL ?? 'http://127.0.0.1:3001');
  return fetch(apiUrl, {
    headers: {
      cookie: `${sessionCookie}=${encodeURIComponent(session.value)}`,
    },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
}

export async function hasSession() {
  try {
    const response = await getWithSession('/api/auth/me');
    return response?.ok ?? false;
  } catch {
    return false;
  }
}

export async function requireUser() {
  const response = await getWithSession('/api/auth/me');
  if (!response || response.status === 401) redirect('/login');
  if (!response.ok)
    throw new Error(`Session API responded with ${response.status}`);
  return z.object({ email: z.email() }).parse(await response.json());
}

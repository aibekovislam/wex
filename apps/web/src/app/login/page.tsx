import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Brand } from '@/components/brand';
import { hasSession } from '@/lib/session';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Вход' };

export default async function LoginPage() {
  if (await hasSession()) redirect('/');
  return (
    <main className="login-page">
      <section className="login-panel" aria-labelledby="login-title">
        <Brand compact className="login-brand" />
        <h1 id="login-title">Вход</h1>
        <LoginForm />
      </section>
    </main>
  );
}

'use client';

import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const credentials = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, 'Адрес слишком длинный.')
    .pipe(z.email('Введите корректный email.')),
  password: z
    .string()
    .min(1, 'Введите пароль.')
    .max(128, 'Пароль слишком длинный.'),
});

async function login(values: z.infer<typeof credentials>) {
  let response: Response;
  try {
    response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
  } catch {
    throw new Error('Сервер недоступен. Попробуйте ещё раз.');
  }

  if (response.status === 401) throw new Error('Неверная почта или пароль.');
  if (response.status === 429)
    throw new Error('Слишком много попыток. Подождите минуту.');
  if (response.status === 400) throw new Error('Проверьте email и пароль.');
  if (!response.ok) throw new Error('Не удалось войти. Попробуйте ещё раз.');
}

export function LoginForm() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string[];
    password?: string[];
  }>({});
  const signIn = useMutation({
    mutationFn: login,
    onSuccess: () => window.location.replace('/'),
  });
  const busy = signIn.isPending || signIn.isSuccess;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const parsed = credentials.safeParse({
      email: form.get('email'),
      password: form.get('password'),
    });
    if (!parsed.success) {
      signIn.reset();
      setErrors(z.flattenError(parsed.error).fieldErrors);
      const firstInvalid = parsed.error.issues[0]?.path[0];
      if (typeof firstInvalid === 'string') {
        const input = event.currentTarget.elements.namedItem(firstInvalid);
        if (input instanceof HTMLInputElement) input.focus();
      }
      return;
    }

    setErrors({});
    signIn.mutate(parsed.data);
  }

  return (
    <form className="login-form" onSubmit={submit} noValidate aria-busy={busy}>
      <div className="form-field">
        <label htmlFor="email">Электронная почта</label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          placeholder="name@example.com"
          required
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && (
          <span className="field-error" id="email-error">
            {errors.email[0]}
          </span>
        )}
      </div>
      <div className="form-field">
        <label htmlFor="password">Пароль</label>
        <div className="password-field">
          <Input
            id="password"
            name="password"
            type={passwordVisible ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Введите пароль"
            className="pr-12"
            required
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
          <Button
            type="button"
            className="password-toggle"
            size="icon"
            variant="ghost"
            aria-label={passwordVisible ? 'Скрыть пароль' : 'Показать пароль'}
            onClick={() => setPasswordVisible((visible) => !visible)}
          >
            {passwordVisible ? <EyeOff size={19} /> : <Eye size={19} />}
          </Button>
        </div>
        {errors.password && (
          <span className="field-error" id="password-error">
            {errors.password[0]}
          </span>
        )}
      </div>
      {signIn.error && (
        <p className="form-error" role="alert">
          {signIn.error.message}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy && (
          <LoaderCircle
            size={18}
            className="animate-spin motion-reduce:animate-none"
          />
        )}
        {busy ? 'Входим…' : 'Войти'}
      </Button>
    </form>
  );
}

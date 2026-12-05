import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { parse } from 'dotenv';

const local = existsSync('.env') ? parse(readFileSync('.env')) : {};
const ownerEmail = process.env.SEED_OWNER_EMAIL ?? local.SEED_OWNER_EMAIL;
const ownerPassword =
  process.env.SEED_OWNER_PASSWORD ?? local.SEED_OWNER_PASSWORD;

test('доступ владельца сохраняется после перезагрузки и отзывается при выходе', async ({
  page,
  request,
}) => {
  if (!ownerEmail || !ownerPassword)
    throw new Error(
      'Set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD and run pnpm db:seed',
    );

  await page.goto('/');
  await expect(page).toHaveURL('/login');
  await expect(page.getByRole('button', { name: 'Войти в демо' })).toHaveCount(
    0,
  );
  await expect(page.getByRole('img', { name: 'wex' })).toHaveAttribute(
    'src',
    '/brand/wex-mark.svg',
  );
  expect((await request.get('/api/workspace')).status()).toBe(401);

  const email = page.getByLabel('Электронная почта');
  const password = page.getByLabel('Пароль', { exact: true });
  const signIn = page.getByRole('button', { name: 'Войти', exact: true });
  await signIn.click();
  await expect(page.getByText('Введите корректный email.')).toBeVisible();
  await email.fill(ownerEmail.toUpperCase());
  await password.fill(`${ownerPassword}!`);
  await signIn.click();
  await expect(
    page.getByText('Неверная почта или пароль.', { exact: true }),
  ).toBeVisible();

  await password.fill(ownerPassword);
  await page.getByRole('button', { name: 'Показать пароль' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Скрыть пароль' }).click();
  await expect(password).toHaveAttribute('type', 'password');
  await signIn.click();
  await expect(page.getByRole('heading', { name: 'Главная' })).toBeVisible();

  const session = (await page.context().cookies()).find(
    ({ name }) => name === 'istasker_session',
  );
  expect(session).toMatchObject({ httpOnly: true, sameSite: 'Lax' });
  expect(await page.evaluate(() => document.cookie)).not.toContain(
    'istasker_session',
  );

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Главная' })).toBeVisible();
  expect((await page.request.get('/api/auth/me')).status()).toBe(200);

  await expect(page.getByRole('main')).toBeEmpty();
  const sidebar = page.getByRole('complementary', { name: 'Боковая панель' });
  await sidebar.getByRole('searchbox').fill('кален');
  await sidebar.getByRole('searchbox').press('Enter');
  await expect(page.getByRole('heading', { name: 'Календарь' })).toBeVisible();
  await expect(
    sidebar.getByRole('link', { name: 'Календарь' }),
  ).toHaveAttribute('aria-current', 'page');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Календарь' })).toBeVisible();
  await sidebar.getByRole('link', { name: 'Главная' }).click();
  await page.getByRole('button', { name: 'Свернуть панель' }).click();
  await page.getByRole('button', { name: 'Развернуть панель' }).click();
  await page.getByRole('button', { name: 'Аккаунт' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(
    page.getByRole('dialog').getByText(ownerEmail, { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page).toHaveURL('/login');
  expect((await page.request.get('/api/auth/me')).status()).toBe(401);
  expect(
    (
      await request.get('/api/auth/me', {
        headers: { Cookie: `istasker_session=${session?.value}` },
      })
    ).status(),
  ).toBe(401);
});

test('светлый вход и нижняя навигация при тёмной теме телефона', async ({
  page,
}) => {
  if (!ownerEmail || !ownerPassword)
    throw new Error('Run the owner seed first');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Вход' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(page.locator('link[rel=icon]')).toHaveAttribute(
    'href',
    '/brand/wex-icon.svg',
  );
  await page.getByLabel('Электронная почта').fill(ownerEmail);
  await page.getByLabel('Пароль', { exact: true }).fill(ownerPassword);
  await page.getByRole('button', { name: 'Войти', exact: true }).click();
  const nav = page.getByRole('navigation', { name: 'Мобильная навигация' });
  await expect(nav).toBeInViewport();
  await expect(page.getByRole('main')).toBeEmpty();
  await expect(page.getByRole('complementary')).toBeHidden();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await nav.getByRole('button', { name: 'Меню' }).click();
  await page
    .getByRole('dialog', { name: 'Меню' })
    .getByRole('link', { name: 'Заметки' })
    .click();
  await expect(page.getByRole('heading', { name: 'Заметки' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await nav.getByRole('button', { name: 'Аккаунт' }).click();
  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page).toHaveURL('/login');
});

import { PrismaPg } from '@prisma/adapter-pg';
import { isEmail } from 'class-validator';
import { OWNER_ID } from '../src/auth/auth.constants';
import { hashPassword } from '../src/auth/password';
import {
  databaseDate,
  localDate,
  mondayOf,
  startOfLocalDay,
} from '../src/calendar/local-date';
import { loadRootEnvironment } from '../src/config/root-env';
import { Prisma, PrismaClient } from '../src/generated/prisma/client';

async function createDemo(
  db: Prisma.TransactionClient,
  userId: number,
  timeZone: string,
  now: Date,
) {
  const day = localDate(now, timeZone);
  const today = databaseDate(day);
  const yesterday = databaseDate(day.subtract({ days: 1 }));
  const running = 'demo-running';
  const portfolio = 'demo-portfolio';
  const english = 'demo-english';
  const route = 'demo-route';
  const firstCase = 'demo-first-case';
  const kilometres = 'demo-kilometres';
  const reading = 'demo-reading';

  await db.goal.createMany({
    data: [
      {
        id: portfolio,
        userId,
        title: 'Собрать портфолио',
        description: 'Оформить три проекта для публичного портфолио.',
        why: 'Показать, как я решаю задачи, и увереннее говорить о своей работе.',
        area: 'career',
        deadline: databaseDate(day.add({ months: 2 })),
        color: '#7256C4',
      },
      {
        id: running,
        userId,
        title: 'Пробежать 300 км',
        description: 'Выстроить регулярный бег в комфортном темпе.',
        why: 'Чувствовать больше энергии и подготовиться к весеннему забегу.',
        area: 'health',
        deadline: databaseDate(day.add({ months: 4 })),
        color: '#31816A',
      },
      {
        id: english,
        userId,
        title: 'Английский на уровне B2',
        description: 'Регулярно слушать и читать материалы на английском.',
        why: 'Уверенно общаться с коллегами и понимать профессиональные материалы.',
        area: 'study',
        deadline: databaseDate(day.add({ months: 6 })),
        color: '#AC662A',
      },
    ],
  });
  await db.milestone.createMany({
    data: [
      {
        id: firstCase,
        goalId: portfolio,
        title: 'Оформить первый кейс',
        dueDate: databaseDate(day.add({ days: 10 })),
      },
      {
        id: route,
        goalId: running,
        title: 'Выбрать маршрут',
        done: true,
        doneAt: now,
      },
    ],
  });
  await db.keyResult.createMany({
    data: [
      {
        id: kilometres,
        goalId: running,
        title: 'Дистанция',
        currentValue: 120,
        targetValue: 300,
        unit: 'км',
      },
      {
        goalId: portfolio,
        title: 'Готовые кейсы',
        currentValue: 1,
        targetValue: 3,
        unit: 'кейса',
      },
      {
        goalId: english,
        title: 'Разобранные материалы',
        currentValue: 4,
        targetValue: 20,
        unit: 'материалов',
      },
    ],
  });
  await db.keyResultSnapshot.createMany({
    data: [
      {
        keyResultId: kilometres,
        value: 100,
        recordedAt: startOfLocalDay(day.subtract({ days: 7 }), timeZone),
      },
      { keyResultId: kilometres, value: 120, recordedAt: now },
    ],
  });
  await db.task.createMany({
    data: [
      {
        id: 'demo-task-case',
        userId,
        title: 'Собрать структуру первого кейса',
        goalId: portfolio,
        milestoneId: firstCase,
        date: today,
        priority: 1,
        estimateMin: 45,
        isTop3: true,
      },
      {
        id: 'demo-task-run',
        userId,
        title: 'Пробежать 5 км в лёгком темпе',
        goalId: running,
        date: today,
        priority: 1,
        estimateMin: 30,
        isTop3: true,
      },
      {
        id: 'demo-task-listen',
        userId,
        title: 'Послушать выпуск на английском',
        goalId: english,
        date: today,
        estimateMin: 25,
        isTop3: true,
        done: true,
        doneAt: now,
      },
      {
        id: 'demo-task-training',
        userId,
        title: 'Записать итоги тренировки',
        goalId: running,
        date: today,
        estimateMin: 10,
      },
      {
        id: 'demo-task-notes',
        userId,
        title: 'Разобрать заметки недели',
        date: today,
        estimateMin: 15,
        done: true,
        doneAt: now,
      },
      {
        userId,
        title: 'Подобрать маршрут для длинного бега',
        goalId: running,
        date: yesterday,
      },
      { userId, title: 'Составить список книг на месяц' },
    ],
  });
  await db.habit.createMany({
    data: [
      {
        id: reading,
        userId,
        goalId: english,
        title: 'Читать на английском 15 минут',
        type: 'quantitative',
        targetValue: 15,
        unit: 'мин',
        reminderTime: '19:00',
      },
      {
        userId,
        goalId: running,
        title: 'Короткая разминка',
        frequency: 'specific_days',
        daysOfWeek: [1, 3, 5],
      },
      {
        userId,
        title: 'Выйти на прогулку',
        frequency: 'times_per_week',
        timesPerWeek: 3,
        reminderTime: '13:00',
      },
    ],
  });
  await db.habitLog.createMany({
    data: [
      { habitId: reading, date: yesterday, value: 18 },
      { habitId: reading, date: today, value: 15 },
    ],
  });

  const yesterdayStart = startOfLocalDay(
    day.subtract({ days: 1 }),
    timeZone,
  ).getTime();
  await db.dailyEntry.createMany({
    skipDuplicates: true,
    data: [
      {
        userId,
        date: yesterday,
        intention: 'Выделить время на то, что давно откладываю.',
        energy: 4,
        morningCompletedAt: new Date(yesterdayStart + 8 * 3_600_000),
        rating: 8,
        wins: 'Набросал план первого кейса.',
        obstacles: 'Часто отвлекался на сообщения.',
        gratitude: 'За прогулку в середине дня.',
        lesson: 'Сначала закрыть один небольшой блок работы.',
        eveningCompletedAt: new Date(yesterdayStart + 20 * 3_600_000),
      },
    ],
  });
  await db.focusSession.create({
    data: {
      userId,
      taskId: 'demo-task-listen',
      startedAt: new Date(
        Math.max(
          startOfLocalDay(day, timeZone).getTime(),
          now.getTime() - 25 * 60_000,
        ),
      ),
      durationMin: 25,
      completed: true,
    },
  });
  await db.weeklyReview.createMany({
    skipDuplicates: true,
    data: [
      {
        userId,
        weekStart: databaseDate(mondayOf(day).subtract({ weeks: 1 })),
        wins: 'Две тренировки и несколько часов на портфолио.',
        problems: 'Недооценил время на разбор материалов.',
        lessons: 'Оставлять запас между задачами.',
        nextWeekFocus: 'Оформить первый кейс.',
        rating: 7,
      },
    ],
  });
}

async function seed() {
  loadRootEnvironment();
  const email = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_OWNER_PASSWORD;
  const connectionString = process.env.DATABASE_URL;
  const withDemo = process.env.SEED_DEMO_DATA === 'true';
  if (!connectionString)
    throw new Error('Set DATABASE_URL before running the seed');
  if (!email || email.length > 254 || !isEmail(email))
    throw new Error('Set a valid SEED_OWNER_EMAIL');
  if (password && (password.length < 10 || password.length > 128)) {
    throw new Error(
      'SEED_OWNER_PASSWORD must be between 10 and 128 characters',
    );
  }

  const passwordHash = password ? await hashPassword(password) : undefined;
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  try {
    const demoCreated = await prisma.$transaction(async (db) => {
      if (passwordHash) {
        await db.user.createMany({
          skipDuplicates: true,
          data: [{ id: OWNER_ID, email, passwordHash }],
        });
      }
      const user = await db.user.findUnique({ where: { id: OWNER_ID } });
      if (!user) throw new Error('Set SEED_OWNER_PASSWORD for the first seed');
      if (user.email !== email)
        throw new Error('This database already has a different owner');
      if (!withDemo) return false;

      const now = new Date();
      const { count } = await db.user.updateMany({
        where: { id: user.id, demoSeededAt: null },
        data: { demoSeededAt: now },
      });
      if (count === 0) return false;
      await createDemo(db, user.id, user.timeZone, now);
      return true;
    });
    console.log(
      demoCreated ? 'Owner and demo data are ready.' : 'Owner is ready.',
    );
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Seed failed');
  process.exitCode = 1;
});

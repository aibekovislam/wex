-- CreateEnum
CREATE TYPE "LifeArea" AS ENUM ('health', 'study', 'career', 'finance', 'relationships', 'personal');

-- CreateEnum
CREATE TYPE "GoalStatus" AS ENUM ('active', 'paused', 'done', 'dropped');

-- CreateEnum
CREATE TYPE "HabitFrequency" AS ENUM ('daily', 'specific_days', 'times_per_week');

-- CreateEnum
CREATE TYPE "HabitType" AS ENUM ('boolean', 'quantitative');

-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "timeZone" TEXT NOT NULL DEFAULT 'Asia/Bishkek',
    "morningReminder" VARCHAR(5) NOT NULL DEFAULT '08:00',
    "eveningReminder" VARCHAR(5) NOT NULL DEFAULT '20:00',
    "pomodoroFocusMin" INTEGER NOT NULL DEFAULT 25,
    "pomodoroBreakMin" INTEGER NOT NULL DEFAULT 5,
    "demoSeededAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuthSession" (
    "id" UUID NOT NULL,
    "userId" INTEGER NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuthSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Goal" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "why" TEXT NOT NULL DEFAULT '',
    "area" "LifeArea" NOT NULL,
    "deadline" DATE,
    "status" "GoalStatus" NOT NULL DEFAULT 'active',
    "color" VARCHAR(7) NOT NULL DEFAULT '#6552BA',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Goal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Milestone" (
    "id" TEXT NOT NULL,
    "goalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "dueDate" DATE,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "doneAt" TIMESTAMPTZ(3),

    CONSTRAINT "Milestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KeyResult" (
    "id" TEXT NOT NULL,
    "goalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "currentValue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "targetValue" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "KeyResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KeyResultSnapshot" (
    "id" TEXT NOT NULL,
    "keyResultId" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "recordedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KeyResultSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Task" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "goalId" TEXT,
    "milestoneId" TEXT,
    "date" DATE,
    "priority" INTEGER NOT NULL DEFAULT 2,
    "estimateMin" INTEGER,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "doneAt" TIMESTAMPTZ(3),
    "isTop3" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Habit" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "goalId" TEXT,
    "title" TEXT NOT NULL,
    "frequency" "HabitFrequency" NOT NULL DEFAULT 'daily',
    "daysOfWeek" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "timesPerWeek" INTEGER,
    "type" "HabitType" NOT NULL DEFAULT 'boolean',
    "targetValue" DOUBLE PRECISION,
    "unit" TEXT,
    "reminderTime" VARCHAR(5),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Habit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HabitLog" (
    "id" TEXT NOT NULL,
    "habitId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "HabitLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyEntry" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "date" DATE NOT NULL,
    "intention" TEXT,
    "energy" INTEGER,
    "morningCompletedAt" TIMESTAMPTZ(3),
    "rating" INTEGER,
    "wins" TEXT,
    "obstacles" TEXT,
    "gratitude" TEXT,
    "lesson" TEXT,
    "eveningCompletedAt" TIMESTAMPTZ(3),
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "DailyEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FocusSession" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "taskId" TEXT,
    "startedAt" TIMESTAMPTZ(3) NOT NULL,
    "durationMin" INTEGER NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "FocusSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WeeklyReview" (
    "id" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "weekStart" DATE NOT NULL,
    "wins" TEXT NOT NULL,
    "problems" TEXT NOT NULL,
    "lessons" TEXT NOT NULL,
    "nextWeekFocus" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "WeeklyReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "AuthSession_userId_expiresAt_idx" ON "AuthSession"("userId", "expiresAt");

-- CreateIndex
CREATE INDEX "Goal_userId_status_area_idx" ON "Goal"("userId", "status", "area");

-- CreateIndex
CREATE INDEX "Milestone_goalId_dueDate_idx" ON "Milestone"("goalId", "dueDate");

-- CreateIndex
CREATE INDEX "KeyResult_goalId_idx" ON "KeyResult"("goalId");

-- CreateIndex
CREATE INDEX "KeyResultSnapshot_keyResultId_recordedAt_idx" ON "KeyResultSnapshot"("keyResultId", "recordedAt");

-- CreateIndex
CREATE INDEX "Task_userId_date_done_idx" ON "Task"("userId", "date", "done");

-- CreateIndex
CREATE INDEX "Task_goalId_idx" ON "Task"("goalId");

-- CreateIndex
CREATE INDEX "Task_milestoneId_idx" ON "Task"("milestoneId");

-- CreateIndex
CREATE INDEX "Habit_userId_idx" ON "Habit"("userId");

-- CreateIndex
CREATE INDEX "Habit_goalId_idx" ON "Habit"("goalId");

-- CreateIndex
CREATE UNIQUE INDEX "HabitLog_habitId_date_key" ON "HabitLog"("habitId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "DailyEntry_userId_date_key" ON "DailyEntry"("userId", "date");

-- CreateIndex
CREATE INDEX "FocusSession_userId_startedAt_idx" ON "FocusSession"("userId", "startedAt");

-- CreateIndex
CREATE INDEX "FocusSession_taskId_idx" ON "FocusSession"("taskId");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyReview_userId_weekStart_key" ON "WeeklyReview"("userId", "weekStart");

-- AddForeignKey
ALTER TABLE "AuthSession" ADD CONSTRAINT "AuthSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Goal" ADD CONSTRAINT "Goal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Milestone" ADD CONSTRAINT "Milestone_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KeyResult" ADD CONSTRAINT "KeyResult_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KeyResultSnapshot" ADD CONSTRAINT "KeyResultSnapshot_keyResultId_fkey" FOREIGN KEY ("keyResultId") REFERENCES "KeyResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Task" ADD CONSTRAINT "Task_milestoneId_fkey" FOREIGN KEY ("milestoneId") REFERENCES "Milestone"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Habit" ADD CONSTRAINT "Habit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Habit" ADD CONSTRAINT "Habit_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HabitLog" ADD CONSTRAINT "HabitLog_habitId_fkey" FOREIGN KEY ("habitId") REFERENCES "Habit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyEntry" ADD CONSTRAINT "DailyEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FocusSession" ADD CONSTRAINT "FocusSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FocusSession" ADD CONSTRAINT "FocusSession_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WeeklyReview" ADD CONSTRAINT "WeeklyReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Domain constraints enforced by PostgreSQL.
ALTER TABLE "User"
    ADD CONSTRAINT "User_single_owner_check" CHECK ("id" = 1),
    ADD CONSTRAINT "User_pomodoro_check" CHECK ("pomodoroFocusMin" > 0 AND "pomodoroBreakMin" > 0);

ALTER TABLE "Task"
    ADD CONSTRAINT "Task_priority_check" CHECK ("priority" BETWEEN 1 AND 3),
    ADD CONSTRAINT "Task_estimate_check" CHECK ("estimateMin" > 0),
    ADD CONSTRAINT "Task_doneAt_check" CHECK ("done" = ("doneAt" IS NOT NULL)),
    ADD CONSTRAINT "Task_top3_date_check" CHECK (NOT "isTop3" OR "date" IS NOT NULL);

ALTER TABLE "Milestone"
    ADD CONSTRAINT "Milestone_doneAt_check" CHECK ("done" = ("doneAt" IS NOT NULL));

ALTER TABLE "Habit"
    ADD CONSTRAINT "Habit_schedule_check" CHECK (
        ("frequency" = 'daily' AND cardinality("daysOfWeek") = 0 AND "timesPerWeek" IS NULL)
        OR ("frequency" = 'specific_days' AND "timesPerWeek" IS NULL
            AND cardinality("daysOfWeek") BETWEEN 1 AND 7
            AND "daysOfWeek" <@ ARRAY[1, 2, 3, 4, 5, 6, 7]
            AND array_position("daysOfWeek", NULL) IS NULL)
        OR ("frequency" = 'times_per_week' AND cardinality("daysOfWeek") = 0
            AND "timesPerWeek" IS NOT NULL AND "timesPerWeek" BETWEEN 1 AND 7)
    ),
    ADD CONSTRAINT "Habit_target_check" CHECK (
        ("type" = 'boolean' AND "targetValue" IS NULL)
        OR ("type" = 'quantitative' AND "targetValue" IS NOT NULL AND "targetValue" > 0)
    ),
    ADD CONSTRAINT "Habit_reminder_time_check" CHECK ("reminderTime" ~ '^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$');

ALTER TABLE "HabitLog"
    ADD CONSTRAINT "HabitLog_value_check" CHECK ("value" >= 0);

ALTER TABLE "DailyEntry"
    ADD CONSTRAINT "DailyEntry_energy_check" CHECK ("energy" BETWEEN 1 AND 5),
    ADD CONSTRAINT "DailyEntry_rating_check" CHECK ("rating" BETWEEN 1 AND 10);

ALTER TABLE "FocusSession"
    ADD CONSTRAINT "FocusSession_duration_check" CHECK ("durationMin" > 0);

ALTER TABLE "WeeklyReview"
    ADD CONSTRAINT "WeeklyReview_monday_check" CHECK (EXTRACT(ISODOW FROM "weekStart") = 1),
    ADD CONSTRAINT "WeeklyReview_rating_check" CHECK ("rating" BETWEEN 1 AND 10);

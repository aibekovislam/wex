import { Injectable } from '@nestjs/common';
import type { SessionUserDto } from '../auth/login.dto';
import {
  databaseDate,
  localDate,
  mondayOf,
  startOfLocalDay,
} from '../calendar/local-date';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class WorkspaceService {
  constructor(private readonly prisma: PrismaService) {}

  async today(user: SessionUserDto) {
    const day = localDate(new Date(), user.timeZone);
    const userId = user.id;
    const [tasks, goals, focus] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where: { userId, date: databaseDate(day) },
        select: {
          id: true,
          title: true,
          done: true,
          isTop3: true,
          estimateMin: true,
          goal: { select: { title: true, area: true } },
        },
        orderBy: [
          { isTop3: 'desc' },
          { done: 'asc' },
          { priority: 'asc' },
          { createdAt: 'asc' },
          { id: 'asc' },
        ],
      }),
      this.prisma.goal.findMany({
        where: { userId, status: 'active' },
        select: { id: true, title: true, area: true },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      }),
      this.prisma.focusSession.aggregate({
        where: {
          userId,
          completed: true,
          startedAt: {
            gte: startOfLocalDay(day, user.timeZone),
            lt: startOfLocalDay(day.add({ days: 1 }), user.timeZone),
          },
        },
        _sum: { durationMin: true },
      }),
    ]);

    return {
      user,
      date: day.toString(),
      weekStart: mondayOf(day).toString(),
      tasks,
      goals,
      focusMinutes: focus._sum.durationMin ?? 0,
    };
  }
}

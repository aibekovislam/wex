import { Temporal } from '@js-temporal/polyfill';

export function localDate(instant: Date, timeZone: string) {
  return Temporal.Instant.fromEpochMilliseconds(instant.getTime())
    .toZonedDateTimeISO(timeZone)
    .toPlainDate();
}

// Prisma uses a UTC Date as the transport representation of PostgreSQL DATE.
export function databaseDate(day: Temporal.PlainDate) {
  return new Date(`${day.toString()}T00:00:00.000Z`);
}

export function startOfLocalDay(day: Temporal.PlainDate, timeZone: string) {
  return new Date(day.toZonedDateTime(timeZone).epochMilliseconds);
}

export function mondayOf(day: Temporal.PlainDate) {
  return day.subtract({ days: day.dayOfWeek - 1 });
}

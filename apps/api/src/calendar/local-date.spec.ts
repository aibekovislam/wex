import { describe, expect, it } from '@jest/globals';
import {
  databaseDate,
  localDate,
  mondayOf,
  startOfLocalDay,
} from './local-date';

describe('local calendar', () => {
  const bishkek = 'Asia/Bishkek';

  it('changes dates at midnight in Bishkek', () => {
    const before = localDate(new Date('2026-12-05T17:59:59.999Z'), bishkek);
    const after = localDate(new Date('2026-12-05T18:00:00.000Z'), bishkek);

    expect(before.toString()).toBe('2026-12-05');
    expect(databaseDate(after).toISOString()).toBe('2026-12-06T00:00:00.000Z');
    expect(startOfLocalDay(after, bishkek).toISOString()).toBe(
      '2026-12-05T18:00:00.000Z',
    );
  });

  it('starts the local week on Monday even across a year boundary', () => {
    const friday = localDate(new Date('2027-01-01T03:00:00Z'), bishkek);
    expect(mondayOf(friday).toString()).toBe('2026-12-28');
  });

  it('uses the local offsets when a DST day lasts 23 hours', () => {
    const zone = 'Europe/Berlin';
    const day = localDate(new Date('2026-03-29T12:00:00Z'), zone);
    const start = startOfLocalDay(day, zone);
    const next = startOfLocalDay(day.add({ days: 1 }), zone);

    expect((next.getTime() - start.getTime()) / 3_600_000).toBe(23);
  });
});

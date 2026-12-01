/* El motor no depende del huso horario: se fija TZ antes de usar fechas y se compara con el resultado de referencia. */
import { describe, expect, it } from 'vitest';

const ZONES = ['Etc/GMT+12', 'UTC', 'Asia/Kolkata', 'Pacific/Kiritimati'];

describe('independencia del huso horario', () => {
  it('mismo resultado en UTC−12, UTC, UTC+5:30 y UTC+14', async () => {
    const results: string[] = [];
    for (const tz of ZONES) {
      process.env.TZ = tz;
      const { calculate } = await import('./calculate');
      const { diffYMD, daysInclusive, today } = await import('./dates');
      expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(diffYMD('2019-03-01', '2026-11-08')).toEqual({ years: 7, months: 8, days: 8 });
      expect(daysInclusive('2024-02-28', '2024-03-01')).toBe(3);
      const r = calculate({ country: 'ES', type: 'improcedente', start: '2019-03-01', end: '2026-11-08', salary: '2000', salaryUnit: 'month', advanced: {} });
      results.push(JSON.stringify({ g: r.gross, s: r.seniority, c: r.concepts.map((c) => c.amount) }));
    }
    expect(new Set(results).size).toBe(1);
  });
});

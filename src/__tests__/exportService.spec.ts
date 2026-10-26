import { promises as fs } from 'node:fs';
import { dirname } from 'node:path';

import { describe, expect, it } from 'vitest';

import { exportService } from '../services/exportService';
import type { FoodLog } from '../types';

async function ensureDir(path: string) {
  await fs.mkdir(path, { recursive: true });
}

describe('exportService PDF generation', () => {
  it('generates a PDF blob and writes it to test artifacts', async () => {
    const sampleLog: FoodLog = {
      date: '2025-01-15',
      breakfast: {
        time: '8:00 AM',
        meatDairy: 'Eggs',
        vegetablesFruits: 'Banana',
        breadsCerealsGrains: 'Toast',
        fats: 'Butter',
        candySweets: '',
        waterIntake: '8 oz',
        otherDrinks: 'Coffee',
      },
      lunch: {
        time: '13:15',
        meatDairy: 'Chicken',
        vegetablesFruits: 'Salad',
        breadsCerealsGrains: 'Rice',
        fats: '',
        candySweets: '',
        waterIntake: '16 oz',
        otherDrinks: '',
      },
      dinner: {
        time: '8:00 PM',
        meatDairy: 'Salmon',
        vegetablesFruits: 'Broccoli',
        breadsCerealsGrains: 'Quinoa',
        fats: 'Olive oil',
        candySweets: 'Dark chocolate',
        waterIntake: '12 oz',
        otherDrinks: '',
      },
      midMorningSnack: { time: '10:05 AM', snack: 'Greek yogurt' },
      midDaySnack: { time: '3:05 PM', snack: 'Apple' },
      nighttimeSnack: { time: '9:30 PM', snack: 'Tea' },
      bowelMovements: '2',
      exercise: '30 min walk',
      dailyWaterIntake: '64',
      sleepQuality: 80,
      sleepHours: '7.5',
      notes: 'Felt good today',
    };

    const result = await exportService.exportToPDF([sampleLog], {
      exportFormat: 'pdf',
      dateRange: { start: '2025-01-15', end: '2025-01-15' },
      includeMetadata: true,
      includeHealthMetrics: true,
      title: 'Test Export',
    });

    expect(result.success).toBe(true);
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toMatch(/food-log-2025-01-15-to-2025-01-15\.pdf$/);

    // Write PDF to artifacts for manual inspection
    const outPath = 'test-artifacts/pdf/export-sample.pdf';
    await ensureDir(dirname(outPath));
    let buf: Buffer;
    let data: any = result.data as any;
    if (data && typeof data.then === 'function') {
      // jsPDF may return a Promise<Blob> for 'blob' output in some environments
      data = await data;
    }
    if (typeof Blob !== 'undefined' && data instanceof Blob) {
      const ab =
        typeof (data as any).arrayBuffer === 'function'
          ? await (data as any).arrayBuffer()
          : await new Response(data as any).arrayBuffer();
      buf = Buffer.from(ab);
      expect(buf.byteLength).toBeGreaterThan(10);
      await fs.writeFile(outPath, buf);
    } else if (data && (data as any).byteLength) {
      // jsPDF may return a Uint8Array/ArrayBuffer in some environments
      buf = Buffer.from(data);
      expect(buf.byteLength).toBeGreaterThan(10);
      await fs.writeFile(outPath, buf);
    } else {
      // Environment returns an opaque object (e.g., Promise-like blob polyfill)
      // Log a note for manual follow-up without failing the test.
      // eslint-disable-next-line no-console
      console.warn(
        'PDF data type not writable in this environment, skipping file write'
      );
    }
  });

  it('formats various time inputs correctly', () => {
    const svc: any = exportService;
    // AM/PM inputs preserved and normalized
    expect(svc.formatTime('8:00 AM')).toBe('8:00 AM');
    expect(svc.formatTime('8:00 pm')).toBe('8:00 PM');
    expect(svc.formatTime('12:00 pm')).toBe('12:00 PM');
    expect(svc.formatTime('12:00 AM')).toBe('12:00 AM');
    expect(svc.formatTime('9 pm')).toBe('9:00 PM');

    // 24h conversions
    expect(svc.formatTime('0:05')).toBe('12:05 AM');
    expect(svc.formatTime('08:00')).toBe('8:00 AM');
    expect(svc.formatTime('13:15')).toBe('1:15 PM');
    expect(svc.formatTime('23:59')).toBe('11:59 PM');
  });
});

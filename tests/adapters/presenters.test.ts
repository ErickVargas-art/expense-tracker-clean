import { describe, expect, it } from 'vitest';
import type { RegisterExpenseOutput } from '../../src/application/index.js';
import { JsonPresenter } from '../../src/adapters/presenters/json-presenter.js';
import { TextPresenter } from '../../src/adapters/presenters/text-presenter.js';

const OWNER = 'Erick Vargas Romero';

const registered: RegisterExpenseOutput = {
  expense: {
    id: '7',
    amount: 80,
    category: 'transporte',
    categoryLabel: 'Transporte',
    date: '2026-12-01',
    description: 'Taxi',
  },
  month: '2026-12',
  monthTotal: 80,
  budget: 100,
  usedPercent: 80,
  thresholdPercent: 76,
  alert: 'CERCA DEL LÍMITE',
};

describe('TextPresenter', () => {
  it('shows the owner name, the threshold and the alert in readable text', () => {
    const text = new TextPresenter(OWNER).expenseRegistered(registered);
    expect(text).toContain('CONTROL DE GASTOS PERSONALES - Erick Vargas Romero');
    expect(text).toContain('Bs 80.00 de Bs 100.00 (80% usado, umbral de alerta 76%)');
    expect(text).toContain('*** ALERTA: CERCA DEL LÍMITE ***');
  });

  it('formats business errors as clear messages', () => {
    expect(new TextPresenter(OWNER).error({ type: 'X', message: 'Monto inválido.' })).toBe(
      'ERROR: Monto inválido.',
    );
  });
});

describe('JsonPresenter', () => {
  it('returns a valid JSON document with the output DTO', () => {
    const json = JSON.parse(new JsonPresenter(OWNER).expenseRegistered(registered));
    expect(json).toMatchObject({
      owner: OWNER,
      operation: 'registerExpense',
      ok: true,
      data: { alert: 'CERCA DEL LÍMITE', monthTotal: 80 },
    });
  });

  it('returns errors as JSON with ok = false', () => {
    const json = JSON.parse(new JsonPresenter(OWNER).error({ type: 'X', message: 'Error' }));
    expect(json).toEqual({ owner: OWNER, ok: false, error: { type: 'X', message: 'Error' } });
  });
});

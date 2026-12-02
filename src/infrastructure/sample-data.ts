import type { SampleData } from '../adapters/controllers/cli-controller.js';

/** Example data of this system (command "seed"). */
export const SAMPLE_DATA: SampleData = {
  budgets: [
    { category: 'alimentacion', amount: 1200 },
    { category: 'transporte', amount: 300 },
    { category: 'vivienda', amount: 1500 },
    { category: 'educacion', amount: 600 },
  ],
  expenses: [
    {
      amount: 420,
      category: 'alimentacion',
      date: '2026-11-03',
      description: 'Compras Mercado Central',
    },
    {
      amount: 35.5,
      category: 'transporte',
      date: '2026-11-05',
      description: 'Micros de la semana',
    },
    { amount: 850, category: 'vivienda', date: '2026-11-01', description: 'Alquiler de cuarto' },
    {
      amount: 180,
      category: 'educacion',
      date: '2026-11-10',
      description: 'Libro de arquitectura de software',
    },
    { amount: 95, category: 'ocio', date: '2026-11-15', description: 'Cine con amigos' },
    { amount: 310, category: 'alimentacion', date: '2026-12-01', description: 'Supermercado' },
    { amount: 120, category: 'transporte', date: '2026-12-01', description: 'Recarga de pasajes' },
  ],
};

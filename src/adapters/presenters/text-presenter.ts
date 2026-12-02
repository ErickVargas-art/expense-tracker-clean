import type {
  ListExpensesOutput,
  MonthlySummaryOutput,
  RegisterExpenseOutput,
  SetBudgetOutput,
} from '../../application/index.js';
import type { ErrorView, Presenter } from './presenter.js';

const bs = (amount: number) => `Bs ${amount.toFixed(2)}`;
const LINE = '-'.repeat(86);

/** Human readable output for the console. */
export class TextPresenter implements Presenter {
  constructor(private readonly ownerName: string) {}

  private header(title: string): string {
    return [`CONTROL DE GASTOS PERSONALES - ${this.ownerName}`, title, LINE].join('\n');
  }

  welcome(): string {
    return [
      `Bienvenido, ${this.ownerName}, al sistema de control de gastos personales.`,
      '',
      'Comandos:',
      '  budget  --category <categoria> --amount <monto>          Definir presupuesto mensual',
      '  add     --amount <monto> --category <categoria> --date <AAAA-MM-DD> --description <texto>',
      '                                                            Registrar gasto',
      '  list    --month <AAAA-MM> [--category <categoria>]       Listar gastos',
      '  summary --month <AAAA-MM>                                Resumen mensual',
      '  seed                                                     Cargar datos de ejemplo',
      '',
      'Opciones: --format text|json (o variable OUTPUT_FORMAT)',
      'Categorías: alimentacion, transporte, vivienda, educacion, ocio',
    ].join('\n');
  }

  budgetSet(o: SetBudgetOutput): string {
    const change =
      o.previousAmount === null
        ? 'Presupuesto definido'
        : `Presupuesto modificado (antes ${bs(o.previousAmount)})`;
    return [
      this.header('Definir presupuesto'),
      `${change}: ${o.categoryLabel} -> ${bs(o.amount)} por mes`,
    ].join('\n');
  }

  expenseRegistered(o: RegisterExpenseOutput): string {
    const e = o.expense;
    const lines = [
      this.header('Registrar gasto'),
      `Gasto #${e.id} registrado: ${bs(e.amount)} | ${e.categoryLabel} | ${e.date} | ${e.description}`,
    ];
    if (o.budget === null) {
      lines.push(
        `Total de ${e.categoryLabel} en ${o.month}: ${bs(o.monthTotal)} (sin presupuesto)`,
      );
    } else {
      lines.push(
        `Total de ${e.categoryLabel} en ${o.month}: ${bs(o.monthTotal)} de ${bs(o.budget)} ` +
          `(${o.usedPercent}% usado, umbral de alerta ${o.thresholdPercent}%)`,
      );
    }
    if (o.alert) lines.push(`*** ALERTA: ${o.alert} ***`);
    return lines.join('\n');
  }

  expenseList(o: ListExpensesOutput): string {
    const filter = o.category ? ` - categoría ${o.category}` : '';
    const lines = [this.header(`Gastos de ${o.month}${filter}`)];
    if (o.expenses.length === 0) {
      lines.push('No hay gastos registrados.');
    } else {
      lines.push(
        `${'#'.padEnd(5)}${'Fecha'.padEnd(12)}${'Categoría'.padEnd(24)}${'Monto'.padStart(13)}  Descripción`,
      );
      for (const e of o.expenses) {
        lines.push(
          `${e.id.padEnd(5)}${e.date.padEnd(12)}${e.categoryLabel.padEnd(24)}${bs(e.amount).padStart(13)}  ${e.description}`,
        );
      }
    }
    lines.push(LINE, `Total: ${bs(o.total)} (${o.expenses.length} gastos)`);
    return lines.join('\n');
  }

  monthlySummary(o: MonthlySummaryOutput): string {
    const lines = [
      this.header(`Resumen mensual ${o.month} (umbral de alerta ${o.thresholdPercent}%)`),
      `${'Categoría'.padEnd(24)}${'Gastado'.padStart(13)}${'Presupuesto'.padStart(14)}${'Restante'.padStart(14)}  Estado`,
    ];
    for (const c of o.categories) {
      lines.push(
        `${c.categoryLabel.padEnd(24)}${bs(c.spent).padStart(13)}` +
          `${(c.budget === null ? '-' : bs(c.budget)).padStart(14)}` +
          `${(c.remaining === null ? '-' : bs(c.remaining)).padStart(14)}  ${c.status}`,
      );
    }
    lines.push(
      LINE,
      `Total gastado: ${bs(o.totalSpent)} | Total presupuestado: ${bs(o.totalBudget)}`,
    );
    return lines.join('\n');
  }

  error(error: ErrorView): string {
    return `ERROR: ${error.message}`;
  }
}

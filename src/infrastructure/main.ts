import { parseArgs } from 'node:util';
import { buildCliController } from './composition-root.js';
import { loadConfig } from './config.js';

/** Joins "--option -10" as "--option=-10" so negative numbers reach the business rules. */
function joinNegativeValues(argv: string[]): string[] {
  const args: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] as string;
    const next = argv[i + 1];
    if (arg.startsWith('--') && !arg.includes('=') && next !== undefined && /^-\d/.test(next)) {
      args.push(`${arg}=${next}`);
      i++;
    } else {
      args.push(arg);
    }
  }
  return args;
}

/** Entry point of the console application. */
function main(argv: string[]): number {
  const { values, positionals } = parseArgs({
    args: joinNegativeValues(argv),
    allowPositionals: true,
    options: {
      amount: { type: 'string' },
      category: { type: 'string' },
      date: { type: 'string' },
      description: { type: 'string' },
      month: { type: 'string' },
      format: { type: 'string' },
      repository: { type: 'string' },
    },
  });

  const config = loadConfig({ format: values.format, repository: values.repository });
  const controller = buildCliController(config);
  const result = controller.handle(positionals[0], values);
  console.log(result.output);
  return result.exitCode;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  console.error(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 2;
}

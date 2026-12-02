# Expense Tracker — Clean Architecture

Console application to register personal expenses and watch a monthly budget per category,
organised with **Clean Architecture** (entities, use cases, interface adapters and
frameworks/infrastructure).

**Author:** Erick Vargas Romero — Systems Engineering, Universidad Autónoma "Tomás Frías"
(Seminario de Sistemas SIS-710) — GitHub [@ErickVargas-art](https://github.com/ErickVargas-art)

## Features

| #   | Use case         | Command   |
| --- | ---------------- | --------- |
| 1   | Set budget       | `budget`  |
| 2   | Register expense | `add`     |
| 3   | List expenses    | `list`    |
| 4   | Monthly summary  | `summary` |

Business rules (they live in the core, `src/domain`):

- The amount of an expense must be greater than zero and not above **900 Bs**.
- The category must be one of: `alimentacion`, `transporte`, `vivienda`, `educacion`, `ocio`.
- The date of an expense cannot be in the future.
- When an expense is registered, the month total of its category (including the new expense)
  is compared with the budget: above 100 % → `EXCEDIDO`; otherwise, at or above **76 %** →
  `CERCA DEL LÍMITE`. The expense is registered in both cases. Without a budget there is no alert.
- The monthly summary shows `OK`, `CERCA DEL LÍMITE`, `EXCEDIDO` or `SIN PRESUPUESTO`.

The values 76 % and 900 Bs are computed from the author's identity card (`12687286`):
alert threshold = 70 + D1 = 76 %, maximum amount = (D2 + 1) × 100 = 900 Bs
(`src/domain/business-rules.ts`).

## Requirements

| Tool    | Version            |
| ------- | ------------------ |
| Node.js | 22.23.4 (>= 22.12) |
| npm     | 10.9.9             |
| Git     | 2.49.0             |

All other tools are installed as dev dependencies with exact versions: TypeScript 5.9.3,
tsx 4.23.15, Vitest 5.1.2, ESLint 10.16.0, typescript-eslint 8.74.0, Prettier 3.10.1 and
dependency-cruiser 18.9.0. The application has no runtime dependencies (only Node.js modules).

## Installation

```bash
git clone https://github.com/ErickVargas-art/expense-tracker-clean.git
cd expense-tracker-clean
npm ci
```

## Configuration

Optional. Copy `.env.example` to `.env` (or set the environment variables) to change:

| Variable        | Values           | Default              | Description                         |
| --------------- | ---------------- | -------------------- | ----------------------------------- |
| `REPOSITORY`    | `file`, `memory` | `file`               | Repository implementation           |
| `DATA_FILE`     | path             | `data/expenses.json` | JSON file of the persistent storage |
| `OUTPUT_FORMAT` | `text`, `json`   | `text`               | Presenter output format             |

The options `--format text|json` and `--repository file|memory` override the variables.
The data file is created automatically the first time data is saved.

## Usage

```bash
npm start                                    # welcome message and help
npm start -- seed                            # load example data
npm start -- budget --category transporte --amount 300
npm start -- add --amount 45.5 --category transporte --date 2026-12-02 --description "Taxi"
npm start -- list --month 2026-12
npm start -- list --month 2026-12 --category transporte
npm start -- summary --month 2026-12
npm start -- summary --month 2026-12 --format json
```

Use `npm start --silent -- <command>` to hide the npm banner. Business errors are shown as
clear messages (for example `ERROR: El monto 950 Bs supera el máximo permitido por gasto (900 Bs).`)
and the process ends with exit code 1.

## Quality commands

```bash
npm test               # 39 automated tests (Vitest)
npm run format:check   # Prettier (npm run format to fix)
npm run lint           # ESLint
npm run typecheck      # TypeScript compiler without emitting files
npm run deps:check     # dependency-cruiser: verifies the dependency rule
npm run check          # all of the above
```

GitHub Actions (`.github/workflows/ci.yml`) runs the same checks on every push.

## Project structure

```
expense-tracker-clean/
├── src/
│   ├── domain/                 # 1. Entities: Expense, Budget, categories, business rules
│   ├── application/            # 2. Use cases, DTOs and the repository interface (ports)
│   ├── adapters/               # 3. Interface adapters
│   │   ├── controllers/        #    console controller (text options -> DTO)
│   │   └── presenters/         #    text and JSON presenters
│   └── infrastructure/         # 4. Frameworks and drivers
│       ├── persistence/        #    in-memory and JSON file repositories
│       ├── composition-root.ts #    the single place where dependencies are wired
│       ├── config.ts           #    environment configuration
│       └── main.ts             #    console entry point
├── tests/                      # unit, use case and integration tests
├── .github/workflows/ci.yml    # CI pipeline
└── .dependency-cruiser.cjs     # dependency rule definition
```

## Layer diagram

Source code dependencies only point inwards.

```mermaid
flowchart LR
    subgraph L4[Frameworks & infrastructure]
        main[main.ts / composition root]
        repos[InMemory & JsonFile repositories]
        clock[SystemClock]
    end
    subgraph L3[Interface adapters]
        ctrl[CliController]
        pres[Text / JSON presenters]
    end
    subgraph L2[Use cases]
        uc[SetBudget, RegisterExpense,<br/>ListExpenses, MonthlySummary]
        port[ExpenseRepository / Clock interfaces<br/>+ DTOs]
    end
    subgraph L1[Entities]
        ent[Expense, Budget, Category,<br/>evaluateBudget, business rules]
    end
    main --> ctrl
    main --> repos
    ctrl --> uc
    ctrl --> pres
    pres --> port
    repos -. implements .-> port
    clock -. implements .-> port
    uc --> port
    uc --> ent
```

The rule is enforced by `dependency-cruiser` (`npm run deps:check`):

- `src/domain` cannot import any other folder, npm package or Node.js module.
- `src/application` can only import `src/domain`.
- `src/adapters` cannot import `src/infrastructure`.
- No circular dependencies.

## Sources

- Robert C. Martin, _Clean Architecture: A Craftsman's Guide to Software Structure and Design_, 2017.
- Robert C. Martin, "The Clean Architecture", The Clean Code Blog, 2012 —
  https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html
- TypeScript documentation — https://www.typescriptlang.org/docs/
- Vitest documentation — https://vitest.dev/
- dependency-cruiser documentation — https://github.com/sverweij/dependency-cruiser
- typescript-eslint documentation — https://typescript-eslint.io/
- Conventional Commits — https://www.conventionalcommits.org/

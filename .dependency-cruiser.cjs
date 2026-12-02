/** Dependency rule of Clean Architecture: source code dependencies only point inwards. */
module.exports = {
  forbidden: [
    {
      name: 'domain-is-independent',
      comment: 'Entities (domain) must not import any other layer, npm package or Node.js module.',
      severity: 'error',
      from: { path: '^src/domain' },
      to: { pathNot: '^src/domain' },
    },
    {
      name: 'application-depends-only-on-domain',
      comment: 'Use cases may only import entities; never adapters, infrastructure or packages.',
      severity: 'error',
      from: { path: '^src/application' },
      to: { pathNot: ['^src/application', '^src/domain'] },
    },
    {
      name: 'adapters-do-not-know-infrastructure',
      comment: 'Interface adapters must not import frameworks/infrastructure.',
      severity: 'error',
      from: { path: '^src/adapters' },
      to: { path: '^src/infrastructure' },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: { extensions: ['.ts', '.js'] },
  },
};

const { execFileSync } = require('node:child_process');

const appName = process.argv[2];
const validApps = new Set([
  'auth',
  'portal-admin',
  'portal-user',
  'tes-minat-bakat',
  'wa-crm',
  'web-public',
]);

if (!validApps.has(appName)) {
  console.error('Usage: node scripts/vercel-ignore.js <app-name>');
  process.exit(1);
}

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], {
  encoding: 'utf8',
}).trim();

const changedPaths = [
  `apps/${appName}`,
  'packages',
  'scripts/vercel-ignore.js',
  'package.json',
  'pnpm-workspace.yaml',
  'yarn.lock',
];

try {
  execFileSync('git', ['diff', '--quiet', 'HEAD^', 'HEAD', '--', ...changedPaths], {
    cwd: root,
    stdio: 'ignore',
  });
  console.log(`No changes affecting apps/${appName}; skipping deployment.`);
  process.exit(0);
} catch (error) {
  if (error.status === 1) {
    console.log(`Changes affecting apps/${appName}; continuing deployment.`);
    process.exit(1);
  }

  console.error('Unable to determine whether this deployment should be skipped.');
  process.exit(error.status || 1);
}

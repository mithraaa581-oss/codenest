// Builds the folder you deploy to Zoho Catalyst AppSail: `catalyst-build/`.
//
// Catalyst runs ONE app, so this bundle holds both parts:
//   catalyst-build/
//     src/           the server code (copied from server/src)
//     public/        the built website (from client/dist): the server hosts it
//     package.json   the server's dependencies
//     node_modules/  installed here, because Catalyst does not run `npm install` for you
//
// Run it from the codenest folder:  npm run build:catalyst
import { execSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}catalyst-build`;
const run = (cmd, cwd, env = {}) =>
  execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, ...env } });

console.log('1/3  Building the website (chat talks to the same address: VITE_API_URL=/)');
run('npm run build', `${root}client`, { VITE_API_URL: '/', BASE_PATH: '/' });

console.log('2/3  Copying server and website into catalyst-build/');
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync(`${root}server/src`, `${out}/src`, { recursive: true });
cpSync(`${root}server/package.json`, `${out}/package.json`);
cpSync(`${root}server/package-lock.json`, `${out}/package-lock.json`);
cpSync(`${root}client/dist`, `${out}/public`, { recursive: true });

console.log('3/3  Installing the server dependencies inside the bundle');
run('npm ci --omit=dev', out);

console.log('\nDone. Deploy it with:  catalyst deploy appsail');

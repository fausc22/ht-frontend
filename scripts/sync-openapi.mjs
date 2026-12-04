// Explicit, local-only import of the OpenAPI contract from the sibling backend repository.
// Usage: npm run api:sync   (OPENAPI_SOURCE=<file path> npm run api:sync to override the origin)
import { execFileSync } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  CONTRACT_PATH,
  ContractError,
  DEFAULT_SOURCE,
  PROVENANCE_PATH,
  ROOT,
  parseContract,
  sha256,
} from './lib/api-contract.mjs';

function git(cwd, args) {
  try {
    return execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

async function main() {
  const configured = process.env.OPENAPI_SOURCE ?? DEFAULT_SOURCE;

  // Only a file path is accepted: the contract is never fetched from a server.
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(configured)) {
    throw new ContractError('OPENAPI_SOURCE must be a local file path, not a URL.');
  }

  const sourcePath = path.resolve(ROOT, configured);
  let bytes;
  try {
    bytes = await readFile(sourcePath);
  } catch {
    throw new ContractError(
      `Cannot read the contract at ${configured}. Clone the backend next to this repository or set OPENAPI_SOURCE.`,
    );
  }

  parseContract(bytes);

  const sourceDir = path.dirname(sourcePath);
  const backendRoot = git(sourceDir, ['rev-parse', '--show-toplevel']);
  const backendCommit =
    backendRoot === null ? null : git(backendRoot, ['rev-parse', '--verify', 'HEAD']);
  const uncommitted =
    backendRoot === null
      ? null
      : git(backendRoot, ['status', '--porcelain', '--', sourcePath]) !== '';

  const provenance = {
    source: path.relative(ROOT, sourcePath),
    sha256: sha256(bytes),
    backendCommit,
    backendContractUncommitted: uncommitted,
  };

  await mkdir(path.dirname(CONTRACT_PATH), { recursive: true });
  await writeFile(CONTRACT_PATH, bytes);
  await writeFile(PROVENANCE_PATH, `${JSON.stringify(provenance, null, 2)}\n`);

  process.stdout.write(`Contract copied from ${provenance.source}\n`);
  process.stdout.write(`sha256: ${provenance.sha256}\n`);
  process.stdout.write(
    backendCommit === null
      ? 'backend commit: unavailable (the backend repository has no commits or is not a Git repository)\n'
      : `backend commit: ${backendCommit}${uncommitted ? ' (contract has uncommitted changes)' : ''}\n`,
  );
  process.stdout.write('Next: npm run api:generate\n');
}

main().catch((error) => {
  process.stderr.write(
    `api:sync failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exit(1);
});

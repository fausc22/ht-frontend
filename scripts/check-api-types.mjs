// Offline verification used locally and in CI. It only reads files of this repository.
// It proves that the versioned contract is valid, matches its provenance hash and that the
// generated types are exactly what the generator produces for it. It does NOT prove that the
// contract equals the latest backend version: only `npm run api:sync` against a backend clone does.
import { readFile } from 'node:fs/promises';
import {
  CONTRACT_PATH,
  SCHEMA_PATH,
  parseContract,
  readProvenance,
  renderTypes,
  sha256,
} from './lib/api-contract.mjs';

async function readRequired(file, hint) {
  try {
    return await readFile(file);
  } catch {
    throw new Error(`${hint} is missing. Run \`npm run api:sync\` and \`npm run api:generate\`.`);
  }
}

async function main() {
  const bytes = await readRequired(CONTRACT_PATH, 'contracts/openapi.json');
  const document = parseContract(bytes);

  const provenance = await readProvenance();
  const actual = sha256(bytes);
  if (actual !== provenance.sha256) {
    throw new Error(
      `contracts/openapi.json does not match its provenance hash (${actual} vs ${provenance.sha256}). Run \`npm run api:sync\`.`,
    );
  }

  const current = (await readRequired(SCHEMA_PATH, 'src/lib/api/generated/schema.ts')).toString(
    'utf8',
  );
  const expected = await renderTypes(document);
  if (current !== expected) {
    throw new Error(
      'src/lib/api/generated/schema.ts is out of date or was edited by hand. Run `npm run api:generate`.',
    );
  }

  process.stdout.write(`OpenAPI contract OK (sha256 ${actual.slice(0, 12)}…, types up to date).\n`);
}

main().catch((error) => {
  process.stderr.write(
    `api:check failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exit(1);
});

// Generates src/lib/api/generated/schema.ts from the versioned contract. Works offline.
// The generated file must never be edited by hand.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CONTRACT_PATH, SCHEMA_PATH, parseContract, renderTypes } from './lib/api-contract.mjs';

async function main() {
  let bytes;
  try {
    bytes = await readFile(CONTRACT_PATH);
  } catch {
    throw new Error('contracts/openapi.json is missing. Run `npm run api:sync` first.');
  }

  const types = await renderTypes(parseContract(bytes));
  await mkdir(path.dirname(SCHEMA_PATH), { recursive: true });
  await writeFile(SCHEMA_PATH, types);
  process.stdout.write('Generated src/lib/api/generated/schema.ts\n');
}

main().catch((error) => {
  process.stderr.write(
    `api:generate failed: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exit(1);
});

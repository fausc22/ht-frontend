// @vitest-environment node
import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import {
  CONTRACT_PATH,
  ContractError,
  PROVENANCE_PATH,
  SCHEMA_PATH,
  parseContract,
  readProvenance,
  renderTypes,
  sha256,
} from '../scripts/lib/api-contract.mjs';

interface MutableContract {
  openapi: string;
  servers: unknown;
  paths: Record<string, unknown>;
  components: { schemas: Record<string, { required?: string[] } | undefined> };
}

async function loadContract(): Promise<MutableContract> {
  return JSON.parse(await readFile(CONTRACT_PATH, 'utf8')) as MutableContract;
}

const asBytes = (value: unknown) => Buffer.from(JSON.stringify(value));

describe('versioned OpenAPI contract (offline, frontend files only)', () => {
  it('is a valid contract this frontend can consume', async () => {
    const document = parseContract(await readFile(CONTRACT_PATH));

    expect(document).toHaveProperty('paths./api/v1/health/live.get');
  });

  it('matches the hash recorded in its provenance', async () => {
    const provenance = await readProvenance(PROVENANCE_PATH);

    expect(sha256(await readFile(CONTRACT_PATH))).toBe(provenance.sha256);
  });

  it('has generated types identical to what the generator produces (no hand edits)', async () => {
    const document = parseContract(await readFile(CONTRACT_PATH));

    expect(await readFile(SCHEMA_PATH, 'utf8')).toBe(await renderTypes(document));
  });

  it('generates deterministic output', async () => {
    const document = parseContract(await readFile(CONTRACT_PATH));

    expect(await renderTypes(document)).toBe(await renderTypes(document));
  });
});

describe('contract validation', () => {
  it('rejects invalid JSON', () => {
    expect(() => parseContract(Buffer.from('{ nope'))).toThrow(ContractError);
    expect(() => parseContract(Buffer.from('[]'))).toThrow(/JSON object/);
  });

  it('rejects other OpenAPI versions', async () => {
    const document = await loadContract();
    document.openapi = '3.0.3';

    expect(() => parseContract(asBytes(document))).toThrow(/OpenAPI 3\.1/);
  });

  it('rejects a contract whose server is not the same origin', async () => {
    const document = await loadContract();
    document.servers = [{ url: 'https://api.example.com' }];

    expect(() => parseContract(asBytes(document))).toThrow(/servers\[0\]\.url/);
  });

  it('rejects a contract without the health endpoint', async () => {
    const document = await loadContract();
    delete document.paths['/api/v1/health/live'];

    expect(() => parseContract(asBytes(document))).toThrow(/health\/live/);
  });

  it('rejects a contract without RFC 9457 Problem Details', async () => {
    const document = await loadContract();
    delete document.components.schemas.ProblemDetails;

    expect(() => parseContract(asBytes(document))).toThrow(/ProblemDetails/);
  });

  it('rejects Problem Details that no longer carry the request id', async () => {
    const document = await loadContract();
    document.components.schemas.ProblemDetails = { required: ['type', 'title', 'status'] };

    expect(() => parseContract(asBytes(document))).toThrow(/ProblemDetails/);
  });

  it('reports a missing provenance file', async () => {
    await expect(readProvenance('/nonexistent/provenance.json')).rejects.toThrow(/api:sync/);
  });
});

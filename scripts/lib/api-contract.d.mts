export const ROOT: string;
export const CONTRACT_PATH: string;
export const PROVENANCE_PATH: string;
export const SCHEMA_PATH: string;
export const DEFAULT_SOURCE: string;
export const HEALTH_PATH: string;

export class ContractError extends Error {}

export function sha256(bytes: Uint8Array | string): string;
export function parseContract(bytes: Uint8Array | string): Record<string, unknown>;
export function renderTypes(document: Record<string, unknown>): Promise<string>;
export function readProvenance(provenancePath?: string): Promise<{
  sha256: string;
  [key: string]: unknown;
}>;

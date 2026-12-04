/**
 * Query keys are hierarchical arrays: domain, resource, parameters. Keys of business data
 * must also carry the active company once it exists, so cache never crosses companies.
 * System keys describe the technical process and are not company-scoped.
 */
export const systemKeys = {
  all: ['system'] as const,
  healthLive: () => [...systemKeys.all, 'health', 'live'] as const,
};

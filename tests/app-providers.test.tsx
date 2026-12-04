import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { Empty } from 'antd';
import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import { retryDelayFor, shouldRetryQuery } from '@/lib/api/retry';
import { AppProviders } from '@/providers/app-providers';
import { createQueryClient } from '@/providers/query-client';

function ClientProbe({ onClient }: { onClient: (client: QueryClient) => void }) {
  onClient(useQueryClient());
  return null;
}

describe('AppProviders', () => {
  it('provides a QueryClient with the documented defaults', () => {
    let client: QueryClient | undefined;

    render(
      <AppProviders>
        <ClientProbe onClient={(value) => (client = value)} />
      </AppProviders>,
    );

    const defaults = client?.getDefaultOptions();
    expect(defaults?.queries).toMatchObject({
      retry: shouldRetryQuery,
      retryDelay: retryDelayFor,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    });
    expect(defaults?.mutations).toMatchObject({ retry: 0 });
  });

  it('creates an independent QueryClient for each provider tree', () => {
    const clients: QueryClient[] = [];
    const collect = (client: QueryClient) => clients.push(client);

    render(
      <AppProviders>
        <ClientProbe onClient={collect} />
      </AppProviders>,
    );
    render(
      <AppProviders>
        <ClientProbe onClient={collect} />
      </AppProviders>,
    );

    expect(clients.length).toBeGreaterThanOrEqual(2);
    expect(new Set(clients).size).toBe(2);
  });

  it('never shares cache through a module singleton', () => {
    const first = createQueryClient();
    const second = createQueryClient();

    first.setQueryData(['probe'], 'value');

    expect(second.getQueryData(['probe'])).toBeUndefined();
  });

  it('applies the Spanish locale to Ant Design components', () => {
    render(
      <AppProviders>
        <Empty />
      </AppProviders>,
    );

    // The default illustration repeats the text in an SVG <title>, so target the description.
    expect(
      screen.getByText('No hay datos', { selector: '.ant-empty-description' }),
    ).toBeInTheDocument();
  });

  it('sets the Spanish locale for Day.js', () => {
    render(<AppProviders>{null}</AppProviders>);

    expect(dayjs.locale()).toBe('es');
    expect(dayjs('2026-03-05').format('MMMM')).toBe('marzo');
  });
});

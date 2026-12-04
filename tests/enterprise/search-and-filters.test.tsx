import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DateRangeFilter } from '@/components/forms/date-range-filter';
import { FilterBar } from '@/components/forms/filter-bar';
import { SearchInput } from '@/components/forms/search-input';
import { AppProviders } from '@/providers/app-providers';
import { BREAKPOINTS } from '@/theme/tokens';

function stubMobileViewport(isMobile: boolean) {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) =>
    ({
      media: query,
      matches: query.includes(`${BREAKPOINTS.md - 1}px`) ? isMobile : false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
      onchange: null,
    }) as MediaQueryList) as typeof window.matchMedia;
  return () => {
    window.matchMedia = original;
  };
}

describe('SearchInput', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces emissions, triggers immediately on Enter without duplicates, and emits "" on clear', async () => {
    vi.useFakeTimers();
    const onDebounced = vi.fn();

    function Controlled() {
      return null;
    }
    void Controlled;

    const { rerender } = render(
      <AppProviders persist={false}>
        <SearchInput
          label="Buscar"
          value=""
          delay={300}
          onChange={() => undefined}
          onDebouncedChange={onDebounced}
        />
      </AppProviders>,
    );

    const input = screen.getByRole('searchbox', { name: 'Buscar' });

    fireEvent.change(input, { target: { value: 'trigo' } });
    rerender(
      <AppProviders persist={false}>
        <SearchInput
          label="Buscar"
          value="trigo"
          delay={300}
          onChange={() => undefined}
          onDebouncedChange={onDebounced}
        />
      </AppProviders>,
    );

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(onDebounced).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(60);
    });
    expect(onDebounced).toHaveBeenCalledTimes(1);
    expect(onDebounced).toHaveBeenLastCalledWith('trigo');

    // Pressing Enter with the same already-emitted value must not duplicate.
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onDebounced).toHaveBeenCalledTimes(1);

    // Changing and pressing Enter emits immediately and cancels pending debounce.
    fireEvent.change(input, { target: { value: 'soja' } });
    rerender(
      <AppProviders persist={false}>
        <SearchInput
          label="Buscar"
          value="soja"
          delay={300}
          onChange={() => undefined}
          onDebouncedChange={onDebounced}
        />
      </AppProviders>,
    );
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onDebounced).toHaveBeenCalledTimes(2);
    expect(onDebounced).toHaveBeenLastCalledWith('soja');

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(onDebounced).toHaveBeenCalledTimes(2);

    // Clicking the accessible clear button emits "" immediately.
    const clearButton = screen.getByRole('button', { name: 'Limpiar búsqueda' });
    fireEvent.click(clearButton);
    expect(onDebounced).toHaveBeenCalledTimes(3);
    expect(onDebounced).toHaveBeenLastCalledWith('');
  });

  it('ignores IME composition updates until compositionend and clears timer on unmount', () => {
    vi.useFakeTimers();
    const onDebounced = vi.fn();

    const { unmount } = render(
      <AppProviders persist={false}>
        <SearchInput
          ariaLabel="Buscador IME"
          value=""
          delay={300}
          onChange={() => undefined}
          onDebouncedChange={onDebounced}
        />
      </AppProviders>,
    );

    const input = screen.getByRole('searchbox', { name: 'Buscador IME' });
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: 'ni' } });

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(onDebounced).not.toHaveBeenCalled();

    fireEvent.compositionEnd(input, { currentTarget: { value: 'ñ' }, target: { value: 'ñ' } });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(onDebounced).toHaveBeenCalledTimes(1);
    expect(onDebounced).toHaveBeenCalledWith('ñ');

    // Unmounting before a scheduled timer finishes must cancel it cleanly.
    fireEvent.change(input, { target: { value: 'cancelado' } });
    unmount();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(onDebounced).toHaveBeenCalledTimes(1);
  });

  it('keeps a 44px clear target on coarse pointers and 24px on fine pointers', () => {
    const original = window.matchMedia;

    window.matchMedia = ((query: string) =>
      ({
        media: query,
        matches: query.includes('pointer: coarse'),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }) as MediaQueryList) as typeof window.matchMedia;

    const coarse = render(
      <AppProviders persist={false}>
        <SearchInput label="Buscar" value="trigo" onChange={() => undefined} />
      </AppProviders>,
    );
    const coarseButton = screen.getByRole('button', { name: 'Limpiar búsqueda' });
    expect(coarseButton).toHaveStyle({ minWidth: '44px', minHeight: '44px' });
    expect(coarseButton.className).toContain('h-11');
    expect(coarseButton.className).toContain('w-11');
    coarse.unmount();

    window.matchMedia = ((query: string) =>
      ({
        media: query,
        matches: false,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }) as MediaQueryList) as typeof window.matchMedia;

    render(
      <AppProviders persist={false}>
        <SearchInput label="Buscar" value="trigo" onChange={() => undefined} />
      </AppProviders>,
    );
    const fineButton = screen.getByRole('button', { name: 'Limpiar búsqueda' });
    expect(fineButton).not.toHaveAttribute('style');
    expect(fineButton.className).toContain('h-6');
    expect(fineButton.className).toContain('w-6');

    window.matchMedia = original;
  });
});

describe('FilterBar', () => {
  let restoreMedia: (() => void) | undefined;

  afterEach(() => {
    restoreMedia?.();
    restoreMedia = undefined;
  });

  it('renders inline on desktop with activeCount and inside a Drawer on mobile', async () => {
    const onApply = vi.fn();
    const onClear = vi.fn();
    const user = userEvent.setup();

    const { unmount } = render(
      <AppProviders persist={false}>
        <FilterBar activeCount={2} onApply={onApply} onClear={onClear}>
          <input aria-label="Filtro ejemplo" />
        </FilterBar>
      </AppProviders>,
    );

    expect(screen.getByRole('textbox', { name: 'Filtro ejemplo' })).toBeInTheDocument();
    expect(screen.getByText('2 activos')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Aplicar' }));
    await user.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onClear).toHaveBeenCalledTimes(1);

    unmount();
    restoreMedia = stubMobileViewport(true);
    render(
      <AppProviders persist={false}>
        <FilterBar activeCount={2} onApply={onApply} onClear={onClear}>
          <input aria-label="Filtro ejemplo" />
        </FilterBar>
      </AppProviders>,
    );

    expect(screen.queryByRole('textbox', { name: 'Filtro ejemplo' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filtros (2)' }));

    const drawer = await screen.findByRole('dialog', { name: 'Filtros' });
    expect(within(drawer).getByRole('textbox', { name: 'Filtro ejemplo' })).toBeInTheDocument();
    await user.click(within(drawer).getByRole('button', { name: 'Aplicar' }));
    expect(onApply).toHaveBeenCalledTimes(2);
  });
});

describe('DateRangeFilter', () => {
  it('renders DD/MM/YYYY civil dates without shifting days and emits null on clear', async () => {
    const onChange = vi.fn();

    render(
      <AppProviders persist={false}>
        <DateRangeFilter
          label="Fecha"
          value={{ from: '2026-01-01', to: '2026-12-31' }}
          onChange={onChange}
        />
      </AppProviders>,
    );

    const inputs = screen.getAllByPlaceholderText('DD/MM/AAAA');
    expect(inputs[0]).toHaveValue('01/01/2026');
    expect(inputs[1]).toHaveValue('31/12/2026');

    const clearBtn = document.querySelector('.ant-picker-clear');
    expect(clearBtn).not.toBeNull();
    fireEvent.click(clearBtn as Element);
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
